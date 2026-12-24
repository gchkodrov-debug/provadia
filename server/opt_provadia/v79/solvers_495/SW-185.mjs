// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-185 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: QUADRATIC_FUNDING_CLR_GOVERNANCE_185
// Title: #185 — PROVADIA BUILT SOFTWARE #185 (SUITE #47 / SUITE-W3D5-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-185",
  "safeSku": "SW-185",
  "title": "#185 — PROVADIA BUILT SOFTWARE #185 (SUITE #47 / SUITE-W3D5-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 6999,
  "domainAlgorithm": "QUADRATIC_FUNDING_CLR_GOVERNANCE_185",
  "strata4": [
    "CLR CONTRIBUTION PROFILE",
    "MATCHING POOL SCALING",
    "QV PLUTOCRACY DAMPING",
    "FLASH-LOAN ATTACK COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 37000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 14250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD DAO matching treasury",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD whale / lead grant stake",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "smallDonorsCount",
      "label": "Grassroots contributor count",
      "def": 40,
      "min": 5,
      "max": 5000,
      "unit": "wallets",
      "integer": true
    },
    {
      "k": "quorumPct",
      "label": "Governance quorum requirement",
      "def": 15,
      "min": 1,
      "max": 67,
      "unit": "%",
      "integer": false
    },
    {
      "k": "borrowRateBps",
      "label": "Governance token borrow fee",
      "def": 9,
      "min": 1,
      "max": 200,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "effectiveClrGrantUsd": "USD",
    "whaleQuadraticPowerPct": "%",
    "govAttackBorrowCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 37000000,
      "swapInputUsd": 14250
    },
    {
      "poolLiquidityUsd": 49950000,
      "swapInputUsd": 11400
    },
    {
      "poolLiquidityUsd": 25900000,
      "swapInputUsd": 21375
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
    const whale = v.swapInputUsd;
    const smallAmt = Math.max(10, Math.sqrt(v.poolLiquidityUsd) * 0.25);
    const contribs = [whale];
    for (let i = 0; i < v.smallDonorsCount; i++) contribs.push(smallAmt * (0.7 + 0.6 * (i / v.smallDonorsCount)));
    const sumDirect = contribs.reduce((s, c) => s + c, 0);
    const sumSqrt = contribs.reduce((s, c) => s + Math.sqrt(c), 0);
    const rawClrMatch = sumSqrt * sumSqrt - sumDirect;
    const matchBudget = v.poolLiquidityUsd * 0.008;
    const scaleAlpha = Math.min(1, matchBudget / Math.max(1, rawClrMatch));
    const actualMatchUsd = rawClrMatch * scaleAlpha;
    const whaleLinearSharePct = (whale / sumDirect) * 100;
    const whaleQvSharePct = (Math.sqrt(whale) / sumSqrt) * 100;
    const plutocracyReductionX = whaleLinearSharePct / Math.max(1e-6, whaleQvSharePct);
    const quorumUsd = v.poolLiquidityUsd * (v.quorumPct / 100);
    const attackBorrowCostUsd = quorumUsd * (v.borrowRateBps / 10000) + 0.02 * whale;
    const treasuryAtRiskRatio = v.poolLiquidityUsd / Math.max(1, attackBorrowCostUsd);
    const whalePlus = whale * 1.05;
    const clrPlus = Math.pow(sumSqrt - Math.sqrt(whale) + Math.sqrt(whalePlus), 2) - (sumDirect + whale * 0.05);
    const marginalMatchRatio = ((clrPlus - rawClrMatch) * scaleAlpha) / (whale * 0.05);
    return {
      directContributionsUsd: r(sumDirect, 2),
      rawClrMatchDemandUsd: r(rawClrMatch, 2),
      matchingScaleFactor: r(scaleAlpha, 6),
      effectiveClrGrantUsd: r(actualMatchUsd, 2),
      whaleLinearPowerPct: r(whaleLinearSharePct, 4),
      whaleQuadraticPowerPct: r(whaleQvSharePct, 4),
      plutocracyDampingMult: r(plutocracyReductionX, 4),
      quorumCapitalReqUsd: r(quorumUsd, 2),
      govAttackBorrowCostUsd: r(attackBorrowCostUsd, 2),
      treasuryRiskMultiple: r(treasuryAtRiskRatio, 3),
      marginalMatchPerUsd: r(marginalMatchRatio, 5),
      domainVerified: actualMatchUsd > 0 && whaleQvSharePct < whaleLinearSharePct
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
