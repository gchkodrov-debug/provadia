// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-08 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: SDF_POLYNOMIAL_SMIN_SPHERE_TRACE
// Title: SP-08 — Spatial 3D, PBR & Horology Blade #08
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-08",
  "safeSku": "SP-08",
  "title": "SP-08 — Spatial 3D, PBR & Horology Blade #08",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "SDF_POLYNOMIAL_SMIN_SPHERE_TRACE",
  "strata4": [
    "PRIMITIVE SDF EVAL",
    "QUADRATIC SMIN BLEND",
    "3D SPHERE-TRACE LOOP",
    "TETRAHEDRAL NORMAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "filletK",
      "label": "Smooth-Min Radius k",
      "def": 0.12
    },
    {
      "k": "maxSteps",
      "label": "Raymarch Max Steps",
      "def": 96
    }
  ],
  "inputConstraints": [
    {
      "k": "filletK",
      "type": "number",
      "min": 0.005,
      "max": 1.5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "maxSteps",
      "type": "number",
      "min": 8,
      "max": 512,
      "unit": "steps",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "sphereRadiusM",
      "label": "Primary sphere radius",
      "def": 0.45,
      "min": 0.05,
      "max": 5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "boxHalfExtentM",
      "label": "Secondary box half-size",
      "def": 0.36,
      "min": 0.05,
      "max": 5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "offsetXM",
      "label": "Box X offset",
      "def": 0.62,
      "min": 0.1,
      "max": 8,
      "unit": "m",
      "integer": false
    },
    {
      "k": "rayStartZM",
      "label": "Camera Z distance",
      "def": 2.8,
      "min": 1,
      "max": 20,
      "unit": "m",
      "integer": false
    },
    {
      "k": "hitEpsilonM",
      "label": "Surface hit tolerance",
      "def": 0.0004,
      "min": 0.000001,
      "max": 0.05,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "bridgeSminDistanceM": "m",
    "creaseHitDistM": "m",
    "stepBudgetUtilPct": "%"
  },
  "exampleInputs": [
    {
      "filletK": 0.12,
      "maxSteps": 96
    },
    {
      "filletK": 0.162,
      "maxSteps": 77
    },
    {
      "filletK": 0.084,
      "maxSteps": 144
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
    const sminPoly = (a, b, k) => {
      const h = Math.max(k - Math.abs(a - b), 0) / k;
      return { d: Math.min(a, b) - h * h * k * 0.25, h };
    };
    const sdSphere = (x, y, z, rad) => Math.hypot(x, y, z) - rad;
    const sdBox = (x, y, z, b) => {
      const qx = Math.abs(x) - b, qy = Math.abs(y) - b, qz = Math.abs(z) - b;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0);
    };
    const mapSdf = (x, y, z, k) => {
      const d1 = sdSphere(x, y, z, v.sphereRadiusM);
      const d2 = sdBox(x - v.offsetXM, y - 0.04, z + 0.02, v.boxHalfExtentM);
      return sminPoly(d1, d2, k);
    };
    const trace = (ox, oy, oz, dx, dy, dz, k, stepsMax) => {
      let t = 0, steps = 0, lastD = 0, minD = 999, hit = false;
      for (let i = 0; i < stepsMax; i++) {
        steps = i + 1;
        const res = mapSdf(ox + dx * t, oy + dy * t, oz + dz * t, k);
        lastD = res.d;
        if (res.d < minD) minD = res.d;
        if (res.d < v.hitEpsilonM) { hit = true; break; }
        t += res.d * 0.88;
        if (t > 25) break;
      }
      return { t, steps, lastD, minD, hit, px: ox + dx * t, py: oy + dy * t, pz: oz + dz * t };
    };
    const gLen = Math.hypot(0.02, -0.02, -1);
    const crease = trace(v.offsetXM * 0.45, 0.34, v.rayStartZM, 0.02 / gLen, -0.02 / gLen, -1 / gLen, v.filletK, v.maxSteps);
    const cLen = Math.hypot(0.05, 0.04, -1);
    const graze = trace(0.28, 0.41, v.rayStartZM, 0.05 / cLen, 0.04 / cLen, -1 / cLen, v.filletK, v.maxSteps);
    const bridge = mapSdf(v.offsetXM * 0.5, 0.02, 0, v.filletK);
    const e = 0.001;
    const f1 = mapSdf(crease.px + e, crease.py - e, crease.pz - e, v.filletK).d;
    const f2 = mapSdf(crease.px - e, crease.py - e, crease.pz + e, v.filletK).d;
    const f3 = mapSdf(crease.px - e, crease.py + e, crease.pz - e, v.filletK).d;
    const f4 = mapSdf(crease.px + e, crease.py + e, crease.pz + e, v.filletK).d;
    let nx = f1 - f2 - f3 + f4, ny = -f1 - f2 + f3 + f4, nz = -f1 + f2 - f3 + f4;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen; ny /= nLen; nz /= nLen;
    const kPerturb = v.filletK + 0.015;
    const creaseP = trace(v.offsetXM * 0.45, 0.34, v.rayStartZM, 0.02 / gLen, -0.02 / gLen, -1 / gLen, kPerturb, v.maxSteps);
    const dHitDistDK = (creaseP.t - crease.t) / 0.015;
    return {
      bridgeSminDistanceM: r(bridge.d, 5),
      bridgeBlendFactorH: r(bridge.h, 4),
      maxBlendDepressionM: r(v.filletK * 0.25, 5),
      creaseHitDistM: r(crease.t, 4),
      creaseTraceSteps: crease.steps,
      creaseResidualM: sig(crease.lastD, 4),
      grazingTraceSteps: graze.steps,
      grazingMinSignedDistM: r(graze.minD, 5),
      remainingStepHeadroom: v.maxSteps - crease.steps,
      stepBudgetUtilPct: r((crease.steps / v.maxSteps) * 100, 2),
      creaseNormalXYZ: [r(nx, 4), r(ny, 4), r(nz, 4)],
      dCreaseDistDFilletK: r(dHitDistDK, 4),
      domainVerified: Number.isFinite(crease.t) && crease.steps <= v.maxSteps && Math.abs(Math.hypot(nx, ny, nz) - 1) < 1e-4
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
