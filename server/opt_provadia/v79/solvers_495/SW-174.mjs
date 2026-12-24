// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-174 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: DATACENTER_PUE_EXERGY_COOLING_TCO_174
// Title: #174 — PROVADIA BUILT SOFTWARE #174 (SUITE #36 / SUITE-NWE-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-174",
  "safeSku": "SW-174",
  "title": "#174 — PROVADIA BUILT SOFTWARE #174 (SUITE #36 / SUITE-NWE-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 8999,
  "domainAlgorithm": "DATACENTER_PUE_EXERGY_COOLING_TCO_174",
  "strata4": [
    "IT LOAD & PUE MODEL",
    "CHILLED-WATER MASS FLOW",
    "CARNOT VS ACTUAL COP",
    "SCOPE-2 CARBON VALUE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 360000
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
      "unit": "USD/yr facility energy",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWE deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "tariffUsdPerKwh",
      "label": "Industrial power tariff",
      "def": 0.115,
      "min": 0.02,
      "max": 0.65,
      "unit": "USD/kWh",
      "integer": false
    },
    {
      "k": "legacyPue",
      "label": "Legacy air-cooled PUE",
      "def": 1.58,
      "min": 1.15,
      "max": 3,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "sovereignPue",
      "label": "Sovereign liquid-cooled PUE",
      "def": 1.16,
      "min": 1.03,
      "max": 2,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "deltaTCelsius",
      "label": "Chilled-water loop delta-T",
      "def": 8.5,
      "min": 2,
      "max": 25,
      "unit": "K",
      "integer": false
    },
    {
      "k": "gridCarbonKgPerKwh",
      "label": "Grid emissions factor",
      "def": 0.385,
      "min": 0.02,
      "max": 1.2,
      "unit": "kg/kWh",
      "integer": false
    },
    {
      "k": "carbonPriceUsdPerTon",
      "label": "Internal carbon shadow price",
      "def": 65,
      "min": 0,
      "max": 400,
      "unit": "USD/tCO2e",
      "integer": false
    }
  ],
  "outputUnits": {
    "itLoadKw": "kW",
    "chilledWaterFlowLps": "L/s",
    "annualEnergySavedMwh": "MWh/yr",
    "co2AbatedMetricTonsYr": "tCO2e/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 360000,
      "perpetualUsd": 8999
    },
    {
      "annualSpendUsd": 486000,
      "perpetualUsd": 7199.2
    },
    {
      "annualSpendUsd": 252000,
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
    const hrsYr = 8760, cpWater = 4.184;
    const legacyKwhYr = spend / v.tariffUsdPerKwh;
    const itLoadKw = legacyKwhYr / (hrsYr * v.legacyPue);
    const coolingHeatLegacyKw = itLoadKw * (v.legacyPue - 1);
    const sovPueAdj = v.sovereignPue + 0.045 * Math.min(1, deed / (spend * 0.25));
    const coolingHeatSovKw = itLoadKw * (sovPueAdj - 1);
    const sovKwhYr = itLoadKw * sovPueAdj * hrsYr;
    const savedMwhYr = (legacyKwhYr - sovKwhYr) / 1000;
    const energySavedUsd = (legacyKwhYr - sovKwhYr) * v.tariffUsdPerKwh;
    const waterFlowLegacyLs = coolingHeatLegacyKw / (cpWater * v.deltaTCelsius);
    const refrigTons = (coolingHeatLegacyKw * 3412.14) / 12000;
    const loadFactor = Math.min(1, 0.35 + 0.65 * Math.tanh(itLoadKw / 350));
    const evapK = 273.15 + 7.0;
    const condK = 273.15 + 31.0 + 7.5 * loadFactor;
    const carnotCop = evapK / Math.max(1, condK - evapK);
    const actualCop = carnotCop * (0.48 + 0.09 * Math.sin(loadFactor * Math.PI * 0.5));
    const co2AbatedTonsYr = (savedMwhYr * 1000 * v.gridCarbonKgPerKwh) / 1000;
    const carbonValueUsd = co2AbatedTonsYr * v.carbonPriceUsdPerTon;
    const totalClimateBenefitUsd = energySavedUsd + carbonValueUsd - deed * 0.08;
    const dEnergyPer01PueUsd = itLoadKw * 0.1 * hrsYr * v.tariffUsdPerKwh;
    
    return {
      itLoadKw: r(itLoadKw, 3),
      legacyCoolingHeatKw: r(coolingHeatLegacyKw, 3),
      coolingLoadRefrigTons: r(refrigTons, 3),
      chilledWaterFlowLps: r(waterFlowLegacyLs, 3),
      adjustedSovereignPue: r(sovPueAdj, 4),
      carnotChillerCop: r(carnotCop, 3),
      actualChillerCop: r(actualCop, 3),
      annualEnergySavedMwh: r(savedMwhYr, 3),
      annualEnergySavingsUsd: r(energySavedUsd, 2),
      co2AbatedMetricTonsYr: r(co2AbatedTonsYr, 3),
      carbonShadowValueUsd: r(carbonValueUsd, 2),
      netAnnualThermalBenefitUsd: r(totalClimateBenefitUsd, 2),
      energySensPer01PueUsd: r(dEnergyPer01PueUsd, 2),
      domainVerified: sovPueAdj < v.legacyPue && savedMwhYr > 0 && actualCop < carnotCop
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
