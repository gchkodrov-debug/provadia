// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-567 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: PV_SINGLE_DIODE_NOCT_MPP_SOLVER_567
// Title: Software #567 — PROVADIA OneJobKitsSolar Microgrid Sizer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-567",
  "safeSku": "OJK-INST-567",
  "title": "Software #567 — PROVADIA OneJobKitsSolar Microgrid Sizer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "PV_SINGLE_DIODE_NOCT_MPP_SOLVER_567",
  "strata4": [
    "NOCT CELL TEMPERATURE",
    "SINGLE-DIODE NEWTON SOLVE",
    "GOLDEN-SECTION MPP TRACK",
    "OJK-567 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dailyKwh",
      "label": "Daily Load (kWh)",
      "def": 55.5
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
      "k": "ambientC",
      "label": "Ambient air temperature",
      "def": 28,
      "min": -10,
      "max": 50,
      "unit": "C",
      "integer": false
    },
    {
      "k": "noctC",
      "label": "Module NOCT rating",
      "def": 45,
      "min": 38,
      "max": 55,
      "unit": "C",
      "integer": false
    },
    {
      "k": "seriesR",
      "label": "Module series resistance",
      "def": 0.34,
      "min": 0.05,
      "max": 1.5,
      "unit": "ohm",
      "integer": false
    },
    {
      "k": "nCells",
      "label": "Series cell count",
      "def": 60,
      "min": 36,
      "max": 144,
      "unit": "cells",
      "integer": true
    }
  ],
  "outputUnits": {
    "cellTempC": "C",
    "mppVoltageV": "V",
    "modulePmpHotW": "W",
    "requiredStcArrayKwp": "kWp",
    "dailyThermalPenaltyKwh": "kWh/day"
  },
  "exampleInputs": [
    {
      "dailyKwh": 55.5,
      "sunHours": 4.8
    },
    {
      "dailyKwh": 74.925,
      "sunHours": 3.84
    },
    {
      "dailyKwh": 38.85,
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
    const mppSolve = (kwh, psh) => {
      const irradWm2 = Math.min(1150, 520 + psh * 68);
      const tCellC = v.ambientC + ((v.noctC - 20) / 800) * irradWm2;
      const tK = tCellC + 273.15;
      const vt = (1.380649e-23 * tK / 1.60217663e-19) * 1.25 * v.nCells;
      const iphStc = 9.45;
      const iph = iphStc * (irradWm2 / 1000) * (1 + 0.0005 * (tCellC - 25));
      const i0 = 1.6e-9 * Math.pow(tK / 298.15, 3) * Math.exp((1.12 * 1.60217663e-19 / (1.380649e-23 * 1.25)) * (1 / 298.15 - 1 / tK));
      const solveI = (V) => {
        let I = iph * 0.85;
        for (let k = 0; k < 20; k++) {
          const expTerm = Math.exp(Math.min(40, (V + I * v.seriesR) / vt));
          const f = I - iph + i0 * (expTerm - 1);
          const df = 1 + (i0 * v.seriesR / vt) * expTerm;
          const step = f / df;
          I = Math.max(0, I - step);
          if (Math.abs(step) < 1e-6) break;
        }
        return I;
      };
      const vocApprox = Math.max(10, vt * Math.log(1 + iph / Math.max(i0, 1e-18)));
      // Golden-section search for max power point P(V) = V * I(V)
      let a = vocApprox * 0.4, b = vocApprox * 0.97;
      const phi = 0.6180339887;
      for (let i = 0; i < 32; i++) {
        const c1 = b - phi * (b - a), c2 = a + phi * (b - a);
        if (c1 * solveI(c1) < c2 * solveI(c2)) a = c1; else b = c2;
      }
      const vmp = 0.5 * (a + b);
      const imp = solveI(vmp);
      const pmpW = vmp * imp;
      const pmpStcRef = 285 * (irradWm2 / 1000);
      const thermalDeratePct = ((pmpStcRef - pmpW) / Math.max(pmpStcRef, 1)) * 100;
      const fillFactor = pmpW / Math.max(1e-3, vocApprox * iph);
      const reqKwpStc = kwh / (psh * Math.max(0.4, 1 - Math.max(0, thermalDeratePct) / 100) * 0.92);
      const moduleCount = Math.ceil((reqKwpStc * 1000) / 285);
      const dailyThermalPenaltyKwh = Math.max(0, (moduleCount * pmpStcRef / 1000 - moduleCount * pmpW / 1000) * psh);
      return { irradWm2, tCellC, vocApprox, vmp, imp, pmpW, fillFactor, thermalDeratePct, reqKwpStc, moduleCount, dailyThermalPenaltyKwh };
    };
    const m0 = mppSolve(v.dailyKwh, v.sunHours);
    const mP = mppSolve(v.dailyKwh, v.sunHours + 0.25);
    const dDeratePerPsh = (mP.thermalDeratePct - m0.thermalDeratePct) / 0.25;
    return {
      designIrradianceWm2: r(m0.irradWm2, 1),
      cellTempC: r(m0.tCellC, 2),
      openCircuitVocV: r(m0.vocApprox, 2),
      mppVoltageV: r(m0.vmp, 2),
      mppCurrentA: r(m0.imp, 3),
      modulePmpHotW: r(m0.pmpW, 2),
      ivFillFactor: r(m0.fillFactor, 4),
      thermalDeratePct: r(m0.thermalDeratePct, 2),
      requiredStcArrayKwp: r(m0.reqKwpStc, 3),
      moduleCount: m0.moduleCount,
      dailyThermalPenaltyKwh: r(m0.dailyThermalPenaltyKwh, 2),
      dDeratePctPerSunHr: r(dDeratePerPsh, 3),
      domainVerified: m0.vmp > 0 && m0.vmp < m0.vocApprox && m0.fillFactor > 0.5 && m0.fillFactor < 0.92
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
