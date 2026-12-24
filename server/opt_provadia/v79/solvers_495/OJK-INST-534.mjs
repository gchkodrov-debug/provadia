// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-534 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: JCS_RFC8785_CANONICAL_DIGEST_534
// Title: Software #534 — PROVADIA OneJobKitsRFC-8785 Canonical JSON Sealer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

const sha256 = (x) => crypto.createHash('sha256').update(typeof x === 'string' || Buffer.isBuffer(x) ? x : JSON.stringify(x)).digest('hex');

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-534",
  "safeSku": "OJK-INST-534",
  "title": "Software #534 — PROVADIA OneJobKitsRFC-8785 Canonical JSON Sealer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "JCS_RFC8785_CANONICAL_DIGEST_534",
  "strata4": [
    "DETERMINISTIC RECORD GEN",
    "RFC-8785 KEY SORT",
    "CANONICAL SHA-256 SEAL",
    "OJK-534 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "recordCount",
      "label": "Records Canonicalized",
      "def": 34
    },
    {
      "k": "saltSeed",
      "label": "Canonical Salt",
      "def": 534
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
    "canonicalBytes": "B",
    "whitespaceSavingsPct": "%",
    "byteShannonEntropyBits": "bits/B"
  },
  "exampleInputs": [
    {
      "recordCount": 34,
      "saltSeed": 534
    },
    {
      "recordCount": 46,
      "saltSeed": 427
    },
    {
      "recordCount": 24,
      "saltSeed": 801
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
    const utf16Cmp = (a, b) => {
      const n = Math.min(a.length, b.length);
      for (let i = 0; i < n; i++) {
        const ca = a.charCodeAt(i), cb = b.charCodeAt(i);
        if (ca !== cb) return ca - cb;
      }
      return a.length - b.length;
    };
    const jcsSerialize = (val) => {
      if (val === null || typeof val !== 'object') return JSON.stringify(val);
      if (Array.isArray(val)) return '[' + val.map(jcsSerialize).join(',') + ']';
      const keys = Object.keys(val).sort(utf16Cmp);
      return '{' + keys.map((k) => JSON.stringify(k) + ':' + jcsSerialize(val[k])).join(',') + '}';
    };
    let state = (v.saltSeed >>> 0) || 1;
    const nextU32 = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state; };
    const buildDataset = (cnt) => {
      state = (v.saltSeed >>> 0) || 1;
      const recs = [];
      for (let i = 0; i < cnt; i++) {
        const amt = Number(((nextU32() % 950000) / 100).toFixed(2));
        const lat = Number((((nextU32() % 160000) - 80000) / 1000).toFixed(3));
        const flag = (nextU32() & 1) === 1;
        recs.push({ zSeq: i + 1, A_tag: 'TX' + (nextU32() % 999), amt, meta: { ok: flag, lat, node: 'n' + (i % 7) } });
      }
      return recs;
    };
    const data = buildDataset(v.recordCount);
    const prettyStr = JSON.stringify(data, null, 2);
    const canonStr = jcsSerialize(data);
    const rawBytes = Buffer.byteLength(prettyStr, 'utf8');
    const canonBytes = Buffer.byteLength(canonStr, 'utf8');
    const buf = Buffer.from(canonStr, 'utf8');
    const freq = new Uint32Array(256);
    for (let i = 0; i < buf.length; i++) freq[buf[i]]++;
    let entropy = 0;
    for (let i = 0; i < 256; i++) {
      if (!freq[i]) continue;
      const p = freq[i] / buf.length;
      entropy -= p * Math.log2(p);
    }
    const recLens = data.map((rec) => Buffer.byteLength(jcsSerialize(rec), 'utf8'));
    const meanLen = recLens.reduce((a, b) => a + b, 0) / recLens.length;
    const stdLen = Math.sqrt(recLens.reduce((a, b) => a + (b - meanLen) ** 2, 0) / recLens.length);
    const canonPlus = Buffer.byteLength(jcsSerialize(buildDataset(v.recordCount + 1)), 'utf8');
    const digestHex = sha256(canonStr);
    return {
      canonicalSha256: digestHex,
      prettyJsonBytes: rawBytes,
      canonicalBytes: canonBytes,
      whitespaceSavingsPct: r(((rawBytes - canonBytes) / rawBytes) * 100, 3),
      meanRecordBytes: r(meanLen, 3),
      recordSizeStdBytes: r(stdLen, 3),
      byteShannonEntropyBits: r(entropy, 4),
      digitByteSharePct: r((Array.from({ length: 10 }, (_, d) => freq[48 + d]).reduce((a, b) => a + b, 0) / buf.length) * 100, 3),
      structuralDelimCount: freq[123] + freq[125] + freq[91] + freq[93] + freq[44] + freq[58],
      marginalBytesPerRecord: canonPlus - canonBytes,
      digestHeadPrefixHex: digestHex.slice(0, 12),
      domainVerified: canonBytes > 0 && canonBytes < rawBytes && digestHex.length === 64
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
