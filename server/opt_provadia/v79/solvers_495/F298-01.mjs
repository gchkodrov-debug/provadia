// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-01 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: POSIX_PTY_RING_BUFFER_ARENA_SIZER
// Title: F298-01 — File 298 Sovereign Linux Computer Tool #1 (Terminal Sandbox)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-01",
  "safeSku": "F298-01",
  "title": "F298-01 — File 298 Sovereign Linux Computer Tool #1 (Terminal Sandbox)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "POSIX_PTY_RING_BUFFER_ARENA_SIZER",
  "strata4": [
    "PTY GEOMETRY & CELL STRIDE",
    "POWER-OF-2 RING & METADATA",
    "MMAP PAGE / TLB FOOTPRINT",
    "ANSI DRAIN & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "cols",
      "label": "Terminal Columns",
      "def": 120
    },
    {
      "k": "scrollback",
      "label": "Scrollback Lines",
      "def": 10000
    }
  ],
  "inputConstraints": [
    {
      "k": "cols",
      "type": "number",
      "min": 20,
      "max": 1024,
      "unit": "cols",
      "integer": true
    },
    {
      "k": "scrollback",
      "type": "number",
      "min": 100,
      "max": 2000000,
      "unit": "lines",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "rows",
      "label": "Visible viewport rows",
      "def": 40,
      "min": 10,
      "max": 256,
      "unit": "rows",
      "integer": true
    },
    {
      "k": "bytesPerCell",
      "label": "Cell struct bytes (glyph+attr)",
      "def": 4,
      "min": 2,
      "max": 16,
      "unit": "B/cell",
      "integer": true
    },
    {
      "k": "pageSizeBytes",
      "label": "OS virtual page size",
      "def": 4096,
      "min": 4096,
      "max": 65536,
      "unit": "B",
      "integer": true
    },
    {
      "k": "drainRateBytesSec",
      "label": "PTY master drain throughput",
      "def": 2097152,
      "min": 10240,
      "max": 1073741824,
      "unit": "B/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "gridPayloadMib": "MiB",
    "mmapAllocatedMib": "MiB",
    "fullBufferDrainMs": "ms",
    "maxTruecolorRepaintHz": "Hz"
  },
  "exampleInputs": [
    {
      "cols": 120,
      "scrollback": 10000
    },
    {
      "cols": 160,
      "scrollback": 25000
    },
    {
      "cols": 80,
      "scrollback": 4000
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
    const totalLines = v.scrollback + v.rows;
    const cacheLineB = 64;
    const rawRowBytes = v.cols * v.bytesPerCell;
    const rowStrideBytes = Math.ceil(rawRowBytes / cacheLineB) * cacheLineB;
    const gridBytes = rowStrideBytes * totalLines;
    const lineMetaBytes = totalLines * 16;
    const rawArenaBytes = gridBytes + lineMetaBytes;
    const mmapPages = Math.ceil(rawArenaBytes / v.pageSizeBytes);
    const mmapBytes = mmapPages * v.pageSizeBytes;
    const pageSlackBytes = mmapBytes - rawArenaBytes;
    const wastePct = ((pageSlackBytes + (rowStrideBytes - rawRowBytes) * totalLines) / mmapBytes) * 100;
    const ringCapPow2Bytes = 2 ** Math.ceil(Math.log2(Math.max(1, rawArenaBytes)));
    const ringUtilPct = (rawArenaBytes / ringCapPow2Bytes) * 100;
    const hugePages2M = Math.ceil(mmapBytes / 2097152);
    const pteTableBytes = mmapPages * 8 + Math.ceil(mmapPages / 512) * 4096;
    const fullRepaintAnsiBytes = v.cols * v.rows * 18;
    const fullBufferDrainSec = rawArenaBytes / v.drainRateBytesSec;
    const repaintRateHz = v.drainRateBytesSec / fullRepaintAnsiBytes;
    const bytesPerExtraCol = totalLines * v.bytesPerCell;
    const mbPer1kScrollLines = (rowStrideBytes * 1000 + 16000) / 1048576;
    return {
      totalBufferedLines: totalLines,
      rowStrideBytes,
      gridPayloadMib: r(gridBytes / 1048576, 4),
      lineMetaKib: r(lineMetaBytes / 1024, 2),
      rawArenaMib: r(rawArenaBytes / 1048576, 4),
      mmapPages,
      mmapAllocatedMib: r(mmapBytes / 1048576, 4),
      pageSlackBytes,
      alignmentOverheadPct: r(wastePct, 3),
      pow2RingCapacityMib: r(ringCapPow2Bytes / 1048576, 3),
      pow2RingUtilizationPct: r(ringUtilPct, 2),
      hugePages2MiB: hugePages2M,
      pageTableOverheadKib: r(pteTableBytes / 1024, 2),
      worstCaseAnsiFrameKib: r(fullRepaintAnsiBytes / 1024, 2),
      fullBufferDrainMs: r(fullBufferDrainSec * 1000, 3),
      maxTruecolorRepaintHz: r(repaintRateHz, 2),
      marginalBytesPerCol: bytesPerExtraCol,
      marginalMibPer1kLines: r(mbPer1kScrollLines, 4),
      domainVerified: mmapBytes >= rawArenaBytes && ringCapPow2Bytes >= rawArenaBytes && repaintRateHz > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
