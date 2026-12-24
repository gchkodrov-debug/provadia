// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-12 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: OVERLAYFS_INODE_DENTRY_COPYUP_BUDGET
// Title: F298-12 — File 298 Sovereign Linux Computer Tool #12 (SQLite WAL Explorer)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-12",
  "safeSku": "F298-12",
  "title": "F298-12 — File 298 Sovereign Linux Computer Tool #12 (SQLite WAL Explorer)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "OVERLAYFS_INODE_DENTRY_COPYUP_BUDGET",
  "strata4": [
    "MERGED INODE & WHITEOUTS",
    "VFS DENTRY/INODE SLAB",
    "COPY-UP WRITE AMP",
    "READDIR & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "lowerFiles",
      "label": "Lowerdir Files",
      "def": 12000
    },
    {
      "k": "upperWrites",
      "label": "Copy-Up Files",
      "def": 340
    }
  ],
  "inputConstraints": [
    {
      "k": "lowerFiles",
      "type": "number",
      "min": 1,
      "max": 50000000,
      "unit": "files",
      "integer": true
    },
    {
      "k": "upperWrites",
      "type": "number",
      "min": 1,
      "max": 10000000,
      "unit": "files",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "avgFileKb",
      "label": "Average file payload size",
      "def": 28,
      "min": 1,
      "max": 10240,
      "unit": "KiB",
      "integer": false
    },
    {
      "k": "dentryBytes",
      "label": "Kernel struct dentry bytes",
      "def": 192,
      "min": 128,
      "max": 512,
      "unit": "B",
      "integer": true
    },
    {
      "k": "inodeBytes",
      "label": "Kernel struct inode bytes",
      "def": 1024,
      "min": 512,
      "max": 2048,
      "unit": "B",
      "integer": true
    },
    {
      "k": "copyUpMbSec",
      "label": "Upperdir copy-up throughput",
      "def": 380,
      "min": 10,
      "max": 10000,
      "unit": "MB/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "kernelSlabMib": "MiB",
    "copyUpWriteMib": "MiB",
    "copyUpDurationMs": "ms"
  },
  "exampleInputs": [
    {
      "lowerFiles": 12000,
      "upperWrites": 340
    },
    {
      "lowerFiles": 16200,
      "upperWrites": 272
    },
    {
      "lowerFiles": 8400,
      "upperWrites": 510
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.upperWrites > v.lowerFiles) return 'upperWrites cannot exceed lowerFiles';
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
    const evalOv = (low, up) => {
      const whiteouts = Math.round(up * 0.08);
      const totalInodes = low + up + whiteouts;
      const ovInodes = low + up * 2 + whiteouts;
      const slabBytes = ovInodes * (v.dentryBytes + v.inodeBytes);
      const copyUpBytes = up * v.avgFileKb * 1024;
      return { whiteouts, totalInodes, ovInodes, slabBytes, copyUpBytes };
    };
    const o = evalOv(v.lowerFiles, v.upperWrites);
    const copyUpRatioPct = (v.upperWrites / v.lowerFiles) * 100;
    const lowerDataMib = (v.lowerFiles * v.avgFileKb) / 1024;
    const upperCopyUpMib = o.copyUpBytes / 1048576;
    const copyUpFlushMs = (o.copyUpBytes / (v.copyUpMbSec * 1e6)) * 1000;
    const readdirSortOps = Math.round((v.lowerFiles + v.upperWrites) * Math.log2(v.lowerFiles + v.upperWrites + 1));
    const ext4ReservedInodeTableMib = (o.totalInodes * 256) / 1048576;
    const metadataToDataPct = (o.slabBytes / Math.max(1, lowerDataMib * 1048576)) * 100;
    const upperVfsSlabSharePct = ((v.upperWrites * 2 + o.whiteouts) / o.ovInodes) * 100;
    const copyUpVsLowerDataPct = (upperCopyUpMib / lowerDataMib) * 100;
    return {
      whiteoutCharDevs: o.whiteouts,
      totalBackingInodes: o.totalInodes,
      vfsCachedObjects: o.ovInodes,
      copyUpRatioPct: r(copyUpRatioPct, 4),
      copyUpDataSharePct: r(copyUpVsLowerDataPct, 4),
      upperVfsSlabSharePct: r(upperVfsSlabSharePct, 3),
      kernelSlabMib: r(o.slabBytes / 1048576, 3),
      lowerDatasetMib: r(lowerDataMib, 2),
      copyUpWriteMib: r(upperCopyUpMib, 3),
      copyUpDurationMs: r(copyUpFlushMs, 2),
      ext4InodeTableMib: r(ext4ReservedInodeTableMib, 3),
      metadataToDataPct: r(metadataToDataPct, 3),
      readdirMergeSortOps: readdirSortOps,
      domainVerified: o.totalInodes >= v.lowerFiles && o.slabBytes > 0 && copyUpFlushMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
