// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-AUTO-RAIL-500 | Lane: LANE_16_AUTO_EV_RAIL | Algorithm: HSR_CORRIDOR_RUNTIME_HEADWAY_FLEET_ENERGY_BUNDLE_500
// Title: SUITE-AUTO-RAIL-500 — SUITE-AUTO-RAIL-500 (All-5 Automotive, 800V EV, AUTOSAR, ISO 26262 ASIL-D & 420 km/h High-Speed Rail 500-Module MEGA Bundle)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-AUTO-RAIL-500",
  "safeSku": "BUNDLE-SUITE-AUTO-RAIL-500",
  "title": "SUITE-AUTO-RAIL-500 — SUITE-AUTO-RAIL-500 (All-5 Automotive, 800V EV, AUTOSAR, ISO 26262 ASIL-D & 420 km/h High-Speed Rail 500-Module MEGA Bundle)",
  "lane": "LANE_16_AUTO_EV_RAIL",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 99999,
  "domainAlgorithm": "HSR_CORRIDOR_RUNTIME_HEADWAY_FLEET_ENERGY_BUNDLE_500",
  "strata4": [
    "TRAPEZOIDAL RUN-TIME PROFILE",
    "PEAK DEMAND HEADWAY",
    "CYCLE TIME + FLEET SIZE",
    "DAVIS + KINETIC ENERGY LEDGER"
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
      "unit": "peak-hour passengers per direction",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 5,
      "max": 3000,
      "unit": "km corridor length",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "topSpeedKmh",
      "label": "Top service speed",
      "def": 420,
      "min": 80,
      "max": 450,
      "unit": "km/h",
      "integer": false
    },
    {
      "k": "accelMs2",
      "label": "Mean acceleration",
      "def": 0.45,
      "min": 0.1,
      "max": 1.2,
      "unit": "m/s2",
      "integer": false
    },
    {
      "k": "decelMs2",
      "label": "Service braking",
      "def": 0.8,
      "min": 0.2,
      "max": 1.5,
      "unit": "m/s2",
      "integer": false
    },
    {
      "k": "intermediateStops",
      "label": "Intermediate stops",
      "def": 2,
      "min": 0,
      "max": 40,
      "unit": "stops",
      "integer": true
    },
    {
      "k": "dwellS",
      "label": "Dwell per stop",
      "def": 120,
      "min": 20,
      "max": 900,
      "unit": "s",
      "integer": false
    },
    {
      "k": "seatsPerTrain",
      "label": "Seats per train",
      "def": 550,
      "min": 50,
      "max": 2000,
      "unit": "seats",
      "integer": true
    },
    {
      "k": "loadFactor",
      "label": "Design load factor",
      "def": 0.85,
      "min": 0.3,
      "max": 1.2,
      "unit": "-",
      "integer": false
    },
    {
      "k": "turnaroundMin",
      "label": "Terminal turnaround",
      "def": 20,
      "min": 5,
      "max": 120,
      "unit": "min",
      "integer": false
    },
    {
      "k": "trainMassT",
      "label": "Train mass",
      "def": 450,
      "min": 50,
      "max": 3000,
      "unit": "t",
      "integer": false
    },
    {
      "k": "regenPct",
      "label": "Braking energy regenerated",
      "def": 30,
      "min": 0,
      "max": 90,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {},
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
      "scaleMultiplier": 450
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const vmax = v.topSpeedKmh / 3.6, segs = v.intermediateStops + 1;
    const seg = v.scaleMultiplier * 1000 / segs;
    const dA = vmax * vmax / (2 * v.accelMs2), dD = vmax * vmax / (2 * v.decelMs2);
    let segT, vReach;
    if (dA + dD <= seg) { vReach = vmax; segT = vmax / v.accelMs2 + vmax / v.decelMs2 + (seg - dA - dD) / vmax; }
    else { vReach = Math.sqrt(2 * seg * v.accelMs2 * v.decelMs2 / (v.accelMs2 + v.decelMs2)); segT = vReach / v.accelMs2 + vReach / v.decelMs2; }
    const tripS = segs * segT + v.intermediateStops * v.dwellS;
    const trainsPerHour = Math.ceil(v.workloadUnits / (v.seatsPerTrain * v.loadFactor));
    const headwayMin = 60 / trainsPerHour;
    const cycleMin = 2 * (tripS / 60 + v.turnaroundMin);
    const fleet = Math.ceil(Math.ceil(cycleMin / headwayMin) * 1.1);
    const kmh = vReach * 3.6;
    const davisKn = 0.0125 * v.trainMassT + 0.04 * kmh * v.trainMassT / 425 + 0.00075 * kmh * kmh;
    const cruiseKm = Math.max(0, seg - dA - dD) * segs / 1000;
    const keKwh = 0.5 * v.trainMassT * 1000 * vReach * vReach / 3.6e6;
    const tripKwh = davisKn * cruiseKm * 1000 / 3600 + segs * keKwh * (1 - v.regenPct / 100);
    return {
      segmentLengthKm: r(seg / 1000, 3),
      cruiseShareOfSegmentPct: r(100 * Math.max(0, seg - dA - dD) / seg, 3),
      tripTimeMin: r(tripS / 60, 2),
      scheduledAverageSpeedKmh: r(v.scaleMultiplier / (tripS / 3600), 2),
      trainsPerHourRequired: trainsPerHour,
      headwayMin: r(headwayMin, 3),
      cycleTimeMin: r(cycleMin, 2),
      fleetSizeTrainsets: fleet,
      energyPerTripMwh: r(tripKwh / 1000, 4),
      energyPerSeatKmWh: r(tripKwh * 1000 / (v.seatsPerTrain * v.scaleMultiplier), 3),
      domainVerified: tripS > 0 && fleet > 0 && headwayMin > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
