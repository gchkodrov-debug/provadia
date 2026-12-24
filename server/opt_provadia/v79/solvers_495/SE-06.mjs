// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-06 | Lane: LANE_21_CYBER_MERKLE | Algorithm: LITTLES_LAW_KINGMAN_FACTORY_PHYSICS_FLOW
// Title: SE-06 — Sovereign Enterprise Operations Blade #06
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-06",
  "safeSku": "SE-06",
  "title": "SE-06 — Sovereign Enterprise Operations Blade #06",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "LITTLES_LAW_KINGMAN_FACTORY_PHYSICS_FLOW",
  "strata4": [
    "LITTLE LAW WIP L=L*W",
    "KINGMAN UTILIZATION INV",
    "CRITICAL WIP CURVE",
    "WORKING CAPITAL COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "throughputPerHr",
      "label": "Throughput (units/hr)",
      "def": 42
    },
    {
      "k": "cycleHours",
      "label": "Lead Cycle Time (hrs)",
      "def": 5.5
    }
  ],
  "inputConstraints": [
    {
      "k": "throughputPerHr",
      "type": "number",
      "min": 0.1,
      "max": 50000,
      "unit": "units/hr",
      "integer": false
    },
    {
      "k": "cycleHours",
      "type": "number",
      "min": 0.05,
      "max": 2000,
      "unit": "hrs",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "touchHours",
      "label": "Value-add touch time",
      "def": 1.2,
      "min": 0.01,
      "max": 500,
      "unit": "hrs",
      "integer": false
    },
    {
      "k": "arrivalCv",
      "label": "Arrival inter-time CV",
      "def": 0.85,
      "min": 0.05,
      "max": 3,
      "unit": "CV",
      "integer": false
    },
    {
      "k": "serviceCv",
      "label": "Service time CV",
      "def": 0.75,
      "min": 0.05,
      "max": 3,
      "unit": "CV",
      "integer": false
    },
    {
      "k": "unitWipValueUsd",
      "label": "Average WIP unit value",
      "def": 180,
      "min": 1,
      "max": 1000000,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "carryingRatePct",
      "label": "Annual WIP capital cost rate",
      "def": 18,
      "min": 1,
      "max": 60,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "averageWipUnits": "units",
    "wipCapitalTiedUsd": "USD",
    "annualWipCarryingCostUsd": "USD/yr",
    "queueWaitHours": "hrs"
  },
  "exampleInputs": [
    {
      "throughputPerHr": 42,
      "cycleHours": 5.5
    },
    {
      "throughputPerHr": 56.7,
      "cycleHours": 4.4
    },
    {
      "throughputPerHr": 29.4,
      "cycleHours": 8.25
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
    const th = v.throughputPerHr, W = v.cycleHours;
    const wipUnits = th * W;
    const effectiveTouch = Math.min(W * 0.99, v.touchHours);
    const waitHours = Math.max(0, W - effectiveTouch);
    const flowEfficiencyPct = (effectiveTouch / W) * 100;
    
    const varFactor = 0.5 * (v.arrivalCv * v.arrivalCv + v.serviceCv * v.serviceCv);
    const qRatio = waitHours / Math.max(1e-6, varFactor * effectiveTouch);
    const impliedRho = qRatio / (1 + qRatio);
    const bottleneckRatePerHr = th / Math.max(0.05, impliedRho);
    const criticalWipUnits = bottleneckRatePerHr * effectiveTouch;
    
    const pwcCycleHours = effectiveTouch + (Math.max(0, wipUnits - 1) / Math.max(1e-6, bottleneckRatePerHr));
    const wipCapitalUsd = wipUnits * v.unitWipValueUsd;
    const annualCarryCostUsd = wipCapitalUsd * (v.carryingRatePct / 100);
    const conwipCap15PctFaster = th * (effectiveTouch + waitHours * 0.85);
    const dailyOutputUnits = th * 24;
    const weeklyOutputUnits = th * 168;
    const dWipPer10PctTh = (th * 0.1) * W;
    const dCarryCostPerHrCycle = th * v.unitWipValueUsd * (v.carryingRatePct / 100);
    
    return {
      averageWipUnits: r(wipUnits, 3),
      dailyThroughputUnits: r(dailyOutputUnits, 2),
      weeklyThroughputUnits: r(weeklyOutputUnits, 1),
      queueWaitHours: r(waitHours, 3),
      flowEfficiencyPct: r(flowEfficiencyPct, 2),
      kingmanImpliedUtilizationPct: r(impliedRho * 100, 2),
      estimatedBottleneckRatePerHr: r(bottleneckRatePerHr, 2),
      criticalWipUnits: r(criticalWipUnits, 3),
      practicalWorstCaseCycleHrs: r(pwcCycleHours, 3),
      conwipCap15PctFasterUnits: r(conwipCap15PctFaster, 2),
      wipCapitalTiedUsd: r(wipCapitalUsd, 2),
      annualWipCarryingCostUsd: r(annualCarryCostUsd, 2),
      dWipPer10PctThroughputUnits: r(dWipPer10PctTh, 3),
      dAnnualCarryPerHrCycleUsd: r(dCarryCostPerHrCycle, 2),
      domainVerified: wipUnits > 0 && impliedRho >= 0 && impliedRho < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
