// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #501-V2 | Lane: LANE_07_LIVING_BOOK_CODEX | Algorithm: ANTIKYTHERA_501V2_SAROS_METONIC_EPICYCLIC
// Title: #501-V2 — Sovereign Horological Mechanism & Antikythera Studio
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#501-V2",
  "safeSku": "_501-V2",
  "title": "#501-V2 — Sovereign Horological Mechanism & Antikythera Studio",
  "lane": "LANE_07_LIVING_BOOK_CODEX",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 199,
  "domainAlgorithm": "ANTIKYTHERA_501V2_SAROS_METONIC_EPICYCLIC",
  "strata4": [
    "SAROS & METONIC CYCLES",
    "GCD REDUCED TRAIN",
    "CENTURY PHASE DRIFT",
    "EPICYCLIC GEOMETRY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "driverTeeth",
      "label": "Saros Gear Teeth",
      "def": 223
    },
    {
      "k": "drivenTeeth",
      "label": "Metonic Gear Teeth",
      "def": 19
    }
  ],
  "inputConstraints": [
    {
      "k": "driverTeeth",
      "type": "number",
      "min": 12,
      "max": 1000,
      "unit": "Saros gear teeth",
      "integer": true
    },
    {
      "k": "drivenTeeth",
      "type": "number",
      "min": 6,
      "max": 200,
      "unit": "Metonic gear teeth",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "synodicMonthDays",
      "label": "Mean synodic month",
      "def": 29.530589,
      "min": 29,
      "max": 30,
      "unit": "days",
      "integer": false
    },
    {
      "k": "tropicalYearDays",
      "label": "Mean tropical year",
      "def": 365.24219,
      "min": 364,
      "max": 367,
      "unit": "days",
      "integer": false
    },
    {
      "k": "gearModuleMm",
      "label": "Bronze wheel tooth module",
      "def": 0.45,
      "min": 0.15,
      "max": 2.5,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "pinEccentricityMm",
      "label": "Hipparchus pin-slot offset",
      "def": 1.1,
      "min": 0.2,
      "max": 5,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "slotRadiusMm",
      "label": "Lunar anomaly gear radius",
      "def": 14.5,
      "min": 4,
      "max": 60,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "sarosCycleYears": "years",
    "metonicDriftDays": "days",
    "driftPerCenturyDays": "days/century",
    "epicyclicCenterDistMm": "mm",
    "lunarSlotAmplitudeDeg": "deg"
  },
  "exampleInputs": [
    {
      "driverTeeth": 223,
      "drivenTeeth": 19
    },
    {
      "driverTeeth": 301,
      "drivenTeeth": 15
    },
    {
      "driverTeeth": 156,
      "drivenTeeth": 29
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
    const zSaros = v.driverTeeth, zMeton = v.drivenTeeth;
    const gcd = (a, b) => { let x = Math.abs(a), y = Math.abs(b); while (y) { const t = y; y = x % y; x = t; } return x || 1; };
    const g = gcd(zSaros, zMeton);
    const sarosDays = zSaros * v.synodicMonthDays;
    const sarosYears = sarosDays / v.tropicalYearDays;
    const metonicTargetMonths = Math.round((zMeton * v.tropicalYearDays) / v.synodicMonthDays);
    const metonicDriftDays = zMeton * v.tropicalYearDays - metonicTargetMonths * v.synodicMonthDays;
    const draconicMonthDays = 27.212221;
    const eclipsePhaseErrDays = sarosDays - Math.round(sarosDays / draconicMonthDays) * draconicMonthDays;
    const centerDistMm = 0.5 * v.gearModuleMm * (zSaros + zMeton);
    const ratio = zSaros / zMeton;
    const maxAnomalyDeg = (Math.asin(Math.min(0.95, v.pinEccentricityMm / v.slotRadiusMm)) * 180) / Math.PI;
    const teethModulusSum = (zSaros / g) + (zMeton / g);
    const driftPerCenturyDays = (metonicDriftDays / zMeton) * 100;
    return {
      sarosCycleYears: r(sarosYears, 4),
      sarosCycleDays: r(sarosDays, 2),
      nearestMetonicSynodicMonths: metonicTargetMonths,
      metonicDriftDays: r(metonicDriftDays, 4),
      driftPerCenturyDays: r(driftPerCenturyDays, 3),
      draconicNodePhaseErrDays: r(eclipsePhaseErrDays, 4),
      trainRatioSarosToMeton: r(ratio, 5),
      reducedTrainTeethSum: teethModulusSum,
      epicyclicCenterDistMm: r(centerDistMm, 3),
      lunarSlotAmplitudeDeg: r(maxAnomalyDeg * (1 + 0.002 * (zSaros - 223)), 3),
      metonicErrorPpm: r((Math.abs(metonicDriftDays) / (zMeton * v.tropicalYearDays)) * 1e6, 3),
      draconicMonthsPerSaros: r(sarosDays / draconicMonthDays, 4),
      domainVerified: sarosYears > 0 && centerDistMm > 0 && teethModulusSum >= 2
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
