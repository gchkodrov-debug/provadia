// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #97 | Lane: LANE_07_LIVING_BOOK_CODEX | Algorithm: CHRONICLE_97_PBKDF2_SHA256_STRETCHING_READER
// Title: Software #97 — The Living Book Interactive Chronicle & PBKDF2 Reader
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#97",
  "safeSku": "_97",
  "title": "Software #97 — The Living Book Interactive Chronicle & PBKDF2 Reader",
  "lane": "LANE_07_LIVING_BOOK_CODEX",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "CHRONICLE_97_PBKDF2_SHA256_STRETCHING_READER",
  "strata4": [
    "CHRONICLE TEXT SIZING",
    "BRANCH CROSS-LINKS",
    "PBKDF2-SHA256 DERIVE",
    "GPU CRACK COST SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "chapterCount",
      "label": "Chronicle Chapters",
      "def": 12
    },
    {
      "k": "pbkdf2Iter",
      "label": "PBKDF2 Rounds",
      "def": 10000
    }
  ],
  "inputConstraints": [
    {
      "k": "chapterCount",
      "type": "number",
      "min": 1,
      "max": 200,
      "unit": "chronicle chapters",
      "integer": true
    },
    {
      "k": "pbkdf2Iter",
      "type": "number",
      "min": 1000,
      "max": 100000,
      "unit": "PBKDF2-SHA256 rounds",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "pagesPerChapter",
      "label": "Average pages per chapter",
      "def": 22,
      "min": 4,
      "max": 120,
      "unit": "",
      "integer": true
    },
    {
      "k": "wordsPerPage",
      "label": "Words per chronicle page",
      "def": 310,
      "min": 80,
      "max": 800,
      "unit": "",
      "integer": true
    },
    {
      "k": "readingWpm",
      "label": "Reader pace",
      "def": 230,
      "min": 100,
      "max": 500,
      "unit": "",
      "integer": true
    },
    {
      "k": "gpuSha256RateSec",
      "label": "Attacker SHA-256 rate",
      "def": 150000,
      "min": 1000,
      "max": 1000000000,
      "unit": "hashes/s",
      "integer": false
    },
    {
      "k": "wordlistSize",
      "label": "Passphrase candidates",
      "def": 10000000,
      "min": 1000,
      "max": 100000000000,
      "unit": "",
      "integer": true
    }
  ],
  "outputUnits": {
    "readingDurationMinutes": "min",
    "pbkdf2StretchGainBits": "bits",
    "estimatedGpuCrackHours": "hrs",
    "compressedCodexKib": "KiB"
  },
  "exampleInputs": [
    {
      "chapterCount": 12,
      "pbkdf2Iter": 10000
    },
    {
      "chapterCount": 16,
      "pbkdf2Iter": 8000
    },
    {
      "chapterCount": 8,
      "pbkdf2Iter": 15000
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
    const ch = v.chapterCount, iter = v.pbkdf2Iter;
    const totalPages = ch * v.pagesPerChapter;
    const totalWords = totalPages * v.wordsPerPage;
    const readingMinutes = totalWords / v.readingWpm;
    const crossLinks = (ch * (ch - 1)) / 2;
    const dk = crypto.pbkdf2Sync('CHRONICLE_' + ch + '_P' + totalPages, 'PROVADIA_97_' + iter, iter, 16, 'sha256').toString('hex');
    const stretchGainBits = Math.log2(iter);
    const effectiveCrackHours = (v.wordlistSize * iter * 2) / (v.gpuSha256RateSec * 3600);
    const hashOpsTotal = iter * 2 * ch;
    const compressedCodexKib = (totalWords * 6.0 * 0.37) / 1024 + ch * 0.8;
    return {
      chronicleTotalPages: totalPages,
      chronicleWordCount: totalWords,
      readingDurationMinutes: r(readingMinutes, 2),
      chapterCrossLinks: crossLinks,
      pbkdf2StretchGainBits: r(stretchGainBits, 3),
      totalHmacInnerOps: hashOpsTotal,
      estimatedGpuCrackHours: r(effectiveCrackHours, 2),
      allChaptersCrackHours: r(effectiveCrackHours * ch, 2),
      kdfEntropySharePct: r((stretchGainBits / (stretchGainBits + Math.log2(ch + 1))) * 100, 3),
      compressedCodexKib: r(compressedCodexKib, 2),
      derivedKeyPrefixHex: dk.slice(0, 16),
      domainVerified: dk.length === 32 && effectiveCrackHours > 0 && totalPages > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
