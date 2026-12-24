// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-593 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CAM_DRIVE_TORQUE_FLYWHEEL_593
// Title: Software #593 — PROVADIA OneJobKitsBezier Cam Profile Generator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-593",
  "safeSku": "OJK-INST-593",
  "title": "Software #593 — PROVADIA OneJobKitsBezier Cam Profile Generator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "CAM_DRIVE_TORQUE_FLYWHEEL_593",
  "strata4": [
    "360-DEG TORQUE SWEEP",
    "WORK & POWER INTEGRAL",
    "FLYWHEEL INERTIA SIZING",
    "OJK-593 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "liftMm",
      "label": "Max Cam Lift (mm)",
      "def": 29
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
      "label": "Rise event angle",
      "def": 130,
      "min": 55,
      "max": 175,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "recipMassG",
      "label": "Reciprocating valve mass",
      "def": 180,
      "min": 20,
      "max": 1500,
      "unit": "g",
      "integer": false
    },
    {
      "k": "springPreloadN",
      "label": "Valve spring preload",
      "def": 260,
      "min": 40,
      "max": 2500,
      "unit": "N",
      "integer": false
    },
    {
      "k": "springRateNPerMm",
      "label": "Spring rate",
      "def": 40,
      "min": 5,
      "max": 250,
      "unit": "N/mm",
      "integer": false
    },
    {
      "k": "speedFluctCoeff",
      "label": "Target speed ripple Cs",
      "def": 0.02,
      "min": 0.002,
      "max": 0.15,
      "unit": "Cs",
      "integer": false
    },
    {
      "k": "flywheelRadiusMm",
      "label": "Flywheel radius of gyration",
      "def": 85,
      "min": 25,
      "max": 300,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "peakPositiveTorqueNm": "N*m",
    "rmsDriveTorqueNm": "N*m",
    "cyclicEnergyFluctuationJ": "J",
    "estimatedFlywheelMassKg": "kg",
    "parasiticFrictionPowerW": "W"
  },
  "exampleInputs": [
    {
      "liftMm": 29,
      "rpm": 1800
    },
    {
      "liftMm": 39.15,
      "rpm": 1440
    },
    {
      "liftMm": 20.3,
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
    const solveTorque = (liftMm, rpm) => {
      const omega = (2 * Math.PI * rpm) / 60;
      const beta = (v.riseAngleDeg * Math.PI) / 180;
      const mKg = v.recipMassG * 0.001;
      const N = 360;
      const dTh = (2 * Math.PI) / N;
      let peakPos = -1e9, peakNeg = 1e9, sumSq = 0, sumAbs = 0, sumT = 0;
      const torques = [];
      for (let i = 0; i < N; i++) {
        const deg = i;
        let yMm = 0, dyDthMm = 0, d2yDth2Mm = 0;
        if (deg < v.riseAngleDeg) {
          const u = deg / v.riseAngleDeg;
          yMm = liftMm * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
          dyDthMm = (liftMm / beta) * (1 - Math.cos(2 * Math.PI * u));
          d2yDth2Mm = (liftMm / (beta * beta)) * (2 * Math.PI * Math.sin(2 * Math.PI * u));
        } else if (deg < v.riseAngleDeg + 20) {
          yMm = liftMm;
        } else if (deg < 2 * v.riseAngleDeg + 20) {
          const u = (deg - v.riseAngleDeg - 20) / v.riseAngleDeg;
          yMm = liftMm * (1 - u + Math.sin(2 * Math.PI * u) / (2 * Math.PI));
          dyDthMm = -(liftMm / beta) * (1 - Math.cos(2 * Math.PI * u));
          d2yDth2Mm = -(liftMm / (beta * beta)) * (2 * Math.PI * Math.sin(2 * Math.PI * u));
        }
        const fSpring = v.springPreloadN + v.springRateNPerMm * yMm;
        const fInertia = mKg * d2yDth2Mm * 0.001 * omega * omega;
        const fricNm = 0.06 * Math.abs(fSpring) * (dyDthMm !== 0 ? Math.sign(dyDthMm) : 0) * 0.006;
        const T = (fSpring + fInertia) * (dyDthMm * 0.001) + fricNm;
        torques.push(T);
        if (T > peakPos) peakPos = T;
        if (T < peakNeg) peakNeg = T;
        sumSq += T * T;
        sumAbs += Math.abs(T);
        sumT += T;
      }
      const meanT = sumT / N;
      let energy = 0, eMin = 0, eMax = 0;
      for (const T of torques) {
        energy += (T - meanT) * dTh;
        if (energy < eMin) eMin = energy;
        if (energy > eMax) eMax = energy;
      }
      const deltaEJ = eMax - eMin;
      const reqJKgM2 = deltaEJ / (v.speedFluctCoeff * omega * omega);
      const fwMassKg = reqJKgM2 / Math.pow(v.flywheelRadiusMm * 0.001, 2);
      const rmsT = Math.sqrt(sumSq / N);
      const avgPowerW = (sumAbs / N) * 0.08 * omega;
      return { peakPos, peakNeg, rmsT, meanAbsT: sumAbs / N, deltaEJ, reqJKgM2, fwMassKg, avgPowerW };
    };
    const q = solveTorque(v.liftMm, v.rpm);
    const qLift = solveTorque(v.liftMm + 1, v.rpm);
    return {
      peakPositiveTorqueNm: r(q.peakPos, 3),
      peakNegativeTorqueNm: r(q.peakNeg, 3),
      rmsDriveTorqueNm: r(q.rmsT, 3),
      meanAbsTorqueNm: r(q.meanAbsT, 3),
      cyclicEnergyFluctuationJ: r(q.deltaEJ, 3),
      requiredFlywheelInertiaKgM2: sig(q.reqJKgM2, 5),
      estimatedFlywheelMassKg: r(q.fwMassKg, 4),
      parasiticFrictionPowerW: r(q.avgPowerW, 3),
      peakToRmsTorqueRatio: r(q.peakPos / Math.max(1e-6, q.rmsT), 4),
      energySensJPerMmLift: r(qLift.deltaEJ - q.deltaEJ, 4),
      domainVerified: q.peakPos > 0 && q.deltaEJ > 0 && q.reqJKgM2 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
