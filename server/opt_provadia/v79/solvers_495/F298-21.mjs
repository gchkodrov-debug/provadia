// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-21 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: SECCOMP_BPF_DECISION_TREE_BUDGET
// Title: F298-21 — File 298 Sovereign Linux Computer Tool #21 (Terminal Sandbox)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-21",
  "safeSku": "F298-21",
  "title": "F298-21 — File 298 Sovereign Linux Computer Tool #21 (Terminal Sandbox)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SECCOMP_BPF_DECISION_TREE_BUDGET",
  "strata4": [
    "CBPF INSTRUCTION SIZING",
    "OPTIMAL VS ACTUAL DEPTH",
    "X86-64 JIT & I-CACHE",
    "SYSCALL OVERHEAD BUDGET"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "allowedSyscalls",
      "label": "Allowlisted Syscalls",
      "def": 54
    },
    {
      "k": "treeDepth",
      "label": "BPF Tree Depth",
      "def": 7
    }
  ],
  "inputConstraints": [
    {
      "k": "allowedSyscalls",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "syscalls",
      "integer": true
    },
    {
      "k": "treeDepth",
      "type": "number",
      "min": 1,
      "max": 64,
      "unit": "levels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "insnNs",
      "label": "Per-BPF-instruction latency",
      "def": 0.85,
      "min": 0.2,
      "max": 5,
      "unit": "ns",
      "integer": false
    },
    {
      "k": "syscallsPerSec",
      "label": "Process syscall rate",
      "def": 180000,
      "min": 100,
      "max": 50000000,
      "unit": "calls/s",
      "integer": false
    },
    {
      "k": "hotPathDepthFrac",
      "label": "Avg depth ratio for hot syscalls",
      "def": 0.48,
      "min": 0.1,
      "max": 1,
      "unit": "",
      "integer": false
    },
    {
      "k": "prologueInsns",
      "label": "Arch+syscall_nr prologue insns",
      "def": 4,
      "min": 2,
      "max": 12,
      "unit": "insns",
      "integer": true
    }
  ],
  "outputUnits": {
    "worstCaseFilterNs": "ns",
    "hotPathFilterNs": "ns",
    "cbpfBytecodeBytes": "B",
    "x86JitCodeBytes": "B"
  },
  "exampleInputs": [
    {
      "allowedSyscalls": 54,
      "treeDepth": 7
    },
    {
      "allowedSyscalls": 73,
      "treeDepth": 6
    },
    {
      "allowedSyscalls": 38,
      "treeDepth": 11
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
    const evalBpf = (sc, d) => {
      const optDepth = Math.ceil(Math.log2(sc + 1));
      const cbpfInsns = v.prologueInsns + sc * 2 + 2;
      const maxCheckInsns = v.prologueInsns + d * 2 + 1;
      const avgHotInsns = v.prologueInsns + d * 2 * v.hotPathDepthFrac + 1;
      const worstNs = maxCheckInsns * v.insnNs;
      const hotAvgNs = avgHotInsns * v.insnNs;
      return { optDepth, cbpfInsns, maxCheckInsns, avgHotInsns, worstNs, hotAvgNs };
    };
    const f = evalBpf(v.allowedSyscalls, v.treeDepth);
    const balanceRatio = f.optDepth / v.treeDepth;
    const unbalancedPenaltyNs = (v.treeDepth - f.optDepth) * 2 * v.insnNs;
    const cbpfBytes = f.cbpfInsns * 8;
    const jitBytes = Math.round(f.cbpfInsns * 6.5);
    const jitCacheLines64 = Math.ceil(jitBytes / 64);
    const bpfMaxInsnsUtilPct = (f.cbpfInsns / 4096) * 100;
    const seccompCorePct = ((v.syscallsPerSec * f.hotAvgNs) / 1e9) * 100;
    const annualCpuSec = (v.syscallsPerSec * f.hotAvgNs) / 1e9 * 86400;
    return {
      optimalBinaryTreeDepth: f.optDepth,
      treeBalanceEfficiency: r(balanceRatio, 4),
      cbpfProgramInsns: f.cbpfInsns,
      bpfMaxInsnsUtilPct: r(bpfMaxInsnsUtilPct, 3),
      worstCaseCheckInsns: f.maxCheckInsns,
      hotAvgCheckInsns: r(f.avgHotInsns, 2),
      worstCaseFilterNs: r(f.worstNs, 2),
      hotPathFilterNs: r(f.hotAvgNs, 2),
      cbpfBytecodeBytes: cbpfBytes,
      x86JitCodeBytes: jitBytes,
      jitCacheLines64B: jitCacheLines64,
      seccompCoreBudgetPct: r(seccompCorePct, 4),
      cpuSecPerDayAtRate: r(annualCpuSec, 2),
      depthMismatchPenaltyNs: r(unbalancedPenaltyNs, 3),
      domainVerified: f.cbpfInsns <= 4096 && f.worstNs >= f.hotAvgNs && f.optDepth >= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
