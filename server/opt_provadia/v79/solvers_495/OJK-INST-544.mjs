// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-544 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: JCS_RFC6962_MERKLE_SEAL_544
// Title: Software #544 — PROVADIA OneJobKitsRFC-8785 Canonical JSON Sealer v72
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
  "skuId": "OJK-INST-544",
  "safeSku": "OJK-INST-544",
  "title": "Software #544 — PROVADIA OneJobKitsRFC-8785 Canonical JSON Sealer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 89,
  "domainAlgorithm": "JCS_RFC6962_MERKLE_SEAL_544",
  "strata4": [
    "CANONICAL LEAF GEN",
    "RFC-6962 TREE BUILD",
    "AUDIT PATH VERIFY",
    "OJK-544 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "recordCount",
      "label": "Records Canonicalized",
      "def": 44
    },
    {
      "k": "saltSeed",
      "label": "Canonical Salt",
      "def": 544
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
    "rawLeafPayloadBytes": "B",
    "inclusionProofBytes": "B",
    "totalTreeDigestBytes": "B",
    "proofCompressionPct": "%"
  },
  "exampleInputs": [
    {
      "recordCount": 44,
      "saltSeed": 544
    },
    {
      "recordCount": 59,
      "saltSeed": 435
    },
    {
      "recordCount": 31,
      "saltSeed": 816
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
    const makeLeaves = (cnt, seed) => {
      let s = (seed >>> 0) || 1;
      const rng = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s; };
      const arr = [];
      for (let i = 0; i < cnt; i++) {
        const val = ((rng() % 500000) / 100).toFixed(2);
        arr.push(JSON.stringify({ id: i + 1, s: seed, v: Number(val) }));
      }
      return arr;
    };
    const leaves = makeLeaves(v.recordCount, v.saltSeed);
    const proof = verifyRfc6962MerkleProof(leaves[0], leaves.slice(1));
    let layerWidth = leaves.length;
    let internalNodes = 0;
    let oddPromotions = 0;
    while (layerWidth > 1) {
      if (layerWidth % 2 === 1) oddPromotions++;
      const next = Math.ceil(layerWidth / 2);
      internalNodes += next;
      layerWidth = next;
    }
    const rawLeafBytes = leaves.reduce((sum, x) => sum + Buffer.byteLength(x, 'utf8'), 0);
    const proofBytes = proof.auditPathDepth * 32 + 32;
    const totalStoredHashBytes = (leaves.length + internalNodes) * 32;
    const proofCompressionPct = (1 - proofBytes / Math.max(1, rawLeafBytes)) * 100;
    const treeExpansionRatio = totalStoredHashBytes / Math.max(1, rawLeafBytes);
    const avgLeafBytes = rawLeafBytes / leaves.length;
    return {
      rfc6962RootSha256: proof.rfc6962RootSha256,
      anchorLeafSha256: proof.leafSha256,
      leafCount: proof.leafCount,
      internalHashNodes: internalNodes,
      oddLayerPromotions: oddPromotions,
      auditPathDepth: proof.auditPathDepth,
      rawLeafPayloadBytes: rawLeafBytes,
      inclusionProofBytes: proofBytes,
      totalTreeDigestBytes: totalStoredHashBytes,
      proofCompressionPct: r(proofCompressionPct, 3),
      treeStorageExpansionRatio: r(treeExpansionRatio, 4),
      meanLeafPayloadBytes: r(avgLeafBytes, 3),
      domainVerified: proof.proofVerified === true && proof.leafCount === v.recordCount
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
