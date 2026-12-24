// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-205 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: VETOKEN_LOCK_DECAY_GAUGE_BRIBE_205
// Title: #205 — PROVADIA Software #205 (Suite #67 — SUITE-W3T1-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-205",
  "safeSku": "SW-205",
  "title": "#205 — PROVADIA Software #205 (Suite #67 — SUITE-W3T1-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 24999,
  "domainAlgorithm": "VETOKEN_LOCK_DECAY_GAUGE_BRIBE_205",
  "strata4": [
    "LINEAR VE-LOCK DECAY",
    "TIME-WEIGHTED VOTING POWER",
    "CRV-STYLE BOOST MULT",
    "GAUGE BRIBE EFFICIENCY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 57000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 19250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD gauge pool TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD locked veToken / bribe stake",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "lockWeeks",
      "label": "Vote-escrow lock duration",
      "def": 104,
      "min": 1,
      "max": 208,
      "unit": "weeks",
      "integer": true
    },
    {
      "k": "maxLockWeeks",
      "label": "Protocol max lock (4y=208w)",
      "def": 208,
      "min": 52,
      "max": 416,
      "unit": "weeks",
      "integer": true
    },
    {
      "k": "weeklyEmissionsUsd",
      "label": "Global weekly emissions",
      "def": 180000,
      "min": 1000,
      "max": 50000000,
      "unit": "USD/wk",
      "integer": false
    }
  ],
  "outputUnits": {
    "weeklyEmissionAllocUsd": "USD/wk",
    "gaugeWeightPct": "%",
    "boostedGaugeAprPct": "%"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 57000000,
      "swapInputUsd": 19250
    },
    {
      "poolLiquidityUsd": 76950000,
      "swapInputUsd": 15400
    },
    {
      "poolLiquidityUsd": 39900000,
      "swapInputUsd": 28875
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.lockWeeks > v.maxLockWeeks) return 'lockWeeks cannot exceed maxLockWeeks';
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
    const tFrac = v.lockWeeks / v.maxLockWeeks;
    const initialVeUsd = v.swapInputUsd * tFrac;
    const halfTimeVeUsd = initialVeUsd * 0.5;
    const totalVeGlobalUsd = v.poolLiquidityUsd * 0.42 + initialVeUsd;
    const gaugeWeightFrac = initialVeUsd / totalVeGlobalUsd;
    const weeklyGaugeEmissionUsd = v.weeklyEmissionsUsd * gaugeWeightFrac;
    const bribeCostUsd = v.swapInputUsd * 0.015;
    const bribeEfficiencyX = weeklyGaugeEmissionUsd / Math.max(1e-4, bribeCostUsd);
    const userLpShare = 0.0004;
    const boostRaw = 1.0 + 1.5 * Math.min(1, (gaugeWeightFrac / userLpShare) * 0.45);
    const effectiveBoostX = Math.max(1.0, Math.min(2.5, boostRaw));
    const baseGaugeAprPct = (weeklyGaugeEmissionUsd * 52 / v.poolLiquidityUsd) * 100;
    const boostedAprPct = baseGaugeAprPct * effectiveBoostX;
    const breakevenWeeks = v.maxLockWeeks * (bribeCostUsd / Math.max(1e-4, weeklyGaugeEmissionUsd / tFrac));
    return {
      initialVePowerUsd: r(initialVeUsd, 2),
      avgDecayVePowerUsd: r(halfTimeVeUsd, 2),
      gaugeWeightPct: r(gaugeWeightFrac * 100, 5),
      weeklyEmissionAllocUsd: r(weeklyGaugeEmissionUsd, 3),
      bribeCostUsd: r(bribeCostUsd, 3),
      bribeEfficiencyMultiple: r(bribeEfficiencyX, 4),
      effectiveLpBoostMult: r(effectiveBoostX, 4),
      baseGaugeAprPct: r(baseGaugeAprPct, 5),
      boostedGaugeAprPct: r(boostedAprPct, 5),
      breakevenLockWeeks: r(breakevenWeeks, 2),
      domainVerified: initialVeUsd > 0 && gaugeWeightFrac > 0 && gaugeWeightFrac < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
