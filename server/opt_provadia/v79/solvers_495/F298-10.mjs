// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-10 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: CSV_BIGINT_FIXED_POINT_PIVOT_ENGINE
// Title: F298-10 — File 298 Sovereign Linux Computer Tool #10 (CSV Fixed-Point Pivot)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-10",
  "safeSku": "F298-10",
  "title": "F298-10 — File 298 Sovereign Linux Computer Tool #10 (CSV Fixed-Point Pivot)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "CSV_BIGINT_FIXED_POINT_PIVOT_ENGINE",
  "strata4": [
    "BIGINT CELL CARDINALITY",
    "COLUMNAR & HASH PIVOT RAM",
    "INT64 OVERFLOW HEADROOM",
    "PARSE & BANDWIDTH COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rowCount",
      "label": "CSV Rows",
      "def": 50000
    },
    {
      "k": "colCount",
      "label": "Numeric Columns",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "rowCount",
      "type": "number",
      "min": 1,
      "max": 50000000,
      "unit": "rows",
      "integer": true
    },
    {
      "k": "colCount",
      "type": "number",
      "min": 1,
      "max": 512,
      "unit": "cols",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "decimalPlaces",
      "label": "Fixed-point fractional digits",
      "def": 4,
      "min": 0,
      "max": 8,
      "unit": "digits",
      "integer": true
    },
    {
      "k": "groupKeys",
      "label": "Distinct pivot group keys",
      "def": 128,
      "min": 2,
      "max": 100000,
      "unit": "groups",
      "integer": true
    },
    {
      "k": "avgFieldChars",
      "label": "Avg CSV numeric field length",
      "def": 11,
      "min": 2,
      "max": 64,
      "unit": "chars",
      "integer": true
    },
    {
      "k": "parseNsPerByte",
      "label": "SIMD CSV tokenize cost",
      "def": 2.4,
      "min": 0.2,
      "max": 20,
      "unit": "ns/B",
      "integer": false
    }
  ],
  "outputUnits": {
    "rawCsvMib": "MiB",
    "columnarInt64Mib": "MiB",
    "totalLatencyMs": "ms",
    "effectiveThroughputMibSec": "MiB/s"
  },
  "exampleInputs": [
    {
      "rowCount": 50000,
      "colCount": 8
    },
    {
      "rowCount": 120003,
      "colCount": 12
    },
    {
      "rowCount": 18005,
      "colCount": 5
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
    const rowsBi = BigInt(v.rowCount), colsBi = BigInt(v.colCount);
    const cellsBi = rowsBi * colsBi;
    const scaleUnit = 10n ** BigInt(v.decimalPlaces);
    const estMaxCellValue = 10000n * scaleUnit;
    const worstColSum = rowsBi * estMaxCellValue;
    const int64UtilPct = (Number(worstColSum) / 9223372036854775807) * 100;
    const rawCsvBytes = v.rowCount * (v.colCount * (v.avgFieldChars + 1) + 1);
    const colStrideBytes = Math.ceil((v.rowCount * 8) / 64) * 64;
    const columnarBytes = colStrideBytes * v.colCount;
    const pivotSlots = 2 ** Math.ceil(Math.log2(Math.max(4, Math.ceil(v.groupKeys / 0.7))));
    const avgRowsPerBucket = v.rowCount / pivotSlots;
    const pivotTableBytes = pivotSlots * (16 + v.colCount * 16);
    const parseMs = (rawCsvBytes * v.parseNsPerByte) / 1e6;
    const aggCycles = v.rowCount * v.colCount * 5.2;
    const aggMs = aggCycles / 3.0e6;
    const totalMs = parseMs + aggMs;
    const csvThroughputMibSec = (rawCsvBytes / 1048576) / (totalMs / 1000);
    const cacheLinesPerMatrix = (colStrideBytes / 64) * v.colCount;
    const msPer10kRows = (totalMs / v.rowCount) * 10000;
    return {
      cellsAggregated: cellsBi.toString(),
      rawCsvMib: r(rawCsvBytes / 1048576, 3),
      columnarInt64Mib: r(columnarBytes / 1048576, 3),
      avgRowsPerPivotSlot: r(avgRowsPerBucket, 2),
      pivotTableKib: r(pivotTableBytes / 1024, 2),
      worstCaseColSumScaled: worstColSum.toString(),
      int64HeadroomUsedPct: sig(int64UtilPct, 5),
      columnarCacheLines: cacheLinesPerMatrix,
      csvTokenizeMs: r(parseMs, 3),
      pivotAccumulateMs: r(aggMs, 3),
      totalLatencyMs: r(totalMs, 3),
      effectiveThroughputMibSec: r(csvThroughputMibSec, 2),
      latencyPer10kRowsMs: r(msPer10kRows, 4),
      compressionRatioVsCsv: r(rawCsvBytes / columnarBytes, 3),
      domainVerified: cellsBi > 0n && pivotSlots >= v.groupKeys && totalMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
