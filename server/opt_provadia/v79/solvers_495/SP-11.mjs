// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-11 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: CATMULL_CLARK_SUBDIV_EULER_REIF
// Title: SP-11 — Spatial 3D, PBR & Horology Blade #11
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-11",
  "safeSku": "SP-11",
  "title": "SP-11 — Spatial 3D, PBR & Horology Blade #11",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "CATMULL_CLARK_SUBDIV_EULER_REIF",
  "strata4": [
    "EULER MANIFOLD CAGE",
    "LEVEL-BY-LEVEL 4X REFINE",
    "SUBDOMINANT EIGENVALUE",
    "LIMIT VRAM & STENCILS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "baseQuads",
      "label": "Base Cage Quads",
      "def": 640
    },
    {
      "k": "subdivLevels",
      "label": "Subdivision Levels",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "baseQuads",
      "type": "number",
      "min": 6,
      "max": 200000,
      "unit": "quads",
      "integer": true
    },
    {
      "k": "subdivLevels",
      "type": "number",
      "min": 0,
      "max": 5,
      "unit": "levels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "genus",
      "label": "Manifold topological genus",
      "def": 0,
      "min": 0,
      "max": 20,
      "unit": "handles",
      "integer": true
    },
    {
      "k": "meanValence",
      "label": "Average cage vertex valence",
      "def": 4.08,
      "min": 3.2,
      "max": 6,
      "unit": "edges/vert",
      "integer": false
    },
    {
      "k": "creaseSharePct",
      "label": "Sharp crease edge ratio",
      "def": 8,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "vertexStrideBytes",
      "label": "GPU vertex buffer stride",
      "def": 32,
      "min": 12,
      "max": 64,
      "unit": "bytes",
      "integer": true
    }
  ],
  "outputUnits": {
    "subdivMemoryKb": "KB",
    "baseMemoryKb": "KB",
    "cumulativeStencilKFlops": "kFLOPs"
  },
  "exampleInputs": [
    {
      "baseQuads": 640,
      "subdivLevels": 2
    },
    {
      "baseQuads": 864,
      "subdivLevels": 3
    },
    {
      "baseQuads": 448,
      "subdivLevels": 1
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const runSubdiv = (f0, levels) => {
      let F = f0, E = 2 * f0, V = f0 + 2 - 2 * v.genus;
      let totalFlops = 0;
      const smoothFrac = 1 - v.creaseSharePct / 100;
      for (let lvl = 0; lvl < levels; lvl++) {
        const faceOps = F * 4 * 3;
        const edgeOps = E * (2 + 2 * smoothFrac) * 3;
        const vertOps = V * (v.meanValence * 2 * smoothFrac + 2) * 3;
        totalFlops += faceOps + edgeOps + vertOps;
        const nextV = V + E + F;
        const nextE = 2 * E + 4 * F;
        const nextF = 4 * F;
        V = nextV; E = nextE; F = nextF;
      }
      const tris = F * 2;
      const idxBytes = V > 65535 ? 4 : 2;
      const vramKb = (V * v.vertexStrideBytes + tris * 3 * idxBytes) / 1024;
      return { F, E, V, tris, vramKb, totalFlops };
    };
    const s = runSubdiv(v.baseQuads, v.subdivLevels);
    const base = runSubdiv(v.baseQuads, 0);
    const regularValenceVerts = Math.max(0, s.V - (8 + 4 * v.genus));
    const c = Math.cos((2 * Math.PI) / v.meanValence);
    const eig = (c + 5 + Math.sqrt((c + 9) * (c + 1))) / 16;
    const limitErrorDecay = Math.pow(eig, v.subdivLevels);
    const growthX = s.F / base.F;
    const avgEdgeLengthRatio = Math.pow(0.5, v.subdivLevels);
    return {
      finalQuads: s.F,
      finalEdges: s.E,
      finalVertices: s.V,
      finalTriangles: s.tris,
      regularValence4Verts: regularValenceVerts,
      quadExpansionFactorX: growthX,
      relativeEdgePitch: r(avgEdgeLengthRatio, 5),
      limitSurfaceErrorDecay: r(limitErrorDecay, 5),
      subdivMemoryKb: r(s.vramKb, 2),
      baseMemoryKb: r(base.vramKb, 2),
      memoryGrowthRatioX: r(s.vramKb / base.vramKb, 2),
      cumulativeStencilKFlops: r(s.totalFlops / 1000, 2),
      domainVerified: s.V - s.E + s.F === 2 - 2 * v.genus && s.F >= v.baseQuads
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
