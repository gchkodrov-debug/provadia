// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-13 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: WHISPER_16KHZ_STFT_LOGMEL_PIPELINE
// Title: F298-13 — File 298 Sovereign Linux Computer Tool #13 (FTS5 Corpus Search)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-13",
  "safeSku": "F298-13",
  "title": "F298-13 — File 298 Sovereign Linux Computer Tool #13 (FTS5 Corpus Search)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "WHISPER_16KHZ_STFT_LOGMEL_PIPELINE",
  "strata4": [
    "FRAMED STFT HOP GEOMETRY",
    "RADIX-2 FFT & MEL MACS",
    "TIME-FREQ UNCERTAINTY",
    "TENSOR MEMORY & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "audioSec",
      "label": "Audio Duration (sec)",
      "def": 30
    },
    {
      "k": "hopSamples",
      "label": "STFT Hop Samples",
      "def": 160
    }
  ],
  "inputConstraints": [
    {
      "k": "audioSec",
      "type": "number",
      "min": 0.1,
      "max": 36000,
      "unit": "s",
      "integer": false
    },
    {
      "k": "hopSamples",
      "type": "number",
      "min": 16,
      "max": 2048,
      "unit": "samples",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "sampleRateHz",
      "label": "Audio sampling rate",
      "def": 16000,
      "min": 8000,
      "max": 48000,
      "unit": "Hz",
      "integer": true
    },
    {
      "k": "nFft",
      "label": "STFT window samples",
      "def": 400,
      "min": 128,
      "max": 2048,
      "unit": "samples",
      "integer": true
    },
    {
      "k": "nMels",
      "label": "Log-Mel filterbank bins",
      "def": 80,
      "min": 40,
      "max": 128,
      "unit": "bins",
      "integer": true
    },
    {
      "k": "bytesPerElem",
      "label": "Tensor element width (fp16/fp32)",
      "def": 4,
      "min": 2,
      "max": 4,
      "unit": "B",
      "integer": true
    }
  ],
  "outputUnits": {
    "hopStrideMs": "ms",
    "melTensorKib": "KiB",
    "pcmInputKib": "KiB"
  },
  "exampleInputs": [
    {
      "audioSec": 30,
      "hopSamples": 160
    },
    {
      "audioSec": 40.5,
      "hopSamples": 128
    },
    {
      "audioSec": 21,
      "hopSamples": 240
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  return null;
}

function validateInputs(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: [{ field: '*', reason: 'input payload must be a JSON object' }], values: {}, defaultsApplied: [] };
  }
  const errors = [], values = {}, defaultsApplied = [];
  const readOne = (spec, required) => {
    let raw = input[spec.k];
    if (raw === undefined || raw === null || raw === '') {
      if (!required) { values[spec.k] = spec.def; return; }
      if (input.useSchemaDefaults === true) { values[spec.k] = spec.def; defaultsApplied.push(spec.k); return; }
      errors.push({ field: spec.k, reason: 'missing required input', expected: spec.type === 'text' ? 'text or number id' : ('number in [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim() });
      return;
    }
    if (spec.type === 'text') {
      if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).length > 256) { errors.push({ field: spec.k, reason: 'must be a string/number id (<=256 chars)' }); return; }
      values[spec.k] = String(raw);
      return;
    }
    if (typeof raw === 'string' && raw.trim() !== '' && Number.isFinite(Number(raw))) raw = Number(raw);
    if (typeof raw !== 'number' || !Number.isFinite(raw)) { errors.push({ field: spec.k, reason: 'must be a finite number', received: String(raw).slice(0, 48) }); return; }
    const x = spec.integer ? Math.round(raw) : raw;
    if (x < spec.min || x > spec.max) { errors.push({ field: spec.k, reason: ('out of physical/domain range [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim(), received: raw }); return; }
    values[spec.k] = x;
  };
  for (const spec of REQUIRED_INPUTS) readOne(spec, true);
  for (const spec of OPTIONAL_INPUTS) readOne(spec, false);
  if (!errors.length) { const msg = crossFieldCheck(values); if (msg) errors.push({ field: '*', reason: msg }); }
  return { ok: errors.length === 0, errors, values, defaultsApplied };
}
function allFinite(o) {
  if (typeof o === 'number') return Number.isFinite(o);
  if (Array.isArray(o)) return o.every(allFinite);
  if (o && typeof o === 'object') return Object.values(o).every(allFinite);
  return true;
}
const r = (x, d = 4) => +Number(x).toFixed(d);
const sig = (x, n = 6) => +Number(x).toPrecision(n);

export function solve(input = {}) {
  const t0 = performance.now();
  const chk = validateInputs(input);
  const head = { sku: SKU_META.skuId, lane: SKU_META.lane, domainAlgorithm: SKU_META.domainAlgorithm };
  if (!chk.ok) {
    return { ok: false, ...head, errorCode: 'INPUT_VALIDATION_FAILED', validationErrors: chk.errors, expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const v = chk.values;
  const domainResult = (() => {
    /* <domain-body> */
    const evalStft = (sec, hop) => {
      const totalSamples = Math.round(sec * v.sampleRateHz);
      const frames = Math.max(1, 1 + Math.floor(Math.max(0, totalSamples - v.nFft) / hop));
      const hopMs = (hop / v.sampleRateHz) * 1000;
      const nFftPad = 2 ** Math.ceil(Math.log2(v.nFft));
      const fftFlops = frames * 5 * nFftPad * Math.log2(nFftPad);
      const melMacs = frames * (nFftPad / 2 + 1) * v.nMels;
      return { totalSamples, frames, hopMs, nFftPad, fftFlops, melMacs };
    };
    const st = evalStft(v.audioSec, v.hopSamples);
    const stPlus1s = evalStft(v.audioSec + 1, v.hopSamples);
    const stPlusHop = evalStft(v.audioSec, v.hopSamples + 16);
    const overlapPct = ((v.nFft - v.hopSamples) / v.nFft) * 100;
    const complexSpectrogramBins = st.frames * (st.nFftPad / 2 + 1);
    const pcmBytes = st.totalSamples * 2;
    const melElements = st.frames * v.nMels;
    const melTensorBytes = melElements * v.bytesPerElem;
    const encoder30sChunks = v.audioSec / 30;
    const frameRateHz = v.sampleRateHz / v.hopSamples;
    const realTimeFactorEst = (st.fftFlops + st.melMacs * 2) / (15e9 * v.audioSec);
    return {
      pcmSamples: st.totalSamples,
      stftFrames: st.frames,
      complexSpectrogramBins,
      hopStrideMs: r(st.hopMs, 3),
      frameRateHz: r(frameRateHz, 2),
      windowOverlapPct: r(overlapPct, 2),
      totalFftMflops: r(st.fftFlops / 1e6, 3),
      melFilterbankMmacs: r(st.melMacs / 1e6, 3),
      melTensorElements: melElements,
      pcmInputKib: r(pcmBytes / 1024, 2),
      melTensorKib: r(melTensorBytes / 1024, 2),
      tensorVsPcmRatio: r(melTensorBytes / Math.max(1, pcmBytes), 3),
      whisper30sWindowLoad: r(encoder30sChunks, 3),
      cpuRealTimeFactor: sig(realTimeFactorEst, 4),
      framesPerExtraSec: stPlus1s.frames - st.frames,
      dFramesPer16HopSamples: stPlusHop.frames - st.frames,
      domainVerified: st.frames >= 1 && st.nFftPad >= v.nFft && melTensorBytes > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
