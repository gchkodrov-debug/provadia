// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-566 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: HARDY_CROSS_PARALLEL_LOOP_BALANCER_566
// Title: Software #566 — PROVADIA OneJobKitsHydraulic Pipe Balance v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-566",
  "safeSku": "OJK-INST-566",
  "title": "Software #566 — PROVADIA OneJobKitsHydraulic Pipe Balance v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "HARDY_CROSS_PARALLEL_LOOP_BALANCER_566",
  "strata4": [
    "BRANCH RESISTANCE INIT",
    "HARDY-CROSS ITERATIONS",
    "HEAD EQUALIZATION & POWER",
    "OJK-566 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "flowLps",
      "label": "Flow Rate (L/s)",
      "def": 34.4
    },
    {
      "k": "pipeDiaMm",
      "label": "Pipe Inner Dia (mm)",
      "def": 225
    }
  ],
  "inputConstraints": [
    {
      "k": "flowLps",
      "type": "number",
      "min": 0.2,
      "max": 1000,
      "unit": "L/s",
      "integer": false
    },
    {
      "k": "pipeDiaMm",
      "type": "number",
      "min": 15,
      "max": 2000,
      "unit": "mm",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "branchALenM",
      "label": "Primary branch A length",
      "def": 140,
      "min": 10,
      "max": 5000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "branchBLenM",
      "label": "Parallel branch B length",
      "def": 195,
      "min": 10,
      "max": 5000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "branchBDiaRatio",
      "label": "Branch B/A diameter ratio",
      "def": 0.78,
      "min": 0.35,
      "max": 1.5,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "roughnessMm",
      "label": "Pipe roughness",
      "def": 0.08,
      "min": 0.005,
      "max": 8,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "minorLossK",
      "label": "Per-branch valve/tee K",
      "def": 3.5,
      "min": 0,
      "max": 25,
      "unit": "K",
      "integer": false
    }
  ],
  "outputUnits": {
    "branchAFlowLps": "L/s",
    "branchBFlowLps": "L/s",
    "equalizedHeadLossM": "m",
    "totalLoopPowerLossW": "W"
  },
  "exampleInputs": [
    {
      "flowLps": 34.4,
      "pipeDiaMm": 225
    },
    {
      "flowLps": 46.44,
      "pipeDiaMm": 180
    },
    {
      "flowLps": 24.08,
      "pipeDiaMm": 337.5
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
    const G = 9.80665;
    const branchLoss = (qM3s, D, L) => {
      const sgn = qM3s >= 0 ? 1 : -1;
      const qAbs = Math.max(1e-7, Math.abs(qM3s));
      const A = Math.PI * D * D / 4;
      const vel = qAbs / A;
      const Re = (vel * D) / 1.004e-6;
      const f = Re < 2300 ? 64 / Math.max(Re, 1) : 0.25 / Math.pow(Math.log10((v.roughnessMm / 1000) / (3.7 * D) + 5.74 / Math.pow(Re, 0.9)), 2);
      const kTot = f * (L / D) + v.minorLossK;
      const hf = sgn * kTot * (vel * vel) / (2 * G);
      const dhfDq = 2 * Math.abs(hf) / qAbs;
      return { hf, dhfDq, vel, f, minorFrac: v.minorLossK / kTot };
    };
    const balance = (qLps, dMm) => {
      const Qtot = qLps / 1000;
      const Da = dMm / 1000, Db = Da * v.branchBDiaRatio;
      let qa = Qtot * 0.62;
      for (let it = 0; it < 40; it++) {
        const qb = Qtot - qa;
        const la = branchLoss(qa, Da, v.branchALenM);
        const lb = branchLoss(qb, Db, v.branchBLenM);
        const dq = -(la.hf - lb.hf) / (la.dhfDq + lb.dhfDq);
        qa = Math.max(1e-5, Math.min(Qtot - 1e-5, qa + dq));
        if (Math.abs(dq) < 1e-9) break;
      }
      const qb = Qtot - qa;
      const ra = branchLoss(qa, Da, v.branchALenM);
      const rb = branchLoss(qb, Db, v.branchBLenM);
      const headImbalanceMm = Math.abs(ra.hf - rb.hf) * 1000;
      const powerDissW = 998.2 * G * Qtot * 0.5 * (ra.hf + rb.hf);
      return { qaLps: qa * 1000, qbLps: qb * 1000, shareAPct: (qa / Qtot) * 100, va: ra.vel, vb: rb.vel, hfA: ra.hf, hfB: rb.hf, minorShareAPct: ra.minorFrac * 100, headImbalanceMm, powerDissW };
    };
    const b0 = balance(v.flowLps, v.pipeDiaMm);
    const bD = balance(v.flowLps, v.pipeDiaMm + 10);
    const dSharePer10mm = bD.shareAPct - b0.shareAPct;
    return {
      branchAFlowLps: r(b0.qaLps, 3),
      branchBFlowLps: r(b0.qbLps, 3),
      branchASharePct: r(b0.shareAPct, 3),
      branchAVelocityMs: r(b0.va, 3),
      branchBVelocityMs: r(b0.vb, 3),
      equalizedHeadLossM: r(0.5 * (b0.hfA + b0.hfB), 4),
      branchAMinorLossPct: r(b0.minorShareAPct, 2),
      loopHeadResidualMm: r(b0.headImbalanceMm, 5),
      totalLoopPowerLossW: r(b0.powerDissW, 2),
      dBranchASharePer10mm: r(dSharePer10mm, 4),
      domainVerified: Math.abs(b0.qaLps + b0.qbLps - v.flowLps) < 0.01 && b0.headImbalanceMm < 1.0 && b0.powerDissW > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
