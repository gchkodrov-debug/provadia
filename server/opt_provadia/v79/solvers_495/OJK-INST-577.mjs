// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-577 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: PV_DIESEL_HYBRID_DISPATCH_FUEL_577
// Title: Software #577 — PROVADIA OneJobKitsSolar Microgrid Sizer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-577",
  "safeSku": "OJK-INST-577",
  "title": "Software #577 — PROVADIA OneJobKitsSolar Microgrid Sizer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "PV_DIESEL_HYBRID_DISPATCH_FUEL_577",
  "strata4": [
    "SOLAR FRACTION & NET LOAD",
    "WILLANS PART-LOAD SFC",
    "FUEL, CO2 & OIL INTERVAL",
    "OJK-577 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dailyKwh",
      "label": "Daily Load (kWh)",
      "def": 63
    },
    {
      "k": "sunHours",
      "label": "Peak Sun Hours",
      "def": 4.8
    }
  ],
  "inputConstraints": [
    {
      "k": "dailyKwh",
      "type": "number",
      "min": 0.5,
      "max": 5000,
      "unit": "kWh/day",
      "integer": false
    },
    {
      "k": "sunHours",
      "type": "number",
      "min": 0.5,
      "max": 12,
      "unit": "h/day",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "dieselRefKwhL",
      "label": "Rated genset efficiency",
      "def": 3.15,
      "min": 1.5,
      "max": 4.5,
      "unit": "kWh/L",
      "integer": false
    },
    {
      "k": "fuelUsdL",
      "label": "Diesel fuel price",
      "def": 1.45,
      "min": 0.4,
      "max": 4,
      "unit": "$/L",
      "integer": false
    },
    {
      "k": "co2KgL",
      "label": "CO2 per liter diesel",
      "def": 2.68,
      "min": 2,
      "max": 3.2,
      "unit": "kg/L",
      "integer": false
    },
    {
      "k": "minLoadPct",
      "label": "Genset min wet-stack limit",
      "def": 30,
      "min": 15,
      "max": 55,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "dailyDieselBurnL": "L/day",
    "annualFuelCostUsd": "USD/yr",
    "annualCo2Tonnes": "tCO2/yr",
    "oilChangeIntervalDays": "days"
  },
  "exampleInputs": [
    {
      "dailyKwh": 63,
      "sunHours": 4.8
    },
    {
      "dailyKwh": 85.05,
      "sunHours": 3.84
    },
    {
      "dailyKwh": 44.1,
      "sunHours": 7.2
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
    const hybrid = (kwh, psh) => {
      const pvFrac = Math.min(0.88, Math.max(0.18, 0.12 + 0.115 * psh));
      const solarServedKwh = kwh * pvFrac;
      const dieselServedKwh = kwh - solarServedKwh;
      const gensetKw = Math.max(2.0, kwh / 4.2);
      const loadRatio = Math.min(1.0, Math.max(0.18, 0.42 + 0.35 * (1 - pvFrac)));
      const runtimeHrsDay = dieselServedKwh / (gensetKw * loadRatio);
      // Willans-line part-load efficiency penalty
      const sfcLPerKwh = (1 / v.dieselRefKwhL) * (0.28 / loadRatio + 0.72);
      const dailyFuelL = dieselServedKwh * sfcLPerKwh;
      const baselineFuelL = kwh / v.dieselRefKwhL;
      const fuelDisplacedPct = ((baselineFuelL - dailyFuelL) / baselineFuelL) * 100;
      const annualFuelUsd = dailyFuelL * 365 * v.fuelUsdL;
      const annualCo2T = (dailyFuelL * 365 * v.co2KgL) / 1000;
      const savedCo2T = ((baselineFuelL - dailyFuelL) * 365 * v.co2KgL) / 1000;
      const oilServiceDays = 250 / Math.max(0.2, runtimeHrsDay);
      const wetStackMarginPct = loadRatio * 100 - v.minLoadPct;
      return { pvFrac, solarServedKwh, dieselServedKwh, gensetKw, loadRatio, runtimeHrsDay, sfcLPerKwh, dailyFuelL, fuelDisplacedPct, annualFuelUsd, annualCo2T, savedCo2T, oilServiceDays, wetStackMarginPct };
    };
    const h0 = hybrid(v.dailyKwh, v.sunHours);
    const hP = hybrid(v.dailyKwh, v.sunHours + 0.25);
    const dUsdPerPsh = (hP.annualFuelUsd - h0.annualFuelUsd) / 0.25;
    return {
      solarFractionPct: r(h0.pvFrac * 100, 2),
      dieselNetLoadKwhDay: r(h0.dieselServedKwh, 2),
      gensetRatedKw: r(h0.gensetKw, 2),
      gensetAvgLoadPct: r(h0.loadRatio * 100, 2),
      gensetRuntimeHrsDay: r(h0.runtimeHrsDay, 2),
      partLoadSfcLPerKwh: r(h0.sfcLPerKwh, 4),
      dailyDieselBurnL: r(h0.dailyFuelL, 2),
      fuelDisplacementPct: r(h0.fuelDisplacedPct, 2),
      annualFuelCostUsd: r(h0.annualFuelUsd, 0),
      annualCo2Tonnes: r(h0.annualCo2T, 2),
      abatedCo2TonnesYr: r(h0.savedCo2T, 2),
      oilChangeIntervalDays: r(h0.oilServiceDays, 1),
      wetStackMarginPct: r(h0.wetStackMarginPct, 2),
      dAnnualFuelUsdPerSunHr: r(dUsdPerPsh, 0),
      domainVerified: h0.dailyFuelL > 0 && h0.pvFrac > 0 && h0.pvFrac < 1 && h0.fuelDisplacedPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
