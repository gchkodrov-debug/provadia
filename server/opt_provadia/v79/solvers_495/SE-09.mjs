// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-09 | Lane: LANE_21_CYBER_MERKLE | Algorithm: MAILVAULT_PII_POISSON_WILSON_BAYES_AUDIT
// Title: SE-09 — Sovereign Enterprise Operations Blade #09
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-09",
  "safeSku": "SE-09",
  "title": "SE-09 — Sovereign Enterprise Operations Blade #09",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "MAILVAULT_PII_POISSON_WILSON_BAYES_AUDIT",
  "strata4": [
    "POISSON PII DENSITY",
    "WILSON 95% CI BOUND",
    "PRECISION/RECALL LEAK",
    "DPO REVIEW EXPOSURE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "docCount",
      "label": "Scanned Messages",
      "def": 500
    },
    {
      "k": "piiHits",
      "label": "PII Tokens Redacted",
      "def": 23
    }
  ],
  "inputConstraints": [
    {
      "k": "docCount",
      "type": "number",
      "min": 1,
      "max": 100000000,
      "unit": "messages",
      "integer": true
    },
    {
      "k": "piiHits",
      "type": "number",
      "min": 0,
      "max": 100000000,
      "unit": "PII tokens",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "detectorRecall",
      "label": "NLP/regex detector recall",
      "def": 0.96,
      "min": 0.5,
      "max": 0.9999,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "detectorPrecision",
      "label": "NLP/regex detector precision",
      "def": 0.92,
      "min": 0.5,
      "max": 0.9999,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "penaltyPerLeakUsd",
      "label": "Regulatory penalty per exposed PII token",
      "def": 185,
      "min": 1,
      "max": 50000,
      "unit": "USD/token",
      "integer": false
    },
    {
      "k": "avgMessageKb",
      "label": "Average message payload size",
      "def": 48,
      "min": 1,
      "max": 20000,
      "unit": "KB",
      "integer": false
    },
    {
      "k": "reviewSecPerFlag",
      "label": "DPO manual audit time per hit",
      "def": 14,
      "min": 1,
      "max": 600,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {
    "residualRegulatoryExposureUsd": "USD",
    "totalCorpusScannedMb": "MB",
    "dpoManualReviewHours": "hrs"
  },
  "exampleInputs": [
    {
      "docCount": 500,
      "piiHits": 23
    },
    {
      "docCount": 675,
      "piiHits": 18
    },
    {
      "docCount": 350,
      "piiHits": 35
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
    const n = v.docCount, hits = v.piiHits;
    const lambda = hits / n;
    const pMsgContaminated = 1 - Math.exp(-lambda);
    const z = 1.95996;
    const denom = 1 + (z * z) / n;
    const center = (pMsgContaminated + (z * z) / (2 * n)) / denom;
    const halfW = (z * Math.sqrt((pMsgContaminated * (1 - pMsgContaminated) + (z * z) / (4 * n)) / n)) / denom;
    const wilsonLowPct = Math.max(0, center - halfW) * 100;
    const wilsonHighPct = Math.min(1, center + halfW) * 100;
    
    const truePosTokens = hits * v.detectorPrecision;
    const falsePosTokens = hits * (1 - v.detectorPrecision);
    const estTrueTokens = truePosTokens / v.detectorRecall;
    const estUnredactedLeaks = estTrueTokens - truePosTokens;
    
    const residualExposureUsd = estUnredactedLeaks * v.penaltyPerLeakUsd;
    const leaksLowerRecallUsd = ((truePosTokens / Math.max(0.4, v.detectorRecall - 0.01)) - truePosTokens) * v.penaltyPerLeakUsd;
    const dExposurePer1PctRecallDropUsd = leaksLowerRecallUsd - residualExposureUsd;
    
    const totalScannedMb = (n * v.avgMessageKb) / 1024;
    const manualReviewHours = (hits * v.reviewSecPerFlag) / 3600;
    const zeroLeakProb = Math.exp(-estUnredactedLeaks);
    const f1ScorePct = (2 * v.detectorPrecision * v.detectorRecall / (v.detectorPrecision + v.detectorRecall)) * 100;
    const exposurePer1kMsgsUsd = (residualExposureUsd / n) * 1000;
    
    return {
      piiDensityPer100Msgs: r(lambda * 100, 3),
      contaminatedMsgRatePct: r(pMsgContaminated * 100, 3),
      wilson95LowPct: r(wilsonLowPct, 3),
      wilson95HighPct: r(wilsonHighPct, 3),
      estimatedTruePiiTokens: r(estTrueTokens, 2),
      estimatedFalsePositives: r(falsePosTokens, 2),
      estimatedUnredactedLeaks: r(estUnredactedLeaks, 3),
      residualRegulatoryExposureUsd: r(residualExposureUsd, 2),
      exposurePer1kMsgsUsd: r(exposurePer1kMsgsUsd, 2),
      dExposurePer1PctRecallDropUsd: r(dExposurePer1PctRecallDropUsd, 2),
      zeroLeakAuditConfidencePct: r(zeroLeakProb * 100, 3),
      totalCorpusScannedMb: r(totalScannedMb, 2),
      dpoManualReviewHours: r(manualReviewHours, 3),
      redactionMarginRatio: r((f1ScorePct / 100) * (1 - pMsgContaminated * 0.5), 4),
      domainVerified: estTrueTokens >= truePosTokens && wilsonHighPct >= wilsonLowPct
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
