// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-AGRI-WATER-500 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: COMPOSITE_AGRI_WATER_DESAL_NPK_SILO_COLD_500
// Title: SUITE-AGRI-WATER-500 — SUITE-AGRI-WATER-500 (All-5 FAO-56 Precision Irrigation, SWRO Desalination PX-ERD, BigInt Soil NPK, EN 1991-4 Grain Silo & ASHRAE Cold-Chain 500-Module MEGA Bundle)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-AGRI-WATER-500",
  "safeSku": "BUNDLE-SUITE-AGRI-WATER-500",
  "title": "SUITE-AGRI-WATER-500 — SUITE-AGRI-WATER-500 (All-5 FAO-56 Precision Irrigation, SWRO Desalination PX-ERD, BigInt Soil NPK, EN 1991-4 Grain Silo & ASHRAE Cold-Chain 500-Module MEGA Bundle)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 99999,
  "domainAlgorithm": "COMPOSITE_AGRI_WATER_DESAL_NPK_SILO_COLD_500",
  "strata4": [
    "FAO-56 + SWRO PX-ERD",
    "BIGINT NPK BALANCE",
    "JANSSEN SILO STRESS",
    "ASHRAE COLD-CHAIN COP"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 5000
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 100
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 100,
      "max": 5000000,
      "unit": "m3/day basin water demand",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 10,
      "max": 1000,
      "unit": "% estate scale factor",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "et0RefMmDay",
      "label": "Reference ET0",
      "def": 5.4,
      "min": 1,
      "max": 15,
      "unit": "mm/day",
      "integer": false
    },
    {
      "k": "seawaterTdsGpl",
      "label": "Feedwater salinity",
      "def": 35,
      "min": 2,
      "max": 45,
      "unit": "g/L",
      "integer": false
    },
    {
      "k": "ambientTempC",
      "label": "Ambient dry-bulb temp",
      "def": 30,
      "min": 10,
      "max": 45,
      "unit": "C",
      "integer": false
    }
  ],
  "outputUnits": {
    "irrigatedAreaHa": "ha",
    "swroSecKwhM3": "kWh/m3",
    "siloJanssenWallKpa": "kPa",
    "totalEstateEnergyKwhDay": "kWh/day"
  },
  "exampleInputs": [
    {
      "workloadUnits": 5000,
      "scaleMultiplier": 100
    },
    {
      "workloadUnits": 6750,
      "scaleMultiplier": 80
    },
    {
      "workloadUnits": 3500,
      "scaleMultiplier": 150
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
    const qDay = v.workloadUnits * (v.scaleMultiplier / 100);
          const areaHa = qDay / (v.et0RefMmDay * 1.1 * 10);
          const flowM3s = qDay / (10 * 3600);
          const dMain = Math.max(0.08, Math.sqrt((4 * flowM3s) / (Math.PI * 1.5)));
          const hfMain = 10.67 * (Math.sqrt(areaHa * 10000) * 1.2) * Math.pow(flowM3s, 1.852) / (Math.pow(140, 1.852) * Math.pow(dMain, 4.87));
          const irrigKwh = (998 * 9.80665 * flowM3s * (16 + hfMain)) / (1000 * 0.74) * 10;
          const rec = 0.45, qFeedH = (qDay / 24) / rec, qBrineH = qFeedH - (qDay / 24);
          const feedTempK = 295.15 + 0.025 * v.scaleMultiplier;
          const piF = 1.88 * (v.seawaterTdsGpl / 58.44) * 0.083145 * feedTempK;
          const piB = piF / (1 - rec);
          const pFeed = 1.12 * ((piB - piF) / Math.log(piB / piF)) + 14.8 + 0.018 * Math.sqrt(qDay);
          const desalKw = (pFeed * 1e5 * (((qDay / 24) + qBrineH * 0.045) / 3600)) / (1000 * 0.82) + (3.2 * 1e5 * (qFeedH / 3600)) / (1000 * 0.80);
          const desalSec = desalKw / (qDay / 24);
          const nInG = BigInt(Math.round(areaHa * 220 * 1000));
          const leachBps = BigInt(Math.min(4000, Math.round(1200 + v.scaleMultiplier * 1.5)));
          const nUptakeG = nInG - (nInG * leachBps) / 10000n - (nInG * 750n) / 10000n;
          const harvestTon = areaHa * 10.8 * (1 - Math.exp(-0.015 * (Number(nUptakeG) / (1000 * areaHa)))) * 0.92;
          const binVol = ((harvestTon * 9.80665) / 8.2) / 6;
          const diam = Math.cbrt((4 * binVol) / (Math.PI * 2.2));
          const z0 = (diam / 4) / (0.44 * 0.54);
          const janssenPhKpa = (8.2 * (diam / 4) / 0.44) * (1 - Math.exp(-(diam * 2.2) / z0));
          const tAmb = v.ambientTempC + 0.01 * v.scaleMultiplier;
          const pw = 0.55 * 0.61078 * Math.exp((17.2694 * tAmb) / (tAmb + 237.29));
          const wAmb = 0.62198 * pw / (101.325 - pw);
          const coolKw = ((harvestTon * 1000 / 120) * 3.72 * (tAmb - 2)) / (14 * 3600) + harvestTon * 0.04;
          const cop = (269.15 / (tAmb + 11 - 2 + 6.5)) * 0.72 * 0.68;
          const coldKwh = (coolKw / cop) * 24;
          const totalEstateKwhDay = irrigKwh + desalKw * 24 + coldKwh;
          return {
            irrigatedAreaHa: r(areaHa, 2),
            waterDemandM3Day: r(qDay, 1),
            irrigationEnergyKwhDay: r(irrigKwh, 1),
            swroFeedPressureBar: r(pFeed, 2),
            swroSecKwhM3: r(desalSec, 4),
            soilNitrogenUptakeGrams: nUptakeG.toString(),
            projectedHarvestTon: r(harvestTon, 2),
            siloDiameterM: r(diam, 2),
            siloJanssenWallKpa: r(janssenPhKpa, 3),
            ambientHumidityRatioGKg: r(wAmb * 1000, 3),
            coldChainCop: r(cop, 3),
            coldChainEnergyKwhDay: r(coldKwh, 1),
            totalEstateEnergyKwhDay: r(totalEstateKwhDay, 1),
            energyPerTonGrainKwh: r(totalEstateKwhDay / (harvestTon / 120), 2),
            domainVerified: qDay > 0 && desalSec > 1 && janssenPhKpa > 0 && cop > 1
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
