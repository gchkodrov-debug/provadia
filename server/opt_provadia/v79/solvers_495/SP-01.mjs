// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-01 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: KOOIMA_OFFAXIS_STEREO_FRUSTUM
// Title: SP-01 — Spatial 3D, PBR & Horology Blade #01
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-01",
  "safeSku": "SP-01",
  "title": "SP-01 — Spatial 3D, PBR & Horology Blade #01",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "KOOIMA_OFFAXIS_STEREO_FRUSTUM",
  "strata4": [
    "EYE-TO-SCREEN BASIS",
    "KOOIMA CORNER PROJECTION",
    "STEREO IPD SKEW PAIR",
    "Z-BUFFER PRECISION SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "viewerDistCm",
      "label": "Eye Distance (cm)",
      "def": 62
    },
    {
      "k": "screenWidthCm",
      "label": "Screen Width (cm)",
      "def": 59.7
    }
  ],
  "inputConstraints": [
    {
      "k": "viewerDistCm",
      "type": "number",
      "min": 12,
      "max": 400,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "screenWidthCm",
      "type": "number",
      "min": 10,
      "max": 500,
      "unit": "cm",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "aspectRatio",
      "label": "Display aspect ratio",
      "def": 1.7778,
      "min": 0.5,
      "max": 4,
      "unit": "W:H",
      "integer": false
    },
    {
      "k": "headOffsetXCm",
      "label": "Head lateral offset",
      "def": 4.5,
      "min": -200,
      "max": 200,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "headOffsetYCm",
      "label": "Head vertical offset",
      "def": 2,
      "min": -200,
      "max": 200,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "ipdMm",
      "label": "Interpupillary distance",
      "def": 63.5,
      "min": 40,
      "max": 90,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "nearPlaneCm",
      "label": "Near clip plane",
      "def": 5,
      "min": 0.5,
      "max": 100,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "farPlaneCm",
      "label": "Far clip plane",
      "def": 500,
      "min": 50,
      "max": 50000,
      "unit": "cm",
      "integer": false
    }
  ],
  "outputUnits": {
    "horizontalFovDeg": "deg",
    "verticalFovDeg": "deg",
    "diagonalFovDeg": "deg",
    "screenHeightCm": "cm",
    "depthQuantumAtScreenMm": "mm"
  },
  "exampleInputs": [
    {
      "viewerDistCm": 62,
      "screenWidthCm": 59.7
    },
    {
      "viewerDistCm": 83.7,
      "screenWidthCm": 47.76
    },
    {
      "viewerDistCm": 43.4,
      "screenWidthCm": 89.55
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.farPlaneCm <= v.nearPlaneCm * 4) return 'farPlaneCm must exceed 4 * nearPlaneCm';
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
    const d = v.viewerDistCm, w = v.screenWidthCm, h = w / v.aspectRatio;
    const n = v.nearPlaneCm, f = v.farPlaneCm;
    const buildFrustum = (ex, ey, ez) => {
      const s = n / ez;
      const l = (-w / 2 - ex) * s, ri = (w / 2 - ex) * s;
      const b = (-h / 2 - ey) * s, t = (h / 2 - ey) * s;
      const hFov = (Math.atan((w / 2 - ex) / ez) + Math.atan((w / 2 + ex) / ez)) * 180 / Math.PI;
      const vFov = (Math.atan((h / 2 - ey) / ez) + Math.atan((h / 2 + ey) / ez)) * 180 / Math.PI;
      const p00 = (2 * n) / (ri - l), p11 = (2 * n) / (t - b);
      const p02 = (ri + l) / (ri - l), p12 = (t + b) / (t - b);
      return { l, ri, b, t, hFov, vFov, p00, p11, p02, p12 };
    };
    const mono = buildFrustum(v.headOffsetXCm, v.headOffsetYCm, d);
    const halfIpdCm = v.ipdMm / 20;
    const leftEye = buildFrustum(v.headOffsetXCm - halfIpdCm, v.headOffsetYCm, d);
    const rightEye = buildFrustum(v.headOffsetXCm + halfIpdCm, v.headOffsetYCm, d);
    const stereoSkewDelta = Math.abs(rightEye.p02 - leftEye.p02);
    const screenDiagCm = Math.hypot(w, h);
    const diagFovDeg = 2 * Math.atan((screenDiagCm / 2) / d) * 180 / Math.PI;
    const zQuantumScreenMm = ((d * d) / (n * (f / (f - n)))) * (1 / 16777215) * 10;
    const monoPerturb = buildFrustum(v.headOffsetXCm, v.headOffsetYCm, d + 1);
    const hFovSensDegPerCm = monoPerturb.hFov - mono.hFov;
    const vergenceScreenDeg = (Math.atan(halfIpdCm / d) * 2) * 180 / Math.PI;
    return {
      horizontalFovDeg: r(mono.hFov, 3),
      verticalFovDeg: r(mono.vFov, 3),
      diagonalFovDeg: r(diagFovDeg, 3),
      screenHeightCm: r(h, 2),
      nearLeftCm: r(mono.l, 4),
      nearRightCm: r(mono.ri, 4),
      nearBottomCm: r(mono.b, 4),
      nearTopCm: r(mono.t, 4),
      projP00: r(mono.p00, 5),
      projP11: r(mono.p11, 5),
      projSkewX: r(mono.p02, 5),
      projSkewY: r(mono.p12, 5),
      stereoSkewDelta: r(stereoSkewDelta, 5),
      vergenceAngleAtScreenDeg: r(vergenceScreenDeg, 4),
      depthQuantumAtScreenMm: sig(zQuantumScreenMm, 5),
      hFovSensitivityDegPerCm: r(hFovSensDegPerCm, 5),
      domainVerified: mono.hFov > 0 && mono.hFov < 175 && mono.ri > mono.l && mono.t > mono.b
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
