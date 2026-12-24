// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-03 | Lane: LANE_21_CYBER_MERKLE | Algorithm: WILSON_EOQ_SAFETY_STOCK_ROP_POLICY
// Title: SE-03 — Sovereign Enterprise Operations Blade #03
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-03",
  "safeSku": "SE-03",
  "title": "SE-03 — Sovereign Enterprise Operations Blade #03",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "WILSON_EOQ_SAFETY_STOCK_ROP_POLICY",
  "strata4": [
    "HOLDING VS ORDER COST",
    "INTEGER EOQ SEARCH",
    "LEAD-TIME SAFETY STOCK",
    "COST ROBUSTNESS CURVE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualDemand",
      "label": "Annual Units Demand",
      "def": 18000
    },
    {
      "k": "orderCostUsd",
      "label": "Fixed Order Cost (USD)",
      "def": 145
    }
  ],
  "inputConstraints": [
    {
      "k": "annualDemand",
      "type": "number",
      "min": 1,
      "max": 100000000,
      "unit": "units/yr",
      "integer": true
    },
    {
      "k": "orderCostUsd",
      "type": "number",
      "min": 0.01,
      "max": 1000000,
      "unit": "USD/order",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "unitCostUsd",
      "label": "Unit purchase cost",
      "def": 28,
      "min": 0.01,
      "max": 1000000,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "holdingRatePct",
      "label": "Annual carrying cost rate",
      "def": 15,
      "min": 1,
      "max": 80,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "leadTimeDays",
      "label": "Replenishment lead time",
      "def": 14,
      "min": 0.5,
      "max": 365,
      "unit": "days",
      "integer": false
    },
    {
      "k": "serviceLevelZ",
      "label": "Cycle service level z-score",
      "def": 1.645,
      "min": 0.5,
      "max": 3.5,
      "unit": "sigma",
      "integer": false
    },
    {
      "k": "dailyDemandCv",
      "label": "Daily demand coefficient of variation",
      "def": 0.28,
      "min": 0.01,
      "max": 2,
      "unit": "CV",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalAnnualPolicyCostUsd": "USD/yr",
    "avgInventoryCapitalUsd": "USD",
    "cycleLengthDays": "days"
  },
  "exampleInputs": [
    {
      "annualDemand": 18000,
      "orderCostUsd": 145
    },
    {
      "annualDemand": 24300,
      "orderCostUsd": 116
    },
    {
      "annualDemand": 12600,
      "orderCostUsd": 217.5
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
    const D = v.annualDemand, S = v.orderCostUsd;
    const H = v.unitCostUsd * (v.holdingRatePct / 100);
    const eoqCont = Math.sqrt((2 * D * S) / H);
    const totalInvCost = (q) => (D / q) * S + (q / 2) * H;
    const qLo = Math.max(1, Math.floor(eoqCont)), qHi = Math.max(1, Math.ceil(eoqCont));
    const eoqInt = totalInvCost(qLo) <= totalInvCost(qHi) ? qLo : qHi;
    const ordersPerYear = D / eoqInt;
    const cycleDays = 365 / ordersPerYear;
    const orderingCostUsd = ordersPerYear * S;
    const cycleHoldingUsd = (eoqInt / 2) * H;
    
    const dailyMean = D / 365;
    const dailyStd = dailyMean * v.dailyDemandCv;
    const ltMeanDemand = dailyMean * v.leadTimeDays;
    const ltStdDemand = dailyStd * Math.sqrt(v.leadTimeDays);
    const safetyStockUnits = v.serviceLevelZ * ltStdDemand;
    const safetyHoldingUsd = safetyStockUnits * H;
    const reorderPointUnits = ltMeanDemand + safetyStockUnits;
    const totalPolicyCostUsd = orderingCostUsd + cycleHoldingUsd + safetyHoldingUsd;
    const annualPurchaseUsd = D * v.unitCostUsd;
    const avgInventoryCapitalUsd = (eoqInt / 2 + safetyStockUnits) * v.unitCostUsd;
    const inventoryTurns = D / Math.max(1e-6, eoqInt / 2 + safetyStockUnits);
    const eoqPlus10CostUsd = Math.sqrt((2 * D * S * 1.1) / H);
    const dEoqPer10PctOrderCost = eoqPlus10CostUsd - eoqCont;
    const ropLeadTimeRatio = reorderPointUnits / Math.max(1, eoqInt);
    
    return {
      eoqUnits: eoqInt,
      ordersPerYear: r(ordersPerYear, 3),
      cycleLengthDays: r(cycleDays, 2),
      annualOrderingCostUsd: r(orderingCostUsd, 2),
      annualCycleHoldingUsd: r(cycleHoldingUsd, 2),
      safetyStockUnits: r(safetyStockUnits, 2),
      annualSafetyHoldingUsd: r(safetyHoldingUsd, 2),
      reorderPointUnits: r(reorderPointUnits, 2),
      totalAnnualPolicyCostUsd: r(totalPolicyCostUsd, 2),
      totalLandedSpendUsd: r(annualPurchaseUsd + totalPolicyCostUsd, 2),
      avgInventoryCapitalUsd: r(avgInventoryCapitalUsd, 2),
      inventoryTurnsPerYear: r(inventoryTurns, 3),
      dEoqPer10PctOrderCostUnits: r(dEoqPer10PctOrderCost, 3),
      ropToEoqRatio: r(ropLeadTimeRatio, 4),
      domainVerified: eoqInt >= 1 && totalPolicyCostUsd > 0 && reorderPointUnits >= ltMeanDemand
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
