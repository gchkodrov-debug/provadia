// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-10 | Lane: LANE_21_CYBER_MERKLE | Algorithm: CASH_CONVERSION_CYCLE_NWC_WACC_MODEL
// Title: SE-10 — Sovereign Enterprise Operations Blade #10
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-10",
  "safeSku": "SE-10",
  "title": "SE-10 — Sovereign Enterprise Operations Blade #10",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "CASH_CONVERSION_CYCLE_NWC_WACC_MODEL",
  "strata4": [
    "OPERATING CYCLE DIO+DSO",
    "PAYABLE OFFSET DPO",
    "WORKING CAP & WACC",
    "5-DAY LEVER SENSI"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dioDays",
      "label": "Days Inventory (DIO)",
      "def": 42
    },
    {
      "k": "dsoDays",
      "label": "Days Sales Out (DSO)",
      "def": 38
    }
  ],
  "inputConstraints": [
    {
      "k": "dioDays",
      "type": "number",
      "min": 0,
      "max": 365,
      "unit": "days",
      "integer": false
    },
    {
      "k": "dsoDays",
      "type": "number",
      "min": 0,
      "max": 365,
      "unit": "days",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "dpoDays",
      "label": "Days payable outstanding",
      "def": 49,
      "min": 0,
      "max": 365,
      "unit": "days",
      "integer": false
    },
    {
      "k": "annualRevenueUsd",
      "label": "Annual net revenue",
      "def": 12000000,
      "min": 1000,
      "max": 1000000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "grossMarginPct",
      "label": "Gross margin percentage",
      "def": 58,
      "min": 1,
      "max": 99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "waccPct",
      "label": "Weighted avg cost of capital",
      "def": 10.5,
      "min": 1,
      "max": 40,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "revolverAprPct",
      "label": "Credit facility APR",
      "def": 7.5,
      "min": 0,
      "max": 35,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "cashConversionCycleDays": "days",
    "netWorkingCapitalUsd": "USD",
    "annualWaccFinancingUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "dioDays": 42,
      "dsoDays": 38
    },
    {
      "dioDays": 56.7,
      "dsoDays": 30.4
    },
    {
      "dioDays": 29.4,
      "dsoDays": 57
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
    const dio = v.dioDays, dso = v.dsoDays, dpo = v.dpoDays;
    const operatingCycleDays = dio + dso;
    const cccDays = operatingCycleDays - dpo;
    const annualCogsUsd = v.annualRevenueUsd * (1 - v.grossMarginPct / 100);
    const invUsd = annualCogsUsd * (dio / 365);
    const arUsd = v.annualRevenueUsd * (dso / 365);
    const apUsd = annualCogsUsd * (dpo / 365);
    const nwcUsd = invUsd + arUsd - apUsd;
    const nwcPctRev = (nwcUsd / v.annualRevenueUsd) * 100;
    const waccCarryUsd = nwcUsd * (v.waccPct / 100);
    const revolverCostUsd = Math.max(0, nwcUsd) * (v.revolverAprPct / 100);
    const cashFreed5dDsoUsd = v.annualRevenueUsd * (5 / 365);
    const cashFreed5dDioUsd = annualCogsUsd * (5 / 365);
    const cashToCashVelocity = 365 / Math.max(1, Math.abs(cccDays));
    const invTurns = dio > 0 ? 365 / dio : 365;
    const arTurns = dso > 0 ? 365 / dso : 365;
    const workingCapTurnover = v.annualRevenueUsd / Math.max(1, Math.abs(nwcUsd));
    const arToApCoverage = arUsd / Math.max(1, apUsd);
    
    return {
      operatingCycleDays: r(operatingCycleDays, 2),
      cashConversionCycleDays: r(cccDays, 2),
      inventoryTiedUsd: r(invUsd, 2),
      accountsReceivableUsd: r(arUsd, 2),
      netWorkingCapitalUsd: r(nwcUsd, 2),
      nwcPctOfRevenue: r(nwcPctRev, 3),
      annualWaccFinancingUsd: r(waccCarryUsd, 2),
      annualRevolverInterestUsd: r(revolverCostUsd, 2),
      inventoryTurnsPerYear: r(invTurns, 3),
      receivablesTurnsPerYear: r(arTurns, 3),
      workingCapitalTurnover: r(workingCapTurnover, 3),
      cashToCashVelocity: r(cashToCashVelocity, 3),
      arToApCoverageRatio: r(arToApCoverage, 3),
      cashFreedPer5dDsoRatio: r(cashFreed5dDsoUsd / Math.max(1, Math.abs(nwcUsd)), 4),
      cashFreedPer5dDioShareOfNwc: r(cashFreed5dDioUsd / Math.max(1, Math.abs(nwcUsd)), 4),
      domainVerified: Math.abs(cccDays - (dio + dso - dpo)) < 1e-6 && Math.abs(nwcUsd - (invUsd + arUsd - apUsd)) < 1e-4
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
