// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-232 | Lane: LANE_16_AUTO_EV_RAIL | Algorithm: BRAKING_WEIGHT_TRANSFER_DISC_THERMAL_REGEN_232
// Title: #232 (SUITE-AUTO-10M-100M) — SUITE-AUTO-10M-100M ($10M-$100M Tier-2 Chassis, Suspension, Brake Dynamics, Powertrain & Regional Track Maintenance)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-232",
  "safeSku": "SW-232",
  "title": "#232 (SUITE-AUTO-10M-100M) — SUITE-AUTO-10M-100M ($10M-$100M Tier-2 Chassis, Suspension, Brake Dynamics, Powertrain & Regional Track Maintenance)",
  "lane": "LANE_16_AUTO_EV_RAIL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "BRAKING_WEIGHT_TRANSFER_DISC_THERMAL_REGEN_232",
  "strata4": [
    "REACTION + FRICTION STOP",
    "DYNAMIC AXLE WEIGHT TRANSFER",
    "DISC THERMAL RISE",
    "REGEN CAPTURE INTO PACK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "packKwh",
      "label": "Battery Pack (kWh)",
      "def": 90
    },
    {
      "k": "speedKmh",
      "label": "Vehicle/Rail Speed (km/h)",
      "def": 175
    }
  ],
  "inputConstraints": [
    {
      "k": "packKwh",
      "type": "number",
      "min": 1,
      "max": 1000,
      "unit": "kWh pack",
      "integer": false
    },
    {
      "k": "speedKmh",
      "type": "number",
      "min": 5,
      "max": 400,
      "unit": "km/h initial speed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "massKg",
      "label": "Vehicle mass",
      "def": 2300,
      "min": 300,
      "max": 60000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "mu",
      "label": "Tyre-road friction",
      "def": 0.9,
      "min": 0.05,
      "max": 1.5,
      "unit": "-",
      "integer": false
    },
    {
      "k": "reactionS",
      "label": "Driver/system reaction time",
      "def": 1,
      "min": 0,
      "max": 3,
      "unit": "s",
      "integer": false
    },
    {
      "k": "cgHeightM",
      "label": "Centre of gravity height",
      "def": 0.55,
      "min": 0.2,
      "max": 3,
      "unit": "m",
      "integer": false
    },
    {
      "k": "wheelbaseM",
      "label": "Wheelbase",
      "def": 2.9,
      "min": 1.5,
      "max": 8,
      "unit": "m",
      "integer": false
    },
    {
      "k": "frontStaticPct",
      "label": "Static front axle share",
      "def": 52,
      "min": 30,
      "max": 70,
      "unit": "%",
      "integer": false
    },
    {
      "k": "regenMaxKw",
      "label": "Regen power limit",
      "def": 250,
      "min": 0,
      "max": 2000,
      "unit": "kW",
      "integer": false
    },
    {
      "k": "discMassKg",
      "label": "Mass per front disc",
      "def": 8,
      "min": 1,
      "max": 60,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "cdA",
      "label": "Drag area Cd*A",
      "def": 0.67,
      "min": 0.1,
      "max": 10,
      "unit": "m2",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "packKwh": 90,
      "speedKmh": 175
    },
    {
      "packKwh": 121.5,
      "speedKmh": 140
    },
    {
      "packKwh": 63,
      "speedKmh": 262.5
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
    const G = 9.81, s = v.speedKmh / 3.6;
    const k = 0.5 * 1.2 * v.cdA / v.massKg;
    const a0 = v.mu * G + k * s * s;
    const a = a0;
    const brakeDist = Math.log(1 + k * s * s / (v.mu * G)) / (2 * k), reactDist = s * v.reactionS;
    const dW = v.massKg * a * v.cgHeightM / v.wheelbaseM;
    const Wf = v.massKg * G * v.frontStaticPct / 100 + dW, Wr = v.massKg * G - Wf;
    const KEkJ = 0.5 * v.massKg * s * s / 1000;
    const frontShare = Wf / (v.massKg * G);
    const peakBrakeKw = v.massKg * a * s / 1000;
    const regenFrac = Math.min(1, v.regenMaxKw / peakBrakeKw);
    const tStop = Math.atan(s * Math.sqrt(k / (v.mu * G))) / Math.sqrt(k * v.mu * G);
    let regenKj = 0;
    for (let i = 0; i < 200; i++) { const vi = s * (1 - (i + 0.5) / 200); const pk = v.massKg * v.mu * G * vi / 1000; regenKj += Math.min(pk, v.regenMaxKw) * (tStop / 200) * 0.9; }
    const discDt = (KEkJ * 1000 - regenKj * 1000) * frontShare / (2 * v.discMassKg * 460);
    return {
      reactionDistanceM: r(reactDist, 2),
      brakingDistanceM: r(brakeDist, 2),
      totalStoppingDistanceM: r(reactDist + brakeDist, 2),
      timeToStopS: r(tStop + v.reactionS, 3),
      onsetDecelerationG: r(a0 / G, 5),
      weightTransferKn: r(dW / 1000, 4),
      frontAxleDynamicKn: r(Wf / 1000, 4),
      rearAxleDynamicKn: r(Wr / 1000, 4),
      idealFrontBrakeBiasPct: r(100 * frontShare, 4),
      kineticEnergyKj: r(KEkJ, 1),
      peakBrakingPowerKw: r(peakBrakeKw, 1),
      regenPowerCoveragePct: r(100 * regenFrac, 2),
      regenRecoveredKwh: r(regenKj / 3600, 5),
      socGainPct: r(100 * regenKj / 3600 / v.packKwh, 5),
      frontDiscTempRiseC: r(discDt, 2),
      domainVerified: Wr > 0 && brakeDist > 0 && regenKj <= KEkJ
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
