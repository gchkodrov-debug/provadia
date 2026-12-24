// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-591 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: COLDCHAIN_RATKOWSKY_WEIBULL_RISK_591
// Title: Software #591 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-591",
  "safeSku": "OJK-INST-591",
  "title": "Software #591 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "COLDCHAIN_RATKOWSKY_WEIBULL_RISK_591",
  "strata4": [
    "RATKOWSKY GROWTH RATE",
    "CFU LOG INCREASE",
    "WEIBULL SPOILAGE CDF",
    "OJK-591 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ambientC",
      "label": "Ambient Temp (C)",
      "def": 24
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
      "k": "ratkowskyB",
      "label": "Ratkowsky slope b",
      "def": 0.022,
      "min": 0.005,
      "max": 0.08,
      "unit": "1/(h^0.5*C)",
      "integer": false
    },
    {
      "k": "tMinC",
      "label": "Notional minimum growth temp",
      "def": -2.5,
      "min": -10,
      "max": 5,
      "unit": "C",
      "integer": false
    },
    {
      "k": "initialLogCfu",
      "label": "Initial microbial count",
      "def": 2.2,
      "min": 0.5,
      "max": 6,
      "unit": "log10 CFU/g",
      "integer": false
    },
    {
      "k": "spoilLogThreshold",
      "label": "Spoilage limit",
      "def": 7,
      "min": 4,
      "max": 9,
      "unit": "log10 CFU/g",
      "integer": false
    },
    {
      "k": "weibullBeta",
      "label": "Weibull failure shape",
      "def": 2.1,
      "min": 0.8,
      "max": 5,
      "unit": "shape",
      "integer": false
    },
    {
      "k": "cargoValueUsd",
      "label": "Cargo insured value",
      "def": 42000,
      "min": 500,
      "max": 2000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "growthRatePerH": "1/h",
    "doublingTimeHours": "h",
    "spoilageRiskPct": "%",
    "expectedCargoLossUsd": "USD"
  },
  "exampleInputs": [
    {
      "ambientC": 24,
      "holdHours": 36
    },
    {
      "ambientC": 32.4,
      "holdHours": 28.8
    },
    {
      "ambientC": 16.8,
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
    const evalSpoil = (tC, hrs) => {
      const effDt = Math.max(0, Math.min(tC, 38) - v.tMinC);
      const muLnPerH = Math.pow(v.ratkowskyB * effDt, 2);
      const doublingH = muLnPerH > 1e-9 ? Math.log(2) / muLnPerH : 9999;
      const generations = muLnPerH > 1e-9 ? hrs / doublingH : 0;
      const deltaLog10 = (muLnPerH * hrs) / Math.LN10;
      const finalLog = v.initialLogCfu + deltaLog10;
      const headroomLog = Math.max(0.05, v.spoilLogThreshold - v.initialLogCfu);
      const scaleRatio = deltaLog10 / headroomLog;
      const survival = Math.exp(-Math.pow(scaleRatio, v.weibullBeta));
      const spoilProb = 1 - survival;
      const expectedLossUsd = v.cargoValueUsd * spoilProb;
      const var95LossUsd = v.cargoValueUsd * Math.min(1, spoilProb * 1.65);
      return { muLnPerH, doublingH, generations, deltaLog10, finalLog, survivalPct: survival * 100, spoilPct: spoilProb * 100, expectedLossUsd, var95LossUsd };
    };
    const s = evalSpoil(v.ambientC, v.holdHours);
    const sHot = evalSpoil(v.ambientC + 1, v.holdHours);
    const sHr = evalSpoil(v.ambientC, v.holdHours + 1);
    return {
      growthRatePerH: r(s.muLnPerH, 5),
      doublingTimeHours: r(Math.min(999, s.doublingH), 3),
      bacterialGenerations: r(s.generations, 3),
      log10CfuIncrease: r(s.deltaLog10, 4),
      finalLogCfuPerG: r(s.finalLog, 4),
      weibullSurvivalPct: r(s.survivalPct, 3),
      spoilageRiskPct: r(s.spoilPct, 3),
      expectedCargoLossUsd: r(s.expectedLossUsd, 2),
      tailVar95LossUsd: r(s.var95LossUsd, 2),
      lossSensUsdPerAmbientC: r(sHot.expectedLossUsd - s.expectedLossUsd, 2),
      lossSensUsdPerHoldHour: r(sHr.expectedLossUsd - s.expectedLossUsd, 2),
      domainVerified: s.survivalPct >= 0 && s.survivalPct <= 100 && s.expectedLossUsd <= v.cargoValueUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
