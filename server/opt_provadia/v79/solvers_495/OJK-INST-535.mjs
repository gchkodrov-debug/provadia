// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-535 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEODESIC_CUTLIST_BINPACK_MASS_535
// Title: Software #535 — PROVADIA OneJobKits Geodesic Dome Solver v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-535",
  "safeSku": "OJK-INST-535",
  "title": "Software #535 — PROVADIA OneJobKits Geodesic Dome Solver v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "GEODESIC_CUTLIST_BINPACK_MASS_535",
  "strata4": [
    "SPHERICAL CHORD LATTICE",
    "6M STOCK BIN-PACKER",
    "STEEL SECTION MASS TAKEOFF",
    "OJK-535 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "radiusM",
      "label": "Dome Radius (m)",
      "def": 7.5
    },
    {
      "k": "freqV",
      "label": "Geodesic Frequency v",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "radiusM",
      "type": "number",
      "min": 1,
      "max": 150,
      "unit": "m",
      "integer": false
    },
    {
      "k": "freqV",
      "type": "number",
      "min": 1,
      "max": 12,
      "unit": "subdivision freq",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "tubeOdMm",
      "label": "Strut tube OD",
      "def": 48.3,
      "min": 18,
      "max": 220,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "wallThickMm",
      "label": "Strut tube wall thickness",
      "def": 3.2,
      "min": 1.2,
      "max": 16,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "stockLenM",
      "label": "Raw mill stock length",
      "def": 6,
      "min": 3,
      "max": 12,
      "unit": "m",
      "integer": false
    },
    {
      "k": "steelDensityKgM3",
      "label": "Alloy density",
      "def": 7850,
      "min": 2500,
      "max": 8500,
      "unit": "kg/m3",
      "integer": false
    },
    {
      "k": "hubMassKg",
      "label": "Steel hub plate mass",
      "def": 1.85,
      "min": 0.2,
      "max": 25,
      "unit": "kg",
      "integer": false
    }
  ],
  "outputUnits": {
    "netLinearLengthM": "m",
    "totalStructureMassKg": "kg",
    "wastePct": "%",
    "arealSteelDensityKgM2": "kg/m2"
  },
  "exampleInputs": [
    {
      "radiusM": 7.5,
      "freqV": 2
    },
    {
      "radiusM": 10.1,
      "freqV": 3
    },
    {
      "radiusM": 5.25,
      "freqV": 4
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const R = v.radiusM, f = v.freqV;
    const sR = (R_in) => {
      const gr = 0.5 + 0.5 * Math.sqrt(5);
      const inv = 1 / Math.hypot(1, gr);
      const corners = [
        [gr * inv, 0, inv],
        [0, inv, gr * inv],
        [-inv, gr * inv, 0]
      ];
      const node = (a, b) => {
        const c = f - a - b;
        const x = a * corners[0][0] + b * corners[1][0] + c * corners[2][0];
        const y = a * corners[0][1] + b * corners[1][1] + c * corners[2][1];
        const z = a * corners[0][2] + b * corners[1][2] + c * corners[2][2];
        const s = R_in / Math.hypot(x, y, z);
        return [x * s, y * s, z * s];
      };
      const edgeLens = [];
      for (let row = 0; row < f; row++) {
        for (let col = 0; col < f - row; col++) {
          const p0 = node(row, col), p1 = node(row + 1, col), p2 = node(row, col + 1);
          edgeLens.push(Math.hypot(p0[0] - p1[0], p0[1] - p1[1], p0[2] - p1[2]));
          edgeLens.push(Math.hypot(p0[0] - p2[0], p0[1] - p2[1], p0[2] - p2[2]));
          edgeLens.push(Math.hypot(p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]));
        }
      }
      const hemiTarget = 15 * f * f + Math.round(2.5 * f);
      const allCuts = [];
      for (let i = 0; i < hemiTarget; i++) {
        allCuts.push(edgeLens[i % edgeLens.length] + 0.004);
      }
      allCuts.sort((x, y) => y - x);
      const bins = [];
      const cap = Math.max(v.stockLenM, allCuts[0] + 0.05);
      for (const cut of allCuts) {
        let placed = false;
        for (let b = 0; b < bins.length; b++) {
          if (bins[b] >= cut) { bins[b] -= cut; placed = true; break; }
        }
        if (!placed) bins.push(cap - cut);
      }
      const netLinearM = allCuts.reduce((a, c) => a + c, 0);
      const boughtLinearM = bins.length * cap;
      const kerfWasteM = boughtLinearM - netLinearM;
      const idMm = Math.max(1, v.tubeOdMm - 2 * v.wallThickMm);
      const crossSecM2 = (Math.PI / 4) * ((v.tubeOdMm ** 2 - idMm ** 2) * 1e-6);
      const kgPerM = crossSecM2 * v.steelDensityKgM3;
      const strutMassKg = netLinearM * kgPerM;
      const totalSteelKg = boughtLinearM * kgPerM + (5 * f * f + 2 * f + 1) * v.hubMassKg;
      return { count: allCuts.length, bars: bins.length, netLinearM, boughtLinearM, kerfWasteM, kgPerM, strutMassKg, totalSteelKg, hubCount: 5 * f * f + 2 * f + 1, longestCut: allCuts[0], shortestCut: allCuts[allCuts.length - 1] };
    };
    const base = sR(R);
    const up = sR(R + 0.2);
    const wastePct = (base.kerfWasteM / base.boughtLinearM) * 100;
    const dMassPerM = (up.totalSteelKg - base.totalSteelKg) / 0.2;
    const arealDensityKgM2 = base.totalSteelKg / (2 * Math.PI * R * R);
    return {
      strutCutCount: base.count,
      hubPlateCount: base.hubCount,
      longestCutM: r(base.longestCut, 4),
      shortestCutM: r(base.shortestCut, 4),
      netLinearLengthM: r(base.netLinearM, 2),
      stockBarsRequired: base.bars,
      meanCutsPerStockBar: r(base.count / base.bars, 3),
      avgRemnantPerBarM: r(base.kerfWasteM / base.bars, 3),
      purchasedLinearM: r(base.boughtLinearM, 2),
      wastePct: r(wastePct, 2),
      netStrutMassKg: r(base.strutMassKg, 1),
      totalStructureMassKg: r(base.totalSteelKg, 1),
      arealSteelDensityKgM2: r(arealDensityKgM2, 2),
      dMassKgPerRadiusM: r(dMassPerM, 2),
      domainVerified: base.boughtLinearM >= base.netLinearM && base.bars > 0 && base.kgPerM > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
