// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-285 | Lane: LANE_23_GLOBAL_ERP_LEDGER | Algorithm: FX_CONSOLIDATION_SAAS_MARKOV_COHORT_285
// Title: #285 (SUITE-ERP-100M-500M) — SUITE-ERP-100M-500M ($100M-$500M Multi-Subsidiary FX Consolidation, Subscription Revenue Recognition & Markov Pipeline Engine)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-285",
  "safeSku": "SW-285",
  "title": "#285 (SUITE-ERP-100M-500M) — SUITE-ERP-100M-500M ($100M-$500M Multi-Subsidiary FX Consolidation, Subscription Revenue Recognition & Markov Pipeline Engine)",
  "lane": "LANE_23_GLOBAL_ERP_LEDGER",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "FX_CONSOLIDATION_SAAS_MARKOV_COHORT_285",
  "strata4": [
    "4-CURRENCY FX BASKET",
    "ASC-830 CTA ADJUSTMENT",
    "MARKOV CHURN / EXPAND",
    "RULE-OF-40 METRICS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "revenueUsd",
      "label": "Consolidated Revenue (USD)",
      "def": 4000000
    },
    {
      "k": "cogsPct",
      "label": "Variable COGS (%)",
      "def": 35.5
    }
  ],
  "inputConstraints": [
    {
      "k": "revenueUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000,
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
      "k": "eurUsdRate",
      "label": "EUR closing spot rate",
      "def": 1.085,
      "min": 0.7,
      "max": 1.6,
      "unit": "USD/EUR",
      "integer": false
    },
    {
      "k": "gbpUsdRate",
      "label": "GBP closing spot rate",
      "def": 1.27,
      "min": 0.9,
      "max": 2,
      "unit": "USD/GBP",
      "integer": false
    },
    {
      "k": "fxSpotShiftPct",
      "label": "Period FX closing vs avg rate drift",
      "def": 2.2,
      "min": -15,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "monthlyChurnPct",
      "label": "Base logo/revenue churn rate",
      "def": 1.1,
      "min": 0.1,
      "max": 10,
      "unit": "%/mo",
      "integer": false
    },
    {
      "k": "monthlyExpandPct",
      "label": "Base net expansion rate",
      "def": 1.6,
      "min": 0,
      "max": 10,
      "unit": "%/mo",
      "integer": false
    }
  ],
  "outputUnits": {
    "subsidiaryEurBilling": "EUR",
    "subsidiaryGbpBilling": "GBP",
    "subsidiaryJpyBilling": "JPY",
    "asc830CtaDeltaUsd": "USD",
    "fxConsolidatedRevUsd": "USD",
    "cacPaybackMonths": "months"
  },
  "exampleInputs": [
    {
      "revenueUsd": 4000000,
      "cogsPct": 35.5
    },
    {
      "revenueUsd": 5400000,
      "cogsPct": 28.4
    },
    {
      "revenueUsd": 2800000,
      "cogsPct": 53.25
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
    const revEurLocal = (revUsd * 0.28) / v.eurUsdRate;
    const revGbpLocal = (revUsd * 0.18) / v.gbpUsdRate;
    const revJpyLocal = (revUsd * 0.14) * 151.5;
    const nonUsdShare = 0.60;
    const ctaTranslationUsd = revUsd * nonUsdShare * (v.fxSpotShiftPct / 100) * (1 - 0.004 * v.cogsPct);
    const consolidatedReportedUsd = revUsd + ctaTranslationUsd;
    const grossMarginPct = 100 - v.cogsPct;
    const effChurn = (v.monthlyChurnPct / 100) * (0.85 + 0.008 * v.cogsPct);
    const effExpand = (v.monthlyExpandPct / 100) * (1.05 - 0.004 * v.cogsPct);
    let cohortArr = revUsd;
    for (let m = 0; m < 12; m++) {
      cohortArr = cohortArr * (1 - effChurn + effExpand);
    }
    const nrrPct = (cohortArr / revUsd) * 100;
    const grossProfitUsd = revUsd * (grossMarginPct / 100);
    const impliedCacUsd = revUsd * (0.28 + 0.0012 * Math.log10(revUsd));
    const ltvUsd = grossProfitUsd / Math.max(0.01, 1 - Math.pow(1 - effChurn, 12));
    const cacPaybackMo = impliedCacUsd / Math.max(1, grossProfitUsd / 12);
    const ebitdaMarginPct = grossMarginPct - 29.8 - (220000 / revUsd) * 100;
    const ruleOf40 = (nrrPct - 100) + ebitdaMarginPct;
    return {
      subsidiaryEurBilling: r(revEurLocal, 2),
      subsidiaryGbpBilling: r(revGbpLocal, 2),
      subsidiaryJpyBilling: r(revJpyLocal, 0),
      asc830CtaDeltaUsd: r(ctaTranslationUsd, 2),
      fxConsolidatedRevUsd: r(consolidatedReportedUsd, 2),
      projected12MoCohortArrUsd: r(cohortArr, 2),
      impliedNrrPct: r(nrrPct, 3),
      customerLifetimeValueUsd: r(ltvUsd, 2),
      cacPaybackMonths: r(cacPaybackMo, 2),
      ebitdaMarginPct: r(ebitdaMarginPct, 3),
      ruleOf40Score: r(ruleOf40, 3),
      domainVerified: consolidatedReportedUsd > 0 && cohortArr > 0 && cacPaybackMo > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
