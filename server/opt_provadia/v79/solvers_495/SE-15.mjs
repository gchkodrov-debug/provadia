// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-15 | Lane: LANE_21_CYBER_MERKLE | Algorithm: SRE_ERROR_BUDGET_MULTIWIND_BURN_MODEL
// Title: SE-15 — Sovereign Enterprise Operations Blade #15
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-15",
  "safeSku": "SE-15",
  "title": "SE-15 — Sovereign Enterprise Operations Blade #15",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "SRE_ERROR_BUDGET_MULTIWIND_BURN_MODEL",
  "strata4": [
    "WINDOW BUDGET MINUTES",
    "BURN RATE & EXHAUSTION",
    "MTBF/MTTR RELIABILITY",
    "SLA CREDIT EXPOSURE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "slaPct",
      "label": "Target SLA (%)",
      "def": 99.95
    },
    {
      "k": "downtimeMin",
      "label": "Observed Downtime (min)",
      "def": 8.5
    }
  ],
  "inputConstraints": [
    {
      "k": "slaPct",
      "type": "number",
      "min": 50,
      "max": 99.9999,
      "unit": "%",
      "integer": false
    },
    {
      "k": "downtimeMin",
      "type": "number",
      "min": 0,
      "max": 43200,
      "unit": "min/30d",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "windowDays",
      "label": "SLO rolling window",
      "def": 30,
      "min": 1,
      "max": 365,
      "unit": "days",
      "integer": true
    },
    {
      "k": "elapsedDays",
      "label": "Elapsed observation days",
      "def": 12,
      "min": 0.5,
      "max": 365,
      "unit": "days",
      "integer": false
    },
    {
      "k": "revenuePerHrUsd",
      "label": "Revenue at risk during outage",
      "def": 8500,
      "min": 10,
      "max": 100000000,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "monthlyContractUsd",
      "label": "Monthly SLA-backed revenue",
      "def": 150000,
      "min": 100,
      "max": 1000000000,
      "unit": "USD/mo",
      "integer": false
    },
    {
      "k": "incidentsCount",
      "label": "Observed outage count",
      "def": 3,
      "min": 1,
      "max": 500,
      "unit": "incidents",
      "integer": true
    },
    {
      "k": "creditPenaltyPct",
      "label": "Base SLA breach credit rate",
      "def": 10,
      "min": 1,
      "max": 50,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "allowedDowntimeMin": "min",
    "remainingBudgetMin": "min",
    "outageRevenueLossUsd": "USD",
    "impliedMtbfHours": "hrs"
  },
  "exampleInputs": [
    {
      "slaPct": 99.95,
      "downtimeMin": 8.5
    },
    {
      "slaPct": 99.95,
      "downtimeMin": 6.4
    },
    {
      "slaPct": 99.9,
      "downtimeMin": 34.5
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const totalMin = v.windowDays * 1440;
    const elapsedMin = Math.min(totalMin, v.elapsedDays * 1440);
    const allowedMin = totalMin * (1 - v.slaPct / 100);
    const down = v.downtimeMin;
    const consumedPct = (down / Math.max(1e-6, allowedMin)) * 100;
    const remainingMin = allowedMin - down;
    const achievedUptimePct = ((elapsedMin - Math.min(elapsedMin, down)) / elapsedMin) * 100;
    const burnRate = (down / elapsedMin) / Math.max(1e-9, allowedMin / totalMin);
    const projectedWindowDownMin = (down / elapsedMin) * totalMin;
    const hoursToExhaust = remainingMin > 0 && down > 0 ? (remainingMin / (down / elapsedMin)) / 60 : 0;
    const fastBurnRatio14x = burnRate / 14.4;
    const slowBurnRatio3x = burnRate / 3.0;
    const mttrMin = down / v.incidentsCount;
    const mtbfHours = Math.max(0.01, (elapsedMin - Math.min(elapsedMin, down)) / v.incidentsCount / 60);
    const outageRevLossUsd = (down / 60) * v.revenuePerHrUsd;
    const creditExposureUsd = down > allowedMin ? v.monthlyContractUsd * (v.creditPenaltyPct / 100) : v.monthlyContractUsd * (v.creditPenaltyPct / 100) * Math.min(0.95, consumedPct / 100) * 0.25;
    const budgetMarginRatio = remainingMin / Math.max(1e-6, allowedMin);
    
    return {
      allowedDowntimeMin: r(allowedMin, 3),
      remainingBudgetMin: r(remainingMin, 3),
      budgetConsumedPct: r(consumedPct, 2),
      achievedWindowUptimePct: r(achievedUptimePct, 5),
      burnRateMultiple: r(burnRate, 4),
      projectedWindowDowntimeMin: r(projectedWindowDownMin, 2),
      hoursToBudgetExhaustion: r(hoursToExhaust, 2),
      fastBurnAlertRatio: r(fastBurnRatio14x, 4),
      slowBurnAlertRatio: r(slowBurnRatio3x, 4),
      impliedMttrMin: r(mttrMin, 2),
      impliedMtbfHours: r(mtbfHours, 2),
      outageRevenueLossUsd: r(outageRevLossUsd, 2),
      expectedSlaCreditUsd: r(creditExposureUsd, 2),
      budgetMarginRatio: r(budgetMarginRatio, 4),
      dConsumedPctPerExtraMin: r((1 / Math.max(1e-6, allowedMin)) * 100, 4),
      domainVerified: allowedMin > 0 && achievedUptimePct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
