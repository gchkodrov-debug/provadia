// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-03 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: FTS5_OKAPI_BM25_POSTING_SCORER
// Title: F298-03 — File 298 Sovereign Linux Computer Tool #3 (FTS5 Corpus Search)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-03",
  "safeSku": "F298-03",
  "title": "F298-03 — File 298 Sovereign Linux Computer Tool #3 (FTS5 Corpus Search)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "FTS5_OKAPI_BM25_POSTING_SCORER",
  "strata4": [
    "ROBERTSON-SPARCK JONES IDF",
    "LENGTH-NORMALIZED BM25",
    "VARINT POSTING LIST SIZE",
    "ENTROPY & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "totalDocs",
      "label": "Corpus Documents",
      "def": 4000
    },
    {
      "k": "docFreq",
      "label": "Matching Docs df",
      "def": 42
    }
  ],
  "inputConstraints": [
    {
      "k": "totalDocs",
      "type": "number",
      "min": 2,
      "max": 100000000,
      "unit": "docs",
      "integer": true
    },
    {
      "k": "docFreq",
      "type": "number",
      "min": 1,
      "max": 100000000,
      "unit": "docs",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "termFreq",
      "label": "Term frequency in document",
      "def": 3,
      "min": 1,
      "max": 1000,
      "unit": "hits",
      "integer": true
    },
    {
      "k": "docLenTokens",
      "label": "Candidate document length",
      "def": 320,
      "min": 1,
      "max": 1000000,
      "unit": "tokens",
      "integer": false
    },
    {
      "k": "avgDocLenTokens",
      "label": "Corpus mean document length",
      "def": 250,
      "min": 1,
      "max": 100000,
      "unit": "tokens",
      "integer": false
    },
    {
      "k": "k1",
      "label": "BM25 TF saturation k1",
      "def": 1.2,
      "min": 0.1,
      "max": 5,
      "unit": "",
      "integer": false
    },
    {
      "k": "b",
      "label": "BM25 length norm b",
      "def": 0.75,
      "min": 0,
      "max": 1,
      "unit": "",
      "integer": false
    }
  ],
  "outputUnits": {
    "termSurprisalBits": "bits",
    "postingListBytes": "B",
    "skipIndexBytes": "B"
  },
  "exampleInputs": [
    {
      "totalDocs": 4000,
      "docFreq": 42
    },
    {
      "totalDocs": 18000,
      "docFreq": 420
    },
    {
      "totalDocs": 2200,
      "docFreq": 18
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.docFreq > v.totalDocs) return 'docFreq cannot exceed totalDocs';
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
    const score = (N, df, tf) => {
      const odds = (N - df + 0.5) / (df + 0.5);
      const idfFts5 = Math.log(odds + 1);
      const idfRsj = Math.log(odds);
      const K = v.k1 * (1 - v.b + v.b * (v.docLenTokens / v.avgDocLenTokens));
      const tfSat = (tf * (v.k1 + 1)) / (tf + K);
      const bm25 = idfFts5 * tfSat;
      return { odds, idfFts5, idfRsj, K, tfSat, bm25 };
    };
    const s = score(v.totalDocs, v.docFreq, v.termFreq);
    const sSingle = score(v.totalDocs, v.docFreq, 1);
    const sDf1 = score(v.totalDocs, Math.min(v.totalDocs, v.docFreq + 1), v.termFreq);
    const sN100 = score(v.totalDocs + 100, v.docFreq, v.termFreq);
    const p = v.docFreq / v.totalDocs;
    const surprisalBits = -Math.log2(p);
    const membershipEntropy = -(p * Math.log2(p) + (1 - p) * Math.log2(Math.max(1e-15, 1 - p)));
    const avgGap = Math.max(1, v.totalDocs / v.docFreq);
    const varintBytesPerGap = Math.max(1, Math.ceil(Math.log2(avgGap + 1) / 7));
    const postingBytes = v.docFreq * (varintBytesPerGap + 1);
    const skipPtrBytes = Math.ceil(v.docFreq / 128) * 12;
    const asymptoteBm25 = s.idfFts5 * (v.k1 + 1);
    const saturationHeadroom = asymptoteBm25 - s.bm25;
    return {
      rsjOddsRatio: r(s.odds, 4),
      bm25IdfFts5: r(s.idfFts5, 5),
      bm25IdfSignedRsj: r(s.idfRsj, 5),
      bm25SingleHitScore: r(sSingle.bm25, 5),
      bm25Score: r(s.bm25, 5),
      bm25AsymptoteScore: r(asymptoteBm25, 5),
      bm25SaturationHeadroom: r(saturationHeadroom, 5),
      termSurprisalBits: r(surprisalBits, 4),
      binaryMembershipEntropyBits: r(membershipEntropy, 5),
      avgDocIdGap: r(avgGap, 3),
      postingListBytes: postingBytes,
      skipIndexBytes: skipPtrBytes,
      dBm25PerExtraDf: r(sDf1.bm25 - s.bm25, 6),
      dBm25Per100Docs: r(sN100.bm25 - s.bm25, 6),
      domainVerified: s.idfFts5 > 0 && postingBytes >= v.docFreq && v.docFreq <= v.totalDocs
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
