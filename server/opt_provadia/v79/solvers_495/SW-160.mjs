// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-160 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: WEIBULL_DOWNTIME_OPT_MAINTENANCE_160
// Title: #160 — PROVADIA SOFTWARE #160 (SUITE #22): NON-WEB3 $200M-$300M 100-IN-1 AUTONOMOUS IPO-GRADE SOVEREIGN ENTERPRISE, FEATURE CONTROL-PLANE, EUV FA
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-160",
  "safeSku": "SW-160",
  "title": "#160 — PROVADIA SOFTWARE #160 (SUITE #22): NON-WEB3 $200M-$300M 100-IN-1 AUTONOMOUS IPO-GRADE SOVEREIGN ENTERPRISE, FEATURE CONTROL-PLANE, EUV FA",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 2999,
  "domainAlgorithm": "WEIBULL_DOWNTIME_OPT_MAINTENANCE_160",
  "strata4": [
    "WEIBULL HAZARD CURVE",
    "SERIES-PARALLEL AVAIL",
    "GOLDEN-SECTION PM OPT",
    "SOX RISK EXPOSURE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 150000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 2999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr ops",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "weibullBeta",
      "label": "Weibull wear-out beta",
      "def": 1.85,
      "min": 1.1,
      "max": 5,
      "unit": "shape",
      "integer": false
    },
    {
      "k": "weibullEtaHrs",
      "label": "Characteristic life eta",
      "def": 4200,
      "min": 200,
      "max": 50000,
      "unit": "hr",
      "integer": false
    },
    {
      "k": "mttrHrs",
      "label": "Mean time to repair",
      "def": 2.5,
      "min": 0.1,
      "max": 48,
      "unit": "hr",
      "integer": false
    },
    {
      "k": "downtimeCostUsdPerHr",
      "label": "Fab/IPO downtime cost",
      "def": 25000,
      "min": 100,
      "max": 2000000,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "soxAuditSharePct",
      "label": "SOX compliance cost fraction",
      "def": 14,
      "min": 1,
      "max": 50,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalPmIntervalHrs": "hr",
    "expectedDowntimeMinPerYr": "min/yr",
    "dualUnavailabilityPpb": "ppb"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 150000,
      "perpetualUsd": 2999
    },
    {
      "annualSpendUsd": 202500,
      "perpetualUsd": 2399.2
    },
    {
      "annualSpendUsd": 105000,
      "perpetualUsd": 4498.5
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
    const beta = v.weibullBeta;
    const scaleBoost = 1 + Math.log10(Math.max(2, spend / deed)) * 0.25;
    const eta = v.weibullEtaHrs * scaleBoost;
    const cp = deed * 0.08 + 120;
    const cf = v.downtimeCostUsdPerHr * v.mttrHrs + spend * 0.015;
    const hrsYr = 8760;
    
    const weibullR = (t) => Math.exp(-((t / eta) ** beta));
    const renewalCostRate = (T) => {
      const steps = 80, dt = T / steps;
      let meanLife = 0;
      for (let i = 0; i < steps; i++) meanLife += 0.5 * (weibullR(i * dt) + weibullR((i + 1) * dt)) * dt;
      const failProb = 1 - weibullR(T);
      return (cp * weibullR(T) + cf * failProb) / Math.max(1e-6, meanLife);
    };
    
    let a = eta * 0.05, b = eta * 1.4;
    const phi = (Math.sqrt(5) - 1) / 2;
    let c = b - phi * (b - a), d = a + phi * (b - a);
    let fc = renewalCostRate(c), fd = renewalCostRate(d);
    for (let it = 0; it < 42; it++) {
      if (fc < fd) { b = d; d = c; fd = fc; c = b - phi * (b - a); fc = renewalCostRate(c); }
      else { a = c; c = d; fc = fd; d = a + phi * (b - a); fd = renewalCostRate(d); }
    }
    const tOptHrs = 0.5 * (a + b);
    const optCostPerHr = renewalCostRate(tOptHrs);
    const rtfCostPerHr = renewalCostRate(eta * 4);
    const singleAvail = tOptHrs / (tOptHrs + v.mttrHrs * (1 - weibullR(tOptHrs)));
    const dualAvail = 1 - (1 - singleAvail) ** 2;
    const nines = -Math.log10(Math.max(1e-12, 1 - dualAvail));
    const dualUnavailPpb = (1 - dualAvail) * 1e9;
    const downtimeMinYr = (1 - dualAvail) * hrsYr * 60;
    const annualPmSavingsUsd = (rtfCostPerHr - optCostPerHr) * hrsYr;
    const hazardAtOptPerKh = (beta / eta) * ((tOptHrs / eta) ** (beta - 1)) * 1000;
    const soxControlCostSavedUsd = spend * (v.soxAuditSharePct / 100) * 0.62 - deed * 0.05;
    const epsD = Math.max(10, deed * 0.01);
    const sensOptRate = ((((deed + epsD) * 0.08 + 120 - cp) * weibullR(tOptHrs)) / (tOptHrs * 0.9)) / epsD;
    
    return {
      adjustedEtaHours: r(eta, 2),
      optimalPmIntervalHrs: r(tOptHrs, 2),
      optimalHazardPer1000Hr: r(hazardAtOptPerKh, 4),
      optMaintenanceCostUsdHr: r(optCostPerHr, 4),
      runToFailCostUsdHr: r(rtfCostPerHr, 4),
      annualPreventiveSavingsUsd: r(annualPmSavingsUsd, 2),
      singleNodeAvailabilityPct: r(singleAvail * 100, 5),
      dualUnavailabilityPpb: r(dualUnavailPpb, 3),
      availabilityNines: r(nines, 4),
      expectedDowntimeMinPerYr: r(downtimeMinYr, 4),
      soxControlSavingsUsd: r(soxControlCostSavedUsd, 2),
      costRateSensPerDeedDollarHr: r(sensOptRate, 7),
      domainVerified: optCostPerHr < rtfCostPerHr && tOptHrs > 0 && dualAvail > singleAvail
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
