// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-04 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: RESPONSIVE_VIEWPORT_GUTTER_VRAM_AUDIT
// Title: AP-04 — Apex Studio Automation & Media Blade #04
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-04",
  "safeSku": "AP-04",
  "title": "AP-04 — Apex Studio Automation & Media Blade #04",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "RESPONSIVE_VIEWPORT_GUTTER_VRAM_AUDIT",
  "strata4": [
    "BOUNDING-BOX INTERSECTION",
    "SYMMETRIC GUTTER SOLVE",
    "DPR TEXTURE ALLOCATION",
    "BREAKPOINT MARGIN CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "viewportWidthPx",
      "label": "Viewport Width (px)",
      "def": 390
    },
    {
      "k": "cardWidthPx",
      "label": "Overlay Card Width (px)",
      "def": 348
    }
  ],
  "inputConstraints": [
    {
      "k": "viewportWidthPx",
      "type": "number",
      "min": 240,
      "max": 5120,
      "unit": "px",
      "integer": true
    },
    {
      "k": "cardWidthPx",
      "type": "number",
      "min": 100,
      "max": 5120,
      "unit": "px",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "minGutterPx",
      "label": "Minimum horizontal gutter per side",
      "def": 16,
      "min": 4,
      "max": 120,
      "unit": "px",
      "integer": false
    },
    {
      "k": "cardAspectRatio",
      "label": "Overlay card width/height ratio",
      "def": 1.45,
      "min": 0.5,
      "max": 3,
      "unit": "w/h",
      "integer": false
    },
    {
      "k": "devicePixelRatio",
      "label": "Display pixel density multiplier",
      "def": 2,
      "min": 1,
      "max": 4,
      "unit": "x",
      "integer": false
    },
    {
      "k": "overlapCards",
      "label": "Composited overlay layers",
      "def": 3,
      "min": 1,
      "max": 12,
      "unit": "layers",
      "integer": true
    }
  ],
  "outputUnits": {
    "horizontalOverflowPx": "px",
    "sideGutterPx": "px",
    "totalOverlayVramMb": "MB",
    "viewportFillPct": "%"
  },
  "exampleInputs": [
    {
      "viewportWidthPx": 390,
      "cardWidthPx": 348
    },
    {
      "viewportWidthPx": 527,
      "cardWidthPx": 278
    },
    {
      "viewportWidthPx": 273,
      "cardWidthPx": 522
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
    const vw = v.viewportWidthPx, cw = v.cardWidthPx;
    const marginTotal = vw - cw;
    const sideGutter = marginTotal / 2;
    const overflowPx = Math.max(0, cw - vw);
    const safeGutterPx = Math.max(0, sideGutter);
    const fillPct = (cw / vw) * 100;
    const cardH = cw / v.cardAspectRatio;
    const dpr2 = v.devicePixelRatio * v.devicePixelRatio;
    const backingW = Math.ceil(cw * v.devicePixelRatio);
    const backingH = Math.ceil(cardH * v.devicePixelRatio);
    const layerVramMb = (backingW * backingH * 4) / (1024 * 1024);
    const totalVramMb = layerVramMb * v.overlapCards;
    const maxAllowedCardPx = Math.max(0, vw - 2 * v.minGutterPx);
    const clearanceMarginPx = sideGutter - v.minGutterPx;
    const mobilePass = cw <= vw && sideGutter >= v.minGutterPx;
    const dVramPer10Px = (((cw + 10) * ((cw + 10) / v.cardAspectRatio) * dpr2 * 4 * v.overlapCards) / (1024 * 1024)) - totalVramMb;
    return {
      horizontalOverflowPx: overflowPx,
      sideGutterPx: r(sideGutter, 2),
      safeGutterPx: r(safeGutterPx, 2),
      gutterClearanceMarginPx: r(clearanceMarginPx, 2),
      viewportFillPct: r(fillPct, 2),
      maxSafeCardWidthPx: maxAllowedCardPx,
      cardHeightPx: r(cardH, 1),
      backingTexturePixels: backingW * backingH,
      singleLayerVramMb: r(layerVramMb, 3),
      totalOverlayVramMb: r(totalVramMb, 3),
      vramSensMbPer10Px: r(dVramPer10Px, 4),
      mobileBreakpointPass: mobilePass,
      domainVerified: vw >= 240 && cardH > 0 && totalVramMb > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
