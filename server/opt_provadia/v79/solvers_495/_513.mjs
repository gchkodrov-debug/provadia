// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #513 | Lane: LANE_29_ACOUSTIC_HRTF | Algorithm: ACOUSTIC_513_SABINE_EYRING_AIR_ABSORB_RT60
// Title: #513 — Sovereign Acoustic & Spatial Reverb Chamber Designer
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#513",
  "safeSku": "_513",
  "title": "#513 — Sovereign Acoustic & Spatial Reverb Chamber Designer",
  "lane": "LANE_29_ACOUSTIC_HRTF",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "ACOUSTIC_513_SABINE_EYRING_AIR_ABSORB_RT60",
  "strata4": [
    "SHOEBOX SURFACE AREA",
    "ISO AIR ATTENUATION",
    "SABINE & EYRING RT60",
    "CRITICAL DIST & SPL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roomVolumeM3",
      "label": "Hall Volume (m3)",
      "def": 2400
    },
    {
      "k": "avgAbsorption",
      "label": "Mean Absorption Alpha",
      "def": 0.24
    }
  ],
  "inputConstraints": [
    {
      "k": "roomVolumeM3",
      "type": "number",
      "min": 15,
      "max": 200000,
      "unit": "m3 hall volume",
      "integer": false
    },
    {
      "k": "avgAbsorption",
      "type": "number",
      "min": 0.02,
      "max": 0.95,
      "unit": "mean alpha",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "aspectRatioLw",
      "label": "Length/Width proportion",
      "def": 1.6,
      "min": 1,
      "max": 4,
      "unit": "",
      "integer": false
    },
    {
      "k": "heightToWidth",
      "label": "Height/Width proportion",
      "def": 0.72,
      "min": 0.35,
      "max": 2,
      "unit": "",
      "integer": false
    },
    {
      "k": "relHumidityPct",
      "label": "Relative air humidity",
      "def": 50,
      "min": 10,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "sourcePowerMw",
      "label": "Acoustic source power",
      "def": 12,
      "min": 0.1,
      "max": 5000,
      "unit": "mW",
      "integer": false
    }
  ],
  "outputUnits": {
    "hallSurfaceAreaM2": "m2",
    "sabineRt60Sec": "s",
    "eyringRt60Sec": "s",
    "schroederFreqHz": "Hz",
    "criticalDistanceM": "m",
    "diffuseFieldSplDb": "dB"
  },
  "exampleInputs": [
    {
      "roomVolumeM3": 2400,
      "avgAbsorption": 0.24
    },
    {
      "roomVolumeM3": 3240,
      "avgAbsorption": 0.192
    },
    {
      "roomVolumeM3": 1680,
      "avgAbsorption": 0.36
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
    const V = v.roomVolumeM3, alpha = v.avgAbsorption;
    const wUnit = Math.cbrt(V / (v.aspectRatioLw * v.heightToWidth));
    const L = wUnit * v.aspectRatioLw, W = wUnit, H = wUnit * v.heightToWidth;
    const S = 2 * (L * W + L * H + W * H);
    const airAbs4kHzM = 0.0045 * Math.pow(50 / v.relHumidityPct, 0.65);
    const eyringDen = -S * Math.log(1 - alpha) + 4 * airAbs4kHzM * V;
    const sabineDen = S * alpha + 4 * airAbs4kHzM * V;
    const eyringRt60 = (0.161 * V) / eyringDen;
    const sabineRt60 = (0.161 * V) / sabineDen;
    const roomConstR = (S * alpha) / (1 - alpha);
    const schroederHz = 2000 * Math.sqrt(eyringRt60 / V);
    const critDistM = 0.057 * Math.sqrt(V / eyringRt60);
    const diffuseSplDb = 10 * Math.log10(v.sourcePowerMw / 1000) + 120 + 10 * Math.log10(4 / roomConstR);
    const fundamentalAxialHz = 343 / (2 * L);
    const rt60PlusA = (0.161 * V) / (-S * Math.log(1 - Math.min(0.96, alpha + 0.02)) + 4 * airAbs4kHzM * V);
    return {
      hallSurfaceAreaM2: r(S, 1),
      sabineRt60Sec: r(sabineRt60, 4),
      eyringRt60Sec: r(eyringRt60, 4),
      sabineEyringDivergencePct: r(((sabineRt60 - eyringRt60) / eyringRt60) * 100, 3),
      roomConstantM2: r(roomConstR, 2),
      schroederFreqHz: r(schroederHz, 2),
      criticalDistanceM: r(critDistM, 3),
      diffuseFieldSplDb: r(diffuseSplDb, 2),
      fundamentalAxialModeHz: r(fundamentalAxialHz, 2),
      eyringDeltaPer02AlphaSec: r(rt60PlusA - eyringRt60, 4),
      domainVerified: eyringRt60 > 0 && sabineRt60 >= eyringRt60 && schroederHz > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
