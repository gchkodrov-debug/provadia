// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-561 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: COLDCHAIN_REEFER_VAPOR_CYCLE_561
// Title: Software #561 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-561",
  "safeSku": "OJK-INST-561",
  "title": "Software #561 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "COLDCHAIN_REEFER_VAPOR_CYCLE_561",
  "strata4": [
    "EVAP/CONDENSER TEMPS",
    "REAL COP SOLVER",
    "COMPRESSOR WORK + CO2E",
    "OJK-561 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ambientC",
      "label": "Ambient Temp (C)",
      "def": 26
    },
    {
      "k": "holdHours",
      "label": "Transit Window (hrs)",
      "def": 36
    }
  ],
  "inputConstraints": [
    {
      "k": "ambientC",
      "type": "number",
      "min": -40,
      "max": 65,
      "unit": "C",
      "integer": false
    },
    {
      "k": "holdHours",
      "type": "number",
      "min": 0.5,
      "max": 720,
      "unit": "h",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "setpointC",
      "label": "Container cargo setpoint",
      "def": 2,
      "min": -25,
      "max": 18,
      "unit": "C",
      "integer": false
    },
    {
      "k": "containerUaWPerK",
      "label": "40ft reefer UA conductance",
      "def": 28,
      "min": 4,
      "max": 120,
      "unit": "W/K",
      "integer": false
    },
    {
      "k": "compressorCapW",
      "label": "Rated cooling capacity",
      "def": 3800,
      "min": 500,
      "max": 15000,
      "unit": "W",
      "integer": false
    },
    {
      "k": "fanInternalW",
      "label": "Evaporator fan parasitic heat",
      "def": 260,
      "min": 20,
      "max": 1500,
      "unit": "W",
      "integer": false
    },
    {
      "k": "etaSecondLaw",
      "label": "Second-law compressor efficiency",
      "def": 0.42,
      "min": 0.15,
      "max": 0.72,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "elecRateUsdKwh",
      "label": "Electricity tariff",
      "def": 0.18,
      "min": 0.04,
      "max": 0.85,
      "unit": "USD/kWh",
      "integer": false
    },
    {
      "k": "gridCo2KgPerKwh",
      "label": "Grid emission factor",
      "def": 0.41,
      "min": 0.02,
      "max": 1.2,
      "unit": "kg/kWh",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalCoolingLoadW": "W",
    "compressorPowerW": "W",
    "totalElectricityKwh": "kWh",
    "scope2EmissionsKgCo2e": "kgCO2e",
    "energyCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "ambientC": 26,
      "holdHours": 36
    },
    {
      "ambientC": 35.1,
      "holdHours": 28.8
    },
    {
      "ambientC": 18.2,
      "holdHours": 54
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
    const solveReefer = (tAmbC, hrs) => {
      const tEvapK = v.setpointC - 7 + 273.15;
      const tCondK = Math.max(v.setpointC + 8, tAmbC + 10) + 273.15;
      const carnotCop = tEvapK / Math.max(2, tCondK - tEvapK);
      const actualCop = Math.max(0.6, carnotCop * v.etaSecondLaw);
      const wallHeatW = Math.max(0, (tAmbC - v.setpointC) * v.containerUaWPerK);
      const totalCoolLoadW = wallHeatW + v.fanInternalW;
      const dutyRatio = Math.min(1, totalCoolLoadW / v.compressorCapW);
      const compElecW = totalCoolLoadW / actualCop;
      const totalElecW = compElecW + v.fanInternalW;
      const energyKwh = (totalElecW * hrs) / 1000;
      const condenserRejectKw = (totalCoolLoadW + compElecW) / 1000;
      return { carnotCop, actualCop, wallHeatW, totalCoolLoadW, dutyRatio, compElecW, energyKwh, condenserRejectKw };
    };
    const rf = solveReefer(v.ambientC, v.holdHours);
    const rfHot = solveReefer(v.ambientC + 1, v.holdHours);
    const dieselLiters = rf.energyKwh / 3.15;
    const co2eKg = rf.energyKwh * v.gridCo2KgPerKwh;
    const costUsd = rf.energyKwh * v.elecRateUsdKwh;
    return {
      carnotCop: r(rf.carnotCop, 3),
      actualSystemCop: r(rf.actualCop, 3),
      totalCoolingLoadW: r(rf.totalCoolLoadW, 2),
      compressorPowerW: r(rf.compElecW, 2),
      condenserRejectionKw: r(rf.condenserRejectKw, 3),
      compressorDutyCyclePct: r(rf.dutyRatio * 100, 2),
      totalElectricityKwh: r(rf.energyKwh, 3),
      dieselEquivalentL: r(dieselLiters, 3),
      scope2EmissionsKgCo2e: r(co2eKg, 3),
      energyCostUsd: r(costUsd, 3),
      copSensPerAmbientC: r(rfHot.actualCop - rf.actualCop, 4),
      energySensKwhPerAmbientC: r(rfHot.energyKwh - rf.energyKwh, 4),
      domainVerified: rf.actualCop > 0 && rf.actualCop <= rf.carnotCop && rf.energyKwh > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
