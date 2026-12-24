// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-07 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: FUNNEL_MARGINAL_ROAS_OPTIMUM
// Title: HY-07 — Hyper-Creator Deterministic Blade #07
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-07",
  "safeSku": "HY-07",
  "title": "HY-07 — Hyper-Creator Deterministic Blade #07",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "FUNNEL_MARGINAL_ROAS_OPTIMUM",
  "strata4": [
    "AUCTION CPC ELASTICITY",
    "CONVERSION & REFUNDS",
    "MARGINAL ROAS SOLVER",
    "OPTIMAL SPEND & PROFIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "adSpendUsd",
      "label": "Campaign Spend (USD)",
      "def": 2400
    },
    {
      "k": "orderValueUsd",
      "label": "Average Order Value (USD)",
      "def": 149
    }
  ],
  "inputConstraints": [
    {
      "k": "adSpendUsd",
      "type": "number",
      "min": 10,
      "max": 2000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "orderValueUsd",
      "type": "number",
      "min": 5,
      "max": 50000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "baseCpcUsd",
      "label": "Base CPC at $1,000 spend",
      "def": 0.85,
      "min": 0.05,
      "max": 25,
      "unit": "USD/click",
      "integer": false
    },
    {
      "k": "cpcElasticity",
      "label": "CPC auction inflation exponent",
      "def": 0.28,
      "min": 0.05,
      "max": 0.75,
      "unit": "exp",
      "integer": false
    },
    {
      "k": "landingConvPct",
      "label": "Click-to-order conversion rate",
      "def": 3.8,
      "min": 0.2,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "grossMarginPct",
      "label": "Product gross margin",
      "def": 74,
      "min": 10,
      "max": 98,
      "unit": "%",
      "integer": false
    },
    {
      "k": "refundRatePct",
      "label": "Refund / chargeback rate",
      "def": 4.5,
      "min": 0,
      "max": 35,
      "unit": "%",
      "integer": false
    },
    {
      "k": "repeatOrderMult",
      "label": "90-day repeat order multiplier",
      "def": 1.25,
      "min": 1,
      "max": 3,
      "unit": "mult",
      "integer": false
    }
  ],
  "outputUnits": {
    "effectiveCpcUsd": "USD",
    "contributionProfitUsd": "USD",
    "optimalProfitSpendUsd": "USD"
  },
  "exampleInputs": [
    {
      "adSpendUsd": 2400,
      "orderValueUsd": 149
    },
    {
      "adSpendUsd": 3240,
      "orderValueUsd": 119.2
    },
    {
      "adSpendUsd": 1680,
      "orderValueUsd": 223.5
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
    const e = v.cpcElasticity;
    const conv = v.landingConvPct / 100;
    const netMult = (1 - v.refundRatePct / 100) * v.repeatOrderMult;
    const gm = v.grossMarginPct / 100;
    const revFn = (S) => {
      const cpc = v.baseCpcUsd * Math.pow(Math.max(1, S) / 1000, e);
      const clicks = S / cpc;
      return clicks * conv * v.orderValueUsd * netMult;
    };
    const S = v.adSpendUsd;
    const cpcEff = v.baseCpcUsd * Math.pow(S / 1000, e);
    const clicks = S / cpcEff;
    const orders = clicks * conv;
    const grossRev = orders * v.orderValueUsd;
    const netRev = grossRev * netMult;
    const contribBeforeAd = netRev * gm;
    const netProfit = contribBeforeAd - S;
    const roas = netRev / S;
    const mRoas = (revFn(S + 1) - revFn(S - 1)) / 2;
    const breakEvenRoas = 1 / gm;
    const K = (Math.pow(1000, e) / v.baseCpcUsd) * conv * v.orderValueUsd * netMult;
    const optSpend = Math.pow(K * gm * (1 - e), 1 / e);
    const optProfit = revFn(optSpend) * gm - optSpend;
    const cpaUsd = S / Math.max(1e-9, orders);
    return {
      effectiveCpcUsd: r(cpcEff, 4),
      clicks: Math.round(clicks),
      conversions: r(orders, 2),
      cpaUsd: r(cpaUsd, 2),
      grossRevenueUsd: r(grossRev, 2),
      netAdjustedRevenueUsd: r(netRev, 2),
      blendedRoas: r(roas, 3),
      marginalRoas: r(mRoas, 3),
      marginHeadroomVsBreakEven: r(mRoas - breakEvenRoas, 3),
      contributionProfitUsd: r(netProfit, 2),
      optimalProfitSpendUsd: r(optSpend, 2),
      maxAchievableProfitUsd: r(optProfit, 2),
      spendUtilizationVsOptPct: r((S / Math.max(1, optSpend)) * 100, 3),
      domainVerified: mRoas > 0 && cpcEff > 0 && optSpend > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
