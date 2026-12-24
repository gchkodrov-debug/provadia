// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-07 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: ED25519_PIPPENGER_BATCH_VERIFY_LATENCY
// Title: F298-07 — File 298 Sovereign Linux Computer Tool #7 (SHA-256/Ed25519 Notary)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-07",
  "safeSku": "F298-07",
  "title": "F298-07 — File 298 Sovereign Linux Computer Tool #7 (SHA-256/Ed25519 Notary)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "ED25519_PIPPENGER_BATCH_VERIFY_LATENCY",
  "strata4": [
    "SHA-512 CHALLENGE HASHING",
    "PIPPENGER MSM BUCKET COST",
    "AMDAHL THREAD SCALING",
    "MEMORY & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "sigCount",
      "label": "Batch Signatures",
      "def": 256
    },
    {
      "k": "threads",
      "label": "CPU Worker Threads",
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "sigCount",
      "type": "number",
      "min": 1,
      "max": 1000000,
      "unit": "sigs",
      "integer": true
    },
    {
      "k": "threads",
      "type": "number",
      "min": 1,
      "max": 256,
      "unit": "threads",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "singleVerifyUs",
      "label": "Single Ed25519 verify time",
      "def": 48,
      "min": 5,
      "max": 500,
      "unit": "us",
      "integer": false
    },
    {
      "k": "msgBytes",
      "label": "Signed payload bytes",
      "def": 256,
      "min": 32,
      "max": 65536,
      "unit": "B",
      "integer": true
    },
    {
      "k": "serialFraction",
      "label": "Amdahl serial fraction",
      "def": 0.04,
      "min": 0,
      "max": 0.5,
      "unit": "",
      "integer": false
    },
    {
      "k": "sha512GbSec",
      "label": "SHA-512 rate per core",
      "def": 1.2,
      "min": 0.1,
      "max": 20,
      "unit": "GB/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "batchVerifyMs": "ms",
    "amortizedUsPerSig": "us",
    "throughputSigsPerSec": "sigs/s",
    "workingSetKib": "KiB"
  },
  "exampleInputs": [
    {
      "sigCount": 256,
      "threads": 4
    },
    {
      "sigCount": 346,
      "threads": 3
    },
    {
      "sigCount": 179,
      "threads": 6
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
    const run = (n, th) => {
      const hashBytes = n * (64 + v.msgBytes);
      const hashUs = (hashBytes / (v.sha512GbSec * 1e9)) * 1e6;
      const decompressUs = n * v.singleVerifyUs * 0.22;
      const c = Math.max(2, Math.min(16, Math.floor(Math.log2(Math.max(4, n))) - 1));
      const msmWindows = Math.ceil(253 / c);
      const bucketCount = 2 ** c;
      const naiveOps = n * 224;
      const msmOps = msmWindows * (n + bucketCount * 2) + 253;
      const msmRatio = Math.min(1, msmOps / naiveOps);
      const curveUs = n * v.singleVerifyUs * 0.78 * msmRatio;
      const totalSerialUs = hashUs + decompressUs + curveUs;
      const syncOverheadUs = Math.max(0, th - 1) * 14.5 + (n > th ? 0 : (th - n) * 2);
      const amdahlSpeedup = 1 / (v.serialFraction + (1 - v.serialFraction) / th);
      const batchUs = totalSerialUs / amdahlSpeedup + syncOverheadUs;
      const naiveParallelUs = (n * v.singleVerifyUs) / amdahlSpeedup + syncOverheadUs;
      return { c, bucketCount, hashUs, decompressUs, curveUs, msmRatio, amdahlSpeedup, batchUs, naiveParallelUs };
    };
    const b = run(v.sigCount, v.threads);
    const bPlusTh = run(v.sigCount, v.threads + 1);
    const bPlus10Pct = run(Math.max(v.sigCount + 1, Math.round(v.sigCount * 1.1)), v.threads);
    const sigsPerSec = (v.sigCount / b.batchUs) * 1e6;
    const workingSetKib = (v.sigCount * (96 + 32 + 64) + b.bucketCount * 128 * Math.min(v.threads, 16)) / 1024;
    return {
      pippengerWindowBits: b.c,
      msmBucketCount: b.bucketCount,
      sha512PhaseMs: r(b.hashUs / 1000, 4),
      pointDecompressMs: r(b.decompressUs / 1000, 4),
      msmAccumulateMs: r(b.curveUs / 1000, 4),
      msmOpReductionFactor: r(1 / b.msmRatio, 3),
      amdahlSpeedupX: r(b.amdahlSpeedup, 3),
      naiveParallelMs: r(b.naiveParallelUs / 1000, 4),
      batchVerifyMs: r(b.batchUs / 1000, 4),
      amortizedUsPerSig: r(b.batchUs / v.sigCount, 3),
      throughputSigsPerSec: Math.round(sigsPerSec),
      batchSpeedupVsNaiveX: r(b.naiveParallelUs / b.batchUs, 3),
      workingSetKib: r(workingSetKib, 2),
      dLatencyPerExtraThreadMs: r((bPlusTh.batchUs - b.batchUs) / 1000, 5),
      dLatencyPer10PctBatchMs: r((bPlus10Pct.batchUs - b.batchUs) / 1000, 5),
      domainVerified: b.batchUs > 0 && b.batchUs <= b.naiveParallelUs && sigsPerSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
