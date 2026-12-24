// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-568 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CLEANROOM_DUCT_HUEBSCHER_NOISE_568
// Title: Software #568 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-568",
  "safeSku": "OJK-INST-568",
  "title": "Software #568 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 89,
  "domainAlgorithm": "CLEANROOM_DUCT_HUEBSCHER_NOISE_568",
  "strata4": [
    "BRANCH AIRFLOW & SIZING",
    "HUEBSCHER EQ DIAMETER",
    "FRICTION, STEEL MASS & LW",
    "OJK-568 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roomVolM3",
      "label": "Cleanroom Volume (m3)",
      "def": 335
    },
    {
      "k": "targetAch",
      "label": "Air Changes/Hr (ACH)",
      "def": 65
    }
  ],
  "inputConstraints": [
    {
      "k": "roomVolM3",
      "type": "number",
      "min": 5,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "targetAch",
      "type": "number",
      "min": 5,
      "max": 800,
      "unit": "ACH",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "aspectRatio",
      "label": "Duct aspect ratio",
      "def": 1.6,
      "min": 1,
      "max": 4,
      "unit": "w/h",
      "integer": false
    },
    {
      "k": "branchCount",
      "label": "Supply branches count",
      "def": 4,
      "min": 1,
      "max": 16,
      "unit": "branches",
      "integer": true
    },
    {
      "k": "ductLenM",
      "label": "Per-branch equivalent length",
      "def": 28,
      "min": 2,
      "max": 300,
      "unit": "m",
      "integer": false
    },
    {
      "k": "roughMm",
      "label": "Galvanized steel roughness",
      "def": 0.09,
      "min": 0.02,
      "max": 1.5,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "baseVelMs",
      "label": "Nominal main duct velocity",
      "def": 6.2,
      "min": 2.5,
      "max": 14,
      "unit": "m/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "ductWidthMm": "mm",
    "huebscherEqDiaMm": "mm",
    "frictionRatePaPerM": "Pa/m",
    "galvanizedSteelMassKg": "kg",
    "grilleNoiseLwDb": "dB"
  },
  "exampleInputs": [
    {
      "roomVolM3": 335,
      "targetAch": 65
    },
    {
      "roomVolM3": 452.25,
      "targetAch": 52
    },
    {
      "roomVolM3": 234.5,
      "targetAch": 97.5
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
    const ductCalc = (vol, ach) => {
      const qTotM3s = (vol * ach) / 3600;
      const qBranchM3s = qTotM3s / v.branchCount;
      const designVelMs = v.baseVelMs * Math.pow(Math.max(0.1, qBranchM3s / 0.8), 0.14);
      const reqAreaM2 = qBranchM3s / designVelMs;
      const ductH = Math.sqrt(reqAreaM2 / v.aspectRatio);
      const ductW = ductH * v.aspectRatio;
      const deM = (1.3 * Math.pow(ductW * ductH, 0.625)) / Math.pow(ductW + ductH, 0.25);
      const rho = 1.2, nu = 1.51e-5;
      const Re = (designVelMs * deM) / nu;
      const f = 0.25 / Math.pow(Math.log10((v.roughMm / 1000) / (3.7 * deM) + 5.74 / Math.pow(Math.max(Re, 2500), 0.9)), 2);
      const dpPerM = f * (rho * designVelMs * designVelMs) / (2 * deM);
      const totalBranchDpPa = dpPerM * v.ductLenM + 2.4 * (0.5 * rho * designVelMs * designVelMs);
      const sheetAreaM2 = v.branchCount * 2 * (ductW + ductH) * v.ductLenM;
      const steelMassKg = sheetAreaM2 * 0.85 * 7.85; // ~0.85mm galvanized sheet
      const diffuserThrowM = 1.45 * designVelMs * Math.sqrt(reqAreaM2);
      const aeroNoiseLwDb = 10 + 10 * Math.log10(Math.max(0.01, reqAreaM2)) + 50 * Math.log10(Math.max(1, designVelMs));
      return { qBranchM3s, designVelMs, ductW, ductH, deM, Re, dpPerM, totalBranchDpPa, sheetAreaM2, steelMassKg, diffuserThrowM, aeroNoiseLwDb };
    };
    const d0 = ductCalc(v.roomVolM3, v.targetAch);
    const dA = ductCalc(v.roomVolM3, v.targetAch + 5);
    const dDpPerAch = (dA.dpPerM - d0.dpPerM) / 5;
    return {
      branchFlowM3s: r(d0.qBranchM3s, 4),
      branchVelocityMs: r(d0.designVelMs, 3),
      ductWidthMm: r(d0.ductW * 1000, 1),
      ductHeightMm: r(d0.ductH * 1000, 1),
      huebscherEqDiaMm: r(d0.deM * 1000, 1),
      ductReynolds: r(d0.Re, 0),
      frictionRatePaPerM: r(d0.dpPerM, 4),
      totalBranchLossPa: r(d0.totalBranchDpPa, 2),
      sheetMetalAreaM2: r(d0.sheetAreaM2, 1),
      galvanizedSteelMassKg: r(d0.steelMassKg, 1),
      diffuserThrowM: r(d0.diffuserThrowM, 2),
      grilleNoiseLwDb: r(d0.aeroNoiseLwDb, 2),
      dFrictionPaPerMAch: r(dDpPerAch, 5),
      domainVerified: d0.deM > 0 && d0.dpPerM > 0 && d0.steelMassKg > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
