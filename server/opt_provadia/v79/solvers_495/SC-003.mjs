// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-003 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: CORINTHIAN_VOGEL_PHYLLOTAXIS_VORONOI_CAD
// Title: SC-003 — Sovereign Craft Parametric CAD, Stonework & Horology Module #3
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
  "skuId": "SC-003",
  "safeSku": "SC-003",
  "title": "SC-003 — Sovereign Craft Parametric CAD, Stonework & Horology Module #3",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 179,
  "domainAlgorithm": "CORINTHIAN_VOGEL_PHYLLOTAXIS_VORONOI_CAD",
  "strata4": [
    "VOGEL GOLDEN SPIRAL",
    "NEAREST-NEIGHBOR PACKING",
    "PARASTICHY FIBONACCI",
    "ACANTHUS NODE GLB"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "leafCount",
      "label": "Acanthus Leaf Nodes",
      "def": 34
    },
    {
      "k": "scaleC",
      "label": "Radial Scale (m)",
      "def": 0.08
    }
  ],
  "inputConstraints": [
    {
      "k": "leafCount",
      "type": "number",
      "min": 8,
      "max": 233,
      "unit": "acanthus leaf nodes",
      "integer": true
    },
    {
      "k": "scaleC",
      "type": "number",
      "min": 0.01,
      "max": 0.5,
      "unit": "m phyllotaxis radial scale c",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "bellHeightM",
      "label": "Kalathos bell height",
      "def": 0.75,
      "min": 0.15,
      "max": 3,
      "unit": "m",
      "integer": false
    },
    {
      "k": "leafReliefM",
      "label": "Sculpted leaf protrusion",
      "def": 0.045,
      "min": 0.005,
      "max": 0.2,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "outerFoliageRadiusM": "m",
    "meanLeafSpacingCm": "cm",
    "areaPerLeafCm2": "cm2"
  },
  "exampleInputs": [
    {
      "leafCount": 34,
      "scaleC": 0.08
    },
    {
      "leafCount": 46,
      "scaleC": 0.064
    },
    {
      "leafCount": 24,
      "scaleC": 0.12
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
    const n = v.leafCount;
    const c = v.scaleC;
    const phi = (1 + Math.sqrt(5)) / 2;
    const goldenRad = 2 * Math.PI * (1 - 1 / phi);
    const goldenDeg = (goldenRad * 180) / Math.PI;
    
    const pts = [];
    for (let k = 1; k <= n; k++) {
      const rad = c * Math.sqrt(k);
      const th = k * goldenRad;
      pts.push([rad * Math.cos(th), rad * Math.sin(th), rad]);
    }
    const outerR = c * Math.sqrt(n);
    const diskAreaM2 = Math.PI * outerR * outerR;
    const areaPerLeafCm2 = (diskAreaM2 / n) * 1e4;
    
    // Nearest-neighbor spacing statistics across all leaf centers
    let minNn = Infinity, maxNn = 0, sumNn = 0;
    for (let i = 0; i < n; i++) {
      let best = Infinity;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dist = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (dist < best) best = dist;
      }
      minNn = Math.min(minNn, best);
      maxNn = Math.max(maxNn, best);
      sumNn += best;
    }
    const meanNnM = sumNn / n;
    const packingUniformity = minNn / Math.max(1e-9, maxNn);
    
    // Nearest Fibonacci parastichy index
    const fibs = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233];
    const sqrtN = Math.sqrt(n);
    let parastichyMain = 5;
    for (const f of fibs) { if (Math.abs(f - sqrtN) < Math.abs(parastichyMain - sqrtN)) parastichyMain = f; }
    
    const bellLateralAreaM2 = 2 * Math.PI * outerR * v.bellHeightM;
    const totalCarvedLeafAreaM2 = n * (meanNnM * 0.85) * (v.leafReliefM * 3.8);
    
    const glbCount = Math.min(48, n);
    const boxes = Array.from({ length: glbCount }, (_, i) => [
      pts[i][0],
      (i / glbCount) * v.bellHeightM,
      pts[i][1],
      Math.max(0.01, meanNnM * 0.55),
      v.bellHeightM / Math.sqrt(n) * 0.65,
      v.leafReliefM
    ]);
    const glb = compileRealBinaryGlb(boxes);
    const dMeanSpacingPerCmC = (meanNnM / c) * 0.01;
    
    return {
      outerFoliageRadiusM: r(outerR, 4),
      finalLeafAzimuthDeg: r((n * goldenDeg) % 360, 3),
      parastichyPitchDeg: r((Math.atan2(outerR / Math.sqrt(n), (2 * Math.PI * outerR) / parastichyMain) * 180) / Math.PI, 3),
      foliageDiskAreaM2: r(diskAreaM2, 4),
      areaPerLeafCm2: r(areaPerLeafCm2, 2),
      minLeafSpacingCm: r(minNn * 100, 3),
      meanLeafSpacingCm: r(meanNnM * 100, 3),
      maxLeafSpacingCm: r(maxNn * 100, 3),
      packingUniformityRatio: r(packingUniformity, 4),
      parastichyFibIndex: parastichyMain,
      bellLateralAreaM2: r(bellLateralAreaM2, 4),
      carvedFoliageAreaM2: r(totalCarvedLeafAreaM2, 4),
      dMeanSpacingCmPerCmC: r(dMeanSpacingPerCmC * 100, 4),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: outerR > 0 && packingUniformity > 0.2 && packingUniformity <= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
