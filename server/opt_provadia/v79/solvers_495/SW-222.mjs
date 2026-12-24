// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-222 | Lane: LANE_14_AEROSPACE_ORBITAL | Algorithm: HOHMANN_TRANSFER_TSIOLKOVSKY_CUBESAT_222
// Title: #222 (SUITE-AERO-100M-1B) — SUITE-AERO-100M-1B ($100M-$1B Airfoil, eVTOL & CubeSat Core)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-222",
  "safeSku": "SW-222",
  "title": "#222 (SUITE-AERO-100M-1B) — SUITE-AERO-100M-1B ($100M-$1B Airfoil, eVTOL & CubeSat Core)",
  "lane": "LANE_14_AEROSPACE_ORBITAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "HOHMANN_TRANSFER_TSIOLKOVSKY_CUBESAT_222",
  "strata4": [
    "CIRCULAR ORBIT STATE",
    "HOHMANN TRANSFER ELLIPSE",
    "TWO-BURN DELTA-V + TOF",
    "TSIOLKOVSKY PROPELLANT SEAL"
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
      "def": 600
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
      "k": "ispSec",
      "label": "Thruster specific impulse",
      "def": 220,
      "min": 50,
      "max": 4500,
      "unit": "s",
      "integer": false
    },
    {
      "k": "wetMassKg",
      "label": "Spacecraft wet mass",
      "def": 12,
      "min": 0.5,
      "max": 50000,
      "unit": "kg",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalDeltaVMs": "m/s",
    "transferTimeMin": "min",
    "propellantMassKg": "kg"
  },
  "exampleInputs": [
    {
      "orbit1Km": 300,
      "orbit2Km": 600
    },
    {
      "orbit1Km": 405,
      "orbit2Km": 480
    },
    {
      "orbit1Km": 210,
      "orbit2Km": 900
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
    const hohmann = (ra, rb) => {
      const at = (ra + rb) / 2;
      const dv1 = Math.abs(Math.sqrt(MU * (2 / ra - 1 / at)) - Math.sqrt(MU / ra));
      const dv2 = Math.abs(Math.sqrt(MU / rb) - Math.sqrt(MU * (2 / rb - 1 / at)));
      return { at, dv1, dv2, dv: dv1 + dv2 };
    };
    const h = hohmann(r1, r2);
    const ecc = Math.abs(r2 - r1) / (r2 + r1);
    const tofS = Math.PI * Math.sqrt(h.at ** 3 / MU);
    const T1 = 2 * Math.PI * Math.sqrt(r1 ** 3 / MU), T2 = 2 * Math.PI * Math.sqrt(r2 ** 3 / MU);
    const synodicS = 1 / Math.abs(1 / T1 - 1 / T2);
    const ve = v.ispSec * G0;
    const massRatio = Math.exp(h.dv / ve);
    const propKg = v.wetMassKg * (1 - 1 / massRatio);
    const dvSens = (hohmann(r1, r2 + 1000).dv - h.dv);
    return {
      circularVelocity1Ms: r(Math.sqrt(MU / r1), 2),
      circularVelocity2Ms: r(Math.sqrt(MU / r2), 2),
      transferSemiMajorAxisKm: r(h.at / 1000, 3),
      transferEccentricity: r(ecc, 6),
      burn1DeltaVMs: r(h.dv1, 2),
      burn2DeltaVMs: r(h.dv2, 2),
      totalDeltaVMs: r(h.dv, 2),
      transferTimeMin: r(tofS / 60, 2),
      orbitalPeriod1Min: r(T1 / 60, 3),
      orbitalPeriod2Min: r(T2 / 60, 3),
      synodicPeriodHours: r(synodicS / 3600, 3),
      massRatio: r(massRatio, 6),
      propellantMassKg: r(propKg, 4),
      dryMassAfterBurnsKg: r(v.wetMassKg - propKg, 4),
      deltaVSensitivityMsPerKm: r(dvSens, 5),
      domainVerified: h.dv > 0 && propKg < v.wetMassKg && ecc < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
