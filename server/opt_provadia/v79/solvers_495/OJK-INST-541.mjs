// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-541 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: COLDCHAIN_ARRHENIUS_MKT_POTENCY_541
// Title: Software #541 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-541",
  "safeSku": "OJK-INST-541",
  "title": "Software #541 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "COLDCHAIN_ARRHENIUS_MKT_POTENCY_541",
  "strata4": [
    "DIURNAL PROFILE GEN",
    "USP-1079 MKT SOLVE",
    "ARRHENIUS DEGRADATION",
    "OJK-541 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ambientC",
      "label": "Ambient Temp (C)",
      "def": 22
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
      "k": "diurnalAmpC",
      "label": "Daily temperature swing amplitude",
      "def": 4.5,
      "min": 0,
      "max": 18,
      "unit": "C",
      "integer": false
    },
    {
      "k": "activationEnergyKjMol",
      "label": "Arrhenius activation energy Ea",
      "def": 83.144,
      "min": 30,
      "max": 150,
      "unit": "kJ/mol",
      "integer": false
    },
    {
      "k": "refTempC",
      "label": "Reference labeled storage temp",
      "def": 5,
      "min": -20,
      "max": 25,
      "unit": "C",
      "integer": false
    },
    {
      "k": "refShelfLifeDays",
      "label": "Labeled shelf life at reference temp",
      "def": 180,
      "min": 14,
      "max": 1095,
      "unit": "days",
      "integer": false
    }
  ],
  "outputUnits": {
    "meanKineticTempC": "C",
    "remainingPotencyPct": "%",
    "potencyLossPct": "%",
    "equivalentRefStorageH": "h",
    "remainingShelfLifeAtRefDays": "days"
  },
  "exampleInputs": [
    {
      "ambientC": 22,
      "holdHours": 36
    },
    {
      "ambientC": 29.7,
      "holdHours": 28.8
    },
    {
      "ambientC": 15.4,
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
    const R_GAS = 8.314462618e-3;
    const evalMkt = (tMeanC, hrs) => {
      const n = 120;
      const dh = hrs / n;
      const eaOverR = v.activationEnergyKjMol / R_GAS;
      const refK = v.refTempC + 273.15;
      const kRefPerH = -Math.log(0.90) / (v.refShelfLifeDays * 24);
      let expSum = 0, integralKdt = 0, maxTempC = -999, minTempC = 999;
      for (let i = 0; i < n; i++) {
        const h = (i + 0.5) * dh;
        const tC = tMeanC + v.diurnalAmpC * Math.sin((2 * Math.PI * h) / 24);
        const tK = tC + 273.15;
        expSum += Math.exp(-eaOverR / tK);
        const rate = kRefPerH * Math.exp(-eaOverR * (1 / tK - 1 / refK));
        integralKdt += rate * dh;
        if (tC > maxTempC) maxTempC = tC;
        if (tC < minTempC) minTempC = tC;
      }
      const mktK = eaOverR / -Math.log(expSum / n);
      const potencyPct = 100 * Math.exp(-integralKdt);
      const equivHoursAtRef = integralKdt / kRefPerH;
      const accelFactor = equivHoursAtRef / hrs;
      return { mktK, mktC: mktK - 273.15, potencyPct, lossPct: 100 - potencyPct, equivHoursAtRef, accelFactor, maxTempC, minTempC };
    };
    const a = evalMkt(v.ambientC, v.holdHours);
    const aHot = evalMkt(v.ambientC + 1, v.holdHours);
    const q10Eff = Math.exp((v.activationEnergyKjMol / R_GAS) * (1 / (v.ambientC + 268.15) - 1 / (v.ambientC + 278.15)));
    const remainTo90Days = Math.max(0, (Math.log(a.potencyPct / 90) / (-Math.log(0.90) / (v.refShelfLifeDays * 24))) / 24);
    return {
      meanKineticTempC: r(a.mktC, 4),
      meanKineticTempK: r(a.mktK, 4),
      mktMinusMeanC: r(a.mktC - v.ambientC, 4),
      peakDiurnalTempC: r(a.maxTempC, 2),
      remainingPotencyPct: r(a.potencyPct, 4),
      potencyLossPct: r(a.lossPct, 4),
      equivalentRefStorageH: r(a.equivHoursAtRef, 2),
      thermalAccelFactor: r(a.accelFactor, 3),
      effectiveQ10Factor: r(q10Eff, 4),
      remainingShelfLifeAtRefDays: r(remainTo90Days, 2),
      dLossPctPerAmbientC: r(aHot.lossPct - a.lossPct, 4),
      domainVerified: a.mktC >= a.minTempC && a.mktC <= a.maxTempC && a.potencyPct > 0 && a.potencyPct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
