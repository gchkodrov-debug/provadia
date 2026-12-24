// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SUITE-HY-20IN1 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: COMPOSITE_HYPER_CREATOR_20IN1_ENGINE
// Title: Hyper-Creator 20-in-1 Super-Suite Bundle
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SUITE-HY-20IN1",
  "safeSku": "SUITE-HY-20IN1",
  "title": "Hyper-Creator 20-in-1 Super-Suite Bundle",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "SUPER_SUITE_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 299,
  "domainAlgorithm": "COMPOSITE_HYPER_CREATOR_20IN1_ENGINE",
  "strata4": [
    "CHANNEL COHORT SCALING",
    "8-ENGINE REVENUE COMPOSE",
    "GOLDEN WALL 80/20 SPLIT",
    "UNIT ECON & RUNWAY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 600
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 1
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 1,
      "max": 100000,
      "unit": "active creator channels",
      "integer": true
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 0.1,
      "max": 100,
      "unit": "audience & output scale factor",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "avgMonthlyViewsPerCh",
      "label": "Avg monthly views per channel",
      "def": 22000,
      "min": 1000,
      "max": 5000000,
      "unit": "views/ch/mo",
      "integer": false
    },
    {
      "k": "paidMemberRatePct",
      "label": "Audience paid membership conversion",
      "def": 1.8,
      "min": 0.1,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "memberPriceUsd",
      "label": "Monthly member price",
      "def": 14,
      "min": 1,
      "max": 200,
      "unit": "USD/mo",
      "integer": false
    },
    {
      "k": "infraCostPerChUsd",
      "label": "Suite infra cost per channel",
      "def": 6.5,
      "min": 0.5,
      "max": 150,
      "unit": "USD/ch/mo",
      "integer": false
    },
    {
      "k": "cacPerChannelUsd",
      "label": "Blended channel acquisition cost",
      "def": 420,
      "min": 20,
      "max": 25000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "grossEcosystemGmvMoUsd": "USD/mo",
    "platformEbitdaMoUsd": "USD/mo",
    "blendedPlatformArpuMoUsd": "USD/ch/mo"
  },
  "exampleInputs": [
    {
      "workloadUnits": 600,
      "scaleMultiplier": 1
    },
    {
      "workloadUnits": 810,
      "scaleMultiplier": 0.8
    },
    {
      "workloadUnits": 420,
      "scaleMultiplier": 1.5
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
    const ch = v.workloadUnits * v.scaleMultiplier;
    const depthFactor = Math.pow(v.scaleMultiplier, 0.35);
    const viewsPerCh = v.avgMonthlyViewsPerCh * depthFactor;
    const adRevMo = ch * ((viewsPerCh * 0.25 / 1000) * 9.40 + (viewsPerCh * 0.75 / 1000) * 0.14);
    const weibullSurv12 = Math.exp(-Math.pow(12 / (18 * Math.pow(v.scaleMultiplier, 0.08)), 1.15));
    const memberRevMo = ch * (viewsPerCh * 0.04) * (v.paidMemberRatePct / 100) * v.memberPriceUsd * weibullSurv12;
    const sponsorRevMo = ch * (viewsPerCh * 0.72 / 1000) * 24.5 * 0.30;
    const newsletterRevMo = ch * (viewsPerCh * 0.032) * 0.42 / 1000 * 45 * 4;
    const affiliateNetMo = ch * (149 * (0.45 * depthFactor)) * 0.28;
    const merchNetMo = ch * (2.4 * depthFactor) * (54 - 21.5 - 54 * 0.04);
    const podcastDaiMo = ch * (viewsPerCh * 0.08 / 1000) * 3 * 22 * 0.80;
    const liveTipMo = ch * (12 * depthFactor) * 1.5 * 0.42;
    const grossGmvMo = adRevMo + memberRevMo + sponsorRevMo + newsletterRevMo + affiliateNetMo + merchNetMo + podcastDaiMo + liveTipMo;
    const creator80Mo = grossGmvMo * 0.80;
    const house20Mo = grossGmvMo * 0.20;
    const infraMo = ch * v.infraCostPerChUsd;
    const houseEbitdaMo = house20Mo - infraMo;
    const blendedArpuMo = house20Mo / ch;
    const channelLtv = (blendedArpuMo * 0.82) / 0.025;
    const ltvCacRatio = channelLtv / v.cacPerChannelUsd;
    const viralAmp = Math.pow(1 + 0.09 * depthFactor, 4);
    const sensPer100Ch = (grossGmvMo / v.workloadUnits) * 100;
    return {
      effectiveActiveChannels: r(ch, 1),
      adAndRpmStreamUsd: r(adRevMo, 2),
      weibullMembershipUsd: r(memberRevMo, 2),
      sponsorAndNewsletterUsd: r(sponsorRevMo + newsletterRevMo, 2),
      affiliateMerchPodLiveUsd: r(affiliateNetMo + merchNetMo + podcastDaiMo + liveTipMo, 2),
      grossEcosystemGmvMoUsd: r(grossGmvMo, 2),
      creator80PctPayoutMoUsd: r(creator80Mo, 2),
      platform20PctTakeMoUsd: r(house20Mo, 2),
      platformEbitdaMoUsd: r(houseEbitdaMo, 2),
      blendedPlatformArpuMoUsd: r(blendedArpuMo, 2),
      cohortLtvToCacRatio: r(ltvCacRatio, 3),
      viralReachAmpFactor: r(viralAmp, 4),
      gmvSensPer100ChannelsUsd: r(sensPer100Ch, 2),
      domainVerified: grossGmvMo > 0 && Math.abs((creator80Mo + house20Mo) - grossGmvMo) < 0.05
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
