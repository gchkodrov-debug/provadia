// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #934 | Lane: LANE_15_CIVIL_STRUCTURAL | Algorithm: FLUTED_ENTASIS_COLUMN_SECTION_BUCKLING_CARVING_934
// Title: #934 — Classical Marble, Fluted Column & Pediment Generator
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#934",
  "safeSku": "_934",
  "title": "#934 — Classical Marble, Fluted Column & Pediment Generator",
  "lane": "LANE_15_CIVIL_STRUCTURAL",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 299,
  "domainAlgorithm": "FLUTED_ENTASIS_COLUMN_SECTION_BUCKLING_CARVING_934",
  "strata4": [
    "ORDER PROPORTIONS + ENTASIS",
    "FLUTED NET SECTION",
    "EULER BUCKLING + CRUSHING",
    "MARBLE TAKE-OFF + CARVING HOURS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "columnHeightM",
      "label": "Column Height (m)",
      "def": 9.6
    },
    {
      "k": "flutes",
      "label": "Flute Channels",
      "def": 24
    }
  ],
  "inputConstraints": [
    {
      "k": "columnHeightM",
      "type": "number",
      "min": 1,
      "max": 40,
      "unit": "m shaft height",
      "integer": false
    },
    {
      "k": "flutes",
      "type": "number",
      "min": 4,
      "max": 64,
      "unit": "flute channels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "heightToDiameter",
      "label": "Order proportion (Doric 7, Ionic 9)",
      "def": 8,
      "min": 5,
      "max": 12,
      "unit": "H/D",
      "integer": false
    },
    {
      "k": "entablatureLoadKn",
      "label": "Entablature load on capital",
      "def": 400,
      "min": 0,
      "max": 50000,
      "unit": "kN",
      "integer": false
    },
    {
      "k": "marbleEGpa",
      "label": "Marble modulus",
      "def": 50,
      "min": 20,
      "max": 90,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "carvingHoursPerM2",
      "label": "Fluting carve rate",
      "def": 0.8,
      "min": 0.05,
      "max": 20,
      "unit": "h/m2",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "columnHeightM": 9.6,
      "flutes": 24
    },
    {
      "columnHeightM": 12.96,
      "flutes": 19
    },
    {
      "columnHeightM": 6.72,
      "flutes": 36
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
    const H = v.columnHeightM, n = v.flutes;
    const D = H / v.heightToDiameter, Dtop = 0.83 * D;
    const fluteW = Math.PI * D / n * 0.85;
    const fluteR = fluteW / 2;
    const Agross = Math.PI * D * D / 4;
    const Aflutes = n * Math.PI * fluteR ** 2 / 2;
    const Anet = Agross - Aflutes;
    const Igross = Math.PI * D ** 4 / 64;
    const Inet = Igross - Aflutes * (D / 2 - 4 * fluteR / (3 * Math.PI)) ** 2 / 2;
    const vol = (Math.PI * H / 12) * (D * D + D * Dtop + Dtop * Dtop) * (Anet / Agross);
    const W = vol * 2700 * 9.81 / 1000;
    const Pcr = Math.PI ** 2 * v.marbleEGpa * 1e6 * Inet / (H * H);
    const baseStress = (v.entablatureLoadKn + W) / Anet / 1000;
    const radGyr = Math.sqrt(Inet / Anet);
    const flutedSurface = n * (Math.PI * fluteR) * H * (1 + 0.83) / 2;
    return {
      lowerDiameterM: r(D, 4),
      upperDiameterM: r(Dtop, 4),
      entasisBulgeMm: r(0.015 * D * 1000, 2),
      fluteWidthMm: r(fluteW * 1000, 2),
      netSectionAreaM2: r(Anet, 5),
      flutingAreaLossPct: r(100 * Aflutes / Agross, 3),
      marbleVolumeM3: r(vol, 4),
      shaftWeightKn: r(W, 2),
      slendernessRatio: r(H / radGyr, 2),
      eulerBucklingLoadMn: r(Pcr / 1000, 3),
      bucklingSafetyFactor: r(Pcr / (v.entablatureLoadKn + W), 2),
      baseCompressiveStressMpa: r(baseStress, 4),
      carvingHours: r(flutedSurface * v.carvingHoursPerM2, 1),
      domainVerified: Anet > 0 && baseStress < 100 && Pcr > v.entablatureLoadKn + W
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
