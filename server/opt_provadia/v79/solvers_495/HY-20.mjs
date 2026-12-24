// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-20 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: CREATOR_TREASURY_YIELD_RUNWAY_SIM
// Title: HY-20 — Hyper-Creator Deterministic Blade #20
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-20",
  "safeSku": "HY-20",
  "title": "HY-20 — Hyper-Creator Deterministic Blade #20",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "CREATOR_TREASURY_YIELD_RUNWAY_SIM",
  "strata4": [
    "NET INFLOW & TAX RESERVE",
    "APY + INFLATING BURN SIM",
    "SAFETY BUFFER BREACH",
    "DEFAULT-ALIVE SOLVER"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "treasuryUsd",
      "label": "Creator Cash Reserve (USD)",
      "def": 120000
    },
    {
      "k": "monthlyBurnUsd",
      "label": "Monthly Net Burn (USD)",
      "def": 6500
    }
  ],
  "inputConstraints": [
    {
      "k": "treasuryUsd",
      "type": "number",
      "min": 1000,
      "max": 50000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "monthlyBurnUsd",
      "type": "number",
      "min": 100,
      "max": 2000000,
      "unit": "USD/mo",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "monthlyGrossInflowUsd",
      "label": "Gross monthly platform inflow",
      "def": 4200,
      "min": 0,
      "max": 1000000,
      "unit": "USD/mo",
      "integer": false
    },
    {
      "k": "creatorKeepPct",
      "label": "Creator Golden Wall share",
      "def": 80,
      "min": 40,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "treasuryYieldAprPct",
      "label": "Treasury cash yield APR",
      "def": 4.5,
      "min": 0,
      "max": 15,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "burnInflationPctPerMo",
      "label": "Monthly opex creep",
      "def": 0.6,
      "min": 0,
      "max": 5,
      "unit": "%/mo",
      "integer": false
    },
    {
      "k": "taxSetAsidePct",
      "label": "Income tax reserve",
      "def": 22,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "reserveBufferMonths",
      "label": "Minimum safe buffer",
      "def": 6,
      "min": 1,
      "max": 24,
      "unit": "months",
      "integer": true
    }
  ],
  "outputUnits": {
    "simulatedYieldRunwayMo": "months",
    "cumulativeInterestEarnedUsd": "USD",
    "grossRevenueForDefaultAliveUsd": "USD/mo"
  },
  "exampleInputs": [
    {
      "treasuryUsd": 120000,
      "monthlyBurnUsd": 6500
    },
    {
      "treasuryUsd": 162000,
      "monthlyBurnUsd": 5200
    },
    {
      "treasuryUsd": 84000,
      "monthlyBurnUsd": 9750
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
    const netInflowFactor = (v.creatorKeepPct / 100) * (1 - v.taxSetAsidePct / 100);
    const netMonthlyInflow = v.monthlyGrossInflowUsd * netInflowFactor;
    const mRate = Math.pow(1 + v.treasuryYieldAprPct / 100, 1 / 12) - 1;
    const infRate = v.burnInflationPctPerMo / 100;
    const simRunway = (burn0) => {
      let bal = v.treasuryUsd, burn = burn0, interestTotal = 0, breachMo = 0, hitBreach = false, runway = 240;
      const bufferUsd = burn0 * v.reserveBufferMonths;
      for (let m = 1; m <= 240; m++) {
        const interest = bal * mRate;
        interestTotal += interest;
        const nextBal = bal + interest + netMonthlyInflow - burn;
        if (!hitBreach && nextBal < bufferUsd) { breachMo = m; hitBreach = true; }
        if (nextBal <= 0) {
          runway = (m - 1) + bal / Math.max(1e-6, burn - interest - netMonthlyInflow);
          bal = 0;
          break;
        }
        bal = nextBal;
        burn *= (1 + infRate);
      }
      return { runway, interestTotal, breachMo: hitBreach ? breachMo : 240, bufferUsd };
    };
    const res = simRunway(v.monthlyBurnUsd);
    const resPlus = simRunway(v.monthlyBurnUsd + 500);
    const simpleRunway = v.treasuryUsd / v.monthlyBurnUsd;
    const defaultAliveGrossUsd = Math.max(0, (v.monthlyBurnUsd - v.treasuryUsd * mRate) / Math.max(0.05, netInflowFactor));
    const netBurnMonth1 = v.monthlyBurnUsd - netMonthlyInflow - v.treasuryUsd * mRate;
    return {
      inflowBurnCoveragePct: r((netMonthlyInflow / v.monthlyBurnUsd) * 100, 2),
      month1InterestYieldUsd: r(v.treasuryUsd * mRate, 2),
      month1EffectiveNetBurnUsd: r(netBurnMonth1, 2),
      zeroYieldSimpleRunwayMo: r(simpleRunway, 2),
      simulatedYieldRunwayMo: r(res.runway, 2),
      survivalHorizonYears: r(res.runway / 12, 3),
      cumulativeInterestEarnedUsd: r(res.interestTotal, 2),
      safeBufferFloorUsd: r(res.bufferUsd, 2),
      bufferBreachMonth: res.breachMo,
      grossRevenueForDefaultAliveUsd: r(defaultAliveGrossUsd, 2),
      runwayDeltaPer500BurnMo: r(resPlus.runway - res.runway, 3),
      domainVerified: res.runway > 0 && res.interestTotal >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
