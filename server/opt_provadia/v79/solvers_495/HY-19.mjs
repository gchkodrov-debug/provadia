// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-19 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: PODCAST_IAB_V21_DAI_FATIGUE
// Title: HY-19 — Hyper-Creator Deterministic Blade #19
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-19",
  "safeSku": "HY-19",
  "title": "HY-19 — Hyper-Creator Deterministic Blade #19",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "PODCAST_IAB_V21_DAI_FATIGUE",
  "strata4": [
    "IAB V2.1 VALIDATION",
    "PRE/MID/POST CPM WEIGHTS",
    "AD-LOAD FATIGUE MODEL",
    "MARGINAL SLOT YIELD"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "monthlyDownloads",
      "label": "Monthly Podcast Downloads",
      "def": 95000
    },
    {
      "k": "adSlotsPerEp",
      "label": "DAI Slots Per Episode",
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "monthlyDownloads",
      "type": "number",
      "min": 100,
      "max": 50000000,
      "unit": "downloads/mo",
      "integer": true
    },
    {
      "k": "adSlotsPerEp",
      "type": "number",
      "min": 1,
      "max": 12,
      "unit": "slots/episode",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "iabValidPct",
      "label": "IAB v2.1 validated download share",
      "def": 88,
      "min": 40,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "midRollCpmUsd",
      "label": "Mid-roll base CPM",
      "def": 28,
      "min": 5,
      "max": 120,
      "unit": "USD CPM",
      "integer": false
    },
    {
      "k": "baseFillPct",
      "label": "Base DAI fill rate",
      "def": 82,
      "min": 10,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "adLoadFatiguePct",
      "label": "Listener drop per extra slot",
      "def": 3.4,
      "min": 0,
      "max": 15,
      "unit": "%/slot",
      "integer": false
    },
    {
      "k": "hostingCpmUsd",
      "label": "DAI hosting & insertion fee",
      "def": 0.45,
      "min": 0.05,
      "max": 5,
      "unit": "USD CPM",
      "integer": false
    }
  ],
  "outputUnits": {
    "netMonthlyDaiYieldUsd": "USD/mo",
    "blendedSlotCpmUsd": "USD CPM",
    "effectiveRevenuePer1kDlUsd": "USD/1k dl"
  },
  "exampleInputs": [
    {
      "monthlyDownloads": 95000,
      "adSlotsPerEp": 4
    },
    {
      "monthlyDownloads": 128250,
      "adSlotsPerEp": 3
    },
    {
      "monthlyDownloads": 66500,
      "adSlotsPerEp": 6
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
    const evalSlots = (slots) => {
      const validDl = v.monthlyDownloads * (v.iabValidPct / 100);
      const preSlots = Math.min(1, slots);
      const postSlots = slots >= 2 ? 1 : 0;
      const midSlots = Math.max(0, slots - preSlots - postSlots);
      const avgSlotWeight = (preSlots * 0.72 + midSlots * 1.0 + postSlots * 0.58) / slots;
      const fatigueMult = Math.max(0.35, Math.pow(1 - v.adLoadFatiguePct / 100, slots - 1));
      const effFill = (v.baseFillPct / 100) * Math.max(0.55, 1 - 0.025 * Math.max(0, slots - 3));
      const totalImps = validDl * slots * fatigueMult;
      const filledImps = totalImps * effFill;
      const blendedCpm = v.midRollCpmUsd * avgSlotWeight;
      const grossRev = (filledImps / 1000) * blendedCpm;
      const hostFee = (totalImps / 1000) * v.hostingCpmUsd;
      return { validDl, totalImps, filledImps, effFill, blendedCpm, fatigueMult, grossRev, hostFee, netRev: grossRev - hostFee };
    };
    const cur = evalSlots(v.adSlotsPerEp);
    const next = evalSlots(v.adSlotsPerEp + 1);
    const sens10k = (cur.netRev / v.monthlyDownloads) * 10000;
    const effectiveEcpmOnAllDl = cur.netRev / (v.monthlyDownloads / 1000);
    return {
      iabValidatedDownloads: Math.round(cur.validDl),
      listenerRetentionMult: r(cur.fatigueMult, 4),
      effectiveFillRatePct: r(cur.effFill * 100, 2),
      totalAdImpressions: Math.round(cur.totalImps),
      filledImpressions: Math.round(cur.filledImps),
      blendedSlotCpmUsd: r(cur.blendedCpm, 2),
      effectiveRevenuePer1kDlUsd: r(effectiveEcpmOnAllDl, 2),
      grossDaiRevenueUsd: r(cur.grossRev, 2),
      hostingAndInsertionFeeUsd: r(cur.hostFee, 2),
      netMonthlyDaiYieldUsd: r(cur.netRev, 2),
      annualizedDaiYieldUsd: r(cur.netRev * 12, 2),
      marginalNetYieldNextSlotUsd: r(next.netRev - cur.netRev, 2),
      yieldDeltaPer10kDownloadsUsd: r(sens10k, 2),
      domainVerified: cur.filledImps <= cur.totalImps && cur.validDl <= v.monthlyDownloads
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
