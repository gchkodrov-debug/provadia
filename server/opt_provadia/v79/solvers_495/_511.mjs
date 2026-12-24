// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #511 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: HEMISPHERICAL_DOME_MEMBRANE_HOOP_COLUMN_RING_511
// Title: #511 — Classical Rotunda, Museum & Exhibition Hall Architect
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#511",
  "safeSku": "_511",
  "title": "#511 — Classical Rotunda, Museum & Exhibition Hall Architect",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 179,
  "domainAlgorithm": "HEMISPHERICAL_DOME_MEMBRANE_HOOP_COLUMN_RING_511",
  "strata4": [
    "SELF-WEIGHT MEMBRANE LOAD",
    "MERIDIONAL + HOOP FORCES",
    "HOOP-TENSION ZONE CHECK",
    "PERIMETER COLUMN SHARE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "domeRadiusM",
      "label": "Rotunda Dome Radius (m)",
      "def": 18
    },
    {
      "k": "columnsCount",
      "label": "Marble Columns",
      "def": 24
    }
  ],
  "inputConstraints": [
    {
      "k": "domeRadiusM",
      "type": "number",
      "min": 2,
      "max": 80,
      "unit": "m dome radius",
      "integer": false
    },
    {
      "k": "columnsCount",
      "type": "number",
      "min": 4,
      "max": 200,
      "unit": "columns",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "shellThicknessM",
      "label": "Shell thickness",
      "def": 0.35,
      "min": 0.05,
      "max": 3,
      "unit": "m",
      "integer": false
    },
    {
      "k": "densityKgM3",
      "label": "Shell material density",
      "def": 2400,
      "min": 500,
      "max": 3000,
      "unit": "kg/m3",
      "integer": false
    },
    {
      "k": "columnDiameterM",
      "label": "Column diameter",
      "def": 1.2,
      "min": 0.2,
      "max": 4,
      "unit": "m",
      "integer": false
    },
    {
      "k": "masonryTensionMpa",
      "label": "Allowable shell tension",
      "def": 0.5,
      "min": 0.05,
      "max": 5,
      "unit": "MPa",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "domeRadiusM": 18,
      "columnsCount": 24
    },
    {
      "domeRadiusM": 24.3,
      "columnsCount": 19
    },
    {
      "domeRadiusM": 12.6,
      "columnsCount": 36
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
    const R = v.domeRadiusM, n = v.columnsCount;
    const q = v.densityKgM3 * 9.81 * v.shellThicknessM / 1000;
    const Nphi = (phi) => -q * R / (1 + Math.cos(phi));
    const Ntheta = (phi) => q * R * (1 / (1 + Math.cos(phi)) - Math.cos(phi));
    const phiT = Math.acos((Math.sqrt(5) - 1) / 2);
    const area = 2 * Math.PI * R * R;
    const W = q * area;
    const hoopBase = Ntheta(Math.PI / 2);
    const hoopStressMpa = hoopBase / v.shellThicknessM / 1000;
    const colLoad = W / n;
    const colStressMpa = colLoad / (Math.PI * v.columnDiameterM ** 2 / 4) / 1000;
    const spacing = 2 * Math.PI * R / n;
    return {
      domeSurfaceAreaM2: r(area, 2),
      domeWeightKn: r(W, 1),
      crownMeridionalKnM: r(Nphi(0), 3),
      baseMeridionalKnM: r(Nphi(Math.PI / 2), 3),
      baseHoopTensionKnM: r(hoopBase, 3),
      tensionZoneSurfaceAreaM2: r(2 * Math.PI * R * R * Math.cos(phiT), 2),
      hoopTensionUtilization: r(hoopStressMpa / v.masonryTensionMpa, 4),
      loadPerColumnKn: r(colLoad, 2),
      columnStressMpa: r(colStressMpa, 4),
      columnClearSpacingM: r(spacing - v.columnDiameterM, 3),
      whisperingGalleryEchoMs: r(2 * Math.PI * R / 343 * 1000, 2),
      domainVerified: spacing > v.columnDiameterM && W > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
