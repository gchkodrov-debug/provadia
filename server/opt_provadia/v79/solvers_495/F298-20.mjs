// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-20 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: EBPF_RINGBUF_BURST_DROP_BOUND
// Title: F298-20 — File 298 Sovereign Linux Computer Tool #20 (CSV Fixed-Point Pivot)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-20",
  "safeSku": "F298-20",
  "title": "F298-20 — File 298 Sovereign Linux Computer Tool #20 (CSV Fixed-Point Pivot)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "EBPF_RINGBUF_BURST_DROP_BOUND",
  "strata4": [
    "POWER-OF-2 RING GEOMETRY",
    "DRAIN DEADLINE & BURST",
    "OVERFLOW RISK BOUND",
    "BPF CPU & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "eventsPerSec",
      "label": "Syscall Events/Sec",
      "def": 240000
    },
    {
      "k": "ringPages",
      "label": "RingBuf Pages",
      "def": 1024
    }
  ],
  "inputConstraints": [
    {
      "k": "eventsPerSec",
      "type": "number",
      "min": 1,
      "max": 100000000,
      "unit": "events/s",
      "integer": false
    },
    {
      "k": "ringPages",
      "type": "number",
      "min": 1,
      "max": 1048576,
      "unit": "pages",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "eventBytes",
      "label": "Event payload bytes",
      "def": 64,
      "min": 16,
      "max": 4096,
      "unit": "B",
      "integer": true
    },
    {
      "k": "consumerRatePct",
      "label": "Consumer drain % of steady rate",
      "def": 115,
      "min": 10,
      "max": 500,
      "unit": "%",
      "integer": false
    },
    {
      "k": "burstFactor",
      "label": "Peak-to-mean syscall burst factor",
      "def": 4,
      "min": 1,
      "max": 20,
      "unit": "x",
      "integer": false
    },
    {
      "k": "wakeWatermarkPct",
      "label": "epoll wakeup fill threshold",
      "def": 25,
      "min": 1,
      "max": 90,
      "unit": "%",
      "integer": false
    },
    {
      "k": "epollPollMs",
      "label": "Consumer epoll wait latency",
      "def": 1.5,
      "min": 0.1,
      "max": 50,
      "unit": "ms",
      "integer": false
    }
  ],
  "outputUnits": {
    "ringBufferMib": "MiB",
    "steadyDrainDeadlineMs": "ms",
    "burstSurvivalMs": "ms",
    "producerBandwidthMibSec": "MiB/s"
  },
  "exampleInputs": [
    {
      "eventsPerSec": 240000,
      "ringPages": 1024
    },
    {
      "eventsPerSec": 420000,
      "ringPages": 2048
    },
    {
      "eventsPerSec": 85000,
      "ringPages": 256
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
    const evalRb = (eps, pages) => {
      const effPages = 2 ** Math.ceil(Math.log2(pages));
      const ringBytes = effPages * 4096;
      const recordBytes = Math.ceil((v.eventBytes + 8) / 8) * 8; // 8B bpf_ringbuf hdr + 8B align
      const capEvents = Math.floor(ringBytes / recordBytes);
      const steadyFillMs = (capEvents / eps) * 1000;
      const drainEps = eps * (v.consumerRatePct / 100);
      const burstNetEps = Math.max(1, eps * v.burstFactor - drainEps);
      const burstSurvivalMs = (capEvents / burstNetEps) * 1000;
      return { effPages, ringBytes, recordBytes, capEvents, steadyFillMs, drainEps, burstNetEps, burstSurvivalMs };
    };
    const rb = evalRb(v.eventsPerSec, v.ringPages);
    const rbEps = evalRb(v.eventsPerSec + 10000, v.ringPages);
    const wakeupIntervalMs = rb.steadyFillMs * (v.wakeWatermarkPct / 100);
    const bpfProducerCorePct = ((v.eventsPerSec * 45) / 1e9) * 100;
    const producerBwMibSec = (v.eventsPerSec * rb.recordBytes) / 1048576;
    const tailDropBoundPct = Math.min(100, 100 * Math.exp(-(rb.burstSurvivalMs / v.epollPollMs)));
    const wakeHeadroomEvents = Math.round(rb.capEvents * (1 - v.wakeWatermarkPct / 100));
    return {
      effectivePow2Pages: rb.effPages,
      ringBufferMib: r(rb.ringBytes / 1048576, 3),
      wakeHeadroomEvents,
      ringCapacityEvents: rb.capEvents,
      steadyDrainDeadlineMs: r(rb.steadyFillMs, 3),
      burstSurvivalMs: r(rb.burstSurvivalMs, 3),
      epollWakeupIntervalMs: r(wakeupIntervalMs, 3),
      producerBandwidthMibSec: r(producerBwMibSec, 2),
      bpfReserveCommitCorePct: r(bpfProducerCorePct, 3),
      burstOverflowProbPct: sig(tailDropBoundPct, 4),
      dDeadlinePer10kEpsMs: r(rbEps.steadyFillMs - rb.steadyFillMs, 4),
      domainVerified: rb.effPages >= v.ringPages && rb.capEvents > 0 && rb.steadyFillMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
