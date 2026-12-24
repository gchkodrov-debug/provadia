// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-12 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: BIEXP_RETENTION_SIMPSON_AVD
// Title: HY-12 — Hyper-Creator Deterministic Blade #12
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-12",
  "safeSku": "HY-12",
  "title": "HY-12 — Hyper-Creator Deterministic Blade #12",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "BIEXP_RETENTION_SIMPSON_AVD",
  "strata4": [
    "HOOK CALIBRATION",
    "BI-EXPONENTIAL R(t)",
    "SIMPSON AREA INTEGRAL",
    "MID-ROLL & SLOPE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "videoLengthSec",
      "label": "Video Length (sec)",
      "def": 720
    },
    {
      "k": "hookRetentionPct",
      "label": "30s Hook Retention (%)",
      "def": 68
    }
  ],
  "inputConstraints": [
    {
      "k": "videoLengthSec",
      "type": "number",
      "min": 15,
      "max": 14400,
      "unit": "sec",
      "integer": false
    },
    {
      "k": "hookRetentionPct",
      "type": "number",
      "min": 5,
      "max": 99,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "midDecayPerMin",
      "label": "Mid-body exponential decay",
      "def": 0.032,
      "min": 0.002,
      "max": 0.25,
      "unit": "1/min",
      "integer": false
    },
    {
      "k": "endScreenDropPct",
      "label": "Final-8% end-screen cliff",
      "def": 18,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "targetViews",
      "label": "Cohort view count",
      "def": 10000,
      "min": 100,
      "max": 10000000,
      "unit": "views",
      "integer": true
    },
    {
      "k": "midRollIntervalSec",
      "label": "Mid-roll spacing",
      "def": 480,
      "min": 120,
      "max": 1800,
      "unit": "sec",
      "integer": false
    }
  ],
  "outputUnits": {
    "averageViewDurationSec": "sec",
    "averagePctViewed": "%",
    "watchHoursForCohort": "hours"
  },
  "exampleInputs": [
    {
      "videoLengthSec": 720,
      "hookRetentionPct": 68
    },
    {
      "videoLengthSec": 972,
      "hookRetentionPct": 54.4
    },
    {
      "videoLengthSec": 504,
      "hookRetentionPct": 99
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
    const dur = v.videoLengthSec;
    const hook = v.hookRetentionPct / 100;
    const tHook = Math.min(30, dur * 0.25);
    const lamMid = v.midDecayPerMin / 60;
    const endStart = dur * 0.92;
    const endDrop = v.endScreenDropPct / 100;
    const R = (t) => {
      if (t <= tHook) {
        return 1 - (1 - hook) * Math.pow(Math.max(0, t) / tHook, 0.65);
      }
      const base = hook * Math.exp(-lamMid * (t - tHook));
      if (t <= endStart) return base;
      const frac = (t - endStart) / Math.max(1e-6, dur - endStart);
      return base * (1 - endDrop * frac * frac);
    };
    const steps = 120;
    const dt = dur / steps;
    let area = R(0) + R(dur);
    for (let i = 1; i < steps; i++) area += (i % 2 === 0 ? 2 : 4) * R(i * dt);
    const avdSec = (dt / 3) * area;
    const apvPct = (avdSec / dur) * 100;
    const watchHours = (v.targetViews * avdSec) / 3600;
    let midRollImpsPerView = 0;
    for (let m = v.midRollIntervalSec; m < dur * 0.96; m += v.midRollIntervalSec) {
      midRollImpsPerView += R(m);
    }
    const hookPlus = Math.min(99.5, v.hookRetentionPct + 1) / 100;
    const dAvdPerHookPt = ((hookPlus - hook) * (avdSec / Math.max(0.05, hook))) * 0.92;
    const q25 = R(dur * 0.25) * 100, q50 = R(dur * 0.50) * 100, q75 = R(dur * 0.75) * 100, q100 = R(dur) * 100;
    const slopeAtHookPctPerMin = ((R(Math.min(dur, tHook + 1)) - R(tHook)) * 60) * 100;
    return {
      averageViewDurationSec: r(avdSec, 2),
      averagePctViewed: r(apvPct, 2),
      watchHoursForCohort: r(watchHours, 2),
      retentionAt25Pct: r(q25, 2),
      retentionAt50Pct: r(q50, 2),
      retentionAt75Pct: r(q75, 2),
      completionRatePct: r(q100, 2),
      eligibleMidRollImpsPerView: r(midRollImpsPerView, 4),
      postHookSlopePctPerMin: r(slopeAtHookPctPerMin, 3),
      avdGainSecPerHookPct: r(dAvdPerHookPt, 3),
      domainVerified: avdSec > 0 && avdSec <= dur && q100 <= q75 + 0.01
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
