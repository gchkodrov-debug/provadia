// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-14 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: LLAMA_CPP_GQA_KVCACHE_ROOFLINE
// Title: F298-14 — File 298 Sovereign Linux Computer Tool #14 (Deterministic Calc)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-14",
  "safeSku": "F298-14",
  "title": "F298-14 — File 298 Sovereign Linux Computer Tool #14 (Deterministic Calc)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "LLAMA_CPP_GQA_KVCACHE_ROOFLINE",
  "strata4": [
    "GQA KV TENSOR LAYOUT",
    "FP32 VS QUANTIZED SAVINGS",
    "ROOFLINE DECODE BANDWIDTH",
    "SENSITIVITY DERIVATIVES"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ctxTokens",
      "label": "Context Window",
      "def": 32768
    },
    {
      "k": "layers",
      "label": "Transformer Layers",
      "def": 48
    }
  ],
  "inputConstraints": [
    {
      "k": "ctxTokens",
      "type": "number",
      "min": 128,
      "max": 2097152,
      "unit": "tokens",
      "integer": true
    },
    {
      "k": "layers",
      "type": "number",
      "min": 1,
      "max": 256,
      "unit": "layers",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "kvHeads",
      "label": "KV attention heads (GQA)",
      "def": 8,
      "min": 1,
      "max": 128,
      "unit": "heads",
      "integer": true
    },
    {
      "k": "headDim",
      "label": "Dimension per head",
      "def": 128,
      "min": 32,
      "max": 256,
      "unit": "dims",
      "integer": true
    },
    {
      "k": "elemBytes",
      "label": "KV element bytes (fp16=2, q8=1, q4=0.5)",
      "def": 2,
      "min": 0.5,
      "max": 4,
      "unit": "B/elem",
      "integer": false
    },
    {
      "k": "memBwGbSec",
      "label": "HBM/DDR sustainable bandwidth",
      "def": 512,
      "min": 20,
      "max": 8000,
      "unit": "GB/s",
      "integer": false
    },
    {
      "k": "batchSize",
      "label": "Concurrent sequences",
      "def": 1,
      "min": 1,
      "max": 256,
      "unit": "seqs",
      "integer": true
    }
  ],
  "outputUnits": {
    "kvCacheMib": "MiB",
    "kvCacheGib": "GiB",
    "kvBandwidthReadMs": "ms",
    "kvBoundMaxTokPerSec": "tok/s"
  },
  "exampleInputs": [
    {
      "ctxTokens": 32768,
      "layers": 48
    },
    {
      "ctxTokens": 65536,
      "layers": 64
    },
    {
      "ctxTokens": 8192,
      "layers": 32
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
    const calcKv = (ctx, L) => {
      const bytesPerTokPerLayer = 2 * v.kvHeads * v.headDim * v.elemBytes;
      const kvBytes = bytesPerTokPerLayer * ctx * L * v.batchSize;
      const fp32Bytes = 2 * v.kvHeads * v.headDim * 4 * ctx * L * v.batchSize;
      const decodeReadMs = (kvBytes / (v.memBwGbSec * 1e9)) * 1000;
      const attnDecodeFlops = 4 * L * v.batchSize * ctx * v.kvHeads * v.headDim;
      const attnPrefillFlops = 4 * L * v.batchSize * ctx * ctx * v.kvHeads * v.headDim;
      return { bytesPerTokPerLayer, kvBytes, fp32Bytes, decodeReadMs, attnDecodeFlops, attnPrefillFlops };
    };
    const k = calcKv(v.ctxTokens, v.layers);
    const kCtx = calcKv(v.ctxTokens + 1024, v.layers);
    const kLay = calcKv(v.ctxTokens, v.layers + 1);
    const kvMib = k.kvBytes / 1048576;
    const tokensPerGib = 1073741824 / (k.bytesPerTokPerLayer * v.layers * v.batchSize);
    const perLayerMib = kvMib / v.layers;
    const ceilingTokSec = 1000 / Math.max(1e-6, k.decodeReadMs);
    const prefillIntensity = k.attnPrefillFlops / Math.max(1, k.kvBytes);
    const totalElements = 2 * v.layers * v.kvHeads * v.headDim * v.ctxTokens * v.batchSize;
    return {
      kvCacheMib: r(kvMib, 2),
      kvCacheGib: r(kvMib / 1024, 4),
      fp32BaselineSavedMib: r((k.fp32Bytes - k.kvBytes) / 1048576, 2),
      kvBytesPerToken: Math.round(k.bytesPerTokPerLayer * v.layers * v.batchSize),
      kvPerLayerMib: r(perLayerMib, 3),
      tokensPerGib: Math.round(tokensPerGib),
      totalKvElementsM: r(totalElements / 1e6, 2),
      attnStepGflops: r(k.attnDecodeFlops / 1e9, 4),
      prefillAttnIntensityFlopB: r(prefillIntensity, 1),
      kvBandwidthReadMs: r(k.decodeReadMs, 4),
      kvBoundMaxTokPerSec: r(ceilingTokSec, 2),
      mibPer1024ExtraTokens: r((kCtx.kvBytes - k.kvBytes) / 1048576, 3),
      mibPerExtraLayer: r((kLay.kvBytes - k.kvBytes) / 1048576, 3),
      domainVerified: kvMib > 0 && k.fp32Bytes >= k.kvBytes && ceilingTokSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
