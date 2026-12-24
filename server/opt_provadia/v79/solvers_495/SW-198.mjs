// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-198 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: ARRHENIUS_IMMERSION_LIFECYCLE_198
// Title: #198 — PROVADIA BUILT SOFTWARE #198 (SUITE #60 / SUITE-NWH3-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-198",
  "safeSku": "SW-198",
  "title": "#198 — PROVADIA BUILT SOFTWARE #198 (SUITE #60 / SUITE-NWH3-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 20999,
  "domainAlgorithm": "ARRHENIUS_IMMERSION_LIFECYCLE_198",
  "strata4": [
    "THERMAL R_JA NETWORK",
    "ARRHENIUS ACCEL FACTOR",
    "MTBF LIFE EXTENSION",
    "REFRESH CAPEX SAVED"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 720000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 20999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 10000,
      "max": 500000000,
      "unit": "USD/yr fleet opex",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWH3 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "activationEnergyEv",
      "label": "Silicon activation energy Ea",
      "def": 0.72,
      "min": 0.3,
      "max": 1.4,
      "unit": "eV",
      "integer": false
    },
    {
      "k": "ambientAirC",
      "label": "Air-cooled intake temp",
      "def": 29,
      "min": 15,
      "max": 45,
      "unit": "C",
      "integer": false
    },
    {
      "k": "immersionTempC",
      "label": "Dielectric fluid temp",
      "def": 38,
      "min": 20,
      "max": 55,
      "unit": "C",
      "integer": false
    },
    {
      "k": "serverPowerW",
      "label": "Power per server node",
      "def": 650,
      "min": 150,
      "max": 3500,
      "unit": "W",
      "integer": false
    },
    {
      "k": "rjaAirCW",
      "label": "Air thermal resistance Rja",
      "def": 0.078,
      "min": 0.02,
      "max": 0.25,
      "unit": "K/W",
      "integer": false
    },
    {
      "k": "rjaImmCW",
      "label": "Immersion Rja",
      "def": 0.036,
      "min": 0.008,
      "max": 0.15,
      "unit": "K/W",
      "integer": false
    },
    {
      "k": "fanOverheadPct",
      "label": "Server fan parasitic share",
      "def": 14,
      "min": 3,
      "max": 30,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "airJunctionTempC": "degC",
    "immersionJunctionTempC": "degC",
    "fanPowerEliminatedKw": "kW"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 720000,
      "perpetualUsd": 20999
    },
    {
      "annualSpendUsd": 972000,
      "perpetualUsd": 16799.2
    },
    {
      "annualSpendUsd": 504000,
      "perpetualUsd": 31498.5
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
    const kB = 8.617333e-5;
    const fleetNodes = Math.max(2, spend / 9200);
    const airTempRise = 1.4 * Math.log10(fleetNodes);
    const tjAirC = v.ambientAirC + airTempRise + v.serverPowerW * v.rjaAirCW;
    const tjImmC = v.immersionTempC + 0.55 * airTempRise + v.serverPowerW * v.rjaImmCW;
    const tjAirK = tjAirC + 273.15, tjImmK = tjImmC + 273.15;
    const accelFactor = Math.exp((v.activationEnergyEv / kB) * (1 / tjImmK - 1 / tjAirK));
    const baseMtbfHrs = 68000;
    const extMtbfHrs = baseMtbfHrs * accelFactor;
    const baseRefreshYrs = 4.0;
    const extRefreshYrs = Math.min(10, baseRefreshYrs * Math.sqrt(accelFactor));
    const fleetHwValueUsd = fleetNodes * 7600;
    const annualDeprAirUsd = fleetHwValueUsd / baseRefreshYrs;
    const annualDeprImmUsd = fleetHwValueUsd / extRefreshYrs;
    const fanPowerSavedKw = (fleetNodes * v.serverPowerW * (v.fanOverheadPct / 100)) / 1000;
    const fanEnergySavedUsd = fanPowerSavedKw * 8760 * 0.11;
    const netHwBenefitUsd = (annualDeprAirUsd - annualDeprImmUsd) + fanEnergySavedUsd - deed * 0.09;
    const dAfPerC = Math.abs(accelFactor * (v.activationEnergyEv / (kB * tjAirK * tjAirK)));
    
    return {
      equivalentServerNodes: r(fleetNodes, 2),
      airJunctionTempC: r(tjAirC, 3),
      immersionJunctionTempC: r(tjImmC, 3),
      arrheniusAccelFactor: r(accelFactor, 4),
      extendedNodeMtbfHrs: r(extMtbfHrs, 1),
      extendedRefreshYears: r(extRefreshYrs, 3),
      annualRefreshDeprSavedUsd: r(annualDeprAirUsd - annualDeprImmUsd, 2),
      fanPowerEliminatedKw: r(fanPowerSavedKw, 3),
      fanEnergySavedUsdYr: r(fanEnergySavedUsd, 2),
      netAnnualLifecycleBenefitUsd: r(netHwBenefitUsd, 2),
      accelFactorSensPerCelsius: r(dAfPerC, 5),
      domainVerified: tjImmC < tjAirC && accelFactor > 1 && netHwBenefitUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
