// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-530 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: BOM_LEVEL_BY_LEVEL_EXPLOSION_530
// Title: Software #530 — PROVADIA OneJobKitsDeterministic BOM Exploder v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-530",
  "safeSku": "OJK-INST-530",
  "title": "Software #530 — PROVADIA OneJobKitsDeterministic BOM Exploder v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 129,
  "domainAlgorithm": "BOM_LEVEL_BY_LEVEL_EXPLOSION_530",
  "strata4": [
    "ASSEMBLY INTAKE",
    "LEVEL EXPLOSION + SCRAP",
    "DEDUPLICATION & YIELD",
    "OJK-530 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "assemblies",
      "label": "Top-Level Assemblies",
      "def": 15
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
      "unit": "top-level assemblies",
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
      "k": "branchFactor",
      "label": "Mean fan-out per assembly",
      "def": 3,
      "min": 2,
      "max": 6,
      "unit": "children/node",
      "integer": false
    },
    {
      "k": "scrapPctPerLevel",
      "label": "Process scrap per BOM level",
      "def": 2.5,
      "min": 0,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "commonalityRatio",
      "label": "Shared-component dedup ratio",
      "def": 0.22,
      "min": 0,
      "max": 0.85,
      "unit": "ratio",
      "integer": false
    }
  ],
  "outputUnits": {
    "effectiveRolledYieldPct": "%",
    "partReuseSavingsPct": "%",
    "tierDistributionEntropyBits": "bits"
  },
  "exampleInputs": [
    {
      "assemblies": 15,
      "depthLevels": 4
    },
    {
      "assemblies": 20,
      "depthLevels": 3
    },
    {
      "assemblies": 11,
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
    const explode = (qty, levels) => {
      const s = v.scrapPctPerLevel / 100;
      const f = v.branchFactor;
      const tiers = [];
      let curGross = qty;
      let curScrapAdj = qty;
      let totalGross = qty;
      let totalAdj = qty;
      let uniqueEst = qty;
      for (let lv = 1; lv <= levels; lv++) {
        curGross *= f;
        curScrapAdj = (curScrapAdj * f) / (1 - s);
        totalGross += curGross;
        totalAdj += curScrapAdj;
        const dedupFactor = Math.pow(1 - v.commonalityRatio, Math.min(lv, 4) * 0.55);
        uniqueEst += curGross * dedupFactor;
        tiers.push(r(curScrapAdj, 2));
      }
      return { tiers, leafGross: curGross, leafAdj: curScrapAdj, totalGross, totalAdj, uniqueEst };
    };
    const base = explode(v.assemblies, v.depthLevels);
    const plusDepth = explode(v.assemblies, Math.min(8, v.depthLevels + 1));
    const minusDepth = explode(v.assemblies, Math.max(1, v.depthLevels - 1));
    const plusAsm = explode(v.assemblies + 1, v.depthLevels);
    const depthSens = v.depthLevels < 8 ? plusDepth.totalAdj - base.totalAdj : base.totalAdj - minusDepth.totalAdj;
    const effectiveYieldPct = (base.totalGross / base.totalAdj) * 100;
    const scrapUnits = base.totalAdj - base.totalGross;
    const tierSum = base.tiers.reduce((a, b) => a + b, 0);
    let entropyBits = 0;
    for (const q of base.tiers) {
      const p = q / tierSum;
      if (p > 0) entropyBits -= p * Math.log2(p);
    }
    const reuseSavingsPct = ((base.totalGross - base.uniqueEst) / base.totalGross) * 100;
    return {
      leafGrossUnits: Math.round(base.leafGross),
      leafScrapAdjustedUnits: r(base.leafAdj, 2),
      totalGrossNodes: Math.round(base.totalGross),
      totalScrapAdjustedNodes: r(base.totalAdj, 2),
      scrapOverheadUnits: r(scrapUnits, 2),
      uniquePartEstimate: Math.round(base.uniqueEst),
      partReuseSavingsPct: r(reuseSavingsPct, 3),
      effectiveRolledYieldPct: r(effectiveYieldPct, 4),
      tierDistributionEntropyBits: r(entropyBits, 4),
      adjustedUnitsByLevel: base.tiers,
      sensitivityPerExtraLevelUnits: r(depthSens, 2),
      sensitivityPerAssemblyUnits: r(plusAsm.totalAdj - base.totalAdj, 3),
      domainVerified: base.totalAdj >= base.totalGross && effectiveYieldPct > 0 && effectiveYieldPct <= 100 && base.uniqueEst <= base.totalGross
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
