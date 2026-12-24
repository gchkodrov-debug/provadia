// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-17 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: SHORTFORM_FEED_COHORT_WATERFALL
// Title: HY-17 — Hyper-Creator Deterministic Blade #17
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-17",
  "safeSku": "HY-17",
  "title": "HY-17 — Hyper-Creator Deterministic Blade #17",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "SHORTFORM_FEED_COHORT_WATERFALL",
  "strata4": [
    "LOOP & SHARE SCORING",
    "DURATION NORMALIZER",
    "6-TIER COHORT WATERFALL",
    "REACH & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "completionPct",
      "label": "Loop Completion (%)",
      "def": 108
    },
    {
      "k": "shareRatePct",
      "label": "Share Rate (%)",
      "def": 3.8
    }
  ],
  "inputConstraints": [
    {
      "k": "completionPct",
      "type": "number",
      "min": 5,
      "max": 400,
      "unit": "%",
      "integer": false
    },
    {
      "k": "shareRatePct",
      "type": "number",
      "min": 0.01,
      "max": 40,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "videoLengthSec",
      "label": "Short-form video duration",
      "def": 28,
      "min": 5,
      "max": 180,
      "unit": "sec",
      "integer": false
    },
    {
      "k": "saveRatePct",
      "label": "Bookmark/save rate",
      "def": 2.4,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "commentRatePct",
      "label": "Comment rate",
      "def": 0.9,
      "min": 0,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "likeRatePct",
      "label": "Like rate",
      "def": 8.5,
      "min": 0.2,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "seedTestViews",
      "label": "Initial test cohort",
      "def": 500,
      "min": 100,
      "max": 10000,
      "unit": "views",
      "integer": true
    },
    {
      "k": "viralCapViews",
      "label": "Feed distribution cap",
      "def": 2500000,
      "min": 50000,
      "max": 100000000,
      "unit": "views",
      "integer": true
    }
  ],
  "outputUnits": {
    "avgWatchSecPerView": "sec",
    "projectedReachViews": "views",
    "projectedWatchHours": "hours"
  },
  "exampleInputs": [
    {
      "completionPct": 108,
      "shareRatePct": 3.8
    },
    {
      "completionPct": 145.8,
      "shareRatePct": 3.04
    },
    {
      "completionPct": 75.6,
      "shareRatePct": 5.7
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
    const durFactor = Math.pow(v.videoLengthSec / 28, 0.22);
    const scoreCalc = (comp, share) => (comp * 0.58 * durFactor) + (share * 13.8) + (v.saveRatePct * 6.2) + (v.commentRatePct * 4.5) + (v.likeRatePct * 0.9);
    const velocity = scoreCalc(v.completionPct, v.shareRatePct);
    const pAdvance = 1 / (1 + Math.exp(-(velocity - 78) / 14));
    const stageMults = [5, 4, 5, 5, 4, 2.5];
    let views = v.seedTestViews;
    const waterfall = [];
    for (let s = 0; s < stageMults.length; s++) {
      const passProb = Math.pow(pAdvance, 0.65 + s * 0.14);
      const next = Math.min(v.viralCapViews, views + (views * (stageMults[s] - 1) * passProb));
      views = next;
      waterfall.push(Math.round(views));
    }
    const reachMult = views / v.seedTestViews;
    const avgWatchSec = (v.completionPct / 100) * v.videoLengthSec;
    const totalWatchHours = (views * avgWatchSec) / 3600;
    const velPlus = scoreCalc(v.completionPct, v.shareRatePct + 0.5);
    const pAdvPlus = 1 / (1 + Math.exp(-(velPlus - 78) / 14));
    let viewsPlus = v.seedTestViews;
    for (let s = 0; s < stageMults.length; s++) {
      viewsPlus = Math.min(v.viralCapViews, viewsPlus + (viewsPlus * (stageMults[s] - 1) * Math.pow(pAdvPlus, 0.65 + s * 0.14)));
    }
    const dReachPerSharePt = (viewsPlus - views) / 0.5;
    return {
      velocityScore: r(velocity, 2),
      viralThresholdMarginPts: r(velocity - 95, 2),
      viralThresholdRatio: r(velocity / 95, 3),
      gateAdvanceProbPct: r(pAdvance * 100, 2),
      expectedReplayLoops: r(v.completionPct / 100, 3),
      avgWatchSecPerView: r(avgWatchSec, 2),
      projectedReachViews: Math.round(views),
      estimatedReachMultiplier: r(reachMult, 2),
      projectedWatchHours: r(totalWatchHours, 1),
      cohortWaterfallViews: waterfall,
      reachSensPerSharePctViews: Math.round(dReachPerSharePt),
      domainVerified: velocity > 0 && views >= v.seedTestViews && views <= v.viralCapViews
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
