// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-18 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: GLTF2_BINARY_PEDESTAL_CSG_COMPILER
// Title: SP-18 — Spatial 3D, PBR & Horology Blade #18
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
  "skuId": "SP-18",
  "safeSku": "SP-18",
  "title": "SP-18 — Spatial 3D, PBR & Horology Blade #18",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "GLTF2_BINARY_PEDESTAL_CSG_COMPILER",
  "strata4": [
    "TIER & FLUTE SYNTHESIS",
    "GLB 2.0 BINARY PACK",
    "MASS & STABILITY CHECK",
    "SHA-256 CHUNK DIGEST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "widthM",
      "label": "Pedestal Width (m)",
      "def": 1.6
    },
    {
      "k": "heightM",
      "label": "Pedestal Height (m)",
      "def": 0.92
    }
  ],
  "inputConstraints": [
    {
      "k": "widthM",
      "type": "number",
      "min": 0.3,
      "max": 12,
      "unit": "m",
      "integer": false
    },
    {
      "k": "heightM",
      "type": "number",
      "min": 0.2,
      "max": 6,
      "unit": "m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "depthRatio",
      "label": "Pedestal depth-to-width ratio",
      "def": 0.75,
      "min": 0.4,
      "max": 1.5,
      "unit": "D/W",
      "integer": false
    },
    {
      "k": "tierHeightM",
      "label": "Molding tier height",
      "def": 0.26,
      "min": 0.08,
      "max": 1,
      "unit": "m",
      "integer": false
    },
    {
      "k": "ribPitchM",
      "label": "Flute pilaster pitch",
      "def": 0.42,
      "min": 0.15,
      "max": 2,
      "unit": "m",
      "integer": false
    },
    {
      "k": "stoneDensityKgM3",
      "label": "Material density",
      "def": 2650,
      "min": 600,
      "max": 3500,
      "unit": "kg/m^3",
      "integer": false
    },
    {
      "k": "lateralLoadN",
      "label": "Top-edge lateral load",
      "def": 250,
      "min": 20,
      "max": 5000,
      "unit": "N",
      "integer": false
    }
  ],
  "outputUnits": {
    "solidVolumeM3": "m3",
    "totalMeshSurfaceAreaM2": "m2",
    "stoneMassKg": "kg",
    "centerOfMassHeightM": "m",
    "glbByteLength": "bytes"
  },
  "exampleInputs": [
    {
      "widthM": 1.6,
      "heightM": 0.92
    },
    {
      "widthM": 2.16,
      "heightM": 0.736
    },
    {
      "widthM": 1.12,
      "heightM": 1.38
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
    const w = v.widthM, h = v.heightM, d = w * v.depthRatio;
    const tiers = Math.max(2, Math.min(12, Math.round(h / v.tierHeightM)));
    const flutes = Math.max(1, Math.min(10, Math.round(w / v.ribPitchM)));
    const boxes = [];
    const plinthH = Math.min(0.14, h * 0.16);
    const capH = Math.min(0.1, h * 0.12);
    const shaftH = h - plinthH - capH;
    boxes.push([0, plinthH / 2, 0, w * 1.12, plinthH, d * 1.12]);
    const tierH = shaftH / tiers;
    for (let i = 0; i < tiers; i++) {
      const inset = 1 - 0.03 * Math.sin((i / tiers) * Math.PI);
      boxes.push([0, plinthH + (i + 0.5) * tierH, 0, w * inset, tierH * 0.96, d * inset]);
    }
    const fluteW = (w * 0.55) / flutes;
    for (let j = 0; j < flutes; j++) {
      const xOff = -w * 0.4 + ((j + 0.5) / flutes) * (w * 0.8);
      boxes.push([xOff, plinthH + shaftH / 2, d * 0.51, fluteW * 0.65, shaftH * 0.92, 0.04]);
      boxes.push([xOff, plinthH + shaftH / 2, -d * 0.51, fluteW * 0.65, shaftH * 0.92, 0.04]);
    }
    boxes.push([0, h - capH / 2, 0, w * 1.08, capH, d * 1.08]);
    const glb = compileRealBinaryGlb(boxes);
    let volM3 = 0, areaM2 = 0, weightedY = 0;
    for (const [, cy, , sx, sy, sz] of boxes) {
      const bVol = sx * sy * sz;
      volM3 += bVol;
      weightedY += bVol * cy;
      areaM2 += 2 * (sx * sy + sy * sz + sx * sz);
    }
    const massKg = volM3 * v.stoneDensityKgM3;
    const comYM = weightedY / volM3;
    const restoringMomentNm = massKg * 9.80665 * (d * 1.12 / 2);
    const overturnMomentNm = v.lateralLoadN * h;
    const bytesPerTri = glb.glbByteLength / glb.measuredTriangles;
    return {
      tierCount: tiers,
      flutePairsPerSide: flutes,
      boxPrimitiveCount: boxes.length,
      ...glb,
      bytesPerTriangle: r(bytesPerTri, 2),
      solidVolumeM3: r(volM3, 4),
      totalMeshSurfaceAreaM2: r(areaM2, 3),
      stoneMassKg: r(massKg, 2),
      centerOfMassHeightM: r(comYM, 4),
      overturnSafetyFactor: r(restoringMomentNm / overturnMomentNm, 3),
      domainVerified: glb.measuredVertices > 0 && glb.glbByteLength > 28 && volM3 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
