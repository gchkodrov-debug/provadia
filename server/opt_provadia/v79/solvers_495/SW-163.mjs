// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-163 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: PERP_CLOB_HLP_VAULT_ADL_QUEUE_163
// Title: #163 — PROVADIA SOFTWARE #163 (SUITE #25): PURE WEB3 $300M-$400M/YR 100-IN-1 AUTONOMOUS SOVEREIGN PERP CLOB, CHILD-VAULT HLP/ADL ZERO-BAD-DEBT IS
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-163",
  "safeSku": "SW-163",
  "title": "#163 — PROVADIA SOFTWARE #163 (SUITE #25): PURE WEB3 $300M-$400M/YR 100-IN-1 AUTONOMOUS SOVEREIGN PERP CLOB, CHILD-VAULT HLP/ADL ZERO-BAD-DEBT IS",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 5999,
  "domainAlgorithm": "PERP_CLOB_HLP_VAULT_ADL_QUEUE_163",
  "strata4": [
    "EXPONENTIAL BOOK DEPTH",
    "VWAP & LIQUIDATION DIST",
    "HLP DRAWDOWN BUFFER",
    "ADL RANKING SEVERITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 15000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 8750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD HLP vault + book liquidity",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD market perp order",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "markPriceUsd",
      "label": "Perpetual mark price",
      "def": 64000,
      "min": 1,
      "max": 1000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "leverageX",
      "label": "Trader effective leverage",
      "def": 12,
      "min": 1,
      "max": 50,
      "unit": "x",
      "integer": false
    },
    {
      "k": "maintMarginPct",
      "label": "Maintenance margin ratio",
      "def": 2.5,
      "min": 0.5,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "takerFeeBps",
      "label": "CLOB taker fee",
      "def": 3.5,
      "min": 0.5,
      "max": 25,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "makerRebateBps",
      "label": "CLOB maker rebate",
      "def": 1,
      "min": 0,
      "max": 10,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "vwapExecPriceUsd": "USD",
    "vwapSlippageBps": "bps",
    "liquidationDistPct": "%",
    "badDebtBufferUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 15000000,
      "swapInputUsd": 8750
    },
    {
      "poolLiquidityUsd": 20250000,
      "swapInputUsd": 7000
    },
    {
      "poolLiquidityUsd": 10500000,
      "swapInputUsd": 13125
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.4) return 'order size exceeds 40% of book/vault liquidity';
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
    // Continuous exponential-density CLOB order book (half-spread 0.8 bps + linear/exp depth curve)
    const bookCapacity = v.poolLiquidityUsd * 0.65;
    const orderFrac = v.swapInputUsd / bookCapacity;
    const halfSpreadBps = 0.8 + 18 * Math.sqrt(orderFrac);
    const slopeBpsPerFrac = 420;
    const integralSlip = (q) => {
      const f = q / bookCapacity;
      return q * (halfSpreadBps + slopeBpsPerFrac * f * 0.5);
    };
    const levels = 32;
    let rem = v.swapInputUsd, weightedBps = 0, effLevels = 0;
    for (let i = 0; i < levels && rem > 0; i++) {
      const lvlCap = bookCapacity * (0.00018 * Math.exp(0.24 * i));
      const fill = Math.min(rem, lvlCap);
      const lvlBps = halfSpreadBps + (i + 0.5) * 0.75;
      weightedBps += fill * lvlBps;
      effLevels += fill / lvlCap;
      rem -= fill;
    }
    if (rem > 0) weightedBps += rem * (halfSpreadBps + levels * 0.75 + 25 * orderFrac);
    const vwapSlipBps = 0.5 * (weightedBps / v.swapInputUsd + integralSlip(v.swapInputUsd) / v.swapInputUsd);
    const vwapPriceUsd = v.markPriceUsd * (1 + vwapSlipBps / 10000);
    const effLev = v.leverageX * (1 + vwapSlipBps / 1000);
    const initMarginUsd = v.swapInputUsd / v.leverageX;
    const maintMarginUsd = v.swapInputUsd * (v.maintMarginPct / 100);
    const liqDistPct = (1 / v.leverageX - v.maintMarginPct / 100) * 100 - vwapSlipBps / 100;
    const bankruptcyPriceUsd = v.markPriceUsd * (1 - 1 / effLev);
    const hlpBackstopUsd = v.poolLiquidityUsd * 0.35;
    const hlpCoverageX = hlpBackstopUsd / Math.max(1, v.swapInputUsd * 0.18 + maintMarginUsd);
    const adlScore = Math.max(0.01, (vwapSlipBps / 100 + 0.4)) * effLev;
    const netFeeUsd = v.swapInputUsd * ((v.takerFeeBps - v.makerRebateBps) / 10000);
    const zeroBadDebtBufferUsd = hlpBackstopUsd - initMarginUsd * 0.25;
    return {
      vwapExecPriceUsd: r(vwapPriceUsd, 4),
      vwapSlippageBps: r(vwapSlipBps, 5),
      bookDepthUtilPct: r(orderFrac * 100, 5),
      initialMarginUsd: r(initMarginUsd, 2),
      maintenanceMarginUsd: r(maintMarginUsd, 2),
      liquidationDistPct: r(liqDistPct, 5),
      bankruptcyPriceUsd: r(bankruptcyPriceUsd, 4),
      hlpCoverageMultiple: r(hlpCoverageX, 3),
      adlQueuePriorityScore: r(adlScore, 5),
      netClearingFeeUsd: r(netFeeUsd, 4),
      badDebtBufferUsd: r(zeroBadDebtBufferUsd, 2),
      effectiveBookLevels: r(effLevels, 4),
      domainVerified: liqDistPct > 0 && hlpCoverageX > 1 && zeroBadDebtBufferUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
