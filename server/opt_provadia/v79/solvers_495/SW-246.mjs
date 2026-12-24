// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-246 | Lane: LANE_19_MARITIME_HYDROSTATICS | Algorithm: NAVAL_HYDROSTATICS_GZ_METACENTER_246
// Title: #246 (SUITE-MARITIME-HYDRO-100) — SUITE-MARITIME-HYDRO-100 ($1M-$10M Naval Architecture Hydrostatics, Archimedes Buoyancy, GZ Curve & Metacentric Height GM)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-246",
  "safeSku": "SW-246",
  "title": "#246 (SUITE-MARITIME-HYDRO-100) — SUITE-MARITIME-HYDRO-100 ($1M-$10M Naval Architecture Hydrostatics, Archimedes Buoyancy, GZ Curve & Metacentric Height GM)",
  "lane": "LANE_19_MARITIME_HYDROSTATICS",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "NAVAL_HYDROSTATICS_GZ_METACENTER_246",
  "strata4": [
    "ARCHIMEDES DISPLACEMENT",
    "HULL FORM & DRAFT",
    "METACENTRIC HEIGHT GM",
    "WALL-SIDED GZ CURVE & ROLL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "bmM",
      "label": "Metacentric Radius BM (m)",
      "def": 6.1
    },
    {
      "k": "teuCount",
      "label": "Container Load (TEU)",
      "def": 6000
    }
  ],
  "inputConstraints": [
    {
      "k": "bmM",
      "type": "number",
      "min": 1.5,
      "max": 18,
      "unit": "m transverse metacentric radius",
      "integer": false
    },
    {
      "k": "teuCount",
      "type": "number",
      "min": 500,
      "max": 28000,
      "unit": "TEU container load",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "avgTeuTonnes",
      "label": "Mean loaded container mass",
      "def": 11.8,
      "min": 6,
      "max": 18,
      "unit": "t/TEU",
      "integer": false
    },
    {
      "k": "seawaterRho",
      "label": "Seawater density",
      "def": 1.025,
      "min": 1,
      "max": 1.035,
      "unit": "t/m3",
      "integer": false
    },
    {
      "k": "blockCoeffCb",
      "label": "Hull block coefficient",
      "def": 0.68,
      "min": 0.55,
      "max": 0.85,
      "unit": "Cb",
      "integer": false
    },
    {
      "k": "freeSurfaceTm",
      "label": "Tank free-surface moment",
      "def": 14500,
      "min": 0,
      "max": 80000,
      "unit": "t·m",
      "integer": false
    },
    {
      "k": "rollConstC",
      "label": "IMO roll-period coefficient",
      "def": 0.8,
      "min": 0.65,
      "max": 0.95,
      "unit": "s/m^0.5",
      "integer": false
    }
  ],
  "outputUnits": {
    "displacementTonnes": "t",
    "hullLengthM": "m",
    "hullBeamM": "m",
    "draftM": "m",
    "gmFluidM": "m",
    "gzAt30DegM": "m",
    "rollPeriodSec": "s"
  },
  "exampleInputs": [
    {
      "bmM": 6.1,
      "teuCount": 6000
    },
    {
      "bmM": 8.235,
      "teuCount": 4800
    },
    {
      "bmM": 4.27,
      "teuCount": 9000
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
    const teu = v.teuCount, BM = v.bmM;
    const cargoMassT = teu * v.avgTeuTonnes;
    const lightshipT = 18500 + 2.85 * teu;
    const fuelBallastT = 4200 + 0.65 * teu;
    const dispT = cargoMassT + lightshipT + fuelBallastT;
    const nablaM3 = dispT / v.seawaterRho;
    const L = 115 + 1.95 * Math.sqrt(teu);
    const cwp = 0.81;
    const beamM = Math.cbrt((12 * BM * nablaM3) / (cwp * cwp * L));
    const draftM = nablaM3 / (v.blockCoeffCb * L * beamM);
    const tpc = (cwp * L * beamM * v.seawaterRho) / 100;
    const kbM = 0.53 * draftM;
    const kmM = kbM + BM;
    const kgSolid = (lightshipT * (0.58 * draftM + 2.4) + cargoMassT * (0.42 * draftM + 3.2 + 0.00018 * teu) + fuelBallastT * (0.25 * draftM + 1.1)) / dispT;
    const fscM = v.freeSurfaceTm / dispT;
    const gmFluidM = kmM - kgSolid - fscM;
    if (gmFluidM <= 0.05) return { __invalid: 'negative/insufficient GM=' + r(gmFluidM, 3) + ' m for BM=' + BM + ' and TEU=' + teu };
    const gzAt = (deg) => { const p = (deg * Math.PI) / 180; return Math.sin(p) * (gmFluidM + 0.5 * BM * Math.tan(p) ** 2); };
    const rollPeriodS = (v.rollConstC * beamM) / Math.sqrt(gmFluidM);
    const t2 = teu + 100;
    const d2 = t2 * v.avgTeuTonnes + (18500 + 2.85 * t2) + (4200 + 0.65 * t2);
    const nab2 = d2 / v.seawaterRho;
    const L2 = 115 + 1.95 * Math.sqrt(t2);
    const B2 = Math.cbrt((12 * BM * nab2) / (cwp * cwp * L2));
    const T2 = nab2 / (v.blockCoeffCb * L2 * B2);
    const kg2 = ((18500 + 2.85 * t2)*(0.58*T2+2.4) + (t2*v.avgTeuTonnes)*(0.42*T2+3.2+0.00018*t2) + (4200+0.65*t2)*(0.25*T2+1.1)) / d2;
    const dGmDTeu = ((0.53 * T2 + BM - kg2 - v.freeSurfaceTm / d2) - gmFluidM) / 100;
    return {
      displacementTonnes: r(dispT, 0),
      hullLengthM: r(L, 2),
      hullBeamM: r(beamM, 2),
      draftM: r(draftM, 3),
      tpcTonnesPerCm: r(tpc, 2),
      kbM: r(kbM, 3),
      kmM: r(kmM, 3),
      kgSolidM: r(kgSolid, 3),
      freeSurfaceCorrM: r(fscM, 4),
      gmFluidM: r(gmFluidM, 3),
      gzAt15DegM: r(gzAt(15), 3),
      gzAt30DegM: r(gzAt(30), 3),
      gzAt45DegM: r(gzAt(45), 3),
      rollPeriodSec: r(rollPeriodS, 2),
      gmSensitivityMPerTeu: r(dGmDTeu, 6),
      domainVerified: gmFluidM > 0.15 && gzAt(30) > 0.2 && draftM > 3 && beamM > 15
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
