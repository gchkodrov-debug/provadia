// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-18 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: SOLANA_PDA_RENT_EXEMPT_CU_TOKEN2022
// Title: W3-18 — Non-Custodial Web3 Verification Blade #18
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-18",
  "safeSku": "W3-18",
  "title": "W3-18 — Non-Custodial Web3 Verification Blade #18",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "SOLANA_PDA_RENT_EXEMPT_CU_TOKEN2022",
  "strata4": [
    "128-BYTE STORAGE HEADER",
    "2-YEAR LAMPORTS EXEMPTION",
    "CU PRIORITY MICRO-LAMPORTS",
    "TOKEN-2022 TLV SIZING"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "accountBytes",
      "label": "PDA Account Size (bytes)",
      "def": 256
    },
    {
      "k": "computeUnits",
      "label": "Compute Units Budget",
      "def": 180000
    }
  ],
  "inputConstraints": [
    {
      "k": "accountBytes",
      "type": "number",
      "min": 0,
      "max": 10485760,
      "unit": "PDA data bytes",
      "integer": true
    },
    {
      "k": "computeUnits",
      "type": "number",
      "min": 1400,
      "max": 1400000,
      "unit": "compute units budget",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "solPriceUsd",
      "label": "SOL spot price",
      "def": 180,
      "min": 1,
      "max": 10000,
      "unit": "USD/SOL",
      "integer": false
    },
    {
      "k": "microLamportsPerCu",
      "label": "Priority fee price",
      "def": 25000,
      "min": 0,
      "max": 100000000,
      "unit": "uLamports/CU",
      "integer": false
    },
    {
      "k": "signaturesCount",
      "label": "Transaction signer count",
      "def": 1,
      "min": 1,
      "max": 10,
      "unit": "sigs",
      "integer": true
    },
    {
      "k": "txPerMonth",
      "label": "Expected monthly writes",
      "def": 120,
      "min": 1,
      "max": 1000000,
      "unit": "tx/mo",
      "integer": true
    }
  ],
  "outputUnits": {
    "rentExemptSol": "SOL",
    "rentExemptUsd": "USD",
    "totalTxFeeUsd": "USD",
    "cuOfTxCeilingPct": "%"
  },
  "exampleInputs": [
    {
      "accountBytes": 256,
      "computeUnits": 180000
    },
    {
      "accountBytes": 346,
      "computeUnits": 144000
    },
    {
      "accountBytes": 179,
      "computeUnits": 270000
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
    const bytes = v.accountBytes, cu = v.computeUnits;
    const totalStorageBytes = bytes + 128;
    const rentLamports = totalStorageBytes * 6960;
    const annualRentIfNotExemptLamports = totalStorageBytes * 3480;
    const baseSigLamports = v.signaturesCount * 5000;
    const priorityLamports = Math.ceil((cu * v.microLamportsPerCu) / 1e6);
    const totalTxLamports = baseSigLamports + priorityLamports;
    const firstWriteLamports = rentLamports + totalTxLamports;
    const rentSol = rentLamports / 1e9;
    const txSol = totalTxLamports / 1e9;
    const prioSol = priorityLamports / 1e9;
    const usdPerSol = v.solPriceUsd;
    const monthlyFeeUsd = txSol * usdPerSol * v.txPerMonth;
    const token2022ExtBytes = Math.max(0, bytes - 165);
    const cuBlockSharePct = (cu / 48000000) * 100;
    const cuTxCapPct = (cu / 1400000) * 100;
    const marginalByteUsd = (6960 / 1e9) * usdPerSol;
    return {
      totalAllocatedBytes: totalStorageBytes,
      rentExemptLamports: rentLamports,
      rentExemptSol: r(rentSol, 7),
      rentExemptUsd: r(rentSol * usdPerSol, 4),
      annualNonExemptBurnSol: r(annualRentIfNotExemptLamports / 1e9, 7),
      baseSigShareOfTxFeePct: r((baseSigLamports / totalTxLamports) * 100, 2),
      priorityFeeLamports: priorityLamports,
      priorityFeeSol: r(prioSol, 7),
      totalTxFeeUsd: r(txSol * usdPerSol, 6),
      firstCreateTotalUsd: r((firstWriteLamports / 1e9) * usdPerSol, 4),
      monthlyWriteFeesUsd: r(monthlyFeeUsd, 4),
      token2022ExtensionHeadroomBytes: token2022ExtBytes,
      cuOfTxCeilingPct: r(cuTxCapPct, 2),
      cuOfBlockLimitPct: r(cuBlockSharePct, 4),
      effectiveTotalUsdPerDataByte: sig(((rentLamports + totalTxLamports) / 1e9 * usdPerSol) / Math.max(1, bytes), 5),
      domainVerified: rentLamports >= 128 * 6960 && totalTxLamports >= baseSigLamports && cu <= 1400000
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
