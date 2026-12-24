// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-553 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CAM_VALVE_SPRING_SURGE_FLOAT_553
// Title: Software #553 — PROVADIA OneJobKitsBezier Cam Profile Generator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-553",
  "safeSku": "OJK-INST-553",
  "title": "Software #553 — PROVADIA OneJobKitsBezier Cam Profile Generator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "CAM_VALVE_SPRING_SURGE_FLOAT_553",
  "strata4": [
    "HELICAL SPRING RATE",
    "NATURAL SURGE MODE",
    "FLOAT ONSET MARGIN",
    "OJK-553 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "liftMm",
      "label": "Max Cam Lift (mm)",
      "def": 19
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
      "k": "wireDiaMm",
      "label": "Spring wire diameter",
      "def": 4,
      "min": 1.5,
      "max": 15,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "meanCoilDiaMm",
      "label": "Mean coil diameter",
      "def": 26,
      "min": 10,
      "max": 100,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "activeCoils",
      "label": "Active coils",
      "def": 6,
      "min": 3,
      "max": 16,
      "unit": "coils",
      "integer": false
    },
    {
      "k": "valvetrainMassG",
      "label": "Effective reciprocating mass",
      "def": 165,
      "min": 25,
      "max": 1200,
      "unit": "g",
      "integer": false
    },
    {
      "k": "preloadN",
      "label": "Installed valve seat preload",
      "def": 260,
      "min": 40,
      "max": 2000,
      "unit": "N",
      "integer": false
    },
    {
      "k": "riseAngleDeg",
      "label": "Cam rise angle",
      "def": 125,
      "min": 50,
      "max": 180,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "shearModulusGpa",
      "label": "Wire shear modulus G",
      "def": 79.3,
      "min": 40,
      "max": 120,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "steelDensityKgM3",
      "label": "Wire density",
      "def": 7850,
      "min": 4000,
      "max": 9000,
      "unit": "kg/m3",
      "integer": false
    }
  ],
  "outputUnits": {
    "camshaftFreqHz": "Hz",
    "peakSpringForceN": "N",
    "wahlPeakShearStressMpa": "MPa",
    "storedElasticEnergyJ": "J",
    "floatOnsetRpm": "rpm"
  },
  "exampleInputs": [
    {
      "liftMm": 19,
      "rpm": 1800
    },
    {
      "liftMm": 25.65,
      "rpm": 1440
    },
    {
      "liftMm": 13.3,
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
    const d = v.wireDiaMm * 0.001, D = v.meanCoilDiaMm * 0.001, na = v.activeCoils;
    const G = v.shearModulusGpa * 1e9;
    const kNm = (G * Math.pow(d, 4)) / (8 * Math.pow(D, 3) * na);
    const kNPerMm = kNm / 1000;
    const C = D / d;
    const wahl = (4 * C - 1) / (4 * C - 4) + 0.615 / C;
    const springActiveMassKg = (Math.PI * Math.PI * d * d * D * na * v.steelDensityKgM3) / 4;
    const fnHz = (d / (2 * Math.PI * D * D * na)) * Math.sqrt((G * 2) / v.steelDensityKgM3);
    const mEffKg = v.valvetrainMassG * 0.001 + springActiveMassKg / 3;
    const evalDyn = (liftMm, rpm) => {
      const omega = (2 * Math.PI * rpm) / 60;
      const beta = (v.riseAngleDeg * Math.PI) / 180;
      const peakNegAccMs2 = ((Math.PI * Math.PI * liftMm * 0.001) / (2 * beta * beta)) * omega * omega;
      const inertiaAtNoseN = mEffKg * peakNegAccMs2;
      const peakSpringForceN = v.preloadN + kNPerMm * liftMm;
      const floatMarginN = peakSpringForceN - inertiaAtNoseN;
      const shearMpa = (wahl * 8 * peakSpringForceN * D) / (Math.PI * Math.pow(d, 3)) / 1e6;
      const energyJ = 0.5 * kNm * Math.pow(liftMm * 0.001, 2) + v.preloadN * (liftMm * 0.001);
      const floatOmega = Math.sqrt(peakSpringForceN / Math.max(1e-9, mEffKg * ((Math.PI * Math.PI * liftMm * 0.001) / (2 * beta * beta))));
      const floatRpm = (floatOmega * 60) / (2 * Math.PI);
      const camHz = rpm / 60;
      const harmonicOrder = fnHz / camHz;
      return { peakSpringForceN, inertiaAtNoseN, floatMarginN, shearMpa, energyJ, floatRpm, camHz, harmonicOrder, floatPct: ((floatRpm - rpm) / floatRpm) * 100 };
    };
    const s = evalDyn(v.liftMm, v.rpm);
    const sLift = evalDyn(v.liftMm + 1, v.rpm);
    return {
      camshaftFreqHz: r(s.camHz, 3),
      surgeHarmonicOrder: r(s.harmonicOrder, 3),
      peakSpringForceN: r(s.peakSpringForceN, 2),
      noseInertiaForceN: r(s.inertiaAtNoseN, 2),
      floatMarginForceN: r(s.floatMarginN, 2),
      wahlPeakShearStressMpa: r(s.shearMpa, 2),
      storedElasticEnergyJ: r(s.energyJ, 4),
      floatOnsetRpm: r(s.floatRpm, 1),
      rpmSafetyMarginPct: r(s.floatPct, 2),
      forceMarginSensNPerMm: r(sLift.floatMarginN - s.floatMarginN, 3),
      domainVerified: s.peakSpringForceN > v.preloadN && s.floatRpm > 0 && s.shearMpa > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
