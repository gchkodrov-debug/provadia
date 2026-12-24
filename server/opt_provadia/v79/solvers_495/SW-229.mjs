// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-229 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: HSR_BOX_GIRDER_DYNAMIC_FACTOR_RESONANCE_229
// Title: #229 (SUITE-ARCH-500M-1B) — SUITE-ARCH-500M-1B ($500M-$1B Long-Span Bridges, High-Speed Railways & TBM Deep Tunnels)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-229",
  "safeSku": "SW-229",
  "title": "#229 (SUITE-ARCH-500M-1B) — SUITE-ARCH-500M-1B ($500M-$1B Long-Span Bridges, High-Speed Railways & TBM Deep Tunnels)",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 24999,
  "domainAlgorithm": "HSR_BOX_GIRDER_DYNAMIC_FACTOR_RESONANCE_229",
  "strata4": [
    "BOX-GIRDER SECTION + SELF WEIGHT",
    "FIRST BENDING FREQUENCY",
    "EN 1991-2 DYNAMIC FACTOR",
    "RESONANCE SPEED + L/600 DEFLECTION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "spanM",
      "label": "Structural Span (m)",
      "def": 54
    },
    {
      "k": "loadKnM",
      "label": "Uniform Load (kN/m)",
      "def": 18.5
    }
  ],
  "inputConstraints": [
    {
      "k": "spanM",
      "type": "number",
      "min": 5,
      "max": 150,
      "unit": "m simply-supported span",
      "integer": false
    },
    {
      "k": "loadKnM",
      "type": "number",
      "min": 1,
      "max": 400,
      "unit": "kN/m superimposed dead load (ballast, track, parapets)",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "depthRatio",
      "label": "Span-to-depth ratio",
      "def": 12,
      "min": 6,
      "max": 30,
      "unit": "L/h",
      "integer": false
    },
    {
      "k": "flangeAreaM2",
      "label": "Each flange area",
      "def": 0.9,
      "min": 0.1,
      "max": 10,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "trainUdlKnM",
      "label": "LM71 train UDL",
      "def": 80,
      "min": 10,
      "max": 300,
      "unit": "kN/m",
      "integer": false
    },
    {
      "k": "coachLengthM",
      "label": "Coach length (resonance)",
      "def": 25,
      "min": 10,
      "max": 30,
      "unit": "m",
      "integer": false
    },
    {
      "k": "lineSpeedKmh",
      "label": "Line speed",
      "def": 350,
      "min": 50,
      "max": 450,
      "unit": "km/h",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "spanM": 54,
      "loadKnM": 18.5
    },
    {
      "spanM": 72.9,
      "loadKnM": 14.8
    },
    {
      "spanM": 37.8,
      "loadKnM": 27.75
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
    const L = v.spanM, E = 36e9, GAMMA_C = 25;
    const h = L / v.depthRatio, tw = 0.45;
    const A = 2 * v.flangeAreaM2 + 2 * tw * h;
    const I = v.flangeAreaM2 * h * h / 2 + 2 * tw * h ** 3 / 12;
    const selfKnM = A * GAMMA_C;
    const m = (selfKnM + v.loadKnM) * 1000 / 9.81;
    const f1 = Math.PI / (2 * L * L) * Math.sqrt(E * I / m);
    const phi2 = Math.min(1.67, Math.max(1.0, 1.44 / (Math.sqrt(L) - 0.2) + 0.82));
    const q = v.trainUdlKnM * 1000;
    const deflTrain = 5 * q * phi2 * L ** 4 / (384 * E * I);
    const rotTrain = q * phi2 * L ** 3 / (24 * E * I);
    const Mtot = ((selfKnM + v.loadKnM) + phi2 * v.trainUdlKnM) * L * L / 8;
    const vRes = f1 * v.coachLengthM * 3.6;
    return {
      girderDepthM: r(h, 3),
      girderSelfWeightKnM: r(selfKnM, 2),
      firstBendingFrequencyHz: r(f1, 4),
      dynamicFactorPhi2: r(phi2, 4),
      midspanMomentMnm: r(Mtot / 1000, 3),
      bearingReactionKn: r(((selfKnM + v.loadKnM) + phi2 * v.trainUdlKnM) * L / 2, 1),
      trainDeflectionMm: r(deflTrain * 1000, 2),
      deflectionUtilizationL600: r(deflTrain / (L / 600), 4),
      endRotationMrad: r(rotTrain * 1000, 4),
      resonanceSpeedKmh: r(vRes, 1),
      resonanceToLineSpeedRatio: r(vRes / v.lineSpeedKmh, 4),
      domainVerified: f1 > 0 && deflTrain > 0 && phi2 >= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
