// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-208 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: MARITIME_ADMIRALTY_SLOW_STEAM_208
// Title: #208 — PROVADIA Software #208 (Suite #70 — SUITE-NWT3-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-208",
  "safeSku": "SW-208",
  "title": "#208 — PROVADIA Software #208 (Suite #70 — SUITE-NWT3-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "MARITIME_ADMIRALTY_SLOW_STEAM_208",
  "strata4": [
    "CORRIDOR TEU VOLUME",
    "ADMIRALTY CUBIC LAW",
    "OPT ECONOMIC SPEED V*",
    "BUNKER + CO2E SAVED"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 870000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 19999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 15000,
      "max": 500000000,
      "unit": "USD/yr freight/EDI",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWT3 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "voyageNm",
      "label": "Corridor distance",
      "def": 4800,
      "min": 300,
      "max": 14000,
      "unit": "nm",
      "integer": false
    },
    {
      "k": "designSpeedKnots",
      "label": "Vessel design speed",
      "def": 20,
      "min": 10,
      "max": 28,
      "unit": "knots",
      "integer": false
    },
    {
      "k": "designFuelTonPerDay",
      "label": "Fuel burn at design speed",
      "def": 62,
      "min": 8,
      "max": 220,
      "unit": "t/day",
      "integer": false
    },
    {
      "k": "bunkerUsdPerTon",
      "label": "VLSFO bunker price",
      "def": 610,
      "min": 150,
      "max": 1800,
      "unit": "USD/t",
      "integer": false
    },
    {
      "k": "cargoValueUsdPerTeu",
      "label": "Cargo value per TEU",
      "def": 42000,
      "min": 2000,
      "max": 250000,
      "unit": "USD/TEU",
      "integer": false
    },
    {
      "k": "carryCostPctYr",
      "label": "In-transit capital cost",
      "def": 11,
      "min": 2,
      "max": 35,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalSlowSteamKnots": "knots",
    "bunkerSavedPerVoyageTons": "t",
    "co2AbatedPerVoyageTons": "tCO2e"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 870000,
      "perpetualUsd": 19999
    },
    {
      "annualSpendUsd": 1174500,
      "perpetualUsd": 15999.2
    },
    {
      "annualSpendUsd": 609000,
      "perpetualUsd": 29998.5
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
    const annualTeu = spend / 725;
    const vesselTeuShare = Math.min(1, 0.14 + 0.86 * (annualTeu / 3200));
    const fuelPerDayAtV = (spd) => v.designFuelTonPerDay * Math.pow(spd / v.designSpeedKnots, 3);
    const voyageDays = (spd) => v.voyageNm / (spd * 24);
    const fuelCoeff = (v.voyageNm / 24) * (v.designFuelTonPerDay / Math.pow(v.designSpeedKnots, 3)) * v.bunkerUsdPerTon;
    const holdingPerDayUsd = (annualTeu * v.cargoValueUsdPerTeu * (v.carryCostPctYr / 100) / 365) * 0.055 + deed * 0.25;
    const fuelCostVoyage = (spd) => fuelCoeff * spd * spd * vesselTeuShare;
    const holdCostVoyage = (spd) => holdingPerDayUsd * voyageDays(spd);
    const vOptUnclamped = Math.pow((holdingPerDayUsd * (v.voyageNm / 24)) / (2 * fuelCoeff * vesselTeuShare), 1 / 3);
    const vOptKnots = Math.max(10.5, Math.min(v.designSpeedKnots * 0.96, vOptUnclamped));
    const bunkerDesignTons = fuelPerDayAtV(v.designSpeedKnots) * voyageDays(v.designSpeedKnots) * vesselTeuShare;
    const bunkerOptTons = fuelPerDayAtV(vOptKnots) * voyageDays(vOptKnots) * vesselTeuShare;
    const bunkerSavedTons = bunkerDesignTons - bunkerOptTons;
    const fuelSavingsVoyageUsd = bunkerSavedTons * v.bunkerUsdPerTon;
    const totalDesignUsd = fuelCostVoyage(v.designSpeedKnots) + holdCostVoyage(v.designSpeedKnots);
    const totalOptUsd = fuelCostVoyage(vOptKnots) + holdCostVoyage(vOptKnots);
    const co2SavedTons = bunkerSavedTons * 3.114;
    const portDwellSavingsUsd = annualTeu * 48 * (1 - 0.1 * Math.min(1, deed / (spend * 0.1)));
    const netCorridorGainUsd = (totalDesignUsd - totalOptUsd) * 6 + portDwellSavingsUsd - deed * 0.1;
    
    return {
      annualCorridorTeu: r(annualTeu, 1),
      optimalSlowSteamKnots: r(vOptKnots, 3),
      slowSteamTransitDaysAdded: r(voyageDays(vOptKnots) - voyageDays(v.designSpeedKnots), 3),
      optimalTransitDays: r(voyageDays(vOptKnots), 3),
      bunkerFuelDesignTons: r(bunkerDesignTons, 2),
      bunkerFuelOptimalTons: r(bunkerOptTons, 2),
      bunkerSavedPerVoyageTons: r(bunkerSavedTons, 2),
      fuelSavingsPerVoyageUsd: r(fuelSavingsVoyageUsd, 2),
      co2AbatedPerVoyageTons: r(co2SavedTons, 2),
      portDwellSavingsUsdYr: r(portDwellSavingsUsd, 2),
      netAnnualCorridorGainUsd: r(netCorridorGainUsd, 2),
      domainVerified: vOptKnots <= v.designSpeedKnots && bunkerSavedTons >= 0 && totalOptUsd <= totalDesignUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
