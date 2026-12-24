// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-34 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: PERF_PMU_TMA_IPC_PIPELINE_MODEL
// Title: F298-34 — File 298 Sovereign Linux Computer Tool #34 (Deterministic Calc)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-34",
  "safeSku": "F298-34",
  "title": "F298-34 — File 298 Sovereign Linux Computer Tool #34 (Deterministic Calc)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "PERF_PMU_TMA_IPC_PIPELINE_MODEL",
  "strata4": [
    "RETIRED IPC & CPI",
    "TMA BAD SPECULATION",
    "EXECUTION TIME & MIPS",
    "ENERGY & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "instructions",
      "label": "Retired Instructions (M)",
      "def": 4800
    },
    {
      "k": "cycles",
      "label": "CPU Cycles (M)",
      "def": 2200
    }
  ],
  "inputConstraints": [
    {
      "k": "instructions",
      "type": "number",
      "min": 1,
      "max": 1000000000,
      "unit": "M inst",
      "integer": false
    },
    {
      "k": "cycles",
      "type": "number",
      "min": 1,
      "max": 1000000000,
      "unit": "M cyc",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "cpuGhz",
      "label": "Effective core clock",
      "def": 3.4,
      "min": 0.5,
      "max": 6,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "issueWidth",
      "label": "Pipeline retire width",
      "def": 6,
      "min": 1,
      "max": 10,
      "unit": "wide",
      "integer": true
    },
    {
      "k": "branchMissPct",
      "label": "Branch misprediction rate",
      "def": 1.4,
      "min": 0.01,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "branchInstPct",
      "label": "Branch share of instructions",
      "def": 16,
      "min": 1,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "corePowerW",
      "label": "Active core power draw",
      "def": 18,
      "min": 1,
      "max": 200,
      "unit": "W",
      "integer": false
    }
  ],
  "outputUnits": {
    "executionTimeMs": "ms",
    "coreEnergyJoules": "J",
    "throughputMips": "MIPS"
  },
  "exampleInputs": [
    {
      "instructions": 4800,
      "cycles": 2200
    },
    {
      "instructions": 6480,
      "cycles": 1760
    },
    {
      "instructions": 3360,
      "cycles": 3300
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
    const evalPmu = (instM, cycM) => {
      const ipc = instM / cycM;
      const cpi = cycM / instM;
      const execMs = (cycM * 1e6) / (v.cpuGhz * 1e9) * 1000;
      const mips = ipc * v.cpuGhz * 1000;
      const slotUtilPct = (ipc / v.issueWidth) * 100;
      const mispredM = instM * (v.branchInstPct / 100) * (v.branchMissPct / 100);
      const badSpecCycM = mispredM * 15; // 15-cycle pipeline flush penalty
      const badSpecPct = (badSpecCycM / cycM) * 100;
      return { ipc, cpi, execMs, mips, slotUtilPct, badSpecCycM, badSpecPct };
    };
    const p = evalPmu(v.instructions, v.cycles);
    const pCyc = evalPmu(v.instructions, v.cycles * 1.1);
    const energyJ = v.corePowerW * (p.execMs / 1000);
    const instPerJouleM = v.instructions / Math.max(1e-9, energyJ);
    const cpiMinus20SpeedupMs = p.execMs * 0.2;
    return {
      instructionsPerCycle: r(p.ipc, 4),
      cyclesPerInstruction: r(p.cpi, 4),
      pipelineSlotUtilPct: r(p.slotUtilPct, 2),
      throughputMips: r(p.mips, 1),
      executionTimeMs: r(p.execMs, 3),
      badSpeculationCyclesM: r(p.badSpecCycM, 3),
      badSpeculationPct: r(p.badSpecPct, 3),
      coreEnergyJoules: r(energyJ, 4),
      mInstPerJoule: r(instPerJouleM, 2),
      msSavedAt20PctLowerCpi: r(cpiMinus20SpeedupMs, 3),
      dIpcPer10PctMoreCycles: r(pCyc.ipc - p.ipc, 4),
      domainVerified: p.ipc > 0 && p.cpi > 0 && p.execMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
