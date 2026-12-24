// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-323 | Lane: LANE_28_AI_AST_FOUNDRY | Algorithm: HARNESS_323_BRENT_DAG_LOCK_CONTENTION
// Title: #323 (SUITE-AIFACTORY-HARNESS-100) — SUITE-AIFACTORY-HARNESS-100 ($500M-$1B Multi-Agent Repo Harness & DAG Orchestration Engine — CPM Critical-Path Scheduling, Brent Work-Span & Disjoint File Locks)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-323",
  "safeSku": "SW-323",
  "title": "#323 (SUITE-AIFACTORY-HARNESS-100) — SUITE-AIFACTORY-HARNESS-100 ($500M-$1B Multi-Agent Repo Harness & DAG Orchestration Engine — CPM Critical-Path Scheduling, Brent Work-Span & Disjoint File Locks)",
  "lane": "LANE_28_AI_AST_FOUNDRY",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "HARNESS_323_BRENT_DAG_LOCK_CONTENTION",
  "strata4": [
    "WORK & CRITICAL SPAN",
    "BRENT MAKESPAN BOUND",
    "FILE-LOCK COLLISION",
    "REBASE OVERHEAD SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "moduleNodes",
      "label": "Capability Nodes",
      "def": 300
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
      "unit": "DAG task nodes",
      "integer": true
    },
    {
      "k": "parallelWorkers",
      "type": "number",
      "min": 1,
      "max": 512,
      "unit": "concurrent agents",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "spanExponent",
      "label": "Critical-path exponent",
      "def": 0.42,
      "min": 0.15,
      "max": 0.9,
      "unit": "",
      "integer": false
    },
    {
      "k": "taskMeanSec",
      "label": "Mean task duration",
      "def": 18,
      "min": 1,
      "max": 600,
      "unit": "s",
      "integer": false
    },
    {
      "k": "pairwiseLockProb",
      "label": "Two-agent file conflict prob",
      "def": 0.045,
      "min": 0.001,
      "max": 0.5,
      "unit": "",
      "integer": false
    },
    {
      "k": "rebasePenaltySec",
      "label": "Conflict resolution penalty",
      "def": 24,
      "min": 2,
      "max": 300,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalWorkMinutes": "min",
    "criticalSpanMinutes": "min",
    "brentLowerMakespanMin": "min",
    "brentUpperMakespanMin": "min",
    "waveLockConflictProbPct": "%",
    "effectiveMakespanMin": "min",
    "effectiveParallelEfficiencyPct": "%"
  },
  "exampleInputs": [
    {
      "moduleNodes": 300,
      "parallelWorkers": 8
    },
    {
      "moduleNodes": 405,
      "parallelWorkers": 6
    },
    {
      "moduleNodes": 210,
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
    const N = v.moduleNodes, P = v.parallelWorkers;
    const totalWorkSec = N * v.taskMeanSec;
    const spanTasks = Math.ceil(Math.pow(N, v.spanExponent));
    const criticalSpanSec = spanTasks * v.taskMeanSec;
    const avgParallelism = totalWorkSec / criticalSpanSec;
    const brentLowerSec = Math.max(totalWorkSec / P, criticalSpanSec);
    const brentUpperSec = totalWorkSec / P + criticalSpanSec * ((P - 1) / P);
    const workerPairs = (P * (P - 1)) / 2;
    const waveConflictProb = 1 - Math.pow(1 - v.pairwiseLockProb, workerPairs);
    const waves = Math.ceil(brentUpperSec / v.taskMeanSec);
    const expectedRetrySec = waves * waveConflictProb * v.rebasePenaltySec;
    const effectiveMakespanSec = brentUpperSec + expectedRetrySec;
    const clusterEfficiencyPct = (totalWorkSec / (P * effectiveMakespanSec)) * 100;
    const upperNextP = totalWorkSec / (P + 1) + criticalSpanSec * (P / (P + 1));
    return {
      totalWorkMinutes: r(totalWorkSec / 60, 2),
      criticalPathTasks: spanTasks,
      criticalSpanMinutes: r(criticalSpanSec / 60, 2),
      availableAvgParallelism: r(avgParallelism, 3),
      brentLowerMakespanMin: r(brentLowerSec / 60, 3),
      brentUpperMakespanMin: r(brentUpperSec / 60, 3),
      waveLockConflictProbPct: r(waveConflictProb * 100, 3),
      expectedRetryWasteMin: r(expectedRetrySec / 60, 3),
      effectiveMakespanMin: r(effectiveMakespanSec / 60, 3),
      effectiveParallelEfficiencyPct: r(clusterEfficiencyPct, 3),
      marginalBrentGainSecPerAgent: r(brentUpperSec - upperNextP, 2),
      domainVerified: brentUpperSec >= brentLowerSec && clusterEfficiencyPct > 0 && clusterEfficiencyPct <= 100.01
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
