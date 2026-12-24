// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-008 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: SOLNITSATA_HALITE_FCC_BRAGG_EVAP_SOLVER
// Title: SC-008 — Sovereign Craft Parametric CAD, Stonework & Horology Module #8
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
  "skuId": "SC-008",
  "safeSku": "SC-008",
  "title": "SC-008 — Sovereign Craft Parametric CAD, Stonework & Horology Module #8",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 179,
  "domainAlgorithm": "SOLNITSATA_HALITE_FCC_BRAGG_EVAP_SOLVER",
  "strata4": [
    "FCC UNIT CELL & DENSITY",
    "THERMAL EXPANSION & IONS",
    "BRAGG XRD (200)/(220)",
    "EVAPORATION + LATTICE GLB"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "crystalEdgeMm",
      "label": "Crystal Edge (mm)",
      "def": 14
    },
    {
      "k": "latticeA_A",
      "label": "NaCl Lattice a (A)",
      "def": 5.64
    }
  ],
  "inputConstraints": [
    {
      "k": "crystalEdgeMm",
      "type": "number",
      "min": 1,
      "max": 250,
      "unit": "mm halite crystal cube edge",
      "integer": false
    },
    {
      "k": "latticeA_A",
      "type": "number",
      "min": 3.5,
      "max": 10,
      "unit": "Angstrom FCC lattice constant a",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "molarMassGPerMol",
      "label": "NaCl molar mass",
      "def": 58.44,
      "min": 30,
      "max": 160,
      "unit": "g/mol",
      "integer": false
    },
    {
      "k": "tempK",
      "label": "Crystal temperature",
      "def": 298.15,
      "min": 77,
      "max": 900,
      "unit": "K",
      "integer": false
    },
    {
      "k": "thermalExpPerK",
      "label": "Linear thermal expansion alpha",
      "def": 0.00004,
      "min": 0.000005,
      "max": 0.0001,
      "unit": "1/K",
      "integer": false
    },
    {
      "k": "evapFluxLm2Day",
      "label": "Ceramic kiln pan evaporation",
      "def": 4.2,
      "min": 0.5,
      "max": 25,
      "unit": "L/m2/day",
      "integer": false
    }
  ],
  "outputUnits": {
    "theoreticalDensityGcm3": "g/cm3",
    "haliteMassG": "g",
    "bragg2Theta200Deg": "deg",
    "satBrineRequiredMl": "mL"
  },
  "exampleInputs": [
    {
      "crystalEdgeMm": 14,
      "latticeA_A": 5.64
    },
    {
      "crystalEdgeMm": 18.9,
      "latticeA_A": 4.512
    },
    {
      "crystalEdgeMm": 9.8,
      "latticeA_A": 8.46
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
    const NA = 6.02214076e23;
    const edgeMm = v.crystalEdgeMm;
    const aExpA = v.latticeA_A * (1 + v.thermalExpPerK * (v.tempK - 298.15));
    const aCm = aExpA * 1e-8;
    const unitCellVolCm3 = Math.pow(aCm, 3);
    const theoreticalDensityGcm3 = (4 * v.molarMassGPerMol) / (NA * unitCellVolCm3);
    
    const crystalVolCm3 = Math.pow(edgeMm / 10, 3);
    const crystalMassG = crystalVolCm3 * theoreticalDensityGcm3;
    const molesNacl = crystalMassG / v.molarMassGPerMol;
    const unitCells = crystalVolCm3 / unitCellVolCm3;
    const log10UnitCells = Math.log10(Math.max(1, unitCells));
    const cleavageAreaCm2 = 6 * Math.pow(edgeMm / 10, 2);
    
    // Bragg diffraction 2*theta (Cu K-alpha 1.5406 A) for FCC (200) and (220) planes
    const lamCuA = 1.5406;
    const d200 = aExpA / 2;
    const d220 = aExpA / Math.sqrt(8);
    const twoTheta200Deg = (2 * Math.asin(Math.min(1, lamCuA / (2 * d200))) * 180) / Math.PI;
    const twoTheta220Deg = (2 * Math.asin(Math.min(1, lamCuA / (2 * d220))) * 180) / Math.PI;
    
    // Saturated brine volume (359 g NaCl/L at 25C) and Solnitsata ceramic-pan evaporation hours
    const brineLiters = crystalMassG / 359;
    const evapHoursFor1m2Pan = (brineLiters / v.evapFluxLm2Day) * 24;
    
    const nCubes = Math.max(2, Math.min(18, Math.round(edgeMm * 0.6)));
    const boxes = Array.from({ length: nCubes }, (_, i) => {
      const s = (edgeMm / 1000) / Math.max(2, Math.cbrt(nCubes));
      return [(i % 3 - 1) * s * 1.15, (Math.floor(i / 3) % 3) * s * 1.15 + s * 0.5, Math.floor(i / 9) * s * 1.15, s, s, s];
    });
    const glb = compileRealBinaryGlb(boxes);
    const dRhoPer01A = ((4 * v.molarMassGPerMol) / (NA * Math.pow((aExpA + 0.1) * 1e-8, 3))) - theoreticalDensityGcm3;
    
    return {
      thermalLatticeA_A: r(aExpA, 5),
      theoreticalDensityGcm3: r(theoreticalDensityGcm3, 4),
      haliteMassG: r(crystalMassG, 3),
      molarQuantityMmol: r(molesNacl * 1000, 3),
      unitCellsLog10: r(log10UnitCells, 3),
      cleavageSurfaceCm2: r(cleavageAreaCm2, 3),
      bragg2Theta200Deg: r(twoTheta200Deg, 3),
      bragg2Theta220Deg: r(twoTheta220Deg, 3),
      satBrineRequiredMl: r(brineLiters * 1000, 3),
      ceramicPanEvapMin: r(evapHoursFor1m2Pan * 60, 3),
      dDensityPer01A: r(dRhoPer01A, 4),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: theoreticalDensityGcm3 > 0 && twoTheta220Deg > twoTheta200Deg && crystalMassG > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
