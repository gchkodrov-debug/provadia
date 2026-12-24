// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #936 | Lane: LANE_19_MARITIME_HYDROSTATICS | Algorithm: GERSTNER_DISPERSION_OPTICAL_CAUSTICS_LAB
// Title: #936 — Volumetric Waterfall, Gerstner Ocean & Caustics Shader Lab
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#936",
  "safeSku": "_936",
  "title": "#936 — Volumetric Waterfall, Gerstner Ocean & Caustics Shader Lab",
  "lane": "LANE_19_MARITIME_HYDROSTATICS",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 249,
  "domainAlgorithm": "GERSTNER_DISPERSION_OPTICAL_CAUSTICS_LAB",
  "strata4": [
    "LINEAR DISPERSION RELATION",
    "STOKES & MICHE BREAKING",
    "ENERGY & POWER FLUX",
    "FRESNEL & CAUSTICS OPTICS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "wavelengthM",
      "label": "Wave Length (m)",
      "def": 28
    },
    {
      "k": "amplitudeM",
      "label": "Wave Amplitude (m)",
      "def": 1.4
    }
  ],
  "inputConstraints": [
    {
      "k": "wavelengthM",
      "type": "number",
      "min": 0.5,
      "max": 400,
      "unit": "m wavelength lambda",
      "integer": false
    },
    {
      "k": "amplitudeM",
      "type": "number",
      "min": 0.02,
      "max": 20,
      "unit": "m wave amplitude A",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "waterDepthM",
      "label": "Basin water depth h",
      "def": 18,
      "min": 0.5,
      "max": 4000,
      "unit": "m",
      "integer": false
    },
    {
      "k": "seawaterDensityKgM3",
      "label": "Water density",
      "def": 1025,
      "min": 998,
      "max": 1035,
      "unit": "kg/m3",
      "integer": false
    },
    {
      "k": "refractiveIndex",
      "label": "Water refractive index",
      "def": 1.333,
      "min": 1.2,
      "max": 1.6,
      "unit": "IOR",
      "integer": false
    },
    {
      "k": "solarZenithDeg",
      "label": "Solar zenith angle",
      "def": 35,
      "min": 1,
      "max": 85,
      "unit": "deg",
      "integer": false
    }
  ],
  "outputUnits": {
    "gerstnerPhaseSpeedMs": "m/s",
    "powerFluxKwPerM": "kW/m",
    "causticFocalDepthM": "m",
    "leewardFresnelPct": "%"
  },
  "exampleInputs": [
    {
      "wavelengthM": 28,
      "amplitudeM": 1.4
    },
    {
      "wavelengthM": 37.8,
      "amplitudeM": 1.12
    },
    {
      "wavelengthM": 19.6,
      "amplitudeM": 2.1
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.amplitudeM >= 0.5 * v.waterDepthM) return 'amplitudeM must stay below half waterDepthM';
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
    const g = 9.80665;
    const lam = v.wavelengthM, amp = v.amplitudeM, h = v.waterDepthM, rho = v.seawaterDensityKgM3;
    const k = (2 * Math.PI) / lam;
    const kh = k * h;
    const tanhKh = Math.tanh(kh);
    const omega = Math.sqrt(g * k * tanhKh);
    const phaseSpeedMs = omega / k;
    const periodS = (2 * Math.PI) / omega;
    
    const nGroup = kh > 25 ? 0.5 : 0.5 * (1 + (2 * kh) / Math.sinh(2 * kh));
    const groupSpeedMs = phaseSpeedMs * nGroup;
    
    const steepnessKA = k * amp;
    const heightToLen = (2 * amp) / lam;
    const micheLimit = 0.142 * tanhKh;
    const breakingMargin = micheLimit - heightToLen;
    const peakOrbitalSpeedMs = (omega * amp) / tanhKh;
    const energyDensityJm2 = 0.5 * rho * g * amp * amp;
    const powerFluxKwM = (energyDensityJm2 * groupSpeedMs) / 1000;
    
    // Optical refraction & Fresnel reflectance evaluated on leeward steepest wave facet
    const maxSlopeRad = Math.atan(steepnessKA);
    const effIncRad = Math.min(89 * Math.PI / 180, (v.solarZenithDeg * Math.PI) / 180 + maxSlopeRad);
    const sinT = Math.sin(effIncRad) / v.refractiveIndex;
    const thetaT = Math.asin(Math.min(1, sinT));
    const rs = Math.pow((Math.cos(effIncRad) - v.refractiveIndex * Math.cos(thetaT)) / (Math.cos(effIncRad) + v.refractiveIndex * Math.cos(thetaT)), 2);
    const rp = Math.pow((v.refractiveIndex * Math.cos(effIncRad) - Math.cos(thetaT)) / (v.refractiveIndex * Math.cos(effIncRad) + Math.cos(thetaT)), 2);
    const fresnelReflectPct = 0.5 * (rs + rp) * 100;
    const crestCurvature = k * k * amp;
    const causticFocalDepthM = 1 / (Math.max(1e-6, crestCurvature) * (1 - 1 / v.refractiveIndex));
    
    const k2 = (2 * Math.PI) / (lam + 1);
    const dPhasePerM = Math.sqrt(g * k2 * Math.tanh(k2 * h)) / k2 - phaseSpeedMs;
    
    return {
      wavenumberRadM: r(k, 5),
      gerstnerPhaseSpeedMs: r(phaseSpeedMs, 3),
      groupVelocityMs: r(groupSpeedMs, 3),
      wavePeriodS: r(periodS, 3),
      waveSteepnessKA: r(steepnessKA, 4),
      maxWaveSlopeDeg: r((maxSlopeRad * 180) / Math.PI, 3),
      micheBreakingMargin: r(breakingMargin, 4),
      peakOrbitalVelMs: r(peakOrbitalSpeedMs, 3),
      energyDensityJm2: r(energyDensityJm2, 1),
      powerFluxKwPerM: r(powerFluxKwM, 3),
      leewardRefractedDeg: r((thetaT * 180) / Math.PI, 3),
      leewardFresnelPct: r(fresnelReflectPct, 3),
      causticFocalDepthM: r(causticFocalDepthM, 3),
      dPhaseSpeedPerMLambda: r(dPhasePerM, 5),
      domainVerified: phaseSpeedMs > 0 && steepnessKA < 1 && causticFocalDepthM > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
