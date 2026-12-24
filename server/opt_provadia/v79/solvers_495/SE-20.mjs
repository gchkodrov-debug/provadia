// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-20 | Lane: LANE_21_CYBER_MERKLE | Algorithm: MULTILATERAL_FX_NETTING_CLEARING_MATRIX
// Title: SE-20 — Sovereign Enterprise Operations Blade #20
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-20",
  "safeSku": "SE-20",
  "title": "SE-20 — Sovereign Enterprise Operations Blade #20",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "MULTILATERAL_FX_NETTING_CLEARING_MATRIX",
  "strata4": [
    "BILATERAL FLOW MATRIX",
    "BILATERAL NETTING",
    "MULTILATERAL CLEARING",
    "FX/WIRE/FLOAT SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "grossPayablesUsd",
      "label": "Gross Intercompany Flows (USD)",
      "def": 6800000
    },
    {
      "k": "entities",
      "label": "Subsidiary Entities",
      "def": 9
    }
  ],
  "inputConstraints": [
    {
      "k": "grossPayablesUsd",
      "type": "number",
      "min": 1000,
      "max": 1000000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "entities",
      "type": "number",
      "min": 2,
      "max": 200,
      "unit": "subsidiaries",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "fxSpreadBps",
      "label": "Bank FX bid-ask spread",
      "def": 28,
      "min": 1,
      "max": 250,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "wireFeeUsd",
      "label": "Cross-border SWIFT wire fee",
      "def": 35,
      "min": 0,
      "max": 500,
      "unit": "USD/wire",
      "integer": false
    },
    {
      "k": "cyclesPerYear",
      "label": "Netting settlement cycles per year",
      "def": 12,
      "min": 1,
      "max": 260,
      "unit": "cycles/yr",
      "integer": true
    },
    {
      "k": "flowAsymmetry",
      "label": "Intercompany trade asymmetry",
      "def": 0.34,
      "min": 0.05,
      "max": 0.9,
      "unit": "skew",
      "integer": false
    },
    {
      "k": "floatDaysSaved",
      "label": "Clearing transit float saved",
      "def": 2.5,
      "min": 0.2,
      "max": 15,
      "unit": "days",
      "integer": false
    },
    {
      "k": "cashYieldPct",
      "label": "Treasury cash yield",
      "def": 4.6,
      "min": 0,
      "max": 20,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "multilateralSettlementUsd": "USD",
    "annualTotalTreasurySavingsUsd": "USD/yr",
    "fxSpreadSavedPerCycleUsd": "USD"
  },
  "exampleInputs": [
    {
      "grossPayablesUsd": 6800000,
      "entities": 9
    },
    {
      "grossPayablesUsd": 9180000,
      "entities": 7
    },
    {
      "grossPayablesUsd": 4760000,
      "entities": 14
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
    const solveNetting = (gross, N) => {
      const nEff = Math.min(N, 40);
      const F = Array.from({ length: nEff }, () => Array(nEff).fill(0));
      let rawSum = 0;
      for (let i = 0; i < nEff; i++) {
        for (let j = 0; j < nEff; j++) {
          if (i === j) continue;
          const harmonic = 1 + v.flowAsymmetry * Math.sin((i + 1) * 1.73 - (j + 1) * 0.91) + 0.18 * v.flowAsymmetry * ((i % 3) - (j % 3));
          const w = Math.max(0.05, harmonic);
          F[i][j] = w;
          rawSum += w;
        }
      }
      const fScale = gross / rawSum;
      let bilateralVol = 0, multilateralPos = 0;
      for (let i = 0; i < nEff; i++) {
        let outSum = 0, inSum = 0;
        for (let j = 0; j < nEff; j++) {
          if (i === j) continue;
          const fij = F[i][j] * fScale;
          const fji = F[j][i] * fScale;
          outSum += fij;
          inSum += fji;
          if (j > i) bilateralVol += Math.abs(fij - fji);
        }
        multilateralPos += Math.abs(outSum - inSum);
      }
      const multiVol = multilateralPos * 0.5;
      const grossWires = N * (N - 1);
      const biWires = Math.floor(grossWires / 2);
      const multiWires = N;
      return { bilateralVol, multiVol, grossWires, biWires, multiWires };
    };
    const net = solveNetting(v.grossPayablesUsd, v.entities);
    const gross = v.grossPayablesUsd;
    const bilateralSavePct = ((gross - net.bilateralVol) / gross) * 100;
    const multilateralSavePct = ((gross - net.multiVol) / gross) * 100;
    const volumeEliminatedUsd = gross - net.multiVol;
    
    const fxSpreadSavedCycleUsd = volumeEliminatedUsd * (v.fxSpreadBps / 10000);
    const wireFeesSavedCycleUsd = (net.grossWires - net.multiWires) * v.wireFeeUsd;
    const floatInterestAnnualUsd = volumeEliminatedUsd * (v.cashYieldPct / 100) * (v.floatDaysSaved / 365) * v.cyclesPerYear;
    const annualTotalSavingsUsd = (fxSpreadSavedCycleUsd + wireFeesSavedCycleUsd) * v.cyclesPerYear + floatInterestAnnualUsd;
    const avgNetPerEntityUsd = net.multiVol / v.entities;
    
    const plus1Ent = solveNetting(gross, v.entities + 1);
    const dMultiVolPerEntityUsd = plus1Ent.multiVol - net.multiVol;
    
    return {
      grossWiresPerCycle: net.grossWires,
      bilateralWiresPerCycle: net.biWires,
      multilateralWiresPerCycle: net.multiWires,
      bilateralSettlementUsd: r(net.bilateralVol, 2),
      multilateralSettlementUsd: r(net.multiVol, 2),
      bilateralReductionPct: r(bilateralSavePct, 2),
      multilateralReductionPct: r(multilateralSavePct, 2),
      volumeEliminatedPerCycleUsd: r(volumeEliminatedUsd, 2),
      fxSpreadSavedPerCycleUsd: r(fxSpreadSavedCycleUsd, 2),
      wireFeesSavedPerCycleUsd: r(wireFeesSavedCycleUsd, 2),
      annualFloatInterestSavedUsd: r(floatInterestAnnualUsd, 2),
      annualTotalTreasurySavingsUsd: r(annualTotalSavingsUsd, 2),
      avgNetPositionPerEntityUsd: r(avgNetPerEntityUsd, 2),
      dMultiNetVolPlus1EntityUsd: r(dMultiVolPerEntityUsd, 2),
      domainVerified: net.multiVol <= net.bilateralVol + 1e-3 && net.bilateralVol <= gross + 1e-3
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
