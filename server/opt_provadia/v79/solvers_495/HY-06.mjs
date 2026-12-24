// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-06 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: MULTI_PLATFORM_RPM_HHI_PAYOUT
// Title: HY-06 — Hyper-Creator Deterministic Blade #06
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-06",
  "safeSku": "HY-06",
  "title": "HY-06 — Hyper-Creator Deterministic Blade #06",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "MULTI_PLATFORM_RPM_HHI_PAYOUT",
  "strata4": [
    "GEO & MID-ROLL WEIGHTING",
    "PLATFORM SHARE SPLIT",
    "STREAM HHI CONCENTRATION",
    "PARITY & RUN-RATE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "longFormViews",
      "label": "Long-Form Views",
      "def": 120000
    },
    {
      "k": "shortFormViews",
      "label": "Short-Form Views",
      "def": 650000
    }
  ],
  "inputConstraints": [
    {
      "k": "longFormViews",
      "type": "number",
      "min": 0,
      "max": 1000000000,
      "unit": "views/mo",
      "integer": true
    },
    {
      "k": "shortFormViews",
      "type": "number",
      "min": 0,
      "max": 5000000000,
      "unit": "views/mo",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "longFormRpmUsd",
      "label": "Base long-form RPM",
      "def": 9.4,
      "min": 0.5,
      "max": 60,
      "unit": "USD/1k",
      "integer": false
    },
    {
      "k": "shortFormRpmUsd",
      "label": "Base short-form RPM",
      "def": 0.14,
      "min": 0.01,
      "max": 2.5,
      "unit": "USD/1k",
      "integer": false
    },
    {
      "k": "midRollDensity",
      "label": "Mid-roll ad slots",
      "def": 2,
      "min": 0,
      "max": 6,
      "unit": "ads/video",
      "integer": false
    },
    {
      "k": "geoTier1Pct",
      "label": "Tier-1 geo audience share",
      "def": 58,
      "min": 5,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "creatorSharePct",
      "label": "Creator net rev share",
      "def": 55,
      "min": 25,
      "max": 90,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalCreatorPayoutUsd": "USD/mo",
    "blendedNetRpmUsd": "USD/1k",
    "annualizedCreatorUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "longFormViews": 120000,
      "shortFormViews": 650000
    },
    {
      "longFormViews": 162000,
      "shortFormViews": 520000
    },
    {
      "longFormViews": 84000,
      "shortFormViews": 975000
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.longFormViews + v.shortFormViews < 100) return 'combined views must be at least 100';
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
    const geoMult = 0.45 + 0.95 * (v.geoTier1Pct / 100);
    const midRollLift = 1 + 0.28 * Math.log1p(v.midRollDensity);
    const effLongRpm = v.longFormRpmUsd * geoMult * midRollLift;
    const effShortRpm = v.shortFormRpmUsd * (0.6 + 0.65 * (v.geoTier1Pct / 100));
    const grossLong = (v.longFormViews / 1000) * effLongRpm;
    const grossShort = (v.shortFormViews / 1000) * effShortRpm;
    const grossTotal = grossLong + grossShort;
    const creatorShare = v.creatorSharePct / 100;
    const payoutLong = grossLong * creatorShare;
    const payoutShort = grossShort * (creatorShare * 0.82);
    const netPayout = payoutLong + payoutShort;
    const totalViews = v.longFormViews + v.shortFormViews;
    const blendedRpm = netPayout / (totalViews / 1000);
    const sLong = grossTotal > 0 ? grossLong / grossTotal : 0;
    const sShort = grossTotal > 0 ? grossShort / grossTotal : 0;
    const hhi = (sLong * sLong + sShort * sShort) * 10000;
    const shortSharePct = (v.shortFormViews / totalViews) * 100;
    const shift10PctGainUsd = (v.shortFormViews * 0.10 / 1000) * (effLongRpm * creatorShare - effShortRpm * creatorShare * 0.82);
    return {
      totalViews,
      longFormGrossAdUsd: r(grossLong, 2),
      shortFormGrossAdUsd: r(grossShort, 2),
      grossAdSpendUsd: r(grossTotal, 2),
      longFormPayoutUsd: r(payoutLong, 2),
      shortFormPayoutUsd: r(payoutShort, 2),
      totalCreatorPayoutUsd: r(netPayout, 2),
      blendedNetRpmUsd: r(blendedRpm, 4),
      longFormRevSharePct: r(sLong * 100, 2),
      shortFormViewSharePct: r(shortSharePct, 2),
      revenueConcentrationHhi: r(hhi, 1),
      annualizedCreatorUsd: r(netPayout * 12, 2),
      payoutGain10PctShortToLongUsd: r(shift10PctGainUsd, 2),
      domainVerified: netPayout >= 0 && grossTotal >= netPayout && hhi <= 10000
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
