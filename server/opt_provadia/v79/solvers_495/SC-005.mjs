// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-005 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: GOTHIC_TWO_CENTERED_ARCH_CATENARY_THRUST
// Title: SC-005 — Sovereign Craft Parametric CAD, Stonework & Horology Module #5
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
  "skuId": "SC-005",
  "safeSku": "SC-005",
  "title": "SC-005 — Sovereign Craft Parametric CAD, Stonework & Horology Module #5",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "GOTHIC_TWO_CENTERED_ARCH_CATENARY_THRUST",
  "strata4": [
    "LANCET VS SEGMENTAL ARC",
    "NEWTON CATENARY SOLVE",
    "HEYMAN THRUST & KERN",
    "VOUSSOIR RING GLB"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "spanM",
      "label": "Arch Clear Span (m)",
      "def": 12
    },
    {
      "k": "riseM",
      "label": "Pointed Apex Rise (m)",
      "def": 9
    }
  ],
  "inputConstraints": [
    {
      "k": "spanM",
      "type": "number",
      "min": 2,
      "max": 60,
      "unit": "m arch clear span L",
      "integer": false
    },
    {
      "k": "riseM",
      "type": "number",
      "min": 1.5,
      "max": 45,
      "unit": "m arch apex rise f",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "voussoirDepthM",
      "label": "Radial stone ring depth",
      "def": 0.85,
      "min": 0.25,
      "max": 3,
      "unit": "m",
      "integer": false
    },
    {
      "k": "ribWidthM",
      "label": "Rib transverse width",
      "def": 0.45,
      "min": 0.15,
      "max": 2,
      "unit": "m",
      "integer": false
    },
    {
      "k": "stoneDensityKgM3",
      "label": "Limestone density",
      "def": 2400,
      "min": 1600,
      "max": 3000,
      "unit": "kg/m3",
      "integer": false
    },
    {
      "k": "crownLoadKn",
      "label": "Apex dead+vault point load",
      "def": 180,
      "min": 0,
      "max": 5000,
      "unit": "kN",
      "integer": false
    }
  ],
  "outputUnits": {
    "archArcLengthM": "m",
    "horizThrustTotalKn": "kN",
    "archStoneWeightKn": "kN"
  },
  "exampleInputs": [
    {
      "spanM": 12,
      "riseM": 9
    },
    {
      "spanM": 16.2,
      "riseM": 7.2
    },
    {
      "spanM": 8.4,
      "riseM": 13.5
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
    const L = v.spanM, f = v.riseM;
    const halfL = L / 2;
    const pointed = f >= halfL;
    let arcRadiusM, arcLenM, apexTanDeg;
    if (pointed) {
      arcRadiusM = (f * f + halfL * halfL) / L;
      const halfAng = Math.asin(Math.min(1, f / arcRadiusM));
      arcLenM = 2 * arcRadiusM * halfAng;
      apexTanDeg = (Math.atan2(f, arcRadiusM - halfL) * 180) / Math.PI;
    } else {
      arcRadiusM = (f * f + halfL * halfL) / (2 * f);
      const halfAng = Math.asin(Math.min(1, halfL / arcRadiusM));
      arcLenM = 2 * arcRadiusM * halfAng;
      apexTanDeg = (Math.atan((4 * f) / L) * 180) / Math.PI;
    }
    
    // Newton-Raphson inverted catenary parameter a: a * (cosh(halfL / a) - 1) = f
    let aCat = Math.max(0.25, (halfL * halfL) / (2 * f));
    for (let it = 0; it < 30; it++) {
      const u = Math.min(20, halfL / aCat);
      const gVal = aCat * (Math.cosh(u) - 1) - f;
      const gPrime = Math.cosh(u) - 1 - u * Math.sinh(u);
      if (Math.abs(gPrime) < 1e-10) break;
      const step = gVal / gPrime;
      aCat = Math.max(0.15, aCat - Math.max(-aCat * 0.4, Math.min(aCat * 0.4, step)));
    }
    
    const stoneVolM3 = arcLenM * v.voussoirDepthM * v.ribWidthM;
    const archWeightKn = (stoneVolM3 * v.stoneDensityKgM3 * 9.80665) / 1000;
    const wPerM = archWeightKn / arcLenM;
    const selfWeightThrustKn = wPerM * aCat;
    const crownThrustKn = (v.crownLoadKn * L) / (4 * f);
    const totalHorizThrustKn = selfWeightThrustKn + crownThrustKn;
    const reactionVertKn = archWeightKn / 2 + v.crownLoadKn / 2;
    const springingAngleDeg = (Math.atan2(reactionVertKn, totalHorizThrustKn) * 180) / Math.PI;
    const thicknessToRadius = v.voussoirDepthM / arcRadiusM;
    const heymanMarginRatio = thicknessToRadius / 0.106;
    
    const voussoirs = Math.max(6, Math.min(28, Math.round(L + f * 0.5)));
    const boxes = Array.from({ length: voussoirs }, (_, i) => {
      const x = -halfL + ((i + 0.5) / voussoirs) * L;
      const y = Math.max(0, aCat * (Math.cosh(Math.min(20, halfL / aCat)) - Math.cosh(Math.min(20, Math.abs(x) / aCat))));
      return [x, y, 0, L / voussoirs * 0.9, v.voussoirDepthM, v.ribWidthM];
    });
    const glb = compileRealBinaryGlb(boxes);
    const dThrustPerMRise = ((v.crownLoadKn * L) / (4 * (f + 1))) - crownThrustKn;
    
    return {
      archArcRadiusM: r(arcRadiusM, 3),
      archArcLengthM: r(arcLenM, 3),
      catenaryParamAM: r(aCat, 4),
      apexTangentDeg: r(apexTanDeg, 2),
      archStoneWeightKn: r(archWeightKn, 2),
      horizThrustTotalKn: r(totalHorizThrustKn, 2),
      thrustToLoadRatio: r(totalHorizThrustKn / (archWeightKn + v.crownLoadKn), 4),
      springingResultantDeg: r(springingAngleDeg, 2),
      heymanThicknessRatio: r(thicknessToRadius, 4),
      heymanSafetyMultiple: r(heymanMarginRatio, 3),
      dCrownThrustPerMRiseKn: r(dThrustPerMRise, 3),
      voussoirCount: voussoirs,
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: aCat > 0 && totalHorizThrustKn > 0 && thicknessToRadius > 0.01
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
