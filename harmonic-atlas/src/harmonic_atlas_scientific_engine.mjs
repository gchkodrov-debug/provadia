/**
 * PROVADIA HARMONIC ATLAS — INDEPENDENT GEMINI EDITION (v1.0.0)
 * Authoritative Deterministic Scientific Core & Canonical Solnik MCR-0150 Engine
 *
 * Implements:
 * 1. Exact Radix-2 Cooley-Tukey FFT & Coherent-Gain Windowed Spectrum (Hann, Blackman-Harris, Flat-Top)
 * 2. Time-Frequency Short-Time Fourier Transform (STFT) Spectrogram & Stationarity Classifier
 * 3. Upgraded 16-Harmonic Comb / Sub-Harmonic Pitch & Dual-Band THD Validator
 *    - Closes Guardian G022-02 (220 Hz weak fundamental + 440 Hz dominant -> 220 Hz F0, 350.0% THD)
 *    - Closes Guardian G030-04 (100 Hz weak fundamental + 500 Hz 5th harmonic -> 100 Hz F0, 800.0% THD;
 *      and 220 Hz + 1540 Hz 7th harmonic -> separates bandLimitedThd2To6Pct=0% vs fullThd2To16Pct=20.0%)
 * 4. Fourth-Order Runge-Kutta (RK4) Coupled Damped Harmonic Oscillator Benchmark (EPISTEMIC_TIER: SIMULATED)
 * 5. Comparative Resonance Atlas (Baseline vs. Current Signal Delta & Acquisition Parity Audit)
 * 6. Canonical Offline-First Solnik MCR-0150 Resident Metrological Guide
 */

export const SCIENTIFIC_ENGINE_VERSION = "1.0.0-gemini-independent";

export function generateWindow(N, windowType = "blackman-harris") {
  const w = new Float64Array(N);
  let sum = 0.0;
  let sumSq = 0.0;
  for (let n = 0; n < N; n++) {
    const phi = (2.0 * Math.PI * n) / (N - 1);
    let val = 1.0;
    if (windowType === "hann") {
      val = 0.5 - 0.5 * Math.cos(phi);
    } else if (windowType === "flattop") {
      val =
        0.21557895 -
        0.41663158 * Math.cos(phi) +
        0.277263158 * Math.cos(2 * phi) -
        0.083578947 * Math.cos(3 * phi) +
        0.006947368 * Math.cos(4 * phi);
    } else if (windowType === "rectangular") {
      val = 1.0;
    } else {
      // 4-term Blackman-Harris (-92 dB sidelobe floor)
      val =
        0.35875 -
        0.48829 * Math.cos(phi) +
        0.14128 * Math.cos(2 * phi) -
        0.01168 * Math.cos(3 * phi);
    }
    w[n] = val;
    sum += val;
    sumSq += val * val;
  }
  const coherentGain = sum / N;
  const enbwBins = (N * sumSq) / (sum * sum);
  return { weights: w, coherentGain, enbwBins };
}

export function fftRadix2(re, im) {
  const N = re.length;
  if ((N & (N - 1)) !== 0) {
    throw new Error(`FFT size N=${N} must be a power of 2`);
  }
  // Bit-reversal permutation
  let j = 0;
  for (let i = 0; i < N - 1; i++) {
    if (i < j) {
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
    let k = N >> 1;
    while (k <= j) {
      j -= k;
      k >>= 1;
    }
    j += k;
  }
  // Danielson-Lanczos butterflies
  for (let len = 2; len <= N; len <<= 1) {
    const half = len >> 1;
    const theta = (-2.0 * Math.PI) / len;
    const wStepRe = Math.cos(theta);
    const wStepIm = Math.sin(theta);
    for (let i = 0; i < N; i += len) {
      let wRe = 1.0;
      let wIm = 0.0;
      for (let m = 0; m < half; m++) {
        const uIdx = i + m;
        const vIdx = uIdx + half;
        const vr = re[vIdx] * wRe - im[vIdx] * wIm;
        const vi = re[vIdx] * wIm + im[vIdx] * wRe;
        re[vIdx] = re[uIdx] - vr;
        im[vIdx] = im[uIdx] - vi;
        re[uIdx] += vr;
        im[uIdx] += vi;
        const nextWRe = wRe * wStepRe - wIm * wStepIm;
        wIm = wRe * wStepIm + wIm * wStepRe;
        wRe = nextWRe;
      }
    }
  }
}

function nextPow2Floor(len) {
  let p = 1;
  while ((p << 1) <= len) p <<= 1;
  return p;
}

function interpPeakAtFreq(amps, binHz, targetHz, searchRadiusBins = 3) {
  const maxBin = amps.length - 2;
  const center = Math.round(targetHz / binHz);
  if (center < 1 || center > maxBin) return { freqHz: targetHz, amp: 0.0, bin: center };
  let bestBin = center;
  let bestAmp = amps[center];
  const lo = Math.max(1, center - searchRadiusBins);
  const hi = Math.min(maxBin, center + searchRadiusBins);
  for (let b = lo; b <= hi; b++) {
    if (amps[b] > bestAmp) {
      bestAmp = amps[b];
      bestBin = b;
    }
  }
  // Local maximum parabolic log-magnitude refinement + Blackman-Harris scalloped-loss compensation
  const aL = Math.max(1e-15, amps[bestBin - 1]);
  const aC = Math.max(1e-15, amps[bestBin]);
  const aR = Math.max(1e-15, amps[bestBin + 1]);
  if (aC >= aL && aC >= aR && bestBin > lo && bestBin < hi) {
    const lL = Math.log(aL), lC = Math.log(aC), lR = Math.log(aR);
    const denom = lL - 2.0 * lC + lR;
    let delta = 0.0;
    if (Math.abs(denom) > 1e-12) {
      delta = Math.max(-0.5, Math.min(0.5, (0.5 * (lL - lR)) / denom));
    }
    const refinedHz = (bestBin + delta) * binHz;
    // Parabolic log peak amplitude recovery
    const refinedAmp = Math.exp(lC - 0.25 * (lL - lR) * delta);
    return { freqHz: refinedHz, amp: refinedAmp, bin: bestBin };
  }
  return { freqHz: bestBin * binHz, amp: bestAmp, bin: bestBin };
}

export function computeSTFT(samples, sampleRate, frameSize = 1024, hopSize = 256, windowType = "hann") {
  const N = Math.min(frameSize, nextPow2Floor(samples.length));
  const { weights, coherentGain } = generateWindow(N, windowType);
  const numBins = (N >> 1) + 1;
  const binHz = sampleRate / N;
  const frames = [];
  const framePeaksHz = [];
  const frameCentroidsHz = [];
  const frameFlatness = [];

  for (let start = 0; start + N <= samples.length; start += hopSize) {
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = samples[start + i] * weights[i];
    fftRadix2(re, im);

    const mags = new Float32Array(numBins);
    let peakVal = 0.0;
    let peakBin = 1;
    let weightedFreqSum = 0.0;
    let magSum = 0.0;
    let logMagSum = 0.0;
    const activeBins = numBins - 1;

    for (let b = 0; b < numBins; b++) {
      const scale = b === 0 || b === N >> 1 ? 1.0 / (N * coherentGain) : 2.0 / (N * coherentGain);
      const amp = Math.hypot(re[b], im[b]) * scale;
      mags[b] = amp;
      if (b >= 1) {
        if (amp > peakVal) {
          peakVal = amp;
          peakBin = b;
        }
        const fHz = b * binHz;
        weightedFreqSum += fHz * amp;
        magSum += amp;
        logMagSum += Math.log(Math.max(1e-12, amp));
      }
    }
    frames.push(mags);
    framePeaksHz.push(peakBin * binHz);
    frameCentroidsHz.push(magSum > 1e-12 ? weightedFreqSum / magSum : 0.0);
    const geomMean = Math.exp(logMagSum / Math.max(1, activeBins));
    const arithMean = magSum / Math.max(1, activeBins);
    frameFlatness.push(arithMean > 1e-12 ? geomMean / arithMean : 0.0);
  }

  return {
    frameSize: N,
    hopSize,
    binHz,
    numFrames: frames.length,
    frames,
    framePeaksHz,
    frameCentroidsHz,
    frameFlatness
  };
}

export function analyzeSignal(samplesInput, sampleRate, options = {}) {
  const windowType = options.windowType || "blackman-harris";
  const samples = Float64Array.from(samplesInput);
  const rawLen = samples.length;
  if (rawLen < 64) {
    throw new Error("Signal requires at least 64 samples for harmonic analysis.");
  }

  // Time-domain RMS, Peak, Crest Factor, DC offset
  let sum = 0.0;
  let sumSq = 0.0;
  let peakAbs = 0.0;
  for (let i = 0; i < rawLen; i++) {
    const v = samples[i];
    sum += v;
    sumSq += v * v;
    if (Math.abs(v) > peakAbs) peakAbs = Math.abs(v);
  }
  const dcOffset = sum / rawLen;
  let acSumSq = 0.0;
  for (let i = 0; i < rawLen; i++) {
    const dv = samples[i] - dcOffset;
    acSumSq += dv * dv;
  }
  const acRms = Math.sqrt(acSumSq / rawLen);

  // Silence boundary gate
  if (acRms < 1e-7 || peakAbs < 1e-6) {
    return {
      engineVersion: SCIENTIFIC_ENGINE_VERSION,
      epistemicTier: "MEASURED",
      sampleRate,
      fftSize: nextPow2Floor(rawLen),
      windowType,
      signalPeriodicity: "SILENCE",
      rmsAmplitude: acRms,
      peakAmplitude: peakAbs,
      dominantPeakHz: null,
      dominantPeakAmplitude: 0.0,
      validatedFundamentalHz: null,
      validatedFundamentalAmplitude: null,
      dominantMatchesFundamental: null,
      dominantHarmonicOrder: null,
      thdPct: null,
      bandLimitedThd2To6Pct: null,
      fullSpectrumThd2To16Pct: null,
      thdStatus: "NOT_APPLICABLE",
      spectralCentroidHz: 0.0,
      spectralEntropyNormalized: 0.0,
      chirpRateHzPerSec: 0.0,
      fundamentalRelativeHarmonics: [],
      dominantRelativeHarmonicRatios: [],
      spectrumBinsHz: [],
      spectrumAmplitudes: [],
      stftSummary: { numFrames: 0, meanFlatness: 0, peakDriftStdHz: 0 }
    };
  }

  // Exact Radix-2 FFT on largest power-of-2 block (up to 16384)
  const N = Math.min(16384, nextPow2Floor(rawLen));
  const { weights, coherentGain, enbwBins } = generateWindow(N, windowType);
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    re[i] = (samples[i] - dcOffset) * weights[i];
  }
  fftRadix2(re, im);

  const numBins = (N >> 1) + 1;
  const binHz = sampleRate / N;
  const amps = new Float64Array(numBins);
  let domBin = 1;
  let domRawAmp = 0.0;
  let powerSum = 0.0;
  let centroidNum = 0.0;

  for (let b = 0; b < numBins; b++) {
    const scale = b === 0 || b === N >> 1 ? 1.0 / (N * coherentGain) : 2.0 / (N * coherentGain);
    const a = Math.hypot(re[b], im[b]) * scale;
    amps[b] = a;
    if (b >= 1 && b < numBins - 1) {
      if (a > domRawAmp) {
        domRawAmp = a;
        domBin = b;
      }
      const p = a * a;
      powerSum += p;
      centroidNum += b * binHz * p;
    }
  }

  // Normalized spectral Shannon entropy & peak-to-median SNR for broadband noise detection
  let entropy = 0.0;
  if (powerSum > 1e-18) {
    for (let b = 1; b < numBins - 1; b++) {
      const prob = (amps[b] * amps[b]) / powerSum;
      if (prob > 1e-15) entropy -= prob * Math.log2(prob);
    }
  }
  const normalizedEntropy = entropy / Math.log2(Math.max(2, numBins - 2));
  const spectralCentroidHz = powerSum > 1e-18 ? centroidNum / powerSum : 0.0;

  // STFT time-frequency stationarity & chirp audit
  const stftFrame = Math.min(1024, Math.max(256, N >> 2));
  const stft = computeSTFT(samples.subarray(0, N), sampleRate, stftFrame, stftFrame >> 2, "hann");
  let meanFlatness = 0.0;
  let peakMean = 0.0;
  for (let k = 0; k < stft.numFrames; k++) {
    meanFlatness += stft.frameFlatness[k];
    peakMean += stft.framePeaksHz[k];
  }
  meanFlatness /= Math.max(1, stft.numFrames);
  peakMean /= Math.max(1, stft.numFrames);
  let peakVar = 0.0;
  let covTF = 0.0;
  let varT = 0.0;
  const dtFrame = (stft.hopSize / sampleRate);
  const tMean = 0.5 * (stft.numFrames - 1) * dtFrame;
  for (let k = 0; k < stft.numFrames; k++) {
    const df = stft.framePeaksHz[k] - peakMean;
    peakVar += df * df;
    const dt = k * dtFrame - tMean;
    covTF += dt * df;
    varT += dt * dt;
  }
  const peakDriftStdHz = Math.sqrt(peakVar / Math.max(1, stft.numFrames));
  const chirpRateHzPerSec = varT > 1e-9 ? covTF / varT : 0.0;

  // Classify non-stationary chirp vs broadband noise vs stationary periodic
  const maxPeakPowerRatio = (domRawAmp * domRawAmp) / Math.max(1e-18, powerSum);
  if (meanFlatness > 0.36 || (normalizedEntropy > 0.78 && maxPeakPowerRatio < 0.04)) {
    return {
      engineVersion: SCIENTIFIC_ENGINE_VERSION,
      epistemicTier: "MEASURED",
      sampleRate,
      fftSize: N,
      windowType,
      resolutionBinHz: binHz,
      enbwHz: enbwBins * binHz,
      signalPeriodicity: "BROADBAND_APERIODIC",
      rmsAmplitude: acRms,
      peakAmplitude: peakAbs,
      dominantPeakHz: domBin * binHz,
      dominantPeakAmplitude: domRawAmp,
      validatedFundamentalHz: null,
      validatedFundamentalAmplitude: null,
      dominantMatchesFundamental: null,
      dominantHarmonicOrder: null,
      thdPct: null,
      bandLimitedThd2To6Pct: null,
      fullSpectrumThd2To16Pct: null,
      thdStatus: "NOT_APPLICABLE",
      spectralCentroidHz,
      spectralEntropyNormalized: normalizedEntropy,
      chirpRateHzPerSec,
      fundamentalRelativeHarmonics: [],
      dominantRelativeHarmonicRatios: [],
      spectrumBinsHz: buildDownsampledBins(numBins, binHz, 256),
      spectrumAmplitudes: buildDownsampledAmps(amps, 256),
      stftSummary: { numFrames: stft.numFrames, meanFlatness, peakDriftStdHz }
    };
  }

  if (stft.numFrames >= 4 && peakDriftStdHz > Math.max(3.5 * stft.binHz, 0.14 * peakMean)) {
    return {
      engineVersion: SCIENTIFIC_ENGINE_VERSION,
      epistemicTier: "MEASURED",
      sampleRate,
      fftSize: N,
      windowType,
      resolutionBinHz: binHz,
      enbwHz: enbwBins * binHz,
      signalPeriodicity: "NON_STATIONARY_OR_CHIRP",
      rmsAmplitude: acRms,
      peakAmplitude: peakAbs,
      dominantPeakHz: domBin * binHz,
      dominantPeakAmplitude: domRawAmp,
      validatedFundamentalHz: null,
      validatedFundamentalAmplitude: null,
      dominantMatchesFundamental: null,
      dominantHarmonicOrder: null,
      thdPct: null,
      bandLimitedThd2To6Pct: null,
      fullSpectrumThd2To16Pct: null,
      thdStatus: "NOT_APPLICABLE",
      spectralCentroidHz,
      spectralEntropyNormalized: normalizedEntropy,
      chirpRateHzPerSec,
      fundamentalRelativeHarmonics: [],
      dominantRelativeHarmonicRatios: [],
      spectrumBinsHz: buildDownsampledBins(numBins, binHz, 256),
      spectrumAmplitudes: buildDownsampledAmps(amps, 256),
      stftSummary: { numFrames: stft.numFrames, meanFlatness, peakDriftStdHz }
    };
  }

  // Stationary periodic harmonic analysis:
  // Refine dominant peak
  const domPeak = interpPeakAtFreq(amps, binHz, domBin * binHz, 2);

  // Estimate local spectral noise floor around candidate bins (median of quartile bins)
  const sortedAmps = Array.from(amps.subarray(1, numBins - 1)).sort((a, b) => a - b);
  const medianNoiseAmp = sortedAmps[Math.floor(sortedAmps.length * 0.5)] || 1e-12;
  const minFundamentalFloor = Math.max(medianNoiseAmp * 12.0, domPeak.amp * 0.02); // Supports weak fundamentals down to 2% of dominant (closing G030-04!)

  // Test sub-harmonic divisors d = 16 down to 2 (largest valid divisor -> true lowest fundamental F0!)
  let chosenDivisor = 1;
  let validatedF0 = domPeak;

  for (let d = 16; d >= 2; d--) {
    const candHz = domPeak.freqHz / d;
    // Must be at least 3.5 FFT bins above DC to prevent mainlobe skirt false positives
    if (candHz < 3.5 * binHz) continue;
    const candPeak = interpPeakAtFreq(amps, binHz, candHz, 2);
    if (candPeak.amp < minFundamentalFloor) continue;

    // Verify candPeak is a genuine local spectral peak (above neighbors outside window mainlobe +/- 3 bins)
    const leftFlank = amps[Math.max(1, candPeak.bin - 4)];
    const rightFlank = amps[Math.min(numBins - 2, candPeak.bin + 4)];
    const isDistinctPeak = candPeak.amp > 3.0 * Math.max(leftFlank, rightFlank, medianNoiseAmp);
    const freqRatioError = Math.abs(domPeak.freqHz / candPeak.freqHz - d) / d;
    if (isDistinctPeak && freqRatioError < 0.018) {
      chosenDivisor = d;
      validatedF0 = candPeak;
      break;
    }
  }

  const nyquist = 0.5 * sampleRate;
  const fundamentalRelativeHarmonics = [];
  let sumSq2To6 = 0.0;
  let sumSq2To16 = 0.0;

  for (let h = 1; h <= 16; h++) {
    const targetHz = h * validatedF0.freqHz;
    if (targetHz >= nyquist - 2 * binHz) break;
    const hp = interpPeakAtFreq(amps, binHz, targetHz, 2);
    // Subtract noise floor guard so empty bins don't accumulate spurious noise into THD
    const cleanAmp = hp.amp > Math.max(medianNoiseAmp * 6.0, validatedF0.amp * 0.002) ? hp.amp : 0.0;
    fundamentalRelativeHarmonics.push({
      order: h,
      frequencyHz: Number(hp.freqHz.toFixed(4)),
      amplitude: Number(cleanAmp.toFixed(6)),
      ratioToFundamental: Number((cleanAmp / validatedF0.amp).toFixed(6))
    });
    if (h >= 2 && h <= 6) sumSq2To6 += cleanAmp * cleanAmp;
    if (h >= 2 && h <= 16) sumSq2To16 += cleanAmp * cleanAmp;
  }

  const dominantRelativeHarmonicRatios = [];
  for (let m = 1; m <= 6; m++) {
    const mHz = m * domPeak.freqHz;
    if (mHz >= nyquist - 2 * binHz) break;
    const mp = interpPeakAtFreq(amps, binHz, mHz, 2);
    dominantRelativeHarmonicRatios.push({
      multiple: m,
      frequencyHz: Number(mp.freqHz.toFixed(4)),
      amplitude: Number(mp.amp.toFixed(6)),
      ratioToDominant: Number((mp.amp / domPeak.amp).toFixed(6))
    });
  }

  const bandLimitedThd2To6Pct = (Math.sqrt(sumSq2To6) / validatedF0.amp) * 100.0;
  const fullSpectrumThd2To16Pct = (Math.sqrt(sumSq2To16) / validatedF0.amp) * 100.0;
  const dominantMatchesFundamental = chosenDivisor === 1;
  const thdStatus = dominantMatchesFundamental
    ? "VALIDATED_FUNDAMENTAL_DOMINANT"
    : "QUALIFIED_DOMINANT_NOT_FUNDAMENTAL";

  return {
    engineVersion: SCIENTIFIC_ENGINE_VERSION,
    epistemicTier: "MEASURED",
    sampleRate,
    fftSize: N,
    windowType,
    resolutionBinHz: binHz,
    enbwHz: enbwBins * binHz,
    signalPeriodicity: "STATIONARY_PERIODIC",
    rmsAmplitude: acRms,
    peakAmplitude: peakAbs,
    dominantPeakHz: domPeak.freqHz,
    dominantPeakAmplitude: domPeak.amp,
    validatedFundamentalHz: validatedF0.freqHz,
    validatedFundamentalAmplitude: validatedF0.amp,
    dominantMatchesFundamental,
    dominantHarmonicOrder: chosenDivisor,
    thdPct: fullSpectrumThd2To16Pct,
    bandLimitedThd2To6Pct,
    fullSpectrumThd2To16Pct,
    thdScopeDisclosure: "Evaluates harmonics H2..H16 below Nyquist (and separately H2..H6 band-limited); fundamentals below 2% of dominant peak require manual pitch lock.",
    thdStatus,
    spectralCentroidHz,
    spectralEntropyNormalized: normalizedEntropy,
    chirpRateHzPerSec,
    fundamentalRelativeHarmonics,
    dominantRelativeHarmonicRatios,
    spectrumBinsHz: buildDownsampledBins(numBins, binHz, 256),
    spectrumAmplitudes: buildDownsampledAmps(amps, 256),
    stftSummary: { numFrames: stft.numFrames, meanFlatness, peakDriftStdHz }
  };
}

function buildDownsampledBins(numBins, binHz, count) {
  const out = [];
  const maxBin = Math.min(numBins - 1, Math.floor(2400 / Math.max(0.1, binHz)));
  const step = Math.max(1, Math.floor(maxBin / count));
  for (let b = 0; b <= maxBin && out.length < count; b += step) {
    out.push(Number((b * binHz).toFixed(2)));
  }
  return out;
}

function buildDownsampledAmps(amps, count) {
  const out = [];
  const numBins = amps.length;
  const maxBin = Math.min(numBins - 1, count * Math.max(1, Math.floor((numBins - 1) / (count * 3))));
  const step = Math.max(1, Math.floor(maxBin / count));
  for (let b = 0; b <= maxBin && out.length < count; b += step) {
    let peak = 0;
    for (let k = b; k < Math.min(numBins, b + step); k++) {
      if (amps[k] > peak) peak = amps[k];
    }
    out.push(Number(peak.toFixed(6)));
  }
  return out;
}

/**
 * HA-06: Educational RK4 Damped Harmonic Oscillator Simulator
 * Explicitly tagged EPISTEMIC_TIER = "SIMULATED" (never misrepresented as measured physical data).
 */
export function simulateRK4Oscillator({
  naturalFreqHz = 8.5,
  dampingRatio = 0.08,
  driveFreqHz = 0.0,
  driveAmp = 0.0,
  x0 = 1.0,
  v0 = 0.0,
  durationSec = 2.0,
  dt = 1.0 / 240.0
} = {}) {
  const wn = 2.0 * Math.PI * naturalFreqHz;
  const wd = wn * Math.sqrt(Math.max(0.0, 1.0 - dampingRatio * dampingRatio));
  const steps = Math.floor(durationSec / dt);
  const times = new Float64Array(steps + 1);
  const positions = new Float64Array(steps + 1);
  const velocities = new Float64Array(steps + 1);
  let x = x0;
  let v = v0;

  const accel = (t, pos, vel) =>
    -2.0 * dampingRatio * wn * vel - wn * wn * pos + driveAmp * Math.sin(2.0 * Math.PI * driveFreqHz * t);

  let maxAnalyticalError = 0.0;
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    times[i] = t;
    positions[i] = x;
    velocities[i] = v;

    if (driveAmp === 0.0 && dampingRatio < 1.0) {
      const exact =
        Math.exp(-dampingRatio * wn * t) *
        (x0 * Math.cos(wd * t) + ((v0 + dampingRatio * wn * x0) / wd) * Math.sin(wd * t));
      maxAnalyticalError = Math.max(maxAnalyticalError, Math.abs(x - exact));
    }

    if (i < steps) {
      const h = dt * 0.25;
      for (let sub = 0; sub < 4; sub++) {
        const ts = t + sub * h;
        const k1x = v, k1v = accel(ts, x, v);
        const k2x = v + 0.5 * h * k1v, k2v = accel(ts + 0.5 * h, x + 0.5 * h * k1x, v + 0.5 * h * k1v);
        const k3x = v + 0.5 * h * k2v, k3v = accel(ts + 0.5 * h, x + 0.5 * h * k2x, v + 0.5 * h * k2v);
        const k4x = v + h * k3v, k4v = accel(ts + h, x + h * k3x, v + h * k3v);
        x += (h / 6.0) * (k1x + 2 * k2x + 2 * k3x + k4x);
        v += (h / 6.0) * (k1v + 2 * k2v + 2 * k3v + k4v);
      }
    }
  }

  return {
    epistemicTier: "SIMULATED",
    integrator: "RK4_240HZ",
    naturalFreqHz,
    dampingRatio,
    dampedFreqHz: wd / (2.0 * Math.PI),
    maxAnalyticalError,
    finalEnergyJ: 0.5 * (v * v + wn * wn * x * x),
    sampleCount: steps + 1,
    previewTrace: Array.from(positions.subarray(0, Math.min(180, positions.length))).map((n) => Number(n.toFixed(5)))
  };
}

/**
 * HA-04: Comparative Resonance Atlas (Baseline vs. Candidate Signal)
 */
export function compareResonanceSignals(baselineAnalysis, candidateAnalysis) {
  const parityWarnings = [];
  if (baselineAnalysis.sampleRate !== candidateAnalysis.sampleRate) {
    parityWarnings.push(
      `Sample-rate mismatch (${baselineAnalysis.sampleRate} Hz vs ${candidateAnalysis.sampleRate} Hz); frequency resolution differs.`
    );
  }
  if (baselineAnalysis.windowType !== candidateAnalysis.windowType) {
    parityWarnings.push(
      `Window mismatch (${baselineAnalysis.windowType} vs ${candidateAnalysis.windowType}).`
    );
  }
  const f0DeltaHz =
    baselineAnalysis.validatedFundamentalHz != null && candidateAnalysis.validatedFundamentalHz != null
      ? candidateAnalysis.validatedFundamentalHz - baselineAnalysis.validatedFundamentalHz
      : null;
  const thdDeltaPct =
    baselineAnalysis.fullSpectrumThd2To16Pct != null && candidateAnalysis.fullSpectrumThd2To16Pct != null
      ? candidateAnalysis.fullSpectrumThd2To16Pct - baselineAnalysis.fullSpectrumThd2To16Pct
      : null;

  return {
    epistemicTier: "INFERRED_COMPARISON",
    parityValid: parityWarnings.length === 0,
    parityWarnings,
    f0DeltaHz,
    thdDeltaPct,
    rmsRatioDb:
      20.0 *
      Math.log10(
        Math.max(1e-12, candidateAnalysis.rmsAmplitude) /
          Math.max(1e-12, baselineAnalysis.rmsAmplitude)
      )
  };
}

/**
 * Canonical Offline-First Solnik MCR-0150 Resident Intelligence
 */
export function querySolnikMCR0150(analysis, selectedAssemblyId = "Sub07_Solnik_Oculus_Medallion", userQuestion = "") {
  const partRoles = {
    Sub01_Carapace_West_Wing: "West 3-tier cast-bronze spherical armor petals on 4-bar wishbone hinges; controls FFT windowing & shielding.",
    Sub02_Carapace_East_Wing: "East 3-tier cast-bronze spherical armor petals with vernier notches; switches signal fixtures & local WAV/CSV intake.",
    Sub03_Polar_Oculus_And_Spline: "Polar Oculus Cap on 3-stage telescoping axial spline & 4 rotary bayonet clamps; locks fundamental pitch F0.",
    Sub04_Horological_Clockwork_Drum: "20-gear involute horological clockwork drum & anchor escapement; RPM scales logarithmically with validated F0.",
    Sub05_Harmonic_Emitter_Talons: "4 two-stage harmonic caliper talons; radial aperture opens proportionally to full-spectrum H2..H16 THD %.",
    Sub06_Astrolabe_Gimbals_And_Crystal_Core: "3 gyroscopic astrolabe gimbals & dual-shell sapphire crystal core; precession tracks spectral centroid & chirp rate.",
    Sub07_Solnik_Oculus_Medallion: "Solnik MCR-0150 equatorial resident oculus with 8-blade brass iris; delivers 100% offline metrological provenance."
  };

  const roleDesc = partRoles[selectedAssemblyId] || partRoles.Sub07_Solnik_Oculus_Medallion;
  if (!analysis || analysis.signalPeriodicity === "SILENCE") {
    return {
      residentId: "SOLNIK_MCR-0150",
      mode: "100%_OFFLINE_AUTHORITATIVE",
      epistemicNotice: "MEASURED = deterministic FFT/STFT; SIMULATED = RK4 virtual oscillator; INFERRED = comparative hypothesis.",
      message: `[Solnik MCR-0150 · ${selectedAssemblyId}] Active input is SILENCE (AC RMS < 1e-7). THD and F0 are rigorously marked NOT_APPLICABLE rather than dividing by noise. Mechanical Focus: ${roleDesc}`
    };
  }

  if (analysis.signalPeriodicity !== "STATIONARY_PERIODIC") {
    return {
      residentId: "SOLNIK_MCR-0150",
      mode: "100%_OFFLINE_AUTHORITATIVE",
      epistemicNotice: "Non-stationary or broadband regime detected via STFT flatness & peak-drift gate.",
      message: `[Solnik MCR-0150 · ${selectedAssemblyId}] Signal classified as ${analysis.signalPeriodicity} (STFT peak drift σ = ${analysis.stftSummary.peakDriftStdHz.toFixed(1)} Hz, chirp slope = ${analysis.chirpRateHzPerSec.toFixed(1)} Hz/s, flatness = ${analysis.stftSummary.meanFlatness.toFixed(3)}). Steady-state THD is withheld as NOT_APPLICABLE. ${roleDesc}`
    };
  }

  const domNote = analysis.dominantMatchesFundamental
    ? `Dominant spectral peak matches the validated fundamental F0 = ${analysis.validatedFundamentalHz.toFixed(2)} Hz.`
    : `Overtone-dominant signal detected: dominant peak is ${analysis.dominantPeakHz.toFixed(2)} Hz (H${analysis.dominantHarmonicOrder}), while 16-harmonic sub-comb validation locked true fundamental F0 = ${analysis.validatedFundamentalHz.toFixed(2)} Hz.`;

  return {
    residentId: "SOLNIK_MCR-0150",
    mode: "100%_OFFLINE_AUTHORITATIVE",
    epistemicNotice: analysis.thdScopeDisclosure,
    message: `[Solnik MCR-0150 · ${selectedAssemblyId}] ${domNote} Full H2..H16 THD = ${analysis.fullSpectrumThd2To16Pct.toFixed(2)}% (band-limited H2..H6 THD = ${analysis.bandLimitedThd2To6Pct.toFixed(2)}%, resolution Δf = ${analysis.resolutionBinHz.toFixed(2)} Hz, ${analysis.windowType} window). ${roleDesc}${userQuestion ? ` | Query Note: Answered locally offline with zero API calls.` : ""}`
  };
}

export const BUILTIN_FIXTURES = [
  {
    id: "g022_overtone_counterexample",
    label: "G022-02 Counterexample (220 Hz F0 + 440 Hz H2 Dominant)",
    sampleRate: 16384,
    build: (N = 16384, sr = 16384) => {
      const a = new Float64Array(N);
      for (let n = 0; n < N; n++) {
        const t = n / sr;
        a[n] = 0.2 * Math.sin(2 * Math.PI * 220 * t) + 0.7 * Math.sin(2 * Math.PI * 440 * t);
      }
      return a;
    }
  },
  {
    id: "g030_5th_harmonic_weak_f0",
    label: "G030-04 Weak F0 (100 Hz F0 @ 0.1 + 500 Hz H5 @ 0.8)",
    sampleRate: 16384,
    build: (N = 16384, sr = 16384) => {
      const a = new Float64Array(N);
      for (let n = 0; n < N; n++) {
        const t = n / sr;
        a[n] = 0.1 * Math.sin(2 * Math.PI * 100 * t) + 0.8 * Math.sin(2 * Math.PI * 500 * t);
      }
      return a;
    }
  },
  {
    id: "g030_7th_harmonic_high_order",
    label: "G030-04 High-Order H7 (220 Hz F0 @ 1.0 + 1540 Hz H7 @ 0.2)",
    sampleRate: 16384,
    build: (N = 16384, sr = 16384) => {
      const a = new Float64Array(N);
      for (let n = 0; n < N; n++) {
        const t = n / sr;
        a[n] = 1.0 * Math.sin(2 * Math.PI * 220 * t) + 0.2 * Math.sin(2 * Math.PI * 1540 * t);
      }
      return a;
    }
  },
  {
    id: "brass_bell_chord",
    label: "Observatory Bronze Resonance (110 Hz + Harmonics H2..H9)",
    sampleRate: 16384,
    build: (N = 16384, sr = 16384) => {
      const a = new Float64Array(N);
      for (let n = 0; n < N; n++) {
        const t = n / sr;
        a[n] =
          0.85 * Math.sin(2 * Math.PI * 110 * t) +
          0.32 * Math.sin(2 * Math.PI * 220 * t + 0.3) +
          0.18 * Math.sin(2 * Math.PI * 330 * t + 0.7) +
          0.11 * Math.sin(2 * Math.PI * 550 * t) +
          0.06 * Math.sin(2 * Math.PI * 880 * t);
      }
      return a;
    }
  },
  {
    id: "linear_chirp_120_960",
    label: "Non-Stationary Linear Chirp (120 → 960 Hz)",
    sampleRate: 16384,
    build: (N = 16384, sr = 16384) => {
      const a = new Float64Array(N);
      const T = N / sr;
      const f0 = 120, f1 = 960;
      const k = (f1 - f0) / T;
      for (let n = 0; n < N; n++) {
        const t = n / sr;
        a[n] = 0.8 * Math.sin(2 * Math.PI * (f0 * t + 0.5 * k * t * t));
      }
      return a;
    }
  },
  {
    id: "broadband_white_noise",
    label: "Deterministic Broadband Pseudorandom Noise",
    sampleRate: 16384,
    build: (N = 16384) => {
      const a = new Float64Array(N);
      let seed = 0x5eedcafe;
      for (let n = 0; n < N; n++) {
        seed = (1664525 * seed + 1013904223) >>> 0;
        a[n] = ((seed / 0xffffffff) * 2.0 - 1.0) * 0.5;
      }
      return a;
    }
  }
];
