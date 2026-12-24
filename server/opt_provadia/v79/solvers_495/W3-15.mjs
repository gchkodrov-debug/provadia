// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-15 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: DUTCH_AUCTION_EXPONENTIAL_VRGDA_CLEARING
// Title: W3-15 — Non-Custodial Web3 Verification Blade #15
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-15",
  "safeSku": "W3-15",
  "title": "W3-15 — Non-Custodial Web3 Verification Blade #15",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "DUTCH_AUCTION_EXPONENTIAL_VRGDA_CLEARING",
  "strata4": [
    "DECAY CURVE & FLOOR GUARD",
    "LINEAR VS EXP SPREAD",
    "ELASTIC DEMAND CLEARING",
    "REVENUE-OPTIMAL PRICE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "startPriceUsd",
      "label": "Auction Start Price (USD)",
      "def": 1000
    },
    {
      "k": "elapsedMin",
      "label": "Elapsed Minutes",
      "def": 35
    }
  ],
  "inputConstraints": [
    {
      "k": "startPriceUsd",
      "type": "number",
      "min": 0.01,
      "max": 1000000000,
      "unit": "USD opening price",
      "integer": false
    },
    {
      "k": "elapsedMin",
      "type": "number",
      "min": 0,
      "max": 720,
      "unit": "minutes elapsed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "floorPctOfStart",
      "label": "Reserve floor price ratio",
      "def": 25,
      "min": 1,
      "max": 90,
      "unit": "%",
      "integer": false
    },
    {
      "k": "auctionDurationMin",
      "label": "Scheduled decay duration",
      "def": 120,
      "min": 10,
      "max": 1440,
      "unit": "min",
      "integer": false
    },
    {
      "k": "decayLambda",
      "label": "Exponential decay rate",
      "def": 3.2,
      "min": 0.2,
      "max": 10,
      "unit": "1/duration",
      "integer": false
    },
    {
      "k": "itemSupply",
      "label": "Auction edition size",
      "def": 100,
      "min": 1,
      "max": 100000,
      "unit": "items",
      "integer": true
    },
    {
      "k": "demandSensitivity",
      "label": "Demand decay vs normalized price",
      "def": 1.8,
      "min": 0.1,
      "max": 10,
      "unit": "elasticity",
      "integer": false
    }
  ],
  "outputUnits": {
    "currentClearingPriceUsd": "USD",
    "discountFromStartPct": "%",
    "decayProgressPct": "%",
    "projectedAuctionRevenueUsd": "USD"
  },
  "exampleInputs": [
    {
      "startPriceUsd": 1000,
      "elapsedMin": 35
    },
    {
      "startPriceUsd": 1350,
      "elapsedMin": 28
    },
    {
      "startPriceUsd": 700,
      "elapsedMin": 52.5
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
    const p0 = v.startPriceUsd, t = v.elapsedMin, dur = v.auctionDurationMin;
    const floor = p0 * (v.floorPctOfStart / 100);
    const lam = v.decayLambda;
    const frac = Math.min(1, t / dur);
    const priceAt = (u) => floor + (p0 - floor) * Math.exp(-lam * Math.min(1, u / dur));
    const price = priceAt(t);
    const linearPrice = p0 - (p0 - floor) * frac;
    const spreadUsd = linearPrice - price;
    const discountPct = ((p0 - price) / p0) * 100;
    const eps = 0.05;
    const decayUsdPerMin = (priceAt(t + eps) - price) / eps;
    const halfLifeMin = (Math.log(2) / lam) * dur;
    const target50Frac = Math.min(1, Math.max(0.01, (0.5 * p0 - floor) / (p0 - floor)));
    const timeTo50PctMin = target50Frac < 1 ? (-Math.log(target50Frac) / lam) * dur : dur;
    const normPrice = (price - floor) / (p0 - floor);
    const clearingFrac = Math.exp(-v.demandSensitivity * normPrice);
    const unitsCleared = Math.min(v.itemSupply, v.itemSupply * clearingFrac);
    const projectedRevUsd = unitsCleared * price;
    const optNorm = Math.min(1, Math.max(0, 1 / v.demandSensitivity - floor / (p0 - floor)));
    const optPriceUsd = floor + optNorm * (p0 - floor);
    return {
      currentClearingPriceUsd: r(price, 2),
      reserveFloorUsd: r(floor, 2),
      linearBenchmarkPriceUsd: r(linearPrice, 2),
      expVsLinearSpreadUsd: r(spreadUsd, 2),
      discountFromStartPct: r(discountPct, 2),
      instantDecayUsdPerMin: r(decayUsdPerMin, 4),
      elapsedHalfLives: r(t / halfLifeMin, 4),
      decayProgressPct: r(((p0 - price) / (p0 - floor)) * 100, 2),
      expectedClearingSharePct: r(clearingFrac * 100, 2),
      expectedUnitsCleared: r(unitsCleared, 2),
      projectedAuctionRevenueUsd: r(projectedRevUsd, 2),
      revenueOptimalPriceUsd: r(optPriceUsd, 2),
      remainingMinutes: r(Math.max(0, dur - t), 2),
      domainVerified: price >= floor * (1 - 1e-9) && price <= p0 && projectedRevUsd >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
