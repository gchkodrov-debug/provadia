// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-10 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK10_COMPENDIUM_HEAPS_FTS5_PRINT_SIZER
// Title: OneJobKits #10 — Complete 10-Book Sovereign Master Reference Compendium
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-10",
  "safeSku": "OJK-10",
  "title": "OneJobKits #10 — Complete 10-Book Sovereign Master Reference Compendium",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "OJK10_COMPENDIUM_HEAPS_FTS5_PRINT_SIZER",
  "strata4": [
    "WORDS & HEAPS VOCAB",
    "EPUB & FTS5 INDEX",
    "QUERY LATENCY MODEL",
    "PRINT CALIPER & MASS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "booksCount",
      "label": "Compendium Volumes",
      "def": 10
    },
    {
      "k": "pagesPerBook",
      "label": "Avg Pages/Volume",
      "def": 164
    }
  ],
  "inputConstraints": [
    {
      "k": "booksCount",
      "type": "number",
      "min": 1,
      "max": 200,
      "unit": "volumes",
      "integer": true
    },
    {
      "k": "pagesPerBook",
      "type": "number",
      "min": 10,
      "max": 2000,
      "unit": "pages/volume",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "wordsPerPage",
      "label": "Average words per page",
      "def": 380,
      "min": 100,
      "max": 900,
      "unit": "",
      "integer": true
    },
    {
      "k": "readingWpm",
      "label": "Reading speed",
      "def": 240,
      "min": 100,
      "max": 600,
      "unit": "",
      "integer": true
    },
    {
      "k": "avgWordBytes",
      "label": "Bytes per word incl. space",
      "def": 6.2,
      "min": 3,
      "max": 12,
      "unit": "bytes",
      "integer": false
    },
    {
      "k": "paperGsm",
      "label": "Paper basis weight",
      "def": 90,
      "min": 50,
      "max": 200,
      "unit": "g/m2",
      "integer": false
    },
    {
      "k": "trimAreaM2",
      "label": "Single leaf area",
      "def": 0.032,
      "min": 0.01,
      "max": 0.1,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "coverMmPerBook",
      "label": "Binding board thickness",
      "def": 4.5,
      "min": 1,
      "max": 15,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "estimatedReadingHours": "hrs",
    "rawUtf8CorpusMib": "MiB",
    "sqliteFts5IndexMib": "MiB",
    "fts5QueryLatencyMs": "ms",
    "printStackMassKg": "kg",
    "shelfLinearWidthMm": "mm"
  },
  "exampleInputs": [
    {
      "booksCount": 10,
      "pagesPerBook": 164
    },
    {
      "booksCount": 14,
      "pagesPerBook": 131
    },
    {
      "booksCount": 7,
      "pagesPerBook": 246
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
    const vols = v.booksCount, ppb = v.pagesPerBook;
    const totalPages = vols * ppb;
    const totalWords = totalPages * v.wordsPerPage;
    const uniqueVocab = 25 * Math.pow(totalWords, 0.52);
    const readingHours = totalWords / (v.readingWpm * 60);
    const rawTextMib = (totalWords * v.avgWordBytes) / (1024 * 1024);
    const gzipEpubMib = rawTextMib * 0.36;
    const fts5IndexMib = rawTextMib * (0.95 + 0.04 * Math.log2(2 + totalPages));
    const btreeDepth = Math.ceil(Math.log(Math.max(2, uniqueVocab)) / Math.log(128));
    const fts5QueryMs = 0.08 * btreeDepth + 0.018 * Math.sqrt(totalPages / 100);
    const leaves = totalPages / 2;
    const paperMassKg = (leaves * v.trimAreaM2 * v.paperGsm) / 1000 + vols * 0.16;
    const shelfWidthMm = leaves * (0.11 * (v.paperGsm / 90)) + vols * v.coverMmPerBook;
    const dQueryPerBookMs = (0.08 * btreeDepth + 0.018 * Math.sqrt((totalPages + ppb) / 100)) - fts5QueryMs;
    return {
      totalIndexedPages: totalPages,
      totalWordCount: totalWords,
      heapsUniqueTermsEst: Math.round(uniqueVocab),
      estimatedReadingHours: r(readingHours, 2),
      rawUtf8CorpusMib: r(rawTextMib, 3),
      compressedEpubMib: r(gzipEpubMib, 3),
      sqliteFts5IndexMib: r(fts5IndexMib, 3),
      fts5QueryLatencyMs: r(fts5QueryMs, 4),
      printStackMassKg: r(paperMassKg, 3),
      shelfLinearWidthMm: r(shelfWidthMm, 1),
      queryLatencyDeltaPerVolMs: r(dQueryPerBookMs, 5),
      domainVerified: totalPages > 0 && fts5IndexMib > rawTextMib * 0.5 && shelfWidthMm > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
