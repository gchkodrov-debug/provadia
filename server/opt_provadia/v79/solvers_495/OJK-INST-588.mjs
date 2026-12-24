// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-588 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CLEANROOM_VFD_SETBACK_ENERGY_588
// Title: Software #588 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-588",
  "safeSku": "OJK-INST-588",
  "title": "Software #588 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 169,
  "domainAlgorithm": "CLEANROOM_VFD_SETBACK_ENERGY_588",
  "strata4": [
    "BASELINE FULL-LOAD KW",
    "CUBIC FAN LAW SETBACK",
    "ANNUAL SAVINGS & VFD PAYBACK",
    "OJK-588 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roomVolM3",
      "label": "Cleanroom Volume (m3)",
      "def": 435
    },
    {
      "k": "targetAch",
      "label": "Air Changes/Hr (ACH)",
      "def": 65
    }
  ],
  "inputConstraints": [
    {
      "k": "roomVolM3",
      "type": "number",
      "min": 5,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "targetAch",
      "type": "number",
      "min": 5,
      "max": 800,
      "unit": "ACH",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "elecUsdKwh",
      "label": "Electricity tariff",
      "def": 0.145,
      "min": 0.04,
      "max": 0.65,
      "unit": "$/kWh",
      "integer": false
    },
    {
      "k": "gridKgCo2Kwh",
      "label": "Grid carbon intensity",
      "def": 0.39,
      "min": 0.05,
      "max": 1.1,
      "unit": "kg/kWh",
      "integer": false
    },
    {
      "k": "unoccPct",
      "label": "Unoccupied setback time share",
      "def": 42,
      "min": 10,
      "max": 75,
      "unit": "%",
      "integer": false
    },
    {
      "k": "turndownPct",
      "label": "ACH turndown during setback",
      "def": 45,
      "min": 10,
      "max": 75,
      "unit": "%",
      "integer": false
    },
    {
      "k": "systemDpPa",
      "label": "Full-load static pressure",
      "def": 620,
      "min": 200,
      "max": 1600,
      "unit": "Pa",
      "integer": false
    },
    {
      "k": "fanEffPct",
      "label": "Fan efficiency",
      "def": 67,
      "min": 35,
      "max": 90,
      "unit": "%",
      "integer": false
    },
    {
      "k": "chillerCop",
      "label": "Chiller COP",
      "def": 4.4,
      "min": 2,
      "max": 7.5,
      "unit": "COP",
      "integer": false
    }
  ],
  "outputUnits": {
    "fullLoadPowerKw": "kW",
    "annualSavingsUsd": "USD/yr",
    "simplePaybackYears": "yr",
    "abatedCo2TonnesYr": "tCO2/yr"
  },
  "exampleInputs": [
    {
      "roomVolM3": 435,
      "targetAch": 65
    },
    {
      "roomVolM3": 587.25,
      "targetAch": 52
    },
    {
      "roomVolM3": 304.5,
      "targetAch": 97.5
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
    const calcEnergy = (vol, ach) => {
      const qM3s = (vol * ach) / 3600;
      const fanKwFull = (qM3s * v.systemDpPa) / (1000 * (v.fanEffPct / 100) * 0.92);
      const coolPenaltyFull = fanKwFull / v.chillerCop;
      const totalKwFull = fanKwFull + coolPenaltyFull;
      const speedRatio = 1 - v.turndownPct / 100;
      const fanKwLow = fanKwFull * Math.pow(speedRatio, 3) * 1.04; // slight VFD low-speed drive loss
      const totalKwLow = fanKwLow + fanKwLow / v.chillerCop;
      const baseMwh = (totalKwFull * 8760) / 1000;
      const occHrs = 8760 * (1 - v.unoccPct / 100);
      const unoccHrs = 8760 * (v.unoccPct / 100);
      const setbackMwh = (totalKwFull * occHrs + totalKwLow * unoccHrs) / 1000;
      const savedKwh = (baseMwh - setbackMwh) * 1000;
      const savedUsd = savedKwh * v.elecUsdKwh;
      const vfdCapexUsd = fanKwFull * 340 + 1850;
      const paybackYr = vfdCapexUsd / Math.max(1, savedUsd);
      const co2BaseT = baseMwh * v.gridKgCo2Kwh;
      const co2AbatedT = (savedKwh / 1000) * v.gridKgCo2Kwh;
      const floorM2 = vol / 3.0;
      const euiKwhM2Yr = (setbackMwh * 1000) / floorM2;
      return { totalKwFull, totalKwLow, baseMwh, setbackMwh, savedKwh, savedUsd, vfdCapexUsd, paybackYr, co2BaseT, co2AbatedT, euiKwhM2Yr };
    };
    const e0 = calcEnergy(v.roomVolM3, v.targetAch);
    const eV = calcEnergy(v.roomVolM3 + 25, v.targetAch);
    const dUsdPer25m3 = eV.savedUsd - e0.savedUsd;
    return {
      fullLoadPowerKw: r(e0.totalKwFull, 3),
      setbackPowerKw: r(e0.totalKwLow, 3),
      baselineAnnualMwh: r(e0.baseMwh, 2),
      setbackAnnualMwh: r(e0.setbackMwh, 2),
      annualSavingsKwh: r(e0.savedKwh, 0),
      annualSavingsUsd: r(e0.savedUsd, 0),
      vfdRetrofitCapexUsd: r(e0.vfdCapexUsd, 0),
      simplePaybackYears: r(e0.paybackYr, 3),
      baselineCo2TonnesYr: r(e0.co2BaseT, 2),
      abatedCo2TonnesYr: r(e0.co2AbatedT, 2),
      energyIntensityKwhM2Yr: r(e0.euiKwhM2Yr, 1),
      dAnnualUsdPer25m3: r(dUsdPer25m3, 2),
      domainVerified: e0.setbackMwh < e0.baseMwh && e0.savedUsd > 0 && e0.paybackYr > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
