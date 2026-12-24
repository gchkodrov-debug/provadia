// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-08 | Lane: LANE_21_CYBER_MERKLE | Algorithm: ABSORBING_MARKOV_CHAIN_FUNDAMENTAL_PIPELINE
// Title: SE-08 — Sovereign Enterprise Operations Blade #08
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-08",
  "safeSku": "SE-08",
  "title": "SE-08 — Sovereign Enterprise Operations Blade #08",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "ABSORBING_MARKOV_CHAIN_FUNDAMENTAL_PIPELINE",
  "strata4": [
    "TRANSITION MATRIX Q,R",
    "FUNDAMENTAL N=(I-Q)^-1",
    "ABSORPTION PROB B=NR",
    "BINOMIAL FORECAST BAND"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "qualifiedUsd",
      "label": "Qualified Pipeline (USD)",
      "def": 850000
    },
    {
      "k": "stageWinProb",
      "label": "Stage Win Prob (0-1)",
      "def": 0.34
    }
  ],
  "inputConstraints": [
    {
      "k": "qualifiedUsd",
      "type": "number",
      "min": 1000,
      "max": 1000000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "stageWinProb",
      "type": "number",
      "min": 0.01,
      "max": 0.99,
      "unit": "probability",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "numStages",
      "label": "Active pipeline stages",
      "def": 4,
      "min": 2,
      "max": 8,
      "unit": "stages",
      "integer": true
    },
    {
      "k": "stageSlipProb",
      "label": "Stage stay/slip probability per step",
      "def": 0.14,
      "min": 0.01,
      "max": 0.45,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "avgDealSizeUsd",
      "label": "Mean opportunity ACV",
      "def": 42500,
      "min": 500,
      "max": 50000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "stepDurationDays",
      "label": "Mean review step duration",
      "def": 18,
      "min": 2,
      "max": 120,
      "unit": "days",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedClosedWonUsd": "USD",
    "p10ConservativeForecastUsd": "USD",
    "bookingVelocityUsdPerDay": "USD/day",
    "expectedCycleDays": "days"
  },
  "exampleInputs": [
    {
      "qualifiedUsd": 850000,
      "stageWinProb": 0.34
    },
    {
      "qualifiedUsd": 1147500,
      "stageWinProb": 0.272
    },
    {
      "qualifiedUsd": 595000,
      "stageWinProb": 0.51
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
    const solveAbsorbing = (pEnd) => {
      const n = v.numStages;
      const stay = Math.min(0.49, v.stageSlipProb);
      const adv = Math.min(1 - stay - 0.005, Math.max(0.01, Math.pow(pEnd, 1 / n) * (1 - stay)));
      const M = Array.from({ length: n }, (_, i) => {
        const row = Array(n + 3).fill(0);
        row[i] = 1 - stay;
        if (i < n - 1) row[i + 1] = -adv;
        row[n] = i === n - 1 ? adv : 0;
        row[n + 1] = Math.max(0, 1 - stay - adv);
        row[n + 2] = 1;
        return row;
      });
      for (let i = 0; i < n; i++) {
        let piv = i;
        for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[piv][i])) piv = k;
        [M[i], M[piv]] = [M[piv], M[i]];
        const diag = M[i][i] || 1e-12;
        for (let j = i; j < n + 3; j++) M[i][j] /= diag;
        for (let k = 0; k < n; k++) {
          if (k === i) continue;
          const f = M[k][i];
          for (let j = i; j < n + 3; j++) M[k][j] -= f * M[i][j];
        }
      }
      return { winProb: M[0][n], loseProb: M[0][n + 1], expSteps: M[0][n + 2], stageAdvanceProb: adv };
    };
    const cur = solveAbsorbing(v.stageWinProb);
    const epsP = solveAbsorbing(Math.min(0.995, v.stageWinProb + 0.01));
    const dealCount = Math.max(1, v.qualifiedUsd / v.avgDealSizeUsd);
    const expectedWonUsd = v.qualifiedUsd * cur.winProb;
    const expectedLostUsd = v.qualifiedUsd * cur.loseProb;
    const stdDevUsd = Math.sqrt(dealCount * cur.winProb * (1 - cur.winProb)) * v.avgDealSizeUsd;
    const p10ForecastUsd = Math.max(0, expectedWonUsd - 1.2816 * stdDevUsd);
    const p90ForecastUsd = Math.min(v.qualifiedUsd, expectedWonUsd + 1.2816 * stdDevUsd);
    const expectedCycleDays = cur.expSteps * v.stepDurationDays;
    const bookingVelocityUsdPerDay = expectedWonUsd / Math.max(1, expectedCycleDays);
    const requiredCoverageRatio = 1 / Math.max(0.01, cur.winProb);
    const dWonPer1PctProbUsd = (epsP.winProb - cur.winProb) * v.qualifiedUsd;
    
    return {
      markovWinProbabilityPct: r(cur.winProb * 100, 3),
      markovLossProbabilityPct: r(cur.loseProb * 100, 3),
      stageAdvanceProbPct: r(cur.stageAdvanceProb * 100, 3),
      expectedDwellSteps: r(cur.expSteps, 3),
      expectedCycleDays: r(expectedCycleDays, 2),
      estimatedOpportunities: r(dealCount, 2),
      expectedClosedWonUsd: r(expectedWonUsd, 2),
      expectedClosedLostUsd: r(expectedLostUsd, 2),
      forecastStdDevUsd: r(stdDevUsd, 2),
      p10ConservativeForecastUsd: r(p10ForecastUsd, 2),
      p90UpsideForecastUsd: r(p90ForecastUsd, 2),
      bookingVelocityUsdPerDay: r(bookingVelocityUsdPerDay, 2),
      requiredCoverageMultiple: r(requiredCoverageRatio, 3),
      dWonPer1PctWinProbUsd: r(dWonPer1PctProbUsd, 2),
      domainVerified: Math.abs(cur.winProb + cur.loseProb - 1) < 1e-6 && expectedWonUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
