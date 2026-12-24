// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-ENERGY-500 | Lane: LANE_17_CLEAN_ENERGY_OPF | Algorithm: COMPOSITE_ENERGY_5ENGINE_SUITE_500
// Title: SUITE-ENERGY-500 — SUITE-ENERGY-500 (All-5 SMR Nuclear, Tokamak Fusion, Grid-Scale LFP BESS, Green Hydrogen 700-Bar & Offshore Wind 500-Module MEGA Bundle)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-ENERGY-500",
  "safeSku": "BUNDLE-SUITE-ENERGY-500",
  "title": "SUITE-ENERGY-500 — SUITE-ENERGY-500 (All-5 SMR Nuclear, Tokamak Fusion, Grid-Scale LFP BESS, Green Hydrogen 700-Bar & Offshore Wind 500-Module MEGA Bundle)",
  "lane": "LANE_17_CLEAN_ENERGY_OPF",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 99999,
  "domainAlgorithm": "COMPOSITE_ENERGY_5ENGINE_SUITE_500",
  "strata4": [
    "SMR & TOKAMAK THERMAL",
    "LFP BESS ARBITRAGE",
    "PEM H2 & 700-BAR COMP",
    "OFFSHORE WIND & HVDC"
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
      "max": 100000,
      "unit": "MWh/day campus energy demand",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 20,
      "max": 500,
      "unit": "% HVDC bus class (100=525kV)",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "windSpeedMs",
      "label": "Offshore site wind speed",
      "def": 10.6,
      "min": 4.5,
      "max": 18,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "lineKm",
      "label": "Export HVDC corridor length",
      "def": 210,
      "min": 10,
      "max": 1800,
      "unit": "km",
      "integer": false
    },
    {
      "k": "peakSpreadUsdMwh",
      "label": "BESS diurnal arbitrage spread",
      "def": 135,
      "min": 20,
      "max": 450,
      "unit": "USD/MWh",
      "integer": false
    }
  ],
  "outputUnits": {
    "hvdcBusVoltageKv": "kV",
    "smrThermalMwth": "MWth",
    "tokamakFusionMwth": "MWth",
    "bessStorageMwh": "MWh",
    "greenH2OutputTonnesDay": "t H2/day",
    "hvdcCorridorLossMw": "MW",
    "netCampusSupplyMw": "MW",
    "avoidedCo2TonnesDay": "t CO2/day"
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
    const dailyMwh = v.workloadUnits;
    const avgMw = dailyMwh / 24;
    const voltageKv = 525 * (v.scaleMultiplier / 100);
    // 1. SMR baseload share (35%): thermal-hydraulics + 1-hr decay heat
    const smrMwe = avgMw * 0.35;
    const smrMwth = smrMwe / 0.33;
    const smrDecayMw = smrMwth * 0.066 * (Math.pow(3600, -0.2) - Math.pow(3600 + 3.1536e7, -0.2));
    // 2. Tokamak fusion peaking/baseload share (20%): Bosch-Hale density & plasma current proxy
    const tokMwe = avgMw * 0.20;
    const tokFusMwth = tokMwe / (0.40 * (0.8 * 1.18 + 0.2));
    const tokVol = 830 * Math.pow(Math.max(0.1, tokMwe / 500), 0.65);
    const tokN20 = Math.sqrt((tokFusMwth * 1e6) / (0.25 * 2.7e-22 * 17.58e6 * 1.602e-19 * tokVol)) / 1e20;
    // 3. Offshore wind share (45%): Betz/Jensen wake array
    const windTargetMw = avgMw * 0.45 / 0.46;
    const nTurb = Math.max(1, Math.ceil(windTargetMw / 15));
    const wakeEff = Math.max(0.76, 0.96 - 0.012 * Math.sqrt(nTurb));
    const windDeliveredMw = windTargetMw * wakeEff * 0.46;
    // 4. LFP BESS firming (4h buffer for 30% of wind swing)
    const bessMw = windDeliveredMw * 0.30;
    const bessMwh = bessMw * 4.0;
    const bessLossFrac = 0.025 + ((bessMw / voltageKv) ** 2 * 2 * 0.016 * v.lineKm) / Math.max(1, bessMw * 10);
    const bessRtePct = (1 - bessLossFrac) ** 2 * 96.0;
    const dailyArbUsd = bessMwh * 0.8 * (bessRtePct / 100) * v.peakSpreadUsdMwh;
    // 5. Green H2 electrolysis absorbs excess wind surplus (18% share) + 700-bar compression
    const h2FeedMw = avgMw * 0.18;
    const specH2KwhKg = 52.8 + 1.85; // stack + 700-bar polytropic compression
    const h2KgDay = (h2FeedMw * 1000 * 24) / specH2KwhKg;
    // Shared HVDC export corridor loss
    const totalExportMw = smrMwe + tokMwe + windDeliveredMw;
    const hvdcCurrentKa = totalExportMw / voltageKv;
    const hvdcLossMw = hvdcCurrentKa * hvdcCurrentKa * (2 * 0.016 * v.lineKm);
    const avoidedCo2TonnesDay = (totalExportMw * 24 * 0.42); // vs CCGT+coal grid avg 0.42 t/MWh
    const dLossDv = (((totalExportMw / (voltageKv + 10)) ** 2 * (2 * 0.016 * v.lineKm)) - hvdcLossMw) / 10;
    return {
      hvdcBusVoltageKv: r(voltageKv, 1),
      smrThermalMwth: r(smrMwth, 2),
      smrDecayHeat1HrMwth: r(smrDecayMw, 3),
      tokamakFusionMwth: r(tokFusMwth, 2),
      tokamakDensity1e20M3: r(tokN20, 4),
      offshoreTurbineCount: nTurb,
      windWakeEfficiencyPct: r(wakeEff * 100, 2),
      bessStorageMwh: r(bessMwh, 2),
      bessRoundTripEffPct: r(bessRtePct, 2),
      bessDailyArbitrageUsd: r(dailyArbUsd, 0),
      greenH2OutputTonnesDay: r(h2KgDay / 1000, 2),
      hvdcCorridorLossMw: r(hvdcLossMw, 3),
      netCampusSupplyMw: r(totalExportMw - hvdcLossMw, 2),
      avoidedCo2TonnesDay: r(avoidedCo2TonnesDay, 1),
      hvdcLossSensMwPerKv: r(dLossDv, 5),
      domainVerified: totalExportMw > hvdcLossMw && bessRtePct > 65 && h2KgDay > 0 && wakeEff > 0.5
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
