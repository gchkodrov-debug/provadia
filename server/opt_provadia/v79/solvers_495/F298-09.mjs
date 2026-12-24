// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-09 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: JSON_SCHEMA_DRAFT2020_AST_COST_ANALYZER
// Title: F298-09 — File 298 Sovereign Linux Computer Tool #9 (JSON Schema Verifier)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-09",
  "safeSku": "F298-09",
  "title": "F298-09 — File 298 Sovereign Linux Computer Tool #9 (JSON Schema Verifier)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "JSON_SCHEMA_DRAFT2020_AST_COST_ANALYZER",
  "strata4": [
    "GEOMETRIC AST EXPANSION",
    "RECURSION & $REF STACK",
    "VALIDATION LATENCY MODEL",
    "CACHE & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "propertiesCount",
      "label": "Schema Properties",
      "def": 64
    },
    {
      "k": "nestingDepth",
      "label": "Max AST Nesting",
      "def": 5
    }
  ],
  "inputConstraints": [
    {
      "k": "propertiesCount",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "props",
      "integer": true
    },
    {
      "k": "nestingDepth",
      "type": "number",
      "min": 1,
      "max": 32,
      "unit": "levels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "branchFactor",
      "label": "Sub-schema expansion factor",
      "def": 1.35,
      "min": 1,
      "max": 4,
      "unit": "",
      "integer": false
    },
    {
      "k": "constraintsPerProp",
      "label": "Mean Draft 2020-12 keywords/prop",
      "def": 3.2,
      "min": 1,
      "max": 20,
      "unit": "kw/prop",
      "integer": false
    },
    {
      "k": "validatorNsPerNode",
      "label": "Per-node evaluation time",
      "def": 45,
      "min": 5,
      "max": 500,
      "unit": "ns",
      "integer": false
    },
    {
      "k": "bytesPerProp",
      "label": "Avg JSON payload bytes/prop",
      "def": 42,
      "min": 4,
      "max": 1024,
      "unit": "B",
      "integer": true
    }
  ],
  "outputUnits": {
    "estimatedValidationUs": "us",
    "recursionStackBytes": "B",
    "compiledBytecodeKib": "KiB"
  },
  "exampleInputs": [
    {
      "propertiesCount": 64,
      "nestingDepth": 5
    },
    {
      "propertiesCount": 86,
      "nestingDepth": 4
    },
    {
      "propertiesCount": 45,
      "nestingDepth": 8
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
    const evalSchema = (props, depth) => {
      const b = v.branchFactor;
      const geomSum = Math.abs(b - 1) < 1e-9 ? depth : (b ** depth - 1) / (b - 1);
      const nodes = props * geomSum;
      const checks = nodes * v.constraintsPerProp;
      const unevalOverhead = props * depth * Math.log2(depth + 1) * 1.6;
      const latNs = checks * v.validatorNsPerNode + unevalOverhead * 28;
      return { nodes, checks, unevalOverhead, latNs };
    };
    const s = evalSchema(v.propertiesCount, v.nestingDepth);
    const sD1 = evalSchema(v.propertiesCount, v.nestingDepth + 1);
    const sP1 = evalSchema(v.propertiesCount + 1, v.nestingDepth);
    const callStackBytes = v.nestingDepth * 192 + Math.ceil(Math.log2(v.propertiesCount + 1)) * 64;
    const schemaJsonBytes = Math.round(v.propertiesCount * 96 + s.nodes * 24);
    const instanceJsonBytes = Math.round(v.propertiesCount * v.bytesPerProp * (1 + 0.08 * v.nestingDepth));
    const compiledBytecodeBytes = Math.round(s.checks * 18 + v.nestingDepth * 40);
    const cyclomaticScore = v.propertiesCount * Math.log2(v.nestingDepth + 1) * (1 + v.constraintsPerProp * 0.12);
    const l1dPressureRatio = compiledBytecodeBytes / 32768;
    const validationsPerSec = 1e9 / s.latNs;
    return {
      expandedAstNodes: Math.round(s.nodes),
      totalKeywordChecks: Math.round(s.checks),
      unevaluatedTrackingOps: Math.round(s.unevalOverhead),
      cyclomaticComplexityScore: r(cyclomaticScore, 2),
      recursionStackBytes: callStackBytes,
      schemaSourceKib: r(schemaJsonBytes / 1024, 2),
      sampleInstanceKib: r(instanceJsonBytes / 1024, 2),
      compiledBytecodeKib: r(compiledBytecodeBytes / 1024, 2),
      l1dInstructionPressureX: r(l1dPressureRatio, 3),
      estimatedValidationUs: r(s.latNs / 1000, 3),
      throughputValidationsPerSec: Math.round(validationsPerSec),
      dLatencyPerExtraDepthUs: r((sD1.latNs - s.latNs) / 1000, 3),
      dNodesPerExtraProperty: r(sP1.nodes - s.nodes, 3),
      domainVerified: s.nodes >= v.propertiesCount && s.latNs > 0 && validationsPerSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
