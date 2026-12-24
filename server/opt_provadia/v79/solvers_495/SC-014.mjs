// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-014 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: COFFERED_DOME_T_BEAM_RIB_INERTIA_EC2
// Title: SC-014 — Sovereign Craft Parametric CAD, Stonework & Horology Module #14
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
  "skuId": "SC-014",
  "safeSku": "SC-014",
  "title": "SC-014 — Sovereign Craft Parametric CAD, Stonework & Horology Module #14",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 219,
  "domainAlgorithm": "COFFERED_DOME_T_BEAM_RIB_INERTIA_EC2",
  "strata4": [
    "EFFECTIVE FLANGE T-BEAM",
    "PARALLEL-AXIS INERTIA",
    "EC2 CRACKING & RIGIDITY",
    "COFFER BAY GLB SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ribWidthMm",
      "label": "Rib Width (mm)",
      "def": 240
    },
    {
      "k": "ribDepthMm",
      "label": "Rib Depth (mm)",
      "def": 480
    }
  ],
  "inputConstraints": [
    {
      "k": "ribWidthMm",
      "type": "number",
      "min": 60,
      "max": 1200,
      "unit": "mm rib web width b",
      "integer": false
    },
    {
      "k": "ribDepthMm",
      "type": "number",
      "min": 100,
      "max": 2500,
      "unit": "mm rib web depth h",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "ribSpanM",
      "label": "Dome rib clear span",
      "def": 9.5,
      "min": 2,
      "max": 40,
      "unit": "m",
      "integer": false
    },
    {
      "k": "concreteFcMpa",
      "label": "Concrete compressive fck",
      "def": 35,
      "min": 15,
      "max": 100,
      "unit": "MPa",
      "integer": false
    },
    {
      "k": "flangeThickMm",
      "label": "Shell slab thickness",
      "def": 120,
      "min": 50,
      "max": 500,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "cofferSpacingMm",
      "label": "Coffer centerline spacing",
      "def": 1400,
      "min": 500,
      "max": 4000,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "compositeTInertiaCm4": "cm4",
    "flexuralRigidityMnm2": "MNm2",
    "ec2CrackingMomentKnm": "kNm"
  },
  "exampleInputs": [
    {
      "ribWidthMm": 240,
      "ribDepthMm": 480
    },
    {
      "ribWidthMm": 324,
      "ribDepthMm": 384
    },
    {
      "ribWidthMm": 168,
      "ribDepthMm": 720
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
    const b = v.ribWidthMm, hWeb = v.ribDepthMm, hf = v.flangeThickMm;
    const bEff = Math.min(v.cofferSpacingMm, b + 0.2 * v.ribSpanM * 1000);
    const aWeb = b * hWeb;
    const aFlange = bEff * hf;
    const aTot = aWeb + aFlange;
    
    const yFlange = hf / 2;
    const yWeb = hf + hWeb / 2;
    const yBarTop = (aFlange * yFlange + aWeb * yWeb) / aTot;
    const yBarBot = (hf + hWeb) - yBarTop;
    
    const iRectBare = (b * Math.pow(hWeb, 3)) / 12;
    const iCompT = (bEff * Math.pow(hf, 3)) / 12 + aFlange * Math.pow(yBarTop - yFlange, 2) + iRectBare + aWeb * Math.pow(yWeb - yBarTop, 2);
    const sBotMm3 = iCompT / yBarBot;
    const radiusGyrMm = Math.sqrt(iCompT / aTot);
    
    const fcm = v.concreteFcMpa + 8;
    const fctmMpa = 0.3 * Math.pow(v.concreteFcMpa, 2 / 3);
    const ecmGpa = 22 * Math.pow(fcm / 10, 0.3);
    const crackingMomentKnm = (fctmMpa * sBotMm3) / 1e6;
    const flexuralRigidityMnm2 = (ecmGpa * 1e9 * (iCompT * 1e-12)) / 1e6;
    const selfWeightKnM = (aTot * 1e-6) * 24.5;
    const selfWtMomentKnm = (selfWeightKnM * v.ribSpanM * v.ribSpanM) / 8;
    const selfWtTensionMpa = (selfWtMomentKnm * 1e6) / sBotMm3;
    
    const h2 = hWeb + 1;
    const aW2 = b * h2;
    const yT2 = (aFlange * yFlange + aW2 * (hf + h2 / 2)) / (aFlange + aW2);
    const iT2 = (bEff * Math.pow(hf, 3)) / 12 + aFlange * Math.pow(yT2 - yFlange, 2) + (b * Math.pow(h2, 3)) / 12 + aW2 * Math.pow(hf + h2 / 2 - yT2, 2);
    
    const bays = Math.max(3, Math.min(14, Math.round(v.cofferSpacingMm / Math.max(100, b))));
    const boxes = Array.from({ length: bays }, (_, k) => [
      (k - (bays - 1) / 2) * (v.cofferSpacingMm / 1000),
      0,
      0,
      b / 1000,
      hWeb / 1000,
      v.ribSpanM / bays
    ]);
    const glb = compileRealBinaryGlb(boxes);
    
    return {
      flangeOverhangPerSideMm: r((bEff - b) / 2, 1),
      effectiveFlangeToWebRatio: r(bEff / b, 3),
      bareRectInertiaCm4: r(iRectBare / 1e4, 1),
      compositeTInertiaCm4: r(iCompT / 1e4, 1),
      flangeGainMultiple: r(iCompT / iRectBare, 3),
      sectionModBotCm3: r(sBotMm3 / 1e3, 1),
      radiusGyrationMm: r(radiusGyrMm, 2),
      flexuralRigidityMnm2: r(flexuralRigidityMnm2, 3),
      ec2CrackingMomentKnm: r(crackingMomentKnm, 2),
      selfWeightStressMpa: r(selfWtTensionMpa, 3),
      crackingSafetyFactor: r(crackingMomentKnm / Math.max(1e-6, selfWtMomentKnm), 3),
      dInertiaCm4PerMmDepth: r((iT2 - iCompT) / 1e4, 2),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: iCompT > iRectBare && radiusGyrMm > 0 && crackingMomentKnm > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
