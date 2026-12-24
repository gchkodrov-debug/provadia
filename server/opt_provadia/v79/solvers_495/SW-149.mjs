// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-149 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: GENESIS_CPMM_EXECUTION_LP_ECONOMICS_149
// Title: #149 — PROVADIA SOFTWARE #149 (SUITE #11): SOVEREIGN WEB3 GENESIS-10M 50-IN-1 ON-CHAIN BUILDER, DEFI, SECURITY & TOKEN-OPS COMMAND OS (v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-149",
  "safeSku": "SW-149",
  "title": "#149 — PROVADIA SOFTWARE #149 (SUITE #11): SOVEREIGN WEB3 GENESIS-10M 50-IN-1 ON-CHAIN BUILDER, DEFI, SECURITY & TOKEN-OPS COMMAND OS (v1.0.0)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 2599,
  "domainAlgorithm": "GENESIS_CPMM_EXECUTION_LP_ECONOMICS_149",
  "strata4": [
    "INVARIANT K STATE",
    "CPMM SWAP & SLIPPAGE",
    "IL & FEE-APR RECOVERY",
    "TWAP MANIPULATION COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 1000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 5250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD reserve depth",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD trade size",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "feeBps",
      "label": "AMM swap fee tier",
      "def": 30,
      "min": 1,
      "max": 200,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "dailyTurnoverRatio",
      "label": "Daily volume-to-TVL ratio",
      "def": 0.42,
      "min": 0.01,
      "max": 20,
      "unit": "x TVL/day",
      "integer": false
    },
    {
      "k": "twapWindowBlocks",
      "label": "TWAP observation window",
      "def": 30,
      "min": 2,
      "max": 7200,
      "unit": "blocks",
      "integer": true
    },
    {
      "k": "gasUsd",
      "label": "Estimated execution gas cost",
      "def": 4.5,
      "min": 0.01,
      "max": 500,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "ammSettlementOutUsd": "USD",
    "priceImpactBps": "bps",
    "lpFeeAprPct": "%",
    "twapManipCapitalUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 1000000,
      "swapInputUsd": 5250
    },
    {
      "poolLiquidityUsd": 1350000,
      "swapInputUsd": 4200
    },
    {
      "poolLiquidityUsd": 700000,
      "swapInputUsd": 7875
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd) return 'swapInputUsd must be smaller than poolLiquidityUsd';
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
    const feeFrac = v.feeBps / 10000;
    const x0 = v.poolLiquidityUsd * 0.5;
    const y0 = v.poolLiquidityUsd * 0.5;
    const k = x0 * y0;
    const swapOut = (poolHalf, dx, f) => {
      const effIn = dx * (1 - f);
      return (poolHalf * effIn) / (poolHalf + effIn);
    };
    const dy = swapOut(x0, v.swapInputUsd, feeFrac);
    const x1 = x0 + v.swapInputUsd * (1 - feeFrac);
    const y1 = y0 - dy;
    const invariantDriftRatio = Math.abs(x1 * y1 - k) / k;
    const execPrice = v.swapInputUsd / dy;
    const midPrice = x0 / y0;
    const priceImpactBps = ((execPrice / midPrice) - 1) * 10000;
    const spotShiftRatio = (x1 / y1) / (x0 / y0);
    const impLossPct = (2 * Math.sqrt(spotShiftRatio) / (1 + spotShiftRatio) - 1) * 100;
    const feePaidUsd = v.swapInputUsd * feeFrac;
    const totalExecCostUsd = (v.swapInputUsd - dy) + v.gasUsd;
    const totalCostBps = (totalExecCostUsd / v.swapInputUsd) * 10000;
    const dailyVolUsd = v.poolLiquidityUsd * v.dailyTurnoverRatio + v.swapInputUsd * 24;
    const lpFeeAprPct = (dailyVolUsd * feeFrac * 365 / v.poolLiquidityUsd) * 100;
    const ilRecoveryDays = Math.abs(impLossPct) / Math.max(1e-9, (lpFeeAprPct / 365));
    const postPoolSkewPct = ((x1 - y1) / (x1 + y1)) * 100;
    const bump = Math.max(1, v.swapInputUsd * 0.001);
    const margOutPerUsd = (swapOut(x0, v.swapInputUsd + bump, feeFrac) - dy) / bump;
    const twapShiftCapUsd = x0 * (Math.sqrt(1 + 0.05 * v.twapWindowBlocks) - 1);
    const securityMarginMultiple = twapShiftCapUsd / v.swapInputUsd;
    return {
      ammSettlementOutUsd: r(dy, 2),
      postTradeReserveXUsd: r(x1, 2),
      postTradeReserveYUsd: r(y1, 2),
      postTradePoolSkewPct: r(postPoolSkewPct, 5),
      effectiveExecPrice: r(execPrice, 6),
      priceImpactBps: r(priceImpactBps, 4),
      impermanentLossPct: r(impLossPct, 6),
      feePaidUsd: r(feePaidUsd, 4),
      allInExecutionCostBps: r(totalCostBps, 4),
      lpFeeAprPct: r(lpFeeAprPct, 4),
      ilRecoveryDays: r(ilRecoveryDays, 5),
      marginalOutPerUsd: r(margOutPerUsd, 6),
      twapManipCapitalUsd: r(twapShiftCapUsd, 2),
      tradeSecurityMultiple: r(securityMarginMultiple, 2),
      domainVerified: dy > 0 && dy < v.swapInputUsd && y1 > 0 && invariantDriftRatio < 1e-10
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
