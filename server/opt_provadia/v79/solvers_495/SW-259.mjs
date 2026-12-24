// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-259 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: EN1991_4_JANSSEN_SILO_BUCKLING_259
// Title: #259 (SUITE-AGRI-SILO-JANSSEN-100) — SUITE-AGRI-SILO-JANSSEN-100 ($1B-$10B EN 1991-4 Grain-Silo Janssen Exponential Wall Pressure, Friction & Hoop Buckling FoS)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-259",
  "safeSku": "SW-259",
  "title": "#259 (SUITE-AGRI-SILO-JANSSEN-100) — SUITE-AGRI-SILO-JANSSEN-100 ($1B-$10B EN 1991-4 Grain-Silo Janssen Exponential Wall Pressure, Friction & Hoop Buckling FoS)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "EN1991_4_JANSSEN_SILO_BUCKLING_259",
  "strata4": [
    "HARVEST STORAGE TONNAGE",
    "JANSSEN WALL PRESSURE",
    "MERIDIONAL COMPRESSION",
    "EN1993-1-6 BUCKLING FOS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "et0MmDay",
      "label": "Reference ET0 (mm/day)",
      "def": 5.4
    },
    {
      "k": "areaHectares",
      "label": "Basin Area (ha)",
      "def": 260
    }
  ],
  "inputConstraints": [
    {
      "k": "et0MmDay",
      "type": "number",
      "min": 0.5,
      "max": 18,
      "unit": "mm/day",
      "integer": false
    },
    {
      "k": "areaHectares",
      "type": "number",
      "min": 1,
      "max": 25000,
      "unit": "ha",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "grainYieldTonHa",
      "label": "Basin grain yield",
      "def": 8.6,
      "min": 1.5,
      "max": 20,
      "unit": "t/ha",
      "integer": false
    },
    {
      "k": "bulkDensityKnM3",
      "label": "Grain bulk unit weight",
      "def": 8.2,
      "min": 5.5,
      "max": 10.5,
      "unit": "kN/m3",
      "integer": false
    },
    {
      "k": "wallFrictionMu",
      "label": "Grain-to-steel wall friction",
      "def": 0.44,
      "min": 0.25,
      "max": 0.65,
      "unit": "-",
      "integer": false
    },
    {
      "k": "lateralRatioK",
      "label": "Janssen lateral pressure ratio K",
      "def": 0.54,
      "min": 0.35,
      "max": 0.72,
      "unit": "-",
      "integer": false
    },
    {
      "k": "aspectRatioHD",
      "label": "Silo H/D slenderness ratio",
      "def": 2.2,
      "min": 1,
      "max": 4.5,
      "unit": "-",
      "integer": false
    },
    {
      "k": "steelYieldMpa",
      "label": "Shell steel yield strength",
      "def": 355,
      "min": 235,
      "max": 500,
      "unit": "MPa",
      "integer": false
    },
    {
      "k": "siloCount",
      "label": "Parallel silo battery count",
      "def": 4,
      "min": 1,
      "max": 64,
      "unit": "bins",
      "integer": true
    }
  ],
  "outputUnits": {
    "siloDiameterM": "m",
    "designDischargePressureKpa": "kPa",
    "designShellThicknessMm": "mm",
    "bucklingFos": "-"
  },
  "exampleInputs": [
    {
      "et0MmDay": 5.4,
      "areaHectares": 260
    },
    {
      "et0MmDay": 7.29,
      "areaHectares": 208
    },
    {
      "et0MmDay": 3.78,
      "areaHectares": 390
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
    const calcSilo = (eVal, haVal) => {
            const moistureFactor = 1 + 0.012 * Math.max(0, 6.5 - eVal);
            const totalTon = haVal * v.grainYieldTonHa * moistureFactor;
            const unitWeight = v.bulkDensityKnM3;
            const binVolM3 = ((totalTon * 9.80665) / unitWeight) / v.siloCount;
            const diamM = Math.cbrt((4 * binVolM3) / (Math.PI * v.aspectRatioHD));
            const heightM = diamM * v.aspectRatioHD;
            const hydRadius = diamM / 4;
            const z0 = hydRadius / (v.wallFrictionMu * v.lateralRatioK);
            const pHMaxInf = (unitWeight * hydRadius) / v.wallFrictionMu;
            const pHAt = (z) => pHMaxInf * (1 - Math.exp(-z / z0));
            const phProfileKpa = [0.2, 0.4, 0.6, 0.8, 1.0].map((f) => r(pHAt(heightM * f), 3));
            const phBaseFill = pHAt(heightM);
            const pvBaseFill = phBaseFill / v.lateralRatioK;
            const chDischarge = 1.15 + 0.05 * Math.min(3, v.aspectRatioHD);
            const phDesignKpa = phBaseFill * chDischarge;
            const nwBaseKnM = v.wallFrictionMu * pHMaxInf * (heightM - z0 * (1 - Math.exp(-heightM / z0)));
            const tHoopMm = (phDesignKpa * (diamM / 2)) / (0.85 * (v.steelYieldMpa / 1.5));
            const tBuckMm = 1.45 * Math.sqrt((nwBaseKnM * diamM * 500) / (0.605 * 210000 * 0.28));
            const tDesignMm = Math.max(tHoopMm * 1.25, tBuckMm) + 0.65;
            const hoopStressMpa = (phDesignKpa * (diamM / 2)) / tDesignMm;
            const meridStressMpa = nwBaseKnM / tDesignMm;
            const E = 210000;
            const rOverT = (diamM * 500) / tDesignMm;
            const sigCrMpa = 0.605 * E / rOverT;
            const alphaX = Math.max(0.18, 0.62 / (1 + 1.91 * Math.pow(0.01 * Math.sqrt(rOverT), 1.44)));
            const sigBuckAllowMpa = alphaX * sigCrMpa;
            const bucklingFos = sigBuckAllowMpa / Math.max(1e-3, meridStressMpa);
            return { totalTon, binVolM3, diamM, heightM, z0, phProfileKpa, phBaseFill, phDesignKpa, pvBaseFill, nwBaseKnM, tDesignMm, hoopStressMpa, meridStressMpa, sigBuckAllowMpa, bucklingFos };
          };
          const s0 = calcSilo(v.et0MmDay, v.areaHectares);
          const s1 = calcSilo(v.et0MmDay, v.areaHectares + 1);
          return {
            totalGrainMassTon: r(s0.totalTon, 1),
            perBinVolumeM3: r(s0.binVolM3, 1),
            siloDiameterM: r(s0.diamM, 3),
            siloHeightM: r(s0.heightM, 3),
            janssenDepthZ0M: r(s0.z0, 3),
            horizontalPressureProfileKpa: s0.phProfileKpa,
            baseVerticalPressureKpa: r(s0.pvBaseFill, 3),
            designDischargePressureKpa: r(s0.phDesignKpa, 3),
            wallFrictionLoadKnM: r(s0.nwBaseKnM, 2),
            designShellThicknessMm: r(s0.tDesignMm, 3),
            hoopStressMpa: r(s0.hoopStressMpa, 2),
            meridionalStressMpa: r(s0.meridStressMpa, 2),
            bucklingAllowableMpa: r(s0.sigBuckAllowMpa, 2),
            bucklingFos: r(s0.bucklingFos, 3),
            dPressurePerHaKpa: r(s1.phDesignKpa - s0.phDesignKpa, 5),
            domainVerified: s0.bucklingFos > 1.0 && s0.hoopStressMpa < v.steelYieldMpa && s0.phDesignKpa > s0.phBaseFill
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
