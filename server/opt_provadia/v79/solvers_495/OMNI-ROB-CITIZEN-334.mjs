// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OMNI-ROB-CITIZEN-334 | Lane: LANE_30_OMNI_ROBOTICS_7DOF | Algorithm: COMPACT_ARM_IK_QUINTIC_TRAJECTORY_PEAK_RATES_334C
// Title: #334 SUITE-OMNI-ROBOTICS-100 — Citizen Engineer Tier (1–3 Devices · Live MuJoCo 3D Studio & 7-DOF IK)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

function solve7DofDlsIk(target, linkScale = 1.0, maxIter = 80) {
  const tx = target.x, ty = target.y, tz = target.z;
  const L = [0.22, 0.24, 0.22, 0.20, 0.16, 0.12, 0.08].map((x) => x * linkScale);
  const q = [0.08, 0.62, 0.12, -0.38, 0.08, -0.22, 0.05];
  const fk = (a) => {
    let x = 0, y = 0, z = L[0], yaw = a[0], pitch = 0;
    const joints = [[0, 0, z]];
    for (let i = 1; i < 7; i++) {
      if (i % 2 === 1) pitch += a[i]; else yaw += a[i] * 0.5;
      x += L[i] * Math.cos(pitch) * Math.cos(yaw);
      y += L[i] * Math.cos(pitch) * Math.sin(yaw);
      z += L[i] * Math.sin(pitch);
      joints.push([x, y, z]);
    }
    return { pos: [x, y, z], joints };
  };
  let iter = 0;
  for (iter = 0; iter < maxIter; iter++) {
    const { pos: [cx, cy, cz] } = fk(q);
    const ex = tx - cx, ey = ty - cy, ez = tz - cz;
    if (Math.hypot(ex, ey, ez) * 1000 < 0.015) break;
    const eps = 1e-5, J = [[], [], []], lam2 = 0.0016;
    for (let j = 0; j < 7; j++) {
      const qp = q.slice(); qp[j] += eps;
      const { pos: [px, py, pz] } = fk(qp);
      J[0][j] = (px - cx) / eps; J[1][j] = (py - cy) / eps; J[2][j] = (pz - cz) / eps;
    }
    const A = [[lam2, 0, 0], [0, lam2, 0], [0, 0, lam2]];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 7; k++) A[r][c] += J[r][k] * J[c][k];
    const aug = [[...A[0], ex], [...A[1], ey], [...A[2], ez]];
    for (let i = 0; i < 3; i++) {
      const p = aug[i][i] || 1e-9;
      for (let c = i; c < 4; c++) aug[i][c] /= p;
      for (let r = 0; r < 3; r++) if (r !== i) { const f = aug[r][i]; for (let c = i; c < 4; c++) aug[r][c] -= f * aug[i][c]; }
    }
    for (let j = 0; j < 7; j++) {
      const minQ = j === 1 ? 0.05 : -2.85;
      q[j] = Math.max(minQ, Math.min(2.85, q[j] + J[0][j]*aug[0][3] + J[1][j]*aug[1][3] + J[2][j]*aug[2][3]));
    }
  }
  const { pos: [fx, fy, fz], joints } = fk(q);
  let minJointZ = Infinity, selfClearanceM = Infinity;
  for (let i = 0; i < joints.length; i++) {
    minJointZ = Math.min(minJointZ, joints[i][2]);
    for (let j = i + 2; j < joints.length; j++) selfClearanceM = Math.min(selfClearanceM, Math.hypot(joints[i][0] - joints[j][0], joints[i][1] - joints[j][1], joints[i][2] - joints[j][2]));
  }
  const errMm = Math.hypot(tx - fx, ty - fy, tz - fz) * 1000;
  const Jf = [[], [], []];
  for (let j = 0; j < 7; j++) {
    const qp = q.slice(); qp[j] += 1e-5;
    const { pos: [px, py, pz] } = fk(qp);
    Jf[0][j] = (px - fx) / 1e-5; Jf[1][j] = (py - fy) / 1e-5; Jf[2][j] = (pz - fz) / 1e-5;
  }
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let k = 0; k < 7; k++) M[a][b] += Jf[a][k] * Jf[b][k];
  const detM = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  const manipulability = Math.sqrt(Math.max(0, detM));
  return { q, L, joints, endEffector: [fx, fy, fz], errMm, iterations: iter, minJointZ, selfClearanceM, manipulability, jacobian: Jf };
}

export const SKU_META = Object.freeze({
  "skuId": "OMNI-ROB-CITIZEN-334",
  "safeSku": "OMNI-ROB-CITIZEN-334",
  "title": "#334 SUITE-OMNI-ROBOTICS-100 — Citizen Engineer Tier (1–3 Devices · Live MuJoCo 3D Studio & 7-DOF IK)",
  "lane": "LANE_30_OMNI_ROBOTICS_7DOF",
  "category": "PHYSICAL_AI_ROBOTICS_334",
  "track": "NON_WEB3",
  "priceUsd": 299,
  "domainAlgorithm": "COMPACT_ARM_IK_QUINTIC_TRAJECTORY_PEAK_RATES_334C",
  "strata4": [
    "COMPACT 0.85x LINK IK",
    "QUINTIC TIME-SCALING",
    "PEAK JOINT RATE + CARTESIAN SPEED",
    "MOVE ENERGY ESTIMATE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "targetX",
      "label": "Target Reach X (m)",
      "def": 0.62
    },
    {
      "k": "targetZ",
      "label": "Target Elevation Z (m)",
      "def": 0.48
    }
  ],
  "inputConstraints": [
    {
      "k": "targetX",
      "type": "number",
      "min": -1,
      "max": 1,
      "unit": "m target reach X",
      "integer": false
    },
    {
      "k": "targetZ",
      "type": "number",
      "min": -0.3,
      "max": 1.2,
      "unit": "m target elevation Z",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "moveTimeS",
      "label": "Point-to-point move duration",
      "def": 2,
      "min": 0.2,
      "max": 30,
      "unit": "s",
      "integer": false
    },
    {
      "k": "payloadKg",
      "label": "Payload",
      "def": 1.5,
      "min": 0,
      "max": 20,
      "unit": "kg",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "targetX": 0.62,
      "targetZ": 0.48
    },
    {
      "targetX": 0.7,
      "targetZ": 0.4
    },
    {
      "targetX": 0.45,
      "targetZ": 0.62
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  const d = Math.hypot(v.targetX, v.targetZ - 0.187); if (d > 0.85) return 'target outside compact arm workspace (> 0.85 m from shoulder)'; if (d < 0.07) return 'target inside base keep-out zone';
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
    const ik = solve7DofDlsIk({ x: v.targetX, y: 0, z: v.targetZ }, 0.85, 120);
    const HOME = [0.08, 0.62, 0.12, -0.38, 0.08, -0.22, 0.05];
    const T = v.moveTimeS;
    const dq = ik.q.map((a, i) => a - HOME[i]);
    const peakRate = dq.map((d) => Math.abs(d) * 1.875 / T);
    const peakAcc = dq.map((d) => Math.abs(d) * 5.7735 / (T * T));
    const startPos = [0.30, 0, 0.60];
    const dist = Math.hypot(ik.endEffector[0] - startPos[0], ik.endEffector[1] - startPos[1], ik.endEffector[2] - startPos[2]);
    const liftJ = v.payloadKg * 9.81 * (ik.endEffector[2] - startPos[2]);
    return {
      jointAnglesDeg: ik.q.map((a) => r(a * 180 / Math.PI, 3)),
      trackingErrorMm: sig(ik.errMm, 4),
      peakJointRatesDegS: peakRate.map((x) => r(x * 180 / Math.PI, 3)),
      maxJointRateDegS: r(Math.max(...peakRate) * 180 / Math.PI, 3),
      maxJointAccelDegS2: r(Math.max(...peakAcc) * 180 / Math.PI, 3),
      peakCartesianSpeedMs: r(1.875 * dist / T, 4),
      pathLengthM: r(dist, 4),
      payloadLiftEnergyJ: r(liftJ, 3),
      domainVerified: ik.errMm < 5 && ik.selfClearanceM > 0.03
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
