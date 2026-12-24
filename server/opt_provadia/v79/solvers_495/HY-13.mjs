// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-13 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: LERNER_ELASTICITY_LINEAR_COMPARE
// Title: HY-13 — Hyper-Creator Deterministic Blade #13
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-13",
  "safeSku": "HY-13",
  "title": "HY-13 — Hyper-Creator Deterministic Blade #13",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "LERNER_ELASTICITY_LINEAR_COMPARE",
  "strata4": [
    "EFFECTIVE MARGINAL COST",
    "LERNER ISO-ELASTIC OPTIMUM",
    "LINEAR DEMAND CHECK",
    "SURPLUS & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "basePriceUsd",
      "label": "Current Product Price (USD)",
      "def": 149
    },
    {
      "k": "elasticity",
      "label": "Demand Elasticity (|E|)",
      "def": 1.35
    }
  ],
  "inputConstraints": [
    {
      "k": "basePriceUsd",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "elasticity",
      "type": "number",
      "min": 1.05,
      "max": 10,
      "unit": "|E|",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "unitCostUsd",
      "label": "Direct unit COGS",
      "def": 12,
      "min": 0.1,
      "max": 10000,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "platformFeePct",
      "label": "Marketplace/payment fee",
      "def": 5,
      "min": 0,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "baseMonthlyUnits",
      "label": "Baseline monthly volume",
      "def": 450,
      "min": 1,
      "max": 1000000,
      "unit": "units/mo",
      "integer": true
    },
    {
      "k": "fixedCostMonthlyUsd",
      "label": "Monthly fixed overhead",
      "def": 4800,
      "min": 0,
      "max": 5000000,
      "unit": "USD/mo",
      "integer": false
    },
    {
      "k": "competitorPriceUsd",
      "label": "Nearest competitor price",
      "def": 169,
      "min": 1,
      "max": 50000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalIsoElasticPriceUsd": "USD",
    "optimalMonthlyProfitUsd": "USD/mo",
    "effectiveMarginalCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "basePriceUsd": 149,
      "elasticity": 1.35
    },
    {
      "basePriceUsd": 201.15,
      "elasticity": 1.08
    },
    {
      "basePriceUsd": 104.3,
      "elasticity": 2.025
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.basePriceUsd * (1 - v.platformFeePct / 100) <= v.unitCostUsd) return 'net base price after fees must exceed unitCostUsd';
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
    const fee = v.platformFeePct / 100;
    const cEff = v.unitCostUsd / (1 - fee);
    const p0 = v.basePriceUsd, eps = v.elasticity, q0 = v.baseMonthlyUnits;
    const optLernerPrice = cEff * (eps / (eps - 1));
    const optLinearPrice = 0.5 * (cEff + p0 * (1 + 1 / eps));
    const curUnitMargin = p0 * (1 - fee) - v.unitCostUsd;
    const curMonthlyProfit = curUnitMargin * q0 - v.fixedCostMonthlyUsd;
    const qOptIso = q0 * Math.pow(optLernerPrice / p0, -eps);
    const optUnitMargin = optLernerPrice * (1 - fee) - v.unitCostUsd;
    const optMonthlyProfit = optUnitMargin * qOptIso - v.fixedCostMonthlyUsd;
    const breakEvenUnits = v.fixedCostMonthlyUsd / Math.max(0.01, curUnitMargin);
    const profitLiftPct = ((optMonthlyProfit - curMonthlyProfit) / Math.max(1, Math.abs(curMonthlyProfit))) * 100;
    const lernerIndex = (optLernerPrice - cEff) / optLernerPrice;
    const dOptPerEps = (cEff * ((eps + 0.05) / (eps - 0.95)) - optLernerPrice) / 0.05;
    const revCur = p0 * q0, revOpt = optLernerPrice * qOptIso;
    return {
      currentUnitMarginUsd: r(curUnitMargin, 2),
      optimalUnitMarginUsd: r(optUnitMargin, 2),
      optimalIsoElasticPriceUsd: r(optLernerPrice, 2),
      optimalLinearDemandPriceUsd: r(optLinearPrice, 2),
      lernerIndexTarget: r(lernerIndex, 4),
      currentUnitMarginPct: r((curUnitMargin / p0) * 100, 2),
      projectedOptimalUnits: Math.round(qOptIso),
      currentRevenueUsd: r(revCur, 2),
      optimalRevenueUsd: r(revOpt, 2),
      currentMonthlyProfitUsd: r(curMonthlyProfit, 2),
      optimalMonthlyProfitUsd: r(optMonthlyProfit, 2),
      profitLiftPct: r(profitLiftPct, 2),
      breakEvenUnitsAtCurrentPrice: r(breakEvenUnits, 1),
      priceVsCompetitorPct: r(((optLernerPrice / v.competitorPriceUsd) - 1) * 100, 2),
      optPriceSensPerElasticityUsd: r(dOptPerEps, 2),
      domainVerified: optLernerPrice > cEff && qOptIso > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
