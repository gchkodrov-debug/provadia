// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-30 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: WAYLAND_VSYNC_COMPOSITOR_PACING
// Title: F298-30 — File 298 Sovereign Linux Computer Tool #30 (CSV Fixed-Point Pivot)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-30",
  "safeSku": "F298-30",
  "title": "F298-30 — File 298 Sovereign Linux Computer Tool #30 (CSV Fixed-Point Pivot)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "WAYLAND_VSYNC_COMPOSITOR_PACING",
  "strata4": [
    "VBLANK BUDGET & MARGIN",
    "SCANOUT VRAM & BANDWIDTH",
    "INPUT-TO-PHOTON LATENCY",
    "JUDDER & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "refreshHz",
      "label": "Display Refresh (Hz)",
      "def": 120
    },
    {
      "k": "renderMs",
      "label": "Compositor Time (ms)",
      "def": 4.2
    }
  ],
  "inputConstraints": [
    {
      "k": "refreshHz",
      "type": "number",
      "min": 24,
      "max": 1000,
      "unit": "Hz",
      "integer": false
    },
    {
      "k": "renderMs",
      "type": "number",
      "min": 0.1,
      "max": 100,
      "unit": "ms",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "gpuSubmitMs",
      "label": "GPU raster + present time",
      "def": 1.3,
      "min": 0.05,
      "max": 20,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "swapBuffers",
      "label": "Swapchain depth (2=double, 3=triple)",
      "def": 3,
      "min": 2,
      "max": 4,
      "unit": "bufs",
      "integer": true
    },
    {
      "k": "widthPx",
      "label": "Display width",
      "def": 2560,
      "min": 640,
      "max": 7680,
      "unit": "px",
      "integer": true
    },
    {
      "k": "heightPx",
      "label": "Display height",
      "def": 1440,
      "min": 480,
      "max": 4320,
      "unit": "px",
      "integer": true
    }
  ],
  "outputUnits": {
    "vsyncBudgetMs": "ms",
    "pacingMarginMs": "ms",
    "estInputToPhotonMs": "ms",
    "scanoutBandwidthGbSec": "GB/s"
  },
  "exampleInputs": [
    {
      "refreshHz": 120,
      "renderMs": 4.2
    },
    {
      "refreshHz": 162,
      "renderMs": 3.36
    },
    {
      "refreshHz": 84,
      "renderMs": 6.3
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
    const evalWl = (hz, rMs) => {
      const budgetMs = 1000 / hz;
      const totalFrameMs = rMs + v.gpuSubmitMs;
      const marginMs = budgetMs - totalFrameMs;
      const utilPct = (totalFrameMs / budgetMs) * 100;
      const sustainableFps = Math.min(hz, 1000 / totalFrameMs);
      const inputToPhotonMs = totalFrameMs + budgetMs * (v.swapBuffers - 1.5);
      return { budgetMs, totalFrameMs, marginMs, utilPct, sustainableFps, inputToPhotonMs };
    };
    const w = evalWl(v.refreshHz, v.renderMs);
    const wPlus1 = evalWl(v.refreshHz, v.renderMs + 1);
    const frameBytes = v.widthPx * v.heightPx * 4;
    const scanoutGbSec = (frameBytes * v.refreshHz) / 1e9;
    const compositorPixelRateMpps = (v.widthPx * v.heightPx) / (v.renderMs / 1000) / 1e6;
    const vblankMissFactor = w.totalFrameMs / w.budgetMs;
    return {
      vsyncBudgetMs: r(w.budgetMs, 4),
      criticalFrameTimeMs: r(w.totalFrameMs, 3),
      pacingMarginMs: r(w.marginMs, 4),
      budgetUtilizationPct: r(w.utilPct, 2),
      vblankRatioX: r(vblankMissFactor, 4),
      maxSustainableFps: r(w.sustainableFps, 2),
      estInputToPhotonMs: r(w.inputToPhotonMs, 3),
      scanoutBandwidthGbSec: r(scanoutGbSec, 3),
      compositorShadeRateMpps: r(compositorPixelRateMpps, 2),
      dUtilPctPer1MsRender: r(wPlus1.utilPct - w.utilPct, 3),
      domainVerified: w.budgetMs > 0 && w.sustainableFps > 0 && scanoutGbSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
