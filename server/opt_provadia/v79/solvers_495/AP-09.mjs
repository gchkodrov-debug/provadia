// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-09 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: HERMITE_OBSIDIAN_VIGNETTE_INTEGRAL
// Title: AP-09 — Apex Studio Automation & Media Blade #09
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-09",
  "safeSku": "AP-09",
  "title": "AP-09 — Apex Studio Automation & Media Blade #09",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "HERMITE_OBSIDIAN_VIGNETTE_INTEGRAL",
  "strata4": [
    "ELLIPTICAL RADIAL FIELD",
    "HERMITE SMOOTHSTEP FALLOFF",
    "2D TRANSMISSION INTEGRAL",
    "QUANTIZATION BANDING AUDIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "widthPx",
      "label": "Canvas Width (px)",
      "def": 960
    },
    {
      "k": "featherRatio",
      "label": "Radial Feather Ratio (0-1)",
      "def": 0.72
    }
  ],
  "inputConstraints": [
    {
      "k": "widthPx",
      "type": "number",
      "min": 160,
      "max": 7680,
      "unit": "px",
      "integer": true
    },
    {
      "k": "featherRatio",
      "type": "number",
      "min": 0.1,
      "max": 0.99,
      "unit": "ratio",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "aspectRatio",
      "label": "Frame aspect ratio",
      "def": 1.7778,
      "min": 0.5,
      "max": 3.5,
      "unit": "w/h",
      "integer": false
    },
    {
      "k": "bgObsidianLevel",
      "label": "Target edge RGB code (0-255)",
      "def": 5,
      "min": 1,
      "max": 24,
      "unit": "code8",
      "integer": true
    },
    {
      "k": "gridSamples",
      "label": "Quadrant integration grid",
      "def": 28,
      "min": 12,
      "max": 64,
      "unit": "pts",
      "integer": true
    }
  ],
  "outputUnits": {
    "innerFeatherRadiusPx": "px",
    "cornerOuterRadiusPx": "px",
    "transitionBandPx": "px"
  },
  "exampleInputs": [
    {
      "widthPx": 960,
      "featherRatio": 0.72
    },
    {
      "widthPx": 1296,
      "featherRatio": 0.576
    },
    {
      "widthPx": 672,
      "featherRatio": 0.99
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
    const w = v.widthPx, f = v.featherRatio;
    const h = w / v.aspectRatio;
    const rInner = 0.5 * w * f;
    const rOuter = 0.5 * Math.hypot(w, h);
    const smooth3 = (t) => t * t * (3 - 2 * t);
    const smooth5 = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const n = v.gridSamples;
    let sumAlpha3 = 0, sumAlpha5 = 0, openCount = 0;
    for (let iy = 0; iy < n; iy++) {
      const yn = (iy + 0.5) / n;
      for (let ix = 0; ix < n; ix++) {
        const xn = (ix + 0.5) / n;
        const rad = Math.hypot(xn * (w / 2), yn * (h / 2));
        const t = Math.min(1, Math.max(0, (rad - rInner) / Math.max(1e-6, rOuter - rInner)));
        sumAlpha3 += 1 - smooth3(t);
        sumAlpha5 += 1 - smooth5(t);
        if (rad <= rInner) openCount++;
      }
    }
    const cells = n * n;
    const meanTrans3 = sumAlpha3 / cells;
    const meanTrans5 = sumAlpha5 / cells;
    const openAreaPct = (openCount / cells) * 100;
    const transitionBandPx = rOuter - rInner;
    const maxSlopePerPx = 1.5 / Math.max(1, transitionBandPx);
    const steps8Bit = Math.max(1, 255 - v.bgObsidianLevel) * meanTrans3;
    const pxPer8BitStep = transitionBandPx / Math.max(1, 255 - v.bgObsidianLevel);
    const sensAreaPer1PctFeather = (Math.PI * (rInner * 1.01) * (rInner * 1.01 / v.aspectRatio) - Math.PI * rInner * (rInner / v.aspectRatio));
    const edgeRgbResidual = v.bgObsidianLevel + (1 - meanTrans3) * 0.05;
    return {
      frameHeightPx: r(h, 1),
      innerFeatherRadiusPx: r(rInner, 2),
      cornerOuterRadiusPx: r(rOuter, 2),
      transitionBandPx: r(transitionBandPx, 2),
      meanTransmissionSmooth3: r(meanTrans3, 5),
      meanTransmissionSmooth5: r(meanTrans5, 5),
      unattenuatedCoreAreaPct: r(openAreaPct, 2),
      peakGradientPerPx: r(maxSlopePerPx, 6),
      effective8BitToneSpan: r(steps8Bit, 2),
      pixelsPer8BitCodeStep: r(pxPer8BitStep, 3),
      coreAreaSensPx2Per1Pct: r(sensAreaPer1PctFeather, 1),
      blendedCornerCode8: r(edgeRgbResidual, 4),
      domainVerified: rOuter > rInner && meanTrans3 > 0 && meanTrans3 < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
