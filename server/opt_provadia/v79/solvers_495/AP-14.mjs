// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-14 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: THREE_POINT_STUDIO_PHOTOMETRICS
// Title: AP-14 — Apex Studio Automation & Media Blade #14
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-14",
  "safeSku": "AP-14",
  "title": "AP-14 — Apex Studio Automation & Media Blade #14",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "THREE_POINT_STUDIO_PHOTOMETRICS",
  "strata4": [
    "BEAM SOLID-ANGLE INTENSITY",
    "INVERSE-SQUARE ILLUMINANCE",
    "KEY/FILL/RIM RATIO BUDGET",
    "CAMERA EV100 + THERMAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "keyLumens",
      "label": "Key Light Output (lm)",
      "def": 4800
    },
    {
      "k": "distanceM",
      "label": "Key Distance (m)",
      "def": 2.2
    }
  ],
  "inputConstraints": [
    {
      "k": "keyLumens",
      "type": "number",
      "min": 100,
      "max": 200000,
      "unit": "lm",
      "integer": false
    },
    {
      "k": "distanceM",
      "type": "number",
      "min": 0.3,
      "max": 40,
      "unit": "m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "beamAngleDeg",
      "label": "Key fixture FWHM beam angle",
      "def": 50,
      "min": 10,
      "max": 160,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "keyToFillRatio",
      "label": "Key-to-fill contrast ratio",
      "def": 3,
      "min": 1.2,
      "max": 16,
      "unit": ":1",
      "integer": false
    },
    {
      "k": "isoRating",
      "label": "Camera base sensitivity",
      "def": 400,
      "min": 50,
      "max": 12800,
      "unit": "ISO",
      "integer": true
    },
    {
      "k": "shutterSec",
      "label": "Exposure shutter time",
      "def": 0.02083,
      "min": 0.0005,
      "max": 0.2,
      "unit": "s",
      "integer": false
    },
    {
      "k": "ledEfficacyLmPerW",
      "label": "Fixture luminous efficacy",
      "def": 95,
      "min": 15,
      "max": 200,
      "unit": "lm/W",
      "integer": false
    }
  ],
  "outputUnits": {
    "keyIlluminanceLux": "lux",
    "fixtureElectricalWatts": "W",
    "beamDiameterAtSubjectM": "m"
  },
  "exampleInputs": [
    {
      "keyLumens": 4800,
      "distanceM": 2.2
    },
    {
      "keyLumens": 6480,
      "distanceM": 1.76
    },
    {
      "keyLumens": 3360,
      "distanceM": 3.3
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
    const lm = v.keyLumens, d = v.distanceM;
    const halfRad = (v.beamAngleDeg * 0.5 * Math.PI) / 180;
    const solidAngleSr = 2 * Math.PI * (1 - Math.cos(halfRad));
    const candela = lm / Math.max(1e-6, solidAngleSr);
    const keyLux = candela / (d * d);
    const footCandles = keyLux / 10.7639;
    const fillLux = keyLux / v.keyToFillRatio;
    const rimLux = keyLux * 1.25;
    const totalSubjectLux = keyLux + fillLux;
    const ev100 = Math.log2(Math.max(1e-4, totalSubjectLux / 2.5));
    const evAtIso = ev100 + Math.log2(v.isoRating / 100);
    const fStop = Math.sqrt(Math.pow(2, evAtIso) * v.shutterSec);
    const beamFootprintDiamM = 2 * d * Math.tan(halfRad);
    const beamAreaM2 = Math.PI * Math.pow(beamFootprintDiamM / 2, 2);
    const falloffPerHalfMeterLux = keyLux - candela / ((d + 0.5) * (d + 0.5));
    const evLossAtPlus1M = ev100 - Math.log2(Math.max(1e-4, (candela / ((d + 1) * (d + 1)) * (1 + 1 / v.keyToFillRatio)) / 2.5));
    const electricalWatts = lm / v.ledEfficacyLmPerW;
    return {
      keyLuminousIntensityCd: r(candela, 1),
      keyIlluminanceLux: r(keyLux, 2),
      keyFootCandles: r(footCandles, 2),
      recommendedFillLux: r(fillLux, 2),
      recommendedRimLux: r(rimLux, 2),
      ev100Exposure: r(ev100, 3),
      evDropPerPlus1MStops: r(evLossAtPlus1M, 4),
      recommendedApertureF: r(fStop, 2),
      beamDiameterAtSubjectM: r(beamFootprintDiamM, 3),
      beamSpotAreaM2: r(beamAreaM2, 3),
      inverseSquareDrop50cmLux: r(falloffPerHalfMeterLux, 2),
      fixtureElectricalWatts: r(electricalWatts, 1),
      domainVerified: keyLux > 0 && fStop > 0.5 && beamAreaM2 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
