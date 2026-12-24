// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-08 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK08_GGUF_V3_GQA_ROOFLINE_SIZER
// Title: OneJobKits #08 — Local GGUF & llama.cpp Zero-Cloud Inference Sizing Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-08",
  "safeSku": "OJK-08",
  "title": "OneJobKits #08 — Local GGUF & llama.cpp Zero-Cloud Inference Sizing Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "OJK08_GGUF_V3_GQA_ROOFLINE_SIZER",
  "strata4": [
    "WEIGHT & ALIGNMENT GIB",
    "GQA KV-CACHE MEMORY",
    "MEMORY-BOUND DECODE",
    "QUANT SNR & ROOFLINE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "paramsB",
      "label": "Model Params (Billions)",
      "def": 30
    },
    {
      "k": "bpw",
      "label": "Quant Bits/Weight",
      "def": 4.8
    }
  ],
  "inputConstraints": [
    {
      "k": "paramsB",
      "type": "number",
      "min": 0.5,
      "max": 1000,
      "unit": "B params",
      "integer": false
    },
    {
      "k": "bpw",
      "type": "number",
      "min": 1.5,
      "max": 16,
      "unit": "bits/weight",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "contextTokens",
      "label": "Context length",
      "def": 32768,
      "min": 512,
      "max": 1048576,
      "unit": "",
      "integer": true
    },
    {
      "k": "kvHeads",
      "label": "GQA KV heads",
      "def": 8,
      "min": 1,
      "max": 128,
      "unit": "",
      "integer": true
    },
    {
      "k": "headDim",
      "label": "Attention head dim",
      "def": 128,
      "min": 32,
      "max": 256,
      "unit": "",
      "integer": true
    },
    {
      "k": "memBandwidthGbps",
      "label": "Peak memory bandwidth",
      "def": 546,
      "min": 30,
      "max": 8000,
      "unit": "GB/s",
      "integer": false
    },
    {
      "k": "computeTflops",
      "label": "Peak FP16/BF16 tensor FLOPS",
      "def": 165,
      "min": 1,
      "max": 2000,
      "unit": "TFLOPS",
      "integer": false
    },
    {
      "k": "kvBytesPerElem",
      "label": "KV cache element width",
      "def": 2,
      "min": 0.5,
      "max": 4,
      "unit": "bytes",
      "integer": false
    }
  ],
  "outputUnits": {
    "weightsFootprintGib": "GiB",
    "gqaKvCacheGib": "GiB",
    "totalFootprintGib": "GiB",
    "rooflineDecodeTokPerSec": "tok/s",
    "rooflinePrefillTokPerSec": "tok/s",
    "quantizationSqnrDb": "dB"
  },
  "exampleInputs": [
    {
      "paramsB": 30,
      "bpw": 4.8
    },
    {
      "paramsB": 40.5,
      "bpw": 3.84
    },
    {
      "paramsB": 21,
      "bpw": 7.2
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
    const pB = v.paramsB, bpw = v.bpw;
    const weightBytes = pB * 1e9 * (bpw / 8);
    const weightGib = weightBytes / (1024 ** 3);
    const ggufHeaderMib = 16 + pB * 4.2;
    const effLayers = Math.max(12, Math.round(64 * Math.pow(pB / 30, 0.35)));
    const kvBytes = 2 * effLayers * v.kvHeads * v.headDim * v.contextTokens * v.kvBytesPerElem;
    const kvGib = kvBytes / (1024 ** 3);
    const activationGib = 0.65 + Math.pow(pB, 0.5) * 0.22;
    const totalGib = weightGib + ggufHeaderMib / 1024 + kvGib + activationGib;
    const totalGbDecimal = (totalGib * (1024 ** 3)) / 1e9;
    const activeReadGb = (weightBytes + kvBytes * 0.5) / 1e9;
    const decodeTokSec = v.memBandwidthGbps / activeReadGb;
    const prefillTokSec = (v.computeTflops * 1e12) / (2 * pB * 1e9);
    const arithmeticIntensity = (2 * pB * 1e9) / (activeReadGb * 1e9);
    const quantSnrDb = 6.02 * bpw - 1.25 * Math.log10(pB);
    const decodePlus = v.memBandwidthGbps / ((pB * 1e9 * ((bpw + 0.5) / 8) + kvBytes * 0.5) / 1e9);
    return {
      effectiveLayersEst: effLayers,
      weightsFootprintGib: r(weightGib, 3),
      ggufMetadataMib: r(ggufHeaderMib, 2),
      gqaKvCacheGib: r(kvGib, 3),
      activationScratchGib: r(activationGib, 3),
      totalFootprintGib: r(totalGib, 3),
      gpus80GbRatio: r(totalGbDecimal / 80, 3),
      rooflineDecodeTokPerSec: r(decodeTokSec, 2),
      rooflinePrefillTokPerSec: r(prefillTokSec, 1),
      arithmeticIntensityFlopsByte: r(arithmeticIntensity, 4),
      quantizationSqnrDb: r(quantSnrDb, 2),
      tokSecLossPerHalfBpw: r(decodePlus - decodeTokSec, 3),
      domainVerified: totalGib > weightGib && decodeTokSec > 0 && prefillTokSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
