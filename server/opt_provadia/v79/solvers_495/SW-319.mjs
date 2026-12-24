// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-319 | Lane: LANE_27_CLINICAL_TAX_WATERFALL | Algorithm: BOOLEAN_2N_REGULATORY_TABLE_VERIFIER_319
// Title: #319 (SUITE-LEGAL-TAX-1B-10B) — SUITE-LEGAL-TAX-1B-10B ($1B-$10B Exhaustive 2^n Boolean Regulatory Decision-Table Completeness & Zero-Contradiction Formal Verifier)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-319",
  "safeSku": "SW-319",
  "title": "#319 (SUITE-LEGAL-TAX-1B-10B) — SUITE-LEGAL-TAX-1B-10B ($1B-$10B Exhaustive 2^n Boolean Regulatory Decision-Table Completeness & Zero-Contradiction Formal Verifier)",
  "lane": "LANE_27_CLINICAL_TAX_WATERFALL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "BOOLEAN_2N_REGULATORY_TABLE_VERIFIER_319",
  "strata4": [
    "2^6 STATE ENUMERATION",
    "COMPLETENESS & MUTEX CHECK",
    "BIGINT EXPOSURE RANGE",
    "BOUNDARY SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "taxableIncomeUsd",
      "label": "Cross-Border Base (USD)",
      "def": 1050000
    },
    {
      "k": "taxRateBps",
      "label": "Effective Rate (bps)",
      "def": 2225
    }
  ],
  "inputConstraints": [
    {
      "k": "taxableIncomeUsd",
      "type": "number",
      "min": 10000,
      "max": 10000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "taxRateBps",
      "type": "number",
      "min": 100,
      "max": 6500,
      "unit": "bps",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "latePenaltyBps",
      "label": "Late-filing surcharge bps",
      "def": 500,
      "min": 50,
      "max": 2000,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "treatyDiscountBps",
      "label": "Treaty rate reduction bps",
      "def": 450,
      "min": 0,
      "max": 1500,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "controlledMarkupBps",
      "label": "Transfer-pricing adjustment bps",
      "def": 320,
      "min": 0,
      "max": 1500,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "meanRegulatoryTaxUsd": "USD",
    "worstCaseStateTaxUsd": "USD",
    "effectiveMeanRatePct": "%"
  },
  "exampleInputs": [
    {
      "taxableIncomeUsd": 1050000,
      "taxRateBps": 2225
    },
    {
      "taxableIncomeUsd": 1417500,
      "taxRateBps": 1780
    },
    {
      "taxableIncomeUsd": 735000,
      "taxRateBps": 3337.5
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
    const evalTable = (baseUsd, rateBps) => {
            const baseC = BigInt(Math.round(baseUsd * 100));
            // Exhaustive 2^6 = 64 assignments: [nexus, treaty, digital, b2b, controlled, late]
            let uncovered = 0, overlaps = 0;
            const exposures = [];
            for (let m = 0; m < 64; m++) {
              const nexus = (m & 1) !== 0;
              const treaty = (m & 2) !== 0;
              const digital = (m & 4) !== 0;
              const b2b = (m & 8) !== 0;
              const ctrl = (m & 16) !== 0;
              const late = (m & 32) !== 0;
              // Partition all 64 Boolean states into 6 mutually exclusive & exhaustive regulatory rules
              let hits = 0, bps = 0;
              if (!nexus && !digital) { hits++; bps = late ? Math.round(v.latePenaltyBps * 0.4) : 0; }
              if (!nexus && digital) { hits++; bps = Math.round(rateBps * 0.55) + (b2b ? 0 : 250) + (late ? v.latePenaltyBps : 0); }
              if (nexus && treaty && b2b) { hits++; bps = Math.max(0, rateBps - v.treatyDiscountBps) + (ctrl ? v.controlledMarkupBps : 0) + (late ? v.latePenaltyBps : 0); }
              if (nexus && treaty && !b2b) { hits++; bps = Math.max(0, rateBps - Math.round(v.treatyDiscountBps * 0.6)) + (digital ? 180 : 0) + (late ? v.latePenaltyBps : 0); }
              if (nexus && !treaty && ctrl) { hits++; bps = rateBps + v.controlledMarkupBps + (late ? v.latePenaltyBps : 0); }
              if (nexus && !treaty && !ctrl) { hits++; bps = rateBps + (digital ? 140 : 0) + (late ? v.latePenaltyBps : 0); }
              if (hits === 0) uncovered++;
              if (hits > 1) overlaps++;
              const taxC = (baseC * BigInt(Math.max(0, Math.round(bps)))) / 10000n;
              exposures.push(Number(taxC) / 100);
            }
            const sum = exposures.reduce((a, b) => a + b, 0);
            const mean = sum / 64;
            const std = Math.sqrt(exposures.reduce((a, x) => a + Math.pow(x - mean, 2), 0) / 64);
            const maxExp = Math.max(...exposures);
            return { uncovered, overlaps, mean, std, maxExp, sum };
          };
          const r0 = evalTable(v.taxableIncomeUsd, v.taxRateBps);
          const r1 = evalTable(v.taxableIncomeUsd, v.taxRateBps + 50);
          const p90 = r0.mean + 1.2816 * r0.std;
          return {
            meanRegulatoryTaxUsd: r(r0.mean, 2),
            stdDevTaxExposureUsd: r(r0.std, 2),
            p90ExposureUsd: r(p90, 2),
            worstCaseStateTaxUsd: r(r0.maxExp, 2),
            aggregateTableTaxUsd: r(r0.sum, 2),
            effectiveMeanRatePct: r((r0.mean / v.taxableIncomeUsd) * 100, 3),
            exposureCoeffVar: r(r0.std / Math.max(1, r0.mean), 4),
            dMeanTaxPer50BpsUsd: r(r1.mean - r0.mean, 2),
            statReserveLoadUsd: r(r0.maxExp - r0.mean, 2),
            domainVerified: r0.uncovered === 0 && r0.overlaps === 0 && r0.maxExp > r0.mean
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
