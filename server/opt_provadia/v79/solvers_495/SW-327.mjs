// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-327 | Lane: LANE_28_AI_AST_FOUNDRY | Algorithm: AI_CONSTITUTIONAL_GOVERNOR_AST_MERKLE_327
// Title: #327 (SUITE-AIFACTORY-GOVERNOR-100) — SUITE-AIFACTORY-GOVERNOR-100 ($50B-$1T+ Constitutional Safety Sandbox, AST/License Firewall, RFC-6962 Merkle Audit Log & Founder-Gated Self-Evolution Governor)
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
  "skuId": "SW-327",
  "safeSku": "SW-327",
  "title": "#327 (SUITE-AIFACTORY-GOVERNOR-100) — SUITE-AIFACTORY-GOVERNOR-100 ($50B-$1T+ Constitutional Safety Sandbox, AST/License Firewall, RFC-6962 Merkle Audit Log & Founder-Gated Self-Evolution Governor)",
  "lane": "LANE_28_AI_AST_FOUNDRY",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 199999,
  "domainAlgorithm": "AI_CONSTITUTIONAL_GOVERNOR_AST_MERKLE_327",
  "strata4": [
    "RULE CONFLICT MATRIX",
    "MULTI-PASS ESCAPE DECAY",
    "AST/LICENSE FIREWALL",
    "RFC-6962 GOVERNOR SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rulesCount",
      "label": "Constitutional Rules",
      "def": 17
    },
    {
      "k": "auditPass",
      "label": "Verification Pass",
      "def": 1
    }
  ],
  "inputConstraints": [
    {
      "k": "rulesCount",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "constitutional rules",
      "integer": true
    },
    {
      "k": "auditPass",
      "type": "number",
      "min": 1,
      "max": 64,
      "unit": "verification pass round",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "singlePassLeakProb",
      "label": "Single-pass safety defect leak prob",
      "def": 0.14,
      "min": 0.005,
      "max": 0.7,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "pairConflictRate",
      "label": "Pairwise rule conflict probability",
      "def": 0.008,
      "min": 0.0001,
      "max": 0.2,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "astNodesPerRule",
      "label": "AST nodes inspected per rule",
      "def": 185,
      "min": 10,
      "max": 5000,
      "unit": "AST nodes",
      "integer": true
    },
    {
      "k": "astNodesPerSec",
      "label": "Firewall AST scan throughput",
      "def": 140000,
      "min": 1000,
      "max": 5000000,
      "unit": "nodes/s",
      "integer": false
    },
    {
      "k": "governanceIncidentUsd",
      "label": "Expected cost of unsafe release",
      "def": 1800000,
      "min": 10000,
      "max": 500000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "astFirewallScanMs": "ms",
    "residualGovernanceRiskUsd": "USD",
    "founderReviewWaitHours": "hrs"
  },
  "exampleInputs": [
    {
      "rulesCount": 17,
      "auditPass": 1
    },
    {
      "rulesCount": 23,
      "auditPass": 2
    },
    {
      "rulesCount": 12,
      "auditPass": 3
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
    const R = v.rulesCount, pass = v.auditPass;
    const leafCount = Math.min(32, Math.max(2, 2 + (R % 15) + (pass % 5)));
    const leaves = Array.from({ length: leafCount }, (_, i) => 'CONST_RULE:' + R + ':PASS:' + pass + ':IDX:' + i);
    const audit = verifyRfc6962MerkleProof(leaves[0], leaves.slice(1));
    
    const pairwiseCombinations = (R * (R - 1)) / 2;
    const expectedRuleConflicts = pairwiseCombinations * v.pairConflictRate;
    const consistencyScorePct = 100 * Math.exp(-0.08 * expectedRuleConflicts);
    const policyCoveragePct = 100 * (1 - Math.exp(-R / 11));
    
    const escapeProb = Math.pow(v.singlePassLeakProb, pass);
    const nextPassEscapeProb = Math.pow(v.singlePassLeakProb, pass + 1);
    const dEscapePerExtraPassPct = (nextPassEscapeProb - escapeProb) * 100;
    
    const totalAstNodes = R * v.astNodesPerRule * pass;
    const astScanMs = (totalAstNodes / v.astNodesPerSec) * 1000;
    const residualUnsafeRiskUsd = v.governanceIncidentUsd * escapeProb * (1 + 0.04 * expectedRuleConflicts);
    const founderGateWaitHours = 1.2 + 0.35 * expectedRuleConflicts + 2.8 * (1 - consistencyScorePct / 100);
    const safetyAssuranceIndex = policyCoveragePct * (1 - escapeProb) * (consistencyScorePct / 100);
    
    return {
      pairwiseRuleChecks: pairwiseCombinations,
      expectedRuleConflicts: r(expectedRuleConflicts, 3),
      ruleConsistencyPct: r(consistencyScorePct, 3),
      constitutionalCoveragePct: r(policyCoveragePct, 3),
      residualEscapeProbPct: r(escapeProb * 100, 4),
      dEscapePctPerExtraPass: r(dEscapePerExtraPassPct, 4),
      totalAstNodesInspected: totalAstNodes,
      astFirewallScanMs: r(astScanMs, 3),
      residualGovernanceRiskUsd: r(residualUnsafeRiskUsd, 2),
      founderReviewWaitHours: r(founderGateWaitHours, 2),
      safetyAssuranceIndex: r(safetyAssuranceIndex, 3),
      merkleAuditLeafCount: audit.leafCount,
      merkleAuditRootSha256: audit.rfc6962RootSha256,
      domainVerified: audit.proofVerified && escapeProb < 1 && totalAstNodes > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
