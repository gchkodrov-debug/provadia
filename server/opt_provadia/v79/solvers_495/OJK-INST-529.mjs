// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-529 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: SABINE_EYRING_FITZROY_RT60_529
// Title: Software #529 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-529",
  "safeSku": "OJK-INST-529",
  "title": "Software #529 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "SABINE_EYRING_FITZROY_RT60_529",
  "strata4": [
    "ENCLOSURE GEOMETRY & AIR ABS",
    "SABINE & EYRING SOLVE",
    "FITZROY DIRECTIONAL FIELD",
    "OJK-529 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "volM3",
      "label": "Studio Volume (m3)",
      "def": 212
    },
    {
      "k": "alpha",
      "label": "Mean Absorption",
      "def": 0.32
    }
  ],
  "inputConstraints": [
    {
      "k": "volM3",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "alpha",
      "type": "number",
      "min": 0.02,
      "max": 0.98,
      "unit": "sabins/m2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "aspectW",
      "label": "Width-to-height ratio",
      "def": 1.45,
      "min": 0.5,
      "max": 3,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "aspectL",
      "label": "Length-to-height ratio",
      "def": 2.15,
      "min": 1,
      "max": 5,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "ceilAlphaMult",
      "label": "Ceiling absorption multiplier",
      "def": 1.35,
      "min": 0.4,
      "max": 2.2,
      "unit": "x",
      "integer": false
    },
    {
      "k": "floorAlphaMult",
      "label": "Floor absorption multiplier",
      "def": 0.55,
      "min": 0.1,
      "max": 1.5,
      "unit": "x",
      "integer": false
    },
    {
      "k": "tempC",
      "label": "Room air temperature",
      "def": 21,
      "min": 0,
      "max": 45,
      "unit": "C",
      "integer": false
    }
  ],
  "outputUnits": {
    "surfaceAreaM2": "m2",
    "sabineRt60Sec": "s",
    "eyringRt60Sec": "s",
    "fitzroyRt60Sec": "s",
    "schroederFreqHz": "Hz"
  },
  "exampleInputs": [
    {
      "volM3": 212,
      "alpha": 0.32
    },
    {
      "volM3": 286.2,
      "alpha": 0.256
    },
    {
      "volM3": 148.4,
      "alpha": 0.48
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
    const evalRt = (V, aBar) => {
      const H = Math.cbrt(V / (v.aspectW * v.aspectL));
      const W = H * v.aspectW;
      const L = H * v.aspectL;
      const Sx = 2 * W * H, Sy = 2 * L * H, Sz = 2 * L * W;
      const Stot = Sx + Sy + Sz;
      const cAir = 331.3 + 0.606 * v.tempC;
      const airM4k = 0.0074 * (21 / (v.tempC + 21));
      const sabineSec = (55.26 / cAir) * V / (Stot * aBar + 4 * airM4k * V);
      const eyringDen = -Stot * Math.log(Math.max(1e-4, 1 - aBar)) + 4 * airM4k * V;
      const eyringSec = (55.26 / cAir) * V / eyringDen;
      const aCeil = Math.min(0.98, aBar * v.ceilAlphaMult);
      const aFloor = Math.min(0.95, aBar * v.floorAlphaMult);
      const aZ = 0.5 * (aCeil + aFloor);
      const aWallRem = Math.max(0.02, Math.min(0.97, (Stot * aBar - Sz * aZ) / (Sx + Sy)));
      const aX = Math.min(0.97, aWallRem * 1.12);
      const aY = Math.max(0.02, Math.min(0.97, ((Sx + Sy) * aWallRem - Sx * aX) / Sy));
      const fitzTerm = (Sx / -Math.log(1 - aX)) + (Sy / -Math.log(1 - aY)) + (Sz / -Math.log(1 - aZ));
      const fitzroySec = ((55.26 / cAir) * V / (Stot * Stot)) * fitzTerm;
      const divPct = ((sabineSec - eyringSec) / eyringSec) * 100;
      const schroederHz = 2000 * Math.sqrt(eyringSec / V);
      const meanFreePathM = (4 * V) / Stot;
      return { H, W, L, Stot, sabineSec, eyringSec, fitzroySec, divPct, schroederHz, meanFreePathM, totalSabins: Stot * aBar };
    };
    const m = evalRt(v.volM3, v.alpha);
    const mPlus = evalRt(v.volM3, Math.min(0.99, v.alpha + 0.01));
    const dEyringPerAlpha = (mPlus.eyringSec - m.eyringSec) / 0.01;
    return {
      lengthM: r(m.L, 2),
      widthM: r(m.W, 2),
      heightM: r(m.H, 2),
      surfaceAreaM2: r(m.Stot, 2),
      meanFreePathM: r(m.meanFreePathM, 3),
      totalAbsorptionSabins: r(m.totalSabins, 2),
      sabineRt60Sec: r(m.sabineSec, 4),
      eyringRt60Sec: r(m.eyringSec, 4),
      fitzroyRt60Sec: r(m.fitzroySec, 4),
      sabineEyringDivergencePct: r(m.divPct, 2),
      schroederFreqHz: r(m.schroederHz, 1),
      dEyringSecPerAlpha: r(dEyringPerAlpha, 4),
      domainVerified: m.eyringSec < m.sabineSec && m.fitzroySec > 0 && m.schroederHz > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
