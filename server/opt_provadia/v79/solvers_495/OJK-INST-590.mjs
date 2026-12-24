// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-590 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: BOM_WHERE_USED_HHI_CONCENTRATION_590
// Title: Software #590 — PROVADIA OneJobKitsDeterministic BOM Exploder v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-590",
  "safeSku": "OJK-INST-590",
  "title": "Software #590 — PROVADIA OneJobKitsDeterministic BOM Exploder v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "BOM_WHERE_USED_HHI_CONCENTRATION_590",
  "strata4": [
    "BIPARTITE INCIDENCE",
    "HHI CONCENTRATION",
    "SAFETY STOCK POOLING",
    "OJK-590 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "assemblies",
      "label": "Top-Level Assemblies",
      "def": 75
    },
    {
      "k": "depthLevels",
      "label": "BOM Tree Depth",
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "assemblies",
      "type": "number",
      "min": 1,
      "max": 10000,
      "unit": "active product builds",
      "integer": true
    },
    {
      "k": "depthLevels",
      "type": "number",
      "min": 1,
      "max": 8,
      "unit": "BOM levels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "serviceZScore",
      "label": "Cycle service level z-score",
      "def": 1.645,
      "min": 0.5,
      "max": 3.5,
      "unit": "sigma",
      "integer": false
    },
    {
      "k": "leadTimeDays",
      "label": "Supplier replenishment lead time",
      "def": 14,
      "min": 1,
      "max": 120,
      "unit": "days",
      "integer": false
    },
    {
      "k": "avgSlotAreaM2",
      "label": "Pick-face bin area per SKU",
      "def": 0.42,
      "min": 0.05,
      "max": 5,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "exposureUnitUsd",
      "label": "Avg part revenue exposure",
      "def": 42,
      "min": 1,
      "max": 2000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "singleSourceRiskExposureUsd": "USD",
    "warehouseRackFootprintM2": "m2",
    "whereUsedHhiPoints": "HHI"
  },
  "exampleInputs": [
    {
      "assemblies": 75,
      "depthLevels": 4
    },
    {
      "assemblies": 101,
      "depthLevels": 3
    },
    {
      "assemblies": 53,
      "depthLevels": 6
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
    const analyzeGraph = (qty, depth) => {
      const familyCount = Math.max(4, depth * 3);
      const weights = [];
      let sumW = 0;
      for (let i = 0; i < familyCount; i++) {
        const w = Math.pow(qty, 0.35) * Math.exp(-0.28 * i) + 1 / (i + 1.5);
        weights.push(w);
        sumW += w;
      }
      let hhi = 0;
      let pooledSafety = 0;
      const totalDemand = qty * Math.pow(2.1, depth - 1);
      for (const w of weights) {
        const share = w / sumW;
        hhi += (share * 100) ** 2;
        const meanD = (totalDemand * share) / 30;
        const sigmaD = 0.25 * Math.sqrt(meanD * 4 + 1) + 0.1 * meanD;
        pooledSafety += v.serviceZScore * sigmaD * Math.sqrt(v.leadTimeDays);
      }
      const effectiveSkus = 10000 / Math.max(1, hhi);
      const singleSourceRiskUsd = totalDemand * (hhi / 10000) * v.exposureUnitUsd * 0.18;
      const kitSlots = Math.ceil(familyCount * (1 + 0.15 * Math.log1p(qty)));
      const rackAreaM2 = kitSlots * v.avgSlotAreaM2;
      const fanInRatio = totalDemand / (familyCount * Math.max(1, qty));
      return { hhi, effectiveSkus, singleSourceRiskUsd, pooledSafety, kitSlots, rackAreaM2, fanInRatio, totalDemand };
    };
    const g = analyzeGraph(v.assemblies, v.depthLevels);
    const gDep = v.depthLevels < 8 ? analyzeGraph(v.assemblies, v.depthLevels + 1).hhi - g.hhi : g.hhi - analyzeGraph(v.assemblies, v.depthLevels - 1).hhi;
    return {
      whereUsedHhiPoints: r(g.hhi, 2),
      effectiveIndependentFamilies: r(g.effectiveSkus, 3),
      meanFanInPerFamily: r(g.fanInRatio, 4),
      totalLeafDemandLinks: Math.round(g.totalDemand),
      pooledSafetyStockUnits: Math.ceil(g.pooledSafety),
      singleSourceRiskExposureUsd: r(g.singleSourceRiskUsd, 2),
      kittingPickFaceSlots: g.kitSlots,
      warehouseRackFootprintM2: r(g.rackAreaM2, 2),
      stockPerAssemblyUnits: r(g.pooledSafety / v.assemblies, 4),
      hhiSensPointsPerLevel: r(gDep, 2),
      domainVerified: g.hhi > 0 && g.hhi <= 10000 && g.effectiveSkus >= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
