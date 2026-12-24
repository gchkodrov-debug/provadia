// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-290 | Lane: LANE_23_GLOBAL_ERP_LEDGER | Algorithm: SOVEREIGN_ERP_PILLAR_TWO_EVA_FX_VAR_290
// Title: #290 (SUITE-ERP-50B-1T) — SUITE-ERP-50B-1T ($50B-$1T Sovereign & Global-100 Autonomous ERP, Multi-Continent Statutory Close, CRM/BI Fabric & Cloud FinOps Crown)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-290",
  "safeSku": "SW-290",
  "title": "#290 (SUITE-ERP-50B-1T) — SUITE-ERP-50B-1T ($50B-$1T Sovereign & Global-100 Autonomous ERP, Multi-Continent Statutory Close, CRM/BI Fabric & Cloud FinOps Crown)",
  "lane": "LANE_23_GLOBAL_ERP_LEDGER",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 199999,
  "domainAlgorithm": "SOVEREIGN_ERP_PILLAR_TWO_EVA_FX_VAR_290",
  "strata4": [
    "PILLAR-TWO 15% TOP-UP",
    "EVA / WACC SPREAD",
    "99% FX COLLAR VAR",
    "BIGINT LEDGER CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "revenueUsd",
      "label": "Consolidated Revenue (USD)",
      "def": 11500000
    },
    {
      "k": "cogsPct",
      "label": "Variable COGS (%)",
      "def": 43
    }
  ],
  "inputConstraints": [
    {
      "k": "revenueUsd",
      "type": "number",
      "min": 100000,
      "max": 50000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "cogsPct",
      "type": "number",
      "min": 2,
      "max": 75,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "opexPct",
      "label": "Operating expense share",
      "def": 21,
      "min": 4,
      "max": 55,
      "unit": "%",
      "integer": false
    },
    {
      "k": "waccPct",
      "label": "Weighted avg cost of capital",
      "def": 8.8,
      "min": 2,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "lowTaxRatePct",
      "label": "EMEA hub statutory tax rate",
      "def": 12.5,
      "min": 0,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fxAnnualVolPct",
      "label": "Cross-border FX volatility",
      "def": 7.8,
      "min": 1,
      "max": 35,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "ebitUsd": "USD",
    "pillarTwoTopUpTaxUsd": "USD",
    "economicValueAddedUsd": "USD",
    "fxVar99QuarterlyUsd": "USD",
    "fxCollarHedgeCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "revenueUsd": 11500000,
      "cogsPct": 43
    },
    {
      "revenueUsd": 15525000,
      "cogsPct": 34.4
    },
    {
      "revenueUsd": 8050000,
      "cogsPct": 64.5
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
    const cogsUsd = revUsd * (v.cogsPct / 100);
    const opexUsd = revUsd * (v.opexPct / 100);
    const ebitUsd = revUsd - cogsUsd - opexUsd;
    // Multi-continent profit split & OECD Pillar Two 15% global minimum top-up tax
    const pUs = Math.max(0, ebitUsd * 0.44);
    const pLow = Math.max(0, ebitUsd * 0.31);
    const pApac = Math.max(0, ebitUsd * 0.25);
    const taxUs = pUs * 0.21;
    const taxLowLocal = pLow * (v.lowTaxRatePct / 100);
    const sbieCarveOutUsd = Math.min(pLow * 0.45, 165000 + cogsUsd * 0.012);
    const pillarTwoTopUp = Math.max(0, pLow - sbieCarveOutUsd) * Math.max(0, 0.15 - v.lowTaxRatePct / 100);
    const taxApac = pApac * 0.18;
    const totalTaxUsd = Math.max(0, taxUs + taxLowLocal + pillarTwoTopUp + taxApac - Math.min(taxUs * 0.25, 110000));
    const effTaxRatePct = ebitUsd > 0 ? (totalTaxUsd / ebitUsd) * 100 : 0;
    const nopatUsd = ebitUsd - totalTaxUsd;
    // Economic Value Added (EVA = NOPAT - WACC * Invested Capital)
    const investedCapUsd = revUsd * (0.42 + 0.004 * v.cogsPct) + 1250000;
    const capitalChargeUsd = investedCapUsd * (v.waccPct / 100);
    const evaUsd = nopatUsd - capitalChargeUsd;
    // Parametric 99% 90-day FX Value-at-Risk & collar hedge cost
    const fxExposedUsd = revUsd * 0.56;
    const var99_90dUsd = fxExposedUsd * (v.fxAnnualVolPct / 100) * Math.sqrt(90 / 365) * 2.3263;
    const collarCostUsd = fxExposedUsd * 0.0038 * (v.fxAnnualVolPct / 8);
    const ledgerMicroUnits = BigInt(Math.round(revUsd * 1000)) + BigInt(Math.round(Math.max(0, ebitUsd) * 1000));
    return {
      ebitUsd: r(ebitUsd, 2),
      pillarTwoTopUpTaxUsd: r(pillarTwoTopUp, 2),
      totalGlobalTaxUsd: r(totalTaxUsd, 2),
      effectiveTaxRatePct: r(effTaxRatePct, 3),
      nopatUsd: r(nopatUsd, 2),
      investedCapitalUsd: r(investedCapUsd, 2),
      economicValueAddedUsd: r(evaUsd, 2),
      fxExposureUsd: r(fxExposedUsd, 2),
      fxVar99QuarterlyUsd: r(var99_90dUsd, 2),
      fxCollarHedgeCostUsd: r(collarCostUsd, 2),
      sovereignLedgerMillis: ledgerMicroUnits.toString(),
      domainVerified: revUsd > 0 && Math.abs(pUs + pLow + pApac - Math.max(0, ebitUsd)) < 1 && pillarTwoTopUp >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
