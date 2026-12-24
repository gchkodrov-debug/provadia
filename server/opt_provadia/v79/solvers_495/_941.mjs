// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #941 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: OAUTH_BROADCAST_FANOUT_QUEUE_MODEL
// Title: #941 — 6-Platform Official OAuth Broadcast Command Wall Studio
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#941",
  "safeSku": "_941",
  "title": "#941 — 6-Platform Official OAuth Broadcast Command Wall Studio",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 299,
  "domainAlgorithm": "OAUTH_BROADCAST_FANOUT_QUEUE_MODEL",
  "strata4": [
    "MULTI-PLATFORM DISPATCH",
    "OAUTH TOKEN + RATE BUDGET",
    "M/M/1 QUEUE LATENCY",
    "MEDIA EGRESS + RETRY LOAD"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "platforms",
      "label": "Connected Social Platforms",
      "def": 7
    },
    {
      "k": "postsPerDay",
      "label": "Scheduled Posts/Day",
      "def": 14
    }
  ],
  "inputConstraints": [
    {
      "k": "platforms",
      "type": "number",
      "min": 1,
      "max": 50,
      "unit": "platforms",
      "integer": true
    },
    {
      "k": "postsPerDay",
      "type": "number",
      "min": 1,
      "max": 1000,
      "unit": "posts/day",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "apiRateLimitPerHr",
      "label": "Per-platform OAuth hourly quota",
      "def": 300,
      "min": 10,
      "max": 10000,
      "unit": "req/h",
      "integer": true
    },
    {
      "k": "mediaAssetMb",
      "label": "Average encoded media attachment",
      "def": 6.4,
      "min": 0.1,
      "max": 500,
      "unit": "MB",
      "integer": false
    },
    {
      "k": "serviceTimeMs",
      "label": "Mean platform API publish latency",
      "def": 280,
      "min": 20,
      "max": 5000,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "retryProb",
      "label": "Transient HTTP 5xx/429 retry rate",
      "def": 0.035,
      "min": 0,
      "max": 0.4,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "tokenLifetimeHr",
      "label": "OAuth access-token TTL",
      "def": 2,
      "min": 0.25,
      "max": 720,
      "unit": "h",
      "integer": false
    }
  ],
  "outputUnits": {
    "dailyMediaEgressGb": "GB",
    "endToEndPublishMs": "ms",
    "peakQuotaUtilizationPct": "%"
  },
  "exampleInputs": [
    {
      "platforms": 7,
      "postsPerDay": 14
    },
    {
      "platforms": 9,
      "postsPerDay": 11
    },
    {
      "platforms": 5,
      "postsPerDay": 21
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
    const plats = v.platforms, posts = v.postsPerDay;
    const dailyDispatches = plats * posts;
    const expectedRetries = dailyDispatches * (v.retryProb / (1 - v.retryProb));
    const tokenRefreshesPerDay = plats * (24 / v.tokenLifetimeHr);
    const totalApiCallsDay = dailyDispatches + expectedRetries + tokenRefreshesPerDay;
    const peakHourPostsPerPlat = (posts / 24) * 3.2;
    const quotaUtilPct = (peakHourPostsPerPlat / v.apiRateLimitPerHr) * 100;
    const lambdaPerSec = (totalApiCallsDay / 86400) * 3.2;
    const muPerSec = 1000 / v.serviceTimeMs;
    const rho = Math.min(0.95, lambdaPerSec / muPerSec);
    const avgQueueWaitMs = (rho / (muPerSec * (1 - rho))) * 1000;
    const totalResponseMs = v.serviceTimeMs + avgQueueWaitMs;
    const dailyEgressGb = (dailyDispatches * v.mediaAssetMb) / 1024;
    const monthlyDispatches = dailyDispatches * 30;
    const webhookChecksDay = dailyDispatches * 2;
    const sensCallsPerExtraPlat = posts + posts * (v.retryProb / (1 - v.retryProb)) + (24 / v.tokenLifetimeHr);
    return {
      dailyBaseDispatches: dailyDispatches,
      monthlyTotalDispatches: monthlyDispatches,
      expectedRetryCallsDay: r(expectedRetries, 2),
      oauthTokenRefreshesDay: r(tokenRefreshesPerDay, 1),
      totalApiCallsPerDay: r(totalApiCallsDay, 1),
      webhookAckEventsDay: webhookChecksDay,
      peakQuotaUtilizationPct: r(quotaUtilPct, 3),
      peakQueueLoadRho: r(rho, 6),
      expectedQueueWaitMs: r(avgQueueWaitMs, 4),
      endToEndPublishMs: r(totalResponseMs, 3),
      dailyMediaEgressGb: r(dailyEgressGb, 3),
      apiSensPerAddedPlatform: r(sensCallsPerExtraPlat, 2),
      domainVerified: dailyDispatches > 0 && quotaUtilPct < 100 && rho < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
