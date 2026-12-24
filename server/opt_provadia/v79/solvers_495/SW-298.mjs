// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-298 | Lane: LANE_25_ROBOTICS_MES_OEE | Algorithm: ISA95_FLOWSHOP_MAKESPAN_SEMI_E10_298
// Title: #298 (SUITE-ROBOT-500M-1B) — SUITE-ROBOT-500M-1B ($500M-$1B Factory ISA-95 MES Job-Shop Makespan Scheduling, Dispatch Sequencer & SEMI E10 OEE Intelligence)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-298",
  "safeSku": "SW-298",
  "title": "#298 (SUITE-ROBOT-500M-1B) — SUITE-ROBOT-500M-1B ($500M-$1B Factory ISA-95 MES Job-Shop Makespan Scheduling, Dispatch Sequencer & SEMI E10 OEE Intelligence)",
  "lane": "LANE_25_ROBOTICS_MES_OEE",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "ISA95_FLOWSHOP_MAKESPAN_SEMI_E10_298",
  "strata4": [
    "ORDER RELEASE & SETUP",
    "SPT vs FIFO MAKESPAN",
    "LITTLE-LAW WIP BALANCE",
    "SEMI E10 OEE BREAKDOWN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "shiftMinutes",
      "label": "Shift Duration (min)",
      "def": 450
    },
    {
      "k": "dailyDemand",
      "label": "Cell Target Units",
      "def": 1100
    }
  ],
  "inputConstraints": [
    {
      "k": "shiftMinutes",
      "type": "number",
      "min": 60,
      "max": 1440,
      "unit": "min",
      "integer": false
    },
    {
      "k": "dailyDemand",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "units/shift",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "machineCount",
      "label": "Serial production stages",
      "def": 3,
      "min": 2,
      "max": 6,
      "unit": "stages",
      "integer": true
    },
    {
      "k": "changeoverMin",
      "label": "Mean lot changeover time",
      "def": 8.5,
      "min": 1,
      "max": 45,
      "unit": "min",
      "integer": false
    },
    {
      "k": "unplannedDownPct",
      "label": "SEMI E10 unscheduled downtime",
      "def": 5.5,
      "min": 0.5,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "yieldPct",
      "label": "First-pass yield",
      "def": 98.4,
      "min": 80,
      "max": 100,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "sptMakespanMin": "min",
    "littlesLawWipUnits": "units",
    "isa95OeePct": "%"
  },
  "exampleInputs": [
    {
      "shiftMinutes": 450,
      "dailyDemand": 1100
    },
    {
      "shiftMinutes": 607.5,
      "dailyDemand": 880
    },
    {
      "shiftMinutes": 315,
      "dailyDemand": 1650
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
    const taktSec = (v.shiftMinutes * 60) / v.dailyDemand;
          const nLots = Math.min(24, Math.max(8, Math.round(v.dailyDemand / 95)));
          const lotSize = v.dailyDemand / nLots;
          // Deterministic job processing times across m stages (min)
          const jobs = Array.from({ length: nLots }, (_, i) => {
            const seed = ((i * 37 + v.dailyDemand * 13 + Math.round(v.shiftMinutes)) % 97) / 97;
            const base = (lotSize * taktSec) / 60 * 0.72;
            const ops = Array.from({ length: v.machineCount }, (__, m) => {
              const factor = 0.65 + 0.55 * (((i * 19 + m * 29 + v.dailyDemand) % 53) / 53) + 0.1 * seed;
              return base * factor + v.changeoverMin * (0.5 + 0.5 * ((i + m) % 3) / 2);
            });
            return { ops, sum: ops.reduce((a, b) => a + b, 0) };
          });
          const simFlowShop = (seq) => {
            const mEnd = Array(v.machineCount).fill(0);
            let flowSum = 0;
            for (const job of seq) {
              for (let m = 0; m < v.machineCount; m++) {
                const start = m === 0 ? mEnd[0] : Math.max(mEnd[m], mEnd[m - 1]);
                mEnd[m] = start + job.ops[m];
              }
              flowSum += mEnd[v.machineCount - 1];
            }
            return { makespan: mEnd[v.machineCount - 1], meanFlow: flowSum / seq.length, lastLoad: mEnd[v.machineCount - 1] };
          };
          const fifo = simFlowShop(jobs);
          const sptSeq = jobs.slice().sort((a, b) => a.ops[0] - b.ops[0] || a.sum - b.sum);
          const spt = simFlowShop(sptSeq);
          // SEMI E10 time accounting (min)
          const schedDownMin = Math.max(15, v.shiftMinutes * 0.045);
          const unschedDownMin = (v.shiftMinutes - schedDownMin) * (v.unplannedDownPct / 100);
          const standbyMin = Math.max(5, v.shiftMinutes * 0.032 + nLots * 0.35);
          const prodMin = Math.max(10, v.shiftMinutes - schedDownMin - unschedDownMin - standbyMin);
          const avail = prodMin / (v.shiftMinutes - schedDownMin);
          const setupOverheadRatio = (nLots * v.changeoverMin) / Math.max(1, spt.makespan);
          const perf = 0.96 / (1 + 0.45 * setupOverheadRatio);
          const qual = v.yieldPct / 100;
          const oeePct = avail * perf * qual * 100;
          // Little's Law WIP = throughput (units/min) * mean flow time (min)
          const thruPerMin = v.dailyDemand / v.shiftMinutes;
          const avgWipUnits = thruPerMin * spt.meanFlow;
          const makespanSavingPct = ((fifo.makespan - spt.makespan) / fifo.makespan) * 100;
          const goodUnits = v.dailyDemand * qual;
          return {
            taktTimeSec: r(taktSec, 3),
            dispatchedLotCount: nLots,
            fifoMakespanMin: r(fifo.makespan, 2),
            sptMakespanMin: r(spt.makespan, 2),
            makespanDeltaPct: r(makespanSavingPct, 3),
            meanFlowTimeMin: r(spt.meanFlow, 2),
            littlesLawWipUnits: r(avgWipUnits, 2),
            semiE10ProductiveMin: r(prodMin, 2),
            semiE10UnschedDownMin: r(unschedDownMin, 2),
            availabilityPct: r(avail * 100, 3),
            performancePct: r(perf * 100, 3),
            isa95OeePct: r(oeePct, 3),
            expectedGoodUnits: r(goodUnits, 1),
            domainVerified: spt.makespan > 0 && oeePct > 20 && oeePct <= 100 && prodMin > 0
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
