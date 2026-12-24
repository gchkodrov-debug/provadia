// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-225 | Lane: LANE_14_AEROSPACE_ORBITAL | Algorithm: CISLUNAR_SORTIE_LIFE_SUPPORT_DRAG_TLI_225
// Title: #225 (SUITE-AERO-100B-1T) — SUITE-AERO-100B-1T ($100B-$1T Global Prime & Cislunar Grid)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-225",
  "safeSku": "SW-225",
  "title": "#225 (SUITE-AERO-100B-1T) — SUITE-AERO-100B-1T ($100B-$1T Global Prime & Cislunar Grid)",
  "lane": "LANE_14_AEROSPACE_ORBITAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "CISLUNAR_SORTIE_LIFE_SUPPORT_DRAG_TLI_225",
  "strata4": [
    "DEPOT DRAG + REBOOST LEDGER",
    "HOHMANN LOGISTICS TRANSFER",
    "TRANS-LUNAR INJECTION",
    "ECLSS LIFE-SUPPORT BUDGET"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "orbit1Km",
      "label": "Initial Orbit (km)",
      "def": 300
    },
    {
      "k": "orbit2Km",
      "label": "Target Orbit (km)",
      "def": 1950
    }
  ],
  "inputConstraints": [
    {
      "k": "orbit1Km",
      "type": "number",
      "min": 160,
      "max": 2000,
      "unit": "km depot altitude",
      "integer": false
    },
    {
      "k": "orbit2Km",
      "type": "number",
      "min": 160,
      "max": 40000,
      "unit": "km staging-station altitude",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "crew",
      "label": "Crew size",
      "def": 4,
      "min": 1,
      "max": 100,
      "unit": "persons",
      "integer": true
    },
    {
      "k": "surfaceStayDays",
      "label": "Lunar stay duration",
      "def": 7,
      "min": 0,
      "max": 365,
      "unit": "d",
      "integer": false
    },
    {
      "k": "eclssRecoveryPct",
      "label": "ECLSS water/O2 recovery",
      "def": 93,
      "min": 0,
      "max": 99.5,
      "unit": "%",
      "integer": false
    },
    {
      "k": "vehicleIspSec",
      "label": "Logistics vehicle Isp",
      "def": 450,
      "min": 200,
      "max": 1000,
      "unit": "s",
      "integer": false
    },
    {
      "k": "depotMassKg",
      "label": "Depot mass",
      "def": 120000,
      "min": 1000,
      "max": 2000000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "depotBallisticCoefKgM2",
      "label": "Depot ballistic coefficient",
      "def": 150,
      "min": 10,
      "max": 2000,
      "unit": "kg/m2",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "orbit1Km": 300,
      "orbit2Km": 1950
    },
    {
      "orbit1Km": 405,
      "orbit2Km": 1560
    },
    {
      "orbit1Km": 210,
      "orbit2Km": 2925
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (Math.abs(v.orbit2Km - v.orbit1Km) < 1) return 'station orbit must differ from depot orbit by at least 1 km';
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
    const MU = 3.986004418e14, RE = 6378137, G0 = 9.80665;
    const RHO = [[0,1.225,7.249],[25,3.899e-2,6.349],[30,1.774e-2,6.682],[40,3.972e-3,7.554],[50,1.057e-3,8.382],[60,3.206e-4,7.714],[70,8.770e-5,6.549],[80,1.905e-5,5.799],[90,3.396e-6,5.382],[100,5.297e-7,5.877],[110,9.661e-8,7.263],[120,2.438e-8,9.473],[130,8.484e-9,12.636],[140,3.845e-9,16.149],[150,2.070e-9,22.523],[180,5.464e-10,29.74],[200,2.789e-10,37.105],[250,7.248e-11,45.546],[300,2.418e-11,53.628],[350,9.518e-12,53.298],[400,3.725e-12,58.515],[450,1.585e-12,60.828],[500,6.967e-13,63.822],[600,1.454e-13,71.835],[700,3.614e-14,88.667],[800,1.17e-14,124.64],[900,5.245e-15,181.05],[1000,3.019e-15,268]];
    const density = (hKm) => { let row = RHO[0]; for (const rw of RHO) if (hKm >= rw[0]) row = rw; return row[1] * Math.exp(-(hKm - row[0]) / row[2]); };
    const O2_KG = 0.84, WATER_KG = 3.6, FOOD_KG = 1.83, CO2_KG = 1.04, MOON_KM = 384400;
    const r1 = RE + v.orbit1Km * 1000, r2 = RE + v.orbit2Km * 1000;
    const aH = (r1 + r2) / 2;
    const dvLog = Math.abs(Math.sqrt(MU * (2 / r1 - 1 / aH)) - Math.sqrt(MU / r1)) + Math.abs(Math.sqrt(MU / r2) - Math.sqrt(MU * (2 / r2 - 1 / aH)));
    const tofLogS = Math.PI * Math.sqrt(aH ** 3 / MU);
    const aTli = (r2 + MOON_KM * 1000) / 2;
    const dvTli = Math.sqrt(MU * (2 / r2 - 1 / aTli)) - Math.sqrt(MU / r2);
    const lunarTransferS = Math.PI * Math.sqrt(aTli ** 3 / MU);
    const sortieDays = (tofLogS + 2 * lunarTransferS) / 86400 + v.surfaceStayDays;
    const personDays = v.crew * sortieDays;
    const grossKg = personDays * (O2_KG + WATER_KG + FOOD_KG);
    const recoverable = personDays * (O2_KG + WATER_KG) * v.eclssRecoveryPct / 100;
    const resupplyKg = grossKg - recoverable;
    const ve = v.vehicleIspSec * G0;
    const logisticsPropKg = resupplyKg * (Math.exp(dvLog / ve) - 1);
    const rhoDepot = density(v.orbit1Km);
    const vDepot = Math.sqrt(MU / r1);
    const dragAcc = 0.5 * rhoDepot * vDepot * vDepot / v.depotBallisticCoefKgM2;
    const dragDvYear = dragAcc * 365.25 * 86400;
    return {
      logisticsDeltaVMs: r(dvLog, 2),
      logisticsTransferMin: r(tofLogS / 60, 2),
      tliDeltaVMs: r(dvTli, 2),
      lunarTransferDays: r(lunarTransferS / 86400, 4),
      sortieDurationDays: r(sortieDays, 4),
      lifeSupportGrossKg: r(grossKg, 2),
      eclssRecoveredKg: r(recoverable, 2),
      resupplyMassKg: r(resupplyKg, 2),
      co2ScrubbedKg: r(personDays * CO2_KG, 2),
      logisticsPropellantKg: r(logisticsPropKg, 2),
      depotDensityKgM3: sig(rhoDepot, 5),
      depotDragDeltaVPerYearMs: r(dragDvYear, 4),
      depotReboostPropellantPerYearKg: r(v.depotMassKg * (1 - Math.exp(-dragDvYear / ve)), 3),
      domainVerified: resupplyKg > 0 && resupplyKg <= grossKg && dvTli > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
