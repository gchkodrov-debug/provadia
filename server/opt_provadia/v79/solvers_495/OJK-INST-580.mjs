// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-580 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: BOM_RELIABILITY_COPQ_REWORK_580
// Title: Software #580 — PROVADIA OneJobKitsDeterministic BOM Exploder v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-580",
  "safeSku": "OJK-INST-580",
  "title": "Software #580 — PROVADIA OneJobKitsDeterministic BOM Exploder v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 169,
  "domainAlgorithm": "BOM_RELIABILITY_COPQ_REWORK_580",
  "strata4": [
    "ROLLED THROUGHPUT YIELD",
    "REWORK & SCRAP COPQ",
    "PARTS-COUNT MTBF",
    "OJK-580 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "assemblies",
      "label": "Top-Level Assemblies",
      "def": 65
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
      "unit": "production units",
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
      "k": "defectPpmPerOp",
      "label": "Process defect rate per node",
      "def": 480,
      "min": 10,
      "max": 15000,
      "unit": "ppm",
      "integer": false
    },
    {
      "k": "reworkMinPerUnit",
      "label": "Mean rework time per defect",
      "def": 18,
      "min": 2,
      "max": 180,
      "unit": "min",
      "integer": false
    },
    {
      "k": "laborRateUsdH",
      "label": "Quality/rework labor rate",
      "def": 56,
      "min": 12,
      "max": 250,
      "unit": "USD/h",
      "integer": false
    },
    {
      "k": "scrapWriteoffUsd",
      "label": "Average scrapped part cost",
      "def": 64,
      "min": 2,
      "max": 5000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "nodeFitRate",
      "label": "Failure rate per node (per 1e9 h)",
      "def": 14,
      "min": 0.5,
      "max": 500,
      "unit": "FIT",
      "integer": false
    }
  ],
  "outputUnits": {
    "rolledThroughputYieldPct": "%",
    "totalCopqUsd": "USD",
    "estimatedMtbfHours": "h",
    "warrantyReserveUsd": "USD"
  },
  "exampleInputs": [
    {
      "assemblies": 65,
      "depthLevels": 4
    },
    {
      "assemblies": 88,
      "depthLevels": 3
    },
    {
      "assemblies": 46,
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
    const pDef = v.defectPpmPerOp / 1e6;
    const qualityModel = (qty, depth) => {
      let opsPerAsm = 0, partCount = 0;
      let mult = 1;
      for (let lv = 1; lv <= depth; lv++) {
        mult *= 2;
        opsPerAsm += mult * (1 + 0.15 * lv);
        partCount += mult;
      }
      const rty = Math.pow(1 - pDef, opsPerAsm);
      const firstPassGood = qty * rty;
      const defectEvents = qty * (1 - rty);
      const scrapEvents = defectEvents * (0.22 + 0.02 * depth);
      const reworkEvents = defectEvents - scrapEvents;
      const reworkHrs = (reworkEvents * v.reworkMinPerUnit) / 60;
      const reworkUsd = reworkHrs * v.laborRateUsdH;
      const scrapUsd = scrapEvents * v.scrapWriteoffUsd;
      const totalFit = partCount * v.nodeFitRate * (1 + 0.015 * Math.sqrt(qty));
      const mtbfH = 1e9 / Math.max(1e-6, totalFit);
      const annualFailProbPct = (1 - Math.exp(-8760 / mtbfH)) * 100;
      const warrantyReserveUsd = qty * (annualFailProbPct / 100) * v.scrapWriteoffUsd * 2.4;
      return { opsPerAsm, partCount, rtyPct: rty * 100, firstPassGood, defectEvents, reworkHrs, reworkUsd, scrapUsd, copqUsd: reworkUsd + scrapUsd, totalFit, mtbfH, annualFailProbPct, warrantyReserveUsd };
    };
    const q = qualityModel(v.assemblies, v.depthLevels);
    const qDep = v.depthLevels < 8 ? qualityModel(v.assemblies, v.depthLevels + 1).rtyPct - q.rtyPct : q.rtyPct - qualityModel(v.assemblies, v.depthLevels - 1).rtyPct;
    return {
      operationsPerAssembly: r(q.opsPerAsm, 1),
      rolledThroughputYieldPct: r(q.rtyPct, 4),
      firstPassGoodUnits: r(q.firstPassGood, 2),
      expectedDefectUnits: r(q.defectEvents, 3),
      reworkHoursRequired: r(q.reworkHrs, 3),
      reworkCostUsd: r(q.reworkUsd, 2),
      scrapWriteoffUsd: r(q.scrapUsd, 2),
      totalCopqUsd: r(q.copqUsd, 2),
      assemblyFitRate: r(q.totalFit, 2),
      estimatedMtbfHours: r(q.mtbfH, 0),
      warrantyReserveUsd: r(q.warrantyReserveUsd, 2),
      rtySensPctPerDepthLevel: r(qDep, 4),
      domainVerified: q.rtyPct > 0 && q.rtyPct <= 100 && q.mtbfH > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
