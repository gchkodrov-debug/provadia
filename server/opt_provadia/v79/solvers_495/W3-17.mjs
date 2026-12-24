// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-17 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: GEOMETRIC_MEAN_TWAP_MANIPULATION_COST
// Title: W3-17 — Non-Custodial Web3 Verification Blade #17
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-17",
  "safeSku": "W3-17",
  "title": "W3-17 — Non-Custodial Web3 Verification Blade #17",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "GEOMETRIC_MEAN_TWAP_MANIPULATION_COST",
  "strata4": [
    "GEOMETRIC ACCUMULATOR SHIFT",
    "SPOT-SPIKE VS SUSTAINED ATTACK",
    "ARBITRAGE & BORROW LEAKAGE",
    "COST-TO-TVL & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "spotLiquidityUsd",
      "label": "Pool Liquidity (USD)",
      "def": 2000000
    },
    {
      "k": "twapBlocks",
      "label": "TWAP Window Blocks",
      "def": 150
    }
  ],
  "inputConstraints": [
    {
      "k": "spotLiquidityUsd",
      "type": "number",
      "min": 1000,
      "max": 1000000000000,
      "unit": "USD pool liquidity",
      "integer": false
    },
    {
      "k": "twapBlocks",
      "type": "number",
      "min": 2,
      "max": 10000,
      "unit": "blocks in window",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "targetShiftPct",
      "label": "Target TWAP manipulation shift",
      "def": 10,
      "min": 0.5,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "blockTimeSec",
      "label": "Block time",
      "def": 12,
      "min": 0.2,
      "max": 600,
      "unit": "s",
      "integer": false
    },
    {
      "k": "swapFeeBps",
      "label": "Pool swap fee",
      "def": 30,
      "min": 1,
      "max": 300,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "borrowAprPct",
      "label": "Capital borrow APR",
      "def": 12,
      "min": 0.5,
      "max": 200,
      "unit": "% APR",
      "integer": false
    },
    {
      "k": "arbCapturePct",
      "label": "Arb leakage per block",
      "def": 65,
      "min": 5,
      "max": 99,
      "unit": "%/block",
      "integer": false
    }
  ],
  "outputUnits": {
    "twapWindowMin": "min",
    "totalAttackCostUsd": "USD",
    "attackCostPctOfLiquidity": "%"
  },
  "exampleInputs": [
    {
      "spotLiquidityUsd": 2000000,
      "twapBlocks": 150
    },
    {
      "spotLiquidityUsd": 2700000,
      "twapBlocks": 120
    },
    {
      "spotLiquidityUsd": 1400000,
      "twapBlocks": 225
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
    const liq = v.spotLiquidityUsd, T = v.twapBlocks;
    const shift = v.targetShiftPct / 100;
    const feeFrac = v.swapFeeBps / 10000;
    const arbFrac = v.arbCapturePct / 100;
    const costAt = (blocks, s) => {
      const pushTrade = liq * 0.5 * (Math.sqrt(1 + s) - 1);
      const initFees = pushTrade * feeFrac * 2;
      const mispricing = pushTrade * (Math.sqrt(1 + s) - 1) * 0.5;
      const arbLeak = mispricing * arbFrac * Math.sqrt(blocks);
      const windowYears = (blocks * v.blockTimeSec) / (365 * 86400);
      const borrowCost = pushTrade * (v.borrowAprPct / 100) * windowYears * Math.sqrt(blocks);
      return { pushTrade, initFees, arbLeak, borrowCost, total: initFees + arbLeak + borrowCost };
    };
    const main = costAt(T, shift);
    const c1Pct = costAt(T, 0.01).total;
    const cNext = costAt(T + 1, shift).total;
    const singleBlockLog10Ratio = T * Math.log10(1 + shift);
    const windowMin = (T * v.blockTimeSec) / 60;
    const minBorrowForAttackUsd = main.total / Math.max(0.01, shift * 0.8);
    return {
      twapWindowMin: r(windowMin, 2),
      singleBlockFactorLog10: r(singleBlockLog10Ratio, 3),
      pushSwapCapitalUsd: r(main.pushTrade, 2),
      roundTripSwapFeesUsd: r(main.initFees, 2),
      cumulativeArbLeakageUsd: r(main.arbLeak, 2),
      capitalBorrowCostUsd: r(main.borrowCost, 4),
      totalAttackCostUsd: r(main.total, 2),
      attackCostPctOfLiquidity: r((main.total / liq) * 100, 4),
      costToShift1PctUsd: r(c1Pct, 2),
      minLendExposureForAttackUsd: r(minBorrowForAttackUsd, 2),
      dAttackCostPerBlockUsd: r(cNext - main.total, 4),
      securityMultiplierVsSpot: r(main.total / Math.max(1, main.initFees), 3),
      domainVerified: main.total > main.initFees && singleBlockLog10Ratio > 0 && cNext > main.total
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
