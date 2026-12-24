// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #520 | Lane: LANE_07_LIVING_BOOK_CODEX | Algorithm: VAULT_520_OFFLINE_OCR_STORAGE_ACCURACY
// Title: #520 — Zero-Telemetry Offline Document & OCR Vault
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#520",
  "safeSku": "_520",
  "title": "#520 — Zero-Telemetry Offline Document & OCR Vault",
  "lane": "LANE_07_LIVING_BOOK_CODEX",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "VAULT_520_OFFLINE_OCR_STORAGE_ACCURACY",
  "strata4": [
    "RASTER PIXEL DENSITY",
    "ARCHIVE COMPRESSION",
    "OCR ACCURACY & LATENCY",
    "ENCRYPTED VAULT BLOCKS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "pageCount",
      "label": "Scanned Pages",
      "def": 42
    },
    {
      "k": "dpi",
      "label": "Raster DPI",
      "def": 300
    }
  ],
  "inputConstraints": [
    {
      "k": "pageCount",
      "type": "number",
      "min": 1,
      "max": 100000,
      "unit": "scanned pages",
      "integer": true
    },
    {
      "k": "dpi",
      "type": "number",
      "min": 72,
      "max": 1200,
      "unit": "raster DPI",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "pageWidthIn",
      "label": "Page width",
      "def": 8.5,
      "min": 3,
      "max": 24,
      "unit": "in",
      "integer": false
    },
    {
      "k": "pageHeightIn",
      "label": "Page height",
      "def": 11,
      "min": 3,
      "max": 36,
      "unit": "in",
      "integer": false
    },
    {
      "k": "bitDepth",
      "label": "Grayscale/color bit depth",
      "def": 8,
      "min": 1,
      "max": 24,
      "unit": "bits/px",
      "integer": true
    },
    {
      "k": "compressionRatio",
      "label": "Lossless/JBIG2 archive ratio",
      "def": 11.5,
      "min": 1.5,
      "max": 40,
      "unit": "",
      "integer": false
    },
    {
      "k": "baseOcrSecPerPage",
      "label": "OCR baseline time @ 300 DPI",
      "def": 1.8,
      "min": 0.2,
      "max": 20,
      "unit": "s/page",
      "integer": false
    }
  ],
  "outputUnits": {
    "rawRasterBatchGib": "GiB",
    "compressedArchiveMib": "MiB",
    "estimatedOcrAccuracyPct": "%",
    "totalOcrProcessingMin": "min",
    "extractedTextLayerKib": "KiB",
    "offlineIndexRamMib": "MiB"
  },
  "exampleInputs": [
    {
      "pageCount": 42,
      "dpi": 300
    },
    {
      "pageCount": 57,
      "dpi": 240
    },
    {
      "pageCount": 29,
      "dpi": 450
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
    const pages = v.pageCount, dpi = v.dpi;
    const pxPerPage = (v.pageWidthIn * dpi) * (v.pageHeightIn * dpi);
    const mpPerPage = pxPerPage / 1e6;
    const rawBytesPerPage = (pxPerPage * v.bitDepth) / 8;
    const rawBatchGib = (rawBytesPerPage * pages) / (1024 ** 3);
    const compressedBatchMib = ((rawBytesPerPage / v.compressionRatio) * pages) / (1024 * 1024);
    const ocrWordAccuracyPct = 99.65 * (1 - 0.58 * Math.exp(-dpi / 92));
    const ocrSecPerPage = v.baseOcrSecPerPage * Math.pow(dpi / 300, 1.45);
    const totalOcrMinutes = (pages * ocrSecPerPage) / 60;
    const textLayerKib = pages * 3.4 * (ocrWordAccuracyPct / 100);
    const aeadChunkCount = Math.ceil((compressedBatchMib * 1024 * 1024) / 4096);
    const aeadTagOverheadKib = (aeadChunkCount * 28) / 1024;
    const indexRamMib = (textLayerKib * 1.45) / 1024 + 0.02 * pages;
    const minPlus50Dpi = (pages * v.baseOcrSecPerPage * Math.pow((dpi + 50) / 300, 1.45)) / 60;
    return {
      megapixelsPerPage: r(mpPerPage, 3),
      totalBatchGigapixels: r((mpPerPage * pages) / 1000, 3),
      rawRasterBatchGib: r(rawBatchGib, 3),
      compressedArchiveMib: r(compressedBatchMib, 2),
      estimatedOcrAccuracyPct: r(ocrWordAccuracyPct, 3),
      totalOcrProcessingMin: r(totalOcrMinutes, 2),
      extractedTextLayerKib: r(textLayerKib, 2),
      aeadAuthOverheadKib: r(aeadTagOverheadKib, 2),
      offlineIndexRamMib: r(indexRamMib, 3),
      ocrTimeDeltaPer50DpiMin: r(minPlus50Dpi - totalOcrMinutes, 3),
      domainVerified: mpPerPage > 0 && compressedBatchMib > 0 && ocrWordAccuracyPct > 40
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
