// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-581 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: COLDCHAIN_SOLAIR_WALL_BALANCE_581
// Title: Software #581 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-581",
  "safeSku": "OJK-INST-581",
  "title": "Software #581 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "COLDCHAIN_SOLAIR_WALL_BALANCE_581",
  "strata4": [
    "SOLAR & SKY EXCHANGE",
    "NEWTON-RAPHSON SURFACE",
    "COMPOSITE CONDUCTION",
    "OJK-581 SEAL"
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
      "k": "solarWm2",
      "label": "Incident solar irradiance",
      "def": 520,
      "min": 0,
      "max": 1200,
      "unit": "W/m2",
      "integer": false
    },
    {
      "k": "absorptivity",
      "label": "Outer wall solar absorptivity",
      "def": 0.52,
      "min": 0.1,
      "max": 0.98,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "emissivity",
      "label": "Longwave IR emissivity",
      "def": 0.88,
      "min": 0.1,
      "max": 0.99,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "hOutWm2K",
      "label": "Exterior convection coeff",
      "def": 18,
      "min": 4,
      "max": 60,
      "unit": "W/(m2*K)",
      "integer": false
    },
    {
      "k": "hInWm2K",
      "label": "Interior convection coeff",
      "def": 7.5,
      "min": 2,
      "max": 30,
      "unit": "W/(m2*K)",
      "integer": false
    },
    {
      "k": "wallThicknessCm",
      "label": "Insulated panel thickness",
      "def": 10,
      "min": 2,
      "max": 35,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "wallK",
      "label": "Core thermal conductivity",
      "def": 0.025,
      "min": 0.012,
      "max": 0.12,
      "unit": "W/(m*K)",
      "integer": false
    },
    {
      "k": "wallAreaM2",
      "label": "Exposed sunlit wall area",
      "def": 38,
      "min": 2,
      "max": 300,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "insideTempC",
      "label": "Interior cargo temperature",
      "def": 3,
      "min": -25,
      "max": 20,
      "unit": "C",
      "integer": false
    }
  ],
  "outputUnits": {
    "outerSurfaceTempC": "C",
    "conductiveFluxWm2": "W/m2",
    "wallHeatLoadW": "W",
    "totalWallIngressKwh": "kWh"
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
    const SIGMA = 5.670374419e-8;
    const rWall = (v.wallThicknessCm / 100) / v.wallK + 1 / v.hInWm2K;
    const uCondIn = 1 / rWall;
    const solveWall = (tAmbC) => {
      const tAmbK = tAmbC + 273.15;
      const tSkyK = tAmbK - 11;
      const tInK = v.insideTempC + 273.15;
      const qSol = v.absorptivity * v.solarWm2;
      let tsK = tAmbK + 6;
      let res = 0;
      for (let i = 0; i < 30; i++) {
        const f = qSol - v.hOutWm2K * (tsK - tAmbK) - v.emissivity * SIGMA * (Math.pow(tsK, 4) - Math.pow(tSkyK, 4)) - uCondIn * (tsK - tInK);
        const df = -v.hOutWm2K - 4 * v.emissivity * SIGMA * Math.pow(tsK, 3) - uCondIn;
        res = f;
        const step = f / df;
        tsK -= step;
        if (Math.abs(step) < 1e-8) break;
      }
      const tsC = tsK - 273.15;
      const qCondWm2 = uCondIn * (tsC - v.insideTempC);
      const qRadWm2 = v.emissivity * SIGMA * (Math.pow(tsK, 4) - Math.pow(tSkyK, 4));
      const tInnerSurfC = v.insideTempC + qCondWm2 / v.hInWm2K;
      const solAirC = tAmbC + (qSol - qRadWm2) / v.hOutWm2K;
      return { tsC, solAirC, tInnerSurfC, qCondWm2, qRadWm2, residualWm2: Math.abs(res) };
    };
    const w = solveWall(v.ambientC);
    const wAmb = solveWall(v.ambientC + 1);
    const totalFluxW = w.qCondWm2 * v.wallAreaM2;
    const totalIngressKwh = (totalFluxW * v.holdHours) / 1000;
    const energyPerM2Kwh = (w.qCondWm2 * v.holdHours) / 1000;
    return {
      outerSurfaceTempC: r(w.tsC, 3),
      solAirEquivTempC: r(w.solAirC, 3),
      innerSurfaceTempC: r(w.tInnerSurfC, 4),
      conductiveFluxWm2: r(w.qCondWm2, 4),
      netIrRadiativeLossWm2: r(w.qRadWm2, 3),
      wallHeatLoadW: r(totalFluxW, 2),
      totalWallIngressKwh: r(totalIngressKwh, 3),
      specificIngressKwhPerM2: r(energyPerM2Kwh, 4),
      balanceResidualWm2: sig(w.residualWm2, 3),
      outerTempSensCPerAmbientC: r(wAmb.tsC - w.tsC, 4),
      domainVerified: w.residualWm2 < 0.01 && w.tsC > v.insideTempC
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
