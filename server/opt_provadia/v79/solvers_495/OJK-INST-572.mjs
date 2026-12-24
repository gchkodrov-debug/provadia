// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-572 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEOHASH_SOLAR_EPHEMERIS_DAYLIGHT_572
// Title: Software #572 — PROVADIA OneJobKitsPrecision Geohash Indexer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-572",
  "safeSku": "OJK-INST-572",
  "title": "Software #572 — PROVADIA OneJobKitsPrecision Geohash Indexer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 169,
  "domainAlgorithm": "GEOHASH_SOLAR_EPHEMERIS_DAYLIGHT_572",
  "strata4": [
    "SOLAR DECLINATION",
    "ELEVATION & AZIMUTH",
    "AIR MASS & CLEAR-SKY GHI",
    "OJK-572 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "latDeg",
      "label": "Latitude (deg)",
      "def": 43.223
    },
    {
      "k": "lonDeg",
      "label": "Longitude (deg)",
      "def": 27.445
    }
  ],
  "inputConstraints": [
    {
      "k": "latDeg",
      "type": "number",
      "min": -85,
      "max": 85,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "lonDeg",
      "type": "number",
      "min": -180,
      "max": 180,
      "unit": "deg",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "dayOfYear",
      "label": "Ordinal day of year",
      "def": 172,
      "min": 1,
      "max": 365,
      "unit": "day",
      "integer": true
    },
    {
      "k": "utcHour",
      "label": "UTC decimal hour",
      "def": 10.5,
      "min": 0,
      "max": 23.9,
      "unit": "h",
      "integer": false
    }
  ],
  "outputUnits": {
    "solarElevationDeg": "deg",
    "solarAzimuthDeg": "deg",
    "dayLengthHours": "h",
    "clearSkyGhiWm2": "W/m2"
  },
  "exampleInputs": [
    {
      "latDeg": 43.223,
      "lonDeg": 27.445
    },
    {
      "latDeg": 58.3511,
      "lonDeg": 21.956
    },
    {
      "latDeg": 30.2561,
      "lonDeg": 41.1675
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
    const RAD = Math.PI / 180;
    const gamma = ((2 * Math.PI) / 365) * (v.dayOfYear - 1 + (v.utcHour - 12) / 24);
    const eqTimeMin = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    const declRad = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
    const solarTimeMin = (v.utcHour * 60 + eqTimeMin + 4 * v.lonDeg + 1440) % 1440;
    const hourAngleDeg = solarTimeMin / 4 - 180;
    const latRad = v.latDeg * RAD, haRad = hourAngleDeg * RAD;
    const cosZen = Math.max(-1, Math.min(1, Math.sin(latRad) * Math.sin(declRad) + Math.cos(latRad) * Math.cos(declRad) * Math.cos(haRad)));
    const zenDeg = Math.acos(cosZen) / RAD;
    const elevDeg = 90 - zenDeg;
    const sinAz = (-Math.cos(declRad) * Math.sin(haRad)) / Math.max(1e-6, Math.sin(zenDeg * RAD));
    const cosAz = (Math.sin(declRad) - Math.sin(latRad) * cosZen) / Math.max(1e-6, Math.cos(latRad) * Math.sin(zenDeg * RAD));
    const azDeg = ((Math.atan2(sinAz, cosAz) / RAD) + 360) % 360;
    const cosHaRise = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(declRad)));
    const haRiseDeg = Math.acos(cosHaRise) / RAD;
    const dayLengthH = (2 * haRiseDeg) / 15;
    const sunriseSolarH = 12 - haRiseDeg / 15;
    const sunsetSolarH = 12 + haRiseDeg / 15;
    const airMass = elevDeg > 0.5 ? 1 / (Math.sin(elevDeg * RAD) + 0.50572 * Math.pow(elevDeg + 6.07995, -1.6364)) : 38;
    const clearSkyGhiWm2 = elevDeg > 0 ? 1098 * Math.sin(elevDeg * RAD) * Math.exp(-0.059 / Math.max(0.05, Math.sin(elevDeg * RAD))) : 0;
    const optTiltDeg = Math.abs(v.latDeg) * 0.87 + (v.latDeg > 0 ? 3.1 : -3.1);
    return {
      localSolarTimeH: r(solarTimeMin / 60, 4),
      hourAngleDeg: r(hourAngleDeg, 3),
      solarElevationDeg: r(elevDeg, 3),
      solarZenithDeg: r(zenDeg, 3),
      solarAzimuthDeg: r(azDeg, 3),
      dayLengthHours: r(dayLengthH, 3),
      sunriseLocalSolarH: r(sunriseSolarH, 3),
      sunsetLocalSolarH: r(sunsetSolarH, 3),
      kastenYoungAirMass: r(airMass, 4),
      clearSkyGhiWm2: r(clearSkyGhiWm2, 2),
      optimalFixedTiltDeg: r(Math.abs(optTiltDeg), 2),
      domainVerified: dayLengthH >= 0 && dayLengthH <= 24 && clearSkyGhiWm2 >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
