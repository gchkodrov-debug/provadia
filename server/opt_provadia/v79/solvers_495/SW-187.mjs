// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-187 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: COW_FBA_UNIFORM_CLEARING_AUCTION_187
// Title: #187 — PROVADIA BUILT SOFTWARE #187 (SUITE #49 / SUITE-W3M1-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-187",
  "safeSku": "SW-187",
  "title": "#187 — PROVADIA BUILT SOFTWARE #187 (SUITE #49 / SUITE-W3M1-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 12999,
  "domainAlgorithm": "COW_FBA_UNIFORM_CLEARING_AUCTION_187",
  "strata4": [
    "ELASTIC DEMAND/SUPPLY",
    "UNIFORM CLEARING P*",
    "INTERNAL COW MATCHING",
    "RESIDUAL AMM SURPLUS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 39000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 14750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD batch reference pool TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD net buy-side imbalance",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "counterSellMult",
      "label": "Opposite sell-side order ratio",
      "def": 0.62,
      "min": 0.05,
      "max": 0.95,
      "unit": "x buy flow",
      "integer": false
    },
    {
      "k": "elasticityK",
      "label": "Orderbook slope elasticity",
      "def": 1200,
      "min": 50,
      "max": 10000,
      "unit": "bps/unit",
      "integer": false
    },
    {
      "k": "batchWindowSec",
      "label": "FBA auction clearing interval",
      "def": 24,
      "min": 2,
      "max": 300,
      "unit": "s",
      "integer": true
    }
  ],
  "outputUnits": {
    "cowInternalMatchedUsd": "USD",
    "cowMatchRatePct": "%",
    "batchSurplusUsd": "USD",
    "clearingShiftBps": "bps"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 39000000,
      "swapInputUsd": 14750
    },
    {
      "poolLiquidityUsd": 52650000,
      "swapInputUsd": 11800
    },
    {
      "poolLiquidityUsd": 27300000,
      "swapInputUsd": 22125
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
    const buyOrderUsd = v.swapInputUsd;
    const sellOrderUsd = v.swapInputUsd * v.counterSellMult + Math.sqrt(v.poolLiquidityUsd) * 0.4;
    const cowMatchedUsd = Math.min(buyOrderUsd, sellOrderUsd);
    const residualUsd = Math.abs(buyOrderUsd - sellOrderUsd);
    const direction = buyOrderUsd >= sellOrderUsd ? 1 : -1;
    const ammDepthHalf = v.poolLiquidityUsd * 0.5;
    const residualPriceShiftBps = direction * ((residualUsd / ammDepthHalf) * 10000);
    const clearingPriceNorm = 1 + (residualPriceShiftBps / 10000) * (1 - 0.15 * Math.min(1, v.batchWindowSec / 60));
    const seqBuyImpactBps = (buyOrderUsd / ammDepthHalf) * 10000 + 5;
    const fbaSurplusBps = Math.max(0.01, seqBuyImpactBps - Math.abs(residualPriceShiftBps) * 0.5);
    const totalSurplusUsd = (cowMatchedUsd * 0.0006) + (buyOrderUsd * fbaSurplusBps / 10000);
    const solverFeeUsd = totalSurplusUsd * 0.12;
    const latencyVolRiskBps = 55 * Math.sqrt(v.batchWindowSec / (365 * 86400)) * 10000;
    const cowMatchRatePct = (cowMatchedUsd / Math.max(buyOrderUsd, sellOrderUsd)) * 100;
    return {
      counterSellFlowUsd: r(sellOrderUsd, 2),
      cowInternalMatchedUsd: r(cowMatchedUsd, 2),
      cowMatchRatePct: r(cowMatchRatePct, 4),
      residualAmmRoutedUsd: r(residualUsd, 2),
      uniformClearingPrice: r(clearingPriceNorm, 7),
      clearingShiftBps: r(residualPriceShiftBps, 4),
      sequentialClobCostBps: r(seqBuyImpactBps, 4),
      batchSurplusUsd: r(totalSurplusUsd, 4),
      solverRewardUsd: r(solverFeeUsd, 4),
      batchLatencyVolBps: r(latencyVolRiskBps + 0.05 * Math.abs(residualPriceShiftBps), 4),
      netTraderAdvantageUsd: r(totalSurplusUsd - solverFeeUsd, 4),
      domainVerified: cowMatchedUsd > 0 && clearingPriceNorm > 0 && totalSurplusUsd > solverFeeUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
