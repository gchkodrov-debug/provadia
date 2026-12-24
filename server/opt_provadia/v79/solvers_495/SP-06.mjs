// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-06 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: WIDE_BVH_SAH_TRAVERSAL_MODEL
// Title: SP-06 — Spatial 3D, PBR & Horology Blade #06
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-06",
  "safeSku": "SP-06",
  "title": "SP-06 — Spatial 3D, PBR & Horology Blade #06",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "WIDE_BVH_SAH_TRAVERSAL_MODEL",
  "strata4": [
    "LEVEL PACKING GEOMETRY",
    "SAH AREA PROBABILITY",
    "NODE MEMORY FOOTPRINT",
    "BRUTE-FORCE SPEEDUP"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "primitives",
      "label": "Scene Primitives",
      "def": 12000
    },
    {
      "k": "branchFactor",
      "label": "BVH Branching Factor",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "primitives",
      "type": "number",
      "min": 16,
      "max": 5000000,
      "unit": "primitives",
      "integer": true
    },
    {
      "k": "branchFactor",
      "type": "number",
      "min": 2,
      "max": 16,
      "unit": "arity",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "leafSize",
      "label": "Max primitives per leaf",
      "def": 4,
      "min": 1,
      "max": 32,
      "unit": "prims/leaf",
      "integer": true
    },
    {
      "k": "aabbCost",
      "label": "Ray-AABB test cost",
      "def": 1,
      "min": 0.2,
      "max": 5,
      "unit": "cycles",
      "integer": false
    },
    {
      "k": "triCost",
      "label": "Ray-triangle test cost",
      "def": 1.5,
      "min": 0.2,
      "max": 10,
      "unit": "cycles",
      "integer": false
    },
    {
      "k": "simdWidth",
      "label": "CPU/GPU SIMD lanes",
      "def": 8,
      "min": 1,
      "max": 16,
      "unit": "lanes",
      "integer": true
    }
  ],
  "outputUnits": {
    "simdLaneUtilizationPct": "%",
    "bvhMemoryKb": "KB",
    "bruteForceSpeedupX": "x"
  },
  "exampleInputs": [
    {
      "primitives": 12000,
      "branchFactor": 2
    },
    {
      "primitives": 16200,
      "branchFactor": 4
    },
    {
      "primitives": 8400,
      "branchFactor": 3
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
    const evalBvh = (N, B) => {
      const leafCount = Math.ceil(N / v.leafSize);
      const depth = Math.max(1, Math.ceil(Math.log(Math.max(2, leafCount)) / Math.log(B)));
      const internalNodes = Math.max(1, Math.ceil((leafCount - 1) / (B - 1)));
      let expectedNodesVisited = 1;
      for (let d = 0; d < depth; d++) {
        const levelFanout = Math.min(leafCount, Math.pow(B, d + 1));
        expectedNodesVisited += Math.max(0.45, Math.min(levelFanout, 1 + 0.55 * Math.log2(B) * Math.pow(0.92, d)));
      }
      const expectedLeafVisits = 1.35 + 0.25 * Math.log2(leafCount) * (1 / Math.sqrt(B));
      const simdBatchesPerNode = Math.ceil(B / v.simdWidth);
      const simdEfficiencyPct = (B / (simdBatchesPerNode * v.simdWidth)) * 100;
      const boxTests = expectedNodesVisited * B;
      const triTests = expectedLeafVisits * v.leafSize;
      const sahCost = expectedNodesVisited * simdBatchesPerNode * v.aabbCost * 1.6 + triTests * v.triCost;
      const bytesPerNode = B * 28 + 16;
      const memoryKb = (internalNodes * bytesPerNode + N * 4 + leafCount * 8) / 1024;
      const bruteCost = N * v.triCost;
      const buildOpsApprox = N * Math.log2(N) * (1 + 0.15 * B);
      return { leafCount, depth, internalNodes, expectedNodesVisited, expectedLeafVisits, boxTests, triTests, sahCost, simdEfficiencyPct, memoryKb, speedupX: bruteCost / sahCost, buildOpsApprox };
    };
    const m = evalBvh(v.primitives, v.branchFactor);
    const bHi = Math.min(16, v.branchFactor + 1), bLo = Math.max(2, v.branchFactor - 1);
    const dCostDArity = (evalBvh(v.primitives, bHi).sahCost - evalBvh(v.primitives, bLo).sahCost) / (bHi - bLo);
    return {
      leafCount: m.leafCount,
      internalNodeCount: m.internalNodes,
      treeDepth: m.depth,
      expectedNodesVisited: r(m.expectedNodesVisited, 2),
      expectedLeafVisits: r(m.expectedLeafVisits, 2),
      expectedBoxTests: r(m.boxTests, 1),
      expectedTriTests: r(m.triTests, 1),
      sahTraversalCost: r(m.sahCost, 2),
      simdLaneUtilizationPct: r(m.simdEfficiencyPct, 1),
      bvhMemoryKb: r(m.memoryKb, 2),
      bruteForceSpeedupX: r(m.speedupX, 1),
      buildOpsMillions: r(m.buildOpsApprox / 1e6, 4),
      dSahCostDArity: r(dCostDArity, 3),
      domainVerified: m.depth >= 1 && m.sahCost > 0 && m.speedupX > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
