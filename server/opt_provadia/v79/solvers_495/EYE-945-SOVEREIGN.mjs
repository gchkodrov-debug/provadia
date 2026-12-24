// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: EYE-945-SOVEREIGN | Lane: LANE_14_AEROSPACE_ORBITAL | Algorithm: HI_1420MHZ_RELATIVISTIC_DOPPLER_RADIOMETER_945
// Title: #945 Eye of Eternity Sovereign — Full 1420.4058 MHz Deep-Space Telemetry & Ephemeris OS
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "EYE-945-SOVEREIGN",
  "safeSku": "EYE-945-SOVEREIGN",
  "title": "#945 Eye of Eternity Sovereign — Full 1420.4058 MHz Deep-Space Telemetry & Ephemeris OS",
  "lane": "LANE_14_AEROSPACE_ORBITAL",
  "category": "EYE_OF_ETERNITY",
  "track": "NON_WEB3",
  "priceUsd": 2499,
  "domainAlgorithm": "HI_1420MHZ_RELATIVISTIC_DOPPLER_RADIOMETER_945",
  "strata4": [
    "RELATIVISTIC DOPPLER SHIFT",
    "DISH BEAMWIDTH + GAIN",
    "SEFD RADIOMETER SENSITIVITY",
    "CHANNEL VELOCITY RESOLUTION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "apertureM",
      "label": "Telescope Aperture (m)",
      "def": 12
    },
    {
      "k": "radialVelKmS",
      "label": "Radial Velocity (km/s)",
      "def": 145
    }
  ],
  "inputConstraints": [
    {
      "k": "apertureM",
      "type": "number",
      "min": 1,
      "max": 600,
      "unit": "m dish diameter",
      "integer": false
    },
    {
      "k": "radialVelKmS",
      "type": "number",
      "min": -100000,
      "max": 100000,
      "unit": "km/s line-of-sight velocity (+ receding)",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "tsysK",
      "label": "System temperature",
      "def": 50,
      "min": 3,
      "max": 2000,
      "unit": "K",
      "integer": false
    },
    {
      "k": "apertureEfficiency",
      "label": "Aperture efficiency",
      "def": 0.65,
      "min": 0.05,
      "max": 0.95,
      "unit": "-",
      "integer": false
    },
    {
      "k": "bandwidthMhz",
      "label": "Backend bandwidth",
      "def": 2.5,
      "min": 0.001,
      "max": 1000,
      "unit": "MHz",
      "integer": false
    },
    {
      "k": "channels",
      "label": "Spectrometer channels",
      "def": 1024,
      "min": 16,
      "max": 1048576,
      "unit": "ch",
      "integer": true
    },
    {
      "k": "integrationS",
      "label": "Integration time",
      "def": 600,
      "min": 1,
      "max": 1000000,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "apertureM": 12,
      "radialVelKmS": 145
    },
    {
      "apertureM": 16.2,
      "radialVelKmS": 116
    },
    {
      "apertureM": 8.4,
      "radialVelKmS": 217.5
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
    const C = 299792458, KB = 1.380649e-23, F0 = 1420.405751768e6;
    const beta = v.radialVelKmS * 1000 / C;
    const fObs = F0 * Math.sqrt((1 - beta) / (1 + beta));
    const lamObs = C / fObs;
    const hpbwRad = 1.22 * lamObs / v.apertureM;
    const ae = v.apertureEfficiency * Math.PI * v.apertureM ** 2 / 4;
    const gainDbi = 10 * Math.log10(v.apertureEfficiency * (Math.PI * v.apertureM / lamObs) ** 2);
    const sefdJy = 2 * KB * v.tsysK / ae / 1e-26;
    const sigmaMjy = sefdJy / Math.sqrt(v.bandwidthMhz * 1e6 * v.integrationS) * 1000;
    const chanHz = v.bandwidthMhz * 1e6 / v.channels;
    return {
      observedFrequencyMhz: r(fObs / 1e6, 6),
      dopplerShiftKhz: r((fObs - F0) / 1e3, 3),
      redshiftZ: sig(F0 / fObs - 1, 8),
      observedWavelengthCm: r(lamObs * 100, 5),
      halfPowerBeamwidthArcmin: r(hpbwRad * 10800 / Math.PI, 4),
      antennaGainDbi: r(gainDbi, 3),
      effectiveAreaM2: r(ae, 2),
      sefdJy: sig(sefdJy, 6),
      oneSigmaSensitivityMjy: sig(sigmaMjy, 6),
      channelVelocityResolutionKmS: sig(C * chanHz / fObs / 1000, 6),
      domainVerified: fObs > 0 && Math.abs(beta) < 1 && ae > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
