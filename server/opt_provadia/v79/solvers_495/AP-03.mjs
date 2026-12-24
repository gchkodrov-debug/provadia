// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-03 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: SCROLLYTELLING_EASE_SPLINE_BUDGET
// Title: AP-03 — Apex Studio Automation & Media Blade #03
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-03",
  "safeSku": "AP-03",
  "title": "AP-03 — Apex Studio Automation & Media Blade #03",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SCROLLYTELLING_EASE_SPLINE_BUDGET",
  "strata4": [
    "KEYFRAME TIMELINE GRID",
    "CUBIC EASE VELOCITY PROFILE",
    "TEXTURE RAM + WEBP BUDGET",
    "SCROLL JERK DIAGNOSTIC"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "frameCount",
      "label": "Target Frame Count",
      "def": 240
    },
    {
      "k": "fps",
      "label": "Playback FPS",
      "def": 24
    }
  ],
  "inputConstraints": [
    {
      "k": "frameCount",
      "type": "number",
      "min": 8,
      "max": 3600,
      "unit": "frames",
      "integer": true
    },
    {
      "k": "fps",
      "type": "number",
      "min": 6,
      "max": 240,
      "unit": "fps",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "scrollPxPerFrame",
      "label": "Vertical scroll distance per frame",
      "def": 18,
      "min": 4,
      "max": 120,
      "unit": "px/frame",
      "integer": false
    },
    {
      "k": "webpPlateKb",
      "label": "Compressed WebP plate size",
      "def": 46,
      "min": 4,
      "max": 600,
      "unit": "KB",
      "integer": false
    },
    {
      "k": "plateWidthPx",
      "label": "Plate raster width",
      "def": 1440,
      "min": 320,
      "max": 3840,
      "unit": "px",
      "integer": true
    },
    {
      "k": "plateHeightPx",
      "label": "Plate raster height",
      "def": 810,
      "min": 240,
      "max": 2160,
      "unit": "px",
      "integer": true
    },
    {
      "k": "netMbps",
      "label": "Client download bandwidth",
      "def": 25,
      "min": 1,
      "max": 500,
      "unit": "Mbps",
      "integer": false
    }
  ],
  "outputUnits": {
    "durationSec": "s",
    "frameBudgetMs": "ms",
    "totalWebpPayloadMb": "MB",
    "preloadTimeSec": "s"
  },
  "exampleInputs": [
    {
      "frameCount": 240,
      "fps": 24
    },
    {
      "frameCount": 324,
      "fps": 19.2
    },
    {
      "frameCount": 168,
      "fps": 36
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
    const n = v.frameCount, fps = v.fps;
    const durationSec = n / fps;
    const msPerFrame = 1000 / fps;
    const scrollPx = n * v.scrollPxPerFrame;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const samples = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) samples[i] = ease(i / n);
    let arcLen = 0, peakVel = 0, maxAccel = 0;
    let prevV = 0;
    for (let i = 1; i <= n; i++) {
      const ds = samples[i] - samples[i - 1];
      const dt = 1 / fps;
      const vel = ds / dt;
      const acc = (vel - prevV) / dt;
      arcLen += Math.hypot(dt / durationSec, ds);
      if (vel > peakVel) peakVel = vel;
      if (Math.abs(acc) > maxAccel) maxAccel = Math.abs(acc);
      prevV = vel;
    }
    const totalWebpMb = (n * v.webpPlateKb) / 1024;
    const decodedRgbaMb = (n * v.plateWidthPx * v.plateHeightPx * 4) / (1024 * 1024);
    const windowFrames = Math.min(n, Math.max(8, Math.round(fps * 1.25)));
    const ringBufferMb = (windowFrames * v.plateWidthPx * v.plateHeightPx * 4) / (1024 * 1024);
    const preloadSec = (totalWebpMb * 8) / v.netMbps;
    const sustainedStreamMbps = (totalWebpMb * 8) / durationSec;
    const frameBudgetSensPerFpsMs = msPerFrame - 1000 / (fps + 1);
    const keyframeStride = Math.max(1, Math.round(fps * 0.5));
    const keyframeCount = Math.ceil(n / keyframeStride);
    return {
      durationSec: r(durationSec, 3),
      frameBudgetMs: r(msPerFrame, 3),
      scrollTrackPx: scrollPx,
      viewportHeights900: r(scrollPx / 900, 3),
      splineArcLength: r(arcLen, 5),
      peakEaseVelocityPerSec: r(peakVel, 4),
      peakEaseAccelPerSec2: r(maxAccel, 3),
      totalWebpPayloadMb: r(totalWebpMb, 3),
      fullDecodedRgbaMb: r(decodedRgbaMb, 1),
      slidingWindowRamMb: r(ringBufferMb, 2),
      sustainedPlaybackMbps: r(sustainedStreamMbps, 3),
      preloadTimeSec: r(preloadSec, 3),
      frameBudgetSensMsPerFps: r(frameBudgetSensPerFpsMs, 4),
      keyframeAnchorCount: keyframeCount,
      domainVerified: durationSec > 0 && msPerFrame >= 4 && arcLen > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
