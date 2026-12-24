// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-536 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: JOUKOWSKY_WATER_HAMMER_SURGE_536
// Title: Software #536 — PROVADIA OneJobKitsHydraulic Pipe Balance v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-536",
  "safeSku": "OJK-INST-536",
  "title": "Software #536 — PROVADIA OneJobKitsHydraulic Pipe Balance v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 89,
  "domainAlgorithm": "JOUKOWSKY_WATER_HAMMER_SURGE_536",
  "strata4": [
    "ELASTIC WAVE CELERITY",
    "VALVE CLOSURE TIMING",
    "JOUKOWSKY & MICHAUD SURGE",
    "OJK-536 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "flowLps",
      "label": "Flow Rate (L/s)",
      "def": 22.4
    },
    {
      "k": "pipeDiaMm",
      "label": "Pipe Inner Dia (mm)",
      "def": 225
    }
  ],
  "inputConstraints": [
    {
      "k": "flowLps",
      "type": "number",
      "min": 0.2,
      "max": 1000,
      "unit": "L/s",
      "integer": false
    },
    {
      "k": "pipeDiaMm",
      "type": "number",
      "min": 15,
      "max": 2000,
      "unit": "mm",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "wallThickMm",
      "label": "Pipe wall thickness",
      "def": 6.5,
      "min": 1.5,
      "max": 60,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "pipeModulusGpa",
      "label": "Pipe Young modulus",
      "def": 200,
      "min": 1,
      "max": 350,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "bulkModulusGpa",
      "label": "Fluid bulk modulus",
      "def": 2.15,
      "min": 0.8,
      "max": 3.5,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "lineLenM",
      "label": "Pipeline length to valve",
      "def": 350,
      "min": 10,
      "max": 15000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "valveCloseSec",
      "label": "Valve closure duration",
      "def": 0.55,
      "min": 0.05,
      "max": 60,
      "unit": "s",
      "integer": false
    },
    {
      "k": "staticHeadM",
      "label": "Operating static head",
      "def": 45,
      "min": 2,
      "max": 500,
      "unit": "m",
      "integer": false
    },
    {
      "k": "rhoKgM3",
      "label": "Fluid density",
      "def": 998.2,
      "min": 600,
      "max": 1800,
      "unit": "kg/m3",
      "integer": false
    }
  ],
  "outputUnits": {
    "acousticWaveSpeedMs": "m/s",
    "peakPressureBar": "bar",
    "wallHoopStressMpa": "MPa",
    "surgeVesselVolumeL": "L"
  },
  "exampleInputs": [
    {
      "flowLps": 22.4,
      "pipeDiaMm": 225
    },
    {
      "flowLps": 30.24,
      "pipeDiaMm": 180
    },
    {
      "flowLps": 15.68,
      "pipeDiaMm": 337.5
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
    const G = 9.80665;
    const surge = (qLps, dMm) => {
      const Q = qLps / 1000, D = dMm / 1000, e = v.wallThickMm / 1000;
      const K = v.bulkModulusGpa * 1e9, E = v.pipeModulusGpa * 1e9;
      const a0 = Math.sqrt(K / v.rhoKgM3);
      const cFactor = 1 / Math.sqrt(1 + (K * D) / (E * e));
      const waveSpeedMs = a0 * cFactor;
      const velMs = Q / (Math.PI * D * D / 4);
      const critTimeSec = (2 * v.lineLenM) / waveSpeedMs;
      const allieviMult = v.valveCloseSec <= critTimeSec ? 1.0 : critTimeSec / v.valveCloseSec;
      const dPJoukowskyPa = v.rhoKgM3 * waveSpeedMs * velMs;
      const dPDesignPa = dPJoukowskyPa * allieviMult;
      const surgeHeadM = dPDesignPa / (v.rhoKgM3 * G);
      const peakHeadM = v.staticHeadM + surgeHeadM;
      const peakPressBar = (peakHeadM * v.rhoKgM3 * G) / 1e5;
      const hoopStressMpa = ((peakPressBar * 1e5) * D) / (2 * e * 1e6);
      const airChamberVolL = ((v.rhoKgM3 * v.lineLenM * Q * velMs) / Math.max(dPDesignPa, 1e3)) * 1000 * 0.45;
      return { waveSpeedMs, cFactor, velMs, critTimeSec, allieviMult, dPJoukowskyPa, surgeHeadM, peakHeadM, peakPressBar, hoopStressMpa, airChamberVolL };
    };
    const base = surge(v.flowLps, v.pipeDiaMm);
    const sensD = surge(v.flowLps, v.pipeDiaMm + 2).peakPressBar - base.peakPressBar;
    const sensQ = surge(v.flowLps + 1, v.pipeDiaMm).surgeHeadM - base.surgeHeadM;
    return {
      acousticWaveSpeedMs: r(base.waveSpeedMs, 1),
      elasticDampingRatio: r(base.cFactor, 4),
      lineVelocityMs: r(base.velMs, 3),
      criticalClosureSec: r(base.critTimeSec, 4),
      closureFactor: r(base.allieviMult, 4),
      joukowskyMaxBar: r(base.dPJoukowskyPa / 1e5, 3),
      designSurgeHeadM: r(base.surgeHeadM, 2),
      peakTotalHeadM: r(base.peakHeadM, 2),
      peakPressureBar: r(base.peakPressBar, 3),
      wallHoopStressMpa: r(base.hoopStressMpa, 2),
      surgeVesselVolumeL: r(base.airChamberVolL, 1),
      dPeakBarPer2mmDia: r(sensD, 5),
      dSurgeHeadPerLps: r(sensQ, 3),
      domainVerified: base.waveSpeedMs > 300 && base.hoopStressMpa < 450 && base.peakHeadM > v.staticHeadM
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
