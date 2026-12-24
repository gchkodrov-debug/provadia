// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-223 | Lane: LANE_14_AEROSPACE_ORBITAL | Algorithm: HOHMANN_VS_BIELLIPTIC_EDELBAUM_FINITE_BURN_223
// Title: #223 (SUITE-AERO-1B-10B) — SUITE-AERO-1B-10B ($1B-$10B Propulsion & Multiphysics Twins)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-223",
  "safeSku": "SW-223",
  "title": "#223 (SUITE-AERO-1B-10B) — SUITE-AERO-1B-10B ($1B-$10B Propulsion & Multiphysics Twins)",
  "lane": "LANE_14_AEROSPACE_ORBITAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "HOHMANN_VS_BIELLIPTIC_EDELBAUM_FINITE_BURN_223",
  "strata4": [
    "IMPULSIVE HOHMANN BASELINE",
    "BI-ELLIPTIC 3-BURN TRADE",
    "EDELBAUM LOW-THRUST SPIRAL",
    "FINITE-BURN DURATION LEDGER"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "orbit1Km",
      "label": "Initial Orbit (km)",
      "def": 300
    },
    {
      "k": "orbit2Km",
      "label": "Target Orbit (km)",
      "def": 1050
    }
  ],
  "inputConstraints": [
    {
      "k": "orbit1Km",
      "type": "number",
      "min": 160,
      "max": 35786,
      "unit": "km altitude",
      "integer": false
    },
    {
      "k": "orbit2Km",
      "type": "number",
      "min": 160,
      "max": 400000,
      "unit": "km altitude",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "thrustN",
      "label": "Engine thrust",
      "def": 400,
      "min": 0.001,
      "max": 10000000,
      "unit": "N",
      "integer": false
    },
    {
      "k": "ispSec",
      "label": "Specific impulse",
      "def": 320,
      "min": 50,
      "max": 10000,
      "unit": "s",
      "integer": false
    },
    {
      "k": "wetMassKg",
      "label": "Initial wet mass",
      "def": 1500,
      "min": 1,
      "max": 1000000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "biEllipticApoFactor",
      "label": "Bi-elliptic intermediate apoapsis / target radius",
      "def": 3,
      "min": 1.01,
      "max": 100,
      "unit": "x r2",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "orbit1Km": 300,
      "orbit2Km": 1050
    },
    {
      "orbit1Km": 405,
      "orbit2Km": 840
    },
    {
      "orbit1Km": 210,
      "orbit2Km": 1575
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (Math.abs(v.orbit2Km - v.orbit1Km) < 1) return 'orbit2Km must differ from orbit1Km by at least 1 km';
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
    const r1 = RE + v.orbit1Km * 1000, r2 = RE + v.orbit2Km * 1000;
    const vis = (rr, a) => Math.sqrt(MU * (2 / rr - 1 / a));
    const vc1 = Math.sqrt(MU / r1), vc2 = Math.sqrt(MU / r2);
    const aH = (r1 + r2) / 2;
    const dvH1 = Math.abs(vis(r1, aH) - vc1), dvH2 = Math.abs(vc2 - vis(r2, aH));
    const rb = Math.max(r1, r2) * v.biEllipticApoFactor;
    const a1 = (r1 + rb) / 2, a2 = (r2 + rb) / 2;
    const dvB = Math.abs(vis(r1, a1) - vc1) + Math.abs(vis(rb, a2) - vis(rb, a1)) + Math.abs(vis(r2, a2) - vc2);
    const dvEdelbaum = Math.abs(vc1 - vc2);
    const ve = v.ispSec * G0, mdot = v.thrustN / ve;
    const burnTime = (m0, dv) => (m0 * (1 - Math.exp(-dv / ve))) / mdot;
    const t1 = burnTime(v.wetMassKg, dvH1);
    const mAfter1 = v.wetMassKg * Math.exp(-dvH1 / ve);
    const t2 = burnTime(mAfter1, dvH2);
    const mFinalH = mAfter1 * Math.exp(-dvH2 / ve);
    const tSpiral = burnTime(v.wetMassKg, dvEdelbaum);
    const T1 = 2 * Math.PI * Math.sqrt(r1 ** 3 / MU);
    return {
      hohmannDeltaVMs: r(dvH1 + dvH2, 2),
      biEllipticDeltaVMs: r(dvB, 2),
      biEllipticSavingMs: r(dvH1 + dvH2 - dvB, 2),
      edelbaumSpiralDeltaVMs: r(dvEdelbaum, 2),
      lowThrustPenaltyMs: r(dvEdelbaum - (dvH1 + dvH2), 2),
      burn1DurationS: r(t1, 2),
      burn2DurationS: r(t2, 2),
      burn1ArcDeg: r((t1 / T1) * 360, 3),
      spiralBurnDurationHours: r(tSpiral / 3600, 3),
      propellantHohmannKg: r(v.wetMassKg - mFinalH, 3),
      propellantSpiralKg: r(v.wetMassKg * (1 - Math.exp(-dvEdelbaum / ve)), 3),
      finalAccelerationMs2: r(v.thrustN / mFinalH, 6),
      domainVerified: mFinalH > 0 && t1 > 0 && t2 > 0 && dvB > 0 && dvEdelbaum >= dvH1 + dvH2 - 1e-6
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
