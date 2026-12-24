// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-571 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: COLDCHAIN_DRY_ICE_SUBLIMATION_571
// Title: Software #571 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-571",
  "safeSku": "OJK-INST-571",
  "title": "Software #571 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "COLDCHAIN_DRY_ICE_SUBLIMATION_571",
  "strata4": [
    "SUBLIMATION FLUX",
    "MASS DEPLETION",
    "CABIN CO2 SAFETY",
    "OJK-571 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ambientC",
      "label": "Ambient Temp (C)",
      "def": 28
    },
    {
      "k": "holdHours",
      "label": "Transit Window (hrs)",
      "def": 36
    }
  ],
  "inputConstraints": [
    {
      "k": "ambientC",
      "type": "number",
      "min": -40,
      "max": 65,
      "unit": "C",
      "integer": false
    },
    {
      "k": "holdHours",
      "type": "number",
      "min": 0.5,
      "max": 720,
      "unit": "h",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "initialIceKg",
      "label": "Initial dry ice charge",
      "def": 22,
      "min": 1,
      "max": 500,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "vipUaWPerK",
      "label": "VIP shipper thermal conductance",
      "def": 0.42,
      "min": 0.05,
      "max": 8,
      "unit": "W/K",
      "integer": false
    },
    {
      "k": "cabinVolumeM3",
      "label": "Enclosed cargo cabin volume",
      "def": 12,
      "min": 0.5,
      "max": 200,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "iataLimitKg",
      "label": "IATA UN1845 package limit",
      "def": 200,
      "min": 20,
      "max": 500,
      "unit": "kg",
      "integer": false
    }
  ],
  "outputUnits": {
    "parasiticHeatW": "W",
    "sublimationRateKgPerH": "kg/h",
    "remainingDryIceKg": "kg",
    "evolvedCo2GasM3": "m3",
    "ventilationRequiredAch": "ACH"
  },
  "exampleInputs": [
    {
      "ambientC": 28,
      "holdHours": 36
    },
    {
      "ambientC": 37.8,
      "holdHours": 28.8
    },
    {
      "ambientC": 19.6,
      "holdHours": 54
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
    const T_SUB_C = -78.5;
    const H_SUB_KJ_KG = 571.3;
    const CO2_M3_PER_KG = 0.556;
    const evalIce = (tAmb, hrs) => {
      const dT = Math.max(0.1, tAmb - T_SUB_C);
      const heatW = v.vipUaWPerK * dT;
      const subRateKgH = (heatW * 3.6) / H_SUB_KJ_KG;
      const subTotalKg = subRateKgH * hrs;
      const subUsedKg = Math.min(v.initialIceKg, subTotalKg);
      const remainKg = Math.max(0, v.initialIceKg - subUsedKg);
      const co2M3 = subUsedKg * CO2_M3_PER_KG;
      const unventedCo2Pct = Math.min(100, (co2M3 / v.cabinVolumeM3) * 100);
      const reqAch = (subRateKgH * CO2_M3_PER_KG) / (v.cabinVolumeM3 * 0.005);
      const depletePct = (subUsedKg / v.initialIceKg) * 100;
      const holdRemH = remainKg / Math.max(1e-9, subRateKgH);
      return { heatW, subRateKgH, subUsedKg, remainKg, co2M3, unventedCo2Pct, reqAch, depletePct, holdRemH, requiredKg: subTotalKg };
    };
    const d = evalIce(v.ambientC, v.holdHours);
    const dAmb = evalIce(v.ambientC + 1, v.holdHours);
    return {
      parasiticHeatW: r(d.heatW, 3),
      sublimationRateKgPerH: r(d.subRateKgH, 4),
      totalSublimatedKg: r(d.subUsedKg, 3),
      remainingDryIceKg: r(d.remainKg, 3),
      depletionPct: r(d.depletePct, 2),
      holdTimeRemainingH: r(d.holdRemH, 2),
      evolvedCo2GasM3: r(d.co2M3, 3),
      unventedHeadspaceCo2Pct: r(d.unventedCo2Pct, 2),
      ventilationRequiredAch: r(d.reqAch, 3),
      recommendedChargeKg: r(d.requiredKg * 1.15, 2),
      sublimationSensKgPerC: r(dAmb.subUsedKg - d.subUsedKg, 4),
      domainVerified: d.subUsedKg > 0 && d.subUsedKg <= v.initialIceKg && d.co2M3 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
