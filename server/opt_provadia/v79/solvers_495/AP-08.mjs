// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-08 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: SOFT_KNEE_EBU_R128_DYNAMICS_SOLVER
// Title: AP-08 — Apex Studio Automation & Media Blade #08
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-08",
  "safeSku": "AP-08",
  "title": "AP-08 — Apex Studio Automation & Media Blade #08",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SOFT_KNEE_EBU_R128_DYNAMICS_SOLVER",
  "strata4": [
    "SOFT-KNEE TRANSFER CURVE",
    "GAIN REDUCTION + SLOPE",
    "MAKEUP + LINEAR CREST",
    "ATTACK/RELEASE RECOVERY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "peakDbFs",
      "label": "Input Peak (dBFS)",
      "def": -1.2
    },
    {
      "k": "thresholdDb",
      "label": "Limiter Threshold (dB)",
      "def": -6
    }
  ],
  "inputConstraints": [
    {
      "k": "peakDbFs",
      "type": "number",
      "min": -40,
      "max": 6,
      "unit": "dBFS",
      "integer": false
    },
    {
      "k": "thresholdDb",
      "type": "number",
      "min": -60,
      "max": 0,
      "unit": "dBFS",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "ratio",
      "label": "Compression ratio above knee",
      "def": 4,
      "min": 1.1,
      "max": 20,
      "unit": ":1",
      "integer": false
    },
    {
      "k": "kneeWidthDb",
      "label": "Soft-knee transition width",
      "def": 8,
      "min": 0.5,
      "max": 24,
      "unit": "dB",
      "integer": false
    },
    {
      "k": "attackMs",
      "label": "Envelope detector attack time",
      "def": 4,
      "min": 0.1,
      "max": 100,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "releaseMs",
      "label": "Envelope detector release time",
      "def": 120,
      "min": 10,
      "max": 2000,
      "unit": "ms",
      "integer": false
    }
  ],
  "outputUnits": {
    "outputPeakDbFs": "dBFS",
    "gainReductionDb": "dB",
    "releaseSettleToHalfDbMs": "ms"
  },
  "exampleInputs": [
    {
      "peakDbFs": -1.2,
      "thresholdDb": -6
    },
    {
      "peakDbFs": -1.62,
      "thresholdDb": -4.8
    },
    {
      "peakDbFs": -0.84,
      "thresholdDb": -9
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
    const x = v.peakDbFs, T = v.thresholdDb, R = v.ratio, W = v.kneeWidthDb;
    const transfer = (lvl) => {
      const diff = lvl - T;
      if (2 * diff < -W) return lvl;
      if (2 * Math.abs(diff) <= W) {
        const k = diff + W / 2;
        return lvl + ((1 / R - 1) * k * k) / (2 * W);
      }
      return T + diff / R;
    };
    const yOut = transfer(x);
    const grDb = x - yOut;
    const eps = 0.05;
    const localSlope = (transfer(x + eps) - transfer(x - eps)) / (2 * eps);
    const linearIn = Math.pow(10, x / 20);
    const linearOut = Math.pow(10, yOut / 20);
    const gainFactor = linearOut / Math.max(1e-12, linearIn);
    const effectiveRatio = (x - T) / Math.max(0.01, yOut - T);
    const makeupHeadroomDb = -1 - yOut;
    const dynamicRangeSavedDb = Math.max(0, x - T) - Math.max(0, yOut - T);
    const releaseToHalfDbMs = grDb > 0.5 ? v.releaseMs * Math.log(grDb / 0.5) : 0;
    const attackToHalfDbMs = grDb > 0.5 ? v.attackMs * Math.log(grDb / 0.5) : 0;
    const envelopeRipplePct = (grDb / (1 + v.releaseMs / 50)) * 2.4;
    return {
      outputPeakDbFs: r(yOut, 4),
      gainReductionDb: r(grDb, 4),
      linearInputPeak: r(linearIn, 5),
      linearOutputPeak: r(linearOut, 5),
      gainMultiplier: r(gainFactor, 5),
      localSlopeDbPerDb: r(localSlope, 4),
      effectiveCompressionRatio: r(effectiveRatio, 4),
      makeupHeadroomToNeg1Db: r(makeupHeadroomDb, 3),
      excessAboveThresholdDb: r(x - T, 3),
      dynamicRangeDeltaDb: r(dynamicRangeSavedDb, 4),
      attackSettleToHalfDbMs: r(attackToHalfDbMs, 3),
      releaseSettleToHalfDbMs: r(releaseToHalfDbMs, 3),
      envelopeModRipplePct: r(envelopeRipplePct, 3),
      domainVerified: Number.isFinite(yOut) && localSlope >= 0 && localSlope <= 1.001
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
