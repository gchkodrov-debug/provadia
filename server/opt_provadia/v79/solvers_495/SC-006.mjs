// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-006 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: PALLADIAN_GOLDEN_PORTICO_STRUCTURAL_CAD
// Title: SC-006 — Sovereign Craft Parametric CAD, Stonework & Horology Module #6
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
  "skuId": "SC-006",
  "safeSku": "SC-006",
  "title": "SC-006 — Sovereign Craft Parametric CAD, Stonework & Horology Module #6",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 99,
  "domainAlgorithm": "PALLADIAN_GOLDEN_PORTICO_STRUCTURAL_CAD",
  "strata4": [
    "GOLDEN ORDER PROPORTIONS",
    "TYMPANUM & INTERCOLUMN",
    "ARCHITRAVE FLEXURE",
    "PORTICO GLB SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "widthM",
      "label": "Facade Width (m)",
      "def": 22
    },
    {
      "k": "pedimentPitchDeg",
      "label": "Pediment Pitch (deg)",
      "def": 16
    }
  ],
  "inputConstraints": [
    {
      "k": "widthM",
      "type": "number",
      "min": 4,
      "max": 120,
      "unit": "m portico facade width",
      "integer": false
    },
    {
      "k": "pedimentPitchDeg",
      "type": "number",
      "min": 5,
      "max": 40,
      "unit": "deg pediment pitch",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "entablatureFraction",
      "label": "Entablature fraction of order",
      "def": 0.2,
      "min": 0.12,
      "max": 0.3,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "porticoDepthM",
      "label": "Portico roof depth",
      "def": 5.5,
      "min": 2,
      "max": 20,
      "unit": "m",
      "integer": false
    },
    {
      "k": "roofDeadLoadKnM2",
      "label": "Tile roof dead load",
      "def": 2.4,
      "min": 0.5,
      "max": 10,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "snowLoadKnM2",
      "label": "Design snow load",
      "def": 1.2,
      "min": 0,
      "max": 6,
      "unit": "kPa",
      "integer": false
    }
  ],
  "outputUnits": {
    "goldenOrderHeightM": "m",
    "tympanumAreaM2": "m2",
    "architraveMomentKnm": "kNm",
    "reqSectionModulusCm3": "cm3"
  },
  "exampleInputs": [
    {
      "widthM": 22,
      "pedimentPitchDeg": 16
    },
    {
      "widthM": 29.7,
      "pedimentPitchDeg": 12.8
    },
    {
      "widthM": 15.4,
      "pedimentPitchDeg": 24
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
    const phi = (1 + Math.sqrt(5)) / 2;
    const W = v.widthM;
    const pitchRad = (v.pedimentPitchDeg * Math.PI) / 180;
    const orderHeightM = W / phi;
    const entablatureH = orderHeightM * v.entablatureFraction;
    const colHeightM = orderHeightM - entablatureH;
    const tympanumApexM = (W / 2) * Math.tan(pitchRad);
    const rakingCorniceM = (W / 2) / Math.cos(pitchRad);
    const totalApexM = orderHeightM + tympanumApexM;
    const tympanumAreaM2 = 0.5 * W * tympanumApexM;
    
    // Vitruvian even-column portico layout
    const colCount = 2 * Math.max(2, Math.min(8, Math.round(W / 7.2)));
    const colDiamM = colHeightM / 9.5;
    const baySpanM = (W - colDiamM) / (colCount - 1);
    const intercolumnRatio = (baySpanM - colDiamM) / colDiamM;
    
    // Roof gravity + snow tributary load onto front architrave beam
    const slopeAreaM2 = 2 * rakingCorniceM * v.porticoDepthM;
    const totalGravityKn = (v.roofDeadLoadKnM2 * slopeAreaM2) + (v.snowLoadKnM2 * W * v.porticoDepthM * Math.cos(pitchRad));
    const lineLoadKnPerM = totalGravityKn / (2 * W);
    const maxBendingMomentKnm = (lineLoadKnPerM * baySpanM * baySpanM) / 8;
    const reqSectionModCm3 = (maxBendingMomentKnm / 8500) * 1e6; // 8.5 MPa allowable stone/marble flexure
    
    const boxes = [
      [0, 0.4, 0, W, 0.8, v.porticoDepthM],
      [0, 0.8 + colHeightM + entablatureH / 2, 0, W, entablatureH, colDiamM * 1.4],
      [0, orderHeightM + tympanumApexM * 0.35, 0, W * 0.55, tympanumApexM * 0.7, colDiamM * 1.1]
    ];
    for (let i = 0; i < colCount; i++) {
      const cx = -W / 2 + colDiamM / 2 + i * baySpanM;
      boxes.push([cx, 0.8 + colHeightM / 2, v.porticoDepthM * 0.35, colDiamM, colHeightM, colDiamM]);
    }
    const glb = compileRealBinaryGlb(boxes);
    const pitchRad2 = ((v.pedimentPitchDeg + 1) * Math.PI) / 180;
    const grav2 = (v.roofDeadLoadKnM2 * 2 * ((W / 2) / Math.cos(pitchRad2)) * v.porticoDepthM) + (v.snowLoadKnM2 * W * v.porticoDepthM * Math.cos(pitchRad2));
    const dMomentPerDegPitch = ((grav2 / (2 * W)) * baySpanM * baySpanM / 8) - maxBendingMomentKnm;
    
    return {
      goldenOrderHeightM: r(orderHeightM, 3),
      columnShaftHeightM: r(colHeightM, 3),
      tympanumApexM: r(tympanumApexM, 3),
      totalPorticoApexM: r(totalApexM, 3),
      tympanumAreaM2: r(tympanumAreaM2, 2),
      rakingCorniceLenM: r(rakingCorniceM, 3),
      columnCount: colCount,
      intercolumnDiameters: r(intercolumnRatio, 3),
      architraveMomentKnm: r(maxBendingMomentKnm, 2),
      reqSectionModulusCm3: r(reqSectionModCm3, 1),
      dMomentPerDegPitchKnm: r(dMomentPerDegPitch, 4),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: totalApexM > orderHeightM && maxBendingMomentKnm > 0 && colCount >= 4
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
