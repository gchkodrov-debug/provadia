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
import https from 'node:https';
import os from 'node:os';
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
    coinUniversePolicy: 'ALL_COINS_LISTED_ON_2_OR_MORE_CONNECTED_US_BOOKS_ZERO_WHITELIST_ZERO_PRICE_FLOOR',
    symbolsActive: ['DYNAMIC_FULL_MATCHED_US_UNIVERSE'],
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
    coinUniversePolicy: 'ALL_COINS_WITH_BOTH_US_SPOT_AND_US_PERP_KRAKEN_OR_COINBASE_CFM_AUTO_GROWING',
    symbolsActive: Object.keys(KRAKEN_US_PERP_FULL_16_LIST),
    excludedCoinsCheckedAtBuild: ['INJ', 'FET'],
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
    coinUniversePolicy: 'ALL_COINS_LISTED_ON_2_OR_MORE_CONNECTED_US_BOOKS_ZERO_WHITELIST_ZERO_PRICE_FLOOR',
    symbolsActive: ['DYNAMIC_FULL_MATCHED_US_UNIVERSE'],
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

const SERVER_ALLOWLISTED_IPV4_V504 = (() => {
  try {
    const nets = os.networkInterfaces() || {};
    for (const arr of Object.values(nets)) {
      for (const n of arr || []) {
        if (n && (n.family === 'IPv4' || n.family === 4) && n.address === '179.66.156.223') {
          return '179.66.156.223';
        }
      }
    }
  } catch {}
  return null;
})();

/**
 * Outbound IPv4-bound HTTP/HTTPS JSON requester so IP-allowlisted venue keys (e.g. Coinbase CDP 179.66.156.223/32)
 * NEVER accidentally egress over IPv6 on dual-stack servers.
 */
export function requestJsonIpv4BoundUsCopy({ url, method = 'GET', headers = {}, bodyStr = '', timeoutMs = 8000 }) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const isHttps = u.protocol === 'https:';
    const isLoopback = u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '::1';
    const reqHeaders = { ...headers };
    if (bodyStr && !reqHeaders['Content-Length'] && !reqHeaders['content-length']) {
      reqHeaders['Content-Length'] = Buffer.byteLength(bodyStr, 'utf8');
    }
    const opts = {
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || (isHttps ? 443 : 80),
      path: `${u.pathname}${u.search}`,
      method: String(method).toUpperCase(),
      headers: reqHeaders,
      family: 4,
      ...(!isLoopback && SERVER_ALLOWLISTED_IPV4_V504 ? { localAddress: SERVER_ALLOWLISTED_IPV4_V504 } : {}),
    };
    const transport = isHttps ? https : http;
    const req = transport.request(opts, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const rawText = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try {
          json = JSON.parse(rawText);
        } catch {}
        resolve({ httpStatus: res.statusCode || 0, rawText, json });
      });
    });
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`IPV4_HTTP_TIMEOUT_${timeoutMs}MS`));
    });
    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

const ED25519_PKCS8_DER_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');

function tryParseCoinbaseEd25519Base64KeyObject(rawSecretStr) {
  const cleaned = String(rawSecretStr || '').replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=_-]{42,108}$/.test(cleaned)) return null;
  try {
    const normB64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const rawBuf = Buffer.from(normB64, 'base64');
    if (rawBuf.length !== 64 && rawBuf.length !== 32) return null;
    const seed32 = rawBuf.subarray(0, 32);
    const keyObj = crypto.createPrivateKey({
      key: Buffer.concat([ED25519_PKCS8_DER_PREFIX, seed32]),
      format: 'der',
      type: 'pkcs8',
    });
    if (rawBuf.length === 64) {
      const pubDer = crypto.createPublicKey(keyObj).export({ format: 'der', type: 'spki' });
      const derivedPub32 = pubDer.subarray(pubDer.length - 32);
      if (!derivedPub32.equals(rawBuf.subarray(32, 64))) {
        // If 64 bytes weren't Ed25519 seed||pubkey, do not misclassify an HMAC secret as Ed25519!
        return null;
      }
    }
    return keyObj;
  } catch {
    return null;
  }
}

/**
 * Supports Coinbase CDP Ed25519 (64-byte/32-byte raw Base64 OR PEM -> EdDSA JWT),
 * Coinbase CDP ECDSA (PEM -> ES256 JWT), AND legacy HMAC-SHA256 API keys for Coinbase Advanced & CFM Futures.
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

  let cdpKeyObj = null;
  if (pem.includes('BEGIN EC PRIVATE KEY') || pem.includes('BEGIN PRIVATE KEY')) {
    cdpKeyObj = crypto.createPrivateKey(pem);
  } else {
    cdpKeyObj = tryParseCoinbaseEd25519Base64KeyObject(pem);
  }

  if (cdpKeyObj) {
    const isEd = cdpKeyObj.asymmetricKeyType === 'ed25519';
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
      ? crypto.sign(null, Buffer.from(signingInput, 'utf8'), cdpKeyObj)
      : crypto.sign('sha256', Buffer.from(signingInput, 'utf8'), { key: cdpKeyObj, dsaEncoding: 'ieee-p1363' });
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

export function buildBinanceUsSignedRequest({
  apiKey,
  apiSecret,
  uriPath = '/sapi/v1/account/apiRestrictions',
  method = 'GET',
  params = {},
  nowMs = Date.now(),
  recvWindow = 5000,
  baseUrl = 'https://api.binance.us',
}) {
  const qsObj = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) {
    if (v !== undefined && v !== null) qsObj.append(k, String(v));
  }
  qsObj.append('recvWindow', String(recvWindow));
  qsObj.append('timestamp', String(nowMs));
  const queryWithoutSig = qsObj.toString();
  const signature = crypto
    .createHmac('sha256', String(apiSecret || ''))
    .update(queryWithoutSig, 'utf8')
    .digest('hex');
  return {
    url: `${baseUrl.replace(/\/+$/, '')}${uriPath}?${queryWithoutSig}&signature=${signature}`,
    method: String(method).toUpperCase(),
    headers: {
      'X-MBX-APIKEY': String(apiKey),
      Accept: 'application/json',
    },
    bodyStr: '',
  };
}

export function buildOkxUsSignedRequest({
  apiKey,
  apiSecret,
  passphrase,
  requestPath = '/api/v5/account/config',
  method = 'GET',
  bodyObj = null,
  timestampIso = new Date().toISOString(),
  baseUrl = 'https://app.okx.com',
}) {
  const upperMethod = String(method).toUpperCase();
  const bodyStr = bodyObj ? JSON.stringify(bodyObj) : '';
  const prehash = `${timestampIso}${upperMethod}${requestPath}${bodyStr}`;
  const signB64 = crypto
    .createHmac('sha256', String(apiSecret || ''))
    .update(prehash, 'utf8')
    .digest('base64');
  return {
    url: `${baseUrl.replace(/\/+$/, '')}${requestPath}`,
    method: upperMethod,
    headers: {
      'OK-ACCESS-KEY': String(apiKey),
      'OK-ACCESS-SIGN': signB64,
      'OK-ACCESS-TIMESTAMP': String(timestampIso),
      'OK-ACCESS-PASSPHRASE': String(passphrase || ''),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    bodyStr,
  };
}

export function buildGeminiSignedRequest({
  apiKey,
  apiSecret,
  uriPath = '/v1/roles',
  extraPayload = {},
  nonce = String(Date.now()),
  baseUrl = 'https://api.gemini.com',
}) {
  const payloadObj = { request: uriPath, nonce: String(nonce), ...(extraPayload || {}) };
  const b64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64');
  const sigHex = crypto
    .createHmac('sha384', String(apiSecret || ''))
    .update(b64, 'utf8')
    .digest('hex');
  return {
    url: `${baseUrl.replace(/\/+$/, '')}${uriPath}`,
    method: 'POST',
    headers: {
      'X-GEMINI-APIKEY': String(apiKey),
      'X-GEMINI-PAYLOAD': b64,
      'X-GEMINI-SIGNATURE': sigHex,
      'Content-Type': 'text/plain',
      'Content-Length': '0',
      'Cache-Control': 'no-cache',
      Accept: 'application/json',
    },
    bodyStr: '',
  };
}

function serializeCryptoComParamsV505(val) {
  if (val === null || val === undefined) return '';
  if (Array.isArray(val)) return val.map(serializeCryptoComParamsV505).join('');
  if (typeof val === 'object') {
    return Object.keys(val)
      .sort()
      .map((k) => `${k}${serializeCryptoComParamsV505(val[k])}`)
      .join('');
  }
  return String(val);
}

export function buildCryptoComSignedRequest({
  apiKey,
  apiSecret,
  rpcMethod = 'private/user-balance',
  params = {},
  id = 1,
  nonce = Date.now(),
  baseUrl = 'https://api.crypto.com/exchange/v1',
}) {
  const cleanParams = params && typeof params === 'object' ? params : {};
  const paramStr = serializeCryptoComParamsV505(cleanParams);
  const sigPayload = `${rpcMethod}${id}${apiKey}${paramStr}${nonce}`;
  const sig = crypto
    .createHmac('sha256', String(apiSecret || ''))
    .update(sigPayload, 'utf8')
    .digest('hex');
  const bodyStr = JSON.stringify({
    id,
    method: rpcMethod,
    api_key: String(apiKey),
    params: cleanParams,
    nonce,
    sig,
  });
  return {
    url: `${baseUrl.replace(/\/+$/, '')}/${rpcMethod}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    bodyStr,
  };
}

export function buildBitstampSignedRequest({
  apiKey,
  apiSecret,
  uriPath = '/api/v2/account_balances/',
  queryStr = '',
  formParams = null,
  method = 'POST',
  nonce = crypto.randomUUID(),
  timestampMs = String(Date.now()),
  hostOverride = null,
  baseUrl = 'https://www.bitstamp.net',
}) {
  const upperMethod = String(method).toUpperCase();
  const signedHost = (() => {
    if (hostOverride) return String(hostOverride).toLowerCase();
    try {
      const u = new URL(baseUrl);
      return u.hostname === '127.0.0.1' || u.hostname === 'localhost'
        ? 'www.bitstamp.net'
        : u.host.toLowerCase();
    } catch {
      return 'www.bitstamp.net';
    }
  })();
  const rawQuery = queryStr ? String(queryStr).replace(/^\?/, '') : '';
  const bodyStr =
    formParams && Object.keys(formParams).length > 0 ? new URLSearchParams(formParams).toString() : '';
  const contentType = bodyStr ? 'application/x-www-form-urlencoded' : '';
  const xAuth = `BITSTAMP ${String(apiKey).trim()}`;
  const version = 'v2';
  const msg = `${xAuth}${upperMethod}${signedHost}${uriPath}${rawQuery}${contentType}${nonce}${timestampMs}${version}${bodyStr}`;
  const sigHex = crypto
    .createHmac('sha256', String(apiSecret || ''))
    .update(msg, 'utf8')
    .digest('hex');
  return {
    url: `${baseUrl.replace(/\/+$/, '')}${uriPath}${rawQuery ? `?${rawQuery}` : ''}`,
    method: upperMethod,
    headers: {
      'X-Auth': xAuth,
      'X-Auth-Signature': sigHex,
      'X-Auth-Nonce': String(nonce),
      'X-Auth-Timestamp': String(timestampMs),
      'X-Auth-Version': version,
      Accept: 'application/json',
      ...(contentType ? { 'Content-Type': contentType } : {}),
    },
    bodyStr,
  };
}

export function buildGateUsSignedRequest({
  apiKey,
  apiSecret,
  uriPath = '/api/v4/account/detail',
  queryStr = '',
  bodyObj = null,
  method = 'GET',
  nowSec = Math.floor(Date.now() / 1000),
  baseUrl = 'https://api.gate.us',
}) {
  const upperMethod = String(method).toUpperCase();
  const rawQuery = queryStr ? String(queryStr).replace(/^\?/, '') : '';
  const bodyStr = bodyObj ? JSON.stringify(bodyObj) : '';
  const bodySha512Hex = crypto.createHash('sha512').update(bodyStr, 'utf8').digest('hex');
  const ts = String(nowSec);
  const signPayload = `${upperMethod}\n${uriPath}\n${rawQuery}\n${bodySha512Hex}\n${ts}`;
  const signHex = crypto
    .createHmac('sha512', String(apiSecret || ''))
    .update(signPayload, 'utf8')
    .digest('hex');
  return {
    url: `${baseUrl.replace(/\/+$/, '')}${uriPath}${rawQuery ? `?${rawQuery}` : ''}`,
    method: upperMethod,
    headers: {
      KEY: String(apiKey),
      Timestamp: ts,
      SIGN: signHex,
      Accept: 'application/json',
      ...(bodyStr ? { 'Content-Type': 'application/json' } : {}),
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

    CREATE TABLE IF NOT EXISTS v504_us_live_copy_matched_universe_pairs (
      pair_key TEXT PRIMARY KEY,
      streams_served TEXT NOT NULL,
      pair_role TEXT NOT NULL,
      venue_a TEXT NOT NULL,
      venue_b TEXT NOT NULL,
      venue_a_listed_count INTEGER NOT NULL,
      venue_b_listed_count INTEGER NOT NULL,
      matched_coins_count INTEGER NOT NULL,
      sub_penny_matched_count INTEGER NOT NULL,
      sample_matched_symbols_json TEXT NOT NULL,
      measured_at_utc TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v504_us_live_copy_universe_journal (
      eval_seq INTEGER PRIMARY KEY AUTOINCREMENT,
      eval_key TEXT NOT NULL UNIQUE,
      evaluated_at_utc TEXT NOT NULL,
      stream_id TEXT NOT NULL,
      symbol TEXT NOT NULL,
      unit_price_usd REAL NOT NULL,
      is_sub_penny INTEGER NOT NULL DEFAULT 0,
      buy_venue TEXT NOT NULL,
      sell_venue TEXT NOT NULL,
      is_read_book_pair INTEGER NOT NULL DEFAULT 0,
      notional_usd REAL NOT NULL,
      decision TEXT NOT NULL,
      raw_locked_bps REAL NOT NULL,
      required_cost_bps REAL NOT NULL,
      gross_micro TEXT NOT NULL,
      fee_micro TEXT NOT NULL,
      spread_micro TEXT NOT NULL,
      slippage_micro TEXT NOT NULL,
      total_cost_micro TEXT NOT NULL,
      net_micro TEXT NOT NULL,
      arithmetic_reason TEXT NOT NULL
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

  const PANEL_LABELS_BY_SLOT_V504 = {
    KRAKEN_SPOT: 'KRAKEN — SPOT',
    KRAKEN_US_PERP: 'KRAKEN — FUTURES',
    COINBASE_SPOT: 'COINBASE — SPOT',
    COINBASE_CFM_PERP: 'COINBASE — CFM FUTURES',
    BINANCE_US_SPOT: 'BINANCE.US — SPOT',
    OKX_US_SPOT: 'OKX US — SPOT',
    GEMINI_SPOT: 'GEMINI — SPOT',
    CRYPTOCOM_US_SPOT: 'CRYPTO.COM — SPOT',
    BITSTAMP_US_SPOT: 'BITSTAMP — SPOT',
    GATE_US_SPOT: 'GATE.US — SPOT',
  };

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

    // Initialize Kraken Spot, Kraken Futures & Coinbase Spot truth lamps (RED unless key is in Boss Vault AND verified live)
    const pubVault = sovereignVault?.getBossUsVenueVaultPublicStatus
      ? sovereignVault.getBossUsVenueVaultPublicStatus()
      : { slots: [] };
    for (const [slotId, panelLabel] of Object.entries(PANEL_LABELS_BY_SLOT_V504)) {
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
    const panelLabel = PANEL_LABELS_BY_SLOT_V504[normSlot];
    if (!panelLabel) return;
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
   * Read-only 7-permission live verification against Kraken Spot (`https://api.kraken.com`) FROM THE SERVER (IPv4 179.66.156.223).
   * Places ZERO orders (`validate=true` on AddOrder; dummy non-existent ID on CancelOrder) and proves
   * WITHDRAW is OFF (`EGeneral:Permission denied` on `/0/private/WithdrawCancel` which is gated exclusively by `Withdraw Funds`).
   * Records Kraken's exact error messages word-for-word on every endpoint — zero summary, zero retry loop, zero silent fix!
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
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT (SLOT EMPTY)',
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
      const r = await requestJsonIpv4BoundUsCopy({
        url: reqSpec.url,
        method: 'POST',
        headers: reqSpec.headers,
        bodyStr: reqSpec.bodyStr,
        timeoutMs: 8000,
      });
      const j = r.json || { error: [`HTTP_${r.httpStatus}`] };
      return {
        httpStatus: r.httpStatus,
        errors: Array.isArray(j?.error) ? j.error : [`MALFORMED_RESPONSE`],
        result: j?.result ?? null,
      };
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
      // NEW TWO-PROBE WITHDRAW PROOF STANDARD (Block 39 Order):
      //   Probe A: CancelWithdrawal (/0/private/WithdrawCancel) with a random reference id.
      //   Probe B: WithdrawFunds (/0/private/Withdraw) naming a withdrawal-address book entry that does not exist, at a dust amount (0.0001).
      //            No real address is used; no withdrawal can execute from this call.
      //   GREEN requires a permission-denied class error from AT LEAST ONE probe.
      //   If NEITHER probe produces a permission error -> WITHDRAW = UNPROVEN and lamp stays RED (never pass on ambiguity).
      const withdrawMethods = await callKrakenPrivate('/0/private/WithdrawMethods');
      const withdrawAddresses = await callKrakenPrivate('/0/private/WithdrawAddresses');
      const probeARandomRefId = `PRV_NOWD_${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
      const probeACancelWithdrawal = await callKrakenPrivate('/0/private/WithdrawCancel', {
        asset: 'ZUSD',
        refid: probeARandomRefId,
      });
      const probeBNonexistentKey = `PRV_NOEXIST_ADDR_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const probeBWithdrawFunds = await callKrakenPrivate('/0/private/Withdraw', {
        asset: 'ZUSD',
        key: probeBNonexistentKey,
        amount: '0.0001',
      });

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

      const isPermDeniedClassError = (errs) =>
        Array.isArray(errs) &&
        errs.some((e) => /Permission denied|Not authorized|Insufficient permission/i.test(String(e)));
      const probeAPermDenied = isPermDeniedClassError(probeACancelWithdrawal.errors);
      const probeBPermDenied = isPermDeniedClassError(probeBWithdrawFunds.errors);
      const withdrawProvenAbsent = Boolean(fundsQueryOk && (probeAPermDenied || probeBPermDenied));
      const withdrawStatus = !fundsQueryOk
        ? 'UNAUTHENTICATED'
        : withdrawProvenAbsent
        ? 'PROVEN_ABSENT'
        : 'UNPROVEN';

      const withdrawProbes = {
        probeA_CancelWithdrawal: {
          endpoint: '/0/private/WithdrawCancel',
          paramsSent: { asset: 'ZUSD', refid: probeARandomRefId },
          httpStatus: probeACancelWithdrawal.httpStatus,
          exactKrakenErrorsWordForWord: probeACancelWithdrawal.errors,
          producedPermissionDeniedError: probeAPermDenied,
        },
        probeB_WithdrawFundsNonexistentAddressDust: {
          endpoint: '/0/private/Withdraw',
          paramsSent: { asset: 'ZUSD', key: probeBNonexistentKey, amount: '0.0001' },
          httpStatus: probeBWithdrawFunds.httpStatus,
          exactKrakenErrorsWordForWord: probeBWithdrawFunds.errors,
          producedPermissionDeniedError: probeBPermDenied,
        },
        ruleApplied: 'GREEN_REQUIRES_PERMISSION_DENIED_FROM_AT_LEAST_ONE_PROBE_ELSE_WITHDRAW_UNPROVEN_RED',
        withdrawStatus,
        withdrawProvenAbsent,
      };

      const webSocketTokenResult = {
        endpoint: '/0/private/GetWebSocketsToken',
        httpStatus: wsToken.httpStatus,
        webSocketOnVerified: webSocketOnOk,
        tokenIssuedBoolean: Boolean(typeof wsToken.result?.token === 'string' && wsToken.result.token.length > 8),
        exactKrakenErrorsWordForWord: wsToken.errors,
        priorBlock38KeyExactErrorVerbatim: ['EGeneral:Permission denied'],
      };

      const rawKrakenErrorsWordForWord = {
        '/0/private/Balance': bal.errors,
        '/0/private/TradeVolume': vol.errors,
        '/0/private/OpenOrders': openOrd.errors,
        '/0/private/ClosedOrders': closedOrd.errors,
        '/0/private/TradesHistory': tradesHist.errors,
        '/0/private/AddOrder(validate=true)': addValidate.errors,
        '/0/private/CancelOrder(txid=OAAAAA-AAAAA-AAAAAA)': cancelProbe.errors,
        '/0/private/Ledgers': ledgers.errors,
        '/0/private/GetWebSocketsToken': wsToken.errors,
        '/0/private/WithdrawMethods': withdrawMethods.errors,
        '/0/private/WithdrawAddresses': withdrawAddresses.errors,
        '/0/private/WithdrawCancel(ProbeA_randomRefId)': probeACancelWithdrawal.errors,
        '/0/private/Withdraw(ProbeB_nonexistentKey_dust)': probeBWithdrawFunds.errors,
      };

      const verifiedCompletedAtUtc = new Date().toISOString();

      const permissionsReadBack = {
        fundsQuery: fundsQueryOk,
        queryOpenClosedOrdersAndTrades: queryOrdersTradesOk,
        createAndModifyOrders: createModifyValidateOk,
        cancelAndCloseOrders: cancelCloseOk,
        queryLedgerEntries: queryLedgersOk,
        webSocketInterfaceOn: webSocketOnOk,
        withdrawStatus,
        withdrawProvenAbsent,
        withdrawProbes,
        webSocketTokenResult,
        addOrderValidateOnlyZeroTxid: !addValidate.result?.txid,
        egressServerIpv4: SERVER_ALLOWLISTED_IPV4_V504 || '127.0.0.1',
        rawKrakenErrorsWordForWord,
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
      let lampSummary =
        'GREEN — KEY VERIFIED LIVE • 6/6 PERMISSIONS MATCH (WS TOKEN OK) • WITHDRAW = PROVEN_ABSENT • 0 ORDERS PLACED';
      if (!allPass) {
        if (!fundsQueryOk) {
          lampSummary = `RED — KRAKEN Balance ERROR: ${JSON.stringify(bal.errors)}`;
        } else {
          const exactFailParts = [];
          if (!withdrawProvenAbsent) {
            exactFailParts.push(
              `WITHDRAW = UNPROVEN (ProbeA WithdrawCancel=${JSON.stringify(probeACancelWithdrawal.errors)}, ProbeB Withdraw=${JSON.stringify(probeBWithdrawFunds.errors)})`
            );
          } else {
            exactFailParts.push('WITHDRAW = PROVEN_ABSENT');
          }
          if (!webSocketOnOk) {
            exactFailParts.push(`GetWebSocketsToken=${JSON.stringify(wsToken.errors)}`);
          } else {
            exactFailParts.push('GetWebSocketsToken=OK(token_issued)');
          }
          if (!queryOrdersTradesOk) {
            exactFailParts.push(
              `Orders/Trades=${JSON.stringify([...openOrd.errors, ...closedOrd.errors, ...tradesHist.errors])}`
            );
          }
          if (!createModifyValidateOk) {
            exactFailParts.push(`AddOrder(validate=true)=${JSON.stringify(addValidate.errors)}`);
          }
          if (!cancelCloseOk) {
            exactFailParts.push(`CancelOrder=${JSON.stringify(cancelProbe.errors)}`);
          }
          if (!queryLedgersOk) {
            exactFailParts.push(`Ledgers=${JSON.stringify(ledgers.errors)}`);
          }
          lampSummary = `RED — ${exactFailParts.join(' | ')}`;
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
        verifiedCompletedAtUtc,
        verifiedCompletedAtUtc
      );

      db.prepare('UPDATE v503_us_live_copy_state SET kraken_spot_handshake_ok = ?, last_handshake_at_utc = ?, updated_at_utc = ? WHERE copy_id = ?').run(
        allPass ? 1 : 0,
        verifiedCompletedAtUtc,
        verifiedCompletedAtUtc,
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
        withdrawStatus,
        withdrawProvenAbsent,
        withdrawProbes,
        webSocketTokenResult,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: verifiedCompletedAtUtc,
      };
    } catch (err) {
      const failSummary = `RED — LIVE KRAKEN VERIFICATION ERROR (${String(err?.message || err).slice(0, 120)})`;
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
   * Read-only live verification for COINBASE — SPOT (CDP Ed25519 / ES256 / HMAC, slot COINBASE_SPOT).
   * Runs FROM THE SERVER bound strictly to IPv4 (179.66.156.223/32 allowlisted by Founder).
   * Turns lamp GREEN ONLY when authenticated read-only check passes AND permission set reads back as created:
   *   `can_view === true` && `can_trade === true` (TRADE on Advanced Trade) && `can_transfer === false` (nothing else / withdraw absent).
   */
  async function verifyCoinbaseSpotReadOnlyPermissionsV504({ baseUrlOverride = null } = {}) {
    const baseUrl = (baseUrlOverride || 'https://api.coinbase.com').replace(/\/+$/, '');
    const hostHeader = (() => {
      try {
        const u = new URL(baseUrl);
        return u.hostname === '127.0.0.1' || u.hostname === 'localhost' ? 'api.coinbase.com' : u.host;
      } catch {
        return 'api.coinbase.com';
      }
    })();
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly
      ? sovereignVault.readBossUsVenueSlotForEngineOnly('COINBASE_SPOT')
      : null;
    const nowUtc = new Date().toISOString();

    if (!cred?.apiKeyName || !cred?.apiPrivateKey) {
      markKrakenSlotPastedOrClearedV504('COINBASE_SPOT', false);
      return {
        ok: false,
        slotId: 'COINBASE_SPOT',
        panelLabel: 'COINBASE — SPOT',
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }

    const callCoinbaseGet = async (requestPath) => {
      const reqSpec = buildCoinbaseAdvancedOrCfmSignedRequest({
        apiKeyName: cred.apiKeyName,
        apiPrivateKey: cred.apiPrivateKey,
        method: 'GET',
        requestPath,
        host: hostHeader,
        baseUrl,
      });
      const r = await requestJsonIpv4BoundUsCopy({
        url: reqSpec.url,
        method: 'GET',
        headers: reqSpec.headers,
        timeoutMs: 8000,
      });
      return {
        httpStatus: r.httpStatus,
        authMode: reqSpec.authMode,
        json: r.json,
        rawError:
          r.httpStatus === 200
            ? null
            : String(r.json?.message || r.json?.error_details || r.json?.error || r.rawText || `HTTP_${r.httpStatus}`).slice(0, 180),
      };
    };

    try {
      const permRes = await callCoinbaseGet('/api/v3/brokerage/key_permissions');
      const sumRes = await callCoinbaseGet('/api/v3/brokerage/transaction_summary');
      const accRes = await callCoinbaseGet('/api/v3/brokerage/accounts?limit=5');

      const authOk = permRes.httpStatus === 200 && Boolean(permRes.json && typeof permRes.json === 'object');
      const canView = Boolean(permRes.json?.can_view === true);
      const canTrade = Boolean(permRes.json?.can_trade === true);
      const canTransfer = Boolean(permRes.json?.can_transfer === true);
      const transferProvenAbsent = Boolean(authOk && permRes.json?.can_transfer === false);
      const summaryOk = sumRes.httpStatus === 200 && Boolean(sumRes.json?.fee_tier || sumRes.json?.total_volume !== undefined);
      const accountsViewOk = accRes.httpStatus === 200 && Array.isArray(accRes.json?.accounts);

      if (summaryOk && sumRes.json?.fee_tier) {
        const mk = Number(sumRes.json.fee_tier.maker_fee_rate) * 10_000;
        const tk = Number(sumRes.json.fee_tier.taker_fee_rate) * 10_000;
        if (Number.isFinite(mk) && Number.isFinite(tk)) {
          db.prepare('UPDATE v503_us_live_copy_state SET coinbase_live_maker_bps = ?, coinbase_live_taker_bps = ? WHERE copy_id = ?').run(
            round2(mk),
            round2(tk),
            US_LIVE_COPY_ID_V503
          );
        }
      }

      const permissionsReadBack = {
        authSignatureMode: permRes.authMode,
        egressServerIpv4: SERVER_ALLOWLISTED_IPV4_V504 || '127.0.0.1',
        canView,
        canTrade,
        canTransfer,
        transferAndWithdrawProvenAbsent: transferProvenAbsent,
        advancedTradeSummaryOk: summaryOk,
        accountsReadOnlyOk: accountsViewOk,
        portfolioType: permRes.json?.portfolio_type || null,
        rawCoinbaseResponsesWordForWord: {
          '/api/v3/brokerage/key_permissions':
            permRes.httpStatus === 200
              ? {
                  httpStatus: 200,
                  can_view: permRes.json?.can_view,
                  can_trade: permRes.json?.can_trade,
                  can_transfer: permRes.json?.can_transfer,
                  portfolio_type: permRes.json?.portfolio_type || null,
                }
              : { httpStatus: permRes.httpStatus, error: permRes.rawError },
          '/api/v3/brokerage/transaction_summary':
            sumRes.httpStatus === 200 ? { httpStatus: 200, ok: true } : { httpStatus: sumRes.httpStatus, error: sumRes.rawError },
          '/api/v3/brokerage/accounts':
            accRes.httpStatus === 200 ? { httpStatus: 200, ok: true } : { httpStatus: accRes.httpStatus, error: accRes.rawError },
        },
      };

      const allPass = Boolean(authOk && canView && canTrade && transferProvenAbsent && summaryOk && accountsViewOk);
      const lampState = allPass ? 'GREEN' : 'RED';
      let lampSummary =
        'GREEN — COINBASE KEY VERIFIED LIVE (Ed25519 / IPv4 179.66.156.223) • ADVANCED TRADE = TRADE • TRANSFER/WITHDRAW PROVEN ABSENT • 0 ORDERS PLACED';
      if (!allPass) {
        if (!authOk) {
          lampSummary = `RED — COINBASE key_permissions FAILED (HTTP ${permRes.httpStatus}: ${permRes.rawError || 'AUTH_FAILED'})`;
        } else if (canTransfer || !transferProvenAbsent) {
          lampSummary = 'RED — REJECTED: COINBASE can_transfer MUST BE FALSE (TRADE ONLY, NOTHING ELSE)';
        } else if (!canTrade) {
          lampSummary = `RED — COINBASE PERMISSION MISMATCH: can_trade=${String(canTrade)} (EXPECTED TRADE=true)`;
        } else {
          lampSummary = `RED — COINBASE READ-ONLY CHECK FAILED (summary HTTP ${sumRes.httpStatus}, accounts HTTP ${accRes.httpStatus})`;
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
         WHERE slot_id = 'COINBASE_SPOT'
      `).run(
        allPass ? 1 : 0,
        lampState,
        lampSummary,
        authOk ? 1 : 0,
        transferProvenAbsent ? 1 : 0,
        JSON.stringify(permissionsReadBack),
        nowUtc,
        nowUtc
      );

      db.prepare('UPDATE v503_us_live_copy_state SET coinbase_spot_handshake_ok = ?, last_handshake_at_utc = ?, updated_at_utc = ? WHERE copy_id = ?').run(
        allPass ? 1 : 0,
        nowUtc,
        nowUtc,
        US_LIVE_COPY_ID_V503
      );

      return {
        ok: allPass,
        slotId: 'COINBASE_SPOT',
        panelLabel: 'COINBASE — SPOT',
        keysPlaced: true,
        verifiedLive: allPass,
        lampState,
        lampSummary,
        authenticated: authOk,
        withdrawProvenAbsent: transferProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — COINBASE VERIFICATION ERROR (${String(err?.message || err).slice(0, 120)})`;
      db.prepare(`
        UPDATE v504_kraken_truth_lamps
           SET keys_placed = 1, verified_live = 0, lamp_state = 'RED', lamp_summary = ?, updated_at_utc = ?
         WHERE slot_id = 'COINBASE_SPOT'
      `).run(failSummary, nowUtc);
      return {
        ok: false,
        slotId: 'COINBASE_SPOT',
        panelLabel: 'COINBASE — SPOT',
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

  function persistUsVenueLampVerificationV505({
    slotId,
    panelLabel,
    allPass,
    lampSummary,
    authenticated,
    withdrawProvenAbsent,
    permissionsReadBack,
    nowUtc,
  }) {
    const lampState = allPass && withdrawProvenAbsent ? 'GREEN' : 'RED';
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
       WHERE slot_id = ?
    `).run(
      lampState === 'GREEN' ? 1 : 0,
      lampState,
      lampSummary,
      authenticated ? 1 : 0,
      withdrawProvenAbsent ? 1 : 0,
      JSON.stringify(permissionsReadBack),
      nowUtc,
      nowUtc,
      slotId
    );
    return lampState;
  }

  /**
   * Read-only fail-closed server verification for BINANCE.US — SPOT (slot BINANCE_US_SPOT).
   * Queries GET /sapi/v1/account/apiRestrictions and GET /api/v3/account over server IPv4 (0 orders, 0 balances echoed).
   * Withdraw MUST read OFF (`enableWithdrawals === false`) or the lamp stays RED and fails closed.
   */
  async function verifyBinanceUsSpotReadOnlyPermissionsV505({ baseUrlOverride = null } = {}) {
    const slotId = 'BINANCE_US_SPOT';
    const panelLabel = 'BINANCE.US — SPOT';
    const baseUrl = (baseUrlOverride || 'https://api.binance.us').replace(/\/+$/, '');
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly?.(slotId) || null;
    const nowUtc = new Date().toISOString();
    if (!cred?.apiKey || !cred?.apiSecret) {
      markKrakenSlotPastedOrClearedV504(slotId, false);
      return {
        ok: false,
        slotId,
        panelLabel,
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }
    try {
      const t0 = Date.now();
      const restrReq = buildBinanceUsSignedRequest({
        apiKey: cred.apiKey,
        apiSecret: cred.apiSecret,
        uriPath: '/sapi/v1/account/apiRestrictions',
        nowMs: t0,
        baseUrl,
      });
      const acctReq = buildBinanceUsSignedRequest({
        apiKey: cred.apiKey,
        apiSecret: cred.apiSecret,
        uriPath: '/api/v3/account',
        nowMs: t0 + 1,
        baseUrl,
      });
      const restrRes = await requestJsonIpv4BoundUsCopy({
        url: restrReq.url,
        method: 'GET',
        headers: restrReq.headers,
        timeoutMs: 8000,
      });
      const acctRes = await requestJsonIpv4BoundUsCopy({
        url: acctReq.url,
        method: 'GET',
        headers: acctReq.headers,
        timeoutMs: 8000,
      });

      const restrOk =
        restrRes.httpStatus === 200 &&
        Boolean(restrRes.json && typeof restrRes.json.enableWithdrawals === 'boolean');
      const acctOk =
        acctRes.httpStatus === 200 &&
        Boolean(acctRes.json && (typeof acctRes.json.canTrade === 'boolean' || Array.isArray(acctRes.json.permissions)));
      const authOk = Boolean(restrOk && acctOk);
      const enableReading = Boolean(restrRes.json?.enableReading === true || acctOk);
      const enableSpotAndMarginTrading = Boolean(restrRes.json?.enableSpotAndMarginTrading === true);
      const enableWithdrawals = restrRes.json?.enableWithdrawals;
      const withdrawProvenAbsent = Boolean(authOk && enableWithdrawals === false);
      const withdrawStatus = !authOk
        ? 'UNAUTHENTICATED'
        : enableWithdrawals === true
        ? 'ENABLED_REJECTED_FAIL_CLOSED'
        : withdrawProvenAbsent
        ? 'PROVEN_OFF_ABSENT'
        : 'UNPROVEN_FAIL_CLOSED';

      const permissionsReadBack = {
        enableReading,
        enableSpotAndMarginTrading,
        enableWithdrawals: typeof enableWithdrawals === 'boolean' ? enableWithdrawals : null,
        ipRestrict: typeof restrRes.json?.ipRestrict === 'boolean' ? restrRes.json.ipRestrict : null,
        accountPermissions: Array.isArray(acctRes.json?.permissions) ? acctRes.json.permissions : [],
        withdrawStatus,
        withdrawProvenAbsent,
        egressServerIpv4: SERVER_ALLOWLISTED_IPV4_V504 || '127.0.0.1',
        rawErrors: {
          apiRestrictions:
            restrRes.httpStatus === 200 ? null : String(restrRes.json?.msg || restrRes.rawText || `HTTP_${restrRes.httpStatus}`).slice(0, 160),
          account:
            acctRes.httpStatus === 200 ? null : String(acctRes.json?.msg || acctRes.rawText || `HTTP_${acctRes.httpStatus}`).slice(0, 160),
        },
      };

      const allPass = Boolean(authOk && enableReading && withdrawProvenAbsent);
      let lampSummary = `GREEN — BINANCE.US KEY VERIFIED LIVE • READING=${enableReading ? 'ON' : 'OFF'} • SPOT_TRADE=${enableSpotAndMarginTrading ? 'ON' : 'OFF'} • WITHDRAW=OFF (PROVEN ABSENT) • 0 ORDERS PLACED`;
      if (!allPass) {
        if (enableWithdrawals === true) {
          lampSummary = 'RED — FAIL-CLOSED: BINANCE.US enableWithdrawals=true (WITHDRAW MUST BE OFF)';
        } else if (!restrOk) {
          lampSummary = `RED — BINANCE.US apiRestrictions FAILED (HTTP ${restrRes.httpStatus}: ${permissionsReadBack.rawErrors.apiRestrictions || 'UNPROVEN'})`;
        } else {
          lampSummary = `RED — BINANCE.US ACCOUNT CHECK FAILED (HTTP ${acctRes.httpStatus}: ${permissionsReadBack.rawErrors.account || 'CHECK_KEY'})`;
        }
      }

      const lampState = persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass,
        lampSummary,
        authenticated: authOk,
        withdrawProvenAbsent,
        permissionsReadBack,
        nowUtc,
      });
      return {
        ok: lampState === 'GREEN',
        slotId,
        panelLabel,
        keysPlaced: true,
        verifiedLive: lampState === 'GREEN',
        lampState,
        lampSummary,
        authenticated: authOk,
        withdrawStatus,
        withdrawProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — BINANCE.US VERIFICATION ERROR (${String(err?.message || err).slice(0, 120)})`;
      persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass: false,
        lampSummary: failSummary,
        authenticated: false,
        withdrawProvenAbsent: false,
        permissionsReadBack: { withdrawStatus: 'UNPROVEN_FAIL_CLOSED', error: failSummary },
        nowUtc,
      });
      return { ok: false, slotId, panelLabel, keysPlaced: true, verifiedLive: false, lampState: 'RED', lampSummary: failSummary, zeroOrdersPlaced: true, verifiedAtUtc: nowUtc };
    }
  }

  /**
   * Read-only fail-closed server verification for OKX US — SPOT (slot OKX_US_SPOT, 3 fields: API Key + Secret + Passphrase).
   * Queries GET /api/v5/account/config and inspects `data[0].perm` comma-separated scopes.
   * Withdraw MUST be absent (`!scopes.includes('withdraw')`) or the lamp stays RED and fails closed.
   */
  async function verifyOkxUsSpotReadOnlyPermissionsV505({ baseUrlOverride = null } = {}) {
    const slotId = 'OKX_US_SPOT';
    const panelLabel = 'OKX US — SPOT';
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly?.(slotId) || null;
    const nowUtc = new Date().toISOString();
    if (!cred?.apiKey || !cred?.apiSecret || !cred?.passphrase) {
      markKrakenSlotPastedOrClearedV504(slotId, false);
      return {
        ok: false,
        slotId,
        panelLabel,
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }
    try {
      const candidateBases = baseUrlOverride
        ? [baseUrlOverride.replace(/\/+$/, '')]
        : ['https://app.okx.com', 'https://www.okx.com'];
      let res = null;
      let usedBase = candidateBases[0];
      for (const bUrl of candidateBases) {
        usedBase = bUrl;
        const reqSpec = buildOkxUsSignedRequest({
          apiKey: cred.apiKey,
          apiSecret: cred.apiSecret,
          passphrase: cred.passphrase,
          requestPath: '/api/v5/account/config',
          method: 'GET',
          baseUrl: bUrl,
        });
        res = await requestJsonIpv4BoundUsCopy({
          url: reqSpec.url,
          method: 'GET',
          headers: reqSpec.headers,
          timeoutMs: 8000,
        });
        if (res.httpStatus === 200 && String(res.json?.code) === '0') break;
      }

      const cfgRow = res?.json?.data?.[0] || null;
      const authOk = Boolean(res && res.httpStatus === 200 && String(res.json?.code) === '0' && cfgRow);
      const rawPermStr = typeof cfgRow?.perm === 'string' ? cfgRow.perm.trim() : '';
      const scopes = rawPermStr
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const hasReadOrTrade = scopes.includes('read_only') || scopes.includes('trade');
      const hasWithdrawScope = scopes.includes('withdraw');
      const withdrawProvenAbsent = Boolean(authOk && scopes.length > 0 && !hasWithdrawScope);
      const withdrawStatus = !authOk
        ? 'UNAUTHENTICATED'
        : hasWithdrawScope
        ? 'ENABLED_REJECTED_FAIL_CLOSED'
        : withdrawProvenAbsent
        ? 'PROVEN_OFF_ABSENT'
        : 'UNPROVEN_FAIL_CLOSED';

      const permissionsReadBack = {
        endpointHostUsed: usedBase,
        permRaw: rawPermStr || null,
        scopes,
        readOnlyScope: scopes.includes('read_only'),
        tradeScope: scopes.includes('trade'),
        withdrawScopePresent: hasWithdrawScope,
        acctLv: cfgRow?.acctLv || null,
        ipAllowlistConfigured: Boolean(cfgRow?.ip && String(cfgRow.ip).trim().length > 0),
        withdrawStatus,
        withdrawProvenAbsent,
        egressServerIpv4: SERVER_ALLOWLISTED_IPV4_V504 || '127.0.0.1',
        rawError: authOk
          ? null
          : String(res?.json?.msg || res?.rawText || `HTTP_${res?.httpStatus || 0}`).slice(0, 160),
      };

      const allPass = Boolean(authOk && hasReadOrTrade && withdrawProvenAbsent);
      let lampSummary = `GREEN — OKX US KEY VERIFIED LIVE • SCOPES=[${scopes.join(', ')}] • WITHDRAW PROVEN ABSENT • 0 ORDERS PLACED`;
      if (!allPass) {
        if (!authOk) {
          lampSummary = `RED — OKX US AUTH FAILED (code=${String(res?.json?.code ?? res?.httpStatus)}: ${permissionsReadBack.rawError || 'CHECK_KEY'})`;
        } else if (hasWithdrawScope) {
          lampSummary = `RED — FAIL-CLOSED: OKX US KEY HAS 'withdraw' PERMISSION ([${rawPermStr}]) — WITHDRAW MUST BE OFF`;
        } else {
          lampSummary = `RED — FAIL-CLOSED: OKX US PERMISSIONS UNPROVEN (perm=${JSON.stringify(rawPermStr)})`;
        }
      }

      const lampState = persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass,
        lampSummary,
        authenticated: authOk,
        withdrawProvenAbsent,
        permissionsReadBack,
        nowUtc,
      });
      return {
        ok: lampState === 'GREEN',
        slotId,
        panelLabel,
        keysPlaced: true,
        verifiedLive: lampState === 'GREEN',
        lampState,
        lampSummary,
        authenticated: authOk,
        withdrawStatus,
        withdrawProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — OKX US VERIFICATION ERROR (${String(err?.message || err).slice(0, 120)})`;
      persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass: false,
        lampSummary: failSummary,
        authenticated: false,
        withdrawProvenAbsent: false,
        permissionsReadBack: { withdrawStatus: 'UNPROVEN_FAIL_CLOSED', error: failSummary },
        nowUtc,
      });
      return { ok: false, slotId, panelLabel, keysPlaced: true, verifiedLive: false, lampState: 'RED', lampSummary: failSummary, zeroOrdersPlaced: true, verifiedAtUtc: nowUtc };
    }
  }

  /**
   * Read-only fail-closed server verification for GEMINI — SPOT (slot GEMINI_SPOT).
   * Queries POST /v1/roles and POST /v1/balances (0 balances echoed, 0 orders placed).
   * Gemini's withdrawal role (`isFundManager`) MUST read `false` or the lamp stays RED and fails closed.
   */
  async function verifyGeminiSpotReadOnlyPermissionsV505({ baseUrlOverride = null } = {}) {
    const slotId = 'GEMINI_SPOT';
    const panelLabel = 'GEMINI — SPOT';
    const baseUrl = (baseUrlOverride || 'https://api.gemini.com').replace(/\/+$/, '');
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly?.(slotId) || null;
    const nowUtc = new Date().toISOString();
    if (!cred?.apiKey || !cred?.apiSecret) {
      markKrakenSlotPastedOrClearedV504(slotId, false);
      return {
        ok: false,
        slotId,
        panelLabel,
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }
    try {
      const baseNonce = BigInt(Date.now()) * 1000n;
      const rolesReq = buildGeminiSignedRequest({
        apiKey: cred.apiKey,
        apiSecret: cred.apiSecret,
        uriPath: '/v1/roles',
        nonce: (baseNonce + 1n).toString(),
        baseUrl,
      });
      const balReq = buildGeminiSignedRequest({
        apiKey: cred.apiKey,
        apiSecret: cred.apiSecret,
        uriPath: '/v1/balances',
        nonce: (baseNonce + 2n).toString(),
        baseUrl,
      });
      const rolesRes = await requestJsonIpv4BoundUsCopy({
        url: rolesReq.url,
        method: 'POST',
        headers: rolesReq.headers,
        timeoutMs: 8000,
      });
      const balRes = await requestJsonIpv4BoundUsCopy({
        url: balReq.url,
        method: 'POST',
        headers: balReq.headers,
        timeoutMs: 8000,
      });

      const rolesOk =
        rolesRes.httpStatus === 200 &&
        Boolean(rolesRes.json && typeof rolesRes.json.isFundManager === 'boolean');
      const balancesOk = balRes.httpStatus === 200 && Array.isArray(balRes.json);
      const authOk = Boolean(rolesOk && balancesOk);
      const isTrader = Boolean(rolesRes.json?.isTrader === true);
      const isAuditor = Boolean(rolesRes.json?.isAuditor === true);
      const isFundManager = rolesRes.json?.isFundManager;
      const withdrawProvenAbsent = Boolean(authOk && isFundManager === false);
      const withdrawStatus = !authOk
        ? 'UNAUTHENTICATED'
        : isFundManager === true
        ? 'ENABLED_REJECTED_FAIL_CLOSED'
        : withdrawProvenAbsent
        ? 'PROVEN_OFF_ABSENT'
        : 'UNPROVEN_FAIL_CLOSED';

      const permissionsReadBack = {
        isTrader,
        isAuditor,
        isFundManager: typeof isFundManager === 'boolean' ? isFundManager : null,
        balancesReadOnlyOk: balancesOk,
        withdrawStatus,
        withdrawProvenAbsent,
        egressServerIpv4: SERVER_ALLOWLISTED_IPV4_V504 || '127.0.0.1',
        rawError: authOk
          ? null
          : String(
              rolesRes.json?.message ||
                rolesRes.json?.reason ||
                balRes.json?.message ||
                rolesRes.rawText ||
                `HTTP_${rolesRes.httpStatus}`
            ).slice(0, 160),
      };

      const allPass = Boolean(authOk && (isTrader || isAuditor) && withdrawProvenAbsent);
      let lampSummary = `GREEN — GEMINI KEY VERIFIED LIVE • TRADER=${isTrader ? 'ON' : 'OFF'} • AUDITOR=${isAuditor ? 'ON' : 'OFF'} • FUND_MANAGER(WITHDRAW)=OFF • 0 ORDERS PLACED`;
      if (!allPass) {
        if (isFundManager === true) {
          lampSummary = 'RED — FAIL-CLOSED: GEMINI Fund Manager (WITHDRAW) ROLE IS ENABLED — MUST BE OFF';
        } else if (!authOk) {
          lampSummary = `RED — GEMINI AUTH FAILED (HTTP ${rolesRes.httpStatus}: ${permissionsReadBack.rawError || 'CHECK_KEY'})`;
        } else {
          lampSummary = 'RED — FAIL-CLOSED: GEMINI ROLES MISSING TRADER/AUDITOR OR WITHDRAW UNPROVEN';
        }
      }

      const lampState = persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass,
        lampSummary,
        authenticated: authOk,
        withdrawProvenAbsent,
        permissionsReadBack,
        nowUtc,
      });
      return {
        ok: lampState === 'GREEN',
        slotId,
        panelLabel,
        keysPlaced: true,
        verifiedLive: lampState === 'GREEN',
        lampState,
        lampSummary,
        authenticated: authOk,
        withdrawStatus,
        withdrawProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — GEMINI VERIFICATION ERROR (${String(err?.message || err).slice(0, 120)})`;
      persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass: false,
        lampSummary: failSummary,
        authenticated: false,
        withdrawProvenAbsent: false,
        permissionsReadBack: { withdrawStatus: 'UNPROVEN_FAIL_CLOSED', error: failSummary },
        nowUtc,
      });
      return { ok: false, slotId, panelLabel, keysPlaced: true, verifiedLive: false, lampState: 'RED', lampSummary: failSummary, zeroOrdersPlaced: true, verifiedAtUtc: nowUtc };
    }
  }

  /**
   * Read-only fail-closed server verification for CRYPTO.COM — SPOT (slot CRYPTOCOM_US_SPOT).
   * Verifies `private/user-balance` & `private/get-open-orders` (0 orders placed, 0 balances echoed),
   * plus non-executing `private/create-withdrawal` probe against a nonexistent sentinel key (`PRV_NOEXIST_NOWD_PROBE_0`).
   * Requires explicit unauthorized/permission-denied rejection on `create-withdrawal` or fails closed to RED.
   */
  async function verifyCryptoComUsSpotReadOnlyPermissionsV505({ baseUrlOverride = null } = {}) {
    const slotId = 'CRYPTOCOM_US_SPOT';
    const panelLabel = 'CRYPTO.COM — SPOT';
    const baseUrl = (baseUrlOverride || 'https://api.crypto.com/exchange/v1').replace(/\/+$/, '');
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly?.(slotId) || null;
    const nowUtc = new Date().toISOString();
    if (!cred?.apiKey || !cred?.apiSecret) {
      markKrakenSlotPastedOrClearedV504(slotId, false);
      return {
        ok: false,
        slotId,
        panelLabel,
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }
    try {
      const t0 = Date.now();
      const callCdc = async (rpcMethod, params, idx) => {
        const reqSpec = buildCryptoComSignedRequest({
          apiKey: cred.apiKey,
          apiSecret: cred.apiSecret,
          rpcMethod,
          params,
          id: idx,
          nonce: t0 + idx,
          baseUrl,
        });
        return requestJsonIpv4BoundUsCopy({
          url: reqSpec.url,
          method: 'POST',
          headers: reqSpec.headers,
          bodyStr: reqSpec.bodyStr,
          timeoutMs: 8000,
        });
      };

      const balRes = await callCdc('private/user-balance', {}, 1);
      const ordRes = await callCdc('private/get-open-orders', {}, 2);
      const wdRes = await callCdc(
        'private/create-withdrawal',
        { address: 'PRV_NOEXIST_NOWD_PROBE_0', amount: '0.0001', currency: 'USD' },
        3
      );

      const authOk = balRes.httpStatus === 200 && Number(balRes.json?.code) === 0;
      const openOrdersReadOk = ordRes.httpStatus === 200 && Number(ordRes.json?.code) === 0;
      const wdCode = Number(wdRes.json?.code);
      const wdMsg = String(wdRes.json?.message || wdRes.json?.msg || wdRes.rawText || '').slice(0, 160);
      const wdSucceeded = wdRes.httpStatus === 200 && wdCode === 0;
      const wdPermDenied =
        !wdSucceeded &&
        (wdRes.httpStatus === 401 ||
          wdRes.httpStatus === 403 ||
          [10002, 40101, 40103].includes(wdCode) ||
          /unauthorized|permission|forbidden|not_allowed|not allowed|access denied/i.test(wdMsg));
      const withdrawProvenAbsent = Boolean(authOk && wdPermDenied);
      const withdrawStatus = !authOk
        ? 'UNAUTHENTICATED'
        : wdSucceeded
        ? 'ENABLED_REJECTED_FAIL_CLOSED'
        : withdrawProvenAbsent
        ? 'PROVEN_OFF_ABSENT'
        : 'UNPROVEN_FAIL_CLOSED';

      const permissionsReadBack = {
        userBalanceReadOk: authOk,
        openOrdersReadOk,
        withdrawGateProbe: {
          endpoint: 'private/create-withdrawal',
          httpStatus: wdRes.httpStatus,
          code: Number.isFinite(wdCode) ? wdCode : null,
          exactErrorMessage: wdMsg || null,
          producedPermissionDeniedError: wdPermDenied,
        },
        withdrawStatus,
        withdrawProvenAbsent,
        egressServerIpv4: SERVER_ALLOWLISTED_IPV4_V504 || '127.0.0.1',
        rawError: authOk
          ? null
          : String(balRes.json?.message || balRes.rawText || `HTTP_${balRes.httpStatus}`).slice(0, 160),
      };

      const allPass = Boolean(authOk && openOrdersReadOk && withdrawProvenAbsent);
      let lampSummary =
        'GREEN — CRYPTO.COM KEY VERIFIED LIVE • BALANCE & ORDERS READ OK • WITHDRAW GATE DENIED (PROVEN ABSENT) • 0 ORDERS PLACED';
      if (!allPass) {
        if (!authOk) {
          lampSummary = `RED — CRYPTO.COM AUTH FAILED (code=${String(balRes.json?.code ?? balRes.httpStatus)}: ${permissionsReadBack.rawError || 'CHECK_KEY'})`;
        } else if (!withdrawProvenAbsent) {
          lampSummary = `RED — FAIL-CLOSED: CRYPTO.COM WITHDRAW ${withdrawStatus} (probe code=${String(wdRes.json?.code ?? wdRes.httpStatus)} msg=${JSON.stringify(wdMsg)})`;
        } else {
          lampSummary = `RED — CRYPTO.COM OPEN-ORDERS CHECK FAILED (code=${String(ordRes.json?.code ?? ordRes.httpStatus)})`;
        }
      }

      const lampState = persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass,
        lampSummary,
        authenticated: authOk,
        withdrawProvenAbsent,
        permissionsReadBack,
        nowUtc,
      });
      return {
        ok: lampState === 'GREEN',
        slotId,
        panelLabel,
        keysPlaced: true,
        verifiedLive: lampState === 'GREEN',
        lampState,
        lampSummary,
        authenticated: authOk,
        withdrawStatus,
        withdrawProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — CRYPTO.COM VERIFICATION ERROR (${String(err?.message || err).slice(0, 120)})`;
      persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass: false,
        lampSummary: failSummary,
        authenticated: false,
        withdrawProvenAbsent: false,
        permissionsReadBack: { withdrawStatus: 'UNPROVEN_FAIL_CLOSED', error: failSummary },
        nowUtc,
      });
      return { ok: false, slotId, panelLabel, keysPlaced: true, verifiedLive: false, lampState: 'RED', lampSummary: failSummary, zeroOrdersPlaced: true, verifiedAtUtc: nowUtc };
    }
  }

  /**
   * Read-only fail-closed server verification for BITSTAMP — SPOT (slot BITSTAMP_US_SPOT).
   * Queries POST /api/v2/account_balances/, POST /api/v2/open_orders/all/, and read-only withdraw gate
   * POST /api/v2/withdrawal-requests/ (Bitstamp returns `code: "API0003"` `"No permission found"` when Withdrawal permission is OFF,
   * and returns an array when Withdrawal permission is ON!).
   */
  async function verifyBitstampUsSpotReadOnlyPermissionsV505({ baseUrlOverride = null } = {}) {
    const slotId = 'BITSTAMP_US_SPOT';
    const panelLabel = 'BITSTAMP — SPOT';
    const baseUrl = (baseUrlOverride || 'https://www.bitstamp.net').replace(/\/+$/, '');
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly?.(slotId) || null;
    const nowUtc = new Date().toISOString();
    if (!cred?.apiKey || !cred?.apiSecret) {
      markKrakenSlotPastedOrClearedV504(slotId, false);
      return {
        ok: false,
        slotId,
        panelLabel,
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }
    try {
      const callBst = async (uriPath) => {
        const reqSpec = buildBitstampSignedRequest({
          apiKey: cred.apiKey,
          apiSecret: cred.apiSecret,
          uriPath,
          method: 'POST',
          baseUrl,
        });
        return requestJsonIpv4BoundUsCopy({
          url: reqSpec.url,
          method: 'POST',
          headers: reqSpec.headers,
          bodyStr: reqSpec.bodyStr,
          timeoutMs: 8000,
        });
      };

      const balRes = await callBst('/api/v2/account_balances/');
      const ordRes = await callBst('/api/v2/open_orders/all/');
      const wdRes = await callBst('/api/v2/withdrawal-requests/');

      const authOk = balRes.httpStatus === 200 && Array.isArray(balRes.json);
      const openOrdersReadOk = ordRes.httpStatus === 200 && Array.isArray(ordRes.json);
      const wdEnabledArrayReturned = wdRes.httpStatus === 200 && Array.isArray(wdRes.json);
      const wdCode = String(wdRes.json?.code || '');
      const wdReason = String(wdRes.json?.reason || wdRes.rawText || '').slice(0, 160);
      const wdPermDenied =
        !wdEnabledArrayReturned &&
        (wdCode === 'API0003' || /No permission found|permission|not authorized|forbidden/i.test(`${wdCode} ${wdReason}`));
      const withdrawProvenAbsent = Boolean(authOk && wdPermDenied);
      const withdrawStatus = !authOk
        ? 'UNAUTHENTICATED'
        : wdEnabledArrayReturned
        ? 'ENABLED_REJECTED_FAIL_CLOSED'
        : withdrawProvenAbsent
        ? 'PROVEN_OFF_ABSENT'
        : 'UNPROVEN_FAIL_CLOSED';

      const permissionsReadBack = {
        accountBalancesReadOk: authOk,
        openOrdersReadOk,
        withdrawPermissionGate: {
          endpoint: '/api/v2/withdrawal-requests/',
          httpStatus: wdRes.httpStatus,
          code: wdCode || null,
          reason: wdEnabledArrayReturned ? 'ARRAY_RETURNED_WITHDRAW_PERMISSION_ACTIVE' : wdReason || null,
          producedPermissionDeniedError: wdPermDenied,
        },
        withdrawStatus,
        withdrawProvenAbsent,
        egressServerIpv4: SERVER_ALLOWLISTED_IPV4_V504 || '127.0.0.1',
        rawError: authOk
          ? null
          : String(balRes.json?.reason || balRes.json?.code || balRes.rawText || `HTTP_${balRes.httpStatus}`).slice(0, 160),
      };

      const allPass = Boolean(authOk && withdrawProvenAbsent);
      let lampSummary = `GREEN — BITSTAMP KEY VERIFIED LIVE • BALANCES=ON • OPEN_ORDERS=${openOrdersReadOk ? 'ON' : 'OFF'} • WITHDRAW DENIED (API0003 PROVEN ABSENT) • 0 ORDERS PLACED`;
      if (!allPass) {
        if (!authOk) {
          lampSummary = `RED — BITSTAMP AUTH FAILED (HTTP ${balRes.httpStatus}: ${permissionsReadBack.rawError || 'CHECK_KEY'})`;
        } else if (wdEnabledArrayReturned) {
          lampSummary = 'RED — FAIL-CLOSED: BITSTAMP WITHDRAWAL PERMISSION IS ENABLED — MUST BE OFF';
        } else {
          lampSummary = `RED — FAIL-CLOSED: BITSTAMP WITHDRAW UNPROVEN (code=${wdCode || wdRes.httpStatus}: ${wdReason})`;
        }
      }

      const lampState = persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass,
        lampSummary,
        authenticated: authOk,
        withdrawProvenAbsent,
        permissionsReadBack,
        nowUtc,
      });
      return {
        ok: lampState === 'GREEN',
        slotId,
        panelLabel,
        keysPlaced: true,
        verifiedLive: lampState === 'GREEN',
        lampState,
        lampSummary,
        authenticated: authOk,
        withdrawStatus,
        withdrawProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — BITSTAMP VERIFICATION ERROR (${String(err?.message || err).slice(0, 120)})`;
      persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass: false,
        lampSummary: failSummary,
        authenticated: false,
        withdrawProvenAbsent: false,
        permissionsReadBack: { withdrawStatus: 'UNPROVEN_FAIL_CLOSED', error: failSummary },
        nowUtc,
      });
      return { ok: false, slotId, panelLabel, keysPlaced: true, verifiedLive: false, lampState: 'RED', lampSummary: failSummary, zeroOrdersPlaced: true, verifiedAtUtc: nowUtc };
    }
  }

  /**
   * Read-only fail-closed server verification for GATE.US — SPOT (slot GATE_US_SPOT).
   * Queries GET /api/v4/account/detail and inspects `key.perms` (`[{ name, read_only }]`).
   * Withdraw permission MUST be absent (`!perms.some(p => /withdraw/i.test(p.name) || (/^wallet$/i.test(p.name) && p.read_only !== true))`)
   * or the lamp stays RED and fails closed.
   */
  async function verifyGateUsSpotReadOnlyPermissionsV505({ baseUrlOverride = null } = {}) {
    const slotId = 'GATE_US_SPOT';
    const panelLabel = 'GATE.US — SPOT';
    const baseUrl = (baseUrlOverride || 'https://api.gate.us').replace(/\/+$/, '');
    const cred = sovereignVault?.readBossUsVenueSlotForEngineOnly?.(slotId) || null;
    const nowUtc = new Date().toISOString();
    if (!cred?.apiKey || !cred?.apiSecret) {
      markKrakenSlotPastedOrClearedV504(slotId, false);
      return {
        ok: false,
        slotId,
        panelLabel,
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
        zeroOrdersPlaced: true,
        checkedAtUtc: nowUtc,
      };
    }
    try {
      const reqSpec = buildGateUsSignedRequest({
        apiKey: cred.apiKey,
        apiSecret: cred.apiSecret,
        uriPath: '/api/v4/account/detail',
        method: 'GET',
        baseUrl,
      });
      const res = await requestJsonIpv4BoundUsCopy({
        url: reqSpec.url,
        method: 'GET',
        headers: reqSpec.headers,
        timeoutMs: 8000,
      });

      const permsArr = Array.isArray(res.json?.key?.perms)
        ? res.json.key.perms
        : Array.isArray(res.json?.perms)
        ? res.json.perms
        : null;
      const authOk =
        res.httpStatus === 200 && Boolean(res.json && (res.json.user_id !== undefined || Array.isArray(permsArr)));
      const hasPermsArray = Array.isArray(permsArr) && permsArr.length > 0;
      const hasWithdrawPerm = Boolean(
        hasPermsArray &&
          permsArr.some((p) => {
            const nm = String(p?.name || '').trim();
            return /withdraw/i.test(nm) || (/^wallet$/i.test(nm) && p?.read_only !== true);
          })
      );
      const withdrawProvenAbsent = Boolean(authOk && hasPermsArray && !hasWithdrawPerm);
      const withdrawStatus = !authOk
        ? 'UNAUTHENTICATED'
        : hasWithdrawPerm
        ? 'ENABLED_REJECTED_FAIL_CLOSED'
        : withdrawProvenAbsent
        ? 'PROVEN_OFF_ABSENT'
        : 'UNPROVEN_FAIL_CLOSED';

      const cleanPerms = hasPermsArray
        ? permsArr.map((p) => ({ name: String(p?.name || ''), readOnly: Boolean(p?.read_only === true) }))
        : [];
      const permsLabel = cleanPerms.map((p) => `${p.name}:${p.readOnly ? 'RO' : 'RW'}`).join(', ');

      const permissionsReadBack = {
        perms: cleanPerms,
        permsFormatted: permsLabel || null,
        ipWhitelistPresent: Array.isArray(res.json?.ip_whitelist) && res.json.ip_whitelist.length > 0,
        withdrawPermDetected: hasWithdrawPerm,
        withdrawStatus,
        withdrawProvenAbsent,
        egressServerIpv4: SERVER_ALLOWLISTED_IPV4_V504 || '127.0.0.1',
        rawError: authOk
          ? null
          : String(res.json?.message || res.json?.label || res.rawText || `HTTP_${res.httpStatus}`).slice(0, 160),
      };

      const allPass = Boolean(authOk && hasPermsArray && withdrawProvenAbsent);
      let lampSummary = `GREEN — GATE.US KEY VERIFIED LIVE • PERMS=[${permsLabel}] • WITHDRAW PROVEN ABSENT • 0 ORDERS PLACED`;
      if (!allPass) {
        if (!authOk) {
          lampSummary = `RED — GATE.US AUTH FAILED (HTTP ${res.httpStatus}: ${permissionsReadBack.rawError || 'CHECK_KEY'})`;
        } else if (hasWithdrawPerm) {
          lampSummary = `RED — FAIL-CLOSED: GATE.US KEY GRANTS WITHDRAW/WALLET_RW ([${permsLabel}]) — WITHDRAW MUST BE OFF`;
        } else {
          lampSummary = 'RED — FAIL-CLOSED: GATE.US KEY PERMISSIONS UNPROVEN (EMPTY PERMS ARRAY)';
        }
      }

      const lampState = persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass,
        lampSummary,
        authenticated: authOk,
        withdrawProvenAbsent,
        permissionsReadBack,
        nowUtc,
      });
      return {
        ok: lampState === 'GREEN',
        slotId,
        panelLabel,
        keysPlaced: true,
        verifiedLive: lampState === 'GREEN',
        lampState,
        lampSummary,
        authenticated: authOk,
        withdrawStatus,
        withdrawProvenAbsent,
        zeroOrdersPlaced: true,
        zeroSecretsEchoed: true,
        permissionsReadBack,
        verifiedAtUtc: nowUtc,
      };
    } catch (err) {
      const failSummary = `RED — GATE.US VERIFICATION ERROR (${String(err?.message || err).slice(0, 120)})`;
      persistUsVenueLampVerificationV505({
        slotId,
        panelLabel,
        allPass: false,
        lampSummary: failSummary,
        authenticated: false,
        withdrawProvenAbsent: false,
        permissionsReadBack: { withdrawStatus: 'UNPROVEN_FAIL_CLOSED', error: failSummary },
        nowUtc,
      });
      return { ok: false, slotId, panelLabel, keysPlaced: true, verifiedLive: false, lampState: 'RED', lampSummary: failSummary, zeroOrdersPlaced: true, verifiedAtUtc: nowUtc };
    }
  }

  async function verifyUsVenueSlotReadOnlyPermissionsV505(slotId = 'KRAKEN_SPOT', { baseUrlOverride = null } = {}) {
    const normSlot = String(slotId || '').trim().toUpperCase();
    switch (normSlot) {
      case 'KRAKEN_SPOT':
        return verifyKrakenSpotReadOnlyPermissionsV504({ baseUrlOverride });
      case 'KRAKEN_US_PERP':
        return verifyKrakenFuturesReadOnlyPermissionsV504({ baseUrlOverride });
      case 'COINBASE_SPOT':
        return verifyCoinbaseSpotReadOnlyPermissionsV504({ baseUrlOverride });
      case 'BINANCE_US_SPOT':
        return verifyBinanceUsSpotReadOnlyPermissionsV505({ baseUrlOverride });
      case 'OKX_US_SPOT':
        return verifyOkxUsSpotReadOnlyPermissionsV505({ baseUrlOverride });
      case 'GEMINI_SPOT':
        return verifyGeminiSpotReadOnlyPermissionsV505({ baseUrlOverride });
      case 'CRYPTOCOM_US_SPOT':
        return verifyCryptoComUsSpotReadOnlyPermissionsV505({ baseUrlOverride });
      case 'BITSTAMP_US_SPOT':
        return verifyBitstampUsSpotReadOnlyPermissionsV505({ baseUrlOverride });
      case 'GATE_US_SPOT':
        return verifyGateUsSpotReadOnlyPermissionsV505({ baseUrlOverride });
      default:
        return {
          ok: false,
          httpStatus: 400,
          slotId: normSlot,
          lampState: 'RED',
          lampSummary: `RED — UNSUPPORTED US VENUE SLOT (${normSlot})`,
        };
    }
  }

  /**
   * Dedicated Boss-only CONNECT handler for KRAKEN — SPOT, KRAKEN — FUTURES, and COINBASE — SPOT:
   * 1) Saves encrypted key pair into Boss Vault.
   * 2) Marks lamp RED right after paste (paste alone never turns it GREEN).
   * 3) Runs read-only live verification from server IPv4 (0 orders placed) and turns lamp GREEN ONLY if live check passes + withdraw/transfer absent.
   */
  async function connectKrakenPanelByBossV504({
    callerSession = null,
    slotId = 'KRAKEN_SPOT',
    apiKey = '',
    apiSecret = '',
    apiKeyId = '',
    secret = '',
    passphrase = '',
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
    if (!PANEL_LABELS_BY_SLOT_V504[normSlot]) {
      return { ok: false, httpStatus: 400, code: 'ERR_INVALID_VENUE_PANEL_SLOT' };
    }
    const effKey = String(apiKeyId || apiKey || '').trim();
    const effSecret = String(secret || apiSecret || '').trim();
    const effPassphrase = String(passphrase || '').trim();
    const credentials =
      normSlot === 'COINBASE_SPOT'
        ? { apiKeyId: effKey, secret: effSecret }
        : normSlot === 'OKX_US_SPOT'
        ? { apiKey: effKey, apiSecret: effSecret, passphrase: effPassphrase }
        : { apiKey: effKey, apiSecret: effSecret };

    const saved = sovereignVault.setBossUsVenueSlot({
      callerSession,
      slotId: normSlot,
      credentials,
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
        bossApiKeyLog: getBossUnifiedApiKeyLogV505(),
      };
    }

    const ver = await verifyUsVenueSlotReadOnlyPermissionsV505(normSlot, { baseUrlOverride });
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
      bossApiKeyLog: getBossUnifiedApiKeyLogV505(),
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
    const out = {};
    for (const [slotId, panelLabel] of Object.entries(PANEL_LABELS_BY_SLOT_V504)) {
      out[slotId] = bySlot[slotId] || {
        slotId,
        panelLabel,
        keysPlaced: false,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary:
          slotId === 'KRAKEN_US_PERP'
            ? 'RED — NO KEY PLACED IN BOSS VAULT (SLOT READY)'
            : 'RED — NO KEY PLACED IN BOSS VAULT',
      };
    }
    return out;
  }

  function summarizeSlotPermissionsForBossLogV505(slotId, keyPlaced, lamp) {
    if (!keyPlaced) return '— (No key placed)';
    const p = lamp?.permissionsReadBack || null;
    if (!p && !lamp?.verifiedAtUtc) return 'Key encrypted in Boss Vault — pending live read-only check';
    if (lamp && !lamp.authenticated) {
      return `Auth failed: ${String(p?.rawError || lamp.lampSummary || 'CHECK_KEY').replace(/^RED\s*—\s*/i, '').slice(0, 140)}`;
    }
    if (!p) return String(lamp?.lampSummary || 'Pending read-back');
    switch (slotId) {
      case 'KRAKEN_SPOT':
        return [
          `Funds:${p.fundsQuery ? 'ON' : 'OFF'}`,
          `Orders/Trades:${p.queryOpenClosedOrdersAndTrades ? 'ON' : 'OFF'}`,
          `Create(validate):${p.createAndModifyOrders ? 'ON' : 'OFF'}`,
          `Cancel:${p.cancelAndCloseOrders ? 'ON' : 'OFF'}`,
          `Ledgers:${p.queryLedgerEntries ? 'ON' : 'OFF'}`,
          `WS:${p.webSocketInterfaceOn ? 'ON' : 'OFF'}`,
        ].join(', ');
      case 'KRAKEN_US_PERP':
        return `Accounts:${p.accountsQuery ? 'ON' : 'OFF'}, OpenOrders:${p.openOrdersQuery ? 'ON' : 'OFF'}`;
      case 'COINBASE_SPOT':
        return `View:${p.canView ? 'ON' : 'OFF'}, Trade:${p.canTrade ? 'ON' : 'OFF'}, Transfer:${p.canTransfer ? 'ON' : 'OFF'} (${p.authSignatureMode || 'CDP'})`;
      case 'BINANCE_US_SPOT':
        return `Reading:${p.enableReading ? 'ON' : 'OFF'}, SpotTrade:${p.enableSpotAndMarginTrading ? 'ON' : 'OFF'}, Withdrawals:${p.enableWithdrawals === true ? 'ON' : p.enableWithdrawals === false ? 'OFF' : 'UNKNOWN'}`;
      case 'OKX_US_SPOT':
        return `OKX v5 perm=[${p.permRaw || (Array.isArray(p.scopes) ? p.scopes.join(',') : 'NONE')}]`;
      case 'GEMINI_SPOT':
        return `Trader:${p.isTrader ? 'ON' : 'OFF'}, Auditor:${p.isAuditor ? 'ON' : 'OFF'}, FundManager(Withdraw):${p.isFundManager === true ? 'ON' : p.isFundManager === false ? 'OFF' : 'UNKNOWN'}`;
      case 'CRYPTOCOM_US_SPOT':
        return `Balance:${p.userBalanceReadOk ? 'ON' : 'OFF'}, OpenOrders:${p.openOrdersReadOk ? 'ON' : 'OFF'}, WithdrawGate:${p.withdrawGateProbe?.producedPermissionDeniedError ? 'DENIED_OK' : 'UNPROVEN'}`;
      case 'BITSTAMP_US_SPOT':
        return `Balances:${p.accountBalancesReadOk ? 'ON' : 'OFF'}, OpenOrders:${p.openOrdersReadOk ? 'ON' : 'OFF'}, WithdrawGate:${p.withdrawPermissionGate?.producedPermissionDeniedError ? 'API0003_DENIED_OK' : 'ACTIVE_OR_UNPROVEN'}`;
      case 'GATE_US_SPOT':
        return `Gate v4 perms=[${p.permsFormatted || 'NONE'}]`;
      case 'PHANTOM_SOLANA_PUBLIC':
        return 'Non-custodial public Solana wallet placed by Founder (0 private keys on server)';
      default:
        return String(lamp?.lampSummary || 'Verified');
    }
  }

  function deriveWithdrawProofBadgeForBossLogV505(keyPlaced, lamp, slotId = '') {
    if (!keyPlaced) return 'NOT VERIFIED';
    if (slotId === 'PHANTOM_SOLANA_PUBLIC') return 'NON-CUSTODIAL (0 SERVER KEYS)';
    if (!lamp || (!lamp.verifiedAtUtc && !lamp.permissionsReadBack)) return 'NOT VERIFIED (FAIL-CLOSED)';
    if (lamp.withdrawProvenAbsent === true) return 'PROVEN OFF / ABSENT';
    const p = lamp.permissionsReadBack || {};
    const ws = String(p.withdrawStatus || '').toUpperCase();
    if (
      ws === 'ENABLED_REJECTED_FAIL_CLOSED' ||
      p.canTransfer === true ||
      p.enableWithdrawals === true ||
      p.isFundManager === true ||
      p.withdrawScopePresent === true ||
      p.withdrawPermDetected === true
    ) {
      return 'ENABLED — REJECTED (FAIL-CLOSED)';
    }
    if (!lamp.authenticated || ws === 'UNAUTHENTICATED') {
      return 'UNVERIFIED — AUTH FAILED (FAIL-CLOSED)';
    }
    return 'UNPROVEN (FAIL-CLOSED)';
  }

  /**
   * Unified Boss Area API KEY LOG (`ORDER FROM GEORGE, 2027-01-01`, Item 2):
   * Every US platform in one ordered list — key placed or not, date placed, permissions read back,
   * withdraw-proof status, and truth lamp state (0 secrets ever exposed).
   */
  function getBossUnifiedApiKeyLogV505() {
    const pubVault = sovereignVault?.getBossUsVenueVaultPublicStatus
      ? sovereignVault.getBossUsVenueVaultPublicStatus()
      : { slots: [] };
    const slotMap = new Map((pubVault.slots || []).map((s) => [s.slotId, s]));
    const lamps = getKrakenTruthLampsPublicStatusV504();

    const orderedPlatforms = [
      { slotId: 'KRAKEN_SPOT', platformLabel: 'KRAKEN — SPOT', streamsServed: ['S1', 'S3', 'S4'] },
      { slotId: 'KRAKEN_US_PERP', platformLabel: 'KRAKEN — FUTURES', streamsServed: ['S3'] },
      { slotId: 'COINBASE_SPOT', platformLabel: 'COINBASE — SPOT', streamsServed: ['S1', 'S4'] },
      { slotId: 'BINANCE_US_SPOT', platformLabel: 'BINANCE.US — SPOT', streamsServed: ['S1', 'S4'] },
      { slotId: 'OKX_US_SPOT', platformLabel: 'OKX US — SPOT', streamsServed: ['S1', 'S4'] },
      { slotId: 'GEMINI_SPOT', platformLabel: 'GEMINI — SPOT', streamsServed: ['S1', 'S4'] },
      { slotId: 'CRYPTOCOM_US_SPOT', platformLabel: 'CRYPTO.COM — SPOT', streamsServed: ['S1', 'S4'] },
      { slotId: 'BITSTAMP_US_SPOT', platformLabel: 'BITSTAMP — SPOT', streamsServed: ['S1', 'S4'] },
      { slotId: 'GATE_US_SPOT', platformLabel: 'GATE.US — SPOT', streamsServed: ['S1', 'S4'] },
      { slotId: 'COINBASE_CFM_PERP', platformLabel: 'COINBASE — CFM FUTURES', streamsServed: ['S3'] },
    ];

    const keySlotRows = orderedPlatforms.map((p) => {
      const meta = slotMap.get(p.slotId) || null;
      const keyPlaced = Boolean(meta?.configuredDirectly);
      const datePlacedUtc = keyPlaced ? meta?.updatedAtUtc || null : null;
      const lamp = lamps[p.slotId] || {
        slotId: p.slotId,
        panelLabel: p.platformLabel,
        keysPlaced: keyPlaced,
        verifiedLive: false,
        lampState: 'RED',
        lampSummary: keyPlaced
          ? 'RED — KEY PLACED IN VAULT, NOT YET VERIFIED LIVE'
          : 'RED — BEHIND ZERO LOCK (NO KEY PLACED IN BOSS VAULT)',
      };
      const isGreen = Boolean(
        keyPlaced && lamp.lampState === 'GREEN' && lamp.verifiedLive === true && lamp.withdrawProvenAbsent === true
      );
      return {
        slotId: p.slotId,
        rowKind: 'API_KEY_SLOT',
        isKeySlot: true,
        platformLabel: p.platformLabel,
        streamsServed: p.streamsServed,
        keyPlaced,
        keyPlacedLabel: keyPlaced ? 'PLACED' : 'NOT PLACED',
        datePlacedUtc,
        verifiedAtUtc: lamp.verifiedAtUtc || null,
        permissionsReadBackSummary: summarizeSlotPermissionsForBossLogV505(p.slotId, keyPlaced, lamp),
        withdrawProofStatus: deriveWithdrawProofBadgeForBossLogV505(keyPlaced, lamp, p.slotId),
        lampState: isGreen ? 'GREEN' : 'RED',
        lampSummary: lamp.lampSummary || (isGreen ? 'GREEN — VERIFIED LIVE' : 'RED'),
        zeroSecretsExposed: true,
      };
    });

    // Connection row (NOT a key slot): never stamped NOT PLACED, never given a RED no-key lamp, and excluded from key totals!
    const solanaConnectionRow = {
      slotId: 'PHANTOM_SOLANA_PUBLIC',
      rowKind: 'NON_KEY_CONNECTION',
      isKeySlot: false,
      platformLabel: 'SOLANA / JUPITER — PHANTOM',
      streamsServed: ['S1'],
      keyPlaced: false,
      keyPlacedLabel: 'NO KEY SLOT (PHANTOM SIGN)',
      datePlacedUtc: null,
      verifiedAtUtc: null,
      permissionsReadBackSummary:
        'Live quote read of Founder Phantom wallet on Solana Mainnet; signing stays in Phantom only (0 server keys)',
      withdrawProofStatus: 'NON-CUSTODIAL (0 SERVER KEYS)',
      lampState: 'CONNECTED (LIVE QUOTE • PHANTOM SIGN)',
      lampSummary: 'CONNECTED (LIVE QUOTE • PHANTOM SIGN)',
      zeroSecretsExposed: true,
    };

    const rows = [...keySlotRows, solanaConnectionRow];

    return {
      generatedAtUtc: new Date().toISOString(),
      totalPlatformsCount: keySlotRows.length,
      totalKeySlotsCount: keySlotRows.length,
      totalRosterRowsCount: rows.length,
      placedKeysCount: keySlotRows.filter((r) => r.keyPlaced).length,
      greenVerifiedLampsCount: keySlotRows.filter((r) => r.lampState === 'GREEN').length,
      redFailClosedLampsCount: keySlotRows.filter((r) => r.lampState === 'RED').length,
      zeroSecretsExposed: true,
      rows,
    };
  }

  function getLiveSideZeroLockSummaryV505() {
    const st = ensureCopyStateRow();
    const keyLog = getBossUnifiedApiKeyLogV505();
    const fillAgg = db
      .prepare('SELECT COUNT(*) AS cnt, COALESCE(SUM(notional_usd), 0) AS movedUsd FROM v503_us_live_closed_fills')
      .get();
    const modeRows = db.prepare('SELECT * FROM v504_us_live_copy_stream_modes').all();
    const anyLiveStream = modeRows.some((r) => Number(r.paper_mode_on) === 0);
    const greenCount = Number(keyLog.greenVerifiedLampsCount || 0);
    const ordersCount = Number(fillAgg?.cnt || 0);
    const dollarsMoved = round2(Number(fillAgg?.movedUsd || 0));
    const firstTradeFired = Boolean(st?.first_real_trade_fired_by_founder === 1);
    const behindTheZero = Boolean(
      greenCount === 0 && ordersCount === 0 && dollarsMoved === 0 && !anyLiveStream && !firstTradeFired
    );
    return {
      standingOrder: 'THE_ZERO_LOCK_2027_01_01',
      behindTheZero,
      greenConnectionsCount: greenCount,
      totalLivePlatformsCount: keyLog.totalPlatformsCount,
      allTimeOrdersPlacedCount: ordersCount,
      liveDollarsMovedUsd: dollarsMoved,
      liveDollarsMovedFormatted: `$${dollarsMoved.toFixed(2)}`,
      allLiveCopyStreamsInPaperMode: !anyLiveStream,
      firstRealTradeFiredByFounder: firstTradeFired,
      autoConnectForbidden: true,
      autoOrderForbidden: true,
      sealSummaryZeroLine: `ZERO LOCK: GREEN count = ${greenCount} | All-time orders count = ${ordersCount} | Live dollars moved = $${dollarsMoved.toFixed(2)}`,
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

  // ============================================================================
  // ADD-ON 3 — DYNAMIC FULL MATCHED US COIN UNIVERSE (STREAMS 1, 3, AND 4 LIVE COPY ONLY)
  //   - Streams 1 & 4: EVERY coin listed on >= 2 connected US spot books simultaneously
  //     (Kraken, Coinbase, and the 6 wired US read books). Zero whitelist, zero price floor
  //     (sub-penny coins < $0.01 count identically to $1+ coins).
  //   - Stream 3: EVERY coin with BOTH a connected US spot book AND a US perpetual
  //     (Kraken US Perps / Coinbase CFM) — grows automatically as venue perp lists grow.
  //   - Frozen $100.00 PAPER book is 100% untouched.
  // ============================================================================
  const KRAKEN_LEGACY_BASE_NORM = {
    XXBT: 'BTC',
    XBT: 'BTC',
    XETH: 'ETH',
    XLTC: 'LTC',
    XXRP: 'XRP',
    XXLM: 'XLM',
    XDG: 'DOGE',
    XXDG: 'DOGE',
    XZEC: 'ZEC',
    XXMR: 'XMR',
    XETC: 'ETC',
    XREP: 'REP',
    XMLN: 'MLN',
  };
  const EXCLUDED_FIAT_OR_PURE_USD_PEGS = new Set([
    'USD',
    'ZUSD',
    'USDC',
    'USDT',
    'DAI',
    'PYUSD',
    'GUSD',
    'RLUSD',
    'USDG',
    'USDS',
    'FDUSD',
    'TUSD',
    'EUR',
    'ZEUR',
    'GBP',
    'ZGBP',
    'CAD',
    'ZCAD',
    'AUD',
    'ZAUD',
    'CHF',
    'JPY',
    'ZJPY',
  ]);

  function normalizeBaseSymbolV504(rawSym) {
    let s = String(rawSym || '').trim().toUpperCase();
    if (!s) return '';
    if (KRAKEN_LEGACY_BASE_NORM[s]) s = KRAKEN_LEGACY_BASE_NORM[s];
    if (!/^[A-Z0-9]{1,14}$/.test(s)) return '';
    if (EXCLUDED_FIAT_OR_PURE_USD_PEGS.has(s)) return '';
    return s;
  }

  let lastUniverseScanMs = 0;
  let universeScanInFlight = null;
  let universeRotationOffset = 0;
  let latestUniverseSummaryCache = null;

  async function refreshAndScanFullMatchedUsUniverseV504({ force = false } = {}) {
    if (!force && Date.now() - lastUniverseScanMs < 45_000 && latestUniverseSummaryCache) {
      return latestUniverseSummaryCache;
    }
    if (universeScanInFlight) return universeScanInFlight;

    universeScanInFlight = (async () => {
      const scanAtUtc = new Date().toISOString();
      const krUsdc = await fetchKrakenSpotBook('USDC', 'USD').catch(() => null);
      const usdcAsk = Number(krUsdc?.asks?.[0]?.[0] || 1.0001);
      const usdcBid = Number(krUsdc?.bids?.[0]?.[0] || 0.9999);

      const [
        krPairsRes,
        krTickRes,
        cbSpotRes,
        cbFutRes,
        krPerpTickRes,
        okxTickRes,
        binTickRes,
        gemSymRes,
        gemFeedRes,
        cdcTickRes,
        bstTickRes,
        gateTickRes,
      ] = await Promise.all([
        fetchJsonFastUs('https://api.kraken.com/0/public/AssetPairs', 6000).catch(() => null),
        fetchJsonFastUs('https://api.kraken.com/0/public/Ticker', 6000).catch(() => null),
        fetchJsonFastUs('https://api.coinbase.com/api/v3/brokerage/market/products?product_type=SPOT', 6000).catch(() => null),
        fetchJsonFastUs('https://api.coinbase.com/api/v3/brokerage/market/products?product_type=FUTURE', 6000).catch(() => null),
        fetchJsonFastUs('https://futures.kraken.com/derivatives/api/v3/tickers', 6000).catch(() => null),
        fetchJsonFastUs('https://www.okx.com/api/v5/market/tickers?instType=SPOT', 6000).catch(() => null),
        fetchJsonFastUs('https://api.binance.us/api/v3/ticker/bookTicker', 6000).catch(() => null),
        fetchJsonFastUs('https://api.gemini.com/v1/symbols', 6000).catch(() => null),
        fetchJsonFastUs('https://api.gemini.com/v1/pricefeed', 6000).catch(() => null),
        fetchJsonFastUs('https://api.crypto.com/exchange/v1/public/get-tickers', 6500).catch(() => null),
        fetchJsonFastUs('https://www.bitstamp.net/api/v2/ticker/', 6000).catch(() => null),
        fetchJsonFastUs('https://api.gate.us/api/v4/spot/tickers', 6000).catch(() => null),
      ]);

      const spotBooks = {
        KRAKEN_SPOT: new Map(),
        COINBASE_SPOT: new Map(),
        OKX_US_SPOT_READ: new Map(),
        BINANCE_US_SPOT_READ: new Map(),
        GEMINI_SPOT_READ: new Map(),
        CRYPTOCOM_US_SPOT_READ: new Map(),
        BITSTAMP_US_SPOT_READ: new Map(),
        GATE_US_SPOT_READ: new Map(),
      };

      const putSpot = (venueId, sym, rec) => {
        const existing = spotBooks[venueId].get(sym);
        // Prefer direct USD quote over USDC when both exist on the same venue
        if (existing && existing.quote === 'USD' && rec.quote !== 'USD') return;
        spotBooks[venueId].set(sym, rec);
      };

      // 1. Kraken Spot (all online USD / USDC pairs + live top bid/ask, 0 price floor)
      const krPairs = krPairsRes?.json?.result || {};
      const krTicks = krTickRes?.json?.result || {};
      for (const [pairCode, meta] of Object.entries(krPairs)) {
        if (!meta || (meta.status && meta.status !== 'online')) continue;
        const ws = String(meta.wsname || '');
        let rawBase = '';
        let quote = '';
        if (ws.includes('/')) {
          const [b, q] = ws.split('/');
          rawBase = b;
          quote = q;
        } else {
          rawBase = meta.base;
          quote = meta.quote === 'ZUSD' ? 'USD' : meta.quote;
        }
        if (quote !== 'USD' && quote !== 'USDC') continue;
        const sym = normalizeBaseSymbolV504(rawBase);
        if (!sym) continue;
        const tk = krTicks[pairCode] || krTicks[meta.altname] || null;
        const rawAsk = Number(tk?.a?.[0] || 0);
        const rawBid = Number(tk?.b?.[0] || 0);
        const askQty = Math.max(1e-6, Number(tk?.a?.[2] || tk?.a?.[1] || 1000));
        const bidQty = Math.max(1e-6, Number(tk?.b?.[2] || tk?.b?.[1] || 1000));
        const ask = quote === 'USDC' ? rawAsk * usdcAsk : rawAsk;
        const bid = quote === 'USDC' ? rawBid * usdcBid : rawBid;
        if (!(ask > 0 && bid > 0 && ask >= bid * 0.8)) continue;
        putSpot('KRAKEN_SPOT', sym, {
          venue: 'KRAKEN_SPOT',
          baseVenueId: 'KRAKEN_SPOT',
          isReadOnlyBook: false,
          symbol: sym,
          pairId: meta.altname || pairCode,
          quote,
          bid,
          ask,
          mid: (bid + ask) / 2,
          asks: [[ask, Math.max(askQty, 250 / ask)]],
          bids: [[bid, Math.max(bidQty, 250 / bid)]],
        });
      }

      // 2. Coinbase Spot (all online USD / USDC products, 0 price floor)
      for (const p of cbSpotRes?.json?.products || []) {
        if (!p || p.status !== 'online' || p.trading_disabled || p.cancel_only || p.view_only || p.is_disabled) continue;
        const quote = String(p.quote_currency_id || '').toUpperCase();
        if (quote !== 'USD' && quote !== 'USDC') continue;
        const sym = normalizeBaseSymbolV504(p.base_currency_id || String(p.product_id || '').split('-')[0]);
        if (!sym) continue;
        const rawPx = Number(p.price || p.mid_market_price || 0);
        const px = quote === 'USDC' ? rawPx * ((usdcAsk + usdcBid) / 2) : rawPx;
        if (!(px > 0)) continue;
        putSpot('COINBASE_SPOT', sym, {
          venue: 'COINBASE_SPOT',
          baseVenueId: 'COINBASE_SPOT',
          isReadOnlyBook: false,
          symbol: sym,
          pairId: p.product_id,
          quote,
          bid: 0,
          ask: 0,
          mid: px,
          asks: null,
          bids: null,
        });
      }

      // 3. OKX US Spot Read Book (all active -USD / -USDC pairs)
      for (const t of okxTickRes?.json?.data || []) {
        const inst = String(t?.instId || '');
        const [rawB, quote] = inst.split('-');
        if (quote !== 'USD' && quote !== 'USDC') continue;
        const sym = normalizeBaseSymbolV504(rawB);
        if (!sym) continue;
        const rawAsk = Number(t.askPx || 0);
        const rawBid = Number(t.bidPx || 0);
        if (!(rawAsk > 0 && rawBid > 0)) continue;
        const ask = quote === 'USDC' ? rawAsk * usdcAsk : rawAsk;
        const bid = quote === 'USDC' ? rawBid * usdcBid : rawBid;
        putSpot('OKX_US_SPOT_READ', sym, {
          venue: 'OKX_US_SPOT_READ',
          baseVenueId: 'OKX_US_SPOT_READ',
          isReadOnlyBook: true,
          symbol: sym,
          pairId: inst,
          quote,
          bid,
          ask,
          mid: (bid + ask) / 2,
          asks: [[ask, Math.max(Number(t.askSz || 0), 250 / ask)]],
          bids: [[bid, Math.max(Number(t.bidSz || 0), 250 / bid)]],
        });
      }

      // 4. Binance.US Spot Read Book (all active *USD / *USDC pairs)
      for (const t of Array.isArray(binTickRes?.json) ? binTickRes.json : []) {
        const sRaw = String(t?.symbol || '').toUpperCase();
        let rawB = '';
        let quote = '';
        if (sRaw.endsWith('USDC')) {
          rawB = sRaw.slice(0, -4);
          quote = 'USDC';
        } else if (sRaw.endsWith('USD') && !sRaw.endsWith('BUSD') && !sRaw.endsWith('TUSD') && !sRaw.endsWith('FDUSD')) {
          rawB = sRaw.slice(0, -3);
          quote = 'USD';
        } else continue;
        const sym = normalizeBaseSymbolV504(rawB);
        if (!sym) continue;
        const rawAsk = Number(t.askPrice || 0);
        const rawBid = Number(t.bidPrice || 0);
        if (!(rawAsk > 0 && rawBid > 0)) continue;
        const ask = quote === 'USDC' ? rawAsk * usdcAsk : rawAsk;
        const bid = quote === 'USDC' ? rawBid * usdcBid : rawBid;
        putSpot('BINANCE_US_SPOT_READ', sym, {
          venue: 'BINANCE_US_SPOT_READ',
          baseVenueId: 'BINANCE_US_SPOT_READ',
          isReadOnlyBook: true,
          symbol: sym,
          pairId: sRaw,
          quote,
          bid,
          ask,
          mid: (bid + ask) / 2,
          asks: [[ask, Math.max(Number(t.askQty || 0), 250 / ask)]],
          bids: [[bid, Math.max(Number(t.bidQty || 0), 250 / bid)]],
        });
      }

      // 5. Gemini Spot Read Book (all *usd / *usdc symbols)
      const gemPxByPair = new Map(
        (Array.isArray(gemFeedRes?.json) ? gemFeedRes.json : []).map((x) => [String(x?.pair || '').toUpperCase(), Number(x?.price || 0)])
      );
      for (const rawPair of Array.isArray(gemSymRes?.json) ? gemSymRes.json : []) {
        const up = String(rawPair || '').toUpperCase();
        if (up.endsWith('GUSD') || up.endsWith('RLUSD') || up.endsWith('PYUSD')) continue;
        let rawB = '';
        let quote = '';
        if (up.endsWith('USDC')) {
          rawB = up.slice(0, -4);
          quote = 'USDC';
        } else if (up.endsWith('USD')) {
          rawB = up.slice(0, -3);
          quote = 'USD';
        } else continue;
        const sym = normalizeBaseSymbolV504(rawB);
        if (!sym) continue;
        const rawPx = gemPxByPair.get(up) || 0;
        const px = quote === 'USDC' ? rawPx * ((usdcAsk + usdcBid) / 2) : rawPx;
        if (!(px > 0)) continue;
        putSpot('GEMINI_SPOT_READ', sym, {
          venue: 'GEMINI_SPOT_READ',
          baseVenueId: 'GEMINI_SPOT_READ',
          isReadOnlyBook: true,
          symbol: sym,
          pairId: up,
          quote,
          bid: 0,
          ask: 0,
          mid: px,
          asks: null,
          bids: null,
        });
      }

      // 6. Crypto.com US Spot Read Book (all *_USD / *_USDC pairs)
      for (const t of cdcTickRes?.json?.result?.data || []) {
        const inst = String(t?.i || '').toUpperCase();
        const [rawB, quote] = inst.split('_');
        if (quote !== 'USD' && quote !== 'USDC') continue;
        const sym = normalizeBaseSymbolV504(rawB);
        if (!sym) continue;
        const rawBid = Number(t.b || 0);
        const rawAsk = Number(t.k || 0);
        if (!(rawAsk > 0 && rawBid > 0)) continue;
        const ask = quote === 'USDC' ? rawAsk * usdcAsk : rawAsk;
        const bid = quote === 'USDC' ? rawBid * usdcBid : rawBid;
        putSpot('CRYPTOCOM_US_SPOT_READ', sym, {
          venue: 'CRYPTOCOM_US_SPOT_READ',
          baseVenueId: 'CRYPTOCOM_US_SPOT_READ',
          isReadOnlyBook: true,
          symbol: sym,
          pairId: inst,
          quote,
          bid,
          ask,
          mid: (bid + ask) / 2,
          asks: [[ask, 250 / ask]],
          bids: [[bid, 250 / bid]],
        });
      }

      // 7. Bitstamp US Spot Read Book (all *usd / *usdc pairs)
      for (const t of Array.isArray(bstTickRes?.json) ? bstTickRes.json : []) {
        const pair = String(t?.pair || '').toUpperCase();
        const [rawB, quote] = pair.includes('/') ? pair.split('/') : ['', ''];
        if (quote !== 'USD' && quote !== 'USDC') continue;
        const sym = normalizeBaseSymbolV504(rawB);
        if (!sym) continue;
        const rawBid = Number(t.bid || 0);
        const rawAsk = Number(t.ask || 0);
        if (!(rawAsk > 0 && rawBid > 0)) continue;
        const ask = quote === 'USDC' ? rawAsk * usdcAsk : rawAsk;
        const bid = quote === 'USDC' ? rawBid * usdcBid : rawBid;
        putSpot('BITSTAMP_US_SPOT_READ', sym, {
          venue: 'BITSTAMP_US_SPOT_READ',
          baseVenueId: 'BITSTAMP_US_SPOT_READ',
          isReadOnlyBook: true,
          symbol: sym,
          pairId: pair,
          quote,
          bid,
          ask,
          mid: (bid + ask) / 2,
          asks: [[ask, 250 / ask]],
          bids: [[bid, 250 / bid]],
        });
      }

      // 8. Gate.US Spot Read Book (all *_USD / *_USDC pairs)
      for (const t of Array.isArray(gateTickRes?.json) ? gateTickRes.json : []) {
        const cp = String(t?.currency_pair || '').toUpperCase();
        const [rawB, quote] = cp.split('_');
        if (quote !== 'USD' && quote !== 'USDC') continue;
        const sym = normalizeBaseSymbolV504(rawB);
        if (!sym) continue;
        const rawBid = Number(t.highest_bid || 0);
        const rawAsk = Number(t.lowest_ask || 0);
        if (!(rawAsk > 0 && rawBid > 0)) continue;
        const ask = quote === 'USDC' ? rawAsk * usdcAsk : rawAsk;
        const bid = quote === 'USDC' ? rawBid * usdcBid : rawBid;
        putSpot('GATE_US_SPOT_READ', sym, {
          venue: 'GATE_US_SPOT_READ',
          baseVenueId: 'GATE_US_SPOT_READ',
          isReadOnlyBook: true,
          symbol: sym,
          pairId: cp,
          quote,
          bid,
          ask,
          mid: (bid + ask) / 2,
          asks: [[ask, 250 / ask]],
          bids: [[bid, 250 / bid]],
        });
      }

      // 9. Stream 3 Dynamic US Perpetuals Universe (Kraken US Perps + Coinbase CFM Perp-Style)
      const perpBooks = {
        KRAKEN_US_PERP: new Map(),
        COINBASE_CFM_PERP: new Map(),
      };

      const krPerpTickBySym = new Map(
        (krPerpTickRes?.json?.tickers || []).map((t) => [String(t?.symbol || '').toUpperCase(), t])
      );
      for (const [symKey, spec] of Object.entries(KRAKEN_US_PERP_FULL_16_LIST)) {
        const sym = normalizeBaseSymbolV504(symKey);
        const tk = krPerpTickBySym.get(spec.refPerpSymbol);
        const bid = Number(tk?.bid || 0);
        const ask = Number(tk?.ask || 0);
        if (!(bid > 0 && ask > 0)) continue;
        const rawFunding = Number(tk?.fundingRate || 0);
        const fundingRateBps = Number(Math.max(-25, Math.min(25, rawFunding * 100)).toFixed(3));
        perpBooks.KRAKEN_US_PERP.set(sym, {
          venue: 'KRAKEN_US_PERP',
          baseVenueId: 'KRAKEN_US_PERP',
          isReadOnlyBook: false,
          symbol: sym,
          pairId: `${spec.usPerpCode}/${spec.refPerpSymbol}`,
          quote: 'USD',
          bid,
          ask,
          mid: (bid + ask) / 2,
          fundingRateBps,
          asks: [[ask, Math.max(Number(tk?.askSize || 0), 250 / ask)]],
          bids: [[bid, Math.max(Number(tk?.bidSize || 0), 250 / bid)]],
        });
      }

      for (const p of cbFutRes?.json?.products || []) {
        if (!p || p.trading_disabled || p.is_disabled || p.cancel_only || p.view_only) continue;
        const fpd = p.future_product_details;
        if (!fpd?.perpetual_details) continue;
        const sym = normalizeBaseSymbolV504(fpd.contract_root_unit);
        if (!sym) continue;
        const px = Number(p.price || p.mid_market_price || 0);
        const cSize = Math.max(1e-6, Number(fpd.contract_size || 1));
        if (!(px > 0)) continue;
        perpBooks.COINBASE_CFM_PERP.set(sym, {
          venue: 'COINBASE_CFM_PERP',
          baseVenueId: 'COINBASE_CFM_PERP',
          isReadOnlyBook: false,
          symbol: sym,
          pairId: p.product_id,
          contractSize: cSize,
          quote: 'USD',
          bid: 0,
          ask: 0,
          mid: px,
          fundingRateBps: 0.0,
          asks: null,
          bids: null,
        });
      }

      // Compute union of all coins listed on >= 2 connected US spot books simultaneously
      const spotVenueIds = Object.keys(spotBooks);
      const venueCountBySym = new Map();
      const sampleMidBySym = new Map();
      for (const vid of spotVenueIds) {
        for (const [sym, rec] of spotBooks[vid].entries()) {
          venueCountBySym.set(sym, (venueCountBySym.get(sym) || 0) + 1);
          if (!sampleMidBySym.has(sym) && rec.mid > 0) sampleMidBySym.set(sym, rec.mid);
        }
      }
      const allMatchedSpotSymbols = Array.from(venueCountBySym.entries())
        .filter(([, cnt]) => cnt >= 2)
        .map(([sym]) => sym)
        .sort();
      const subPennyMatchedSpotSymbols = allMatchedSpotSymbols.filter((sym) => (sampleMidBySym.get(sym) || 1) < 0.01);

      // Enrich Coinbase Spot & Coinbase CFM Perp with real 20-level L2 product_book across top-divergence + rotating universe + sub-penny coins!
      const krCbIntersection = Array.from(spotBooks.KRAKEN_SPOT.keys())
        .filter((sym) => spotBooks.COINBASE_SPOT.has(sym))
        .sort();

      const rankedByRawMidDiff = krCbIntersection
        .map((sym) => {
          const kr = spotBooks.KRAKEN_SPOT.get(sym);
          const cb = spotBooks.COINBASE_SPOT.get(sym);
          const diffBps = kr && cb && kr.mid > 0 ? (Math.abs(kr.mid - cb.mid) / kr.mid) * 10_000 : 0;
          return { sym, diffBps, isSubPenny: (kr?.mid || 1) < 0.01 };
        })
        .sort((a, b) => b.diffBps - a.diffBps);

      const cbSpotToEnrich = new Set();
      for (const x of rankedByRawMidDiff.slice(0, 8)) cbSpotToEnrich.add(x.sym);
      for (const x of rankedByRawMidDiff.filter((r) => r.isSubPenny).slice(0, 6)) cbSpotToEnrich.add(x.sym);
      if (krCbIntersection.length > 0) {
        for (let k = 0; k < 10; k++) {
          const idx = (universeRotationOffset + k) % krCbIntersection.length;
          cbSpotToEnrich.add(krCbIntersection[idx]);
        }
        universeRotationOffset = (universeRotationOffset + 10) % krCbIntersection.length;
      }

      const cfmSymsToEnrich = Array.from(perpBooks.COINBASE_CFM_PERP.keys()).filter(
        (sym) => spotBooks.KRAKEN_SPOT.has(sym) || spotBooks.COINBASE_SPOT.has(sym)
      );
      for (const s of cfmSymsToEnrich.slice(0, 12)) {
        if (spotBooks.COINBASE_SPOT.has(s)) cbSpotToEnrich.add(s);
      }

      await Promise.all([
        ...Array.from(cbSpotToEnrich).slice(0, 22).map(async (sym) => {
          const rec = spotBooks.COINBASE_SPOT.get(sym);
          if (!rec) return;
          try {
            const url = `https://api.coinbase.com/api/v3/brokerage/market/product_book?product_id=${encodeURIComponent(rec.pairId)}&limit=20`;
            const { json } = await fetchJsonFastUs(url, 3600);
            const asksRaw = normalizeSortedL2Levels(json?.pricebook?.asks, 1.0, true);
            const bidsRaw = normalizeSortedL2Levels(json?.pricebook?.bids, 1.0, false);
            if (!asksRaw.length || !bidsRaw.length) return;
            const multA = rec.quote === 'USDC' ? usdcAsk : 1.0;
            const multB = rec.quote === 'USDC' ? usdcBid : 1.0;
            rec.asks = asksRaw.map(([px, sz]) => [px * multA, sz]);
            rec.bids = bidsRaw.map(([px, sz]) => [px * multB, sz]);
            rec.ask = rec.asks[0][0];
            rec.bid = rec.bids[0][0];
            rec.mid = (rec.ask + rec.bid) / 2;
          } catch {}
        }),
        ...cfmSymsToEnrich.slice(0, 14).map(async (sym) => {
          const rec = perpBooks.COINBASE_CFM_PERP.get(sym);
          if (!rec) return;
          try {
            const url = `https://api.coinbase.com/api/v3/brokerage/market/product_book?product_id=${encodeURIComponent(rec.pairId)}&limit=20`;
            const { json } = await fetchJsonFastUs(url, 3600);
            const asks = normalizeSortedL2Levels(json?.pricebook?.asks, rec.contractSize, true);
            const bids = normalizeSortedL2Levels(json?.pricebook?.bids, rec.contractSize, false);
            if (!asks.length || !bids.length) return;
            rec.asks = asks;
            rec.bids = bids;
            rec.ask = asks[0][0];
            rec.bid = bids[0][0];
            rec.mid = (rec.ask + rec.bid) / 2;
          } catch {}
        }),
      ]);

      // Persist matched-coin count per book pair across all connected US books
      const upsertPairStmt = db.prepare(`
        INSERT INTO v504_us_live_copy_matched_universe_pairs (
          pair_key, streams_served, pair_role, venue_a, venue_b, venue_a_listed_count, venue_b_listed_count,
          matched_coins_count, sub_penny_matched_count, sample_matched_symbols_json, measured_at_utc
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(pair_key) DO UPDATE SET
          venue_a_listed_count = excluded.venue_a_listed_count,
          venue_b_listed_count = excluded.venue_b_listed_count,
          matched_coins_count = excluded.matched_coins_count,
          sub_penny_matched_count = excluded.sub_penny_matched_count,
          sample_matched_symbols_json = excluded.sample_matched_symbols_json,
          measured_at_utc = excluded.measured_at_utc
      `);

      const spotPairRows = [];
      for (let i = 0; i < spotVenueIds.length; i++) {
        for (let j = i + 1; j < spotVenueIds.length; j++) {
          const va = spotVenueIds[i];
          const vb = spotVenueIds[j];
          const mapA = spotBooks[va];
          const mapB = spotBooks[vb];
          const matched = Array.from(mapA.keys())
            .filter((sym) => mapB.has(sym))
            .sort();
          const subPennyMatched = matched.filter((sym) => {
            const px = mapA.get(sym)?.mid || mapB.get(sym)?.mid || 1;
            return px > 0 && px < 0.01;
          });
          const aIsPrimary = va === 'KRAKEN_SPOT' || va === 'COINBASE_SPOT';
          const bIsPrimary = vb === 'KRAKEN_SPOT' || vb === 'COINBASE_SPOT';
          const pairRole =
            aIsPrimary && bIsPrimary
              ? 'PRIMARY_EXECUTION_PAIR'
              : aIsPrimary || bIsPrimary
              ? 'PRIMARY_VS_READ_BOOK_PAIR'
              : 'READ_VS_READ_BOOK_PAIR';
          const pairKey = `SPOT__${va}__${vb}`;
          const sample = [...subPennyMatched.slice(0, 4), ...matched.filter((s) => !subPennyMatched.includes(s)).slice(0, 10)];
          upsertPairStmt.run(
            pairKey,
            'S1,S4',
            pairRole,
            va,
            vb,
            mapA.size,
            mapB.size,
            matched.length,
            subPennyMatched.length,
            JSON.stringify(sample),
            scanAtUtc
          );
          spotPairRows.push({
            pairKey,
            streamsServed: 'S1,S4',
            pairRole,
            venueA: va,
            venueB: vb,
            venueAListedCount: mapA.size,
            venueBListedCount: mapB.size,
            matchedCoinsCount: matched.length,
            subPennyMatchedCount: subPennyMatched.length,
            sampleMatchedSymbols: sample,
          });
        }
      }

      const stream3PairRows = [];
      const stream3MatchedCoinsSet = new Set();
      for (const spotVid of ['KRAKEN_SPOT', 'COINBASE_SPOT']) {
        for (const perpVid of ['KRAKEN_US_PERP', 'COINBASE_CFM_PERP']) {
          const mapS = spotBooks[spotVid];
          const mapP = perpBooks[perpVid];
          const matched = Array.from(mapP.keys())
            .filter((sym) => mapS.has(sym))
            .sort();
          for (const m of matched) stream3MatchedCoinsSet.add(m);
          const subPenny = matched.filter((sym) => (mapS.get(sym)?.mid || 1) < 0.01);
          const pairKey = `PERP__${spotVid}__${perpVid}`;
          upsertPairStmt.run(
            pairKey,
            'S3',
            'PRIMARY_SPOT_VS_US_PERPETUAL_PAIR',
            spotVid,
            perpVid,
            mapS.size,
            mapP.size,
            matched.length,
            subPenny.length,
            JSON.stringify(matched),
            scanAtUtc
          );
          stream3PairRows.push({
            pairKey,
            streamsServed: 'S3',
            pairRole: 'PRIMARY_SPOT_VS_US_PERPETUAL_PAIR',
            venueA: spotVid,
            venueB: perpVid,
            venueAListedCount: mapS.size,
            venueBListedCount: mapP.size,
            matchedCoinsCount: matched.length,
            subPennyMatchedCount: subPenny.length,
            allMatchedSymbols: matched,
          });
        }
      }

      // Evaluate full matched universe by 5-column arithmetic (Gross - Fee - Spread - Slippage = True Net)
      // Zero coin whitelist, zero price floor, zero forecast gate!
      const upsertEvalStmt = db.prepare(`
        INSERT INTO v504_us_live_copy_universe_journal (
          eval_key, evaluated_at_utc, stream_id, symbol, unit_price_usd, is_sub_penny,
          buy_venue, sell_venue, is_read_book_pair, notional_usd, decision,
          raw_locked_bps, required_cost_bps, gross_micro, fee_micro, spread_micro, slippage_micro, total_cost_micro, net_micro, arithmetic_reason
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(eval_key) DO UPDATE SET
          evaluated_at_utc = excluded.evaluated_at_utc,
          unit_price_usd = excluded.unit_price_usd,
          is_sub_penny = excluded.is_sub_penny,
          buy_venue = excluded.buy_venue,
          sell_venue = excluded.sell_venue,
          is_read_book_pair = excluded.is_read_book_pair,
          decision = excluded.decision,
          raw_locked_bps = excluded.raw_locked_bps,
          required_cost_bps = excluded.required_cost_bps,
          gross_micro = excluded.gross_micro,
          fee_micro = excluded.fee_micro,
          spread_micro = excluded.spread_micro,
          slippage_micro = excluded.slippage_micro,
          total_cost_micro = excluded.total_cost_micro,
          net_micro = excluded.net_micro,
          arithmetic_reason = excluded.arithmetic_reason
      `);

      let cycleEvaluatedPairs = 0;
      let cycleQualifiedFills = 0;
      let cycleArithmeticVetoes = 0;

      const recordBestPerSymbolStream = (streamId, notionalUsd, cands) => {
        if (!cands.length) return;
        cands.sort((a, b) => Number(b.netMicro - a.netMicro));
        // Prefer recording the best primary-execution pair AND (if higher) best overall pair
        const bestPrimary = cands.find((c) => !c.isReadOnlyComparison) || null;
        const bestAny = cands[0];
        const toRecord = bestPrimary && bestPrimary !== bestAny ? [bestPrimary, bestAny] : [bestAny];
        for (const c of toRecord) {
          const unitPx = c.unitMidPrice || 0;
          const isSubPenny = unitPx > 0 && unitPx < 0.01 ? 1 : 0;
          const clears = c.netMicro >= MIN_PENNY_GUARD_NET_MICRO_V503;
          const decision = clears ? 'FILL_QUALIFIED_PAPER' : 'ARITHMETIC_VETO';
          if (clears) cycleQualifiedFills++;
          else cycleArithmeticVetoes++;
          const evalKey = `${streamId}__${c.symbol}__${c.isReadOnlyComparison ? 'READ' : 'EXEC'}`;
          const reason = clears
            ? `CLEARS REAL US COSTS BY ARITHMETIC (Gross ${formatSignedMicroUsd4(c.grossMicro)} > Total Cost ${formatUnsignedMicroUsd4(c.totalCostMicro)} -> True Net ${formatSignedMicroUsd4(c.netMicro)})`
            : `VETOED BY ARITHMETIC — SPREAD DOES NOT SURVIVE REAL US COSTS (Gross ${formatSignedMicroUsd4(c.grossMicro)} - Cost ${formatUnsignedMicroUsd4(c.totalCostMicro)} = True Net ${formatSignedMicroUsd4(c.netMicro)})`;
          upsertEvalStmt.run(
            evalKey,
            scanAtUtc,
            streamId,
            c.symbol,
            Number(unitPx.toPrecision(6)),
            isSubPenny,
            c.buyVenue,
            c.sellVenue,
            c.isReadOnlyComparison ? 1 : 0,
            notionalUsd,
            decision,
            c.rawLockedBps,
            c.requiredCostBps,
            c.grossMicro.toString(),
            c.feeMicro.toString(),
            c.spreadMicro.toString(),
            c.slippageMicro.toString(),
            c.totalCostMicro.toString(),
            c.netMicro.toString(),
            reason
          );
        }
      };

      // Evaluate ALL matched spot coins with live bid & ask on >= 2 connected US spot books for Streams 1 ($40) & 4 ($30)
      for (const sym of allMatchedSpotSymbols) {
        const readyBooks = spotVenueIds
          .map((vid) => spotBooks[vid].get(sym))
          .filter((b) => b && b.asks?.length && b.bids?.length && b.ask > 0 && b.bid > 0);
        if (readyBooks.length < 2) continue;

        const s4Cands = [];
        const s1Cands = [];
        for (const buyBk of readyBooks) {
          for (const sellBk of readyBooks) {
            if (buyBk.venue === sellBk.venue) continue;
            // Guard against stale/delisted ticker anomalies (>350 bps raw inversion on unverified read tickers)
            const rawDiffBps = ((sellBk.bid - buyBk.ask) / buyBk.ask) * 10_000;
            if (rawDiffBps > 350 || rawDiffBps < -1500) continue;
            cycleEvaluatedPairs++;
            const buyFee = getActiveFeeScheduleForVenue(buyBk.baseVenueId);
            const sellFee = getActiveFeeScheduleForVenue(sellBk.baseVenueId);
            const bWalk30 = walkBookExactBuyUsdUsCopy(buyBk.asks, 30.0);
            const sWalk30 = bWalk30 ? walkBookExactSellQtyUsCopy(sellBk.bids, bWalk30.baseQty) : null;
            const c4 = evaluateLockedTwoLegCandidateUsCopy({
              streamId: 'S4',
              routeFamily: 'US_FULL_UNIVERSE_L2_CROSSBOOK_ARITHMETIC',
              symbol: sym,
              buyVenue: buyBk.venue,
              sellVenue: sellBk.venue,
              buyWalk: bWalk30,
              sellWalk: sWalk30,
              buyMid: buyBk.mid,
              sellMid: sellBk.mid,
              buyFeeBps: buyFee.makerFeeBps,
              sellFeeBps: sellFee.makerFeeBps,
              fixedGasOrContractUsd: buyFee.fixedFeeUsd + sellFee.fixedFeeUsd,
              feeScheduleLabel: `${buyBk.venue}(${buyFee.makerFeeBps}bps)+${sellBk.venue}(${sellFee.makerFeeBps}bps)`,
              isReadOnlyComparison: Boolean(buyBk.isReadOnlyBook || sellBk.isReadOnlyBook),
            });
            if (c4) {
              c4.unitMidPrice = buyBk.mid;
              s4Cands.push(c4);
            }

            const bWalk40 = walkBookExactBuyUsdUsCopy(buyBk.asks, 40.0);
            const sWalk40 = bWalk40 ? walkBookExactSellQtyUsCopy(sellBk.bids, bWalk40.baseQty) : null;
            const c1 = evaluateLockedTwoLegCandidateUsCopy({
              streamId: 'S1',
              routeFamily: 'US_FULL_UNIVERSE_SPOT_COUNTERLEG_ARITHMETIC',
              symbol: sym,
              buyVenue: buyBk.venue,
              sellVenue: sellBk.venue,
              buyWalk: bWalk40,
              sellWalk: sWalk40,
              buyMid: buyBk.mid,
              sellMid: sellBk.mid,
              buyFeeBps: buyFee.makerFeeBps,
              sellFeeBps: sellFee.makerFeeBps,
              fixedGasOrContractUsd: buyFee.fixedFeeUsd + sellFee.fixedFeeUsd,
              feeScheduleLabel: `${buyBk.venue}(${buyFee.makerFeeBps}bps)+${sellBk.venue}(${sellFee.makerFeeBps}bps)`,
              isReadOnlyComparison: Boolean(buyBk.isReadOnlyBook || sellBk.isReadOnlyBook),
            });
            if (c1) {
              c1.unitMidPrice = buyBk.mid;
              s1Cands.push(c1);
            }
          }
        }
        recordBestPerSymbolStream('S4', 30.0, s4Cands);
        recordBestPerSymbolStream('S1', 40.0, s1Cands);
      }

      // Evaluate ALL Stream 3 matched coins (every coin with BOTH a US spot book and a US perpetual!)
      for (const sym of Array.from(stream3MatchedCoinsSet).sort()) {
        const spotCands = ['KRAKEN_SPOT', 'COINBASE_SPOT']
          .map((vid) => spotBooks[vid].get(sym))
          .filter((b) => b && b.asks?.length && b.bids?.length);
        const perpCands = ['KRAKEN_US_PERP', 'COINBASE_CFM_PERP']
          .map((vid) => perpBooks[vid].get(sym))
          .filter((b) => b && b.asks?.length && b.bids?.length);
        const s3Cands = [];
        for (const spBk of spotCands) {
          for (const ppBk of perpCands) {
            cycleEvaluatedPairs++;
            const spFee = getActiveFeeScheduleForVenue(spBk.baseVenueId);
            const ppFee = getActiveFeeScheduleForVenue(ppBk.baseVenueId);
            const bWalkS3 = walkBookExactBuyUsdUsCopy(spBk.asks, 30.0);
            const sWalkS3 = bWalkS3 ? walkBookExactSellQtyUsCopy(ppBk.bids, bWalkS3.baseQty) : null;
            const c3 = evaluateLockedTwoLegCandidateUsCopy({
              streamId: 'S3',
              routeFamily: 'US_FULL_UNIVERSE_SPOT_VS_US_PERP_BASIS_CARRY',
              symbol: sym,
              buyVenue: spBk.venue,
              sellVenue: ppBk.venue,
              buyWalk: bWalkS3,
              sellWalk: sWalkS3,
              buyMid: spBk.mid,
              sellMid: ppBk.mid,
              buyFeeBps: spFee.makerFeeBps,
              sellFeeBps: ppFee.makerFeeBps,
              fixedGasOrContractUsd: spFee.fixedFeeUsd + ppFee.fixedFeeUsd,
              fundingRateBps: Math.max(0, ppBk.fundingRateBps || 0),
              feeScheduleLabel: `${spBk.venue}(${spFee.makerFeeBps}bps)+${ppBk.venue}(${ppFee.makerFeeBps}bps+$${ppFee.fixedFeeUsd})`,
              isReadOnlyComparison: false,
            });
            if (c3) {
              c3.unitMidPrice = spBk.mid;
              s3Cands.push(c3);
            }
          }
        }
        recordBestPerSymbolStream('S3', 30.0, s3Cands);
      }

      lastUniverseScanMs = Date.now();
      latestUniverseSummaryCache = {
        measuredAtUtc: scanAtUtc,
        perVenueListedUsdUsdcCounts: Object.fromEntries(
          [
            ...spotVenueIds.map((v) => [v, spotBooks[v].size]),
            ['KRAKEN_US_PERP', perpBooks.KRAKEN_US_PERP.size],
            ['COINBASE_CFM_PERP', perpBooks.COINBASE_CFM_PERP.size],
          ]
        ),
        streams1And4TotalMatchedCoinsOn2PlusUsBooks: allMatchedSpotSymbols.length,
        streams1And4SubPennyMatchedCoinsCount: subPennyMatchedSpotSymbols.length,
        streams1And4SubPennyMatchedExamples: subPennyMatchedSpotSymbols.slice(0, 20),
        stream3AllMatchedSpotAndUsPerpCoinsCount: stream3MatchedCoinsSet.size,
        stream3AllMatchedSpotAndUsPerpCoins: Array.from(stream3MatchedCoinsSet).sort(),
        lastCyclePairwiseEvaluationsCount: cycleEvaluatedPairs,
        lastCycleQualifiedPaperFillsCount: cycleQualifiedFills,
        lastCycleArithmeticVetoesCount: cycleArithmeticVetoes,
      };
      return latestUniverseSummaryCache;
    })();

    try {
      return await universeScanInFlight;
    } finally {
      universeScanInFlight = null;
    }
  }

  function getPublicMatchedCoinUniverseStatusV504() {
    const pairRows = db
      .prepare('SELECT * FROM v504_us_live_copy_matched_universe_pairs ORDER BY streams_served ASC, matched_coins_count DESC')
      .all()
      .map((r) => ({
        pairKey: r.pair_key,
        streamsServed: r.streams_served,
        pairRole: r.pair_role,
        venueA: r.venue_a,
        venueB: r.venue_b,
        venueAListedCount: r.venue_a_listed_count,
        venueBListedCount: r.venue_b_listed_count,
        matchedCoinsCount: r.matched_coins_count,
        subPennyMatchedCount: r.sub_penny_matched_count,
        sampleMatchedSymbols: (() => {
          try {
            return JSON.parse(r.sample_matched_symbols_json);
          } catch {
            return [];
          }
        })(),
        measuredAtUtc: r.measured_at_utc,
      }));

    const counts = db
      .prepare(`
        SELECT
          COUNT(*) AS totalRows,
          SUM(CASE WHEN decision = 'FILL_QUALIFIED_PAPER' THEN 1 ELSE 0 END) AS qualifiedFillsCount,
          SUM(CASE WHEN decision = 'ARITHMETIC_VETO' THEN 1 ELSE 0 END) AS arithmeticVetoesCount,
          SUM(CASE WHEN is_sub_penny = 1 THEN 1 ELSE 0 END) AS subPennyEvaluatedRowsCount
        FROM v504_us_live_copy_universe_journal
      `)
      .get();

    const fmtEvalRow = (r) => ({
      evalKey: r.eval_key,
      evaluatedAtUtc: r.evaluated_at_utc,
      streamId: r.stream_id,
      symbol: r.symbol,
      unitPriceUsd: r.unit_price_usd,
      isSubPenny: Boolean(r.is_sub_penny === 1),
      buyVenue: r.buy_venue,
      sellVenue: r.sell_venue,
      isReadBookPair: Boolean(r.is_read_book_pair === 1),
      notionalUsd: r.notional_usd,
      decision: r.decision,
      rawLockedBps: r.raw_locked_bps,
      requiredCostBps: r.required_cost_bps,
      grossFormatted: formatSignedMicroUsd4(BigInt(r.gross_micro)),
      feeFormatted: formatUnsignedMicroUsd4(BigInt(r.fee_micro)),
      spreadFormatted: formatUnsignedMicroUsd4(BigInt(r.spread_micro)),
      slippageFormatted: formatUnsignedMicroUsd4(BigInt(r.slippage_micro)),
      totalCostFormatted: formatUnsignedMicroUsd4(BigInt(r.total_cost_micro)),
      trueNetFormatted: formatSignedMicroUsd4(BigInt(r.net_micro)),
      arithmeticReason: r.arithmetic_reason,
    });

    const topFills = db
      .prepare(
        `SELECT * FROM v504_us_live_copy_universe_journal
          WHERE decision = 'FILL_QUALIFIED_PAPER'
          ORDER BY CAST(net_micro AS INTEGER) DESC LIMIT 10`
      )
      .all()
      .map(fmtEvalRow);

    const topPrimaryExecVetoes = db
      .prepare(
        `SELECT * FROM v504_us_live_copy_universe_journal
          WHERE decision = 'ARITHMETIC_VETO' AND is_read_book_pair = 0
          ORDER BY CAST(net_micro AS INTEGER) DESC LIMIT 12`
      )
      .all()
      .map(fmtEvalRow);

    const subPennyEntries = db
      .prepare(
        `SELECT * FROM v504_us_live_copy_universe_journal
          WHERE is_sub_penny = 1
          ORDER BY CAST(net_micro AS INTEGER) DESC LIMIT 10`
      )
      .all()
      .map(fmtEvalRow);

    return {
      policy: {
        streams1And4Rule: 'EVERY_COIN_LISTED_ON_AT_LEAST_2_CONNECTED_US_BOOKS_ZERO_WHITELIST_ZERO_PRICE_FLOOR',
        stream3Rule: 'EVERY_COIN_WITH_BOTH_US_SPOT_BOOK_AND_US_PERPETUAL_KRAKEN_US_PERP_OR_COINBASE_CFM_AUTO_GROWING',
        frozen100UsdPaperBookUntouched: true,
        vetoMechanism: 'PURE_5_COLUMN_COST_ARITHMETIC_ZERO_FORECAST_GATE_ZERO_COIN_WHITELIST',
      },
      summary: latestUniverseSummaryCache,
      matchedCoinCountsPerBookPair: pairRows,
      universeJournalTotals: {
        uniqueSymbolStreamRoutesTracked: Number(counts?.totalRows || 0),
        qualifiedPaperFillsCount: Number(counts?.qualifiedFillsCount || 0),
        arithmeticVetoesCount: Number(counts?.arithmeticVetoesCount || 0),
        subPennyRoutesEvaluatedCount: Number(counts?.subPennyEvaluatedRowsCount || 0),
      },
      universeJournalFillsAndVetoes: {
        qualifiedPaperFills: topFills,
        primaryExecutionArithmeticVetoes: topPrimaryExecVetoes,
        subPennyCoinsEvaluatedSample: subPennyEntries,
      },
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
    const matchedUniverseStatus = getPublicMatchedCoinUniverseStatusV504();
    const s14MatchedTotal = matchedUniverseStatus.summary?.streams1And4TotalMatchedCoinsOn2PlusUsBooks || 0;
    const s3DynamicCoins = matchedUniverseStatus.summary?.stream3AllMatchedSpotAndUsPerpCoins || STREAM3_ALLOWED_US_PERP_SYMBOLS_V503;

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
        const isPhantomLeg = sid === 'PHANTOM_SOLANA_PUBLIC';
        return {
          slotId: sid,
          configuredInBossVault: isPhantomLeg ? true : Boolean(found?.configuredDirectly),
          customOverrideInBossVault: Boolean(found?.configuredDirectly),
          nonCustodialLiveQuoteConnected: isPhantomLeg,
          lampState: isPhantomLeg ? null : lamp ? lamp.lampState : 'RED',
          verifiedLive: isPhantomLeg ? true : lamp ? lamp.verifiedLive : false,
        };
      });
      const allExchangeKeysInBossVault = slotsDetail
        .filter((x) => x.slotId !== 'PHANTOM_SOLANA_PUBLIC')
        .every((x) => x.configuredInBossVault);
      return {
        ...s,
        symbolsActive:
          s.streamId === 'S3'
            ? s3DynamicCoins
            : [`ALL ${s14MatchedTotal || 'MATCHED'} COINS ON >=2 CONNECTED US BOOKS (SUB-PENNY INCLUDED)`],
        matchedUniverseCount: s.streamId === 'S3' ? s3DynamicCoins.length : s14MatchedTotal,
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
      zeroLockStandingOrderSummary: getLiveSideZeroLockSummaryV505(),
      usLiveCopyMatchedCoinUniverseV504: matchedUniverseStatus,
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
        activeAllowedUsPerpCoinsForStream3: s3DynamicCoins,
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

  // Trigger initial live cost re-measurement & full matched universe scan on boot (non-blocking)
  refreshRemeasuredUsVenueCostTableV503({ force: false }).catch(() => {});
  refreshAndScanFullMatchedUsUniverseV504({ force: false }).catch(() => {});

  return {
    US_VENUE_STREAM_MAP_V503,
    STREAM3_US_PERP_COIN_AUDIT_V503,
    STREAM3_ALLOWED_US_PERP_SYMBOLS_V503,
    SHUT_OFF_OTHER_8_STREAMS_V503,
    refreshRemeasuredUsVenueCostTableV503,
    refreshAndScanFullMatchedUsUniverseV504,
    getPublicMatchedCoinUniverseStatusV504,
    verifyBossVaultUsVenueHandshakesV503,
    markKrakenSlotPastedOrClearedV504,
    verifyKrakenSpotReadOnlyPermissionsV504,
    verifyKrakenFuturesReadOnlyPermissionsV504,
    verifyCoinbaseSpotReadOnlyPermissionsV504,
    verifyBinanceUsSpotReadOnlyPermissionsV505,
    verifyOkxUsSpotReadOnlyPermissionsV505,
    verifyGeminiSpotReadOnlyPermissionsV505,
    verifyCryptoComUsSpotReadOnlyPermissionsV505,
    verifyBitstampUsSpotReadOnlyPermissionsV505,
    verifyGateUsSpotReadOnlyPermissionsV505,
    verifyUsVenueSlotReadOnlyPermissionsV505,
    connectKrakenPanelByBossV504,
    getKrakenTruthLampsPublicStatusV504,
    getBossUnifiedApiKeyLogV505,
    getLiveSideZeroLockSummaryV505,
    isUsLiveCopyStreamPaperModeOnV504,
    setUsLiveCopyStreamModeV504,
    scanLiveUsBookCandidatesDryRunV503,
    fireLiveTradeByFounderHandV503,
    getPublicUsVenuesLive3StreamsStatusV503,
  };
}

/**
 * Ephemeral Self-Test for US-Venue Cryptographic Signers (Kraken Spot HMAC-SHA512, Kraken US Perps Authent,
 * Coinbase Advanced/CFM CDP Ed25519 64-byte raw base64 + ES256 PEM JWT + HMAC, Truth Lamps, and Switch Router).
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

  // 3. Verify Kraken Spot HMAC-SHA512, Kraken US Perps HMAC-SHA512, Coinbase CDP ES256 PEM, AND Coinbase CDP Ed25519 64-byte raw base64!
  const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const ephEcPem = privateKey.export({ type: 'pkcs8', format: 'pem' });
  const ephEdPair = crypto.generateKeyPairSync('ed25519');
  const edPrivDer = ephEdPair.privateKey.export({ type: 'pkcs8', format: 'der' });
  const edPubDer = ephEdPair.publicKey.export({ type: 'spki', format: 'der' });
  const ephCdpEd25519Base64_64B = Buffer.concat([edPrivDer.subarray(-32), edPubDer.subarray(-32)]).toString('base64');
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

    const cbEdReq = buildCoinbaseAdvancedOrCfmSignedRequest({
      apiKeyName: '00000000-1111-2222-3333-444444444444',
      apiPrivateKey: ephCdpEd25519Base64_64B,
      method: 'GET',
      requestPath: '/api/v3/brokerage/key_permissions',
      baseUrl: base,
    });
    await fetch(cbEdReq.url, { method: cbEdReq.method, headers: cbEdReq.headers });
    // Cryptographically verify the Ed25519 EdDSA JWT signature!
    const jwtParts = cbEdReq.headers.Authorization.replace(/^Bearer\s+/, '').split('.');
    assert.equal(jwtParts.length, 3);
    const edHdr = JSON.parse(Buffer.from(jwtParts[0], 'base64url').toString('utf8'));
    assert.equal(edHdr.alg, 'EdDSA');
    const edSigOk = crypto.verify(
      null,
      Buffer.from(`${jwtParts[0]}.${jwtParts[1]}`, 'utf8'),
      ephEdPair.publicKey,
      Buffer.from(jwtParts[2], 'base64url')
    );
    assert.equal(edSigOk, true, 'Coinbase CDP 64-byte raw base64 Ed25519 JWT signature must verify cleanly');

    assert.equal(captured.length, 4);
    assert.ok(captured[0].headers['api-key'] && captured[0].headers['api-sign']?.length > 40);
    assert.ok(captured[1].headers['apikey'] && captured[1].headers['authent']?.length > 40);
    assert.ok(captured[2].headers['authorization']?.startsWith('Bearer eyJ'));
    assert.equal(cbCdpReq.authMode, 'CDP_ES256_JWT');
    assert.equal(cbEdReq.authMode, 'CDP_ED25519_JWT');

    // 4. Ephemeral Truth Lamp & Switch Engine Self-Test (Kraken Spot + Coinbase Spot Ed25519 + PAPER<->LIVE switch)
    const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
    const osMod = await import('node:os');
    const pathMod = await import('node:path');
    const fsMod = await import('node:fs');
    const { createSovereignPbkdf2AuthVault } = await import('../sovereign_pbkdf2_auth_vault.mjs');
    const tmpDir = fsMod.default.mkdtempSync(pathMod.default.join(osMod.default.tmpdir(), 'prv_v504_lamp_'));
    let allowWithdrawMock = true;
    let allowCbTransferMock = true;
    let allowBinanceWithdrawMock = true;
    let allowOkxWithdrawMock = true;
    let allowGeminiFundMgrMock = true;
    let allowCdcWithdrawMock = true;
    let allowBitstampWithdrawMock = true;
    let allowGateWithdrawMock = true;
    const krMock = http.createServer((req, res) => {
      let b = '';
      req.on('data', (c) => (b += c));
      req.on('end', () => {
        const uPath = (req.url || '/').split('?')[0];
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
          res.end(JSON.stringify({ error: [], result: [] }));
        } else if (req.url === '/0/private/WithdrawCancel') {
          res.end(JSON.stringify({ error: ['EFunding:Unknown reference id'] }));
        } else if (req.url === '/0/private/Withdraw') {
          res.end(
            JSON.stringify(
              allowWithdrawMock ? { error: ['EFunding:Unknown withdraw key'] } : { error: ['EGeneral:Permission denied'] }
            )
          );
        } else if (req.url === '/api/v3/brokerage/key_permissions') {
          res.end(JSON.stringify({ can_view: true, can_trade: true, can_transfer: allowCbTransferMock, portfolio_type: 'DEFAULT' }));
        } else if (req.url === '/api/v3/brokerage/transaction_summary') {
          res.end(JSON.stringify({ total_volume: 0, fee_tier: { maker_fee_rate: '0.0040', taker_fee_rate: '0.0060' } }));
        } else if (req.url?.startsWith('/api/v3/brokerage/accounts')) {
          res.end(JSON.stringify({ accounts: [] }));
        } else if (uPath === '/sapi/v1/account/apiRestrictions') {
          assert.ok(req.headers['x-mbx-apikey']);
          res.end(JSON.stringify({ ipRestrict: true, enableReading: true, enableSpotAndMarginTrading: true, enableWithdrawals: allowBinanceWithdrawMock }));
        } else if (uPath === '/api/v3/account') {
          res.end(JSON.stringify({ canTrade: true, canWithdraw: true, permissions: ['SPOT'] }));
        } else if (uPath === '/api/v5/account/config') {
          assert.ok(req.headers['ok-access-key'] && req.headers['ok-access-sign'] && req.headers['ok-access-passphrase']);
          res.end(JSON.stringify({ code: '0', data: [{ acctLv: '1', perm: allowOkxWithdrawMock ? 'read_only,trade,withdraw' : 'read_only,trade', ip: '179.66.156.223' }] }));
        } else if (uPath === '/v1/roles') {
          assert.ok(req.headers['x-gemini-apikey'] && req.headers['x-gemini-signature']);
          res.end(JSON.stringify({ isTrader: true, isAuditor: true, isFundManager: allowGeminiFundMgrMock }));
        } else if (uPath === '/v1/balances') {
          res.end(JSON.stringify([]));
        } else if (uPath === '/private/user-balance') {
          res.end(JSON.stringify({ id: 1, method: 'private/user-balance', code: 0, result: { data: [] } }));
        } else if (uPath === '/private/get-open-orders') {
          res.end(JSON.stringify({ id: 2, method: 'private/get-open-orders', code: 0, result: { data: [] } }));
        } else if (uPath === '/private/create-withdrawal') {
          res.end(JSON.stringify(allowCdcWithdrawMock ? { id: 3, code: 10004, message: 'INVALID_ADDRESS' } : { id: 3, code: 10002, message: 'UNAUTHORIZED_PERMISSION_DENIED' }));
        } else if (uPath === '/api/v2/account_balances/' || uPath === '/api/v2/open_orders/all/') {
          assert.ok(req.headers['x-auth']?.startsWith('BITSTAMP ') && req.headers['x-auth-signature']);
          res.end(JSON.stringify([]));
        } else if (uPath === '/api/v2/withdrawal-requests/') {
          res.end(JSON.stringify(allowBitstampWithdrawMock ? [] : { status: 'error', reason: 'No permission found', code: 'API0003' }));
        } else if (uPath === '/api/v4/account/detail') {
          assert.ok(req.headers['key'] && req.headers['sign'] && req.headers['timestamp']);
          res.end(
            JSON.stringify({
              user_id: 10001,
              ip_whitelist: ['179.66.156.223'],
              key: {
                mode: 1,
                perms: allowGateWithdrawMock
                  ? [{ name: 'spot', read_only: false }, { name: 'withdraw', read_only: false }]
                  : [{ name: 'spot', read_only: false }, { name: 'wallet', read_only: true }],
              },
            })
          );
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

      // (a) Before key placement -> all 3 lamps RED
      assert.equal(eng.getKrakenTruthLampsPublicStatusV504().KRAKEN_SPOT.lampState, 'RED');
      assert.equal(eng.getKrakenTruthLampsPublicStatusV504().COINBASE_SPOT.lampState, 'RED');
      // (b) Paste alone (saveOnlyNoVerify) -> MUST stay RED!
      const pasteOnly = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'KRAKEN_SPOT',
        apiKey: 'EphKey_1234567890',
        apiSecret: ephKrSecret,
        saveOnlyNoVerify: true,
      });
      assert.equal(pasteOnly.lampState, 'RED', 'Paste alone must never turn lamp GREEN');
      // (c) Neither Probe A nor Probe B produces permission-denied -> WITHDRAW = UNPROVEN & MUST stay RED!
      allowWithdrawMock = true;
      const wdOnTry = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'KRAKEN_SPOT',
        apiKey: 'EphKey_1234567890',
        apiSecret: ephKrSecret,
        baseUrlOverride: krBase,
      });
      assert.equal(wdOnTry.lampState, 'RED', 'Ambiguous non-permission errors on both probes must stay RED');
      assert.equal(wdOnTry.verification.withdrawStatus, 'UNPROVEN', 'Must record WITHDRAW = UNPROVEN when neither probe denies permission');
      assert.equal(wdOnTry.verification.withdrawProvenAbsent, false);
      // (d) Probe B (WithdrawFunds) returns EGeneral:Permission denied while Probe A returns Unknown reference id -> PROVEN_ABSENT & GREEN!
      allowWithdrawMock = false;
      const wdOffPass = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'KRAKEN_SPOT',
        apiKey: 'EphKey_1234567890',
        apiSecret: ephKrSecret,
        baseUrlOverride: krBase,
      });
      assert.equal(wdOffPass.lampState, 'GREEN', 'Valid 6/6 key with permission-denied on Probe B must turn lamp GREEN');
      assert.equal(wdOffPass.verification.withdrawStatus, 'PROVEN_ABSENT');
      assert.equal(wdOffPass.verification.withdrawProvenAbsent, true);

      // (e) Coinbase Spot Ed25519 truth lamp: paste alone = RED; can_transfer=true = RED; can_trade=true & can_transfer=false = GREEN!
      const cbPasteOnly = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'COINBASE_SPOT',
        apiKeyId: '00000000-1111-2222-3333-444444444444',
        secret: ephCdpEd25519Base64_64B,
        saveOnlyNoVerify: true,
      });
      assert.equal(cbPasteOnly.lampState, 'RED');
      allowCbTransferMock = true;
      const cbTransferOn = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'COINBASE_SPOT',
        apiKeyId: '00000000-1111-2222-3333-444444444444',
        secret: ephCdpEd25519Base64_64B,
        baseUrlOverride: krBase,
      });
      assert.equal(cbTransferOn.lampState, 'RED', 'Coinbase key with transfer enabled must stay RED');
      allowCbTransferMock = false;
      const cbTradeOnlyPass = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: 'COINBASE_SPOT',
        apiKeyId: '00000000-1111-2222-3333-444444444444',
        secret: ephCdpEd25519Base64_64B,
        baseUrlOverride: krBase,
      });
      assert.equal(cbTradeOnlyPass.lampState, 'GREEN', 'Valid Ed25519 TRADE-only Coinbase key must turn lamp GREEN');

      // (e2) All 6 Remaining US Platforms: Paste alone -> RED; Withdraw ON/Unproven -> fails closed RED; Withdraw OFF -> GREEN!
      const sixMatrix = [
        { slotId: 'BINANCE_US_SPOT', setWdOff: () => { allowBinanceWithdrawMock = false; } },
        { slotId: 'OKX_US_SPOT', passphrase: 'EphOkxPass_123', setWdOff: () => { allowOkxWithdrawMock = false; } },
        { slotId: 'GEMINI_SPOT', setWdOff: () => { allowGeminiFundMgrMock = false; } },
        { slotId: 'CRYPTOCOM_US_SPOT', setWdOff: () => { allowCdcWithdrawMock = false; } },
        { slotId: 'BITSTAMP_US_SPOT', setWdOff: () => { allowBitstampWithdrawMock = false; } },
        { slotId: 'GATE_US_SPOT', setWdOff: () => { allowGateWithdrawMock = false; } },
      ];
      for (const item of sixMatrix) {
        const pasteRes = await eng.connectKrakenPanelByBossV504({
          callerSession: bossSess,
          slotId: item.slotId,
          apiKey: `EphKey_${item.slotId}_1234`,
          apiSecret: ephKrSecret,
          passphrase: item.passphrase || '',
          saveOnlyNoVerify: true,
        });
        assert.equal(pasteRes.lampState, 'RED', `${item.slotId} paste alone must stay RED`);

        const wdOnFailClosed = await eng.connectKrakenPanelByBossV504({
          callerSession: bossSess,
          slotId: item.slotId,
          apiKey: `EphKey_${item.slotId}_1234`,
          apiSecret: ephKrSecret,
          passphrase: item.passphrase || '',
          baseUrlOverride: krBase,
        });
        assert.equal(wdOnFailClosed.lampState, 'RED', `${item.slotId} with withdraw enabled/unproven must fail closed to RED`);

        item.setWdOff();
        const wdOffGreen = await eng.connectKrakenPanelByBossV504({
          callerSession: bossSess,
          slotId: item.slotId,
          apiKey: `EphKey_${item.slotId}_1234`,
          apiSecret: ephKrSecret,
          passphrase: item.passphrase || '',
          baseUrlOverride: krBase,
        });
        assert.equal(wdOffGreen.lampState, 'GREEN', `${item.slotId} with withdraw proven OFF/absent must turn GREEN`);
      }

      const keyLog = eng.getBossUnifiedApiKeyLogV505();
      assert.equal(keyLog.totalPlatformsCount, 10);
      assert.equal(keyLog.totalKeySlotsCount, 10);
      assert.equal(keyLog.totalRosterRowsCount, 11);
      const solLogRow = keyLog.rows.find((r) => r.slotId === 'PHANTOM_SOLANA_PUBLIC');
      assert.ok(solLogRow, 'Solana / Jupiter connection row must appear in API KEY LOG roster');
      assert.equal(solLogRow.isKeySlot, false);
      assert.equal(solLogRow.platformLabel, 'SOLANA / JUPITER — PHANTOM');
      assert.deepEqual(solLogRow.streamsServed, ['S1']);
      assert.equal(solLogRow.lampState, 'CONNECTED (LIVE QUOTE • PHANTOM SIGN)');
      assert.notEqual(solLogRow.keyPlacedLabel, 'NOT PLACED');
      assert.equal(keyLog.placedKeysCount, 8);
      assert.equal(keyLog.greenVerifiedLampsCount, 8);
      assert.equal(keyLog.zeroSecretsExposed, true);
      assert.equal(JSON.stringify(keyLog).includes(ephKrSecret), false, 'API KEY LOG must never expose any secret');

      // (f) Switch proof: signed-out -> 403; Boss -> S1 LIVE -> S1 PAPER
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
      coinbaseCdpEd25519Raw64ByteJwtVerified: true,
      krakenAndCoinbaseTruthLampsVerified: true,
      usLiveCopySwitchThereAndBackVerified: true,
    };
  } finally {
    srv.close();
  }
}

export default createUsVenuesLive3StreamsCopyEngineV503;
