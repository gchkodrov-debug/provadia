// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-12 | Lane: LANE_21_CYBER_MERKLE | Algorithm: ARCH_READINESS_BAYES_WILSON_RELEASE_GATE
// Title: SE-12 — Sovereign Enterprise Operations Blade #12
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-12",
  "safeSku": "SE-12",
  "title": "SE-12 — Sovereign Enterprise Operations Blade #12",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "ARCH_READINESS_BAYES_WILSON_RELEASE_GATE",
  "strata4": [
    "GATE PASS FRACTION",
    "BETA-BINOMIAL POSTERIOR",
    "ESCAPE OUTAGE RISK",
    "REMEDIATION ROI"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "gatesPassed",
      "label": "Verified Gates",
      "def": 24
    },
    {
      "k": "totalGates",
      "label": "Total Gates",
      "def": 26
    }
  ],
  "inputConstraints": [
    {
      "k": "gatesPassed",
      "type": "number",
      "min": 0,
      "max": 10000,
      "unit": "gates",
      "integer": true
    },
    {
      "k": "totalGates",
      "type": "number",
      "min": 1,
      "max": 10000,
      "unit": "gates",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "priorAlpha",
      "label": "Beta prior passed gates",
      "def": 18,
      "min": 1,
      "max": 200,
      "unit": "pass prior",
      "integer": false
    },
    {
      "k": "priorBeta",
      "label": "Beta prior failed gates",
      "def": 2,
      "min": 0.5,
      "max": 100,
      "unit": "fail prior",
      "integer": false
    },
    {
      "k": "gateEscapeProb",
      "label": "Incident probability per open gate",
      "def": 0.18,
      "min": 0.01,
      "max": 0.9,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "hoursPerFix",
      "label": "Engineering remediation effort",
      "def": 6.5,
      "min": 0.5,
      "max": 200,
      "unit": "hrs/gate",
      "integer": false
    },
    {
      "k": "engHourlyUsd",
      "label": "Loaded engineering rate",
      "def": 135,
      "min": 20,
      "max": 600,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "outageCostPerHrUsd",
      "label": "Production outage cost",
      "def": 18000,
      "min": 500,
      "max": 10000000,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "avgOutageHrs",
      "label": "Mean outage duration",
      "def": 1.8,
      "min": 0.1,
      "max": 48,
      "unit": "hrs",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedOutageRiskUsd": "USD",
    "remediationCostUsd": "USD",
    "remediationHours": "hrs"
  },
  "exampleInputs": [
    {
      "gatesPassed": 24,
      "totalGates": 26
    },
    {
      "gatesPassed": 30,
      "totalGates": 36
    },
    {
      "gatesPassed": 14,
      "totalGates": 20
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.gatesPassed > v.totalGates) return 'gatesPassed cannot exceed totalGates';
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
    const pass = v.gatesPassed, tot = v.totalGates;
    const open = tot - pass;
    const pHat = pass / tot;
    const z = 1.95996;
    const den = 1 + (z * z) / tot;
    const mid = (pHat + (z * z) / (2 * tot)) / den;
    const rad = (z * Math.sqrt((pHat * (1 - pHat) + (z * z) / (4 * tot)) / tot)) / den;
    const wilsonLowPct = Math.max(0, mid - rad) * 100;
    const wilsonHighPct = Math.min(1, mid + rad) * 100;
    
    const postMeanPct = ((pass + v.priorAlpha) / (tot + v.priorAlpha + v.priorBeta)) * 100;
    const postFailPct = 100 - postMeanPct;
    const escapeProb = 1 - Math.pow(1 - v.gateEscapeProb, open);
    const escapeRiskUsd = escapeProb * v.outageCostPerHrUsd * v.avgOutageHrs;
    const nextGateEscapeProb = open > 0 ? 1 - Math.pow(1 - v.gateEscapeProb, open - 1) : 0;
    const marginalRiskPerGateUsd = (escapeProb - nextGateEscapeProb) * v.outageCostPerHrUsd * v.avgOutageHrs;
    
    const remediationHours = open * v.hoursPerFix;
    const remediationCostUsd = remediationHours * v.engHourlyUsd;
    const netReleaseValueUsd = escapeRiskUsd - remediationCostUsd;
    const reliabilitySigma = Math.sqrt((pHat * (1 - pHat)) / tot) * 100;
    const weightedReadinessIndex = pHat * 100 * Math.exp(-0.12 * open);
    
    return {
      readinessPct: r(pHat * 100, 2),
      openBlockersCount: open,
      wilson95LowerPct: r(wilsonLowPct, 2),
      wilson95UpperPct: r(wilsonHighPct, 2),
      bayesianPostReadinessPct: r(postMeanPct, 2),
      bayesianDefectRatePct: r(postFailPct, 2),
      readinessStdErrPct: r(reliabilitySigma, 3),
      incidentEscapeProbPct: r(escapeProb * 100, 2),
      expectedOutageRiskUsd: r(escapeRiskUsd, 2),
      remediationHours: r(remediationHours, 1),
      remediationCostUsd: r(remediationCostUsd, 2),
      marginalRiskClosedPerGateUsd: r(marginalRiskPerGateUsd, 2),
      netRemediationBenefitUsd: r(netReleaseValueUsd, 2),
      weightedReadinessIndex: r(weightedReadinessIndex, 2),
      domainVerified: pass >= 0 && pass <= tot && wilsonLowPct <= pHat * 100 + 1e-6
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
