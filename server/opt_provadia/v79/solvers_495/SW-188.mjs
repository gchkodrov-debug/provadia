// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-188 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: DAGANZO_VRP_FLEET_FUEL_CO2_188
// Title: #188 — PROVADIA BUILT SOFTWARE #188 (SUITE #50 / SUITE-NWM2-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-188",
  "safeSku": "SW-188",
  "title": "#188 — PROVADIA BUILT SOFTWARE #188 (SUITE #50 / SUITE-NWM2-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 13999,
  "domainAlgorithm": "DAGANZO_VRP_FLEET_FUEL_CO2_188",
  "strata4": [
    "FLEET CAPACITY SCALE",
    "DAGANZO TOUR LENGTH",
    "FUEL + DRIVER BURN",
    "DEADHEAD ABATEMENT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 570000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 13999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 10000,
      "max": 500000000,
      "unit": "USD/yr fleet ops",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWM2 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "annualCostPerTruckUsd",
      "label": "Variable routing spend/truck",
      "def": 28000,
      "min": 3000,
      "max": 200000,
      "unit": "USD/truck-yr",
      "integer": false
    },
    {
      "k": "serviceAreaKm2",
      "label": "Regional service area",
      "def": 2400,
      "min": 50,
      "max": 100000,
      "unit": "km2",
      "integer": false
    },
    {
      "k": "stopsPerVehicleDay",
      "label": "Daily stops per vehicle",
      "def": 18,
      "min": 3,
      "max": 120,
      "unit": "stops/day",
      "integer": true
    },
    {
      "k": "fuelUsdPerLiter",
      "label": "Diesel unit price",
      "def": 1.35,
      "min": 0.3,
      "max": 4.5,
      "unit": "USD/L",
      "integer": false
    },
    {
      "k": "fuelLPer100Km",
      "label": "Heavy truck fuel burn",
      "def": 28,
      "min": 5,
      "max": 65,
      "unit": "L/100km",
      "integer": false
    },
    {
      "k": "driverUsdPerHr",
      "label": "Driver loaded wage",
      "def": 32,
      "min": 8,
      "max": 120,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "routingGainPct",
      "label": "Dynamic VRP distance reduction",
      "def": 13.5,
      "min": 1,
      "max": 40,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "annualDistanceSavedKm": "km/yr",
    "dieselSavedLitersYr": "L/yr",
    "co2AbatedMetricTonsYr": "tCO2e/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 570000,
      "perpetualUsd": 13999
    },
    {
      "annualSpendUsd": 769500,
      "perpetualUsd": 11199.2
    },
    {
      "annualSpendUsd": 399000,
      "perpetualUsd": 20998.5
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
    const activeTrucks = Math.max(4, spend / v.annualCostPerTruckUsd);
    const workDays = 260;
    const dailyLinehaulKm = 0.72 * Math.sqrt(v.serviceAreaKm2 * v.stopsPerVehicleDay);
    const radialStemKm = 2 * 0.382 * Math.sqrt(v.serviceAreaKm2);
    const legacyKmPerTruckDay = (dailyLinehaulKm + radialStemKm) * 1.24;
    const legacyAnnualKm = legacyKmPerTruckDay * activeTrucks * workDays;
    const sovFactor = (1 - (v.routingGainPct / 100) * (1 - 0.18 * Math.min(1, deed / (spend * 0.12))));
    const sovAnnualKm = legacyAnnualKm * sovFactor;
    const kmSaved = legacyAnnualKm - sovAnnualKm;
    const litersSaved = (kmSaved / 100) * v.fuelLPer100Km;
    const fuelSavedUsd = litersSaved * v.fuelUsdPerLiter;
    const avgSpeedKmh = 46;
    const driverHrsSaved = kmSaved / avgSpeedKmh;
    const driverSavedUsd = driverHrsSaved * v.driverUsdPerHr;
    const co2TonsSaved = (litersSaved * 2.68) / 1000;
    const deadheadPctLegacy = 24 + 5 * Math.exp(-activeTrucks / 40);
    const netAnnualVrpSavingsUsd = fuelSavedUsd + driverSavedUsd - deed * 0.11;
    const dFuelPerDollarL = litersSaved * 0.1;
    
    return {
      equivalentFleetVehicles: r(activeTrucks, 2),
      sovereignDailyTourPerTruckKm: r(legacyKmPerTruckDay * sovFactor, 3),
      legacyAnnualFleetKm: r(legacyAnnualKm, 1),
      sovereignAnnualFleetKm: r(sovAnnualKm, 1),
      annualDistanceSavedKm: r(kmSaved, 1),
      legacyDeadheadPct: r(deadheadPctLegacy, 3),
      dieselSavedLitersYr: r(litersSaved, 1),
      dieselSavedGallonsYr: r(litersSaved / 3.78541, 1),
      fuelCostSavedUsdYr: r(fuelSavedUsd, 2),
      driverHoursSavedYr: r(driverHrsSaved, 2),
      co2AbatedMetricTonsYr: r(co2TonsSaved, 3),
      netAnnualVrpSavingsUsd: r(netAnnualVrpSavingsUsd, 2),
      fuelCostSensPer10CentsUsd: r(dFuelPerDollarL, 2),
      domainVerified: sovAnnualKm < legacyAnnualKm && netAnnualVrpSavingsUsd > 0 && co2TonsSaved > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
