// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-238 | Lane: LANE_17_CLEAN_ENERGY_OPF | Algorithm: LFP_BESS_24H_ARBITRAGE_DEGRADATION_238
// Title: #238 (SUITE-ENERGY-BESS-100) — SUITE-ENERGY-BESS-100 ($100M-$1B Grid-Scale LFP BESS SOC Arbitrage Dispatch, Round-Trip Efficiency & Cycle Degradation)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-238",
  "safeSku": "SW-238",
  "title": "#238 (SUITE-ENERGY-BESS-100) — SUITE-ENERGY-BESS-100 ($100M-$1B Grid-Scale LFP BESS SOC Arbitrage Dispatch, Round-Trip Efficiency & Cycle Degradation)",
  "lane": "LANE_17_CLEAN_ENERGY_OPF",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "LFP_BESS_24H_ARBITRAGE_DEGRADATION_238",
  "strata4": [
    "HVDC & INVERTER LOSSES",
    "24-HOUR SOC DISPATCH",
    "ARRHENIUS CELL AGING",
    "REVENUE & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "transferMw",
      "label": "Generation / Grid Load (MW)",
      "def": 860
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
      "max": 3000,
      "unit": "MW inverter power rating",
      "integer": false
    },
    {
      "k": "voltageKv",
      "type": "number",
      "min": 69,
      "max": 1200,
      "unit": "kV HVDC interconnection",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "durationHr",
      "label": "Rated energy duration",
      "def": 4,
      "min": 1,
      "max": 12,
      "unit": "h",
      "integer": false
    },
    {
      "k": "socMinPct",
      "label": "Minimum SOC reserve",
      "def": 10,
      "min": 2,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "socMaxPct",
      "label": "Maximum SOC cap",
      "def": 90,
      "min": 70,
      "max": 98,
      "unit": "%",
      "integer": false
    },
    {
      "k": "ambientTempC",
      "label": "Container ambient temperature",
      "def": 25,
      "min": -10,
      "max": 50,
      "unit": "C",
      "integer": false
    },
    {
      "k": "offPeakUsdMwh",
      "label": "Diurnal trough LMP",
      "def": 42,
      "min": 5,
      "max": 120,
      "unit": "USD/MWh",
      "integer": false
    },
    {
      "k": "peakUsdMwh",
      "label": "Diurnal peak LMP",
      "def": 185,
      "min": 60,
      "max": 600,
      "unit": "USD/MWh",
      "integer": false
    },
    {
      "k": "lineKm",
      "label": "HVDC tie-line length",
      "def": 180,
      "min": 5,
      "max": 1500,
      "unit": "km",
      "integer": false
    }
  ],
  "outputUnits": {
    "nameplateEnergyMwh": "MWh",
    "roundTripEfficiencyPct": "%",
    "hvdcTieLossMw": "MW",
    "dailyArbitrageNetUsd": "USD/day",
    "annualArbitrageNetMUsd": "MUSD/yr",
    "sohAt10YearsPct": "%"
  },
  "exampleInputs": [
    {
      "transferMw": 860,
      "voltageKv": 525
    },
    {
      "transferMw": 1161,
      "voltageKv": 420
    },
    {
      "transferMw": 602,
      "voltageKv": 787.5
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.socMaxPct - v.socMinPct < 20) return 'usable SOC window must be >= 20%';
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
    const eNomMwh = P * v.durationHr;
    const socLo = v.socMinPct / 100, socHi = v.socMaxPct / 100;
    const tempK = v.ambientTempC + 273.15;
    const arrR = Math.exp(1250 * (1 / tempK - 1 / 298.15));
    const cRate = 1 / v.durationHr;
    const cellOhmicLossFrac = 0.028 * cRate * arrR;
    const invEff = 0.976 - 0.004 * (P / 2000);
    const rLoopOhm = 2 * 0.017 * v.lineKm;
    const hvdcLossFracAtP = ((P / v.voltageKv) ** 2 * rLoopOhm) / P;
    const oneWayChgEff = Math.max(0.65, invEff * (1 - cellOhmicLossFrac) * (1 - hvdcLossFracAtP));
    const oneWayDisEff = Math.max(0.65, invEff * (1 - cellOhmicLossFrac) * (1 - hvdcLossFracAtP));
    const shape = [0.22,0.14,0.08,0.05,0.08,0.20,0.42,0.58,0.52,0.34,0.22,0.18,0.24,0.38,0.58,0.82,0.98,1.0,0.94,0.78,0.62,0.48,0.35,0.26];
    const lmp = shape.map((s) => v.offPeakUsdMwh + s * (v.peakUsdMwh - v.offPeakUsdMwh));
    const sorted = lmp.slice().sort((a, b) => a - b);
    const chgThresh = sorted[Math.floor(24 * 0.25)];
    const disThresh = sorted[Math.floor(24 * 0.67)];
    let soc = socLo, dailyRevUsd = 0, dailyCostUsd = 0, chargedMwh = 0, dischargedMwh = 0, minSoc = soc, maxSoc = soc;
    for (let h = 0; h < 24; h++) {
      if (lmp[h] <= chgThresh && soc < socHi) {
        const roomMwh = (socHi - soc) * eNomMwh;
        const gridBuyMwh = Math.min(P, roomMwh / oneWayChgEff);
        soc += (gridBuyMwh * oneWayChgEff) / eNomMwh;
        chargedMwh += gridBuyMwh;
        dailyCostUsd += gridBuyMwh * lmp[h];
      } else if (lmp[h] >= disThresh && soc > socLo) {
        const availMwh = (soc - socLo) * eNomMwh;
        const cellOutMwh = Math.min(P / oneWayDisEff, availMwh);
        const gridSellMwh = cellOutMwh * oneWayDisEff;
        soc -= cellOutMwh / eNomMwh;
        dischargedMwh += gridSellMwh;
        dailyRevUsd += gridSellMwh * lmp[h];
      }
      minSoc = Math.min(minSoc, soc);
      maxSoc = Math.max(maxSoc, soc);
    }
    const rtePct = chargedMwh > 0 ? (dischargedMwh / chargedMwh) * 100 : 0;
    const effDod = Math.max(0.05, maxSoc - minSoc);
    const efcPerDay = (dischargedMwh / oneWayDisEff) / eNomMwh;
    const annualEfc = efcPerDay * 365;
    const cycFade10YrPct = 100 * 0.00145 * Math.pow(annualEfc * 10, 0.56) * Math.pow(effDod, 0.22) * Math.exp(-3200 * (1 / tempK - 1 / 298.15) * -0.4);
    const calFade10YrPct = 100 * 0.0115 * Math.sqrt(10) * Math.exp(3500 * (1 / 298.15 - 1 / tempK));
    const soh10YrPct = Math.max(10, 100 - cycFade10YrPct - calFade10YrPct);
    const yearsTo80Soh = 10 * Math.pow(20 / Math.max(0.5, cycFade10YrPct + calFade10YrPct), 1 / 0.56);
    const dailyNetUsd = dailyRevUsd - dailyCostUsd;
    const hvdcLossMw = P * hvdcLossFracAtP;
    const dRteDv = (((1 - (((P / (v.voltageKv + 10)) ** 2 * rLoopOhm) / P)) * invEff * (1 - cellOhmicLossFrac)) ** 2 * 100 - (oneWayChgEff * oneWayDisEff * 100)) / 10;
    return {
      nameplateEnergyMwh: r(eNomMwh, 1),
      roundTripEfficiencyPct: r(rtePct, 3),
      hvdcTieLossMw: r(hvdcLossMw, 3),
      dailyChargedMwh: r(chargedMwh, 1),
      dailyDischargedMwh: r(dischargedMwh, 1),
      dailyArbitrageNetUsd: r(dailyNetUsd, 0),
      annualArbitrageNetMUsd: r((dailyNetUsd * 365) / 1e6, 3),
      equivalentFullCyclesYr: r(annualEfc, 1),
      cellThermalLossMw: r(P * cellOhmicLossFrac, 3),
      sohAt10YearsPct: r(soh10YrPct, 2),
      projectedLifeTo80SohYr: r(yearsTo80Soh, 2),
      rteSensitivityPctPerKv: r(dRteDv, 5),
      domainVerified: rtePct > 50 && rtePct < 98 && dailyNetUsd > 0 && soh10YrPct < 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
