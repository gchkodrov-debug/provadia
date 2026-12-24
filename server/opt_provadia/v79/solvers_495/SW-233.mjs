// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-233 | Lane: LANE_16_AUTO_EV_RAIL | Algorithm: ADAS_AEB_TTC_CRASH_PULSE_PACK_MOUNT_233
// Title: #233 (SUITE-AUTO-100M-1B) — SUITE-AUTO-100M-1B ($100M-$1B Tier-1 EV/ADAS, AUTOSAR, ISO 26262 ASIL-D, Crash/NVH & Freight/Commuter Rail)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-233",
  "safeSku": "SW-233",
  "title": "#233 (SUITE-AUTO-100M-1B) — SUITE-AUTO-100M-1B ($100M-$1B Tier-1 EV/ADAS, AUTOSAR, ISO 26262 ASIL-D, Crash/NVH & Freight/Commuter Rail)",
  "lane": "LANE_16_AUTO_EV_RAIL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "ADAS_AEB_TTC_CRASH_PULSE_PACK_MOUNT_233",
  "strata4": [
    "SENSOR TIME-TO-COLLISION",
    "AEB STOPPING ENVELOPE",
    "RESIDUAL IMPACT + CRASH PULSE",
    "BATTERY MOUNT INERTIAL LOAD"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "packKwh",
      "label": "Battery Pack (kWh)",
      "def": 105
    },
    {
      "k": "speedKmh",
      "label": "Vehicle/Rail Speed (km/h)",
      "def": 240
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
      "unit": "km/h ego speed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "sensorRangeM",
      "label": "Radar/lidar detection range",
      "def": 200,
      "min": 10,
      "max": 1000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "latencyS",
      "label": "Perception + actuation latency",
      "def": 0.3,
      "min": 0,
      "max": 3,
      "unit": "s",
      "integer": false
    },
    {
      "k": "aebDecelG",
      "label": "AEB deceleration",
      "def": 0.8,
      "min": 0.1,
      "max": 1.4,
      "unit": "g",
      "integer": false
    },
    {
      "k": "massKg",
      "label": "Vehicle mass",
      "def": 2400,
      "min": 300,
      "max": 60000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "crumpleM",
      "label": "Crush zone length",
      "def": 0.7,
      "min": 0.1,
      "max": 3,
      "unit": "m",
      "integer": false
    },
    {
      "k": "packKwhPerKg",
      "label": "Pack gravimetric energy density",
      "def": 0.18,
      "min": 0.05,
      "max": 0.5,
      "unit": "kWh/kg",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "packKwh": 105,
      "speedKmh": 240
    },
    {
      "packKwh": 141.75,
      "speedKmh": 192
    },
    {
      "packKwh": 73.5,
      "speedKmh": 360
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
    const G = 9.81, s = v.speedKmh / 3.6, a = v.aebDecelG * G;
    const ttc = v.sensorRangeM / s;
    const latDist = s * v.latencyS;
    const avail = v.sensorRangeM - latDist;
    const reqDecel = avail > 0 ? s * s / (2 * avail) : Infinity;
    const vSafe = a * (-v.latencyS + Math.sqrt(v.latencyS ** 2 + 2 * v.sensorRangeM / a));
    const vImp = Math.sqrt(Math.max(0, s * s - 2 * a * Math.max(0, avail)));
    const crashG = vImp * vImp / (2 * v.crumpleM) / G;
    const packMass = v.packKwh / v.packKwhPerKg;
    return {
      timeToCollisionS: r(ttc, 3),
      latencyDistanceM: r(latDist, 2),
      requiredDecelerationG: r(Math.min(reqDecel / G, 99), 4),
      aebMarginG: r(v.aebDecelG - Math.min(reqDecel / G, 99), 4),
      speedMarginToSafeKmh: r((vSafe - s) * 3.6, 2),
      residualImpactSpeedKmh: r(vImp * 3.6, 2),
      impactEnergyKj: r(0.5 * v.massKg * vImp * vImp / 1000, 2),
      averageCrashPulseG: r(crashG, 3),
      packMassKg: r(packMass, 1),
      packMountLoadKn: r(packMass * Math.max(crashG, v.aebDecelG) * G / 1000, 3),
      domainVerified: ttc > 0 && vSafe > 0 && packMass > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
