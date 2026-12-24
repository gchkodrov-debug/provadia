// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-257 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: SWRO_VANTHOFF_PX_ERD_257
// Title: #257 (SUITE-AGRI-DESAL-RO-100) — SUITE-AGRI-DESAL-RO-100 ($10M-$100M Seawater Reverse Osmosis Flux, Osmotic Pressure & Isobaric PX-ERD Specific Energy Solver)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-257",
  "safeSku": "SW-257",
  "title": "#257 (SUITE-AGRI-DESAL-RO-100) — SUITE-AGRI-DESAL-RO-100 ($10M-$100M Seawater Reverse Osmosis Flux, Osmotic Pressure & Isobaric PX-ERD Specific Energy Solver)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "SWRO_VANTHOFF_PX_ERD_257",
  "strata4": [
    "BASIN PERMEATE DEMAND",
    "OSMOTIC & CP WALL MODEL",
    "MEMBRANE ARRAY SIZING",
    "ISOBARIC PX-ERD ENERGY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "et0MmDay",
      "label": "Reference ET0 (mm/day)",
      "def": 5.4
    },
    {
      "k": "areaHectares",
      "label": "Basin Area (ha)",
      "def": 140
    }
  ],
  "inputConstraints": [
    {
      "k": "et0MmDay",
      "type": "number",
      "min": 0.5,
      "max": 18,
      "unit": "mm/day",
      "integer": false
    },
    {
      "k": "areaHectares",
      "type": "number",
      "min": 1,
      "max": 25000,
      "unit": "ha",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "feedSalinityGpl",
      "label": "Seawater feed TDS",
      "def": 35,
      "min": 1.5,
      "max": 48,
      "unit": "g/L",
      "integer": false
    },
    {
      "k": "recoveryFrac",
      "label": "RO recovery ratio",
      "def": 0.45,
      "min": 0.25,
      "max": 0.65,
      "unit": "-",
      "integer": false
    },
    {
      "k": "tempC",
      "label": "Feedwater temperature",
      "def": 24,
      "min": 5,
      "max": 40,
      "unit": "C",
      "integer": false
    },
    {
      "k": "pxEfficiency",
      "label": "PX-ERD pressure exchange efficiency",
      "def": 0.96,
      "min": 0.85,
      "max": 0.985,
      "unit": "-",
      "integer": false
    },
    {
      "k": "hpPumpEff",
      "label": "High-pressure pump efficiency",
      "def": 0.82,
      "min": 0.65,
      "max": 0.91,
      "unit": "-",
      "integer": false
    },
    {
      "k": "targetFluxLmh",
      "label": "Design permeate flux",
      "def": 14.5,
      "min": 8,
      "max": 24,
      "unit": "L/m2/h",
      "integer": false
    }
  ],
  "outputUnits": {
    "permeateDemandM3Day": "m3/day",
    "requiredFeedPressureBar": "bar",
    "secWithPxErdKwhM3": "kWh/m3",
    "pxErdSavingsPct": "%"
  },
  "exampleInputs": [
    {
      "et0MmDay": 5.4,
      "areaHectares": 140
    },
    {
      "et0MmDay": 7.29,
      "areaHectares": 112
    },
    {
      "et0MmDay": 3.78,
      "areaHectares": 210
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
    const solveDesal = (et0Val, haVal) => {
            const qpM3d = et0Val * 1.1 * 10 * haVal;
            const qpM3h = qpM3d / 24;
            const qfM3h = qpM3h / v.recoveryFrac;
            const qbM3h = qfM3h - qpM3h;
            const tdsBrine = v.feedSalinityGpl / (1 - v.recoveryFrac);
            const tdsPerm = v.feedSalinityGpl * 0.008;
            const R = 0.083145, tK = v.tempC + 273.15, molarMass = 58.44, iDiss = 1.88;
            const osmoticBar = (gpl) => (iDiss * (gpl / molarMass) * R * tK);
            const piFeed = osmoticBar(v.feedSalinityGpl);
            const piBrine = osmoticBar(tdsBrine);
            const piPerm = osmoticBar(tdsPerm);
            const lmPi = (piBrine - piFeed) / Math.log(piBrine / piFeed);
            const effFlux = v.targetFluxLmh + 0.12 * et0Val;
            const jvMps = effFlux / 3.6e6;
            const kMass = 2.8e-5;
            const cpFactor = Math.exp(jvMps / kMass);
            const piWall = lmPi * cpFactor;
            const permCoeff = 0.95;
            const ndpBar = effFlux / permCoeff;
            const vesselDropBar = 2.4 + 0.0018 * Math.sqrt(qpM3d);
            const pFeedBar = Math.min(82, piWall - piPerm + ndpBar + vesselDropBar);
            const areaM2 = (qpM3h * 1000) / effFlux;
            const elements = Math.ceil(areaM2 / 37);
            const barM3hToKw = (bar, m3h, eff) => (bar * 1e5 * (m3h / 3600)) / (1000 * eff);
            const kwNoErd = barM3hToKw(pFeedBar, qfM3h, v.hpPumpEff);
            const qToHp = qpM3h + qbM3h * (1 - v.pxEfficiency * 0.99);
            const kwHp = barM3hToKw(pFeedBar, qToHp, v.hpPumpEff);
            const boosterBar = vesselDropBar + 0.8;
            const kwBooster = barM3hToKw(boosterBar, qbM3h, 0.78);
            const kwIntake = barM3hToKw(3.2, qfM3h, 0.80);
            const totalKw = kwHp + kwBooster + kwIntake;
            const secKwhM3 = totalKw / qpM3h;
            const secNoErd = (kwNoErd + kwIntake) / qpM3h;
            const erdSavingsPct = ((secNoErd - secKwhM3) / secNoErd) * 100;
            return { qpM3d, qfM3h, qbM3h, piWall, cpFactor, pFeedBar, areaM2, elements, kwHp, kwBooster, totalKw, secKwhM3, secNoErd, erdSavingsPct, piFeed };
          };
          const r0 = solveDesal(v.et0MmDay, v.areaHectares);
          const r1 = solveDesal(v.et0MmDay + 0.25, v.areaHectares);
          const dSec = (r1.secKwhM3 - r0.secKwhM3) / 0.25;
          return {
            permeateDemandM3Day: r(r0.qpM3d, 1),
            feedFlowM3h: r(r0.qfM3h, 2),
            brineRejectM3h: r(r0.qbM3h, 2),
            wallOsmoticBar: r(r0.piWall, 3),
            concentrationPolarization: r(r0.cpFactor, 4),
            requiredFeedPressureBar: r(r0.pFeedBar, 3),
            membraneAreaM2: r(r0.areaM2, 1),
            swroElementCount: r0.elements,
            hpPumpPowerKw: r(r0.kwHp, 2),
            boosterPumpPowerKw: r(r0.kwBooster, 2),
            totalPlantPowerKw: r(r0.totalKw, 2),
            secWithPxErdKwhM3: r(r0.secKwhM3, 4),
            secWithoutErdKwhM3: r(r0.secNoErd, 4),
            pxErdSavingsPct: r(r0.erdSavingsPct, 2),
            secSensitivityPerEt0: r(dSec, 5),
            domainVerified: r0.secKwhM3 > 1.2 && r0.secKwhM3 < r0.secNoErd && r0.pFeedBar > r0.piFeed
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
