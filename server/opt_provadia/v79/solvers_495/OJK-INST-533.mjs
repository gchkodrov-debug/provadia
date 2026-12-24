// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-533 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CAM_QUINTIC_BEZIER_KINEMATICS_533
// Title: Software #533 — PROVADIA OneJobKitsBezier Cam Profile Generator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-533",
  "safeSku": "OJK-INST-533",
  "title": "Software #533 — PROVADIA OneJobKitsBezier Cam Profile Generator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "CAM_QUINTIC_BEZIER_KINEMATICS_533",
  "strata4": [
    "RISE LAW INTAKE",
    "BERNSTEIN POLYNOMIAL EVAL",
    "DERIVATIVE EXTREMES",
    "OJK-533 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "liftMm",
      "label": "Max Cam Lift (mm)",
      "def": 14
    },
    {
      "k": "rpm",
      "label": "Camshaft RPM",
      "def": 1800
    }
  ],
  "inputConstraints": [
    {
      "k": "liftMm",
      "type": "number",
      "min": 0.5,
      "max": 100,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "rpm",
      "type": "number",
      "min": 60,
      "max": 20000,
      "unit": "rpm",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "riseAngleDeg",
      "label": "Cam rise event duration",
      "def": 120,
      "min": 45,
      "max": 180,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "dwellAngleDeg",
      "label": "Top dwell angle",
      "def": 20,
      "min": 0,
      "max": 90,
      "unit": "deg",
      "integer": false
    }
  ],
  "outputUnits": {
    "peakVelocityMs": "m/s",
    "peakPositiveAccelMs2": "m/s2",
    "peakAccelG": "g",
    "peakJerkMs3": "m/s3",
    "liftTimeAreaMmDeg": "mm*deg"
  },
  "exampleInputs": [
    {
      "liftMm": 14,
      "rpm": 1800
    },
    {
      "liftMm": 18.9,
      "rpm": 1440
    },
    {
      "liftMm": 9.8,
      "rpm": 2700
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
    const evalQuintic = (u) => {
      const u2 = u * u, u3 = u2 * u, u4 = u3 * u, u5 = u4 * u;
      return {
        s: 10 * u3 - 15 * u4 + 6 * u5,
        ds: 30 * u2 - 60 * u3 + 30 * u4,
        dds: 60 * u - 180 * u2 + 120 * u3,
        ddds: 60 - 360 * u + 360 * u2
      };
    };
    const solveCam = (liftMm, rpm) => {
      const L = liftMm * 0.001;
      const omega = (2 * Math.PI * rpm) / 60;
      const beta = (v.riseAngleDeg * Math.PI) / 180;
      const riseSec = beta / omega;
      const samples = 240;
      let maxVel = 0, maxPosAcc = 0, maxNegAcc = 0, maxJerk = 0, areaMmDeg = 0;
      const dDeg = v.riseAngleDeg / samples;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const q = evalQuintic(u);
        const vel = (L / riseSec) * q.ds;
        const acc = (L / (riseSec * riseSec)) * q.dds;
        const jrk = (L / (riseSec * riseSec * riseSec)) * q.ddds;
        if (Math.abs(vel) > maxVel) maxVel = Math.abs(vel);
        if (acc > maxPosAcc) maxPosAcc = acc;
        if (acc < maxNegAcc) maxNegAcc = acc;
        if (Math.abs(jrk) > maxJerk) maxJerk = Math.abs(jrk);
        const w = i === 0 || i === samples ? 0.5 : 1;
        areaMmDeg += w * liftMm * q.s * dDeg;
      }
      const totalArea = areaMmDeg * 2 + liftMm * v.dwellAngleDeg;
      return {
        riseMs: riseSec * 1000,
        omega,
        maxVel,
        maxPosAcc,
        maxNegAcc,
        peakAccG: Math.max(maxPosAcc, Math.abs(maxNegAcc)) / 9.80665,
        maxJerk,
        totalAreaMmDeg: totalArea,
        meanRiseVelMs: L / riseSec,
        specificPowerIndex: maxVel * maxPosAcc
      };
    };
    const c = solveCam(v.liftMm, v.rpm);
    const cRpm = solveCam(v.liftMm, v.rpm + 100);
    const cLift = solveCam(v.liftMm + 1, v.rpm);
    return {
      angularVelocityRadS: r(c.omega, 3),
      riseDurationMs: r(c.riseMs, 4),
      meanRiseVelocityMs: r(c.meanRiseVelMs, 4),
      peakVelocityMs: r(c.maxVel, 4),
      peakPositiveAccelMs2: r(c.maxPosAcc, 2),
      peakNegativeAccelMs2: r(c.maxNegAcc, 2),
      peakAccelG: r(c.peakAccG, 3),
      peakJerkMs3: r(c.maxJerk, 0),
      liftTimeAreaMmDeg: r(c.totalAreaMmDeg, 3),
      inertialPowerFluxWPerKg: r(c.specificPowerIndex, 2),
      accelSensGPer100Rpm: r(cRpm.peakAccG - c.peakAccG, 4),
      accelSensGPerMmLift: r(cLift.peakAccG - c.peakAccG, 4),
      domainVerified: c.maxPosAcc > 0 && c.maxNegAcc < 0 && c.totalAreaMmDeg > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
