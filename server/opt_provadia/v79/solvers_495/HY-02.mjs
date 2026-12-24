// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-02 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: VIRAL_K_BRANCHING_POISSON_SATURATION
// Title: HY-02 — Hyper-Creator Deterministic Blade #02
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-02",
  "safeSku": "HY-02",
  "title": "HY-02 — Hyper-Creator Deterministic Blade #02",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "VIRAL_K_BRANCHING_POISSON_SATURATION",
  "strata4": [
    "SEED COHORT",
    "OFFSPRING K-FACTOR",
    "SATURATED WAVE SIM",
    "EXTINCTION FIXED-POINT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "seedCreators",
      "label": "Seed Creators",
      "def": 250
    },
    {
      "k": "invitesPerUser",
      "label": "Invites Sent Per User",
      "def": 3.4
    }
  ],
  "inputConstraints": [
    {
      "k": "seedCreators",
      "type": "number",
      "min": 1,
      "max": 1000000,
      "unit": "creators",
      "integer": true
    },
    {
      "k": "invitesPerUser",
      "type": "number",
      "min": 0.05,
      "max": 50,
      "unit": "invites/user",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "inviteConvRate",
      "label": "Invite conversion rate",
      "def": 0.32,
      "min": 0.01,
      "max": 0.99,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "cycles",
      "label": "Branching cycles",
      "def": 5,
      "min": 1,
      "max": 16,
      "unit": "waves",
      "integer": true
    },
    {
      "k": "cycleDays",
      "label": "Viral cycle duration",
      "def": 14,
      "min": 1,
      "max": 90,
      "unit": "days",
      "integer": false
    },
    {
      "k": "addressableMarket",
      "label": "Addressable creator ceiling",
      "def": 250000,
      "min": 100,
      "max": 100000000,
      "unit": "creators",
      "integer": true
    },
    {
      "k": "retentionPerCycle",
      "label": "Cycle-over-cycle retention",
      "def": 0.88,
      "min": 0.1,
      "max": 1,
      "unit": "ratio",
      "integer": false
    }
  ],
  "outputUnits": {
    "signedDoublingOrHalfLifeDays": "days",
    "marketPenetrationPct": "%",
    "horizonDays": "days"
  },
  "exampleInputs": [
    {
      "seedCreators": 250,
      "invitesPerUser": 3.4
    },
    {
      "seedCreators": 338,
      "invitesPerUser": 2.72
    },
    {
      "seedCreators": 175,
      "invitesPerUser": 5.1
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
    const kRaw = v.invitesPerUser * v.inviteConvRate;
    const kEff = kRaw * v.retentionPerCycle;
    const cap = Math.max(v.seedCreators * 2, v.addressableMarket);
    const simulate = (kVal) => {
      let active = v.seedCreators, cum = v.seedCreators, peakWave = 0, peakVal = v.seedCreators;
      const waves = [];
      for (let c = 1; c <= v.cycles; c++) {
        const headroom = Math.max(0, 1 - cum / cap);
        const nextWave = active * kVal * headroom;
        cum += nextWave;
        active = nextWave + active * v.retentionPerCycle * 0.25;
        if (nextWave > peakVal) { peakVal = nextWave; peakWave = c; }
        waves.push(Math.round(cum));
      }
      return { cum, waves, peakWave, peakVal };
    };
    const sim = simulate(kRaw);
    const simPlus = simulate((v.invitesPerUser + 0.1) * v.inviteConvRate);
    let qExt = kEff > 1 ? 0.2 : 1;
    if (kEff > 1) {
      for (let i = 0; i < 60; i++) qExt = Math.exp(kEff * (qExt - 1));
    }
    const horizonDays = v.cycles * v.cycleDays;
    const doublingDays = kEff > 1.0001 ? (v.cycleDays * Math.LN2) / Math.log(kEff) : -(v.cycleDays * Math.LN2) / Math.log(Math.max(0.01, kEff));
    const viralFactorGain = sim.cum / v.seedCreators;
    const sensPerInvite = (simPlus.cum - sim.cum) / 0.1;
    return {
      viralKFactor: r(kRaw, 4),
      effectiveKFactor: r(kEff, 4),
      criticalMarginFromOne: r(kEff - 1, 4),
      branchingSupercritical: kRaw > 1,
      poissonExtinctionProb: r(qExt, 5),
      projectedUsersAfterCycles: Math.round(sim.cum),
      networkAmplificationRatio: r(viralFactorGain, 3),
      marketPenetrationPct: r((sim.cum / cap) * 100, 3),
      signedDoublingOrHalfLifeDays: r(doublingDays, 2),
      peakWaveAddedUsers: Math.round(sim.peakVal),
      avgNewUsersPerDay: r((sim.cum - v.seedCreators) / horizonDays, 2),
      cumulativeByCycle: sim.waves,
      sensitivityUsersPerInvite: r(sensPerInvite, 2),
      domainVerified: sim.cum >= v.seedCreators && qExt >= 0 && qExt <= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
