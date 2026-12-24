// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-25 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: TAR_PAX_ZSTD_SNAPSHOT_BUDGET
// Title: F298-25 — File 298 Sovereign Linux Computer Tool #25 (Markdown Codex)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-25",
  "safeSku": "F298-25",
  "title": "F298-25 — File 298 Sovereign Linux Computer Tool #25 (Markdown Codex)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "TAR_PAX_ZSTD_SNAPSHOT_BUDGET",
  "strata4": [
    "USTAR/PAX 512B FRAMING",
    "RECORD BLOCKING TAIL",
    "ZSTD ARCHIVE ESTIMATE",
    "WRITE TIME & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "sourceFiles",
      "label": "Source Files Count",
      "def": 1420
    },
    {
      "k": "rawSizeMb",
      "label": "Uncompressed (MiB)",
      "def": 380
    }
  ],
  "inputConstraints": [
    {
      "k": "sourceFiles",
      "type": "number",
      "min": 1,
      "max": 10000000,
      "unit": "files",
      "integer": true
    },
    {
      "k": "rawSizeMb",
      "type": "number",
      "min": 0.01,
      "max": 1048576,
      "unit": "MiB",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "zstdRatio",
      "label": "Zstd stream compression ratio",
      "def": 3.55,
      "min": 1.05,
      "max": 20,
      "unit": "x",
      "integer": false
    },
    {
      "k": "longNamePct",
      "label": "Paths >100B needing PAX header",
      "def": 14,
      "min": 0,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "tarRecordKb",
      "label": "tar blocking record size",
      "def": 10,
      "min": 1,
      "max": 512,
      "unit": "KiB",
      "integer": true
    },
    {
      "k": "ioMbSec",
      "label": "Sequential archive throughput",
      "def": 620,
      "min": 20,
      "max": 10000,
      "unit": "MB/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "tarStreamMib": "MiB",
    "zstdArchiveMib": "MiB",
    "snapshotReadWriteMs": "ms"
  },
  "exampleInputs": [
    {
      "sourceFiles": 1420,
      "rawSizeMb": 380
    },
    {
      "sourceFiles": 1917,
      "rawSizeMb": 304
    },
    {
      "sourceFiles": 994,
      "rawSizeMb": 570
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
    const evalTar = (files, rawMb) => {
      const rawBytes = rawMb * 1048576;
      const ustarHeaders = files * 512;
      const paxExtras = Math.round(files * (v.longNamePct / 100)) * 1024;
      const tailPadding = files * 256; // mean half 512B block padding
      const eofTrailer = 1024;
      const unblockedBytes = rawBytes + ustarHeaders + paxExtras + tailPadding + eofTrailer;
      const recBytes = v.tarRecordKb * 1024;
      const tarTotalBytes = Math.ceil(unblockedBytes / recBytes) * recBytes;
      const overheadBytes = tarTotalBytes - rawBytes;
      const zstdBytes = tarTotalBytes / v.zstdRatio;
      return { rawBytes, ustarHeaders, paxExtras, tailPadding, tarTotalBytes, overheadBytes, zstdBytes };
    };
    const t = evalTar(v.sourceFiles, v.rawSizeMb);
    const meanFileKib = (t.rawBytes / v.sourceFiles) / 1024;
    const metaKibPerMib = ((t.ustarHeaders + t.paxExtras + t.tailPadding) / 1024) / v.rawSizeMb;
    const framingOverheadPct = (t.overheadBytes / t.tarTotalBytes) * 100;
    const manifestIndexKib = (v.sourceFiles * 64) / 1024;
    const writeDurationMs = (t.tarTotalBytes / (v.ioMbSec * 1e6)) * 1000;
    return {
      meanSourceFileKib: r(meanFileKib, 2),
      ustarHeaderMib: r(t.ustarHeaders / 1048576, 4),
      paxExtendedHeaderKib: r(t.paxExtras / 1024, 2),
      blockTailPaddingKib: r(t.tailPadding / 1024, 2),
      tarStreamMib: r(t.tarTotalBytes / 1048576, 3),
      tarFramingOverheadPct: r(framingOverheadPct, 3),
      zstdArchiveMib: r(t.zstdBytes / 1048576, 3),
      shaManifestIndexKib: r(manifestIndexKib, 2),
      snapshotReadWriteMs: r(writeDurationMs, 2),
      framingKibPerMibPayload: r(metaKibPerMib, 3),
      domainVerified: t.tarTotalBytes >= t.rawBytes && t.zstdBytes <= t.tarTotalBytes && t.zstdBytes > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
