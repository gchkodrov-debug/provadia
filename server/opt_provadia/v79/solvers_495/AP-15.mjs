// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-15 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: CINEMA_SHUTTER_ANGLE_BLUR_MODEL
// Title: AP-15 — Apex Studio Automation & Media Blade #15
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-15",
  "safeSku": "AP-15",
  "title": "AP-15 — Apex Studio Automation & Media Blade #15",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "CINEMA_SHUTTER_ANGLE_BLUR_MODEL",
  "strata4": [
    "EXPOSURE DUTY CYCLE",
    "180-DEG DEVIATION + EV SHIFT",
    "PAN MOTION-BLUR STREAK",
    "NYQUIST + ROLLING SKEW"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "fps",
      "label": "Camera FPS",
      "def": 24
    },
    {
      "k": "shutterAngleDeg",
      "label": "Shutter Angle (deg)",
      "def": 180
    }
  ],
  "inputConstraints": [
    {
      "k": "fps",
      "type": "number",
      "min": 6,
      "max": 240,
      "unit": "fps",
      "integer": false
    },
    {
      "k": "shutterAngleDeg",
      "type": "number",
      "min": 1,
      "max": 360,
      "unit": "deg",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "panDegPerSec",
      "label": "Horizontal camera pan speed",
      "def": 28,
      "min": 1,
      "max": 180,
      "unit": "deg/s",
      "integer": false
    },
    {
      "k": "lensHfovDeg",
      "label": "Horizontal field of view",
      "def": 54.4,
      "min": 10,
      "max": 120,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "rasterWidthPx",
      "label": "Sensor horizontal pixel count",
      "def": 3840,
      "min": 640,
      "max": 8192,
      "unit": "px",
      "integer": true
    },
    {
      "k": "sensorReadoutMs",
      "label": "CMOS rolling-shutter readout time",
      "def": 14.5,
      "min": 1,
      "max": 40,
      "unit": "ms",
      "integer": false
    }
  ],
  "outputUnits": {
    "exposureDurationMs": "ms",
    "motionBlurStreakPx": "px",
    "temporalNyquistHz": "Hz"
  },
  "exampleInputs": [
    {
      "fps": 24,
      "shutterAngleDeg": 180
    },
    {
      "fps": 32.4,
      "shutterAngleDeg": 144
    },
    {
      "fps": 16.8,
      "shutterAngleDeg": 270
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
    const fps = v.fps, ang = v.shutterAngleDeg;
    const frameMs = 1000 / fps;
    const exposureMs = (ang / 360) * frameMs;
    const reciprocalDenom = 1000 / exposureMs;
    const dutyPct = (ang / 360) * 100;
    const evDeltaFrom180 = Math.log2(ang / 180);
    const angleErr180Deg = ang - 180;
    const pxPerDeg = v.rasterWidthPx / v.lensHfovDeg;
    const blurArcDeg = v.panDegPerSec * (exposureMs / 1000);
    const motionBlurPx = blurArcDeg * pxPerDeg;
    const frameStepPx = v.panDegPerSec * (frameMs / 1000) * pxPerDeg;
    const shutterToReadoutRatio = exposureMs / v.sensorReadoutMs;
    const readoutDutyPct = (v.sensorReadoutMs / frameMs) * 100;
    const temporalNyquistHz = fps / 2;
    const dExpMsPer10Deg = (10 / 360) * frameMs;
    return {
      frameIntervalMs: r(frameMs, 3),
      exposureDurationMs: r(exposureMs, 4),
      reciprocalShutterDenom: r(reciprocalDenom, 1),
      dutyCyclePct: r(dutyPct, 2),
      evShiftVs180Deg: r(evDeltaFrom180, 4),
      angleOffsetFrom180Deg: r(angleErr180Deg, 2),
      motionBlurStreakPx: r(motionBlurPx, 2),
      interFramePanStepPx: r(frameStepPx, 2),
      blurToStepCoveragePct: r((motionBlurPx / Math.max(1e-6, frameStepPx)) * 100, 2),
      exposureToReadoutRatio: r(shutterToReadoutRatio, 3),
      readoutFrameFractionPct: r(readoutDutyPct, 2),
      temporalNyquistHz: r(temporalNyquistHz, 2),
      exposureSensMsPer10Deg: r(dExpMsPer10Deg, 4),
      domainVerified: exposureMs > 0 && exposureMs <= frameMs + 1e-6 && temporalNyquistHz >= 3
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
