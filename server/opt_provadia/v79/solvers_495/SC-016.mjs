// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-016 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: ROSE_WINDOW_KISSING_CIRCLE_TRACERY_WIND
// Title: SC-016 — Sovereign Craft Parametric CAD, Stonework & Horology Module #16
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
  "skuId": "SC-016",
  "safeSku": "SC-016",
  "title": "SC-016 — Sovereign Craft Parametric CAD, Stonework & Horology Module #16",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 99,
  "domainAlgorithm": "ROSE_WINDOW_KISSING_CIRCLE_TRACERY_WIND",
  "strata4": [
    "KISSING-CIRCLE GEOMETRY",
    "STONE TRACERY & GLAZING",
    "WIND STRESS & SHGC",
    "RADIAL SPOKE GLB"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "petals",
      "label": "Radial Petals N",
      "def": 16
    },
    {
      "k": "outerRadiusM",
      "label": "Rose Radius (m)",
      "def": 3.2
    }
  ],
  "inputConstraints": [
    {
      "k": "petals",
      "type": "number",
      "min": 4,
      "max": 64,
      "unit": "radial lancet petals N",
      "integer": true
    },
    {
      "k": "outerRadiusM",
      "type": "number",
      "min": 0.6,
      "max": 15,
      "unit": "m rose outer radius R",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "mullionWidthCm",
      "label": "Carved stone mullion width",
      "def": 11,
      "min": 4,
      "max": 35,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "glassThickMm",
      "label": "Stained glass thickness",
      "def": 8,
      "min": 4,
      "max": 24,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "designWindKpa",
      "label": "Design wind pressure",
      "def": 1.4,
      "min": 0.3,
      "max": 4.5,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "solarShgc",
      "label": "Glass solar heat gain coeff",
      "def": 0.58,
      "min": 0.2,
      "max": 0.85,
      "unit": "SHGC",
      "integer": false
    }
  ],
  "outputUnits": {
    "netStainedGlassM2": "m2",
    "totalWindLoadKn": "kN",
    "lobeGlassStressMpa": "MPa",
    "peakSolarGainKw": "kW"
  },
  "exampleInputs": [
    {
      "petals": 16,
      "outerRadiusM": 3.2
    },
    {
      "petals": 22,
      "outerRadiusM": 2.56
    },
    {
      "petals": 11,
      "outerRadiusM": 4.8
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
    const n = v.petals, R = v.outerRadiusM;
    const sinPiN = Math.sin(Math.PI / n);
    const lobeRadiusM = (R * sinPiN) / (1 + sinPiN);
    const oculusRadiusM = R - 2 * lobeRadiusM;
    const grossAreaM2 = Math.PI * R * R;
    
    const radialSpokeLenM = n * (R - oculusRadiusM);
    const traceryPerimM = 2 * Math.PI * R + 2 * Math.PI * oculusRadiusM + n * (2 * Math.PI * lobeRadiusM) + radialSpokeLenM;
    const mullionAreaM2 = Math.min(grossAreaM2 * 0.65, traceryPerimM * (v.mullionWidthCm / 100) * 0.52);
    const netGlassAreaM2 = grossAreaM2 - mullionAreaM2;
    const glazingRatioPct = (netGlassAreaM2 / grossAreaM2) * 100;
    
    const glassMassKg = netGlassAreaM2 * (v.glassThickMm / 1000) * 2500;
    const totalWindForceKn = grossAreaM2 * v.designWindKpa;
    const lobePlateStressMpa = (0.21 * (v.designWindKpa / 1000) * Math.pow(lobeRadiusM * 1000, 2)) / Math.pow(v.glassThickMm, 2);
    const leadCameMeters = netGlassAreaM2 * 6.8 + n * 2 * Math.PI * lobeRadiusM;
    const peakSolarGainKw = netGlassAreaM2 * 0.72 * v.solarShgc;
    
    const boxes = [[0, R, 0, oculusRadiusM * 2, oculusRadiusM * 2, 0.28]];
    for (let i = 0; i < n; i++) {
      const th = (i / n) * 2 * Math.PI;
      const rm = (oculusRadiusM + R) / 2;
      boxes.push([rm * Math.cos(th), R + rm * Math.sin(th), 0, v.mullionWidthCm / 100, R - oculusRadiusM, 0.24]);
    }
    const glb = compileRealBinaryGlb(boxes);
    const lobe2 = (R * Math.sin(Math.PI / (n + 1))) / (1 + Math.sin(Math.PI / (n + 1)));
    
    return {
      outerLobeRadiusM: r(lobeRadiusM, 4),
      innerOculusRadiusM: r(oculusRadiusM, 4),
      traceryPerimeterM: r(traceryPerimM, 2),
      netStainedGlassM2: r(netGlassAreaM2, 3),
      daylightGlazingPct: r(glazingRatioPct, 2),
      stainedGlassMassKg: r(glassMassKg, 1),
      totalWindLoadKn: r(totalWindForceKn, 2),
      lobeGlassStressMpa: r(lobePlateStressMpa, 3),
      leadCameLinearM: r(leadCameMeters, 1),
      peakSolarGainKw: r(peakSolarGainKw, 3),
      dLobeRadiusPerPetalCm: r((lobe2 - lobeRadiusM) * 100, 3),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: lobeRadiusM > 0 && oculusRadiusM > 0 && netGlassAreaM2 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
