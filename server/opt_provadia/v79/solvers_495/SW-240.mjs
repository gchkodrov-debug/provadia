// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-240 | Lane: LANE_17_CLEAN_ENERGY_OPF | Algorithm: OFFSHORE_WIND_BEM_JENSEN_WAKE_ARRAY_240
// Title: #240 (SUITE-ENERGY-OFFSHORE-WIND-100) — SUITE-ENERGY-OFFSHORE-WIND-100 ($10B-$100B Offshore Wind BEM Rotor Aerodynamics, Betz Limit & Multi-Turbine Wake Array)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-240",
  "safeSku": "SW-240",
  "title": "#240 (SUITE-ENERGY-OFFSHORE-WIND-100) — SUITE-ENERGY-OFFSHORE-WIND-100 ($10B-$100B Offshore Wind BEM Rotor Aerodynamics, Betz Limit & Multi-Turbine Wake Array)",
  "lane": "LANE_17_CLEAN_ENERGY_OPF",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "OFFSHORE_WIND_BEM_JENSEN_WAKE_ARRAY_240",
  "strata4": [
    "BEM AXIAL INDUCTION",
    "WEIBULL CAPACITY FACTOR",
    "JENSEN WAKE SUPERPOSITION",
    "SUBSEA HVDC EXPORT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "transferMw",
      "label": "Generation / Grid Load (MW)",
      "def": 1420
    },
    {
      "k": "voltageKv",
      "label": "HVDC Voltage (kV)",
      "def": 525
    }
  ],
  "inputConstraints": [
    {
      "k": "transferMw",
      "type": "number",
      "min": 50,
      "max": 5000,
      "unit": "MW nameplate offshore farm",
      "integer": false
    },
    {
      "k": "voltageKv",
      "type": "number",
      "min": 69,
      "max": 1200,
      "unit": "kV subsea HVDC export",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "windSpeedMs",
      "label": "Mean hub-height wind speed",
      "def": 10.8,
      "min": 4.5,
      "max": 20,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "turbineRatingMw",
      "label": "Single turbine nameplate",
      "def": 15,
      "min": 5,
      "max": 25,
      "unit": "MW",
      "integer": false
    },
    {
      "k": "rotorDiamM",
      "label": "Rotor diameter",
      "def": 236,
      "min": 120,
      "max": 320,
      "unit": "m",
      "integer": false
    },
    {
      "k": "thrustCt",
      "label": "Rotor thrust coefficient Ct",
      "def": 0.78,
      "min": 0.3,
      "max": 0.95,
      "unit": "coeff",
      "integer": false
    },
    {
      "k": "spacingDiam",
      "label": "Downstream spacing in rotor diameters",
      "def": 7.5,
      "min": 4,
      "max": 14,
      "unit": "D",
      "integer": false
    },
    {
      "k": "wakeDecayK",
      "label": "Offshore Jensen wake decay k",
      "def": 0.04,
      "min": 0.02,
      "max": 0.09,
      "unit": "coeff",
      "integer": false
    },
    {
      "k": "subseaKm",
      "label": "Subsea HVDC cable length",
      "def": 120,
      "min": 10,
      "max": 800,
      "unit": "km",
      "integer": false
    }
  ],
  "outputUnits": {
    "arrayFootprintKm2": "km2",
    "meanWakedWindMs": "m/s",
    "wakeEfficiencyPct": "%",
    "subseaHvdcLossMw": "MW",
    "netShoreOutputMw": "MW",
    "annualEnergyYieldGwh": "GWh/yr"
  },
  "exampleInputs": [
    {
      "transferMw": 1420,
      "voltageKv": 525
    },
    {
      "transferMw": 1917,
      "voltageKv": 420
    },
    {
      "transferMw": 994,
      "voltageKv": 787.5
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
    const P = v.transferMw;
    const rho = 1.225, D = v.rotorDiamM, R = D / 2, areaM2 = Math.PI * R * R;
    const betzLimit = 16 / 27;
    const ct = Math.min(0.95, v.thrustCt);
    const aInd = 0.5 * (1 - Math.sqrt(Math.max(0, 1 - ct)));
    const cpNet = 4 * aInd * (1 - aInd) * (1 - aInd) * 0.875;
    const drivetrainEff = 0.91;
    const pSingleMw = Math.min(v.turbineRatingMw, (0.5 * rho * areaM2 * Math.pow(v.windSpeedMs, 3) * cpNet * drivetrainEff) / 1e6);
    const nTurbines = Math.max(1, Math.ceil(P / v.turbineRatingMw));
    const nCols = Math.max(1, Math.round(Math.sqrt(nTurbines * 1.25)));
    const nRows = Math.ceil(nTurbines / nCols);
    const evalWake = (spacingD) => {
      const xStep = spacingD * D;
      let wakedSum = 0, windWeighted = 0, backRowMw = 0, count = 0;
      for (let rIdx = 0; rIdx < nRows; rIdx++) {
        let deficitSq = 0;
        for (let u = 0; u < rIdx; u++) {
          const dist = (rIdx - u) * xStep;
          const staggerWeight = ((rIdx - u) % 2 === 1) ? 0.35 : 1.0;
          const defU = staggerWeight * (1 - Math.sqrt(1 - ct)) / Math.pow(1 + (2 * v.wakeDecayK * dist) / D, 2);
          deficitSq += defU * defU;
        }
        const uEff = v.windSpeedMs * (1 - Math.min(0.65, Math.sqrt(deficitSq)));
        const pRow = Math.min(v.turbineRatingMw, (0.5 * rho * areaM2 * Math.pow(uEff, 3) * cpNet * drivetrainEff) / 1e6);
        const inRow = Math.min(nCols, nTurbines - count);
        wakedSum += inRow * pRow;
        windWeighted += inRow * uEff;
        backRowMw = pRow;
        count += inRow;
      }
      return { wakedSum, meanWindMs: windWeighted / nTurbines, backRowMw, effPct: (wakedSum / (nTurbines * pSingleMw)) * 100 };
    };
    const wk = evalWake(v.spacingDiam);
    const wkPert = evalWake(v.spacingDiam + 0.5);
    const wbK = 2.2, wbC = v.windSpeedMs / 0.8856;
    let aepSingleMwh = 0;
    const dv = 0.5;
    for (let ws = 3.25; ws <= 25.0; ws += dv) {
      const pdf = (wbK / wbC) * Math.pow(ws / wbC, wbK - 1) * Math.exp(-Math.pow(ws / wbC, wbK));
      const pW = ws < 11.4 ? Math.min(v.turbineRatingMw, (0.5 * rho * areaM2 * Math.pow(ws, 3) * cpNet * drivetrainEff) / 1e6) : v.turbineRatingMw;
      aepSingleMwh += pW * pdf * dv * 8760;
    }
    const iKa = wk.wakedSum / v.voltageKv;
    const rLoopOhm = 2 * 0.018 * v.subseaKm;
    const subseaLossMw = iKa * iKa * rLoopOhm;
    const converterLossMw = 0.016 * wk.wakedSum;
    const netDeliveredMw = wk.wakedSum - subseaLossMw - converterLossMw;
    const farmAreaKm2 = (Math.max(1, nRows - 1) * v.spacingDiam * D) * (Math.max(1, nCols - 1) * 5.0 * D) / 1e6;
    const capacityFactorPct = ((aepSingleMwh * (wk.effPct / 100)) / (v.turbineRatingMw * 8760)) * 100;
    const aepFarmGwh = (aepSingleMwh * nTurbines * (wk.effPct / 100) * (1 - (subseaLossMw + converterLossMw) / Math.max(1, wk.wakedSum))) / 1000;
    const dLossDv = (((wk.wakedSum / (v.voltageKv + 10)) ** 2 * rLoopOhm) - subseaLossMw) / 10;
    return {
      turbineCount: nTurbines,
      arrayFootprintKm2: r(farmAreaKm2, 2),
      meanWakedWindMs: r(wk.meanWindMs, 3),
      backRowTurbineMw: r(wk.backRowMw, 3),
      wakeEfficiencyPct: r(wk.effPct, 2),
      wakeLossMw: r(nTurbines * pSingleMw - wk.wakedSum, 2),
      grossWakedOutputMw: r(wk.wakedSum, 2),
      subseaDcCurrentKa: r(iKa, 4),
      subseaHvdcLossMw: r(subseaLossMw, 3),
      converterStationLossMw: r(converterLossMw, 3),
      netShoreOutputMw: r(netDeliveredMw, 2),
      capacityFactorPct: r(capacityFactorPct, 2),
      annualEnergyYieldGwh: r(aepFarmGwh, 1),
      wakeEffSensitivityPctPerD: r((wkPert.effPct - wk.effPct) / 0.5, 4),
      lossSensitivityMwPerKv: r(dLossDv, 5),
      domainVerified: aInd > 0 && aInd < 0.5 && cpNet < betzLimit && netDeliveredMw > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
