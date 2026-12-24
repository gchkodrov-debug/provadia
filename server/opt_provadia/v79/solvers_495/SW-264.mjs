// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-264 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: DWDM_CL_BAND_ASE_KERR_OSNR_BUDGET
// Title: #264 (SUITE-TELECOM-DWDM-FIBER-100) — SUITE-TELECOM-DWDM-FIBER-100 ($1B-$10B Subsea/Terrestrial C+L DWDM Chromatic Dispersion, EDFA ASE & Kerr Nonlinear OSNR Budget)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-264",
  "safeSku": "SW-264",
  "title": "#264 (SUITE-TELECOM-DWDM-FIBER-100) — SUITE-TELECOM-DWDM-FIBER-100 ($1B-$10B Subsea/Terrestrial C+L DWDM Chromatic Dispersion, EDFA ASE & Kerr Nonlinear OSNR Budget)",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "DWDM_CL_BAND_ASE_KERR_OSNR_BUDGET",
  "strata4": [
    "EDFA SPAN LOSS + GAIN",
    "ASE NOISE ACCUMULATION",
    "KERR NONLINEAR PHASE + CD",
    "GN-MODEL OPTIMAL OSNR"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "freqGhz",
      "label": "Carrier Freq (GHz)",
      "def": 25.5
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
      "min": 12.5,
      "max": 200,
      "unit": "GHz channel grid",
      "integer": false
    },
    {
      "k": "distanceKm",
      "type": "number",
      "min": 10,
      "max": 14000,
      "unit": "km route",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "spanLengthKm",
      "label": "EDFA repeater span length",
      "def": 75,
      "min": 20,
      "max": 120,
      "unit": "km",
      "integer": false
    },
    {
      "k": "fiberAlphaDbKm",
      "label": "SMF-28e attenuation coefficient",
      "def": 0.19,
      "min": 0.14,
      "max": 0.35,
      "unit": "dB/km",
      "integer": false
    },
    {
      "k": "edfaNoiseFigureDb",
      "label": "EDFA amplifier noise figure",
      "def": 5,
      "min": 3,
      "max": 9,
      "unit": "dB",
      "integer": false
    },
    {
      "k": "dispersionPsNmKm",
      "label": "Chromatic dispersion coefficient",
      "def": 17,
      "min": 2,
      "max": 22,
      "unit": "ps/nm/km",
      "integer": false
    },
    {
      "k": "launchPowerDbm",
      "label": "Per-channel launch power",
      "def": 0,
      "min": -10,
      "max": 10,
      "unit": "dBm",
      "integer": false
    },
    {
      "k": "gammaWKm",
      "label": "Kerr nonlinear coefficient",
      "def": 1.3,
      "min": 0.5,
      "max": 3,
      "unit": "1/W/km",
      "integer": false
    }
  ],
  "outputUnits": {
    "aseOsnrDb": "dB",
    "nonlinearGsnrDb": "dB",
    "aggregateCapacityTbps": "Tbps",
    "fiberLatencyMs": "ms"
  },
  "exampleInputs": [
    {
      "freqGhz": 25.5,
      "distanceKm": 550
    },
    {
      "freqGhz": 34.425,
      "distanceKm": 440
    },
    {
      "freqGhz": 17.85,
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
    const bwGhz = v.freqGhz, totalKm = v.distanceKm;
    const cBandHz = 193.414e12, hPlanck = 6.62607015e-34, bRefHz = 12.5e9;
    const nSpans = Math.max(1, Math.ceil(totalKm / v.spanLengthKm));
    const actualSpanKm = totalKm / nSpans;
    const spanLossDb = v.fiberAlphaDbKm * actualSpanKm;
    const gainLin = Math.pow(10, spanLossDb / 10);
    const nfLin = Math.pow(10, v.edfaNoiseFigureDb / 10);
    const alphaNpKm = v.fiberAlphaDbKm / 4.3429448;
    const lEffKm = (1 - Math.exp(-alphaNpKm * actualSpanKm)) / alphaNpKm;
    const aseOneSpanW = (nfLin / 2) * hPlanck * cBandHz * (gainLin - 1) * bRefHz;
    const aseTotalW = aseOneSpanW * nSpans;
    const pLaunchW = Math.pow(10, (v.launchPowerDbm - 30) / 10);
    const nliCoeff = (3 * v.gammaWKm * v.gammaWKm * lEffKm * nSpans * 0.14) / (bwGhz / 32);
    const pNliW = nliCoeff * Math.pow(pLaunchW, 3);
    const osnrLinDb = 10 * Math.log10(pLaunchW / aseTotalW);
    const gsnrEffDb = 10 * Math.log10(pLaunchW / (aseTotalW + pNliW));
    const optLaunchW = Math.cbrt(aseTotalW / (2 * Math.max(1e-18, nliCoeff)));
    const optLaunchDbm = 10 * Math.log10(optLaunchW * 1000);
    const kerrPhaseRad = v.gammaWKm * pLaunchW * lEffKm * nSpans;
    const spectralWidthNm = (bwGhz * 1e9 * Math.pow(1.55e-6, 2)) / 299792458 * 1e9;
    const totalCdPsNm = v.dispersionPsNmKm * totalKm;
    const broadenedPulsePs = totalCdPsNm * spectralWidthNm;
    const cBandChannels = Math.max(1, Math.floor(4800 / bwGhz));
    const aggTbps = (cBandChannels * (bwGhz * 0.85) * Math.log2(1 + Math.pow(10, gsnrEffDb / 10))) / 1000;
    const propDelayMs = (1.468 * totalKm) / 299.792458;
    return {
      edfaSpanCount: nSpans,
      actualSpanLossDb: r(spanLossDb, 2),
      effectiveSpanLenKm: r(lEffKm, 3),
      aseOsnrDb: r(osnrLinDb, 3),
      nonlinearGsnrDb: r(gsnrEffDb, 3),
      optimalLaunchDbm: r(optLaunchDbm, 2),
      kerrNonlinearPhaseRad: r(kerrPhaseRad, 4),
      totalDispersionPsPerNm: r(totalCdPsNm, 1),
      pulseBroadeningPs: r(broadenedPulsePs, 1),
      cBandChannelCount: cBandChannels,
      aggregateCapacityTbps: r(aggTbps, 3),
      fiberLatencyMs: r(propDelayMs, 3),
      domainVerified: gsnrEffDb > -10 && aggTbps > 0 && kerrPhaseRad > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
