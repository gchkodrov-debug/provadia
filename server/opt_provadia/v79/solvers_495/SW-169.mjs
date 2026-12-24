// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-169 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: BALANCER_WEIGHTED_POOL_LBP_DECAY_169
// Title: #169 — PROVADIA BUILT SOFTWARE #169 (SUITE #31 / SUITE-W3L-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-169",
  "safeSku": "SW-169",
  "title": "#169 — PROVADIA BUILT SOFTWARE #169 (SUITE #31 / SUITE-W3L-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "BALANCER_WEIGHTED_POOL_LBP_DECAY_169",
  "strata4": [
    "ASYMMETRIC WEIGHTS W1/W2",
    "VALUE-INVARIANT SWAP",
    "GENERALIZED WEIGHTED IL",
    "DYNAMIC SURGE FEE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 21000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 10250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD weighted pool TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD token-in trade size",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "weightInPct",
      "label": "Primary token pool weight w1",
      "def": 80,
      "min": 10,
      "max": 90,
      "unit": "%",
      "integer": false
    },
    {
      "k": "baseSwapFeeBps",
      "label": "Base weighted swap fee",
      "def": 25,
      "min": 1,
      "max": 200,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "epochHours",
      "label": "LBP weight decay elapsed hours",
      "def": 12,
      "min": 1,
      "max": 168,
      "unit": "hours",
      "integer": false
    }
  ],
  "outputUnits": {
    "weightedSwapOutUsd": "USD",
    "dynamicSurgeFeeBps": "bps",
    "priceImpactBps": "bps",
    "generalizedIlPct": "%"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 21000000,
      "swapInputUsd": 10250
    },
    {
      "poolLiquidityUsd": 28350000,
      "swapInputUsd": 8200
    },
    {
      "poolLiquidityUsd": 14700000,
      "swapInputUsd": 15375
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.5) return 'swapInputUsd exceeds 50% of weighted pool TVL';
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
    const w1 = v.weightInPct / 100;
    const w2 = 1 - w1;
    const x0 = v.poolLiquidityUsd * w1;
    const y0 = v.poolLiquidityUsd * w2;
    const load = v.swapInputUsd / x0;
    const surgeFeeBps = v.baseSwapFeeBps * (1 + 2.4 * Math.pow(load, 1.3));
    const fee = Math.min(0.05, surgeFeeBps / 10000);
    const outWeighted = (wa, wb, bx, by, dx, f) => by * (1 - Math.pow(bx / (bx + dx * (1 - f)), wa / wb));
    const dy = outWeighted(w1, w2, x0, y0, v.swapInputUsd, fee);
    const spotBefore = (x0 / w1) / (y0 / w2);
    const spotAfter = ((x0 + v.swapInputUsd * (1 - fee)) / w1) / ((y0 - dy) / w2);
    const rPrice = spotAfter / spotBefore;
    const genIlPct = (Math.pow(rPrice, w1) / (w1 * rPrice + w2) - 1) * 100;
    const effPrice = v.swapInputUsd / dy;
    const impactBps = (effPrice / spotBefore - 1) * 10000;
    const dw = 0.01;
    const dyWPlus = outWeighted(w1 + dw, w2 - dw, v.poolLiquidityUsd * (w1 + dw), v.poolLiquidityUsd * (w2 - dw), v.swapInputUsd, fee);
    const sensOutPer1PctW = dyWPlus - dy;
    const invariantBefore = Math.pow(x0, w1) * Math.pow(y0, w2);
    const invariantAfter = Math.pow(x0 + v.swapInputUsd * (1 - fee), w1) * Math.pow(y0 - dy, w2);
    const lbpDriftWeightPct = v.weightInPct - (v.epochHours / 72) * (v.weightInPct - 50) * (1 + load);
    return {
      weightedSwapOutUsd: r(dy, 4),
      dynamicSurgeFeeBps: r(surgeFeeBps, 4),
      effectiveExecPrice: r(effPrice, 6),
      priceImpactBps: r(impactBps, 4),
      spotPriceRatioShift: r(rPrice, 6),
      generalizedIlPct: r(genIlPct, 6),
      outSensPer1PctWeightUsd: r(sensOutPer1PctW, 4),
      lbpDecayedWeightPct: r(lbpDriftWeightPct, 4),
      invariantValueUsd: r(invariantAfter, 2),
      postTradeReserveRatio: r((x0 + v.swapInputUsd * (1 - fee)) / (y0 - dy), 5),
      domainVerified: dy > 0 && dy < y0 && invariantAfter >= invariantBefore * 0.999999
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
