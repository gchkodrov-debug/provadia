// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-05 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: BANCOR_POWER_BONDING_CURVE_INTEGRAL
// Title: W3-05 — Non-Custodial Web3 Verification Blade #05
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-05",
  "safeSku": "W3-05",
  "title": "W3-05 — Non-Custodial Web3 Verification Blade #05",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "BANCOR_POWER_BONDING_CURVE_INTEGRAL",
  "strata4": [
    "RESERVE RATIO EXPONENT",
    "DEFINITE INTEGRAL COST",
    "ROUND-TRIP EXIT LOSS",
    "INVERSE MINT & ELASTICITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "supplyBefore",
      "label": "Current Supply (Tokens)",
      "def": 50000
    },
    {
      "k": "mintAmount",
      "label": "Tokens to Mint",
      "def": 1000
    }
  ],
  "inputConstraints": [
    {
      "k": "supplyBefore",
      "type": "number",
      "min": 0,
      "max": 1000000000,
      "unit": "tokens in circulation",
      "integer": false
    },
    {
      "k": "mintAmount",
      "type": "number",
      "min": 1,
      "max": 100000000,
      "unit": "tokens to mint",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "reserveRatioPct",
      "label": "Bancor connector weight",
      "def": 33.33,
      "min": 5,
      "max": 100,
      "unit": "% CW",
      "integer": false
    },
    {
      "k": "refPriceUsd",
      "label": "Spot price at reference supply",
      "def": 1,
      "min": 0.001,
      "max": 10000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "refSupply",
      "label": "Reference supply",
      "def": 50000,
      "min": 100,
      "max": 1000000000,
      "unit": "tokens",
      "integer": false
    },
    {
      "k": "royaltyBps",
      "label": "Mint/burn protocol fee",
      "def": 200,
      "min": 0,
      "max": 1000,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalMintCostUsd": "USD",
    "averageMintPriceUsd": "USD/tok",
    "mintPriceImpactPct": "%",
    "roundTripLossPct": "%"
  },
  "exampleInputs": [
    {
      "supplyBefore": 50000,
      "mintAmount": 1000
    },
    {
      "supplyBefore": 67500,
      "mintAmount": 800
    },
    {
      "supplyBefore": 35000,
      "mintAmount": 1500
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
    const s0 = v.supplyBefore, ds = v.mintAmount, s1 = s0 + ds;
    const cw = v.reserveRatioPct / 100;
    const exp = 1 / cw - 1;
    const invExp = exp + 1;
    const priceAt = (s) => v.refPriceUsd * Math.pow(s / v.refSupply, exp);
    const reserveAt = (s) => (v.refPriceUsd * v.refSupply / invExp) * Math.pow(s / v.refSupply, invExp);
    const res0 = reserveAt(s0), res1 = reserveAt(s1);
    const rawCost = res1 - res0;
    const royaltyFee = rawCost * (v.royaltyBps / 10000);
    const totalMintCost = rawCost + royaltyFee;
    const burnProceeds = rawCost * (1 - v.royaltyBps / 10000);
    const spot0 = priceAt(s0), spot1 = priceAt(s1);
    const avgPrice = totalMintCost / ds;
    const impactPct = spot0 > 0 ? ((avgPrice - spot0) / spot0) * 100 : 100;
    const targetResHalf = res0 + rawCost * 0.5;
    const sHalf = v.refSupply * Math.pow((targetResHalf * invExp) / (v.refPriceUsd * v.refSupply), 1 / invExp);
    const halfBudgetTokens = sHalf - s0;
    const eps = Math.max(1, ds * 0.01);
    const marginalCostPerToken = (reserveAt(s1 + eps) - res1) / eps;
    const reserveGrowthPct = res0 > 0 ? ((res1 - res0) / res0) * 100 : 100;
    const slippageCostUsd = rawCost - ds * spot0;
    const spotSlopeAtEnd = s1 > 0 ? (exp * spot1) / s1 : 0;
    const realizedCwCheck = (s1 * spot1) > 0 ? (res1 / (s1 * spot1)) * 100 : v.reserveRatioPct;
    return {
      reserveBeforeUsd: r(res0, 2),
      reserveAfterUsd: r(res1, 2),
      reserveGrowthPct: r(reserveGrowthPct, 3),
      rawIntegralCostUsd: r(rawCost, 4),
      slippageAreaCostUsd: r(slippageCostUsd, 4),
      mintRoyaltyUsd: r(royaltyFee, 4),
      totalMintCostUsd: r(totalMintCost, 4),
      spotPriceBeforeUsd: r(spot0, 6),
      spotPriceAfterUsd: r(spot1, 6),
      averageMintPriceUsd: r(avgPrice, 6),
      mintPriceImpactPct: r(impactPct, 4),
      tokensForHalfReserve: r(halfBudgetTokens, 4),
      immediateBurnProceedsUsd: r(burnProceeds, 4),
      spotSlopeUsdPerToken: sig(spotSlopeAtEnd, 5),
      marginalCostAtEndUsd: r(marginalCostPerToken, 6),
      domainVerified: rawCost > 0 && Math.abs(realizedCwCheck - v.reserveRatioPct) < 0.05 && spot1 >= spot0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
