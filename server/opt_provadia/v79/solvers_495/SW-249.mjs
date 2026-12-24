// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-249 | Lane: LANE_19_MARITIME_HYDROSTATICS | Algorithm: STS_GANTRY_NONCROSSING_DP_MAKESPAN_249
// Title: #249 (SUITE-MARITIME-PORT-GANTRY-100) — SUITE-MARITIME-PORT-GANTRY-100 ($1B-$10B Ship-to-Shore Quay Gantry Crane Non-Crossing Interference & Berth Makespan Optimizer)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-249",
  "safeSku": "SW-249",
  "title": "#249 (SUITE-MARITIME-PORT-GANTRY-100) — SUITE-MARITIME-PORT-GANTRY-100 ($1B-$10B Ship-to-Shore Quay Gantry Crane Non-Crossing Interference & Berth Makespan Optimizer)",
  "lane": "LANE_19_MARITIME_HYDROSTATICS",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "STS_GANTRY_NONCROSSING_DP_MAKESPAN_249",
  "strata4": [
    "BAY DEMAND PROFILE",
    "NON-CROSSING PARTITION DP",
    "CRANE HEEL STABILITY COUPLE",
    "BERTH MAKESPAN & SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "bmM",
      "label": "Metacentric Radius BM (m)",
      "def": 6.1
    },
    {
      "k": "teuCount",
      "label": "Container Load (TEU)",
      "def": 16500
    }
  ],
  "inputConstraints": [
    {
      "k": "bmM",
      "type": "number",
      "min": 1.5,
      "max": 18,
      "unit": "m metacentric radius",
      "integer": false
    },
    {
      "k": "teuCount",
      "type": "number",
      "min": 500,
      "max": 28000,
      "unit": "TEU container moves",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "craneCount",
      "label": "Assigned quay gantry cranes",
      "def": 5,
      "min": 2,
      "max": 10,
      "unit": "cranes",
      "integer": true
    },
    {
      "k": "bayCount",
      "label": "Vessel cellular bays",
      "def": 20,
      "min": 8,
      "max": 30,
      "unit": "bays",
      "integer": true
    },
    {
      "k": "grossMovesPerHr",
      "label": "Base single-crane rate",
      "def": 32,
      "min": 15,
      "max": 50,
      "unit": "moves/h",
      "integer": false
    },
    {
      "k": "liftTeuRatio",
      "label": "Average TEU per gantry lift",
      "def": 1.65,
      "min": 1,
      "max": 2,
      "unit": "TEU/move",
      "integer": false
    },
    {
      "k": "demurrageUsdHr",
      "label": "Vessel berth demurrage rate",
      "def": 4800,
      "min": 1000,
      "max": 20000,
      "unit": "USD/h",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalMakespanHr": "h",
    "berthHoursSaved": "h",
    "demurrageSavedUsd": "USD",
    "craneLoadBalancePct": "%",
    "berthProductivityMph": "moves/h"
  },
  "exampleInputs": [
    {
      "bmM": 6.1,
      "teuCount": 16500
    },
    {
      "bmM": 8.235,
      "teuCount": 13200
    },
    {
      "bmM": 4.27,
      "teuCount": 24750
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
    const teu = v.teuCount, BM = v.bmM;
    const totalMoves = Math.ceil(teu / v.liftTeuRatio);
    const nBays = v.bayCount, nCranes = Math.min(v.craneCount, nBays);
    const rawW = Array.from({ length: nBays }, (_, i) => 0.55 + Math.sin((Math.PI * (i + 0.5)) / nBays));
    const sumW = rawW.reduce((a, b) => a + b, 0);
    const bayMoves = rawW.map((w) => Math.max(1, Math.round((totalMoves * w) / sumW)));
    const prefix = [0];
    for (let i = 0; i < nBays; i++) prefix.push(prefix[i] + bayMoves[i]);
    const dp = Array.from({ length: nCranes + 1 }, () => new Float64Array(nBays + 1).fill(Infinity));
    dp[0][0] = 0;
    for (let k = 1; k <= nCranes; k++) {
      for (let j = k; j <= nBays; j++) {
        for (let i = k - 1; i < j; i++) {
          const cost = Math.max(dp[k - 1][i], prefix[j] - prefix[i]);
          if (cost < dp[k][j]) dp[k][j] = cost;
        }
      }
    }
    const optMaxMoves = dp[nCranes][nBays];
    const step = Math.ceil(nBays / nCranes);
    let naiveMaxMoves = 0;
    for (let c = 0; c < nCranes; c++) {
      const s = c * step, e = Math.min(nBays, s + step);
      if (s < nBays) naiveMaxMoves = Math.max(naiveMaxMoves, prefix[e] - prefix[s]);
    }
    const dispT = teu * 11.8 + 18500 + 3.5 * teu;
    const nabla = dispT / 1.025;
    const L = 115 + 1.95 * Math.sqrt(teu);
    const B = Math.cbrt((12 * BM * nabla) / (0.81 * 0.81 * L));
    const T = nabla / (0.68 * L * B);
    const gmEst = Math.max(0.45, 0.53 * T + BM - (0.48 * T + 2.4 + 0.00009 * teu));
    const liftHeelDeg = (Math.atan((42 * (B * 0.55)) / (dispT * gmEst)) * 180) / Math.PI;
    const interferenceFactor = 1 + 0.025 * Math.max(0, nCranes - 2);
    const effRate = v.grossMovesPerHr / ((1 + 0.08 * liftHeelDeg) * interferenceFactor);
    const optMakespanHr = optMaxMoves / effRate;
    const naiveMakespanHr = naiveMaxMoves / effRate;
    const savedHr = Math.max(0, naiveMakespanHr - optMakespanHr);
    const balancePct = ((prefix[nBays] / nCranes) / optMaxMoves) * 100;
    const B2 = Math.cbrt((12 * (BM + 0.25) * nabla) / (0.81 * 0.81 * L));
    const T2 = nabla / (0.68 * L * B2);
    const gm2 = Math.max(0.45, 0.53 * T2 + BM + 0.25 - (0.48 * T2 + 2.4 + 0.00009 * teu));
    const h2 = (Math.atan((42 * (B2 * 0.55)) / (dispT * gm2)) * 180) / Math.PI;
    const dMakeDBM = ((optMaxMoves / (v.grossMovesPerHr / ((1 + 0.08 * h2) * interferenceFactor))) - optMakespanHr) / 0.25;
    return {
      totalCraneMoves: prefix[nBays],
      optimalMaxCraneMoves: optMaxMoves,
      naiveMaxCraneMoves: naiveMaxMoves,
      vesselGmEstM: r(gmEst, 3),
      singleLiftHeelDeg: r(liftHeelDeg, 4),
      effectiveCraneRateMph: r(effRate, 2),
      optimalMakespanHr: r(optMakespanHr, 2),
      naiveMakespanHr: r(naiveMakespanHr, 2),
      berthHoursSaved: r(savedHr, 3),
      demurrageSavedUsd: r(savedHr * v.demurrageUsdHr, 0),
      craneLoadBalancePct: r(balancePct, 2),
      berthProductivityMph: r(prefix[nBays] / optMakespanHr, 2),
      makespanSensHrPerBmM: r(dMakeDBM, 4),
      domainVerified: optMaxMoves <= naiveMaxMoves && optMakespanHr > 0 && balancePct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
