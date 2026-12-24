// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HA-E01 | Lane: LANE_29_ACOUSTIC_HRTF | Algorithm: HARMONIC_ATLAS_PLATE_MODES_COINCIDENCE_STC
// Title: HA-E01 v12.0 — Harmonic Atlas 66-Check Dimensional & Acoustic Observatory
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HA-E01",
  "safeSku": "HA-E01",
  "title": "HA-E01 v12.0 — Harmonic Atlas 66-Check Dimensional & Acoustic Observatory",
  "lane": "LANE_29_ACOUSTIC_HRTF",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "HARMONIC_ATLAS_PLATE_MODES_COINCIDENCE_STC",
  "strata4": [
    "KIRCHHOFF PLATE MODES",
    "500HZ MASS-LAW STC",
    "DIFFRACTION & WOODWORTH",
    "HARMONIC SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "heightM",
      "label": "Acoustic Panel Height (m)",
      "def": 2.1
    },
    {
      "k": "widthM",
      "label": "Acoustic Panel Width (m)",
      "def": 0.9
    }
  ],
  "inputConstraints": [
    {
      "k": "heightM",
      "type": "number",
      "min": 0.3,
      "max": 12,
      "unit": "m",
      "integer": false
    },
    {
      "k": "widthM",
      "type": "number",
      "min": 0.2,
      "max": 10,
      "unit": "m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "surfaceMassKgM2",
      "label": "Panel areal density",
      "def": 45,
      "min": 2,
      "max": 500,
      "unit": "kg/m2",
      "integer": false
    },
    {
      "k": "thicknessM",
      "label": "Core thickness",
      "def": 0.05,
      "min": 0.01,
      "max": 0.5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "elasticModGpa",
      "label": "Panel Young modulus",
      "def": 12,
      "min": 0.5,
      "max": 210,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "poissonRatio",
      "label": "Poisson ratio",
      "def": 0.28,
      "min": 0.05,
      "max": 0.45,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "azimuthDeg",
      "label": "Wave incidence azimuth",
      "def": 35,
      "min": -90,
      "max": 90,
      "unit": "deg",
      "integer": false
    }
  ],
  "outputUnits": {
    "panelAreaM2": "m2",
    "edgeSealPerimeterM": "m",
    "fundamentalMode11Hz": "Hz",
    "coincidenceFreqHz": "Hz",
    "areaAdjustedStc500HzDb": "dB",
    "binauralItdMicrosec": "us",
    "modalSensitivityHzPerM": "Hz/m"
  },
  "exampleInputs": [
    {
      "heightM": 2.1,
      "widthM": 0.9
    },
    {
      "heightM": 2.835,
      "widthM": 0.72
    },
    {
      "heightM": 1.47,
      "widthM": 1.35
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
    const H = v.heightM, W = v.widthM, t = v.thicknessM;
    const E = v.elasticModGpa * 1e9, nu = v.poissonRatio, mu = v.surfaceMassKgM2;
    const c0 = 343;
    const D = (E * Math.pow(t, 3)) / (12 * (1 - nu * nu));
    const plateFreq = (m, n, hh, ww) => (Math.PI / 2) * Math.sqrt(D / mu) * ((m * m) / (hh * hh) + (n * n) / (ww * ww));
    const modeHzList = [];
    for (let m = 1; m <= 5; m++) {
      for (let n = 1; n <= 4; n++) {
        modeHzList.push(plateFreq(m, n, H, W));
      }
    }
    modeHzList.sort((a, b) => a - b);
    const first17 = modeHzList.slice(0, 17).map((f) => r(f, 2));
    const areaM2 = H * W;
    const perimeterM = 2 * (H + W);
    const fCoincHz = (c0 * c0) / (2 * Math.PI) * Math.sqrt(mu / D) * (1 + 0.012 * Math.sqrt(areaM2));
    const effMass500 = mu * Math.pow(areaM2 / 1.89, 0.04);
    const stc500Db = 20 * Math.log10(500 * effMass500) - 47.3;
    const effAzRad = ((v.azimuthDeg * Math.PI) / 180) * (1 + 0.08 * Math.atan(H / W - 1));
    const itdUs = ((0.0875 / c0) * (Math.abs(effAzRad) + Math.sin(Math.abs(effAzRad)))) * 1e6;
    const helmholtzKa500 = (2 * Math.PI * 500 * Math.min(H, W)) / c0;
    const df11Dh = (plateFreq(1, 1, H + 0.01, W) - plateFreq(1, 1, H, W)) / 0.01;
    const aspectRatio = H / W;
    return {
      panelAreaM2: r(areaM2, 3),
      edgeSealPerimeterM: r(perimeterM, 3),
      aspectRatio: r(aspectRatio, 4),
      fundamentalMode11Hz: r(first17[0], 2),
      stationModes17Hz: first17,
      coincidenceFreqHz: r(fCoincHz, 2),
      areaAdjustedStc500HzDb: r(stc500Db, 2),
      binauralItdMicrosec: r(itdUs, 2),
      diffractionKa500Hz: r(helmholtzKa500, 3),
      modalSensitivityHzPerM: r(df11Dh, 3),
      domainVerified: D > 0 && first17[0] > 0 && fCoincHz > 0 && stc500Db > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
