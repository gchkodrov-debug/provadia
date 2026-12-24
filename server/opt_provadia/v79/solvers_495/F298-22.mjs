// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-22 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: LUKS2_ARGON2ID_RFC9106_COST_MODEL
// Title: F298-22 — File 298 Sovereign Linux Computer Tool #22 (SQLite WAL Explorer)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-22",
  "safeSku": "F298-22",
  "title": "F298-22 — File 298 Sovereign Linux Computer Tool #22 (SQLite WAL Explorer)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "LUKS2_ARGON2ID_RFC9106_COST_MODEL",
  "strata4": [
    "MEMORY MATRIX & PASSES",
    "CPU UNLOCK LATENCY",
    "GPU VRAM CONCURRENCY",
    "BRUTEFORCE ENERGY COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "memCostKb",
      "label": "Argon2id KiB",
      "def": 1048576
    },
    {
      "k": "iterations",
      "label": "Time Cost t",
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "memCostKb",
      "type": "number",
      "min": 8192,
      "max": 67108864,
      "unit": "KiB",
      "integer": true
    },
    {
      "k": "iterations",
      "type": "number",
      "min": 1,
      "max": 100,
      "unit": "passes",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "parallelism",
      "label": "Argon2id lanes p",
      "def": 4,
      "min": 1,
      "max": 64,
      "unit": "lanes",
      "integer": true
    },
    {
      "k": "cpuMemBwGbSec",
      "label": "Host DDR sustained bandwidth",
      "def": 38,
      "min": 4,
      "max": 200,
      "unit": "GB/s",
      "integer": false
    },
    {
      "k": "gpuMemBwGbSec",
      "label": "Attacker GPU HBM bandwidth",
      "def": 1500,
      "min": 100,
      "max": 5000,
      "unit": "GB/s",
      "integer": false
    },
    {
      "k": "gpuVramGb",
      "label": "Attacker GPU VRAM capacity",
      "def": 24,
      "min": 8,
      "max": 192,
      "unit": "GiB",
      "integer": false
    },
    {
      "k": "guessBits",
      "label": "Estimated passphrase entropy",
      "def": 40,
      "min": 16,
      "max": 96,
      "unit": "bits",
      "integer": false
    }
  ],
  "outputUnits": {
    "memoryHardGib": "GiB",
    "cpuUnlockLatencyMs": "ms",
    "gpuGuessesPerSec": "H/s"
  },
  "exampleInputs": [
    {
      "memCostKb": 1048576,
      "iterations": 4
    },
    {
      "memCostKb": 1415578,
      "iterations": 3
    },
    {
      "memCostKb": 734003,
      "iterations": 6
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
    const evalArg = (mKb, t) => {
      const memBytes = mKb * 1024;
      const memGib = memBytes / 1073741824;
      const blocksPerLane = Math.floor(mKb / v.parallelism);
      const totalBytesSwept = memBytes * t * 2.0; // read + write DRAM pass amplification
      const unlockMs = (totalBytesSwept / (v.cpuMemBwGbSec * 1e9)) * 1000;
      const gpuConcurrent = Math.max(1, Math.floor((v.gpuVramGb * 1073741824) / memBytes));
      const gpuHashesPerSec = (v.gpuMemBwGbSec * 1e9) / totalBytesSwept;
      const effectiveGpuRate = Math.min(gpuHashesPerSec, gpuConcurrent * (gpuHashesPerSec / Math.max(1, gpuConcurrent * 0.85)));
      return { memBytes, memGib, blocksPerLane, totalBytesSwept, unlockMs, gpuConcurrent, effectiveGpuRate };
    };
    const a = evalArg(v.memCostKb, v.iterations);
    const aT1 = evalArg(v.memCostKb, v.iterations + 1);
    const tmtoAreaTimeGibSec = a.memGib * (a.unlockMs / 1000);
    const meanGuesses = 2 ** (v.guessBits - 1);
    const crackGpuHours = meanGuesses / Math.max(1e-9, a.effectiveGpuRate) / 3600;
    const crackEnergyKwh = crackGpuHours * 0.35; // 350W GPU
    const dramReadsPerUnlock = a.totalBytesSwept / 64;
    return {
      memoryHardGib: r(a.memGib, 4),
      blocksPerLane: a.blocksPerLane,
      totalDramSweptGib: r(a.totalBytesSwept / 1073741824, 3),
      dramCacheLineOpsM: r(dramReadsPerUnlock / 1e6, 2),
      cpuUnlockLatencyMs: r(a.unlockMs, 2),
      areaTimeProductGibSec: r(tmtoAreaTimeGibSec, 4),
      gpuMaxConcurrentInstances: a.gpuConcurrent,
      gpuGuessesPerSec: r(a.effectiveGpuRate, 3),
      log10CrackGpuHours: r(Math.log10(Math.max(1e-12, crackGpuHours)), 4),
      log10CrackEnergyKwh: r(Math.log10(Math.max(1e-12, crackEnergyKwh)), 4),
      dUnlockMsPerExtraPass: r(aT1.unlockMs - a.unlockMs, 2),
      domainVerified: a.memGib > 0 && a.unlockMs > 0 && a.effectiveGpuRate > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
