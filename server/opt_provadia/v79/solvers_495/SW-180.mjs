// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-180 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: ABSORBING_MARKOV_RETENTION_CLV_180
// Title: #180 — PROVADIA BUILT SOFTWARE #180 (SUITE #42 / SUITE-NWD3-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-180",
  "safeSku": "SW-180",
  "title": "#180 — PROVADIA BUILT SOFTWARE #180 (SUITE #42 / SUITE-NWD3-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "ABSORBING_MARKOV_RETENTION_CLV_180",
  "strata4": [
    "4-STATE TRANSITION Q",
    "FUNDAMENTAL N=(I-Q)^-1",
    "ABSORPTION QUARTERS",
    "LIABILITY LTV SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 450000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 9999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr contract",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWD3 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "quarterlyChurnBase",
      "label": "Baseline exit hazard",
      "def": 0.04,
      "min": 0.005,
      "max": 0.3,
      "unit": "prob/qtr",
      "integer": false
    },
    {
      "k": "expansionRatePct",
      "label": "Quarterly seat expansion rate",
      "def": 3.2,
      "min": 0.2,
      "max": 15,
      "unit": "%/qtr",
      "integer": false
    },
    {
      "k": "discountQuarterlyPct",
      "label": "Quarterly discount rate",
      "def": 2.2,
      "min": 0.2,
      "max": 10,
      "unit": "%/qtr",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedQuartersActive": "quarters",
    "legacyContractLiabilityUsd": "USD"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 450000,
      "perpetualUsd": 9999
    },
    {
      "annualSpendUsd": 607500,
      "perpetualUsd": 7999.2
    },
    {
      "annualSpendUsd": 315000,
      "perpetualUsd": 14998.5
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
    const qtrSpend = spend / 4, dq = v.discountQuarterlyPct / 100;
    
    const solveMarkov = (pRatio) => {
      // Transient states: 0=Active, 1=Expanding, 2=AtRisk; Absorbing state: 3=Exited-to-Sovereign
      const exitBoost = 0.16 * Math.exp(-18 * pRatio);
      const p01 = 0.08 + 0.015 * v.expansionRatePct;
      const p02 = 0.09 + 0.35 * v.quarterlyChurnBase;
      const p03 = Math.min(0.25, v.quarterlyChurnBase + exitBoost * 0.3);
      const p00 = Math.max(0.05, 1 - p01 - p02 - p03);
    
      const p10 = 0.14;
      const p12 = 0.05 + 0.25 * v.quarterlyChurnBase;
      const p13 = Math.min(0.2, v.quarterlyChurnBase * 0.6 + exitBoost * 0.2);
      const p11 = Math.max(0.05, 1 - p10 - p12 - p13);
    
      const p20 = 0.12;
      const p21 = 0.03;
      const p23 = Math.min(0.45, v.quarterlyChurnBase * 2.1 + exitBoost);
      const p22 = Math.max(0.05, 1 - p20 - p21 - p23);
    
      const ImQ = [
        [1 - p00, -p01, -p02],
        [-p10, 1 - p11, -p12],
        [-p20, -p21, 1 - p22]
      ];
      const aug = ImQ.map((row, i) => [...row, i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0]);
      for (let i = 0; i < 3; i++) {
        const pv = aug[i][i];
        if (Math.abs(pv) < 1e-12) return null;
        for (let j = 0; j < 6; j++) aug[i][j] /= pv;
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          if (rIdx === i) continue;
          const fac = aug[rIdx][i];
          for (let j = 0; j < 6; j++) aug[rIdx][j] -= fac * aug[i][j];
        }
      }
      const N = aug.map((row) => row.slice(3));
      const expQtrsActive = N[0][0] + N[0][1] + N[0][2];
      const expQtrsExpand = N[1][0] + N[1][1] + N[1][2];
      const pvMult = (1 - (1 + dq) ** -expQtrsActive) / dq;
      const legacyLiabilityUsd = qtrSpend * pvMult;
      return { N, expQtrsActive, expQtrsExpand, legacyLiabilityUsd, p03, p23 };
    };
    
    const baseRatio = deed / spend;
    const res = solveMarkov(baseRatio);
    if (!res) return { __invalid: 'Markov fundamental matrix singular' };
    const shifted = solveMarkov(baseRatio * 1.1);
    const dQtrsPer10PctDeed = shifted ? shifted.expQtrsActive - res.expQtrsActive : 0;
    const sovTenQtrCostUsd = deed + deed * 0.03 * 10;
    const netAvoidedLiabilityUsd = res.legacyLiabilityUsd - sovTenQtrCostUsd;
    
    return {
      expectedQuartersActive: r(res.expQtrsActive, 3),
      expectedQuartersFromExpand: r(res.expQtrsExpand, 3),
      fundMatrixN00: r(res.N[0][0], 4),
      fundMatrixN01: r(res.N[0][1], 4),
      fundMatrixN02: r(res.N[0][2], 4),
      activeExitHazardPct: r(res.p03 * 100, 3),
      atRiskExitHazardPct: r(res.p23 * 100, 3),
      legacyContractLiabilityUsd: r(res.legacyLiabilityUsd, 2),
      sovereignTenQuarterTcoUsd: r(sovTenQtrCostUsd, 2),
      netAvoidedLiabilityUsd: r(netAvoidedLiabilityUsd, 2),
      tenureSensPer10PctDeedQtrs: r(dQtrsPer10PctDeed, 4),
      domainVerified: res.expQtrsActive > 0 && res.legacyLiabilityUsd > deed && netAvoidedLiabilityUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
