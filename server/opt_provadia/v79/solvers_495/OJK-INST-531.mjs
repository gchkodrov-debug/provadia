// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-531 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: COLDCHAIN_LUMPED_CAPACITANCE_RK4_531
// Title: Software #531 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-531",
  "safeSku": "OJK-INST-531",
  "title": "Software #531 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "COLDCHAIN_LUMPED_CAPACITANCE_RK4_531",
  "strata4": [
    "SHIPPER PARAMETERS",
    "RK4 TRANSIENT ODE",
    "EXCURSION INTEGRATION",
    "OJK-531 SEAL"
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
      "k": "payloadMassKg",
      "label": "Thermal payload mass",
      "def": 18,
      "min": 1,
      "max": 500,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "specificHeatJPerKgK",
      "label": "Payload specific heat",
      "def": 3600,
      "min": 800,
      "max": 4300,
      "unit": "J/(kg*K)",
      "integer": false
    },
    {
      "k": "uaWPerK",
      "label": "Overall shipper conductance UA",
      "def": 0.85,
      "min": 0.05,
      "max": 25,
      "unit": "W/K",
      "integer": false
    },
    {
      "k": "startTempC",
      "label": "Initial payload temperature",
      "def": 4,
      "min": -25,
      "max": 25,
      "unit": "C",
      "integer": false
    },
    {
      "k": "limitTempC",
      "label": "Upper excursion limit",
      "def": 8,
      "min": -15,
      "max": 40,
      "unit": "C",
      "integer": false
    },
    {
      "k": "diurnalSwingC",
      "label": "Diurnal ambient wave amplitude",
      "def": 3.5,
      "min": 0,
      "max": 15,
      "unit": "C",
      "integer": false
    }
  ],
  "outputUnits": {
    "finalCoreTempC": "C",
    "netHeatIngressKj": "kJ",
    "meanHeatFluxW": "W",
    "degreeHoursAboveLimitCh": "C*h",
    "timeToExcursionH": "h"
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
    const capJPerK = v.payloadMassKg * v.specificHeatJPerKgK;
    const tauHours = capJPerK / (v.uaWPerK * 3600);
    const simulate = (tAmbMean, totalH) => {
      const steps = 200;
      const dtH = totalH / steps;
      const dtS = dtH * 3600;
      const envTemp = (h) => tAmbMean + v.diurnalSwingC * Math.sin((2 * Math.PI * h) / 24);
      const dTdt = (h, T) => (v.uaWPerK / capJPerK) * (envTemp(h) - T);
      let T = v.startTempC;
      let tMax = T, degHoursOver = 0, heatJ = 0, firstExcH = totalH;
      let crossed = false;
      for (let i = 0; i < steps; i++) {
        const h = i * dtH;
        const k1 = dTdt(h, T);
        const k2 = dTdt(h + 0.5 * dtH, T + 0.5 * dtS * k1);
        const k3 = dTdt(h + 0.5 * dtH, T + 0.5 * dtS * k2);
        const k4 = dTdt(h + dtH, T + dtS * k3);
        const tNext = T + (dtS / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
        const tMid = 0.5 * (T + tNext);
        heatJ += v.uaWPerK * (envTemp(h + 0.5 * dtH) - tMid) * dtS;
        if (tMid > v.limitTempC) {
          degHoursOver += (tMid - v.limitTempC) * dtH;
          if (!crossed) {
            const frac = T < v.limitTempC ? (v.limitTempC - T) / Math.max(1e-9, tNext - T) : 0;
            firstExcH = h + Math.max(0, Math.min(1, frac)) * dtH;
            crossed = true;
          }
        }
        T = tNext;
        if (T > tMax) tMax = T;
      }
      return { tFinal: T, tMax, degHoursOver, heatKj: heatJ / 1000, firstExcH };
    };
    const res = simulate(v.ambientC, v.holdHours);
    const dAmb = simulate(v.ambientC + 1, v.holdHours).tFinal - res.tFinal;
    const dHr = simulate(v.ambientC, v.holdHours + 1).tFinal - res.tFinal;
    const meanFluxW = (res.heatKj * 1000) / (v.holdHours * 3600);
    const approachPct = Math.abs(v.ambientC - v.startTempC) > 1e-6
      ? ((res.tFinal - v.startTempC) / (v.ambientC - v.startTempC)) * 100
      : 0;
    return {
      finalCoreTempC: r(res.tFinal, 3),
      coreTempRiseC: r(res.tFinal - v.startTempC, 3),
      peakCoreTempC: r(res.tMax, 3),
      limitMarginAtEndC: r(v.limitTempC - res.tFinal, 3),
      netHeatIngressKj: r(res.heatKj, 2),
      meanHeatFluxW: r(meanFluxW, 4),
      peakInitialFluxW: r(v.uaWPerK * (v.ambientC - v.startTempC), 4),
      degreeHoursAboveLimitCh: r(res.degHoursOver, 3),
      timeToExcursionH: r(res.firstExcH, 3),
      excursionFractionPct: r(((v.holdHours - res.firstExcH) / v.holdHours) * 100, 2),
      thermalApproachPct: r(approachPct, 2),
      timeConstantsElapsed: r(v.holdHours / tauHours, 4),
      dFinalCPerAmbientC: r(dAmb, 4),
      dFinalCPerHoldHour: r(dHr, 5),
      domainVerified: Number.isFinite(res.tFinal) && tauHours > 0 && res.firstExcH >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
