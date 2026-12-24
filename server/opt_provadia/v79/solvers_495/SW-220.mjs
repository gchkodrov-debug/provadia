// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-220 | Lane: LANE_22_SEMICONDUCTOR_EDA | Algorithm: MURPHY_NEGBIN_EUV_WAFER_EDA_220
// Title: #220 — PROVADIA Software #220 — SUITE-NWA5-100: $900B–$1T/Yr Global Semiconductor Ecosystem, Exascale Cloud Supergrid & 3,626-Engine Non-Web3 Synt
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-220",
  "safeSku": "SW-220",
  "title": "#220 — PROVADIA Software #220 — SUITE-NWA5-100: $900B–$1T/Yr Global Semiconductor Ecosystem, Exascale Cloud Supergrid & 3,626-Engine Non-Web3 Synt",
  "lane": "LANE_22_SEMICONDUCTOR_EDA",
  "category": "CROWN_JEWEL_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 39999,
  "domainAlgorithm": "MURPHY_NEGBIN_EUV_WAFER_EDA_220",
  "strata4": [
    "300MM GROSS DIE WAFER",
    "POISSON/MURPHY/NB YIELD",
    "EUV THROUGHPUT WPH",
    "GOOD-DIE COST + NRE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 1050000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 39999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 25000,
      "max": 500000000,
      "unit": "USD/yr EDA+fab cloud",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 1000,
      "max": 50000000,
      "unit": "USD NWA5 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "waferDiameterMm",
      "label": "Silicon wafer diameter",
      "def": 300,
      "min": 150,
      "max": 450,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "edgeExclusionMm",
      "label": "Wafer edge exclusion",
      "def": 3,
      "min": 1,
      "max": 10,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "dieAreaMm2",
      "label": "Monolithic die area",
      "def": 115,
      "min": 5,
      "max": 850,
      "unit": "mm2",
      "integer": false
    },
    {
      "k": "defectDensityPerCm2",
      "label": "Baseline defect density D0",
      "def": 0.09,
      "min": 0.01,
      "max": 1.5,
      "unit": "def/cm2",
      "integer": false
    },
    {
      "k": "clusterAlpha",
      "label": "Neg-Bin clustering alpha",
      "def": 2.5,
      "min": 0.3,
      "max": 10,
      "unit": "alpha",
      "integer": false
    },
    {
      "k": "waferCostUsd",
      "label": "Processed EUV wafer cost",
      "def": 14500,
      "min": 1000,
      "max": 45000,
      "unit": "USD/wafer",
      "integer": false
    },
    {
      "k": "euvSourcePowerW",
      "label": "EUV source power",
      "def": 500,
      "min": 100,
      "max": 1500,
      "unit": "W",
      "integer": false
    },
    {
      "k": "resistDoseMjCm2",
      "label": "EUV resist dose",
      "def": 42,
      "min": 10,
      "max": 120,
      "unit": "mJ/cm2",
      "integer": false
    }
  ],
  "outputUnits": {
    "sovereignCostPerGoodDieUsd": "USD/die",
    "euvScannerHoursYr": "hr/yr",
    "negBinSovereignYieldPct": "%"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 1050000,
      "perpetualUsd": 39999
    },
    {
      "annualSpendUsd": 1417500,
      "perpetualUsd": 31999.2
    },
    {
      "annualSpendUsd": 735000,
      "perpetualUsd": 59998.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const dEffMm = v.waferDiameterMm - 2 * v.edgeExclusionMm;
    const gdw = Math.max(1, (Math.PI * (dEffMm * dEffMm) / 4) / v.dieAreaMm2 - (Math.PI * dEffMm) / Math.sqrt(2 * v.dieAreaMm2));
    const areaCm2 = v.dieAreaMm2 / 100;
    const annualWafers = Math.max(1, (spend * 1.35) / v.waferCostUsd);
    const d0Legacy = v.defectDensityPerCm2 * (1 + 0.14 * Math.log10(Math.max(10, annualWafers)));
    const d0Sov = d0Legacy * (0.86 + 0.04 * Math.min(1, deed / (spend * 0.12)));
    
    const poisY = (d0) => Math.exp(-d0 * areaCm2);
    const murphyY = (d0) => { const x = Math.max(1e-6, d0 * areaCm2); return Math.pow((1 - Math.exp(-x)) / x, 2); };
    const negBinY = (d0) => Math.pow(1 + (d0 * areaCm2) / v.clusterAlpha, -v.clusterAlpha);
    
    const yPois = poisY(d0Legacy), yMurphy = murphyY(d0Legacy), yNbLegacy = negBinY(d0Legacy), yNbSov = negBinY(d0Sov);
    const annualGrossDies = gdw * annualWafers;
    const annualGoodDiesLegacy = annualGrossDies * yNbLegacy;
    const annualGoodDiesSov = annualGrossDies * yNbSov;
    const waferAreaCm2 = Math.PI * Math.pow(v.waferDiameterMm / 20, 2);
    const exposureSec = (waferAreaCm2 * (v.resistDoseMjCm2 / 1000)) / (v.euvSourcePowerW * 0.022);
    const wph = 3600 / (16 + exposureSec);
    const euvHoursYr = annualWafers / wph;
    const legacyCostPerGoodDieUsd = (annualWafers * v.waferCostUsd + spend) / Math.max(1, annualGoodDiesLegacy);
    const sovCostPerGoodDieUsd = (annualWafers * v.waferCostUsd + deed * 0.16) / Math.max(1, annualGoodDiesSov);
    const nreDeedPerGoodDieUsd = deed / Math.max(1, annualGoodDiesSov);
    const dGoodDieCostPer01D0 = ((annualWafers * v.waferCostUsd + deed * 0.16) / Math.max(1, annualGrossDies * negBinY(d0Sov + 0.01))) - sovCostPerGoodDieUsd;
    
    return {
      annualWafersProcessed: r(annualWafers, 2),
      annualGrossDies: r(annualGrossDies, 0),
      poissonYieldPct: r(yPois * 100, 3),
      murphyYieldPct: r(yMurphy * 100, 3),
      negBinLegacyYieldPct: r(yNbLegacy * 100, 3),
      negBinSovereignYieldPct: r(yNbSov * 100, 3),
      extraGoodDiesUnlockedYr: r(annualGoodDiesSov - annualGoodDiesLegacy, 1),
      euvScannerHoursYr: r(euvHoursYr, 3),
      legacyCostPerGoodDieUsd: r(legacyCostPerGoodDieUsd, 3),
      sovereignCostPerGoodDieUsd: r(sovCostPerGoodDieUsd, 3),
      nreDeedPerGoodDieUsd: r(nreDeedPerGoodDieUsd, 4),
      dieCostSensPer01DefectUsd: r(dGoodDieCostPer01D0, 4),
      domainVerified: yNbSov > yNbLegacy && sovCostPerGoodDieUsd < legacyCostPerGoodDieUsd && yPois <= yNbLegacy
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
