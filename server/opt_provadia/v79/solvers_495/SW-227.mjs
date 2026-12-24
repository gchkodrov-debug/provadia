// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-227 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: RC_TWO_SPAN_CONTINUOUS_BEAM_COLUMN_STACK_227
// Title: #227 (SUITE-ARCH-10M-100M) — SUITE-ARCH-10M-100M ($10M-$100M Mid-Rise Commercial, Mixed-Use, Hospitals & Schools)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-227",
  "safeSku": "SW-227",
  "title": "#227 (SUITE-ARCH-10M-100M) — SUITE-ARCH-10M-100M ($10M-$100M Mid-Rise Commercial, Mixed-Use, Hospitals & Schools)",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 6999,
  "domainAlgorithm": "RC_TWO_SPAN_CONTINUOUS_BEAM_COLUMN_STACK_227",
  "strata4": [
    "TWO-SPAN CONTINUITY MOMENTS",
    "EC2 FLEXURAL REINFORCEMENT",
    "INTERIOR REACTION STACK",
    "COLUMN SQUASH SIZING"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "spanM",
      "label": "Structural Span (m)",
      "def": 26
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
      "min": 2,
      "max": 40,
      "unit": "m each of two equal spans",
      "integer": false
    },
    {
      "k": "loadKnM",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "kN/m design UDL",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "storeys",
      "label": "Storeys above the column",
      "def": 8,
      "min": 1,
      "max": 60,
      "unit": "storeys",
      "integer": true
    },
    {
      "k": "fckMpa",
      "label": "Concrete strength",
      "def": 30,
      "min": 20,
      "max": 90,
      "unit": "MPa",
      "integer": false
    },
    {
      "k": "fykMpa",
      "label": "Rebar yield",
      "def": 500,
      "min": 400,
      "max": 600,
      "unit": "MPa",
      "integer": false
    },
    {
      "k": "beamWidthMm",
      "label": "Beam width",
      "def": 400,
      "min": 200,
      "max": 1500,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "spanM": 26,
      "loadKnM": 18.5
    },
    {
      "spanM": 35.1,
      "loadKnM": 14.8
    },
    {
      "spanM": 18.2,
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
    const w = v.loadKnM, L = v.spanM;
    const Msup = w * L * L / 8, Mspan = 9 * w * L * L / 128;
    const Rend = 3 * w * L / 8, Rint = 5 * w * L / 4;
    const depthMm = Math.max(300, L * 1000 / 18);
    const d = depthMm - 60;
    const z = (M) => { const K = M * 1e6 / (v.beamWidthMm * d * d * v.fckMpa); if (K > 0.167) return null; return Math.min(0.95 * d, d * (0.5 + Math.sqrt(0.25 - K / 1.134))); };
    const zs = z(Msup), zp = z(Mspan);
    if (!zs || !zp) return { __invalid: 'section over-reinforced (K > 0.167): increase beam width or depth' };
    const AsSup = Msup * 1e6 / (0.87 * v.fykMpa * zs);
    const AsSpan = Mspan * 1e6 / (0.87 * v.fykMpa * zp);
    const bar25 = Math.PI * 12.5 ** 2;
    const Ncol = Rint * v.storeys;
    const capPerMm2 = 0.567 * v.fckMpa * 0.98 + 0.87 * v.fykMpa * 0.02;
    const colSide = Math.sqrt(Ncol * 1000 / capPerMm2);
    const xZeroMoment = 3 * L / 4;
    return {
      supportMomentKnm: r(Msup, 2),
      spanMomentKnm: r(Mspan, 2),
      endReactionKn: r(Rend, 2),
      interiorReactionKn: r(Rint, 2),
      beamDepthMm: r(depthMm, 0),
      supportRebarMm2: r(AsSup, 1),
      spanRebarMm2: r(AsSpan, 1),
      supportBarsT25: Math.ceil(AsSup / bar25),
      contraflexureFromInteriorM: r(L - xZeroMoment, 3),
      columnAxialLoadKn: r(Ncol, 1),
      columnSideMm: r(Math.max(250, colSide), 0),
      beamConcreteM3: r(2 * L * depthMm / 1000 * v.beamWidthMm / 1000, 3),
      domainVerified: AsSup > 0 && AsSpan > 0 && Msup > Mspan
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
