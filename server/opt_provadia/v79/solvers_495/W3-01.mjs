// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-01 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: CONSTANT_PRODUCT_AMM_XYK_INVARIANT_EXACT
// Title: W3-01 — Non-Custodial Web3 Verification Blade #01
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-01",
  "safeSku": "W3-01",
  "title": "W3-01 — Non-Custodial Web3 Verification Blade #01",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "CONSTANT_PRODUCT_AMM_XYK_INVARIANT_EXACT",
  "strata4": [
    "RESERVE INVARIANT X*Y=K",
    "FEE-ADJUSTED SWAP SOLVER",
    "K-GROWTH & ARBITRAGE REBALANCE",
    "SENSITIVITY & NET USD AUDIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolX",
      "label": "Pool Reserve X",
      "def": 1000000
    },
    {
      "k": "dx",
      "label": "Swap Input dX",
      "def": 5000
    }
  ],
  "inputConstraints": [
    {
      "k": "poolX",
      "type": "number",
      "min": 100,
      "max": 1000000000000,
      "unit": "token X reserve",
      "integer": false
    },
    {
      "k": "dx",
      "type": "number",
      "min": 0.01,
      "max": 100000000000,
      "unit": "token X swap input",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "poolY",
      "label": "Pool reserve Y",
      "def": 1000000,
      "min": 100,
      "max": 1000000000000,
      "unit": "token Y reserve",
      "integer": false
    },
    {
      "k": "feeBps",
      "label": "Pool swap fee",
      "def": 30,
      "min": 0,
      "max": 1000,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "gasFeeUsd",
      "label": "Execution gas cost",
      "def": 2.5,
      "min": 0,
      "max": 500,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "tokenYUsd",
      "label": "Reference price of token Y",
      "def": 1,
      "min": 0.0001,
      "max": 1000000,
      "unit": "USD/Y",
      "integer": false
    }
  ],
  "outputUnits": {
    "swapOutputY": "Y",
    "feeCollectedX": "X",
    "priceImpactPct": "%",
    "netReceivedAfterGasUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolX": 1000000,
      "dx": 5000
    },
    {
      "poolX": 1350000,
      "dx": 4000
    },
    {
      "poolX": 700000,
      "dx": 7500
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.dx > v.poolX * 10) return 'dx cannot exceed 10x poolX reserve depth';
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
    const px = v.poolX, py = v.poolY, dx = v.dx;
    const feeFrac = v.feeBps / 10000;
    const swapOut = (rx, ry, amt) => {
      const net = amt * (1 - feeFrac);
      return { net, feeX: amt - net, dy: (ry * net) / (rx + net) };
    };
    const kBefore = px * py;
    const spotBefore = py / px;
    const main = swapOut(px, py, dx);
    const pxAfter = px + dx, pyAfter = py - main.dy;
    const kAfter = pxAfter * pyAfter;
    const spotAfter = pyAfter / pxAfter;
    const effPrice = main.dy / dx;
    const priceImpactPct = ((spotBefore - effPrice) / spotBefore) * 100;
    const midShiftPct = ((spotAfter - spotBefore) / spotBefore) * 100;
    const eps = Math.max(1e-6, dx * 1e-4);
    const dDyDDx = (swapOut(px, py, dx + eps).dy - main.dy) / eps;
    const arbRebalanceSellX = Math.max(0, pxAfter - Math.sqrt(kAfter / spotBefore));
    const skew7030Dy = swapOut(px * 0.7, py * 0.7, dx * 0.5).dy + swapOut(px * 0.3, py * 0.3, dx * 0.5).dy;
    const netValueUsd = main.dy * v.tokenYUsd - v.gasFeeUsd;
    const kGrowthBps = ((kAfter - kBefore) / kBefore) * 10000;
    const feeShareOfImpactPct = priceImpactPct > 0 ? Math.min(100, (v.feeBps / 100 / priceImpactPct) * 100) : 0;
    return {
      swapOutputY: r(main.dy, 6),
      feeCollectedX: r(main.feeX, 6),
      spotPriceBefore: r(spotBefore, 6),
      spotPriceAfter: r(spotAfter, 6),
      effectivePrice: r(effPrice, 6),
      priceImpactPct: r(priceImpactPct, 4),
      midPriceShiftPct: r(midShiftPct, 4),
      slippageBps: r(priceImpactPct * 100, 2),
      kGrowthBps: r(kGrowthBps, 6),
      sqrtKAfter: r(Math.sqrt(kAfter), 2),
      marginalDyPerDx: r(dDyDDx, 6),
      rebalanceSellX: r(arbRebalanceSellX, 4),
      skewed7030SplitPenaltyY: r(main.dy - skew7030Dy, 6),
      feeShareOfImpactPct: r(feeShareOfImpactPct, 2),
      netReceivedAfterGasUsd: r(netValueUsd, 2),
      domainVerified: main.dy > 0 && main.dy < py && kAfter >= kBefore * (1 - 1e-12) && effPrice < spotBefore
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
