// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-013 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: MARBLE_BALUSTRADE_IBC_SPACING_OVERTURN_CAD
// Title: SC-013 — Sovereign Craft Parametric CAD, Stonework & Horology Module #13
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
  "skuId": "SC-013",
  "safeSku": "SC-013",
  "title": "SC-013 — Sovereign Craft Parametric CAD, Stonework & Horology Module #13",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 179,
  "domainAlgorithm": "MARBLE_BALUSTRADE_IBC_SPACING_OVERTURN_CAD",
  "strata4": [
    "BAY & NEWEL LAYOUT",
    "CODE GAP COMPLIANCE",
    "STONE MASS & FLEXURE",
    "BALUSTRADE GLB SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "railLengthM",
      "label": "Balcony Run (m)",
      "def": 14.5
    },
    {
      "k": "maxGapCm",
      "label": "Code Max Gap (cm)",
      "def": 10
    }
  ],
  "inputConstraints": [
    {
      "k": "railLengthM",
      "type": "number",
      "min": 1,
      "max": 200,
      "unit": "m balcony run length",
      "integer": false
    },
    {
      "k": "maxGapCm",
      "type": "number",
      "min": 4,
      "max": 15,
      "unit": "cm code max sphere gap",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "balusterWidthCm",
      "label": "Turned baluster max width",
      "def": 9,
      "min": 4,
      "max": 20,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "newelWidthCm",
      "label": "Newel post square width",
      "def": 18,
      "min": 10,
      "max": 40,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "railHeightM",
      "label": "Top rail height",
      "def": 1.07,
      "min": 0.9,
      "max": 1.3,
      "unit": "m",
      "integer": false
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
      "k": "lineLoadKnM",
      "label": "Horizontal guard live load",
      "def": 0.75,
      "min": 0.3,
      "max": 3,
      "unit": "kN/m",
      "integer": false
    }
  ],
  "outputUnits": {
    "actualClearGapCm": "cm",
    "totalMarbleMassKg": "kg",
    "topRailMomentKnm": "kNm",
    "newelBaseShearKn": "kN"
  },
  "exampleInputs": [
    {
      "railLengthM": 14.5,
      "maxGapCm": 10
    },
    {
      "railLengthM": 19.575,
      "maxGapCm": 8
    },
    {
      "railLengthM": 10.15,
      "maxGapCm": 15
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
    const runM = v.railLengthM;
    const maxGapM = v.maxGapCm / 100;
    const balW = v.balusterWidthCm / 100;
    const newW = v.newelWidthCm / 100;
    const bayCount = Math.max(1, Math.ceil(runM / 3.5));
    const newelCount = bayCount + 1;
    const clearBayM = Math.max(0.2, (runM - newelCount * newW) / bayCount);
    
    const balustersPerBay = Math.max(1, Math.ceil((clearBayM - maxGapM) / (balW + maxGapM)));
    const actualGapCm = ((clearBayM - balustersPerBay * balW) / (balustersPerBay + 1)) * 100;
    const totalBalusters = balustersPerBay * bayCount;
    const centerSpacingCm = (balW * 100) + actualGapCm;
    
    const balusterH = Math.max(0.5, v.railHeightM - 0.24);
    const oneBalVolM3 = balusterH * balW * balW * 0.64;
    const railVolM3 = runM * (0.22 * 0.12) * 2;
    const newelVolM3 = newelCount * (newW * newW * v.railHeightM);
    const totalStoneMassKg = (oneBalVolM3 * totalBalusters + railVolM3 + newelVolM3) * v.stoneDensityKgM3;
    
    const railMomentKnm = (v.lineLoadKnM * clearBayM * clearBayM) / 8;
    const newelShearKn = v.lineLoadKnM * (clearBayM + newW);
    const overturningKnm = newelShearKn * v.railHeightM;
    const restoringKnm = ((totalStoneMassKg / newelCount) * 9.80665 / 1000) * (newW * 0.9);
    const dCountPerCmTighterGap = Math.max(1, Math.ceil((clearBayM - Math.max(0.02, maxGapM - 0.01)) / (balW + Math.max(0.02, maxGapM - 0.01)))) * bayCount - totalBalusters;
    
    const boxes = [
      [0, v.railHeightM - 0.06, 0, runM, 0.12, 0.22],
      [0, 0.06, 0, runM, 0.12, 0.22]
    ];
    for (let i = 0; i < newelCount; i++) {
      boxes.push([-runM / 2 + i * (runM / bayCount), v.railHeightM / 2, 0, newW, v.railHeightM, newW]);
    }
    const glb = compileRealBinaryGlb(boxes);
    
    return {
      bayCount: bayCount,
      newelPostCount: newelCount,
      balustersPerBay: balustersPerBay,
      totalBalusters: totalBalusters,
      actualClearGapCm: r(actualGapCm, 3),
      centerToCenterCm: r(centerSpacingCm, 3),
      totalMarbleMassKg: r(totalStoneMassKg, 1),
      topRailMomentKnm: r(railMomentKnm, 3),
      newelBaseShearKn: r(newelShearKn, 3),
      overturningRatio: r(overturningKnm / Math.max(1e-6, restoringKnm), 3),
      dBalustersPerCmTighterGap: dCountPerCmTighterGap,
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: actualGapCm <= v.maxGapCm + 1e-6 && totalBalusters >= bayCount && totalStoneMassKg > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
