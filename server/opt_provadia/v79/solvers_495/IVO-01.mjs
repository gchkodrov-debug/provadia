// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: IVO-01 | Lane: LANE_16_AUTO_EV_RAIL | Algorithm: ROVER_GRADE_TRACTION_DOWNHILL_STOP_SHUNT_TELEMETRY_IVO
// Title: IVO-01 — Ivo v44 Kinematics & Halite Shunt Telemetry Workbench
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "IVO-01",
  "safeSku": "IVO-01",
  "title": "IVO-01 — Ivo v44 Kinematics & Halite Shunt Telemetry Workbench",
  "lane": "LANE_16_AUTO_EV_RAIL",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 79,
  "domainAlgorithm": "ROVER_GRADE_TRACTION_DOWNHILL_STOP_SHUNT_TELEMETRY_IVO",
  "strata4": [
    "GRADE + ROLLING RESISTANCE",
    "WHEEL TORQUE + TRACTION MARGIN",
    "DOWNHILL STOPPING ENVELOPE",
    "SHUNT CURRENT TELEMETRY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "velocityMs",
      "label": "Rover Speed (m/s)",
      "def": 18
    },
    {
      "k": "inclineDeg",
      "label": "Halite Ramp Grade (deg)",
      "def": 6.5
    }
  ],
  "inputConstraints": [
    {
      "k": "velocityMs",
      "type": "number",
      "min": 0.1,
      "max": 60,
      "unit": "m/s rover speed",
      "integer": false
    },
    {
      "k": "inclineDeg",
      "type": "number",
      "min": -35,
      "max": 35,
      "unit": "deg ramp grade (+ uphill)",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "massKg",
      "label": "Rover mass",
      "def": 950,
      "min": 20,
      "max": 50000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "crr",
      "label": "Rolling resistance on halite",
      "def": 0.035,
      "min": 0.005,
      "max": 0.3,
      "unit": "-",
      "integer": false
    },
    {
      "k": "muSalt",
      "label": "Tyre-halite friction",
      "def": 0.45,
      "min": 0.05,
      "max": 1.2,
      "unit": "-",
      "integer": false
    },
    {
      "k": "wheelRadiusM",
      "label": "Wheel radius",
      "def": 0.45,
      "min": 0.05,
      "max": 2,
      "unit": "m",
      "integer": false
    },
    {
      "k": "motorEff",
      "label": "Motor + gearbox efficiency",
      "def": 0.85,
      "min": 0.3,
      "max": 0.99,
      "unit": "-",
      "integer": false
    },
    {
      "k": "busVoltage",
      "label": "Traction bus voltage",
      "def": 48,
      "min": 12,
      "max": 1000,
      "unit": "V",
      "integer": false
    },
    {
      "k": "shuntMilliOhm",
      "label": "Current shunt resistance",
      "def": 0.5,
      "min": 0.01,
      "max": 100,
      "unit": "mOhm",
      "integer": false
    },
    {
      "k": "rampLengthM",
      "label": "Ramp length",
      "def": 120,
      "min": 1,
      "max": 10000,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "velocityMs": 18,
      "inclineDeg": 6.5
    },
    {
      "velocityMs": 24.3,
      "inclineDeg": 5.2
    },
    {
      "velocityMs": 12.6,
      "inclineDeg": 9.75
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
    const G = 9.81, th = v.inclineDeg * Math.PI / 180;
    const Fg = v.massKg * G * Math.sin(th), Fr = v.crr * v.massKg * G * Math.cos(th);
    const Ft = Fg + Fr;
    const torque = Ft * v.wheelRadiusM / 4;
    const mechKw = Ft * v.velocityMs / 1000;
    const elecKw = mechKw >= 0 ? mechKw / v.motorEff : mechKw * v.motorEff;
    const tractionUse = Math.abs(Ft) / (v.muSalt * v.massKg * G * Math.cos(th));
    const decelDown = G * (v.muSalt * Math.cos(th) + Math.sin(-Math.abs(th)));
    const stopDown = decelDown > 0 ? v.velocityMs ** 2 / (2 * decelDown) : null;
    if (stopDown === null) return { __invalid: 'grade exceeds friction: rover cannot hold on the downhill ramp' };
    const currentA = elecKw * 1000 / v.busVoltage;
    const shuntMv = currentA * v.shuntMilliOhm;
    const climbS = v.rampLengthM / v.velocityMs;
    return {
      gradeForceN: r(Fg, 2),
      rollingForceN: r(Fr, 2),
      tractiveForceN: r(Ft, 2),
      wheelTorqueNm: r(torque, 3),
      electricalPowerKw: r(elecKw, 4),
      tractionUtilization: r(tractionUse, 4),
      downhillStopDistanceM: r(stopDown, 3),
      rampTraverseS: r(climbS, 2),
      rampEnergyWh: r(elecKw * climbS / 3.6, 3),
      busCurrentA: r(currentA, 3),
      shuntDropMv: r(shuntMv, 4),
      shuntDissipationW: r(currentA * currentA * v.shuntMilliOhm / 1000, 5),
      domainVerified: tractionUse < 1 && stopDown > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
