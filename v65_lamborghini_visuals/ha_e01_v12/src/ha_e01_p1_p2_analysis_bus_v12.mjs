/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 (v12.0.0-rc1)
 * P1 Real Instrument Input & P2 Shared FFT/STFT Scientific Analysis Bus
 * 100% Local Offline DSP · Zero Cloud Upload · Explicit dBFS Uncalibrated Status
 */

export const SUPPORTED_FFT_SIZES = Object.freeze([512, 1024, 2048, 4096, 8192]);
export const SUPPORTED_WINDOWS = Object.freeze(['Hann', 'Blackman-Harris', 'Hamming', 'Flat-Top', 'Rectangular']);
export const REFERENCE_FIXTURES = Object.freeze([
  { id: '220hz_g022', label: '220 Hz Pure + Harmonics (G022)', kind: 'monophonic' },
  { id: '440hz_a4', label: '440 Hz Concert A4 Reference', kind: 'monophonic' },
  { id: 'c_major_triad', label: 'C-Major Triad (261.63 / 329.63 / 392.00 Hz)', kind: 'polyphonic' },
  { id: 'detuned_a4', label: 'Detuned A4 (442.50 Hz, +9.8 cents)', kind: 'monophonic' },
  { id: 'pink_noise', label: 'Broadband Pink Noise', kind: 'noise' },
  { id: 'silence_floor', label: 'Digital Silence Floor (-110 dBFS)', kind: 'silence' }
]);

export function computeWindowWeights(N, windowName = 'Hann') {
  const w = new Float64Array(N);
  const denom = Math.max(1, N - 1);
  for (let n = 0; n < N; n++) {
    const x = (2 * Math.PI * n) / denom;
    if (windowName === 'Blackman-Harris') {
      w[n] = 0.35875 - 0.48829 * Math.cos(x) + 0.14128 * Math.cos(2 * x) - 0.01168 * Math.cos(3 * x);
    } else if (windowName === 'Hamming') {
      w[n] = 0.54 - 0.46 * Math.cos(x);
    } else if (windowName === 'Flat-Top') {
      w[n] = 0.21557895 - 0.41663158 * Math.cos(x) + 0.277263158 * Math.cos(2 * x) - 0.083578947 * Math.cos(3 * x) + 0.006947368 * Math.cos(4 * x);
    } else if (windowName === 'Rectangular') {
      w[n] = 1.0;
    } else {
      w[n] = 0.5 * (1.0 - Math.cos(x)); // Hann default
    }
  }
  return w;
}

export function radix2FftInPlace(re, im) {
  const n = re.length;
  let j = 0;
  for (let i = 1; i < n; i++) {
    let bit = n >> 1;
    while (j & bit) { j ^= bit; bit >>= 1; }
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlenRe = Math.cos(ang), wlenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1.0, wIm = 0.0;
      const half = len >> 1;
      for (let k = 0; k < half; k++) {
        const uRe = re[i + k], uIm = im[i + k];
        const vRe = re[i + k + half] * wRe - im[i + k + half] * wIm;
        const vIm = re[i + k + half] * wIm + im[i + k + half] * wRe;
        re[i + k] = uRe + vRe; im[i + k] = uIm + vIm;
        re[i + k + half] = uRe - vRe; im[i + k + half] = uIm - vIm;
        const nwRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nwRe;
      }
    }
  }
}

export function synthesizeFixturePcm(fixtureId = '220hz_g022', sampleRate = 48000, frameSize = 4096, phaseSec = 0) {
  const left = new Float32Array(frameSize);
  const right = new Float32Array(frameSize);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < frameSize; i++) {
    const t = phaseSec + i / sampleRate;
    let sL = 0, sR = 0;
    if (fixtureId === '220hz_g022') {
      sL = 0.52 * Math.sin(2 * Math.PI * 220 * t) + 0.095 * Math.sin(2 * Math.PI * 440 * t) + 0.042 * Math.sin(2 * Math.PI * 660 * t) + 0.018 * Math.sin(2 * Math.PI * 880 * t);
      sR = 0.50 * Math.sin(2 * Math.PI * 220 * t + 0.05) + 0.092 * Math.sin(2 * Math.PI * 440 * t);
    } else if (fixtureId === '440hz_a4') {
      sL = 0.55 * Math.sin(2 * Math.PI * 440 * t) + 0.035 * Math.sin(2 * Math.PI * 880 * t);
      sR = sL;
    } else if (fixtureId === 'c_major_triad') {
      sL = 0.30 * Math.sin(2 * Math.PI * 261.6256 * t) + 0.27 * Math.sin(2 * Math.PI * 329.6276 * t) + 0.25 * Math.sin(2 * Math.PI * 391.9954 * t);
      sR = 0.28 * Math.sin(2 * Math.PI * 261.6256 * t) + 0.29 * Math.sin(2 * Math.PI * 329.6276 * t) + 0.25 * Math.sin(2 * Math.PI * 391.9954 * t);
    } else if (fixtureId === 'detuned_a4') {
      sL = 0.50 * Math.sin(2 * Math.PI * 442.5 * t) + 0.06 * Math.sin(2 * Math.PI * 885.0 * t);
      sR = sL;
    } else if (fixtureId === 'pink_noise') {
      const white = Math.sin(i * 12.9898 + phaseSec * 78.233) * 43758.5453;
      const w = (white - Math.floor(white)) * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.0990460;
      b1 = 0.96300 * b1 + w * 0.2965164;
      b2 = 0.57000 * b2 + w * 1.0526913;
      sL = (b0 + b1 + b2 + w * 0.1848) * 0.085;
      sR = sL * 0.97;
    } else {
      sL = 1e-6 * Math.sin(2 * Math.PI * 60 * t);
      sR = sL;
    }
    left[i] = sL;
    right[i] = sR;
  }
  return { left, right, sampleRate };
}

export class HaE01P1P2AnalysisBus {
  constructor() {
    this.fftSize = 4096;
    this.windowName = 'Hann';
    this.smoothing = 0.65;
    this.sampleRate = 48000;
    this.activeSourceType = 'FIXTURE';
    this.activeFixtureId = '220hz_g022';
    this.micStream = null;
    this.micMonitoringEnabled = false; // strictly OFF by default per Part 1C P1
    this.customPcmBuffer = null;
    this.customPcmCursor = 0;
    this.avgSpectrumDb = null;
    this.peakHoldDb = null;
    this.waterfallHistory = [];
    this.curveMemories = { M1: null, M2: null, M3: null, M4: null };
    this.phaseSec = 0;
    this.lastFrame = null;
    this.stepFixtureFrame(0);
  }

  setWindowConfig({ fftSize, windowName, smoothing } = {}) {
    if (fftSize && SUPPORTED_FFT_SIZES.includes(Number(fftSize))) {
      this.fftSize = Number(fftSize);
      this.avgSpectrumDb = null;
      this.peakHoldDb = null;
    }
    if (windowName && SUPPORTED_WINDOWS.includes(windowName)) {
      this.windowName = windowName;
    }
    if (typeof smoothing === 'number') {
      this.smoothing = Math.max(0, Math.min(0.95, smoothing));
    }
    return this.stepFixtureFrame(0.02);
  }

  selectFixture(fixtureId) {
    if (REFERENCE_FIXTURES.some(f => f.id === fixtureId)) {
      this.stopMicrophone();
      this.activeSourceType = 'FIXTURE';
      this.activeFixtureId = fixtureId;
      this.avgSpectrumDb = null;
      this.peakHoldDb = null;
      return this.stepFixtureFrame(0.02);
    }
    return this.lastFrame;
  }

  importCsvWaveform(csvText, sampleRate = 48000) {
    const vals = [];
    for (const raw of String(csvText).split(/[\r\n,;\s]+/)) {
      const v = Number(raw);
      if (Number.isFinite(v)) vals.push(Math.max(-1, Math.min(1, v)));
    }
    if (vals.length < 64) throw new Error('CSV waveform requires at least 64 numeric samples.');
    this.stopMicrophone();
    this.sampleRate = sampleRate;
    this.customPcmBuffer = Float32Array.from(vals);
    this.customPcmCursor = 0;
    this.activeSourceType = 'CSV_WAVEFORM';
    return this.analyzePcmFrame(this.sliceCustomBuffer(), this.sliceCustomBuffer());
  }

  loadDecodedAudioChannelData(leftArr, rightArr = null, sampleRate = 48000) {
    this.stopMicrophone();
    this.sampleRate = sampleRate;
    this.customPcmBuffer = Float32Array.from(leftArr);
    this.customPcmRight = rightArr ? Float32Array.from(rightArr) : null;
    this.customPcmCursor = 0;
    this.activeSourceType = 'LOCAL_AUDIO_FILE';
    return this.stepFixtureFrame(0);
  }

  sliceCustomBuffer() {
    const out = new Float32Array(this.fftSize);
    const buf = this.customPcmBuffer;
    if (!buf || !buf.length) return out;
    for (let i = 0; i < this.fftSize; i++) {
      out[i] = buf[(this.customPcmCursor + i) % buf.length];
    }
    this.customPcmCursor = (this.customPcmCursor + (this.fftSize >> 1)) % buf.length;
    return out;
  }

  async startConsentedMicrophone() {
    if (!globalThis.navigator?.mediaDevices?.getUserMedia) {
      throw new Error('Microphone capture unavailable in this environment.');
    }
    this.stopMicrophone();
    this.micMonitoringEnabled = false;
    this.micStream = await globalThis.navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    this.activeSourceType = 'MICROPHONE_LIVE';
    return { active: true, monitoringEnabled: this.micMonitoringEnabled, tracks: this.micStream.getAudioTracks().length };
  }

  stopMicrophone() {
    let releasedTracks = 0;
    if (this.micStream) {
      for (const tr of this.micStream.getTracks()) {
        tr.stop();
        releasedTracks += 1;
      }
      this.micStream = null;
    }
    if (this.activeSourceType === 'MICROPHONE_LIVE') {
      this.activeSourceType = 'FIXTURE';
    }
    return { active: false, releasedTracks, monitoringEnabled: false };
  }

  stepFixtureFrame(dtSec = 0.04) {
    this.phaseSec += dtSec;
    if (this.activeSourceType === 'CSV_WAVEFORM' || this.activeSourceType === 'LOCAL_AUDIO_FILE') {
      const l = this.sliceCustomBuffer();
      return this.analyzePcmFrame(l, l);
    }
    const { left, right } = synthesizeFixturePcm(this.activeFixtureId, this.sampleRate, this.fftSize, this.phaseSec);
    return this.analyzePcmFrame(left, right);
  }

  analyzePcmFrame(leftPcm, rightPcm = leftPcm) {
    const N = this.fftSize;
    const sr = this.sampleRate;
    const weights = computeWindowWeights(N, this.windowName);
    let wSum = 0;
    for (let i = 0; i < N; i++) wSum += weights[i];
    const coherentGain = Math.max(1e-9, wSum / N);

    let sumSq = 0, peakAbs = 0, zc = 0;
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    const reR = new Float64Array(N);
    const imR = new Float64Array(N);

    for (let i = 0; i < N; i++) {
      const s = leftPcm[i] || 0;
      const sR = rightPcm[i] || 0;
      sumSq += s * s;
      const a = Math.abs(s);
      if (a > peakAbs) peakAbs = a;
      if (i > 0 && ((leftPcm[i - 1] >= 0 && s < 0) || (leftPcm[i - 1] < 0 && s >= 0))) zc++;
      re[i] = s * weights[i];
      reR[i] = sR * weights[i];
    }

    const rmsLin = Math.sqrt(sumSq / N);
    const rmsDbfs = 20 * Math.log10(Math.max(1e-9, rmsLin));
    const peakDbfs = 20 * Math.log10(Math.max(1e-9, peakAbs));
    const clipping = peakAbs >= 0.985;
    const zcrHz = (zc * sr) / (2 * N);

    radix2FftInPlace(re, im);
    radix2FftInPlace(reR, imR);

    const bins = N >> 1;
    const binHz = sr / N;
    const magLin = new Float64Array(bins);
    const magDb = new Float32Array(bins);
    const magDbRight = new Float32Array(bins);

    if (!this.avgSpectrumDb || this.avgSpectrumDb.length !== bins) {
      this.avgSpectrumDb = new Float32Array(bins).fill(-120);
      this.peakHoldDb = new Float32Array(bins).fill(-120);
    }

    let maxBin = 1, maxBinMag = 0;
    let weightedFreqSum = 0, magTotal = 0;

    for (let k = 0; k < bins; k++) {
      const m = (2.0 * Math.hypot(re[k], im[k])) / (N * coherentGain);
      const mR = (2.0 * Math.hypot(reR[k], imR[k])) / (N * coherentGain);
      magLin[k] = m;
      const db = Math.max(-120, 20 * Math.log10(Math.max(1e-9, m)));
      const dbR = Math.max(-120, 20 * Math.log10(Math.max(1e-9, mR)));
      magDb[k] = db;
      magDbRight[k] = dbR;
      this.avgSpectrumDb[k] = this.smoothing * this.avgSpectrumDb[k] + (1 - this.smoothing) * db;
      if (db > this.peakHoldDb[k]) this.peakHoldDb[k] = db;

      if (k >= 1) {
        if (m > maxBinMag) { maxBinMag = m; maxBin = k; }
        weightedFreqSum += k * binHz * m;
        magTotal += m;
      }
    }

    // Parabolic interpolation for Measured Spectral Peak (distinct from Fundamental F0)
    let peakDelta = 0;
    if (maxBin > 1 && maxBin < bins - 1) {
      const a = magDb[maxBin - 1], b = magDb[maxBin], c = magDb[maxBin + 1];
      const denom = a - 2 * b + c;
      if (Math.abs(denom) > 1e-6) peakDelta = 0.5 * (a - c) / denom;
    }
    const measuredSpectralPeakHz = (maxBin + peakDelta) * binHz;
    const centroidHz = magTotal > 1e-9 ? weightedFreqSum / magTotal : 0;

    let cumMag = 0, rolloffHz = 0;
    for (let k = 1; k < bins; k++) {
      cumMag += magLin[k];
      if (cumMag >= 0.85 * magTotal) { rolloffHz = k * binHz; break; }
    }

    // Spectral flatness + non-harmonic multi-peak classification for THD suppression
    let logSum = 0, arithSum = 0, flatCount = 0;
    const maxSearchBin = Math.min(bins - 2, Math.floor(6000 / binHz));
    for (let k = 2; k <= maxSearchBin; k++) {
      const p = Math.max(1e-12, magLin[k] * magLin[k]);
      logSum += Math.log(p);
      arithSum += p;
      flatCount++;
    }
    const spectralFlatness = flatCount > 0 ? Math.exp(logSum / flatCount) / Math.max(1e-12, arithSum / flatCount) : 1;

    // Local peak extraction above -36 dB relative to max peak
    const localPeaks = [];
    for (let k = 2; k < maxSearchBin; k++) {
      if (magLin[k] > magLin[k - 1] && magLin[k] > magLin[k + 1] && magLin[k] > maxBinMag * 0.16) {
        localPeaks.push({ bin: k, hz: k * binHz, mag: magLin[k] });
      }
    }
    localPeaks.sort((a, b) => b.mag - a.mag);

    const isSilence = rmsDbfs < -75.0;
    const isBroadbandNoise = !isSilence && (spectralFlatness > 0.14 || localPeaks.length > 14);

    // Fundamental F0 inference (lowest strong tonal peak & harmonic sieve)
    let f0Hz = 0, f0Confidence = 0, isPolyphonic = false;
    if (!isSilence && !isBroadbandNoise && localPeaks.length > 0) {
      const topCandidates = localPeaks.slice(0, 6).sort((a, b) => a.hz - b.hz);
      const baseCand = topCandidates[0];
      f0Hz = baseCand.hz;
      // Check if any strong peak is non-harmonic (ratio not within 3.5% of integer 1..8)
      let nonHarmonicEnergy = 0, harmonicEnergy = 0;
      for (const pk of localPeaks.slice(0, 8)) {
        const ratio = pk.hz / Math.max(1, f0Hz);
        const nearestInt = Math.max(1, Math.round(ratio));
        if (Math.abs(ratio - nearestInt) > 0.045 && pk.mag > baseCand.mag * 0.35) {
          nonHarmonicEnergy += pk.mag * pk.mag;
        } else {
          harmonicEnergy += pk.mag * pk.mag;
        }
      }
      isPolyphonic = nonHarmonicEnergy > harmonicEnergy * 0.08;
      f0Confidence = isPolyphonic ? 0.52 : Math.min(0.99, 0.78 + 0.2 * (baseCand.mag / Math.max(1e-9, maxBinMag)));
      // Refine f0 parabolically
      const kb = baseCand.bin;
      if (kb > 1 && kb < bins - 1) {
        const a = magDb[kb - 1], b = magDb[kb], c = magDb[kb + 1];
        const d = a - 2 * b + c;
        if (Math.abs(d) > 1e-6) f0Hz = (kb + 0.5 * (a - c) / d) * binHz;
      }
    }

    // Harmonics H1..H8 & Labeled Monophonic THD
    const harmonics = [];
    let harmSqSum = 0, h1Mag = 0;
    if (f0Hz >= 20 && !isSilence && !isBroadbandNoise) {
      for (let h = 1; h <= 8; h++) {
        const targetHz = f0Hz * h;
        const centerBin = Math.round(targetHz / binHz);
        let bestM = 0;
        for (let b = Math.max(1, centerBin - 2); b <= Math.min(bins - 1, centerBin + 2); b++) {
          if (magLin[b] > bestM) bestM = magLin[b];
        }
        if (h === 1) h1Mag = bestM;
        else harmSqSum += bestM * bestM;
        harmonics.push({ order: h, targetHz: Number(targetHz.toFixed(2)), amplitudeDbfs: Number((20 * Math.log10(Math.max(1e-9, bestM))).toFixed(2)) });
      }
    }

    let thdPct = null, thdStatus = 'QUALIFIED_MONOPHONIC';
    if (isSilence) {
      thdStatus = 'SUPPRESSED_SILENCE_FLOOR';
    } else if (isBroadbandNoise) {
      thdStatus = 'SUPPRESSED_BROADBAND_NOISE';
    } else if (isPolyphonic) {
      thdStatus = 'SUPPRESSED_POLYPHONIC_CHORD';
    } else if (h1Mag > 1e-7) {
      thdPct = Number(((Math.sqrt(harmSqSum) / h1Mag) * 100).toFixed(3));
    } else {
      thdStatus = 'SUPPRESSED_LOW_CONFIDENCE';
    }

    // Downsample 128 display points for fast UI & waterfall
    const previewBins = 128;
    const previewDb = new Array(previewBins);
    const previewAvgDb = new Array(previewBins);
    const previewPeakDb = new Array(previewBins);
    const previewRightDb = new Array(previewBins);
    const maxDispBin = Math.min(bins, Math.floor(8000 / binHz));
    for (let i = 0; i < previewBins; i++) {
      const idx = Math.min(bins - 1, Math.max(1, Math.floor((i / previewBins) * maxDispBin)));
      previewDb[i] = Number(magDb[idx].toFixed(2));
      previewAvgDb[i] = Number(this.avgSpectrumDb[idx].toFixed(2));
      previewPeakDb[i] = Number(this.peakHoldDb[idx].toFixed(2));
      previewRightDb[i] = Number(magDbRight[idx].toFixed(2));
    }

    this.waterfallHistory.unshift(previewDb);
    if (this.waterfallHistory.length > 28) this.waterfallHistory.pop();

    const frame = {
      timestampIso: new Date().toISOString(),
      sourceType: this.activeSourceType,
      fixtureId: this.activeFixtureId,
      sampleRate: sr,
      fftSize: N,
      windowName: this.windowName,
      calibrationBadge: 'dBFS UNCALIBRATED (no SPL claim)',
      rmsDbfs: Number(rmsDbfs.toFixed(2)),
      peakDbfs: Number(peakDbfs.toFixed(2)),
      clipping,
      fundamentalHz: Number(f0Hz.toFixed(2)),
      fundamentalConfidence: Number(f0Confidence.toFixed(3)),
      measuredSpectralPeakHz: Number(measuredSpectralPeakHz.toFixed(2)),
      centroidHz: Number(centroidHz.toFixed(2)),
      rolloffHz: Number(rolloffHz.toFixed(2)),
      zcrHz: Number(zcrHz.toFixed(2)),
      spectralFlatness: Number(spectralFlatness.toFixed(4)),
      regime: isSilence ? 'SILENCE' : isBroadbandNoise ? 'BROADBAND_NOISE' : isPolyphonic ? 'POLYPHONIC' : 'MONOPHONIC_TONAL',
      thdPct,
      thdStatus,
      harmonics,
      previewDb,
      previewAvgDb,
      previewPeakDb,
      previewRightDb,
      rawMagLin: magLin,
      binHz
    };
    this.lastFrame = frame;
    return frame;
  }

  saveCurveMemory(slot = 'M1', label = '') {
    if (!['M1', 'M2', 'M3', 'M4'].includes(slot)) throw new Error('Invalid memory slot: ' + slot);
    const f = this.lastFrame || this.stepFixtureFrame(0);
    this.curveMemories[slot] = {
      slot,
      label: label || `${f.fixtureId} (${f.windowName} ${f.fftSize})`,
      savedAt: f.timestampIso,
      fundamentalHz: f.fundamentalHz,
      rmsDbfs: f.rmsDbfs,
      thdPct: f.thdPct,
      thdStatus: f.thdStatus,
      previewDb: [...f.previewDb]
    };
    return this.curveMemories[slot];
  }

  compareMemoriesAB(slotA = 'M1', slotB = 'M2') {
    const a = this.curveMemories[slotA];
    const b = this.curveMemories[slotB];
    if (!a || !b) return { ready: false, reason: 'Capture both memory slots first.' };
    const deltaDb = a.previewDb.map((v, i) => Number((v - (b.previewDb[i] ?? v)).toFixed(2)));
    const meanAbsDeltaDb = Number((deltaDb.reduce((s, x) => s + Math.abs(x), 0) / deltaDb.length).toFixed(2));
    return {
      ready: true,
      slotA,
      slotB,
      deltaFundamentalHz: Number((a.fundamentalHz - b.fundamentalHz).toFixed(2)),
      deltaRmsDbfs: Number((a.rmsDbfs - b.rmsDbfs).toFixed(2)),
      meanAbsDeltaDb,
      deltaDb
    };
  }

  exportSpectrumCsv() {
    const f = this.lastFrame || this.stepFixtureFrame(0);
    const lines = ['index,instant_dbfs,average_dbfs,peak_hold_dbfs,right_dbfs'];
    for (let i = 0; i < f.previewDb.length; i++) {
      lines.push(`${i},${f.previewDb[i]},${f.previewAvgDb[i]},${f.previewPeakDb[i]},${f.previewRightDb[i]}`);
    }
    return lines.join('\n');
  }

  exportProjectJson() {
    const f = this.lastFrame || this.stepFixtureFrame(0);
    return JSON.stringify({
      schema: 'provadia.ha_e01.project.v12.0.0-rc1',
      exportedAt: new Date().toISOString(),
      config: { fftSize: this.fftSize, windowName: this.windowName, smoothing: this.smoothing, activeFixtureId: this.activeFixtureId },
      curveMemories: this.curveMemories,
      snapshotSummary: {
        fundamentalHz: f.fundamentalHz,
        measuredSpectralPeakHz: f.measuredSpectralPeakHz,
        rmsDbfs: f.rmsDbfs,
        thdPct: f.thdPct,
        thdStatus: f.thdStatus,
        calibrationBadge: f.calibrationBadge
      }
    }, null, 2);
  }

  importProjectJson(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || !String(parsed.schema || '').startsWith('provadia.ha_e01.project.')) {
      throw new Error('Unsupported HA-E01 project schema.');
    }
    if (parsed.config) {
      this.setWindowConfig(parsed.config);
      if (parsed.config.activeFixtureId) this.selectFixture(parsed.config.activeFixtureId);
    }
    if (parsed.curveMemories) {
      for (const k of ['M1', 'M2', 'M3', 'M4']) {
        if (parsed.curveMemories[k]) this.curveMemories[k] = parsed.curveMemories[k];
      }
    }
    return { restored: true, schema: parsed.schema };
  }
}
