// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-216 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: GSP_AD_AUCTION_LAST_MILE_MARGIN_216
// Title: #216 — PROVADIA Software #216 — SUITE-NWA3-100: $700B–$800B/Yr Planetary E-Commerce Marketplace, Air/Maritime/Last-Mile Fulfillment & Ad-Auction 1
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-216",
  "safeSku": "SW-216",
  "title": "#216 — PROVADIA Software #216 — SUITE-NWA3-100: $700B–$800B/Yr Planetary E-Commerce Marketplace, Air/Maritime/Last-Mile Fulfillment & Ad-Auction 1",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "CROWN_JEWEL_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 31999,
  "domainAlgorithm": "GSP_AD_AUCTION_LAST_MILE_MARGIN_216",
  "strata4": [
    "GMV & ORDER VOLUME",
    "5-SLOT GSP EQUILIBRIUM",
    "LAST-MILE DROP DENSITY",
    "EBITDA CONTRIBUTION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 990000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 31999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 20000,
      "max": 500000000,
      "unit": "USD/yr platform/3PL",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 1000,
      "max": 50000000,
      "unit": "USD NWA3 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "platformTakeRatePct",
      "label": "Legacy marketplace take rate",
      "def": 4.5,
      "min": 0.5,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "adCtrTopPct",
      "label": "Top-slot CTR",
      "def": 3.8,
      "min": 0.3,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "ctrDecay",
      "label": "Position CTR decay factor",
      "def": 0.72,
      "min": 0.3,
      "max": 0.95,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "convRatePct",
      "label": "Click conversion rate",
      "def": 3.2,
      "min": 0.2,
      "max": 18,
      "unit": "%",
      "integer": false
    },
    {
      "k": "avgOrderValueUsd",
      "label": "Average order value",
      "def": 68,
      "min": 10,
      "max": 1500,
      "unit": "USD/order",
      "integer": false
    },
    {
      "k": "lastMileStopUsd",
      "label": "Base last-mile stop cost",
      "def": 4.15,
      "min": 0.8,
      "max": 25,
      "unit": "USD/stop",
      "integer": false
    }
  ],
  "outputUnits": {
    "topSlotGspCpcUsd": "USD/click",
    "lastMileCostPerOrderUsd": "USD/order",
    "impliedMarketplaceGmvUsd": "USD"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 990000,
      "perpetualUsd": 31999
    },
    {
      "annualSpendUsd": 1336500,
      "perpetualUsd": 25599.2
    },
    {
      "annualSpendUsd": 693000,
      "perpetualUsd": 47998.5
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
    const gmvUsd = spend / (v.platformTakeRatePct / 100);
    const annualOrders = gmvUsd / v.avgOrderValueUsd;
    const totalSessions = annualOrders / (v.convRatePct / 100);
    const valuePerClick = v.avgOrderValueUsd * (v.convRatePct / 100) * 0.28;
    const bidderMults = [1.48, 1.26, 1.09, 0.94, 0.81, 0.67];
    const slotVals = bidderMults.map((m, i) => valuePerClick * m * (1 + 0.04 * (1 - Math.exp(-spend / Math.max(1000, deed * 30))) * (6 - i)));
    const ctrs = [];
    let gspRevenueUsd = 0;
    const cpcs = [];
    for (let k = 0; k < 5; k++) {
      const ctr = (v.adCtrTopPct / 100) * Math.pow(v.ctrDecay, k);
      ctrs.push(ctr);
      const nextBid = slotVals[k + 1];
      const prevCpc = k === 0 ? nextBid * 0.96 : cpcs[k - 1] * 0.94;
      const gspCpc = nextBid + ((ctrs[k] - (k < 4 ? (v.adCtrTopPct / 100) * Math.pow(v.ctrDecay, k + 1) : 0)) / ctrs[k]) * 0.1 * nextBid;
      const effCpc = Math.min(slotVals[k], Math.max(nextBid * 0.92, gspCpc * 0.98 + prevCpc * 0.02));
      cpcs.push(effCpc);
      gspRevenueUsd += totalSessions * 0.22 * ctr * effCpc;
    }
    const stopsPerDrop = 1.15 + 0.35 * (1 - Math.exp(-annualOrders / 260000));
    const legacyLastMilePerOrderUsd = v.lastMileStopUsd / 1.08;
    const sovLastMilePerOrderUsd = (v.lastMileStopUsd * 0.89) / stopsPerDrop;
    const fulfillmentSavingsUsd = annualOrders * (legacyLastMilePerOrderUsd - sovLastMilePerOrderUsd);
    const takeRateSavingsUsd = spend - deed * 0.14;
    const roasX = (gmvUsd * 0.22) / Math.max(1, gspRevenueUsd);
    const netEbitdaUpliftUsd = takeRateSavingsUsd + gspRevenueUsd * 0.15 + fulfillmentSavingsUsd * 0.12;
    
    return {
      impliedMarketplaceGmvUsd: r(gmvUsd, 0),
      annualOrdersFulfilled: r(annualOrders, 0),
      topSlotGspCpcUsd: r(cpcs[0], 4),
      slot5GspCpcUsd: r(cpcs[4], 4),
      annualGspAdYieldUsd: r(gspRevenueUsd, 2),
      adBlendedRoasX: r(roasX, 3),
      sovereignStopsPerDrop: r(stopsPerDrop, 4),
      lastMileCostPerOrderUsd: r(sovLastMilePerOrderUsd, 4),
      fulfillmentDensitySavingsUsd: r(fulfillmentSavingsUsd, 2),
      netMarketplaceEbitdaUsd: r(netEbitdaUpliftUsd, 2),
      domainVerified: cpcs[0] > cpcs[4] && sovLastMilePerOrderUsd < legacyLastMilePerOrderUsd && netEbitdaUpliftUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
