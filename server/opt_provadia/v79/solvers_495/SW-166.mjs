// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-166 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: GORDON_LOEB_CYBER_ALE_ROSI_166
// Title: #166 — PROVADIA Software #166 / Suite #28 (SUITE-NWS-100 / SW-166)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-166",
  "safeSku": "SW-166",
  "title": "#166 — PROVADIA Software #166 / Suite #28 (SUITE-NWS-100 / SW-166)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 8999,
  "domainAlgorithm": "GORDON_LOEB_CYBER_ALE_ROSI_166",
  "strata4": [
    "BREACH EXPOSURE ALE",
    "GORDON-LOEB DECAY LAW",
    "OPTIMAL Z* SOLVER",
    "ROSI + MARGINAL RISK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 240000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 8999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr risk base",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWS deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "breachLossMult",
      "label": "Single-loss severity multiplier",
      "def": 4.2,
      "min": 0.5,
      "max": 25,
      "unit": "x spend",
      "integer": false
    },
    {
      "k": "annualRateOfOccurrence",
      "label": "Annualized breach rate ARO",
      "def": 0.28,
      "min": 0.01,
      "max": 5,
      "unit": "events/yr",
      "integer": false
    },
    {
      "k": "baseVulnerability",
      "label": "Baseline vulnerability v0",
      "def": 0.68,
      "min": 0.05,
      "max": 0.99,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "glAlpha",
      "label": "Security control efficiency alpha",
      "def": 0.00018,
      "min": 0.000001,
      "max": 0.01,
      "unit": "1/USD",
      "integer": false
    },
    {
      "k": "complianceFinePct",
      "label": "Regulatory fine add-on",
      "def": 12,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalSecurityBudgetUsd": "USD",
    "unmitigatedAleUsd": "USD/yr",
    "rosiPct": "%"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 240000,
      "perpetualUsd": 8999
    },
    {
      "annualSpendUsd": 324000,
      "perpetualUsd": 7199.2
    },
    {
      "annualSpendUsd": 168000,
      "perpetualUsd": 13498.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const sleUsd = spend * v.breachLossMult * (1 + v.complianceFinePct / 100);
    const baselineAleUsd = sleUsd * v.annualRateOfOccurrence;
    const v0 = v.baseVulnerability, alpha = v.glAlpha;
    const expectedLossBeforeUsd = baselineAleUsd * v0;
    const zStarUsd = Math.max(0, (Math.sqrt(alpha * expectedLossBeforeUsd) - 1) / alpha);
    const gordonLoebCapUsd = expectedLossBeforeUsd / Math.E;
    
    const vulnAfter = (z) => v0 / (alpha * z + 1);
    const vAtDeed = vulnAfter(deed);
    const vAtOpt = vulnAfter(zStarUsd);
    const aleAtDeedUsd = baselineAleUsd * vAtDeed;
    const aleAtOptUsd = baselineAleUsd * vAtOpt;
    const riskReducedByDeedUsd = expectedLossBeforeUsd - aleAtDeedUsd;
    const rosiPct = ((riskReducedByDeedUsd - deed) / deed) * 100;
    const totalCostDeedUsd = deed + aleAtDeedUsd;
    const totalCostOptUsd = zStarUsd + aleAtOptUsd;
    const marginalRiskCutPerUsd = (alpha * expectedLossBeforeUsd) / ((alpha * deed + 1) ** 2);
    
    return {
      singleLossExpectancyUsd: r(sleUsd, 2),
      unmitigatedAleUsd: r(expectedLossBeforeUsd, 2),
      gordonLoebCapUsd: r(gordonLoebCapUsd, 2),
      optimalSecurityBudgetUsd: r(zStarUsd, 2),
      residualVulnAtDeedPct: r(vAtDeed * 100, 3),
      residualVulnAtOptPct: r(vAtOpt * 100, 3),
      residualAleAtDeedUsd: r(aleAtDeedUsd, 2),
      annualLossPreventedUsd: r(riskReducedByDeedUsd, 2),
      rosiPct: r(rosiPct, 2),
      deedVsOptimalSpendRatio: r(deed / Math.max(1, zStarUsd), 4),
      totalCyberCostAtDeedUsd: r(totalCostDeedUsd, 2),
      totalCyberCostAtOptUsd: r(totalCostOptUsd, 2),
      marginalRiskReductionPerUsd: r(marginalRiskCutPerUsd, 4),
      domainVerified: zStarUsd <= gordonLoebCapUsd && totalCostOptUsd <= totalCostDeedUsd && riskReducedByDeedUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
