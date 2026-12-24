// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-17 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: SOLAR_SHADOW_SLOPE_PENUMBRA_OPTICS
// Title: SP-17 — Spatial 3D, PBR & Horology Blade #17
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-17",
  "safeSku": "SP-17",
  "title": "SP-17 — Spatial 3D, PBR & Horology Blade #17",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "SOLAR_SHADOW_SLOPE_PENUMBRA_OPTICS",
  "strata4": [
    "SLOPE RAY INTERSECT",
    "EAST/NORTH SHADOW VEC",
    "UMBRA & PENUMBRA BLUR",
    "SENSITIVITY GRADIENT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "towerHeightM",
      "label": "Tower Height (m)",
      "def": 84
    },
    {
      "k": "solarAltDeg",
      "label": "Solar Altitude (deg)",
      "def": 38
    }
  ],
  "inputConstraints": [
    {
      "k": "towerHeightM",
      "type": "number",
      "min": 1,
      "max": 1000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "solarAltDeg",
      "type": "number",
      "min": 2,
      "max": 89,
      "unit": "deg",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "solarAzimuthDeg",
      "label": "Solar azimuth from North",
      "def": 218,
      "min": 0,
      "max": 360,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "groundSlopeDeg",
      "label": "Courtyard slope along shadow",
      "def": 2.5,
      "min": -15,
      "max": 15,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "solarDiskDeg",
      "label": "Apparent solar angular diameter",
      "def": 0.533,
      "min": 0.51,
      "max": 0.55,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "towerWidthM",
      "label": "Tower plan width",
      "def": 18,
      "min": 2,
      "max": 120,
      "unit": "m",
      "integer": false
    },
    {
      "k": "towerDepthM",
      "label": "Tower plan depth",
      "def": 14,
      "min": 2,
      "max": 120,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "flatShadowLengthM": "m",
    "slopeShadowLengthM": "m",
    "penumbraBlurWidthM": "m",
    "shadowFootprintM2": "m2"
  },
  "exampleInputs": [
    {
      "towerHeightM": 84,
      "solarAltDeg": 38
    },
    {
      "towerHeightM": 113.4,
      "solarAltDeg": 30.4
    },
    {
      "towerHeightM": 58.8,
      "solarAltDeg": 57
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.solarAltDeg <= v.groundSlopeDeg + 0.5) return 'solarAltDeg must exceed groundSlopeDeg + 0.5 deg';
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
    const calcShadow = (h, altDeg) => {
      const alt = (altDeg * Math.PI) / 180;
      const slope = (v.groundSlopeDeg * Math.PI) / 180;
      const flatLen = h / Math.tan(alt);
      const slopeLen = h / Math.max(1e-4, Math.tan(alt) - Math.tan(slope));
      const slantDist = Math.hypot(h, flatLen);
      const penumbraNormalM = slantDist * 2 * Math.tan((v.solarDiskDeg * Math.PI) / 360);
      const penumbraGroundM = penumbraNormalM / Math.sin(alt);
      const umbraGroundM = Math.max(0, slopeLen - penumbraGroundM * 0.5);
      const shAzRad = ((v.solarAzimuthDeg + 180) * Math.PI) / 180;
      const eastM = slopeLen * Math.sin(shAzRad);
      const northM = slopeLen * Math.cos(shAzRad);
      const projWidth = v.towerWidthM * Math.abs(Math.cos(shAzRad)) + v.towerDepthM * Math.abs(Math.sin(shAzRad));
      const footprintM2 = projWidth * slopeLen + v.towerWidthM * v.towerDepthM;
      const directRatio = Math.sin(alt) * Math.exp(-0.14 / Math.sin(alt));
      return { flatLen, slopeLen, slantDist, penumbraGroundM, umbraGroundM, eastM, northM, footprintM2, zenithDeg: 90 - altDeg, directRatio };
    };
    const m = calcShadow(v.towerHeightM, v.solarAltDeg);
    const mPlus = calcShadow(v.towerHeightM, Math.min(89, v.solarAltDeg + 0.5));
    const dLenDAlt = (mPlus.slopeLen - m.slopeLen) / (Math.min(89, v.solarAltDeg + 0.5) - v.solarAltDeg);
    return {
      zenithAngleDeg: r(m.zenithDeg, 2),
      flatShadowLengthM: r(m.flatLen, 2),
      slopeShadowLengthM: r(m.slopeLen, 2),
      shadowRaySlantM: r(m.slantDist, 2),
      shadowVectorEastM: r(m.eastM, 2),
      shadowVectorNorthM: r(m.northM, 2),
      penumbraBlurWidthM: r(m.penumbraGroundM, 3),
      umbraCoreLengthM: r(m.umbraGroundM, 2),
      shadowFootprintM2: r(m.footprintM2, 1),
      relativeDirectInsolation: r(m.directRatio, 4),
      dShadowLenPerDegAlt: r(dLenDAlt, 3),
      domainVerified: m.slopeLen > 0 && m.penumbraGroundM > 0 && m.footprintM2 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
