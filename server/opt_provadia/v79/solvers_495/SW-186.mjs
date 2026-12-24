// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-186 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: OEE_TOC_LITTLE_LAW_FACTORY_186
// Title: #186 — PROVADIA BUILT SOFTWARE #186 (SUITE #48 / SUITE-NWM1-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-186",
  "safeSku": "SW-186",
  "title": "#186 — PROVADIA BUILT SOFTWARE #186 (SUITE #48 / SUITE-NWM1-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 11999,
  "domainAlgorithm": "OEE_TOC_LITTLE_LAW_FACTORY_186",
  "strata4": [
    "OEE DECOMPOSITION",
    "TOC BOTTLENECK TAKT",
    "LITTLE LAW WIP MODEL",
    "THROUGHPUT MARGIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 540000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 11999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr MES+downtime",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWM1 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "availabilityPct",
      "label": "Baseline machine availability",
      "def": 86,
      "min": 40,
      "max": 99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "performancePct",
      "label": "Baseline speed efficiency",
      "def": 91,
      "min": 40,
      "max": 99.5,
      "unit": "%",
      "integer": false
    },
    {
      "k": "qualityPct",
      "label": "First-pass yield quality",
      "def": 97.2,
      "min": 60,
      "max": 99.9,
      "unit": "%",
      "integer": false
    },
    {
      "k": "oeeLiftPctPts",
      "label": "Target OEE uplift points",
      "def": 5.5,
      "min": 0.5,
      "max": 20,
      "unit": "pts",
      "integer": false
    },
    {
      "k": "operatingHrsPerYr",
      "label": "Scheduled plant hours",
      "def": 6000,
      "min": 1000,
      "max": 8760,
      "unit": "hr/yr",
      "integer": false
    },
    {
      "k": "marginPerUnitUsd",
      "label": "Throughput margin per unit",
      "def": 38,
      "min": 1,
      "max": 5000,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "wipLeadTimeHrs",
      "label": "Legacy flow time W",
      "def": 14.5,
      "min": 0.5,
      "max": 200,
      "unit": "hr",
      "integer": false
    }
  ],
  "outputUnits": {
    "legacyBottleneckCycleSec": "s/unit",
    "unlockedThroughputMarginUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 540000,
      "perpetualUsd": 11999
    },
    {
      "annualSpendUsd": 729000,
      "perpetualUsd": 9599.2
    },
    {
      "annualSpendUsd": 378000,
      "perpetualUsd": 17998.5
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
    const avail0 = v.availabilityPct / 100, perf0 = v.performancePct / 100, qual0 = v.qualityPct / 100;
    const oee0 = avail0 * perf0 * qual0;
    const investEff = 1 - Math.exp(-spend / Math.max(1000, deed * 32));
    const gainPts = v.oeeLiftPctPts * (0.45 + 0.55 * investEff);
    const avail1 = Math.min(0.992, avail0 + (gainPts / 100) * 0.55);
    const perf1 = Math.min(0.995, perf0 + (gainPts / 100) * 0.25);
    const qual1 = Math.min(0.999, qual0 + (gainPts / 100) * 0.20);
    const oee1 = avail1 * perf1 * qual1;
    const nominalUnitsYr = (spend / Math.max(1, v.marginPerUnitUsd)) * 2.4;
    const goodUnits0 = nominalUnitsYr * oee0;
    const goodUnits1 = nominalUnitsYr * oee1;
    const bottleneckCycleSec0 = (v.operatingHrsPerYr * 3600) / Math.max(1, goodUnits0);
    const bottleneckCycleSec1 = (v.operatingHrsPerYr * 3600) / Math.max(1, goodUnits1);
    const lambda0 = goodUnits0 / v.operatingHrsPerYr;
    const lambda1 = goodUnits1 / v.operatingHrsPerYr;
    const wipLead1 = v.wipLeadTimeHrs * (1 - 0.22 * investEff);
    const wipUnits0 = lambda0 * v.wipLeadTimeHrs;
    const wipUnits1 = lambda1 * wipLead1;
    const unlockedMarginUsd = (goodUnits1 - goodUnits0) * v.marginPerUnitUsd;
    const netTocGainUsd = unlockedMarginUsd - deed * 0.12;
    const dMarginPerPctAvail = nominalUnitsYr * 0.01 * perf0 * qual0 * v.marginPerUnitUsd;
    
    return {
      baselineLossScrapUnitsYr: r(nominalUnitsYr - goodUnits0, 1),
      oeeImprovementFactorX: r(oee1 / oee0, 5),
      sovereignOeePct: r(oee1 * 100, 3),
      oeeGainPctPoints: r((oee1 - oee0) * 100, 3),
      baselineGoodUnitsYr: r(goodUnits0, 1),
      sovereignGoodUnitsYr: r(goodUnits1, 1),
      legacyBottleneckCycleSec: r(bottleneckCycleSec0, 3),
      sovereignBottleneckCycleSec: r(bottleneckCycleSec1, 3),
      legacyWipUnitsLittleLaw: r(wipUnits0, 2),
      sovereignWipUnitsLittleLaw: r(wipUnits1, 2),
      wipFlowTimeSavedHrs: r(v.wipLeadTimeHrs - wipLead1, 3),
      unlockedThroughputMarginUsd: r(unlockedMarginUsd, 2),
      netAnnualTocGainUsd: r(netTocGainUsd, 2),
      marginSensPerPctAvailUsd: r(dMarginPerPctAvail, 2),
      domainVerified: oee1 > oee0 && goodUnits1 > goodUnits0 && unlockedMarginUsd > deed * 0.12
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
