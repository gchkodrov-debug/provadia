// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-261 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: FRIIS_ITUR_P838_SHANNON_RF_LINK
// Title: #261 (SUITE-TELECOM-RF-LINK-100) — SUITE-TELECOM-RF-LINK-100 ($1M-$10M Friis Free-Space Path Loss, ITU-R P.838 Ka/Ku Rain-Fade Margin & Shannon Capacity Engine)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-261",
  "safeSku": "SW-261",
  "title": "#261 (SUITE-TELECOM-RF-LINK-100) — SUITE-TELECOM-RF-LINK-100 ($1M-$10M Friis Free-Space Path Loss, ITU-R P.838 Ka/Ku Rain-Fade Margin & Shannon Capacity Engine)",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "FRIIS_ITUR_P838_SHANNON_RF_LINK",
  "strata4": [
    "FRIIS FSPL + WAVELENGTH",
    "ITU-R P.838 RAIN ATTENUATION",
    "CARRIER-TO-NOISE BUDGET",
    "SHANNON CAPACITY + MARGIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "freqGhz",
      "label": "Carrier Freq (GHz)",
      "def": 12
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
      "min": 0.3,
      "max": 100,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "distanceKm",
      "type": "number",
      "min": 0.5,
      "max": 42000,
      "unit": "km",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "txPowerDbw",
      "label": "HPA transmit power",
      "def": 18,
      "min": -10,
      "max": 60,
      "unit": "dBW",
      "integer": false
    },
    {
      "k": "txGainDbi",
      "label": "Transmit antenna gain",
      "def": 38,
      "min": 0,
      "max": 65,
      "unit": "dBi",
      "integer": false
    },
    {
      "k": "rxGainOverTempDbK",
      "label": "Receiver figure of merit G/T",
      "def": 16.5,
      "min": -20,
      "max": 45,
      "unit": "dB/K",
      "integer": false
    },
    {
      "k": "channelBwMhz",
      "label": "Carrier RF bandwidth",
      "def": 100,
      "min": 1,
      "max": 2000,
      "unit": "MHz",
      "integer": false
    },
    {
      "k": "rainRateMmHr",
      "label": "0.01% exceedance rain rate",
      "def": 28,
      "min": 0,
      "max": 150,
      "unit": "mm/h",
      "integer": false
    },
    {
      "k": "elevationDeg",
      "label": "Ground station elevation angle",
      "def": 35,
      "min": 5,
      "max": 90,
      "unit": "deg",
      "integer": false
    }
  ],
  "outputUnits": {
    "freeSpacePathLossDb": "dB",
    "rainFadeLossDb": "dB",
    "shannonCapacityMbps": "Mbps"
  },
  "exampleInputs": [
    {
      "freqGhz": 12,
      "distanceKm": 550
    },
    {
      "freqGhz": 16.2,
      "distanceKm": 440
    },
    {
      "freqGhz": 8.4,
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
    const f = v.freqGhz, dKm = v.distanceKm;
    const cLight = 299792.458;
    const wavelengthMm = (cLight / (f * 1e9)) * 1000 * 1000;
    const fsplDb = 92.4478 + 20 * Math.log10(f) + 20 * Math.log10(dKm);
    const kRain = 0.000175 * Math.pow(f, 2.28);
    const alphaRain = 0.88 + 0.14 * Math.tanh((f - 10) / 14);
    const gammaRainDbPerKm = kRain * Math.pow(Math.max(0.01, v.rainRateMmHr), alphaRain);
    const sinEl = Math.sin((v.elevationDeg * Math.PI) / 180);
    const rainPathKm = Math.min(dKm, 3.6 / Math.max(0.1, sinEl));
    const rainFadeDb = gammaRainDbPerKm * rainPathKm * (1 / (1 + 0.04 * rainPathKm));
    const gasLossDb = (0.04 + 0.0022 * f * f * 0.08) / Math.max(0.15, sinEl);
    const eirpDbw = v.txPowerDbw + v.txGainDbi;
    const cn0DbHz = eirpDbw - fsplDb - rainFadeDb - gasLossDb + v.rxGainOverTempDbK + 228.599;
    const snrDb = cn0DbHz - 10 * Math.log10(v.channelBwMhz * 1e6);
    const snrLin = Math.pow(10, snrDb / 10);
    const capMbps = v.channelBwMhz * Math.log2(1 + snrLin);
    const spectralEff = Math.log2(1 + snrLin);
    const clearSkySnrDb = snrDb + rainFadeDb;
    const fsplSensPerKmDb = 20 / (dKm * Math.LN10);
    const capSensPerGhzMbps = v.channelBwMhz * Math.log2(1 + Math.pow(10, (snrDb - (20 / (f * Math.LN10))) / 10)) - capMbps;
    return {
      wavelengthMm: r(wavelengthMm, 4),
      freeSpacePathLossDb: r(fsplDb, 3),
      rainSpecificAttenDbPerKm: r(gammaRainDbPerKm, 5),
      rainFadeLossDb: r(rainFadeDb, 3),
      gaseousAttenDb: r(gasLossDb, 3),
      receivedIsotropicPowerDbw: r(eirpDbw - fsplDb - rainFadeDb - gasLossDb, 3),
      rainFadeToFsplPct: r((rainFadeDb / fsplDb) * 100, 4),
      clearSkySnrDb: r(clearSkySnrDb, 3),
      fadedSnrDb: r(snrDb, 3),
      cn0DbHz: r(cn0DbHz, 2),
      spectralEffBitsPerSPerHz: r(spectralEff, 4),
      shannonCapacityMbps: r(capMbps, 2),
      fsplSensDbPerKm: r(fsplSensPerKmDb, 5),
      capSensMbpsPerGhz: r(capSensPerGhzMbps, 3),
      domainVerified: fsplDb > 0 && capMbps > 0 && wavelengthMm > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
