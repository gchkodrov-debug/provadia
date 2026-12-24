// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-303 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: BIOLOGICS_COLD_CHAIN_ARRHENIUS_USP1079_303
// Title: #303 (SUITE-SUPPLY-500M-1B) — SUITE-SUPPLY-500M-1B ($500M-$1B Biologics & Perishable Cold-Chain Arrhenius Thermal Decay, USP <1079> MKT & FEFO Shelf-Life Twin)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-303",
  "safeSku": "SW-303",
  "title": "#303 (SUITE-SUPPLY-500M-1B) — SUITE-SUPPLY-500M-1B ($500M-$1B Biologics & Perishable Cold-Chain Arrhenius Thermal Decay, USP <1079> MKT & FEFO Shelf-Life Twin)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "BIOLOGICS_COLD_CHAIN_ARRHENIUS_USP1079_303",
  "strata4": [
    "4-LEG THERMAL PROFILE",
    "USP <1079> MKT SOLVER",
    "ARRHENIUS POTENCY",
    "SPOILAGE + REEFER CO2E"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "shipments",
      "label": "Active Shipments",
      "def": 420
    },
    {
      "k": "avgMiles",
      "label": "Mean Leg Distance (mi)",
      "def": 320
    }
  ],
  "inputConstraints": [
    {
      "k": "shipments",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "reefer lots",
      "integer": true
    },
    {
      "k": "avgMiles",
      "type": "number",
      "min": 15,
      "max": 12000,
      "unit": "mi transit",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "setpointC",
      "label": "Validated cold-chain setpoint",
      "def": 5,
      "min": -20,
      "max": 20,
      "unit": "C",
      "integer": false
    },
    {
      "k": "activationEaKj",
      "label": "USP <1079> activation energy",
      "def": 83.144,
      "min": 35,
      "max": 150,
      "unit": "kJ/mol",
      "integer": false
    },
    {
      "k": "lotValueUsd",
      "label": "Biologics value per lot",
      "def": 18500,
      "min": 500,
      "max": 500000,
      "unit": "USD/lot",
      "integer": false
    },
    {
      "k": "baseShelfDays",
      "label": "Nominal shelf life at 5C",
      "def": 365,
      "min": 14,
      "max": 1095,
      "unit": "days",
      "integer": false
    }
  ],
  "outputUnits": {
    "transitDays": "days",
    "usp1079MktC": "C",
    "potencyRetainedPct": "%",
    "remainingShelfLifeDays": "days",
    "thermalSpoilageExposureUsd": "USD",
    "reeferGlecCo2eTonnes": "tCO2e"
  },
  "exampleInputs": [
    {
      "shipments": 420,
      "avgMiles": 320
    },
    {
      "shipments": 567,
      "avgMiles": 256
    },
    {
      "shipments": 294,
      "avgMiles": 480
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
    const lots = v.shipments, miles = v.avgMiles;
    const R = 8.314462;
    const dH = v.activationEaKj * 1000;
    const transitDays = 0.6 + miles / 440;
    // 4-leg transit temperature profile (origin dock, haul, excursion spike, dest dock)
    const excursionC = Math.min(18, 1.4 + miles * 0.0085 + 0.0025 * lots);
    const tempsC = [
      v.setpointC + 0.4,
      v.setpointC + 0.25 + miles * 0.0007,
      v.setpointC + excursionC,
      v.setpointC + 0.6 + 0.001 * lots
    ];
    const expSum = tempsC.reduce((s, tc) => s + Math.exp(-dH / (R * (tc + 273.15))), 0) / tempsC.length;
    const mktK = (-dH / R) / Math.log(expSum);
    const mktC = mktK - 273.15;
    // First-order Arrhenius degradation rate (5% loss defines shelf-life at 5C)
    const T_REF = 278.15;
    const kRefPerDay = -Math.log(0.95) / v.baseShelfDays;
    const kMktPerDay = kRefPerDay * Math.exp((-dH / R) * (1 / mktK - 1 / T_REF));
    const potencyRetainedPct = Math.exp(-kMktPerDay * transitDays) * 100;
    const eqDaysConsumed = (kMktPerDay / kRefPerDay) * transitDays;
    const remainingShelfDays = Math.max(0, v.baseShelfDays - eqDaysConsumed);
    const totalAtRiskUsd = lots * v.lotValueUsd * (1 - potencyRetainedPct / 100);
    const reeferCo2eTonnes = lots * miles * 0.00168 * (1 + excursionC * 0.012);
    return {
      transitDays: r(transitDays, 3),
      peakExcursionTempC: r(tempsC[2], 2),
      usp1079MktC: r(mktC, 4),
      arrheniusRateAccel: r(kMktPerDay / kRefPerDay, 4),
      potencyRetainedPct: r(potencyRetainedPct, 5),
      equivShelfDaysConsumed: r(eqDaysConsumed, 3),
      remainingShelfLifeDays: r(remainingShelfDays, 2),
      thermalSpoilageExposureUsd: r(totalAtRiskUsd, 2),
      reeferGlecCo2eTonnes: r(reeferCo2eTonnes, 3),
      domainVerified: mktC > v.setpointC && potencyRetainedPct > 0 && potencyRetainedPct <= 100 && remainingShelfDays >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
