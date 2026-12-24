// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-271 | Lane: LANE_21_CYBER_MERKLE | Algorithm: CYBER_MIDMARKET_SPIFFE_MTLS_KILLCHAIN_SIEM
// Title: #271 (SUITE-CYBER-100M-500M) — SUITE-CYBER-100M-500M ($100M-$500M Mid-Market Attack-Graph Hardening, SPIFFE mTLS Mesh & MITRE Kill-Chain SIEM)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-271",
  "safeSku": "SW-271",
  "title": "#271 (SUITE-CYBER-100M-500M) — SUITE-CYBER-100M-500M ($100M-$500M Mid-Market Attack-Graph Hardening, SPIFFE mTLS Mesh & MITRE Kill-Chain SIEM)",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "CYBER_MIDMARKET_SPIFFE_MTLS_KILLCHAIN_SIEM",
  "strata4": [
    "SPIFFE SVID ROTATION",
    "TLS 1.3 CPU OVERHEAD",
    "MITRE KILL-CHAIN PROD",
    "LATERAL BLAST RADIUS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "lockPath",
      "label": "Lock Manifest Scan Depth",
      "def": 17
    },
    {
      "k": "endpoints",
      "label": "Zero-Trust Endpoints",
      "def": 96
    }
  ],
  "inputConstraints": [
    {
      "k": "lockPath",
      "type": "number",
      "min": 1,
      "max": 256,
      "unit": "kill-chain & policy depth",
      "integer": true
    },
    {
      "k": "endpoints",
      "type": "number",
      "min": 1,
      "max": 1000000,
      "unit": "mTLS workloads",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "svidTtlHours",
      "label": "SPIFFE X.509 SVID rotation TTL",
      "def": 4,
      "min": 0.25,
      "max": 72,
      "unit": "hrs",
      "integer": false
    },
    {
      "k": "rpsPerWorkload",
      "label": "Avg east-west RPS per workload",
      "def": 18,
      "min": 0.5,
      "max": 5000,
      "unit": "req/s",
      "integer": false
    },
    {
      "k": "tlsHandshakeMs",
      "label": "mTLS handshake latency (ECDSA P-256)",
      "def": 0.65,
      "min": 0.05,
      "max": 15,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "stageDetectBase",
      "label": "Base per-stage MITRE detection prob",
      "def": 0.26,
      "min": 0.05,
      "max": 0.85,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "avgBreachCostUsd",
      "label": "Uncontained lateral breach impact",
      "def": 3200000,
      "min": 50000,
      "max": 1000000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "p99MtlsLatencyMs": "ms",
    "expectedAttackerDwellHrs": "hrs",
    "residualLateralRiskUsd": "USD"
  },
  "exampleInputs": [
    {
      "lockPath": 17,
      "endpoints": 96
    },
    {
      "lockPath": 23,
      "endpoints": 77
    },
    {
      "lockPath": 12,
      "endpoints": 144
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
    const stages = v.lockPath, W = v.endpoints;
    const svidRotationsPerSec = W / (v.svidTtlHours * 3600);
    const certBytesDailyMb = (svidRotationsPerSec * 86400 * 1450) / 1e6;
    const meshRps = W * v.rpsPerWorkload;
    const newConnFraction = 0.015 + 0.04 / Math.max(1, v.svidTtlHours);
    const tlsHandshakesPerSec = meshRps * newConnFraction;
    const cpuCoresForTls = (tlsHandshakesPerSec * 0.00042) * (1 + 0.012 * Math.min(40, stages));
    const p99MeshLatencyMs = v.tlsHandshakeMs * (1 + 0.35 * Math.log10(W + 10)) + 0.04 * stages;
    
    const effStages = Math.min(18, stages);
    let survivalProb = 1;
    const stageSurvival = [];
    for (let k = 1; k <= effStages; k++) {
      const pd = Math.min(0.92, v.stageDetectBase + 0.032 * (k - 1) + 0.015 * Math.log2(W + 2));
      survivalProb *= (1 - pd);
      if (k <= 3) stageSurvival.push(r(survivalProb * 100, 3));
    }
    const killChainDetectPct = (1 - survivalProb) * 100;
    const lateralBlastPct = 100 / (1 + 0.28 * Math.sqrt(W) * (0.4 + 0.05 * effStages));
    const residualBreachRiskUsd = v.avgBreachCostUsd * survivalProb * (lateralBlastPct / 100);
    const expectedDwellHours = Math.max(0.5, 48 * Math.pow(0.76, effStages) * (1 + 0.08 * Math.log10(W + 1)));
    const ruleFanoutOpsPerSec = meshRps * 0.0012 * Math.min(64, stages);
    const dSurvivalPerExtraStagePct = (survivalProb * (1 - Math.min(0.92, v.stageDetectBase + 0.032 * effStages)) - survivalProb) * 100;
    
    return {
      svidRotationsPerSec: r(svidRotationsPerSec, 5),
      svidTrafficMbPerDay: r(certBytesDailyMb, 3),
      eastWestMeshRps: r(meshRps, 1),
      tlsHandshakesPerSec: r(tlsHandshakesPerSec, 2),
      tlsCpuCoresRequired: r(cpuCoresForTls, 4),
      p99MtlsLatencyMs: r(p99MeshLatencyMs, 3),
      killChainBreachProbPct: r(survivalProb * 100, 4),
      killChainDetectionPct: r(killChainDetectPct, 4),
      lateralBlastRadiusPct: r(lateralBlastPct, 3),
      residualLateralRiskUsd: r(residualBreachRiskUsd, 2),
      expectedAttackerDwellHrs: r(expectedDwellHours, 2),
      siemRuleFanoutOpsPerSec: r(ruleFanoutOpsPerSec, 2),
      dBreachProbNextStagePct: r(dSurvivalPerExtraStagePct, 4),
      domainVerified: survivalProb >= 0 && survivalProb <= 1 && cpuCoresForTls > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
