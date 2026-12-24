// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-314 | Lane: LANE_27_CLINICAL_TAX_WATERFALL | Algorithm: ERLANG_C_BEDFLOW_LITTLE_LAW_314
// Title: #314 (SUITE-HEALTH-OPS-1B-10B) — SUITE-HEALTH-OPS-1B-10B ($1B-$10B Multi-Campus M/M/c Erlang-C Ward Bed-Flow Queuing, SLA Wait Probability & Little-Law Capacity Planner)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-314",
  "safeSku": "SW-314",
  "title": "#314 (SUITE-HEALTH-OPS-1B-10B) — SUITE-HEALTH-OPS-1B-10B ($1B-$10B Multi-Campus M/M/c Erlang-C Ward Bed-Flow Queuing, SLA Wait Probability & Little-Law Capacity Planner)",
  "lane": "LANE_27_CLINICAL_TAX_WATERFALL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "ERLANG_C_BEDFLOW_LITTLE_LAW_314",
  "strata4": [
    "ARRIVAL & LOS LOAD",
    "EXACT ERLANG-C ITERATION",
    "MIN-BED SLA SOLVER",
    "BOARDING VS BED COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "patientsDay",
      "label": "Daily Admissions/Claims",
      "def": 390
    },
    {
      "k": "avgClaimUsd",
      "label": "Mean Claim/Case Value (USD)",
      "def": 3850
    }
  ],
  "inputConstraints": [
    {
      "k": "patientsDay",
      "type": "number",
      "min": 10,
      "max": 5000,
      "unit": "admissions/day",
      "integer": true
    },
    {
      "k": "avgClaimUsd",
      "type": "number",
      "min": 200,
      "max": 100000,
      "unit": "USD/case",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "baseLosHours",
      "label": "Baseline mean length of stay",
      "def": 18,
      "min": 2,
      "max": 120,
      "unit": "h",
      "integer": false
    },
    {
      "k": "slaTargetWaitMin",
      "label": "ED boarding SLA threshold",
      "def": 30,
      "min": 5,
      "max": 180,
      "unit": "min",
      "integer": false
    },
    {
      "k": "maxSlaBreachPct",
      "label": "Max allowed SLA breach probability",
      "def": 10,
      "min": 1,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "dailyBedCostUsd",
      "label": "Staffed bed fixed cost",
      "def": 1450,
      "min": 300,
      "max": 6000,
      "unit": "USD/bed-day",
      "integer": false
    }
  ],
  "outputUnits": {
    "offeredTrafficErlangs": "Erlangs",
    "meanQueueWaitMin": "min",
    "dailyBedOperatingCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "patientsDay": 390,
      "avgClaimUsd": 3850
    },
    {
      "patientsDay": 527,
      "avgClaimUsd": 3080
    },
    {
      "patientsDay": 273,
      "avgClaimUsd": 5775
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
    const solveErlang = (arrDay, claimUsd) => {
            const lambdaHr = arrDay / 24;
            const losHr = v.baseLosHours * Math.pow(claimUsd / 3850, 0.22);
            const muHr = 1 / losHr;
            const offeredA = lambdaHr / muHr;
            // Stable incremental Erlang-B recursion to compute exact Erlang-C without overflow
            const erlangC = (c, a) => {
              let invB = 1.0;
              for (let k = 1; k <= c; k++) invB = 1.0 + (k / a) * invB;
              const B = 1.0 / invB;
              const rho = a / c;
              if (rho >= 0.9999) return 1.0;
              return B / (1.0 - rho * (1.0 - B));
            };
            const tSlaHr = v.slaTargetWaitMin / 60;
            let c = Math.max(1, Math.floor(offeredA) + 1);
            let pWait = 1, pBreach = 1;
            for (; c < Math.ceil(offeredA) + 250; c++) {
              pWait = erlangC(c, offeredA);
              pBreach = pWait * Math.exp(-(c - offeredA) * muHr * tSlaHr);
              if (pBreach * 100 <= v.maxSlaBreachPct) break;
            }
            const rho = offeredA / c;
            const wqHr = pWait / (c * muHr - lambdaHr);
            const wHr = wqHr + losHr;
            const lqBeds = lambdaHr * wqHr;
            const lTotal = lambdaHr * wHr;
            const littleResidual = Math.abs(lTotal - (lqBeds + offeredA));
            const dailyBedCost = c * v.dailyBedCostUsd;
            const boardingCost = lqBeds * 24 * (v.dailyBedCostUsd * 0.14);
            return { lambdaHr, losHr, offeredA, c, rho, pWait, pBreach, wqHr, wHr, lqBeds, lTotal, littleResidual, dailyBedCost, boardingCost };
          };
          const e0 = solveErlang(v.patientsDay, v.avgClaimUsd);
          const e1 = solveErlang(v.patientsDay + 5, v.avgClaimUsd);
          return {
            arrivalRatePerHr: r(e0.lambdaHr, 4),
            acuityAdjustedLosHr: r(e0.losHr, 3),
            offeredTrafficErlangs: r(e0.offeredA, 3),
            staffedBedsRequired: e0.c,
            wardOccupancyPct: r(e0.rho * 100, 3),
            probWaitAnyPct: r(e0.pWait * 100, 4),
            probExceedSlaPct: r(e0.pBreach * 100, 4),
            meanQueueWaitMin: r(e0.wqHr * 60, 3),
            meanTotalTimeHr: r(e0.wHr, 3),
            expectedBoardingQueue: r(e0.lqBeds, 4),
            littleLawSystemCount: r(e0.lTotal, 3),
            dailyBedOperatingCostUsd: r(e0.dailyBedCost, 2),
            dailyBoardingPenaltyUsd: r(e0.boardingCost, 2),
            dWaitMinPer5Patients: r((e1.wqHr - e0.wqHr) * 60, 4),
            domainVerified: e0.rho < 1 && e0.littleResidual < 1e-6 && e0.pBreach * 100 <= v.maxSlaBreachPct + 1e-6
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
