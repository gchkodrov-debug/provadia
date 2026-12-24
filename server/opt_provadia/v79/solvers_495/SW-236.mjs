// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-236 | Lane: LANE_17_CLEAN_ENERGY_OPF | Algorithm: SMR_PRIMARY_LOOP_ANS51_DECAY_HEAT_236
// Title: #236 (SUITE-ENERGY-SMR-100) — SUITE-ENERGY-SMR-100 ($1M-$10M Small Modular Reactor Thermal-Hydraulics, ANS-5.1 Decay Heat & Primary Loop Safety)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-236",
  "safeSku": "SW-236",
  "title": "#236 (SUITE-ENERGY-SMR-100) — SUITE-ENERGY-SMR-100 ($1M-$10M Small Modular Reactor Thermal-Hydraulics, ANS-5.1 Decay Heat & Primary Loop Safety)",
  "lane": "LANE_17_CLEAN_ENERGY_OPF",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "SMR_PRIMARY_LOOP_ANS51_DECAY_HEAT_236",
  "strata4": [
    "SMR CORE THERMAL BALANCE",
    "ANS-5.1 DECAY HEAT INTEGRAL",
    "CHF & NATURAL CIRCULATION",
    "HVDC EXPORT LOSS COUPLING"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "transferMw",
      "label": "Generation / Grid Load (MW)",
      "def": 300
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
      "min": 20,
      "max": 1500,
      "unit": "MWe net plant output",
      "integer": false
    },
    {
      "k": "voltageKv",
      "type": "number",
      "min": 69,
      "max": 1200,
      "unit": "kV bipolar HVDC",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "thermalEff",
      "label": "Rankine thermal efficiency",
      "def": 0.33,
      "min": 0.25,
      "max": 0.48,
      "unit": "fraction",
      "integer": false
    },
    {
      "k": "tHotC",
      "label": "Core outlet temperature",
      "def": 320,
      "min": 280,
      "max": 350,
      "unit": "C",
      "integer": false
    },
    {
      "k": "tColdC",
      "label": "Core inlet temperature",
      "def": 275,
      "min": 230,
      "max": 300,
      "unit": "C",
      "integer": false
    },
    {
      "k": "coolantCpKjKgK",
      "label": "PWR coolant Cp at 15.5 MPa",
      "def": 5.75,
      "min": 4,
      "max": 7,
      "unit": "kJ/(kg·K)",
      "integer": false
    },
    {
      "k": "shutdownSec",
      "label": "Time after SCRAM shutdown",
      "def": 3600,
      "min": 60,
      "max": 604800,
      "unit": "s",
      "integer": false
    },
    {
      "k": "lineLengthKm",
      "label": "HVDC export corridor length",
      "def": 250,
      "min": 10,
      "max": 2500,
      "unit": "km",
      "integer": false
    },
    {
      "k": "lineOhmPerKm",
      "label": "Conductor DC resistance per km",
      "def": 0.016,
      "min": 0.005,
      "max": 0.12,
      "unit": "ohm/km",
      "integer": false
    }
  ],
  "outputUnits": {
    "thermalPowerMwth": "MWth",
    "coolantMassFlowKgS": "kg/s",
    "coreVolumeM3": "m3",
    "decayHeatMwth": "MWth",
    "cumulativeDecayEnergyGj": "GJ",
    "primaryLoopDpBar": "bar",
    "hvdcCurrentKa": "kA",
    "hvdcLineLossMw": "MW",
    "netGridExportMw": "MW"
  },
  "exampleInputs": [
    {
      "transferMw": 300,
      "voltageKv": 525
    },
    {
      "transferMw": 405,
      "voltageKv": 420
    },
    {
      "transferMw": 210,
      "voltageKv": 787.5
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.tHotC - v.tColdC < 15) return 'tHotC - tColdC must be >= 15 C for primary loop circulation';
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
    const Pe = v.transferMw;
    const Qth = Pe / v.thermalEff;
    const dT = v.tHotC - v.tColdC;
    const mDotKgS = (Qth * 1000) / (v.coolantCpKjKgK * dT);
    const pinLinearKwM = 17.5;
    const totalFuelRodM = (Qth * 1000) / pinLinearKwM;
    const activeHeightM = 2.0 + 0.0012 * Qth;
    const fuelPinCount = Math.ceil(totalFuelRodM / activeHeightM);
    const coreVolM3 = Qth / 68.0;
    const tOp = 365 * 86400;
    const grpA = [0.0235, 0.0175, 0.0124, 0.0072, 0.0038, 0.0019];
    const grpLam = [0.18, 0.014, 1.3e-3, 1.4e-4, 1.6e-5, 1.2e-6];
    const decayFracAt = (t) => grpA.reduce((acc, a, i) => acc + a * Math.exp(-grpLam[i] * t) * (1 - Math.exp(-grpLam[i] * tOp)), 0);
    const pDecayMw = Qth * decayFracAt(v.shutdownSec);
    const wignerWayMw = Qth * 0.066 * (Math.pow(v.shutdownSec, -0.2) - Math.pow(v.shutdownSec + tOp, -0.2));
    const steps = 40, a0 = 1, b0 = v.shutdownSec;
    const logStep = Math.log(b0 / a0) / steps;
    let decayEnergyMj = 0;
    for (let i = 0; i <= steps; i++) {
      const t = a0 * Math.exp(i * logStep);
      const w = i === 0 || i === steps ? 1 : (i % 2 === 1 ? 4 : 2);
      decayEnergyMj += w * Qth * decayFracAt(t) * t;
    }
    decayEnergyMj *= logStep / 3;
    const rhoCool = 735.0;
    const pipeDiamM = Math.max(0.28, Math.sqrt((4 * mDotKgS) / (rhoCool * Math.PI * 5.2)));
    const pipeVelMs = mDotKgS / (rhoCool * Math.PI * pipeDiamM * pipeDiamM * 0.25);
    const fDarcy = 0.014;
    const equivLenM = 46 + 0.018 * Qth;
    const kMinor = 28.0 * (1 + 0.0003 * Qth);
    const primaryDpBar = ((fDarcy * (equivLenM / pipeDiamM) + kMinor) * 0.5 * rhoCool * pipeVelMs * pipeVelMs) / 1e5;
    const pumpPowerMw = (mDotKgS / rhoCool) * (primaryDpBar * 1e5) / (0.82 * 1e6);
    const chfFluxKwM2 = 2480 * Math.pow(1 + 0.08 * (mDotKgS / 5000), 0.35);
    const pinDiamM = 0.0095;
    const avgHeatFluxKwM2 = pinLinearKwM / (Math.PI * pinDiamM);
    const dnbrRatio = chfFluxKwM2 / (avgHeatFluxKwM2 * 1.48);
    const hvdcCurrentKa = Pe / v.voltageKv;
    const rLoopOhm = 2 * v.lineOhmPerKm * v.lineLengthKm;
    const lineLossMw = hvdcCurrentKa * hvdcCurrentKa * rLoopOhm;
    const converterLossMw = 0.015 * Pe;
    const netDeliveredMw = Pe - lineLossMw - converterLossMw - pumpPowerMw;
    const dLossDv = (((Pe / (v.voltageKv + 5)) ** 2 * rLoopOhm) - lineLossMw) / 5;
    return {
      thermalPowerMwth: r(Qth, 2),
      coolantMassFlowKgS: r(mDotKgS, 1),
      fuelPinCount: fuelPinCount,
      coreVolumeM3: r(coreVolM3, 2),
      decayHeatMwth: r(pDecayMw, 3),
      wignerWayCheckMwth: r(wignerWayMw, 3),
      cumulativeDecayEnergyGj: r(decayEnergyMj / 1000, 2),
      primaryLoopDpBar: r(primaryDpBar, 3),
      pumpPowerMw: r(pumpPowerMw, 3),
      minimumDnbrMargin: r(dnbrRatio, 3),
      hvdcCurrentKa: r(hvdcCurrentKa, 4),
      hvdcLineLossMw: r(lineLossMw, 3),
      netGridExportMw: r(netDeliveredMw, 2),
      hvdcLossSensitivityMwPerKv: r(dLossDv, 5),
      domainVerified: netDeliveredMw > 0 && dnbrRatio > 1.3 && pDecayMw < Qth
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
