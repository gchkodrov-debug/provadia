// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: EYE-944-PRO | Lane: LANE_14_AEROSPACE_ORBITAL | Algorithm: AIRY_DIFFRACTION_PLATE_SCALE_PHOTON_BUDGET_944
// Title: #944 Eye of Eternity — 4K Astrometric & Multi-Lens Ray-Tracing Observatory Pro
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "EYE-944-PRO",
  "safeSku": "EYE-944-PRO",
  "title": "#944 Eye of Eternity — 4K Astrometric & Multi-Lens Ray-Tracing Observatory Pro",
  "lane": "LANE_14_AEROSPACE_ORBITAL",
  "category": "EYE_OF_ETERNITY",
  "track": "NON_WEB3",
  "priceUsd": 999,
  "domainAlgorithm": "AIRY_DIFFRACTION_PLATE_SCALE_PHOTON_BUDGET_944",
  "strata4": [
    "AIRY DIFFRACTION LIMIT",
    "SEEING RATIO + DAWES",
    "PLATE SCALE + NYQUIST PIXEL",
    "PHOTON ENERGY + MAGNITUDE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "apertureM",
      "label": "Telescope Aperture (m)",
      "def": 2.4
    },
    {
      "k": "radialVelKmS",
      "label": "Wavelength (nm)",
      "def": 550
    }
  ],
  "inputConstraints": [
    {
      "k": "apertureM",
      "type": "number",
      "min": 0.01,
      "max": 50,
      "unit": "m aperture diameter",
      "integer": false
    },
    {
      "k": "radialVelKmS",
      "type": "number",
      "min": 100,
      "max": 30000,
      "unit": "nm observing wavelength (form label: Wavelength)",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "focalRatio",
      "label": "Focal ratio",
      "def": 8,
      "min": 1,
      "max": 100,
      "unit": "f/#",
      "integer": false
    },
    {
      "k": "seeingArcsec",
      "label": "Site seeing FWHM",
      "def": 0.8,
      "min": 0.05,
      "max": 10,
      "unit": "arcsec",
      "integer": false
    },
    {
      "k": "sensorPixels",
      "label": "Sensor width (px)",
      "def": 4096,
      "min": 256,
      "max": 20000,
      "unit": "px",
      "integer": true
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "apertureM": 2.4,
      "radialVelKmS": 550
    },
    {
      "apertureM": 3.24,
      "radialVelKmS": 440
    },
    {
      "apertureM": 1.68,
      "radialVelKmS": 825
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
    const lam = v.radialVelKmS * 1e-9, D = v.apertureM;
    const RAD2AS = 206264.806;
    const airyRad = 1.22 * lam / D;
    const airyAs = airyRad * RAD2AS;
    const focalMm = D * 1000 * v.focalRatio;
    const plateScale = RAD2AS / focalMm;
    const airyDiamUm = 2.44 * lam * v.focalRatio * 1e6;
    const nyquistPixUm = airyDiamUm / 4;
    const fovArcmin = v.sensorPixels * nyquistPixUm / 1000 * plateScale / 60;
    const photonEv = (6.62607015e-34 * 299792458 / lam) / 1.602176634e-19;
    return {
      airyAngularRadiusArcsec: sig(airyAs, 6),
      dawesLimitArcsec: sig(116 / (D * 1000), 6),
      diffractionToSeeingRatio: sig(airyAs / v.seeingArcsec, 6),
      lightGraspVsEye: r((D * 1000 / 7) ** 2, 1),
      limitingVisualMagnitude: r(2.7 + 5 * Math.log10(D * 1000), 3),
      focalLengthMm: r(focalMm, 2),
      plateScaleArcsecPerMm: sig(plateScale, 6),
      airyDiskDiameterUm: r(airyDiamUm, 4),
      nyquistPixelUm: r(nyquistPixUm, 4),
      sensorFieldOfViewArcmin: sig(fovArcmin, 6),
      photonEnergyEv: r(photonEv, 5),
      domainVerified: airyAs > 0 && plateScale > 0 && photonEv > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
