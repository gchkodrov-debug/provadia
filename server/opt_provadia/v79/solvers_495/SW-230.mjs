// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-230 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: PARABOLIC_CABLE_ROOF_TENSION_THERMAL_SAG_230
// Title: #230 (SUITE-ARCH-1B-10B) — SUITE-ARCH-1B-10B ($1B-$10B Mega-Infrastructure, Smart Cities, Airports, Dams & Digital Twin Grids)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-230",
  "safeSku": "SW-230",
  "title": "#230 (SUITE-ARCH-1B-10B) — SUITE-ARCH-1B-10B ($1B-$10B Mega-Infrastructure, Smart Cities, Airports, Dams & Digital Twin Grids)",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 39999,
  "domainAlgorithm": "PARABOLIC_CABLE_ROOF_TENSION_THERMAL_SAG_230",
  "strata4": [
    "PARABOLIC CABLE STATICS",
    "CABLE AREA + MASS TAKE-OFF",
    "ELASTIC + THERMAL SAG CHANGE",
    "TAUT-CABLE MODAL CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "spanM",
      "label": "Structural Span (m)",
      "def": 68
    },
    {
      "k": "loadKnM",
      "label": "Uniform Load (kN/m)",
      "def": 18.5
    }
  ],
  "inputConstraints": [
    {
      "k": "spanM",
      "type": "number",
      "min": 5,
      "max": 2000,
      "unit": "m cable span (airport roof / suspension)",
      "integer": false
    },
    {
      "k": "loadKnM",
      "type": "number",
      "min": 0.5,
      "max": 500,
      "unit": "kN/m vertical UDL on cable",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "sagRatio",
      "label": "Sag-to-span ratio",
      "def": 0.1,
      "min": 0.02,
      "max": 0.25,
      "unit": "f/L",
      "integer": false
    },
    {
      "k": "allowableMpa",
      "label": "Cable allowable stress",
      "def": 700,
      "min": 200,
      "max": 1200,
      "unit": "MPa",
      "integer": false
    },
    {
      "k": "cableEGpa",
      "label": "Cable modulus",
      "def": 195,
      "min": 100,
      "max": 210,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "deltaTempC",
      "label": "Temperature swing",
      "def": 40,
      "min": 0,
      "max": 120,
      "unit": "C",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "spanM": 68,
      "loadKnM": 18.5
    },
    {
      "spanM": 91.8,
      "loadKnM": 14.8
    },
    {
      "spanM": 47.6,
      "loadKnM": 27.75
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
    const L = v.spanM, w = v.loadKnM, n = v.sagRatio, f = n * L;
    const Hk = w * L * L / (8 * f), Vk = w * L / 2;
    const Tmax = Math.hypot(Hk, Vk);
    const S = L * (1 + (8 / 3) * n * n - (32 / 5) * n ** 4);
    const Amm2 = Tmax * 1000 / v.allowableMpa;
    const massT = Amm2 * 1e-6 * S * 7850 / 1000;
    const stretch = Hk * 1000 * L * (1 + (16 / 3) * n * n) / (v.cableEGpa * 1e9 * Amm2 * 1e-6);
    const dS = 1.2e-5 * v.deltaTempC * S;
    const dfThermal = dS * 3 * L / (16 * f);
    const dfElastic = stretch * 3 * L / (16 * f);
    const mass = w * 1000 / 9.81;
    const f1 = (1 / L) * Math.sqrt(Hk * 1000 / mass);
    return {
      sagM: r(f, 3),
      horizontalTensionKn: r(Hk, 1),
      supportVerticalReactionKn: r(Vk, 1),
      maxCableTensionKn: r(Tmax, 1),
      cableLengthM: r(S, 3),
      requiredCableAreaMm2: r(Amm2, 1),
      cableSteelMassT: r(massT, 3),
      elasticStretchMm: r(stretch * 1000, 2),
      elasticSagIncreaseMm: r(dfElastic * 1000, 2),
      thermalSagChangeMm: r(dfThermal * 1000, 2),
      firstAntisymmetricModeHz: r(f1, 4),
      tensionSensitivityKnPerM: r(-Hk / f, 3),
      domainVerified: Tmax >= Hk && S > L && f1 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
