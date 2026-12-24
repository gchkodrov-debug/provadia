// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-AERO-400 | Lane: LANE_14_AEROSPACE_ORBITAL | Algorithm: WALKER_CONSTELLATION_COVERAGE_DEORBIT_BUNDLE_400
// Title: SUITE-AERO-400 — SUITE-AERO-400 ($100M-$1T All-4 Aerospace, Propulsion, Avionics & Cislunar MEGA Bundle)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-AERO-400",
  "safeSku": "BUNDLE-SUITE-AERO-400",
  "title": "SUITE-AERO-400 — SUITE-AERO-400 ($100M-$1T All-4 Aerospace, Propulsion, Avionics & Cislunar MEGA Bundle)",
  "lane": "LANE_14_AEROSPACE_ORBITAL",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 99999,
  "domainAlgorithm": "WALKER_CONSTELLATION_COVERAGE_DEORBIT_BUNDLE_400",
  "strata4": [
    "CONSTELLATION MASS SPLIT",
    "WALKER-DELTA GEOMETRY",
    "COVERAGE + CROSSLINK",
    "LAUNCH MANIFEST + DEORBIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 4000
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
      "min": 1,
      "max": 10000000,
      "unit": "kg total constellation launch mass",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "satellites in constellation",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "altitudeKm",
      "label": "Shell altitude",
      "def": 550,
      "min": 200,
      "max": 36000,
      "unit": "km",
      "integer": false
    },
    {
      "k": "minElevationDeg",
      "label": "Minimum user elevation",
      "def": 25,
      "min": 0,
      "max": 80,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "rideshareSlotKg",
      "label": "Launch slot capacity",
      "def": 830,
      "min": 10,
      "max": 30000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "deorbitIspSec",
      "label": "Deorbit thruster Isp",
      "def": 220,
      "min": 50,
      "max": 3000,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "workloadUnits": 4000,
      "scaleMultiplier": 100
    },
    {
      "workloadUnits": 5400,
      "scaleMultiplier": 64
    },
    {
      "workloadUnits": 2800,
      "scaleMultiplier": 150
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
    const MU = 3.986004418e14, RE = 6378137, G0 = 9.80665;
    const N = v.scaleMultiplier, perSatKg = v.workloadUnits / N;
    const rs = RE + v.altitudeKm * 1000;
    const periodS = 2 * Math.PI * Math.sqrt(rs ** 3 / MU);
    const planes = Math.max(1, Math.round(Math.sqrt(N)));
    const perPlane = Math.ceil(N / planes);
    const eps = v.minElevationDeg * Math.PI / 180;
    const lam = Math.acos(RE * Math.cos(eps) / rs) - eps;
    const capFrac = (1 - Math.cos(lam)) / 2;
    const crosslinkKm = 2 * (rs / 1000) * Math.sin(Math.PI / perPlane);
    const rp = RE + 50000, aD = (rs + rp) / 2;
    const dvDeorbit = Math.sqrt(MU / rs) - Math.sqrt(MU * (2 / rs - 1 / aD));
    const propPerSat = perSatKg * (1 - Math.exp(-dvDeorbit / (v.deorbitIspSec * G0)));
    const satsPerLaunch = Math.max(1, Math.floor(v.rideshareSlotKg / perSatKg));
    return {
      massPerSatelliteKg: r(perSatKg, 3),
      walkerPlanes: planes,
      satellitesPerPlane: perPlane,
      intraPlaneSpacingDeg: r(360 / perPlane, 4),
      coverageMultiplicity: r(N * capFrac, 4),
      planeRevisitMin: r(periodS / 60 / perPlane, 3),
      crosslinkRangeKm: r(crosslinkKm, 2),
      launchesRequired: Math.ceil(N / satsPerLaunch),
      deorbitPropellantPerSatKg: r(propPerSat, 5),
      fleetDeorbitPropellantKg: r(propPerSat * N, 3),
      domainVerified: lam > 0 && perSatKg > 0 && crosslinkKm > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
