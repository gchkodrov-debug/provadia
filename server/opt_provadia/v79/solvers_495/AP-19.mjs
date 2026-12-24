// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-19 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: AMDAHL_RENDER_FARM_DAG_SCHEDULER
// Title: AP-19 — Apex Studio Automation & Media Blade #19
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-19",
  "safeSku": "AP-19",
  "title": "AP-19 — Apex Studio Automation & Media Blade #19",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "AMDAHL_RENDER_FARM_DAG_SCHEDULER",
  "strata4": [
    "CHUNK WAVE BALANCING",
    "CRITICAL-PATH WALL TIME",
    "AMDAHL SPEEDUP + EFFICIENCY",
    "COMPUTE COST + MARGINAL NODE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "totalFrames",
      "label": "Total Render Frames",
      "def": 1200
    },
    {
      "k": "workerNodes",
      "label": "Active Worker Nodes",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "totalFrames",
      "type": "number",
      "min": 1,
      "max": 500000,
      "unit": "frames",
      "integer": true
    },
    {
      "k": "workerNodes",
      "type": "number",
      "min": 1,
      "max": 4096,
      "unit": "nodes",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "secPerFrame",
      "label": "Mean render time per frame",
      "def": 4.2,
      "min": 0.1,
      "max": 600,
      "unit": "s/frame",
      "integer": false
    },
    {
      "k": "serialMergeSec",
      "label": "DAG mux/verify serial tail time",
      "def": 45,
      "min": 0,
      "max": 3600,
      "unit": "s",
      "integer": false
    },
    {
      "k": "chunkSetupSec",
      "label": "Container/scene load per node",
      "def": 6,
      "min": 0.5,
      "max": 120,
      "unit": "s",
      "integer": false
    },
    {
      "k": "nodeUsdPerHour",
      "label": "Hourly rate per render worker",
      "def": 1.85,
      "min": 0.05,
      "max": 50,
      "unit": "USD/h",
      "integer": false
    }
  ],
  "outputUnits": {
    "wallClockMinutes": "min",
    "estimatedJobCostUsd": "USD",
    "totalNodeHours": "node-h"
  },
  "exampleInputs": [
    {
      "totalFrames": 1200,
      "workerNodes": 8
    },
    {
      "totalFrames": 1620,
      "workerNodes": 6
    },
    {
      "totalFrames": 840,
      "workerNodes": 12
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
    const frames = v.totalFrames, nodes = v.workerNodes;
    const framesPerWorker = Math.ceil(frames / nodes);
    const parallelWorkSec = frames * v.secPerFrame;
    const tailWaveSec = framesPerWorker * v.secPerFrame;
    const wallSec = v.serialMergeSec + v.chunkSetupSec + tailWaveSec;
    const singleNodeSec = v.serialMergeSec + v.chunkSetupSec + parallelWorkSec;
    const actualSpeedup = singleNodeSec / wallSec;
    const serialFrac = v.serialMergeSec / Math.max(1, singleNodeSec);
    const amdahlCap = 1 / (serialFrac + (1 - serialFrac) / nodes);
    const effectiveClusterEffPct = (actualSpeedup / nodes) * 100;
    const totalNodeHours = (nodes * wallSec) / 3600;
    const estCostUsd = totalNodeHours * v.nodeUsdPerHour;
    const wallWithPlus1Sec = v.serialMergeSec + v.chunkSetupSec + Math.ceil(frames / (nodes + 1)) * v.secPerFrame;
    const marginalNodeSavingsSec = wallSec - wallWithPlus1Sec;
    return {
      framesPerWorkerMax: framesPerWorker,
      wallClockMinutes: r(wallSec / 60, 3),
      singleNodeMinutes: r(singleNodeSec / 60, 2),
      parallelizablePct: r((1 - serialFrac) * 100, 4),
      actualSpeedupX: r(actualSpeedup, 3),
      amdahlCeilingX: r(amdahlCap, 3),
      clusterEfficiencyPct: r(effectiveClusterEffPct, 2),
      totalNodeHours: r(totalNodeHours, 4),
      estimatedJobCostUsd: r(estCostUsd, 3),
      marginalSavingsPlus1NodeSec: r(marginalNodeSavingsSec, 2),
      domainVerified: wallSec > 0 && actualSpeedup >= 1 && effectiveClusterEffPct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
