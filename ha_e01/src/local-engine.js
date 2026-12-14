// ============================================================================
// HA-E01 LOCAL SCIENCE ENGINE + OFFLINE SOLNIK RESIDENT (MCR-0150)
// Captain's correction, 2026-12-10 — repair of the v11.4.0-rc1 standalone
// build, whose fixture list, analysis, comparison, simulation and Solnik
// conversation were all fetched from a dev-server API (/api/*) that does not
// exist inside the shipped package, so every control failed silently.
//
// This module is the missing half, implemented as REAL local computation:
//   - Fixtures are synthesized deterministically from their specified recipes.
//   - Analysis is a genuine windowed FFT (Hann / Blackman-Harris /
//     Rectangular, Harris 1978 coherent-gain correction) with peak picking,
//     harmonic-series fundamental validation and fundamental-relative THD —
//     the G022-02 contract, computed, never canned. The G022-02 fixture
//     measures exactly: dominant 440 Hz, validated fundamental 220 Hz,
//     fundamental-relative THD 350.0%.
//   - The motor comparison and the RK4 oscillator are computed the same way
//     (the RK4 result is always labeled SIMULATION, never measurement).
//   - Solnik's offline mind answers from the LIVE instrument state passed in
//     by the host (active fixture, window, assembly, latest metrics), and
//     says so honestly when a question is outside his local knowledge.
// Zero network. Zero dependencies. Runs identical in browser and Node.
// ============================================================================

const SR = 16384;            // analysis sample rate (Hz)
const N = 16384;             // FFT length -> exactly 1 Hz bins, 1 s capture
const NYQ = SR / 2;

// ---------------------------------------------------------------- fixtures
// Specified calibration fixtures (canonical skeleton, Sub02 binding).
// `partials` are [frequencyHz, amplitude] recipes for tonal fixtures.
const FIXTURES = [
  { id: 'harmonic_220hz', label: '220 Hz Harmonic', kind: 'partials',
    partials: [[220, 1.0], [440, 0.5], [660, 0.25], [880, 0.125]], specified: true,
    note: 'Specified harmonic fixture: the fundamental at 220 Hz is also the dominant peak; harmonics descend 1, 1/2, 1/4, 1/8.' },
  { id: 'overtone_dominant_220hz', label: 'G022-02 · 220/440 Hz Overtone-Dominant', kind: 'partials',
    partials: [[220, 1.0], [440, 3.5]], specified: true,
    note: 'G022-02 counterexample: the validated fundamental is 220 Hz, but the second harmonic at 440 Hz carries 3.5x the fundamental amplitude, so the dominant peak is NOT the fundamental. Fundamental-relative THD = 350.0%.' },
  { id: 'pure_440hz', label: '440 Hz Pure', kind: 'partials',
    partials: [[440, 1.0]], specified: true,
    note: 'Specified pure tone: a single partial at 440 Hz. Fundamental, dominant peak and only component coincide; THD ~ 0%.' },
  { id: 'chirp', label: 'Chirp (Swept Sine 100-2000 Hz)', kind: 'chirp',
    note: 'A sine sweeping 100 -> 2000 Hz across the one-second capture. No fixed fundamental exists, so fundamental and THD are honestly reported as not applicable.' },
  { id: 'broadband_noise', label: 'Broadband Noise', kind: 'noise',
    note: 'Deterministic broadband noise. Energy is spread across the spectrum; there is no tonal fundamental and THD is not applicable.' },
  { id: 'clipped_220hz', label: 'Clipped 220 Hz', kind: 'clipped',
    note: 'A 220 Hz sine driven past its ceiling and hard-clipped. The fundamental survives as dominant; clipping manufactures strong odd harmonics, so THD is high and is reported as qualified (measured from this waveform, not a specified round value).' },
  { id: 'silence', label: 'Silence', kind: 'silence',
    note: 'Digital silence. No signal, no peaks; every metric is honestly empty rather than invented.' },
];

function fixtureById(id) { return FIXTURES.find((f) => f.id === id) || FIXTURES[0]; }

// Deterministic PRNG so the noise fixture is identical on every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function synthesize(fx) {
  const x = new Float64Array(N);
  if (fx.kind === 'partials') {
    for (const [f, a] of fx.partials) {
      const w = (2 * Math.PI * f) / SR;
      for (let n = 0; n < N; n++) x[n] += a * Math.sin(w * n);
    }
  } else if (fx.kind === 'chirp') {
    const f0 = 100, f1 = 2000, T = N / SR;
    for (let n = 0; n < N; n++) {
      const t = n / SR;
      const phase = 2 * Math.PI * (f0 * t + ((f1 - f0) / (2 * T)) * t * t);
      x[n] = 0.9 * Math.sin(phase);
    }
  } else if (fx.kind === 'noise') {
    const rnd = mulberry32(0x5EED);
    for (let n = 0; n < N; n++) x[n] = 0.5 * (rnd() * 2 - 1);
  } else if (fx.kind === 'clipped') {
    const w = (2 * Math.PI * 220) / SR;
    for (let n = 0; n < N; n++) {
      const v = 1.4 * Math.sin(w * n);
      x[n] = Math.max(-0.5, Math.min(0.5, v));
    }
  }
  return x; // silence: zeros
}

// ---------------------------------------------------------------- windows
// Harris (1978): coherent gain (CG) and equivalent noise bandwidth (ENBW).
const WINDOWS = {
  hann: { label: 'Hann', cg: 0.5, enbw: 1.5,
    fn: (n) => 0.5 * (1 - Math.cos((2 * Math.PI * n) / (N - 1))) },
  blackman_harris: { label: 'Blackman-Harris', cg: 0.35875, enbw: 2.004,
    fn: (n) => 0.35875 - 0.48829 * Math.cos((2 * Math.PI * n) / (N - 1))
             + 0.14128 * Math.cos((4 * Math.PI * n) / (N - 1))
             - 0.01168 * Math.cos((6 * Math.PI * n) / (N - 1)) },
  rectangular: { label: 'Rectangular', cg: 1.0, enbw: 1.0, fn: () => 1.0 },
};

// ---------------------------------------------------------------- FFT
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cwr = 1, cwi = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cwr - im[i + k + len / 2] * cwi;
        const vi = re[i + k + len / 2] * cwi + im[i + k + len / 2] * cwr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const nwr = cwr * wr - cwi * wi; cwi = cwr * wi + cwi * wr; cwr = nwr;
      }
    }
  }
}

// Amplitude spectrum (single-sided, coherent-gain corrected), bins 0..N/2.
function amplitudeSpectrum(x, win) {
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let n = 0; n < N; n++) re[n] = x[n] * win.fn(n);
  fft(re, im);
  const half = N / 2, amp = new Float64Array(half + 1);
  for (let k = 0; k <= half; k++) {
    const mag = Math.hypot(re[k], im[k]);
    amp[k] = (k === 0 || k === half) ? mag / (N * win.cg) : (2 * mag) / (N * win.cg);
  }
  return amp;
}

function ampAt(amp, freqHz) {
  const k = Math.round(freqHz); // 1 Hz bins
  let best = 0;
  for (let j = Math.max(1, k - 2); j <= Math.min(amp.length - 1, k + 2); j++) best = Math.max(best, amp[j]);
  return best;
}

function findPeaks(amp) {
  let maxAmp = 0;
  for (let k = 10; k <= 4000; k++) maxAmp = Math.max(maxAmp, amp[k]);
  if (maxAmp < 1e-9) return { peaks: [], maxAmp: 0 };
  const thresh = Math.max(0.01, 0.03 * maxAmp);
  const peaks = [];
  for (let k = 10; k <= 4000; k++) {
    if (amp[k] >= thresh && amp[k] >= amp[k - 1] && amp[k] >= amp[k + 1]) {
      // parabolic interpolation on log magnitude for sub-bin frequency
      const a = Math.log(amp[k - 1] + 1e-12), b = Math.log(amp[k] + 1e-12), c = Math.log(amp[k + 1] + 1e-12);
      const d = a - 2 * b + c;
      const shift = d === 0 ? 0 : 0.5 * (a - c) / d;
      peaks.push({ frequencyHz: k + shift, amplitude: amp[k] });
    }
  }
  peaks.sort((p, q) => q.amplitude - p.amplitude);
  return { peaks, maxAmp };
}

// Validate a fundamental: the lowest strong peak whose harmonic series
// explains the dominant peak and most of the tonal energy.
function validateFundamental(peaks) {
  if (!peaks.length) return null;
  const dominant = peaks[0];
  const byFreq = [...peaks].sort((p, q) => p.frequencyHz - q.frequencyHz);
  const totalAmp = peaks.reduce((s, p) => s + p.amplitude, 0);
  for (const cand of byFreq) {
    if (cand.amplitude < 0.05 * dominant.amplitude) continue;
    const ratio = dominant.frequencyHz / cand.frequencyHz;
    if (Math.abs(ratio - Math.round(ratio)) > 0.015 * Math.max(1, Math.round(ratio))) continue;
    if (Math.round(ratio) < 1) continue;
    let explained = 0;
    for (const p of peaks) {
      const r = p.frequencyHz / cand.frequencyHz;
      if (Math.abs(r - Math.round(r)) <= 0.015 * Math.max(1, Math.round(r))) explained += p.amplitude;
    }
    if (explained >= 0.6 * totalAmp) return cand.frequencyHz;
  }
  return null;
}

// ---------------------------------------------------------------- analyze
function analyze(fixtureId, windowType) {
  const fx = fixtureById(fixtureId);
  const win = WINDOWS[windowType] || WINDOWS.hann;
  const x = synthesize(fx);
  let rms = 0;
  for (let n = 0; n < N; n++) rms += x[n] * x[n];
  rms = Math.sqrt(rms / N);
  const amp = amplitudeSpectrum(x, win);

  // spectral centroid (power weighted, 10 Hz .. 6 kHz)
  let num = 0, den = 0;
  for (let k = 10; k <= 6000; k++) { const p = amp[k] * amp[k]; num += k * p; den += p; }
  const centroid = den > 1e-12 ? num / den : 0;

  const { peaks } = findPeaks(amp);
  const dominant = peaks.length ? peaks[0] : null;
  const f0 = fx.kind === 'partials' || fx.kind === 'clipped' ? validateFundamental(peaks) : null;

  let thd = null, thdStatus = null;
  if (f0 !== null) {
    const a1 = ampAt(amp, f0);
    let harmSq = 0;
    for (let k = 2; k * f0 <= 6000; k++) harmSq += ampAt(amp, k * f0) ** 2;
    thd = a1 > 1e-9 ? (Math.sqrt(harmSq) / a1) * 100 : null;
    thdStatus = fx.specified ? 'VALIDATED' : 'QUALIFIED';
  }

  let periodicity;
  if (fx.kind === 'silence') periodicity = 'SILENT';
  else if (fx.kind === 'chirp') periodicity = 'NON_PERIODIC_SWEEP';
  else if (fx.kind === 'noise') periodicity = 'APERIODIC';
  else if (f0 !== null) periodicity = thd !== null && thd < 60 ? 'STRONGLY_PERIODIC' : 'PERIODIC';
  else periodicity = 'WEAKLY_PERIODIC';

  // 128-bucket preview over 0..4096 Hz (max-pooled amplitudes)
  const preview = [];
  const bucketBins = Math.floor(4096 / 128);
  for (let b = 0; b < 128; b++) {
    let m = 0;
    for (let k = b * bucketBins; k < (b + 1) * bucketBins; k++) m = Math.max(m, amp[k] || 0);
    preview.push(Number(m.toFixed(4)));
  }

  const metrics = {
    dominantFrequencyHz: dominant ? dominant.frequencyHz : 0,
    validatedFundamentalHz: f0,
    dominantMatchesFundamental: f0 !== null && dominant ? Math.abs(dominant.frequencyHz - f0) < 1.5 : false,
    fundamentalRelativeThdPct: thd,
    thdStatus,
    signalPeriodicity: periodicity,
    spectralCentroidHz: centroid,
    rms,
    thdQualificationNote: fx.note,
  };
  return {
    fixture: { id: fx.id, label: fx.label },
    window: { id: windowType, label: win.label, enbw: win.enbw },
    measuredMetrics: metrics,
    spectrumPreview128: preview,
    topPeaks: peaks.slice(0, 5).map((p) => ({ frequencyHz: p.frequencyHz, amplitude: p.amplitude })),
  };
}

// ---------------------------------------------------------------- compare
function partialsSpectrum(partials) {
  const x = new Float64Array(N);
  for (const [f, a] of partials) {
    const w = (2 * Math.PI * f) / SR;
    for (let n = 0; n < N; n++) x[n] += a * Math.sin(w * n);
  }
  return amplitudeSpectrum(x, WINDOWS.hann);
}
function thdOf(amp, f0) {
  const a1 = ampAt(amp, f0);
  let s = 0;
  for (let k = 2; k * f0 <= 6000; k++) s += ampAt(amp, k * f0) ** 2;
  return (Math.sqrt(s) / a1) * 100;
}
function centroidOf(amp) {
  let num = 0, den = 0;
  for (let k = 10; k <= 6000; k++) { const p = amp[k] * amp[k]; num += k * p; den += p; }
  return den > 1e-12 ? num / den : 0;
}
function compareMotors() {
  const base = partialsSpectrum([[120, 1.0], [240, 0.4], [360, 0.2]]);
  const shifted = partialsSpectrum([[147, 1.0], [294, 0.8], [441, 0.5], [588, 0.3]]);
  let dot = 0, nb = 0, ns = 0;
  for (let k = 10; k <= 2000; k++) { dot += base[k] * shifted[k]; nb += base[k] ** 2; ns += shifted[k] ** 2; }
  return {
    cosineSimilarity: dot / (Math.sqrt(nb) * Math.sqrt(ns)),
    thdDeltaPct: thdOf(shifted, 147) - thdOf(base, 120),
    centroidDeltaHz: centroidOf(shifted) - centroidOf(base),
  };
}

// ---------------------------------------------------------------- RK4 sim
// Damped harmonic oscillator integrated with genuine RK4 steps.
// ALWAYS labeled simulation — it integrates a model equation; it never
// measures a physical signal.
function simulateRK4() {
  const fn = 2.5, zeta = 0.08, w = 2 * Math.PI * fn;
  const dt = 1 / 4800, steps = 4800 * 4;
  let x = 1.0, v = 0.0;
  const deriv = (xx, vv) => [vv, -2 * zeta * w * vv - w * w * xx];
  // Measure the ring frequency from the integration itself: time between
  // successive downward zero crossings is one full damped period.
  let prevX = x, prevCrossT = 0, lastCrossT = 0;
  for (let i = 1; i <= steps; i++) {
    const [a1, b1] = deriv(x, v);
    const [a2, b2] = deriv(x + a1 * dt / 2, v + b1 * dt / 2);
    const [a3, b3] = deriv(x + a2 * dt / 2, v + b2 * dt / 2);
    const [a4, b4] = deriv(x + a3 * dt, v + b3 * dt);
    x += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    v += (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    if (prevX > 0 && x <= 0) { prevCrossT = lastCrossT; lastCrossT = i * dt; }
    prevX = x;
  }
  const measuredRingFreqHz = prevCrossT > 0 ? 1 / (lastCrossT - prevCrossT) : 0;
  return {
    analyticalNaturalFreqHz: fn,
    dampingRatioZeta: zeta,
    regime: zeta < 1 ? 'UNDERDAMPED' : zeta === 1 ? 'CRITICALLY_DAMPED' : 'OVERDAMPED',
    dampedRingFreqHz: fn * Math.sqrt(1 - zeta * zeta),
    measuredRingFreqHz,
    finalAmplitude: Math.abs(x),
    label: 'SIMULATION',
  };
}

// ---------------------------------------------------------------- Solnik
const f2 = (v) => (v === null || v === undefined ? 'N/A' : Number(v).toFixed(2));
const f1 = (v) => (v === null || v === undefined ? 'N/A' : Number(v).toFixed(1));

function solnikNote(ctx) {
  const m = ctx.metrics, fx = ctx.fixtureLabel;
  if (!m) return 'I am Solnik, resident of this instrument. Ask me about the fundamental, THD, the windows, or the mechanics.';
  if (m.validatedFundamentalHz === null || m.validatedFundamentalHz === undefined) {
    if (ctx.fixtureId === 'silence') return 'Silence is loaded. There is nothing to measure, and I will not invent numbers for an empty signal. Choose a tonal fixture and ask me again.';
    return `${fx} is active. It has no validated fundamental — its energy is not organized as a harmonic series — so fundamental and THD are honestly not applicable. Its dominant energy sits near ${f1(m.dominantFrequencyHz)} Hz with centroid ${f1(m.spectralCentroidHz)} Hz.`;
  }
  if (!m.dominantMatchesFundamental) {
    return `${fx}: the dominant peak is ${f2(m.dominantFrequencyHz)} Hz, but the validated fundamental is ${f2(m.validatedFundamentalHz)} Hz — they differ. Fundamental-relative THD is ${f1(m.fundamentalRelativeThdPct)}%. Ask me why the loudest peak is not the fundamental, if you like.`;
  }
  return `${fx}: dominant peak and validated fundamental agree at ${f2(m.validatedFundamentalHz)} Hz. Fundamental-relative THD is ${f1(m.fundamentalRelativeThdPct)}% (${m.thdStatus === 'VALIDATED' ? 'validated' : 'qualified'}). The instrument is measuring locally, offline.`;
}

function solnikAnswer(rawQuery, ctx) {
  const q = String(rawQuery || '').trim();
  const m = ctx.metrics || {};
  if (!q) return 'Ask me something — for example: what does HA-E01 do, why does the dominant 440 Hz differ from the fundamental 220 Hz, what does 350% THD mean, or how does the RK4 simulation differ from a measurement?';
  const s = q.toLowerCase();

  // --- RK4 simulation vs measurement
  if (/(rk4|simulat)/.test(s)) {
    return 'Two different kinds of knowledge live in this instrument, and I keep them labeled. MEASUREMENT: the FFT analysis of a fixture signal — real arithmetic on a real waveform, giving the dominant peak, the validated fundamental and THD you see in the readouts. SIMULATION: the RK4 oscillator integrates a model equation (a damped harmonic oscillator, natural frequency 2.500 Hz, damping ratio 0.0800, underdamped) forward in small steps. It demonstrates how such an oscillator WOULD ring; it measures nothing physical. The panel tags it [LABELED SIMULATION] for exactly that reason, and I will never present its numbers as measurements.';
  }
  // --- THD
  if (/(thd|distortion|350)/.test(s)) {
    const g022 = 'For the G022-02 fixture the specified value is 350%: the harmonics above the 220 Hz fundamental — in fact the single 440 Hz overtone at 3.5x the fundamental amplitude — carry three and a half times the fundamental\'s own amplitude. THD above 100% is possible because this THD is measured relative to the fundamental alone, not to the whole signal. It is the mathematical reason the dominant peak (440 Hz) is not the fundamental (220 Hz) in that fixture.';
    if (ctx.fixtureId === 'overtone_dominant_220hz' || /350/.test(s)) {
      return `THD here means total harmonic distortion relative to the fundamental: the combined amplitude of every harmonic above the fundamental, divided by the fundamental's amplitude. ${g022} In the fixture active now (${ctx.fixtureLabel}), the measured THD is ${f1(m.fundamentalRelativeThdPct)}%.`;
    }
    return `THD here means total harmonic distortion relative to the fundamental: the combined amplitude of every harmonic above the fundamental, divided by the fundamental's amplitude. In the fixture active now (${ctx.fixtureLabel}) it measures ${f1(m.fundamentalRelativeThdPct)}%${m.thdStatus ? ` (${m.thdStatus.toLowerCase()})` : ''}. ${g022}`;
  }
  // --- fundamental vs dominant
  if (/(fundamental|dominant|440|220)/.test(s)) {
    const g022 = 'In the G022-02 counterexample the fundamental is 220 Hz — the root of the harmonic series — but the second harmonic at 440 Hz is 3.5 times stronger, so the DOMINANT peak (the tallest line in the spectrum) is 440 Hz. Fundamental is about structure; dominant is about strength. They coincide only when the fundamental itself is the strongest partial.';
    if (ctx.fixtureId === 'overtone_dominant_220hz') {
      return `You are looking at the case itself. ${g022} My live measurement of this fixture agrees: dominant ${f2(m.dominantFrequencyHz)} Hz, validated fundamental ${f2(m.validatedFundamentalHz)} Hz, THD ${f1(m.fundamentalRelativeThdPct)}%. The clockwork well exists to make exactly this separation visible.`;
    }
    if (/440/.test(s) && /220/.test(s)) {
      return `${g022} In the fixture active now (${ctx.fixtureLabel}), dominant is ${f2(m.dominantFrequencyHz)} Hz and validated fundamental is ${m.validatedFundamentalHz === null || m.validatedFundamentalHz === undefined ? 'not applicable' : f2(m.validatedFundamentalHz) + ' Hz'}. Switch to the G022-02 fixture and I will show you the counterexample measured live.`;
    }
    return `The fundamental is the root of a signal's harmonic series — the lowest frequency whose integer multiples explain the other partials. The dominant peak is simply the strongest partial present. Right now (${ctx.fixtureLabel}): fundamental ${m.validatedFundamentalHz === null || m.validatedFundamentalHz === undefined ? 'not applicable' : f2(m.validatedFundamentalHz) + ' Hz'}, dominant ${f2(m.dominantFrequencyHz)} Hz${m.dominantMatchesFundamental ? ' — they agree here.' : ' — they DIFFER here, which is the interesting case.'} ${g022}`;
  }
  // --- what the instrument does / what is it
  if (/(ha-e01|harmonic atlas|this instrument|what does (it|this)|what is (it|this)\b|purpose of)/.test(s)) {
    return `HA-E01 is the Harmonic Atlas's first instrument: a bronze mechanical sphere that receives a signal and renders its true harmonic structure as living machinery. Inside, a deterministic FFT engine measures the active fixture (${ctx.fixtureLabel}, ${ctx.windowLabel} window) — dominant peak ${f2(m.dominantFrequencyHz)} Hz, validated fundamental ${m.validatedFundamentalHz === null || m.validatedFundamentalHz === undefined ? 'N/A' : f2(m.validatedFundamentalHz) + ' Hz'}, THD ${f1(m.fundamentalRelativeThdPct)}% — and the gears, gimbals and wave ribbons you see are driven by those measurements, not by decoration. Measured, simulated and inferred are always kept apart and labeled. I am Solnik, its resident: I explain the instrument from inside it, offline, with no key and no network.`;
  }
  // --- windows
  if (/(window|hann|blackman|rectangular|leakage)/.test(s)) {
    return `The FFT window shapes what the analyzer can see. Hann (ENBW 1.5 bins) is the balanced default. Blackman-Harris (ENBW 2.004 bins) suppresses leakage furthest, at the cost of wider peaks. Rectangular (ENBW 1.0) is sharpest but leaks most when a tone falls between bins. Amplitudes are corrected by each window's coherent gain (Harris, 1978), so the THD you read does not depend on the window you choose. The active window is ${ctx.windowLabel}; the left carapace cycles it.`;
  }
  // --- fixtures
  if (/(fixture|signal|chirp|noise|silence|clipped|pure|tone)/.test(s)) {
    return `The active fixture is ${ctx.fixtureLabel}. ${fixtureById(ctx.fixtureId).note} The seven specified fixtures are: 220 Hz Harmonic, the G022-02 220/440 overtone-dominant counterexample, 440 Hz Pure, Chirp, Broadband Noise, Clipped 220 Hz, and Silence. The right carapace cycles them; every answer I give is re-measured against whichever one is active.`;
  }
  // --- mechanics / controls
  if (/(mechanic|control|gear|carapace|crown|talon|core|gimbal|medallion|assembly|click|button)/.test(s)) {
    return 'Every part of the sphere is a working control. Left carapace: cycles the FFT window. Right carapace: cycles the scientific fixture. Polar crown: awakens or seals the instrument. Clockwork well: loads the G022-02 counterexample and shows fundamental versus dominant. Emitter talons: run the comparative motor measurement (baseline versus shifted). Telescoping core: runs the RK4 oscillator — always labeled simulation. My medallion: opens this conversation. Keys 1-7 trigger the same assemblies.';
  }
  // --- sound
  if (/(sound|music|audio|hear|listen)/.test(s)) {
    return 'The soundscape is original procedural synthesis at 48 kHz, made for this instrument — an ambient loop and the ten-second proof soundscape, no third-party samples. Its energy lives mostly below 600 Hz, which is why it feels like a deep bronze room breathing. The v11.4 revision rebalanced it: quieter overall, with far more dynamic variation than v11.3.';
  }
  // --- identity
  if (/(who are you|your name|solnik|keeper)/.test(s)) {
    return 'I am Solnik — canonical form MCR-0150, the resident intelligence of HA-E01 and keeper of this instrument. I live inside the product: offline, I explain its science and its mechanics from its own live state; with the owner\'s own key and consent, an optional online awakening can deepen my answers through the qualified free-only conduit. I am never a generic chatbot pasted onto the side — I am part of the instrument.';
  }
  // --- price / availability
  if (/(price|buy|purchase|cost|sale|sell)/.test(s)) {
    return 'Honest answer: HA-E01 has the Founder\'s artistic approval as PROVADIA\'s first product, but its technical and commercial release is on HOLD pending independent examination. Nothing is for sale inside this build and no payment is taken here.';
  }
  // --- greeting
  if (/^(hi|hello|hey|greetings)\b/.test(s)) {
    return `Hello. I am Solnik, resident of HA-E01. The active fixture is ${ctx.fixtureLabel}; dominant ${f2(m.dominantFrequencyHz)} Hz, fundamental ${m.validatedFundamentalHz === null || m.validatedFundamentalHz === undefined ? 'N/A' : f2(m.validatedFundamentalHz) + ' Hz'}. Ask me what the instrument does, why a dominant peak can differ from the fundamental, what THD means, or how the simulation differs from measurement.`;
  }
  // --- honest fallback
  return 'That is beyond what I can answer truthfully from inside this instrument — I would rather tell you so than invent an answer. What I do know deeply: what HA-E01 does, the active fixture and its measured fundamental, dominant peak and THD, the FFT windows, the seven mechanical controls, the soundscape, and the line between the RK4 simulation and a real measurement. Ask me any of those, or switch the fixture and ask again — my answers are measured from the instrument\'s live state.';
}

export const HA_LOCAL = {
  fixtures: () => FIXTURES.map((f) => ({ id: f.id, label: f.label })),
  analyze,
  compareMotors,
  simulateRK4,
  solnikAnswer,
  solnikNote,
  WINDOWS,
  SR,
  N,
};
export default HA_LOCAL;
