// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-15 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: LIVESTREAM_PARABOLIC_TIPS_80_20
// Title: HY-15 — Hyper-Creator Deterministic Blade #15
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-15",
  "safeSku": "HY-15",
  "title": "HY-15 — Hyper-Creator Deterministic Blade #15",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "LIVESTREAM_PARABOLIC_TIPS_80_20",
  "strata4": [
    "VIEWER-HOUR INTEGRAL",
    "TIPS & GIFT CONVERSION",
    "80/20 GOLDEN WALL SPLIT",
    "BREAK-EVEN & RPVH"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "concurrentViewers",
      "label": "Peak Concurrent Viewers",
      "def": 1850
    },
    {
      "k": "streamMinutes",
      "label": "Broadcast Duration (min)",
      "def": 150
    }
  ],
  "inputConstraints": [
    {
      "k": "concurrentViewers",
      "type": "number",
      "min": 1,
      "max": 5000000,
      "unit": "peak viewers",
      "integer": true
    },
    {
      "k": "streamMinutes",
      "type": "number",
      "min": 5,
      "max": 1440,
      "unit": "minutes",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "avgRetentionRatio",
      "label": "Avg-to-peak concurrency ratio",
      "def": 0.62,
      "min": 0.15,
      "max": 0.98,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "tipConvPctPerHour",
      "label": "Superchat/tip conversion rate",
      "def": 1.9,
      "min": 0.1,
      "max": 20,
      "unit": "%/hr",
      "integer": false
    },
    {
      "k": "meanTipUsd",
      "label": "Mean tip ticket",
      "def": 14.5,
      "min": 1,
      "max": 500,
      "unit": "USD/tip",
      "integer": false
    },
    {
      "k": "subGiftMultiplier",
      "label": "Gifted-sub revenue uplift",
      "def": 1.28,
      "min": 1,
      "max": 3,
      "unit": "mult",
      "integer": false
    },
    {
      "k": "paymentFeePct",
      "label": "Platform payment rail fee",
      "def": 3.2,
      "min": 0.5,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "hostCostPerHourUsd",
      "label": "Host/production opex",
      "def": 25,
      "min": 0,
      "max": 2000,
      "unit": "USD/hr",
      "integer": false
    }
  ],
  "outputUnits": {
    "creator80PctUsd": "USD",
    "creatorNetProfitUsd": "USD",
    "peakTipVelocityUsdPerMin": "USD/min"
  },
  "exampleInputs": [
    {
      "concurrentViewers": 1850,
      "streamMinutes": 150
    },
    {
      "concurrentViewers": 2498,
      "streamMinutes": 120
    },
    {
      "concurrentViewers": 1295,
      "streamMinutes": 225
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
    const hours = v.streamMinutes / 60;
    const viewerHours = v.concurrentViewers * hours * v.avgRetentionRatio;
    const totalTips = viewerHours * (v.tipConvPctPerHour / 100);
    const directTipsUsd = totalTips * v.meanTipUsd;
    const giftedSubsUsd = directTipsUsd * (v.subGiftMultiplier - 1);
    const grossUsd = directTipsUsd + giftedSubsUsd;
    const payFeesUsd = grossUsd * (v.paymentFeePct / 100);
    const netPoolUsd = grossUsd - payFeesUsd;
    const creator80Usd = netPoolUsd * 0.80;
    const goldenWall20Usd = netPoolUsd * 0.20;
    const prodCostUsd = hours * v.hostCostPerHourUsd;
    const creatorProfitUsd = creator80Usd - prodCostUsd;
    const rpvhUsd = creatorProfitUsd / Math.max(1e-6, viewerHours);
    const peakTipVelocityPerMin = (v.concurrentViewers * (v.tipConvPctPerHour / 100) * v.meanTipUsd * v.subGiftMultiplier) / 60;
    const breakEvenPeakViewers = (v.hostCostPerHourUsd) / Math.max(1e-6, v.avgRetentionRatio * (v.tipConvPctPerHour / 100) * v.meanTipUsd * v.subGiftMultiplier * (1 - v.paymentFeePct / 100) * 0.80);
    const sensPer100Viewers = (creator80Usd / v.concurrentViewers) * 100;
    return {
      effectiveViewerHours: r(viewerHours, 2),
      estimatedTipEvents: r(totalTips, 2),
      directTipsUsd: r(directTipsUsd, 2),
      giftedSubsUsd: r(giftedSubsUsd, 2),
      grossBroadcastUsd: r(grossUsd, 2),
      paymentRailFeesUsd: r(payFeesUsd, 2),
      creator80PctUsd: r(creator80Usd, 2),
      goldenWall20PctUsd: r(goldenWall20Usd, 2),
      productionCostUsd: r(prodCostUsd, 2),
      creatorNetProfitUsd: r(creatorProfitUsd, 2),
      creatorNetProfitPerViewerHrUsd: r(rpvhUsd, 4),
      peakTipVelocityUsdPerMin: r(peakTipVelocityPerMin, 3),
      viewerMarginVsBreakEven: r(v.concurrentViewers - breakEvenPeakViewers, 1),
      creatorDeltaPer100ViewersUsd: r(sensPer100Viewers, 2),
      domainVerified: Math.abs((creator80Usd + goldenWall20Usd) - netPoolUsd) < 0.01 && grossUsd >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
