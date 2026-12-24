// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-197 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: POWER_PERP_SQUEETH_CONVEXITY_197
// Title: #197 — PROVADIA BUILT SOFTWARE #197 (SUITE #59 / SUITE-W3H2-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-197",
  "safeSku": "SW-197",
  "title": "#197 — PROVADIA BUILT SOFTWARE #197 (SUITE #59 / SUITE-W3H2-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "POWER_PERP_SQUEETH_CONVEXITY_197",
  "strata4": [
    "VARIANCE-NORMALIZED PRICE",
    "CONTINUOUS IN-KIND FUNDING",
    "DELTA/GAMMA REPLICATION",
    "CONVEX PAYOFF VS SHOCK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 49000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 17250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD Squeeth vault collateral",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD long power-perp notional",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "powerP",
      "label": "Power perpetual exponent p",
      "def": 2,
      "min": 1.5,
      "max": 4,
      "unit": "exponent",
      "integer": false
    },
    {
      "k": "impliedVolPct",
      "label": "Implied annualized volatility",
      "def": 68,
      "min": 10,
      "max": 220,
      "unit": "%",
      "integer": false
    },
    {
      "k": "normPeriodDays",
      "label": "Funding normalization period",
      "def": 17.5,
      "min": 1,
      "max": 90,
      "unit": "days",
      "integer": false
    },
    {
      "k": "shockPct",
      "label": "Underlying stress move %",
      "def": 18,
      "min": 2,
      "max": 60,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "dailyFundingBps": "bps/d",
    "convexityAlphaUsd": "USD",
    "vaultCollatRatioPct": "%"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 49000000,
      "swapInputUsd": 17250
    },
    {
      "poolLiquidityUsd": 66150000,
      "swapInputUsd": 13800
    },
    {
      "poolLiquidityUsd": 34300000,
      "swapInputUsd": 25875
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
    const p = v.powerP;
    const rel = v.swapInputUsd / v.poolLiquidityUsd;
    const effSigma = (v.impliedVolPct / 100) * (1 + 0.35 * Math.sqrt(rel));
    const T = v.normPeriodDays / 365;
    const normPriceFactor = Math.exp(0.5 * p * (p - 1) * effSigma * effSigma * T);
    const dailyFundingRate = (Math.exp(effSigma * effSigma * (1 / 365) * 0.5 * p * (p - 1)) - 1);
    const dailyFundingUsd = v.swapInputUsd * dailyFundingRate;
    const deltaUsdPer1Pct = v.swapInputUsd * p * 0.01;
    const gammaUsdPer1Pct2 = v.swapInputUsd * p * (p - 1) * 0.0001;
    const ds = v.shockPct / 100;
    const powerGainUsd = v.swapInputUsd * (Math.pow(1 + ds, p) - 1);
    const linearHedgeUsd = v.swapInputUsd * p * ds;
    const pureConvexityUsd = powerGainUsd - linearHedgeUsd;
    const lpGammaNeutralErrorPct = (Math.abs(pureConvexityUsd) / v.poolLiquidityUsd) * 100;
    const collateralRatioPct = (v.poolLiquidityUsd / (v.swapInputUsd * normPriceFactor)) * 100;
    return {
      effectiveImpliedVolPct: r(effSigma * 100, 4),
      normPriceMultiplier: r(normPriceFactor, 6),
      dailyFundingBps: r(dailyFundingRate * 10000, 4),
      dailyFundingCostUsd: r(dailyFundingUsd, 4),
      deltaPer1PctMoveUsd: r(deltaUsdPer1Pct, 3),
      gammaPer1PctSqUsd: r(gammaUsdPer1Pct2, 4),
      shockPowerPayoffUsd: r(powerGainUsd, 2),
      convexityAlphaUsd: r(pureConvexityUsd, 2),
      vaultCollatRatioPct: r(collateralRatioPct, 2),
      gammaHedgeErrorPct: r(lpGammaNeutralErrorPct, 6),
      domainVerified: normPriceFactor > 1 && pureConvexityUsd > 0 && collateralRatioPct > 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
