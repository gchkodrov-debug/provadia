// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-011 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: ASTROLABE_STEREOGRAPHIC_ALMUCANTAR_RETICLE
// Title: SC-011 — Sovereign Craft Parametric CAD, Stonework & Horology Module #11
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

function compileRealBinaryGlb(boxes) {
  const pos = [], idx = [];
  const addBox = (cx, cy, cz, sx, sy, sz) => {
    const base = pos.length / 3, hx = sx / 2, hy = sy / 2, hz = sz / 2;
    [[cx-hx,cy-hy,cz-hz],[cx+hx,cy-hy,cz-hz],[cx+hx,cy+hy,cz-hz],[cx-hx,cy+hy,cz-hz],[cx-hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz+hz]].forEach((p) => pos.push(...p));
    [0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,3,2,6,3,6,7,0,3,7,0,7,4,1,5,6,1,6,2].forEach((i) => idx.push(base + i));
  };
  for (const b of boxes) addBox(b[0], b[1], b[2], b[3], b[4], b[5]);
  const posBytes = Buffer.from(new Float32Array(pos).buffer);
  const idxBytes = Buffer.from(new Uint32Array(idx).buffer);
  const pad4 = (n) => (4 - (n % 4)) % 4;
  const binBuf = Buffer.concat([posBytes, idxBytes, Buffer.alloc(pad4(posBytes.length + idxBytes.length))]);
  const jsonStr = JSON.stringify({ asset: { version: '2.0', generator: 'PROVADIA-v80-CSG' }, buffers: [{ byteLength: binBuf.length }], bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: posBytes.length }, { buffer: 0, byteOffset: posBytes.length, byteLength: idxBytes.length }], accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3' }, { bufferView: 1, componentType: 5125, count: idx.length, type: 'SCALAR' }], meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }] });
  const jsonPad = Buffer.from(jsonStr.padEnd(jsonStr.length + pad4(Buffer.byteLength(jsonStr)), ' '));
  const glb = Buffer.alloc(28 + jsonPad.length + binBuf.length);
  glb.writeUInt32LE(0x46546c67, 0); glb.writeUInt32LE(2, 4); glb.writeUInt32LE(glb.length, 8);
  glb.writeUInt32LE(jsonPad.length, 12); glb.writeUInt32LE(0x4e4f534a, 16); jsonPad.copy(glb, 20);
  glb.writeUInt32LE(binBuf.length, 20 + jsonPad.length); glb.writeUInt32LE(0x004e4942, 24 + jsonPad.length); binBuf.copy(glb, 28 + jsonPad.length);
  return { measuredVertices: pos.length / 3, measuredTriangles: idx.length / 3, glbByteLength: glb.length, glbSha256: crypto.createHash('sha256').update(glb).digest('hex') };
}

export const SKU_META = Object.freeze({
  "skuId": "SC-011",
  "safeSku": "SC-011",
  "title": "SC-011 — Sovereign Craft Parametric CAD, Stonework & Horology Module #11",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 99,
  "domainAlgorithm": "ASTROLABE_STEREOGRAPHIC_ALMUCANTAR_RETICLE",
  "strata4": [
    "CAPRICORN SCALING",
    "STAR CIRCLE PROJECTION",
    "ALMUCANTAR & CONFORMAL",
    "BRASS TYMPAN GLB"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "declinationDeg",
      "label": "Star Declination (deg)",
      "def": 38.7
    },
    {
      "k": "tympanRadiusMm",
      "label": "Plate Radius (mm)",
      "def": 90
    }
  ],
  "inputConstraints": [
    {
      "k": "declinationDeg",
      "type": "number",
      "min": -45,
      "max": 89.5,
      "unit": "deg star declination",
      "integer": false
    },
    {
      "k": "tympanRadiusMm",
      "type": "number",
      "min": 20,
      "max": 300,
      "unit": "mm tympan plate radius",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "obliquityDeg",
      "label": "Ecliptic obliquity",
      "def": 23.439,
      "min": 22,
      "max": 25,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "observerLatDeg",
      "label": "Plate observer latitude",
      "def": 43.176,
      "min": 10,
      "max": 75,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "almucantarAltDeg",
      "label": "Target almucantar altitude",
      "def": 30,
      "min": 5,
      "max": 85,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "plateThicknessMm",
      "label": "Brass plate thickness",
      "def": 2.2,
      "min": 0.8,
      "max": 8,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "stereographicStarRadiusMm": "mm",
    "almucantarRadiusMm": "mm",
    "brassPlateMassG": "g"
  },
  "exampleInputs": [
    {
      "declinationDeg": 38.7,
      "tympanRadiusMm": 90
    },
    {
      "declinationDeg": 52.245,
      "tympanRadiusMm": 72
    },
    {
      "declinationDeg": 27.09,
      "tympanRadiusMm": 135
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
    const dec = v.declinationDeg;
    const R = v.tympanRadiusMm;
    const d2r = Math.PI / 180;
    const eps = v.obliquityDeg;
    const lat = v.observerLatDeg;
    const alt = v.almucantarAltDeg;
    
    const rEquatorMm = R / Math.tan(((90 + eps) * d2r) / 2);
    const rCancerMm = rEquatorMm * Math.tan(((90 - eps) * d2r) / 2);
    const rStarCircleMm = rEquatorMm * Math.tan(((90 - dec) * d2r) / 2);
    const tropicScaleRatio = rStarCircleMm / R;
    const conformalScaleFactor = 2 / (1 + Math.sin(dec * d2r));
    
    const denom = Math.sin(lat * d2r) + Math.sin(alt * d2r);
    const almucantarOffsetMm = rEquatorMm * Math.cos(lat * d2r) / denom;
    const almucantarRadiusMm = rEquatorMm * Math.cos(alt * d2r) / denom;
    
    const culminationAltDeg = 90 - Math.abs(lat - dec);
    const starEngraveLenMm = 2 * Math.PI * rStarCircleMm;
    const brassPlateMassG = (Math.PI * Math.pow(R / 10, 2) * (v.plateThicknessMm / 10)) * 8.5;
    
    const segs = Math.max(4, Math.min(28, Math.round(R / 12)));
    const boxes = Array.from({ length: segs }, (_, i) => {
      const th = (i / segs) * 2 * Math.PI;
      const rClamped = Math.min(R, rStarCircleMm);
      return [(rClamped * Math.cos(th)) / 1000, v.plateThicknessMm / 2000, (rClamped * Math.sin(th)) / 1000, 0.004, v.plateThicknessMm / 1000, 0.004];
    });
    const glb = compileRealBinaryGlb(boxes);
    const dRadiusPerDegDec = (rEquatorMm * Math.tan(((90 - (dec + 1)) * d2r) / 2)) - rStarCircleMm;
    
    return {
      equatorCircleRadiusMm: r(rEquatorMm, 3),
      tropicCancerRadiusMm: r(rCancerMm, 3),
      stereographicStarRadiusMm: r(rStarCircleMm, 3),
      tropicScaleRatio: r(tropicScaleRatio, 4),
      conformalScaleFactor: r(conformalScaleFactor, 4),
      almucantarCenterYMm: r(almucantarOffsetMm, 3),
      almucantarRadiusMm: r(almucantarRadiusMm, 3),
      meridianCulminationDeg: r(culminationAltDeg, 2),
      engravedCircleLenMm: r(starEngraveLenMm, 2),
      brassPlateMassG: r(brassPlateMassG, 2),
      dStarRadiusPerDegDecMm: r(dRadiusPerDegDec, 4),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: rStarCircleMm > 0 && rCancerMm < rEquatorMm && brassPlateMassG > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
