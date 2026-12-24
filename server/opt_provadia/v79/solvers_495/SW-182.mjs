// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-182 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: WAN_MPLS_TCP_BDP_MATHIS_182
// Title: #182 — PROVADIA BUILT SOFTWARE #182 (SUITE #44 / SUITE-NWD4-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-182",
  "safeSku": "SW-182",
  "title": "#182 — PROVADIA BUILT SOFTWARE #182 (SUITE #44 / SUITE-NWD4-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 11999,
  "domainAlgorithm": "WAN_MPLS_TCP_BDP_MATHIS_182",
  "strata4": [
    "CIRCUIT CAPACITY MAP",
    "TCP BDP + BUFFERBLOAT",
    "MATHIS GOODPUT BOUND",
    "SD-WAN FEC SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 480000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 11999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr WAN MPLS",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWD4 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "mplsUsdPerMbpsMo",
      "label": "Legacy MPLS circuit price",
      "def": 18,
      "min": 1,
      "max": 200,
      "unit": "USD/Mbps-mo",
      "integer": false
    },
    {
      "k": "diFiberUsdPerMbpsMo",
      "label": "Direct fiber DIA price",
      "def": 3.2,
      "min": 0.2,
      "max": 60,
      "unit": "USD/Mbps-mo",
      "integer": false
    },
    {
      "k": "rttBaseMs",
      "label": "Base propagation RTT",
      "def": 58,
      "min": 1,
      "max": 500,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "baseLossPct",
      "label": "Base packet loss rate",
      "def": 0.06,
      "min": 0.001,
      "max": 5,
      "unit": "%",
      "integer": false
    },
    {
      "k": "mssBytes",
      "label": "TCP MSS payload bytes",
      "def": 1460,
      "min": 536,
      "max": 8960,
      "unit": "bytes",
      "integer": true
    },
    {
      "k": "fecOverheadPct",
      "label": "SD-WAN RS-FEC parity overhead",
      "def": 7,
      "min": 0,
      "max": 40,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "tcpBdpMiB": "MiB",
    "mathisSingleFlowMbps": "Mbps",
    "sovereignFiberGoodputMbps": "Mbps"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 480000,
      "perpetualUsd": 11999
    },
    {
      "annualSpendUsd": 648000,
      "perpetualUsd": 9599.2
    },
    {
      "annualSpendUsd": 336000,
      "perpetualUsd": 17998.5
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
    const legacyMbps = spend / (v.mplsUsdPerMbpsMo * 12);
    const utilProxy = Math.min(0.92, 0.35 + 0.55 * (1 - Math.exp(-legacyMbps / 2200)));
    const rttEffMs = v.rttBaseMs + 28 * utilProxy * utilProxy;
    const lossEffProb = (v.baseLossPct / 100) * (1 + 2.6 * utilProxy * utilProxy);
    const bdpBytes = (legacyMbps * 1e6 / 8) * (rttEffMs / 1000);
    const optSocketBufKib = (bdpBytes / 1024) * 1.25;
    const mathisBps = (v.mssBytes * 8 * 1.225) / ((rttEffMs / 1000) * Math.sqrt(lossEffProb));
    const mathisFlowMbps = mathisBps / 1e6;
    const sovCapBudget = spend - deed * 0.14;
    const rawFiberMbps = Math.max(legacyMbps, sovCapBudget / (v.diFiberUsdPerMbpsMo * 12));
    const goodputFiberMbps = rawFiberMbps / (1 + v.fecOverheadPct / 100);
    const mplsEqCostPerGbpsMo = (spend / 12) / (legacyMbps / 1000);
    const sdwanCostPerGbpsMo = ((legacyMbps * v.diFiberUsdPerMbpsMo) + deed * 0.025) / (legacyMbps / 1000);
    const annualMatchBandwidthSavingsUsd = spend - (legacyMbps * v.diFiberUsdPerMbpsMo * 12 + deed * 0.12);
    const flowsNeeded = legacyMbps / Math.max(0.01, mathisFlowMbps);
    const gainMbpsPer1kSpend = ((goodputFiberMbps - legacyMbps) / spend) * 1000;
    
    return {
      legacyCircuitMbps: r(legacyMbps, 2),
      effectiveRttWithQueueMs: r(rttEffMs, 3),
      effectivePacketLossPct: r(lossEffProb * 100, 5),
      tcpBdpMiB: r(bdpBytes / (1024 * 1024), 4),
      optimalSocketBufferKib: r(optSocketBufKib, 2),
      mathisSingleFlowMbps: r(mathisFlowMbps, 4),
      parallelFlowsSaturating: r(flowsNeeded, 2),
      sovereignFiberGoodputMbps: r(goodputFiberMbps, 2),
      sdwanUsdPerGbpsMonth: r(sdwanCostPerGbpsMo, 2),
      annualEqualBwSavingsUsd: r(annualMatchBandwidthSavingsUsd, 2),
      marginalGoodputMbpsPer1k: r(gainMbpsPer1kSpend, 3),
      domainVerified: goodputFiberMbps > legacyMbps && annualMatchBandwidthSavingsUsd > 0 && mathisFlowMbps > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
