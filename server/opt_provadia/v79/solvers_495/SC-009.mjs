// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-009 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: PLOVDIV_AMPHITHEATER_CVALUE_ACOUSTIC_CAD
// Title: SC-009 — Sovereign Craft Parametric CAD, Stonework & Horology Module #9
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
  "skuId": "SC-009",
  "safeSku": "SC-009",
  "title": "SC-009 — Sovereign Craft Parametric CAD, Stonework & Horology Module #9",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 219,
  "domainAlgorithm": "PLOVDIV_AMPHITHEATER_CVALUE_ACOUSTIC_CAD",
  "strata4": [
    "CAVEA TIER GEOMETRY",
    "ROW-BY-ROW C-VALUE TRACE",
    "DIRECT SOUND & SPL DROP",
    "STEPPED TIER GLB SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rowsCount",
      "label": "Tiered Marble Rows",
      "def": 28
    },
    {
      "k": "stepRiseM",
      "label": "Tier Riser (m)",
      "def": 0.42
    }
  ],
  "inputConstraints": [
    {
      "k": "rowsCount",
      "type": "number",
      "min": 5,
      "max": 120,
      "unit": "tiered marble seating rows",
      "integer": true
    },
    {
      "k": "stepRiseM",
      "type": "number",
      "min": 0.2,
      "max": 0.9,
      "unit": "m vertical riser per tier",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "treadRunM",
      "label": "Tier tread depth",
      "def": 0.78,
      "min": 0.55,
      "max": 1.3,
      "unit": "m",
      "integer": false
    },
    {
      "k": "orchestraRadiusM",
      "label": "Orchestra radius to row 1",
      "def": 13.5,
      "min": 4,
      "max": 40,
      "unit": "m",
      "integer": false
    },
    {
      "k": "eyeHeightM",
      "label": "Seated viewer eye height",
      "def": 1.12,
      "min": 0.8,
      "max": 1.4,
      "unit": "m",
      "integer": false
    },
    {
      "k": "focalHeightM",
      "label": "Stage focal target height",
      "def": 0.9,
      "min": 0,
      "max": 3,
      "unit": "m",
      "integer": false
    },
    {
      "k": "seatArcM",
      "label": "Seat width along marble arc",
      "def": 0.52,
      "min": 0.4,
      "max": 0.8,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "minSightlineCMm": "mm",
    "backRowDelayDeltaMs": "ms",
    "splAttenuationDb": "dB"
  },
  "exampleInputs": [
    {
      "rowsCount": 28,
      "stepRiseM": 0.42
    },
    {
      "rowsCount": 38,
      "stepRiseM": 0.336
    },
    {
      "rowsCount": 20,
      "stepRiseM": 0.63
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
    const rows = v.rowsCount, rise = v.stepRiseM, run = v.treadRunM;
    const rakeDeg = (Math.atan2(rise, run) * 180) / Math.PI;
    const topElevM = rows * rise;
    const outerRadiusM = v.orchestraRadiusM + rows * run;
    
    // Exact C-value sightline clearance ray trace over the preceding row + 180-deg seating count
    let minCmm = Infinity, maxCmm = 0, sumCmm = 0, totalSeats = 0;
    for (let k = 0; k < rows; k++) {
      const rk = v.orchestraRadiusM + k * run;
      totalSeats += Math.floor((Math.PI * rk) / v.seatArcM);
      if (k >= 1) {
        const dPrev = v.orchestraRadiusM + (k - 1) * run;
        const hPrev = (k - 1) * rise + v.eyeHeightM - v.focalHeightM;
        const hCur = k * rise + v.eyeHeightM - v.focalHeightM;
        const cM = dPrev * (hCur / rk) - hPrev;
        const cMm = cM * 1000;
        minCmm = Math.min(minCmm, cMm);
        maxCmm = Math.max(maxCmm, cMm);
        sumCmm += cMm;
      }
    }
    const meanCmm = sumCmm / Math.max(1, rows - 1);
    
    // Acoustic direct-path delay & inverse-square SPL drop from orchestra center to top row
    const topSlantM = Math.hypot(outerRadiusM, topElevM + v.eyeHeightM - v.focalHeightM);
    const row1SlantM = Math.hypot(v.orchestraRadiusM, v.eyeHeightM - v.focalHeightM);
    const directDelayMs = ((topSlantM - row1SlantM) / 343.2) * 1000;
    const splAttenDb = 20 * Math.log10(topSlantM / Math.max(0.5, row1SlantM));
    
    const glbRows = Math.min(48, rows);
    const boxes = Array.from({ length: glbRows }, (_, k) => [
      0,
      k * rise + rise / 2,
      v.orchestraRadiusM + k * run,
      (v.orchestraRadiusM + k * run) * 1.4,
      rise,
      run * 0.96
    ]);
    const glb = compileRealBinaryGlb(boxes);
    const topSlant2 = Math.hypot(outerRadiusM, rows * (rise + 0.01) + v.eyeHeightM - v.focalHeightM);
    const dDelayMsPerCmRise = (((topSlant2 - row1SlantM) / 343.2) * 1000) - directDelayMs;
    
    return {
      sightlineRakeDeg: r(rakeDeg, 2),
      topRowElevationM: r(topElevM, 3),
      outerCaveaRadiusM: r(outerRadiusM, 2),
      estimatedCapacitySeats: totalSeats,
      minSightlineCMm: r(minCmm, 2),
      meanSightlineCMm: r(meanCmm, 2),
      maxSightlineCMm: r(maxCmm, 2),
      backRowDelayDeltaMs: r(directDelayMs, 3),
      splAttenuationDb: r(splAttenDb, 3),
      dDelayMsPerCmRise: r(dDelayMsPerCmRise, 4),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: minCmm > 0 && totalSeats > rows && topSlantM > row1SlantM
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
