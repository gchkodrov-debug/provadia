// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-573 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CAM_DOWSON_HIGGINSON_EHL_WEAR_573
// Title: Software #573 — PROVADIA OneJobKitsBezier Cam Profile Generator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-573",
  "safeSku": "OJK-INST-573",
  "title": "Software #573 — PROVADIA OneJobKitsBezier Cam Profile Generator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "CAM_DOWSON_HIGGINSON_EHL_WEAR_573",
  "strata4": [
    "ENTRAINING VELOCITY",
    "DOWSON-HIGGINSON FILM",
    "LAMBDA + ARCHARD WEAR",
    "OJK-573 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "liftMm",
      "label": "Max Cam Lift (mm)",
      "def": 24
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
      "k": "baseRadiusMm",
      "label": "Cam base circle radius",
      "def": 32,
      "min": 15,
      "max": 120,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "faceWidthMm",
      "label": "Lobe width",
      "def": 14,
      "min": 4,
      "max": 50,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "oilViscPas",
      "label": "Lubricant dynamic viscosity",
      "def": 0.012,
      "min": 0.002,
      "max": 0.25,
      "unit": "Pa*s",
      "integer": false
    },
    {
      "k": "alphaGpaInv",
      "label": "Pressure-viscosity coeff",
      "def": 21,
      "min": 8,
      "max": 40,
      "unit": "1/GPa",
      "integer": false
    },
    {
      "k": "eModulusGpa",
      "label": "Elastic modulus",
      "def": 207,
      "min": 70,
      "max": 350,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "compositeRoughUm",
      "label": "RMS surface roughness",
      "def": 0.22,
      "min": 0.04,
      "max": 1.5,
      "unit": "um",
      "integer": false
    },
    {
      "k": "springPreloadN",
      "label": "Valve spring preload",
      "def": 300,
      "min": 40,
      "max": 3000,
      "unit": "N",
      "integer": false
    },
    {
      "k": "springRateNPerMm",
      "label": "Spring rate",
      "def": 38,
      "min": 5,
      "max": 300,
      "unit": "N/mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "entrainingVelocityMs": "m/s",
    "minOilFilmThicknessUm": "um",
    "noseHertzStressMpa": "MPa",
    "blokFlashTempRiseC": "C"
  },
  "exampleInputs": [
    {
      "liftMm": 24,
      "rpm": 1800
    },
    {
      "liftMm": 32.4,
      "rpm": 1440
    },
    {
      "liftMm": 16.8,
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
    const evalEhl = (liftMm, rpm) => {
      const omega = (2 * Math.PI * rpm) / 60;
      const rNoseM = Math.max(0.003, (v.baseRadiusMm - 0.38 * liftMm) * 0.001);
      const ueMs = 0.5 * rNoseM * omega;
      const eStarPa = (v.eModulusGpa * 1e9) / (2 * (1 - 0.09));
      const widthM = v.faceWidthMm * 0.001;
      const loadN = v.springPreloadN + v.springRateNPerMm * liftMm;
      const wPerM = loadN / widthM;
      const U = (v.oilViscPas * ueMs) / (eStarPa * rNoseM);
      const G = (v.alphaGpaInv * 1e-9) * eStarPa;
      const W = wPerM / (eStarPa * rNoseM);
      const hMinM = 2.65 * rNoseM * Math.pow(U, 0.7) * Math.pow(G, 0.54) * Math.pow(W, -0.13);
      const hMinUm = hMinM * 1e6;
      const lambdaRatio = hMinUm / v.compositeRoughUm;
      const hertzMpa = Math.sqrt((loadN * eStarPa) / (Math.PI * widthM * rNoseM)) / 1e6;
      const slideDistPerCycleM = 0.004 * liftMm * 0.001 * 1000;
      const archardWearMm3Per1M = ((1.2e-7 * loadN * slideDistPerCycleM * 1e6) / 6.5e9) * 1e9;
      const flashTempC = (0.06 * loadN * ueMs) / (widthM * 18000);
      return { rNoseMm: rNoseM * 1000, ueMs, loadN, U, hMinUm, lambdaRatio, hertzMpa, archardWearMm3Per1M, flashTempC };
    };
    const e = evalEhl(v.liftMm, v.rpm);
    const eRpm = evalEhl(v.liftMm, v.rpm + 100);
    return {
      noseRadiusEstMm: r(e.rNoseMm, 3),
      entrainingVelocityMs: r(e.ueMs, 4),
      noseStaticLoadN: r(e.loadN, 2),
      dimensionlessSpeedU: sig(e.U, 4),
      minOilFilmThicknessUm: r(e.hMinUm, 4),
      filmLambdaRatio: r(e.lambdaRatio, 4),
      noseHertzStressMpa: r(e.hertzMpa, 2),
      archardWearPerMillionMm3: r(e.archardWearMm3Per1M, 5),
      blokFlashTempRiseC: r(e.flashTempC, 3),
      filmSensUmPer100Rpm: r(eRpm.hMinUm - e.hMinUm, 5),
      domainVerified: e.hMinUm > 0 && e.lambdaRatio > 0 && e.ueMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
