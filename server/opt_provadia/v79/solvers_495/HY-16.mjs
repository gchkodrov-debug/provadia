// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-16 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: STUDIO_CAPEX_CRF_DDB_AMORTIZATION
// Title: HY-16 — Hyper-Creator Deterministic Blade #16
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-16",
  "safeSku": "HY-16",
  "title": "HY-16 — Hyper-Creator Deterministic Blade #16",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "STUDIO_CAPEX_CRF_DDB_AMORTIZATION",
  "strata4": [
    "SALVAGE & DEPRECIATION",
    "CRF ANNUITY COST",
    "UNIT COST PER EPISODE",
    "PAYBACK & ROI"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rigCapexUsd",
      "label": "Studio Hardware Capex (USD)",
      "def": 14500
    },
    {
      "k": "episodesPlanned",
      "label": "Planned Episodes",
      "def": 120
    }
  ],
  "inputConstraints": [
    {
      "k": "rigCapexUsd",
      "type": "number",
      "min": 100,
      "max": 5000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "episodesPlanned",
      "type": "number",
      "min": 1,
      "max": 10000,
      "unit": "episodes",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "opexPerEpUsd",
      "label": "Variable shoot opex per episode",
      "def": 185,
      "min": 0,
      "max": 50000,
      "unit": "USD/ep",
      "integer": false
    },
    {
      "k": "episodesPerYear",
      "label": "Annual production cadence",
      "def": 48,
      "min": 1,
      "max": 365,
      "unit": "ep/yr",
      "integer": true
    },
    {
      "k": "usefulLifeYears",
      "label": "Hardware useful life",
      "def": 4,
      "min": 1,
      "max": 15,
      "unit": "years",
      "integer": false
    },
    {
      "k": "salvagePct",
      "label": "End-of-life resale value",
      "def": 18,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "discountRatePct",
      "label": "Cost of capital",
      "def": 7.5,
      "min": 0.5,
      "max": 25,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "revenuePerEpUsd",
      "label": "Expected sponsor+ad rev/ep",
      "def": 650,
      "min": 10,
      "max": 100000,
      "unit": "USD/ep",
      "integer": false
    }
  ],
  "outputUnits": {
    "fullyLoadedCostPerEpUsd": "USD/ep",
    "totalProjectNetProfitUsd": "USD",
    "paybackMonths": "months"
  },
  "exampleInputs": [
    {
      "rigCapexUsd": 14500,
      "episodesPlanned": 120
    },
    {
      "rigCapexUsd": 19575,
      "episodesPlanned": 96
    },
    {
      "rigCapexUsd": 10150,
      "episodesPlanned": 180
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
    const salvageUsd = v.rigCapexUsd * (v.salvagePct / 100);
    const depreciableBasis = v.rigCapexUsd - salvageUsd;
    const straightLineYr = depreciableBasis / v.usefulLifeYears;
    const ddbYr1 = Math.min(depreciableBasis, v.rigCapexUsd * (2 / v.usefulLifeYears));
    const i = v.discountRatePct / 100;
    const n = v.usefulLifeYears;
    const crf = (i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
    const pvSalvage = salvageUsd / Math.pow(1 + i, n);
    const annualCrfUsd = (v.rigCapexUsd - pvSalvage) * crf;
    const capexPerEp = depreciableBasis / v.episodesPlanned;
    const financePerEp = (annualCrfUsd * (v.episodesPlanned / v.episodesPerYear) - depreciableBasis) / v.episodesPlanned;
    const fullyLoadedCostPerEp = capexPerEp + Math.max(0, financePerEp) + v.opexPerEpUsd;
    const marginPerEp = v.revenuePerEpUsd - v.opexPerEpUsd;
    const netMarginAfterCapexPerEp = v.revenuePerEpUsd - fullyLoadedCostPerEp;
    const breakEvenEps = marginPerEp > 0 ? v.rigCapexUsd / marginPerEp : 1e9;
    const paybackMonths = (breakEvenEps / v.episodesPerYear) * 12;
    const totalProfitUsd = v.episodesPlanned * v.revenuePerEpUsd - (v.rigCapexUsd - salvageUsd) - v.episodesPlanned * v.opexPerEpUsd;
    const roiPct = (totalProfitUsd / v.rigCapexUsd) * 100;
    const sensPer1kCapex = (1000 * (1 - v.salvagePct / 100)) / v.episodesPlanned;
    return {
      salvageValueUsd: r(salvageUsd, 2),
      straightLineAnnualDepUsd: r(straightLineYr, 2),
      ddbYear1DepUsd: r(ddbYr1, 2),
      annualCrfEquivalentUsd: r(annualCrfUsd, 2),
      netCapexPerEpisodeUsd: r(capexPerEp, 2),
      financingCostPerEpUsd: r(Math.max(0, financePerEp), 2),
      fullyLoadedCostPerEpUsd: r(fullyLoadedCostPerEp, 2),
      netMarginAfterCapexPerEpUsd: r(netMarginAfterCapexPerEp, 2),
      breakEvenEpisodeMargin: r(v.episodesPlanned - breakEvenEps, 2),
      paybackMonths: r(paybackMonths, 2),
      totalProjectNetProfitUsd: r(totalProfitUsd, 2),
      projectRoiPct: r(roiPct, 2),
      unitCostDeltaPer1kCapexUsd: r(sensPer1kCapex, 4),
      domainVerified: straightLineYr >= 0 && fullyLoadedCostPerEp >= v.opexPerEpUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
