// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-190 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: RPC_RETRY_STORM_BREAKER_FLUID_190
// Title: #190 — PROVADIA BUILT SOFTWARE #190 (SUITE #52 / SUITE-NWM3-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-190",
  "safeSku": "SW-190",
  "title": "#190 — PROVADIA BUILT SOFTWARE #190 (SUITE #52 / SUITE-NWM3-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 15999,
  "domainAlgorithm": "RPC_RETRY_STORM_BREAKER_FLUID_190",
  "strata4": [
    "MULTI-HOP FANOUT GRAPH",
    "RETRY AMPLIFICATION",
    "METASTABILITY BOUND",
    "COMPUTE WASTE CUT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 600000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 15999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr mesh compute",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWM3 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "callDepth",
      "label": "RPC call chain depth",
      "def": 5,
      "min": 2,
      "max": 12,
      "unit": "hops",
      "integer": true
    },
    {
      "k": "fanOutFactor",
      "label": "Branch fan-out ratio",
      "def": 1.45,
      "min": 1,
      "max": 4,
      "unit": "calls/hop",
      "integer": false
    },
    {
      "k": "baseFailurePct",
      "label": "Burst hop failure probability",
      "def": 8.5,
      "min": 0.5,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "maxRetries",
      "label": "Client retry limit",
      "def": 3,
      "min": 1,
      "max": 8,
      "unit": "retries",
      "integer": true
    },
    {
      "k": "breakerCapPct",
      "label": "Adaptive retry token cap",
      "def": 12,
      "min": 1,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "computeSharePct",
      "label": "Compute share of spend",
      "def": 62,
      "min": 10,
      "max": 95,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "legacyStormAmplificationX": "x",
    "wastedComputeEliminatedUsdYr": "USD/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 600000,
      "perpetualUsd": 15999
    },
    {
      "annualSpendUsd": 810000,
      "perpetualUsd": 12799.2
    },
    {
      "annualSpendUsd": 420000,
      "perpetualUsd": 23998.5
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
    const loadScale = spend / (spend + deed * 18);
    const pFail = (v.baseFailurePct / 100) * (1 + 0.55 * loadScale);
    const rLim = v.maxRetries, dHops = v.callDepth;
    const hopMultLegacy = (1 - Math.pow(pFail, rLim + 1)) / Math.max(1e-6, 1 - pFail);
    const stormAmpLegacy = Math.pow(hopMultLegacy, dHops);
    const effectiveFanOutCalls = Math.pow(v.fanOutFactor, dHops);
    const p99TailFailAmplification = 1 - Math.pow(1 - pFail, effectiveFanOutCalls);
    const hopMultBreaker = 1 + pFail * (v.breakerCapPct / 100);
    const stormAmpBreaker = Math.pow(hopMultBreaker, dHops);
    const computePoolUsd = spend * (v.computeSharePct / 100);
    const legacyRetryWasteUsd = computePoolUsd * ((stormAmpLegacy - 1) / stormAmpLegacy);
    const sovRetryWasteUsd = computePoolUsd * ((stormAmpBreaker - 1) / stormAmpBreaker);
    const wasteEliminatedUsd = legacyRetryWasteUsd - sovRetryWasteUsd;
    const netSavingsUsd = wasteEliminatedUsd - deed * 0.11;
    const collapseCritP = 1 - Math.pow(1 / (1 + v.maxRetries * 0.65), 1 / dHops);
    const stabilityMarginPct = (collapseCritP - pFail) * 100;
    const dAmpPerPctFail = (Math.pow(((1 - Math.pow(pFail + 0.01, rLim + 1)) / (1 - (pFail + 0.01))), dHops) - stormAmpLegacy);
    
    return {
      effectiveHopFailurePct: r(pFail * 100, 4),
      legacyStormAmplificationX: r(stormAmpLegacy, 4),
      breakerAmplificationX: r(stormAmpBreaker, 4),
      effectiveFanOutLoadUsdYr: r(computePoolUsd * effectiveFanOutCalls * 0.12, 2),
      compositeChainErrorPct: r(p99TailFailAmplification * 100, 3),
      legacyRetryWasteUsdYr: r(legacyRetryWasteUsd, 2),
      sovereignRetryWasteUsdYr: r(sovRetryWasteUsd, 2),
      wastedComputeEliminatedUsdYr: r(wasteEliminatedUsd, 2),
      collapseHeadroomRatio: r(collapseCritP / Math.max(1e-6, pFail), 4),
      stabilityHeadroomPctPts: r(stabilityMarginPct, 3),
      netAnnualBreakerSavingsUsd: r(netSavingsUsd, 2),
      stormSensPer1PctFailure: r(dAmpPerPctFail, 4),
      domainVerified: stormAmpBreaker < stormAmpLegacy && wasteEliminatedUsd > 0 && stabilityMarginPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
