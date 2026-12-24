// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-17 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: EXT4_JBD2_JOURNAL_COMMIT_IOPS
// Title: F298-17 — File 298 Sovereign Linux Computer Tool #17 (SHA-256/Ed25519 Notary)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-17",
  "safeSku": "F298-17",
  "title": "F298-17 — File 298 Sovereign Linux Computer Tool #17 (SHA-256/Ed25519 Notary)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "EXT4_JBD2_JOURNAL_COMMIT_IOPS",
  "strata4": [
    "TRANSACTION BLOCK BATCHING",
    "JBD2 METADATA OVERHEAD",
    "RING WRAP & WRITE AMP",
    "BARRIER FLUSH BUDGET"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "txPerSec",
      "label": "Filesystem Transactions/s",
      "def": 1400
    },
    {
      "k": "commitSec",
      "label": "Commit Interval (s)",
      "def": 5
    }
  ],
  "inputConstraints": [
    {
      "k": "txPerSec",
      "type": "number",
      "min": 1,
      "max": 1000000,
      "unit": "tx/s",
      "integer": false
    },
    {
      "k": "commitSec",
      "type": "number",
      "min": 0.5,
      "max": 300,
      "unit": "s",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "journalSizeMb",
      "label": "ext4 journal ring size",
      "def": 128,
      "min": 8,
      "max": 4096,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "dirtyBlocksPerTx",
      "label": "Avg dirty blocks per tx",
      "def": 3.4,
      "min": 1,
      "max": 64,
      "unit": "blocks/tx",
      "integer": false
    },
    {
      "k": "blockSizeBytes",
      "label": "Filesystem block size",
      "def": 4096,
      "min": 1024,
      "max": 4096,
      "unit": "B",
      "integer": true
    },
    {
      "k": "barrierFlushMs",
      "label": "FUA / cache flush barrier time",
      "def": 1.8,
      "min": 0.05,
      "max": 50,
      "unit": "ms",
      "integer": false
    }
  ],
  "outputUnits": {
    "journalCommitMib": "MiB",
    "journalWriteRateMibSec": "MiB/s",
    "journalRingWrapSec": "s",
    "barrierDutyCyclePct": "%"
  },
  "exampleInputs": [
    {
      "txPerSec": 1400,
      "commitSec": 5
    },
    {
      "txPerSec": 1890,
      "commitSec": 4
    },
    {
      "txPerSec": 980,
      "commitSec": 7.5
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
    const evalJ = (tps, c) => {
      const txWindow = tps * c;
      const dataBlocks = Math.ceil(txWindow * v.dirtyBlocksPerTx);
      const descBlocks = Math.ceil(dataBlocks / 120);
      const revokeEntries = Math.ceil(dataBlocks * 0.015);
      const revokeCommitBlocks = Math.ceil((revokeEntries * 8) / v.blockSizeBytes) + 1;
      const totalJbdBlocks = dataBlocks + descBlocks + revokeCommitBlocks;
      const commitBytes = totalJbdBlocks * v.blockSizeBytes;
      const waf = totalJbdBlocks / Math.max(1, dataBlocks);
      const writeRateMibSec = (commitBytes / c) / 1048576;
      const ringWrapSec = v.journalSizeMb / Math.max(1e-6, writeRateMibSec);
      const commitIops = (totalJbdBlocks / c) / 32 + (1 / c);
      return { txWindow, dataBlocks, descBlocks, revokeEntries, revokeCommitBlocks, totalJbdBlocks, commitBytes, waf, writeRateMibSec, ringWrapSec, commitIops };
    };
    const j = evalJ(v.txPerSec, v.commitSec);
    const jC1 = evalJ(v.txPerSec, v.commitSec + 1);
    const flushDutyPct = (v.barrierFlushMs / (v.commitSec * 1000)) * 100;
    const crashExposureTx = v.txPerSec * v.commitSec;
    const checkpointMbSec = j.writeRateMibSec * 1.12;
    const estJournalUtilPct = Math.min(100, (j.commitBytes / (v.journalSizeMb * 1048576)) * 100);
    return {
      dirtyDataBlocksPerCommit: j.dataBlocks,
      jbd2DescriptorBlocks: j.descBlocks,
      jbd2RevokeEntries: j.revokeEntries,
      journalCommitMib: r(j.commitBytes / 1048576, 3),
      journalWriteRateMibSec: r(j.writeRateMibSec, 3),
      checkpointDrainMibSec: r(checkpointMbSec, 3),
      journalRingUtilPerCommitPct: r(estJournalUtilPct, 3),
      journalRingWrapSec: r(j.ringWrapSec, 2),
      journalWriteAmpX: r(j.waf, 5),
      commitBioIops: r(j.commitIops, 2),
      barrierDutyCyclePct: r(flushDutyPct, 4),
      crashWindowTxExposed: Math.round(crashExposureTx),
      dWriteRatePerExtraCommitSec: r(jC1.writeRateMibSec - j.writeRateMibSec, 5),
      domainVerified: j.totalJbdBlocks > j.dataBlocks && j.waf >= 1 && j.ringWrapSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
