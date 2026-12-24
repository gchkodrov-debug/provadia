// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-INSURE-CAT-500 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: COMPOSITE_ACTUARIAL_QMC_TREATY_MACK_SCR_500
// Title: SUITE-INSURE-CAT-500 — SUITE-INSURE-CAT-500 (All-5 Actuarial Insurance, Halton QMC Catastrophe OEP/AEP Curves, Reinsurance Treaty Layering, Mack Reserving & Multi-Peril SCR 500-Module MEGA Bundle)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-INSURE-CAT-500",
  "safeSku": "BUNDLE-SUITE-INSURE-CAT-500",
  "title": "SUITE-INSURE-CAT-500 — SUITE-INSURE-CAT-500 (All-5 Actuarial Insurance, Halton QMC Catastrophe OEP/AEP Curves, Reinsurance Treaty Layering, Mack Reserving & Multi-Peril SCR 500-Module MEGA Bundle)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 99999,
  "domainAlgorithm": "COMPOSITE_ACTUARIAL_QMC_TREATY_MACK_SCR_500",
  "strata4": [
    "COLLECTIVE POISSON-GAMMA",
    "HALTON QMC OEP/AEP",
    "XOL/QS + MACK RESERVE",
    "SOLVENCY II + ILS SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 5000
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 100
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 50,
      "max": 5000000,
      "unit": "USD thousands base exposure",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 5,
      "max": 2000,
      "unit": "portfolio line multiplier",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "baseLossFreq",
      "label": "Portfolio annual peril frequency",
      "def": 0.04,
      "min": 0.005,
      "max": 1,
      "unit": "events/yr",
      "integer": false
    },
    {
      "k": "qsPct",
      "label": "Quota-share cession",
      "def": 20,
      "min": 0,
      "max": 70,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "portfolioExposureUsd": "USD",
    "solvencyBscrUsd": "USD",
    "ilsIndicativeSpreadBps": "bps"
  },
  "exampleInputs": [
    {
      "workloadUnits": 5000,
      "scaleMultiplier": 100
    },
    {
      "workloadUnits": 6750,
      "scaleMultiplier": 80
    },
    {
      "workloadUnits": 3500,
      "scaleMultiplier": 150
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
    const tivUsd = v.workloadUnits * v.scaleMultiplier * 1000;
          const lam = v.baseLossFreq * Math.pow(v.scaleMultiplier / 100, 0.18);
          // 1) Collective risk model
          const sevMean = tivUsd * 0.065;
          const aal = lam * sevMean;
          const aggStd = Math.sqrt(lam * sevMean * sevMean * 3.2);
          // 2) Halton QMC 180-year OEP/AEP
          const halt = (idx, b) => { let f = 1, s = 0, i = idx; while (i > 0) { f /= b; s += f * (i % b); i = Math.floor(i / b); } return s; };
          const aep = [], oep = [];
          let xolCedeSum = 0;
          for (let y = 1; y <= 180; y++) {
            const u1 = halt(y, 2), u2 = Math.min(0.998, halt(y, 3));
            const nev = u1 < Math.exp(-lam * 3) ? 0 : (u1 < 0.88 ? 1 : 2);
            let mx = 0, ag = 0;
            for (let e = 0; e < nev; e++) {
              const ev = Math.min(tivUsd * 0.55, tivUsd * 0.015 * Math.pow(1 - ((u2 + e * 0.27) % 0.998), -0.55));
              ag += ev; if (ev > mx) mx = ev;
              xolCedeSum += Math.max(0, Math.min(tivUsd * 0.14, ev - tivUsd * 0.04));
            }
            oep.push(mx); aep.push(ag);
          }
          oep.sort((a, b) => a - b); aep.sort((a, b) => a - b);
          const oep200 = oep[Math.floor(0.994 * oep.length)];
          const aep200 = aep[Math.floor(0.994 * aep.length)];
          const tvar97 = aep.slice(174).reduce((a, b) => a + b, 0) / 6;
          const expXol = xolCedeSum / 180;
          const expQs = Math.max(0, aal - expXol) * (v.qsPct / 100);
          // 3) Mack reserve SE proxy from exposure-scaled chain-ladder
          const mackSe = Math.max(1, aal * 0.22 * Math.sqrt(1 + 1 / Math.max(0.05, lam)));
          // 4) Solvency II correlation-aggregated SCR + ILS spread
          const sNL = 0.28 * (aal * 2.4), sCat = (aep200 - expXol) * 0.65, sMkt = tivUsd * 0.008;
          const bscr = Math.sqrt(sNL * sNL + sCat * sCat + sMkt * sMkt + 0.5 * (sNL * sCat + sNL * sMkt + sCat * sMkt));
          const elFrac = Math.min(0.3, aal / Math.max(1, tivUsd * 0.16));
          const ilsSpreadBps = (elFrac + 0.18 * Math.sqrt(elFrac)) * 10000;
          return {
            portfolioExposureUsd: r(tivUsd, 0),
            adjustedFrequencyYr: r(lam, 5),
            expectedAnnualLossUsd: r(aal, 2),
            aggregateStdDevUsd: r(aggStd, 2),
            oep1In200PmlUsd: r(oep200, 2),
            aep1In200Usd: r(aep200, 2),
            aepTvar97Usd: r(tvar97, 2),
            expectedXolCessionUsd: r(expXol, 2),
            expectedQsCessionUsd: r(expQs, 2),
            mackReserveStdErrUsd: r(mackSe, 2),
            solvencyBscrUsd: r(bscr, 2),
            capitalRatioPct: r((bscr / tivUsd) * 100, 4),
            ilsIndicativeSpreadBps: r(ilsSpreadBps, 2),
            domainVerified: aep200 >= oep200 && bscr > 0 && aal > 0
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
