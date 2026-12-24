// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-260 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: ASHRAE_PSYCHROMETRICS_COLDCHAIN_260
// Title: #260 (SUITE-AGRI-COLDCHAIN-100) — SUITE-AGRI-COLDCHAIN-100 ($10B-$100B ASHRAE Cold-Chain Moist-Air Psychrometrics, Produce Respiration & Vapor-Compression COP)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-260",
  "safeSku": "SW-260",
  "title": "#260 (SUITE-AGRI-COLDCHAIN-100) — SUITE-AGRI-COLDCHAIN-100 ($10B-$100B ASHRAE Cold-Chain Moist-Air Psychrometrics, Produce Respiration & Vapor-Compression COP)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "ASHRAE_PSYCHROMETRICS_COLDCHAIN_260",
  "strata4": [
    "MOIST-AIR PSYCHROMETRICS",
    "PRODUCE RESPIRATION Q10",
    "COLD-ROOM THERMAL LOAD",
    "VAPOR-COMPRESSION COP"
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
      "def": 320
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
      "k": "ambientTempC",
      "label": "Ambient harvest dry-bulb",
      "def": 31,
      "min": 10,
      "max": 48,
      "unit": "C",
      "integer": false
    },
    {
      "k": "ambientRhPct",
      "label": "Ambient relative humidity",
      "def": 58,
      "min": 15,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "storageTempC",
      "label": "Cold-room setpoint",
      "def": 2,
      "min": -2,
      "max": 15,
      "unit": "C",
      "integer": false
    },
    {
      "k": "pulldownHours",
      "label": "Field-heat pulldown window",
      "def": 14,
      "min": 4,
      "max": 48,
      "unit": "h",
      "integer": false
    },
    {
      "k": "produceCpKjKgK",
      "label": "Produce specific heat",
      "def": 3.72,
      "min": 2.5,
      "max": 4.18,
      "unit": "kJ/kg/K",
      "integer": false
    },
    {
      "k": "compIsentropicEff",
      "label": "Compressor efficiency",
      "def": 0.72,
      "min": 0.5,
      "max": 0.88,
      "unit": "-",
      "integer": false
    }
  ],
  "outputUnits": {
    "wetBulbC": "C",
    "totalCoolingLoadKw": "kW",
    "compressorPowerKw": "kW",
    "dailyCoolingKwh": "kWh/day"
  },
  "exampleInputs": [
    {
      "et0MmDay": 5.4,
      "areaHectares": 320
    },
    {
      "et0MmDay": 7.29,
      "areaHectares": 256
    },
    {
      "et0MmDay": 3.78,
      "areaHectares": 480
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
    const solveColdChain = (et0Val, haVal) => {
            const P = 101.325;
            const tAmb = v.ambientTempC + 0.55 * (et0Val - 5.4);
            const rh = Math.max(15, Math.min(95, v.ambientRhPct - 1.4 * (et0Val - 5.4))) / 100;
            const pSat = (t) => 0.61078 * Math.exp((17.2694 * t) / (t + 237.29));
            const pwAmb = rh * pSat(tAmb);
            const wAmb = 0.62198 * pwAmb / (P - pwAmb);
            const hAmb = 1.006 * tAmb + wAmb * (2501 + 1.86 * tAmb);
            const gamma = Math.log(Math.max(1e-6, pwAmb / 0.61078));
            const tDew = (237.29 * gamma) / (17.2694 - gamma);
            let lo = -10, hi = tAmb;
            for (let i = 0; i < 36; i++) {
              const mid = 0.5 * (lo + hi);
              const ws = 0.62198 * pSat(mid) / (P - pSat(mid));
              const lhs = ((2501 - 2.326 * mid) * ws - 1.006 * (tAmb - mid)) / (2501 + 1.86 * tAmb - 4.186 * mid);
              if (lhs < wAmb) lo = mid; else hi = mid;
            }
            const tWb = 0.5 * (lo + hi);
            const pwStore = 0.90 * pSat(v.storageTempC);
            const wStore = 0.62198 * pwStore / (P - pwStore);
            const hStore = 1.006 * v.storageTempC + wStore * (2501 + 1.86 * v.storageTempC);
            const harvestKgDay = haVal * 95 * Math.pow(et0Val / 5.4, 0.18);
            const qPulldownKw = (harvestKgDay * v.produceCpKjKgK * Math.max(2, tAmb - v.storageTempC)) / (v.pulldownHours * 3600);
            const qRespWkg = 0.018 * Math.exp(0.072 * v.storageTempC) * (1 + 0.015 * (tAmb - 25));
            const qRespKw = (harvestKgDay * qRespWkg) / 1000;
            const roomAreaM2 = Math.pow(haVal * 12, 0.667) * 6;
            const qEnvKw = (0.28 * roomAreaM2 * (tAmb - v.storageTempC)) / 1000;
            const qInfiltKw = 0.04 * (harvestKgDay / 1000) * Math.max(1, hAmb - hStore);
            const qTotalKw = qPulldownKw + qRespKw + qEnvKw + qInfiltKw;
            const tEvapK = (v.storageTempC - 6.5) + 273.15;
            const tCondK = (tAmb + 11.0) + 273.15;
            const copCarnot = tEvapK / Math.max(5, tCondK - tEvapK);
            const copActual = copCarnot * v.compIsentropicEff * 0.68;
            const compKw = qTotalKw / copActual;
            const dailyKwh = compKw * 24;
            const condensateKgDay = Math.max(0, (wAmb - wStore) * (harvestKgDay * 0.45));
            return { tAmb, tDew, tWb, wAmb, hAmb, hStore, harvestKgDay, qPulldownKw, qRespKw, qEnvKw, qTotalKw, copActual, compKw, dailyKwh, condensateKgDay };
          };
          const c0 = solveColdChain(v.et0MmDay, v.areaHectares);
          const c1 = solveColdChain(v.et0MmDay + 0.5, v.areaHectares);
          return {
            ambientDryBulbC: r(c0.tAmb, 2),
            dewPointC: r(c0.tDew, 2),
            wetBulbC: r(c0.tWb, 2),
            humidityRatioGKg: r(c0.wAmb * 1000, 3),
            enthalpyDropKjKg: r(c0.hAmb - c0.hStore, 3),
            dailyProduceMassTon: r(c0.harvestKgDay / 1000, 2),
            pulldownLoadKw: r(c0.qPulldownKw, 3),
            respirationLoadKw: r(c0.qRespKw, 3),
            envelopeLoadKw: r(c0.qEnvKw, 3),
            totalCoolingLoadKw: r(c0.qTotalKw, 3),
            refrigerationCop: r(c0.copActual, 3),
            compressorPowerKw: r(c0.compKw, 3),
            dailyCoolingKwh: r(c0.dailyKwh, 1),
            moistureCondensedKgDay: r(c0.condensateKgDay, 2),
            dLoadKwPerEt0: r((c1.qTotalKw - c0.qTotalKw) / 0.5, 3),
            domainVerified: c0.tWb <= c0.tAmb && c0.tDew <= c0.tWb && c0.copActual > 1.2 && c0.qTotalKw > 0
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
