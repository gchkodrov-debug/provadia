// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-19 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: ZK_ROLLUP_CALLDATA_BLOB_AMDAHL_PROVER
// Title: W3-19 — Non-Custodial Web3 Verification Blade #19
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-19",
  "safeSku": "W3-19",
  "title": "W3-19 — Non-Custodial Web3 Verification Blade #19",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "ZK_ROLLUP_CALLDATA_BLOB_AMDAHL_PROVER",
  "strata4": [
    "STATE-DIFF COMPRESSION",
    "CALLDATA VS EIP-4844 BLOB",
    "AMDAHL PROVER SCALING",
    "PER-TX COST & BREAKEVEN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "txCount",
      "label": "L2 Transactions in Batch",
      "def": 4096
    },
    {
      "k": "proverCores",
      "label": "Prover Threads",
      "def": 16
    }
  ],
  "inputConstraints": [
    {
      "k": "txCount",
      "type": "number",
      "min": 1,
      "max": 100000,
      "unit": "L2 transactions in batch",
      "integer": true
    },
    {
      "k": "proverCores",
      "type": "number",
      "min": 1,
      "max": 1024,
      "unit": "prover threads",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "stateDiffBytesPerTx",
      "label": "Compressed state diff per tx",
      "def": 18,
      "min": 4,
      "max": 256,
      "unit": "bytes/tx",
      "integer": true
    },
    {
      "k": "l1BaseFeeGwei",
      "label": "L1 execution base fee",
      "def": 18,
      "min": 0.1,
      "max": 500,
      "unit": "gwei",
      "integer": false
    },
    {
      "k": "blobBaseFeeGwei",
      "label": "EIP-4844 blob base fee",
      "def": 0.5,
      "min": 0.001,
      "max": 100,
      "unit": "gwei",
      "integer": false
    },
    {
      "k": "ethPriceUsd",
      "label": "ETH spot price",
      "def": 3200,
      "min": 100,
      "max": 50000,
      "unit": "USD/ETH",
      "integer": false
    },
    {
      "k": "proofVerifyGas",
      "label": "SNARK/STARK verify gas",
      "def": 260000,
      "min": 150000,
      "max": 1500000,
      "unit": "gas",
      "integer": true
    },
    {
      "k": "serialFractionPct",
      "label": "Amdahl serial witness fraction",
      "def": 8,
      "min": 1,
      "max": 50,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "calldataCostPerTxUsd": "USD/tx",
    "blobCostPerTxUsd": "USD/tx",
    "estimatedProofTimeSec": "s",
    "l1SavingsPctViaBlob": "%"
  },
  "exampleInputs": [
    {
      "txCount": 4096,
      "proverCores": 16
    },
    {
      "txCount": 5530,
      "proverCores": 13
    },
    {
      "txCount": 2867,
      "proverCores": 24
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
    const txs = v.txCount, cores = v.proverCores;
    const batchBytes = 256 + txs * v.stateDiffBytesPerTx;
    const l1NativeGas = txs * 21000;
    const avgGasPerByte = 15.2;
    const calldataGas = v.proofVerifyGas + Math.round(batchBytes * avgGasPerByte);
    const blobsReq = Math.ceil(batchBytes / 131072);
    const blobGas = blobsReq * 131072;
    const compRatioX = l1NativeGas / calldataGas;
    const calldataCostUsd = (calldataGas * v.l1BaseFeeGwei * 1e-9) * v.ethPriceUsd;
    const blobAllInUsd = ((v.proofVerifyGas * v.l1BaseFeeGwei + blobGas * v.blobBaseFeeGwei) * 1e-9) * v.ethPriceUsd;
    const l1NativeUsd = (l1NativeGas * v.l1BaseFeeGwei * 1e-9) * v.ethPriceUsd;
    const serialF = v.serialFractionPct / 100;
    const speedup = 1 / (serialF + (1 - serialF) / cores);
    const singleCoreWorkSec = txs * 0.011 * (Math.log2(txs + 2) / 12);
    const proofSec = singleCoreWorkSec / speedup;
    const proverCostUsd = (cores * 0.06 * proofSec) / 3600;
    const breakEvenTxs = Math.ceil(v.proofVerifyGas / Math.max(1, 21000 - v.stateDiffBytesPerTx * avgGasPerByte));
    const effTps = txs / Math.max(0.01, proofSec);
    return {
      compressedBatchBytes: batchBytes,
      blobFillUtilizationPct: r((batchBytes / (blobsReq * 131072)) * 100, 2),
      l1NativeGasUnits: l1NativeGas,
      rollupCalldataGasUnits: calldataGas,
      netL1GasSavedCalldata: l1NativeGas - calldataGas,
      calldataCompressionRatioX: r(compRatioX, 3),
      calldataCostPerTxUsd: r(calldataCostUsd / txs, 5),
      blobCostPerTxUsd: r(blobAllInUsd / txs, 5),
      l1SavingsPctViaBlob: r(((l1NativeUsd - blobAllInUsd) / l1NativeUsd) * 100, 3),
      amdahlSpeedupX: r(speedup, 3),
      estimatedProofTimeSec: r(proofSec, 3),
      proverComputeCostUsd: r(proverCostUsd, 5),
      allInL2CostPerTxUsd: r((blobAllInUsd + proverCostUsd) / txs, 5),
      effectiveProofTps: r(effTps, 2),
      proofVerifyOverheadPct: r((v.proofVerifyGas / calldataGas) * 100, 2),
      domainVerified: calldataGas < l1NativeGas && proofSec > 0 && compRatioX > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
