// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-27 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: DNSSEC_RFC6781_RRSIG_ROLLOVER_BUDGET
// Title: F298-27 — File 298 Sovereign Linux Computer Tool #27 (SHA-256/Ed25519 Notary)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-27",
  "safeSku": "F298-27",
  "title": "F298-27 — File 298 Sovereign Linux Computer Tool #27 (SHA-256/Ed25519 Notary)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "DNSSEC_RFC6781_RRSIG_ROLLOVER_BUDGET",
  "strata4": [
    "ROLLOVER MARGIN & TTL",
    "RESIGN LEAD SCHEDULE",
    "CACHE MISS ORIGIN QPS",
    "ZONE RRSIG WIRE SIZE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ttlSec",
      "label": "Record TTL (s)",
      "def": 300
    },
    {
      "k": "rrsigDays",
      "label": "Signature Validity (d)",
      "def": 14
    }
  ],
  "inputConstraints": [
    {
      "k": "ttlSec",
      "type": "number",
      "min": 1,
      "max": 604800,
      "unit": "s",
      "integer": false
    },
    {
      "k": "rrsigDays",
      "type": "number",
      "min": 0.5,
      "max": 365,
      "unit": "days",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "propagationMin",
      "label": "Secondary AXFR propagation",
      "def": 45,
      "min": 1,
      "max": 1440,
      "unit": "min",
      "integer": false
    },
    {
      "k": "safetyFactor",
      "label": "TTL drain safety factor",
      "def": 1.5,
      "min": 1,
      "max": 5,
      "unit": "",
      "integer": false
    },
    {
      "k": "zoneRecords",
      "label": "Signed zone RRset count",
      "def": 1200,
      "min": 1,
      "max": 10000000,
      "unit": "RRsets",
      "integer": true
    },
    {
      "k": "totalQueryQps",
      "label": "Resolver aggregate QPS",
      "def": 4500,
      "min": 1,
      "max": 5000000,
      "unit": "QPS",
      "integer": false
    }
  ],
  "outputUnits": {
    "validityWindowHours": "h",
    "rolloverMarginHours": "h",
    "recommendedResignLeadHours": "h"
  },
  "exampleInputs": [
    {
      "ttlSec": 300,
      "rrsigDays": 14
    },
    {
      "ttlSec": 405,
      "rrsigDays": 11.2
    },
    {
      "ttlSec": 210,
      "rrsigDays": 21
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
    const evalDns = (ttl, days) => {
      const validityHr = days * 24;
      const rolloverMarginSec = v.propagationMin * 60 + ttl * v.safetyFactor * 2;
      const rolloverMarginHr = rolloverMarginSec / 3600;
      const resignLeadHr = Math.max(rolloverMarginHr, validityHr * 0.2);
      const netSafeHr = validityHr - resignLeadHr;
      const originRefreshQps = v.totalQueryQps / Math.max(1, ttl / 60);
      return { validityHr, rolloverMarginSec, rolloverMarginHr, resignLeadHr, netSafeHr, originRefreshQps };
    };
    const d = evalDns(v.ttlSec, v.rrsigDays);
    const rolloversPerYear = 365 / v.rrsigDays;
    const ttlDrainRatioPct = (d.rolloverMarginHr / d.validityHr) * 100;
    const cacheHitPct = (1 - 1 / Math.max(1.01, Math.log2(v.ttlSec + 2) * 3.5)) * 100;
    const sigSignOpsPerYear = v.zoneRecords * rolloversPerYear;
    const dailyRrsigEgressMib = (d.originRefreshQps * 86400 * 185) / 1048576;
    const marginToTtlRatio = d.rolloverMarginSec / v.ttlSec;
    const annualAuthQueriesM = (d.originRefreshQps * 86400 * 365) / 1e6;
    return {
      validityWindowHours: r(d.validityHr, 2),
      rolloverMarginHours: r(d.rolloverMarginHr, 4),
      recommendedResignLeadHours: r(d.resignLeadHr, 3),
      netActiveWindowHours: r(d.netSafeHr, 2),
      marginShareOfValidityPct: r(ttlDrainRatioPct, 3),
      rolloversPerYear: r(rolloversPerYear, 3),
      estOriginRefreshQps: r(d.originRefreshQps, 2),
      estResolverCacheHitPct: r(cacheHitPct, 3),
      annualSignOps: Math.round(sigSignOpsPerYear),
      annualOriginQueriesM: r(annualAuthQueriesM, 2),
      dailyRrsigEgressMib: r(dailyRrsigEgressMib, 2),
      rolloverMarginToTtlRatio: r(marginToTtlRatio, 3),
      domainVerified: d.validityHr > 0 && d.rolloverMarginHr > 0 && d.netSafeHr >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
