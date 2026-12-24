// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #939 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: HOLOGRAPHIC_OFFAXIS_DEPTH_WINDOW_141
// Title: #939 — Holographic Off-Axis Head-Tracked Spatial Depth-Window (#141)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#939",
  "safeSku": "_939",
  "title": "#939 — Holographic Off-Axis Head-Tracked Spatial Depth-Window (#141)",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 299,
  "domainAlgorithm": "HOLOGRAPHIC_OFFAXIS_DEPTH_WINDOW_141",
  "strata4": [
    "OFF-AXIS APERTURE FOV",
    "POP-OUT & RECESS PLANES",
    "STEREO PIXEL DISPARITY",
    "VAC DEPTH BUDGET"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "viewerDistCm",
      "label": "Head-Tracked Distance (cm)",
      "def": 58
    },
    {
      "k": "parallaxDepthCm",
      "label": "Window Depth (cm)",
      "def": 24
    }
  ],
  "inputConstraints": [
    {
      "k": "viewerDistCm",
      "type": "number",
      "min": 15,
      "max": 300,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "parallaxDepthCm",
      "type": "number",
      "min": 1,
      "max": 150,
      "unit": "cm",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "windowWidthCm",
      "label": "Display aperture width",
      "def": 59.7,
      "min": 15,
      "max": 300,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "ipdMm",
      "label": "Viewer IPD",
      "def": 63.5,
      "min": 40,
      "max": 90,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "slicePitchMm",
      "label": "Holographic depth slice pitch",
      "def": 4,
      "min": 0.5,
      "max": 20,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "panelWidthPx",
      "label": "Horizontal panel pixels",
      "def": 3840,
      "min": 640,
      "max": 8192,
      "unit": "px",
      "integer": true
    },
    {
      "k": "maxDepthDiopters",
      "label": "Comfort VAC budget",
      "def": 0.3,
      "min": 0.1,
      "max": 0.8,
      "unit": "D",
      "integer": false
    }
  ],
  "outputUnits": {
    "horizontalFovDeg": "deg",
    "frontPopoutPlaneCm": "cm",
    "rearRecessPlaneCm": "cm",
    "popoutDisparityPx": "px",
    "peakVacDiopters": "D"
  },
  "exampleInputs": [
    {
      "viewerDistCm": 58,
      "parallaxDepthCm": 24
    },
    {
      "viewerDistCm": 78.3,
      "parallaxDepthCm": 19.2
    },
    {
      "viewerDistCm": 40.6,
      "parallaxDepthCm": 36
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.parallaxDepthCm * 0.35 >= v.viewerDistCm - 5) return 'front pop-out plane too close to viewer eyes (<5 cm)';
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
    const evalHolo = (vdCm, pdCm) => {
      const halfW = v.windowWidthCm / 2;
      const hFovDeg = 2 * Math.atan(halfW / vdCm) * 180 / Math.PI;
      const popOutCm = pdCm * 0.35;
      const recessCm = pdCm * 0.65;
      const zNearCm = vdCm - popOutCm;
      const zFarCm = vdCm + recessCm;
      const ipdCm = v.ipdMm / 10;
      const popDispCm = Math.abs(ipdCm * (vdCm - zNearCm) / zNearCm);
      const farDispCm = Math.abs(ipdCm * (zFarCm - vdCm) / zFarCm);
      const pxPerCm = v.panelWidthPx / v.windowWidthCm;
      const popDispPx = popDispCm * pxPerCm;
      const farDispPx = farDispCm * pxPerCm;
      const popDispArcmin = 2 * Math.atan((popDispCm / 2) / vdCm) * 180 / Math.PI * 60;
      const vacNearD = Math.abs(100 / vdCm - 100 / zNearCm);
      const vacFarD = Math.abs(100 / vdCm - 100 / zFarCm);
      const maxVacD = Math.max(vacNearD, vacFarD);
      const layers = Math.max(2, Math.ceil((pdCm * 10) / v.slicePitchMm));
      const apertureRatio = v.windowWidthCm / vdCm;
      return { hFovDeg, zNearCm, zFarCm, popDispCm, farDispCm, popDispPx, farDispPx, popDispArcmin, maxVacD, layers, apertureRatio };
    };
    const m = evalHolo(v.viewerDistCm, v.parallaxDepthCm);
    const mPlus = evalHolo(v.viewerDistCm, v.parallaxDepthCm + 1);
    const dPopPxPerCm = mPlus.popDispPx - m.popDispPx;
    return {
      horizontalFovDeg: r(m.hFovDeg, 2),
      apertureRatio: r(m.apertureRatio, 4),
      parallaxDisparityRatio: r(v.parallaxDepthCm / v.viewerDistCm, 4),
      frontPopoutPlaneCm: r(m.zNearCm, 2),
      rearRecessPlaneCm: r(m.zFarCm, 2),
      popoutDisparityCm: r(m.popDispCm, 3),
      popoutDisparityPx: r(m.popDispPx, 1),
      recessDisparityPx: r(m.farDispPx, 1),
      popoutDisparityArcmin: r(m.popDispArcmin, 2),
      peakVacDiopters: r(m.maxVacD, 4),
      vacBudgetUtilPct: r((m.maxVacD / v.maxDepthDiopters) * 100, 1),
      holographicLayerCount: m.layers,
      dPopoutPxPerCmDepth: r(dPopPxPerCm, 2),
      domainVerified: m.hFovDeg > 0 && m.zNearCm >= 5 && m.layers >= 2
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
