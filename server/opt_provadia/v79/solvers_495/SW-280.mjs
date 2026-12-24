// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-280 | Lane: LANE_22_SEMICONDUCTOR_EDA | Algorithm: AI_CHIPLET_NEG_BINOMIAL_PARTITION_280
// Title: #280 (SUITE-SEMI-1B-5B) — SUITE-SEMI-1B-5B ($1B-$5B Unicorn AI Accelerator 3nm/2nm Physical Synthesis, Chiplet Die Floorplan & EUV Signoff)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-280",
  "safeSku": "SW-280",
  "title": "#280 (SUITE-SEMI-1B-5B) — SUITE-SEMI-1B-5B ($1B-$5B Unicorn AI Accelerator 3nm/2nm Physical Synthesis, Chiplet Die Floorplan & EUV Signoff)",
  "lane": "LANE_22_SEMICONDUCTOR_EDA",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "AI_CHIPLET_NEG_BINOMIAL_PARTITION_280",
  "strata4": [
    "NEG-BINOMIAL YIELD",
    "CHIPLET COST CURVE",
    "CROSSOVER BISECTION",
    "UCIE SHORELINE BW"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dieAreaCm2",
      "label": "Die Area (cm2)",
      "def": 1.69
    },
    {
      "k": "defectPerCm2",
      "label": "Defect Density D0 (/cm2)",
      "def": 0.08
    }
  ],
  "inputConstraints": [
    {
      "k": "dieAreaCm2",
      "type": "number",
      "min": 0.2,
      "max": 16,
      "unit": "cm2",
      "integer": false
    },
    {
      "k": "defectPerCm2",
      "type": "number",
      "min": 0.001,
      "max": 10,
      "unit": "defects/cm2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "waferCostUsd",
      "label": "300mm EUV wafer cost",
      "def": 18500,
      "min": 3000,
      "max": 60000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "clusterAlpha",
      "label": "Gamma-Poisson cluster parameter",
      "def": 2.2,
      "min": 0.5,
      "max": 8,
      "unit": "",
      "integer": false
    },
    {
      "k": "bondYieldPct",
      "label": "CoWoS per-chiplet bond yield",
      "def": 98.8,
      "min": 85,
      "max": 99.99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "interposerOverheadPct",
      "label": "D2D PHY area overhead per split",
      "def": 9,
      "min": 2,
      "max": 25,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "monolithicDieCostUsd": "USD",
    "twoChipletPkgCostUsd": "USD",
    "fourChipletPkgCostUsd": "USD",
    "crossoverD0For2ChipCm2": "/cm2",
    "interposer4ChipAreaCm2": "cm2",
    "quadShorelineBwTbps": "Tbps"
  },
  "exampleInputs": [
    {
      "dieAreaCm2": 1.69,
      "defectPerCm2": 0.08
    },
    {
      "dieAreaCm2": 2.2815,
      "defectPerCm2": 0.064
    },
    {
      "dieAreaCm2": 1.183,
      "defectPerCm2": 0.12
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
    const totalAreaCm2 = v.dieAreaCm2, d0 = v.defectPerCm2, alpha = v.clusterAlpha;
    const nbYield = (area, def) => Math.pow(1 + (def * area) / alpha, -alpha);
    const diesOnWafer = (areaCm2) => {
      const mm2 = areaCm2 * 100;
      return Math.max(1, (Math.PI * 147 * 147) / mm2 - (Math.PI * 294) / Math.sqrt(2 * mm2));
    };
    const unitPkgCost = (n, area, def) => {
      const overhead = n === 1 ? 1 : 1 + (v.interposerOverheadPct / 100) * Math.log2(n);
      const chipArea = (area * overhead) / n;
      const rawY = nbYield(chipArea, def);
      const siliconCost = n * (v.waferCostUsd / (diesOnWafer(chipArea) * rawY));
      const pkgCost = n === 1 ? 35 : 45 + area * 14.5 + n * 18;
      return (siliconCost + pkgCost) / Math.pow(v.bondYieldPct / 100, n === 1 ? 0 : n);
    };
    const poissonY = Math.exp(-d0 * totalAreaCm2);
    const monoNbY = nbYield(totalAreaCm2, d0);
    const costMono = unitPkgCost(1, totalAreaCm2, d0);
    const cost2Chip = unitPkgCost(2, totalAreaCm2, d0);
    const cost4Chip = unitPkgCost(4, totalAreaCm2, d0);
    let lo = 0.01, hi = 4.0;
    for (let it = 0; it < 36; it++) {
      const mid = 0.5 * (lo + hi);
      if (unitPkgCost(2, totalAreaCm2, mid) < unitPkgCost(1, totalAreaCm2, mid)) hi = mid;
      else lo = mid;
    }
    const crossoverD0 = 0.5 * (lo + hi);
    const monoPerimeterMm = 4 * Math.sqrt(totalAreaCm2 * 100);
    const quadPerimeterMm = 16 * Math.sqrt((totalAreaCm2 * 100) / 4);
    const hbmEdgeBwTbps = quadPerimeterMm * 0.48;
    const interposerAreaCm2 = totalAreaCm2 * 1.44;
    const monoDieOnly = v.waferCostUsd / (diesOnWafer(totalAreaCm2) * monoNbY);
    const sensMonoDD0 = (unitPkgCost(1, totalAreaCm2, d0 + 0.01) - costMono) / 0.01;
    return {
      monolithicPoissonYieldPct: r(poissonY * 100, 3),
      monolithicNegBinYieldPct: r(monoNbY * 100, 3),
      monolithicDieCostUsd: r(monoDieOnly, 2),
      twoChipletPkgCostUsd: r(cost2Chip, 2),
      fourChipletPkgCostUsd: r(cost4Chip, 2),
      chiplet2VsMonoDeltaUsd: r(cost2Chip - costMono, 2),
      crossoverD0For2ChipCm2: r(crossoverD0, 4),
      interposer4ChipAreaCm2: r(interposerAreaCm2, 3),
      monoPerimeterMm: r(monoPerimeterMm, 2),
      quadShorelineBwTbps: r(hbmEdgeBwTbps, 2),
      monoCostSensUsdPerD0: r(sensMonoDD0, 2),
      domainVerified: costMono > 0 && cost2Chip > 0 && monoNbY >= poissonY * 0.99 && crossoverD0 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
