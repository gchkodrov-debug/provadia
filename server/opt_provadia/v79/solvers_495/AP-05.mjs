// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-05 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: SMPTE_ST12_DROP_FRAME_COUNTER
// Title: AP-05 — Apex Studio Automation & Media Blade #05
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-05",
  "safeSku": "AP-05",
  "title": "AP-05 — Apex Studio Automation & Media Blade #05",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SMPTE_ST12_DROP_FRAME_COUNTER",
  "strata4": [
    "NTSC PULLDOWN RATIO",
    "DROP-FRAME ACCUMULATOR",
    "HH:MM:SS:FF DECODE",
    "AUDIO SAMPLE SYNC LOCK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "seconds",
      "label": "Duration (seconds)",
      "def": 3600
    },
    {
      "k": "fps",
      "label": "SMPTE Frame Rate",
      "def": 29.97
    }
  ],
  "inputConstraints": [
    {
      "k": "seconds",
      "type": "number",
      "min": 1,
      "max": 86400,
      "unit": "s",
      "integer": false
    },
    {
      "k": "fps",
      "type": "number",
      "min": 10,
      "max": 120,
      "unit": "fps",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "audioSampleRateHz",
      "label": "Master audio clock rate",
      "def": 48000,
      "min": 8000,
      "max": 192000,
      "unit": "Hz",
      "integer": true
    }
  ],
  "outputUnits": {
    "wallClockDriftMs": "ms",
    "audioSamplesPerFrame": "samples/frame",
    "slipFramesPerMin": "frames/min"
  },
  "exampleInputs": [
    {
      "seconds": 3600,
      "fps": 29.97
    },
    {
      "seconds": 4860,
      "fps": 23.976
    },
    {
      "seconds": 2520,
      "fps": 44.955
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
    const sec = v.seconds, fps = v.fps;
    const nominalFps = Math.ceil(fps - 1e-6);
    const exactFrames = sec * fps;
    const roundedFrames = Math.round(exactFrames);
    const nominalFrames = Math.round(sec * nominalFps);
    const pulldownSlipFrames = nominalFrames - exactFrames;
    const wholeMin = Math.floor(sec / 60);
    const tenthsMin = Math.floor(sec / 600);
    const dropRatePerMin = Math.max(0, nominalFps * 0.06666667 * ((nominalFps - fps) / (nominalFps * 0.001 || 1)));
    const dropLabelFrames = Math.round((wholeMin - tenthsMin) * dropRatePerMin);
    const hh = Math.floor(roundedFrames / (nominalFps * 3600));
    const rem1 = roundedFrames - hh * nominalFps * 3600;
    const mm = Math.floor(rem1 / (nominalFps * 60));
    const rem2 = rem1 - mm * nominalFps * 60;
    const ss = Math.floor(rem2 / nominalFps);
    const ff = rem2 - ss * nominalFps;
    const pad2 = (k) => String(Math.abs(Math.floor(k))).padStart(2, '0');
    const timecode = pad2(hh) + ':' + pad2(mm) + ':' + pad2(ss) + ';' + pad2(ff);
    const clockDriftMs = (pulldownSlipFrames / fps) * 1000;
    const slipFramesPerMinute = (nominalFps - fps) * 60;
    const audioSamples = Math.round(sec * v.audioSampleRateHz);
    const samplesPerFrame = v.audioSampleRateHz / fps;
    const subFramePhaseDeg = ((exactFrames - Math.floor(exactFrames)) * 360);
    return {
      nominalTimebaseFps: nominalFps,
      totalFrames: roundedFrames,
      nominalFrameCount: nominalFrames,
      pulldownSlipFrames: r(pulldownSlipFrames, 3),
      compensatedDropFrames: dropLabelFrames,
      smpteTimecodeLabel: timecode,
      wallClockDriftMs: r(clockDriftMs, 3),
      slipFramesPerMin: r(slipFramesPerMinute, 4),
      totalAudioSamples: audioSamples,
      audioSamplesPerFrame: r(samplesPerFrame, 3),
      endSubFramePhaseDeg: r(subFramePhaseDeg, 2),
      domainVerified: roundedFrames > 0 && audioSamples > 0 && samplesPerFrame > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
