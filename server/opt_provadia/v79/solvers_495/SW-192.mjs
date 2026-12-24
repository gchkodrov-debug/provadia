// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-192 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: COCOMO2_WRIGHT_LEARNING_BUILD_BUY_192
// Title: #192 — PROVADIA BUILT SOFTWARE #192 (SUITE #54 / SUITE-NWM4-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-192",
  "safeSku": "SW-192",
  "title": "#192 — PROVADIA BUILT SOFTWARE #192 (SUITE #54 / SUITE-NWM4-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "COCOMO2_WRIGHT_LEARNING_BUILD_BUY_192",
  "strata4": [
    "KSLOC SCOPE INFERENCE",
    "COCOMO II EFFORT/SCHED",
    "WRIGHT LEARNING CURVE",
    "3-STRATEGY TCO SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 630000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 9999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 10000,
      "max": 500000000,
      "unit": "USD/yr SaaS rent",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWM4 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "learningRatePct",
      "label": "Wright learning curve slope",
      "def": 84,
      "min": 65,
      "max": 98,
      "unit": "%",
      "integer": false
    },
    {
      "k": "devHourlyUsd",
      "label": "Fully loaded engineer rate",
      "def": 125,
      "min": 25,
      "max": 350,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "annualMaintPct",
      "label": "In-house maintenance share",
      "def": 20,
      "min": 5,
      "max": 45,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "cocomoScaleExp",
      "label": "COCOMO II scale exponent B",
      "def": 1.09,
      "min": 0.95,
      "max": 1.25,
      "unit": "exp",
      "integer": false
    },
    {
      "k": "eafMultiplier",
      "label": "Effort adjustment factor",
      "def": 1.12,
      "min": 0.6,
      "max": 2.2,
      "unit": "EAF",
      "integer": false
    }
  ],
  "outputUnits": {
    "cocomoPersonMonths": "PM",
    "estimatedScheduleMonths": "months",
    "threeYrInHouseTcoUsd": "USD"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 630000,
      "perpetualUsd": 9999
    },
    {
      "annualSpendUsd": 850500,
      "perpetualUsd": 7999.2
    },
    {
      "annualSpendUsd": 441000,
      "perpetualUsd": 14998.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const ksloc = Math.max(8, (spend / v.devHourlyUsd) / 95);
    const personMonths = 2.94 * v.eafMultiplier * Math.pow(ksloc, v.cocomoScaleExp);
    const scheduleMonths = 3.67 * Math.pow(personMonths, 0.28 + 0.2 * (v.cocomoScaleExp - 0.91));
    const avgTeamSize = personMonths / scheduleMonths;
    const hrsPerPm = 152;
    const buildCapexUsd = personMonths * hrsPerPm * v.devHourlyUsd;
    const bLearn = Math.log2(v.learningRatePct / 100);
    const releaseUnits = Math.max(2, Math.round(ksloc / 14));
    let learnedCostFactor = 0;
    for (let n = 1; n <= releaseUnits; n++) learnedCostFactor += Math.pow(n, bLearn);
    const avgLearningUnitFactor = learnedCostFactor / releaseUnits;
    const maintYrBuildUsd = buildCapexUsd * (v.annualMaintPct / 100) * avgLearningUnitFactor;
    const threeYrBuildUsd = buildCapexUsd + 2 * maintYrBuildUsd;
    const threeYrRentUsd = spend * 3 * 1.06;
    const threeYrSovereignUsd = deed + 3 * deed * 0.11;
    const savingsVsBuildUsd = threeYrBuildUsd - threeYrSovereignUsd;
    const savingsVsRentUsd = threeYrRentUsd - threeYrSovereignUsd;
    const dBuildPer10UsdHr = (buildCapexUsd / v.devHourlyUsd) * 10;
    
    return {
      inferredScopeKsloc: r(ksloc, 2),
      cocomoPersonMonths: r(personMonths, 2),
      estimatedScheduleMonths: r(scheduleMonths, 2),
      averageTeamFte: r(avgTeamSize, 2),
      wrightUnitCostFactor: r(avgLearningUnitFactor, 4),
      inHouseBuildCostUsd: r(buildCapexUsd, 2),
      annualLearnedMaintUsd: r(maintYrBuildUsd, 2),
      threeYrInHouseTcoUsd: r(threeYrBuildUsd, 2),
      threeYrLegacyRentTcoUsd: r(threeYrRentUsd, 2),
      threeYrSovereignTcoUsd: r(threeYrSovereignUsd, 2),
      sovereignAdvantageVsBuildUsd: r(savingsVsBuildUsd, 2),
      sovereignAdvantageVsRentUsd: r(savingsVsRentUsd, 2),
      buildSensPer10UsdDevRate: r(dBuildPer10UsdHr, 2),
      domainVerified: threeYrSovereignUsd < threeYrBuildUsd && threeYrSovereignUsd < threeYrRentUsd && avgLearningUnitFactor < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
