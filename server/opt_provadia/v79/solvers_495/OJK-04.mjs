// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-04 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK04_SCROLL_SEQUENCE_VRAM_PACING
// Title: OneJobKits #04 — 240-Frame Scrollytelling & Product Showcase Recipe Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-04",
  "safeSku": "OJK-04",
  "title": "OneJobKits #04 — 240-Frame Scrollytelling & Product Showcase Recipe Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "OJK04_SCROLL_SEQUENCE_VRAM_PACING",
  "strata4": [
    "SCROLL-TO-FRAME MAPPING",
    "RGBA8 VRAM & TRANSFER",
    "DECODE BUDGET PACING",
    "SPRING SETTLE SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "scrollPx",
      "label": "Page Scroll Height (px)",
      "def": 4800
    },
    {
      "k": "totalFrames",
      "label": "Stage Plates",
      "def": 240
    }
  ],
  "inputConstraints": [
    {
      "k": "scrollPx",
      "type": "number",
      "min": 400,
      "max": 100000,
      "unit": "px scroll travel",
      "integer": false
    },
    {
      "k": "totalFrames",
      "type": "number",
      "min": 12,
      "max": 2400,
      "unit": "stage frames",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "frameWidthPx",
      "label": "Frame width",
      "def": 1920,
      "min": 320,
      "max": 7680,
      "unit": "",
      "integer": true
    },
    {
      "k": "frameHeightPx",
      "label": "Frame height",
      "def": 1080,
      "min": 240,
      "max": 4320,
      "unit": "",
      "integer": true
    },
    {
      "k": "encodedBpp",
      "label": "WebP/AVIF compressed bitrate",
      "def": 0.45,
      "min": 0.05,
      "max": 4,
      "unit": "bits/px",
      "integer": false
    },
    {
      "k": "networkMbps",
      "label": "Client link bandwidth",
      "def": 50,
      "min": 1,
      "max": 1000,
      "unit": "Mbps",
      "integer": false
    },
    {
      "k": "viewportHeightPx",
      "label": "Viewport height",
      "def": 900,
      "min": 480,
      "max": 2160,
      "unit": "px",
      "integer": false
    },
    {
      "k": "targetFps",
      "label": "Target refresh rate",
      "def": 60,
      "min": 24,
      "max": 144,
      "unit": "",
      "integer": true
    }
  ],
  "outputUnits": {
    "scrollPxPerFrame": "px/frame",
    "decodedAtlasVramMib": "MiB",
    "compressedPayloadMb": "MB",
    "preloadTimeAtLinkSec": "s",
    "slidingWindowVramMib": "MiB",
    "maxNoDropScrollPxSec": "px/s",
    "springSettle99PctMs": "ms"
  },
  "exampleInputs": [
    {
      "scrollPx": 4800,
      "totalFrames": 240
    },
    {
      "scrollPx": 6480,
      "totalFrames": 192
    },
    {
      "scrollPx": 3360,
      "totalFrames": 360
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
    const px = v.scrollPx, frames = v.totalFrames;
    const pxPerFrame = px / frames;
    const pxPerFrameCount = v.frameWidthPx * v.frameHeightPx;
    const singleRgbaMib = (pxPerFrameCount * 4) / (1024 * 1024);
    const totalVramMib = singleRgbaMib * frames;
    const compressedMb = (pxPerFrameCount * v.encodedBpp * frames) / (8 * 1e6);
    const downloadSec = (compressedMb * 8) / v.networkMbps;
    const viewportScreens = px / v.viewportHeightPx;
    const frameBudgetMs = 1000 / v.targetFps;
    const decodeOverheadMs = 1.6 + singleRgbaMib * 0.42;
    const safeWindowFrames = Math.max(4, Math.min(frames, Math.round(Math.min(frames, (1200 / pxPerFrame) * 0.45 + Math.log2(frames) * 2.5))));
    const ringVramMib = safeWindowFrames * singleRgbaMib;
    const maxNoSkipScrollPxSec = pxPerFrame * v.targetFps * Math.max(0.25, 1 - decodeOverheadMs / frameBudgetMs);
    const springOmega = 12 * Math.sqrt(4800 / px);
    const settleTimeMs = (4.6 / springOmega) * 1000;
    const frameAdvanceAt1200PxS = 1200 / pxPerFrame;
    const bytesPerScrollPx = (compressedMb * 1e6) / px;
    return {
      scrollPxPerFrame: r(pxPerFrame, 3),
      viewportScreenSpans: r(viewportScreens, 2),
      decodedAtlasVramMib: r(totalVramMib, 2),
      compressedPayloadMb: r(compressedMb, 3),
      preloadTimeAtLinkSec: r(downloadSec, 3),
      slidingWindowFrames: safeWindowFrames,
      slidingWindowVramMib: r(ringVramMib, 2),
      framesPerSecAt1200PxS: r(frameAdvanceAt1200PxS, 2),
      maxNoDropScrollPxSec: r(maxNoSkipScrollPxSec, 1),
      springSettle99PctMs: r(settleTimeMs, 2),
      densityPerScreenFrames: r(frames / viewportScreens, 2),
      payloadBytesPerScrollPx: r(bytesPerScrollPx, 2),
      domainVerified: pxPerFrame > 0 && compressedMb > 0 && maxNoSkipScrollPxSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
