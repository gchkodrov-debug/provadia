// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #517 | Lane: LANE_21_CYBER_MERKLE | Algorithm: RFC6962_MERKLE_NOTARY_INCLUSION_PROOF
// Title: #517 — Cryptographic RFC-6962 Merkle Notary & Timestamp Studio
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
  "skuId": "#517",
  "safeSku": "_517",
  "title": "#517 — Cryptographic RFC-6962 Merkle Notary & Timestamp Studio",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 159,
  "domainAlgorithm": "RFC6962_MERKLE_NOTARY_INCLUSION_PROOF",
  "strata4": [
    "RFC-6962 0X00 LEAF",
    "0X01 INTERNAL NODES",
    "INCLUSION AUDIT PATH",
    "TSA SIZE & COST SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "documentId",
      "label": "Document Payload Hash/ID",
      "def": 517
    },
    {
      "k": "batchSize",
      "label": "Notary Tree Leaves",
      "def": 16
    }
  ],
  "inputConstraints": [
    {
      "k": "documentId",
      "type": "number",
      "min": 1,
      "max": 999999999999,
      "unit": "numeric document ID",
      "integer": true
    },
    {
      "k": "batchSize",
      "type": "number",
      "min": 2,
      "max": 256,
      "unit": "notary tree leaves",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "avgDocPayloadKb",
      "label": "Average notarized document size",
      "def": 42,
      "min": 1,
      "max": 100000,
      "unit": "KB",
      "integer": false
    },
    {
      "k": "tsaFeePerBatchUsd",
      "label": "RFC-3161 TSA root anchor fee",
      "def": 0.45,
      "min": 0.01,
      "max": 100,
      "unit": "USD/root",
      "integer": false
    },
    {
      "k": "sha256OpsPerSec",
      "label": "Verifier SHA-256 hash rate",
      "def": 450000,
      "min": 10000,
      "max": 20000000,
      "unit": "hashes/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "auditPathBytes": "bytes",
    "treeBuildTimeUs": "us",
    "tsaCostPerDocUsd": "USD/doc"
  },
  "exampleInputs": [
    {
      "documentId": 517,
      "batchSize": 16
    },
    {
      "documentId": 698,
      "batchSize": 13
    },
    {
      "documentId": 362,
      "batchSize": 24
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
    const docId = v.documentId, sz = v.batchSize;
    const leafDoc = 'NOTARY_DOC_' + docId;
    const extra = Array.from({ length: sz - 1 }, (_, i) => 'BATCH_' + docId + '_PEER_' + (i + 1));
    const proof = verifyRfc6962MerkleProof(leafDoc, extra);
    
    let totalNodes = sz, layer = sz;
    while (layer > 1) {
      layer = Math.ceil(layer / 2);
      totalNodes += layer;
    }
    const internalHashNodes = totalNodes - sz;
    const auditPathBytes = proof.auditPathDepth * 32;
    const rfc3161EnvelopeBytes = auditPathBytes + 32 + 128;
    const fullBatchBytes = sz * v.avgDocPayloadKb * 1024;
    const proofSavingsPct = (1 - rfc3161EnvelopeBytes / fullBatchBytes) * 100;
    const buildTimeUs = (totalNodes / v.sha256OpsPerSec) * 1e6;
    const verifyTimeUs = ((proof.auditPathDepth + 1) / v.sha256OpsPerSec) * 1e6;
    const costPerDocumentUsd = v.tsaFeePerBatchUsd / sz;
    const birthdayMarginBits = 128 - Math.log2(sz);
    const unbatchedTsaSavingsUsd = (sz - 1) * v.tsaFeePerBatchUsd;
    
    return {
      notaryLeafCount: proof.leafCount,
      internalHashNodes,
      totalTreeNodes: totalNodes,
      auditPathDepth: proof.auditPathDepth,
      auditPathBytes,
      rfc3161EnvelopeBytes,
      proofCompressionPct: r(proofSavingsPct, 5),
      treeBuildTimeUs: r(buildTimeUs, 2),
      proofVerifyTimeUs: r(verifyTimeUs, 3),
      tsaCostPerDocUsd: r(costPerDocumentUsd, 5),
      unbatchedFeeSavingsUsd: r(unbatchedTsaSavingsUsd, 2),
      birthdayResistanceBits: r(birthdayMarginBits, 4),
      leafSha256: proof.leafSha256,
      rfc6962RootSha256: proof.rfc6962RootSha256,
      domainVerified: proof.proofVerified && proof.leafCount === sz
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
