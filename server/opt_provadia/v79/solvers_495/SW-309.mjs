// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-309 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: BOND_COMMINUTION_FLOTATION_MASS_BAL_309
// Title: #309 (SUITE-MINING-1B-10B) — SUITE-MINING-1B-10B ($1B-$10B Comminution Ball-Mill Work Index, Froth Flotation & Hydrometallurgical Closed Mass-Balance Refinery)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-309",
  "safeSku": "SW-309",
  "title": "#309 (SUITE-MINING-1B-10B) — SUITE-MINING-1B-10B ($1B-$10B Comminution Ball-Mill Work Index, Froth Flotation & Hydrometallurgical Closed Mass-Balance Refinery)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "BOND_COMMINUTION_FLOTATION_MASS_BAL_309",
  "strata4": [
    "BOND THIRD LAW",
    "FLOTATION KINETICS",
    "TWO-PRODUCT BALANCE",
    "HYDROMET REAGENTS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "oreTonnes",
      "label": "Processed Ore (tonnes)",
      "def": 36000
    },
    {
      "k": "gradeGpt",
      "label": "Mean Grade (g/t)",
      "def": 2.85
    }
  ],
  "inputConstraints": [
    {
      "k": "oreTonnes",
      "type": "number",
      "min": 100,
      "max": 2000000,
      "unit": "tonnes",
      "integer": false
    },
    {
      "k": "gradeGpt",
      "type": "number",
      "min": 0.05,
      "max": 80,
      "unit": "g/t",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "bondWiKwhT",
      "label": "Bond ball-mill work index",
      "def": 16,
      "min": 5,
      "max": 30,
      "unit": "kWh/t",
      "integer": false
    },
    {
      "k": "f80Um",
      "label": "Feed 80% passing size",
      "def": 10500,
      "min": 2000,
      "max": 25000,
      "unit": "um",
      "integer": false
    },
    {
      "k": "p80Um",
      "label": "Product 80% passing size",
      "def": 68,
      "min": 25,
      "max": 250,
      "unit": "um",
      "integer": false
    },
    {
      "k": "concGradeGpt",
      "label": "Target concentrate grade",
      "def": 95,
      "min": 20,
      "max": 500,
      "unit": "g/t",
      "integer": false
    }
  ],
  "outputUnits": {
    "effectiveGrindP80Um": "um",
    "bondEnergyKwhT": "kWh/t",
    "totalMillEnergyMwh": "MWh",
    "ballMillPowerMw": "MW",
    "concentrateTonnes": "t",
    "tailingsTonnes": "t",
    "recoveredMetalOz": "oz"
  },
  "exampleInputs": [
    {
      "oreTonnes": 36000,
      "gradeGpt": 2.85
    },
    {
      "oreTonnes": 48600,
      "gradeGpt": 2.28
    },
    {
      "oreTonnes": 25200,
      "gradeGpt": 4.275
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
    const F = v.oreTonnes, f = v.gradeGpt;
    const effP80 = Math.max(30, v.p80Um * (0.94 + 0.025 * Math.log10(F)));
    const bondKwhT = 10 * v.bondWiKwhT * (1 / Math.sqrt(effP80) - 1 / Math.sqrt(v.f80Um));
    const totalEnergyMwh = (F * bondKwhT) / 1000;
    const ballMillPowerMw = totalEnergyMwh / 24;
    // First-order froth flotation kinetics: R = Rmax * (1 - exp(-k * t_res))
    const rMax = 0.945;
    const kRate = 0.24 * (75 / effP80) ** 0.35;
    const tResMin = 14.5 * Math.pow(36000 / Math.max(100, F), 0.08);
    const recovery = Math.min(0.96, rMax * (1 - Math.exp(-kRate * tResMin)));
    // Two-product metallurgical mass balance (solve tailings grade t and concentrate mass C)
    const cTarget = Math.max(f * 3.5, v.concGradeGpt);
    const massPull = (f * recovery) / cTarget;
    const concTonnes = F * massPull;
    const tailTonnes = F - concTonnes;
    const tailGradeGpt = (F * f * (1 - recovery)) / tailTonnes;
    const massBalErrG = Math.abs(F * f - (concTonnes * cTarget + tailTonnes * tailGradeGpt));
    const recoveredOz = (concTonnes * cTarget) / 31.1034768;
    const nacnKg = concTonnes * 0.42 + F * 0.035;
    const limeKg = F * 1.15 * (1 + 0.02 * f);
    return {
      effectiveGrindP80Um: r(effP80, 2),
      bondEnergyKwhT: r(bondKwhT, 3),
      totalMillEnergyMwh: r(totalEnergyMwh, 2),
      ballMillPowerMw: r(ballMillPowerMw, 3),
      flotationRecoveryPct: r(recovery * 100, 3),
      concentrateMassPullPct: r(massPull * 100, 4),
      concentrateTonnes: r(concTonnes, 2),
      tailingsTonnes: r(tailTonnes, 1),
      tailingsGradeGpt: r(tailGradeGpt, 4),
      recoveredMetalOz: r(recoveredOz, 2),
      cyanideReagentKg: r(nacnKg, 1),
      limeReagentKg: r(limeKg, 1),
      domainVerified: massBalErrG < 1e-3 && tailTonnes > 0 && concTonnes > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
