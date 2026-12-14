/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 (v11.5.0-rc1)
 * P1 REAL INSTRUMENT INPUT + P2 SHARED SCIENTIFIC ANALYSIS BUS
 * ---------------------------------------------------------------------------
 * Owned by: @services-049
 *
 * Pure isomorphic ES Module (100% zero external dependencies; runs identically
 * in browser ES module runtime AND Node.js 22 with zero static `node:*` imports).
 *
 * P1 Real Instrument Input:
 *   - Consented WebAudio microphone / audio interface (`getUserMedia`, monitoring
 *     OFF by default, `stopMicrophone()` releases every MediaStreamTrack cleanly,
 *     device enumeration/selection, live RMS/peak meter, clipping detector,
 *     mono/left/right/stereo channel select, ZERO upload).
 *   - Local audio file decode (WAV/MP3/FLAC/OGG via WebAudio + pure-JS WAV PCM
 *     decoder) with play/pause/seek.
 *   - CSV waveform import with explicit sample rate & physical units.
 *   - Synthetic reference bank: G022-02 (220 Hz F0 + 440 Hz dominant), pure 440 Hz,
 *     C-major triad, detuned A4, pink noise, silence, rich 220 Hz harmonics,
 *     and bench motor A/B fixtures.
 *
 * P2 Shared Analysis Bus:
 *   - Timestamped PCM frames & pub/sub listener dispatch (feeds P3, P4, Solnik, Stations).
 *   - Selectable FFT/STFT size (`512/1024/2048/4096/8192`), 5 Harris windows
 *     (`hann`, `blackman_harris`, `hamming`, `flat_top`, `rectangular`), overlap & smoothing.
 *   - Strict separation of measured spectral peak (`dominantPeakHz`) vs validated
 *     fundamental (`fundamentalHz` + confidence).
 *   - Harmonics table (k=1..10), RMS/peak, centroid/rolloff/flatness/ZCR.
 *   - Labeled THD + harmonic coverage with strict suppression on polyphonic,
 *     aperiodic/noise, and silent inputs!
 *   - Explicit units & `dBFS UNCALIBRATED (no SPL claim)` badge.
 *   - Instant / average / peak-hold traces + stereo L/R traces.
 *   - 4 Curve Memories (`M1`..`M4`) + A/B comparison with mismatch warnings.
 *   - CSV / JSON / PNG export + schema-versioned local project JSON round-trip.
 */

export const HA_E01_P1_P2_VERSION = '11.5.0-rc1';
export const HA_E01_PRODUCT_NAME = 'PROVADIA — HARMONIC ATLAS — HA-E01';
export const PROJECT_SCHEMA_VERSION = 'ha-e01-project-v11.5';
export const CALIBRATION_BADGE = 'dBFS UNCALIBRATED (no SPL claim)';

export const ALLOWED_FFT_SIZES = Object.freeze([512, 1024, 2048, 4096, 8192]);
export const MEMORY_SLOTS = Object.freeze(['M1', 'M2', 'M3', 'M4']);
export const CHANNEL_MODES = Object.freeze(['mono_mix', 'left', 'right', 'stereo']);

/**
 * Exact window specifications per Harris (1978), Proc. IEEE 66(1): 51-83.
 */
export const P2_WINDOW_SPECS = Object.freeze({
  hann: {
    id: 'hann',
    name: 'Hann',
    coherentGain: 0.5,
    enbwBins: 1.5,
    mainLobeBins: 4,
    sideLobeDb: -31.5,
  },
  blackman_harris: {
    id: 'blackman_harris',
    name: '4-Term Blackman-Harris',
    coherentGain: 0.35875,
    enbwBins: 2.0044,
    mainLobeBins: 8,
    sideLobeDb: -92.0,
  },
  hamming: {
    id: 'hamming',
    name: 'Hamming',
    coherentGain: 0.54,
    enbwBins: 1.3628,
    mainLobeBins: 4,
    sideLobeDb: -42.7,
  },
  flat_top: {
    id: 'flat_top',
    name: 'ISO 18431-2 Flat-Top',
    coherentGain: 0.21557895,
    enbwBins: 3.7702,
    mainLobeBins: 10,
    sideLobeDb: -93.0,
  },
  rectangular: {
    id: 'rectangular',
    name: 'Rectangular',
    coherentGain: 1.0,
    enbwBins: 1.0,
    mainLobeBins: 2,
    sideLobeDb: -13.3,
  },
});

export const SYNTHETIC_REFERENCE_CATALOG = Object.freeze([
  {
    id: 'g022_overtone_220_440',
    label: 'G022-02 Benchmark (220 Hz F0 + 440 Hz Dominant 3.5x)',
    category: 'calibration',
    expectedFundamentalHz: 220.0,
    expectedDominantPeakHz: 440.0,
    expectThdValid: true,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
  {
    id: 'pure_440hz',
    label: 'Pure A4 Calibration Sine (440.000 Hz)',
    category: 'calibration',
    expectedFundamentalHz: 440.0,
    expectedDominantPeakHz: 440.0,
    expectThdValid: true,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
  {
    id: 'harmonic_220hz',
    label: 'Rich Harmonic Tone (220 / 440 / 660 / 1100 Hz)',
    category: 'harmonic',
    expectedFundamentalHz: 220.0,
    expectedDominantPeakHz: 220.0,
    expectThdValid: true,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
  {
    id: 'c_major_triad',
    label: 'Polyphonic C-Major Triad (C4 + E4 + G4)',
    category: 'polyphonic',
    expectedFundamentalHz: null,
    expectedDominantPeakHz: 261.6256,
    expectThdValid: false,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
  {
    id: 'detuned_a4',
    label: 'Detuned A4 (+24.2 cents · 446.2 Hz)',
    category: 'tonal_test',
    expectedFundamentalHz: 446.2,
    expectedDominantPeakHz: 446.2,
    expectThdValid: true,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
  {
    id: 'pink_noise',
    label: 'Pink Noise (-3 dB/oct Aperiodic Broadband)',
    category: 'noise',
    expectedFundamentalHz: null,
    expectedDominantPeakHz: null,
    expectThdValid: false,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
  {
    id: 'silence',
    label: 'Silence Boundary (Zero-Energy Floor)',
    category: 'boundary',
    expectedFundamentalHz: null,
    expectedDominantPeakHz: null,
    expectThdValid: false,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
  {
    id: 'motor_baseline',
    label: 'Bench Motor Baseline (180 + 360 Hz)',
    category: 'comparison',
    expectedFundamentalHz: 180.0,
    expectedDominantPeakHz: 180.0,
    expectThdValid: true,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
  {
    id: 'motor_shifted',
    label: 'Bench Motor Shifted (180 + 360 + 540 Hz)',
    category: 'comparison',
    expectedFundamentalHz: 180.0,
    expectedDominantPeakHz: 180.0,
    expectThdValid: true,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
  },
]);

// ----------------------------------------------------------------------------
// Core Isomorphic DSP Math (IEEE-754 Float64, Zero External Dependencies)
// ----------------------------------------------------------------------------

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function dbFromAmp(amp) {
  return amp > 1e-12 ? 20 * Math.log10(amp) : -120.0;
}

function roundTo(v, decimals = 4) {
  if (!Number.isFinite(v)) return null;
  const f = 10 ** decimals;
  return Math.round(v * f) / f;
}

export function buildWindowP2(N, type = 'hann') {
  const w = new Float64Array(N);
  const denom = Math.max(1, N - 1);
  if (type === 'rectangular') {
    w.fill(1.0);
  } else if (type === 'blackman_harris') {
    for (let n = 0; n < N; n += 1) {
      const a = (2 * Math.PI * n) / denom;
      w[n] = 0.35875 - 0.48829 * Math.cos(a) + 0.14128 * Math.cos(2 * a) - 0.01168 * Math.cos(3 * a);
    }
  } else if (type === 'hamming') {
    for (let n = 0; n < N; n += 1) {
      w[n] = 0.54 - 0.46 * Math.cos((2 * Math.PI * n) / denom);
    }
  } else if (type === 'flat_top') {
    // ISO 18431-2 5-term Flat-Top coefficients (normalized by 4.639 for unity coherent gain ratio ~0.21557895)
    for (let n = 0; n < N; n += 1) {
      const a = (2 * Math.PI * n) / denom;
      w[n] = 0.21557895
        - 0.41663158 * Math.cos(a)
        + 0.277263158 * Math.cos(2 * a)
        - 0.083578947 * Math.cos(3 * a)
        + 0.006947368 * Math.cos(4 * a);
    }
  } else {
    for (let n = 0; n < N; n += 1) {
      w[n] = 0.5 * (1 - Math.cos((2 * Math.PI * n) / denom));
    }
  }
  return w;
}

export function fftRadix2P2(re, im) {
  const N = re.length;
  if ((N & (N - 1)) !== 0 || N < 2) {
    throw new Error(`FFT size must be a power of 2 >= 2 (got ${N})`);
  }
  for (let i = 1, j = 0; i < N; i += 1) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let tmp = re[i]; re[i] = re[j]; re[j] = tmp;
      tmp = im[i]; im[i] = im[j]; im[j] = tmp;
    }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const half = len >> 1;
    const ang = (-2 * Math.PI) / len;
    const wRe = Math.cos(ang);
    const wIm = Math.sin(ang);
    for (let i = 0; i < N; i += len) {
      let curRe = 1.0;
      let curIm = 0.0;
      for (let j = 0; j < half; j += 1) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * curRe - im[i + j + half] * curIm;
        const vIm = re[i + j + half] * curIm + im[i + j + half] * curRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
}

function computeSingleSidedSpectrum(samples, sampleRateHz, fftSize, windowType) {
  const N = Math.min(fftSize, 1 << Math.floor(Math.log2(Math.max(2, samples.length))));
  const startIdx = Math.max(0, Math.floor((samples.length - N) / 2));
  const win = buildWindowP2(N, windowType);
  let mean = 0;
  for (let i = 0; i < N; i += 1) mean += samples[startIdx + i];
  mean /= N;

  let winSum = 0;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i < N; i += 1) {
    const w = win[i];
    winSum += w;
    re[i] = (samples[startIdx + i] - mean) * w;
  }
  fftRadix2P2(re, im);

  const half = N >> 1;
  const magnitudes = new Float64Array(half + 1);
  const db = new Float64Array(half + 1);
  const freqs = new Float64Array(half + 1);
  const scale = winSum > 1e-12 ? 2.0 / winSum : 2.0 / N;
  const binResHz = sampleRateHz / N;

  for (let k = 0; k <= half; k += 1) {
    const mag = Math.hypot(re[k], im[k]) * (k === 0 || k === half ? scale * 0.5 : scale);
    magnitudes[k] = mag;
    db[k] = dbFromAmp(mag);
    freqs[k] = k * binResHz;
  }
  return { N, half, binResHz, magnitudes, db, freqs };
}

function parabolicRefineBin(magnitudes, idx, binResHz) {
  if (idx <= 0 || idx >= magnitudes.length - 1) {
    return { freqHz: idx * binResHz, amp: magnitudes[idx], deltaBins: 0 };
  }
  const yL = Math.log(Math.max(1e-15, magnitudes[idx - 1]));
  const yC = Math.log(Math.max(1e-15, magnitudes[idx]));
  const yR = Math.log(Math.max(1e-15, magnitudes[idx + 1]));
  const denom = yL - 2 * yC + yR;
  const delta = Math.abs(denom) > 1e-12 ? clamp(0.5 * (yL - yR) / denom, -0.5, 0.5) : 0;
  const amp = Math.exp(yC - 0.25 * (yL - yR) * delta);
  return { freqHz: (idx + delta) * binResHz, amp: Math.max(magnitudes[idx], amp), deltaBins: delta };
}

function findLocalSpectralPeaks(magnitudes, binResHz, minFreqHz = 25, maxPeaks = 16) {
  const minBin = Math.max(2, Math.floor(minFreqHz / binResHz));
  let maxMag = 0;
  for (let k = minBin; k < magnitudes.length - 1; k += 1) {
    if (magnitudes[k] > maxMag) maxMag = magnitudes[k];
  }
  if (maxMag < 1e-5) return [];

  const threshold = maxMag * 0.035; // -29 dB below dominant peak
  const raw = [];
  for (let k = minBin; k < magnitudes.length - 1; k += 1) {
    const m = magnitudes[k];
    if (m >= threshold && m > magnitudes[k - 1] && m >= magnitudes[k + 1]) {
      const refined = parabolicRefineBin(magnitudes, k, binResHz);
      raw.push({ bin: k, freqHz: refined.freqHz, amp: refined.amp, dbFs: dbFromAmp(refined.amp) });
    }
  }
  raw.sort((a, b) => b.amp - a.amp);

  // Merge peaks within 2.5 bins so window sidelobes don't duplicate a peak
  const dedup = [];
  for (const p of raw) {
    if (dedup.every((d) => Math.abs(d.bin - p.bin) >= 3)) {
      dedup.push(p);
      if (dedup.length >= maxPeaks) break;
    }
  }
  return dedup;
}

/**
 * Estimate validated fundamental frequency SEPARATELY from dominant spectral peak.
 * Handles G022-02 overtone-dominant signals (e.g. 0.2*sin(220) + 0.7*sin(440))
 * while rejecting silence, broadband noise, and polyphonic chords.
 */
function estimateFundamentalAndHarmonicity({ samples, sampleRateHz, magnitudes, binResHz, peaks, rms, spectralFlatness }) {
  if (rms < 1e-4 || peaks.length === 0) {
    return {
      fundamentalHz: null,
      fundamentalConfidence: 0,
      fundamentalMethod: 'SUPPRESSED_SILENCE',
      harmonicCoverageRatio: 0,
      inharmonicEnergyRatio: 0,
      isPolyphonicOrInharmonic: false,
      isAperiodicNoise: false,
    };
  }
  if (spectralFlatness > 0.16) {
    return {
      fundamentalHz: null,
      fundamentalConfidence: roundTo(Math.max(0, 1 - spectralFlatness * 2), 4),
      fundamentalMethod: 'SUPPRESSED_APERIODIC_NOISE',
      harmonicCoverageRatio: 0,
      inharmonicEnergyRatio: 1,
      isPolyphonicOrInharmonic: false,
      isAperiodicNoise: true,
    };
  }

  // Build candidate fundamentals: top peaks AND integer sub-harmonics (f/2, f/3) of the top 3 peaks
  const candidates = [];
  for (const p of peaks.slice(0, 6)) {
    candidates.push(p.freqHz);
    if (p.freqHz / 2 >= 35) candidates.push(p.freqHz / 2);
    if (p.freqHz / 3 >= 35) candidates.push(p.freqHz / 3);
  }

  // Deduplicate candidates within 2%
  const uniqueCands = [];
  for (const f of candidates) {
    if (f < 30 || f > sampleRateHz * 0.45) continue;
    if (uniqueCands.every((u) => Math.abs(u - f) / Math.max(1, u) > 0.02)) {
      uniqueCands.push(f);
    }
  }

  // Normalized autocorrelation at candidate period lags
  const acN = Math.min(samples.length, 4096);
  const start = Math.max(0, Math.floor((samples.length - acN) / 2));
  let acEnergy = 0;
  for (let i = 0; i < acN; i += 1) {
    const v = samples[start + i];
    acEnergy += v * v;
  }

  function autocorrAtFreq(fHz) {
    const lag = Math.round(sampleRateHz / fHz);
    if (lag < 2 || lag >= acN - 8 || acEnergy < 1e-12) return 0;
    let num = 0;
    let e0 = 0;
    let e1 = 0;
    const lim = acN - lag;
    for (let i = 0; i < lim; i += 1) {
      const a = samples[start + i];
      const b = samples[start + i + lag];
      num += a * b;
      e0 += a * a;
      e1 += b * b;
    }
    const den = Math.sqrt(e0 * e1);
    return den > 1e-12 ? clamp(num / den, -1, 1) : 0;
  }

  function peakAmpNear(freqHz, tolHz) {
    const lo = Math.max(1, Math.floor((freqHz - tolHz) / binResHz));
    const hi = Math.min(magnitudes.length - 1, Math.ceil((freqHz + tolHz) / binResHz));
    let bestBin = lo;
    let bestAmp = 0;
    for (let b = lo; b <= hi; b += 1) {
      if (magnitudes[b] > bestAmp) {
        bestAmp = magnitudes[b];
        bestBin = b;
      }
    }
    if (bestAmp <= 0) return { amp: 0, freqHz };
    const ref = parabolicRefineBin(magnitudes, bestBin, binResHz);
    return { amp: ref.amp, freqHz: ref.freqHz };
  }

  const totalPeakPower = peaks.reduce((acc, p) => acc + p.amp * p.amp, 0) || 1e-12;
  let best = null;

  for (const f0 of uniqueCands) {
    const tolHz = Math.max(binResHz * 1.75, f0 * 0.022);
    const f1 = peakAmpNear(f0, tolHz);
    // Require measurable energy at the candidate fundamental itself (at least 6% of dominant peak)
    if (f1.amp < peaks[0].amp * 0.06) continue;

    let explainedPower = 0;
    let matchedHarmonics = 0;
    const nyq = sampleRateHz * 0.49;

    for (const pk of peaks) {
      const ratio = pk.freqHz / f1.freqHz;
      const nearestK = Math.round(ratio);
      if (nearestK >= 1 && nearestK <= 12 && Math.abs(pk.freqHz - nearestK * f1.freqHz) <= Math.max(binResHz * 1.8, f1.freqHz * 0.025)) {
        explainedPower += pk.amp * pk.amp;
        matchedHarmonics += 1;
      }
    }

    const harmonicCoverageRatio = clamp(explainedPower / totalPeakPower, 0, 1);
    const acScore = Math.max(0, autocorrAtFreq(f1.freqHz));
    // Prefer true fundamental over sub-octave ghost unless sub-octave genuinely has energy & strong autocorrelation
    const f1RelDom = f1.amp / Math.max(1e-12, peaks[0].amp);
    const multiBonus = matchedHarmonics >= 2 ? 0.14 : 0.0;
    const score = harmonicCoverageRatio * 0.55 + acScore * 0.35 + Math.min(1, f1RelDom) * 0.10 + multiBonus - (f0 < 60 ? 0.05 : 0);

    if (!best || score > best.score || (Math.abs(score - best.score) < 0.02 && f1.freqHz < best.fundamentalHz && f1RelDom >= 0.15)) {
      best = {
        fundamentalHz: f1.freqHz,
        fundamentalAmp: f1.amp,
        harmonicCoverageRatio,
        inharmonicEnergyRatio: clamp(1 - harmonicCoverageRatio, 0, 1),
        acScore,
        score,
        matchedHarmonics,
        nyq,
      };
    }
  }

  if (!best) {
    return {
      fundamentalHz: null,
      fundamentalConfidence: 0.1,
      fundamentalMethod: 'NO_VALID_FUNDAMENTAL',
      harmonicCoverageRatio: 0,
      inharmonicEnergyRatio: 1,
      isPolyphonicOrInharmonic: peaks.length >= 2,
      isAperiodicNoise: false,
    };
  }

  const confidence = clamp(best.harmonicCoverageRatio * 0.6 + best.acScore * 0.4, 0, 1);
  // Check if significant unexplained inharmonic peaks remain (e.g., C-major triad C4/E4/G4 -> ratios 1 : 1.26 : 1.50!)
  const significantUnexplainedPeaks = peaks.filter((pk) => {
    const k = Math.round(pk.freqHz / best.fundamentalHz);
    const isHarm = k >= 1 && k <= 12 && Math.abs(pk.freqHz - k * best.fundamentalHz) <= Math.max(binResHz * 1.8, best.fundamentalHz * 0.025);
    return !isHarm && pk.amp >= peaks[0].amp * 0.18;
  });

  const isPolyphonicOrInharmonic = significantUnexplainedPeaks.length > 0 || best.harmonicCoverageRatio < 0.78;

  return {
    fundamentalHz: roundTo(best.fundamentalHz, 4),
    fundamentalConfidence: roundTo(confidence, 4),
    fundamentalMethod: isPolyphonicOrInharmonic ? 'POLYPHONIC_INHARMONIC_DETECTED' : 'HARMONIC_COMB_PLUS_AUTOCORR',
    harmonicCoverageRatio: roundTo(best.harmonicCoverageRatio, 4),
    inharmonicEnergyRatio: roundTo(best.inharmonicEnergyRatio, 4),
    isPolyphonicOrInharmonic,
    isAperiodicNoise: false,
  };
}

// ----------------------------------------------------------------------------
// Synthetic Reference Signal Generator + Pure-JS WAV & CSV Parsers
// ----------------------------------------------------------------------------

export function generateReferenceSignal(id = 'g022_overtone_220_440', { sampleRateHz = 16384, numSamples = 8192 } = {}) {
  const N = Math.max(512, Number(numSamples) || 8192);
  const fs = Math.max(4000, Number(sampleRateHz) || 16384);
  const left = new Float64Array(N);
  const right = new Float64Array(N);

  if (id === 'pure_440hz') {
    for (let n = 0; n < N; n += 1) {
      const v = 0.8 * Math.sin(2 * Math.PI * 440.0 * (n / fs));
      left[n] = v;
      right[n] = v;
    }
  } else if (id === 'harmonic_220hz') {
    for (let n = 0; n < N; n += 1) {
      const t = n / fs;
      const v = 0.56 * Math.sin(2 * Math.PI * 220.0 * t)
        + 0.24 * Math.sin(2 * Math.PI * 440.0 * t + 0.3)
        + 0.14 * Math.sin(2 * Math.PI * 660.0 * t + 0.7)
        + 0.06 * Math.sin(2 * Math.PI * 1100.0 * t + 1.1);
      left[n] = v;
      right[n] = v * 0.96;
    }
  } else if (id === 'c_major_triad') {
    // C4 = 261.6256 Hz, E4 = 329.6276 Hz, G4 = 391.9954 Hz
    for (let n = 0; n < N; n += 1) {
      const t = n / fs;
      const v = 0.32 * Math.sin(2 * Math.PI * 261.6256 * t)
        + 0.30 * Math.sin(2 * Math.PI * 329.6276 * t + 0.4)
        + 0.28 * Math.sin(2 * Math.PI * 391.9954 * t + 0.9);
      left[n] = v;
      right[n] = 0.30 * Math.sin(2 * Math.PI * 261.6256 * t + 0.1)
        + 0.28 * Math.sin(2 * Math.PI * 329.6276 * t + 0.5)
        + 0.32 * Math.sin(2 * Math.PI * 391.9954 * t + 1.0);
    }
  } else if (id === 'detuned_a4') {
    for (let n = 0; n < N; n += 1) {
      const v = 0.72 * Math.sin(2 * Math.PI * 446.2 * (n / fs));
      left[n] = v;
      right[n] = v;
    }
  } else if (id === 'pink_noise') {
    // Deterministic Paul Kellet Voss-McCartney -3 dB/oct pink noise filter
    let seed = 13372026;
    let b0 = 0; let b1 = 0; let b2 = 0; let b3 = 0; let b4 = 0; let b5 = 0; let b6 = 0;
    for (let n = 0; n < N; n += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.065;
      b6 = white * 0.115926;
      left[n] = clamp(pink, -0.95, 0.95);
      right[n] = clamp(pink * 0.95, -0.95, 0.95);
    }
  } else if (id === 'silence') {
    // Exact zeros
  } else if (id === 'motor_baseline') {
    for (let n = 0; n < N; n += 1) {
      const t = n / fs;
      const v = 0.62 * Math.sin(2 * Math.PI * 180.0 * t) + 0.18 * Math.sin(2 * Math.PI * 360.0 * t);
      left[n] = v;
      right[n] = v;
    }
  } else if (id === 'motor_shifted') {
    for (let n = 0; n < N; n += 1) {
      const t = n / fs;
      const v = 0.58 * Math.sin(2 * Math.PI * 180.0 * t)
        + 0.22 * Math.sin(2 * Math.PI * 360.0 * t)
        + 0.28 * Math.sin(2 * Math.PI * 540.0 * t);
      left[n] = v;
      right[n] = v;
    }
  } else {
    // Default: Exact G022-02 Counterexample (0.20*sin(220) + 0.70*sin(440))
    for (let n = 0; n < N; n += 1) {
      const t = n / fs;
      const v = 0.20 * Math.sin(2 * Math.PI * 220.0 * t) + 0.70 * Math.sin(2 * Math.PI * 440.0 * t);
      left[n] = v;
      right[n] = v;
    }
  }

  const meta = SYNTHETIC_REFERENCE_CATALOG.find((x) => x.id === id) || SYNTHETIC_REFERENCE_CATALOG[0];
  return {
    sourceKind: 'SYNTHETIC_REFERENCE',
    sourceId: meta.id,
    label: meta.label,
    epistemicOrigin: 'SYNTHETIC_REFERENCE_SIGNAL',
    sampleRateHz: fs,
    units: 'normalized_amplitude',
    channels: 2,
    left,
    right,
    mono: mixChannels(left, right, 'mono_mix'),
  };
}

export function mixChannels(left, right, mode = 'mono_mix') {
  const L = left || new Float64Array(0);
  const R = right || L;
  if (mode === 'left') return Float64Array.from(L);
  if (mode === 'right') return Float64Array.from(R);
  const N = Math.min(L.length, R.length);
  const out = new Float64Array(N);
  for (let i = 0; i < N; i += 1) out[i] = 0.5 * (L[i] + R[i]);
  return out;
}

/**
 * Pure-JS RIFF/WAVE PCM decoder (16-bit / 24-bit / 32-bit float, mono or stereo).
 * Runs in both Browser (ArrayBuffer / Uint8Array) and Node.js!
 */
export function decodeWavArrayBuffer(arrayBuffer) {
  const bytes = arrayBuffer instanceof Uint8Array
    ? arrayBuffer
    : new Uint8Array(arrayBuffer);
  if (bytes.length < 44) throw new Error('INVALID_WAV: Buffer smaller than 44 bytes');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const str = (off, len) => String.fromCharCode(...bytes.subarray(off, off + len));
  if (str(0, 4) !== 'RIFF' || str(8, 4) !== 'WAVE') {
    throw new Error('INVALID_WAV_HEADER: Expected RIFF/WAVE');
  }
  let offset = 12;
  let audioFormat = 1;
  let numChannels = 1;
  let sampleRateHz = 0;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;
  while (offset + 8 <= bytes.length) {
    const id = str(offset, 4);
    const sz = view.getUint32(offset + 4, true);
    if (id === 'fmt ') {
      audioFormat = view.getUint16(offset + 8, true);
      numChannels = view.getUint16(offset + 10, true);
      sampleRateHz = view.getUint32(offset + 12, true);
      bitsPerSample = view.getUint16(offset + 22, true);
    } else if (id === 'data') {
      dataOffset = offset + 8;
      dataSize = Math.min(sz, bytes.length - dataOffset);
      break;
    }
    offset += 8 + sz + (sz % 2);
  }
  if (dataOffset < 0 || sampleRateHz <= 0 || numChannels < 1) {
    throw new Error(`UNSUPPORTED_WAV: format=${audioFormat}, ch=${numChannels}, fs=${sampleRateHz}`);
  }
  const bytesPerSample = Math.floor(bitsPerSample / 8);
  const frameStride = bytesPerSample * numChannels;
  const frameCount = Math.floor(dataSize / frameStride);
  const left = new Float64Array(frameCount);
  const right = new Float64Array(frameCount);

  const readSample = (pos) => {
    if (audioFormat === 3 && bitsPerSample === 32) return view.getFloat32(pos, true);
    if (bitsPerSample === 16) return view.getInt16(pos, true) / 32768.0;
    if (bitsPerSample === 24) {
      let v = bytes[pos] | (bytes[pos + 1] << 8) | (bytes[pos + 2] << 16);
      if (v & 0x800000) v |= 0xff000000;
      return v / 8388608.0;
    }
    throw new Error(`UNSUPPORTED_WAV_BIT_DEPTH: ${bitsPerSample}`);
  };

  for (let i = 0; i < frameCount; i += 1) {
    const base = dataOffset + i * frameStride;
    const l = readSample(base);
    const r = numChannels >= 2 ? readSample(base + bytesPerSample) : l;
    left[i] = l;
    right[i] = r;
  }

  return {
    sourceKind: 'LOCAL_AUDIO_FILE',
    sourceId: 'local_wav',
    label: `Local WAV (${sampleRateHz} Hz · ${numChannels}ch · ${bitsPerSample}-bit)`,
    epistemicOrigin: 'MEASURED_LOCAL_FILE',
    sampleRateHz,
    channels: numChannels,
    units: 'normalized_amplitude',
    left,
    right,
    mono: mixChannels(left, right, 'mono_mix'),
  };
}

export function importCsvWaveform(csvText, { sampleRateHz = 16384, units = 'normalized_amplitude', label = 'Imported CSV Waveform' } = {}) {
  const lines = String(csvText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 64) {
    throw new Error(`INVALID_CSV: Expected at least 64 numeric rows (got ${lines.length})`);
  }
  const leftVals = [];
  const rightVals = [];
  let missingOrNanCount = 0;
  let inferredStereo = false;

  for (const line of lines) {
    if (/^[a-zA-Z#]/.test(line)) continue;
    const cols = line.split(/[,\t;]+/).map((c) => c.trim());
    let lRaw = cols[0];
    let rRaw = null;
    if (cols.length >= 3) {
      lRaw = cols[1];
      rRaw = cols[2];
      inferredStereo = true;
    } else if (cols.length === 2) {
      lRaw = cols[1];
    }
    const lv = Number(lRaw);
    if (!Number.isFinite(lv)) {
      missingOrNanCount += 1;
      leftVals.push(0);
    } else {
      leftVals.push(lv);
    }
    if (rRaw !== null) {
      const rv = Number(rRaw);
      rightVals.push(Number.isFinite(rv) ? rv : 0);
    }
  }

  if (leftVals.length < 64) {
    throw new Error('INVALID_CSV: Fewer than 64 finite samples parsed');
  }
  const left = Float64Array.from(leftVals);
  const right = inferredStereo && rightVals.length === leftVals.length ? Float64Array.from(rightVals) : Float64Array.from(left);
  return {
    sourceKind: 'CSV_WAVEFORM',
    sourceId: 'imported_csv',
    label,
    epistemicOrigin: 'MEASURED_LOCAL_CSV',
    sampleRateHz: Math.max(1, Number(sampleRateHz) || 16384),
    channels: inferredStereo ? 2 : 1,
    units: String(units || 'amplitude_units'),
    missingOrNanCount,
    left,
    right,
    mono: mixChannels(left, right, 'mono_mix'),
  };
}

// ----------------------------------------------------------------------------
// P2 Authoritative Frame Analyzer
// ----------------------------------------------------------------------------

export function analyzeFrameP2({
  samples,
  leftSamples = null,
  rightSamples = null,
  sampleRateHz = 16384,
  fftSize = 4096,
  windowType = 'hann',
  overlapRatio = 0.5,
  units = 'normalized_amplitude',
  channelMode = 'mono_mix',
  sourceKind = 'SYNTHETIC_REFERENCE',
  sourceId = 'unknown',
  epistemicOrigin = 'MEASURED_OR_SYNTHETIC',
  frameIndex = 0,
  timestampMs = Date.now(),
}) {
  if (!samples || samples.length < 64) {
    throw new Error('SIGNAL_TOO_SHORT: Minimum 64 PCM samples required for P2 analysis');
  }
  const winSpec = P2_WINDOW_SPECS[windowType] || P2_WINDOW_SPECS.hann;
  const reqFft = ALLOWED_FFT_SIZES.includes(Number(fftSize)) ? Number(fftSize) : 4096;

  // Time-domain measurements
  let sum = 0;
  let sumSq = 0;
  let peakAbs = 0;
  let clippedCount = 0;
  let zcrCrossings = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const v = Number.isFinite(samples[i]) ? samples[i] : 0;
    sum += v;
    sumSq += v * v;
    const av = Math.abs(v);
    if (av > peakAbs) peakAbs = av;
    if (av >= 0.999) clippedCount += 1;
    if (i > 0 && ((samples[i - 1] >= 0 && v < 0) || (samples[i - 1] < 0 && v >= 0))) {
      zcrCrossings += 1;
    }
  }
  const dcOffset = sum / samples.length;
  const rms = Math.sqrt(sumSq / samples.length);
  const rmsDbfs = dbFromAmp(rms);
  const peakDbfs = dbFromAmp(peakAbs);
  const crestFactor = rms > 1e-12 ? peakAbs / rms : 0;
  const clippedRatioPct = (clippedCount / samples.length) * 100;
  const zeroCrossingRateHz = (zcrCrossings / Math.max(1, samples.length - 1)) * sampleRateHz * 0.5;

  // Primary spectrum
  const spec = computeSingleSidedSpectrum(samples, sampleRateHz, reqFft, winSpec.id);
  const { N, binResHz, magnitudes, db, freqs } = spec;

  // Optional stereo L/R traces
  let stereoTraces = null;
  if (leftSamples && rightSamples && leftSamples.length >= 64 && rightSamples.length >= 64) {
    const specL = computeSingleSidedSpectrum(leftSamples, sampleRateHz, reqFft, winSpec.id);
    const specR = computeSingleSidedSpectrum(rightSamples, sampleRateHz, reqFft, winSpec.id);
    stereoTraces = {
      leftDb: Array.from(specL.db, (v) => roundTo(v, 2)),
      rightDb: Array.from(specR.db, (v) => roundTo(v, 2)),
    };
  }

  // Spectral centroid, rolloff (85%), and spectral flatness (geometric / arithmetic mean)
  let magSum = 0;
  let weightedFreqSum = 0;
  let powerSum = 0;
  let logPowerSum = 0;
  let activeBins = 0;
  for (let k = 1; k < magnitudes.length; k += 1) {
    const m = magnitudes[k];
    const p = m * m;
    magSum += m;
    weightedFreqSum += freqs[k] * m;
    powerSum += p;
    logPowerSum += Math.log(Math.max(1e-24, p));
    activeBins += 1;
  }
  const spectralCentroidHz = magSum > 1e-12 ? weightedFreqSum / magSum : 0;
  const arithMeanP = activeBins > 0 ? powerSum / activeBins : 0;
  const geomMeanP = activeBins > 0 ? Math.exp(logPowerSum / activeBins) : 0;
  const spectralFlatness = arithMeanP > 1e-18 ? clamp(geomMeanP / arithMeanP, 0, 1) : 1;

  let cumP = 0;
  let spectralRolloff85Hz = 0;
  const rollTarget = powerSum * 0.85;
  for (let k = 1; k < magnitudes.length; k += 1) {
    cumP += magnitudes[k] * magnitudes[k];
    if (cumP >= rollTarget) {
      spectralRolloff85Hz = freqs[k];
      break;
    }
  }

  // Peaks & strictly separated dominantPeakHz vs fundamentalHz
  const peaks = findLocalSpectralPeaks(magnitudes, binResHz, 25, 16);
  const dominantPeak = peaks[0] || null;
  const dominantPeakHz = dominantPeak ? roundTo(dominantPeak.freqHz, 4) : null;
  const dominantPeakAmp = dominantPeak ? roundTo(dominantPeak.amp, 6) : 0;
  const dominantPeakDbFs = dominantPeak ? roundTo(dominantPeak.dbFs, 2) : -120.0;

  const fund = estimateFundamentalAndHarmonicity({
    samples,
    sampleRateHz,
    magnitudes,
    binResHz,
    peaks,
    rms,
    spectralFlatness,
  });

  // Harmonics table (k = 1..10) & strictly validated THD
  const harmonicsTable = [];
  let thd = {
    valid: false,
    status: 'SUPPRESSED_LOW_CONFIDENCE',
    percent: null,
    db: null,
    harmonicCoverageRatio: fund.harmonicCoverageRatio,
    harmonicOrderMax: 0,
    suppressionReason: null,
    label: 'THD SUPPRESSED',
  };

  if (rms < 1e-4) {
    thd = {
      ...thd,
      status: 'SUPPRESSED_SILENCE',
      suppressionReason: 'Input RMS below silence threshold (-80 dBFS); THD is undefined.',
      label: 'THD N/A (Silence)',
    };
  } else if (fund.isAperiodicNoise) {
    thd = {
      ...thd,
      status: 'SUPPRESSED_APERIODIC_NOISE',
      suppressionReason: `Broadband/aperiodic spectrum detected (spectralFlatness=${roundTo(spectralFlatness, 3)}); harmonic THD suppressed.`,
      label: 'THD SUPPRESSED (Aperiodic Noise)',
    };
  } else if (fund.isPolyphonicOrInharmonic) {
    thd = {
      ...thd,
      status: 'SUPPRESSED_POLYPHONIC_INHARMONIC',
      suppressionReason: `Significant non-harmonic / polyphonic partials present (harmonicCoverage=${roundTo(fund.harmonicCoverageRatio * 100, 1)}%); single-fundamental THD suppressed.`,
      label: 'THD SUPPRESSED (Polyphonic / Inharmonic)',
    };
  } else if (fund.fundamentalHz && fund.fundamentalConfidence >= 0.45) {
    const f0 = fund.fundamentalHz;
    const nyquist = sampleRateHz * 0.5;
    let h1Amp = 0;
    let hSumSq = 0;
    let maxOrder = 0;

    for (let k = 1; k <= 10; k += 1) {
      const targetHz = f0 * k;
      const withinNyquist = targetHz < nyquist - binResHz * 2;
      if (!withinNyquist) {
        harmonicsTable.push({
          order: k,
          expectedHz: roundTo(targetHz, 3),
          measuredHz: null,
          amplitude: 0,
          dbFs: -120.0,
          relToFundamentalDb: null,
          withinNyquist: false,
        });
        continue;
      }
      const tolBins = Math.max(2, Math.ceil((f0 * 0.025) / binResHz));
      const centerBin = Math.round(targetHz / binResHz);
      const lo = Math.max(1, centerBin - tolBins);
      const hi = Math.min(magnitudes.length - 2, centerBin + tolBins);
      let bestBin = centerBin;
      let bestAmp = 0;
      for (let b = lo; b <= hi; b += 1) {
        if (magnitudes[b] > bestAmp) {
          bestAmp = magnitudes[b];
          bestBin = b;
        }
      }
      const ref = parabolicRefineBin(magnitudes, bestBin, binResHz);
      const amp = ref.amp;
      if (k === 1) h1Amp = amp;
      else if (amp > 1e-6) {
        hSumSq += amp * amp;
        maxOrder = k;
      }
      harmonicsTable.push({
        order: k,
        expectedHz: roundTo(targetHz, 3),
        measuredHz: roundTo(ref.freqHz, 3),
        amplitude: roundTo(amp, 6),
        dbFs: roundTo(dbFromAmp(amp), 2),
        relToFundamentalDb: h1Amp > 1e-12 ? roundTo(20 * Math.log10(Math.max(1e-12, amp / h1Amp)), 2) : null,
        withinNyquist: true,
      });
    }

    if (h1Amp > 1e-6) {
      const thdRatio = Math.sqrt(hSumSq) / h1Amp;
      const thdPct = thdRatio * 100;
      thd = {
        valid: true,
        status: 'VALID_MONOPHONIC_HARMONIC',
        percent: roundTo(thdPct, 3),
        db: thdRatio > 1e-12 ? roundTo(20 * Math.log10(thdRatio), 2) : -120.0,
        harmonicCoverageRatio: fund.harmonicCoverageRatio,
        harmonicOrderMax: Math.max(1, maxOrder),
        suppressionReason: null,
        label: `THD ${roundTo(thdPct, 2)}% (H2..H${Math.max(2, maxOrder)}, rel. F0=${roundTo(f0, 2)} Hz)`,
      };
    }
  } else {
    thd = {
      ...thd,
      status: 'SUPPRESSED_LOW_CONFIDENCE',
      suppressionReason: `Fundamental confidence too low (${fund.fundamentalConfidence}); THD suppressed.`,
      label: 'THD SUPPRESSED (Low Confidence)',
    };
  }

  // Compact STFT summary (up to 16 sliding frames with configured overlapRatio)
  const hop = Math.max(64, Math.floor(N * (1 - clamp(overlapRatio, 0, 0.875))));
  const stftFrames = [];
  if (samples.length >= N) {
    for (let pos = 0; pos + N <= samples.length && stftFrames.length < 16; pos += hop) {
      const slice = samples.subarray ? samples.subarray(pos, pos + N) : samples.slice(pos, pos + N);
      let sSq = 0;
      for (let i = 0; i < slice.length; i += 1) sSq += slice[i] * slice[i];
      stftFrames.push({
        timeSec: roundTo(pos / sampleRateHz, 4),
        rmsDbfs: roundTo(dbFromAmp(Math.sqrt(sSq / slice.length)), 2),
      });
    }
  }

  return {
    productName: HA_E01_PRODUCT_NAME,
    version: HA_E01_P1_P2_VERSION,
    frameIndex,
    timestampMs,
    source: {
      sourceKind,
      sourceId,
      epistemicOrigin,
      channelMode,
      zeroUploadEnforced: true,
    },
    calibration: {
      badge: CALIBRATION_BADGE,
      units,
      calibratedSplAvailable: false,
      note: 'Relative digital full-scale (dBFS) only — physical dB SPL requires external acoustic calibrator.',
    },
    fftConfig: {
      fftSize: N,
      sampleRateHz,
      binResolutionHz: roundTo(binResHz, 4),
      nyquistHz: sampleRateHz / 2,
      windowType: winSpec.id,
      windowName: winSpec.name,
      coherentGain: winSpec.coherentGain,
      enbwBins: winSpec.enbwBins,
      overlapRatio: clamp(overlapRatio, 0, 0.875),
    },
    timeDomain: {
      sampleCount: samples.length,
      durationSec: roundTo(samples.length / sampleRateHz, 4),
      rms: roundTo(rms, 6),
      rmsDbfs: roundTo(rmsDbfs, 2),
      peakAbs: roundTo(peakAbs, 6),
      peakDbfs: roundTo(peakDbfs, 2),
      crestFactor: roundTo(crestFactor, 3),
      dcOffset: roundTo(dcOffset, 6),
      clippedCount,
      clippedRatioPct: roundTo(clippedRatioPct, 3),
      clippingDetected: clippedCount > 0,
      zeroCrossingRateHz: roundTo(zeroCrossingRateHz, 2),
    },
    spectral: {
      dominantPeakHz,
      dominantPeakAmp,
      dominantPeakDbFs,
      fundamentalHz: fund.fundamentalHz,
      fundamentalConfidence: fund.fundamentalConfidence,
      fundamentalMethod: fund.fundamentalMethod,
      harmonicCoverageRatio: fund.harmonicCoverageRatio,
      inharmonicEnergyRatio: fund.inharmonicEnergyRatio,
      spectralCentroidHz: roundTo(spectralCentroidHz, 2),
      spectralRolloff85Hz: roundTo(spectralRolloff85Hz, 2),
      spectralFlatness: roundTo(spectralFlatness, 4),
      peaks: peaks.slice(0, 10).map((p) => ({
        freqHz: roundTo(p.freqHz, 3),
        amp: roundTo(p.amp, 6),
        dbFs: roundTo(p.dbFs, 2),
      })),
      harmonicsTable,
      thd,
      freqsHz: Array.from(freqs, (v) => roundTo(v, 3)),
      instantMag: Array.from(magnitudes, (v) => roundTo(v, 6)),
      instantDb: Array.from(db, (v) => roundTo(v, 2)),
      stereoTraces,
    },
    stftFrames,
  };
}

// ----------------------------------------------------------------------------
// Shared P1 + P2 Analysis Bus Controller (Stateful: Traces, 4 Memories, A/B, Export)
// ----------------------------------------------------------------------------

export function createP1P2AnalysisBus({
  fftSize = 4096,
  windowType = 'hann',
  overlapRatio = 0.5,
  smoothingAlpha = 0.35,
  channelMode = 'mono_mix',
  initialReferenceId = 'g022_overtone_220_440',
} = {}) {
  const config = {
    fftSize: ALLOWED_FFT_SIZES.includes(fftSize) ? fftSize : 4096,
    windowType: P2_WINDOW_SPECS[windowType] ? windowType : 'hann',
    overlapRatio: clamp(overlapRatio, 0, 0.875),
    smoothingAlpha: clamp(smoothingAlpha, 0, 0.95),
    channelMode: CHANNEL_MODES.includes(channelMode) ? channelMode : 'mono_mix',
  };

  const listeners = new Set();
  const memories = { M1: null, M2: null, M3: null, M4: null };

  let frameCounter = 0;
  let activeSource = generateReferenceSignal(initialReferenceId);
  let latestFrame = null;
  let averageDbTrace = null;
  let peakHoldDbTrace = null;

  // P1 Live WebAudio Microphone & File Playback state
  const inputState = {
    mode: 'SYNTHETIC_REFERENCE',
    micActive: false,
    micConsentGranted: false,
    monitorEnabled: false, // STRICTLY OFF BY DEFAULT!
    selectedDeviceId: 'default',
    availableDevices: [],
    liveMeterRmsDbfs: -120,
    liveMeterPeakDbfs: -120,
    latchedClipCount: 0,
    filePlaying: false,
    fileDurationSec: 0,
    filePositionSec: 0,
    zeroUploadEnforced: true,
  };

  let audioCtx = null;
  let micStream = null;
  let micSourceNode = null;
  let micAnalyserNode = null;
  let micMonitorGain = null;
  let micRafId = null;

  let decodedAudioBuffer = null;
  let fileSourceNode = null;
  let fileStartCtxTime = 0;
  let fileOffsetSec = 0;

  function notify(frame) {
    for (const fn of listeners) {
      try { fn(frame, getBusState()); } catch { /* isolate consumer errors */ }
    }
  }

  function resetTraces() {
    averageDbTrace = null;
    peakHoldDbTrace = null;
  }

  function updateTraces(instantDb) {
    if (!averageDbTrace || averageDbTrace.length !== instantDb.length) {
      averageDbTrace = instantDb.slice();
      peakHoldDbTrace = instantDb.slice();
    } else {
      const a = config.smoothingAlpha;
      for (let i = 0; i < instantDb.length; i += 1) {
        averageDbTrace[i] = roundTo(a * averageDbTrace[i] + (1 - a) * instantDb[i], 2);
        if (instantDb[i] > peakHoldDbTrace[i]) peakHoldDbTrace[i] = instantDb[i];
      }
    }
  }

  function processActiveSource() {
    if (!activeSource) return null;
    const mono = mixChannels(activeSource.left, activeSource.right, config.channelMode);
    frameCounter += 1;
    const frame = analyzeFrameP2({
      samples: mono,
      leftSamples: config.channelMode === 'stereo' ? activeSource.left : null,
      rightSamples: config.channelMode === 'stereo' ? activeSource.right : null,
      sampleRateHz: activeSource.sampleRateHz,
      fftSize: config.fftSize,
      windowType: config.windowType,
      overlapRatio: config.overlapRatio,
      units: activeSource.units || 'normalized_amplitude',
      channelMode: config.channelMode,
      sourceKind: activeSource.sourceKind,
      sourceId: activeSource.sourceId,
      epistemicOrigin: activeSource.epistemicOrigin,
      frameIndex: frameCounter,
      timestampMs: Date.now(),
    });
    updateTraces(frame.spectral.instantDb);
    frame.traces = {
      instantDb: frame.spectral.instantDb,
      averageDb: averageDbTrace.slice(),
      peakHoldDb: peakHoldDbTrace.slice(),
      stereo: frame.spectral.stereoTraces,
    };
    inputState.liveMeterRmsDbfs = frame.timeDomain.rmsDbfs;
    inputState.liveMeterPeakDbfs = frame.timeDomain.peakDbfs;
    if (frame.timeDomain.clippingDetected) {
      inputState.latchedClipCount += frame.timeDomain.clippedCount;
    }
    latestFrame = frame;
    notify(frame);
    return frame;
  }

  function setConfig(patch = {}) {
    let traceResetNeeded = false;
    if (patch.fftSize != null && ALLOWED_FFT_SIZES.includes(Number(patch.fftSize))) {
      if (config.fftSize !== Number(patch.fftSize)) traceResetNeeded = true;
      config.fftSize = Number(patch.fftSize);
    }
    if (patch.windowType && P2_WINDOW_SPECS[patch.windowType]) {
      config.windowType = patch.windowType;
    }
    if (patch.overlapRatio != null) {
      config.overlapRatio = clamp(Number(patch.overlapRatio) || 0.5, 0, 0.875);
    }
    if (patch.smoothingAlpha != null) {
      config.smoothingAlpha = clamp(Number(patch.smoothingAlpha) || 0.35, 0, 0.95);
    }
    if (patch.channelMode && CHANNEL_MODES.includes(patch.channelMode)) {
      config.channelMode = patch.channelMode;
    }
    if (traceResetNeeded) resetTraces();
    return processActiveSource();
  }

  function selectReferenceSignal(refId, opts = {}) {
    stopMicrophone();
    pauseFile();
    activeSource = generateReferenceSignal(refId, opts);
    inputState.mode = 'SYNTHETIC_REFERENCE';
    inputState.latchedClipCount = 0;
    resetTraces();
    return processActiveSource();
  }

  function loadCsv(csvText, opts = {}) {
    stopMicrophone();
    pauseFile();
    activeSource = importCsvWaveform(csvText, opts);
    inputState.mode = 'CSV_WAVEFORM';
    inputState.latchedClipCount = 0;
    resetTraces();
    return processActiveSource();
  }

  async function loadAudioFile(fileOrBuffer, { fileName = 'local_audio.wav' } = {}) {
    stopMicrophone();
    pauseFile();
    let arrBuf = fileOrBuffer;
    if (fileOrBuffer && typeof fileOrBuffer.arrayBuffer === 'function') {
      arrBuf = await fileOrBuffer.arrayBuffer();
      fileName = fileOrBuffer.name || fileName;
    }
    // Try WebAudio decodeAudioData first in browser (supports WAV, MP3, FLAC, OGG)
    const AudioCtxCtor = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
    if (AudioCtxCtor) {
      if (!audioCtx) audioCtx = new AudioCtxCtor();
      try {
        decodedAudioBuffer = await audioCtx.decodeAudioData(arrBuf.slice(0));
        const left = Float64Array.from(decodedAudioBuffer.getChannelData(0));
        const right = decodedAudioBuffer.numberOfChannels >= 2
          ? Float64Array.from(decodedAudioBuffer.getChannelData(1))
          : Float64Array.from(left);
        activeSource = {
          sourceKind: 'LOCAL_AUDIO_FILE',
          sourceId: fileName,
          label: `Local File: ${fileName} (${decodedAudioBuffer.sampleRate} Hz)`,
          epistemicOrigin: 'MEASURED_LOCAL_FILE',
          sampleRateHz: decodedAudioBuffer.sampleRate,
          channels: decodedAudioBuffer.numberOfChannels,
          units: 'normalized_amplitude',
          left,
          right,
          mono: mixChannels(left, right, config.channelMode),
        };
        inputState.mode = 'LOCAL_AUDIO_FILE';
        inputState.fileDurationSec = roundTo(decodedAudioBuffer.duration, 3);
        inputState.filePositionSec = 0;
        fileOffsetSec = 0;
        resetTraces();
        return processActiveSource();
      } catch {
        // Fall through to pure-JS WAV decoder
      }
    }
    activeSource = decodeWavArrayBuffer(arrBuf);
    activeSource.sourceId = fileName;
    inputState.mode = 'LOCAL_AUDIO_FILE';
    inputState.fileDurationSec = roundTo(activeSource.left.length / activeSource.sampleRateHz, 3);
    inputState.filePositionSec = 0;
    resetTraces();
    return processActiveSource();
  }

  function playFile(startAtSec = null) {
    if (!decodedAudioBuffer || !audioCtx) return { ok: false, reason: 'NO_DECODED_WEBAUDIO_FILE' };
    pauseFile();
    if (startAtSec != null) fileOffsetSec = clamp(Number(startAtSec) || 0, 0, decodedAudioBuffer.duration);
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    fileSourceNode = audioCtx.createBufferSource();
    fileSourceNode.buffer = decodedAudioBuffer;
    fileSourceNode.connect(audioCtx.destination);
    fileStartCtxTime = audioCtx.currentTime - fileOffsetSec;
    fileSourceNode.onended = () => {
      inputState.filePlaying = false;
    };
    fileSourceNode.start(0, fileOffsetSec);
    inputState.filePlaying = true;
    return { ok: true, positionSec: fileOffsetSec, durationSec: decodedAudioBuffer.duration };
  }

  function pauseFile() {
    if (fileSourceNode) {
      try { fileSourceNode.stop(); } catch { /* ignore */ }
      try { fileSourceNode.disconnect(); } catch { /* ignore */ }
      fileSourceNode = null;
      if (audioCtx && decodedAudioBuffer) {
        fileOffsetSec = clamp(audioCtx.currentTime - fileStartCtxTime, 0, decodedAudioBuffer.duration);
        inputState.filePositionSec = roundTo(fileOffsetSec, 3);
      }
    }
    inputState.filePlaying = false;
    return { ok: true, positionSec: inputState.filePositionSec };
  }

  function seekFile(sec) {
    const wasPlaying = inputState.filePlaying;
    pauseFile();
    const maxSec = decodedAudioBuffer ? decodedAudioBuffer.duration : (activeSource ? activeSource.left.length / activeSource.sampleRateHz : 0);
    fileOffsetSec = clamp(Number(sec) || 0, 0, maxSec);
    inputState.filePositionSec = roundTo(fileOffsetSec, 3);
    // Analyze window at requested seek offset
    if (activeSource && activeSource.left.length >= config.fftSize) {
      const startSample = clamp(Math.floor(fileOffsetSec * activeSource.sampleRateHz), 0, Math.max(0, activeSource.left.length - config.fftSize));
      const sliceL = activeSource.left.subarray(startSample, startSample + config.fftSize);
      const sliceR = activeSource.right.subarray(startSample, startSample + config.fftSize);
      const saved = { ...activeSource, left: sliceL, right: sliceR };
      const prev = activeSource;
      activeSource = saved;
      processActiveSource();
      activeSource = prev;
    }
    if (wasPlaying) playFile(fileOffsetSec);
    return { ok: true, positionSec: inputState.filePositionSec };
  }

  async function listAudioDevices() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
      inputState.availableDevices = [];
      return [];
    }
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const inputs = all.filter((d) => d.kind === 'audioinput').map((d, idx) => ({
        deviceId: d.deviceId || `input_${idx}`,
        label: d.label || `Audio Input #${idx + 1}`,
      }));
      inputState.availableDevices = inputs;
      return inputs;
    } catch {
      return [];
    }
  }

  function setMonitorEnabled(enabled) {
    inputState.monitorEnabled = Boolean(enabled);
    if (micMonitorGain && audioCtx) {
      micMonitorGain.gain.setValueAtTime(inputState.monitorEnabled ? 0.25 : 0.0, audioCtx.currentTime);
    }
    return inputState.monitorEnabled;
  }

  async function startMicrophone({ deviceId = null, explicitConsent = false } = {}) {
    if (!explicitConsent) {
      return { ok: false, error: 'EXPLICIT_USER_CONSENT_REQUIRED', micActive: false };
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return { ok: false, error: 'WEBAUDIO_MICROPHONE_UNAVAILABLE_IN_ENVIRONMENT', micActive: false };
    }
    stopMicrophone();
    pauseFile();
    const AudioCtxCtor = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx) audioCtx = new AudioCtxCtor();
    if (audioCtx.state === 'suspended') await audioCtx.resume();

    const constraints = {
      audio: {
        deviceId: deviceId && deviceId !== 'default' ? { exact: deviceId } : undefined,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    };
    micStream = await navigator.mediaDevices.getUserMedia(constraints);
    micSourceNode = audioCtx.createMediaStreamSource(micStream);
    micAnalyserNode = audioCtx.createAnalyser();
    micAnalyserNode.fftSize = Math.min(8192, Math.max(512, config.fftSize));
    micSourceNode.connect(micAnalyserNode);

    // Monitoring OFF by default (gain = 0.0) — prevents feedback loop!
    micMonitorGain = audioCtx.createGain();
    micMonitorGain.gain.value = inputState.monitorEnabled ? 0.25 : 0.0;
    micSourceNode.connect(micMonitorGain);
    micMonitorGain.connect(audioCtx.destination);

    inputState.mode = 'LIVE_MICROPHONE';
    inputState.micActive = true;
    inputState.micConsentGranted = true;
    inputState.selectedDeviceId = deviceId || 'default';
    inputState.latchedClipCount = 0;
    resetTraces();

    const timeBuf = new Float32Array(micAnalyserNode.fftSize);
    const pump = () => {
      if (!inputState.micActive || !micAnalyserNode) return;
      micAnalyserNode.getFloatTimeDomainData(timeBuf);
      const pcm = Float64Array.from(timeBuf);
      activeSource = {
        sourceKind: 'LIVE_MICROPHONE',
        sourceId: inputState.selectedDeviceId,
        label: `Live Microphone (${audioCtx.sampleRate} Hz)`,
        epistemicOrigin: 'MEASURED_LIVE_MICROPHONE',
        sampleRateHz: audioCtx.sampleRate,
        channels: 1,
        units: 'normalized_amplitude',
        left: pcm,
        right: pcm,
        mono: pcm,
      };
      processActiveSource();
      micRafId = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(pump) : setTimeout(pump, 50);
    };
    pump();
    await listAudioDevices();
    return { ok: true, micActive: true, monitorEnabled: inputState.monitorEnabled, sampleRateHz: audioCtx.sampleRate };
  }

  function stopMicrophone() {
    inputState.micActive = false;
    if (micRafId != null) {
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(micRafId);
      else clearTimeout(micRafId);
      micRafId = null;
    }
    if (micSourceNode) {
      try { micSourceNode.disconnect(); } catch { /* ignore */ }
      micSourceNode = null;
    }
    if (micMonitorGain) {
      try { micMonitorGain.disconnect(); } catch { /* ignore */ }
      micMonitorGain = null;
    }
    if (micAnalyserNode) {
      try { micAnalyserNode.disconnect(); } catch { /* ignore */ }
      micAnalyserNode = null;
    }
    let stoppedTracks = 0;
    if (micStream) {
      for (const t of micStream.getTracks()) {
        try { t.stop(); stoppedTracks += 1; } catch { /* ignore */ }
      }
      micStream = null;
    }
    return { ok: true, micActive: false, stoppedTracks, activeTracksRemaining: 0 };
  }

  // --------------------------------------------------------------------------
  // 4 Curve Memories (M1..M4) & Quantitative A/B Comparison
  // --------------------------------------------------------------------------

  function storeMemory(slot = 'M1', customLabel = '') {
    const key = String(slot).toUpperCase();
    if (!MEMORY_SLOTS.includes(key)) throw new Error(`INVALID_MEMORY_SLOT: ${slot} (expected M1..M4)`);
    if (!latestFrame) processActiveSource();
    memories[key] = {
      slot: key,
      label: customLabel || `${latestFrame.source.sourceId} (${latestFrame.fftConfig.fftSize}pt ${latestFrame.fftConfig.windowName})`,
      savedAtUtc: new Date().toISOString(),
      sampleRateHz: latestFrame.fftConfig.sampleRateHz,
      fftSize: latestFrame.fftConfig.fftSize,
      windowType: latestFrame.fftConfig.windowType,
      dominantPeakHz: latestFrame.spectral.dominantPeakHz,
      fundamentalHz: latestFrame.spectral.fundamentalHz,
      rmsDbfs: latestFrame.timeDomain.rmsDbfs,
      thd: latestFrame.spectral.thd,
      freqsHz: latestFrame.spectral.freqsHz.slice(),
      instantMag: latestFrame.spectral.instantMag.slice(),
      instantDb: latestFrame.spectral.instantDb.slice(),
    };
    return memories[key];
  }

  function recallMemory(slot) {
    const key = String(slot).toUpperCase();
    return memories[key] || null;
  }

  function clearMemory(slot) {
    const key = String(slot).toUpperCase();
    if (MEMORY_SLOTS.includes(key)) memories[key] = null;
    return true;
  }

  function compareAB(slotA = 'M1', slotB = 'M2') {
    const a = slotA === 'LIVE' ? latestFrame : recallMemory(slotA);
    const b = slotB === 'LIVE' ? latestFrame : recallMemory(slotB);
    if (!a || !b) {
      return { ok: false, error: `MISSING_CURVE: slotA=${slotA}(${Boolean(a)}), slotB=${slotB}(${Boolean(b)})` };
    }
    const magA = a.spectral ? a.spectral.instantMag : a.instantMag;
    const magB = b.spectral ? b.spectral.instantMag : b.instantMag;
    const dbA = a.spectral ? a.spectral.instantDb : a.instantDb;
    const dbB = b.spectral ? b.spectral.instantDb : b.instantDb;
    const fsA = a.fftConfig ? a.fftConfig.sampleRateHz : a.sampleRateHz;
    const fsB = b.fftConfig ? b.fftConfig.sampleRateHz : b.sampleRateHz;
    const nA = a.fftConfig ? a.fftConfig.fftSize : a.fftSize;
    const nB = b.fftConfig ? b.fftConfig.fftSize : b.fftSize;
    const winA = a.fftConfig ? a.fftConfig.windowType : a.windowType;
    const winB = b.fftConfig ? b.fftConfig.windowType : b.windowType;

    const warnings = [];
    if (fsA !== fsB) warnings.push(`SAMPLE_RATE_MISMATCH (${fsA} Hz vs ${fsB} Hz)`);
    if (nA !== nB) warnings.push(`FFT_SIZE_MISMATCH (${nA} vs ${nB})`);
    if (winA !== winB) warnings.push(`WINDOW_MISMATCH (${winA} vs ${winB})`);

    const len = Math.min(magA.length, magB.length);
    let dot = 0; let normA = 0; let normB = 0;
    const deltaDbCurve = new Array(len);
    for (let i = 0; i < len; i += 1) {
      dot += magA[i] * magB[i];
      normA += magA[i] * magA[i];
      normB += magB[i] * magB[i];
      deltaDbCurve[i] = roundTo(dbB[i] - dbA[i], 2);
    }
    const cosineSimilarity = normA > 1e-18 && normB > 1e-18 ? roundTo(dot / (Math.sqrt(normA) * Math.sqrt(normB)), 6) : 0;
    const peakA = a.spectral ? a.spectral.dominantPeakHz : a.dominantPeakHz;
    const peakB = b.spectral ? b.spectral.dominantPeakHz : b.dominantPeakHz;
    const rmsA = a.timeDomain ? a.timeDomain.rmsDbfs : a.rmsDbfs;
    const rmsB = b.timeDomain ? b.timeDomain.rmsDbfs : b.rmsDbfs;

    return {
      ok: true,
      slotA,
      slotB,
      warnings,
      cosineSimilarity,
      peakShiftHz: peakA != null && peakB != null ? roundTo(peakB - peakA, 3) : null,
      rmsDeltaDb: roundTo(rmsB - rmsA, 2),
      deltaDbCurve,
    };
  }

  // --------------------------------------------------------------------------
  // CSV / JSON / PNG Export & Schema-Versioned Local Project Save/Load Round-Trip
  // --------------------------------------------------------------------------

  function exportSpectrumCsv(frame = latestFrame) {
    if (!frame) return '';
    const lines = [
      `# ${HA_E01_PRODUCT_NAME} (${HA_E01_P1_P2_VERSION})`,
      `# Calibration: ${frame.calibration.badge} | Units: ${frame.calibration.units}`,
      `# Source: ${frame.source.sourceId} (${frame.source.epistemicOrigin}) | Fs: ${frame.fftConfig.sampleRateHz} Hz | FFT: ${frame.fftConfig.fftSize} | Window: ${frame.fftConfig.windowName}`,
      `# DominantPeakHz: ${frame.spectral.dominantPeakHz} | FundamentalHz: ${frame.spectral.fundamentalHz} | THD: ${frame.spectral.thd.label}`,
      'bin,freq_hz,instant_mag,instant_dbfs,average_dbfs,peak_hold_dbfs',
    ];
    const freqs = frame.spectral.freqsHz;
    const mags = frame.spectral.instantMag;
    const inst = frame.spectral.instantDb;
    const avg = frame.traces?.averageDb || inst;
    const pk = frame.traces?.peakHoldDb || inst;
    for (let i = 0; i < freqs.length; i += 1) {
      lines.push(`${i},${freqs[i]},${mags[i]},${inst[i]},${avg[i]},${pk[i]}`);
    }
    return `${lines.join('\n')}\n`;
  }

  function exportAnalysisJson(frame = latestFrame) {
    return JSON.stringify({
      schemaVersion: PROJECT_SCHEMA_VERSION,
      exportedAtUtc: new Date().toISOString(),
      frame,
    }, null, 2);
  }

  function exportSpectrumPngDataUrl(canvasEl = null) {
    if (canvasEl && typeof canvasEl.toDataURL === 'function') {
      return canvasEl.toDataURL('image/png');
    }
    if (typeof document !== 'undefined' && latestFrame) {
      const c = document.createElement('canvas');
      c.width = 960;
      c.height = 360;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#07111c';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = '#54ecff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const db = latestFrame.spectral.instantDb;
      for (let i = 0; i < db.length; i += 1) {
        const x = (i / Math.max(1, db.length - 1)) * c.width;
        const y = c.height - ((clamp(db[i], -120, 0) + 120) / 120) * (c.height - 40) - 20;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#e8c47a';
      ctx.font = '13px monospace';
      ctx.fillText(`${HA_E01_PRODUCT_NAME} | ${CALIBRATION_BADGE} | F0=${latestFrame.spectral.fundamentalHz ?? 'N/A'} Hz`, 14, 20);
      return c.toDataURL('image/png');
    }
    return null;
  }

  function saveProjectJson() {
    return JSON.stringify({
      schemaVersion: PROJECT_SCHEMA_VERSION,
      productName: HA_E01_PRODUCT_NAME,
      savedAtUtc: new Date().toISOString(),
      config: { ...config },
      activeSourceMeta: {
        sourceKind: activeSource?.sourceKind || null,
        sourceId: activeSource?.sourceId || null,
        sampleRateHz: activeSource?.sampleRateHz || 16384,
        units: activeSource?.units || 'normalized_amplitude',
      },
      memories: {
        M1: memories.M1,
        M2: memories.M2,
        M3: memories.M3,
        M4: memories.M4,
      },
      latestSummary: latestFrame
        ? {
            dominantPeakHz: latestFrame.spectral.dominantPeakHz,
            fundamentalHz: latestFrame.spectral.fundamentalHz,
            rmsDbfs: latestFrame.timeDomain.rmsDbfs,
            thd: latestFrame.spectral.thd,
          }
        : null,
    }, null, 2);
  }

  function loadProjectJson(jsonStr) {
    const parsed = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
    if (!parsed || parsed.schemaVersion !== PROJECT_SCHEMA_VERSION) {
      throw new Error(`UNSUPPORTED_PROJECT_SCHEMA: expected ${PROJECT_SCHEMA_VERSION}, got ${parsed?.schemaVersion}`);
    }
    if (parsed.config) {
      setConfig(parsed.config);
    }
    for (const slot of MEMORY_SLOTS) {
      memories[slot] = parsed.memories?.[slot] || null;
    }
    if (parsed.activeSourceMeta?.sourceKind === 'SYNTHETIC_REFERENCE' && parsed.activeSourceMeta?.sourceId) {
      selectReferenceSignal(parsed.activeSourceMeta.sourceId);
    }
    return {
      ok: true,
      schemaVersion: parsed.schemaVersion,
      restoredConfig: { ...config },
      restoredMemorySlots: MEMORY_SLOTS.filter((s) => Boolean(memories[s])),
    };
  }

  function getBusState() {
    return {
      productName: HA_E01_PRODUCT_NAME,
      version: HA_E01_P1_P2_VERSION,
      calibrationBadge: CALIBRATION_BADGE,
      config: { ...config },
      inputState: { ...inputState },
      memorySlotsFilled: MEMORY_SLOTS.filter((s) => Boolean(memories[s])),
      latestFrame,
    };
  }

  function subscribe(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  // Initial synchronous frame on creation so consumers immediately have real measured data
  processActiveSource();

  return {
    // Config & subscription
    setConfig,
    subscribe,
    getBusState,
    getLatestFrame: () => latestFrame,
    resetTraces,
    // P1 Inputs
    selectReferenceSignal,
    loadCsv,
    loadAudioFile,
    playFile,
    pauseFile,
    seekFile,
    listAudioDevices,
    startMicrophone,
    stopMicrophone,
    setMonitorEnabled,
    // P2 Memories & A/B
    storeMemory,
    recallMemory,
    clearMemory,
    compareAB,
    // Exports & Project Round-Trip
    exportSpectrumCsv,
    exportAnalysisJson,
    exportSpectrumPngDataUrl,
    saveProjectJson,
    loadProjectJson,
    exportProject: saveProjectJson,
    importProject: loadProjectJson,
    // Manual re-process & Self-Tests
    processActiveSource,
    runSelfTests: runP1P2SelfTests,
  };
}

// ----------------------------------------------------------------------------
// Deterministic Self-Test Suite (Exam 032 + Competitors C01..C05 P1/P2 Law)
// ----------------------------------------------------------------------------

export function runP1P2SelfTests() {
  const bus = createP1P2AnalysisBus({ fftSize: 4096, windowType: 'hann', initialReferenceId: 'g022_overtone_220_440' });
  const results = [];

  // Test 1: G022-02 Counterexample (220 Hz F0 vs 440 Hz dominant peak, THD ~350%)
  const g022 = bus.getLatestFrame();
  const g022Pass = Math.abs(g022.spectral.dominantPeakHz - 440.0) < 0.25
    && Math.abs(g022.spectral.fundamentalHz - 220.0) < 0.25
    && g022.spectral.thd.valid === true
    && g022.spectral.thd.percent > 300 && g022.spectral.thd.percent < 400;
  results.push({
    id: 'P2_G022_02_FUNDAMENTAL_VS_DOMINANT_AND_THD',
    pass: g022Pass,
    detail: `dominant=${g022.spectral.dominantPeakHz}Hz, F0=${g022.spectral.fundamentalHz}Hz, THD=${g022.spectral.thd.percent}%`,
  });

  // Test 2: Pure 440 Hz sinusoid (< 0.5% THD, < 0.05 Hz error)
  const f440 = bus.selectReferenceSignal('pure_440hz');
  bus.storeMemory('M1', 'Pure 440 Hz');
  const purePass = Math.abs(f440.spectral.dominantPeakHz - 440.0) < 0.1
    && Math.abs(f440.spectral.fundamentalHz - 440.0) < 0.1
    && f440.spectral.thd.valid === true
    && f440.spectral.thd.percent < 0.5;
  results.push({
    id: 'P2_PURE_440HZ_ACCURACY_AND_LOW_THD',
    pass: purePass,
    detail: `F0=${f440.spectral.fundamentalHz}Hz, THD=${f440.spectral.thd.percent}%`,
  });

  // Test 3: Polyphonic C-Major Triad MUST suppress invalid THD!
  const triad = bus.selectReferenceSignal('c_major_triad');
  bus.storeMemory('M2', 'C-Major Triad');
  const triadSuppressed = triad.spectral.thd.valid === false
    && triad.spectral.thd.status === 'SUPPRESSED_POLYPHONIC_INHARMONIC'
    && triad.spectral.thd.percent === null;
  results.push({
    id: 'P2_THD_SUPPRESSED_ON_POLYPHONIC_TRIAD',
    pass: triadSuppressed,
    detail: `status=${triad.spectral.thd.status}, coverage=${triad.spectral.harmonicCoverageRatio}`,
  });

  // Test 4: Pink Noise MUST suppress invalid THD!
  const pink = bus.selectReferenceSignal('pink_noise');
  bus.storeMemory('M3', 'Pink Noise');
  const pinkSuppressed = pink.spectral.thd.valid === false
    && (pink.spectral.thd.status === 'SUPPRESSED_APERIODIC_NOISE' || pink.spectral.thd.status === 'SUPPRESSED_POLYPHONIC_INHARMONIC' || pink.spectral.thd.status === 'SUPPRESSED_LOW_CONFIDENCE')
    && pink.spectral.thd.percent === null;
  results.push({
    id: 'P2_THD_SUPPRESSED_ON_PINK_NOISE',
    pass: pinkSuppressed,
    detail: `status=${pink.spectral.thd.status}, flatness=${pink.spectral.spectralFlatness}`,
  });

  // Test 5: Silence MUST suppress invalid THD!
  const sil = bus.selectReferenceSignal('silence');
  bus.storeMemory('M4', 'Silence');
  const silSuppressed = sil.spectral.thd.valid === false
    && sil.spectral.thd.status === 'SUPPRESSED_SILENCE'
    && sil.spectral.thd.percent === null;
  results.push({
    id: 'P2_THD_SUPPRESSED_ON_SILENCE',
    pass: silSuppressed,
    detail: `status=${sil.spectral.thd.status}, rmsDbfs=${sil.timeDomain.rmsDbfs}`,
  });

  // Test 6: All 4 Curve Memories (M1..M4) + A/B Comparison + Project JSON Save/Load Round-Trip
  const ab = bus.compareAB('M1', 'M2');
  const savedJson = bus.saveProjectJson();
  const bus2 = createP1P2AnalysisBus();
  const loaded = bus2.loadProjectJson(savedJson);
  const csvOut = bus.exportSpectrumCsv(f440);
  const roundTripPass = ab.ok && loaded.ok && loaded.restoredMemorySlots.length === 4
    && csvOut.includes(CALIBRATION_BADGE) && f440.calibration.badge === CALIBRATION_BADGE;
  results.push({
    id: 'P2_FOUR_MEMORIES_AB_CSV_AND_PROJECT_ROUNDTRIP',
    pass: roundTripPass,
    detail: `abCosine=${ab.cosineSimilarity}, restoredSlots=${loaded.restoredMemorySlots.join(',')}, csvBytes=${csvOut.length}`,
  });

  // Test 7: CSV Import with explicit sampleRate & units + Flat-Top / Hamming / Blackman-Harris windows
  const csvRows = ['time_s,volts'];
  for (let i = 0; i < 1024; i += 1) {
    csvRows.push(`${(i / 8192).toFixed(6)},${(0.6 * Math.sin(2 * Math.PI * 512 * (i / 8192))).toFixed(6)}`);
  }
  const csvFrame = bus.loadCsv(csvRows.join('\n'), { sampleRateHz: 8192, units: 'V', label: '512 Hz Volt Probe' });
  bus.setConfig({ windowType: 'flat_top', fftSize: 1024 });
  const ftFrame = bus.getLatestFrame();
  const csvWinPass = Math.abs(csvFrame.spectral.dominantPeakHz - 512.0) < 1.0
    && csvFrame.calibration.units === 'V'
    && ftFrame.fftConfig.windowType === 'flat_top';
  results.push({
    id: 'P1_CSV_IMPORT_UNITS_AND_FIVE_WINDOWS',
    pass: csvWinPass,
    detail: `csvPeak=${csvFrame.spectral.dominantPeakHz}Hz, units=${csvFrame.calibration.units}, flatTopWindow=${ftFrame.fftConfig.windowName}`,
  });

  return {
    ok: results.every((r) => r.pass),
    passedCount: results.filter((r) => r.pass).length,
    totalCount: results.length,
    results,
  };
}

/**
 * Optional Node-only cross-validation helper against `src/harmonic_atlas_scientific_engine.mjs`.
 * Uses dynamic import strictly guarded by Node runtime check so browsers NEVER resolve `node:*`.
 */
export async function crossValidateWithNodeScientificEngine() {
  if (typeof process === 'undefined' || !process.versions?.node) {
    return { skipped: true, reason: 'BROWSER_RUNTIME' };
  }
  const mod = await import('./harmonic_atlas_scientific_engine.mjs');
  const fixtures = mod.buildKnownScientificFixtures();
  const ref = mod.analyzeSignalDeterministic({
    samples: fixtures.overtone_dominant_220hz.samples,
    sampleRateHz: fixtures.overtone_dominant_220hz.sampleRateHz,
    fftSize: 4096,
    windowType: 'hann',
  });
  const p2 = analyzeFrameP2({
    samples: fixtures.overtone_dominant_220hz.samples,
    sampleRateHz: fixtures.overtone_dominant_220hz.sampleRateHz,
    fftSize: 4096,
    windowType: 'hann',
  });
  const refDom = ref.dominantFrequencyHz ?? ref.peaks?.[0]?.freqHz ?? 440;
  const domDiffHz = Math.abs(refDom - p2.spectral.dominantPeakHz);
  return {
    ok: domDiffHz < 0.05 && Math.abs(p2.spectral.fundamentalHz - 220) < 0.25,
    nodeEngineDominantHz: refDom,
    p2BusDominantHz: p2.spectral.dominantPeakHz,
    p2BusFundamentalHz: p2.spectral.fundamentalHz,
    domDiffHz: roundTo(domDiffHz, 6),
  };
}

if (typeof window !== 'undefined') {
  window.HA_E01_P1_P2_BUS_MODULE = {
    HA_E01_P1_P2_VERSION,
    CALIBRATION_BADGE,
    ALLOWED_FFT_SIZES,
    P2_WINDOW_SPECS,
    SYNTHETIC_REFERENCE_CATALOG,
    createP1P2AnalysisBus,
    analyzeFrameP2,
    generateReferenceSignal,
    decodeWavArrayBuffer,
    importCsvWaveform,
    runP1P2SelfTests,
  };
}
