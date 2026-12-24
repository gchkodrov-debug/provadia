// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-13 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: SH_L2_9COEFF_FIBONACCI_IRRADIANCE
// Title: SP-13 — Spatial 3D, PBR & Horology Blade #13
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-13",
  "safeSku": "SP-13",
  "title": "SP-13 — Spatial 3D, PBR & Horology Blade #13",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "SH_L2_9COEFF_FIBONACCI_IRRADIANCE",
  "strata4": [
    "FIBONACCI SPHERE QUAD",
    "9-BASIS L2 PROJECTION",
    "COSINE LOBE CONVOLVE",
    "ALBEDO EXITANCE SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ambientLux",
      "label": "Sky Dome Irradiance (lx)",
      "def": 850
    },
    {
      "k": "albedo",
      "label": "Calacatta Albedo (0-1)",
      "def": 0.84
    }
  ],
  "inputConstraints": [
    {
      "k": "ambientLux",
      "type": "number",
      "min": 1,
      "max": 120000,
      "unit": "lx",
      "integer": false
    },
    {
      "k": "albedo",
      "type": "number",
      "min": 0.02,
      "max": 0.99,
      "unit": "reflectance",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "sunElevDeg",
      "label": "Key lobe elevation",
      "def": 42,
      "min": 5,
      "max": 88,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "skyAzimuthDeg",
      "label": "Key lobe azimuth",
      "def": 125,
      "min": 0,
      "max": 360,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "groundBounceRatio",
      "label": "Ground bounce albedo factor",
      "def": 0.22,
      "min": 0.02,
      "max": 0.8,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "probeSpacingM",
      "label": "Probe grid spacing",
      "def": 3,
      "min": 0.5,
      "max": 20,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "upwardIrradianceLx": "lx",
    "upwardExitanceNit": "cd/m2"
  },
  "exampleInputs": [
    {
      "ambientLux": 850,
      "albedo": 0.84
    },
    {
      "ambientLux": 1147.5,
      "albedo": 0.672
    },
    {
      "ambientLux": 595,
      "albedo": 0.99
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
    const evalSh = (lux, alb) => {
      const N = 128, phiGold = Math.PI * (3 - Math.sqrt(5));
      const el = (v.sunElevDeg * Math.PI) / 180, az = (v.skyAzimuthDeg * Math.PI) / 180;
      const sx = Math.cos(el) * Math.cos(az), sy = Math.sin(el), sz = Math.cos(el) * Math.sin(az);
      const c0 = 0.282095, c1 = 0.488603, c2a = 1.092548, c2b = 0.315392, c2c = 0.546274;
      const L = new Array(9).fill(0);
      const dOmega = (4 * Math.PI) / N;
      for (let i = 0; i < N; i++) {
        const y = 1 - ((i + 0.5) * 2) / N;
        const rad = Math.sqrt(Math.max(0, 1 - y * y));
        const th = phiGold * i;
        const x = Math.cos(th) * rad, z = Math.sin(th) * rad;
        const sunDot = Math.max(0, x * sx + y * sy + z * sz);
        const sky = y >= 0 ? (0.45 + 0.55 * y + 0.9 * Math.pow(sunDot, 4)) : v.groundBounceRatio * alb * (0.6 + 0.4 * (1 + y));
        const radSample = (lux / Math.PI) * sky;
        const basis = [c0, c1 * y, c1 * z, c1 * x, c2a * x * y, c2a * y * z, c2b * (3 * y * y - 1), c2a * x * z, c2c * (x * x - z * z)];
        for (let k = 0; k < 9; k++) L[k] += radSample * basis[k] * dOmega;
      }
      const A0 = Math.PI, A1 = (2 * Math.PI) / 3, A2 = Math.PI / 4;
      const A = [A0, A1, A1, A1, A2, A2, A2, A2, A2];
      const E = L.map((val, k) => val * A[k]);
      const sampleIrr = (x, y, z) => {
        const basis = [c0, c1 * y, c1 * z, c1 * x, c2a * x * y, c2a * y * z, c2b * (3 * y * y - 1), c2a * x * z, c2c * (x * x - z * z)];
        return basis.reduce((acc, b, k) => acc + E[k] * b, 0);
      };
      const irrUp = sampleIrr(0, 1, 0);
      const irrDown = sampleIrr(0, -1, 0);
      const irrHoriz = 0.5 * (sampleIrr(sx, 0, sz) + sampleIrr(-sx, 0, -sz));
      const e0 = L[0] * L[0];
      const e1 = L[1] * L[1] + L[2] * L[2] + L[3] * L[3];
      const e2 = L.slice(4).reduce((a, b) => a + b * b, 0);
      const exitanceUpNit = (irrUp * alb) / Math.PI;
      return { L, irrUp, irrDown, irrHoriz, e0, e1, e2, exitanceUpNit };
    };
    const m = evalSh(v.ambientLux, v.albedo);
    const totalE = m.e0 + m.e1 + m.e2;
    const aHi = Math.min(0.99, v.albedo + 0.005), aLo = Math.max(0.02, v.albedo - 0.005);
    const dExitDAlb = (evalSh(v.ambientLux, aHi).exitanceUpNit - evalSh(v.ambientLux, aLo).exitanceUpNit) / (aHi - aLo);
    return {
      shCoeffs9: m.L.map((val) => r(val, 2)),
      upwardIrradianceLx: r(m.irrUp, 2),
      downwardIrradianceLx: r(m.irrDown, 2),
      horizontalIrradianceLx: r(m.irrHoriz, 2),
      upwardExitanceNit: r(m.exitanceUpNit, 2),
      directionalContrastRatio: r(m.irrUp / Math.max(1e-4, m.irrDown), 3),
      groundBounceFluxLx: r(m.irrDown * v.albedo, 2),
      band0EnergySharePct: r((m.e0 / totalE) * 100, 3),
      band1EnergySharePct: r((m.e1 / totalE) * 100, 3),
      band2EnergySharePct: r((m.e2 / totalE) * 100, 3),
      dExitanceNitPerAlbedo: r(dExitDAlb, 2),
      domainVerified: m.irrUp > m.irrDown && m.exitanceUpNit > 0 && m.L[0] > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
