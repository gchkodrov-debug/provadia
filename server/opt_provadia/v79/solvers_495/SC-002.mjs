// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-002 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: IONIC_VOLUTE_LOG_SPIRAL_CNC_CARVE
// Title: SC-002 — Sovereign Craft Parametric CAD, Stonework & Horology Module #2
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
  "skuId": "SC-002",
  "safeSku": "SC-002",
  "title": "SC-002 — Sovereign Craft Parametric CAD, Stonework & Horology Module #2",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 139,
  "domainAlgorithm": "IONIC_VOLUTE_LOG_SPIRAL_CNC_CARVE",
  "strata4": [
    "LOG-SPIRAL EQUATION",
    "ARC LENGTH & CURVATURE",
    "RADIAL CHISEL CLEARANCE",
    "TOOLPATH GLB SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "aScale",
      "label": "Spiral Origin a (m)",
      "def": 0.04
    },
    {
      "k": "turns",
      "label": "Volute Turns",
      "def": 2.5
    }
  ],
  "inputConstraints": [
    {
      "k": "aScale",
      "type": "number",
      "min": 0.005,
      "max": 1,
      "unit": "m spiral origin radius a",
      "integer": false
    },
    {
      "k": "turns",
      "type": "number",
      "min": 0.75,
      "max": 6,
      "unit": "volute revolution turns",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "growthRateB",
      "label": "Logarithmic growth rate b",
      "def": 0.18,
      "min": 0.05,
      "max": 0.45,
      "unit": "1/rad",
      "integer": false
    },
    {
      "k": "carveDepthMm",
      "label": "Stone relief depth",
      "def": 42,
      "min": 5,
      "max": 250,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "filletWidthMm",
      "label": "Astragal fillet ridge width",
      "def": 14,
      "min": 2,
      "max": 80,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "voluteOuterRadiusM": "m",
    "totalArcLengthM": "m",
    "outerTurnGapMm": "mm",
    "carvedReliefVolumeCm3": "cm3"
  },
  "exampleInputs": [
    {
      "aScale": 0.04,
      "turns": 2.5
    },
    {
      "aScale": 0.054,
      "turns": 2
    },
    {
      "aScale": 0.028,
      "turns": 3.75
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
    const a = v.aScale;
    const b = v.growthRateB;
    const thetaMax = v.turns * 2 * Math.PI;
    const rMax = a * Math.exp(b * thetaMax);
    const growthRatio = rMax / a;
    const secFactor = Math.sqrt(1 + b * b);
    const arcLengthM = (secFactor / b) * (rMax - a);
    const sweptAreaM2 = (rMax * rMax - a * a) / (4 * b);
    
    // Curvature kappa = 1 / (r * sqrt(1+b^2)) and constant spiral pitch angle
    const kappaOriginInvM = 1 / (a * secFactor);
    const kappaOuterInvM = 1 / (rMax * secFactor);
    const avgExpansionMmPerRad = ((rMax - a) / thetaMax) * 1000;
    
    // Outer-turn radial step clearance and CNC carved stone volume
    const prevTurnR = rMax * Math.exp(-2 * Math.PI * b);
    const outerChannelGapMm = (rMax - prevTurnR) * 1000;
    const carveVolCm3 = (arcLengthM * 100) * (Math.max(0.2, outerChannelGapMm * 0.065)) * (v.carveDepthMm / 10);
    const clearanceMarginMm = outerChannelGapMm - v.filletWidthMm;
    
    // Quarter-turn GLB path segments (scales with turns)
    const segCount = Math.max(4, Math.min(32, Math.round(v.turns * 4)));
    const boxes = Array.from({ length: segCount }, (_, i) => {
      const th = ((i + 0.5) / segCount) * thetaMax;
      const rad = a * Math.exp(b * th);
      const w = Math.max(a * 0.25, rad * 0.16);
      return [rad * Math.cos(th), v.carveDepthMm / 2000, rad * Math.sin(th), w, v.carveDepthMm / 1000, w];
    });
    const glb = compileRealBinaryGlb(boxes);
    const dArcPerTurnM = (secFactor / b) * (a * Math.exp(b * (v.turns + 0.1) * 2 * Math.PI) - rMax) * 10;
    
    return {
      voluteOuterRadiusM: r(rMax, 5),
      spiralGrowthFactor: r(growthRatio, 3),
      totalArcLengthM: r(arcLengthM, 4),
      sweptEnvelopeAreaM2: r(sweptAreaM2, 5),
      innerCurvatureInvM: r(kappaOriginInvM, 3),
      outerCurvatureInvM: r(kappaOuterInvM, 4),
      avgExpansionMmPerRad: r(avgExpansionMmPerRad, 4),
      outerTurnGapMm: r(outerChannelGapMm, 3),
      filletClearanceMarginMm: r(clearanceMarginMm, 3),
      carvedReliefVolumeCm3: r(carveVolCm3, 2),
      dArcLengthPerTurnM: r(dArcPerTurnM, 4),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: rMax > a && arcLengthM > rMax - a && outerChannelGapMm > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
