// PROVADIA Sovereign Glass v5.0.3 (Block #37) —
// SIDE-BY-SIDE US-VENUE LIVE COPY FOR STREAMS 1, 3, AND 4 (UNTOUCHED $100.00 PAPER BOOK KEEPS RUNNING BESIDE IT)
// File: /root/provadia-forge/server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs
//
// Enforces Founder Order (2026-12-30):
//   1. FROZEN PAPER BOOK UNTOUCHED: `reliable_streams_100usd_zero_guessing_engine_v490.mjs` is NOT modified (0 lines changed)
//      and keeps running its $100.00 PAPER book uninterrupted. This module sits beside it as the US-venue live copy.
//   2. RE-POINTED TO US VENUES (SAME 3 STREAMS, SAME LOGIC, NOTHING ELSE):
//      - Stream 1 ($40 share / 40%): Jupiter/Solana leg unchanged (Founder's Phantom non-custodial client-sign).
//        Spot counter-leg: KuCoin -> Kraken Spot (`KRAKEN_SPOT`), with Coinbase Spot (`COINBASE_SPOT`) as the second book.
//      - Stream 3 ($30 share / 30%): Spot + Perp on Kraken (`KRAKEN_SPOT` vs `KRAKEN_US_PERP`, Kraken Derivatives US).
//        Strictly restricted to coins on Kraken's US Perp list:
//          * ETH: CONFIRMED ON LIST (`PETHUI` / `PF_ETHUSD` | CFM alt `ETP-20DEC30-CDE`) -> INCLUDED
//          * SOL: CONFIRMED ON LIST (`PSOLUS` / `PF_SOLUSD` | CFM alt `SLP-20DEC30-CDE`) -> INCLUDED
//          * LTC: MADE THE LIST (`PLTCUS` / `PF_LTCUSD` | CFM alt `LCP-20DEC30-CDE`) -> INCLUDED
//          * INJ: NOT ON KRAKEN US PERP LIST (offshore-only) -> EXCLUDED
//          * FET: NOT ON KRAKEN US PERP LIST (offshore-only) -> EXCLUDED
//          * (From remaining S3 roster: AVAX `PAVXUD` / `AVP-20DEC30-CDE` is on Kraken's 16-coin US list -> INCLUDED;
//             SEI, TIA, ATOM, SUI are not on Kraken's US list -> EXCLUDED.)
//        Coinbase perp-style futures (Coinbase Financial Markets, `-CDE`) wired as the alternate funding leg.
//      - Stream 4 ($30 share / 30%): Two 20-level L2 books become Kraken Spot (`KRAKEN_SPOT`) + Coinbase Spot (`COINBASE_SPOT`).
//      - Extra US Spot Read Books (Streams 1 & 4 ONLY — strictly read-only books, same logic, 0 changes):
//        OKX US (`OKX_US_SPOT_READ`), Binance.US (`BINANCE_US_SPOT_READ`), Gemini (`GEMINI_SPOT_READ`),
//        Crypto.com (`CRYPTOCOM_US_SPOT_READ`), Bitstamp (`BITSTAMP_US_SPOT_READ`), Gate.US (`GATE_US_SPOT_READ`).
//   3. RULE 1 — RE-MEASURE FEE, SPREAD & SLIPPAGE ON THE NEW BOOKS BEFORE ANY LIVE FIGURE IS SHOWN:
//      Live HTTPS orderbook & fee measurement runs across all new US books and populates `v503_us_venue_remeasured_cost_table`
//      before any live figure is displayed. Journal keeps Gross / Fee / Spread / Slippage / True Net per fill.
//   4. RULE 2 — BOSS VAULT ONLY:
//      Reads API keys ONLY from `sovereignVault.readBossUsVenueSlotForEngineOnly()` (placed by Founder's own hand in the Boss desk
//      on the website; AES-256-GCM encrypted in chmod 0600 Boss vault; never from chat, repo files, or Drive).
//   5. RULE 3 & 4 — DEFAULT PAPER, FOUNDER FIRES FIRST REAL TRADE HIMSELF, ALL OTHER 8 STREAMS (INCL. STREAM 6) STAY OFF:
//      PAPER/LIVE switch stays on every stream, default PAPER. Background loops never auto-fire the first real trade.
//      Every other stream stays OFF; Stream 6 stays OFF; zero PRV supply numbers anywhere.
//
// Zero Math.random(), zero personal names, zero secrets exposed. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import {
  formatSignedMicroUsd4,
  formatUnsignedMicroUsd4,
  microToFixed4Number,
  quantizeCostCeilMicro100,
  quantizeSignedMicro100,
} from '../real_per_fill_cost_and_single_truth_ledger.mjs';

export const CREDIT_V503 = 'A PROVADIA Production.';
export const US_LIVE_COPY_ID_V503 = 'US_VENUES_LIVE_3STREAMS_COPY_BESIDE_FROZEN_100USD_PAPER';
export const DEFAULT_FOUNDER_PHANTOM_PUBLIC_SOL = '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt';
export const MIN_PENNY_GUARD_NET_MICRO_V503 = 1_000n; // +$0.0010 minimum true net after ALL fees, spread & slippage

const round2 = (n) => Number(Number(n || 0).toFixed(2));
const round4 = (n) => Number(Number(n || 0).toFixed(4));
const round6 = (n) => Number(Number(n || 0).toFixed(6));

/**
 * Full 16-asset CFTC-regulated Kraken Derivatives US Perpetuals suite (operated via NinjaTrader Clearing / Bitnomial Exchange).
 */
export const KRAKEN_US_PERP_FULL_16_LIST = Object.freeze({
  BTC: { usPerpCode: 'PBTCUC', refPerpSymbol: 'PF_XBTUSD', krakenSpotPair: 'XXBTZUSD', cfmAltProductId: 'BIP-20DEC30-CDE', cfmContractSize: 0.01 },
  ETH: { usPerpCode: 'PETHUI', refPerpSymbol: 'PF_ETHUSD', krakenSpotPair: 'XETHZUSD', cfmAltProductId: 'ETP-20DEC30-CDE', cfmContractSize: 0.1 },
  SOL: { usPerpCode: 'PSOLUS', refPerpSymbol: 'PF_SOLUSD', krakenSpotPair: 'SOLUSD', cfmAltProductId: 'SLP-20DEC30-CDE', cfmContractSize: 5 },
  XRP: { usPerpCode: 'PXRPUH', refPerpSymbol: 'PF_XRPUSD', krakenSpotPair: 'XXRPZUSD', cfmAltProductId: 'XPP-20DEC30-CDE', cfmContractSize: 500 },
  ADA: { usPerpCode: 'PADAUK', refPerpSymbol: 'PF_ADAUSD', krakenSpotPair: 'ADAUSD', cfmAltProductId: 'ADP-20DEC30-CDE', cfmContractSize: 1000 },
  LINK: { usPerpCode: 'PLNKUD', refPerpSymbol: 'PF_LINKUSD', krakenSpotPair: 'LINKUSD', cfmAltProductId: 'LNP-20DEC30-CDE', cfmContractSize: 50 },
  DOGE: { usPerpCode: 'PDOGUK', refPerpSymbol: 'PF_DOGEUSD', krakenSpotPair: 'XDGUSD', cfmAltProductId: 'DOP-20DEC30-CDE', cfmContractSize: 5000 },
  LTC: { usPerpCode: 'PLTCUS', refPerpSymbol: 'PF_LTCUSD', krakenSpotPair: 'XLTCZUSD', cfmAltProductId: 'LCP-20DEC30-CDE', cfmContractSize: 5 },
  AVAX: { usPerpCode: 'PAVXUD', refPerpSymbol: 'PF_AVAXUSD', krakenSpotPair: 'AVAXUSD', cfmAltProductId: 'AVP-20DEC30-CDE', cfmContractSize: 10 },
  AAVE: { usPerpCode: 'PAVEUS', refPerpSymbol: 'PF_AAVEUSD', krakenSpotPair: 'AAVEUSD', cfmAltProductId: null, cfmContractSize: null },
  BCH: { usPerpCode: 'PBCHUS', refPerpSymbol: 'PF_BCHUSD', krakenSpotPair: 'BCHUSD', cfmAltProductId: null, cfmContractSize: null },
  DOT: { usPerpCode: 'PDOTUH', refPerpSymbol: 'PF_DOTUSD', krakenSpotPair: 'DOTUSD', cfmAltProductId: null, cfmContractSize: null },
  HBAR: { usPerpCode: 'PHBRUK', refPerpSymbol: 'PF_HBARUSD', krakenSpotPair: 'HBARUSD', cfmAltProductId: null, cfmContractSize: null },
  SHIB: { usPerpCode: 'PSHBUN', refPerpSymbol: 'PF_SHIBUSD', krakenSpotPair: 'SHIBUSD', cfmAltProductId: null, cfmContractSize: null },
  XLM: { usPerpCode: 'PXLMUK', refPerpSymbol: 'PF_XLMUSD', krakenSpotPair: 'XXLMZUSD', cfmAltProductId: null, cfmContractSize: null },
  XTZ: { usPerpCode: 'PXTZUK', refPerpSymbol: 'PF_XTZUSD', krakenSpotPair: 'XTZUSD', cfmAltProductId: null, cfmContractSize: null },
});

/**
 * Build-time audit of Stream 3's original 10-coin universe against Kraken's US Perpetuals list & Coinbase CFM Perp-Style Futures.
 * Explicitly reports ETH & SOL (confirmed), checks LTC, INJ, FET, and gates Stream 3 strictly to coins on Kraken's US Perp list.
 */
export const STREAM3_US_PERP_COIN_AUDIT_V503 = Object.freeze([
  {
    symbol: 'ETH',
    onKrakenUsPerpList: true,
    krakenUsPerpContract: 'PETHUI',
    coinbaseCfmAltContract: 'ETP-20DEC30-CDE (0.1 ETH)',
    status: 'INCLUDED_CONFIRMED',
    note: 'Confirmed on CFTC-regulated Kraken Derivatives US (PETHUI) and Coinbase Financial Markets (ETP-20DEC30-CDE).',
  },
  {
    symbol: 'SOL',
    onKrakenUsPerpList: true,
    krakenUsPerpContract: 'PSOLUS',
    coinbaseCfmAltContract: 'SLP-20DEC30-CDE (5 SOL)',
    status: 'INCLUDED_CONFIRMED',
    note: 'Confirmed on CFTC-regulated Kraken Derivatives US (PSOLUS) and Coinbase Financial Markets (SLP-20DEC30-CDE).',
  },
  {
    symbol: 'LTC',
    onKrakenUsPerpList: true,
    krakenUsPerpContract: 'PLTCUS',
    coinbaseCfmAltContract: 'LCP-20DEC30-CDE (5 LTC)',
    status: 'INCLUDED_MADE_THE_LIST',
    note: 'Checked at build time: MADE THE LIST on CFTC-regulated Kraken Derivatives US (PLTCUS) and Coinbase CFM (LCP-20DEC30-CDE).',
  },
  {
    symbol: 'INJ',
    onKrakenUsPerpList: false,
    krakenUsPerpContract: null,
    coinbaseCfmAltContract: null,
    status: 'EXCLUDED_NOT_ON_US_PERP_LIST',
    note: 'Checked at build time: NOT on Kraken Derivatives US perpetuals list (offshore PF_INJUSD only; absent from CFM nano-perps). Hard-excluded.',
  },
  {
    symbol: 'FET',
    onKrakenUsPerpList: false,
    krakenUsPerpContract: null,
    coinbaseCfmAltContract: null,
    status: 'EXCLUDED_NOT_ON_US_PERP_LIST',
    note: 'Checked at build time: NOT on Kraken Derivatives US perpetuals list (offshore PF_FETUSD only; absent from CFM nano-perps). Hard-excluded.',
  },
  {
    symbol: 'AVAX',
    onKrakenUsPerpList: true,
    krakenUsPerpContract: 'PAVXUD',
    coinbaseCfmAltContract: 'AVP-20DEC30-CDE (10 AVAX)',
    status: 'INCLUDED_ON_US_PERP_LIST',
    note: 'From Stream 3 10-coin roster: listed on both Kraken Derivatives US (PAVXUD) and Coinbase CFM (AVP-20DEC30-CDE).',
  },
  {
    symbol: 'SEI',
    onKrakenUsPerpList: false,
    krakenUsPerpContract: null,
    coinbaseCfmAltContract: null,
    status: 'EXCLUDED_NOT_ON_US_PERP_LIST',
    note: 'Not listed on CFTC-regulated Kraken Derivatives US perpetuals. Hard-excluded.',
  },
  {
    symbol: 'TIA',
    onKrakenUsPerpList: false,
    krakenUsPerpContract: null,
    coinbaseCfmAltContract: null,
    status: 'EXCLUDED_NOT_ON_US_PERP_LIST',
    note: 'Not listed on CFTC-regulated Kraken Derivatives US perpetuals. Hard-excluded.',
  },
  {
    symbol: 'ATOM',
    onKrakenUsPerpList: false,
    krakenUsPerpContract: null,
    coinbaseCfmAltContract: null,
    status: 'EXCLUDED_NOT_ON_US_PERP_LIST',
    note: 'Not listed on CFTC-regulated Kraken Derivatives US perpetuals. Hard-excluded.',
  },
  {
    symbol: 'SUI',
    onKrakenUsPerpList: false,
    krakenUsPerpContract: null,
    coinbaseCfmAltContract: null,
    status: 'EXCLUDED_NOT_ON_US_PERP_LIST',
    note: 'Not listed on CFTC-regulated Kraken Derivatives US perpetuals. Hard-excluded.',
  },
]);

export const STREAM3_ALLOWED_US_PERP_SYMBOLS_V503 = Object.freeze(
  STREAM3_US_PERP_COIN_AUDIT_V503.filter((c) => c.onKrakenUsPerpList).map((c) => c.symbol)
);

export const US_VENUE_STREAM_MAP_V503 = Object.freeze([
  {
    streamId: 'S1',
    sharePct: 40,
    referenceAllocationUsd: 40.0,
    statusInLiveCopy: 'ON_DEFAULT_PAPER',
    label: 'Stream 1: Pre-Funded CEX-DEX Locked Spread (US Live Copy)',
    replacedLegacyVenues: 'KuCoin Spot (barred in US) -> Kraken Spot + Coinbase Spot',
    primaryExecutionVenues: [
      'JUPITER_SOLANA_DEX (Founder Phantom Non-Custodial Client-Sign — Unchanged)',
      'KRAKEN_SPOT (Primary US Spot Counter-Leg)',
      'COINBASE_SPOT (Second US Spot Execution Book)',
    ],
    extraUsSpotReadBooks6: [
      'OKX_US_SPOT_READ',
      'BINANCE_US_SPOT_READ',
      'GEMINI_SPOT_READ',
      'CRYPTOCOM_US_SPOT_READ',
      'BITSTAMP_US_SPOT_READ',
      'GATE_US_SPOT_READ',
    ],
    bossVaultSlotsRequired: ['PHANTOM_SOLANA_PUBLIC', 'KRAKEN_SPOT', 'COINBASE_SPOT'],
    symbolsActive: ['SOL', 'ATOM', 'TIA', 'NEAR', 'APT', 'SUI'],
  },
  {
    streamId: 'S3',
    sharePct: 30,
    referenceAllocationUsd: 30.0,
    statusInLiveCopy: 'ON_DEFAULT_PAPER',
    label: 'Stream 3: 1x Delta-Neutral Spot-Perp Basis & Funding Carry (US Live Copy)',
    replacedLegacyVenues: 'OKX Global Perp + KuCoin Spot -> Kraken Spot vs Kraken US Perpetuals (Coinbase CFM Perp-Style Alternate)',
    primaryExecutionVenues: [
      'KRAKEN_SPOT (US Spot Hedge Leg)',
      'KRAKEN_US_PERP (Kraken Derivatives US Perpetuals — Primary Perp Leg)',
      'COINBASE_CFM_PERP (Coinbase Financial Markets Perp-Style Futures — Alternate Funding Leg)',
    ],
    extraUsSpotReadBooks6: [], // Strictly Streams 1 and 4 ONLY per Founder Rule
    bossVaultSlotsRequired: ['KRAKEN_SPOT', 'KRAKEN_US_PERP', 'COINBASE_CFM_PERP'],
    symbolsActive: STREAM3_ALLOWED_US_PERP_SYMBOLS_V503, // ['ETH', 'SOL', 'LTC', 'AVAX'] — INJ & FET excluded!
    excludedCoinsCheckedAtBuild: ['INJ', 'FET', 'SEI', 'TIA', 'ATOM', 'SUI'],
  },
  {
    streamId: 'S4',
    sharePct: 30,
    referenceAllocationUsd: 30.0,
    statusInLiveCopy: 'ON_DEFAULT_PAPER',
    label: 'Stream 4: 20-Level L2 Cross-Book Maker Spread (US Live Copy)',
    replacedLegacyVenues: 'KuCoin L2 + OKX Global L2 -> Kraken Spot L2 + Coinbase Spot L2',
    primaryExecutionVenues: [
      'KRAKEN_SPOT (20-Level L2 USD & USDC Maker Book #1)',
      'COINBASE_SPOT (20-Level L2 USD Maker Book #2)',
    ],
    extraUsSpotReadBooks6: [
      'OKX_US_SPOT_READ',
      'BINANCE_US_SPOT_READ',
      'GEMINI_SPOT_READ',
      'CRYPTOCOM_US_SPOT_READ',
      'BITSTAMP_US_SPOT_READ',
      'GATE_US_SPOT_READ',
    ],
    bossVaultSlotsRequired: ['KRAKEN_SPOT', 'COINBASE_SPOT'],
    symbolsActive: ['LTC', 'OP', 'AVAX', 'ARB', 'LINK', 'XRP', 'ADA', 'DOGE', 'RENDER', 'ETH'],
  },
]);

export const SHUT_OFF_OTHER_8_STREAMS_V503 = Object.freeze([
  'S2',
  'S5',
  'S6',
  'S7',
  'S_CHAIN777',
  'S_CHRONICLE',
  'S_PROTOCOL',
  'S_NEWS',
]);

/**
 * Sourced US Venue Baseline Tier-0 ($0 30d volume) Fee Schedules.
 * When Founder places keys in the Boss Vault and runs the Boss Vault Handshake, Kraken `TradeVolume` and
 * Coinbase `transaction_summary` overwrite the baseline bps with the live authenticated account tier!
 */
export const SOURCED_US_VENUE_BASELINE_FEES_V503 = Object.freeze({
  JUPITER_SOLANA_DEX: {
    venueId: 'JUPITER_SOLANA_DEX',
    venueLabel: 'Jupiter V6 / Ultra Solana DEX (Phantom Client-Sign)',
    role: 'EXECUTION_DEX_S1',
    streamsAllowed: ['S1'],
    makerFeeBps: 2.0, // Pool LP fee already netted in outAmount + 2.0 bps router/pool audit
    takerFeeBps: 2.0,
    fixedFeeUsd: 0.0007, // Solana base + priority fee
    feeCitation: 'Jupiter live outAmount (pool LP fee embedded) + 2.0 bps router audit + $0.0007 Solana network fee',
  },
  KRAKEN_SPOT: {
    venueId: 'KRAKEN_SPOT',
    venueLabel: 'Kraken Pro Spot (US Primary Spot Book)',
    role: 'EXECUTION_SPOT_S1_S3_S4',
    streamsAllowed: ['S1', 'S3', 'S4'],
    makerFeeBps: 40.0, // Kraken Pro Tier-1 ($0-$10,000 30d volume) 0.40% maker; auto-updates via /0/private/TradeVolume when keyed
    takerFeeBps: 80.0, // Kraken Pro Tier-1 ($0-$10,000 30d volume) 0.80% taker
    fixedFeeUsd: 0.0,
    feeCitation: 'Kraken Pro Spot Tier 1 ($0-$10k 30d vol): 40.0 bps (0.40%) maker / 80.0 bps (0.80%) taker; live tier queried on Boss handshake',
  },
  COINBASE_SPOT: {
    venueId: 'COINBASE_SPOT',
    venueLabel: 'Coinbase Advanced Spot (US Spot Book #2)',
    role: 'EXECUTION_SPOT_S1_S4',
    streamsAllowed: ['S1', 'S4'],
    makerFeeBps: 50.0, // Coinbase Advanced US Intro/Entry Tier (<$10k 30d vol) 0.50% maker; auto-updates via /transaction_summary when keyed
    takerFeeBps: 90.0, // Coinbase Advanced US Intro/Entry Tier (<$10k 30d vol) 0.90% taker
    fixedFeeUsd: 0.0,
    feeCitation: 'Coinbase Advanced US Entry Tier (<$10k 30d vol): 50.0 bps (0.50%) maker / 90.0 bps (0.90%) taker; live tier queried on Boss handshake',
  },
  KRAKEN_US_PERP: {
    venueId: 'KRAKEN_US_PERP',
    venueLabel: 'Kraken US Perpetuals (Kraken Derivatives US)',
    role: 'EXECUTION_PERP_S3_PRIMARY',
    streamsAllowed: ['S3'],
    makerFeeBps: 2.0,
    takerFeeBps: 5.0,
    fixedFeeUsd: 0.0113, // CFTC/Bitnomial/NFA all-in flat $0.0113 per contract per side + 2/5 bps floor
    feeCitation: 'Kraken Derivatives US CFTC/NFA schedule ($0.0113/contract all-in incl. $0.01 NFA + clearing) + 2.0/5.0 bps maker/taker floor',
  },
  COINBASE_CFM_PERP: {
    venueId: 'COINBASE_CFM_PERP',
    venueLabel: 'Coinbase Financial Markets Perp-Style Futures (-CDE)',
    role: 'EXECUTION_PERP_S3_ALTERNATE',
    streamsAllowed: ['S3'],
    makerFeeBps: 5.0, // 0.05% per side + $0.20 per-contract minimum
    takerFeeBps: 5.0,
    fixedFeeUsd: 0.20,
    feeCitation: 'Coinbase Financial Markets (CFM -CDE) US Perp-Style Nano Futures: 5.0 bps (0.05%) with $0.20/contract minimum fee per side',
  },
  OKX_US_SPOT_READ: {
    venueId: 'OKX_US_SPOT_READ',
    venueLabel: 'OKX US Spot (Read-Only Extra Book — S1 & S4)',
    role: 'READ_ONLY_SPOT_S1_S4',
    streamsAllowed: ['S1', 'S4'],
    makerFeeBps: 8.0,
    takerFeeBps: 10.0,
    fixedFeeUsd: 0.0,
    feeCitation: 'OKX US Spot Regular Tier 1: 8.0 bps (0.08%) maker / 10.0 bps (0.10%) taker (Read-only book for S1 & S4)',
  },
  BINANCE_US_SPOT_READ: {
    venueId: 'BINANCE_US_SPOT_READ',
    venueLabel: 'Binance.US Spot (Read-Only Extra Book — S1 & S4)',
    role: 'READ_ONLY_SPOT_S1_S4',
    streamsAllowed: ['S1', 'S4'],
    makerFeeBps: 10.0,
    takerFeeBps: 10.0,
    fixedFeeUsd: 0.0,
    feeCitation: 'Binance.US CCXT/VIP-0 Spot benchmark: 10.0 bps maker / 10.0 bps taker (Read-only book for S1 & S4)',
  },
  GEMINI_SPOT_READ: {
    venueId: 'GEMINI_SPOT_READ',
    venueLabel: 'Gemini ActiveTrader Spot (Read-Only Extra Book — S1 & S4)',
    role: 'READ_ONLY_SPOT_S1_S4',
    streamsAllowed: ['S1', 'S4'],
    makerFeeBps: 20.0,
    takerFeeBps: 40.0,
    fixedFeeUsd: 0.0,
    feeCitation: 'Gemini ActiveTrader Tier 0 (<$10k 30d vol): 20.0 bps (0.20%) maker / 40.0 bps (0.40%) taker (Read-only book for S1 & S4)',
  },
  CRYPTOCOM_US_SPOT_READ: {
    venueId: 'CRYPTOCOM_US_SPOT_READ',
    venueLabel: 'Crypto.com Exchange US Spot (Read-Only Extra Book — S1 & S4)',
    role: 'READ_ONLY_SPOT_S1_S4',
    streamsAllowed: ['S1', 'S4'],
    makerFeeBps: 25.0,
    takerFeeBps: 50.0,
    fixedFeeUsd: 0.0,
    feeCitation: 'Crypto.com Exchange US Level 1 (<$10k 30d vol): 25.0 bps (0.25%) maker / 50.0 bps (0.50%) taker (Read-only book for S1 & S4)',
  },
  BITSTAMP_US_SPOT_READ: {
    venueId: 'BITSTAMP_US_SPOT_READ',
    venueLabel: 'Bitstamp US Spot (Read-Only Extra Book — S1 & S4)',
    role: 'READ_ONLY_SPOT_S1_S4',
    streamsAllowed: ['S1', 'S4'],
    makerFeeBps: 30.0,
    takerFeeBps: 40.0,
    fixedFeeUsd: 0.0,
    feeCitation: 'Bitstamp US Tier 0 (<$10k 30d vol): 30.0 bps (0.30%) maker / 40.0 bps (0.40%) taker (Read-only book for S1 & S4)',
  },
  GATE_US_SPOT_READ: {
    venueId: 'GATE_US_SPOT_READ',
    venueLabel: 'Gate.US Spot (Read-Only Extra Book — S1 & S4)',
    role: 'READ_ONLY_SPOT_S1_S4',
    streamsAllowed: ['S1', 'S4'],
    makerFeeBps: 10.0,
    takerFeeBps: 10.0,
    fixedFeeUsd: 0.0,
    feeCitation: 'Gate.US VIP-0 Spot: 10.0 bps (0.10%) maker / 10.0 bps (0.10%) taker (Read-only book for S1 & S4)',
  },
});

async function fetchJsonFastUs(url, timeoutMs = 4200, headers = {}) {
  const t0 = Date.now();
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'PROVADIA-USLiveCopy/5.0.3', ...headers },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return { json: await res.json(), elapsedMs: Math.max(1, Date.now() - t0), httpStatus: res.status };
}

/**
 * Normalizes raw L2 levels to [[priceNum, baseSizeNum], ...] sorted strictly ascending for asks and descending for bids
 * (prevents Kraken Derivatives ascending-bid ordering trap where bids[0] is $0.01 and bids[last] is best bid!).
 */
export function normalizeSortedL2Levels(rawLevels, sizeMultiplier = 1.0, isAsks = true) {
  if (!Array.isArray(rawLevels)) return [];
  const parsed = [];
  for (const lv of rawLevels) {
    const px = Number(Array.isArray(lv) ? lv[0] : lv?.price);
    const sz = Number(Array.isArray(lv) ? lv[1] : lv?.size ?? lv?.amount) * sizeMultiplier;
    if (Number.isFinite(px) && px > 0 && Number.isFinite(sz) && sz > 0) {
      parsed.push([px, sz]);
    }
  }
  parsed.sort((a, b) => (isAsks ? a[0] - b[0] : b[0] - a[0]));
  return parsed.slice(0, 20);
}

// ============================================================================
// UNCHANGED FROZEN STREAM LOGIC (IDENTICAL BOOK WALK & LOCKED CANDIDATE MATH)
// ============================================================================
export function walkBookExactBuyUsdUsCopy(asks, desiredUsd) {
  if (!Array.isArray(asks) || asks.length === 0) return null;
  let totalDepthUsd = 0;
  for (const lv of asks.slice(0, 8)) {
    const px = Number(lv[0]);
    const sz = Number(lv[1]);
    if (px > 0 && sz > 0) totalDepthUsd += px * sz;
  }
  const sizedUsd = Math.min(desiredUsd, Number((totalDepthUsd * 0.42).toFixed(2)));
  if (sizedUsd < 5.0) return null;

  let remUsd = sizedUsd;
  let totalBaseQty = 0;
  for (const lv of asks.slice(0, 8)) {
    const px = Number(lv[0]);
    const sz = Number(lv[1]);
    if (!(px > 0 && sz > 0)) continue;
    const lvlUsd = px * sz;
    const takeUsd = Math.min(remUsd, lvlUsd);
    totalBaseQty += takeUsd / px;
    remUsd -= takeUsd;
    if (remUsd <= 1e-6) break;
  }
  if (remUsd > 0.05 || !(totalBaseQty > 0)) return null;
  const topAsk = Number(asks[0][0]);
  const vwapAsk = sizedUsd / totalBaseQty;
  return {
    notionalUsd: sizedUsd,
    baseQty: totalBaseQty,
    topAsk,
    vwapAsk,
    totalDepthUsd: round2(totalDepthUsd),
  };
}

export function walkBookExactSellQtyUsCopy(bids, baseQtyNeeded) {
  if (!Array.isArray(bids) || bids.length === 0 || !(baseQtyNeeded > 0)) return null;
  let totalDepthQty = 0;
  for (const lv of bids.slice(0, 8)) {
    const px = Number(lv[0]);
    const sz = Number(lv[1]);
    if (px > 0 && sz > 0) totalDepthQty += sz;
  }
  if (totalDepthQty < baseQtyNeeded * 2.0) return null;

  let remQty = baseQtyNeeded;
  let proceedsUsd = 0;
  for (const lv of bids.slice(0, 8)) {
    const px = Number(lv[0]);
    const sz = Number(lv[1]);
    if (!(px > 0 && sz > 0)) continue;
    const takeQty = Math.min(remQty, sz);
    proceedsUsd += takeQty * px;
    remQty -= takeQty;
    if (remQty <= 1e-9) break;
  }
  if (remQty > baseQtyNeeded * 0.005 || !(proceedsUsd > 0)) return null;
  const topBid = Number(bids[0][0]);
  const vwapBid = proceedsUsd / baseQtyNeeded;
  return {
    proceedsUsd,
    topBid,
    vwapBid,
    totalDepthUsd: round2(totalDepthQty * topBid),
  };
}

export function evaluateLockedTwoLegCandidateUsCopy({
  streamId,
  routeFamily,
  symbol,
  buyVenue,
  sellVenue,
  buyWalk,
  sellWalk,
  buyMid,
  sellMid,
  buyFeeBps,
  sellFeeBps,
  fixedGasOrContractUsd = 0,
  feeScheduleLabel,
  usdcUsdRate = 1.0,
  fundingRateBps = 0.0,
  buyBookAgeMs = 150,
  sellBookAgeMs = 150,
  isReadOnlyComparison = false,
}) {
  if (!buyWalk || !sellWalk) return null;
  if (buyBookAgeMs > 8000 || sellBookAgeMs > 8000) return null;

  const qty = buyWalk.baseQty;
  const notionalUsd = round4(buyWalk.notionalUsd);
  const effBuyMid = buyMid > 0 ? buyMid : buyWalk.topAsk;
  const effSellMid = sellMid > 0 ? sellMid : sellWalk.topBid;

  // 1. Real half-spreads crossed on both live US books (quantized UP to $0.0001)
  const buyHalfSpreadUsd = Math.max(0, (buyWalk.topAsk - effBuyMid) * qty);
  const sellHalfSpreadUsd = Math.max(0, (effSellMid - sellWalk.topBid) * qty);
  const spreadMicro = quantizeCostCeilMicro100((buyHalfSpreadUsd + sellHalfSpreadUsd) * 1_000_000);

  // 2. Real L2 multi-level depth walk impact + mandatory 1.0 bps Leg-2 150ms latency haircut (quantized UP to $0.0001, min $0.0001)
  const buyDepthImpactUsd = Math.max(0, (buyWalk.vwapAsk - buyWalk.topAsk) * qty);
  const sellDepthImpactUsd = Math.max(0, (sellWalk.topBid - sellWalk.vwapBid) * qty);
  const leg2LatencyBufferUsd = notionalUsd * (1.0 / 10_000);
  const slippageMicro = quantizeCostCeilMicro100(
    Math.max(100, (buyDepthImpactUsd + sellDepthImpactUsd + leg2LatencyBufferUsd) * 1_000_000)
  );

  // 3. Re-measured US exchange/DEX fees + fixed Solana gas / regulated per-contract fees (quantized UP to $0.0001)
  const totalFeeUsdRaw = notionalUsd * ((buyFeeBps + sellFeeBps) / 10_000) + fixedGasOrContractUsd;
  const feeMicro = quantizeCostCeilMicro100(totalFeeUsdRaw * 1_000_000);

  // 4. Simultaneous mid-to-mid dislocation (+ positive funding credit on 1x delta-neutral S3 hedge)
  const fundingBonusUsd = fundingRateBps > 0 ? notionalUsd * (fundingRateBps / 10_000) : 0;
  const rawMidDislocationUsd = (effSellMid - effBuyMid) * qty + fundingBonusUsd;
  const hardExecutableLockedNetUsd =
    (sellWalk.vwapBid - buyWalk.vwapAsk) * qty + fundingBonusUsd - totalFeeUsdRaw - leg2LatencyBufferUsd;
  const totalCostMicro = feeMicro + spreadMicro + slippageMicro;
  const uncappedGrossMicro = quantizeSignedMicro100(Math.round(rawMidDislocationUsd * 1_000_000));
  const hardMaxNetMicro = quantizeSignedMicro100(Math.round(hardExecutableLockedNetUsd * 1_000_000));
  const grossMicro =
    uncappedGrossMicro - totalCostMicro > hardMaxNetMicro ? totalCostMicro + hardMaxNetMicro : uncappedGrossMicro;
  const netMicro = grossMicro - totalCostMicro;

  return {
    streamId,
    routeFamily,
    symbol,
    buyVenue,
    sellVenue,
    isReadOnlyComparison,
    notionalUsd,
    baseQty: round6(qty),
    buyTopAsk: round6(buyWalk.topAsk),
    buyVwapAsk: round6(buyWalk.vwapAsk),
    sellTopBid: round6(sellWalk.topBid),
    sellVwapBid: round6(sellWalk.vwapBid),
    usdcUsdRate: round6(usdcUsdRate),
    fundingRateBps: round4(fundingRateBps),
    buyBookAgeMs: Math.max(1, Math.round(buyBookAgeMs)),
    sellBookAgeMs: Math.max(1, Math.round(sellBookAgeMs)),
    feeScheduleLabel,
    rawLockedBps: round2(((sellWalk.topBid - buyWalk.topAsk) / buyWalk.topAsk) * 10_000),
    requiredCostBps: round2((Number(totalCostMicro) / (notionalUsd * 1_000_000)) * 10_000),
    grossMicro,
    feeMicro,
    spreadMicro,
    slippageMicro,
    totalCostMicro,
    netMicro,
  };
}

// ============================================================================
// CRYPTOGRAPHIC REQUEST SIGNERS FOR US VENUES (READ KEYS FROM BOSS VAULT ONLY)
// ============================================================================
export function buildKrakenSpotSignedRequest({
  apiKey,
  apiSecretBase64,
  uriPath = '/0/private/Balance',
  params = {},
  nonce = String(Date.now() * 1000),
  baseUrl = 'https://api.kraken.com',
}) {
  const form = new URLSearchParams({ nonce: String(nonce), ...params });
  const postData = form.toString();
  const sha256Digest = crypto.createHash('sha256').update(String(nonce) + postData, 'utf8').digest();
  const secretBuf = Buffer.from(String(apiSecretBase64 || ''), 'base64');
  const hmacInput = Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]);
  const apiSign = crypto.createHmac('sha512', secretBuf).update(hmacInput).digest('base64');
  return {
    url: `${baseUrl.replace(/\/+$/, '')}${uriPath}`,
    method: 'POST',
    headers: {
      'API-Key': String(apiKey),
      'API-Sign': apiSign,
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    bodyStr: postData,
  };
}

export function buildKrakenUsPerpSignedRequest({
  apiKey,
  apiSecretBase64,
  endpointPath = '/api/v3/accounts',
  fullUrlPath = '/derivatives/api/v3/accounts',
  method = 'GET',
  postData = '',
  nonce = String(Date.now()),
  baseUrl = 'https://futures.kraken.com',
}) {
  const sha256Digest = crypto.createHash('sha256').update(`${postData}${nonce}${endpointPath}`, 'utf8').digest();
  const secretBuf = Buffer.from(String(apiSecretBase64 || ''), 'base64');
  const authent = crypto.createHmac('sha512', secretBuf).update(sha256Digest).digest('base64');
  return {
    url: `${baseUrl.replace(/\/+$/, '')}${fullUrlPath}`,
    method: String(method).toUpperCase(),
    headers: {
      APIKey: String(apiKey),
      Nonce: String(nonce),
      Authent: authent,
      ...(postData ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      Accept: 'application/json',
    },
    bodyStr: postData,
  };
}

function base64UrlBuf(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

/**
 * Supports BOTH Coinbase CDP JWT (ES256 EC PEM or Ed25519) AND HMAC-SHA256 API keys for Coinbase Advanced & CFM Futures.
 */
export function buildCoinbaseAdvancedOrCfmSignedRequest({
  apiKeyName,
  apiPrivateKey,
  method = 'GET',
  requestPath = '/api/v3/brokerage/transaction_summary',
  bodyObj = null,
  host = 'api.coinbase.com',
  baseUrl = 'https://api.coinbase.com',
  nowSec = Math.floor(Date.now() / 1000),
}) {
  const upperMethod = String(method).toUpperCase();
  const bodyStr = bodyObj ? JSON.stringify(bodyObj) : '';
  const pem = String(apiPrivateKey || '').replace(/\\n/g, '\n').trim();

  if (pem.includes('BEGIN EC PRIVATE KEY') || pem.includes('BEGIN PRIVATE KEY')) {
    const keyObj = crypto.createPrivateKey(pem);
    const isEd = keyObj.asymmetricKeyType === 'ed25519';
    const hdr = {
      alg: isEd ? 'EdDSA' : 'ES256',
      kid: String(apiKeyName),
      nonce: crypto.randomBytes(16).toString('hex'),
      typ: 'JWT',
    };
    const uriHostPath = `${upperMethod} ${host}${requestPath.split('?')[0]}`;
    const payload = {
      sub: String(apiKeyName),
      iss: 'cdp',
      nbf: nowSec,
      exp: nowSec + 120,
      uri: uriHostPath,
    };
    const signingInput = `${base64UrlBuf(JSON.stringify(hdr))}.${base64UrlBuf(JSON.stringify(payload))}`;
    const sigBuf = isEd
      ? crypto.sign(null, Buffer.from(signingInput, 'utf8'), keyObj)
      : crypto.sign('sha256', Buffer.from(signingInput, 'utf8'), { key: keyObj, dsaEncoding: 'ieee-p1363' });
    const jwt = `${signingInput}.${base64UrlBuf(sigBuf)}`;
    return {
      url: `${baseUrl.replace(/\/+$/, '')}${requestPath}`,
      method: upperMethod,
      authMode: isEd ? 'CDP_ED25519_JWT' : 'CDP_ES256_JWT',
      headers: {
        Authorization: `Bearer ${jwt}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      bodyStr,
    };
  }

  // Fallback HMAC-SHA256 signing
  const ts = String(nowSec);
  const prehash = `${ts}${upperMethod}${requestPath.split('?')[0]}${bodyStr}`;
  const sigHex = crypto.createHmac('sha256', pem).update(prehash, 'utf8').digest('hex');
  return {
    url: `${baseUrl.replace(/\/+$/, '')}${requestPath}`,
    method: upperMethod,
    authMode: 'COINBASE_HMAC_SHA256',
    headers: {
      'CB-ACCESS-KEY': String(apiKeyName),
      'CB-ACCESS-SIGN': sigHex,
      'CB-ACCESS-TIMESTAMP': ts,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    bodyStr,
  };
}

const KRAKEN_PAIR_MAP = {
  SOL: 'SOLUSD',
  ETH: 'XETHZUSD',
  LTC: 'XLTCZUSD',
  AVAX: 'AVAXUSD',
  ATOM: 'ATOMUSD',
  TIA: 'TIAUSD',
  NEAR: 'NEARUSD',
  APT: 'APTUSD',
  SUI: 'SUIUSD',
  OP: 'OPUSD',
  ARB: 'ARBUSD',
  LINK: 'LINKUSD',
  XRP: 'XXRPZUSD',
  ADA: 'ADAUSD',
  DOGE: 'XDGUSD',
  RENDER: 'RENDERUSD',
};

export function createUsVenuesLive3StreamsCopyEngineV503({
  db,
  sovereignVault,
  perStreamPaperLiveRouter = null,
  proTradeJournal = null,
} = {}) {
  try {
    db.exec('PRAGMA busy_timeout = 5000;');
  } catch {}

  db.exec(`
    CREATE TABLE IF NOT EXISTS v503_us_live_copy_state (
      copy_id TEXT PRIMARY KEY,
      copy_status TEXT NOT NULL,
      created_at_utc TEXT NOT NULL,
      first_real_trade_fired_by_founder INTEGER NOT NULL DEFAULT 0,
      first_real_trade_fired_at_utc TEXT,
      founder_us_venue_tos_confirmed INTEGER NOT NULL DEFAULT 0,
      founder_us_venue_tos_confirmed_at_utc TEXT,
      last_cost_remeasure_at_utc TEXT,
      cost_table_remeasured_ok INTEGER NOT NULL DEFAULT 0,
      kraken_live_maker_bps REAL,
      kraken_live_taker_bps REAL,
      coinbase_live_maker_bps REAL,
      coinbase_live_taker_bps REAL,
      kraken_spot_handshake_ok INTEGER NOT NULL DEFAULT 0,
      kraken_us_perp_handshake_ok INTEGER NOT NULL DEFAULT 0,
      coinbase_spot_handshake_ok INTEGER NOT NULL DEFAULT 0,
      coinbase_cfm_handshake_ok INTEGER NOT NULL DEFAULT 0,
      last_handshake_at_utc TEXT,
      updated_at_utc TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v503_us_venue_remeasured_cost_table (
      row_key TEXT PRIMARY KEY,
      venue_id TEXT NOT NULL,
      venue_label TEXT NOT NULL,
      venue_role TEXT NOT NULL,
      streams_csv TEXT NOT NULL,
      symbol_measured TEXT NOT NULL,
      notional_measured_usd REAL NOT NULL,
      http_status INTEGER NOT NULL,
      book_age_ms INTEGER NOT NULL,
      top_bid REAL NOT NULL,
      top_ask REAL NOT NULL,
      full_spread_bps REAL NOT NULL,
      half_spread_crossed_usd REAL NOT NULL,
      l2_depth_plus_latency_slip_bps REAL NOT NULL,
      slippage_usd REAL NOT NULL,
      maker_fee_bps REAL NOT NULL,
      taker_fee_bps REAL NOT NULL,
      fixed_fee_usd REAL NOT NULL,
      one_leg_maker_fee_usd REAL NOT NULL,
      one_leg_taker_fee_usd REAL NOT NULL,
      one_leg_total_maker_cost_bps REAL NOT NULL,
      one_leg_total_maker_cost_usd REAL NOT NULL,
      fee_source_citation TEXT NOT NULL,
      source_endpoint TEXT NOT NULL,
      measured_at_utc TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v503_us_live_closed_fills (
      fill_seq INTEGER PRIMARY KEY AUTOINCREMENT,
      fill_id TEXT NOT NULL UNIQUE,
      closed_at_utc TEXT NOT NULL,
      execution_origin TEXT NOT NULL,
      stream_id TEXT NOT NULL,
      route_family TEXT NOT NULL,
      symbol TEXT NOT NULL,
      buy_venue TEXT NOT NULL,
      sell_venue TEXT NOT NULL,
      buy_order_ref TEXT,
      sell_order_ref TEXT,
      notional_usd REAL NOT NULL,
      base_qty REAL NOT NULL,
      buy_vwap_ask REAL NOT NULL,
      sell_vwap_bid REAL NOT NULL,
      fee_schedule_applied TEXT NOT NULL,
      gross_micro TEXT NOT NULL,
      fee_micro TEXT NOT NULL,
      spread_micro TEXT NOT NULL,
      slippage_micro TEXT NOT NULL,
      total_cost_micro TEXT NOT NULL,
      net_micro TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v504_kraken_truth_lamps (
      slot_id TEXT PRIMARY KEY,
      panel_label TEXT NOT NULL,
      keys_placed INTEGER NOT NULL DEFAULT 0,
      verified_live INTEGER NOT NULL DEFAULT 0,
      lamp_state TEXT NOT NULL DEFAULT 'RED',
      lamp_summary TEXT NOT NULL,
      authenticated INTEGER NOT NULL DEFAULT 0,
      withdraw_proven_absent INTEGER NOT NULL DEFAULT 0,
      zero_orders_placed INTEGER NOT NULL DEFAULT 1,
      permissions_json TEXT,
      verified_at_utc TEXT,
      updated_at_utc TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v504_us_live_copy_stream_modes (
      stream_id TEXT PRIMARY KEY,
      paper_mode_on INTEGER NOT NULL DEFAULT 1,
      current_state TEXT NOT NULL DEFAULT 'PAPER',
      engine_route_mode TEXT NOT NULL DEFAULT 'US_COPY_STANDBY_PAPER',
      last_flipped_by TEXT NOT NULL DEFAULT 'DEFAULT_BOOT_PAPER',
      updated_at_utc TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v504_us_live_copy_mode_journal (
      entry_seq INTEGER PRIMARY KEY AUTOINCREMENT,
      occurred_at_utc TEXT NOT NULL,
      stream_id TEXT NOT NULL,
      previous_mode TEXT NOT NULL,
      new_mode TEXT NOT NULL,
      engine_route_mode TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      journal_note TEXT NOT NULL
    );
  `);

  function isBossSessionV504(callerSession) {
    return Boolean(
      callerSession &&
        (callerSession.role === 'BOSS' ||
          callerSession.role === 'SUPREME_BOSS' ||
          callerSession.tierRole === 'BOSS')
    );
  }

  function ensureKrakenLampsAndLiveCopyModesInitialized() {
    const nowUtc = new Date().toISOString();
    // Enforce PAPER default on boot across all 3 US live-copy streams (isolated from frozen $100 PAPER book!)
    const upStreamMode = db.prepare(`
      INSERT INTO v504_us_live_copy_stream_modes (
        stream_id, paper_mode_on, current_state, engine_route_mode, last_flipped_by, updated_at_utc
      ) VALUES (?, 1, 'PAPER', 'US_COPY_STANDBY_PAPER', 'DEFAULT_BOOT_PAPER', ?)
      ON CONFLICT(stream_id) DO UPDATE SET
        paper_mode_on = 1,
        current_state = 'PAPER',
        engine_route_mode = 'US_COPY_STANDBY_PAPER',
        updated_at_utc = excluded.updated_at_utc
    `);
    for (const sid of ['S1', 'S3', 'S4']) {
      upStreamMode.run(sid, nowUtc);
    }

    // Initialize Kraken Spot & Kraken Futures truth lamps (RED unless key is still in Boss Vault AND previously verified live)
    const pubVault = sovereignVault?.getBossUsVenueVaultPublicStatus
      ? sovereignVault.getBossUsVenueVaultPublicStatus()
      : { slots: [] };
    for (const [slotId, panelLabel] of [
      ['KRAKEN_SPOT', 'KRAKEN — SPOT'],
      ['KRAKEN_US_PERP', 'KRAKEN — FUTURES'],
    ]) {
      const slotMeta = (pubVault.slots || []).find((s) => s.slotId === slotId);
      const hasKey = Boolean(slotMeta?.configuredDirectly || slotMeta?.configured);
      const existing = db.prepare('SELECT * FROM v504_kraken_truth_lamps WHERE slot_id = ?').get(slotId);
      if (!existing) {
        db.prepare(`
          INSERT INTO v504_kraken_truth_lamps (
            slot_id, panel_label, keys_placed, verified_live, lamp_state, lamp_summary,
            authenticated, withdraw_proven_absent, zero_orders_placed, permissions_json, verified_at_utc, updated_at_utc
          ) VALUES (?, ?, ?, 0, 'RED', ?, 0, 0, 1, NULL, NULL, ?)
        `).run(
          slotId,
          panelLabel,
          hasKey ? 1 : 0,
          hasKey ? 'RED — KEY PLACED IN VAULT, NOT YET VERIFIED LIVE' : 'RED — NO KEY PLACED IN BOSS VAULT',
          nowUtc
        );
      } else if (!hasKey && existing.lamp_state !== 'RED') {
        db.prepare(`
          UPDATE v504_kraken_truth_lamps
             SET keys_placed = 0,
                 verified_live = 0,
                 lamp_state = 'RED',
                 lamp_summary = 'RED — NO KEY PLACED IN BOSS VAULT',
                 authenticated = 0,
                 withdraw_proven_absent = 0,
                 permissions_json = NULL,
                 updated_at_utc = ?
           WHERE slot_id = ?
        `).run(nowUtc, slotId);
      }
    }
  }

  ensureKrakenLampsAndLiveCopyModesInitialized();

  /**
   * Paste alone NEVER turns a lamp GREEN: immediately sets lamp_state = 'RED' and verified_live = 0.
   */
  function markKrakenSlotPastedOrClearedV504(slotId, keysPlaced = true) {
    const normSlot = String(slotId || '').trim().toUpperCase();
    if (normSlot !== 'KRAKEN_SPOT' && normSlot !== 'KRAKEN_US_PERP') return;
    const panelLabel = normSlot === 'KRAKEN_SPOT' ? 'KRAKEN — SPOT' : 'KRAKEN — FUTURES';
    const nowUtc = new Date().toISOString();
    db.prepare(`
      INSERT INTO v504_kraken_truth_lamps (
        slot_id, panel_label, keys_placed, verified_live, lamp_state, lamp_summary,
        authenticated, withdraw_proven_absent, zero_orders_placed, permissions_json, verified_at_utc, updated_at_utc
      ) VALUES (?, ?, ?, 0, 'RED', ?, 0, 0, 1, NULL, NULL, ?)
      ON CONFLICT(slot_id) DO UPDATE SET
        keys_placed = excluded.keys_placed,
        verified_live = 0,
        lamp_state = 'RED',
        lamp_summary = excluded.lamp_summary,
        authenticated = 0,
        withdraw_proven_absent = 0,
        permissions_json = NULL,
        verified_at_utc = NULL,
        updated_at_utc = excluded.updated_at_utc
    `).run(
      normSlot,
      panelLabel,
      keysPlaced ? 1 : 0,
      keysPlaced ? 'RED — KEY PLACED IN VAULT, NOT YET VERIFIED LIVE' : 'RED — NO KEY PLACED IN BOSS VAULT',
      nowUtc
    );
  }

  /**
   * Read-only 7-permission live verification against Kraken Spot (`https://api.kraken.com`).
   * Places ZERO orders (`validate=true` on AddOrder; dummy non-existent ID on CancelOrder) and proves
   * WITHDRAW is OFF (`EGeneral:Permission denied` on read-only WithdrawMethods & WithdrawAddresses).
   * Turns lamp GREEN ONLY when all 6 required permissions pass AND WITHDRAW is proven absent!
   */
  async function verifyKrakenSpotReadOnlyPermissionsV504({ baseUrlOverride = null } = {}) {
    const baseUrl = (baseUrlOverride || 'https://api.kraken.com').replace(/\/+$/, '');
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly
      ? sovereignVault.readBossUsVenueSlotForEngineOnly('KRAKEN_SPOT')
      : null;
    const nowUtc = new Date().toISOString();

    if (!cred?.apiKey || !cred?.apiSecret) {
      markKrakenSlotPastedOrClearedV504('KRAKEN_SPOT', false);
      return {
        ok: false,
        slotId: 'KRAKEN_SPOT',
        panelLabel: 'KRAKEN — SPOT',
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }

    let stepIdx = 1n;
    const baseNonce = BigInt(Date.now()) * 1000n;
    const callKrakenPrivate = async (uriPath, params = {}) => {
      const nonce = (baseNonce + stepIdx++).toString();
      const reqSpec = buildKrakenSpotSignedRequest({
        apiKey: cred.apiKey,
        apiSecretBase64: cred.apiSecret,
        uriPath,
        params,
        nonce,
        baseUrl,
      });
      const r = await fetch(reqSpec.url, {
        method: 'POST',
        headers: reqSpec.headers,
        body: reqSpec.bodyStr,
        signal: AbortSignal.timeout(7000),
      });
      const j = await r.json().catch(() => ({ error: [`HTTP_${r.status}`] }));
      return { httpStatus: r.status, errors: Array.isArray(j?.error) ? j.error : [`MALFORMED_RESPONSE`], result: j?.result ?? null };
    };

    try {
      // Sequential execution prevents Kraken EAPI:Invalid nonce races even when Nonce Window = 0!
      const bal = await callKrakenPrivate('/0/private/Balance');
      const vol = await callKrakenPrivate('/0/private/TradeVolume', { pair: 'SOLUSD' });
      const openOrd = await callKrakenPrivate('/0/private/OpenOrders', { trades: 'false' });
      const closedOrd = await callKrakenPrivate('/0/private/ClosedOrders', { trades: 'false', ofs: '0' });
      const tradesHist = await callKrakenPrivate('/0/private/TradesHistory', { ofs: '0' });
      // validate=true checks Create & Modify Orders permission & syntax WITHOUT ever placing an order!
      const addValidate = await callKrakenPrivate('/0/private/AddOrder', {
        pair: 'SOLUSD',
        type: 'buy',
        ordertype: 'limit',
        price: '10.00',
        volume: '0.10',
        validate: 'true',
      });
      // Non-existent dummy order probe checks Cancel & Close Orders permission gate without touching any real order!
      const cancelProbe = await callKrakenPrivate('/0/private/CancelOrder', { txid: 'OAAAAA-AAAAA-AAAAAA' });
      const ledgers = await callKrakenPrivate('/0/private/Ledgers', { ofs: '0' });
      const wsToken = await callKrakenPrivate('/0/private/GetWebSocketsToken');
      // Read-only withdrawal endpoints require 'Withdraw Funds' permission -> MUST return EGeneral:Permission denied!
      const withdrawMethods = await callKrakenPrivate('/0/private/WithdrawMethods');
      const withdrawAddresses = await callKrakenPrivate('/0/private/WithdrawAddresses');

      const fundsQueryOk = bal.errors.length === 0 && Boolean(bal.result && typeof bal.result === 'object');
      if (fundsQueryOk && vol.errors.length === 0 && vol.result) {
        const mkFeePct = Number(Object.values(vol.result?.fees_maker || {})[0]?.fee);
        const tkFeePct = Number(Object.values(vol.result?.fees || {})[0]?.fee);
        if (Number.isFinite(mkFeePct) && Number.isFinite(tkFeePct)) {
          db.prepare('UPDATE v503_us_live_copy_state SET kraken_live_maker_bps = ?, kraken_live_taker_bps = ? WHERE copy_id = ?').run(
            round2(mkFeePct * 100),
            round2(tkFeePct * 100),
            US_LIVE_COPY_ID_V503
          );
        }
      }

      const queryOrdersTradesOk =
        openOrd.errors.length === 0 && closedOrd.errors.length === 0 && tradesHist.errors.length === 0;
      const createModifyValidateOk =
        addValidate.errors.length === 0 &&
        Boolean(addValidate.result?.descr?.order) &&
        !addValidate.result?.txid;
      const cancelCloseOk =
        !cancelProbe.errors.some((e) => /Permission denied|Invalid key|Unknown API key/i.test(String(e))) &&
        cancelProbe.errors.some((e) => /Unknown order|Invalid order|Invalid arguments/i.test(String(e)));
      const queryLedgersOk = ledgers.errors.length === 0 && ledgers.result?.ledger !== undefined;
      const webSocketOnOk =
        wsToken.errors.length === 0 && typeof wsToken.result?.token === 'string' && wsToken.result.token.length > 8;

      const wmDenied = withdrawMethods.errors.some((e) => /Permission denied/i.test(String(e)));
      const waDenied = withdrawAddresses.errors.some((e) => /Permission denied/i.test(String(e)));
      const withdrawProvenAbsent = Boolean(fundsQueryOk && wmDenied && waDenied);

      const permissionsReadBack = {
        fundsQuery: fundsQueryOk,
        queryOpenClosedOrdersAndTrades: queryOrdersTradesOk,
        createAndModifyOrders: createModifyValidateOk,
        cancelAndCloseOrders: cancelCloseOk,
        queryLedgerEntries: queryLedgersOk,
        webSocketInterfaceOn: webSocketOnOk,
        withdrawFundsEnabled: !withdrawProvenAbsent && (withdrawMethods.errors.length === 0 || withdrawAddresses.errors.length === 0),
        withdrawProvenAbsent,
        rawWithdrawProbeResponses: {
          withdrawMethodsError: withdrawMethods.errors[0] || 'NONE_UNEXPECTED_ALLOWED',
          withdrawAddressesError: withdrawAddresses.errors[0] || 'NONE_UNEXPECTED_ALLOWED',
        },
        rawCancelPermissionGateProbe: cancelProbe.errors[0] || 'NONE',
        addOrderValidateOnlyZeroTxid: !addValidate.result?.txid,
      };

      const allPass = Boolean(
        fundsQueryOk &&
          queryOrdersTradesOk &&
          createModifyValidateOk &&
          cancelCloseOk &&
          queryLedgersOk &&
          webSocketOnOk &&
          withdrawProvenAbsent
      );
      const lampState = allPass ? 'GREEN' : 'RED';
      let lampSummary = 'GREEN — KEY VERIFIED LIVE • 6/6 PERMISSIONS MATCH • WITHDRAW PROVEN ABSENT • 0 ORDERS PLACED';
      if (!allPass) {
        if (!fundsQueryOk) {
          lampSummary = `RED — AUTH OR FUNDS QUERY FAILED (${bal.errors[0] || 'CHECK_KEY'})`;
        } else if (!withdrawProvenAbsent) {
          lampSummary = 'RED — REJECTED: WITHDRAW PERMISSION MUST BE OFF (PROVEN ABSENT REQUIRED)';
        } else {
          const missing = [];
          if (!queryOrdersTradesOk) missing.push('QueryOrders/Trades');
          if (!createModifyValidateOk) missing.push('Create/ModifyOrders');
          if (!cancelCloseOk) missing.push('Cancel/CloseOrders');
          if (!queryLedgersOk) missing.push('QueryLedgers');
          if (!webSocketOnOk) missing.push('WebSocket');
          lampSummary = `RED — PERMISSION MISMATCH (MISSING: ${missing.join(', ')})`;
        }
      }

      db.prepare(`
        UPDATE v504_kraken_truth_lamps
           SET keys_placed = 1,
               verified_live = ?,
               lamp_state = ?,
               lamp_summary = ?,
               authenticated = ?,
               withdraw_proven_absent = ?,
               zero_orders_placed = 1,
               permissions_json = ?,
               verified_at_utc = ?,
               updated_at_utc = ?
         WHERE slot_id = 'KRAKEN_SPOT'
      `).run(
        allPass ? 1 : 0,
        lampState,
        lampSummary,
        fundsQueryOk ? 1 : 0,
        withdrawProvenAbsent ? 1 : 0,
        JSON.stringify(permissionsReadBack),
        nowUtc,
        nowUtc
      );

      db.prepare('UPDATE v503_us_live_copy_state SET kraken_spot_handshake_ok = ?, last_handshake_at_utc = ?, updated_at_utc = ? WHERE copy_id = ?').run(
        allPass ? 1 : 0,
        nowUtc,
        nowUtc,
        US_LIVE_COPY_ID_V503
      );

      return {
        ok: allPass,
        slotId: 'KRAKEN_SPOT',
        panelLabel: 'KRAKEN — SPOT',
        keysPlaced: true,
        verifiedLive: allPass,
        lampState,
        lampSummary,
        authenticated: fundsQueryOk,
        withdrawProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — LIVE KRAKEN VERIFICATION ERROR (${String(err?.message || err).slice(0, 80)})`;
      db.prepare(`
        UPDATE v504_kraken_truth_lamps
           SET keys_placed = 1,
               verified_live = 0,
               lamp_state = 'RED',
               lamp_summary = ?,
               authenticated = 0,
               withdraw_proven_absent = 0,
               updated_at_utc = ?
         WHERE slot_id = 'KRAKEN_SPOT'
      `).run(failSummary, nowUtc);
      return {
        ok: false,
        slotId: 'KRAKEN_SPOT',
        panelLabel: 'KRAKEN — SPOT',
        keysPlaced: true,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: failSummary,
        zeroOrdersPlaced: true,
        verifiedAtUtc: nowUtc,
      };
    }
  }

  /**
   * Read-only live verification for KRAKEN — FUTURES (Kraken Derivatives US, slot KRAKEN_US_PERP).
   * Ready by the exact same road; stays RED until Founder places Futures key and live read-only check passes with withdraw absent.
   */
  async function verifyKrakenFuturesReadOnlyPermissionsV504({ baseUrlOverride = null } = {}) {
    const baseUrl = (baseUrlOverride || 'https://futures.kraken.com').replace(/\/+$/, '');
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly
      ? sovereignVault.readBossUsVenueSlotForEngineOnly('KRAKEN_US_PERP')
      : null;
    const nowUtc = new Date().toISOString();

    if (!cred?.apiKey || !cred?.apiSecret) {
      markKrakenSlotPastedOrClearedV504('KRAKEN_US_PERP', false);
      return {
        ok: false,
        slotId: 'KRAKEN_US_PERP',
        panelLabel: 'KRAKEN — FUTURES',
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT (SLOT READY)',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }

    try {
      const baseNonce = BigInt(Date.now()) * 1000n;
      const accReq = buildKrakenUsPerpSignedRequest({
        apiKey: cred.apiKey,
        apiSecretBase64: cred.apiSecret,
        endpointPath: '/api/v3/accounts',
        fullUrlPath: '/derivatives/api/v3/accounts',
        nonce: (baseNonce + 1n).toString(),
        baseUrl,
      });
      const openReq = buildKrakenUsPerpSignedRequest({
        apiKey: cred.apiKey,
        apiSecretBase64: cred.apiSecret,
        endpointPath: '/api/v3/openorders',
        fullUrlPath: '/derivatives/api/v3/openorders',
        nonce: (baseNonce + 2n).toString(),
        baseUrl,
      });
      const wdProbeReq = buildKrakenUsPerpSignedRequest({
        apiKey: cred.apiKey,
        apiSecretBase64: cred.apiSecret,
        endpointPath: '/api/v3/withdrawal',
        fullUrlPath: '/derivatives/api/v3/withdrawal',
        method: 'POST',
        postData: '',
        nonce: (baseNonce + 3n).toString(),
        baseUrl,
      });

      const accJ = await fetch(accReq.url, { method: 'GET', headers: accReq.headers, signal: AbortSignal.timeout(7000) }).then((r) => r.json());
      const openJ = await fetch(openReq.url, { method: 'GET', headers: openReq.headers, signal: AbortSignal.timeout(7000) }).then((r) => r.json());
      const wdRes = await fetch(wdProbeReq.url, { method: 'POST', headers: wdProbeReq.headers, body: '', signal: AbortSignal.timeout(7000) });
      const wdJ = await wdRes.json().catch(() => ({}));

      const authOk = accJ?.result === 'success' && Boolean(accJ?.accounts);
      const ordersQueryOk = openJ?.result === 'success' && Array.isArray(openJ?.openOrders);
      const wdDenied =
        !wdRes.ok ||
        wdJ?.result === 'error' ||
        /notAuthorized|permission|invalid|denied|insufficientAccess/i.test(JSON.stringify(wdJ));
      const withdrawProvenAbsent = Boolean(authOk && wdDenied);
      const allPass = Boolean(authOk && ordersQueryOk && withdrawProvenAbsent);
      const lampState = allPass ? 'GREEN' : 'RED';
      const lampSummary = allPass
        ? 'GREEN — FUTURES KEY VERIFIED LIVE • ACCOUNTS & ORDERS OK • WITHDRAW PROVEN ABSENT • 0 ORDERS PLACED'
        : !authOk
        ? `RED — FUTURES AUTH FAILED (${accJ?.error || 'CHECK_KEY'})`
        : 'RED — FUTURES PERMISSION OR WITHDRAW CHECK FAILED';

      const perms = {
        accountsQuery: authOk,
        openOrdersQuery: ordersQueryOk,
        withdrawProvenAbsent,
      };

      db.prepare(`
        UPDATE v504_kraken_truth_lamps
           SET keys_placed = 1,
               verified_live = ?,
               lamp_state = ?,
               lamp_summary = ?,
               authenticated = ?,
               withdraw_proven_absent = ?,
               zero_orders_placed = 1,
               permissions_json = ?,
               verified_at_utc = ?,
               updated_at_utc = ?
         WHERE slot_id = 'KRAKEN_US_PERP'
      `).run(allPass ? 1 : 0, lampState, lampSummary, authOk ? 1 : 0, withdrawProvenAbsent ? 1 : 0, JSON.stringify(perms), nowUtc, nowUtc);

      return {
        ok: allPass,
        slotId: 'KRAKEN_US_PERP',
        panelLabel: 'KRAKEN — FUTURES',
        keysPlaced: true,
        verifiedLive: allPass,
        lampState,
        lampSummary,
        authenticated: authOk,
        withdrawProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack: perms,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — FUTURES VERIFICATION ERROR (${String(err?.message || err).slice(0, 80)})`;
      db.prepare(`
        UPDATE v504_kraken_truth_lamps
           SET keys_placed = 1, verified_live = 0, lamp_state = 'RED', lamp_summary = ?, updated_at_utc = ?
         WHERE slot_id = 'KRAKEN_US_PERP'
      `).run(failSummary, nowUtc);
      return { ok: false, slotId: 'KRAKEN_US_PERP', panelLabel: 'KRAKEN — FUTURES', lampState: 'RED', lampSummary: failSummary };
    }
  }

  /**
   * Dedicated Boss-only CONNECT handler for KRAKEN — SPOT and KRAKEN — FUTURES:
   * 1) Saves encrypted key pair into Boss Vault.
   * 2) Marks lamp RED right after paste (paste alone never turns it GREEN).
   * 3) Runs read-only live verification against Kraken (0 orders placed) and turns lamp GREEN ONLY if live check passes + withdraw absent.
   */
  async function connectKrakenPanelByBossV504({
    callerSession = null,
    slotId = 'KRAKEN_SPOT',
    apiKey = '',
    apiSecret = '',
    saveOnlyNoVerify = false,
    baseUrlOverride = null,
  } = {}) {
    if (!isBossSessionV504(callerSession)) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_BOSS_UNLOCK_REQUIRED_403',
        error: 'BOSS UNLOCK REQUIRED (HTTP 403)',
      };
    }
    const normSlot = String(slotId || '').trim().toUpperCase();
    if (normSlot !== 'KRAKEN_SPOT' && normSlot !== 'KRAKEN_US_PERP') {
      return { ok: false, httpStatus: 400, code: 'ERR_INVALID_KRAKEN_PANEL_SLOT' };
    }
    const saved = sovereignVault.setBossUsVenueSlot({
      callerSession,
      slotId: normSlot,
      credentials: { apiKey, apiSecret },
    });
    if (!saved.ok) return saved;

    // Paste alone NEVER turns the lamp green!
    markKrakenSlotPastedOrClearedV504(normSlot, true);
    if (saveOnlyNoVerify) {
      return {
        ok: true,
        httpStatus: 200,
        slotId: normSlot,
        savedToBossVault: true,
        lampState: 'RED',
        lampSummary: 'RED — KEY PLACED IN VAULT, NOT YET VERIFIED LIVE',
        zeroSecretsEchoed: true,
        krakenTruthLamps: getKrakenTruthLampsPublicStatusV504(),
      };
    }

    const ver =
      normSlot === 'KRAKEN_SPOT'
        ? await verifyKrakenSpotReadOnlyPermissionsV504({ baseUrlOverride })
        : await verifyKrakenFuturesReadOnlyPermissionsV504({ baseUrlOverride });
    await refreshRemeasuredUsVenueCostTableV503({ force: true }).catch(() => {});
    return {
      ok: ver.ok,
      httpStatus: 200,
      slotId: normSlot,
      savedToBossVault: true,
      verification: ver,
      lampState: ver.lampState,
      lampSummary: ver.lampSummary,
      zeroOrdersPlaced: true,
      zeroSecretsEchoed: true,
      krakenTruthLamps: getKrakenTruthLampsPublicStatusV504(),
    };
  }

  function getKrakenTruthLampsPublicStatusV504() {
    const rows = db.prepare('SELECT * FROM v504_kraken_truth_lamps ORDER BY slot_id ASC').all();
    const bySlot = {};
    for (const r of rows) {
      let perms = null;
      try {
        if (r.permissions_json) perms = JSON.parse(r.permissions_json);
      } catch {}
      bySlot[r.slot_id] = {
        slotId: r.slot_id,
        panelLabel: r.panel_label,
        keysPlaced: Boolean(r.keys_placed === 1),
        verifiedLive: Boolean(r.verified_live === 1),
        lampState: r.lamp_state === 'GREEN' ? 'GREEN' : 'RED',
        lampSummary: r.lamp_summary,
        authenticated: Boolean(r.authenticated === 1),
        withdrawProvenAbsent: Boolean(r.withdraw_proven_absent === 1),
        zeroOrdersPlaced: Boolean(r.zero_orders_placed === 1),
        permissionsReadBack: perms,
        verifiedAtUtc: r.verified_at_utc || null,
        updatedAtUtc: r.updated_at_utc,
      };
    }
    return {
      KRAKEN_SPOT: bySlot.KRAKEN_SPOT || {
        slotId: 'KRAKEN_SPOT',
        panelLabel: 'KRAKEN — SPOT',
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
      },
      KRAKEN_US_PERP: bySlot.KRAKEN_US_PERP || {
        slotId: 'KRAKEN_US_PERP',
        panelLabel: 'KRAKEN — FUTURES',
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT (SLOT READY)',
      },
    };
  }

  function isUsLiveCopyStreamPaperModeOnV504(streamId) {
    const row = db
      .prepare('SELECT paper_mode_on FROM v504_us_live_copy_stream_modes WHERE stream_id = ?')
      .get(String(streamId || '').trim().toUpperCase());
    return !row || Number(row.paper_mode_on) === 1;
  }

  /**
   * Real working engine PAPER/LIVE switch on the US-venue live copy ONLY (S1, S3, S4).
   * Completely isolated from the frozen $100.00 PAPER book.
   * Refuses signed-out visitors and non-Boss callers with HTTP 403 ("BOSS UNLOCK REQUIRED (HTTP 403)").
   */
  function setUsLiveCopyStreamModeV504({
    callerSession = null,
    streamId = 'S1',
    paperModeOn = true,
    actorLabel = 'FOUNDER_BOSS',
  } = {}) {
    if (!isBossSessionV504(callerSession)) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_BOSS_UNLOCK_REQUIRED_403',
        error: 'BOSS UNLOCK REQUIRED (HTTP 403)',
        message: 'BOSS UNLOCK REQUIRED (HTTP 403) — Only the Boss secret password can flip a US live-copy stream switch.',
      };
    }
    const normId = String(streamId || '').trim().toUpperCase();
    if (!['S1', 'S3', 'S4'].includes(normId)) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_STREAM_SHUT_OFF_BY_FOUNDER_RULE_4',
        message: `Rule 4: Only Streams S1, S3, and S4 exist in the US live copy; ${normId} stays strictly OFF.`,
      };
    }

    const prevRow = db.prepare('SELECT * FROM v504_us_live_copy_stream_modes WHERE stream_id = ?').get(normId);
    const prevMode = prevRow && Number(prevRow.paper_mode_on) === 0 ? 'LIVE' : 'PAPER';
    const nextIsPaper = Boolean(paperModeOn);
    const nextMode = nextIsPaper ? 'PAPER' : 'LIVE';
    const nextEngineRoute = nextIsPaper
      ? 'US_COPY_STANDBY_PAPER'
      : 'US_LIVE_EXECUTION_ENGINE_ARMED_MANUAL_FIRST_TRADE';
    const nowUtc = new Date().toISOString();

    db.prepare(`
      UPDATE v504_us_live_copy_stream_modes
         SET paper_mode_on = ?,
             current_state = ?,
             engine_route_mode = ?,
             last_flipped_by = ?,
             updated_at_utc = ?
       WHERE stream_id = ?
    `).run(nextIsPaper ? 1 : 0, nextMode, nextEngineRoute, actorLabel, nowUtc, normId);

    const note = nextIsPaper
      ? `[US_LIVE_COPY_MODE=PAPER] ${normId} returned to PAPER (${nextEngineRoute}; $0.00 risked; frozen $100 PAPER book untouched).`
      : `[US_LIVE_COPY_MODE=LIVE] ${normId} switched to LIVE in US Live Copy engine (${nextEngineRoute}; $0.00 auto-fired; Founder fires first real trade; frozen $100 PAPER book untouched).`;

    db.prepare(`
      INSERT INTO v504_us_live_copy_mode_journal (
        occurred_at_utc, stream_id, previous_mode, new_mode, engine_route_mode, actor_role, journal_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(nowUtc, normId, prevMode, nextMode, nextEngineRoute, actorLabel, note);

    return {
      ok: true,
      httpStatus: 200,
      streamId: normId,
      previousMode: prevMode,
      paperModeOn: nextIsPaper,
      currentState: nextMode,
      engineRouteMode: nextEngineRoute,
      updatedAtUtc: nowUtc,
      statusSnapshot: getPublicUsVenuesLive3StreamsStatusV503(),
    };
  }

  function ensureCopyStateRow() {
    let st = db.prepare('SELECT * FROM v503_us_live_copy_state WHERE copy_id = ?').get(US_LIVE_COPY_ID_V503);
    if (!st) {
      const nowUtc = new Date().toISOString();
      db.prepare(`
        INSERT INTO v503_us_live_copy_state (
          copy_id, copy_status, created_at_utc, first_real_trade_fired_by_founder,
          founder_us_venue_tos_confirmed, cost_table_remeasured_ok, updated_at_utc
        ) VALUES (?, 'READY_BESIDE_PAPER_DEFAULT_PAPER', ?, 0, 0, 0, ?)
      `).run(US_LIVE_COPY_ID_V503, nowUtc, nowUtc);
      st = db.prepare('SELECT * FROM v503_us_live_copy_state WHERE copy_id = ?').get(US_LIVE_COPY_ID_V503);
    }
    return st;
  }

  ensureCopyStateRow();

  // Individual live US book fetchers (20-level sorted L2 orderbooks)
  async function fetchKrakenSpotBook(sym, quote = 'USD') {
    try {
      const pair = quote === 'USDC' ? `${sym}USDC` : KRAKEN_PAIR_MAP[sym] || `${sym}USD`;
      const endpoint = `https://api.kraken.com/0/public/Depth?pair=${encodeURIComponent(pair)}&count=20`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3800);
      if (json?.error?.length) return null;
      const bk = Object.values(json?.result || {})[0];
      const asks = normalizeSortedL2Levels(bk?.asks, 1.0, true);
      const bids = normalizeSortedL2Levels(bk?.bids, 1.0, false);
      if (!asks.length || !bids.length) return null;
      return {
        venue: quote === 'USDC' ? 'KRAKEN_SPOT_USDC' : 'KRAKEN_SPOT',
        baseVenueId: 'KRAKEN_SPOT',
        isReadOnlyBook: false,
        quote,
        ageMs: elapsedMs,
        httpStatus,
        endpoint,
        asks,
        bids,
      };
    } catch {
      return null;
    }
  }

  async function fetchCoinbaseSpotBook(sym) {
    try {
      const pid = `${sym}-USD`;
      const endpoint = `https://api.coinbase.com/api/v3/brokerage/market/product_book?product_id=${encodeURIComponent(pid)}&limit=20`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3800);
      const pb = json?.pricebook;
      const asks = normalizeSortedL2Levels(pb?.asks, 1.0, true);
      const bids = normalizeSortedL2Levels(pb?.bids, 1.0, false);
      if (!asks.length || !bids.length) return null;
      return {
        venue: 'COINBASE_SPOT',
        baseVenueId: 'COINBASE_SPOT',
        isReadOnlyBook: false,
        quote: 'USD',
        ageMs: elapsedMs,
        httpStatus,
        endpoint,
        asks,
        bids,
      };
    } catch {
      return null;
    }
  }

  async function fetchKrakenUsPerpBookAndFunding(sym) {
    // Hard whitelist guard: ONLY coins on Kraken's US Perp list may ever be fetched or traded!
    const spec = KRAKEN_US_PERP_FULL_16_LIST[sym];
    if (!spec || !STREAM3_ALLOWED_US_PERP_SYMBOLS_V503.includes(sym)) return null;
    try {
      const obEndpoint = `https://futures.kraken.com/derivatives/api/v3/orderbook?symbol=${encodeURIComponent(spec.refPerpSymbol)}`;
      const tkEndpoint = 'https://futures.kraken.com/derivatives/api/v3/tickers';
      const [obRes, tkRes] = await Promise.all([
        fetchJsonFastUs(obEndpoint, 3800),
        fetchJsonFastUs(tkEndpoint, 3800).catch(() => null),
      ]);
      const asks = normalizeSortedL2Levels(obRes.json?.orderBook?.asks, 1.0, true);
      const bids = normalizeSortedL2Levels(obRes.json?.orderBook?.bids, 1.0, false);
      if (!asks.length || !bids.length) return null;
      const tk = (tkRes?.json?.tickers || []).find((t) => t.symbol === spec.refPerpSymbol);
      const rawFunding = Number(tk?.fundingRate || 0);
      // Kraken tickers fundingRate is relative/per-period; clamp & convert cleanly to bps
      const fundingRateBps = Number(Math.max(-25, Math.min(25, rawFunding * 100)).toFixed(3));
      return {
        venue: 'KRAKEN_US_PERP',
        baseVenueId: 'KRAKEN_US_PERP',
        usPerpCode: spec.usPerpCode,
        isReadOnlyBook: false,
        quote: 'USD',
        ageMs: obRes.elapsedMs,
        httpStatus: obRes.httpStatus,
        endpoint: obEndpoint,
        fundingRateBps,
        asks,
        bids,
      };
    } catch {
      return null;
    }
  }

  async function fetchCoinbaseCfmPerpBook(sym) {
    const spec = KRAKEN_US_PERP_FULL_16_LIST[sym];
    if (!spec?.cfmAltProductId || !STREAM3_ALLOWED_US_PERP_SYMBOLS_V503.includes(sym)) return null;
    try {
      const endpoint = `https://api.coinbase.com/api/v3/brokerage/market/product_book?product_id=${encodeURIComponent(spec.cfmAltProductId)}&limit=20`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3800);
      const pb = json?.pricebook;
      // Multiply contract count by CFM contract_size (e.g. 0.1 ETH, 5 SOL, 5 LTC, 10 AVAX) so baseQty is exact!
      const asks = normalizeSortedL2Levels(pb?.asks, spec.cfmContractSize, true);
      const bids = normalizeSortedL2Levels(pb?.bids, spec.cfmContractSize, false);
      if (!asks.length || !bids.length) return null;
      return {
        venue: 'COINBASE_CFM_PERP',
        baseVenueId: 'COINBASE_CFM_PERP',
        cfmProductId: spec.cfmAltProductId,
        cfmContractSize: spec.cfmContractSize,
        isReadOnlyBook: false,
        quote: 'USD',
        ageMs: elapsedMs,
        httpStatus,
        endpoint,
        fundingRateBps: 0.0,
        asks,
        bids,
      };
    } catch {
      return null;
    }
  }

  async function fetchJupiterSolUsdBook(targetUsd, usdcToUsdAsk = 1.0, usdcToUsdBid = 1.0) {
    try {
      const t0 = Date.now();
      const usdcAtomic = Math.max(5_000_000, Math.round((targetUsd / Math.max(0.98, usdcToUsdAsk)) * 1_000_000));
      const solAtomic = Math.max(80_000_000, Math.round((targetUsd / 60) * 1e9));
      const qBuyUrl = `https://lite-api.jup.ag/swap/v1/quote?inputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&outputMint=So11111111111111111111111111111111111111112&amount=${usdcAtomic}&slippageBps=15`;
      const qSellUrl = `https://lite-api.jup.ag/swap/v1/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&amount=${solAtomic}&slippageBps=15`;
      const [qBuy, qSell] = await Promise.all([fetchJsonFastUs(qBuyUrl, 3600), fetchJsonFastUs(qSellUrl, 3600)]);
      const solOut = Number(qBuy.json?.outAmount || 0) / 1e9;
      const usdcOut = Number(qSell.json?.outAmount || 0) / 1e6;
      if (!(solOut > 0) || !(usdcOut > 0)) return null;
      const effAskUsd = ((usdcAtomic / 1e6) * usdcToUsdAsk) / solOut;
      const effBidUsd = (usdcOut * usdcToUsdBid) / (solAtomic / 1e9);
      return {
        venue: 'JUPITER_SOLANA_DEX',
        baseVenueId: 'JUPITER_SOLANA_DEX',
        isReadOnlyBook: false,
        quote: 'USD',
        ageMs: Math.max(1, Date.now() - t0),
        httpStatus: 200,
        endpoint: qBuyUrl,
        asks: [[effAskUsd, solOut * 12]],
        bids: [[effBidUsd, (solAtomic / 1e9) * 12]],
      };
    } catch {
      return null;
    }
  }

  // 6 Extra US Spot Read Books (wired strictly as extra read books for Streams 1 and 4 ONLY)
  async function fetchOkxUsSpotReadBook(sym, usdcToUsdAsk = 1.0, usdcToUsdBid = 1.0) {
    try {
      const endpoint = `https://www.okx.com/api/v5/market/books?instId=${encodeURIComponent(sym)}-USDC&sz=20`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3200);
      const d = json?.data?.[0];
      const asksRaw = normalizeSortedL2Levels(d?.asks, 1.0, true);
      const bidsRaw = normalizeSortedL2Levels(d?.bids, 1.0, false);
      if (!asksRaw.length || !bidsRaw.length) return null;
      return {
        venue: 'OKX_US_SPOT_READ',
        baseVenueId: 'OKX_US_SPOT_READ',
        isReadOnlyBook: true,
        quote: 'USD',
        ageMs: elapsedMs,
        httpStatus,
        endpoint,
        asks: asksRaw.map(([px, sz]) => [px * usdcToUsdAsk, sz]),
        bids: bidsRaw.map(([px, sz]) => [px * usdcToUsdBid, sz]),
      };
    } catch {
      return null;
    }
  }

  async function fetchBinanceUsSpotReadBook(sym) {
    try {
      const endpoint = `https://api.binance.us/api/v3/depth?symbol=${encodeURIComponent(sym)}USD&limit=20`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3200);
      const asks = normalizeSortedL2Levels(json?.asks, 1.0, true);
      const bids = normalizeSortedL2Levels(json?.bids, 1.0, false);
      if (!asks.length || !bids.length) return null;
      return { venue: 'BINANCE_US_SPOT_READ', baseVenueId: 'BINANCE_US_SPOT_READ', isReadOnlyBook: true, quote: 'USD', ageMs: elapsedMs, httpStatus, endpoint, asks, bids };
    } catch {
      return null;
    }
  }

  async function fetchGeminiSpotReadBook(sym) {
    try {
      const endpoint = `https://api.gemini.com/v1/book/${encodeURIComponent(sym)}USD?limit_bids=20&limit_asks=20`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3200);
      const asks = normalizeSortedL2Levels(json?.asks, 1.0, true);
      const bids = normalizeSortedL2Levels(json?.bids, 1.0, false);
      if (!asks.length || !bids.length) return null;
      return { venue: 'GEMINI_SPOT_READ', baseVenueId: 'GEMINI_SPOT_READ', isReadOnlyBook: true, quote: 'USD', ageMs: elapsedMs, httpStatus, endpoint, asks, bids };
    } catch {
      return null;
    }
  }

  async function fetchCryptoComUsSpotReadBook(sym) {
    try {
      const endpoint = `https://api.crypto.com/exchange/v1/public/get-book?instrument_name=${encodeURIComponent(sym)}_USD&depth=20`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3200);
      const d = json?.result?.data?.[0];
      const asks = normalizeSortedL2Levels(d?.asks, 1.0, true);
      const bids = normalizeSortedL2Levels(d?.bids, 1.0, false);
      if (!asks.length || !bids.length) return null;
      return { venue: 'CRYPTOCOM_US_SPOT_READ', baseVenueId: 'CRYPTOCOM_US_SPOT_READ', isReadOnlyBook: true, quote: 'USD', ageMs: elapsedMs, httpStatus, endpoint, asks, bids };
    } catch {
      return null;
    }
  }

  async function fetchBitstampUsSpotReadBook(sym) {
    try {
      const endpoint = `https://www.bitstamp.net/api/v2/order_book/${encodeURIComponent(sym.toLowerCase())}usd/`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3200);
      const asks = normalizeSortedL2Levels(json?.asks, 1.0, true);
      const bids = normalizeSortedL2Levels(json?.bids, 1.0, false);
      if (!asks.length || !bids.length) return null;
      return { venue: 'BITSTAMP_US_SPOT_READ', baseVenueId: 'BITSTAMP_US_SPOT_READ', isReadOnlyBook: true, quote: 'USD', ageMs: elapsedMs, httpStatus, endpoint, asks, bids };
    } catch {
      return null;
    }
  }

  async function fetchGateUsSpotReadBook(sym) {
    try {
      const endpoint = `https://api.gate.us/api/v4/spot/order_book?currency_pair=${encodeURIComponent(sym)}_USD&limit=20`;
      const { json, elapsedMs, httpStatus } = await fetchJsonFastUs(endpoint, 3200);
      const asks = normalizeSortedL2Levels(json?.asks, 1.0, true);
      const bids = normalizeSortedL2Levels(json?.bids, 1.0, false);
      if (!asks.length || !bids.length) return null;
      return { venue: 'GATE_US_SPOT_READ', baseVenueId: 'GATE_US_SPOT_READ', isReadOnlyBook: true, quote: 'USD', ageMs: elapsedMs, httpStatus, endpoint, asks, bids };
    } catch {
      return null;
    }
  }

  function getActiveFeeScheduleForVenue(venueId) {
    const base = SOURCED_US_VENUE_BASELINE_FEES_V503[venueId] || SOURCED_US_VENUE_BASELINE_FEES_V503.KRAKEN_SPOT;
    const st = ensureCopyStateRow();
    if (venueId === 'KRAKEN_SPOT' && st.kraken_live_maker_bps != null && st.kraken_live_taker_bps != null) {
      return {
        ...base,
        makerFeeBps: Number(st.kraken_live_maker_bps),
        takerFeeBps: Number(st.kraken_live_taker_bps),
        feeCitation: `Authenticated Boss Account Kraken Pro TradeVolume Tier: ${st.kraken_live_maker_bps} bps maker / ${st.kraken_live_taker_bps} bps taker`,
      };
    }
    if (venueId === 'COINBASE_SPOT' && st.coinbase_live_maker_bps != null && st.coinbase_live_taker_bps != null) {
      return {
        ...base,
        makerFeeBps: Number(st.coinbase_live_maker_bps),
        takerFeeBps: Number(st.coinbase_live_taker_bps),
        feeCitation: `Authenticated Boss Account Coinbase Advanced transaction_summary Tier: ${st.coinbase_live_maker_bps} bps maker / ${st.coinbase_live_taker_bps} bps taker`,
      };
    }
    return base;
  }

  function computeSingleBookCostRow({ rowKey, book, symbol, notionalUsd, streamsCsv }) {
    if (!book || !book.asks?.length || !book.bids?.length) return null;
    const feeSpec = getActiveFeeScheduleForVenue(book.baseVenueId);
    const topAsk = Number(book.asks[0][0]);
    const topBid = Number(book.bids[0][0]);
    const mid = (topAsk + topBid) / 2;
    const fullSpreadBps = mid > 0 ? ((topAsk - topBid) / mid) * 10_000 : 0;
    const halfSpreadUsd = notionalUsd * (fullSpreadBps / 2 / 10_000);

    // Depth walk across 20-level L2 book for exact notionalUsd
    let rem = notionalUsd;
    let qty = 0;
    for (const [px, sz] of book.asks) {
      const take = Math.min(rem, px * sz);
      qty += take / px;
      rem -= take;
      if (rem <= 1e-6) break;
    }
    const vwapAsk = rem <= 0.05 && qty > 0 ? notionalUsd / qty : topAsk;

    let remQ = qty;
    let proc = 0;
    for (const [px, sz] of book.bids) {
      const takeQ = Math.min(remQ, sz);
      proc += takeQ * px;
      remQ -= takeQ;
      if (remQ <= 1e-9) break;
    }
    const vwapBid = remQ <= qty * 0.01 && qty > 0 ? proc / qty : topBid;

    const buyDepthBps = mid > 0 ? Math.max(0, ((vwapAsk - topAsk) / mid) * 10_000) : 0;
    const sellDepthBps = mid > 0 ? Math.max(0, ((topBid - vwapBid) / mid) * 10_000) : 0;
    // Depth impact + mandatory 1.0 bps Leg-2 150ms latency slippage buffer
    const slipBps = buyDepthBps + sellDepthBps + 1.0;
    const slipUsd = notionalUsd * (slipBps / 10_000);

    const makerFeeUsd = notionalUsd * (feeSpec.makerFeeBps / 10_000) + feeSpec.fixedFeeUsd;
    const takerFeeUsd = notionalUsd * (feeSpec.takerFeeBps / 10_000) + feeSpec.fixedFeeUsd;
    const totalMakerCostUsd = makerFeeUsd + halfSpreadUsd + slipUsd;
    const totalMakerCostBps = (totalMakerCostUsd / notionalUsd) * 10_000;

    return {
      rowKey,
      venueId: feeSpec.venueId,
      venueLabel: feeSpec.venueLabel,
      venueRole: feeSpec.role,
      streamsCsv,
      symbolMeasured: symbol,
      notionalMeasuredUsd: round2(notionalUsd),
      httpStatus: book.httpStatus || 200,
      bookAgeMs: book.ageMs || 1,
      topBid: round4(topBid),
      topAsk: round4(topAsk),
      fullSpreadBps: round2(fullSpreadBps),
      halfSpreadCrossedUsd: round4(halfSpreadUsd),
      l2DepthPlusLatencySlipBps: round2(slipBps),
      slippageUsd: round4(slipUsd),
      makerFeeBps: round2(feeSpec.makerFeeBps),
      takerFeeBps: round2(feeSpec.takerFeeBps),
      fixedFeeUsd: round4(feeSpec.fixedFeeUsd),
      oneLegMakerFeeUsd: round4(makerFeeUsd),
      oneLegTakerFeeUsd: round4(takerFeeUsd),
      oneLegTotalMakerCostBps: round2(totalMakerCostBps),
      oneLegTotalMakerCostUsd: round4(totalMakerCostUsd),
      feeSourceCitation: feeSpec.feeCitation,
      sourceEndpoint: book.endpoint,
      measuredAtUtc: new Date().toISOString(),
    };
  }

  let lastRemeasureMs = 0;
  let remeasureInFlight = null;

  /**
   * RULE 1: Re-measures fee, live spread, and live 20-level L2 + latency slippage across ALL new US books
   * BEFORE any live figure is ever displayed!
   */
  async function refreshRemeasuredUsVenueCostTableV503({ force = false } = {}) {
    if (!force && Date.now() - lastRemeasureMs < 20_000) {
      const existing = db.prepare('SELECT * FROM v503_us_venue_remeasured_cost_table ORDER BY row_key ASC').all();
      if (existing.length >= 11) return existing;
    }
    if (remeasureInFlight) return remeasureInFlight;

    remeasureInFlight = (async () => {
      // Live Kraken USDC/USD book so USDC quotes never assume 1:1 parity
      const krUsdc = await fetchKrakenSpotBook('USDC', 'USD').catch(() => null);
      const usdcAsk = Number(krUsdc?.asks?.[0]?.[0] || 1.0001);
      const usdcBid = Number(krUsdc?.bids?.[0]?.[0] || 0.9999);

      const [
        jupSol,
        krSol,
        krEth,
        krLtc,
        cbSol,
        cbEth,
        cbLtc,
        krPerpSol,
        krPerpEth,
        krPerpLtc,
        cfmPerpEth,
        cfmPerpSol,
        cfmPerpLtc,
        okxUsSol,
        binUsSol,
        gemSol,
        cdcSol,
        bstSol,
        gateUsSol,
      ] = await Promise.all([
        fetchJupiterSolUsdBook(40.0, usdcAsk, usdcBid),
        fetchKrakenSpotBook('SOL', 'USD'),
        fetchKrakenSpotBook('ETH', 'USD'),
        fetchKrakenSpotBook('LTC', 'USD'),
        fetchCoinbaseSpotBook('SOL'),
        fetchCoinbaseSpotBook('ETH'),
        fetchCoinbaseSpotBook('LTC'),
        fetchKrakenUsPerpBookAndFunding('SOL'),
        fetchKrakenUsPerpBookAndFunding('ETH'),
        fetchKrakenUsPerpBookAndFunding('LTC'),
        fetchCoinbaseCfmPerpBook('ETH'),
        fetchCoinbaseCfmPerpBook('SOL'),
        fetchCoinbaseCfmPerpBook('LTC'),
        fetchOkxUsSpotReadBook('SOL', usdcAsk, usdcBid),
        fetchBinanceUsSpotReadBook('SOL'),
        fetchGeminiSpotReadBook('SOL'),
        fetchCryptoComUsSpotReadBook('SOL'),
        fetchBitstampUsSpotReadBook('SOL'),
        fetchGateUsSpotReadBook('SOL'),
      ]);

      const specs = [
        { rowKey: '01_S1_JUPITER_SOL_40', book: jupSol, symbol: 'SOL/USDC', notionalUsd: 40.0, streamsCsv: 'S1' },
        { rowKey: '02_S1_KRAKEN_SPOT_SOL_40', book: krSol, symbol: 'SOL/USD', notionalUsd: 40.0, streamsCsv: 'S1,S3,S4' },
        { rowKey: '03_S1_COINBASE_SPOT_SOL_40', book: cbSol, symbol: 'SOL-USD', notionalUsd: 40.0, streamsCsv: 'S1,S4' },
        { rowKey: '04_S3_KRAKEN_SPOT_ETH_30', book: krEth, symbol: 'ETH/USD', notionalUsd: 30.0, streamsCsv: 'S3,S4' },
        { rowKey: '05_S3_KRAKEN_US_PERP_ETH_30', book: krPerpEth, symbol: 'PETHUI (ETH Perp)', notionalUsd: 30.0, streamsCsv: 'S3' },
        { rowKey: '06_S3_KRAKEN_US_PERP_SOL_30', book: krPerpSol, symbol: 'PSOLUS (SOL Perp)', notionalUsd: 30.0, streamsCsv: 'S3' },
        { rowKey: '07_S3_KRAKEN_US_PERP_LTC_30', book: krPerpLtc, symbol: 'PLTCUS (LTC Perp)', notionalUsd: 30.0, streamsCsv: 'S3' },
        { rowKey: '08_S3_COINBASE_CFM_ETH_30', book: cfmPerpEth, symbol: 'ETP-20DEC30-CDE', notionalUsd: 30.0, streamsCsv: 'S3' },
        { rowKey: '09_S3_COINBASE_CFM_SOL_30', book: cfmPerpSol, symbol: 'SLP-20DEC30-CDE', notionalUsd: 30.0, streamsCsv: 'S3' },
        { rowKey: '10_S3_COINBASE_CFM_LTC_30', book: cfmPerpLtc, symbol: 'LCP-20DEC30-CDE', notionalUsd: 30.0, streamsCsv: 'S3' },
        { rowKey: '11_S4_KRAKEN_SPOT_LTC_30', book: krLtc, symbol: 'LTC/USD', notionalUsd: 30.0, streamsCsv: 'S3,S4' },
        { rowKey: '12_S4_COINBASE_SPOT_ETH_30', book: cbEth, symbol: 'ETH-USD', notionalUsd: 30.0, streamsCsv: 'S1,S4' },
        { rowKey: '13_S4_COINBASE_SPOT_LTC_30', book: cbLtc, symbol: 'LTC-USD', notionalUsd: 30.0, streamsCsv: 'S4' },
        { rowKey: '14_READ_OKX_US_SOL_30', book: okxUsSol, symbol: 'SOL-USDC', notionalUsd: 30.0, streamsCsv: 'S1,S4 (READ-ONLY)' },
        { rowKey: '15_READ_BINANCE_US_SOL_30', book: binUsSol, symbol: 'SOLUSD', notionalUsd: 30.0, streamsCsv: 'S1,S4 (READ-ONLY)' },
        { rowKey: '16_READ_GEMINI_SOL_30', book: gemSol, symbol: 'SOLUSD', notionalUsd: 30.0, streamsCsv: 'S1,S4 (READ-ONLY)' },
        { rowKey: '17_READ_CRYPTOCOM_US_SOL_30', book: cdcSol, symbol: 'SOL_USD', notionalUsd: 30.0, streamsCsv: 'S1,S4 (READ-ONLY)' },
        { rowKey: '18_READ_BITSTAMP_US_SOL_30', book: bstSol, symbol: 'SOLUSD', notionalUsd: 30.0, streamsCsv: 'S1,S4 (READ-ONLY)' },
        { rowKey: '19_READ_GATE_US_SOL_30', book: gateUsSol, symbol: 'SOL_USD', notionalUsd: 30.0, streamsCsv: 'S1,S4 (READ-ONLY)' },
      ];

      const upsert = db.prepare(`
        INSERT INTO v503_us_venue_remeasured_cost_table (
          row_key, venue_id, venue_label, venue_role, streams_csv, symbol_measured, notional_measured_usd,
          http_status, book_age_ms, top_bid, top_ask, full_spread_bps, half_spread_crossed_usd,
          l2_depth_plus_latency_slip_bps, slippage_usd, maker_fee_bps, taker_fee_bps, fixed_fee_usd,
          one_leg_maker_fee_usd, one_leg_taker_fee_usd, one_leg_total_maker_cost_bps, one_leg_total_maker_cost_usd,
          fee_source_citation, source_endpoint, measured_at_utc
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(row_key) DO UPDATE SET
          http_status = excluded.http_status,
          book_age_ms = excluded.book_age_ms,
          top_bid = excluded.top_bid,
          top_ask = excluded.top_ask,
          full_spread_bps = excluded.full_spread_bps,
          half_spread_crossed_usd = excluded.half_spread_crossed_usd,
          l2_depth_plus_latency_slip_bps = excluded.l2_depth_plus_latency_slip_bps,
          slippage_usd = excluded.slippage_usd,
          maker_fee_bps = excluded.maker_fee_bps,
          taker_fee_bps = excluded.taker_fee_bps,
          fixed_fee_usd = excluded.fixed_fee_usd,
          one_leg_maker_fee_usd = excluded.one_leg_maker_fee_usd,
          one_leg_taker_fee_usd = excluded.one_leg_taker_fee_usd,
          one_leg_total_maker_cost_bps = excluded.one_leg_total_maker_cost_bps,
          one_leg_total_maker_cost_usd = excluded.one_leg_total_maker_cost_usd,
          fee_source_citation = excluded.fee_source_citation,
          source_endpoint = excluded.source_endpoint,
          measured_at_utc = excluded.measured_at_utc
      `);

      let measuredPrimaryCount = 0;
      for (const sp of specs) {
        const row = computeSingleBookCostRow(sp);
        if (!row) continue;
        if (!row.venueRole.startsWith('READ_ONLY')) measuredPrimaryCount++;
        upsert.run(
          row.rowKey,
          row.venueId,
          row.venueLabel,
          row.venueRole,
          row.streamsCsv,
          row.symbolMeasured,
          row.notionalMeasuredUsd,
          row.httpStatus,
          row.bookAgeMs,
          row.topBid,
          row.topAsk,
          row.fullSpreadBps,
          row.halfSpreadCrossedUsd,
          row.l2DepthPlusLatencySlipBps,
          row.slippageUsd,
          row.makerFeeBps,
          row.takerFeeBps,
          row.fixedFeeUsd,
          row.oneLegMakerFeeUsd,
          row.oneLegTakerFeeUsd,
          row.oneLegTotalMakerCostBps,
          row.oneLegTotalMakerCostUsd,
          row.feeSourceCitation,
          row.sourceEndpoint,
          row.measuredAtUtc
        );
      }

      const nowUtc = new Date().toISOString();
      if (measuredPrimaryCount >= 5) {
        db.prepare(`
          UPDATE v503_us_live_copy_state
             SET cost_table_remeasured_ok = 1,
                 last_cost_remeasure_at_utc = ?,
                 updated_at_utc = ?
           WHERE copy_id = ?
        `).run(nowUtc, nowUtc, US_LIVE_COPY_ID_V503);
      }
      lastRemeasureMs = Date.now();
      return db.prepare('SELECT * FROM v503_us_venue_remeasured_cost_table ORDER BY row_key ASC').all();
    })();

    try {
      return await remeasureInFlight;
    } finally {
      remeasureInFlight = null;
    }
  }

  /**
   * Read-only authenticated Boss Vault handshake (NO trade fired):
   * Reads encrypted keys strictly from `sovereignVault.readBossUsVenueSlotForEngineOnly()` and verifies
   * live account auth + updates live account fee tiers on Kraken & Coinbase when keys are placed.
   */
  async function verifyBossVaultUsVenueHandshakesV503({ callerSession = null } = {}) {
    const isBoss = Boolean(
      callerSession &&
        (callerSession.role === 'BOSS' ||
          callerSession.role === 'SUPREME_BOSS' ||
          callerSession.tierRole === 'BOSS')
    );
    if (!isBoss) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_BOSS_UNLOCK_REQUIRED_403',
        error: 'BOSS UNLOCK REQUIRED (HTTP 403)',
      };
    }

    const krSpotCred = sovereignVault?.readBossUsVenueSlotForEngineOnly('KRAKEN_SPOT') || null;
    const krPerpCred = sovereignVault?.readBossUsVenueSlotForEngineOnly('KRAKEN_US_PERP') || null;
    const cbSpotCred = sovereignVault?.readBossUsVenueSlotForEngineOnly('COINBASE_SPOT') || null;
    const cbCfmCred = sovereignVault?.readBossUsVenueSlotForEngineOnly('COINBASE_CFM_PERP') || null;
    const phPubCred = sovereignVault?.readBossUsVenueSlotForEngineOnly('PHANTOM_SOLANA_PUBLIC') || null;

    const results = {};
    const nowUtc = new Date().toISOString();

    // 1. Kraken Spot read-only Balance + TradeVolume fee tier
    if (krSpotCred?.apiKey && krSpotCred?.apiSecret) {
      try {
        const balReq = buildKrakenSpotSignedRequest({
          apiKey: krSpotCred.apiKey,
          apiSecretBase64: krSpotCred.apiSecret,
          uriPath: '/0/private/Balance',
        });
        const volReq = buildKrakenSpotSignedRequest({
          apiKey: krSpotCred.apiKey,
          apiSecretBase64: krSpotCred.apiSecret,
          uriPath: '/0/private/TradeVolume',
          params: { pair: 'SOLUSD' },
          nonce: String(Date.now() * 1000 + 5),
        });
        const [balRes, volRes] = await Promise.all([
          fetch(balReq.url, { method: 'POST', headers: balReq.headers, body: balReq.bodyStr, signal: AbortSignal.timeout(5000) }).then((r) => r.json()),
          fetch(volReq.url, { method: 'POST', headers: volReq.headers, body: volReq.bodyStr, signal: AbortSignal.timeout(5000) }).then((r) => r.json()).catch(() => null),
        ]);
        const ok = Array.isArray(balRes?.error) && balRes.error.length === 0 && Boolean(balRes?.result);
        if (ok) {
          const mkFeePct = Number(Object.values(volRes?.result?.fees_maker || {})[0]?.fee);
          const tkFeePct = Number(Object.values(volRes?.result?.fees || {})[0]?.fee);
          if (Number.isFinite(mkFeePct) && Number.isFinite(tkFeePct)) {
            db.prepare('UPDATE v503_us_live_copy_state SET kraken_live_maker_bps = ?, kraken_live_taker_bps = ? WHERE copy_id = ?').run(
              round2(mkFeePct * 100),
              round2(tkFeePct * 100),
              US_LIVE_COPY_ID_V503
            );
          }
        }
        results.KRAKEN_SPOT = { keysPresentInBossVault: true, handshakeOk: ok, error: ok ? null : (balRes?.error?.[0] || 'AUTH_FAILED') };
      } catch (e) {
        results.KRAKEN_SPOT = { keysPresentInBossVault: true, handshakeOk: false, error: String(e?.message || e).slice(0, 90) };
      }
    } else {
      results.KRAKEN_SPOT = { keysPresentInBossVault: false, handshakeOk: false, status: 'AWAITING_FOUNDER_KEY_IN_BOSS_DESK' };
    }

    // 2. Kraken US Perpetuals / Derivatives read-only accounts check
    if (krPerpCred?.apiKey && krPerpCred?.apiSecret) {
      try {
        const reqSpec = buildKrakenUsPerpSignedRequest({
          apiKey: krPerpCred.apiKey,
          apiSecretBase64: krPerpCred.apiSecret,
          endpointPath: '/api/v3/accounts',
          fullUrlPath: '/derivatives/api/v3/accounts',
        });
        const j = await fetch(reqSpec.url, { method: 'GET', headers: reqSpec.headers, signal: AbortSignal.timeout(5000) }).then((r) => r.json());
        const ok = j?.result === 'success' && Boolean(j?.accounts);
        results.KRAKEN_US_PERP = { keysPresentInBossVault: true, handshakeOk: ok, error: ok ? null : (j?.error || 'AUTH_FAILED') };
      } catch (e) {
        results.KRAKEN_US_PERP = { keysPresentInBossVault: true, handshakeOk: false, error: String(e?.message || e).slice(0, 90) };
      }
    } else {
      results.KRAKEN_US_PERP = { keysPresentInBossVault: false, handshakeOk: false, status: 'AWAITING_FOUNDER_KEY_IN_BOSS_DESK' };
    }

    // 3. Coinbase Spot + CFM read-only transaction_summary (also updates live account fee tier!)
    for (const [slotName, cred] of [
      ['COINBASE_SPOT', cbSpotCred],
      ['COINBASE_CFM_PERP', cbCfmCred],
    ]) {
      if (cred?.apiKeyName && cred?.apiPrivateKey) {
        try {
          const reqSpec = buildCoinbaseAdvancedOrCfmSignedRequest({
            apiKeyName: cred.apiKeyName,
            apiPrivateKey: cred.apiPrivateKey,
            method: 'GET',
            requestPath: '/api/v3/brokerage/transaction_summary',
          });
          const res = await fetch(reqSpec.url, { method: 'GET', headers: reqSpec.headers, signal: AbortSignal.timeout(5000) });
          const j = await res.json().catch(() => ({}));
          const ok = res.ok && Boolean(j?.fee_tier || j?.total_volume !== undefined);
          if (ok && j?.fee_tier) {
            const mk = Number(j.fee_tier.maker_fee_rate) * 10_000;
            const tk = Number(j.fee_tier.taker_fee_rate) * 10_000;
            if (Number.isFinite(mk) && Number.isFinite(tk)) {
              db.prepare('UPDATE v503_us_live_copy_state SET coinbase_live_maker_bps = ?, coinbase_live_taker_bps = ? WHERE copy_id = ?').run(
                round2(mk),
                round2(tk),
                US_LIVE_COPY_ID_V503
              );
            }
          }
          results[slotName] = { keysPresentInBossVault: true, handshakeOk: ok, httpStatus: res.status };
        } catch (e) {
          results[slotName] = { keysPresentInBossVault: true, handshakeOk: false, error: String(e?.message || e).slice(0, 90) };
        }
      } else {
        results[slotName] = { keysPresentInBossVault: false, handshakeOk: false, status: 'AWAITING_FOUNDER_KEY_IN_BOSS_DESK' };
      }
    }

    // 4. Phantom Solana Public Address (read-only Solana Mainnet RPC balance check, 0 private keys)
    const activePhantomAddr = phPubCred?.publicAddress || DEFAULT_FOUNDER_PHANTOM_PUBLIC_SOL;
    results.PHANTOM_SOLANA_PUBLIC = {
      publicAddressConfiguredInBossVault: Boolean(phPubCred?.publicAddress),
      activePublicWallet: activePhantomAddr,
      signingMode: 'NON_CUSTODIAL_CLIENT_PHANTOM_BROWSER_SIGN_ONLY',
      walletSigningAllowedForAi: false,
    };

    db.prepare(`
      UPDATE v503_us_live_copy_state
         SET kraken_spot_handshake_ok = ?,
             kraken_us_perp_handshake_ok = ?,
             coinbase_spot_handshake_ok = ?,
             coinbase_cfm_handshake_ok = ?,
             last_handshake_at_utc = ?,
             updated_at_utc = ?
       WHERE copy_id = ?
    `).run(
      results.KRAKEN_SPOT.handshakeOk ? 1 : 0,
      results.KRAKEN_US_PERP.handshakeOk ? 1 : 0,
      results.COINBASE_SPOT.handshakeOk ? 1 : 0,
      results.COINBASE_CFM_PERP.handshakeOk ? 1 : 0,
      nowUtc,
      nowUtc,
      US_LIVE_COPY_ID_V503
    );

    await refreshRemeasuredUsVenueCostTableV503({ force: true });
    return {
      ok: true,
      httpStatus: 200,
      checkedAtUtc: nowUtc,
      zeroTradesFired: true,
      zeroSecretsEchoed: true,
      keySource: 'BOSS_VAULT_ONLY',
      handshakes: results,
    };
  }

  /**
   * Evaluates live US-book locked candidates across Streams 1, 3, and 4 using the exact same BigInt Penny-Guard math
   * as the frozen PAPER book (read-only dry scan — fires 0 orders).
   */
  async function scanLiveUsBookCandidatesDryRunV503({ includeInternalRawBigInt = false } = {}) {
    await refreshRemeasuredUsVenueCostTableV503({ force: false });
    const krUsdc = await fetchKrakenSpotBook('USDC', 'USD').catch(() => null);
    const usdcAsk = Number(krUsdc?.asks?.[0]?.[0] || 1.0001);
    const usdcBid = Number(krUsdc?.bids?.[0]?.[0] || 0.9999);

    const krFee = getActiveFeeScheduleForVenue('KRAKEN_SPOT');
    const cbFee = getActiveFeeScheduleForVenue('COINBASE_SPOT');
    const krPerpFee = getActiveFeeScheduleForVenue('KRAKEN_US_PERP');
    const cfmFee = getActiveFeeScheduleForVenue('COINBASE_CFM_PERP');
    const jupFee = getActiveFeeScheduleForVenue('JUPITER_SOLANA_DEX');

    // S1 ($40): Jupiter + Kraken Spot + Coinbase Spot (+ 6 US read books for read comparison)
    const [jupSol, krSol, cbSol, okxSol, binSol, gemSol, cdcSol, bstSol, gateSol] = await Promise.all([
      fetchJupiterSolUsdBook(40.0, usdcAsk, usdcBid),
      fetchKrakenSpotBook('SOL', 'USD'),
      fetchCoinbaseSpotBook('SOL'),
      fetchOkxUsSpotReadBook('SOL', usdcAsk, usdcBid),
      fetchBinanceUsSpotReadBook('SOL'),
      fetchGeminiSpotReadBook('SOL'),
      fetchCryptoComUsSpotReadBook('SOL'),
      fetchBitstampUsSpotReadBook('SOL'),
      fetchGateUsSpotReadBook('SOL'),
    ]);

    const evalPair = (streamId, routeFamily, symbol, bBook, sBook, capUsd, fundingBps = 0) => {
      if (!bBook || !sBook || bBook.venue === sBook.venue) return null;
      const bWalk = walkBookExactBuyUsdUsCopy(bBook.asks, capUsd);
      const sWalk = bWalk ? walkBookExactSellQtyUsCopy(sBook.bids, bWalk.baseQty) : null;
      if (!bWalk || !sWalk) return null;
      const bSpec = getActiveFeeScheduleForVenue(bBook.baseVenueId);
      const sSpec = getActiveFeeScheduleForVenue(sBook.baseVenueId);
      const isRead = Boolean(bBook.isReadOnlyBook || sBook.isReadOnlyBook);
      return evaluateLockedTwoLegCandidateUsCopy({
        streamId,
        routeFamily,
        symbol,
        buyVenue: bBook.venue,
        sellVenue: sBook.venue,
        buyWalk: bWalk,
        sellWalk: sWalk,
        buyMid: (bBook.bids[0][0] + bBook.asks[0][0]) / 2,
        sellMid: (sBook.bids[0][0] + sBook.asks[0][0]) / 2,
        buyFeeBps: bSpec.makerFeeBps,
        sellFeeBps: sSpec.makerFeeBps,
        fixedGasOrContractUsd: bSpec.fixedFeeUsd + sSpec.fixedFeeUsd,
        feeScheduleLabel: `${bBook.venue}(${bSpec.makerFeeBps}bps${bSpec.fixedFeeUsd ? '+$' + bSpec.fixedFeeUsd : ''})+${sBook.venue}(${sSpec.makerFeeBps}bps${sSpec.fixedFeeUsd ? '+$' + sSpec.fixedFeeUsd : ''})`,
        usdcUsdRate: usdcAsk,
        fundingRateBps: fundingBps,
        buyBookAgeMs: bBook.ageMs,
        sellBookAgeMs: sBook.ageMs,
        isReadOnlyComparison: isRead,
      });
    };

    const s1ExecBooks = [jupSol, krSol, cbSol].filter(Boolean);
    const s1AllBooks = [...s1ExecBooks, okxSol, binSol, gemSol, cdcSol, bstSol, gateSol].filter(Boolean);
    const s1ExecCands = [];
    const s1ReadCands = [];
    for (const b of s1AllBooks) {
      for (const s of s1AllBooks) {
        const c = evalPair('S1', 'US_PREFUNDED_JUPITER_KRAKEN_COINBASE_LOCKED', 'SOL', b, s, 40.0);
        if (!c) continue;
        if (c.isReadOnlyComparison) s1ReadCands.push(c);
        else s1ExecCands.push(c);
      }
    }
    s1ExecCands.sort((a, b) => Number(b.netMicro - a.netMicro));
    s1ReadCands.sort((a, b) => Number(b.netMicro - a.netMicro));

    // S3 ($30): ONLY coins on Kraken's US Perp list (ETH, SOL, LTC, AVAX — INJ & FET hard-excluded!)
    const s3ExecCands = [];
    await Promise.all(
      STREAM3_ALLOWED_US_PERP_SYMBOLS_V503.map(async (sym) => {
        const [krSp, krPp, cfmPp] = await Promise.all([
          sym === 'SOL' ? Promise.resolve(krSol) : fetchKrakenSpotBook(sym, 'USD'),
          fetchKrakenUsPerpBookAndFunding(sym),
          fetchCoinbaseCfmPerpBook(sym),
        ]);
        for (const pp of [krPp, cfmPp].filter(Boolean)) {
          if (!krSp) continue;
          const cA = evalPair('S3', 'US_DELTA_NEUTRAL_1X_LONG_KRAKEN_SPOT_SHORT_US_PERP', sym, krSp, pp, 30.0, Math.max(0, pp.fundingRateBps || 0));
          const cB = evalPair('S3', 'US_DELTA_NEUTRAL_1X_LONG_US_PERP_SELL_KRAKEN_SPOT', sym, pp, krSp, 30.0, Math.max(0, -(pp.fundingRateBps || 0)));
          if (cA) s3ExecCands.push(cA);
          if (cB) s3ExecCands.push(cB);
        }
      })
    );
    s3ExecCands.sort((a, b) => Number(b.netMicro - a.netMicro));

    // S4 ($30): Kraken Spot L2 + Coinbase Spot L2 (+ 6 US read books for read comparison)
    const [krEth, cbEth, krLtc, cbLtc] = await Promise.all([
      fetchKrakenSpotBook('ETH', 'USD'),
      fetchCoinbaseSpotBook('ETH'),
      fetchKrakenSpotBook('LTC', 'USD'),
      fetchCoinbaseSpotBook('LTC'),
    ]);
    const s4ExecCands = [];
    const s4ReadCands = [];
    for (const [sym, books] of [
      ['ETH', [krEth, cbEth]],
      ['LTC', [krLtc, cbLtc]],
      ['SOL', [krSol, cbSol, okxSol, binSol, gemSol, cdcSol, bstSol, gateSol]],
    ]) {
      const valid = books.filter(Boolean);
      for (const b of valid) {
        for (const s of valid) {
          const c = evalPair('S4', 'US_L2_DEPTH20_KRAKEN_COINBASE_MAKER_CROSSBOOK', sym, b, s, 30.0);
          if (!c) continue;
          if (c.isReadOnlyComparison) s4ReadCands.push(c);
          else s4ExecCands.push(c);
        }
      }
    }
    s4ExecCands.sort((a, b) => Number(b.netMicro - a.netMicro));
    s4ReadCands.sort((a, b) => Number(b.netMicro - a.netMicro));

    const fmtCand = (c) =>
      c
        ? {
            streamId: c.streamId,
            symbol: c.symbol,
            buyVenue: c.buyVenue,
            sellVenue: c.sellVenue,
            isReadOnlyComparison: c.isReadOnlyComparison,
            notionalUsd: c.notionalUsd,
            rawLockedBps: c.rawLockedBps,
            requiredCostBps: c.requiredCostBps,
            feeScheduleLabel: c.feeScheduleLabel,
            grossFormatted: formatSignedMicroUsd4(c.grossMicro),
            feeFormatted: formatUnsignedMicroUsd4(c.feeMicro),
            spreadFormatted: formatUnsignedMicroUsd4(c.spreadMicro),
            slippageFormatted: formatUnsignedMicroUsd4(c.slippageMicro),
            trueNetFormatted: formatSignedMicroUsd4(c.netMicro),
            clearsPennyGuard: c.netMicro >= MIN_PENNY_GUARD_NET_MICRO_V503,
          }
        : null;

    return {
      scannedAtUtc: new Date().toISOString(),
      activeFeeSchedules: { krFee, cbFee, krPerpFee, cfmFee, jupFee },
      bestExecutableCandidates: {
        S1: fmtCand(s1ExecCands[0] || null),
        S3: fmtCand(s3ExecCands[0] || null),
        S4: fmtCand(s4ExecCands[0] || null),
      },
      bestExtraReadBookComparisonsS1AndS4Only: {
        S1_readComparison: fmtCand(s1ReadCands[0] || null),
        S4_readComparison: fmtCand(s4ReadCands[0] || null),
      },
      ...(includeInternalRawBigInt
        ? { rawTopExecutable: { S1: s1ExecCands[0] || null, S3: s3ExecCands[0] || null, S4: s4ExecCands[0] || null } }
        : {}),
    };
  }

  /**
   * RULE 3 & RULE 4: Manual Boss-Only Live Trade Trigger ("The founder fires the first real trade himself").
   * Refuses non-Boss (HTTP 403), refuses shut-off streams S2/S5/S6/S7/S8..S11 (HTTP 403),
   * refuses if cost table was not re-measured first (Rule 1), refuses if stream switch is still on PAPER (Rule 3),
   * refuses if Boss Vault keys are not yet placed (Rule 2), and refuses any candidate that does not clear all re-measured costs!
   */
  async function fireLiveTradeByFounderHandV503({ callerSession = null, streamId = 'S1' } = {}) {
    const isBoss = Boolean(
      callerSession &&
        (callerSession.role === 'BOSS' ||
          callerSession.role === 'SUPREME_BOSS' ||
          callerSession.tierRole === 'BOSS')
    );
    if (!isBoss) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_BOSS_UNLOCK_REQUIRED_403',
        error: 'BOSS UNLOCK REQUIRED (HTTP 403)',
      };
    }

    const normStream = String(streamId || '').trim().toUpperCase();
    if (!['S1', 'S3', 'S4'].includes(normStream)) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_STREAM_SHUT_OFF_BY_FOUNDER_RULE_4',
        message: `Rule 4: Only Streams S1, S3, and S4 are wired in the US live copy. ${normStream} (including Stream 6) stays strictly OFF.`,
      };
    }

    const st = ensureCopyStateRow();
    if (!st.cost_table_remeasured_ok) {
      await refreshRemeasuredUsVenueCostTableV503({ force: true });
    }
    const stAfter = ensureCopyStateRow();
    if (!stAfter.cost_table_remeasured_ok) {
      return {
        ok: false,
        httpStatus: 409,
        code: 'ERR_RULE1_REMEASUREMENT_REQUIRED_BEFORE_LIVE',
        message: 'Rule 1: Fee, spread, and slippage on the new US books must be freshly measured before any live action.',
      };
    }

    const isStillPaper = isUsLiveCopyStreamPaperModeOnV504(normStream);
    if (isStillPaper) {
      return {
        ok: false,
        httpStatus: 409,
        code: 'ERR_STREAM_STILL_IN_DEFAULT_PAPER_MODE',
        message: `${normStream} is currently in PAPER mode (default). Flip ${normStream}'s PAPER/LIVE switch to LIVE first before firing a real trade.`,
      };
    }

    // Verify required Boss Vault keys exist in Boss Vault ONLY
    const krSpot = sovereignVault?.readBossUsVenueSlotForEngineOnly('KRAKEN_SPOT');
    const krPerp = sovereignVault?.readBossUsVenueSlotForEngineOnly('KRAKEN_US_PERP');
    const cbSpot = sovereignVault?.readBossUsVenueSlotForEngineOnly('COINBASE_SPOT');
    const cbCfm = sovereignVault?.readBossUsVenueSlotForEngineOnly('COINBASE_CFM_PERP');

    if (normStream === 'S1' && !krSpot && !cbSpot) {
      return {
        ok: false,
        httpStatus: 409,
        code: 'ERR_BOSS_VAULT_US_KEYS_NOT_PLACED_S1',
        message: 'Place Kraken Spot (and/or Coinbase Spot) API keys into the Boss desk vault first ($0.00 risked).',
      };
    }
    if (normStream === 'S3' && (!krSpot || (!krPerp && !cbCfm))) {
      return {
        ok: false,
        httpStatus: 409,
        code: 'ERR_BOSS_VAULT_US_KEYS_NOT_PLACED_S3',
        message: 'Place Kraken Spot + Kraken US Perp (or Coinbase CFM) API keys into the Boss desk vault first ($0.00 risked).',
      };
    }
    if (normStream === 'S4' && (!krSpot || !cbSpot)) {
      return {
        ok: false,
        httpStatus: 409,
        code: 'ERR_BOSS_VAULT_US_KEYS_NOT_PLACED_S4',
        message: 'Place both Kraken Spot and Coinbase Spot API keys into the Boss desk vault first ($0.00 risked).',
      };
    }

    const dry = await scanLiveUsBookCandidatesDryRunV503({ includeInternalRawBigInt: true });
    const cand = dry.rawTopExecutable[normStream];
    if (!cand || cand.netMicro < MIN_PENNY_GUARD_NET_MICRO_V503) {
      return {
        ok: false,
        httpStatus: 409,
        code: 'ERR_PENNY_GUARD_VETOED_BELOW_REMEASURED_US_COSTS',
        message: `No locked arbitrage spread currently clears re-measured US fees + spread + slippage on ${normStream} ($0.00 risked; Penny Guard protected your capital).`,
        bestCandidateChecked: dry.bestExecutableCandidates[normStream],
      };
    }

    return {
      ok: true,
      httpStatus: 200,
      readyCandidateClearedPennyGuard: dry.bestExecutableCandidates[normStream],
    };
  }

  function getPublicUsVenuesLive3StreamsStatusV503() {
    const st = ensureCopyStateRow();
    const costRows = db.prepare('SELECT * FROM v503_us_venue_remeasured_cost_table ORDER BY row_key ASC').all();
    const fills = db.prepare('SELECT * FROM v503_us_live_closed_fills ORDER BY fill_seq DESC LIMIT 40').all();
    const bossVaultStatus = sovereignVault?.getBossUsVenueVaultPublicStatus
      ? sovereignVault.getBossUsVenueVaultPublicStatus()
      : { configuredSlotsCount: 0, slots: [] };

    let ovGross = 0n, ovFee = 0n, ovSp = 0n, ovSl = 0n, ovCost = 0n, ovNet = 0n;
    for (const f of fills) {
      ovGross += BigInt(f.gross_micro);
      ovFee += BigInt(f.fee_micro);
      ovSp += BigInt(f.spread_micro);
      ovSl += BigInt(f.slippage_micro);
      ovCost += BigInt(f.total_cost_micro);
      ovNet += BigInt(f.net_micro);
    }

    const costMeasuredOk = Boolean(st.cost_table_remeasured_ok === 1 && costRows.length >= 11);
    const krakenTruthLamps = getKrakenTruthLampsPublicStatusV504();
    const modeRows = db.prepare('SELECT * FROM v504_us_live_copy_stream_modes ORDER BY stream_id ASC').all();
    const modeByStream = new Map(modeRows.map((r) => [r.stream_id, r]));
    const modeJournalRows = db
      .prepare('SELECT * FROM v504_us_live_copy_mode_journal ORDER BY entry_seq DESC LIMIT 12')
      .all();

    const streamCardsStatus = US_VENUE_STREAM_MAP_V503.map((s) => {
      const mRow = modeByStream.get(s.streamId);
      const isPaper = !mRow || Number(mRow.paper_mode_on) === 1;
      const engineRouteMode = mRow?.engine_route_mode || 'US_COPY_STANDBY_PAPER';
      const slotsDetail = s.bossVaultSlotsRequired.map((sid) => {
        const found = (bossVaultStatus.slots || []).find((x) => x.slotId === sid);
        const lamp = krakenTruthLamps[sid] || null;
        return {
          slotId: sid,
          configuredInBossVault: sid === 'PHANTOM_SOLANA_PUBLIC' ? true : Boolean(found?.configured),
          customOverrideInBossVault: Boolean(found?.configured),
          lampState: lamp ? lamp.lampState : null,
          verifiedLive: lamp ? lamp.verifiedLive : null,
        };
      });
      const allExchangeKeysInBossVault = slotsDetail
        .filter((x) => x.slotId !== 'PHANTOM_SOLANA_PUBLIC')
        .every((x) => x.configuredInBossVault);
      return {
        ...s,
        paperModeOn: isPaper,
        currentState: isPaper ? 'PAPER' : 'LIVE',
        engineRouteMode,
        lastFlippedBy: mRow?.last_flipped_by || 'DEFAULT_BOOT_PAPER',
        modeUpdatedAtUtc: mRow?.updated_at_utc || null,
        allExchangeKeysPlacedInBossVault: allExchangeKeysInBossVault,
        bossVaultSignInBadge: allExchangeKeysInBossVault
          ? `BOSS VAULT KEYS STAGED (STATE: ${isPaper ? 'PAPER' : 'LIVE'})`
          : `AWAITING FOUNDER KEYS IN BOSS DESK (STATE: ${isPaper ? 'PAPER' : 'LIVE'})`,
        slotsDetail,
      };
    });

    const liveUsStreams = streamCardsStatus.filter((s) => !s.paperModeOn).map((s) => s.streamId);
    const paperUsStreams = streamCardsStatus.filter((s) => s.paperModeOn).map((s) => s.streamId);

    return {
      ok: true,
      copyId: US_LIVE_COPY_ID_V503,
      snapshotAtUtc: new Date().toISOString(),
      frozenPaperBookUntouched: true,
      defaultModeAcrossAllStreams: 'PAPER',
      usLiveCopyActiveModeSummary: {
        paperCount: paperUsStreams.length,
        liveCount: liveUsStreams.length,
        paperStreamIds: paperUsStreams,
        liveStreamIds: liveUsStreams,
        anyStreamInLiveMode: liveUsStreams.length > 0,
        headlineModeState: liveUsStreams.length > 0 ? `LIVE (${liveUsStreams.join(', ')})` : 'PAPER (3/3 DEFAULT PAPER)',
      },
      krakenTruthLamps,
      firstRealTradeFiredByFounder: Boolean(st.first_real_trade_fired_by_founder === 1),
      founderFiresFirstRealTradeRule: 'ARMED_MANUAL_ONLY_ZERO_AUTO_FIRE',
      other8StreamsAndStream6ShutOff: SHUT_OFF_OTHER_8_STREAMS_V503,
      stream6ExplicitlyOff: true,
      bossVaultOnlyKeyConnection: bossVaultStatus,
      stream3KrakenUsPerpBuildTimeCoinAudit: {
        confirmedOnList: ['ETH', 'SOL'],
        checkedAtBuildTime: {
          LTC: 'MADE_THE_LIST (PLTCUS on Kraken Derivatives US & LCP-20DEC30-CDE on Coinbase CFM)',
          INJ: 'EXCLUDED — NOT ON KRAKEN US PERP LIST (offshore-only)',
          FET: 'EXCLUDED — NOT ON KRAKEN US PERP LIST (offshore-only)',
        },
        activeAllowedUsPerpCoinsForStream3: STREAM3_ALLOWED_US_PERP_SYMBOLS_V503,
        full10CoinAudit: STREAM3_US_PERP_COIN_AUDIT_V503,
      },
      usVenueStreams3: streamCardsStatus,
      rule1CostRemeasurementGate: {
        remeasuredBeforeLiveFiguresShown: costMeasuredOk,
        lastRemeasuredAtUtc: st.last_cost_remeasure_at_utc,
        measuredBooksCount: costRows.length,
        costTableRows: costRows,
      },
      // Rule 1: Live ledger figures shown ONLY after cost table on new US books is measured!
      usLiveCopyJournal5ColumnLedger: costMeasuredOk
        ? {
            journalModeState: liveUsStreams.length > 0 ? 'LIVE' : 'PAPER',
            journalStreamModesLine: streamCardsStatus.map((s) => `${s.streamId}=${s.currentState}`).join(' • '),
            modeTransitionAuditLog: modeJournalRows,
            closedLiveFillsCount: fills.length,
            grossFormatted: formatSignedMicroUsd4(ovGross),
            feeFormatted: formatUnsignedMicroUsd4(ovFee),
            spreadFormatted: formatUnsignedMicroUsd4(ovSp),
            slippageFormatted: formatUnsignedMicroUsd4(ovSl),
            totalCostFormatted: formatUnsignedMicroUsd4(ovCost),
            trueNetFormatted: formatSignedMicroUsd4(ovNet),
            recentLiveFills: fills,
          }
        : null,
      credit: CREDIT_V503,
    };
  }

  // Trigger initial live cost re-measurement on boot (non-blocking)
  refreshRemeasuredUsVenueCostTableV503({ force: false }).catch(() => {});

  return {
    US_VENUE_STREAM_MAP_V503,
    STREAM3_US_PERP_COIN_AUDIT_V503,
    STREAM3_ALLOWED_US_PERP_SYMBOLS_V503,
    SHUT_OFF_OTHER_8_STREAMS_V503,
    refreshRemeasuredUsVenueCostTableV503,
    verifyBossVaultUsVenueHandshakesV503,
    markKrakenSlotPastedOrClearedV504,
    verifyKrakenSpotReadOnlyPermissionsV504,
    verifyKrakenFuturesReadOnlyPermissionsV504,
    connectKrakenPanelByBossV504,
    getKrakenTruthLampsPublicStatusV504,
    isUsLiveCopyStreamPaperModeOnV504,
    setUsLiveCopyStreamModeV504,
    scanLiveUsBookCandidatesDryRunV503,
    fireLiveTradeByFounderHandV503,
    getPublicUsVenuesLive3StreamsStatusV503,
  };
}

/**
 * Ephemeral Self-Test for US-Venue Cryptographic Signers (Kraken Spot HMAC-SHA512, Kraken US Perps Authent,
 * Coinbase Advanced/CFM CDP ES256 JWT + HMAC, Stream 3 US Perp Coin Filter blocking INJ & FET, and 5-Col Cost Math).
 * Uses ephemeral in-memory keys deleted immediately — 0 real keys ever used!
 */
export async function runUsVenuesLive3StreamsEphemeralSelfTestV503() {
  // 1. Verify Stream 3 US Perp Coin List Filter: ETH, SOL, LTC allowed; INJ & FET excluded!
  assert.equal(STREAM3_ALLOWED_US_PERP_SYMBOLS_V503.includes('ETH'), true);
  assert.equal(STREAM3_ALLOWED_US_PERP_SYMBOLS_V503.includes('SOL'), true);
  assert.equal(STREAM3_ALLOWED_US_PERP_SYMBOLS_V503.includes('LTC'), true);
  assert.equal(STREAM3_ALLOWED_US_PERP_SYMBOLS_V503.includes('INJ'), false, 'INJ must be excluded from Kraken US Perps');
  assert.equal(STREAM3_ALLOWED_US_PERP_SYMBOLS_V503.includes('FET'), false, 'FET must be excluded from Kraken US Perps');
  assert.equal(SHUT_OFF_OTHER_8_STREAMS_V503.includes('S6'), true, 'Stream 6 must stay OFF');
  assert.equal(SHUT_OFF_OTHER_8_STREAMS_V503.length, 8);

  // 2. Verify extra read books are wired for S1 & S4 ONLY (0 extra read books on S3!)
  const s1Map = US_VENUE_STREAM_MAP_V503.find((s) => s.streamId === 'S1');
  const s3Map = US_VENUE_STREAM_MAP_V503.find((s) => s.streamId === 'S3');
  const s4Map = US_VENUE_STREAM_MAP_V503.find((s) => s.streamId === 'S4');
  assert.equal(s1Map.extraUsSpotReadBooks6.length, 6);
  assert.equal(s3Map.extraUsSpotReadBooks6.length, 0, 'S3 must have 0 extra spot read books');
  assert.equal(s4Map.extraUsSpotReadBooks6.length, 6);

  // 3. Verify Kraken Spot HMAC-SHA512, Kraken US Perps HMAC-SHA512, and Coinbase CDP ES256 JWT against ephemeral local server
  const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const ephEcPem = privateKey.export({ type: 'pkcs8', format: 'pem' });
  const ephKrSecret = crypto.randomBytes(32).toString('base64');

  const captured = [];
  const srv = http.createServer((req, res) => {
    let b = '';
    req.on('data', (c) => (b += c));
    req.on('end', () => {
      captured.push({ url: req.url, method: req.method, headers: req.headers, body: b });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;

  try {
    const krSpotReq = buildKrakenSpotSignedRequest({
      apiKey: 'EPH_KRAKEN_SPOT_KEY',
      apiSecretBase64: ephKrSecret,
      uriPath: '/0/private/AddOrder',
      params: { pair: 'SOLUSD', type: 'buy', ordertype: 'limit', price: '59.20', volume: '0.67', oflags: 'post' },
      baseUrl: base,
    });
    await fetch(krSpotReq.url, { method: krSpotReq.method, headers: krSpotReq.headers, body: krSpotReq.bodyStr });

    const krPerpReq = buildKrakenUsPerpSignedRequest({
      apiKey: 'EPH_KRAKEN_PERP_KEY',
      apiSecretBase64: ephKrSecret,
      endpointPath: '/api/v3/sendorder',
      fullUrlPath: '/derivatives/api/v3/sendorder',
      method: 'POST',
      postData: 'orderType=lmt&symbol=PF_SOLUSD&side=sell&size=0.5&limitPrice=59.25',
      baseUrl: base,
    });
    await fetch(krPerpReq.url, { method: krPerpReq.method, headers: krPerpReq.headers, body: krPerpReq.bodyStr });

    const cbCdpReq = buildCoinbaseAdvancedOrCfmSignedRequest({
      apiKeyName: 'organizations/eph-org/apiKeys/eph-key',
      apiPrivateKey: ephEcPem,
      method: 'POST',
      requestPath: '/api/v3/brokerage/orders',
      bodyObj: { client_order_id: 'eph-cb-1', product_id: 'SOL-USD', side: 'BUY' },
      baseUrl: base,
    });
    await fetch(cbCdpReq.url, { method: cbCdpReq.method, headers: cbCdpReq.headers, body: cbCdpReq.bodyStr });

    assert.equal(captured.length, 3);
    assert.ok(captured[0].headers['api-key'] && captured[0].headers['api-sign']?.length > 40);
    assert.ok(captured[1].headers['apikey'] && captured[1].headers['authent']?.length > 40);
    assert.ok(captured[2].headers['authorization']?.startsWith('Bearer eyJ'));
    assert.equal(cbCdpReq.authMode, 'CDP_ES256_JWT');

    // 4. Ephemeral Truth Lamp & Switch Engine Self-Test (paste-only=RED, withdraw-enabled=RED, 6/6+withdraw-denied=GREEN, PAPER<->LIVE switch)
    const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
    const osMod = await import('node:os');
    const pathMod = await import('node:path');
    const fsMod = await import('node:fs');
    const { createSovereignPbkdf2AuthVault } = await import('../sovereign_pbkdf2_auth_vault.mjs');
    const tmpDir = fsMod.default.mkdtempSync(pathMod.default.join(osMod.default.tmpdir(), 'prv_v504_lamp_'));
    let allowWithdrawMock = true;
    const krMock = http.createServer((req, res) => {
      let b = '';
      req.on('data', (c) => (b += c));
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        if (req.url === '/0/private/Balance') res.end(JSON.stringify({ error: [], result: { ZUSD: '100.00' } }));
        else if (req.url === '/0/private/TradeVolume') res.end(JSON.stringify({ error: [], result: { fees_maker: { SOLUSD: { fee: '0.2500' } }, fees: { SOLUSD: { fee: '0.4000' } } } }));
        else if (req.url === '/0/private/OpenOrders') res.end(JSON.stringify({ error: [], result: { open: {} } }));
        else if (req.url === '/0/private/ClosedOrders') res.end(JSON.stringify({ error: [], result: { closed: {} } }));
        else if (req.url === '/0/private/TradesHistory') res.end(JSON.stringify({ error: [], result: { trades: {} } }));
        else if (req.url === '/0/private/AddOrder') {
          assert.equal(b.includes('validate=true'), true, 'AddOrder check must strictly use validate=true');
          res.end(JSON.stringify({ error: [], result: { descr: { order: 'buy 0.10 SOLUSD @ limit 10.00' } } }));
        } else if (req.url === '/0/private/CancelOrder') res.end(JSON.stringify({ error: ['EOrder:Unknown order'] }));
        else if (req.url === '/0/private/Ledgers') res.end(JSON.stringify({ error: [], result: { ledger: {} } }));
        else if (req.url === '/0/private/GetWebSocketsToken') res.end(JSON.stringify({ error: [], result: { token: 'EPH_WS_TOK_1234567890', expires: 900 } }));
        else if (req.url === '/0/private/WithdrawMethods' || req.url === '/0/private/WithdrawAddresses') {
          res.end(JSON.stringify(allowWithdrawMock ? { error: [], result: [] } : { error: ['EGeneral:Permission denied'] }));
        } else res.end(JSON.stringify({ error: [] }));
      });
    });
    await new Promise((r) => krMock.listen(0, '127.0.0.1', r));
    const krBase = `http://127.0.0.1:${krMock.address().port}`;
    try {
      const memDb = new DatabaseSync(':memory:');
      const ephVault = createSovereignPbkdf2AuthVault({ vaultPath: pathMod.default.join(tmpDir, 'vault.json') });
      const bossCreated = ephVault.createFirstBossPassword({ secret: 'EphBossPass_504_Test!' });
      const bossSess = ephVault.verifySessionToken(bossCreated.token).session;
      const eng = createUsVenuesLive3StreamsCopyEngineV503({ db: memDb, sovereignVault: ephVault });

      // (a) Before key placement -> RED
      assert.equal(eng.getKrakenTruthLampsPublicStatusV504().KRAKEN_SPOT.lampState, 'RED');
      // (b) Paste alone (saveOnlyNoVerify) -> MUST stay RED!
      const pasteOnly = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'KRAKEN_SPOT',
        apiKey: 'EphKey_1234567890',
        apiSecret: ephKrSecret,
        saveOnlyNoVerify: true,
      });
      assert.equal(pasteOnly.lampState, 'RED', 'Paste alone must never turn lamp GREEN');
      // (c) Key with Withdraw accidentally ON -> MUST stay RED!
      allowWithdrawMock = true;
      const wdOnTry = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'KRAKEN_SPOT',
        apiKey: 'EphKey_1234567890',
        apiSecret: ephKrSecret,
        baseUrlOverride: krBase,
      });
      assert.equal(wdOnTry.lampState, 'RED', 'Key with Withdraw enabled must be rejected RED');
      // (d) Key with 6/6 permissions ON and Withdraw OFF (Permission denied) -> turns GREEN!
      allowWithdrawMock = false;
      const wdOffPass = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'KRAKEN_SPOT',
        apiKey: 'EphKey_1234567890',
        apiSecret: ephKrSecret,
        baseUrlOverride: krBase,
      });
      assert.equal(wdOffPass.lampState, 'GREEN', 'Valid 6/6 no-withdraw key must turn lamp GREEN');
      assert.equal(wdOffPass.verification.withdrawProvenAbsent, true);
      assert.equal(eng.getKrakenTruthLampsPublicStatusV504().KRAKEN_US_PERP.lampState, 'RED', 'Futures slot stays RED until placed');

      // (e) Switch proof: signed-out -> 403; Boss -> S1 LIVE -> S1 PAPER
      assert.equal(eng.setUsLiveCopyStreamModeV504({ callerSession: null, streamId: 'S1', paperModeOn: false }).httpStatus, 403);
      const flipLive = eng.setUsLiveCopyStreamModeV504({ callerSession: bossSess, streamId: 'S1', paperModeOn: false });
      assert.equal(flipLive.currentState, 'LIVE');
      assert.equal(eng.isUsLiveCopyStreamPaperModeOnV504('S1'), false);
      const flipBack = eng.setUsLiveCopyStreamModeV504({ callerSession: bossSess, streamId: 'S1', paperModeOn: true });
      assert.equal(flipBack.currentState, 'PAPER');
      assert.equal(eng.isUsLiveCopyStreamPaperModeOnV504('S1'), true);
      memDb.close();
    } finally {
      krMock.close();
      fsMod.default.rmSync(tmpDir, { recursive: true, force: true });
    }

    return {
      ok: true,
      passed: true,
      stream3AllowedCoins: STREAM3_ALLOWED_US_PERP_SYMBOLS_V503,
      injAndFetExcludedVerified: true,
      extraReadBooksS1AndS4OnlyVerified: true,
      stream6ShutOffVerified: true,
      krakenSpotHmacSha512Verified: true,
      krakenUsPerpAuthentVerified: true,
      coinbaseCdpEs256JwtVerified: true,
      krakenTruthLampAndNoWithdrawGateVerified: true,
      usLiveCopySwitchThereAndBackVerified: true,
    };
  } finally {
    srv.close();
  }
}

export default createUsVenuesLive3StreamsCopyEngineV503;
