// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-234 | Lane: LANE_16_AUTO_EV_RAIL | Algorithm: ETCS_L2_FIXED_BLOCK_VS_L3_MOVING_BLOCK_DAVIS_234
// Title: #234 (SUITE-AUTO-1B-10B) — SUITE-AUTO-1B-10B ($1B-$10B Full-Vehicle OEM Digital Factory, SDV OS, ETCS Level 2/3 & High-Speed Rail Signalling)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-234",
  "safeSku": "SW-234",
  "title": "#234 (SUITE-AUTO-1B-10B) — SUITE-AUTO-1B-10B ($1B-$10B Full-Vehicle OEM Digital Factory, SDV OS, ETCS Level 2/3 & High-Speed Rail Signalling)",
  "lane": "LANE_16_AUTO_EV_RAIL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "ETCS_L2_FIXED_BLOCK_VS_L3_MOVING_BLOCK_DAVIS_234",
  "strata4": [
    "SERVICE BRAKING CURVE",
    "ETCS L2 FIXED-BLOCK HEADWAY",
    "ETCS L3 MOVING-BLOCK HEADWAY",
    "DAVIS TRACTION + BATTERY RESCUE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "packKwh",
      "label": "Battery Pack (kWh)",
      "def": 120
    },
    {
      "k": "speedKmh",
      "label": "Vehicle/Rail Speed (km/h)",
      "def": 305
    }
  ],
  "inputConstraints": [
    {
      "k": "packKwh",
      "type": "number",
      "min": 1,
      "max": 20000,
      "unit": "kWh onboard rescue battery",
      "integer": false
    },
    {
      "k": "speedKmh",
      "type": "number",
      "min": 20,
      "max": 450,
      "unit": "km/h line speed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "serviceDecelMs2",
      "label": "Service brake deceleration",
      "def": 0.7,
      "min": 0.2,
      "max": 1.5,
      "unit": "m/s2",
      "integer": false
    },
    {
      "k": "reactionS",
      "label": "Driver + system reaction",
      "def": 3,
      "min": 0,
      "max": 15,
      "unit": "s",
      "integer": false
    },
    {
      "k": "blockLengthM",
      "label": "L2 block section length",
      "def": 2500,
      "min": 300,
      "max": 10000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "trainLengthM",
      "label": "Train length",
      "def": 400,
      "min": 50,
      "max": 1000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "safetyMarginM",
      "label": "Moving-block safety margin",
      "def": 200,
      "min": 0,
      "max": 2000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "trainMassT",
      "label": "Train mass",
      "def": 425,
      "min": 50,
      "max": 3000,
      "unit": "t",
      "integer": false
    },
    {
      "k": "rescueSpeedKmh",
      "label": "Battery rescue speed",
      "def": 30,
      "min": 5,
      "max": 80,
      "unit": "km/h",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "packKwh": 120,
      "speedKmh": 305
    },
    {
      "packKwh": 162,
      "speedKmh": 244
    },
    {
      "packKwh": 84,
      "speedKmh": 450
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
    const s = v.speedKmh / 3.6;
    const brake = s * s / (2 * v.serviceDecelMs2) + s * v.reactionS;
    const blocks = Math.ceil(brake / v.blockLengthM) + 1;
    const hL2 = (blocks * v.blockLengthM + v.trainLengthM) / s;
    const hL3 = (brake + v.safetyMarginM + v.trainLengthM) / s;
    const davisKn = (kmh) => 0.0125 * v.trainMassT + 0.04 * kmh * (v.trainMassT / 425) + 0.00075 * kmh * kmh;
    const resKn = davisKn(v.speedKmh);
    const tractionMw = resKn * s / 1000;
    const rescueKw = davisKn(v.rescueSpeedKmh) * (v.rescueSpeedKmh / 3.6);
    return {
      serviceBrakingDistanceM: r(brake, 1),
      l2BlocksOccupied: blocks,
      l2HeadwayS: r(hL2, 1),
      l2CapacityTrainsPerHour: r(3600 / hL2, 2),
      l3HeadwayS: r(hL3, 1),
      l3CapacityTrainsPerHour: r(3600 / hL3, 2),
      movingBlockCapacityGainPct: r(100 * (hL2 / hL3 - 1), 2),
      davisResistanceKn: r(resKn, 3),
      tractionPowerAtSpeedMw: r(tractionMw, 4),
      batteryRescueRangeKm: r(v.packKwh / rescueKw * v.rescueSpeedKmh, 2),
      domainVerified: hL3 < hL2 && tractionMw > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
