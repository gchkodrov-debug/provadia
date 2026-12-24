// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-02 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: UNISWAP_V3_CLMM_POSITION_EFFICIENCY
// Title: W3-02 — Non-Custodial Web3 Verification Blade #02
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-02",
  "safeSku": "W3-02",
  "title": "W3-02 — Non-Custodial Web3 Verification Blade #02",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "UNISWAP_V3_CLMM_POSITION_EFFICIENCY",
  "strata4": [
    "SQRT-PRICE TICK CONVERSION",
    "ACTIVE RESERVE SOLVER",
    "FULL-RANGE EFFICIENCY RATIO",
    "FEE APR & BOUNDARY SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "priceLow",
      "label": "Lower Tick Price",
      "def": 0.8
    },
    {
      "k": "priceHigh",
      "label": "Upper Tick Price",
      "def": 1.25
    }
  ],
  "inputConstraints": [
    {
      "k": "priceLow",
      "type": "number",
      "min": 0.000001,
      "max": 1000000,
      "unit": "Y per X",
      "integer": false
    },
    {
      "k": "priceHigh",
      "type": "number",
      "min": 0.00001,
      "max": 10000000,
      "unit": "Y per X",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "spotPrice",
      "label": "Current spot price",
      "def": 1,
      "min": 0.00001,
      "max": 1000000,
      "unit": "Y per X",
      "integer": false
    },
    {
      "k": "depositUsd",
      "label": "Position deposit value",
      "def": 10000,
      "min": 10,
      "max": 1000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "tickSpacing",
      "label": "Pool tick spacing",
      "def": 60,
      "min": 1,
      "max": 2000,
      "unit": "ticks",
      "integer": true
    },
    {
      "k": "feeTierBps",
      "label": "Fee tier",
      "def": 30,
      "min": 1,
      "max": 1000,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "dailyVolToTvl",
      "label": "Pool volume/TVL turnover",
      "def": 0.75,
      "min": 0.01,
      "max": 50,
      "unit": "x/day",
      "integer": false
    }
  ],
  "outputUnits": {
    "activeRangeWidthPct": "%",
    "estimatedFeeAprPct": "%",
    "tokenXWeightPct": "%",
    "tokenYWeightPct": "%"
  },
  "exampleInputs": [
    {
      "priceLow": 0.8,
      "priceHigh": 1.25
    },
    {
      "priceLow": 0.9,
      "priceHigh": 1.15
    },
    {
      "priceLow": 0.55,
      "priceHigh": 1.9
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.priceHigh <= v.priceLow * 1.0001) return 'priceHigh must exceed priceLow by at least 0.01%';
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
    const pa = v.priceLow, pb = v.priceHigh, p0 = v.spotPrice;
    const sa = Math.sqrt(pa), sb = Math.sqrt(pb), s0 = Math.sqrt(p0);
    const sc = Math.min(sb, Math.max(sa, s0));
    const coeffX = (1 / sc - 1 / sb) * p0;
    const coeffY = sc - sa;
    const unitValue = coeffX + coeffY;
    if (unitValue <= 0) return { __invalid: 'degenerate tick range value' };
    const L = v.depositUsd / unitValue;
    const amtX = L * (1 / sc - 1 / sb);
    const amtY = L * (sc - sa);
    const lFull = v.depositUsd / (2 * s0);
    const effMult = L / lFull;
    const balancedEff = 1 / (1 - Math.pow(pa / pb, 0.25));
    const tickOf = (p) => Math.floor(Math.log(p) / Math.log(1.0001));
    const tLow = tickOf(pa), tHigh = tickOf(pb);
    const activeTicks = Math.max(1, tHigh - tLow);
    const initSlots = Math.max(1, Math.floor(activeTicks / v.tickSpacing) + 1);
    const rangeWidthPct = ((pb - pa) / ((pb + pa) / 2)) * 100;
    const virtualX = L / sc, virtualY = L * sc;
    const baseAprPct = v.dailyVolToTvl * (v.feeTierBps / 10000) * 365 * 100;
    const clmmAprPct = baseAprPct * effMult;
    const eps = (pb - pa) * 0.005;
    const sb2 = Math.sqrt(pb + eps), sc2 = Math.min(sb2, Math.max(sa, s0));
    const eff2 = (v.depositUsd / ((1 / sc2 - 1 / sb2) * p0 + (sc2 - sa))) / lFull;
    const dEffDHigh = (eff2 - effMult) / eps;
    return {
      liquidityL: r(L, 2),
      tokenXWeightPct: r((amtX * p0 / v.depositUsd) * 100, 2),
      tokenYWeightPct: r((amtY / v.depositUsd) * 100, 2),
      tokenXDeposited: r(amtX, 4),
      tokenYDeposited: r(amtY, 2),
      virtualReserveX: r(virtualX, 2),
      virtualReserveY: r(virtualY, 2),
      positionCapitalEfficiencyX: r(effMult, 4),
      balancedRangeEfficiencyX: r(balancedEff, 4),
      tickLower: tLow,
      tickUpper: tHigh,
      initializedTickSlots: initSlots,
      activeRangeWidthPct: r(rangeWidthPct, 2),
      estimatedFeeAprPct: r(clmmAprPct, 2),
      dEfficiencyPerUpperPrice: r(dEffDHigh, 4),
      domainVerified: pb > pa && L > lFull && effMult > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
