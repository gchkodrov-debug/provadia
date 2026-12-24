// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-07 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: RAYLEIGH_MIE_CHAPMAN_SPECTRAL_SKY
// Title: SP-07 — Spatial 3D, PBR & Horology Blade #07
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-07",
  "safeSku": "SP-07",
  "title": "SP-07 — Spatial 3D, PBR & Horology Blade #07",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "RAYLEIGH_MIE_CHAPMAN_SPECTRAL_SKY",
  "strata4": [
    "KASTEN-YOUNG AIR MASS",
    "SPECTRAL TAU (R,G,B)",
    "HENYEY-GREENSTEIN PHASE",
    "CIE XYZ & MCCAMY CCT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "sunElevationDeg",
      "label": "Sun Elevation (deg)",
      "def": 28
    },
    {
      "k": "turbidity",
      "label": "Atmospheric Turbidity",
      "def": 2.4
    }
  ],
  "inputConstraints": [
    {
      "k": "sunElevationDeg",
      "type": "number",
      "min": 1,
      "max": 90,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "turbidity",
      "type": "number",
      "min": 1,
      "max": 10,
      "unit": "Linke turbidity",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "siteAltitudeKm",
      "label": "Observer altitude",
      "def": 0.3,
      "min": 0,
      "max": 8,
      "unit": "km",
      "integer": false
    },
    {
      "k": "ozoneDobson",
      "label": "Ozone column density",
      "def": 300,
      "min": 150,
      "max": 500,
      "unit": "DU",
      "integer": false
    },
    {
      "k": "solarConstantWm2",
      "label": "TOA solar irradiance",
      "def": 1361,
      "min": 1320,
      "max": 1410,
      "unit": "W/m^2",
      "integer": false
    }
  ],
  "outputUnits": {
    "correlatedColorTempK": "K",
    "directNormalWm2": "W/m^2",
    "globalHorizontalWm2": "W/m^2"
  },
  "exampleInputs": [
    {
      "sunElevationDeg": 28,
      "turbidity": 2.4
    },
    {
      "sunElevationDeg": 37.8,
      "turbidity": 1.92
    },
    {
      "sunElevationDeg": 19.6,
      "turbidity": 3.6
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
    const scatterAt = (elevDeg, turb) => {
      const sinE = Math.sin((elevDeg * Math.PI) / 180);
      const amSea = 1 / (sinE + 0.50572 * Math.pow(elevDeg + 6.07995, -1.6364));
      const amPress = amSea * Math.exp(-v.siteAltitudeKm / 8.4);
      const beta = 0.04608 * (turb - 1) * 0.65;
      const wls = [0.68, 0.55, 0.44];
      const o3Cross = [0.036, 0.085, 0.002];
      const o3AtmCm = v.ozoneDobson * 0.001;
      const trans = wls.map((wl, i) => {
        const tauR = 0.008569 * Math.pow(wl, -4) * (1 + 0.0113 * Math.pow(wl, -2) + 0.00013 * Math.pow(wl, -4));
        const tauM = beta * Math.pow(wl, -1.3);
        const tauO = o3Cross[i] * o3AtmCm;
        return Math.exp(-(tauR * amPress + tauM * amSea + tauO * amSea));
      });
      const [tR, tG, tB] = trans;
      const X = 0.4124 * tR + 0.3576 * tG + 0.1805 * tB;
      const Y = 0.2126 * tR + 0.7152 * tG + 0.0722 * tB;
      const Z = 0.0193 * tR + 0.1192 * tG + 0.9505 * tB;
      const sumXYZ = X + Y + Z;
      const cx = X / sumXYZ, cy = Y / sumXYZ;
      const nMc = (cx - 0.3320) / (0.1858 - cy);
      const cctK = 449 * nMc ** 3 + 3525 * nMc ** 2 + 6823.3 * nMc + 5520.33;
      const dniWm2 = v.solarConstantWm2 * (0.25 * tR + 0.52 * tG + 0.23 * tB);
      const ghiWm2 = dniWm2 * sinE + 0.12 * v.solarConstantWm2 * (turb / 4) * Math.pow(sinE, 0.4);
      const gMie = Math.min(0.88, 0.68 + 0.02 * turb);
      const mu45 = Math.SQRT1_2;
      const hgPhase45 = (1 - gMie * gMie) / (4 * Math.PI * Math.pow(1 + gMie * gMie - 2 * gMie * mu45, 1.5));
      return { amSea, amPress, beta, tR, tG, tB, cx, cy, cctK, dniWm2, ghiWm2, hgPhase45 };
    };
    const m = scatterAt(v.sunElevationDeg, v.turbidity);
    const mUp = scatterAt(Math.min(90, v.sunElevationDeg + 1), v.turbidity);
    const dBlueTransPerDeg = mUp.tB - m.tB;
    const redBlueRatio = m.tR / Math.max(1e-6, m.tB);
    return {
      opticalAirMass: r(m.amSea, 4),
      pressureCorrectedAirMass: r(m.amPress, 4),
      angstromBeta: r(m.beta, 5),
      redTransmittance: r(m.tR, 4),
      greenTransmittance: r(m.tG, 4),
      blueTransmittance: r(m.tB, 4),
      redBlueExtinctionRatio: r(redBlueRatio, 3),
      mieHgPhase45Deg: r(m.hgPhase45, 4),
      cieChromaticityX: r(m.cx, 5),
      cieChromaticityY: r(m.cy, 5),
      correlatedColorTempK: Math.round(m.cctK),
      directNormalWm2: r(m.dniWm2, 1),
      globalHorizontalWm2: r(m.ghiWm2, 1),
      dBlueTransPerDeg: r(dBlueTransPerDeg, 5),
      domainVerified: m.amSea >= 1 && m.tB > 0 && m.tB <= 1 && m.tR >= m.tB
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
