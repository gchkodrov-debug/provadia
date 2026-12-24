// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-04 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: SPONSORSHIP_VIEWABLE_CPM_RATECARD
// Title: HY-04 — Hyper-Creator Deterministic Blade #04
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-04",
  "safeSku": "HY-04",
  "title": "HY-04 — Hyper-Creator Deterministic Blade #04",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "SPONSORSHIP_VIEWABLE_CPM_RATECARD",
  "strata4": [
    "VIEWABILITY FILTER",
    "CONCAVE ENGAGEMENT LIFT",
    "EXCLUSIVITY & AGENCY SPLIT",
    "RATE CARD SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "avgViews",
      "label": "Average 30-Day Views",
      "def": 85000
    },
    {
      "k": "targetCpmUsd",
      "label": "Sponsor Target CPM (USD)",
      "def": 32
    }
  ],
  "inputConstraints": [
    {
      "k": "avgViews",
      "type": "number",
      "min": 100,
      "max": 50000000,
      "unit": "views",
      "integer": true
    },
    {
      "k": "targetCpmUsd",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "USD/1k views",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "engagementPct",
      "label": "Verified engagement rate",
      "def": 6.5,
      "min": 0.2,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "viewabilityPct",
      "label": "MRC viewable share",
      "def": 72,
      "min": 20,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "adSkipRatePct",
      "label": "Mid-roll ad skip rate",
      "def": 28,
      "min": 0,
      "max": 85,
      "unit": "%",
      "integer": false
    },
    {
      "k": "agencyFeePct",
      "label": "Talent agency commission",
      "def": 15,
      "min": 0,
      "max": 35,
      "unit": "%",
      "integer": false
    },
    {
      "k": "exclusivityDays",
      "label": "Category exclusivity window",
      "def": 30,
      "min": 0,
      "max": 180,
      "unit": "days",
      "integer": true
    }
  ],
  "outputUnits": {
    "recommendedSponsorFeeUsd": "USD",
    "netCreatorTakeHomeUsd": "USD",
    "impliedCostPerEngagementUsd": "USD/eng"
  },
  "exampleInputs": [
    {
      "avgViews": 85000,
      "targetCpmUsd": 32
    },
    {
      "avgViews": 114750,
      "targetCpmUsd": 25.6
    },
    {
      "avgViews": 59500,
      "targetCpmUsd": 48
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
    const retentionFactor = 1 - (v.adSkipRatePct / 100) * 0.35;
    const viewableViews = v.avgViews * (v.viewabilityPct / 100) * retentionFactor;
    const engMult = 1 + 0.14 * Math.log1p(v.engagementPct / 1.5);
    const exclPremium = 1 + (v.exclusivityDays / 90) * 0.22;
    const grossCpm = v.targetCpmUsd * engMult * exclPremium;
    const rateFeeUsd = (viewableViews / 1000) * grossCpm;
    const floorUsd = rateFeeUsd * 0.82;
    const ceilingUsd = rateFeeUsd * 1.24;
    const agencyUsd = rateFeeUsd * (v.agencyFeePct / 100);
    const netCreatorUsd = rateFeeUsd - agencyUsd;
    const totalEngagements = Math.max(1, v.avgViews * (v.engagementPct / 100));
    const cpeUsd = rateFeeUsd / totalEngagements;
    const pack4DiscountUsd = rateFeeUsd * 4 * 0.92;
    const effectiveAllViewsCpm = rateFeeUsd / (v.avgViews / 1000);
    const sensPer1k = (rateFeeUsd / v.avgViews) * 1000;
    return {
      verifiedViewableViews: Math.round(viewableViews),
      engagementPremiumUsd: r((viewableViews / 1000) * v.targetCpmUsd * (engMult - 1), 2),
      exclusivityPremiumUsd: r((viewableViews / 1000) * v.targetCpmUsd * engMult * (exclPremium - 1), 2),
      effectiveViewableCpmUsd: r(grossCpm, 2),
      allViewsBlendedCpmUsd: r(effectiveAllViewsCpm, 2),
      recommendedSponsorFeeUsd: r(rateFeeUsd, 2),
      floorProtectedFeeUsd: r(floorUsd, 2),
      ceilingAnchorFeeUsd: r(ceilingUsd, 2),
      agencyCommissionUsd: r(agencyUsd, 2),
      netCreatorTakeHomeUsd: r(netCreatorUsd, 2),
      impliedCostPerEngagementUsd: r(cpeUsd, 4),
      fourEpisodePackUsd: r(pack4DiscountUsd, 2),
      feeSensitivityPer1kViewsUsd: r(sensPer1k, 3),
      domainVerified: rateFeeUsd > 0 && viewableViews <= v.avgViews && netCreatorUsd >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
