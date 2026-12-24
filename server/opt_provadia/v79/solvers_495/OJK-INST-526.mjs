// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-526 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: COLEBROOK_WHITE_DARCY_HEADLOSS_526
// Title: Software #526 — PROVADIA OneJobKitsHydraulic Pipe Balance v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-526",
  "safeSku": "OJK-INST-526",
  "title": "Software #526 — PROVADIA OneJobKitsHydraulic Pipe Balance v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "COLEBROOK_WHITE_DARCY_HEADLOSS_526",
  "strata4": [
    "REYNOLDS REGIME CHECK",
    "COLEBROOK-WHITE ITERATION",
    "HEAD LOSS & WALL SHEAR",
    "OJK-526 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "flowLps",
      "label": "Flow Rate (L/s)",
      "def": 18.4
    },
    {
      "k": "pipeDiaMm",
      "label": "Pipe Inner Dia (mm)",
      "def": 125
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
      "k": "roughnessMm",
      "label": "Absolute pipe roughness",
      "def": 0.045,
      "min": 0.001,
      "max": 10,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "lengthM",
      "label": "Pipe segment length",
      "def": 100,
      "min": 1,
      "max": 20000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "kinViscM2s",
      "label": "Kinematic viscosity",
      "def": 0.000001004,
      "min": 2e-7,
      "max": 0.0005,
      "unit": "m2/s",
      "integer": false
    },
    {
      "k": "fluidDensityKgM3",
      "label": "Fluid density",
      "def": 998.2,
      "min": 600,
      "max": 1800,
      "unit": "kg/m3",
      "integer": false
    }
  ],
  "outputUnits": {
    "flowVelocityMs": "m/s",
    "headLossM": "m",
    "pressureDropKpa": "kPa",
    "wallShearStressPa": "Pa",
    "frictionPowerLossW": "W"
  },
  "exampleInputs": [
    {
      "flowLps": 18.4,
      "pipeDiaMm": 125
    },
    {
      "flowLps": 24.84,
      "pipeDiaMm": 100
    },
    {
      "flowLps": 12.88,
      "pipeDiaMm": 187.5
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
    const solveHead = (qLps, dMm) => {
      const Q = qLps / 1000, D = dMm / 1000;
      const area = Math.PI * D * D / 4;
      const vel = Q / area;
      const Re = (vel * D) / v.kinViscM2s;
      const relRough = (v.roughnessMm / 1000) / D;
      let fSwamee = Re < 2300 ? 64 / Math.max(Re, 1e-6) : 0.25 / Math.pow(Math.log10(relRough / 3.7 + 5.74 / Math.pow(Re, 0.9)), 2);
      let f = fSwamee;
      if (Re >= 4000) {
        for (let k = 0; k < 25; k++) {
          const invSqrt = -2 * Math.log10(relRough / 3.7 + 2.51 / (Re * Math.sqrt(f)));
          const nextF = 1 / (invSqrt * invSqrt);
          const resid = Math.abs(nextF - f);
          f = nextF;
          if (resid < 1e-12) break;
        }
      } else if (Re > 2300) {
        const w = (Re - 2300) / 1700;
        const fLam = 64 / Re;
        const fTurb = 0.25 / Math.pow(Math.log10(relRough / 3.7 + 5.74 / Math.pow(4000, 0.9)), 2);
        f = fLam * (1 - w) + fTurb * w;
      }
      const velHeadM = (vel * vel) / (2 * G);
      const hfM = f * (v.lengthM / D) * velHeadM;
      const dpKpa = (v.fluidDensityKgM3 * G * hfM) / 1000;
      const tauPa = (f * v.fluidDensityKgM3 * vel * vel) / 8;
      const hydGradMPerKm = (hfM / v.lengthM) * 1000;
      const powerLossW = v.fluidDensityKgM3 * G * Q * hfM;
      return { Q, D, area, vel, Re, relRough, f, fSwamee, velHeadM, hfM, dpKpa, tauPa, hydGradMPerKm, powerLossW };
    };
    const cur = solveHead(v.flowLps, v.pipeDiaMm);
    const dSens = (solveHead(v.flowLps, v.pipeDiaMm + 1).hfM - cur.hfM);
    const qSens = (solveHead(v.flowLps + 0.5, v.pipeDiaMm).hfM - cur.hfM) / 0.5;
    const swameeDeltaPct = (Math.abs(cur.f - cur.fSwamee) / Math.max(cur.f, 1e-9)) * 100;
    return {
      crossSectionAreaCm2: r(cur.area * 1e4, 2),
      flowVelocityMs: r(cur.vel, 3),
      reynoldsNumber: r(cur.Re, 0),
      relativeRoughnessPpm: r(cur.relRough * 1e6, 2),
      darcyFrictionFactor: r(cur.f, 6),
      swameeColebrookDeltaPct: r(swameeDeltaPct, 4),
      velocityHeadM: r(cur.velHeadM, 4),
      headLossM: r(cur.hfM, 4),
      hydraulicGradientMPerKm: r(cur.hydGradMPerKm, 3),
      pressureDropKpa: r(cur.dpKpa, 3),
      wallShearStressPa: r(cur.tauPa, 3),
      frictionPowerLossW: r(cur.powerLossW, 2),
      dHeadLossPerMmDia: r(dSens, 5),
      dHeadLossPerLps: r(qSens, 4),
      domainVerified: cur.f > 0 && cur.vel > 0 && cur.hfM > 0 && cur.dpKpa > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
