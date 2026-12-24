// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-010 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: FUSEE_HYPERBOLOID_CHAIN_TORQUE_EQUALIZER
// Title: SC-010 — Sovereign Craft Parametric CAD, Stonework & Horology Module #10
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
  "skuId": "SC-010",
  "safeSku": "SC-010",
  "title": "SC-010 — Sovereign Craft Parametric CAD, Stonework & Horology Module #10",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "FUSEE_HYPERBOLOID_CHAIN_TORQUE_EQUALIZER",
  "strata4": [
    "MAINSPRING DECAY CURVE",
    "HYPERBOLOID PROFILE",
    "CHAIN LENGTH & RIPPLE",
    "FUSEE CONE GLB SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "springTorqueNmm",
      "label": "Mainspring Torque (Nmm)",
      "def": 42
    },
    {
      "k": "fuseeConeTurns",
      "label": "Fusee Turns",
      "def": 6.5
    }
  ],
  "inputConstraints": [
    {
      "k": "springTorqueNmm",
      "type": "number",
      "min": 5,
      "max": 500,
      "unit": "Nmm peak barrel torque",
      "integer": false
    },
    {
      "k": "fuseeConeTurns",
      "type": "number",
      "min": 2,
      "max": 16,
      "unit": "helical groove turns",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "barrelRadiusMm",
      "label": "Mainspring barrel radius",
      "def": 8.5,
      "min": 2,
      "max": 30,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "torqueDropFrac",
      "label": "Unwind torque drop fraction",
      "def": 0.48,
      "min": 0.15,
      "max": 0.78,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "chainPitchMm",
      "label": "Fusee chain link pitch",
      "def": 0.55,
      "min": 0.2,
      "max": 2,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "gearTrainRatio",
      "label": "Going-train multiplication",
      "def": 8,
      "min": 2,
      "max": 30,
      "unit": "ratio",
      "integer": false
    }
  ],
  "outputUnits": {
    "equalizedOutputTorqueNmm": "Nmm",
    "helicalChainLengthMm": "mm",
    "peakChainTensionN": "N"
  },
  "exampleInputs": [
    {
      "springTorqueNmm": 42,
      "fuseeConeTurns": 6.5
    },
    {
      "springTorqueNmm": 56.7,
      "fuseeConeTurns": 5.2
    },
    {
      "springTorqueNmm": 29.4,
      "fuseeConeTurns": 9.75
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
    const tMax = v.springTorqueNmm;
    const tMin = tMax * (1 - v.torqueDropFrac);
    const tMean = Math.sqrt(tMax * tMin);
    const turns = v.fuseeConeTurns;
    const rBarrel = v.barrelRadiusMm;
    
    const grooveSteps = Math.max(6, Math.min(36, Math.round(turns * 2)));
    let chainLenMm = 0;
    let sumSqRippleLin = 0;
    let peakChainTensionN = 0;
    const rMinMm = (tMean / tMax) * rBarrel;
    const rMaxMm = (tMean / tMin) * rBarrel;
    const du = 1 / grooveSteps;
    const conePitchMm = 0.85;
    for (let i = 0; i <= grooveSteps; i++) {
      const u = i * du;
      const tB = tMax - (tMax - tMin) * u;
      const rHyper = (tMean / tB) * rBarrel;
      const rLinear = rMinMm + (rMaxMm - rMinMm) * u;
      const tLinOut = tB * (rLinear / rBarrel);
      sumSqRippleLin += Math.pow((tLinOut - tMean) / tMean, 2);
      peakChainTensionN = Math.max(peakChainTensionN, tB / rBarrel);
      if (i > 0) {
        const rPrev = (tMean / (tMax - (tMax - tMin) * (u - du))) * rBarrel;
        const rMid = 0.5 * (rHyper + rPrev);
        const dTheta = 2 * Math.PI * turns * du;
        chainLenMm += Math.hypot(rMid * dTheta, conePitchMm * turns * du);
      }
    }
    const linearConeRipplePct = Math.sqrt(sumSqRippleLin / (grooveSteps + 1)) * 100;
    const chainLinks = Math.ceil(chainLenMm / v.chainPitchMm);
    const escapementTorqueNmm = tMean / v.gearTrainRatio;
    const coneHeightMm = turns * conePitchMm;
    
    const boxes = Array.from({ length: grooveSteps }, (_, i) => {
      const u = (i + 0.5) / grooveSteps;
      const rf = (tMean / (tMax - (tMax - tMin) * u)) * rBarrel;
      return [0, (u * coneHeightMm) / 1000, 0, (rf * 2) / 1000, (conePitchMm * turns / grooveSteps * 0.9) / 1000, (rf * 2) / 1000];
    });
    const glb = compileRealBinaryGlb(boxes);
    const dChainPerHalfTurnMm = chainLenMm / (turns * 2);
    
    return {
      equalizedOutputTorqueNmm: r(tMean, 3),
      escapementTorqueNmm: r(escapementTorqueNmm, 4),
      coneSlopeAngleDeg: r((Math.atan2(coneHeightMm, rMaxMm - rMinMm) * 180) / Math.PI, 3),
      torquePerMmMaxRadiusN: r(tMean / rMaxMm, 4),
      fuseeConeHeightMm: r(coneHeightMm, 3),
      peakChainTensionN: r(peakChainTensionN, 3),
      helicalChainLengthMm: r(chainLenMm, 2),
      chainLinkCount: chainLinks,
      linearConeRippleRmsPct: r(linearConeRipplePct, 3),
      dChainMmPerHalfTurn: r(dChainPerHalfTurnMm, 3),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: rMaxMm > rMinMm && chainLenMm > 0 && tMean > tMin && tMean < tMax
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
