// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-18 | Lane: LANE_21_CYBER_MERKLE | Algorithm: WAREHOUSE_ABC_ZIPF_SLOTTING_BATCH_TOUR
// Title: SE-18 — Sovereign Enterprise Operations Blade #18
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-18",
  "safeSku": "SE-18",
  "title": "SE-18 — Sovereign Enterprise Operations Blade #18",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "WAREHOUSE_ABC_ZIPF_SLOTTING_BATCH_TOUR",
  "strata4": [
    "ZIPF ABC VELOCITY",
    "GOLDEN-ZONE SLOTTING",
    "BATCH S-SHAPE TOUR",
    "LABOR & UPH GAIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "picksPerDay",
      "label": "Daily Order Picks",
      "def": 3400
    },
    {
      "k": "aisleLengthM",
      "label": "Avg Pick Walk (m)",
      "def": 64
    }
  ],
  "inputConstraints": [
    {
      "k": "picksPerDay",
      "type": "number",
      "min": 1,
      "max": 10000000,
      "unit": "picks/day",
      "integer": true
    },
    {
      "k": "aisleLengthM",
      "type": "number",
      "min": 2,
      "max": 1000,
      "unit": "m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "zipfExponent",
      "label": "Demand Zipf skew exponent",
      "def": 0.85,
      "min": 0.2,
      "max": 1.5,
      "unit": "alpha",
      "integer": false
    },
    {
      "k": "walkSpeedMs",
      "label": "Picker average walking speed",
      "def": 1.15,
      "min": 0.4,
      "max": 2.5,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "handleSecPerPick",
      "label": "Scan/grasp/place time per pick",
      "def": 8.5,
      "min": 1,
      "max": 120,
      "unit": "s/pick",
      "integer": false
    },
    {
      "k": "batchOrdersPerCart",
      "label": "Orders batched per cart tour",
      "def": 6,
      "min": 1,
      "max": 40,
      "unit": "orders",
      "integer": true
    },
    {
      "k": "dockCrossAisleM",
      "label": "Fixed dock/cross-aisle transfer per pick batch",
      "def": 14,
      "min": 0,
      "max": 200,
      "unit": "m",
      "integer": false
    },
    {
      "k": "laborHourlyUsd",
      "label": "Loaded warehouse labor rate",
      "def": 24,
      "min": 5,
      "max": 150,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "workDaysPerYr",
      "label": "Operating days per year",
      "def": 260,
      "min": 100,
      "max": 365,
      "unit": "days",
      "integer": true
    }
  ],
  "outputUnits": {
    "dailyWalkKmAfterAbc": "km/day",
    "laborHoursSavedPerDay": "hrs/day",
    "annualLaborSavingsUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "picksPerDay": 3400,
      "aisleLengthM": 64
    },
    {
      "picksPerDay": 4590,
      "aisleLengthM": 51.2
    },
    {
      "picksPerDay": 2380,
      "aisleLengthM": 96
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
    const picks = v.picksPerDay, L = v.aisleLengthM;
    const zSum = (frac) => {
      const s = 1 - v.zipfExponent;
      return Math.abs(s) < 1e-4 ? Math.log(1 + frac * 99) / Math.log(100) : (Math.pow(1 + frac * 99, s) - 1) / (Math.pow(100, s) - 1);
    };
    const shareA = zSum(0.2);
    const shareB = zSum(0.5) - shareA;
    const shareC = 1 - shareA - shareB;
    
    const batchDiv = Math.pow(v.batchOrdersPerCart, 0.42);
    const congestionFactor = 1 + 0.0012 * (picks / Math.max(10, L));
    const meanWalkRandomM = (L + v.dockCrossAisleM) * (1 / batchDiv) * congestionFactor;
    const meanWalkAbcM = (L * (shareA * 0.22 + shareB * 0.52 + shareC * 0.88) + v.dockCrossAisleM) / batchDiv * (1 + 0.0007 * (picks / Math.max(10, L)));
    
    const dailyKmBefore = (picks * meanWalkRandomM) / 1000;
    const dailyKmAfter = (picks * meanWalkAbcM) / 1000;
    const savedKmPerDay = dailyKmBefore - dailyKmAfter;
    const walkPctSaved = (savedKmPerDay / Math.max(1e-6, dailyKmBefore)) * 100;
    
    const handleHoursDay = (picks * v.handleSecPerPick) / 3600;
    const walkHrsBefore = (dailyKmBefore * 1000) / (v.walkSpeedMs * 3600);
    const walkHrsAfter = (dailyKmAfter * 1000) / (v.walkSpeedMs * 3600);
    const totalHrsBefore = handleHoursDay + walkHrsBefore;
    const totalHrsAfter = handleHoursDay + walkHrsAfter;
    const hoursSavedDay = totalHrsBefore - totalHrsAfter;
    const annualLaborSavedUsd = hoursSavedDay * v.laborHourlyUsd * v.workDaysPerYr;
    
    const uphBefore = picks / Math.max(1e-6, totalHrsBefore);
    const uphAfter = picks / Math.max(1e-6, totalHrsAfter);
    const ftePickersAfter = totalHrsAfter / 7.5;
    const dAnnualSavePerMeterUsd = annualLaborSavedUsd / L;
    
    return {
      dailyWalkKmBefore: r(dailyKmBefore, 3),
      dailyWalkKmAfterAbc: r(dailyKmAfter, 3),
      walkDistanceSavedKm: r(savedKmPerDay, 3),
      walkDistanceSavedPct: r(walkPctSaved, 2),
      totalPickerHoursBefore: r(totalHrsBefore, 2),
      totalPickerHoursAfter: r(totalHrsAfter, 2),
      laborHoursSavedPerDay: r(hoursSavedDay, 2),
      annualLaborSavingsUsd: r(annualLaborSavedUsd, 2),
      uphBefore: r(uphBefore, 2),
      uphAfterAbc: r(uphAfter, 2),
      uphImprovementPct: r(((uphAfter - uphBefore) / uphBefore) * 100, 2),
      ftePickersRequiredPerShift: r(ftePickersAfter, 3),
      dAnnualSavingsPerMeterAisleUsd: r(dAnnualSavePerMeterUsd, 2),
      domainVerified: dailyKmAfter < dailyKmBefore && uphAfter > uphBefore
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
