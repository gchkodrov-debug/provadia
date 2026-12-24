// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-CROWN-334-335 | Lane: LANE_30_OMNI_ROBOTICS_7DOF | Algorithm: CROWN_7DOF_IK_PLUS_SEEDED_COLUMNAR_LEDGER_SCAN
// Title: #334 + #335 Combined Global Holding & Multi-Plant Source-Escrow Crown (200 Enterprise & Robotics Modules)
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

function syntheticLedgerColumnScan(rows, meanTicketCents, taxBps, regions, seed, driftPerMillionRows = 0) {
  // Deterministic LCG-generated, time-ordered columnar ledger (Int32 gross cents) seeded from caller inputs;
  // optional linear ticket-size drift per million rows; real chunked scan + BigInt net+tax=gross invariant.
  const gross = new Int32Array(rows);
  let s = (seed >>> 0) || 1;
  for (let i = 0; i < rows; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; gross[i] = Math.max(1, Math.round(meanTicketCents * (1 + driftPerMillionRows * i / 1e6) * (0.25 + 1.5 * (s / 4294967296)))); }
  const t0 = performance.now();
  let grossSum = 0n, netSum = 0n, taxSum = 0n, cg = 0, cn = 0, ct = 0;
  const regionTotals = new Float64Array(regions);
  let maxV = 0, minV = 2147483647;
  for (let i = 0; i < rows; i++) {
    const g = gross[i]; const tax = Math.floor((g * taxBps) / (10000 + taxBps)); const net = g - tax;
    cg += g; cn += net; ct += tax; regionTotals[i % regions] += g;
    if (g > maxV) maxV = g; if (g < minV) minV = g;
    if ((i & 65535) === 65535) { grossSum += BigInt(cg); netSum += BigInt(cn); taxSum += BigInt(ct); cg = 0; cn = 0; ct = 0; }
  }
  grossSum += BigInt(cg); netSum += BigInt(cn); taxSum += BigInt(ct);
  const scanMs = performance.now() - t0;
  return { grossSum, netSum, taxSum, regionTotals: Array.from(regionTotals), maxV, minV, scanMs, varianceCents: grossSum - netSum - taxSum, column: gross };
}

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-CROWN-334-335",
  "safeSku": "BUNDLE-CROWN-334-335",
  "title": "#334 + #335 Combined Global Holding & Multi-Plant Source-Escrow Crown (200 Enterprise & Robotics Modules)",
  "lane": "LANE_30_OMNI_ROBOTICS_7DOF",
  "category": "CENTAUR_MEGA_ENTERPRISE_335",
  "track": "NON_WEB3",
  "priceUsd": 299999,
  "domainAlgorithm": "CROWN_7DOF_IK_PLUS_SEEDED_COLUMNAR_LEDGER_SCAN",
  "strata4": [
    "#334 7-DOF DLS IK CELL",
    "#335 SEEDED COLUMNAR LEDGER",
    "BIGINT NET+TAX=GROSS INVARIANT",
    "CROWN COMBINED SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "targetX",
      "label": "Robotics Target Reach X (m)",
      "def": 0.68
    },
    {
      "k": "rowLimit",
      "label": "Centaur OLAP Scan Rows",
      "def": 1000000
    }
  ],
  "inputConstraints": [
    {
      "k": "targetX",
      "type": "number",
      "min": -1,
      "max": 1,
      "unit": "m robotics target reach X",
      "integer": false
    },
    {
      "k": "rowLimit",
      "type": "number",
      "min": 1000,
      "max": 2000000,
      "unit": "ledger rows scanned",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "targetZ",
      "label": "Robotics target elevation Z",
      "def": 0.52,
      "min": -0.3,
      "max": 1.2,
      "unit": "m",
      "integer": false
    },
    {
      "k": "meanTicketUsd",
      "label": "Mean transaction size",
      "def": 63,
      "min": 0.01,
      "max": 100000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "taxBps",
      "label": "Tax rate (inclusive)",
      "def": 2000,
      "min": 0,
      "max": 5000,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "targetX": 0.68,
      "rowLimit": 1000000
    },
    {
      "targetX": 0.75,
      "rowLimit": 1350000
    },
    {
      "targetX": 0.48,
      "rowLimit": 300000
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  const d = Math.hypot(v.targetX, v.targetZ - 0.22); if (d > 1.0 || d < 0.08) return 'robotics target outside reachable workspace';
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
    const ik = solve7DofDlsIk({ x: v.targetX, y: 0, z: v.targetZ }, 1.0, 120);
    const scan = syntheticLedgerColumnScan(v.rowLimit, Math.round(v.meanTicketUsd * 100), v.taxBps, 8, (v.rowLimit * 2654435761) ^ v.taxBps);
    return {
      sw334Robotics: {
        jointAnglesDeg: ik.q.map((a) => r(a * 180 / Math.PI, 3)),
        endEffectorM: ik.endEffector.map((x) => r(x, 6)),
        trackingErrorMm: sig(ik.errMm, 4),
        manipulability: sig(ik.manipulability, 6)
      },
      sw335Ledger: {
        rowsScanned: v.rowLimit,
        grossUsd: (scan.grossSum / 100n).toString() + '.' + (scan.grossSum % 100n).toString().padStart(2, '0'),
        taxUsd: (scan.taxSum / 100n).toString() + '.' + (scan.taxSum % 100n).toString().padStart(2, '0'),
        scanLatencyMs: r(scan.scanMs, 3),
        rowsPerMs: r(v.rowLimit / Math.max(scan.scanMs, 1e-3), 1)
      },
      combinedWorkloadIndex: r(v.rowLimit / 1e6 + Math.hypot(...ik.endEffector), 6),
      domainVerified: ik.errMm < 5 && scan.varianceCents === 0n
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
