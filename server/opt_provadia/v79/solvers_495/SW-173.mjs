// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-173 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: CROSS_CHAIN_BRIDGE_EOQ_FINALITY_173
// Title: #173 — PROVADIA BUILT SOFTWARE #173 (SUITE #35 / SUITE-W3X-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-173",
  "safeSku": "SW-173",
  "title": "#173 — PROVADIA BUILT SOFTWARE #173 (SUITE #35 / SUITE-W3X-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 7999,
  "domainAlgorithm": "CROSS_CHAIN_BRIDGE_EOQ_FINALITY_173",
  "strata4": [
    "EOQ REBALANCE SIZE",
    "SAFETY STOCK BUFFER",
    "STARGATE DELTA FEE",
    "REORG FINALITY RISK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 25000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 11250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD dest bridge pool depth",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD cross-chain transfer",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "rebalanceGasUsd",
      "label": "Cross-chain rebalance fixed cost",
      "def": 38,
      "min": 1,
      "max": 1000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "dailyCarryBps",
      "label": "Capital opportunity cost",
      "def": 1.4,
      "min": 0.1,
      "max": 20,
      "unit": "bps/day",
      "integer": false
    },
    {
      "k": "confirmations",
      "label": "Finality block confirmations",
      "def": 18,
      "min": 1,
      "max": 128,
      "unit": "blocks",
      "integer": true
    },
    {
      "k": "dailyFlowMult",
      "label": "Daily bridge flow vs trade size",
      "def": 6.5,
      "min": 1,
      "max": 100,
      "unit": "x",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalEoqBatchUsd": "USD",
    "deltaCurveFeeBps": "bps",
    "bridgeTransferFeeUsd": "USD",
    "optimalRelayerTipUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 25000000,
      "swapInputUsd": 11250
    },
    {
      "poolLiquidityUsd": 33750000,
      "swapInputUsd": 9000
    },
    {
      "poolLiquidityUsd": 17500000,
      "swapInputUsd": 16875
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.7) return 'single bridge transfer exceeds 70% of destination pool';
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
    const dailyDemandUsd = v.swapInputUsd * v.dailyFlowMult;
    const hPerUsdDay = v.dailyCarryBps / 10000;
    const eoqUsd = Math.sqrt((2 * dailyDemandUsd * v.rebalanceGasUsd) / hPerUsdDay);
    const sigmaDaily = dailyDemandUsd * 0.32;
    const leadDays = (v.confirmations * 12) / 86400;
    const safetyStockUsd = 2.326 * sigmaDaily * Math.sqrt(leadDays);
    const postBalance = Math.max(0.01, (v.poolLiquidityUsd - v.swapInputUsd) / v.poolLiquidityUsd);
    const stargateFeeBps = 2.0 + 38 * Math.pow(Math.max(0, 1 - postBalance), 1.85);
    const bridgeFeeUsd = v.swapInputUsd * (stargateFeeBps / 10000);
    const reorgHazard = 0.08 * (1 + 2.5 * (v.swapInputUsd / v.poolLiquidityUsd));
    const reorgProb = Math.exp(-v.confirmations * reorgHazard);
    const expectedReorgLossUsd = v.swapInputUsd * reorgProb;
    const relayerTipUsd = 0.8 + 0.00004 * v.swapInputUsd + 0.0002 * v.rebalanceGasUsd;
    const rebalancesPerDay = dailyDemandUsd / Math.max(1, eoqUsd);
    const capitalVelocityTurns = dailyDemandUsd / v.poolLiquidityUsd;
    return {
      optimalEoqBatchUsd: r(eoqUsd, 2),
      safetyStockUsd: r(safetyStockUsd, 2),
      postTransferPoolRatio: r(postBalance, 6),
      deltaCurveFeeBps: r(stargateFeeBps, 4),
      bridgeTransferFeeUsd: r(bridgeFeeUsd, 4),
      reorgProbability: sig(reorgProb, 5),
      expectedFinalityRiskUsd: r(expectedReorgLossUsd, 5),
      optimalRelayerTipUsd: r(relayerTipUsd, 4),
      rebalancesPerDay: r(rebalancesPerDay, 4),
      capitalVelocityTurnsDay: r(capitalVelocityTurns, 5),
      domainVerified: eoqUsd > 0 && postBalance > 0 && reorgProb < 0.5
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
