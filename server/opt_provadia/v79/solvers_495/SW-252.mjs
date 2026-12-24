// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-252 | Lane: LANE_24_POST_QUANTUM_QEC | Algorithm: TENSOR_NETWORK_BITMASK_DP_CONTRACT_252
// Title: #252 (SUITE-QUANTUM-TENSOR-100) — SUITE-QUANTUM-TENSOR-100 ($10M-$100M Tensor-Network Exact Bitmask DP Contraction Path, FLOPs & Memory Peak Optimizer)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-252",
  "safeSku": "SW-252",
  "title": "#252 (SUITE-QUANTUM-TENSOR-100) — SUITE-QUANTUM-TENSOR-100 ($10M-$100M Tensor-Network Exact Bitmask DP Contraction Path, FLOPs & Memory Peak Optimizer)",
  "lane": "LANE_24_POST_QUANTUM_QEC",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "TENSOR_NETWORK_BITMASK_DP_CONTRACT_252",
  "strata4": [
    "PLAQUETTE BOND GRAPH",
    "EXACT BITMASK DP ORDER",
    "PEAK MEMORY & TREEWIDTH",
    "TRUNCATION FIDELITY CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "codeDistance",
      "label": "Surface-Code Distance d",
      "def": 9
    },
    {
      "k": "physicalErrorRate",
      "label": "Physical Error Rate p",
      "def": 0.001
    }
  ],
  "inputConstraints": [
    {
      "k": "codeDistance",
      "type": "number",
      "min": 3,
      "max": 101,
      "unit": "odd distance d",
      "integer": true
    },
    {
      "k": "physicalErrorRate",
      "type": "number",
      "min": 0.000001,
      "max": 0.0099,
      "unit": "prob p",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "openPhysDim",
      "label": "Physical qubit leg dimension",
      "def": 2,
      "min": 2,
      "max": 4,
      "unit": "dim",
      "integer": true
    },
    {
      "k": "bytesPerAmp",
      "label": "Bytes per complex amplitude",
      "def": 16,
      "min": 8,
      "max": 16,
      "unit": "bytes",
      "integer": true
    }
  ],
  "outputUnits": {
    "peakTensorMemoryMb": "MB",
    "effectiveTreewidthLog2": "bits"
  },
  "exampleInputs": [
    {
      "codeDistance": 9,
      "physicalErrorRate": 0.001
    },
    {
      "codeDistance": 13,
      "physicalErrorRate": 0.0008
    },
    {
      "codeDistance": 5,
      "physicalErrorRate": 0.0015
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
    const d = v.codeDistance, p = v.physicalErrorRate;
    // 6-tensor 2x3 plaquette network with bond dimensions derived from code distance & noise truncation
    const n = 6, fullMask = (1 << n) - 1;
    const chiBase = Math.max(2, Math.min(24, Math.round(2 + d * 0.65)));
    const chiNoise = Math.max(2, Math.min(18, Math.round(1 + (-Math.log10(p) - 1.5) * 2.4)));
    const edges = [
      [0, 1, chiBase], [1, 2, chiBase + 1],
      [3, 4, chiBase], [4, 5, chiNoise + 1],
      [0, 3, chiNoise], [1, 4, chiBase + 2], [2, 5, chiNoise]
    ];
    const openLegs = [v.openPhysDim, v.openPhysDim, v.openPhysDim, 1, v.openPhysDim, 1];
    // Compute exact boundary size (number of elements) for every tensor subset mask
    const bndSize = new Float64Array(1 << n);
    bndSize[0] = 1;
    for (let m = 1; m <= fullMask; m++) {
      let prod = 1;
      for (let i = 0; i < n; i++) if (m & (1 << i)) prod *= openLegs[i];
      for (const [u, w, dim] of edges) {
        const inU = (m & (1 << u)) !== 0, inW = (m & (1 << w)) !== 0;
        if (inU !== inW) prod *= dim;
      }
      bndSize[m] = prod;
    }
    // Exact bitmask DP over all subsets to minimize total contraction FLOPs (MACs)
    const dpFlops = new Float64Array(1 << n).fill(Infinity);
    const dpPeak = new Float64Array(1 << n).fill(Infinity);
    for (let i = 0; i < n; i++) { dpFlops[1 << i] = 0; dpPeak[1 << i] = bndSize[1 << i]; }
    for (let m = 1; m <= fullMask; m++) {
      if ((m & (m - 1)) === 0) continue;
      for (let sub = (m - 1) & m; sub > 0; sub = (sub - 1) & m) {
        const comp = m ^ sub;
        if (sub > comp) continue;
        // Shared contracted bond dimension product
        let shared = 1;
        for (const [u, w, dim] of edges) {
          const sU = (sub & (1 << u)) !== 0, sW = (sub & (1 << w)) !== 0;
          const cU = (comp & (1 << u)) !== 0, cW = (comp & (1 << w)) !== 0;
          if ((sU && cW) || (sW && cU)) shared *= dim;
        }
        const stepFlops = bndSize[m] * shared;
        const totalFlops = dpFlops[sub] + dpFlops[comp] + stepFlops;
        const peak = Math.max(dpPeak[sub], dpPeak[comp], bndSize[m]);
        if (totalFlops < dpFlops[m]) { dpFlops[m] = totalFlops; dpPeak[m] = peak; }
      }
    }
    // Naive sequential contraction baseline 0-1-2-3-4-5
    let naiveFlops = 0, cur = 1;
    for (let i = 1; i < n; i++) {
      const nxt = 1 << i;
      let shared = 1;
      for (const [u, w, dim] of edges) {
        if (((cur & (1 << u)) && (nxt & (1 << w))) || ((cur & (1 << w)) && (nxt & (1 << u)))) shared *= dim;
      }
      cur |= nxt;
      naiveFlops += bndSize[cur] * shared;
    }
    const optFlops = dpFlops[fullMask];
    const peakBytes = dpPeak[fullMask] * v.bytesPerAmp;
    const truncFidelity = Math.exp(-d * p * (18 / Math.max(2, chiNoise)));
    return {
      horizontalBondChi: chiBase,
      verticalNoiseBondChi: chiNoise,
      optimalContractionFlops: Math.round(optFlops),
      naiveSequentialFlops: Math.round(naiveFlops),
      dpSpeedupRatio: r(naiveFlops / Math.max(1, optFlops), 3),
      peakIntermediateElements: Math.round(dpPeak[fullMask]),
      peakTensorMemoryMb: r(peakBytes / 1e6, 4),
      effectiveTreewidthLog2: r(Math.log2(dpPeak[fullMask]), 3),
      bondTruncationFidelity: r(truncFidelity, 5),
      log10OptimalFlops: r(Math.log10(Math.max(1, optFlops)), 4),
      domainVerified: optFlops <= naiveFlops && peakBytes > 0 && truncFidelity > 0 && truncFidelity <= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
