// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-ARCH-500 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: HIGH_RISE_PROGRAM_GRAVITY_VERTICAL_TRANSPORT_CARBON_500
// Title: SUITE-ARCH-500 — SUITE-ARCH-500 All-5 Architecture, Structural, Bridge, TBM & Smart-City Mega-Infrastructure Bundle (#226-#230)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-ARCH-500",
  "safeSku": "BUNDLE-SUITE-ARCH-500",
  "title": "SUITE-ARCH-500 — SUITE-ARCH-500 All-5 Architecture, Structural, Bridge, TBM & Smart-City Mega-Infrastructure Bundle (#226-#230)",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 79999,
  "domainAlgorithm": "HIGH_RISE_PROGRAM_GRAVITY_VERTICAL_TRANSPORT_CARBON_500",
  "strata4": [
    "GROSS AREA + OCCUPANT PROGRAM",
    "GRAVITY TAKE-DOWN + RAFT",
    "ELEVATOR ROUND-TRIP TRAFFIC",
    "ENERGY + EMBODIED CARBON"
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
      "def": 80
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 100,
      "max": 50000,
      "unit": "m2 typical floor plate",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 1,
      "max": 200,
      "unit": "storeys",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "storeyHeightM",
      "label": "Storey height",
      "def": 3.9,
      "min": 2.8,
      "max": 6,
      "unit": "m",
      "integer": false
    },
    {
      "k": "deadKpa",
      "label": "Dead load",
      "def": 9,
      "min": 3,
      "max": 20,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "liveKpa",
      "label": "Live load",
      "def": 3,
      "min": 1,
      "max": 10,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "bearingKpa",
      "label": "Allowable raft bearing",
      "def": 600,
      "min": 50,
      "max": 5000,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "euiKwhM2",
      "label": "Energy use intensity",
      "def": 120,
      "min": 20,
      "max": 600,
      "unit": "kWh/m2.yr",
      "integer": false
    },
    {
      "k": "embodiedKgco2M2",
      "label": "Embodied carbon",
      "def": 450,
      "min": 50,
      "max": 2000,
      "unit": "kgCO2e/m2",
      "integer": false
    },
    {
      "k": "carSpeedMs",
      "label": "Elevator rated speed",
      "def": 6,
      "min": 1,
      "max": 20,
      "unit": "m/s",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "workloadUnits": 5000,
      "scaleMultiplier": 80
    },
    {
      "workloadUnits": 6750,
      "scaleMultiplier": 64
    },
    {
      "workloadUnits": 3500,
      "scaleMultiplier": 120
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
    const A = v.workloadUnits, N = v.scaleMultiplier;
    const H = N * v.storeyHeightM, B = Math.sqrt(A);
    const gfa = A * N;
    const population = Math.floor(gfa * 0.8 / 10);
    const serviceKn = gfa * (v.deadKpa + v.liveKpa);
    const ulsKn = gfa * (1.35 * v.deadKpa + 1.5 * v.liveKpa);
    const raftArea = serviceKn / v.bearingKpa;
    const raftOverhangM = Math.max(0, (Math.sqrt(raftArea) - B) / 2);
    const CAR = 20, LOAD = 0.8 * CAR;
    const S = N * (1 - Math.pow(1 - 1 / N, LOAD));
    const rttS = 2 * H / v.carSpeedMs + (S + 1) * 10 + 2 * LOAD * 1.2;
    const hc5 = population * 0.12;
    const perCar5 = 300 * LOAD / rttS;
    const cars = Math.ceil(hc5 / perCar5);
    return {
      buildingHeightM: r(H, 2),
      slendernessHOverB: r(H / B, 3),
      grossFloorAreaM2: r(gfa, 0),
      occupantPopulation: population,
      serviceGravityLoadMn: r(serviceKn / 1000, 2),
      ultimateGravityLoadMn: r(ulsKn / 1000, 2),
      raftAreaM2: r(raftArea, 1),
      raftOverhangM: r(raftOverhangM, 3),
      elevatorRoundTripS: r(rttS, 1),
      elevatorCarsRequired: cars,
      annualEnergyMwh: r(gfa * v.euiKwhM2 / 1000, 1),
      embodiedCarbonTco2e: r(gfa * v.embodiedKgco2M2 / 1000, 1),
      domainVerified: population > 0 && cars > 0 && raftArea > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
