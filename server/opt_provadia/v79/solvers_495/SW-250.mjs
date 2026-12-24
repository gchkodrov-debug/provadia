// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-250 | Lane: LANE_19_MARITIME_HYDROSTATICS | Algorithm: LONGITUDINAL_SWBM_BALLAST_MARPOL_CII_250
// Title: #250 (SUITE-MARITIME-BALLAST-FUEL-100) — SUITE-MARITIME-BALLAST-FUEL-100 ($10B-$100B Longitudinal Ballast Trim, Hull-Girder Bending Moment & IMO MARPOL CII Fleet Ledger)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-250",
  "safeSku": "SW-250",
  "title": "#250 (SUITE-MARITIME-BALLAST-FUEL-100) — SUITE-MARITIME-BALLAST-FUEL-100 ($10B-$100B Longitudinal Ballast Trim, Hull-Girder Bending Moment & IMO MARPOL CII Fleet Ledger)",
  "lane": "LANE_19_MARITIME_HYDROSTATICS",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "LONGITUDINAL_SWBM_BALLAST_MARPOL_CII_250",
  "strata4": [
    "LONGITUDINAL LOAD BALANCE",
    "SHEAR & SWBM INTEGRATION",
    "BALLAST TRIM & GM CHECK",
    "IMO MARPOL CII RATING"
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
      "def": 20000
    }
  ],
  "inputConstraints": [
    {
      "k": "bmM",
      "type": "number",
      "min": 1.5,
      "max": 18,
      "unit": "m metacentric radius",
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
      "k": "annualNm",
      "label": "Annual fleet steaming distance",
      "def": 82000,
      "min": 10000,
      "max": 160000,
      "unit": "nm/yr",
      "integer": false
    },
    {
      "k": "annualFuelT",
      "label": "Annual VLSFO consumption",
      "def": 18500,
      "min": 1500,
      "max": 80000,
      "unit": "t/yr",
      "integer": false
    },
    {
      "k": "yearZReductionPct",
      "label": "IMO CII reduction factor Z",
      "def": 9,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "carbonUsdTonne",
      "label": "Carbon ETS allowance price",
      "def": 85,
      "min": 15,
      "max": 250,
      "unit": "USD/t CO2",
      "integer": false
    },
    {
      "k": "targetGmMinM",
      "label": "Minimum required GM",
      "def": 1.2,
      "min": 0.3,
      "max": 3.5,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "deadweightTonnes": "t",
    "maxShearForceMn": "MN",
    "maxSwbmMnM": "MN·m",
    "ballastReserveM3": "m3",
    "attainedCiiAer": "g CO2/(t·nm)",
    "annualCarbonEtsUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "bmM": 6.1,
      "teuCount": 20000
    },
    {
      "bmM": 8.235,
      "teuCount": 16000
    },
    {
      "bmM": 4.27,
      "teuCount": 28000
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
    const dwt = teu * 13.4 + 4500;
    const lightshipT = 18500 + 2.75 * teu;
    const dispT = dwt * 0.90 + lightshipT;
    const nabla = dispT / 1.025;
    const L = 115 + 1.95 * Math.sqrt(teu);
    const B = Math.cbrt((12 * BM * nabla) / (0.81 * 0.81 * L));
    const T = nabla / (0.68 * L * B);
    const N = 20, dx = L / N;
    const wArr = [], bArr = [];
    let wSum = 0, bSum = 0;
    for (let i = 0; i < N; i++) {
      const xi = (i + 0.5) / N;
      const cargoShape = Math.pow(Math.sin(Math.PI * xi), 0.75) * (1 + 0.14 * (xi - 0.5));
      const buoyShape = Math.pow(Math.sin(Math.PI * xi), 0.55);
      wArr.push(cargoShape); bArr.push(buoyShape);
      wSum += cargoShape; bSum += buoyShape;
    }
    const wScale = (dispT * 9.80665) / (wSum * dx * 1000);
    const bScale = (dispT * 9.80665) / (bSum * dx * 1000);
    let sf = 0, swbm = 0, maxSfMn = 0, maxSwbmMnM = 0;
    for (let i = 0; i < N; i++) {
      sf += (wArr[i] * wScale - bArr[i] * bScale) * dx;
      swbm += sf * dx;
      maxSfMn = Math.max(maxSfMn, Math.abs(sf));
      maxSwbmMnM = Math.max(maxSwbmMnM, Math.abs(swbm));
    }
    const iacsCw = L >= 300 ? 10.75 : 10.75 - Math.pow((300 - L) / 100, 1.5);
    const allowSwbmMnM = (0.175 * iacsCw * L * L * B * 1.38) / 1000;
    const swbmUtilPct = (maxSwbmMnM / allowSwbmMnM) * 100;
    const kgEst = 0.48 * T + 2.4 + 0.00009 * teu;
    const gmRaw = 0.53 * T + BM - kgEst;
    const ballastNeededT = gmRaw < v.targetGmMinM ? Math.min(dispT * 0.15, ((v.targetGmMinM - gmRaw) * dispT) / Math.max(1.5, kgEst - 1.5)) : 0.001 * dispT;
    const trimDeg = (Math.atan((0.012 * L) / ((L * L) / (12 * T))) * 180) / Math.PI;
    const fuelEffT = v.annualFuelT * Math.pow(teu / 16000, 0.55);
    const co2TonnesYr = fuelEffT * 3.114;
    const attainedAer = (co2TonnesYr * 1e6) / (dwt * v.annualNm);
    const requiredCii = 1984 * Math.pow(dwt, -0.489) * (1 - v.yearZReductionPct / 100);
    return {
      deadweightTonnes: r(dwt, 0),
      hullLengthM: r(L, 2),
      maxShearForceMn: r(maxSfMn, 2),
      maxSwbmMnM: r(maxSwbmMnM, 1),
      swbmUtilizationPct: r(swbmUtilPct, 2),
      ballastReserveM3: r(ballastNeededT / 1.025, 1),
      vesselTrimDeg: r(trimDeg, 4),
      unballastedGmM: r(gmRaw, 3),
      attainedCiiAer: r(attainedAer, 4),
      requiredCiiAer: r(requiredCii, 4),
      ciiRatioToTarget: r(attainedAer / requiredCii, 4),
      annualCo2Tonnes: r(co2TonnesYr, 0),
      annualCarbonEtsUsd: r(co2TonnesYr * v.carbonUsdTonne, 0),
      domainVerified: maxSwbmMnM > 0 && swbmUtilPct < 150 && gmRaw > 0 && attainedAer > 0 && requiredCii > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
