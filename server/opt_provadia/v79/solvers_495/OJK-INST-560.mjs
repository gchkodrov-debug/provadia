// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-560 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: BOM_CRITICAL_PATH_LEAD_TIME_560
// Title: Software #560 — PROVADIA OneJobKitsDeterministic BOM Exploder v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-560",
  "safeSku": "OJK-INST-560",
  "title": "Software #560 — PROVADIA OneJobKitsDeterministic BOM Exploder v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 89,
  "domainAlgorithm": "BOM_CRITICAL_PATH_LEAD_TIME_560",
  "strata4": [
    "QUEUEING CONGESTION",
    "CRITICAL PATH SCHEDULE",
    "CRASH COST & OTD CDF",
    "OJK-560 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "assemblies",
      "label": "Top-Level Assemblies",
      "def": 45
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
      "unit": "order batch units",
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
      "k": "baseLevelDays",
      "label": "Mean lead time per level",
      "def": 3.5,
      "min": 0.5,
      "max": 30,
      "unit": "days",
      "integer": false
    },
    {
      "k": "shopCapacityUnitsDay",
      "label": "Daily work-center capacity",
      "def": 120,
      "min": 5,
      "max": 5000,
      "unit": "units/day",
      "integer": false
    },
    {
      "k": "unitValueUsd",
      "label": "Completed assembly value",
      "def": 380,
      "min": 10,
      "max": 50000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "slaDays",
      "label": "Promised customer SLA",
      "def": 28,
      "min": 3,
      "max": 365,
      "unit": "days",
      "integer": false
    },
    {
      "k": "crashCostPerDayUsd",
      "label": "Expediting crash cost per day",
      "def": 950,
      "min": 50,
      "max": 20000,
      "unit": "USD/day",
      "integer": false
    }
  ],
  "outputUnits": {
    "criticalPathDays": "days",
    "onTimeDeliveryProbPct": "%",
    "wipInventoryValueUsd": "USD",
    "expeditingCrashCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "assemblies": 45,
      "depthLevels": 4
    },
    {
      "assemblies": 61,
      "depthLevels": 3
    },
    {
      "assemblies": 31,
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
    const erfApprox = (x) => {
      const s = x < 0 ? -1 : 1, ax = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * ax);
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
      return s * y;
    };
    const evalSched = (qty, depth) => {
      let critDays = 0, totalParallelSlack = 0, varSum = 0, queueSum = 0;
      for (let lv = 1; lv <= depth; lv++) {
        const load = qty * Math.pow(1.18, lv - 1);
        const proc = v.baseLevelDays * Math.pow(1.06, lv - 1);
        const qWait = (load / v.shopCapacityUnitsDay) * 0.45 * (1 + 0.1 * lv);
        const lvDur = proc + qWait;
        critDays += lvDur;
        queueSum += qWait;
        totalParallelSlack += lvDur * 0.18 * (lv > 1 ? 1 : 0);
        const sigma = 0.22 * lvDur;
        varSum += sigma * sigma;
      }
      const stdDays = Math.sqrt(varSum);
      const z = (v.slaDays - critDays) / Math.max(1e-6, stdDays);
      const otdProb = 0.5 * (1 + erfApprox(z / Math.SQRT2));
      const phiZ = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
      const expLateDays = stdDays * (phiZ - z * (1 - otdProb)) + 1e-4 * Math.exp(critDays / v.slaDays);
      const wipValueUsd = (qty / Math.max(1, v.slaDays)) * critDays * v.unitValueUsd * 0.62;
      return { critDays, stdDays, queueSum, totalParallelSlack, otdPct: otdProb * 100, expLateDays, crashUsd: expLateDays * v.crashCostPerDayUsd, wipValueUsd };
    };
    const sc = evalSched(v.assemblies, v.depthLevels);
    const scNext = evalSched(v.assemblies + 1, v.depthLevels);
    const scDep = v.depthLevels < 8 ? evalSched(v.assemblies, v.depthLevels + 1).critDays - sc.critDays : sc.critDays - evalSched(v.assemblies, v.depthLevels - 1).critDays;
    return {
      criticalPathDays: r(sc.critDays, 3),
      queueingDelayDays: r(sc.queueSum, 3),
      scheduleStdDevDays: r(sc.stdDays, 3),
      subassemblySlackDays: r(sc.totalParallelSlack, 3),
      onTimeDeliveryProbPct: r(sc.otdPct, 3),
      slaBufferOrDeficitDays: r(v.slaDays - sc.critDays, 3),
      expeditingCrashCostUsd: r(sc.crashUsd, 2),
      wipInventoryValueUsd: r(sc.wipValueUsd, 2),
      effectiveThroughputUnitsDay: r(v.assemblies / sc.critDays, 3),
      leadTimeSensDaysPerAssembly: r(scNext.critDays - sc.critDays, 5),
      leadTimeSensDaysPerLevel: r(scDep, 3),
      domainVerified: sc.critDays > 0 && sc.otdPct >= 0 && sc.otdPct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
