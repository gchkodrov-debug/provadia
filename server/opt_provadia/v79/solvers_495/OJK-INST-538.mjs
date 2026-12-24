// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-538 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: ISO14644_3_PARTICLE_RECOVERY_ODE_538
// Title: Software #538 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-538",
  "safeSku": "OJK-INST-538",
  "title": "Software #538 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 129,
  "domainAlgorithm": "ISO14644_3_PARTICLE_RECOVERY_ODE_538",
  "strata4": [
    "MASS-BALANCE ODE SETUP",
    "EXACT DECAY & 100:1 TIME",
    "RK4 CROSS-VERIFICATION",
    "OJK-538 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roomVolM3",
      "label": "Cleanroom Volume (m3)",
      "def": 185
    },
    {
      "k": "targetAch",
      "label": "Air Changes/Hr (ACH)",
      "def": 35
    }
  ],
  "inputConstraints": [
    {
      "k": "roomVolM3",
      "type": "number",
      "min": 5,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "targetAch",
      "type": "number",
      "min": 5,
      "max": 800,
      "unit": "ACH",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "mixingEff",
      "label": "Ventilation mixing effectiveness",
      "def": 0.85,
      "min": 0.4,
      "max": 1,
      "unit": "factor",
      "integer": false
    },
    {
      "k": "genParticlesPerMin",
      "label": "Internal particle generation",
      "def": 18000000,
      "min": 10000,
      "max": 10000000000,
      "unit": "p/min",
      "integer": false
    },
    {
      "k": "supplyConcPpm3",
      "label": "HEPA supply residual conc",
      "def": 45,
      "min": 0,
      "max": 5000,
      "unit": "p/m3",
      "integer": false
    },
    {
      "k": "initialConcPpm3",
      "label": "Initial challenged conc",
      "def": 3500000,
      "min": 10000,
      "max": 1000000000,
      "unit": "p/m3",
      "integer": false
    },
    {
      "k": "targetConcPpm3",
      "label": "Target cleanroom limit",
      "def": 35200,
      "min": 10,
      "max": 10000000,
      "unit": "p/m3",
      "integer": false
    }
  ],
  "outputUnits": {
    "supplyFlowM3Min": "m3/min",
    "recovery100xMin": "min",
    "steadyStateConcPpm3": "p/m3",
    "particleHalfLifeMin": "min"
  },
  "exampleInputs": [
    {
      "roomVolM3": 185,
      "targetAch": 35
    },
    {
      "roomVolM3": 249.75,
      "targetAch": 28
    },
    {
      "roomVolM3": 129.5,
      "targetAch": 52.5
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
    const simDecay = (vol, ach) => {
      const qM3Min = (vol * ach) / 60;
      const kPerMin = (ach * v.mixingEff) / 60;
      const cSs = (v.genParticlesPerMin + qM3Min * v.supplyConcPpm3) / (qM3Min * v.mixingEff);
      const t100Min = Math.log(100) / kPerMin;
      const halfLifeMin = Math.LN2 / kPerMin;
      const purge999Min = Math.log(1000) / kPerMin;
      const effTarget = Math.max(v.targetConcPpm3, cSs * 1.15);
      const decayToTargetMin = Math.log(Math.max(1.01, (v.initialConcPpm3 - cSs) / (effTarget - cSs))) / kPerMin;
      let cRk = v.initialConcPpm3;
      const dt = 0.25;
      const dC = (c) => (v.genParticlesPerMin + qM3Min * v.supplyConcPpm3) / vol - kPerMin * c;
      for (let i = 0; i < 40; i++) {
        const k1 = dC(cRk);
        const k2 = dC(cRk + 0.5 * dt * k1);
        const k3 = dC(cRk + 0.5 * dt * k2);
        const k4 = dC(cRk + dt * k3);
        cRk += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      }
      const cExact10 = cSs + (v.initialConcPpm3 - cSs) * Math.exp(-kPerMin * 10);
      const rkResidualPpm3 = Math.abs(cRk - cExact10);
      const allowableGenRate = Math.max(0, qM3Min * v.mixingEff * v.targetConcPpm3 - qM3Min * v.supplyConcPpm3);
      const maxOccupancyEquiv = allowableGenRate / 1.5e6;
      return { qM3Min, kPerMin, cSs, t100Min, halfLifeMin, purge999Min, decayToTargetMin, cExact10, rkResidualPpm3, maxOccupancyEquiv };
    };
    const r0 = simDecay(v.roomVolM3, v.targetAch);
    const r1 = simDecay(v.roomVolM3, v.targetAch + 4);
    const dT100PerAch = (r1.t100Min - r0.t100Min) / 4;
    return {
      supplyFlowM3Min: r(r0.qM3Min, 2),
      effectiveDecayRatePerMin: r(r0.kPerMin, 4),
      steadyStateConcPpm3: r(r0.cSs, 1),
      recovery100xMin: r(r0.t100Min, 2),
      recovery1000xMin: r(r0.purge999Min, 2),
      particleHalfLifeMin: r(r0.halfLifeMin, 3),
      decayToTargetMin: r(r0.decayToTargetMin, 2),
      concAfter10MinPpm3: r(r0.cExact10, 1),
      rk4CrossCheckErrPpm3: r(r0.rkResidualPpm3, 4),
      maxOccupantsAtIsoLimit: r(r0.maxOccupancyEquiv, 2),
      dRecoveryMinPerAch: r(dT100PerAch, 4),
      domainVerified: r0.t100Min > 0 && r0.cSs < v.initialConcPpm3 && r0.rkResidualPpm3 < Math.max(50, r0.cExact10 * 0.01)
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
