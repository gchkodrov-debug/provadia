// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: WA03 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: WA03_LIVING_MINT_PQC_DEED_ECONOMICS
// Title: WA03 — The Living Mint & 1/1 Deed Examiner (File 285 · -20% Coin Advantage)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "WA03",
  "safeSku": "WA03",
  "title": "WA03 — The Living Mint & 1/1 Deed Examiner (File 285 · -20% Coin Advantage)",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "CORE_FLAGSHIP",
  "track": "PURE_WEB3",
  "priceUsd": 245,
  "domainAlgorithm": "WA03_LIVING_MINT_PQC_DEED_ECONOMICS",
  "strata4": [
    "4-RAIL -20% COIN PRICING",
    "80/20 GOLDEN WALL SPLIT",
    "HYBRID PQC DEED STORAGE",
    "BATCH MERKLE AMORTIZATION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "deedCount",
      "label": "1/1 Deed Quantity",
      "def": 1
    },
    {
      "k": "fiatPriceUsd",
      "label": "Deed List Price (USD)",
      "def": 245
    }
  ],
  "inputConstraints": [
    {
      "k": "deedCount",
      "type": "number",
      "min": 1,
      "max": 10000,
      "unit": "1/1 deeds minted",
      "integer": true
    },
    {
      "k": "fiatPriceUsd",
      "type": "number",
      "min": 1,
      "max": 1000000,
      "unit": "USD deed list price",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "coinDiscountPct",
      "label": "Native coin checkout discount",
      "def": 20,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "creatorSharePct",
      "label": "Golden Wall creator split",
      "def": 80,
      "min": 10,
      "max": 99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "pqcSigBytesPerDeed",
      "label": "Dilithium3+Ed25519 signature bytes",
      "def": 3357,
      "min": 64,
      "max": 16384,
      "unit": "bytes",
      "integer": true
    },
    {
      "k": "cardFeePct",
      "label": "Fiat card fee percent",
      "def": 2.9,
      "min": 0.5,
      "max": 6,
      "unit": "%",
      "integer": false
    },
    {
      "k": "cardFixedUsd",
      "label": "Fiat card fixed fee",
      "def": 0.3,
      "min": 0,
      "max": 5,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "solPriceUsd",
      "label": "SOL price for PDA mint rent",
      "def": 180,
      "min": 1,
      "max": 10000,
      "unit": "USD/SOL",
      "integer": false
    }
  ],
  "outputUnits": {
    "fiatGrossTotalUsd": "USD",
    "coinDiscountedTotalUsd": "USD",
    "pqcMintRentSol": "SOL",
    "pqcMintRentUsd": "USD"
  },
  "exampleInputs": [
    {
      "deedCount": 1,
      "fiatPriceUsd": 245
    },
    {
      "deedCount": 3,
      "fiatPriceUsd": 196
    },
    {
      "deedCount": 5,
      "fiatPriceUsd": 367.5
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const qty = v.deedCount, price = v.fiatPriceUsd;
    const fiatGross = qty * price;
    const coinGross = fiatGross * (1 - v.coinDiscountPct / 100);
    const buyerSavings = fiatGross - coinGross;
    const cardFee = fiatGross * (v.cardFeePct / 100) + v.cardFixedUsd;
    const fiatNet = Math.max(0, fiatGross - cardFee);
    const cFrac = v.creatorSharePct / 100;
    const creatorFiat = fiatNet * cFrac, houseFiat = fiatNet - creatorFiat;
    const creatorCoin = coinGross * cFrac, houseCoin = coinGross - creatorCoin;
    const bytesPerDeed = v.pqcSigBytesPerDeed + 128;
    const totalPqcBytes = qty * bytesPerDeed;
    const mintRentSol = (totalPqcBytes * 6960) / 1e9;
    const mintRentUsd = mintRentSol * v.solPriceUsd;
    const merkleProofBytes = Math.ceil(Math.log2(Math.max(2, qty))) * 32;
    const unitMarginFiatUsd = (fiatNet - mintRentUsd) / qty;
    const unitMarginCoinUsd = (coinGross - mintRentUsd) / qty;
    const rentShareOfCoinPct = (mintRentUsd / coinGross) * 100;
    return {
      fiatGrossTotalUsd: r(fiatGross, 2),
      coinDiscountedTotalUsd: r(coinGross, 2),
      buyerCoinSavingsUsd: r(buyerSavings, 2),
      cardProcessingFeeUsd: r(cardFee, 2),
      goldenWallCreatorFiatUsd: r(creatorFiat, 2),
      goldenWallHouseFiatUsd: r(houseFiat, 2),
      goldenWallCreatorCoinUsd: r(creatorCoin, 2),
      goldenWallHouseCoinUsd: r(houseCoin, 2),
      pqcDeedStorageBytes: totalPqcBytes,
      pqcMintRentSol: r(mintRentSol, 6),
      pqcMintRentUsd: r(mintRentUsd, 4),
      batchMerkleProofBytes: merkleProofBytes,
      unitNetMarginFiatUsd: r(unitMarginFiatUsd, 2),
      unitNetMarginCoinUsd: r(unitMarginCoinUsd, 2),
      mintRentShareOfCoinPct: r(rentShareOfCoinPct, 4),
      domainVerified: coinGross < fiatGross && Math.abs(creatorCoin + houseCoin - coinGross) < 0.02
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
