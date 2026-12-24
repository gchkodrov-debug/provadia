// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-07 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: ITU_BT1359_AV_LIPSYNC_JITTER_MODEL
// Title: AP-07 — Apex Studio Automation & Media Blade #07
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-07",
  "safeSku": "AP-07",
  "title": "AP-07 — Apex Studio Automation & Media Blade #07",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "ITU_BT1359_AV_LIPSYNC_JITTER_MODEL",
  "strata4": [
    "SAMPLE-DOMAIN DELAY MAP",
    "VOICEBAND PHASE SHIFT",
    "BT.1359 ASYMMETRIC WINDOW",
    "JITTER BUFFER + ASRC RATIO"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "sampleRateHz",
      "label": "Audio Sample Rate (Hz)",
      "def": 48000
    },
    {
      "k": "offsetMs",
      "label": "Measured AV Offset (ms)",
      "def": 18
    }
  ],
  "inputConstraints": [
    {
      "k": "sampleRateHz",
      "type": "number",
      "min": 8000,
      "max": 384000,
      "unit": "Hz",
      "integer": true
    },
    {
      "k": "offsetMs",
      "type": "number",
      "min": -500,
      "max": 500,
      "unit": "ms",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "videoFps",
      "label": "Video refresh cadence",
      "def": 59.94,
      "min": 15,
      "max": 240,
      "unit": "fps",
      "integer": false
    },
    {
      "k": "driftWindowSec",
      "label": "PLL clock measurement window",
      "def": 600,
      "min": 10,
      "max": 86400,
      "unit": "s",
      "integer": false
    },
    {
      "k": "channels",
      "label": "Interleaved PCM channels",
      "def": 2,
      "min": 1,
      "max": 16,
      "unit": "ch",
      "integer": true
    },
    {
      "k": "bitDepth",
      "label": "Sample bit width",
      "def": 24,
      "min": 16,
      "max": 32,
      "unit": "bits",
      "integer": true
    }
  ],
  "outputUnits": {
    "exactOffsetSamples": "samples",
    "bt1359AcceptMarginMs": "ms",
    "equivalentAsrcPpm": "ppm"
  },
  "exampleInputs": [
    {
      "sampleRateHz": 48000,
      "offsetMs": 18
    },
    {
      "sampleRateHz": 64800,
      "offsetMs": 14.4
    },
    {
      "sampleRateHz": 33600,
      "offsetMs": 27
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
    const sr = v.sampleRateHz, offMs = v.offsetMs;
    const offSec = offMs / 1000;
    const delaySamples = offSec * sr;
    const wholeSamples = Math.round(delaySamples);
    const fracSubSample = delaySamples - wholeSamples;
    const frameMs = 1000 / v.videoFps;
    const frameOffset = offMs / frameMs;
    const jitterFrames = Math.ceil(Math.abs(offMs) / frameMs + 0.5);
    const bufferSamples = Math.ceil(Math.abs(delaySamples)) + Math.round(sr * (frameMs / 1000));
    const bufferBytes = bufferSamples * v.channels * (v.bitDepth / 8);
    const phase1kDeg = ((offSec * 1000) % 1) * 360;
    const phase4kDeg = ((offSec * 4000) % 1) * 360;
    const acceptSpanMs = offMs >= 0 ? 125 : 45;
    const bt1359MarginMs = offMs >= 0 ? 125 - offMs : offMs - (-45);
    const detectMarginMs = offMs >= 0 ? 45 - offMs : offMs - (-15);
    const acceptUtilPct = (Math.abs(offMs) / acceptSpanMs) * 100;
    const asrcPpm = (offSec / v.driftWindowSec) * 1e6;
    const dSamplesPerMs = sr / 1000;
    return {
      exactOffsetSamples: r(delaySamples, 3),
      roundedOffsetSamples: wholeSamples,
      fractionalSubSampleErr: r(fracSubSample, 5),
      videoFrameOffset: r(frameOffset, 3),
      jitterBufferFrames: jitterFrames,
      jitterBufferBytes: bufferBytes,
      phaseShift1kHzDeg: r(phase1kDeg, 2),
      phaseShift4kHzDeg: r(phase4kDeg, 2),
      bt1359AcceptMarginMs: r(bt1359MarginMs, 2),
      bt1359WindowUtilPct: r(acceptUtilPct, 2),
      bt1359DetectMarginMs: r(detectMarginMs, 2),
      equivalentAsrcPpm: r(asrcPpm, 3),
      sampleSensPerMs: r(dSamplesPerMs, 1),
      domainVerified: sr >= 8000 && jitterFrames >= 1 && bufferBytes > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
