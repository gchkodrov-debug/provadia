// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-20 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: TWO_REALM_AIRGAP_SETTLEMENT_ECONOMICS
// Title: W3-20 — Non-Custodial Web3 Verification Blade #20
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-20",
  "safeSku": "W3-20",
  "title": "W3-20 — Non-Custodial Web3 Verification Blade #20",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "TWO_REALM_AIRGAP_SETTLEMENT_ECONOMICS",
  "strata4": [
    "REGIME A 4-RAIL FEE MIX",
    "REGIME B CRYPTO-ONLY RAIL",
    "80/20 GOLDEN WALL SPLIT",
    "FIAT SAVINGS & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "softwareUsd",
      "label": "Regime A Deed Price (USD)",
      "def": 245
    },
    {
      "k": "realEstateUsd",
      "label": "Regime B Asset Price (USD)",
      "def": 4999
    }
  ],
  "inputConstraints": [
    {
      "k": "softwareUsd",
      "type": "number",
      "min": 1,
      "max": 10000000,
      "unit": "USD Regime A deed price",
      "integer": false
    },
    {
      "k": "realEstateUsd",
      "type": "number",
      "min": 100,
      "max": 1000000000,
      "unit": "USD Regime B asset price",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "coinDiscountPct",
      "label": "Regime A native coin discount",
      "def": 10,
      "min": 0,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "creatorSplitPct",
      "label": "Golden Wall creator share",
      "def": 80,
      "min": 10,
      "max": 99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "cardFeePct",
      "label": "Card processor percentage fee",
      "def": 2.9,
      "min": 0.5,
      "max": 6,
      "unit": "%",
      "integer": false
    },
    {
      "k": "cardFixedUsd",
      "label": "Card processor fixed fee",
      "def": 0.3,
      "min": 0,
      "max": 5,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "cryptoRailFeePct",
      "label": "On-chain settlement fee",
      "def": 0.35,
      "min": 0.01,
      "max": 3,
      "unit": "%",
      "integer": false
    },
    {
      "k": "escrowCompliancePct",
      "label": "Compliance escrow fee",
      "def": 0.25,
      "min": 0,
      "max": 3,
      "unit": "%",
      "integer": false
    },
    {
      "k": "regimeACardSharePct",
      "label": "Share of Regime A paid by card",
      "def": 60,
      "min": 0,
      "max": 100,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "regimeACoinPriceUsd": "USD",
    "goldenWallCreatorAUsd": "USD",
    "regimeBRailSavingsUsd": "USD",
    "blendedRailCostBps": "bps"
  },
  "exampleInputs": [
    {
      "softwareUsd": 245,
      "realEstateUsd": 4999
    },
    {
      "softwareUsd": 330.75,
      "realEstateUsd": 3999.2
    },
    {
      "softwareUsd": 171.5,
      "realEstateUsd": 7498.5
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
    const sw = v.softwareUsd, re = v.realEstateUsd;
    const coinPriceA = sw * (1 - v.coinDiscountPct / 100);
    const cardFeeA = sw * (v.cardFeePct / 100) + v.cardFixedUsd;
    const cardNetA = Math.max(0, sw - cardFeeA);
    const coinFeeA = coinPriceA * (v.cryptoRailFeePct / 100);
    const coinNetA = coinPriceA - coinFeeA;
    const wCard = v.regimeACardSharePct / 100, wCoin = 1 - wCard;
    const blendedNetA = wCard * cardNetA + wCoin * coinNetA;
    const creatorShare = v.creatorSplitPct / 100;
    const creatorAUsd = blendedNetA * creatorShare;
    const houseAUsd = blendedNetA - creatorAUsd;
    const cryptoFeeB = re * (v.cryptoRailFeePct / 100);
    const escrowFeeB = re * (v.escrowCompliancePct / 100);
    const netB = re - cryptoFeeB - escrowFeeB;
    const avoidedCardFeeB = re * (v.cardFeePct / 100) + v.cardFixedUsd;
    const railFeeSavingsB = avoidedCardFeeB - (cryptoFeeB + escrowFeeB);
    const totalPortfolioGross = sw + re;
    const totalFees = (wCard * cardFeeA + wCoin * coinFeeA) + cryptoFeeB + escrowFeeB;
    const blendedTakeRateBps = (totalFees / totalPortfolioGross) * 10000;
    const dCreatorPerSw = creatorShare * (wCard * (1 - v.cardFeePct / 100) + wCoin * (1 - v.coinDiscountPct / 100) * (1 - v.cryptoRailFeePct / 100));
    return {
      regimeACoinPriceUsd: r(coinPriceA, 2),
      regimeACardNetUsd: r(cardNetA, 2),
      regimeACoinNetUsd: r(coinNetA, 2),
      regimeABlendedNetUsd: r(blendedNetA, 2),
      goldenWallCreatorAUsd: r(creatorAUsd, 2),
      goldenWallHouseAUsd: r(houseAUsd, 2),
      regimeBCryptoFeeUsd: r(cryptoFeeB, 2),
      regimeBEscrowFeeUsd: r(escrowFeeB, 2),
      regimeBNetSettlementUsd: r(netB, 2),
      regimeBAvoidedCardFeeUsd: r(avoidedCardFeeB, 2),
      regimeBRailSavingsUsd: r(railFeeSavingsB, 2),
      portfolioGrossVolumeUsd: r(totalPortfolioGross, 2),
      blendedRailCostBps: r(blendedTakeRateBps, 2),
      realmValueMultipleBOverA: r(re / sw, 3),
      creatorNetPctOfPortfolio: r((creatorAUsd / totalPortfolioGross) * 100, 3),
      buyerCoinDiscountUsd: r(sw - coinPriceA, 2),
      domainVerified: netB > 0 && blendedNetA > 0 && Math.abs(creatorAUsd + houseAUsd - blendedNetA) < 0.02
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
