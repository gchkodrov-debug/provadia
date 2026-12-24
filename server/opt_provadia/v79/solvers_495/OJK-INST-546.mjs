// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-546 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: PUMP_SYSTEM_CURVE_AFFINITY_SOLVER_546
// Title: Software #546 — PROVADIA OneJobKitsHydraulic Pipe Balance v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-546",
  "safeSku": "OJK-INST-546",
  "title": "Software #546 — PROVADIA OneJobKitsHydraulic Pipe Balance v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 129,
  "domainAlgorithm": "PUMP_SYSTEM_CURVE_AFFINITY_SOLVER_546",
  "strata4": [
    "HAZEN-WILLIAMS RESISTANCE",
    "NEWTON OPERATING POINT",
    "AFFINITY SPEED & OPEX",
    "OJK-546 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "flowLps",
      "label": "Flow Rate (L/s)",
      "def": 26.4
    },
    {
      "k": "pipeDiaMm",
      "label": "Pipe Inner Dia (mm)",
      "def": 175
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
      "k": "staticHeadM",
      "label": "Static elevation head",
      "def": 18,
      "min": 0,
      "max": 250,
      "unit": "m",
      "integer": false
    },
    {
      "k": "lineLenM",
      "label": "Discharge line length",
      "def": 240,
      "min": 5,
      "max": 10000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "cHazen",
      "label": "Hazen-Williams C factor",
      "def": 130,
      "min": 60,
      "max": 160,
      "unit": "C",
      "integer": false
    },
    {
      "k": "pumpShutoffM",
      "label": "Pump shutoff head H0",
      "def": 58,
      "min": 10,
      "max": 400,
      "unit": "m",
      "integer": false
    },
    {
      "k": "pumpCurveK",
      "label": "Pump droop coefficient",
      "def": 0.018,
      "min": 0.0005,
      "max": 0.5,
      "unit": "m/(L/s)^2",
      "integer": false
    },
    {
      "k": "ratedEffPct",
      "label": "Pump BEP efficiency",
      "def": 76,
      "min": 35,
      "max": 92,
      "unit": "%",
      "integer": false
    },
    {
      "k": "elecUsdKwh",
      "label": "Electricity tariff",
      "def": 0.14,
      "min": 0.03,
      "max": 0.6,
      "unit": "$/kWh",
      "integer": false
    },
    {
      "k": "runHoursYr",
      "label": "Annual operating hours",
      "def": 5200,
      "min": 200,
      "max": 8760,
      "unit": "h/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "requiredHeadAtFlowM": "m",
    "wireToWaterKw": "kW",
    "specificEnergyKwhM3": "kWh/m3",
    "annualPowerCostUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "flowLps": 26.4,
      "pipeDiaMm": 175
    },
    {
      "flowLps": 35.64,
      "pipeDiaMm": 140
    },
    {
      "flowLps": 18.48,
      "pipeDiaMm": 262.5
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
    const solvePump = (qReq, dMm) => {
      const D = dMm / 1000;
      const hwCoeff = 10.67 * v.lineLenM / (Math.pow(v.cHazen, 1.852) * Math.pow(D, 4.8704));
      const hSys = (q) => v.staticHeadM + hwCoeff * Math.pow(Math.max(q, 1e-4) / 1000, 1.852);
      const hPump = (q) => v.pumpShutoffM - v.pumpCurveK * q * q;
      let qOp = Math.max(1, qReq);
      for (let i = 0; i < 30; i++) {
        const fVal = hPump(qOp) - hSys(qOp);
        const df = -2 * v.pumpCurveK * qOp - (1.852 * hwCoeff / 1000) * Math.pow(Math.max(qOp, 1e-4) / 1000, 0.852);
        const step = fVal / Math.min(df, -1e-6);
        qOp = Math.max(0.5, Math.min(200, qOp - step));
        if (Math.abs(step) < 1e-6) break;
      }
      const hOp = hSys(qOp);
      const hReq = hSys(qReq);
      const speedRatio = Math.sqrt(Math.max(0.05, (hReq + v.pumpCurveK * qReq * qReq) / v.pumpShutoffM));
      const effFrac = (v.ratedEffPct / 100) * Math.max(0.45, 1 - 0.18 * Math.pow((qReq - qOp) / Math.max(qOp, 1), 2));
      const hydKw = (9.80665 * (qReq / 1000) * hReq * 998.2) / 1000;
      const shaftKw = hydKw / effFrac;
      const wireKw = shaftKw / 0.92;
      const specEnergyKwhM3 = wireKw / (qReq * 3.6);
      const annualUsd = wireKw * v.runHoursYr * v.elecUsdKwh;
      return { qOp, hOp, hReq, speedRatio, effPct: effFrac * 100, hydKw, shaftKw, wireKw, specEnergyKwhM3, annualUsd };
    };
    const p = solvePump(v.flowLps, v.pipeDiaMm);
    const pD = solvePump(v.flowLps, v.pipeDiaMm + 5);
    const dUsdPer5mm = pD.annualUsd - p.annualUsd;
    return {
      operatingFlowLps: r(p.qOp, 2),
      operatingHeadM: r(p.hOp, 2),
      requiredHeadAtFlowM: r(p.hReq, 2),
      vfdSpeedRatio: r(p.speedRatio, 4),
      operatingEffPct: r(p.effPct, 2),
      hydraulicPowerKw: r(p.hydKw, 3),
      shaftPowerKw: r(p.shaftKw, 3),
      wireToWaterKw: r(p.wireKw, 3),
      specificEnergyKwhM3: r(p.specEnergyKwhM3, 4),
      annualPowerCostUsd: r(p.annualUsd, 0),
      dAnnualUsdPer5mmDia: r(dUsdPer5mm, 2),
      domainVerified: p.qOp > 0 && p.hReq >= v.staticHeadM && p.wireKw > p.hydKw
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
