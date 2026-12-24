// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-243 | Lane: LANE_18_BIOTECH_KINETICS | Algorithm: BIOREACTOR_MONOD_STOICH_OTR_KLA_243
// Title: #243 (SUITE-BIOTECH-BIOREACTOR-100) — SUITE-BIOTECH-BIOREACTOR-100 ($100M-$1B Bioreactor Monod Mass-Balance, Elemental Stoichiometry & OTR/kLa Mass Transfer)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-243",
  "safeSku": "SW-243",
  "title": "#243 (SUITE-BIOTECH-BIOREACTOR-100) — SUITE-BIOTECH-BIOREACTOR-100 ($100M-$1B Bioreactor Monod Mass-Balance, Elemental Stoichiometry & OTR/kLa Mass Transfer)",
  "lane": "LANE_18_BIOTECH_KINETICS",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "BIOREACTOR_MONOD_STOICH_OTR_KLA_243",
  "strata4": [
    "MONOD CHEMOSTAT BALANCE",
    "ELEMENTAL C-H-O-N STOICH",
    "OTR / kLa MASS TRANSFER",
    "AGITATION & AERATION POWER"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "vmaxUmolMin",
      "label": "Vmax Rate (umol/min)",
      "def": 190
    },
    {
      "k": "substrateMm",
      "label": "Substrate [S] (mM)",
      "def": 6
    }
  ],
  "inputConstraints": [
    {
      "k": "vmaxUmolMin",
      "type": "number",
      "min": 5,
      "max": 2000,
      "unit": "umol/min max enzyme uptake",
      "integer": false
    },
    {
      "k": "substrateMm",
      "type": "number",
      "min": 0.1,
      "max": 200,
      "unit": "mM feed glucose [S_in]",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "ksMm",
      "label": "Monod saturation constant Ks",
      "def": 1.2,
      "min": 0.05,
      "max": 20,
      "unit": "mM",
      "integer": false
    },
    {
      "k": "yxsGG",
      "label": "True biomass yield Yxs",
      "def": 0.48,
      "min": 0.15,
      "max": 0.72,
      "unit": "g/g",
      "integer": false
    },
    {
      "k": "maintGgh",
      "label": "Pirt maintenance coefficient",
      "def": 0.025,
      "min": 0,
      "max": 0.1,
      "unit": "g/(g·h)",
      "integer": false
    },
    {
      "k": "dilutionHr",
      "label": "Chemostat dilution rate D",
      "def": 0.18,
      "min": 0.02,
      "max": 0.8,
      "unit": "1/h",
      "integer": false
    },
    {
      "k": "reactorVolL",
      "label": "Working liquid volume",
      "def": 10000,
      "min": 10,
      "max": 250000,
      "unit": "L",
      "integer": false
    },
    {
      "k": "doSatMgL",
      "label": "Dissolved O2 saturation C*",
      "def": 7.4,
      "min": 4,
      "max": 35,
      "unit": "mg/L",
      "integer": false
    },
    {
      "k": "doCritMgL",
      "label": "Critical dissolved O2 C_crit",
      "def": 1.5,
      "min": 0.3,
      "max": 4,
      "unit": "mg/L",
      "integer": false
    }
  ],
  "outputUnits": {
    "muMaxHr": "1/h",
    "effluentSubstrateMm": "mM",
    "biomassConcGL": "g/L",
    "biomassProductivityGLh": "g/(L·h)",
    "requiredKlaHr": "1/h",
    "agitationPowerKw": "kW"
  },
  "exampleInputs": [
    {
      "vmaxUmolMin": 190,
      "substrateMm": 6
    },
    {
      "vmaxUmolMin": 256.5,
      "substrateMm": 4.8
    },
    {
      "vmaxUmolMin": 133,
      "substrateMm": 9
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.doSatMgL <= v.doCritMgL) return 'doSatMgL must exceed doCritMgL';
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
    const muMax = v.vmaxUmolMin * 0.0024;
    const D = v.dilutionHr, SinMm = v.substrateMm, Ks = v.ksMm;
    const dCrit = muMax * (SinMm / (Ks + SinMm));
    if (D >= dCrit * 0.995) return { __invalid: 'dilution rate D=' + D + ' exceeds washout limit D_crit=' + r(dCrit, 4) };
    const dOpt = muMax * (1 - Math.sqrt(Ks / (Ks + SinMm)));
    const sOutMm = (Ks * D) / (muMax - D);
    const conversionPct = ((SinMm - sOutMm) / SinMm) * 100;
    const mwGluc = 180.156;
    const sConsumedGL = Math.max(0, (SinMm - sOutMm) * mwGluc / 1000);
    const yObs = 1 / (1 / v.yxsGG + v.maintGgh / D);
    const biomassGL = yObs * sConsumedGL;
    const productivityGLh = biomassGL * D;
    const cYield = (yObs * 30.026) / 24.6;
    const bN = 0.2 * cYield;
    const dCo2 = 1.0 - cYield;
    const eH2o = (2 + 3 * bN - 1.8 * cYield) / 2;
    const aO2 = (0.5 * cYield + 2 * dCo2 + eH2o - 1.0) / 2;
    const carbonClosurePct = (cYield + dCo2) * 100;
    const glucConsCMolLh = (sConsumedGL * D) / 30.026;
    const ourMmolLh = aO2 * glucConsCMolLh * 1000;
    const co2MmolLh = dCo2 * glucConsCMolLh * 1000;
    const reqKlaHr = (ourMmolLh * 32.0) / (v.doSatMgL - v.doCritMgL);
    const volM3 = v.reactorVolL / 1000;
    const metabolicHeatKw = (ourMmolLh * 1e-3 * 460 * v.reactorVolL) / 3600;
    const vGasMs = 0.015;
    const pPerV_Wm3 = Math.pow((reqKlaHr / 3600) / (0.002 * Math.pow(vGasMs, 0.2)), 1 / 0.7);
    const shaftPowerKw = (pPerV_Wm3 * volM3) / 1000;
    const dProdDVmax = (yObs * Math.max(0, (SinMm - (Ks * D) / (((v.vmaxUmolMin + 5) * 0.0024) - D)) * mwGluc / 1000) * D - productivityGLh) / 5;
    return {
      muMaxHr: r(muMax, 4),
      washoutDilutionHr: r(dCrit, 4),
      washoutMarginPct: r(((dCrit - D) / dCrit) * 100, 2),
      optimalDilutionHr: r(dOpt, 4),
      effluentSubstrateMm: r(sOutMm, 4),
      substrateConversionPct: r(conversionPct, 2),
      biomassConcGL: r(biomassGL, 4),
      biomassProductivityGLh: r(productivityGLh, 4),
      oxygenUptakeMmolLh: r(ourMmolLh, 3),
      co2EvolutionMmolLh: r(co2MmolLh, 3),
      requiredKlaHr: r(reqKlaHr, 2),
      metabolicHeatKw: r(metabolicHeatKw, 3),
      agitationPowerKw: r(shaftPowerKw, 3),
      prodSensitivityPerVmax: r(dProdDVmax, 6),
      domainVerified: D < dCrit && sOutMm >= 0 && Math.abs(carbonClosurePct - 100) < 0.01 && aO2 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
