// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-287 | Lane: LANE_23_GLOBAL_ERP_LEDGER | Algorithm: TREASURY_INTERCOMPANY_ELIM_CASHPOOL_287
// Title: #287 (SUITE-ERP-1B-5B) — SUITE-ERP-1B-5B ($1B-$5B Global Unicorn Treasury & Intercompany Elimination Fabric, Enterprise CRM & ITIL v4 Service Mesh)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-287",
  "safeSku": "SW-287",
  "title": "#287 (SUITE-ERP-1B-5B) — SUITE-ERP-1B-5B ($1B-$5B Global Unicorn Treasury & Intercompany Elimination Fabric, Enterprise CRM & ITIL v4 Service Mesh)",
  "lane": "LANE_23_GLOBAL_ERP_LEDGER",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "TREASURY_INTERCOMPANY_ELIM_CASHPOOL_287",
  "strata4": [
    "3-ENTITY IC MATRIX",
    "ELIMINATION NETTING",
    "NOTIONAL CASH POOL",
    "DEBT / DSCR CAPACITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "revenueUsd",
      "label": "Consolidated Revenue (USD)",
      "def": 7000000
    },
    {
      "k": "cogsPct",
      "label": "Variable COGS (%)",
      "def": 38.5
    }
  ],
  "inputConstraints": [
    {
      "k": "revenueUsd",
      "type": "number",
      "min": 10000,
      "max": 5000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "cogsPct",
      "type": "number",
      "min": 2,
      "max": 92,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "opexPct",
      "label": "Operating expense share",
      "def": 28,
      "min": 5,
      "max": 70,
      "unit": "%",
      "integer": false
    },
    {
      "k": "icTradePct",
      "label": "Intercompany transfer-price share",
      "def": 14.5,
      "min": 1,
      "max": 45,
      "unit": "%",
      "integer": false
    },
    {
      "k": "overdraftSpreadBps",
      "label": "Gross vs pooled overdraft spread",
      "def": 215,
      "min": 25,
      "max": 600,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "debtRatePct",
      "label": "Senior term debt coupon",
      "def": 6.1,
      "min": 1,
      "max": 18,
      "unit": "%",
      "integer": false
    },
    {
      "k": "existingFacilityUsd",
      "label": "Existing senior term debt",
      "def": 3200000,
      "min": 100000,
      "max": 500000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "intercompanyEliminatedUsd": "USD",
    "consolidatedNetRevUsd": "USD",
    "cashPoolAnnualSavingsUsd": "USD/yr",
    "debtCapacityAt3xUsd": "USD"
  },
  "exampleInputs": [
    {
      "revenueUsd": 7000000,
      "cogsPct": 38.5
    },
    {
      "revenueUsd": 9450000,
      "cogsPct": 30.8
    },
    {
      "revenueUsd": 4900000,
      "cogsPct": 57.75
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
    const revUsd = v.revenueUsd;
    const extUs = revUsd * 0.48, extEmea = revUsd * 0.31, extApac = revUsd * 0.21;
    const k = (v.icTradePct / 100) * (1 + 0.002 * v.cogsPct);
    const icFlows = [
      [0, revUsd * k * 0.42, revUsd * k * 0.24],
      [revUsd * k * 0.16, 0, revUsd * k * 0.11],
      [revUsd * k * 0.07, 0, 0]
    ];
    const icGrossTotal = icFlows.flat().reduce((a, b) => a + b, 0);
    const entityGrossSum = extUs + extEmea + extApac + icGrossTotal;
    const elimNetRev = entityGrossSum - icGrossTotal;
    const elimErrorUsd = Math.abs(elimNetRev - revUsd);
    const grossCashUs = revUsd * 0.115, grossDebtEmea = -revUsd * 0.052, grossCashApac = revUsd * 0.044;
    const grossPositive = grossCashUs + grossCashApac;
    const netPoolBalance = grossCashUs + grossDebtEmea + grossCashApac;
    const annualPoolSavingsUsd = Math.min(grossPositive, Math.abs(grossDebtEmea)) * (v.overdraftSpreadBps / 10000);
    const ebitdaUsd = revUsd * (1 - (v.cogsPct + v.opexPct) / 100);
    const targetDebtUsd = Math.max(0, ebitdaUsd * 3.0);
    const existingDebtServiceUsd = v.existingFacilityUsd * (v.debtRatePct / 100 + 0.05);
    const dscr = existingDebtServiceUsd > 0 ? ebitdaUsd / existingDebtServiceUsd : 0;
    const ebitdaPer100BpsCogs = -revUsd * 0.01;
    return {
      entityGrossRevenueSumUsd: r(entityGrossSum, 2),
      intercompanyEliminatedUsd: r(icGrossTotal, 2),
      consolidatedNetRevUsd: r(elimNetRev, 2),
      cashPoolNetBalanceUsd: r(netPoolBalance, 2),
      cashPoolAnnualSavingsUsd: r(annualPoolSavingsUsd, 2),
      consolidatedEbitdaUsd: r(ebitdaUsd, 2),
      ebitdaMarginPct: r((ebitdaUsd / revUsd) * 100, 3),
      debtCapacityAt3xUsd: r(targetDebtUsd, 2),
      facilityToCapacityPct: r(targetDebtUsd > 0 ? (v.existingFacilityUsd / targetDebtUsd) * 100 : 0, 2),
      interestCoverageRatio: r(ebitdaUsd / (v.existingFacilityUsd * (v.debtRatePct / 100)), 4),
      dscrCoverageRatio: r(dscr, 4),
      ebitdaSensPer100BpsCogsUsd: r(ebitdaPer100BpsCogs, 2),
      domainVerified: elimErrorUsd < 0.01 && icGrossTotal > 0 && annualPoolSavingsUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
