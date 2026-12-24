// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-175 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: MEV_SANDWICH_OPTIMAL_FRONTRUN_PGA_175
// Title: #175 — PROVADIA BUILT SOFTWARE #175 (SUITE #37 / SUITE-W3E-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-175",
  "safeSku": "SW-175",
  "title": "#175 — PROVADIA BUILT SOFTWARE #175 (SUITE #37 / SUITE-W3E-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "MEV_SANDWICH_OPTIMAL_FRONTRUN_PGA_175",
  "strata4": [
    "VICTIM SLIPPAGE BOUND",
    "GOLDEN-SECTION FRONTRUN",
    "BACKRUN PROFIT SPLIT",
    "MEV-BOOST DEFENSE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 27000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 11750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD target AMM pool TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD victim swap input",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "victimSlippageCapBps",
      "label": "Victim max slippage tolerance",
      "def": 50,
      "min": 5,
      "max": 500,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "poolFeeBps",
      "label": "Tight institutional fee tier",
      "def": 1.5,
      "min": 0.2,
      "max": 100,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "builderTipPct",
      "label": "MEV-Boost validator share",
      "def": 88,
      "min": 10,
      "max": 99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "gasBundleUsd",
      "label": "L2/batch 2-tx bundle gas",
      "def": 0.35,
      "min": 0.05,
      "max": 200,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalFrontrunUsd": "USD",
    "victimValueExtractedUsd": "USD",
    "validatorBuilderTipUsd": "USD",
    "deterrentSlippageCapBps": "bps"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 27000000,
      "swapInputUsd": 11750
    },
    {
      "poolLiquidityUsd": 36450000,
      "swapInputUsd": 9400
    },
    {
      "poolLiquidityUsd": 18900000,
      "swapInputUsd": 17625
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.4) return 'victim trade exceeds 40% of pool depth';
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
    const x0 = v.poolLiquidityUsd * 0.5;
    const y0 = v.poolLiquidityUsd * 0.5;
    const f = v.poolFeeBps / 10000;
    const g = 1 - f;
    const dxV = v.swapInputUsd;
    const k = x0 * y0;
    const outFn = (bx, by, dx) => by - k / (bx + dx * g);
    const cleanOutV = outFn(x0, y0, dxV);
    const minOutV = cleanOutV * (1 - v.victimSlippageCapBps / 10000);
    const simSandwich = (dxF) => {
      const dyF = outFn(x0, y0, dxF);
      const x1 = x0 + dxF * g, y1 = y0 - dyF;
      const dyV = outFn(x1, y1, dxV);
      const x2 = x1 + dxV * g, y2 = y1 - dyV;
      const dxBack = x2 - k / (y2 + dyF * g);
      return { dyF, x1, y1, dyV, gross: dxBack - dxF };
    };
    let lo = 0, hi = x0 * 0.35;
    for (let i = 0; i < 60; i++) {
      const mid = 0.5 * (lo + hi);
      if (simSandwich(mid).dyV >= minOutV) lo = mid; else hi = mid;
    }
    const maxDxF = lo;
    const phi = (Math.sqrt(5) - 1) / 2;
    let a = 0, b = maxDxF;
    for (let i = 0; i < 56; i++) {
      const c = b - phi * (b - a), d = a + phi * (b - a);
      if (simSandwich(c).gross < simSandwich(d).gross) a = c; else b = d;
    }
    const optDxF = 0.5 * (a + b);
    const res = simSandwich(optDxF);
    const netProfitUsd = res.gross - v.gasBundleUsd;
    const builderTipUsd = Math.max(0, netProfitUsd) * (v.builderTipPct / 100);
    const searcherKeepUsd = Math.max(0, netProfitUsd) - builderTipUsd;
    const victimExtractedUsd = cleanOutV - res.dyV;
    const breakevenSlipBps = (v.gasBundleUsd / Math.max(1, dxV * 0.85)) * 10000;
    const poolPriceBumpBps = ((res.x1 / res.y1) - 1) * 10000;
    return {
      maxAllowedFrontrunUsd: r(maxDxF, 2),
      optimalFrontrunUsd: r(optDxF, 2),
      victimCleanOutUsd: r(cleanOutV, 4),
      victimSandwichedOutUsd: r(res.dyV, 4),
      victimValueExtractedUsd: r(victimExtractedUsd, 4),
      sandwichGrossProfitUsd: r(res.gross, 4),
      sandwichNetProfitUsd: r(netProfitUsd, 4),
      validatorBuilderTipUsd: r(builderTipUsd, 4),
      searcherMarginUsd: r(searcherKeepUsd, 4),
      frontrunSpotBumpBps: r(poolPriceBumpBps, 4),
      deterrentSlippageCapBps: r(breakevenSlipBps, 4),
      domainVerified: optDxF >= 0 && res.dyV >= minOutV * 0.99999 && victimExtractedUsd >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
