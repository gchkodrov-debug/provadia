// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-207 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: TOKEN_VESTING_FDV_POL_RUNWAY_207
// Title: #207 — PROVADIA Software #207 (Suite #69 — SUITE-W3T2-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-207",
  "safeSku": "SW-207",
  "title": "#207 — PROVADIA Software #207 (Suite #69 — SUITE-W3T2-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 26999,
  "domainAlgorithm": "TOKEN_VESTING_FDV_POL_RUNWAY_207",
  "strata4": [
    "CLIFF & LINEAR VESTING",
    "FDV OVERHANG DISCOUNT",
    "UNLOCK DUMP IMPACT",
    "POL REVENUE RUNWAY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 59000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 19750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD protocol-owned liquidity",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD monthly unlock sell pressure",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "monthsElapsed",
      "label": "Months post-TGE",
      "def": 14,
      "min": 1,
      "max": 60,
      "unit": "months",
      "integer": true
    },
    {
      "k": "cliffMonths",
      "label": "Team/investor cliff length",
      "def": 12,
      "min": 0,
      "max": 24,
      "unit": "months",
      "integer": true
    },
    {
      "k": "vestingMonths",
      "label": "Total vesting horizon",
      "def": 48,
      "min": 12,
      "max": 120,
      "unit": "months",
      "integer": true
    },
    {
      "k": "monthlyOpsBurnUsd",
      "label": "Monthly treasury opex burn",
      "def": 1450000,
      "min": 5000,
      "max": 20000000,
      "unit": "USD/mo",
      "integer": false
    }
  ],
  "outputUnits": {
    "circulatingSupplyPct": "%",
    "unlockDumpImpactPct": "%",
    "treasuryRunwayMonths": "mo"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 59000000,
      "swapInputUsd": 19750
    },
    {
      "poolLiquidityUsd": 79650000,
      "swapInputUsd": 15800
    },
    {
      "poolLiquidityUsd": 41300000,
      "swapInputUsd": 29625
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
    const t = v.monthsElapsed;
    const baseFloatFrac = 0.18;
    const postCliffProg = t > v.cliffMonths ? Math.min(1, (t - v.cliffMonths) / (v.vestingMonths - v.cliffMonths)) : 0;
    const relPressure = v.swapInputUsd / v.poolLiquidityUsd;
    const circFrac = Math.min(1, baseFloatFrac + (1 - baseFloatFrac) * postCliffProg * (1 - 0.12 * Math.sqrt(relPressure)));
    const fdvOverhangMult = 1 / circFrac;
    const overhangDiscountPct = (1 - circFrac) * 100;
    const xHalf = v.poolLiquidityUsd * 0.5;
    const unlockDumpOutUsd = (xHalf * v.swapInputUsd * 0.997) / (xHalf + v.swapInputUsd * 0.997);
    const unlockPriceImpactPct = (1 - unlockDumpOutUsd / v.swapInputUsd) * 100;
    const monthlyPolFeeRevUsd = v.poolLiquidityUsd * 0.0115 + v.swapInputUsd * 0.003 * 30;
    const netMonthlyBurnUsd = Math.max(1000, v.monthlyOpsBurnUsd - monthlyPolFeeRevUsd);
    const runwayMonths = v.poolLiquidityUsd / netMonthlyBurnUsd;
    const polSelfSustainPct = (monthlyPolFeeRevUsd / v.monthlyOpsBurnUsd) * 100;
    return {
      circulatingSupplyPct: r(circFrac * 100, 4),
      fdvToMcapMultiple: r(fdvOverhangMult, 4),
      overhangDiscountPct: r(overhangDiscountPct, 4),
      unlockDumpImpactPct: r(unlockPriceImpactPct, 4),
      unlockAbsorptionRatioX: r(xHalf / Math.max(1, v.swapInputUsd), 2),
      monthlyPolFeeRevUsd: r(monthlyPolFeeRevUsd, 2),
      netMonthlyBurnUsd: r(netMonthlyBurnUsd, 2),
      treasuryRunwayMonths: r(runwayMonths, 2),
      polSelfSustainabilityPct: r(polSelfSustainPct, 3),
      domainVerified: circFrac > 0 && circFrac <= 1 && runwayMonths > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
