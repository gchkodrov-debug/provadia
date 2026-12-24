// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-20 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: INSTANCED_DRAWCALL_STATE_SORT_BATCHER
// Title: SP-20 — Spatial 3D, PBR & Horology Blade #20
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-20",
  "safeSku": "SP-20",
  "title": "SP-20 — Spatial 3D, PBR & Horology Blade #20",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "INSTANCED_DRAWCALL_STATE_SORT_BATCHER",
  "strata4": [
    "MATERIAL BUCKET SORT",
    "MATRIX4X4 INSTANCING",
    "CPU/GPU PASS TIMING",
    "60FPS HEADROOM CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rawMeshes",
      "label": "Scene Static Meshes",
      "def": 640
    },
    {
      "k": "gpuBudgetMs",
      "label": "Target Frame Budget (ms)",
      "def": 16.67
    }
  ],
  "inputConstraints": [
    {
      "k": "rawMeshes",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "meshes",
      "integer": true
    },
    {
      "k": "gpuBudgetMs",
      "type": "number",
      "min": 4,
      "max": 50,
      "unit": "ms",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "materialCount",
      "label": "Unique PBR material states",
      "def": 18,
      "min": 1,
      "max": 200,
      "unit": "materials",
      "integer": true
    },
    {
      "k": "maxInstanceBatch",
      "label": "Max instances per draw",
      "def": 32,
      "min": 4,
      "max": 256,
      "unit": "instances/draw",
      "integer": true
    },
    {
      "k": "cpuDrawOverheadUs",
      "label": "CPU driver cost per draw",
      "def": 48,
      "min": 5,
      "max": 200,
      "unit": "us",
      "integer": false
    },
    {
      "k": "shaderSwitchUs",
      "label": "Pipeline state switch cost",
      "def": 65,
      "min": 10,
      "max": 300,
      "unit": "us",
      "integer": false
    },
    {
      "k": "gpuBasePassMs",
      "label": "Base shadow + post pass",
      "def": 3.4,
      "min": 0.3,
      "max": 15,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "avgTrisPerMesh",
      "label": "Mean mesh triangle count",
      "def": 420,
      "min": 12,
      "max": 20000,
      "unit": "tris/mesh",
      "integer": true
    }
  ],
  "outputUnits": {
    "drawCallReductionPct": "%",
    "instanceMatrixVramKb": "KB",
    "unbatchedCpuMs": "ms",
    "batchedCpuMs": "ms",
    "estimatedFrameMs": "ms",
    "budgetHeadroomMs": "ms"
  },
  "exampleInputs": [
    {
      "rawMeshes": 640,
      "gpuBudgetMs": 16.67
    },
    {
      "rawMeshes": 864,
      "gpuBudgetMs": 13.336
    },
    {
      "rawMeshes": 448,
      "gpuBudgetMs": 25.005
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
    const evalBatch = (meshes) => {
      const mats = Math.min(v.materialCount, meshes);
      const perMat = Math.floor(meshes / mats);
      const rem = meshes % mats;
      let batchedDraws = 0;
      for (let m = 0; m < mats; m++) {
        const cnt = perMat + (m < rem ? 1 : 0);
        batchedDraws += Math.ceil(cnt / v.maxInstanceBatch);
      }
      const unbatchedCpuMs = (meshes * v.cpuDrawOverheadUs + meshes * 0.45 * v.shaderSwitchUs) / 1000;
      const batchedCpuMs = (batchedDraws * v.cpuDrawOverheadUs + mats * v.shaderSwitchUs) / 1000;
      const totalTris = meshes * v.avgTrisPerMesh;
      const gpuGeomMs = (totalTris / 90000) * 1.35 + v.gpuBasePassMs;
      const frameMs = Math.max(batchedCpuMs, gpuGeomMs) + Math.min(batchedCpuMs, gpuGeomMs) * 0.25;
      const instanceBufKb = (meshes * 64) / 1024;
      return { mats, batchedDraws, unbatchedCpuMs, batchedCpuMs, totalTris, gpuGeomMs, frameMs, instanceBufKb };
    };
    const m = evalBatch(v.rawMeshes);
    const bumpMeshes = Math.max(1, Math.round(v.rawMeshes * 0.1));
    const mNext = evalBatch(v.rawMeshes + bumpMeshes);
    const elasticityPct = ((mNext.frameMs - m.frameMs) / m.frameMs) * 100;
    const reductionPct = (1 - m.batchedDraws / v.rawMeshes) * 100;
    return {
      avgMeshesPerBucket: r(v.rawMeshes / m.mats, 2),
      instancedDrawCalls: m.batchedDraws,
      avgInstancesPerDraw: r(v.rawMeshes / m.batchedDraws, 2),
      drawCallReductionPct: r(reductionPct, 2),
      totalSceneTrianglesK: r(m.totalTris / 1000, 1),
      instanceMatrixVramKb: r(m.instanceBufKb, 2),
      unbatchedCpuMs: r(m.unbatchedCpuMs, 3),
      batchedCpuMs: r(m.batchedCpuMs, 3),
      gpuGeometryPassMs: r(m.gpuGeomMs, 3),
      estimatedFrameMs: r(m.frameMs, 3),
      budgetUtilizationPct: r((m.frameMs / v.gpuBudgetMs) * 100, 2),
      budgetHeadroomMs: r(v.gpuBudgetMs - m.frameMs, 3),
      maxSustainableFps: r(1000 / m.frameMs, 1),
      frameTimePer10PctMeshesPct: r(elasticityPct, 3),
      domainVerified: m.batchedDraws <= v.rawMeshes && m.frameMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
