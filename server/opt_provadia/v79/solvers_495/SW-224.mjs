// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-224 | Lane: LANE_14_AEROSPACE_ORBITAL | Algorithm: LAUNCH_ASCENT_ENERGY_DV_LAGRANGE_2STAGE_224
// Title: #224 (SUITE-AERO-10B-100B) — SUITE-AERO-10B-100B ($10B-$100B Tier-1 PLM, Avionics & Launch GNC)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-224",
  "safeSku": "SW-224",
  "title": "#224 (SUITE-AERO-10B-100B) — SUITE-AERO-10B-100B ($10B-$100B Tier-1 PLM, Avionics & Launch GNC)",
  "lane": "LANE_14_AEROSPACE_ORBITAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "LAUNCH_ASCENT_ENERGY_DV_LAGRANGE_2STAGE_224",
  "strata4": [
    "GROUND-TO-ORBIT ENERGY DELTA-V",
    "EARTH-ROTATION + LOSS BUDGET",
    "HOHMANN ORBIT RAISE",
    "LAGRANGE-OPTIMAL 2-STAGE SIZING"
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
      "def": 1500
    }
  ],
  "inputConstraints": [
    {
      "k": "orbit1Km",
      "type": "number",
      "min": 160,
      "max": 2000,
      "unit": "km parking altitude",
      "integer": false
    },
    {
      "k": "orbit2Km",
      "type": "number",
      "min": 160,
      "max": 40000,
      "unit": "km target altitude",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "launchLatitudeDeg",
      "label": "Launch site latitude",
      "def": 28.5,
      "min": 0,
      "max": 70,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "ascentLossesMs",
      "label": "Gravity + drag + steering losses",
      "def": 1500,
      "min": 0,
      "max": 4000,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "payloadKg",
      "label": "Payload mass",
      "def": 5000,
      "min": 1,
      "max": 200000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "stage1IspSec",
      "label": "Stage 1 Isp",
      "def": 282,
      "min": 150,
      "max": 470,
      "unit": "s",
      "integer": false
    },
    {
      "k": "stage2IspSec",
      "label": "Stage 2 Isp",
      "def": 348,
      "min": 150,
      "max": 470,
      "unit": "s",
      "integer": false
    },
    {
      "k": "structuralFraction",
      "label": "Stage structural fraction",
      "def": 0.08,
      "min": 0.02,
      "max": 0.3,
      "unit": "-",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "orbit1Km": 300,
      "orbit2Km": 1500
    },
    {
      "orbit1Km": 405,
      "orbit2Km": 1200
    },
    {
      "orbit1Km": 210,
      "orbit2Km": 2250
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.orbit2Km < v.orbit1Km) return 'target orbit must be at or above the parking orbit';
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
    const vc1 = Math.sqrt(MU / r1);
    const idealAscent = Math.sqrt(vc1 * vc1 + 2 * (MU / RE - MU / r1));
    const rotation = 465.1 * Math.cos(v.launchLatitudeDeg * Math.PI / 180);
    const ascentDv = idealAscent - rotation + v.ascentLossesMs;
    const aT = (r1 + r2) / 2;
    const raiseDv = Math.abs(Math.sqrt(MU * (2 / r1 - 1 / aT)) - vc1) + Math.abs(Math.sqrt(MU / r2) - Math.sqrt(MU * (2 / r2 - 1 / aT)));
    const totalDv = ascentDv + raiseDv;
    const ves = [v.stage1IspSec * G0, v.stage2IspSec * G0], eps = v.structuralFraction;
    const f = (eta) => ves.reduce((s, c) => s + c * Math.log((c * eta - 1) / (c * eps * eta)), 0) - totalDv;
    let lo = 1 / Math.min(...ves) + 1e-12, hi = 1;
    while (f(hi) < 0 && hi < 1e6) hi *= 2;
    if (f(hi) < 0) return { __invalid: 'mission delta-v unreachable with two stages at this Isp/structural fraction' };
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; }
    const eta = (lo + hi) / 2;
    const n = ves.map((c) => (c * eta - 1) / (c * eps * eta));
    if (n.some((x) => x * eps >= 1)) return { __invalid: 'stage mass ratio infeasible (n*eps >= 1)' };
    const m2 = v.payloadKg * (n[1] - 1) / (1 - n[1] * eps);
    const m1 = (v.payloadKg + m2) * (n[0] - 1) / (1 - n[0] * eps);
    const glow = m1 + m2 + v.payloadKg;
    return {
      idealAscentDeltaVMs: r(idealAscent, 2),
      ascentDeltaVMs: r(ascentDv, 2),
      orbitRaiseDeltaVMs: r(raiseDv, 2),
      totalMissionDeltaVMs: r(totalDv, 2),
      stage1MassRatio: r(n[0], 5),
      stage2MassRatio: r(n[1], 5),
      stage1MassKg: r(m1, 1),
      stage2MassKg: r(m2, 1),
      grossLiftoffMassKg: r(glow, 1),
      payloadFractionPct: r(100 * v.payloadKg / glow, 4),
      liftoffThrustRequiredKn: r(glow * G0 * 1.3 / 1000, 1),
      parkingOrbitPeriodMin: r(2 * Math.PI * Math.sqrt(r1 ** 3 / MU) / 60, 3),
      targetOrbitPeriodMin: r(2 * Math.PI * Math.sqrt(r2 ** 3 / MU) / 60, 3),
      domainVerified: glow > v.payloadKg && n.every((x) => x > 1)
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
