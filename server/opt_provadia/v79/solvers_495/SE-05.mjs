// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-05 | Lane: LANE_21_CYBER_MERKLE | Algorithm: EXACT_ERLANG_C_RECURSIVE_SLA_STAFFING
// Title: SE-05 — Sovereign Enterprise Operations Blade #05
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-05",
  "safeSku": "SE-05",
  "title": "SE-05 — Sovereign Enterprise Operations Blade #05",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "EXACT_ERLANG_C_RECURSIVE_SLA_STAFFING",
  "strata4": [
    "TRAFFIC ERLANGS A",
    "STABLE ERLANG-B/C REC",
    "80/20 SLA & WAIT DIST",
    "OPTIMAL HEADCOUNT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "callsPerHour",
      "label": "Inbound Tickets/Hr",
      "def": 64
    },
    {
      "k": "agents",
      "label": "Active Agents",
      "def": 14
    }
  ],
  "inputConstraints": [
    {
      "k": "callsPerHour",
      "type": "number",
      "min": 0.1,
      "max": 100000,
      "unit": "tickets/hr",
      "integer": false
    },
    {
      "k": "agents",
      "type": "number",
      "min": 1,
      "max": 5000,
      "unit": "agents",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "ahtMin",
      "label": "Average handle time",
      "def": 6.5,
      "min": 0.2,
      "max": 120,
      "unit": "min",
      "integer": false
    },
    {
      "k": "targetWaitSec",
      "label": "Service-level answer target",
      "def": 20,
      "min": 1,
      "max": 600,
      "unit": "s",
      "integer": false
    },
    {
      "k": "slaTargetPct",
      "label": "Target SLA compliance",
      "def": 80,
      "min": 50,
      "max": 99.9,
      "unit": "%",
      "integer": false
    },
    {
      "k": "agentHourlyUsd",
      "label": "Loaded hourly agent cost",
      "def": 32,
      "min": 5,
      "max": 300,
      "unit": "USD/hr",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedWaitSec": "s",
    "p95WaitSec": "s",
    "hourlyStaffingCostUsd": "USD/hr",
    "costPerHandledTicketUsd": "USD/ticket"
  },
  "exampleInputs": [
    {
      "callsPerHour": 64,
      "agents": 14
    },
    {
      "callsPerHour": 86.4,
      "agents": 11
    },
    {
      "callsPerHour": 44.8,
      "agents": 21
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
    const lamPerSec = v.callsPerHour / 3600;
    const ahtSec = v.ahtMin * 60;
    const trafficErlangs = lamPerSec * ahtSec;
    const c = v.agents;
    if (trafficErlangs >= c) {
      return { __invalid: 'unstable queue: traffic ' + trafficErlangs.toFixed(2) + ' Erlangs >= ' + c + ' agents' };
    }
    const erlangC = (servers, a) => {
      let invB = 1;
      for (let k = 1; k <= servers; k++) invB = 1 + (k / a) * invB;
      const B = 1 / invB;
      const rho = a / servers;
      return { pw: B / (1 - rho * (1 - B)), rho, B };
    };
    const evalAgents = (servers) => {
      const { pw, rho, B } = erlangC(servers, trafficErlangs);
      const avgWaitSec = (pw * ahtSec) / (servers - trafficErlangs);
      const slaProb = 1 - pw * Math.exp(-((servers - trafficErlangs) * v.targetWaitSec) / ahtSec);
      const p95WaitSec = pw > 0.05 ? (ahtSec / (servers - trafficErlangs)) * Math.log(pw / 0.05) : 0;
      const queueLen = lamPerSec * avgWaitSec;
      return { pw, rho, B, avgWaitSec, slaPct: slaProb * 100, p95WaitSec, queueLen };
    };
    const cur = evalAgents(c);
    const plus1 = evalAgents(c + 1);
    let optAgents = Math.max(1, Math.floor(trafficErlangs) + 1);
    while (optAgents < c + 500) {
      if (evalAgents(optAgents).slaPct >= v.slaTargetPct) break;
      optAgents++;
    }
    const hourlyPayrollUsd = c * v.agentHourlyUsd;
    const costPerTicketUsd = hourlyPayrollUsd / v.callsPerHour;
    const slaMarginPct = cur.slaPct - v.slaTargetPct;
    
    return {
      trafficIntensityErlangs: r(trafficErlangs, 4),
      agentOccupancyPct: r(cur.rho * 100, 2),
      erlangBBlockProbPct: r(cur.B * 100, 3),
      erlangCWaitProbPct: r(cur.pw * 100, 3),
      expectedWaitSec: r(cur.avgWaitSec, 2),
      p95WaitSec: r(cur.p95WaitSec, 2),
      expectedQueueTickets: r(cur.queueLen, 4),
      serviceLevelAchievedPct: r(cur.slaPct, 3),
      slaMarginPct: r(slaMarginPct, 3),
      minAgentsForTargetSla: optAgents,
      hourlyStaffingCostUsd: r(hourlyPayrollUsd, 2),
      costPerHandledTicketUsd: r(costPerTicketUsd, 3),
      deltaWaitSecPlus1Agent: r(plus1.avgWaitSec - cur.avgWaitSec, 3),
      domainVerified: cur.rho < 1 && cur.pw >= 0 && cur.pw <= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
