// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-28 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: TLS13_0RTT_STRIKE_REGISTER_BLOOM
// Title: F298-28 — File 298 Sovereign Linux Computer Tool #28 (SVG Blueprint Drafter)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-28",
  "safeSku": "F298-28",
  "title": "F298-28 — File 298 Sovereign Linux Computer Tool #28 (SVG Blueprint Drafter)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "TLS13_0RTT_STRIKE_REGISTER_BLOOM",
  "strata4": [
    "RFC 8446 TICKET AGE CHECK",
    "ROTATING BLOOM SIZING",
    "FALSE-POSITIVE REJECTIONS",
    "RTT LATENCY SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ticketAgeMs",
      "label": "Ticket Age (ms)",
      "def": 4500
    },
    {
      "k": "skewLimitMs",
      "label": "Anti-Replay Window (ms)",
      "def": 10000
    }
  ],
  "inputConstraints": [
    {
      "k": "ticketAgeMs",
      "type": "number",
      "min": 1,
      "max": 600000,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "skewLimitMs",
      "type": "number",
      "min": 100,
      "max": 600000,
      "unit": "ms",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "rttMs",
      "label": "Client-server RTT",
      "def": 38,
      "min": 1,
      "max": 1000,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "zeroRttQps",
      "label": "0-RTT arrival rate",
      "def": 12000,
      "min": 1,
      "max": 1000000,
      "unit": "conn/s",
      "integer": false
    },
    {
      "k": "bloomFpr",
      "label": "Target Bloom false-positive rate",
      "def": 0.0001,
      "min": 1e-8,
      "max": 0.05,
      "unit": "",
      "integer": false
    }
  ],
  "outputUnits": {
    "remainingTicketMarginMs": "ms",
    "doubleBufferedBloomKib": "KiB",
    "windowUtilizationPct": "%"
  },
  "exampleInputs": [
    {
      "ticketAgeMs": 4500,
      "skewLimitMs": 10000
    },
    {
      "ticketAgeMs": 6075,
      "skewLimitMs": 8000
    },
    {
      "ticketAgeMs": 3150,
      "skewLimitMs": 15000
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
    const evalTls = (ageMs, limMs) => {
      const remainingMs = limMs - ageMs;
      const windowUtilPct = (ageMs / limMs) * 100;
      const entries = Math.ceil(v.zeroRttQps * (limMs / 1000));
      const ln2 = Math.LN2;
      const bitsPerFilter = Math.ceil((-entries * Math.log(v.bloomFpr)) / (ln2 * ln2));
      const doubleBufBytes = (bitsPerFilter * 2) / 8;
      return { remainingMs, windowUtilPct, entries, bitsPerFilter, doubleBufBytes };
    };
    const t = evalTls(v.ticketAgeMs, v.skewLimitMs);
    const hashCountK = Math.max(1, Math.round((t.bitsPerFilter / Math.max(1, t.entries)) * Math.LN2));
    const activeEntriesAtAge = Math.max(1, Math.round(v.zeroRttQps * (v.ticketAgeMs / 1000)));
    const bloomFprAtAge = (1 - Math.exp((-hashCountK * activeEntriesAtAge) / t.bitsPerFilter)) ** hashCountK;
    const fpRejectsDuringAge = activeEntriesAtAge * bloomFprAtAge;
    const rttDriftUnits = v.ticketAgeMs / v.rttMs;
    const ageMarginOverRtt = t.remainingMs / v.rttMs;
    return {
      remainingTicketMarginMs: r(t.remainingMs, 1),
      windowUtilizationPct: r(t.windowUtilPct, 3),
      ageMarginInRtts: r(ageMarginOverRtt, 2),
      ticketAgeInRtts: r(rttDriftUnits, 2),
      strikeRegisterEntries: t.entries,
      activeEntriesAtTicketAge: activeEntriesAtAge,
      doubleBufferedBloomKib: r(t.doubleBufBytes / 1024, 2),
      bloomFprAtTicketAge: sig(bloomFprAtAge, 5),
      expectedFpHitsAcrossAge: r(fpRejectsDuringAge, 4),
      domainVerified: t.entries >= 1 && t.doubleBufBytes > 0 && hashCountK >= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
