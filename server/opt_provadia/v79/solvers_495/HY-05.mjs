// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-05 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: WEIBULL_COHORT_SURVIVAL_SIMPSON
// Title: HY-05 — Hyper-Creator Deterministic Blade #05
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-05",
  "safeSku": "HY-05",
  "title": "HY-05 — Hyper-Creator Deterministic Blade #05",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "WEIBULL_COHORT_SURVIVAL_SIMPSON",
  "strata4": [
    "WEIBULL PARAMETERS",
    "HAZARD & QUANTILES",
    "SIMPSON MEMBER-MONTHS",
    "REVENUE & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "initialMembers",
      "label": "Initial Paid Members",
      "def": 1400
    },
    {
      "k": "monthHorizon",
      "label": "Horizon (Months)",
      "def": 12
    }
  ],
  "inputConstraints": [
    {
      "k": "initialMembers",
      "type": "number",
      "min": 1,
      "max": 5000000,
      "unit": "members",
      "integer": true
    },
    {
      "k": "monthHorizon",
      "type": "number",
      "min": 1,
      "max": 120,
      "unit": "months",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "scaleMonths",
      "label": "Weibull scale (eta)",
      "def": 18,
      "min": 1,
      "max": 180,
      "unit": "months",
      "integer": false
    },
    {
      "k": "weibullK",
      "label": "Weibull shape (k)",
      "def": 1.15,
      "min": 0.35,
      "max": 5,
      "unit": "shape",
      "integer": false
    },
    {
      "k": "monthlyPriceUsd",
      "label": "Membership tier price",
      "def": 19,
      "min": 1,
      "max": 2000,
      "unit": "USD/mo",
      "integer": false
    }
  ],
  "outputUnits": {
    "survivalAtHorizonPct": "%",
    "cumulativeCohortRevenueUsd": "USD",
    "meanResidualLifeMonths": "months"
  },
  "exampleInputs": [
    {
      "initialMembers": 1400,
      "monthHorizon": 12
    },
    {
      "initialMembers": 1890,
      "monthHorizon": 9.6
    },
    {
      "initialMembers": 980,
      "monthHorizon": 18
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
    const eta = v.scaleMonths, k = v.weibullK, T = v.monthHorizon;
    const S = (t) => Math.exp(-Math.pow(Math.max(0, t) / eta, k));
    const h = (t) => (k / eta) * Math.pow(Math.max(1e-6, t) / eta, k - 1);
    const simpson = (fn, a, b, n) => {
      const step = (b - a) / n;
      let acc = fn(a) + fn(b);
      for (let i = 1; i < n; i++) acc += (i % 2 === 0 ? 2 : 4) * fn(a + i * step);
      return (step / 3) * acc;
    };
    const survT = S(T);
    const hazT = h(T);
    const cumHazT = Math.pow(T / eta, k);
    const pdfT = hazT * survT;
    const expectedMemberMoPerSub = simpson(S, 0, T, 80);
    const totalMemberMonths = expectedMemberMoPerSub * v.initialMembers;
    const tailMrl = simpson(S, T, T + eta * 6, 80) / Math.max(1e-12, survT);
    const halfLife = eta * Math.pow(Math.LN2, 1 / k);
    const avgMonthlyChurnEq = 1 - Math.pow(Math.max(1e-9, survT), 1 / T);
    const cohortRevUsd = totalMemberMonths * v.monthlyPriceUsd;
    const dSurvDt = -pdfT;
    const b10RelHorizon = (eta * Math.pow(-Math.log(0.9), 1 / k)) / T;
    const b90RelHorizon = (eta * Math.pow(-Math.log(0.1), 1 / k)) / T;
    return {
      survivalAtHorizonPct: r(survT * 100, 3),
      retainedMembers: Math.round(v.initialMembers * survT),
      churnedMembers: Math.round(v.initialMembers * (1 - survT)),
      instantaneousHazardPerMo: r(hazT, 5),
      cumulativeHazard: r(cumHazT, 5),
      avgEquivMonthlyChurnPct: r(avgMonthlyChurnEq * 100, 3),
      expectedMemberMonthsPerSub: r(expectedMemberMoPerSub, 3),
      totalCohortMemberMonths: r(totalMemberMonths, 1),
      cumulativeCohortRevenueUsd: r(cohortRevUsd, 2),
      meanResidualLifeMonths: r(tailMrl, 2),
      b10ToHorizonRatio: r(b10RelHorizon, 4),
      b90ToHorizonRatio: r(b90RelHorizon, 4),
      survivalSlopePerMoPct: r(dSurvDt * 100, 4),
      halfLifeToHorizonRatio: r(halfLife / T, 4),
      domainVerified: survT >= 0 && survT <= 1 && totalMemberMonths > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
