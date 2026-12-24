// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-540 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: BOM_MRP_NET_REQUIREMENTS_EOQ_540
// Title: Software #540 — PROVADIA OneJobKitsDeterministic BOM Exploder v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-540",
  "safeSku": "OJK-INST-540",
  "title": "Software #540 — PROVADIA OneJobKitsDeterministic BOM Exploder v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 169,
  "domainAlgorithm": "BOM_MRP_NET_REQUIREMENTS_EOQ_540",
  "strata4": [
    "MRP DEMAND INTAKE",
    "LEVEL-WISE NETTING",
    "EOQ LOT SIZING",
    "OJK-540 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "assemblies",
      "label": "Top-Level Assemblies",
      "def": 25
    },
    {
      "k": "depthLevels",
      "label": "BOM Tree Depth",
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "assemblies",
      "type": "number",
      "min": 1,
      "max": 10000,
      "unit": "annual top-level builds",
      "integer": true
    },
    {
      "k": "depthLevels",
      "type": "number",
      "min": 1,
      "max": 8,
      "unit": "BOM levels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "onHandRatio",
      "label": "Existing stock ratio per level",
      "def": 0.18,
      "min": 0,
      "max": 0.8,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "unitPartCostUsd",
      "label": "Base leaf unit cost",
      "def": 14.5,
      "min": 0.5,
      "max": 5000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "setupCostUsd",
      "label": "Order/changeover setup cost",
      "def": 120,
      "min": 10,
      "max": 5000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "holdingRateAnnual",
      "label": "Annual carrying cost rate",
      "def": 0.22,
      "min": 0.05,
      "max": 0.6,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "fanOut",
      "label": "Sub-part fan-out",
      "def": 3,
      "min": 2,
      "max": 5,
      "unit": "parts/node",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalSupplyChainUsd": "USD",
    "logisticsCostSharePct": "%",
    "daysOfSupplyDays": "days"
  },
  "exampleInputs": [
    {
      "assemblies": 25,
      "depthLevels": 4
    },
    {
      "assemblies": 34,
      "depthLevels": 3
    },
    {
      "assemblies": 18,
      "depthLevels": 6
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
    const runMrp = (topBuilds, depth) => {
      let gross = topBuilds;
      let totalNetUnits = 0, totalProcurementUsd = 0, totalSetupUsd = 0, totalHoldUsd = 0, totalOrders = 0;
      let totalAvgInvUsd = 0;
      const eoqPerLevel = [];
      for (let lv = 1; lv <= depth; lv++) {
        gross *= v.fanOut;
        const onHand = Math.floor(gross * v.onHandRatio * Math.pow(0.88, lv - 1));
        const net = Math.max(1, gross - onHand);
        const tierUnitCost = v.unitPartCostUsd / Math.pow(1.42, lv - 1);
        const holdCostPerUnit = Math.max(0.05, tierUnitCost * v.holdingRateAnnual);
        const eoq = Math.max(1, Math.round(Math.sqrt((2 * net * v.setupCostUsd) / holdCostPerUnit)));
        const orders = Math.ceil(net / eoq);
        const setupSpend = orders * v.setupCostUsd;
        const avgInvUnits = 0.5 * Math.min(net, eoq);
        const holdSpend = avgInvUnits * holdCostPerUnit;
        totalNetUnits += net;
        totalProcurementUsd += net * tierUnitCost;
        totalSetupUsd += setupSpend;
        totalHoldUsd += holdSpend;
        totalOrders += orders;
        totalAvgInvUsd += avgInvUnits * tierUnitCost;
        eoqPerLevel.push(eoq);
      }
      return {
        totalNetUnits,
        totalProcurementUsd,
        totalSetupUsd,
        totalHoldUsd,
        totalOrders,
        totalAvgInvUsd,
        eoqPerLevel,
        totalLogisticsUsd: totalSetupUsd + totalHoldUsd
      };
    };
    const m = runMrp(v.assemblies, v.depthLevels);
    const mNext = runMrp(v.assemblies + 1, v.depthLevels);
    const turns = m.totalProcurementUsd / Math.max(1e-6, m.totalAvgInvUsd);
    const daysOfSupply = 365 / Math.max(1e-6, turns);
    const grandUsd = m.totalProcurementUsd + m.totalLogisticsUsd;
    return {
      netOrderedUnits: m.totalNetUnits,
      totalOrderReleases: m.totalOrders,
      procurementSpendUsd: r(m.totalProcurementUsd, 2),
      setupCostUsd: r(m.totalSetupUsd, 2),
      holdingCostUsd: r(m.totalHoldUsd, 2),
      totalSupplyChainUsd: r(grandUsd, 2),
      logisticsCostSharePct: r((m.totalLogisticsUsd / grandUsd) * 100, 3),
      averageInventoryUsd: r(m.totalAvgInvUsd, 2),
      inventoryTurnoverRatio: r(turns, 3),
      daysOfSupplyDays: r(daysOfSupply, 2),
      leafEoqUnits: m.eoqPerLevel[m.eoqPerLevel.length - 1],
      marginalCostPerBuildUsd: r((mNext.totalProcurementUsd + mNext.totalLogisticsUsd) - grandUsd, 2),
      domainVerified: grandUsd > m.totalProcurementUsd && m.totalOrders >= v.depthLevels && turns > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
