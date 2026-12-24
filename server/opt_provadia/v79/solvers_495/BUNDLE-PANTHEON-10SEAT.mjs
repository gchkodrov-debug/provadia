// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-PANTHEON-10SEAT | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: PANTHEON_10SEAT_TCO_NPV_BROOKS_SOLVER
// Title: Pantheon 10-Seat Studio Perpetual Enterprise License
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-PANTHEON-10SEAT",
  "safeSku": "BUNDLE-PANTHEON-10SEAT",
  "title": "Pantheon 10-Seat Studio Perpetual Enterprise License",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "SUPER_SUITE_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 7500,
  "domainAlgorithm": "PANTHEON_10SEAT_TCO_NPV_BROOKS_SOLVER",
  "strata4": [
    "LICENSE PACK SIZING",
    "BROOKS TEAM OVERHEAD",
    "SAAS VS PERPETUAL NPV",
    "PAYBACK & ROI SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 600
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "studio projects/quarter",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 1,
      "max": 100,
      "unit": "licensed studio seats",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "packPriceUsd",
      "label": "10-seat perpetual pack price",
      "def": 7500,
      "min": 1000,
      "max": 100000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "annualMaintPct",
      "label": "Annual maintenance fee %",
      "def": 15,
      "min": 0,
      "max": 35,
      "unit": "%",
      "integer": false
    },
    {
      "k": "saasSeatMonthlyUsd",
      "label": "Comparable SaaS seat price",
      "def": 149,
      "min": 20,
      "max": 1000,
      "unit": "USD/seat/mo",
      "integer": false
    },
    {
      "k": "discountRatePct",
      "label": "Annual discount rate",
      "def": 8,
      "min": 1,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "horizonYears",
      "label": "NPV horizon",
      "def": 5,
      "min": 1,
      "max": 10,
      "unit": "years",
      "integer": true
    }
  ],
  "outputUnits": {
    "netNpvSavingsUsd": "USD",
    "paybackMonths": "months",
    "coordinationLossPct": "%",
    "hoursAvailablePerProject": "hrs/project",
    "year1CostPerProjectUsd": "USD/project"
  },
  "exampleInputs": [
    {
      "workloadUnits": 600,
      "scaleMultiplier": 8
    },
    {
      "workloadUnits": 810,
      "scaleMultiplier": 6
    },
    {
      "workloadUnits": 420,
      "scaleMultiplier": 12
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
    const projQtr = v.workloadUnits;
    const seats = v.scaleMultiplier;
    const packsNeeded = Math.ceil(seats / 10);
    const capexUsd = packsNeeded * v.packPriceUsd;
    const annualMaintUsd = capexUsd * (v.annualMaintPct / 100);
    const annualSaasUsd = seats * v.saasSeatMonthlyUsd * 12;
    const rRate = v.discountRatePct / 100;
    let pvPerp = capexUsd, pvSaas = 0;
    for (let yr = 1; yr <= v.horizonYears; yr++) {
      const df = Math.pow(1 + rRate, yr);
      pvPerp += annualMaintUsd / df;
      pvSaas += annualSaasUsd / df;
    }
    const npvSavingsUsd = pvSaas - pvPerp;
    const monthlyNetSave = (annualSaasUsd - annualMaintUsd) / 12;
    const paybackMonths = monthlyNetSave > 0 ? capexUsd / monthlyNetSave : 9999;
    const brooksEdges = (seats * (seats - 1)) / 2;
    const syncOverheadPct = Math.min(48, 0.35 * Math.sqrt(brooksEdges) * 3.1);
    const netProductiveHrsQtr = seats * 480 * (1 - syncOverheadPct / 100);
    const hrsPerProject = netProductiveHrsQtr / projQtr;
    const costPerProjectYr1 = (capexUsd + annualMaintUsd) / (projQtr * 4);
    const costPerProjectPlus10 = (capexUsd + annualMaintUsd) / ((projQtr + 10) * 4);
    return {
      seatPackUtilizationPct: r((seats / (packsNeeded * 10)) * 100, 2),
      annualSaasBaselineUsd: r(annualSaasUsd, 2),
      perpetualNpvUsd: r(pvPerp, 2),
      saasNpvUsd: r(pvSaas, 2),
      netNpvSavingsUsd: r(npvSavingsUsd, 2),
      paybackMonths: r(paybackMonths, 2),
      brooksCommChannels: brooksEdges,
      coordinationLossPct: r(syncOverheadPct, 3),
      hoursAvailablePerProject: r(hrsPerProject, 3),
      year1CostPerProjectUsd: r(costPerProjectYr1, 3),
      marginalCostDelta10ProjUsd: r(costPerProjectPlus10 - costPerProjectYr1, 4),
      domainVerified: packsNeeded >= 1 && hrsPerProject > 0 && pvSaas > 0 && pvPerp > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
