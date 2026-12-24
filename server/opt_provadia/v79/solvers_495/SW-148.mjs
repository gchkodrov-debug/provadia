// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-148 | Lane: LANE_11_SAAS_ARR_METRICS | Algorithm: DECACORN_EV_BRIDGE_PRV_ESCROW_148
// Title: #148 — PROVADIA Software #148 (Suite #10) — Sovereign Superman-1B 50-in-1 Billion-Dollar Public-Cloud & Decacorn Command OS (v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-148",
  "safeSku": "SW-148",
  "title": "#148 — PROVADIA Software #148 (Suite #10) — Sovereign Superman-1B 50-in-1 Billion-Dollar Public-Cloud & Decacorn Command OS (v1.0.0)",
  "lane": "LANE_11_SAAS_ARR_METRICS",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 2499,
  "domainAlgorithm": "DECACORN_EV_BRIDGE_PRV_ESCROW_148",
  "strata4": [
    "PRV TOKEN SETTLEMENT",
    "SLA PERPETUAL ESCROW",
    "GORDON-GROWTH EV BRIDGE",
    "DILUTION & TREASURY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "replacedAnnualSaasUsd",
      "label": "Replaced Annual SaaS (USD)",
      "def": 120000
    },
    {
      "k": "perpetualPriceUsd",
      "label": "Perpetual Deed (USD)",
      "def": 2499
    }
  ],
  "inputConstraints": [
    {
      "k": "replacedAnnualSaasUsd",
      "type": "number",
      "min": 1000,
      "max": 500000000,
      "unit": "USD/yr",
      "integer": false
    },
    {
      "k": "perpetualPriceUsd",
      "type": "number",
      "min": 100,
      "max": 50000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "prvCoinDiscountPct",
      "label": "PRV coin settlement discount",
      "def": 10,
      "min": 0,
      "max": 35,
      "unit": "%",
      "integer": false
    },
    {
      "k": "waccPct",
      "label": "Decacorn WACC",
      "def": 10.5,
      "min": 4,
      "max": 30,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "terminalGrowthPct",
      "label": "Long-term SaaS growth",
      "def": 3,
      "min": 0,
      "max": 6,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "ebitdaMultiple",
      "label": "Public cloud EV/EBITDA multiple",
      "def": 18,
      "min": 4,
      "max": 60,
      "unit": "x",
      "integer": false
    },
    {
      "k": "slaReservePct",
      "label": "On-chain SLA reserve rate",
      "def": 15,
      "min": 0,
      "max": 40,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "stakingYieldPct",
      "label": "Treasury escrow yield",
      "def": 5,
      "min": 1,
      "max": 18,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "pricePerShareUsd",
      "label": "Pre-IPO preferred share price",
      "def": 42,
      "min": 1,
      "max": 1000,
      "unit": "USD/sh",
      "integer": false
    },
    {
      "k": "horizonYears",
      "label": "Reinvestment horizon",
      "def": 5,
      "min": 2,
      "max": 15,
      "unit": "years",
      "integer": true
    }
  ],
  "outputUnits": {
    "gordonPerpetuityPvUsd": "USD",
    "selfFundingSlaEscrowUsd": "USD",
    "evUpliftAtEbitdaMultUsd": "USD"
  },
  "exampleInputs": [
    {
      "replacedAnnualSaasUsd": 120000,
      "perpetualPriceUsd": 2499
    },
    {
      "replacedAnnualSaasUsd": 162000,
      "perpetualPriceUsd": 1999.2
    },
    {
      "replacedAnnualSaasUsd": 84000,
      "perpetualPriceUsd": 3748.5
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.waccPct <= v.terminalGrowthPct + 0.5) return 'waccPct must exceed terminalGrowthPct by at least 0.5%';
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
    const coinCost = v.perpetualPriceUsd * (1 - v.prvCoinDiscountPct / 100);
    const coinSavings = v.perpetualPriceUsd - coinCost;
    const annualSlaNeed = v.perpetualPriceUsd * (v.slaReservePct / 100);
    const escrowPrincipal = annualSlaNeed / (v.stakingYieldPct / 100);
    const totalCapitalCommitted = coinCost + escrowPrincipal;
    const wacc = v.waccPct / 100, g = v.terminalGrowthPct / 100;
    const gordonPvSavings = v.replacedAnnualSaasUsd / (wacc - g);
    const gordonPvBpsUp = v.replacedAnnualSaasUsd / ((wacc + 0.0001) - g);
    const evUpliftByMultiple = v.replacedAnnualSaasUsd * v.ebitdaMultiple;
    const netValueCreated = gordonPvSavings - totalCapitalCommitted;
    const sharesPreserved = (v.replacedAnnualSaasUsd * 3) / v.pricePerShareUsd;
    const yieldR = v.stakingYieldPct / 100;
    let compoundedSavings = 0;
    for (let t = 1; t <= v.horizonYears; t++) {
      compoundedSavings = (compoundedSavings + v.replacedAnnualSaasUsd) * (1 + yieldR);
    }
    const threeYrNetSave = v.replacedAnnualSaasUsd * 3 - coinCost;
    const breakEvenAnnualSaas = coinCost * (wacc - g) + annualSlaNeed;
    const coverageRatio = gordonPvSavings / Math.max(1, coinCost);
    return {
      perpetualCoinCostUsd: r(coinCost, 2),
      prvCoinDiscountSavedUsd: r(coinSavings, 2),
      selfFundingSlaEscrowUsd: r(escrowPrincipal, 2),
      totalCommittedTreasuryUsd: r(totalCapitalCommitted, 2),
      threeYearNetCashSavedUsd: r(threeYrNetSave, 2),
      gordonPerpetuityPvUsd: r(gordonPvSavings, 2),
      evUpliftAtEbitdaMultUsd: r(evUpliftByMultiple, 2),
      netEnterpriseValueCreatedUsd: r(netValueCreated, 2),
      preIpoSharesDilutionAvoided: r(sharesPreserved, 2),
      reinvestedHorizonTreasuryUsd: r(compoundedSavings, 2),
      breakEvenAnnualSaasUsd: r(breakEvenAnnualSaas, 2),
      pvCoverageOverCoinCostX: r(coverageRatio, 2),
      evSensitivityPerBpsWaccUsd: r(gordonPvBpsUp - gordonPvSavings, 2),
      domainVerified: gordonPvSavings > 0 && escrowPrincipal >= 0 && coinCost <= v.perpetualPriceUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
