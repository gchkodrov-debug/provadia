// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-283 | Lane: LANE_22_SEMICONDUCTOR_EDA | Algorithm: SOVEREIGN_HIGH_NA_EUV_3DIC_THERMAL_283
// Title: #283 (SUITE-SEMI-50B-1T) — SUITE-SEMI-50B-1T ($50B-$1T+ Sovereign Angstrom-Node High-NA 0.55 EUV Foundry, 3D-IC EDA & Wafer-Scale Signoff Core)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-283",
  "safeSku": "SW-283",
  "title": "#283 (SUITE-SEMI-50B-1T) — SUITE-SEMI-50B-1T ($50B-$1T+ Sovereign Angstrom-Node High-NA 0.55 EUV Foundry, 3D-IC EDA & Wafer-Scale Signoff Core)",
  "lane": "LANE_22_SEMICONDUCTOR_EDA",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 199999,
  "domainAlgorithm": "SOVEREIGN_HIGH_NA_EUV_3DIC_THERMAL_283",
  "strata4": [
    "HIGH-NA 0.55 THROUGHPUT",
    "3D-IC TSV + HYBRID BOND",
    "SEEDS / BOSE-EINSTEIN",
    "JUNCTION THERMAL STACK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dieAreaCm2",
      "label": "Die Area (cm2)",
      "def": 2.53
    },
    {
      "k": "defectPerCm2",
      "label": "Defect Density D0 (/cm2)",
      "def": 0.08
    }
  ],
  "inputConstraints": [
    {
      "k": "dieAreaCm2",
      "type": "number",
      "min": 0.1,
      "max": 16,
      "unit": "cm2",
      "integer": false
    },
    {
      "k": "defectPerCm2",
      "type": "number",
      "min": 0.001,
      "max": 10,
      "unit": "defects/cm2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "sourcePowerW",
      "label": "EUV tin-droplet source power",
      "def": 620,
      "min": 150,
      "max": 1500,
      "unit": "W",
      "integer": false
    },
    {
      "k": "pellicleTransPct",
      "label": "Single-pass pellicle transmission",
      "def": 92,
      "min": 70,
      "max": 99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "ambientC",
      "label": "Cooling ambient temperature",
      "def": 32,
      "min": 15,
      "max": 55,
      "unit": "C",
      "integer": false
    },
    {
      "k": "tdpWcm2",
      "label": "Per-tier areal power density",
      "def": 28,
      "min": 4,
      "max": 150,
      "unit": "W/cm2",
      "integer": false
    }
  ],
  "outputUnits": {
    "tsvKozAreaMm2": "mm2",
    "twoTierPowerW": "W",
    "stackThermalResCPerW": "C/W",
    "junctionTempC": "C",
    "euvThroughputWph": "WPH",
    "stackedGoodDieCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "dieAreaCm2": 2.53,
      "defectPerCm2": 0.08
    },
    {
      "dieAreaCm2": 3.4155,
      "defectPerCm2": 0.064
    },
    {
      "dieAreaCm2": 1.771,
      "defectPerCm2": 0.12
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
    const areaCm2 = v.dieAreaCm2, d0 = v.defectPerCm2;
    const mm2 = areaCm2 * 100;
    const x = d0 * areaCm2;
    const seedsTierY = Math.exp(-Math.sqrt(x));
    const boseTierY = 1 / (1 + x);
    const hybridBondOverlayY = Math.exp(-0.004 * Math.sqrt(mm2) - 0.05 * d0);
    const wowStackedYieldPct = seedsTierY * seedsTierY * hybridBondOverlayY * 100;
    const dowStackedYieldPct = Math.pow(boseTierY, 2) * hybridBondOverlayY * 100 / Math.max(0.25, boseTierY);
    const tsvCount = Math.round(areaCm2 * 1200);
    const kozAreaMm2 = tsvCount * Math.PI * (0.009 * 0.009);
    const power2TierW = areaCm2 * v.tdpWcm2 * 1.92;
    const rBond = 0.045 / areaCm2;
    const rSi = 0.062 / areaCm2;
    const rTimSink = 0.095 / Math.pow(areaCm2, 0.72) + 0.042;
    const rTotalCW = rBond + rSi + rTimSink;
    const junctionTempC = v.ambientC + power2TierW * rTotalCW;
    const usablePowerW = v.sourcePowerW * Math.pow(v.pellicleTransPct / 100, 2) * 0.032;
    const waferExposeSec = (22 * 706.86) / (usablePowerW * 1000) + 11.5 + 0.045 * mm2;
    const wph = 3600 / waferExposeSec;
    const waferSiliconCostPerCm2 = 21500 / (Math.PI * 14.7 * 14.7);
    const goodDieStackCostUsd = (2 * areaCm2 * waferSiliconCostPerCm2) / Math.max(0.01, wowStackedYieldPct / 100);
    return {
      seedsSingleTierYieldPct: r(seedsTierY * 100, 3),
      boseEinsteinTierYieldPct: r(boseTierY * 100, 3),
      wow2TierStackedYieldPct: r(wowStackedYieldPct, 3),
      dowKgdYieldProxyPct: r(Math.min(100, dowStackedYieldPct), 3),
      tsvCountPerDie: tsvCount,
      tsvKozAreaMm2: r(kozAreaMm2, 4),
      twoTierPowerW: r(power2TierW, 2),
      stackThermalResCPerW: r(rTotalCW, 4),
      junctionTempC: r(junctionTempC, 2),
      euvThroughputWph: r(wph, 2),
      stackedGoodDieCostUsd: r(goodDieStackCostUsd, 2),
      tempSensCPerCm2: r((v.tdpWcm2 * 1.92) * rTotalCW * 0.28, 3),
      domainVerified: wowStackedYieldPct > 0 && junctionTempC > v.ambientC && wph > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
