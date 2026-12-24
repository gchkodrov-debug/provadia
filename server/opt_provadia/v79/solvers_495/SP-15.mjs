// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-15 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: WEBXR_VRS_FOVEATED_STEREO_BUDGET
// Title: SP-15 — Spatial 3D, PBR & Horology Blade #15
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-15",
  "safeSku": "SP-15",
  "title": "SP-15 — Spatial 3D, PBR & Horology Blade #15",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "WEBXR_VRS_FOVEATED_STEREO_BUDGET",
  "strata4": [
    "STEREO RASTER TARGET",
    "3-RING VRS PARTITION",
    "ALU & BW THROUGHPUT",
    "90HZ HEADROOM SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "eyeWidthPx",
      "label": "Per-Eye Width (px)",
      "def": 2160
    },
    {
      "k": "foveationRate",
      "label": "Foveation Reduction (0-1)",
      "def": 0.38
    }
  ],
  "inputConstraints": [
    {
      "k": "eyeWidthPx",
      "type": "number",
      "min": 640,
      "max": 8192,
      "unit": "px",
      "integer": true
    },
    {
      "k": "foveationRate",
      "type": "number",
      "min": 0,
      "max": 0.85,
      "unit": "fraction",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "eyeHeightRatio",
      "label": "Per-eye height/width ratio",
      "def": 1,
      "min": 0.5,
      "max": 1.5,
      "unit": "H/W",
      "integer": false
    },
    {
      "k": "targetHz",
      "label": "Display refresh rate",
      "def": 90,
      "min": 30,
      "max": 240,
      "unit": "Hz",
      "integer": true
    },
    {
      "k": "msaaSamples",
      "label": "MSAA sample count",
      "def": 4,
      "min": 1,
      "max": 8,
      "unit": "samples",
      "integer": true
    },
    {
      "k": "aluOpsPerPx",
      "label": "Fragment ALU ops/pixel",
      "def": 96,
      "min": 16,
      "max": 1024,
      "unit": "ops",
      "integer": true
    },
    {
      "k": "gpuTflops",
      "label": "Sustained shader compute",
      "def": 4.5,
      "min": 0.5,
      "max": 40,
      "unit": "TFLOP/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "effectiveReductionPct": "%",
    "renderTargetVramMb": "MB",
    "memoryBandwidthGbs": "GB/s",
    "estimatedFrameMs": "ms",
    "frameHeadroomMs": "ms"
  },
  "exampleInputs": [
    {
      "eyeWidthPx": 2160,
      "foveationRate": 0.38
    },
    {
      "eyeWidthPx": 2916,
      "foveationRate": 0.304
    },
    {
      "eyeWidthPx": 1512,
      "foveationRate": 0.57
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
    const evalXr = (ew, fov) => {
      const eh = Math.round(ew * v.eyeHeightRatio);
      const fullStereoPx = ew * eh * 2;
      const maxSavings = 0.78;
      const f = Math.min(maxSavings, fov);
      const periphShare = Math.min(0.6, f / 0.9375);
      const midShare = Math.max(0, Math.min(1 - periphShare, (f - periphShare * 0.9375) / 0.75));
      const fovealShare = Math.max(0.05, 1 - periphShare - midShare);
      const norm = fovealShare + midShare + periphShare;
      const s1 = fovealShare / norm, s2 = midShare / norm, s4 = periphShare / norm;
      const shadedFactor = s1 + s2 * 0.25 + s4 * 0.0625;
      const shadedPx = Math.round(fullStereoPx * shadedFactor);
      const rtVramMb = (fullStereoPx * (8 + 4) * (1 + (v.msaaSamples - 1) * 0.5)) / (1024 * 1024);
      const frameAluGops = (shadedPx * v.aluOpsPerPx * 1.45) / 1e9;
      const bwGbs = (shadedPx * 16 + fullStereoPx * 4) * v.targetHz / 1e9;
      const gpuFrameMs = (frameAluGops / (v.gpuTflops * 1000)) * 1000 + (bwGbs / 280) * 1.2 + 1.4;
      return { eh, fullStereoPx, shadedPx, actualReductionPct: (1 - shadedFactor) * 100, rtVramMb, frameAluGops, bwGbs, gpuFrameMs, s1, s2, s4 };
    };
    const m = evalXr(v.eyeWidthPx, v.foveationRate);
    const budgetMs = 1000 / v.targetHz;
    const df = 0.05;
    const fHi = Math.min(0.85, v.foveationRate + df), fLo = Math.max(0, v.foveationRate - df);
    const dMsPerRate = (evalXr(v.eyeWidthPx, fHi).gpuFrameMs - evalXr(v.eyeWidthPx, fLo).gpuFrameMs) / (fHi - fLo);
    return {
      eyeHeightPx: m.eh,
      fullStereoMegapixels: r(m.fullStereoPx / 1e6, 3),
      shadedStereoMegapixels: r(m.shadedPx / 1e6, 3),
      effectiveReductionPct: r(m.actualReductionPct, 2),
      vrsRingShares: [r(m.s1, 3), r(m.s2, 3), r(m.s4, 3)],
      renderTargetVramMb: r(m.rtVramMb, 2),
      shaderComputeGopsFrame: r(m.frameAluGops, 2),
      memoryBandwidthGbs: r(m.bwGbs, 2),
      estimatedFrameMs: r(m.gpuFrameMs, 3),
      frameHeadroomMs: r(budgetMs - m.gpuFrameMs, 3),
      maxSustainableHz: r(1000 / m.gpuFrameMs, 1),
      dFrameMsPerFoveation: r(dMsPerRate, 3),
      domainVerified: m.shadedPx > 0 && m.shadedPx <= m.fullStereoPx && m.gpuFrameMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
