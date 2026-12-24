// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-29 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: PIPEWIRE_RT_AUDIO_QUANTUM_GRAPH
// Title: F298-29 — File 298 Sovereign Linux Computer Tool #29 (JSON Schema Verifier)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-29",
  "safeSku": "F298-29",
  "title": "F298-29 — File 298 Sovereign Linux Computer Tool #29 (JSON Schema Verifier)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "PIPEWIRE_RT_AUDIO_QUANTUM_GRAPH",
  "strata4": [
    "QUANTUM PERIOD & DUPLEX RT",
    "INTERRUPT & DMA RING SIZE",
    "DSP GRAPH CPU BUDGET",
    "XRUN HEADROOM & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "quantumSamples",
      "label": "Quantum Buffer Samples",
      "def": 256
    },
    {
      "k": "sampleRate",
      "label": "Sample Rate (Hz)",
      "def": 48000
    }
  ],
  "inputConstraints": [
    {
      "k": "quantumSamples",
      "type": "number",
      "min": 16,
      "max": 8192,
      "unit": "samples",
      "integer": true
    },
    {
      "k": "sampleRate",
      "type": "number",
      "min": 8000,
      "max": 384000,
      "unit": "Hz",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "channels",
      "label": "Audio channels per stream",
      "def": 2,
      "min": 1,
      "max": 64,
      "unit": "ch",
      "integer": true
    },
    {
      "k": "bitDepth",
      "label": "Sample width (16/24/32)",
      "def": 32,
      "min": 16,
      "max": 32,
      "unit": "bits",
      "integer": true
    },
    {
      "k": "graphNodes",
      "label": "Active PipeWire graph clients",
      "def": 6,
      "min": 1,
      "max": 64,
      "unit": "nodes",
      "integer": true
    },
    {
      "k": "cpuUsPerNode",
      "label": "DSP callback budget per node",
      "def": 45,
      "min": 5,
      "max": 1000,
      "unit": "us",
      "integer": false
    }
  ],
  "outputUnits": {
    "singleQuantumMs": "ms",
    "duplexRoundtripMs": "ms",
    "xrunHeadroomMs": "ms",
    "nyquistFreqHz": "Hz"
  },
  "exampleInputs": [
    {
      "quantumSamples": 256,
      "sampleRate": 48000
    },
    {
      "quantumSamples": 346,
      "sampleRate": 38400
    },
    {
      "quantumSamples": 179,
      "sampleRate": 72000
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
    const evalPw = (q, sr) => {
      const periodMs = (q / sr) * 1000;
      const roundtripMs = periodMs * 2 + 1.1; // duplex + ADC/DAC group delay
      const irqHz = sr / q;
      const nodeDmaBytes = q * v.channels * (v.bitDepth / 8);
      const dspBudgetMs = (v.graphNodes * v.cpuUsPerNode) / 1000;
      const cpuLoadPct = (dspBudgetMs / periodMs) * 100;
      const xrunHeadroomMs = periodMs - dspBudgetMs;
      return { periodMs, roundtripMs, irqHz, nodeDmaBytes, dspBudgetMs, cpuLoadPct, xrunHeadroomMs };
    };
    const p = evalPw(v.quantumSamples, v.sampleRate);
    const pPlus = evalPw(v.quantumSamples + 16, v.sampleRate);
    const pow2Quantum = 2 ** Math.round(Math.log2(v.quantumSamples));
    const graphBwMibSec = (v.sampleRate * v.channels * (v.bitDepth / 8) * v.graphNodes) / 1048576;
    const nyquistHz = v.sampleRate / 2;
    return {
      singleQuantumMs: r(p.periodMs, 4),
      duplexRoundtripMs: r(p.roundtripMs, 4),
      interruptsPerSec: r(p.irqHz, 2),
      nearestPow2Quantum: pow2Quantum,
      dmaBufferBytesPerNode: p.nodeDmaBytes,
      totalGraphRingBytes: p.nodeDmaBytes * v.graphNodes * 2,
      graphBandwidthMibSec: r(graphBwMibSec, 3),
      dspGraphCpuLoadPct: r(p.cpuLoadPct, 3),
      xrunHeadroomMs: r(p.xrunHeadroomMs, 4),
      nyquistFreqHz: nyquistHz,
      dRoundtripMsPer16Samples: r(pPlus.roundtripMs - p.roundtripMs, 5),
      domainVerified: p.periodMs > 0 && p.irqHz > 0 && p.nodeDmaBytes > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
