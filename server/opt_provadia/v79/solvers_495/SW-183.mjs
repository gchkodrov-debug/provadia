// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-183 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: LVR_DISCRETE_BLOCK_FEE_OPTIMIZER_183
// Title: #183 — PROVADIA BUILT SOFTWARE #183 (SUITE #45 / SUITE-W3D4-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-183",
  "safeSku": "SW-183",
  "title": "#183 — PROVADIA BUILT SOFTWARE #183 (SUITE #45 / SUITE-W3D4-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 12999,
  "domainAlgorithm": "LVR_DISCRETE_BLOCK_FEE_OPTIMIZER_183",
  "strata4": [
    "CONTINUOUS LVR RATE",
    "DISCRETE BLOCK ARB FRICTION",
    "FEE-TIER GOLDEN SEARCH",
    "LP ALPHA VS HODL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 35000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 13750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD AMM LP inventory",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD hourly organic volume",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "annualVolPct",
      "label": "Underlying annualized vol",
      "def": 62,
      "min": 5,
      "max": 250,
      "unit": "%",
      "integer": false
    },
    {
      "k": "blockTimeSec",
      "label": "Chain block interval",
      "def": 12,
      "min": 0.25,
      "max": 600,
      "unit": "s",
      "integer": false
    },
    {
      "k": "activeFeeBps",
      "label": "Current pool fee tier",
      "def": 30,
      "min": 1,
      "max": 200,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "continuousLvrDailyUsd": "USD/d",
    "netLpPnlDailyUsd": "USD/d",
    "optimalDynamicFeeBps": "bps",
    "netLpAprVsHodlPct": "%"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 35000000,
      "swapInputUsd": 13750
    },
    {
      "poolLiquidityUsd": 47250000,
      "swapInputUsd": 11000
    },
    {
      "poolLiquidityUsd": 24500000,
      "swapInputUsd": 20625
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
    const sigma = v.annualVolPct / 100;
    const secPerYear = 365 * 86400;
    const sigBlock = sigma * Math.sqrt(v.blockTimeSec / secPerYear);
    const contLvrAnnualFrac = (sigma * sigma) / 8;
    const contLvrDailyUsd = (contLvrAnnualFrac / 365) * v.poolLiquidityUsd;
    const dailyVolUsd = v.swapInputUsd * 24;
    const netLpDaily = (feeBps) => {
      const f = feeBps / 10000;
      const effLvr = contLvrDailyUsd * (sigBlock / (sigBlock + 0.5 * f));
      const orgDecay = Math.exp(-f / 0.012);
      const fees = dailyVolUsd * orgDecay * f;
      return fees - effLvr;
    };
    const fCur = v.activeFeeBps / 10000;
    const effLvrDailyUsd = contLvrDailyUsd * (sigBlock / (sigBlock + 0.5 * fCur));
    const grossFeeDailyUsd = dailyVolUsd * Math.exp(-fCur / 0.012) * fCur;
    const netDailyUsd = grossFeeDailyUsd - effLvrDailyUsd;
    const phi = (Math.sqrt(5) - 1) / 2;
    let a = 0.5, b = 150;
    for (let i = 0; i < 48; i++) {
      const c = b - phi * (b - a), d = a + phi * (b - a);
      if (netLpDaily(c) < netLpDaily(d)) a = c; else b = d;
    }
    const optFeeBps = 0.5 * (a + b);
    const optNetDailyUsd = netLpDaily(optFeeBps);
    const lpAprPct = (netDailyUsd * 365 / v.poolLiquidityUsd) * 100;
    const volumeToLvrX = dailyVolUsd / Math.max(1e-6, contLvrDailyUsd);
    const reqFeeBreakEvenBps = (effLvrDailyUsd / Math.max(1, dailyVolUsd)) * 10000;
    return {
      continuousLvrDailyUsd: r(contLvrDailyUsd, 4),
      blockAdjustedLvrDailyUsd: r(effLvrDailyUsd, 4),
      grossOrganicFeeDailyUsd: r(grossFeeDailyUsd, 4),
      netLpPnlDailyUsd: r(netDailyUsd, 4),
      netLpAprVsHodlPct: r(lpAprPct, 4),
      optimalDynamicFeeBps: r(optFeeBps, 4),
      optimalNetPnlDailyUsd: r(optNetDailyUsd, 4),
      volumeToLvrMultiple: r(volumeToLvrX, 3),
      breakevenFeeBps: r(reqFeeBreakEvenBps, 4),
      feeToLvrCoverageRatio: r(grossFeeDailyUsd / Math.max(1e-6, effLvrDailyUsd), 4),
      domainVerified: contLvrDailyUsd > 0 && effLvrDailyUsd <= contLvrDailyUsd && optFeeBps >= 0.5
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
