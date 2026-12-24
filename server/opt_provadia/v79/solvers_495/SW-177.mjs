// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-177 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: BANCOR_POLYNOMIAL_BONDING_CURVE_177
// Title: #177 — PROVADIA BUILT SOFTWARE #177 (SUITE #39 / SUITE-W3D1-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-177",
  "safeSku": "SW-177",
  "title": "#177 — PROVADIA BUILT SOFTWARE #177 (SUITE #39 / SUITE-W3D1-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 6999,
  "domainAlgorithm": "BANCOR_POLYNOMIAL_BONDING_CURVE_177",
  "strata4": [
    "POLYNOMIAL CURVE INTEGRAL",
    "EXACT MINT/BURN SPREAD",
    "CRR RESERVE LEVERAGE",
    "DEX GRADUATION PROGRESS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 29000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 12250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD bonding reserve collateral",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD mint deposit",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "curveDegreeN",
      "label": "Bonding curve slope exponent n",
      "def": 2,
      "min": 0.5,
      "max": 5,
      "unit": "exponent",
      "integer": false
    },
    {
      "k": "slopeCoeffM",
      "label": "Curve scaling coefficient m",
      "def": 1e-10,
      "min": 1e-18,
      "max": 1,
      "unit": "USD/tok^(n+1)",
      "integer": false
    },
    {
      "k": "burnTaxBps",
      "label": "Exit tribute / burn spread",
      "def": 150,
      "min": 10,
      "max": 1000,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "graduationMult",
      "label": "DEX migration threshold multiple",
      "def": 3.5,
      "min": 1.1,
      "max": 50,
      "unit": "x reserve",
      "integer": false
    }
  ],
  "outputUnits": {
    "curvePricePushBps": "bps",
    "impliedMarketCapUsd": "USD",
    "graduationProgressPct": "%"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 29000000,
      "swapInputUsd": 12250
    },
    {
      "poolLiquidityUsd": 39150000,
      "swapInputUsd": 9800
    },
    {
      "poolLiquidityUsd": 20300000,
      "swapInputUsd": 18375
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
    const n = v.curveDegreeN;
    const p1 = n + 1;
    const R0 = v.poolLiquidityUsd;
    const S0 = Math.pow((R0 * p1) / v.slopeCoeffM, 1 / p1);
    const spotBefore = v.slopeCoeffM * Math.pow(S0, n);
    const R1 = R0 + v.swapInputUsd;
    const S1 = Math.pow((R1 * p1) / v.slopeCoeffM, 1 / p1);
    const mintedTokens = S1 - S0;
    const spotAfter = v.slopeCoeffM * Math.pow(S1, n);
    const avgMintPrice = v.swapInputUsd / mintedTokens;
    const pricePushBps = ((spotAfter / spotBefore) - 1) * 10000;
    const exitTax = v.burnTaxBps / 10000;
    const R2 = v.slopeCoeffM * Math.pow(S1 - mintedTokens, p1) / p1;
    const instantBurnProceedsUsd = (R1 - R2) * (1 - exitTax);
    const roundTripCostUsd = v.swapInputUsd - instantBurnProceedsUsd;
    const mcapAfterUsd = S1 * spotAfter;
    const gradTargetUsd = R0 * v.graduationMult + 5e6;
    const gradProgressPct = Math.min(99.99, (R1 / gradTargetUsd) * 100);
    const marginalTokensPerUsd = 1 / spotAfter;
    const postMintReserveGrowthPct = ((R1 / R0) - 1) * 100;
    return {
      initialSupplyTokens: sig(S0, 7),
      tokensMinted: sig(mintedTokens, 7),
      spotPriceBeforeUsd: sig(spotBefore, 6),
      spotPriceAfterUsd: sig(spotAfter, 6),
      avgMintPriceUsd: sig(avgMintPrice, 6),
      avgToSpotPremiumBps: r(((avgMintPrice / spotBefore) - 1) * 10000, 4),
      curvePricePushBps: r(pricePushBps, 4),
      instantBurnProceedsUsd: r(instantBurnProceedsUsd, 4),
      roundTripTributeUsd: r(roundTripCostUsd, 4),
      impliedMarketCapUsd: r(mcapAfterUsd, 2),
      graduationProgressPct: r(gradProgressPct, 4),
      marginalTokensPerUsd: sig(marginalTokensPerUsd, 6),
      reserveGrowthPct: r(postMintReserveGrowthPct, 5),
      domainVerified: mintedTokens > 0 && spotAfter > spotBefore && instantBurnProceedsUsd < v.swapInputUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
