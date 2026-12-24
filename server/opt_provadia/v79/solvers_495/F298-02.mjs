// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-02 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: SQLITE_WAL_SHM_CHECKPOINT_SIZER
// Title: F298-02 — File 298 Sovereign Linux Computer Tool #2 (SQLite WAL Explorer)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-02",
  "safeSku": "F298-02",
  "title": "F298-02 — File 298 Sovereign Linux Computer Tool #2 (SQLite WAL Explorer)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SQLITE_WAL_SHM_CHECKPOINT_SIZER",
  "strata4": [
    "WAL FRAME GEOMETRY",
    "SHM WAL-INDEX SIZING",
    "CHECKPOINT FLUSH & STALL",
    "SENSITIVITY DERIVATIVES"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "writePagesSec",
      "label": "Dirty Pages/Sec",
      "def": 450
    },
    {
      "k": "checkpointSec",
      "label": "Checkpoint Interval (s)",
      "def": 30
    }
  ],
  "inputConstraints": [
    {
      "k": "writePagesSec",
      "type": "number",
      "min": 0.1,
      "max": 500000,
      "unit": "pages/s",
      "integer": false
    },
    {
      "k": "checkpointSec",
      "type": "number",
      "min": 0.1,
      "max": 86400,
      "unit": "s",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "pageSizeBytes",
      "label": "SQLite PRAGMA page_size",
      "def": 4096,
      "min": 512,
      "max": 65536,
      "unit": "B",
      "integer": true
    },
    {
      "k": "walAutoCheckpoint",
      "label": "PRAGMA wal_autocheckpoint",
      "def": 1000,
      "min": 100,
      "max": 100000,
      "unit": "frames",
      "integer": true
    },
    {
      "k": "diskWriteMbSec",
      "label": "Sequential fsync throughput",
      "def": 450,
      "min": 10,
      "max": 10000,
      "unit": "MB/s",
      "integer": false
    },
    {
      "k": "readFanoutPerTxn",
      "label": "Pages read per reader txn",
      "def": 6,
      "min": 1,
      "max": 1000,
      "unit": "pages",
      "integer": true
    }
  ],
  "outputUnits": {
    "walFilePeakMib": "MiB",
    "checkpointFlushMs": "ms",
    "checkpointHeadroomSec": "s"
  },
  "exampleInputs": [
    {
      "writePagesSec": 450,
      "checkpointSec": 30
    },
    {
      "writePagesSec": 1800,
      "checkpointSec": 60
    },
    {
      "writePagesSec": 120,
      "checkpointSec": 15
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
    const walHdr = 32, frameHdr = 24;
    const calc = (pps, iv) => {
      const frames = Math.ceil(pps * iv);
      const frameBytes = frameHdr + v.pageSizeBytes;
      const walBytes = walHdr + frames * frameBytes;
      const headerBytes = walHdr + frames * frameHdr;
      const shmChunks = Math.max(1, Math.ceil((frames + 34) / 4062));
      const shmBytes = shmChunks * 32768;
      const flushSec = walBytes / (v.diskWriteMbSec * 1e6);
      const rho = Math.min(0.9999, flushSec / Math.max(1e-6, iv));
      return { frames, walBytes, headerBytes, shmChunks, shmBytes, flushSec, rho };
    };
    const base = calc(v.writePagesSec, v.checkpointSec);
    const dPps = calc(v.writePagesSec + 100, v.checkpointSec);
    const dIv = calc(v.writePagesSec, v.checkpointSec + 1);
    const autoTriggers = base.frames / v.walAutoCheckpoint;
    const hashLoadPct = (base.frames / (base.shmChunks * 4096)) * 100;
    const headerBytesPerSec = base.headerBytes / v.checkpointSec;
    const avgFlushUtilPct = base.rho * 100;
    const estP99ReadProbes = v.readFanoutPerTxn * (1 + Math.log2(1 + base.shmChunks));
    const diskHeadroomSec = v.checkpointSec - base.flushSec;
    return {
      walFramesBuffered: base.frames,
      walFilePeakMib: r(base.walBytes / 1048576, 4),
      walHeaderOverheadKib: r(base.headerBytes / 1024, 2),
      walHeaderRateKibSec: r(headerBytesPerSec / 1024, 3),
      shmIndexChunks: base.shmChunks,
      shmIndexKib: r(base.shmBytes / 1024, 1),
      shmHashTableLoadPct: r(hashLoadPct, 2),
      autoCheckpointCycles: r(autoTriggers, 3),
      checkpointFlushMs: r(base.flushSec * 1000, 3),
      checkpointHeadroomSec: r(diskHeadroomSec, 3),
      flushDutyCyclePct: r(avgFlushUtilPct, 4),
      estReadHashProbes: r(estP99ReadProbes, 3),
      walMibPer100Pps: r((dPps.walBytes - base.walBytes) / 1048576, 4),
      walMibPerExtraSec: r((dIv.walBytes - base.walBytes) / 1048576, 4),
      domainVerified: base.frames >= 1 && base.walBytes > walHdr && diskHeadroomSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
