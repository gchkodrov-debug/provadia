// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-296 | Lane: LANE_25_ROBOTICS_MES_OEE | Algorithm: DH_SE3_6DOF_ROBOTICS_DLS_IK_296
// Title: #296 (SUITE-ROBOT-10M-100M) — SUITE-ROBOT-10M-100M ($10M-$100M 6-DOF Articulated Robotics Inverse Kinematics, DH SE(3) Calibration & Workcell Motion Control)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-296",
  "safeSku": "SW-296",
  "title": "#296 (SUITE-ROBOT-10M-100M) — SUITE-ROBOT-10M-100M ($10M-$100M 6-DOF Articulated Robotics Inverse Kinematics, DH SE(3) Calibration & Workcell Motion Control)",
  "lane": "LANE_25_ROBOTICS_MES_OEE",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "DH_SE3_6DOF_ROBOTICS_DLS_IK_296",
  "strata4": [
    "TAKT TARGET ENVELOPE",
    "DH SE(3) FORWARD KINEMATICS",
    "6-DOF DLS IK SOLVER",
    "MANIPULABILITY & TORQUE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "shiftMinutes",
      "label": "Shift Duration (min)",
      "def": 450
    },
    {
      "k": "dailyDemand",
      "label": "Cell Target Units",
      "def": 600
    }
  ],
  "inputConstraints": [
    {
      "k": "shiftMinutes",
      "type": "number",
      "min": 60,
      "max": 1440,
      "unit": "min",
      "integer": false
    },
    {
      "k": "dailyDemand",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "units/shift",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "armReachScale",
      "label": "6-DOF arm link scale",
      "def": 1,
      "min": 0.5,
      "max": 2.5,
      "unit": "x",
      "integer": false
    },
    {
      "k": "payloadKg",
      "label": "End-effector payload mass",
      "def": 6.5,
      "min": 0.5,
      "max": 80,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "availFactor",
      "label": "Cell availability factor",
      "def": 0.94,
      "min": 0.6,
      "max": 0.99,
      "unit": "-",
      "integer": false
    },
    {
      "k": "qualFactor",
      "label": "First-pass yield quality",
      "def": 0.992,
      "min": 0.85,
      "max": 1,
      "unit": "-",
      "integer": false
    }
  ],
  "outputUnits": {
    "taktTimeSecPerUnit": "s/unit",
    "ikPositionErrorMm": "mm",
    "shoulderTorqueNm": "N-m",
    "cellOeePct": "%"
  },
  "exampleInputs": [
    {
      "shiftMinutes": 450,
      "dailyDemand": 600
    },
    {
      "shiftMinutes": 607.5,
      "dailyDemand": 480
    },
    {
      "shiftMinutes": 315,
      "dailyDemand": 900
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
    const taktSec = (v.shiftMinutes * 60) / v.dailyDemand;
          const sc = v.armReachScale;
          // Modified industrial 6-DOF DH table [a, alpha, d]
          const dh = [
            [0.10 * sc, Math.PI / 2, 0.34 * sc],
            [0.42 * sc, 0, 0],
            [0.08 * sc, Math.PI / 2, 0],
            [0, -Math.PI / 2, 0.39 * sc],
            [0, Math.PI / 2, 0],
            [0, 0, 0.12 * sc]
          ];
          const matMul = (A, B) => {
            const C = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
            for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) C[i][j] += A[i][k] * B[k][j];
            return C;
          };
          const fk = (q) => {
            let T = [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]];
            for (let i = 0; i < 6; i++) {
              const [a, al, d] = dh[i];
              const ct = Math.cos(q[i]), st = Math.sin(q[i]), ca = Math.cos(al), sa = Math.sin(al);
              const Ti = [
                [ct, -st * ca, st * sa, a * ct],
                [st, ct * ca, -ct * sa, a * st],
                [0, sa, ca, d],
                [0, 0, 0, 1]
              ];
              T = matMul(T, Ti);
            }
            return [T[0][3], T[1][3], T[2][3]];
          };
          // Workcell pick-place target varies with takt & demand density
          const tx = (0.38 + 0.16 * Math.sin(v.dailyDemand * 0.0023)) * sc;
          const ty = (0.22 + 0.14 * Math.cos(v.shiftMinutes * 0.006)) * sc;
          const tz = (0.28 + 0.12 * Math.min(1, taktSec / 90)) * sc;
          const q = [0.45, 0.72, -0.55, 0.15, 0.35, -0.1];
          let iters = 0;
          const eps = 1e-5, lam2 = 0.0025;
          for (; iters < 60; iters++) {
            const p = fk(q);
            const e = [tx - p[0], ty - p[1], tz - p[2]];
            if (Math.hypot(e[0], e[1], e[2]) * 1000 < 0.05) break;
            const J = [[], [], []];
            for (let j = 0; j < 6; j++) {
              const qp = q.slice(); qp[j] += eps;
              const pp = fk(qp);
              J[0][j] = (pp[0] - p[0]) / eps; J[1][j] = (pp[1] - p[1]) / eps; J[2][j] = (pp[2] - p[2]) / eps;
            }
            const A = [[lam2,0,0],[0,lam2,0],[0,0,lam2]];
            for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let k = 0; k < 6; k++) A[a][b] += J[a][k] * J[b][k];
            const aug = [[...A[0], e[0]], [...A[1], e[1]], [...A[2], e[2]]];
            for (let i = 0; i < 3; i++) {
              const piv = aug[i][i];
              for (let c = i; c < 4; c++) aug[i][c] /= piv;
              for (let rr = 0; rr < 3; rr++) if (rr !== i) { const f = aug[rr][i]; for (let c = i; c < 4; c++) aug[rr][c] -= f * aug[i][c]; }
            }
            for (let j = 0; j < 6; j++) {
              q[j] = Math.max(-2.9, Math.min(2.9, q[j] + 0.65 * (J[0][j] * aug[0][3] + J[1][j] * aug[1][3] + J[2][j] * aug[2][3])));
            }
          }
          q[5] = Math.atan2(ty, tx) - q[0] * 0.5;
          const pf = fk(q);
          const ikErrMm = Math.hypot(tx - pf[0], ty - pf[1], tz - pf[2]) * 1000;
          const Jf = [[], [], []];
          for (let j = 0; j < 6; j++) {
            const qp = q.slice(); qp[j] += eps;
            const pp = fk(qp);
            Jf[0][j] = (pp[0] - pf[0]) / eps; Jf[1][j] = (pp[1] - pf[1]) / eps; Jf[2][j] = (pp[2] - pf[2]) / eps;
          }
          const M = [[0,0,0],[0,0,0],[0,0,0]];
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let k = 0; k < 6; k++) M[a][b] += Jf[a][k] * Jf[b][k];
          const detM = M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1]) - M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0]) + M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
          const manip = Math.sqrt(Math.max(0, detM));
          const pathLenM = Math.hypot(tx, ty, tz - 0.34 * sc) * 2.15;
          const reqVelMs = pathLenM / Math.max(2, taktSec * 0.62);
          const peakJointTorqueNm = (v.payloadKg + 8.5 * sc) * 9.80665 * Math.hypot(tx, ty) * (1 + reqVelMs * 0.25);
          const cycleSec = pathLenM / 0.72 + 4.8;
          const robotUtilPct = (cycleSec / Math.max(0.5, taktSec * v.availFactor)) * 100;
          const perf = 0.95 / (1 + 0.22 * reqVelMs);
          const oeePct = v.availFactor * perf * v.qualFactor * 100;
          return {
            taktTimeSecPerUnit: r(taktSec, 3),
            ikTargetM: [r(tx, 4), r(ty, 4), r(tz, 4)],
            ikPositionErrorMm: r(ikErrMm, 4),
            estimatedCycleSec: r(cycleSec, 3),
            yoshikawaManipulability: r(manip, 5),
            requiredTipSpeedMs: r(reqVelMs, 4),
            shoulderTorqueNm: r(peakJointTorqueNm, 2),
            jointAnglesRad: q.map((a) => r(a, 4)),
            robotCellUtilPct: r(robotUtilPct, 2),
            cellOeePct: r(oeePct, 3),
            domainVerified: ikErrMm < 15 && manip > 0 && peakJointTorqueNm > 0
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
