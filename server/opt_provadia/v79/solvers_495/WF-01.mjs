// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: WF-01 | Lane: LANE_19_MARITIME_HYDROSTATICS | Algorithm: MARITIME_CANAL_HYDROSTATICS_SQUAT_GM
// Title: WF-01 — Waterfront Procedural Maritime & Canal Architect
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "WF-01",
  "safeSku": "WF-01",
  "title": "WF-01 — Waterfront Procedural Maritime & Canal Architect",
  "lane": "LANE_19_MARITIME_HYDROSTATICS",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "MARITIME_CANAL_HYDROSTATICS_SQUAT_GM",
  "strata4": [
    "DISPLACEMENT & TPC",
    "METACENTRIC STABILITY GM",
    "FROUDE & BARRASS SQUAT",
    "LOCK CLEARANCE & UKC"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "hullLengthM",
      "label": "Canal Vessel Length (m)",
      "def": 42
    },
    {
      "k": "draftM",
      "label": "Draft Depth (m)",
      "def": 3.2
    }
  ],
  "inputConstraints": [
    {
      "k": "hullLengthM",
      "type": "number",
      "min": 5,
      "max": 350,
      "unit": "m waterline length Lwl",
      "integer": false
    },
    {
      "k": "draftM",
      "type": "number",
      "min": 0.4,
      "max": 24,
      "unit": "m vessel draft T",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "beamM",
      "label": "Hull beam B",
      "def": 9.5,
      "min": 2,
      "max": 60,
      "unit": "m",
      "integer": false
    },
    {
      "k": "blockCoeffCb",
      "label": "Block coefficient",
      "def": 0.68,
      "min": 0.35,
      "max": 0.88,
      "unit": "Cb",
      "integer": false
    },
    {
      "k": "waterDensityKgM3",
      "label": "Water density",
      "def": 1025,
      "min": 998,
      "max": 1035,
      "unit": "kg/m3",
      "integer": false
    },
    {
      "k": "canalLockWidthM",
      "label": "Canal lock width",
      "def": 12.5,
      "min": 4,
      "max": 60,
      "unit": "m",
      "integer": false
    },
    {
      "k": "canalDepthM",
      "label": "Nominal canal depth",
      "def": 7.5,
      "min": 1.5,
      "max": 35,
      "unit": "m",
      "integer": false
    },
    {
      "k": "designSpeedKt",
      "label": "Canal transit speed",
      "def": 7.5,
      "min": 1,
      "max": 35,
      "unit": "knots",
      "integer": false
    }
  ],
  "outputUnits": {
    "displacementTonnes": "t",
    "metacentricHeightGmM": "m",
    "barrassSquatM": "m",
    "underKeelClearanceM": "m"
  },
  "exampleInputs": [
    {
      "hullLengthM": 42,
      "draftM": 3.2
    },
    {
      "hullLengthM": 56.7,
      "draftM": 2.56
    },
    {
      "hullLengthM": 29.4,
      "draftM": 4.8
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.draftM >= v.canalDepthM) return 'draftM must be shallower than canalDepthM'; if (v.beamM >= v.canalLockWidthM) return 'beamM must be narrower than canalLockWidthM'; if (v.hullLengthM <= 2 * v.beamM) return 'hullLengthM must exceed twice beamM';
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
    const g = 9.80665;
    const L = v.hullLengthM, T = v.draftM, B = v.beamM, Cb = v.blockCoeffCb, rho = v.waterDensityKgM3;
    const dispVolM3 = L * B * T * Cb;
    const dispTonnes = (dispVolM3 * rho) / 1000;
    const cwp = Math.min(0.95, 0.75 * Cb + 0.25);
    const waterplaneAreaM2 = L * B * cwp;
    const tpcTonnesPerCm = (waterplaneAreaM2 * rho) / 100000;
    
    const kbM = T * (2.5 - Cb / cwp) / 3;
    const iTransM4 = (cwp * L * Math.pow(B, 3)) / 12;
    const bmTransM = iTransM4 / dispVolM3;
    const kgEstM = 0.72 * T;
    const gmTransM = kbM + bmTransM - kgEstM;
    
    const speedMs = v.designSpeedKt * 0.514444;
    const froudeNo = speedMs / Math.sqrt(g * L);
    const hullSpeedKt = 1.34 * Math.sqrt(L * 3.28084);
    const canalCrossAreaM2 = v.canalLockWidthM * v.canalDepthM;
    const shipSectionAreaM2 = B * T * 0.96;
    const blockageRatio = shipSectionAreaM2 / canalCrossAreaM2;
    const barrassSquatM = Math.min(v.canalDepthM * 0.4, (Cb * Math.pow(blockageRatio, 0.81) * Math.pow(v.designSpeedKt, 2.08)) / 20);
    const underKeelClearanceM = v.canalDepthM - T - barrassSquatM;
    const lockChamberVolM3 = (L * 1.15) * v.canalLockWidthM * (v.canalDepthM * 0.6);
    const dSquatPerKt = ((Cb * Math.pow(blockageRatio, 0.81) * (Math.pow(v.designSpeedKt + 1, 2.08) - Math.pow(v.designSpeedKt, 2.08))) / 20);
    
    return {
      displacedVolumeM3: r(dispVolM3, 2),
      displacementTonnes: r(dispTonnes, 2),
      waterplaneAreaM2: r(waterplaneAreaM2, 2),
      tpcTonnesPerCm: r(tpcTonnesPerCm, 3),
      metacentricRadiusBmM: r(bmTransM, 3),
      metacentricHeightGmM: r(gmTransM, 3),
      froudeNumber: r(froudeNo, 4),
      displacementHullSpeedKt: r(hullSpeedKt, 2),
      canalBlockageRatio: r(blockageRatio, 4),
      barrassSquatM: r(barrassSquatM, 3),
      underKeelClearanceM: r(underKeelClearanceM, 3),
      lockWaterPrismM3: r(lockChamberVolM3, 1),
      dDispTonnesPerCmDraft: r(tpcTonnesPerCm, 3),
      dSquatPerKtM: r(dSquatPerKt, 4),
      domainVerified: dispTonnes > 0 && underKeelClearanceM > 0 && gmTransM > 0.15
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
