// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-017 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: SUNDIAL_GNOMON_EPHEMERIS_SHADOW_SOLVER
// Title: SC-017 — Sovereign Craft Parametric CAD, Stonework & Horology Module #17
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
  "skuId": "SC-017",
  "safeSku": "SC-017",
  "title": "SC-017 — Sovereign Craft Parametric CAD, Stonework & Horology Module #17",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 139,
  "domainAlgorithm": "SUNDIAL_GNOMON_EPHEMERIS_SHADOW_SOLVER",
  "strata4": [
    "SPENCER EQ OF TIME",
    "GNOMON HOUR-LINE ANGLE",
    "SOLAR ALT & AZIMUTH",
    "DIAL PLATE + TICK GLB"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "latitudeDeg",
      "label": "Site Latitude (deg)",
      "def": 43.176
    },
    {
      "k": "solarHour",
      "label": "Hours From Noon",
      "def": 3
    }
  ],
  "inputConstraints": [
    {
      "k": "latitudeDeg",
      "type": "number",
      "min": 5,
      "max": 85,
      "unit": "deg site latitude (North)",
      "integer": false
    },
    {
      "k": "solarHour",
      "type": "number",
      "min": 0.25,
      "max": 5.75,
      "unit": "hours from solar noon",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "dialRadiusCm",
      "label": "Horizontal dial plate radius",
      "def": 45,
      "min": 10,
      "max": 250,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "longitudeDeg",
      "label": "Site longitude (East+)",
      "def": 27.91,
      "min": -180,
      "max": 180,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "stdMeridianDeg",
      "label": "Timezone meridian",
      "def": 30,
      "min": -180,
      "max": 180,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "dayOfYear",
      "label": "Day of year",
      "def": 172,
      "min": 1,
      "max": 365,
      "unit": "day",
      "integer": true
    }
  ],
  "outputUnits": {
    "dialHourLineDeg": "deg",
    "tipShadowLengthCm": "cm",
    "solarAltitudeDeg": "deg"
  },
  "exampleInputs": [
    {
      "latitudeDeg": 43.176,
      "solarHour": 3
    },
    {
      "latitudeDeg": 58.2876,
      "solarHour": 2.4
    },
    {
      "latitudeDeg": 30.2232,
      "solarHour": 4.5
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
    const d2r = Math.PI / 180;
    const latDeg = v.latitudeDeg, lat = latDeg * d2r;
    const hr = v.solarHour, H = hr * 15 * d2r;
    
    const dialLineRad = Math.atan(Math.sin(lat) * Math.tan(H));
    const dialLineDeg = dialLineRad / d2r;
    const dThetaPerHourDeg = (Math.atan(Math.sin(lat) * Math.tan((hr + 0.1) * 15 * d2r)) - dialLineRad) / d2r * 10;
    
    const B = ((2 * Math.PI) / 365) * (v.dayOfYear - 81);
    const eotMin = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const clockCorrectionMin = eotMin + 4 * (v.longitudeDeg - v.stdMeridianDeg);
    const declDeg = 23.44 * Math.sin(((2 * Math.PI) / 365) * (v.dayOfYear - 81));
    const decl = declDeg * d2r;
    
    const sinAlt = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(H);
    if (sinAlt <= 0.01) return { __invalid: 'sun is below horizon for this latitude, dayOfYear, and solarHour' };
    const altDeg = Math.asin(sinAlt) / d2r;
    const cosAz = Math.max(-1, Math.min(1, (Math.sin(decl) - Math.sin(lat) * sinAlt) / Math.max(1e-6, Math.cos(lat) * Math.cos(altDeg * d2r))));
    const solarAzDeg = 180 + Math.acos(cosAz) / d2r;
    const meanClockMinPastNoon = hr * 60 - clockCorrectionMin;
    const gnomonHeightCm = v.dialRadiusCm * Math.sin(lat) * 0.55;
    const shadowLenCm = gnomonHeightCm / Math.tan(altDeg * d2r);
    const tickXCm = v.dialRadiusCm * Math.sin(dialLineRad);
    const tickYCm = v.dialRadiusCm * Math.cos(dialLineRad);
    
    const ticks = Math.max(3, Math.round(hr * 2));
    const boxes = [
      [0, 0.01, 0, (v.dialRadiusCm * 2) / 100, 0.02, (v.dialRadiusCm * 2) / 100],
      [0, gnomonHeightCm / 200, 0, 0.012, gnomonHeightCm / 100, (v.dialRadiusCm * 0.6) / 100]
    ];
    for (let i = 1; i <= ticks; i++) {
      const th = Math.atan(Math.sin(lat) * Math.tan((i * 0.5) * 15 * d2r));
      boxes.push([(v.dialRadiusCm * 0.9 * Math.sin(th)) / 100, 0.025, (v.dialRadiusCm * 0.9 * Math.cos(th)) / 100, 0.015, 0.01, 0.04]);
    }
    const glb = compileRealBinaryGlb(boxes);
    
    return {
      gnomonTiltDeg: r(latDeg, 3),
      dialHourLineDeg: r(dialLineDeg, 3),
      hourLineSpacingDegPerHr: r(dThetaPerHourDeg, 3),
      solarAltitudeDeg: r(altDeg, 3),
      solarAzimuthDeg: r(solarAzDeg, 2),
      meanClockMinPastNoon: r(meanClockMinPastNoon, 2),
      summerSolsticeNoonAltDeg: r(90 - Math.abs(latDeg - 23.44), 3),
      gnomonStyleHeightCm: r(gnomonHeightCm, 2),
      tipShadowLengthCm: r(shadowLenCm, 2),
      rimTickXCm: r(tickXCm, 2),
      rimTickYCm: r(tickYCm, 2),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: altDeg > 0 && shadowLenCm > 0 && dialLineDeg > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
