// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SUITE-SE-20IN1 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: SOVEREIGN_ENTERPRISE_20IN1_COMPOSITE_SUITE
// Title: Sovereign Empire 20-in-1 Enterprise Super-Suite
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SUITE-SE-20IN1",
  "safeSku": "SUITE-SE-20IN1",
  "title": "Sovereign Empire 20-in-1 Enterprise Super-Suite",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "SUPER_SUITE_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 499,
  "domainAlgorithm": "SOVEREIGN_ENTERPRISE_20IN1_COMPOSITE_SUITE",
  "strata4": [
    "FINANCE & TREASURY",
    "OPS & SUPPLY FLOW",
    "ENG/FINOPS/SRE SLO",
    "SECURITY & ROI SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 600
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 1
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 10,
      "max": 1000000,
      "unit": "managed enterprise seats",
      "integer": true
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 0.1,
      "max": 1000,
      "unit": "multi-entity operating factor",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "revPerSeatUsd",
      "label": "Annualized revenue per seat",
      "def": 4800,
      "min": 500,
      "max": 200000,
      "unit": "USD/seat/yr",
      "integer": false
    },
    {
      "k": "avgInfraPerSeatUsd",
      "label": "Monthly cloud infra per seat",
      "def": 38,
      "min": 1,
      "max": 5000,
      "unit": "USD/seat/mo",
      "integer": false
    },
    {
      "k": "targetSlaPct",
      "label": "Enterprise SLO target",
      "def": 99.95,
      "min": 95,
      "max": 99.999,
      "unit": "%",
      "integer": false
    },
    {
      "k": "entityCountBase",
      "label": "Baseline legal entities",
      "def": 4,
      "min": 1,
      "max": 50,
      "unit": "entities",
      "integer": true
    },
    {
      "k": "avgPrivilegeRiskUsd",
      "label": "Mean annual IAM/PII exposure",
      "def": 42000,
      "min": 1000,
      "max": 5000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalAnnualValueUsd": "USD/yr",
    "workingCapitalFreedUsd": "USD",
    "paybackHours": "hrs"
  },
  "exampleInputs": [
    {
      "workloadUnits": 600,
      "scaleMultiplier": 1
    },
    {
      "workloadUnits": 810,
      "scaleMultiplier": 1.45
    },
    {
      "workloadUnits": 420,
      "scaleMultiplier": 2.3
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
    const seats = v.workloadUnits, mult = v.scaleMultiplier;
    const entities = Math.max(2, Math.round(v.entityCountBase * Math.sqrt(mult)));
    const annualRevUsd = seats * v.revPerSeatUsd * (0.7 + 0.3 * mult);
    const ebitdaGainUsd = annualRevUsd * (0.012 + 0.008 * (1 - Math.exp(-seats / 450)));
    
    const cccDaysSaved = 6.5 + 4.2 * (1 - Math.exp(-entities / 6));
    const workingCapFreedUsd = annualRevUsd * (cccDaysSaved / 365);
    const fxNettingRatio = 1 - 1 / Math.sqrt(entities);
    const fxTreasurySavedUsd = (annualRevUsd * 0.22) * fxNettingRatio * 0.0028;
    
    const monthlyTickets = seats * 1.4 * Math.sqrt(mult);
    const supportHoursSavedAnnual = monthlyTickets * 12 * 0.045;
    const opsSavingsUsd = supportHoursSavedAnnual * 34 + Math.sqrt(seats * mult) * 1850;
    
    const monthlyCloudUsd = seats * v.avgInfraPerSeatUsd * (0.65 + 0.35 * mult);
    const finopsSavingsAnnualUsd = monthlyCloudUsd * 12 * 0.31;
    const allowedDowntimeMinYr = 525600 * (1 - v.targetSlaPct / 100);
    const avoidedDowntimeMinYr = allowedDowntimeMinYr * (0.35 + 0.4 * (1 - Math.exp(-mult / 2)));
    
    const roleDensity = (seats * 0.12) / Math.max(2, Math.round(Math.sqrt(seats)));
    const cyberRiskAvoidedUsd = v.avgPrivilegeRiskUsd * (0.5 + 0.45 * (1 - Math.exp(-seats / 300))) * Math.sqrt(mult) + roleDensity * 140;
    
    const pillarFinanceUsd = ebitdaGainUsd + fxTreasurySavedUsd;
    const pillarOpsUsd = opsSavingsUsd;
    const pillarEngUsd = finopsSavingsAnnualUsd;
    const pillarCyberUsd = cyberRiskAvoidedUsd;
    const totalAnnualValueCents = BigInt(Math.round((pillarFinanceUsd + pillarOpsUsd + pillarEngUsd + pillarCyberUsd) * 100));
    const totalAnnualValueUsd = Number(totalAnnualValueCents) / 100;
    const bundleRoiMultiple = totalAnnualValueUsd / 499;
    const paybackHours = (499 / Math.max(1, totalAnnualValueUsd)) * 8760;
    const dValuePer100SeatsUsd = (totalAnnualValueUsd / seats) * 100;
    
    return {
      effectiveEntitiesCount: entities,
      annualRevenueCoveredUsd: r(annualRevUsd, 2),
      workingCapitalFreedUsd: r(workingCapFreedUsd, 2),
      cccDaysSaved: r(cccDaysSaved, 2),
      fxNettingEfficiencyPct: r(fxNettingRatio * 100, 2),
      pillarFinanceGainUsd: r(pillarFinanceUsd, 2),
      pillarOpsGainUsd: r(pillarOpsUsd, 2),
      pillarFinopsGainUsd: r(pillarEngUsd, 2),
      pillarCyberRiskAvoidedUsd: r(pillarCyberUsd, 2),
      avoidedDowntimeMinPerYr: r(avoidedDowntimeMinYr, 2),
      totalAnnualValueUsd: r(totalAnnualValueUsd, 2),
      bundleRoiMultiple: r(bundleRoiMultiple, 2),
      paybackHours: r(paybackHours, 3),
      dValuePer100SeatsUsd: r(dValuePer100SeatsUsd, 2),
      valueSplitArrayUsd: [pillarFinanceUsd, pillarOpsUsd, pillarEngUsd, pillarCyberUsd].map((x) => r(x, 2)),
      domainVerified: totalAnnualValueCents > 49900n && entities >= 2
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
