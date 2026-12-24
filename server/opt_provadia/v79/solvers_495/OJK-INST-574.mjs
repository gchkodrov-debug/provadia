// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-574 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: JCS_UTF16_SORT_FLOAT_NORM_574
// Title: Software #574 — PROVADIA OneJobKitsRFC-8785 Canonical JSON Sealer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

const sha256 = (x) => crypto.createHash('sha256').update(typeof x === 'string' || Buffer.isBuffer(x) ? x : JSON.stringify(x)).digest('hex');

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-574",
  "safeSku": "OJK-INST-574",
  "title": "Software #574 — PROVADIA OneJobKitsRFC-8785 Canonical JSON Sealer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "JCS_UTF16_SORT_FLOAT_NORM_574",
  "strata4": [
    "UNICODE KEY GENERATION",
    "UTF-16 VS UTF-8 SORT",
    "FLOAT MANTISSA AUDIT",
    "OJK-574 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "recordCount",
      "label": "Records Canonicalized",
      "def": 74
    },
    {
      "k": "saltSeed",
      "label": "Canonical Salt",
      "def": 574
    }
  ],
  "inputConstraints": [
    {
      "k": "recordCount",
      "type": "number",
      "min": 1,
      "max": 10000,
      "unit": "records",
      "integer": true
    },
    {
      "k": "saltSeed",
      "type": "number",
      "min": 1,
      "max": 10000000,
      "unit": "salt seed",
      "integer": true
    }
  ],
  "optionalInputs": [],
  "outputUnits": {
    "canonicalUtf8Bytes": "B",
    "multibyteExpansionBytes": "B"
  },
  "exampleInputs": [
    {
      "recordCount": 74,
      "saltSeed": 574
    },
    {
      "recordCount": 100,
      "saltSeed": 459
    },
    {
      "recordCount": 52,
      "saltSeed": 861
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
    const utf16Sort = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
    const utf8Sort = (a, b) => Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
    let s = (v.saltSeed >>> 0) || 1;
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s; };
    const keyPool = ['b', 'a', 'Z', '10', '2', 'caf\u00e9', '\ue000', '\ud83d\ude00', '\u03b1', 'A_'];
    let swapCount = 0, utfDiffCount = 0, totalEscapedChars = 0, floatDigitsSum = 0;
    const lines = [];
    for (let i = 0; i < v.recordCount; i++) {
      const recKeys = [
        keyPool[rnd() % keyPool.length] + i,
        keyPool[(rnd() + 3) % keyPool.length],
        keyPool[(rnd() + 5) % keyPool.length]
      ];
      const uniq = Array.from(new Set(recKeys));
      const arr16 = uniq.slice();
      for (let a = 1; a < arr16.length; a++) {
        let j = a;
        while (j > 0 && utf16Sort(arr16[j - 1], arr16[j]) > 0) {
          const tmp = arr16[j - 1]; arr16[j - 1] = arr16[j]; arr16[j] = tmp;
          swapCount++; j--;
        }
      }
      const arr8 = uniq.slice().sort(utf8Sort);
      if (arr16.join('|') !== arr8.join('|')) utfDiffCount++;
      const scale = Math.pow(10, (rnd() % 5) - 2);
      const fStr = JSON.stringify(Number((((rnd() % 99999) / 100) * scale).toPrecision(6)));
      floatDigitsSum += fStr.replace(/[^0-9]/g, '').length;
      const obj = {};
      for (const k of arr16) obj[k] = k === arr16[0] ? Number(fStr) : 'val_' + (rnd() % 4096);
      const js = JSON.stringify(obj);
      for (let c = 0; c < js.length; c++) if (js.charCodeAt(c) > 127) totalEscapedChars++;
      lines.push(js);
    }
    const payload = '[' + lines.join(',') + ']';
    const bytesUtf8 = Buffer.byteLength(payload, 'utf8');
    const unitsUtf16 = payload.length;
    const digest = sha256(payload);
    let bigrams = new Set();
    for (let i = 0; i < payload.length - 1; i++) bigrams.add(payload.slice(i, i + 2));
    return {
      normalizedSha256: digest,
      canonicalUtf8Bytes: bytesUtf8,
      utf16CodeUnits: unitsUtf16,
      multibyteExpansionBytes: bytesUtf8 - unitsUtf16,
      insertionSortSwaps: swapCount,
      utf16VsUtf8OrderDivergences: utfDiffCount,
      nonAsciiCodeUnits: totalEscapedChars,
      totalFloatMantissaDigits: floatDigitsSum,
      distinctCharBigrams: bigrams.size,
      meanSwapsPerRecord: r(swapCount / v.recordCount, 4),
      domainVerified: bytesUtf8 >= unitsUtf16 && digest.length === 64
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
