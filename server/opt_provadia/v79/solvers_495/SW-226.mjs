// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-226 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: STEEL_FLOOR_BEAM_ULS_SLS_IPE_SELECTION_226
// Title: #226 (SUITE-ARCH-1M-10M) — SUITE-ARCH-1M-10M ($1M-$10M Residential, Custom Homes, Townhouses & Light Commercial BIM)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-226",
  "safeSku": "SW-226",
  "title": "#226 (SUITE-ARCH-1M-10M) — SUITE-ARCH-1M-10M ($1M-$10M Residential, Custom Homes, Townhouses & Light Commercial BIM)",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 2999,
  "domainAlgorithm": "STEEL_FLOOR_BEAM_ULS_SLS_IPE_SELECTION_226",
  "strata4": [
    "ULS LOAD COMBINATION",
    "BENDING + SHEAR DEMAND",
    "L/360 LIVE-LOAD DEFLECTION",
    "IPE / PLATE-GIRDER SELECTION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "spanM",
      "label": "Structural Span (m)",
      "def": 12
    },
    {
      "k": "loadKnM",
      "label": "Uniform Load (kN/m)",
      "def": 18.5
    }
  ],
  "inputConstraints": [
    {
      "k": "spanM",
      "type": "number",
      "min": 1,
      "max": 60,
      "unit": "m simply-supported span",
      "integer": false
    },
    {
      "k": "loadKnM",
      "type": "number",
      "min": 0.5,
      "max": 400,
      "unit": "kN/m service UDL",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "fyMpa",
      "label": "Steel yield strength",
      "def": 275,
      "min": 185,
      "max": 690,
      "unit": "MPa",
      "integer": false
    },
    {
      "k": "liveShare",
      "label": "Live fraction of UDL",
      "def": 0.4,
      "min": 0,
      "max": 1,
      "unit": "-",
      "integer": false
    },
    {
      "k": "deflLimitRatio",
      "label": "Live deflection limit",
      "def": 360,
      "min": 120,
      "max": 1000,
      "unit": "L/x",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "spanM": 12,
      "loadKnM": 18.5
    },
    {
      "spanM": 16.2,
      "loadKnM": 14.8
    },
    {
      "spanM": 8.4,
      "loadKnM": 27.75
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
    const E = 210000;
    const IPE = [['IPE200',194,1943,22.4,200],['IPE220',252,2772,26.2,220],['IPE240',324,3892,30.7,240],['IPE270',429,5790,36.1,270],['IPE300',557,8356,42.2,300],['IPE330',713,11770,49.1,330],['IPE360',904,16270,57.1,360],['IPE400',1156,23130,66.3,400],['IPE450',1500,33740,77.6,450],['IPE500',1928,48200,90.7,500],['IPE550',2441,67120,106,550],['IPE600',3069,92080,122,600]];
    const L = v.spanM * 1000;
    const gammaComb = 1.35 * (1 - v.liveShare) + 1.5 * v.liveShare;
    const wLive = v.loadKnM * v.liveShare;
    const design = (selfKnM) => {
      const wEd = gammaComb * v.loadKnM + 1.35 * selfKnM;
      return { wEd, M: wEd * v.spanM ** 2 / 8, V: wEd * v.spanM / 2 };
    };
    const iReqCm4 = (5 * wLive * L ** 4) / (384 * E * (L / v.deflLimitRatio)) / 1e4;
    let pick = null;
    for (const s of IPE) {
      const d = design(s[3] * 9.81 / 1000);
      if (d.M * 1e6 / (s[1] * 1e3) <= v.fyMpa && s[2] >= iReqCm4) { pick = { name: s[0], W: s[1], I: s[2], mass: s[3], h: s[4], d }; break; }
    }
    if (!pick) {
      let h = Math.max(600, L / 20);
      for (let it = 0; it < 200 && !pick; it++, h += 25) {
        const tw = Math.max(8, h / 120);
        const d0 = design(0);
        const Af = Math.max(0, d0.M * 1e6 / (v.fyMpa * h) - tw * h / 6);
        const I = 2 * Af * (h / 2) ** 2 + tw * h ** 3 / 12;
        const mass = (2 * Af + tw * h) * 7.85e-3;
        const d = design(mass * 9.81 / 1000);
        const W = I / (h / 2);
        if (d.M * 1e6 / W <= v.fyMpa && I / 1e4 >= iReqCm4) pick = { name: 'PLATE_GIRDER_H' + Math.round(h), W: W / 1e3, I: I / 1e4, mass, h, d };
      }
    }
    if (!pick) return { __invalid: 'span/load exceeds plate-girder design range' };
    const deflMm = (5 * wLive * L ** 4) / (384 * E * pick.I * 1e4);
    const totalDeflMm = (5 * (v.loadKnM + pick.mass * 9.81 / 1000) * L ** 4) / (384 * E * pick.I * 1e4);
    return {
      designUdlKnM: r(pick.d.wEd, 3),
      designMomentKnm: r(pick.d.M, 2),
      designShearKn: r(pick.d.V, 2),
      requiredInertiaCm4: r(iReqCm4, 1),
      selectedSection: pick.name,
      sectionDepthMm: r(pick.h, 0),
      bendingUtilization: r(pick.d.M * 1e6 / (pick.W * 1e3) / v.fyMpa, 4),
      liveDeflectionMm: r(deflMm, 2),
      deflectionUtilization: r(deflMm / (L / v.deflLimitRatio), 4),
      floorNaturalFrequencyHz: r(18 / Math.sqrt(totalDeflMm), 3),
      steelMassKg: r(pick.mass * v.spanM, 1),
      domainVerified: pick.d.M > 0 && deflMm <= L / v.deflLimitRatio + 1e-9
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
