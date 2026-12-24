// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-543 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CAM_HERTZIAN_CONTACT_STRESS_543
// Title: Software #543 — PROVADIA OneJobKitsBezier Cam Profile Generator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-543",
  "safeSku": "OJK-INST-543",
  "title": "Software #543 — PROVADIA OneJobKitsBezier Cam Profile Generator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "CAM_HERTZIAN_CONTACT_STRESS_543",
  "strata4": [
    "CYCLOIDAL PROFILE",
    "CURVATURE RADIUS SOLVE",
    "HERTZIAN CONTACT STRESS",
    "OJK-543 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "liftMm",
      "label": "Max Cam Lift (mm)",
      "def": 16.5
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
      "label": "Cam rise angle",
      "def": 130,
      "min": 50,
      "max": 180,
      "unit": "deg",
      "integer": false
    },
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
      "k": "rollerRadiusMm",
      "label": "Roller follower radius",
      "def": 10,
      "min": 4,
      "max": 40,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "faceWidthMm",
      "label": "Cam lobe face width",
      "def": 14,
      "min": 4,
      "max": 60,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "springPreloadN",
      "label": "Valve spring preload",
      "def": 280,
      "min": 50,
      "max": 3000,
      "unit": "N",
      "integer": false
    },
    {
      "k": "springRateNPerMm",
      "label": "Spring rate",
      "def": 42,
      "min": 5,
      "max": 300,
      "unit": "N/mm",
      "integer": false
    },
    {
      "k": "recipMassG",
      "label": "Effective reciprocating mass",
      "def": 185,
      "min": 20,
      "max": 1500,
      "unit": "g",
      "integer": false
    },
    {
      "k": "eModulusGpa",
      "label": "Steel elastic modulus",
      "def": 207,
      "min": 70,
      "max": 400,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "poissonRatio",
      "label": "Poisson ratio",
      "def": 0.3,
      "min": 0.15,
      "max": 0.45,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "allowableHertzMpa",
      "label": "Surface fatigue limit",
      "def": 1650,
      "min": 400,
      "max": 3000,
      "unit": "MPa",
      "integer": false
    }
  ],
  "outputUnits": {
    "minCamRadiusCurvatureMm": "mm",
    "peakHertzStressMpa": "MPa",
    "maxSubsurfaceShearMpa": "MPa",
    "contactHalfWidthMm": "mm"
  },
  "exampleInputs": [
    {
      "liftMm": 16.5,
      "rpm": 1800
    },
    {
      "liftMm": 22.275,
      "rpm": 1440
    },
    {
      "liftMm": 11.55,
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
    const evalHertz = (liftMm, rpm) => {
      const omega = (2 * Math.PI * rpm) / 60;
      const beta = (v.riseAngleDeg * Math.PI) / 180;
      const eStarPa = (v.eModulusGpa * 1e9) / (2 * (1 - v.poissonRatio * v.poissonRatio));
      const mKg = v.recipMassG * 0.001;
      const rp = v.baseRadiusMm + v.rollerRadiusMm;
      const widthM = v.faceWidthMm * 0.001;
      let minRhoMm = Infinity, maxSigmaMpa = 0, maxForceN = 0, maxHalfWidthMm = 0, flankSigmaMpa = 0, flankForceN = 0, sumSigma = 0;
      const steps = 180;
      for (let i = 0; i <= steps; i++) {
        const th = (i / steps) * beta;
        const u = th / beta;
        const yMm = liftMm * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
        const dyDth = (liftMm / beta) * (1 - Math.cos(2 * Math.PI * u));
        const d2yDth2 = (liftMm / (beta * beta)) * (2 * Math.PI * Math.sin(2 * Math.PI * u));
        const R = rp + yMm;
        const num = Math.pow(R * R + dyDth * dyDth, 1.5);
        const den = R * R + 2 * dyDth * dyDth - R * d2yDth2;
        const rhoPitchMm = num / Math.max(1e-6, den);
        const rhoCamMm = rhoPitchMm - v.rollerRadiusMm;
        if (rhoCamMm < minRhoMm) minRhoMm = rhoCamMm;
        const accMs2 = d2yDth2 * 0.001 * omega * omega;
        const forceN = Math.max(1, v.springPreloadN + v.springRateNPerMm * yMm + mKg * accMs2);
        const invReffM = (1 / Math.max(0.5, rhoCamMm) + 1 / v.rollerRadiusMm) * 1000;
        const rEffM = 1 / invReffM;
        const sigmaPa = Math.sqrt((forceN * eStarPa) / (Math.PI * widthM * rEffM));
        const sigmaMpa = sigmaPa / 1e6;
        const bMm = Math.sqrt((4 * forceN * rEffM) / (Math.PI * widthM * eStarPa)) * 1000;
        sumSigma += sigmaMpa;
        if (d2yDth2 > 0 && sigmaMpa > flankSigmaMpa) { flankSigmaMpa = sigmaMpa; flankForceN = forceN; }
        if (sigmaMpa > maxSigmaMpa) { maxSigmaMpa = sigmaMpa; maxForceN = forceN; maxHalfWidthMm = bMm; }
      }
      return { minRhoMm, maxSigmaMpa, maxForceN, maxHalfWidthMm, flankSigmaMpa, flankForceN, meanSigmaMpa: sumSigma / (steps + 1) };
    };
    const h = evalHertz(v.liftMm, v.rpm);
    if (h.minRhoMm <= 0.5) return { __invalid: 'cam undercut detected: minimum radius of curvature <= 0.5 mm (increase baseRadiusMm or reduce liftMm)' };
    const hLift = evalHertz(v.liftMm + 1, v.rpm);
    const hRpm = evalHertz(v.liftMm, v.rpm + 100);
    const maxSubShearMpa = 0.304 * h.maxSigmaMpa;
    const shearDepthMm = 0.786 * h.maxHalfWidthMm;
    const pittingSf = v.allowableHertzMpa / h.maxSigmaMpa;
    return {
      minCamRadiusCurvatureMm: r(h.minRhoMm, 3),
      peakContactForceN: r(h.maxForceN, 2),
      flankDynamicForceN: r(h.flankForceN, 2),
      peakHertzStressMpa: r(h.maxSigmaMpa, 2),
      flankHertzStressMpa: r(h.flankSigmaMpa, 2),
      meanRiseHertzStressMpa: r(h.meanSigmaMpa, 2),
      contactHalfWidthMm: r(h.maxHalfWidthMm, 4),
      maxSubsurfaceShearMpa: r(maxSubShearMpa, 2),
      shearDepthMm: r(shearDepthMm, 4),
      pittingSafetyFactor: r(pittingSf, 4),
      stressSensMpaPerMmLift: r(hLift.maxSigmaMpa - h.maxSigmaMpa, 3),
      flankStressSensMpaPer100Rpm: r(hRpm.flankSigmaMpa - h.flankSigmaMpa, 3),
      domainVerified: h.minRhoMm > 0.5 && h.maxSigmaMpa > 0 && h.maxHalfWidthMm > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
