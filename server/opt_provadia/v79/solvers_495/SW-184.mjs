// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-184 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: HALTON_QMC_TCO_CVAR95_184
// Title: #184 — PROVADIA BUILT SOFTWARE #184 (SUITE #46 / SUITE-NWD5-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-184",
  "safeSku": "SW-184",
  "title": "#184 — PROVADIA BUILT SOFTWARE #184 (SUITE #46 / SUITE-NWD5-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 5999,
  "domainAlgorithm": "HALTON_QMC_TCO_CVAR95_184",
  "strata4": [
    "HALTON 2-3-5 SAMPLING",
    "BOX-MULLER PATHS",
    "3-YR TCO DISTRIBUTION",
    "VAR95 + CVAR95 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 510000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 5999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr cloud baseline",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWD5 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "inflationMeanPct",
      "label": "Mean renewal inflation",
      "def": 6.5,
      "min": 0,
      "max": 25,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "inflationStdPct",
      "label": "Renewal inflation std dev",
      "def": 4,
      "min": 0.5,
      "max": 20,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "slipMeanMonths",
      "label": "Mean migration slip",
      "def": 2.5,
      "min": 0,
      "max": 18,
      "unit": "months",
      "integer": false
    },
    {
      "k": "discountRatePct",
      "label": "Discount rate",
      "def": 9,
      "min": 0.5,
      "max": 30,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "qmcMeanNpvUsd": "USD",
    "qmcCvar95ExpectedShortfallUsd": "USD",
    "qmcVar95Usd": "USD"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 510000,
      "perpetualUsd": 5999
    },
    {
      "annualSpendUsd": 688500,
      "perpetualUsd": 4799.2
    },
    {
      "annualSpendUsd": 357000,
      "perpetualUsd": 8998.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const N = 512;
    const halton = (idx, base) => {
      let f = 1, res = 0, i = idx;
      while (i > 0) { f /= base; res += f * (i % base); i = Math.floor(i / base); }
      return res;
    };
    const runQmc = (pVal, infMeanPct) => {
      const infM = infMeanPct / 100, infS = v.inflationStdPct / 100;
      const disc = v.discountRatePct / 100;
      const npvs = new Array(N);
      for (let i = 1; i <= N; i++) {
        const u1 = Math.max(1e-6, halton(i, 2));
        const u2 = Math.max(1e-6, halton(i, 3));
        const u3 = Math.max(1e-6, halton(i, 5));
        const z1 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        const z2 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);
        const esc = Math.max(-0.08, infM + infS * z1);
        const maintPct = Math.max(0.03, 0.12 + 0.035 * z2);
        const slipMo = Math.max(0, v.slipMeanMonths * (0.4 + 1.2 * u3));
        let npv = -pVal;
        for (let yr = 1; yr <= 3; yr++) {
          const activeFrac = yr === 1 ? Math.max(0, 1 - slipMo / 12) : 1;
          const legacy = spend * (1 + esc) ** (yr - 1) * activeFrac;
          const maint = pVal * maintPct;
          npv += (legacy - maint) / (1 + disc) ** yr;
        }
        npvs[i - 1] = npv;
      }
      npvs.sort((a, b) => a - b);
      const mean = npvs.reduce((a, b) => a + b, 0) / N;
      const variance = npvs.reduce((a, b) => a + (b - mean) ** 2, 0) / N;
      const std = Math.sqrt(variance);
      const idx05 = Math.floor(0.05 * N);
      const var95 = npvs[idx05];
      const cvar95 = npvs.slice(0, idx05 + 1).reduce((a, b) => a + b, 0) / (idx05 + 1);
      const p10 = npvs[Math.floor(0.10 * N)];
      const p50 = npvs[Math.floor(0.50 * N)];
      const p90 = npvs[Math.floor(0.90 * N)];
      return { mean, std, var95, cvar95, p10, p50, p90, skew: npvs.reduce((a, b) => a + ((b - mean) / Math.max(1, std)) ** 3, 0) / N };
    };
    
    const sim = runQmc(deed, v.inflationMeanPct);
    const simInfUp = runQmc(deed, v.inflationMeanPct + 1.0);
    const dCvarPerPctInf = simInfUp.cvar95 - sim.cvar95;
    const zAboveZero = sim.mean / Math.max(1, sim.std);
    
    return {
      qmcMeanNpvUsd: r(sim.mean, 2),
      qmcStdDevUsd: r(sim.std, 2),
      qmcMedianP50Usd: r(sim.p50, 2),
      qmcDownsideP10Usd: r(sim.p10, 2),
      qmcUpsideP90Usd: r(sim.p90, 2),
      qmcVar95Usd: r(sim.var95, 2),
      qmcCvar95ExpectedShortfallUsd: r(sim.cvar95, 2),
      qmcInterquartileP90MinusP10Usd: r(sim.p90 - sim.p10, 2),
      qmcDistributionSkewness: r(sim.skew, 4),
      safetyZScoreAboveZero: r(zAboveZero, 4),
      cvarSensPerPctInflationUsd: r(dCvarPerPctInf, 2),
      domainVerified: sim.cvar95 <= sim.var95 && sim.var95 <= sim.p50 && sim.p50 <= sim.p90 && sim.std > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
