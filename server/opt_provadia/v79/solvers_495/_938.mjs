// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #938 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: WEBXR_VAC_IPD_LIFESCALE_CALIBRATION
// Title: #938 — WebXR Vision Pro & Android XR Life-Scale Calibration Rig
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#938",
  "safeSku": "_938",
  "title": "#938 — WebXR Vision Pro & Android XR Life-Scale Calibration Rig",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 329,
  "domainAlgorithm": "WEBXR_VAC_IPD_LIFESCALE_CALIBRATION",
  "strata4": [
    "BINOCULAR STEREO OPTICS",
    "VAC DIOPTER COMFORT",
    "SCALE ERROR MODEL",
    "HORIZON & PPD CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ipdMm",
      "label": "Interpupillary Distance (mm)",
      "def": 63.5
    },
    {
      "k": "floorOffsetM",
      "label": "Eye-to-Floor Height (m)",
      "def": 1.68
    }
  ],
  "inputConstraints": [
    {
      "k": "ipdMm",
      "type": "number",
      "min": 40,
      "max": 90,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "floorOffsetM",
      "type": "number",
      "min": 0.6,
      "max": 2.4,
      "unit": "m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "displayFovHDeg",
      "label": "Horizontal binocular FOV",
      "def": 100,
      "min": 60,
      "max": 140,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "perEyeResPx",
      "label": "Per-eye horizontal pixels",
      "def": 3660,
      "min": 1024,
      "max": 6000,
      "unit": "px",
      "integer": true
    },
    {
      "k": "maxVergenceErrRad",
      "label": "Vergence error limit",
      "def": 0.02,
      "min": 0.005,
      "max": 0.05,
      "unit": "rad",
      "integer": false
    },
    {
      "k": "focalPlaneM",
      "label": "Optical focal plane",
      "def": 1.5,
      "min": 0.5,
      "max": 5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "vacThresholdDiopters",
      "label": "VAC comfort budget",
      "def": 0.33,
      "min": 0.15,
      "max": 0.75,
      "unit": "D",
      "integer": false
    }
  ],
  "outputUnits": {
    "ipdMeters": "m",
    "comfortableVergenceMinM": "m",
    "groundSightDist15DegM": "m",
    "effectiveAngularPpd": "px/deg"
  },
  "exampleInputs": [
    {
      "ipdMm": 63.5,
      "floorOffsetM": 1.68
    },
    {
      "ipdMm": 85.725,
      "floorOffsetM": 1.344
    },
    {
      "ipdMm": 44.45,
      "floorOffsetM": 2.4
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
    const evalRig = (ipdMm, eyeH) => {
      const ipdM = ipdMm / 1000;
      const vergenceMinM = ipdM / Math.tan(v.maxVergenceErrRad);
      const panumRad = 0.0058; // ~20 arcmin Panum fusional area limit
      const panumNearM = (ipdM * v.focalPlaneM) / (ipdM + v.focalPlaneM * panumRad);
      const panumFarM = (ipdM * v.focalPlaneM) / Math.max(1e-4, ipdM - v.focalPlaneM * panumRad);
      const scaleBiasPerMmPct = (1.0 / ipdMm) * 100;
      const nominalScaleRatio = (ipdMm / 63.5) * (eyeH / 1.68);
      const reachDisparityDeg = 2 * Math.atan(ipdM / (2 * eyeH)) * 180 / Math.PI;
      const horizonPitchAt5mDeg = Math.atan(eyeH / 5) * 180 / Math.PI;
      const floorGroundReach15DegM = eyeH / Math.tan((15 * Math.PI) / 180);
      const angularPpd = (v.perEyeResPx / v.displayFovHDeg) * (1 - Math.abs(ipdMm - 63.5) * 0.002);
      const stereoMinResDepthMm = (eyeH * eyeH * (Math.PI / 180 / angularPpd) / ipdM) * 1000;
      return { ipdM, vergenceMinM, panumNearM, panumFarM, scaleBiasPerMmPct, nominalScaleRatio, reachDisparityDeg, horizonPitchAt5mDeg, floorGroundReach15DegM, angularPpd, stereoMinResDepthMm };
    };
    const m = evalRig(v.ipdMm, v.floorOffsetM);
    const mPlus = evalRig(v.ipdMm + 1, v.floorOffsetM);
    const dDepthQuantumPerMm = (mPlus.stereoMinResDepthMm - m.stereoMinResDepthMm) / 1000;
    return {
      ipdMeters: r(m.ipdM, 4),
      comfortableVergenceMinM: r(m.vergenceMinM, 3),
      effectiveScaleRatio: r(m.nominalScaleRatio, 4),
      scaleErrorPer1MmIpdPct: r(m.scaleBiasPerMmPct, 3),
      disparityAtStatureDeg: r(m.reachDisparityDeg, 4),
      horizonDepressionAt5mDeg: r(m.horizonPitchAt5mDeg, 2),
      groundSightDist15DegM: r(m.floorGroundReach15DegM, 3),
      effectiveAngularPpd: r(m.angularPpd, 2),
      stereoDepthQuantumAtEyeM: r(m.stereoMinResDepthMm / 1000, 5),
      panumFusionalSpanM: r(m.panumFarM - m.panumNearM, 3),
      dDepthQuantumMPerMmIpd: sig(dDepthQuantumPerMm, 4),
      domainVerified: m.ipdM >= 0.04 && m.ipdM <= 0.09 && m.angularPpd > 10
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
