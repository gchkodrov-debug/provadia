// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-14 | Lane: LANE_21_CYBER_MERKLE | Algorithm: TREASURY_DSCR_CFAR_COVENANT_BREACH_MODEL
// Title: SE-14 — Sovereign Enterprise Operations Blade #14
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-14",
  "safeSku": "SE-14",
  "title": "SE-14 — Sovereign Enterprise Operations Blade #14",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "TREASURY_DSCR_CFAR_COVENANT_BREACH_MODEL",
  "strata4": [
    "DSCR & HEADROOM",
    "95%/99% CFAR & CVAR",
    "BREACH PROBABILITY",
    "DEBT CAPACITY SIZING"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "operatingCashflowUsd",
      "label": "Operating Cashflow (USD)",
      "def": 640000
    },
    {
      "k": "debtServiceUsd",
      "label": "Debt Service (USD)",
      "def": 210000
    }
  ],
  "inputConstraints": [
    {
      "k": "operatingCashflowUsd",
      "type": "number",
      "min": 1,
      "max": 1000000000000,
      "unit": "USD/yr",
      "integer": false
    },
    {
      "k": "debtServiceUsd",
      "type": "number",
      "min": 1,
      "max": 1000000000000,
      "unit": "USD/yr",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "ocfVolatilityPct",
      "label": "Annual operating cashflow sigma",
      "def": 16,
      "min": 1,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "covenantMinDscr",
      "label": "Lender minimum DSCR covenant",
      "def": 1.25,
      "min": 1,
      "max": 3.5,
      "unit": "x",
      "integer": false
    },
    {
      "k": "interestSharePct",
      "label": "Interest share of debt service",
      "def": 45,
      "min": 5,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "borrowingRatePct",
      "label": "Marginal debt interest rate",
      "def": 6.8,
      "min": 0.5,
      "max": 30,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "termYears",
      "label": "Debt amortization tenor",
      "def": 7,
      "min": 1,
      "max": 30,
      "unit": "yrs",
      "integer": true
    },
    {
      "k": "cashReserveUsd",
      "label": "Dedicated debt-service reserve",
      "def": 250000,
      "min": 0,
      "max": 100000000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "cashflowAtRisk95Usd": "USD",
    "stressedOcf95Usd": "USD",
    "incrementalDebtCapacityUsd": "USD"
  },
  "exampleInputs": [
    {
      "operatingCashflowUsd": 640000,
      "debtServiceUsd": 210000
    },
    {
      "operatingCashflowUsd": 864000,
      "debtServiceUsd": 168000
    },
    {
      "operatingCashflowUsd": 448000,
      "debtServiceUsd": 315000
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
    const erfc = (x) => {
      const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
      const a = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
      return x >= 0 ? a : 2 - a;
    };
    const normCdf = (z) => 0.5 * erfc(-z / Math.SQRT2);
    
    const ocf = v.operatingCashflowUsd, ds = v.debtServiceUsd;
    const sigmaUsd = ocf * (v.ocfVolatilityPct / 100);
    const dscr = ocf / ds;
    const covenantFloorOcfUsd = ds * v.covenantMinDscr;
    const headroomUsd = ocf - covenantFloorOcfUsd;
    const headroomRatio = dscr - v.covenantMinDscr;
    
    const cfar95Usd = 1.64485 * sigmaUsd;
    const cvar95Usd = 2.06271 * sigmaUsd;
    const stressedOcf95Usd = ocf - cfar95Usd;
    const stressedDscr95 = stressedOcf95Usd / ds;
    const zBreach = (covenantFloorOcfUsd - ocf) / Math.max(1e-6, sigmaUsd);
    const breachProbPct = normCdf(zBreach) * 100;
    
    const interestUsd = ds * (v.interestSharePct / 100);
    const interestCoverageX = ocf / Math.max(1, interestUsd);
    const maxAnnualDsUsd = ocf / v.covenantMinDscr;
    const spareAnnualDsUsd = Math.max(0, maxAnnualDsUsd - ds);
    const rRate = v.borrowingRatePct / 100;
    const annuityFactor = (1 - Math.pow(1 + rRate, -v.termYears)) / rRate;
    const incrementalDebtCapacityUsd = spareAnnualDsUsd * annuityFactor;
    const reserveMonthsCoverage = (v.cashReserveUsd / ds) * 12;
    const dDscrPer10PctOcfDrop = (ocf * 0.9) / ds - dscr;
    
    return {
      dscrRatio: r(dscr, 4),
      covenantHeadroomRatio: r(headroomRatio, 4),
      covenantHeadroomUsd: r(headroomUsd, 2),
      cashflowAtRisk95Usd: r(cfar95Usd, 2),
      expectedShortfall95Usd: r(cvar95Usd, 2),
      stressedOcf95Usd: r(stressedOcf95Usd, 2),
      stressedDscr95Ratio: r(stressedDscr95, 4),
      covenantBreachProbPct: r(breachProbPct, 3),
      interestCoverageRatio: r(interestCoverageX, 3),
      maxSupportableDebtServiceUsd: r(maxAnnualDsUsd, 2),
      incrementalDebtCapacityUsd: r(incrementalDebtCapacityUsd, 2),
      reserveMonthsCovered: r(reserveMonthsCoverage, 2),
      dDscrPer10PctOcfDrop: r(dDscrPer10PctOcfDrop, 4),
      domainVerified: dscr > 0 && breachProbPct >= 0 && breachProbPct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
