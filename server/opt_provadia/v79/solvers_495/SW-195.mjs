// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-195 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: ETHENA_DELTA_NEUTRAL_FUNDING_VAULT_195
// Title: #195 — PROVADIA BUILT SOFTWARE #195 (SUITE #57 / SUITE-W3H1-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-195",
  "safeSku": "SW-195",
  "title": "#195 — PROVADIA BUILT SOFTWARE #195 (SUITE #57 / SUITE-W3H1-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 17999,
  "domainAlgorithm": "ETHENA_DELTA_NEUTRAL_FUNDING_VAULT_195",
  "strata4": [
    "SPOT/SHORT CAPITAL SPLIT",
    "LIQUIDATION DISTANCE",
    "BASIS CARRY NET YIELD",
    "NEG-FUNDING RUNWAY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 47000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 16750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD delta-neutral vault AUM",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD new mint/hedge tranche",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "fundingAprPct",
      "label": "Expected perp funding APR",
      "def": 13.5,
      "min": -15,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "lstStakingAprPct",
      "label": "Spot LST staking yield APR",
      "def": 3.6,
      "min": 0,
      "max": 12,
      "unit": "%",
      "integer": false
    },
    {
      "k": "hedgeLeverageX",
      "label": "Perp margin leg leverage",
      "def": 2,
      "min": 1,
      "max": 10,
      "unit": "x",
      "integer": false
    },
    {
      "k": "maintRatioPct",
      "label": "Venue maintenance margin",
      "def": 3,
      "min": 0.5,
      "max": 15,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "netVaultYieldAprPct": "%",
    "shortLiqPumpDistPct": "%",
    "negFundingRunwayDays": "days",
    "basisVar99Usd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 47000000,
      "swapInputUsd": 16750
    },
    {
      "poolLiquidityUsd": 63450000,
      "swapInputUsd": 13400
    },
    {
      "poolLiquidityUsd": 32900000,
      "swapInputUsd": 25125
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
    const totalUsd = v.poolLiquidityUsd + v.swapInputUsd;
    const load = v.swapInputUsd / v.poolLiquidityUsd;
    const spotFrac = v.hedgeLeverageX / (v.hedgeLeverageX + 1);
    const marginFrac = 1 - spotFrac;
    const spotLegUsd = totalUsd * spotFrac;
    const perpMarginUsd = totalUsd * marginFrac;
    const shortNotionalUsd = spotLegUsd;
    const netDeltaUsd = Math.abs(spotLegUsd - shortNotionalUsd) + v.swapInputUsd * 0.008 * Math.sqrt(load);
    const shortLiqPumpPct = ((perpMarginUsd / shortNotionalUsd) - v.maintRatioPct / 100) * 100;
    const fundingDragBps = 22 * Math.sqrt(load);
    const netCarryAprPct = (spotFrac * v.lstStakingAprPct) + (spotFrac * v.fundingAprPct) - fundingDragBps / 100;
    const annualCarryUsd = totalUsd * (netCarryAprPct / 100);
    const reserveFundUsd = v.poolLiquidityUsd * 0.025;
    const negFundingBurnDailyUsd = totalUsd * 0.00055 * (1 + 2 * load);
    const runwayDays = reserveFundUsd / negFundingBurnDailyUsd;
    const basisVar99Usd = totalUsd * 0.018 * 2.326 * Math.sqrt(1 + 5 * load);
    return {
      spotCollateralLegUsd: r(spotLegUsd, 2),
      perpShortMarginUsd: r(perpMarginUsd, 2),
      residualDeltaExposureUsd: r(netDeltaUsd, 3),
      shortLiqPumpDistPct: r(shortLiqPumpPct - 0.15 * load * 100, 4),
      rebalanceDragBps: r(fundingDragBps, 4),
      netVaultYieldAprPct: r(netCarryAprPct, 4),
      projectedAnnualCarryUsd: r(annualCarryUsd, 2),
      insuranceReserveUsd: r(reserveFundUsd, 2),
      negFundingRunwayDays: r(runwayDays, 3),
      basisVar99Usd: r(basisVar99Usd, 2),
      domainVerified: shortLiqPumpPct > 5 && runwayDays > 5 && spotLegUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
