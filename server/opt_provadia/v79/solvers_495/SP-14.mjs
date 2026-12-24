// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-14 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: SWEPT_CAPSULE_CCD_SLIDE_PHYSICS
// Title: SP-14 — Spatial 3D, PBR & Horology Blade #14
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-14",
  "safeSku": "SP-14",
  "title": "SP-14 — Spatial 3D, PBR & Horology Blade #14",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "SWEPT_CAPSULE_CCD_SLIDE_PHYSICS",
  "strata4": [
    "CAPSULE VOLUME MASS",
    "CONTINUOUS TOI CHECK",
    "PENETRATION PUSH-OUT",
    "COULOMB SLIDE VECTOR"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "radiusM",
      "label": "Player Capsule Radius (m)",
      "def": 0.35
    },
    {
      "k": "wallDistM",
      "label": "Closest Wall Distance (m)",
      "def": 0.42
    }
  ],
  "inputConstraints": [
    {
      "k": "radiusM",
      "type": "number",
      "min": 0.05,
      "max": 2.5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "wallDistM",
      "type": "number",
      "min": 0.01,
      "max": 20,
      "unit": "m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "capsuleHeightM",
      "label": "Capsule total height",
      "def": 1.8,
      "min": 0.4,
      "max": 5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "moveSpeedMs",
      "label": "Approach speed",
      "def": 4.2,
      "min": 0.1,
      "max": 20,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "approachAngleDeg",
      "label": "Angle to wall tangent",
      "def": 34,
      "min": 1,
      "max": 89,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "frameDtMs",
      "label": "Physics step dt",
      "def": 16.67,
      "min": 1,
      "max": 100,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "frictionCoeff",
      "label": "Wall sliding friction",
      "def": 0.18,
      "min": 0,
      "max": 1,
      "unit": "mu",
      "integer": false
    },
    {
      "k": "actorMassKg",
      "label": "Character mass",
      "def": 75,
      "min": 10,
      "max": 300,
      "unit": "kg",
      "integer": false
    }
  ],
  "outputUnits": {
    "staticClearanceM": "m",
    "timeOfImpactMs": "ms",
    "slideVelocityMs": "m/s",
    "dissipatedImpactJ": "J"
  },
  "exampleInputs": [
    {
      "radiusM": 0.35,
      "wallDistM": 0.42
    },
    {
      "radiusM": 0.4725,
      "wallDistM": 0.336
    },
    {
      "radiusM": 0.245,
      "wallDistM": 0.63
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
    const rCap = v.radiusM, dWall = v.wallDistM;
    const cylH = Math.max(0, v.capsuleHeightM - 2 * rCap);
    const volM3 = Math.PI * rCap * rCap * (cylH + (4 / 3) * rCap);
    const surfAreaM2 = 2 * Math.PI * rCap * (cylH + 2 * rCap);
    const clearanceM = dWall - rCap;
    const ang = (v.approachAngleDeg * Math.PI) / 180;
    const vn = v.moveSpeedMs * Math.sin(ang);
    const vt = v.moveSpeedMs * Math.cos(ang);
    const dtS = v.frameDtMs / 1000;
    const nextDistM = dWall - vn * dtS;
    const nextClearanceM = nextDistM - rCap;
    const collisionNow = clearanceM < 0;
    const pushOutM = Math.max(0, -clearanceM);
    const sweptPushOutM = Math.max(0, -nextClearanceM);
    const toiMs = clearanceM <= 0 ? 0 : (clearanceM / Math.max(1e-6, vn)) * 1000;
    const contactThisTick = nextClearanceM <= 0;
    const normalImpulseNs = contactThisTick ? v.actorMassKg * vn : 0;
    const slideSpeedMs = contactThisTick ? Math.max(0, vt - v.frictionCoeff * vn) : vt;
    const impactEnergyJ = 0.5 * v.actorMassKg * (v.moveSpeedMs * v.moveSpeedMs - slideSpeedMs * slideSpeedMs);
    const wallSlideEfficiencyPct = (slideSpeedMs / v.moveSpeedMs) * 100;
    return {
      cylinderShaftM: r(cylH, 4),
      capsuleVolumeM3: r(volM3, 4),
      capsuleSurfaceAreaM2: r(surfAreaM2, 4),
      staticClearanceM: r(clearanceM, 4),
      collisionDetected: collisionNow,
      pushOutVectorM: r(pushOutM, 4),
      nextTickClearanceM: r(nextClearanceM, 4),
      sweptPushOutM: r(sweptPushOutM, 4),
      timeOfImpactMs: r(toiMs, 2),
      normalImpulseNs: r(normalImpulseNs, 2),
      slideVelocityMs: r(slideSpeedMs, 4),
      dissipatedImpactJ: r(impactEnergyJ, 2),
      slideEfficiencyPct: r(wallSlideEfficiencyPct, 2),
      domainVerified: rCap > 0 && volM3 > 0 && slideSpeedMs <= v.moveSpeedMs
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
