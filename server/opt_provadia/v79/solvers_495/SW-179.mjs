// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-179 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: CDP_STABILITY_POOL_LIQUITY_DECAY_179
// Title: #179 — PROVADIA BUILT SOFTWARE #179 (SUITE #41 / SUITE-W3D2-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-179",
  "safeSku": "SW-179",
  "title": "#179 — PROVADIA BUILT SOFTWARE #179 (SUITE #41 / SUITE-W3D2-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 8999,
  "domainAlgorithm": "CDP_STABILITY_POOL_LIQUITY_DECAY_179",
  "strata4": [
    "TROVE & SYSTEM CR",
    "RECOVERY MODE BUFFER",
    "BASE-RATE HALF-LIFE",
    "STABILITY POOL GAIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 31000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 12750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD total CDP collateral",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD stablecoin redemption",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "systemDebtRatioPct",
      "label": "Debt-to-collateral LTV %",
      "def": 54,
      "min": 10,
      "max": 85,
      "unit": "%",
      "integer": false
    },
    {
      "k": "mcrPct",
      "label": "Minimum collateral ratio",
      "def": 110,
      "min": 102,
      "max": 200,
      "unit": "%",
      "integer": false
    },
    {
      "k": "ccrPct",
      "label": "Critical recovery threshold",
      "def": 150,
      "min": 120,
      "max": 300,
      "unit": "%",
      "integer": false
    },
    {
      "k": "halfLifeMinutes",
      "label": "Base rate decay half-life",
      "def": 720,
      "min": 30,
      "max": 10080,
      "unit": "min",
      "integer": false
    },
    {
      "k": "minutesElapsed",
      "label": "Time since prior redemption",
      "def": 180,
      "min": 0,
      "max": 20000,
      "unit": "min",
      "integer": false
    }
  ],
  "outputUnits": {
    "systemCrAfterPct": "%",
    "redemptionFeeBps": "bps",
    "dropToMcrLiquidationPct": "%",
    "stabilityPoolSizeUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 31000000,
      "swapInputUsd": 12750
    },
    {
      "poolLiquidityUsd": 41850000,
      "swapInputUsd": 10200
    },
    {
      "poolLiquidityUsd": 21700000,
      "swapInputUsd": 19125
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.4) return 'redemption exceeds 40% of collateral pool';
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
    const debtUsd = v.poolLiquidityUsd * (v.systemDebtRatioPct / 100);
    const postDebtUsd = Math.max(1, debtUsd - v.swapInputUsd);
    const postCollUsd = v.poolLiquidityUsd - v.swapInputUsd * 0.995;
    const scrAfterPct = (postCollUsd / postDebtUsd) * 100;
    const mcrHeadroomUsd = postCollUsd - postDebtUsd * (v.mcrPct / 100);
    const recoveryFloorCollUsd = postDebtUsd * (v.ccrPct / 100);
    const decayFactor = Math.pow(0.5, v.minutesElapsed / v.halfLifeMinutes);
    const priorBaseRateBps = 52;
    const redeemedFrac = v.swapInputUsd / debtUsd;
    const baseRateBps = priorBaseRateBps * decayFactor + 50 * redeemedFrac * 100;
    const redeemFeeBps = Math.min(500, 50 + baseRateBps);
    const redeemFeeUsd = v.swapInputUsd * (redeemFeeBps / 10000);
    const dropToMcrPct = (1 - (v.mcrPct / scrAfterPct)) * 100;
    const dropToRecoveryPct = (1 - (v.ccrPct / scrAfterPct)) * 100;
    const stabilityPoolUsd = debtUsd * 0.62;
    const absorbedGainUsd = v.swapInputUsd * 0.1 * (1 - redeemFeeBps / 10000);
    const collDragPct = (v.swapInputUsd / stabilityPoolUsd) * 1.4;
    return {
      mcrHeadroomUsd: r(mcrHeadroomUsd, 2),
      recoveryFloorCollUsd: r(recoveryFloorCollUsd, 2),
      systemCrAfterPct: r(scrAfterPct, 4),
      postRedeemDebtUsd: r(postDebtUsd, 2),
      baseRateDecayedBps: r(baseRateBps, 4),
      redemptionFeeBps: r(redeemFeeBps, 4),
      redemptionFeeUsd: r(redeemFeeUsd, 4),
      dropToMcrLiquidationPct: r(dropToMcrPct, 4),
      dropToRecoveryModePct: r(dropToRecoveryPct, 4),
      stabilityPoolSizeUsd: r(stabilityPoolUsd, 2),
      liqAbsorptionGainUsd: r(absorbedGainUsd, 3),
      stabilityPoolCoverageX: r(stabilityPoolUsd / Math.max(1, v.swapInputUsd), 2),
      collateralDragBps: r(collDragPct * 100, 4),
      domainVerified: scrAfterPct > v.mcrPct && redeemFeeUsd > 0 && postDebtUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
