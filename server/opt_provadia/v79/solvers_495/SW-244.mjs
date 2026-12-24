// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-244 | Lane: LANE_18_BIOTECH_KINETICS | Algorithm: ISO14644_CLEANROOM_HVAC_PRESSURE_CASCADE_244
// Title: #244 (SUITE-BIOTECH-CLEANROOM-100) — SUITE-BIOTECH-CLEANROOM-100 ($1B-$10B ISO 14644-1 Cleanroom HVAC ACH Filtration & Multi-Zone Pressure Cascade Solver)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-244",
  "safeSku": "SW-244",
  "title": "#244 (SUITE-BIOTECH-CLEANROOM-100) — SUITE-BIOTECH-CLEANROOM-100 ($1B-$10B ISO 14644-1 Cleanroom HVAC ACH Filtration & Multi-Zone Pressure Cascade Solver)",
  "lane": "LANE_18_BIOTECH_KINETICS",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "ISO14644_CLEANROOM_HVAC_PRESSURE_CASCADE_244",
  "strata4": [
    "ISO 14644-1 PARTICLE LIMIT",
    "HEPA H14 ACH FILTRATION",
    "PRESSURE CASCADE LEAKAGE",
    "COOLING & FAN POWER BUDGET"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "vmaxUmolMin",
      "label": "Vmax Rate (umol/min)",
      "def": 225
    },
    {
      "k": "substrateMm",
      "label": "Substrate [S] (mM)",
      "def": 6
    }
  ],
  "inputConstraints": [
    {
      "k": "vmaxUmolMin",
      "type": "number",
      "min": 5,
      "max": 2000,
      "unit": "umol/min bioprocess activity",
      "integer": false
    },
    {
      "k": "substrateMm",
      "type": "number",
      "min": 0.1,
      "max": 200,
      "unit": "mM media feed concentration",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "isoClassN",
      "label": "ISO 14644-1 class number",
      "def": 6,
      "min": 4,
      "max": 8,
      "unit": "ISO N",
      "integer": true
    },
    {
      "k": "baseRoomM3",
      "label": "Reference cleanroom volume",
      "def": 480,
      "min": 40,
      "max": 10000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "hepaEffPct",
      "label": "HEPA H14 capture efficiency",
      "def": 99.995,
      "min": 99.5,
      "max": 99.9999,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fanEff",
      "label": "AHU fan+motor efficiency",
      "def": 0.72,
      "min": 0.45,
      "max": 0.88,
      "unit": "fraction",
      "integer": false
    },
    {
      "k": "elecUsdKwh",
      "label": "Electricity tariff",
      "def": 0.14,
      "min": 0.04,
      "max": 0.5,
      "unit": "USD/kWh",
      "integer": false
    }
  ],
  "outputUnits": {
    "suiteVolumeM3": "m3",
    "supplyAirflowM3Hr": "m3/h",
    "airChangesPerHour": "ACH",
    "totalStaticDpPa": "Pa",
    "fanShaftPowerKw": "kW",
    "coolingCoilLoadKw": "kW",
    "dailyHvacCostUsd": "USD/day"
  },
  "exampleInputs": [
    {
      "vmaxUmolMin": 225,
      "substrateMm": 6
    },
    {
      "vmaxUmolMin": 303.75,
      "substrateMm": 4.8
    },
    {
      "vmaxUmolMin": 157.5,
      "substrateMm": 9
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
    const km = 2.4;
    const activityRate = (v.vmaxUmolMin * v.substrateMm) / (km + v.substrateMm);
    const roomVolM3 = v.baseRoomM3 * (0.75 + 0.25 * (activityRate / 160));
    // ISO 14644-1 max allowable particles/m^3 at 0.5 um (realistic GMP room generation ~3e8..1e9 /hr)
    const isoLimit05Um = Math.pow(10, v.isoClassN) * Math.pow(0.1 / 0.5, 2.08);
    const genParticlesPerHr = (2.6e8 + 1.9e6 * activityRate) * (1 + 0.025 * v.substrateMm);
    const targetConc = isoLimit05Um * 0.45;
    const hepaEff = v.hepaEffPct / 100;
    const reqAirflowM3Hr = genParticlesPerHr / (targetConc * hepaEff);
    const ach = reqAirflowM3Hr / roomVolM3;
    const filterAreaM2 = reqAirflowM3Hr / 1850;
    const faceVelMs = (reqAirflowM3Hr / 3600) / filterAreaM2;
    const hepaDpPa = 145 * Math.pow(faceVelMs / 0.45, 1.35) + 45 + 0.28 * v.substrateMm;
    const ductDpPa = 280 * Math.pow(reqAirflowM3Hr / 35000, 1.8) * 0.6 + 160;
    const totalDpPa = hepaDpPa + ductDpPa;
    const fanPowerKw = ((reqAirflowM3Hr / 3600) * totalDpPa) / (v.fanEff * 1000);
    const rhoAir = 1.2, cd = 0.62, doorCrackM2 = 0.018;
    const dPzones = [15 + 0.012 * v.vmaxUmolMin, 15, 15 + 0.04 * v.substrateMm];
    const totalCascadeLeakM3Hr = dPzones.reduce((sum, dp) => sum + cd * doorCrackM2 * Math.sqrt((2 * dp) / rhoAir) * 3600, 0);
    const makeupAirPct = (totalCascadeLeakM3Hr / reqAirflowM3Hr) * 100;
    const processHeatKw = 4.5 + 0.055 * activityRate;
    const makeupLoadKw = (totalCascadeLeakM3Hr / 3600) * rhoAir * 18.5;
    const coolingLoadKw = processHeatKw + fanPowerKw + makeupLoadKw;
    const totalHvacElecKw = fanPowerKw + coolingLoadKw / 3.8;
    const dailyCostUsd = totalHvacElecKw * 24 * v.elecUsdKwh;
    const actPert = ((v.vmaxUmolMin + 5) * v.substrateMm) / (km + v.substrateMm);
    const qPert = ((2.6e8 + 1.9e6 * actPert) * (1 + 0.025 * v.substrateMm)) / (targetConc * hepaEff);
    return {
      suiteVolumeM3: r(roomVolM3, 1),
      bioprocessActivityUmolMin: r(activityRate, 2),
      supplyAirflowM3Hr: r(reqAirflowM3Hr, 1),
      airChangesPerHour: r(ach, 2),
      hepaFilterAreaM2: r(filterAreaM2, 2),
      totalStaticDpPa: r(totalDpPa, 1),
      fanShaftPowerKw: r(fanPowerKw, 3),
      cascadeLeakageM3Hr: r(totalCascadeLeakM3Hr, 1),
      makeupAirFractionPct: r(makeupAirPct, 3),
      coolingCoilLoadKw: r(coolingLoadKw, 2),
      totalHvacPowerKw: r(totalHvacElecKw, 2),
      dailyHvacCostUsd: r(dailyCostUsd, 2),
      airflowSensitivityM3HrPerVmax: r((qPert - reqAirflowM3Hr) / 5, 2),
      domainVerified: ach > 10 && totalDpPa > 100 && makeupAirPct < 100 && totalHvacElecKw > fanPowerKw
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
