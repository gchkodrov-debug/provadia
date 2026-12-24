// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-239 | Lane: LANE_17_CLEAN_ENERGY_OPF | Algorithm: PEM_ELECTROLYZER_FARADAY_700BAR_H2_239
// Title: #239 (SUITE-ENERGY-H2-100) — SUITE-ENERGY-H2-100 ($1B-$10B Green Hydrogen PEM/Alkaline Electrolyzer Faraday Stack & 700-Bar Polytropic Compression)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-239",
  "safeSku": "SW-239",
  "title": "#239 (SUITE-ENERGY-H2-100) — SUITE-ENERGY-H2-100 ($1B-$10B Green Hydrogen PEM/Alkaline Electrolyzer Faraday Stack & 700-Bar Polytropic Compression)",
  "lane": "LANE_17_CLEAN_ENERGY_OPF",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "PEM_ELECTROLYZER_FARADAY_700BAR_H2_239",
  "strata4": [
    "HVDC RECTIFIER FEED",
    "NERNST & OVERPOTENTIAL",
    "FARADAY H2 & WATER STOICH",
    "700-BAR ABEL-NOBLE COMPRESSOR"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "transferMw",
      "label": "Generation / Grid Load (MW)",
      "def": 1140
    },
    {
      "k": "voltageKv",
      "label": "HVDC Voltage (kV)",
      "def": 525
    }
  ],
  "inputConstraints": [
    {
      "k": "transferMw",
      "type": "number",
      "min": 50,
      "max": 4000,
      "unit": "MW electrolyzer plant input",
      "integer": false
    },
    {
      "k": "voltageKv",
      "type": "number",
      "min": 69,
      "max": 1200,
      "unit": "kV HVDC feed voltage",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "stackTempC",
      "label": "PEM stack temperature",
      "def": 70,
      "min": 45,
      "max": 90,
      "unit": "C",
      "integer": false
    },
    {
      "k": "stackBar",
      "label": "Electrolyzer cathode pressure",
      "def": 30,
      "min": 5,
      "max": 80,
      "unit": "bar",
      "integer": false
    },
    {
      "k": "targetBar",
      "label": "Storage delivery pressure",
      "def": 700,
      "min": 150,
      "max": 900,
      "unit": "bar",
      "integer": false
    },
    {
      "k": "currentDensAcm2",
      "label": "Stack operating current density",
      "def": 1.8,
      "min": 0.4,
      "max": 3.5,
      "unit": "A/cm2",
      "integer": false
    },
    {
      "k": "compStages",
      "label": "Intercooled compression stages",
      "def": 3,
      "min": 2,
      "max": 5,
      "unit": "stages",
      "integer": true
    },
    {
      "k": "lineKm",
      "label": "HVDC feed length",
      "def": 220,
      "min": 5,
      "max": 2000,
      "unit": "km",
      "integer": false
    }
  ],
  "outputUnits": {
    "hvdcLossMw": "MW",
    "operatingCellVoltageV": "V",
    "activeMembraneAreaM2": "m2",
    "hydrogenOutputKgHr": "kg/h",
    "specificEnergyKwhKg": "kWh/kg",
    "plantLhvEfficiencyPct": "%"
  },
  "exampleInputs": [
    {
      "transferMw": 1140,
      "voltageKv": 525
    },
    {
      "transferMw": 1539,
      "voltageKv": 420
    },
    {
      "transferMw": 798,
      "voltageKv": 787.5
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.targetBar <= v.stackBar) return 'targetBar must exceed stackBar';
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
    const P = v.transferMw;
    const F = 96485.3321, R = 8.314462618;
    const T = v.stackTempC + 273.15;
    const iKa = P / v.voltageKv;
    const rLoopOhm = 2 * 0.016 * v.lineKm;
    const hvdcLossMw = iKa * iKa * rLoopOhm;
    const pBusMw = P - hvdcLossMw;
    const rectEff = 0.968 - 0.003 * (P / 2500);
    const e0 = 1.229 - 0.000846 * (T - 298.15);
    const eNernst = e0 + (R * T / (2 * F)) * Math.log(v.stackBar / 1.01325);
    const j = v.currentDensAcm2 * (0.94 + 0.06 * Math.min(2.5, P / 1140));
    const vAct = (R * T / (0.5 * 2 * F)) * Math.asinh(j / (2 * 1e-4));
    const sigmaMem = (0.005139 * 14 - 0.00326) * Math.exp(1268 * (1 / 303 - 1 / T));
    const vOhm = j * (0.0127 / sigmaMem + 0.045);
    const vConc = j < 4.94 ? -(R * T / (2 * F)) * Math.log(1 - j / 5.2) : 0.35;
    const vCell = eNernst + vAct + vOhm + vConc;
    const vTn = 1.4813;
    const polyN = 1.32, compIsenEff = 0.78;
    const Zavg = 1 + (1.484e-5 * ((v.stackBar + v.targetBar) * 0.5 * 1e5)) / (R * T);
    const stageRatio = Math.pow(v.targetBar / v.stackBar, 1 / v.compStages);
    const specCompKjKg = (v.compStages * (polyN / (polyN - 1)) * (R / 2.01588e-3) * T * Zavg * (Math.pow(stageRatio, (polyN - 1) / polyN) - 1)) / (1000 * compIsenEff);
    const faradayEff = 0.988 - 0.002 / Math.max(0.2, j);
    const specStackKwhKg = (vCell * 2 * F) / (2.01588e-3 * faradayEff * 3.6e6);
    const specTotalKwhKg = specStackKwhKg / rectEff + specCompKjKg / 3600;
    const h2KgHr = (pBusMw * 1000) / specTotalKwhKg;
    const h2TonnesDay = (h2KgHr * 24) / 1000;
    const o2TonnesDay = h2TonnesDay * (15.999 / 2.01588);
    const pStackMw = (h2KgHr * specStackKwhKg) / 1000;
    const pCompMw = (h2KgHr * specCompKjKg) / 3.6e6;
    const totalStackCurrentMegaA = (pStackMw * 1e6) / vCell / 1e6;
    const activeMembraneAreaM2 = ((pStackMw * 1e6) / vCell) / (j * 1e4);
    const wasteHeatMw = pStackMw * Math.max(0, (vCell - vTn) / vCell);
    const waterKgHr = h2KgHr * (18.01528 / 2.01588);
    const lhvEffPct = (33.33 / (P * 1000 / h2KgHr)) * 100;
    const dH2dV = ((((P - (P / (v.voltageKv + 10)) ** 2 * rLoopOhm) * 1000) / specTotalKwhKg) - h2KgHr) / 10;
    return {
      hvdcLossMw: r(hvdcLossMw, 3),
      operatingCellVoltageV: r(vCell, 4),
      faradayEfficiencyPct: r(faradayEff * 100, 3),
      activeMembraneAreaM2: r(activeMembraneAreaM2, 2),
      totalStackCurrentMegaA: r(totalStackCurrentMegaA, 2),
      compressionPowerMw: r(pCompMw, 3),
      stackHeatRejectionMw: r(wasteHeatMw, 2),
      hydrogenOutputKgHr: r(h2KgHr, 1),
      hydrogenOutputTonnesDay: r(h2TonnesDay, 2),
      oxygenCoProductTonnesDay: r(o2TonnesDay, 1),
      ultrapureWaterM3Hr: r(waterKgHr / 1000, 2),
      specificEnergyKwhKg: r(specTotalKwhKg, 3),
      plantLhvEfficiencyPct: r(lhvEffPct, 2),
      h2SensitivityKgHrPerKv: r(dH2dV, 3),
      domainVerified: pBusMw > 0 && h2KgHr > 0 && lhvEffPct > 35 && lhvEffPct < 85 && Zavg > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
