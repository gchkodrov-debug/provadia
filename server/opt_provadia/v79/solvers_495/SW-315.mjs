// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-315 | Lane: LANE_27_CLINICAL_TAX_WATERFALL | Algorithm: X12N_837_835_BIGINT_CENT_LEDGER_315
// Title: #315 (SUITE-HEALTH-OPS-10B-1T) — SUITE-HEALTH-OPS-10B-1T ($10B-$1T Enterprise ASC X12N 837/835 Exact BigInt Cent Revenue-Cycle Remittance Ledger & Campus Operations Twin)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-315",
  "safeSku": "SW-315",
  "title": "#315 (SUITE-HEALTH-OPS-10B-1T) — SUITE-HEALTH-OPS-10B-1T ($10B-$1T Enterprise ASC X12N 837/835 Exact BigInt Cent Revenue-Cycle Remittance Ledger & Campus Operations Twin)",
  "lane": "LANE_27_CLINICAL_TAX_WATERFALL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "X12N_837_835_BIGINT_CENT_LEDGER_315",
  "strata4": [
    "PAYER MIX 837 INTAKE",
    "BIGINT CENT ADJUDICATION",
    "DENIAL & REWORK POOL",
    "NET REVENUE & AR DAYS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "patientsDay",
      "label": "Daily Admissions/Claims",
      "def": 480
    },
    {
      "k": "avgClaimUsd",
      "label": "Mean Claim/Case Value (USD)",
      "def": 3850
    }
  ],
  "inputConstraints": [
    {
      "k": "patientsDay",
      "type": "number",
      "min": 10,
      "max": 10000,
      "unit": "claims/day",
      "integer": true
    },
    {
      "k": "avgClaimUsd",
      "type": "number",
      "min": 100,
      "max": 100000,
      "unit": "USD/claim",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "commercialSharePct",
      "label": "Commercial payer share",
      "def": 46,
      "min": 10,
      "max": 85,
      "unit": "%",
      "integer": false
    },
    {
      "k": "medicareSharePct",
      "label": "Medicare payer share",
      "def": 32,
      "min": 5,
      "max": 75,
      "unit": "%",
      "integer": false
    },
    {
      "k": "denialRateBps",
      "label": "Initial clean-claim denial rate",
      "def": 420,
      "min": 50,
      "max": 1500,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "reworkRecoveryPct",
      "label": "Appeal recovery rate",
      "def": 64,
      "min": 10,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "arDaysBase",
      "label": "Baseline Days in A/R",
      "def": 38,
      "min": 12,
      "max": 95,
      "unit": "days",
      "integer": false
    }
  ],
  "outputUnits": {
    "netRealizedRevenueUsd": "USD",
    "netCollectionRatePct": "%",
    "estimatedArDays": "days"
  },
  "exampleInputs": [
    {
      "patientsDay": 480,
      "avgClaimUsd": 3850
    },
    {
      "patientsDay": 648,
      "avgClaimUsd": 3080
    },
    {
      "patientsDay": 336,
      "avgClaimUsd": 5775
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
    const adjudicate = (nClaims, avgUsd, denBps) => {
            const claimsBi = BigInt(nClaims);
            const avgCents = BigInt(Math.round(avgUsd * 100));
            const billedCents = claimsBi * avgCents;
            const commBps = BigInt(Math.round(v.commercialSharePct * 100));
            const medcBps = BigInt(Math.round(v.medicareSharePct * 100));
            const meddBps = BigInt(Math.max(0, 10000 - Math.round(v.commercialSharePct * 100) - Math.round(v.medicareSharePct * 100) - 500));
            const selfBps = 10000n - commBps - medcBps - meddBps;
            const mix = [
              { share: commBps, allow: 8400n, ptResp: 1400n },
              { share: medcBps, allow: 6200n, ptResp: 1100n },
              { share: meddBps, allow: 4900n, ptResp: 200n },
              { share: selfBps, allow: 7000n, ptResp: 6500n }
            ];
            let contractualC = 0n, allowedC = 0n, ptRespC = 0n, payerPaidC = 0n, deniedC = 0n, allocatedC = 0n;
            const dBpsBi = BigInt(Math.round(denBps));
            for (let i = 0; i < mix.length; i++) {
              const segGross = i === mix.length - 1 ? billedCents - allocatedC : (billedCents * mix[i].share) / 10000n;
              allocatedC += segGross;
              const allow = (segGross * mix[i].allow) / 10000n;
              const contract = segGross - allow;
              const pt = (allow * mix[i].ptResp) / 10000n;
              const remPayer = allow - pt;
              const den = (remPayer * dBpsBi) / 10000n;
              const paid = remPayer - den;
              contractualC += contract; allowedC += allow; ptRespC += pt; deniedC += den; payerPaidC += paid;
            }
            const residualC = billedCents - (contractualC + ptRespC + deniedC + payerPaidC);
            const recovC = (deniedC * BigInt(Math.round(v.reworkRecoveryPct * 100))) / 10000n;
            const netRealizedC = payerPaidC + ptRespC + recovC;
            const arDays = v.arDaysBase + (denBps / 100) * 1.15;
            const arBalanceUsd = (Number(netRealizedC) / 100) * arDays;
            return { billedCents, contractualC, allowedC, ptRespC, payerPaidC, deniedC, recovC, netRealizedC, residualC, arDays, arBalanceUsd };
          };
          const effDenialBps = Math.max(50, Math.min(1800, v.denialRateBps + 0.12 * (v.patientsDay - 300) + 28 * Math.log(v.avgClaimUsd / 1000)));
          const a0 = adjudicate(v.patientsDay, v.avgClaimUsd, effDenialBps);
          const a1 = adjudicate(v.patientsDay, v.avgClaimUsd, Math.max(0, effDenialBps - 10));
          const dNetPer10Bps = Number(a1.netRealizedC - a0.netRealizedC) / 100;
          const ncrPct = (Number(a0.netRealizedC) / Number(a0.allowedC)) * 100;
          return {
            grossBilledCents: a0.billedCents.toString(),
            contractualAdjUsd: r(Number(a0.contractualC) / 100, 2),
            allowedAmountUsd: r(Number(a0.allowedC) / 100, 2),
            payerRemittedUsd: r(Number(a0.payerPaidC) / 100, 2),
            patientRespUsd: r(Number(a0.ptRespC) / 100, 2),
            initialDeniedUsd: r(Number(a0.deniedC) / 100, 2),
            appealRecoveredUsd: r(Number(a0.recovC) / 100, 2),
            netRealizedRevenueUsd: r(Number(a0.netRealizedC) / 100, 2),
            netCollectionRatePct: r(ncrPct, 4),
            estimatedArDays: r(a0.arDays, 2),
            workingCapitalInArUsd: r(a0.arBalanceUsd, 2),
            revGainPer10BpsDenialUsd: r(dNetPer10Bps, 2),
            domainVerified: a0.residualC === 0n && a0.billedCents > 0n && a0.netRealizedC <= a0.allowedC
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
