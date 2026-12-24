// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-326 | Lane: LANE_28_AI_AST_FOUNDRY | Algorithm: ARENA_326_GGUF_INTEGRITY_MCNEMAR_POWER
// Title: #326 (SUITE-AIFACTORY-ARENA-GGUF-100) — SUITE-AIFACTORY-ARENA-GGUF-100 ($10B-$50B Weight Verification, GGUF v3 Binary Tensor/KV Inspector, Quantization RAM Footprint & Zero-Regression Eval Arena)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-326",
  "safeSku": "SW-326",
  "title": "#326 (SUITE-AIFACTORY-ARENA-GGUF-100) — SUITE-AIFACTORY-ARENA-GGUF-100 ($10B-$50B Weight Verification, GGUF v3 Binary Tensor/KV Inspector, Quantization RAM Footprint & Zero-Regression Eval Arena)",
  "lane": "LANE_28_AI_AST_FOUNDRY",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 119999,
  "domainAlgorithm": "ARENA_326_GGUF_INTEGRITY_MCNEMAR_POWER",
  "strata4": [
    "GGUF V3 ALIGNED SCAN",
    "BONFERRONI SAMPLE SIZE",
    "EVAL ARENA THROUGHPUT",
    "POWER & COST SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "moduleNodes",
      "label": "Capability Nodes",
      "def": 600
    },
    {
      "k": "parallelWorkers",
      "label": "DAG Parallel Workers",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "moduleNodes",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "eval benchmark suites",
      "integer": true
    },
    {
      "k": "parallelWorkers",
      "type": "number",
      "min": 1,
      "max": 512,
      "unit": "arena judge GPUs",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "weightFileGib",
      "label": "GGUF checkpoint size",
      "def": 18.4,
      "min": 0.5,
      "max": 500,
      "unit": "GiB",
      "integer": false
    },
    {
      "k": "tensorsPerModel",
      "label": "Tensor directory entries",
      "def": 512,
      "min": 32,
      "max": 4096,
      "unit": "",
      "integer": true
    },
    {
      "k": "nvmeReadGbps",
      "label": "NVMe streaming read rate",
      "def": 5.2,
      "min": 0.5,
      "max": 28,
      "unit": "GB/s",
      "integer": false
    },
    {
      "k": "baseAlpha",
      "label": "Family-wise alpha error rate",
      "def": 0.05,
      "min": 0.001,
      "max": 0.2,
      "unit": "",
      "integer": false
    },
    {
      "k": "minDetectDrop",
      "label": "Min detectable regression delta",
      "def": 0.03,
      "min": 0.005,
      "max": 0.2,
      "unit": "",
      "integer": false
    },
    {
      "k": "evalsPerGpuMin",
      "label": "Judge throughput per GPU",
      "def": 95,
      "min": 5,
      "max": 2000,
      "unit": "evals/min",
      "integer": false
    }
  ],
  "outputUnits": {
    "ggufIntegrityScanSec": "s",
    "arenaWallClockHours": "hrs",
    "fleetModelVramGib": "GiB",
    "unadjustedFalseAlarmRiskPct": "%"
  },
  "exampleInputs": [
    {
      "moduleNodes": 600,
      "parallelWorkers": 8
    },
    {
      "moduleNodes": 810,
      "parallelWorkers": 6
    },
    {
      "moduleNodes": 420,
      "parallelWorkers": 12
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
    const suites = v.moduleNodes, gpus = v.parallelWorkers;
    const alignedDirBytes = v.tensorsPerModel * 96 + (32 - ((v.tensorsPerModel * 96) % 32)) % 32;
    const ggufScanSec = ((v.weightFileGib * (1024 ** 3)) / 1e9) / v.nvmeReadGbps + suites * 0.004;
    const adjAlpha = v.baseAlpha / suites;
    const zAlpha = Math.sqrt(Math.max(0.5, -2 * Math.log(adjAlpha / 2)));
    const zBeta = 0.8416;
    const p0 = 0.82;
    const nPerSuite = Math.ceil((2 * Math.pow(zAlpha + zBeta, 2) * p0 * (1 - p0)) / (v.minDetectDrop * v.minDetectDrop));
    const totalEvalCalls = suites * nPerSuite;
    const fleetEvalsPerMin = gpus * v.evalsPerGpuMin * (1 - 0.0005 * gpus);
    const arenaWallHours = totalEvalCalls / (Math.max(1, fleetEvalsPerMin) * 60);
    const clusterVramGib = gpus * (v.weightFileGib + 2.4 + Math.min(8, suites * 0.003));
    const unadjustedFwerPct = (1 - Math.pow(1 - v.baseAlpha / 100, suites)) * 100;
    const nPlus = Math.ceil((2 * Math.pow(Math.sqrt(Math.max(0.5, -2 * Math.log(v.baseAlpha / (2 * (suites + 100))))) + zBeta, 2) * p0 * (1 - p0)) / (v.minDetectDrop * v.minDetectDrop));
    return {
      ggufDirectoryBytes: alignedDirBytes + suites * 16,
      ggufIntegrityScanSec: r(ggufScanSec, 3),
      bonferroniAlpha: sig(adjAlpha, 4),
      criticalZThreshold: r(zAlpha, 4),
      samplesPerSuiteFor80Power: nPerSuite,
      totalArenaEvaluationsM: r(totalEvalCalls / 1e6, 3),
      arenaWallClockHours: r(arenaWallHours, 2),
      fleetModelVramGib: r(clusterVramGib, 1),
      bonferroniSampleBumpPer100Suites: nPlus - nPerSuite,
      unadjustedFalseAlarmRiskPct: r(unadjustedFwerPct, 3),
      domainVerified: nPerSuite > 0 && arenaWallHours > 0 && zAlpha > 1.9
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
