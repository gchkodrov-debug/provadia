// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-03 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: EXACT_IL_GREEKS_FEE_BREAKEVEN_HEDGE
// Title: W3-03 — Non-Custodial Web3 Verification Blade #03
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-03",
  "safeSku": "W3-03",
  "title": "W3-03 — Non-Custodial Web3 Verification Blade #03",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "EXACT_IL_GREEKS_FEE_BREAKEVEN_HEDGE",
  "strata4": [
    "DIVERGENCE LOSS CURVE",
    "LP DELTA & GAMMA GREEKS",
    "FEE OFFSET & BREAKEVEN",
    "PERP-HEDGED PAYOFF"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "priceRatio",
      "label": "Price Change Ratio (P1/P0)",
      "def": 2
    },
    {
      "k": "positionUsd",
      "label": "LP Deposit (USD)",
      "def": 10000
    }
  ],
  "inputConstraints": [
    {
      "k": "priceRatio",
      "type": "number",
      "min": 0.01,
      "max": 100,
      "unit": "P1/P0 ratio",
      "integer": false
    },
    {
      "k": "positionUsd",
      "type": "number",
      "min": 10,
      "max": 10000000000,
      "unit": "USD LP deposit",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "poolFeeAprPct",
      "label": "Uncompounded fee APR",
      "def": 18,
      "min": 0.1,
      "max": 500,
      "unit": "% APR",
      "integer": false
    },
    {
      "k": "holdingDays",
      "label": "Holding horizon",
      "def": 90,
      "min": 1,
      "max": 3650,
      "unit": "days",
      "integer": false
    },
    {
      "k": "hedgeFundingAprPct",
      "label": "Short perp hedge cost",
      "def": 5.5,
      "min": 0,
      "max": 100,
      "unit": "% APR",
      "integer": false
    },
    {
      "k": "initialPriceUsd",
      "label": "Initial volatile asset price",
      "def": 2000,
      "min": 0.01,
      "max": 1000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "impermanentLossPct": "%",
    "ilDollarImpactUsd": "USD",
    "feeBreakevenDays": "days",
    "hedgedPortfolioUsd": "USD"
  },
  "exampleInputs": [
    {
      "priceRatio": 2,
      "positionUsd": 10000
    },
    {
      "priceRatio": 2.7,
      "positionUsd": 8000
    },
    {
      "priceRatio": 1.4,
      "positionUsd": 15000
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
    const ratio = v.priceRatio, dep = v.positionUsd, p0 = v.initialPriceUsd;
    const ilAt = (q) => (2 * Math.sqrt(q)) / (1 + q) - 1;
    const il = ilAt(ratio);
    const hodlUsd = dep * 0.5 * (1 + ratio);
    const lpNoFeeUsd = dep * Math.sqrt(ratio);
    const ilUsd = lpNoFeeUsd - hodlUsd;
    const avgCapitalUsd = 0.5 * (dep + lpNoFeeUsd);
    const feesUsd = avgCapitalUsd * (v.poolFeeAprPct / 100) * (v.holdingDays / 365);
    const lpWithFeesUsd = lpNoFeeUsd + feesUsd;
    const netVsHodlUsd = lpWithFeesUsd - hodlUsd;
    const dailyFeeRate = (v.poolFeeAprPct / 100) / 365;
    const breakevenDays = dailyFeeRate > 0 ? Math.abs(ilUsd) / (avgCapitalUsd * dailyFeeRate) : 99999;
    const p1 = p0 * ratio;
    const initTokenQty = (dep * 0.5) / p0;
    const lpTokenQtyNow = initTokenQty / Math.sqrt(ratio);
    const lpGamma = -0.25 * initTokenQty / (p0 * Math.pow(ratio, 1.5));
    const hedgeQty = initTokenQty;
    const shortPnlUsd = hedgeQty * (p0 - p1);
    const hedgeFundingUsd = hedgeQty * ((p0 + p1) / 2) * (v.hedgeFundingAprPct / 100) * (v.holdingDays / 365);
    const hedgedTotalUsd = lpWithFeesUsd + shortPnlUsd - hedgeFundingUsd;
    const eps = Math.max(1e-4, ratio * 1e-3);
    const dIlDRatioPct = ((ilAt(ratio + eps) - il) / eps) * 100;
    const logMoveAbs = Math.abs(Math.log(ratio));
    return {
      impermanentLossPct: r(il * 100, 4),
      hodlValueUsd: r(hodlUsd, 2),
      lpValueBeforeFeesUsd: r(lpNoFeeUsd, 2),
      ilDollarImpactUsd: r(ilUsd, 2),
      accruedFeesUsd: r(feesUsd, 2),
      netPnlVsHodlUsd: r(netVsHodlUsd, 2),
      feeBreakevenDays: r(breakevenDays, 1),
      lpTokenDeltaQty: r(lpTokenQtyNow, 6),
      lpGammaQtyPerUsd: sig(lpGamma, 5),
      shortHedgeCostUsd: r(hedgeFundingUsd, 2),
      hedgedPortfolioUsd: r(hedgedTotalUsd, 2),
      hedgedRoiPct: r(((hedgedTotalUsd - dep) / dep) * 100, 3),
      dIlPctPerUnitRatio: r(dIlDRatioPct, 4),
      logPriceDivergence: r(logMoveAbs, 5),
      domainVerified: il <= 0 && Math.abs(lpNoFeeUsd - hodlUsd * (1 + il)) < Math.max(1e-4, dep * 1e-9)
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
