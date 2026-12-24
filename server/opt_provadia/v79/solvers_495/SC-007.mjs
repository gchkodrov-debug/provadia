// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-007 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: VARNA_GOLD_TORUS_KNOT_BULLION_CASTING
// Title: SC-007 — Sovereign Craft Parametric CAD, Stonework & Horology Module #7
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
  "skuId": "SC-007",
  "safeSku": "SC-007",
  "title": "SC-007 — Sovereign Craft Parametric CAD, Stonework & Horology Module #7",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 139,
  "domainAlgorithm": "VARNA_GOLD_TORUS_KNOT_BULLION_CASTING",
  "strata4": [
    "TORUS & (P,Q) KNOT CURVE",
    "CURVATURE & BEND RADIUS",
    "KARAT ALLOY & VALUE",
    "KNOT SEGMENT GLB"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "majorRadiusMm",
      "label": "Torus R (mm)",
      "def": 28
    },
    {
      "k": "minorRadiusMm",
      "label": "Tube r (mm)",
      "def": 6
    }
  ],
  "inputConstraints": [
    {
      "k": "majorRadiusMm",
      "type": "number",
      "min": 5,
      "max": 250,
      "unit": "mm torus major radius R",
      "integer": false
    },
    {
      "k": "minorRadiusMm",
      "type": "number",
      "min": 0.5,
      "max": 80,
      "unit": "mm wire/tube radius r",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "pTwist",
      "label": "Longitudinal wind p",
      "def": 2,
      "min": 1,
      "max": 7,
      "unit": "wraps",
      "integer": true
    },
    {
      "k": "qTwist",
      "label": "Meridional wind q",
      "def": 3,
      "min": 2,
      "max": 11,
      "unit": "loops",
      "integer": true
    },
    {
      "k": "karat",
      "label": "Gold alloy purity",
      "def": 24,
      "min": 9,
      "max": 24,
      "unit": "kt",
      "integer": false
    },
    {
      "k": "goldSpotUsdPerG",
      "label": "Fine gold spot price",
      "def": 86,
      "min": 20,
      "max": 300,
      "unit": "USD/g",
      "integer": false
    }
  ],
  "outputUnits": {
    "knotCenterlineMm": "mm",
    "torusAlloyMassG": "g",
    "fineGoldMeltUsd": "USD"
  },
  "exampleInputs": [
    {
      "majorRadiusMm": 28,
      "minorRadiusMm": 6
    },
    {
      "majorRadiusMm": 37.8,
      "minorRadiusMm": 4.8
    },
    {
      "majorRadiusMm": 19.6,
      "minorRadiusMm": 9
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.minorRadiusMm >= v.majorRadiusMm * 0.7) return 'minorRadiusMm must be smaller than 0.7 * majorRadiusMm';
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
    const R = v.majorRadiusMm, rm = v.minorRadiusMm;
    const torusVolMm3 = 2 * Math.PI * Math.PI * R * rm * rm;
    const torusAreaMm2 = 4 * Math.PI * Math.PI * R * rm;
    
    // Numerical arc-length & min curvature radius for (p,q) torus knot on offset envelope rEnv
    const rEnv = R * 0.42;
    const samples = 240;
    const dt = (2 * Math.PI) / samples;
    const pt = (t) => {
      const c = R + rEnv * Math.cos(v.qTwist * t);
      return [c * Math.cos(v.pTwist * t), c * Math.sin(v.pTwist * t), rEnv * Math.sin(v.qTwist * t)];
    };
    let knotLenMm = 0, maxCurv = 0;
    for (let i = 0; i < samples; i++) {
      const p0 = pt((i - 1) * dt), p1 = pt(i * dt), p2 = pt((i + 1) * dt);
      const d1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
      const d2 = [p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]];
      const ds = Math.hypot(...d2);
      knotLenMm += ds;
      const cx = d1[1] * d2[2] - d1[2] * d2[1];
      const cy = d1[2] * d2[0] - d1[0] * d2[2];
      const cz = d1[0] * d2[1] - d1[1] * d2[0];
      const denom = Math.pow(Math.max(1e-6, Math.hypot(...d1) * ds), 1.5);
      maxCurv = Math.max(maxCurv, Math.hypot(cx, cy, cz) / denom);
    }
    const minBendRadiusMm = maxCurv > 1e-6 ? 1 / maxCurv : R;
    const knotWireVolMm3 = knotLenMm * Math.PI * (rm * 0.35) * (rm * 0.35);
    
    // Karat gold alloy density (24kt pure Au = 19.32 g/cm3; Cu/Ag balance ~ 10.1 g/cm3)
    const fineness = v.karat / 24;
    const alloyDensityGcm3 = 1 / (fineness / 19.32 + (1 - fineness) / 10.1);
    const torusMassG = (torusVolMm3 / 1000) * alloyDensityGcm3;
    const knotMassG = (knotWireVolMm3 / 1000) * alloyDensityGcm3;
    const fineGoldUsd = knotMassG * fineness * v.goldSpotUsdPerG;
    const lostWaxSprueG = knotMassG * 1.18;
    
    const glbSegs = Math.max(10, Math.min(64, Math.round(R * 0.8)));
    const boxes = Array.from({ length: glbSegs }, (_, i) => {
      const [x, y, z] = pt((i / glbSegs) * 2 * Math.PI);
      return [x / 1000, z / 1000, y / 1000, rm / 1000, rm / 1000, rm / 1000];
    });
    const glb = compileRealBinaryGlb(boxes);
    const dMassPerMmTube = ((2 * Math.PI * Math.PI * R * (Math.pow(rm + 0.1, 2) - rm * rm)) / 1000) * alloyDensityGcm3 * 10;
    
    return {
      torusVolumeMm3: r(torusVolMm3, 2),
      torusSurfaceMm2: r(torusAreaMm2, 2),
      knotCenterlineMm: r(knotLenMm, 2),
      minBendRadiusMm: r(minBendRadiusMm, 3),
      torusAlloyMassG: r(torusMassG, 3),
      knotWireMassG: r(knotMassG, 3),
      castingChargeWithSprueG: r(lostWaxSprueG, 3),
      fineGoldMeltUsd: r(fineGoldUsd, 2),
      bendToWireRatio: r(minBendRadiusMm / (rm * 0.35), 2),
      dTorusMassGPerMmR: r(dMassPerMmTube, 3),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: torusVolMm3 > 0 && knotLenMm > 2 * Math.PI * R && minBendRadiusMm > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
