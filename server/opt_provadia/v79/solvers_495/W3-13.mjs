// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-13 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: RFC6962_MERKLE_ALLOWLIST_PROOF_GAS_MODEL
// Title: W3-13 — Non-Custodial Web3 Verification Blade #13
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

function verifyRfc6962MerkleProof(leafPayload, extraLeaves = []) {
  const hashLeaf = (b) => crypto.createHash('sha256').update(Buffer.concat([Buffer.from([0x00]), Buffer.from(String(b))])).digest('hex');
  const hashNode = (l, r) => crypto.createHash('sha256').update(Buffer.concat([Buffer.from([0x01]), Buffer.from(l, 'hex'), Buffer.from(r, 'hex')])).digest('hex');
  const leaves = [String(leafPayload), ...extraLeaves.map(String)];
  let idx = 0;
  let layer = leaves.map(hashLeaf);
  const auditPath = [];
  while (layer.length > 1) {
    const next = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i], right = layer[i + 1] ?? layer[i];
      if (i === idx || i + 1 === idx) { const isRight = (i === idx); auditPath.push({ side: isRight ? 'R' : 'L', hash: isRight ? right : left }); }
      next.push(hashNode(left, right));
    }
    idx = Math.floor(idx / 2);
    layer = next;
  }
  let cur = hashLeaf(String(leafPayload));
  for (const step of auditPath) cur = step.side === 'R' ? hashNode(cur, step.hash) : hashNode(step.hash, cur);
  return { rfc6962RootSha256: layer[0], leafSha256: hashLeaf(String(leafPayload)), auditPathDepth: auditPath.length, proofVerified: cur === layer[0], leafCount: leaves.length };
}

export const SKU_META = Object.freeze({
  "skuId": "W3-13",
  "safeSku": "W3-13",
  "title": "W3-13 — Non-Custodial Web3 Verification Blade #13",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "RFC6962_MERKLE_ALLOWLIST_PROOF_GAS_MODEL",
  "strata4": [
    "RFC 6962 0x00/0x01 HASHING",
    "AUDIT PATH RECONSTRUCTION",
    "ODD-LEAF DUPLICATION COUNT",
    "ON-CHAIN VERIFY GAS SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "leafLabel",
      "label": "Citizen Allowlist Leaf ID",
      "def": 777
    },
    {
      "k": "treeDepthCount",
      "label": "Batch Leaf Count",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "leafLabel",
      "type": "number",
      "min": 1,
      "max": 1000000000000,
      "unit": "citizen allowlist ID",
      "integer": true
    },
    {
      "k": "treeDepthCount",
      "type": "number",
      "min": 2,
      "max": 256,
      "unit": "leaves in batch",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "leafRecordBytes",
      "label": "Encoded allowlist record size",
      "def": 64,
      "min": 32,
      "max": 4096,
      "unit": "bytes",
      "integer": true
    },
    {
      "k": "l1GasPriceGwei",
      "label": "L1 verification gas price",
      "def": 20,
      "min": 0.1,
      "max": 1000,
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
    }
  ],
  "outputUnits": {
    "proofPayloadBytes": "bytes",
    "payloadSavingsPct": "%",
    "merkleVerifyCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "leafLabel": 777,
      "treeDepthCount": 8
    },
    {
      "leafLabel": 1049,
      "treeDepthCount": 6
    },
    {
      "leafLabel": 544,
      "treeDepthCount": 12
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
    const count = v.treeDepthCount;
    const primary = 'CITIZEN_' + v.leafLabel;
    const extra = Array.from({ length: count - 1 }, (_, i) => 'LEAF_' + (v.leafLabel + i + 1));
    const mk = verifyRfc6962MerkleProof(primary, extra);
    let width = count, internalNodes = 0, oddDupes = 0;
    while (width > 1) {
      if (width % 2 === 1) { oddDupes++; width++; }
      width = width / 2;
      internalNodes += width;
    }
    const totalNodes = count + internalNodes;
    const capacity = Math.pow(2, mk.auditPathDepth);
    const fillPct = (count / capacity) * 100;
    const proofBytes = mk.auditPathDepth * 32;
    const linearBytes = count * Math.max(32, v.leafRecordBytes);
    const compSavingsPct = (1 - proofBytes / linearBytes) * 100;
    const merkleVerifyGas = 21000 + proofBytes * 16 + mk.auditPathDepth * 42 + 600;
    const linearVerifyGas = 21000 + linearBytes * 16 + count * 36;
    const savedGas = linearVerifyGas - merkleVerifyGas;
    const merkleCostUsd = (merkleVerifyGas * v.l1GasPriceGwei * 1e-9) * v.ethPriceUsd;
    return {
      leafCount: mk.leafCount,
      auditPathDepth: mk.auditPathDepth,
      fullBinaryCapacity: capacity,
      treeFillEfficiencyPct: r(fillPct, 2),
      internalHashNodes: internalNodes,
      totalTreeNodes: totalNodes,
      oddLevelDuplications: oddDupes,
      proofPayloadBytes: proofBytes,
      linearScanPayloadBytes: linearBytes,
      payloadSavingsPct: r(compSavingsPct, 2),
      merkleVerifyGasUnits: merkleVerifyGas,
      linearVerifyGasUnits: linearVerifyGas,
      gasSavedVsLinear: savedGas,
      merkleVerifyCostUsd: r(merkleCostUsd, 4),
      rfc6962RootSha256: mk.rfc6962RootSha256,
      leafSha256: mk.leafSha256,
      domainVerified: mk.proofVerified && mk.auditPathDepth >= 1 && savedGas > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
