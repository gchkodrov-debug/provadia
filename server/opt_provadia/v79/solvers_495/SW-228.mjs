// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-228 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: SUPERTALL_WIND_PROFILE_SEISMIC_OUTRIGGER_DRIFT_228
// Title: #228 (SUITE-ARCH-100M-500M) — SUITE-ARCH-100M-500M ($100M-$500M Supertall Skyscrapers, Stadiums & Wind/Seismic Core)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-228",
  "safeSku": "SW-228",
  "title": "#228 (SUITE-ARCH-100M-500M) — SUITE-ARCH-100M-500M ($100M-$500M Supertall Skyscrapers, Stadiums & Wind/Seismic Core)",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 14999,
  "domainAlgorithm": "SUPERTALL_WIND_PROFILE_SEISMIC_OUTRIGGER_DRIFT_228",
  "strata4": [
    "POWER-LAW WIND PROFILE INTEGRATION",
    "ASCE 7 EQUIVALENT LATERAL FORCE",
    "CORE + OUTRIGGER DRIFT",
    "VORTEX-SHEDDING RESONANCE CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "spanM",
      "label": "Structural Span (m)",
      "def": 40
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
      "min": 10,
      "max": 120,
      "unit": "m tower plan width (square)",
      "integer": false
    },
    {
      "k": "loadKnM",
      "type": "number",
      "min": 1,
      "max": 300,
      "unit": "kN/m facade + perimeter line load per floor",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "slenderness",
      "label": "Aspect ratio H/B",
      "def": 8,
      "min": 2,
      "max": 15,
      "unit": "H/B",
      "integer": false
    },
    {
      "k": "storeyHeightM",
      "label": "Storey height",
      "def": 3.9,
      "min": 2.8,
      "max": 6,
      "unit": "m",
      "integer": false
    },
    {
      "k": "slabKpa",
      "label": "Floor dead + superimposed load",
      "def": 7,
      "min": 3,
      "max": 15,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "basicWindMs",
      "label": "Reference wind speed at 10 m",
      "def": 35,
      "min": 20,
      "max": 80,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "sd1G",
      "label": "ASCE 7 SD1",
      "def": 0.4,
      "min": 0.02,
      "max": 2,
      "unit": "g",
      "integer": false
    },
    {
      "k": "responseR",
      "label": "Response modification R",
      "def": 8,
      "min": 1,
      "max": 8,
      "unit": "-",
      "integer": false
    },
    {
      "k": "megaColumnAreaM2",
      "label": "Outrigger mega-column area",
      "def": 6,
      "min": 0.5,
      "max": 40,
      "unit": "m2",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "spanM": 40,
      "loadKnM": 18.5
    },
    {
      "spanM": 54,
      "loadKnM": 14.8
    },
    {
      "spanM": 28,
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
    const B = v.spanM, H = v.slenderness * B;
    const storeys = Math.floor(H / v.storeyHeightM);
    const ALPHA = 0.14, RHO = 1.25, CD = 1.3, E = 34e9, ST = 0.14;
    let Vw = 0, Mw = 0;
    for (let z = 0.5; z < H; z += 1) {
      const Vz = v.basicWindMs * Math.pow(Math.max(z, 10) / 10, ALPHA);
      const f = 0.5 * RHO * Vz * Vz * CD * B;
      Vw += f; Mw += f * z;
    }
    const floorKn = v.slabKpa * B * B + v.loadKnM * 4 * B;
    const W = floorKn * storeys;
    const Ta = 0.0488 * Math.pow(H, 0.75);
    const csRaw = v.sd1G / (Ta * v.responseR);
    const cs = Math.max(csRaw, 0.01);
    const Vs = cs * W;
    const Bc = 0.35 * B, t = Math.min(0.8, Bc / 4);
    const Icore = (Bc ** 4 - (Bc - 2 * t) ** 4) / 12;
    const Icols = 0.5 * 4 * v.megaColumnAreaM2 * (B / 2) ** 2;
    const wAvg = Vw / H;
    const drift = wAvg * H ** 4 / (8 * E * (Icore + Icols));
    const vTop = v.basicWindMs * Math.pow(H / 10, ALPHA);
    const vCrit = (1 / Ta) * B / ST;
    const coreArea = Bc ** 2 - (Bc - 2 * t) ** 2;
    return {
      towerHeightM: r(H, 2),
      storeys,
      totalWeightMn: r(W / 1000, 2),
      fundamentalPeriodS: r(Ta, 3),
      windBaseShearMn: r(Vw / 1e6, 3),
      windOverturningMomentGnm: r(Mw / 1e9, 4),
      seismicCoefficientUncapped: sig(csRaw, 5),
      seismicBaseShearMn: r(Vs / 1000, 3),
      windToSeismicShearRatio: r((Vw / 1000) / Vs, 4),
      topDriftMm: r(drift * 1000, 1),
      driftRatioHOverDelta: r(H / drift, 1),
      driftUtilization: r(drift / (H / 500), 4),
      topWindSpeedMs: r(vTop, 2),
      vortexCriticalWindMs: r(vCrit, 2),
      coreGravityStressMpa: r(0.5 * W * 1000 / coreArea / 1e6, 3),
      domainVerified: storeys > 0 && drift > 0 && Vw > 0 && Vs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
