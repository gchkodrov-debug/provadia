// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-001 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: DORIC_ENTASIS_FLUTED_COLUMN_BUCKLING_CAD
// Title: SC-001 — Sovereign Craft Parametric CAD, Stonework & Horology Module #1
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
  "skuId": "SC-001",
  "safeSku": "SC-001",
  "title": "SC-001 — Sovereign Craft Parametric CAD, Stonework & Horology Module #1",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 99,
  "domainAlgorithm": "DORIC_ENTASIS_FLUTED_COLUMN_BUCKLING_CAD",
  "strata4": [
    "ENTASIS TAPER PROFILE",
    "SIMPSON VOLUME & FLUTES",
    "EULER BUCKLING & STRESS",
    "STACKED DRUM GLB SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "heightM",
      "label": "Column Height (m)",
      "def": 8.4
    },
    {
      "k": "baseRadiusM",
      "label": "Base Radius (m)",
      "def": 0.62
    }
  ],
  "inputConstraints": [
    {
      "k": "heightM",
      "type": "number",
      "min": 1.5,
      "max": 40,
      "unit": "m column shaft height",
      "integer": false
    },
    {
      "k": "baseRadiusM",
      "type": "number",
      "min": 0.1,
      "max": 3,
      "unit": "m shaft base radius R0",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "fluteCount",
      "label": "Concave Doric flutes",
      "def": 20,
      "min": 12,
      "max": 32,
      "unit": "flutes",
      "integer": true
    },
    {
      "k": "stoneDensityKgM3",
      "label": "Marble density",
      "def": 2710,
      "min": 1800,
      "max": 3200,
      "unit": "kg/m3",
      "integer": false
    },
    {
      "k": "youngModulusGpa",
      "label": "Marble elastic modulus",
      "def": 55,
      "min": 15,
      "max": 110,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "capitalLoadKn",
      "label": "Architrave axial load",
      "def": 450,
      "min": 10,
      "max": 20000,
      "unit": "kN",
      "integer": false
    }
  ],
  "outputUnits": {
    "netMarbleVolumeM3": "m3",
    "eulerBucklingLoadKn": "kN",
    "baseBearingStressMpa": "MPa"
  },
  "exampleInputs": [
    {
      "heightM": 8.4,
      "baseRadiusM": 0.62
    },
    {
      "heightM": 11.34,
      "baseRadiusM": 0.496
    },
    {
      "heightM": 5.88,
      "baseRadiusM": 0.93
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
    const H = v.heightM, R0 = v.baseRadiusM;
    const radiusAt = (u) => R0 * (1 - 0.18 * u + 0.032 * Math.sin(Math.PI * u));
    const rMid = radiusAt(0.5);
    const rNeck = radiusAt(1.0);
    
    // Simpson integration of solid shaft volume minus concave Doric circular-segment flutes
    const segs = 20;
    const dz = H / segs;
    const halfAng = Math.PI / v.fluteCount;
    const fluteRemovalFraction = (halfAng - 0.5 * Math.sin(2 * halfAng)) * 0.42 / Math.PI * v.fluteCount;
    let volRawM3 = 0;
    for (let i = 0; i <= segs; i++) {
      const w = (i === 0 || i === segs) ? 1 : (i % 2 === 1 ? 4 : 2);
      const rad = radiusAt(i / segs);
      volRawM3 += w * Math.PI * rad * rad;
    }
    volRawM3 = (volRawM3 * dz) / 3;
    const netMarbleVolM3 = volRawM3 * (1 - fluteRemovalFraction);
    const shaftMassTonnes = (netMarbleVolM3 * v.stoneDensityKgM3) / 1000;
    
    // Structural buckling (pinned-fixed K=0.8) & axial stress at neck vs base
    const iNeckM4 = (Math.PI / 4) * Math.pow(rNeck, 4) * (1 - fluteRemovalFraction * 1.4);
    const areaNeckM2 = Math.PI * rNeck * rNeck * (1 - fluteRemovalFraction);
    const areaBaseM2 = Math.PI * R0 * R0 * (1 - fluteRemovalFraction);
    const eulerCritKn = (Math.PI * Math.PI * (v.youngModulusGpa * 1e6) * iNeckM4) / Math.pow(0.8 * H, 2);
    const slenderness = (0.8 * H) / (0.5 * rNeck);
    const neckStressMpa = v.capitalLoadKn / (areaNeckM2 * 1000);
    const baseStressMpa = (v.capitalLoadKn + shaftMassTonnes * 9.80665) / (areaBaseM2 * 1000);
    const bucklingSafetyFactor = eulerCritKn / v.capitalLoadKn;
    
    // Stacked drum GLB (count scales cleanly with column height)
    const drums = Math.max(4, Math.min(20, Math.round(H * 1.1)));
    const boxes = [];
    for (let d = 0; d < drums; d++) {
      const u = (d + 0.5) / drums;
      const rd = radiusAt(u);
      const dh = H / drums;
      boxes.push([0, u * H, 0, rd * 2, dh * 0.98, rd * 2]);
    }
    boxes.push([0, H + R0 * 0.22, 0, R0 * 2.25, R0 * 0.4, R0 * 2.25]);
    const glb = compileRealBinaryGlb(boxes);
    const dEulerPerCmR = ((Math.PI * Math.PI * (v.youngModulusGpa * 1e6) * (Math.PI / 4) * Math.pow((R0 + 0.01) * 0.82, 4) * (1 - fluteRemovalFraction * 1.4)) / Math.pow(0.8 * H, 2)) - eulerCritKn;
    
    return {
      entasisMidRadiusM: r(rMid, 4),
      topNeckRadiusM: r(rNeck, 4),
      heightToBaseDiamRatio: r(H / (2 * R0), 3),
      netMarbleVolumeM3: r(netMarbleVolM3, 4),
      shaftMassTonnes: r(shaftMassTonnes, 3),
      slendernessRatio: r(slenderness, 2),
      eulerBucklingLoadKn: r(eulerCritKn, 1),
      bucklingSafetyFactor: r(bucklingSafetyFactor, 2),
      neckCompressiveStressMpa: r(neckStressMpa, 4),
      baseBearingStressMpa: r(baseStressMpa, 4),
      dBucklingKnPerCmR: r(dEulerPerCmR, 2),
      drumSegmentsBuilt: drums,
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: rNeck < rMid && rMid < R0 && bucklingSafetyFactor > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
