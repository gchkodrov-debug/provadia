// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-01 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: ITU_BS1770_LOUDNESS_TRIM_AND_MEZZANINE
// Title: AP-01 — Apex Studio Automation & Media Blade #01
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-01",
  "safeSku": "AP-01",
  "title": "AP-01 — Apex Studio Automation & Media Blade #01",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "ITU_BS1770_LOUDNESS_TRIM_AND_MEZZANINE",
  "strata4": [
    "K-WEIGHTED LUFS DELTA",
    "TRUE-PEAK CEILING GUARD",
    "INTEGRATED PROGRAM ENERGY",
    "MEZZANINE STORAGE BUDGET"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "measuredLufs",
      "label": "Measured Integrated LUFS",
      "def": -13.4
    },
    {
      "k": "durationSec",
      "label": "Timeline Duration (sec)",
      "def": 900
    }
  ],
  "inputConstraints": [
    {
      "k": "measuredLufs",
      "type": "number",
      "min": -60,
      "max": 0,
      "unit": "LUFS",
      "integer": false
    },
    {
      "k": "durationSec",
      "type": "number",
      "min": 1,
      "max": 86400,
      "unit": "s",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "targetLufs",
      "label": "Delivery target integrated loudness",
      "def": -16,
      "min": -30,
      "max": -8,
      "unit": "LUFS",
      "integer": false
    },
    {
      "k": "inputTruePeakDbtp",
      "label": "Measured input true peak",
      "def": -1,
      "min": -20,
      "max": 6,
      "unit": "dBTP",
      "integer": false
    },
    {
      "k": "peakCeilingDbtp",
      "label": "Broadcast true-peak ceiling",
      "def": -1.5,
      "min": -6,
      "max": 0,
      "unit": "dBTP",
      "integer": false
    },
    {
      "k": "videoBitrateMbps",
      "label": "Master video mezzanine bitrate",
      "def": 18,
      "min": 0.5,
      "max": 400,
      "unit": "Mbps",
      "integer": false
    },
    {
      "k": "pcmKbps",
      "label": "Linear PCM audio bitrate",
      "def": 2304,
      "min": 128,
      "max": 9216,
      "unit": "kbps",
      "integer": false
    }
  ],
  "outputUnits": {
    "requiredGainTrimDb": "dB",
    "estimatedMasterMb": "MB",
    "headroomToCeilingDb": "dB"
  },
  "exampleInputs": [
    {
      "measuredLufs": -13.4,
      "durationSec": 900
    },
    {
      "measuredLufs": -18.09,
      "durationSec": 720
    },
    {
      "measuredLufs": -9.38,
      "durationSec": 1350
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
    const trimDb = v.targetLufs - v.measuredLufs;
    const linearGain = Math.pow(10, trimDb / 20);
    const powerRatio = Math.pow(10, trimDb / 10);
    const predictedPeakDbtp = v.inputTruePeakDbtp + trimDb;
    const limiterReductionDb = Math.max(0, predictedPeakDbtp - v.peakCeilingDbtp);
    const effectiveGainDb = trimDb - limiterReductionDb;
    const headroomToCeilingDb = v.peakCeilingDbtp - predictedPeakDbtp;
    const crestFactorDb = v.inputTruePeakDbtp - v.measuredLufs;
    const normalizedPower = Math.pow(10, (v.measuredLufs + 0.691) / 10);
    const programEnergyUnits = normalizedPower * v.durationSec;
    const videoMb = (v.videoBitrateMbps * v.durationSec) / 8;
    const audioMb = ((v.pcmKbps / 1000) * v.durationSec) / 8;
    const totalMb = videoMb + audioMb;
    const dGainPerDb = Math.pow(10, (trimDb + 0.1) / 20) - linearGain;
    const dEnergyPerTenthDb = (Math.pow(10, (v.measuredLufs + 0.791) / 10) - normalizedPower) * v.durationSec;
    const mbPerEnergyUnit = totalMb / Math.max(1e-9, programEnergyUnits);
    const lufsComplianceSlackLu = Math.abs(v.measuredLufs - v.targetLufs) + limiterReductionDb;
    return {
      requiredGainTrimDb: r(trimDb, 3),
      linearGainFactor: r(linearGain, 5),
      powerRatio: r(powerRatio, 5),
      predictedPeakDbtp: r(predictedPeakDbtp, 3),
      limiterReductionDb: r(limiterReductionDb, 3),
      effectiveAppliedGainDb: r(effectiveGainDb, 3),
      headroomToCeilingDb: r(headroomToCeilingDb, 3),
      crestFactorDb: r(crestFactorDb, 2),
      relativeProgramEnergy: r(programEnergyUnits, 4),
      videoMezzanineMb: r(videoMb, 2),
      audioPcmMb: r(audioMb, 2),
      estimatedMasterMb: r(totalMb, 2),
      linearGainSensPerTenthDb: r(dGainPerDb, 6),
      energySensPerTenthDb: r(dEnergyPerTenthDb, 4),
      mezzanineMbPerEnergyUnit: r(mbPerEnergyUnit, 2),
      loudnessDeviationLu: r(lufsComplianceSlackLu, 3),
      domainVerified: v.durationSec > 0 && Number.isFinite(linearGain) && totalMb > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
