// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-576 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: ECONOMIC_PIPE_DIAMETER_LCC_576
// Title: Software #576 — PROVADIA OneJobKitsHydraulic Pipe Balance v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-576",
  "safeSku": "OJK-INST-576",
  "title": "Software #576 — PROVADIA OneJobKitsHydraulic Pipe Balance v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 89,
  "domainAlgorithm": "ECONOMIC_PIPE_DIAMETER_LCC_576",
  "strata4": [
    "CRF & ANNUAL CAPEX",
    "HAALAND PUMPING OPEX",
    "GOLDEN-SECTION D_OPT",
    "OJK-576 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "flowLps",
      "label": "Flow Rate (L/s)",
      "def": 38.4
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
      "k": "lengthM",
      "label": "Pipeline length",
      "def": 500,
      "min": 10,
      "max": 15000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "pipeCostPerMRef",
      "label": "Ref 150mm pipe installed $/m",
      "def": 85,
      "min": 15,
      "max": 600,
      "unit": "$/m",
      "integer": false
    },
    {
      "k": "costExp",
      "label": "Pipe cost diameter exponent",
      "def": 1.38,
      "min": 0.8,
      "max": 2,
      "unit": "exp",
      "integer": false
    },
    {
      "k": "elecUsdKwh",
      "label": "Electricity tariff",
      "def": 0.13,
      "min": 0.03,
      "max": 0.6,
      "unit": "$/kWh",
      "integer": false
    },
    {
      "k": "hoursYr",
      "label": "Annual pumping hours",
      "def": 4500,
      "min": 200,
      "max": 8760,
      "unit": "h/yr",
      "integer": false
    },
    {
      "k": "discountPct",
      "label": "Discount rate",
      "def": 7,
      "min": 1,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "lifeYears",
      "label": "Asset lifetime",
      "def": 20,
      "min": 5,
      "max": 50,
      "unit": "yr",
      "integer": false
    },
    {
      "k": "pumpEffPct",
      "label": "Wire-to-water efficiency",
      "def": 74,
      "min": 40,
      "max": 90,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalDiameterMm": "mm",
    "currentLccNpvUsd": "USD",
    "potentialAnnualSavingsUsd": "USD/yr",
    "lccPenaltyPct": "%"
  },
  "exampleInputs": [
    {
      "flowLps": 38.4,
      "pipeDiaMm": 175
    },
    {
      "flowLps": 51.84,
      "pipeDiaMm": 140
    },
    {
      "flowLps": 26.88,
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
    const G = 9.80665;
    const disc = v.discountPct / 100;
    const crf = (disc * Math.pow(1 + disc, v.lifeYears)) / (Math.pow(1 + disc, v.lifeYears) - 1);
    const evalLcc = (qLps, dMm) => {
      const Q = qLps / 1000, D = dMm / 1000;
      const vel = Q / (Math.PI * D * D / 4);
      const Re = (vel * D) / 1.004e-6;
      const invSqrt = -1.8 * Math.log10(Math.pow((4.5e-5 / D) / 3.7, 1.11) + 6.9 / Math.max(Re, 500));
      const f = 1 / (invSqrt * invSqrt);
      const hf = f * (v.lengthM / D) * (vel * vel) / (2 * G);
      const pumpKw = (998.2 * G * Q * hf) / (1000 * (v.pumpEffPct / 100));
      const annualOpex = pumpKw * v.hoursYr * v.elecUsdKwh;
      const capex = v.lengthM * v.pipeCostPerMRef * Math.pow(dMm / 150, v.costExp);
      const annualCapex = capex * crf;
      const annualTotal = annualCapex + annualOpex;
      const npvTotal = annualTotal / crf;
      return { vel, hf, pumpKw, capex, annualCapex, annualOpex, annualTotal, npvTotal };
    };
    const cur = evalLcc(v.flowLps, v.pipeDiaMm);
    // Golden-section search for economic optimum diameter
    let lo = 35, hi = 1400;
    const gr = 0.6180339887;
    for (let i = 0; i < 40; i++) {
      const x1 = hi - gr * (hi - lo), x2 = lo + gr * (hi - lo);
      if (evalLcc(v.flowLps, x1).annualTotal < evalLcc(v.flowLps, x2).annualTotal) hi = x2; else lo = x1;
    }
    const optDiaMm = 0.5 * (lo + hi);
    const opt = evalLcc(v.flowLps, optDiaMm);
    const lccPenaltyPct = ((cur.annualTotal - opt.annualTotal) / opt.annualTotal) * 100;
    const gradUsdPerMm = evalLcc(v.flowLps, v.pipeDiaMm + 1).npvTotal - cur.npvTotal;
    return {
      currentAnnualCapexUsd: r(cur.annualCapex, 0),
      currentAnnualOpexUsd: r(cur.annualOpex, 0),
      currentAnnualTotalUsd: r(cur.annualTotal, 0),
      currentLccNpvUsd: r(cur.npvTotal, 0),
      optimalDiameterMm: r(optDiaMm, 1),
      diameterToOptRatio: r(v.pipeDiaMm / optDiaMm, 4),
      velocityAtOptMs: r(opt.vel, 3),
      optimalAnnualTotalUsd: r(opt.annualTotal, 0),
      potentialAnnualSavingsUsd: r(cur.annualTotal - opt.annualTotal, 0),
      lccPenaltyPct: r(lccPenaltyPct, 2),
      dLccNpvUsdPerMm: r(gradUsdPerMm, 1),
      domainVerified: optDiaMm > 35 && optDiaMm < 1400 && cur.annualTotal >= opt.annualTotal - 0.1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
