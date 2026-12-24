// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-05 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: TOURBILLON_ESCAPEMENT_POWER_RESERVE
// Title: SP-05 — Spatial 3D, PBR & Horology Blade #05
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-05",
  "safeSku": "SP-05",
  "title": "SP-05 — Spatial 3D, PBR & Horology Blade #05",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "TOURBILLON_ESCAPEMENT_POWER_RESERVE",
  "strata4": [
    "OSCILLATOR STIFFNESS",
    "Q-FACTOR ENERGY LOSS",
    "BARREL POWER RESERVE",
    "COSC RATE STABILITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "beatsPerHour",
      "label": "Vibrations/Hour (VPH)",
      "def": 28800
    },
    {
      "k": "balanceInertiaGmm2",
      "label": "Balance Inertia (g*mm2)",
      "def": 14.5
    }
  ],
  "inputConstraints": [
    {
      "k": "beatsPerHour",
      "type": "number",
      "min": 7200,
      "max": 72000,
      "unit": "VPH",
      "integer": true
    },
    {
      "k": "balanceInertiaGmm2",
      "type": "number",
      "min": 1,
      "max": 200,
      "unit": "g*mm^2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "amplitudeDeg",
      "label": "Balance amplitude",
      "def": 285,
      "min": 120,
      "max": 330,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "qualityFactorQ",
      "label": "Oscillator Q-factor",
      "def": 240,
      "min": 50,
      "max": 1000,
      "unit": "Q",
      "integer": false
    },
    {
      "k": "mainspringEnergyJ",
      "label": "Mainspring stored energy",
      "def": 1.35,
      "min": 0.1,
      "max": 15,
      "unit": "J",
      "integer": false
    },
    {
      "k": "gearEfficiencyPct",
      "label": "Going-train efficiency",
      "def": 62,
      "min": 20,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "tempCoeffPpmK",
      "label": "Hairspring thermal coeff",
      "def": 0.6,
      "min": -20,
      "max": 20,
      "unit": "ppm/K",
      "integer": false
    },
    {
      "k": "deltaTempK",
      "label": "Thermal excursion",
      "def": 15,
      "min": -30,
      "max": 40,
      "unit": "K",
      "integer": false
    }
  ],
  "outputUnits": {
    "frequencyHz": "Hz",
    "tickPeriodMs": "ms",
    "escapementPowerUw": "uW",
    "powerReserveHours": "h",
    "predictedRateSecDay": "s/day"
  },
  "exampleInputs": [
    {
      "beatsPerHour": 28800,
      "balanceInertiaGmm2": 14.5
    },
    {
      "beatsPerHour": 38880,
      "balanceInertiaGmm2": 11.6
    },
    {
      "beatsPerHour": 20160,
      "balanceInertiaGmm2": 21.75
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
    const calc = (vph, inertiaGmm2) => {
      const freqHz = vph / 7200;
      const omega = 2 * Math.PI * freqHz;
      const inertiaSI = inertiaGmm2 * 1e-9;
      const stiffness = inertiaSI * omega * omega;
      const ampRad = (v.amplitudeDeg * Math.PI) / 180;
      const peakAngVel = ampRad * omega;
      const peakTorqueNm = stiffness * ampRad;
      const oscEnergyJ = 0.5 * stiffness * ampRad * ampRad;
      const lossPerCycleJ = (2 * Math.PI * oscEnergyJ) / v.qualityFactorQ;
      const escPowerUw = lossPerCycleJ * freqHz * 1e6;
      const barrelPowerUw = escPowerUw / (v.gearEfficiencyPct / 100);
      const reserveHours = v.mainspringEnergyJ / (barrelPowerUw * 1e-6 * 3600);
      const qDrag = Math.PI / (v.qualityFactorQ * v.qualityFactorQ);
      const recoilErrorSecDay = qDrag * 86400 * (0.35 * (4 / freqHz)) * (inertiaGmm2 / 14.5);
      const thermalDriftSecDay = -0.5 * v.tempCoeffPpmK * v.deltaTempK * 86400 * 1e-6;
      const totalDriftSecDay = thermalDriftSecDay + recoilErrorSecDay;
      return { freqHz, stiffness, peakAngVel, peakTorqueNm, oscEnergyJ, escPowerUw, barrelPowerUw, reserveHours, totalDriftSecDay };
    };
    const m = calc(v.beatsPerHour, v.balanceInertiaGmm2);
    const mNext = calc(v.beatsPerHour + 3600, v.balanceInertiaGmm2);
    const dReservePer3600Vph = mNext.reserveHours - m.reserveHours;
    const tickPeriodMs = 3600000 / v.beatsPerHour;
    const coscUpperMarginSec = 6 - m.totalDriftSecDay;
    const balanceSpeedRpm = (m.peakAngVel * 60) / (2 * Math.PI);
    return {
      frequencyHz: r(m.freqHz, 4),
      tickPeriodMs: r(tickPeriodMs, 3),
      hairspringStiffnessNmRad: sig(m.stiffness, 5),
      peakAngularVelocityRadS: r(m.peakAngVel, 2),
      peakBalanceRpm: r(balanceSpeedRpm, 1),
      peakRestoringTorqueUNm: r(m.peakTorqueNm * 1e6, 3),
      oscillationEnergyUJ: r(m.oscEnergyJ * 1e6, 3),
      escapementPowerUw: r(m.escPowerUw, 3),
      barrelDrawUw: r(m.barrelPowerUw, 3),
      powerReserveHours: r(m.reserveHours, 2),
      predictedRateSecDay: r(m.totalDriftSecDay, 3),
      coscUpperMarginSecDay: r(coscUpperMarginSec, 3),
      dReserveHoursPer3600Vph: r(dReservePer3600Vph, 3),
      domainVerified: m.reserveHours > 0 && m.stiffness > 0 && m.freqHz >= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
