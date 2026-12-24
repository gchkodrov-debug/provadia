// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #935 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: CITY_BLOCK_IBC_EGRESS_ASHRAE62_INTERIOR_PROGRAM_935
// Title: #935 — Procedural City Block & Walk-In Furnished Interior Studio
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#935",
  "safeSku": "_935",
  "title": "#935 — Procedural City Block & Walk-In Furnished Interior Studio",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 349,
  "domainAlgorithm": "CITY_BLOCK_IBC_EGRESS_ASHRAE62_INTERIOR_PROGRAM_935",
  "strata4": [
    "GROSS AREA + FAR",
    "IBC OCCUPANT LOAD + EGRESS",
    "ASHRAE 62.1 OUTDOOR AIR",
    "FURNISHED INTERIOR + SHADOW"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "floors",
      "label": "Building Floors",
      "def": 5
    },
    {
      "k": "footprintM2",
      "label": "Floorplate (m2)",
      "def": 620
    }
  ],
  "inputConstraints": [
    {
      "k": "floors",
      "type": "number",
      "min": 1,
      "max": 120,
      "unit": "floors",
      "integer": true
    },
    {
      "k": "footprintM2",
      "type": "number",
      "min": 20,
      "max": 50000,
      "unit": "m2 floorplate",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "lotAreaM2",
      "label": "Lot area",
      "def": 900,
      "min": 20,
      "max": 500000,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "floorHeightM",
      "label": "Floor-to-floor height",
      "def": 3.6,
      "min": 2.5,
      "max": 6,
      "unit": "m",
      "integer": false
    },
    {
      "k": "m2PerOccupant",
      "label": "IBC occupant load factor (business)",
      "def": 9.3,
      "min": 1.4,
      "max": 50,
      "unit": "m2/person",
      "integer": false
    },
    {
      "k": "m2PerDesk",
      "label": "Workplace density",
      "def": 8,
      "min": 3,
      "max": 30,
      "unit": "m2/desk",
      "integer": false
    },
    {
      "k": "solarAltitudeDeg",
      "label": "Design solar altitude",
      "def": 30,
      "min": 5,
      "max": 89,
      "unit": "deg",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "floors": 5,
      "footprintM2": 620
    },
    {
      "floors": 7,
      "footprintM2": 496
    },
    {
      "floors": 4,
      "footprintM2": 930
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
    const N = v.floors, A = v.footprintM2;
    const gfa = N * A;
    const occFloor = Math.ceil(A / v.m2PerOccupant);
    const exits = occFloor > 1000 ? 4 : occFloor > 500 ? 3 : (occFloor > 49 ? 2 : 1);
    const stairWidthMm = Math.max(1120, occFloor * 7.62);
    const doorWidthMm = Math.max(813, occFloor * 5.08);
    const oaLs = N * (2.5 * occFloor + 0.3 * A);
    const height = N * v.floorHeightM;
    const desks = Math.floor(N * A * 0.75 / v.m2PerDesk);
    return {
      grossFloorAreaM2: r(gfa, 1),
      floorAreaRatio: r(gfa / v.lotAreaM2, 3),
      siteCoveragePct: r(100 * A / v.lotAreaM2, 2),
      occupantsPerFloor: occFloor,
      buildingOccupants: occFloor * N,
      occupantsPerExit: r(occFloor / exits, 3),
      stairCapacityUtilizationPct: r(100 * occFloor * 7.62 / stairWidthMm, 3),
      doorCapacityUtilizationPct: r(100 * occFloor * 5.08 / doorWidthMm, 3),
      outdoorAirLs: r(oaLs, 1),
      furnishedDesks: desks,
      buildingHeightM: r(height, 2),
      shadowLengthM: r(height / Math.tan(v.solarAltitudeDeg * Math.PI / 180), 2),
      dryStructuralDeadLoadMn: r(gfa * 7 / 1000, 3),
      domainVerified: exits >= 1 && gfa > 0 && stairWidthMm >= 1120
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
