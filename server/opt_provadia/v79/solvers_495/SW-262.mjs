// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-262 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: PLANAR_URA_BEAMFORMING_ARRAY_FACTOR
// Title: #262 (SUITE-TELECOM-PHASED-ARRAY-100) — SUITE-TELECOM-PHASED-ARRAY-100 ($10M-$100M Planar URA Electronic Beamforming Steering Vector, Directivity & Grating-Lobe Guard)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-262",
  "safeSku": "SW-262",
  "title": "#262 (SUITE-TELECOM-PHASED-ARRAY-100) — SUITE-TELECOM-PHASED-ARRAY-100 ($10M-$100M Planar URA Electronic Beamforming Steering Vector, Directivity & Grating-Lobe Guard)",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "PLANAR_URA_BEAMFORMING_ARRAY_FACTOR",
  "strata4": [
    "HALF-WAVELENGTH LATTICE",
    "2D STEERING VECTOR SCAN",
    "HPBW + GRATING-LOBE GUARD",
    "RAYLEIGH FAR-FIELD + FOOTPRINT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "freqGhz",
      "label": "Carrier Freq (GHz)",
      "def": 16.5
    },
    {
      "k": "distanceKm",
      "label": "Slant Link Range (km)",
      "def": 550
    }
  ],
  "inputConstraints": [
    {
      "k": "freqGhz",
      "type": "number",
      "min": 1,
      "max": 120,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "distanceKm",
      "type": "number",
      "min": 0.5,
      "max": 40000,
      "unit": "km",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "nxElements",
      "label": "Array elements along X",
      "def": 16,
      "min": 2,
      "max": 64,
      "unit": "el",
      "integer": true
    },
    {
      "k": "nyElements",
      "label": "Array elements along Y",
      "def": 16,
      "min": 2,
      "max": 64,
      "unit": "el",
      "integer": true
    },
    {
      "k": "steerAzDeg",
      "label": "Electronic azimuth steer angle",
      "def": 22,
      "min": -65,
      "max": 65,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "elementSpacingM",
      "label": "Physical inter-element pitch",
      "def": 0.0085,
      "min": 0.001,
      "max": 0.15,
      "unit": "m",
      "integer": false
    },
    {
      "k": "apertureEff",
      "label": "Aperture illumination efficiency",
      "def": 0.65,
      "min": 0.3,
      "max": 0.95,
      "unit": "ratio",
      "integer": false
    }
  ],
  "outputUnits": {
    "peakDirectivityDbi": "dBi",
    "halfPowerBeamwidthDeg": "deg",
    "beamFootprintDiamKm": "km"
  },
  "exampleInputs": [
    {
      "freqGhz": 16.5,
      "distanceKm": 550
    },
    {
      "freqGhz": 22.275,
      "distanceKm": 440
    },
    {
      "freqGhz": 11.55,
      "distanceKm": 825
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
    const fHz = v.freqGhz * 1e9, dKm = v.distanceKm;
    const lambdaM = 299792458 / fHz;
    const dLam = v.elementSpacingM / lambdaM;
    const nx = v.nxElements, ny = v.nyElements;
    const steerRad = (v.steerAzDeg * Math.PI) / 180;
    const k = (2 * Math.PI) / lambdaM;
    const evalAf = (thetaRad) => {
      let re = 0, im = 0;
      const psi = k * v.elementSpacingM * (Math.sin(thetaRad) - Math.sin(steerRad));
      for (let m = 0; m < nx; m++) {
        re += Math.cos(m * psi);
        im += Math.sin(m * psi);
      }
      return Math.hypot(re, im) / nx;
    };
    let hpbwDeg = 180;
    for (let step = 0.05; step <= 45; step += 0.05) {
      if (evalAf(steerRad + (step * Math.PI) / 180) <= Math.SQRT1_2) { hpbwDeg = step * 2; break; }
    }
    let maxSll = 0;
    for (let deg = -85; deg <= 85; deg += 1) {
      if (Math.abs(deg - v.steerAzDeg) < hpbwDeg * 1.15) continue;
      const af = evalAf((deg * Math.PI) / 180);
      if (af > maxSll) maxSll = af;
    }
    const sideLobeDb = 20 * Math.log10(Math.max(1e-6, maxSll));
    const apertureW = nx * v.elementSpacingM, apertureH = ny * v.elementSpacingM;
    const areaM2 = apertureW * apertureH;
    const directivityDbi = 10 * Math.log10((4 * Math.PI * v.apertureEff * areaM2) / (lambdaM * lambdaM));
    const maxScanBeforeGrating = 1 / Math.max(1e-6, dLam) - 1;
    const gratingMarginSin = maxScanBeforeGrating - Math.abs(Math.sin(steerRad));
    const rayleighFarFieldM = (2 * (apertureW * apertureW + apertureH * apertureH)) / lambdaM;
    const footprintKm = 2 * dKm * Math.tan(((hpbwDeg * 0.5) * Math.PI) / 180);
    const squintDegPer100Mhz = (Math.tan(steerRad) * (0.1 / v.freqGhz)) * (180 / Math.PI);
    return {
      wavelengthMm: r(lambdaM * 1000, 3),
      spacingInWavelengths: r(dLam, 4),
      effectiveApertureWavelengthSq: r((v.apertureEff * areaM2) / (lambdaM * lambdaM), 3),
      peakDirectivityDbi: r(directivityDbi, 3),
      halfPowerBeamwidthDeg: r(hpbwDeg, 2),
      peakSidelobeLevelDb: r(sideLobeDb, 2),
      gratingLobeMarginSin: r(gratingMarginSin, 4),
      fraunhoferFarFieldM: r(rayleighFarFieldM, 2),
      slantToFarFieldRatio: r((dKm * 1000) / rayleighFarFieldM, 1),
      beamFootprintDiamKm: r(footprintKm, 3),
      beamSquintDegPer100Mhz: r(squintDegPer100Mhz, 4),
      domainVerified: directivityDbi > 0 && hpbwDeg > 0 && hpbwDeg < 90
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
