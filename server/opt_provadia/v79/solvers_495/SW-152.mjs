// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-152 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: IMPERIAL_V3_CONCENTRATED_TICK_ETF_152
// Title: #152 — PROVADIA SOFTWARE #152 (SUITE #14): SOVEREIGN WEB3 IMPERIAL-500M 50-IN-1 UNICORN PERP-L1 CORE, SUPER-WALLET AGGREGATOR, TOKENIZED ETF EXCH
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-152",
  "safeSku": "SW-152",
  "title": "#152 — PROVADIA SOFTWARE #152 (SUITE #14): SOVEREIGN WEB3 IMPERIAL-500M 50-IN-1 UNICORN PERP-L1 CORE, SUPER-WALLET AGGREGATOR, TOKENIZED ETF EXCH",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 2899,
  "domainAlgorithm": "IMPERIAL_V3_CONCENTRATED_TICK_ETF_152",
  "strata4": [
    "RANGE VIRTUAL LIQUIDITY",
    "SQRT-PRICE & TICK SHIFT",
    "CAPITAL EFFICIENCY GAIN",
    "ETF AP ARB SPREAD"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 4000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 6000
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD active range TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD order flow size",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "rangeWidthPct",
      "label": "Half-range concentration width",
      "def": 6.5,
      "min": 0.5,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "basePriceUsd",
      "label": "Reference underlying price",
      "def": 2500,
      "min": 0.01,
      "max": 200000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "feeTierBps",
      "label": "Concentrated pool fee tier",
      "def": 5,
      "min": 1,
      "max": 100,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "apCustodyBps",
      "label": "ETF AP creation/redemption cost",
      "def": 2.5,
      "min": 0.1,
      "max": 40,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "postTradePriceUsd": "USD",
    "v3PriceImpactBps": "bps",
    "rangeConsumedPct": "%",
    "blockPriorityFeeGwei": "Gwei"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 4000000,
      "swapInputUsd": 6000
    },
    {
      "poolLiquidityUsd": 5400000,
      "swapInputUsd": 4800
    },
    {
      "poolLiquidityUsd": 2800000,
      "swapInputUsd": 9000
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.5) return 'swapInputUsd must be less than 50% of poolLiquidityUsd';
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
    const p0 = v.basePriceUsd;
    const band = 1 + v.rangeWidthPct / 100;
    const pUpper = p0 * band;
    const pLower = p0 / band;
    const sp0 = Math.sqrt(p0), spB = Math.sqrt(pUpper);
    const halfUsd = v.poolLiquidityUsd * 0.5;
    const amtToken = halfUsd / p0;
    const L = amtToken / (1 / sp0 - 1 / spB);
    const effIn = v.swapInputUsd * (1 - v.feeTierBps / 10000);
    const sp1 = sp0 + effIn / L;
    const spClamped = Math.min(spB, sp1);
    const p1 = spClamped * spClamped;
    const postCapEffMult = 1 / (1 - Math.sqrt(pLower / p1));
    const tokenOut = L * (1 / sp0 - 1 / spClamped);
    const outUsdAtSpot = tokenOut * p0;
    const tick0 = Math.log(p0) / Math.log(1.0001);
    const tick1 = Math.log(p1) / Math.log(1.0001);
    const tickDelta = tick1 - tick0;
    const rangeUsedPct = ((spClamped - sp0) / (spB - sp0)) * 100;
    const v2OutUsd = (halfUsd * effIn) / (halfUsd + effIn);
    const v3ImpactBps = ((v.swapInputUsd / outUsdAtSpot) - 1) * 10000;
    const etfArbEdgeBps = v3ImpactBps - (v.apCustodyBps + v.feeTierBps);
    const rfqShare = Math.min(0.95, Math.max(0.05, v3ImpactBps / (v3ImpactBps + v.apCustodyBps + 8)));
    const gasPriorityGwei = 1.2 + 0.15 * Math.log10(v.swapInputUsd + 10) + 0.04 * rangeUsedPct;
    return {
      virtualLiquidityL: sig(L, 7),
      postTradeCapEffMult: r(postCapEffMult, 5),
      postTradePriceUsd: r(p1, 4),
      tickShiftExact: r(tickDelta, 4),
      rangeConsumedPct: r(rangeUsedPct, 4),
      concentratedOutUsd: r(outUsdAtSpot, 2),
      v2EquivalentOutUsd: r(v2OutUsd, 2),
      v3SavingsOverV2Usd: r(outUsdAtSpot - v2OutUsd, 3),
      v3PriceImpactBps: r(v3ImpactBps, 4),
      etfApArbEdgeBps: r(etfArbEdgeBps, 4),
      optimalRfqSplitPct: r(rfqShare * 100, 3),
      blockPriorityFeeGwei: r(gasPriorityGwei, 4),
      domainVerified: spClamped > sp0 && outUsdAtSpot > 0 && postCapEffMult > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
