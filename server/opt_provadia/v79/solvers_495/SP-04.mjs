// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-04 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: QUATERNION_SLERP_GEODESIC_VS_NLERP
// Title: SP-04 — Spatial 3D, PBR & Horology Blade #04
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-04",
  "safeSku": "SP-04",
  "title": "SP-04 — Spatial 3D, PBR & Horology Blade #04",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "QUATERNION_SLERP_GEODESIC_VS_NLERP",
  "strata4": [
    "AXIS-ANGLE TO QUAT",
    "SHORTEST-ARC DOT GUARD",
    "SLERP VS NLERP ERROR",
    "EULER & BASIS TRANSFORM"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "angleDeg",
      "label": "Target Rotation (deg)",
      "def": 72
    },
    {
      "k": "tFrac",
      "label": "SLERP Interpolation t (0-1)",
      "def": 0.5
    }
  ],
  "inputConstraints": [
    {
      "k": "angleDeg",
      "type": "number",
      "min": -360,
      "max": 360,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "tFrac",
      "type": "number",
      "min": 0,
      "max": 1,
      "unit": "fraction",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "axisX",
      "label": "Target axis X",
      "def": 0.2673,
      "min": -1,
      "max": 1,
      "unit": "unit",
      "integer": false
    },
    {
      "k": "axisY",
      "label": "Target axis Y",
      "def": 0.8018,
      "min": -1,
      "max": 1,
      "unit": "unit",
      "integer": false
    },
    {
      "k": "axisZ",
      "label": "Target axis Z",
      "def": 0.5345,
      "min": -1,
      "max": 1,
      "unit": "unit",
      "integer": false
    },
    {
      "k": "startAngleDeg",
      "label": "Initial pose angle",
      "def": 12,
      "min": -180,
      "max": 180,
      "unit": "deg",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalGeodesicDeg": "deg",
    "sweptAngleDeg": "deg",
    "slerpNlerpGapArcmin": "arcmin"
  },
  "exampleInputs": [
    {
      "angleDeg": 72,
      "tFrac": 0.5
    },
    {
      "angleDeg": 97.2,
      "tFrac": 0.4
    },
    {
      "angleDeg": 50.4,
      "tFrac": 0.75
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (Math.hypot(v.axisX, v.axisY, v.axisZ) < 1e-4) return 'rotation axis cannot be zero vector';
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
    const normAxis = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
    const fromAA = (ax, ay, az, deg) => {
      const half = (deg * Math.PI) / 360;
      const s = Math.sin(half);
      return [Math.cos(half), ax * s, ay * s, az * s];
    };
    const qMul = (a, b) => [
      a[0]*b[0] - a[1]*b[1] - a[2]*b[2] - a[3]*b[3],
      a[0]*b[1] + a[1]*b[0] + a[2]*b[3] - a[3]*b[2],
      a[0]*b[2] - a[1]*b[3] + a[2]*b[0] + a[3]*b[1],
      a[0]*b[3] + a[1]*b[2] - a[2]*b[1] + a[3]*b[0]
    ];
    const [s0x, s0y, s0z] = normAxis(0.8, 0.2, 0.57);
    const q0 = fromAA(s0x, s0y, s0z, v.startAngleDeg);
    const [ax, ay, az] = normAxis(v.axisX, v.axisY, v.axisZ);
    let q1 = fromAA(ax, ay, az, v.angleDeg);
    let dot = q0[0]*q1[0] + q0[1]*q1[1] + q0[2]*q1[2] + q0[3]*q1[3];
    if (dot < 0) { q1 = q1.map((c) => -c); dot = -dot; }
    dot = Math.min(1, Math.max(-1, dot));
    const omega = Math.acos(dot);
    const sinOm = Math.sin(omega);
    const slerp = (t) => {
      if (sinOm < 1e-6) {
        const raw = q0.map((c, i) => (1 - t) * c + t * q1[i]);
        const n = Math.hypot(...raw);
        return raw.map((c) => c / n);
      }
      const w0 = Math.sin((1 - t) * omega) / sinOm;
      const w1 = Math.sin(t * omega) / sinOm;
      return q0.map((c, i) => w0 * c + w1 * q1[i]);
    };
    const qs = slerp(v.tFrac);
    const nRaw = q0.map((c, i) => (1 - v.tFrac) * c + v.tFrac * q1[i]);
    const nLen = Math.hypot(...nRaw);
    const qn = nRaw.map((c) => c / nLen);
    const gapDot = Math.min(1, Math.abs(qs[0]*qn[0] + qs[1]*qn[1] + qs[2]*qn[2] + qs[3]*qn[3]));
    const slerpNlerpGapArcmin = (2 * Math.acos(gapDot) * 180 / Math.PI) * 60;
    const [w, x, y, z] = qs;
    const rx = 1 - 2 * (y * y + z * z);
    const ry = 2 * (x * y + w * z);
    const rz = 2 * (x * z - w * y);
    const rotTrace = 3 - 4 * (x * x + y * y + z * z);
    const rollDeg = Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)) * 180 / Math.PI;
    const pitchDeg = Math.asin(Math.max(-1, Math.min(1, 2 * (w * y - z * x)))) * 180 / Math.PI;
    const yawDeg = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) * 180 / Math.PI;
    const qRel = qMul([q0[0], -q0[1], -q0[2], -q0[3]], qs);
    const sweptDeg = 2 * Math.acos(Math.min(1, Math.abs(qRel[0]))) * 180 / Math.PI;
    const chordLen = Math.hypot(qs[0] - q0[0], qs[1] - q0[1], qs[2] - q0[2], qs[3] - q0[3]);
    return {
      totalGeodesicDeg: r(2 * omega * 180 / Math.PI, 4),
      sweptAngleDeg: r(sweptDeg, 4),
      remainingAngleDeg: r(2 * omega * (1 - v.tFrac) * 180 / Math.PI, 4),
      quaternionWXYZ: qs.map((c) => r(c, 6)),
      rotatedBasisX: [r(rx, 5), r(ry, 5), r(rz, 5)],
      eulerRollDeg: r(rollDeg, 3),
      eulerPitchDeg: r(pitchDeg, 3),
      eulerYawDeg: r(yawDeg, 3),
      rotationMatrixTrace: r(rotTrace, 5),
      chordDistanceFromStart: r(chordLen, 5),
      slerpNlerpGapArcmin: r(slerpNlerpGapArcmin, 4),
      domainVerified: Math.abs(Math.hypot(w, x, y, z) - 1) < 1e-6 && omega <= Math.PI / 2 + 1e-6
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
