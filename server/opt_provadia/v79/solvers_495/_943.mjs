// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #943 | Lane: LANE_10_HEXA_ALPHABET_MATH | Algorithm: KANERVA_BSC_HDC_CAPACITY_SNR
// Title: #943 — 10,016-Bit Hyperdimensional Vector Memory Inspector
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#943",
  "safeSku": "_943",
  "title": "#943 — 10,016-Bit Hyperdimensional Vector Memory Inspector",
  "lane": "LANE_10_HEXA_ALPHABET_MATH",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 449,
  "domainAlgorithm": "KANERVA_BSC_HDC_CAPACITY_SNR",
  "strata4": [
    "ORTHOGONAL GEOMETRY",
    "EXTREME-VALUE MIN HAMMING",
    "BUNDLING SNR & CAPACITY",
    "WORD PACKING & SCAN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dims",
      "label": "Hypervector Bits",
      "def": 10016
    },
    {
      "k": "entities",
      "label": "Encoded Entities",
      "def": 495
    }
  ],
  "inputConstraints": [
    {
      "k": "dims",
      "type": "number",
      "min": 256,
      "max": 1048576,
      "unit": "bits",
      "integer": true
    },
    {
      "k": "entities",
      "type": "number",
      "min": 2,
      "max": 1000000,
      "unit": "vectors",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "bundleK",
      "label": "Superposed vectors in bundle",
      "def": 7,
      "min": 3,
      "max": 201,
      "unit": "items",
      "integer": true
    },
    {
      "k": "targetBitErrPct",
      "label": "Max per-bit retrieval error",
      "def": 1,
      "min": 0.05,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "cacheLineBytes",
      "label": "CPU cache line width",
      "def": 64,
      "min": 32,
      "max": 256,
      "unit": "bytes",
      "integer": true
    },
    {
      "k": "cpuGhz",
      "label": "Popcount SIMD clock",
      "def": 3.4,
      "min": 0.5,
      "max": 6.5,
      "unit": "GHz",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalCodebookRamKb": "KiB",
    "bundleQuerySnrDb": "dB",
    "linearScanPopcountUs": "us"
  },
  "exampleInputs": [
    {
      "dims": 10016,
      "entities": 495
    },
    {
      "dims": 13522,
      "entities": 396
    },
    {
      "dims": 7011,
      "entities": 743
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
    const erf = (x) => {
      const s = x < 0 ? -1 : 1, a = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * a);
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
      return s * y;
    };
    const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
    const D = v.dims, N = v.entities;
    const muH = D / 2;
    const sigH = Math.sqrt(D / 4);
    const pairs = (N * (N - 1)) / 2;
    // Expected max normal quantile for M pairs: sqrt(2*ln(M)) - (ln(ln(M))+ln(4*pi))/(2*sqrt(2*ln(M)))
    const lnM = Math.log(Math.max(2, pairs));
    const zMax = Math.sqrt(2 * lnM) - (Math.log(Math.max(1.01, lnM)) + Math.log(4 * Math.PI)) / (2 * Math.sqrt(2 * lnM));
    const expectedMinPairHamming = Math.max(0, muH - zMax * sigH);
    const minNormSepRatio = expectedMinPairHamming / D;
    // Majority-vote bundling of K bipolar vectors: per-bit accuracy Phi(1 / sqrt(K - 1))
    const kUse = Math.max(3, v.bundleK | 1);
    const bitAccBundle = Phi(1 / Math.sqrt(kUse - 1));
    const fullBundleAcc = Phi(1 / Math.sqrt(Math.max(1, N - 1)));
    const snrFn = (dim, ent) => 10 * Math.log10(dim / Math.max(1, ent - 1));
    const snrDb = snrFn(D, N);
    const snrDelta1kBits = snrFn(D + 1000, N) - snrDb;
    // Hoeffding log10 upper bound on P(pair Hamming < 0.45 * D)
    const log10CollisionBound = Math.log10(Math.max(1, pairs)) + (-2 * 0.05 * 0.05 * D) / Math.LN10;
    // Memory layout & SIMD popcount linear scan time
    const words64 = Math.ceil(D / 64);
    const bytesPerVec = words64 * 8;
    const totalRamKb = (bytesPerVec * N) / 1024;
    const cacheLinesPerVec = Math.ceil(bytesPerVec / v.cacheLineBytes);
    const scanLatencyUs = ((words64 * N) / (v.cpuGhz * 1000)) * 0.35;
    const maxCapacityAtSnr10 = (D / 10) * (1 - v.targetBitErrPct / 100);
    const complianceBitsMargin = D - 1024;
    return {
      orthogonalBaselineHamming: r(muH, 1),
      separationSigmaBits: r(sigH, 3),
      pairwiseComparisons: pairs,
      expectedMinPairHammingBits: r(expectedMinPairHamming, 2),
      minNormalizedSeparation: r(minNormSepRatio, 5),
      log10HoeffdingCollisionBound: r(log10CollisionBound, 3),
      fullCodebookBitAccPct: r(fullBundleAcc * 100, 3),
      bundleQuerySnrDb: r(snrDb, 3),
      bundleAccuracyScalePct: r(bitAccBundle * (1 - 0.5 / Math.sqrt(D)) * 100, 3),
      maxItemsAt10DbSnr: Math.round(maxCapacityAtSnr10),
      uint64WordsPerVector: words64,
      totalCodebookRamKb: r(totalRamKb, 3),
      cacheLinesPerVector: cacheLinesPerVec,
      linearScanPopcountUs: r(scanLatencyUs, 3),
      marginAbove1024BitFloor: complianceBitsMargin,
      snrSensDbPer1kBits: r(snrDelta1kBits, 4),
      domainVerified: muH > 0 && expectedMinPairHamming > 0 && words64 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
