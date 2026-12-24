// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #502 | Lane: LANE_07_LIVING_BOOK_CODEX | Algorithm: CHRONO_502_ISO21771_INVOLUTE_LEWIS_GEAR
// Title: #502 — Chronometer Gear-Train & Involute Tooth Synthesizer
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#502",
  "safeSku": "_502",
  "title": "#502 — Chronometer Gear-Train & Involute Tooth Synthesizer",
  "lane": "LANE_07_LIVING_BOOK_CODEX",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 129,
  "domainAlgorithm": "CHRONO_502_ISO21771_INVOLUTE_LEWIS_GEAR",
  "strata4": [
    "PITCH & BASE CIRCLES",
    "INVOLUTE CONTACT RATIO",
    "TORQUE & TANGENTIAL FT",
    "LEWIS BENDING STRESS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "driverTeeth",
      "label": "Pinion Teeth Z1",
      "def": 60
    },
    {
      "k": "drivenTeeth",
      "label": "Wheel Teeth Z2",
      "def": 15
    }
  ],
  "inputConstraints": [
    {
      "k": "driverTeeth",
      "type": "number",
      "min": 8,
      "max": 300,
      "unit": "pinion teeth Z1",
      "integer": true
    },
    {
      "k": "drivenTeeth",
      "type": "number",
      "min": 6,
      "max": 200,
      "unit": "wheel teeth Z2",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "moduleMm",
      "label": "Metric tooth module",
      "def": 0.8,
      "min": 0.1,
      "max": 10,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "pressureAngleDeg",
      "label": "Involute pressure angle",
      "def": 20,
      "min": 14.5,
      "max": 25,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "driverRpm",
      "label": "Pinion speed",
      "def": 60,
      "min": 1,
      "max": 10000,
      "unit": "rpm",
      "integer": false
    },
    {
      "k": "inputTorqueNmm",
      "label": "Pinion input torque",
      "def": 45,
      "min": 1,
      "max": 5000,
      "unit": "N.mm",
      "integer": false
    },
    {
      "k": "faceWidthMm",
      "label": "Gear tooth face width",
      "def": 2.4,
      "min": 0.5,
      "max": 30,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "meshEfficiencyPct",
      "label": "Single-stage mesh efficiency",
      "def": 98,
      "min": 80,
      "max": 99.8,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "pinionPitchDiaMm": "mm",
    "wheelPitchDiaMm": "mm",
    "centerDistanceMm": "mm",
    "outputSpeedRpm": "rpm",
    "outputTorqueNmm": "N.mm",
    "tangentialForceN": "N",
    "lewisBendingStressMpa": "MPa"
  },
  "exampleInputs": [
    {
      "driverTeeth": 60,
      "drivenTeeth": 15
    },
    {
      "driverTeeth": 81,
      "drivenTeeth": 12
    },
    {
      "driverTeeth": 42,
      "drivenTeeth": 23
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
    const z1 = v.driverTeeth, z2 = v.drivenTeeth, m = v.moduleMm;
    const phi = (v.pressureAngleDeg * Math.PI) / 180;
    const d1 = m * z1, d2 = m * z2;
    const db1 = d1 * Math.cos(phi), db2 = d2 * Math.cos(phi);
    const centerDistMm = 0.5 * (d1 + d2);
    const cr = (za, zb) => {
      const ra = 0.5 * m * za + m, rb = 0.5 * m * zb + m;
      const rba = 0.5 * m * za * Math.cos(phi), rbb = 0.5 * m * zb * Math.cos(phi);
      const aDist = 0.5 * m * (za + zb);
      return (Math.sqrt(ra * ra - rba * rba) + Math.sqrt(rb * rb - rbb * rbb) - aDist * Math.sin(phi)) / (Math.PI * m * Math.cos(phi));
    };
    const contactRatio = cr(z1, z2);
    const gearRatio = z2 / z1;
    const outputRpm = v.driverRpm / gearRatio;
    const outputTorqueNmm = v.inputTorqueNmm * gearRatio * (v.meshEfficiencyPct / 100);
    const ftNewtons = (2 * v.inputTorqueNmm) / d1;
    const lewisY1 = Math.max(0.15, 0.484 - 2.87 / z1);
    const lewisStressMpa = ftNewtons / (v.faceWidthMm * m * lewisY1);
    const minUndercutTeeth = 2 / (Math.sin(phi) * Math.sin(phi));
    return {
      pinionPitchDiaMm: r(d1, 3),
      wheelPitchDiaMm: r(d2, 3),
      pinionBaseDiaMm: r(db1, 3),
      centerDistanceMm: r(centerDistMm, 3),
      involuteContactRatio: r(contactRatio, 4),
      speedRatioZ2OverZ1: r(gearRatio, 4),
      outputSpeedRpm: r(outputRpm, 3),
      outputTorqueNmm: r(outputTorqueNmm, 3),
      tangentialForceN: r(ftNewtons, 4),
      lewisBendingStressMpa: r(lewisStressMpa, 3),
      undercutSafetyMarginTeeth: r(Math.min(z1, z2) - minUndercutTeeth, 2),
      contactRatioSlopePerZ2: r(cr(z1, z2 + 1) - contactRatio, 5),
      domainVerified: contactRatio > 1.0 && lewisStressMpa > 0 && centerDistMm > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
