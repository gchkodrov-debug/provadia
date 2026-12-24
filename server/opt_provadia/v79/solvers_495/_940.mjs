// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #940 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: DISPATCH_940_DISTRICT_ROSTER_FATIGUE_MODEL
// Title: #940 — 238-Agent Shift Scheduler &Deterministic Task Dispatcher
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#940",
  "safeSku": "_940",
  "title": "#940 — 238-Agent Shift Scheduler &Deterministic Task Dispatcher",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 399,
  "domainAlgorithm": "DISPATCH_940_DISTRICT_ROSTER_FATIGUE_MODEL",
  "strata4": [
    "DISTRICT LOAD BALANCE",
    "FATIGUE & HANDOVER",
    "24/7 ROSTER COVERAGE",
    "DAILY CAPACITY SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "agentCount",
      "label": "Active W15 Agents",
      "def": 238
    },
    {
      "k": "shiftHours",
      "label": "Patrol Shift (hrs)",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "agentCount",
      "type": "number",
      "min": 13,
      "max": 5000,
      "unit": "active W15 agents",
      "integer": true
    },
    {
      "k": "shiftHours",
      "type": "number",
      "min": 2,
      "max": 16,
      "unit": "hrs per shift",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "districts",
      "label": "Operational districts",
      "def": 13,
      "min": 1,
      "max": 64,
      "unit": "",
      "integer": true
    },
    {
      "k": "tasksPerAgentHr",
      "label": "Nominal task dispatch rate",
      "def": 6.5,
      "min": 0.5,
      "max": 60,
      "unit": "tasks/hr",
      "integer": false
    },
    {
      "k": "handoverMin",
      "label": "Shift handover briefing time",
      "def": 18,
      "min": 0,
      "max": 60,
      "unit": "min",
      "integer": false
    },
    {
      "k": "reliefFactorPct",
      "label": "Reserve/break staffing buffer",
      "def": 12,
      "min": 0,
      "max": 35,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "grossShiftAgentHours": "agent-hrs",
    "fatigueEfficiencyPct": "%",
    "effectiveProductiveHrs": "agent-hrs",
    "meanDistrictDispatchWaitMin": "min"
  },
  "exampleInputs": [
    {
      "agentCount": 238,
      "shiftHours": 8
    },
    {
      "agentCount": 321,
      "shiftHours": 6.4
    },
    {
      "agentCount": 167,
      "shiftHours": 12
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
    const agents = v.agentCount, hrs = v.shiftHours, D = v.districts;
    const avgPerDistrict = agents / D;
    const peakDistrictAgents = Math.ceil(avgPerDistrict);
    const imbalanceRatio = peakDistrictAgents / avgPerDistrict;
    const netProductiveHrs = Math.max(0.25, hrs - v.handoverMin / 60);
    const fatigueFactor = Math.exp(-0.008 * Math.pow(Math.max(0, hrs - 6), 2));
    const totalGrossAgentHrs = agents * hrs;
    const effectiveTaskHours = agents * netProductiveHrs * fatigueFactor;
    const tasksPerShift = effectiveTaskHours * v.tasksPerAgentHr;
    const shiftsPerDay = 24 / hrs;
    const dailyTaskCapacity = tasksPerShift * shiftsPerDay;
    const full24x7RosterHeadcount = Math.ceil(agents * shiftsPerDay * (1 + v.reliefFactorPct / 100));
    const meanDistrictQueueMin = (60 / v.tasksPerAgentHr) / Math.max(1, avgPerDistrict);
    const effPlusHr = agents * Math.max(0.25, hrs + 1 - v.handoverMin / 60) * Math.exp(-0.008 * Math.pow(Math.max(0, hrs - 5), 2)) * v.tasksPerAgentHr;
    return {
      agentsPerDistrictAvg: r(avgPerDistrict, 3),
      peakDistrictAllocation: peakDistrictAgents,
      districtImbalanceRatio: r(imbalanceRatio, 4),
      grossShiftAgentHours: r(totalGrossAgentHrs, 1),
      fatigueEfficiencyPct: r(fatigueFactor * 100, 3),
      effectiveProductiveHrs: r(effectiveTaskHours, 2),
      tasksDispatchedPerShift: r(tasksPerShift, 1),
      dailyTaskThroughput: r(dailyTaskCapacity, 1),
      rosterFor24x7Coverage: full24x7RosterHeadcount,
      meanDistrictDispatchWaitMin: r(meanDistrictQueueMin, 3),
      shiftTaskDeltaPerExtraHr: r(effPlusHr - tasksPerShift, 1),
      domainVerified: effectiveTaskHours > 0 && dailyTaskCapacity > 0 && full24x7RosterHeadcount >= agents
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
