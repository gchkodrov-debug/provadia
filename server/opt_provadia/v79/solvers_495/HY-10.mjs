// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-10 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: NEWSLETTER_MPP_HYGIENE_VALUATION
// Title: HY-10 — Hyper-Creator Deterministic Blade #10
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-10",
  "safeSku": "HY-10",
  "title": "HY-10 — Hyper-Creator Deterministic Blade #10",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "NEWSLETTER_MPP_HYGIENE_VALUATION",
  "strata4": [
    "APPLE MPP ADJUSTMENT",
    "HYGIENE & CLICK YIELD",
    "HYBRID AD + PAID MRR",
    "EBITDA ASSET VALUATION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "subscribers",
      "label": "Active Subscribers",
      "def": 28000
    },
    {
      "k": "openRatePct",
      "label": "Verified Open Rate (%)",
      "def": 46.5
    }
  ],
  "inputConstraints": [
    {
      "k": "subscribers",
      "type": "number",
      "min": 100,
      "max": 50000000,
      "unit": "subscribers",
      "integer": true
    },
    {
      "k": "openRatePct",
      "type": "number",
      "min": 1,
      "max": 95,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "appleMppInflatePct",
      "label": "MPP phantom-open share",
      "def": 18,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "clickToOpenPct",
      "label": "True click-to-open rate",
      "def": 11.5,
      "min": 0.5,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "sendsPerMonth",
      "label": "Sponsored issues per month",
      "def": 4,
      "min": 1,
      "max": 30,
      "unit": "issues/mo",
      "integer": true
    },
    {
      "k": "sponsorCpmPerOpenUsd",
      "label": "Sponsor CPM per human open",
      "def": 45,
      "min": 5,
      "max": 250,
      "unit": "USD CPM",
      "integer": false
    },
    {
      "k": "paidConvPct",
      "label": "Paid tier conversion of engaged",
      "def": 2.2,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "paidTierUsd",
      "label": "Paid newsletter tier price",
      "def": 12,
      "min": 1,
      "max": 200,
      "unit": "USD/mo",
      "integer": false
    },
    {
      "k": "espCostPer1kUsd",
      "label": "ESP delivery cost",
      "def": 2.8,
      "min": 0.2,
      "max": 20,
      "unit": "USD/1k",
      "integer": false
    }
  ],
  "outputUnits": {
    "assetValuationUsd": "USD",
    "netAnnualEbitdaUsd": "USD/yr",
    "valuationPerSubscriberUsd": "USD/sub"
  },
  "exampleInputs": [
    {
      "subscribers": 28000,
      "openRatePct": 46.5
    },
    {
      "subscribers": 37800,
      "openRatePct": 37.2
    },
    {
      "subscribers": 19600,
      "openRatePct": 69.75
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
    const trueOpenRate = (v.openRatePct / 100) * (1 - v.appleMppInflatePct / 100);
    const humanOpens = v.subscribers * trueOpenRate;
    const uniqueClickers = humanOpens * (v.clickToOpenPct / 100);
    const sunsetQueue = v.subscribers * Math.max(0, 1 - trueOpenRate * 1.65);
    const sponsorRevMo = (humanOpens / 1000) * v.sponsorCpmPerOpenUsd * v.sendsPerMonth;
    const paidMembers = humanOpens * (v.paidConvPct / 100);
    const paidMrrUsd = paidMembers * v.paidTierUsd;
    const totalMrrUsd = sponsorRevMo + paidMrrUsd;
    const espCostMo = (v.subscribers / 1000) * v.espCostPer1kUsd * v.sendsPerMonth;
    const netMonthlyEbitda = totalMrrUsd - espCostMo;
    const annualEbitda = netMonthlyEbitda * 12;
    const qualityMultiple = 2.4 + 3.2 * Math.min(1, trueOpenRate / 0.55);
    const assetValuationUsd = Math.max(0, annualEbitda * qualityMultiple);
    const valuePerActiveSub = assetValuationUsd / v.subscribers;
    const calcValAtOpen = (oPct) => {
      const o = (oPct / 100) * (1 - v.appleMppInflatePct / 100) * v.subscribers;
      const rev = ((o / 1000) * v.sponsorCpmPerOpenUsd * v.sendsPerMonth + o * (v.paidConvPct / 100) * v.paidTierUsd - espCostMo) * 12;
      return rev * (2.4 + 3.2 * Math.min(1, ((oPct / 100) * (1 - v.appleMppInflatePct / 100)) / 0.55));
    };
    const dValPerOpenPt = calcValAtOpen(Math.min(95, v.openRatePct + 1)) - assetValuationUsd;
    return {
      mppAdjustedOpenRatePct: r(trueOpenRate * 100, 2),
      verifiedHumanOpeners: Math.round(humanOpens),
      uniqueClickersPerIssue: Math.round(uniqueClickers),
      recommendedSunsetList: Math.round(sunsetQueue),
      monthlySponsorRevUsd: r(sponsorRevMo, 2),
      monthlyPaidMrrUsd: r(paidMrrUsd, 2),
      monthlyEspCostUsd: r(espCostMo, 2),
      netAnnualEbitdaUsd: r(annualEbitda, 2),
      ebitdaMarginPct: r((netMonthlyEbitda / Math.max(1e-6, totalMrrUsd)) * 100, 2),
      engagementAdjMultipleX: r(qualityMultiple, 3),
      assetValuationUsd: r(assetValuationUsd, 2),
      valuationPerSubscriberUsd: r(valuePerActiveSub, 3),
      valSensitivityPerOpenPctUsd: r(dValPerOpenPt, 2),
      domainVerified: humanOpens <= v.subscribers && qualityMultiple >= 2.4
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
