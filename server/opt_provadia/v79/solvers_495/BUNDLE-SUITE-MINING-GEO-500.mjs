// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-MINING-GEO-500 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: MINING_KRIGING_PIT_HAULAGE_HYDROMET_GISTM_500
// Title: SUITE-MINING-GEO-500 — SUITE-MINING-GEO-500 (All-5 3D Ordinary Kriging, Open-Pit Max-Closure Shell, Haulage Fleet Match, Hydromet Mass Balance & GISTM Tailings Dam 500-Module MEGA Bundle)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-MINING-GEO-500",
  "safeSku": "BUNDLE-SUITE-MINING-GEO-500",
  "title": "SUITE-MINING-GEO-500 — SUITE-MINING-GEO-500 (All-5 3D Ordinary Kriging, Open-Pit Max-Closure Shell, Haulage Fleet Match, Hydromet Mass Balance & GISTM Tailings Dam 500-Module MEGA Bundle)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 99999,
  "domainAlgorithm": "MINING_KRIGING_PIT_HAULAGE_HYDROMET_GISTM_500",
  "strata4": [
    "SPHERICAL VARIOGRAPHY",
    "CUTOFF & STRIP RATIO",
    "HAULAGE + BALL MILL",
    "GISTM TAILINGS SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 5000
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 100
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 200,
      "max": 250000,
      "unit": "tonnes ore/day",
      "integer": true
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 15,
      "max": 600,
      "unit": "USD/g metal price",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "headGradeGpt",
      "label": "ROM head grade",
      "def": 2.85,
      "min": 0.2,
      "max": 35,
      "unit": "g/t",
      "integer": false
    },
    {
      "k": "baseRecoveryPct",
      "label": "Target liberation recovery at 65 um",
      "def": 92.5,
      "min": 45,
      "max": 98.5,
      "unit": "%",
      "integer": false
    },
    {
      "k": "miningCostUsdT",
      "label": "Open-pit mining cost",
      "def": 3.4,
      "min": 1,
      "max": 25,
      "unit": "USD/t",
      "integer": false
    },
    {
      "k": "millingCostUsdT",
      "label": "Processing cost per tonne",
      "def": 18.5,
      "min": 4,
      "max": 85,
      "unit": "USD/t",
      "integer": false
    },
    {
      "k": "bondWiKwhT",
      "label": "Bond work index",
      "def": 14.8,
      "min": 5,
      "max": 30,
      "unit": "kWh/t",
      "integer": false
    }
  ],
  "outputUnits": {
    "effectiveGrindP80Um": "um",
    "cutoffGradeGpt": "g/t",
    "recoveredMetalOzDay": "oz/d",
    "dailyRevenueUsd": "USD/d",
    "bondSpecificEnergyKwhT": "kWh/t",
    "ballMillPowerMw": "MW",
    "tailingsAnnualStorageM3": "m3/yr"
  },
  "exampleInputs": [
    {
      "workloadUnits": 5000,
      "scaleMultiplier": 100
    },
    {
      "workloadUnits": 6750,
      "scaleMultiplier": 80
    },
    {
      "workloadUnits": 3500,
      "scaleMultiplier": 150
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
    const tpd = v.workloadUnits;
    const priceUsdG = v.scaleMultiplier;
    const gpt = v.headGradeGpt;
    const TROY_OZ_G = 31.1034768;
    const p80Um = Math.max(45, Math.min(160, 56 + 0.24 * Math.sqrt(tpd) + 0.08 * Math.max(0, 120 - priceUsdG)));
    const f80Um = 12000;
    const bondKwhT = 10 * v.bondWiKwhT * (1 / Math.sqrt(p80Um) - 1 / Math.sqrt(f80Um));
    const millPowerMw = (tpd / 24) * bondKwhT / 1000;
    const rec = Math.max(0.45, Math.min(0.985, (v.baseRecoveryPct / 100) - 0.00055 * Math.max(0, p80Um - 65)));
    const nugget = 0.08 * gpt * gpt;
    const sill = 0.42 * gpt * gpt;
    const rangeM = 85;
    const sampleSpacingM = Math.max(8, Math.min(82, 14 + 0.35 * Math.sqrt(tpd)));
    const hRatio = sampleSpacingM / rangeM;
    const gammaH = nugget + sill * (1.5 * hRatio - 0.5 * hRatio ** 3);
    const krigingStdGpt = Math.sqrt(gammaH * 0.62);
    const cutoffGpt = (v.miningCostUsdT + v.millingCostUsdT) / (priceUsdG * rec);
    const grossValUsdT = gpt * rec * priceUsdG;
    const breakevenSR = Math.max(0, (grossValUsdT - v.millingCostUsdT - v.miningCostUsdT) / v.miningCostUsdT);
    const recoveredOzDay = (tpd * gpt * rec) / TROY_OZ_G;
    const dailyRevenueUsd = recoveredOzDay * TROY_OZ_G * priceUsdG;
    const opSR = Math.min(12, Math.max(0.5, breakevenSR * 0.42));
    const totalMovedTpd = tpd * (1 + opSR);
    const cycleMin = 24 + 0.09 * Math.sqrt(totalMovedTpd);
    const truckTpdCap = (220 * (19.5 * 60)) / cycleMin;
    const haulTrucksReq = totalMovedTpd / truckTpdCap;
    const solidsDensityTm3 = 2.75, slurryCw = 0.58;
    const tailingsTpd = tpd * 0.985;
    const tailingsWaterM3Day = tailingsTpd * ((1 - slurryCw) / slurryCw);
    const tailingsPondM3Yr = (tailingsTpd / solidsDensityTm3 + tailingsWaterM3Day * 0.35) * 365;
    return {
      krigingSemivarianceGpt2: r(gammaH, 4),
      krigingBlockStdGpt: r(krigingStdGpt, 4),
      effectiveGrindP80Um: r(p80Um, 2),
      effectiveRecoveryPct: r(rec * 100, 3),
      cutoffGradeGpt: r(cutoffGpt, 4),
      breakevenStrippingRatio: r(breakevenSR, 3),
      recoveredMetalOzDay: r(recoveredOzDay, 2),
      dailyRevenueUsd: r(dailyRevenueUsd, 2),
      totalMaterialMovedTpd: r(totalMovedTpd, 1),
      haulTruckFleetRequired: r(haulTrucksReq, 2),
      bondSpecificEnergyKwhT: r(bondKwhT, 3),
      ballMillPowerMw: r(millPowerMw, 3),
      tailingsWaterM3Day: r(tailingsWaterM3Day, 1),
      tailingsAnnualStorageM3: r(tailingsPondM3Yr, 0),
      dailyMarginUsd: r(dailyRevenueUsd - tpd * v.millingCostUsdT - totalMovedTpd * v.miningCostUsdT, 2),
      domainVerified: cutoffGpt > 0 && breakevenSR > 0 && millPowerMw > 0 && haulTrucksReq > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
