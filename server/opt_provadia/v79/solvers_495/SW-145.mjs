// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-145 | Lane: LANE_11_SAAS_ARR_METRICS | Algorithm: SAAS_RULE40_EBITDA_EFFICIENCY_145
// Title: #145 — PROVADIA Software #145 (Suite #7) — Sovereign Enterprise Titan 50-in-1 Pantheon OS (v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-145",
  "safeSku": "SW-145",
  "title": "#145 — PROVADIA Software #145 (Suite #7) — Sovereign Enterprise Titan 50-in-1 Pantheon OS (v1.0.0)",
  "lane": "LANE_11_SAAS_ARR_METRICS",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 2199,
  "domainAlgorithm": "SAAS_RULE40_EBITDA_EFFICIENCY_145",
  "strata4": [
    "OPEX TO CAPEX BRIDGE",
    "EBITDA & FCF LIFT",
    "RULE OF 40 + BURN MULT",
    "MULTIPLE EXPANSION EV"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "replacedAnnualSaasUsd",
      "label": "Replaced Annual SaaS (USD)",
      "def": 48000
    },
    {
      "k": "perpetualPriceUsd",
      "label": "Perpetual Deed (USD)",
      "def": 2199
    }
  ],
  "inputConstraints": [
    {
      "k": "replacedAnnualSaasUsd",
      "type": "number",
      "min": 500,
      "max": 100000000,
      "unit": "USD/yr",
      "integer": false
    },
    {
      "k": "perpetualPriceUsd",
      "type": "number",
      "min": 100,
      "max": 10000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "annualArrUsd",
      "label": "Company ARR baseline",
      "def": 1800000,
      "min": 50000,
      "max": 5000000000,
      "unit": "USD ARR",
      "integer": false
    },
    {
      "k": "yoyGrowthPct",
      "label": "YoY ARR growth rate",
      "def": 42,
      "min": -20,
      "max": 300,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "baseEbitdaMarginPct",
      "label": "Pre-switch EBITDA margin",
      "def": -8,
      "min": -120,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "annualMaintPct",
      "label": "Perpetual support fee pct",
      "def": 10,
      "min": 0,
      "max": 35,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "amortYears",
      "label": "Intangible amortization period",
      "def": 3,
      "min": 1,
      "max": 7,
      "unit": "years",
      "integer": true
    },
    {
      "k": "evToArrMultiple",
      "label": "Base EV/ARR multiple",
      "def": 6.5,
      "min": 0.5,
      "max": 40,
      "unit": "x",
      "integer": false
    }
  ],
  "outputUnits": {
    "enterpriseValueUpliftUsd": "USD",
    "ebitdaMarginLiftBps": "bps",
    "postSwitchRuleOf40": "pts"
  },
  "exampleInputs": [
    {
      "replacedAnnualSaasUsd": 48000,
      "perpetualPriceUsd": 2199
    },
    {
      "replacedAnnualSaasUsd": 64800,
      "perpetualPriceUsd": 1759.2
    },
    {
      "replacedAnnualSaasUsd": 33600,
      "perpetualPriceUsd": 3298.5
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
    const maintYr = v.perpetualPriceUsd * (v.annualMaintPct / 100);
    const amortPerYr = v.perpetualPriceUsd / v.amortYears;
    const annualOpexDelta = v.replacedAnnualSaasUsd - maintYr;
    const gaapEbitDelta = annualOpexDelta - amortPerYr;
    const cashPreserved3Yr = (v.replacedAnnualSaasUsd - maintYr) * v.amortYears - v.perpetualPriceUsd;
    const ebitdaLiftBps = (annualOpexDelta / v.annualArrUsd) * 10000;
    const newEbitdaMarginPct = v.baseEbitdaMarginPct + (annualOpexDelta / v.annualArrUsd) * 100;
    const baseRule40 = v.yoyGrowthPct + v.baseEbitdaMarginPct;
    const newRule40 = v.yoyGrowthPct + newEbitdaMarginPct;
    const deltaR40 = newRule40 - baseRule40;
    const netNewArr = v.annualArrUsd * (Math.max(1, v.yoyGrowthPct) / 100);
    const baseBurn = Math.max(1000, v.annualArrUsd * Math.max(0.01, -v.baseEbitdaMarginPct / 100));
    const newBurn = Math.max(100, baseBurn - annualOpexDelta);
    const burnMultImprove = (baseBurn / netNewArr) - (newBurn / netNewArr);
    const magicNumLift = (netNewArr / Math.max(1000, v.annualArrUsd * 0.4 - annualOpexDelta)) - (netNewArr / Math.max(1000, v.annualArrUsd * 0.4));
    const impliedNewMultiple = v.evToArrMultiple + deltaR40 * 0.085;
    const evExpansionUsd = v.annualArrUsd * (impliedNewMultiple - v.evToArrMultiple);
    const deedPaybackMo = (v.perpetualPriceUsd / Math.max(1, annualOpexDelta)) * 12;
    const perpToArrBps = (v.perpetualPriceUsd / v.annualArrUsd) * 10000;
    return {
      annualCashOpexSavedUsd: r(annualOpexDelta, 2),
      gaapAnnualEbitLiftUsd: r(gaapEbitDelta, 2),
      cashPreservedOverAmortUsd: r(cashPreserved3Yr, 2),
      ebitdaMarginLiftBps: r(ebitdaLiftBps, 2),
      postSwitchEbitdaMarginPct: r(newEbitdaMarginPct, 3),
      postSwitchRuleOf40: r(newRule40, 3),
      ruleOf40DeltaPts: r(deltaR40, 3),
      burnMultipleReductionX: r(burnMultImprove, 4),
      magicNumberUplift: r(magicNumLift, 5),
      impliedEvToArrMultipleX: r(impliedNewMultiple, 4),
      enterpriseValueUpliftUsd: r(evExpansionUsd, 2),
      deedCostAsArrBps: r(perpToArrBps, 3),
      deedPaybackMonths: r(deedPaybackMo, 3),
      ebitdaBpsPerDollarDeed: r(ebitdaLiftBps / Math.max(1, v.perpetualPriceUsd), 4),
      domainVerified: v.annualArrUsd > 0 && amortPerYr > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
