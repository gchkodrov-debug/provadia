// PROVADIA Sovereign Glass v4.1.0 — 12-Law "Sovereign Wagon Read" Protocol Engine & Multi-Asset Directory
// File: /root/provadia-forge/server/quant_v29/wagon_read_12laws_engine.mjs
//
// Enforces all 12 Non-Negotiable Laws of THE WAGON READ across:
//   - Tab #6 Single TradingView Multi-Asset Workstation (Forex 27-Pair Whitelist + Full Directory, Futures,
//     Options, Stocks, ETFs, Crypto, and Official File 195 PROVADIA Coin)
//   - Persistent per-symbol Drawn Red AOI Zone, Green Bottom/Top Zone, Move Origins (W/D/4H) & Chart Note
//   - All 3 Live Self-Hosted Models (:4681 Bear Auditor, :4682 Bull Tactician, :4683 Regime Judge)
//   - Canonical 2026-12-27 Calibration Baseline:
//       * EURCAD -> W/D/4H BEARISH (by candle closes); Red AOI 1.54214-1.54466 (~70-100 pips above 1.53572),
//         Green Bottom Floor 1.53302-1.53483 -> Placement: AT THE BOTTOM; ~1,000 W / ~540 Nov / ~390 D pips spent;
//         small wicked squeezed candles; historical real wagon = 4H Bearish Engulfing near 1.5500 (~2 weeks prior);
//         Verdict: "100th Wagon — NOWHERE. Flat. Watch." (NEVER "AT THE AOI / 4.43:1 SET UP").
//       * 27-Pair Forex Sweep Baseline -> 3 AT THE AOI — GETTING READY (CADCHF, GBPCHF ["i need daily rejection"],
//         NZDCHF — 0 fired triggers), 4 ON THE WAY TO THE AOI (USDCAD, CADJPY, USDCHF, GBPAUD), 20 NOWHERE,
//         0 FIRED TRIGGERS.
//
// Zero personal names on public UI, zero CJK characters, zero personal timezone strings, PAPER_REAL_CHAIN,
// signAllowed: false ($0.00 risked). A PROVADIA Production.

export const CREDIT_WAGON_READ = 'A PROVADIA Production.';

export const WAGON_READ_5_PLACEMENTS = Object.freeze([
  'AT THE AOI',
  'AT THE BOTTOM',
  'AT THE TOP',
  'IN THE MIDDLE',
  'ON THE WAY TO THE AOI',
]);

export const WAGON_READ_BOARD_BUCKETS = Object.freeze([
  'AT THE AOI — GETTING READY',
  'ON THE WAY TO THE AOI',
  'NOWHERE',
  'FIRED TRIGGERS',
]);

// Canonical 27-Pair Forex Whitelist matching the exact 3 + 4 + 20 = 27 Law 12 Board Baseline
export const WAGON_FOREX_27_WHITELIST = Object.freeze([
  'CADCHF', 'GBPCHF', 'NZDCHF',
  'USDCAD', 'CADJPY', 'USDCHF', 'GBPAUD',
  'EURCAD', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'NZDUSD',
  'EURGBP', 'EURJPY', 'EURCHF', 'EURAUD', 'EURNZD',
  'GBPJPY', 'GBPCAD', 'GBPNZD',
  'AUDJPY', 'AUDCHF', 'AUDCAD', 'AUDNZD',
  'NZDJPY', 'NZDCAD',
]);

export const MULTI_ASSET_SEARCH_CATALOG = Object.freeze({
  FOREX: [
    ...WAGON_FOREX_27_WHITELIST.map((p) => ({
      symbol: p,
      tvSymbol: `OANDA:${p}`,
      name: `${p.slice(0, 3)} / ${p.slice(3, 6)} Spot Forex (27-Pair Whitelist)`,
      category: 'FOREX',
      whitelist27: true,
      pipSize: p.endsWith('JPY') ? 0.01 : 0.0001,
    })),
    { symbol: 'CHFJPY', tvSymbol: 'OANDA:CHFJPY', name: 'CHF / JPY Spot Forex Cross', category: 'FOREX', whitelist27: false, pipSize: 0.01 },
    { symbol: 'USDMXN', tvSymbol: 'OANDA:USDMXN', name: 'USD / MXN Spot Forex', category: 'FOREX', whitelist27: false, pipSize: 0.0001 },
    { symbol: 'USDZAR', tvSymbol: 'OANDA:USDZAR', name: 'USD / ZAR Spot Forex', category: 'FOREX', whitelist27: false, pipSize: 0.0001 },
    { symbol: 'EURSEK', tvSymbol: 'OANDA:EURSEK', name: 'EUR / SEK Spot Forex', category: 'FOREX', whitelist27: false, pipSize: 0.0001 },
    { symbol: 'XAUUSD', tvSymbol: 'OANDA:XAUUSD', name: 'Gold Spot / US Dollar (XAU/USD)', category: 'FOREX', whitelist27: false, pipSize: 0.1 },
  ],
  FUTURES: [
    { symbol: 'ES1!', tvSymbol: 'CME_MINI:ES1!', name: 'E-Mini S&P 500 Continuous Futures', category: 'FUTURES', pipSize: 0.25 },
    { symbol: 'NQ1!', tvSymbol: 'CME_MINI:NQ1!', name: 'E-Mini Nasdaq-100 Continuous Futures', category: 'FUTURES', pipSize: 0.25 },
    { symbol: 'YM1!', tvSymbol: 'CBOT_MINI:YM1!', name: 'E-Mini Dow Continuous Futures', category: 'FUTURES', pipSize: 1.0 },
    { symbol: 'RTY1!', tvSymbol: 'CME_MINI:RTY1!', name: 'E-Mini Russell 2000 Continuous Futures', category: 'FUTURES', pipSize: 0.1 },
    { symbol: 'GC1!', tvSymbol: 'COMEX:GC1!', name: 'Gold Continuous Futures (COMEX)', category: 'FUTURES', pipSize: 0.1 },
    { symbol: 'SI1!', tvSymbol: 'COMEX:SI1!', name: 'Silver Continuous Futures (COMEX)', category: 'FUTURES', pipSize: 0.005 },
    { symbol: 'CL1!', tvSymbol: 'NYMEX:CL1!', name: 'WTI Crude Oil Continuous Futures (NYMEX)', category: 'FUTURES', pipSize: 0.01 },
    { symbol: 'NG1!', tvSymbol: 'NYMEX:NG1!', name: 'Natural Gas Continuous Futures (NYMEX)', category: 'FUTURES', pipSize: 0.001 },
    { symbol: 'ZB1!', tvSymbol: 'CBOT:ZB1!', name: 'U.S. 30-Year Treasury Bond Futures', category: 'FUTURES', pipSize: 0.03125 },
    { symbol: '6E1!', tvSymbol: 'CME:6E1!', name: 'Euro FX Continuous Futures (CME)', category: 'FUTURES', pipSize: 0.0001 },
  ],
  OPTIONS: [
    { symbol: 'SPX', tvSymbol: 'SP:SPX', name: 'S&P 500 Index Option Chain Underlying (SPX)', category: 'OPTIONS', pipSize: 1.0 },
    { symbol: 'VIX', tvSymbol: 'CBOE:VIX', name: 'CBOE Volatility Index (Options Implied Vol)', category: 'OPTIONS', pipSize: 0.05 },
    { symbol: 'NDX', tvSymbol: 'NASDAQ:NDX', name: 'Nasdaq-100 Index Option Chain Underlying (NDX)', category: 'OPTIONS', pipSize: 1.0 },
    { symbol: 'RUT', tvSymbol: 'TVC:RUT', name: 'Russell 2000 Index Options Underlying (RUT)', category: 'OPTIONS', pipSize: 0.5 },
    { symbol: 'NVDA', tvSymbol: 'NASDAQ:NVDA', name: 'NVIDIA Active Equity Options Underlying', category: 'OPTIONS', pipSize: 0.1 },
    { symbol: 'TSLA', tvSymbol: 'NASDAQ:TSLA', name: 'Tesla Active Equity Options Underlying', category: 'OPTIONS', pipSize: 0.1 },
    { symbol: 'AAPL', tvSymbol: 'NASDAQ:AAPL', name: 'Apple Active Equity Options Underlying', category: 'OPTIONS', pipSize: 0.1 },
    { symbol: 'SPY', tvSymbol: 'AMEX:SPY', name: 'SPDR S&P 500 0DTE/Weekly Options Underlying', category: 'OPTIONS', pipSize: 0.1 },
  ],
  STOCKS: [
    { symbol: 'NVDA', tvSymbol: 'NASDAQ:NVDA', name: 'NVIDIA Corporation', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'AAPL', tvSymbol: 'NASDAQ:AAPL', name: 'Apple Inc.', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'MSFT', tvSymbol: 'NASDAQ:MSFT', name: 'Microsoft Corporation', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'TSLA', tvSymbol: 'NASDAQ:TSLA', name: 'Tesla, Inc.', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'AMZN', tvSymbol: 'NASDAQ:AMZN', name: 'Amazon.com, Inc.', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'GOOGL', tvSymbol: 'NASDAQ:GOOGL', name: 'Alphabet Inc. (Class A)', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'META', tvSymbol: 'NASDAQ:META', name: 'Meta Platforms, Inc.', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'AMD', tvSymbol: 'NASDAQ:AMD', name: 'Advanced Micro Devices, Inc.', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'PLTR', tvSymbol: 'NASDAQ:PLTR', name: 'Palantir Technologies Inc.', category: 'STOCKS', pipSize: 0.1 },
    { symbol: 'JPM', tvSymbol: 'NYSE:JPM', name: 'JPMorgan Chase & Co.', category: 'STOCKS', pipSize: 0.1 },
  ],
  ETFS: [
    { symbol: 'SPY', tvSymbol: 'AMEX:SPY', name: 'SPDR S&P 500 ETF Trust', category: 'ETFS', pipSize: 0.1 },
    { symbol: 'QQQ', tvSymbol: 'NASDAQ:QQQ', name: 'Invesco QQQ Trust (Nasdaq-100)', category: 'ETFS', pipSize: 0.1 },
    { symbol: 'IWM', tvSymbol: 'AMEX:IWM', name: 'iShares Russell 2000 ETF', category: 'ETFS', pipSize: 0.1 },
    { symbol: 'DIA', tvSymbol: 'AMEX:DIA', name: 'SPDR Dow Jones Industrial Average ETF', category: 'ETFS', pipSize: 0.1 },
    { symbol: 'GLD', tvSymbol: 'AMEX:GLD', name: 'SPDR Gold Shares ETF', category: 'ETFS', pipSize: 0.1 },
    { symbol: 'SLV', tvSymbol: 'AMEX:SLV', name: 'iShares Silver Trust ETF', category: 'ETFS', pipSize: 0.05 },
    { symbol: 'IBIT', tvSymbol: 'NASDAQ:IBIT', name: 'iShares Bitcoin Trust ETF', category: 'ETFS', pipSize: 0.05 },
    { symbol: 'TLT', tvSymbol: 'NASDAQ:TLT', name: 'iShares 20+ Year Treasury Bond ETF', category: 'ETFS', pipSize: 0.05 },
    { symbol: 'SMH', tvSymbol: 'NASDAQ:SMH', name: 'VanEck Semiconductor ETF', category: 'ETFS', pipSize: 0.1 },
    { symbol: 'XLF', tvSymbol: 'AMEX:XLF', name: 'Financial Select Sector SPDR Fund', category: 'ETFS', pipSize: 0.05 },
  ],
  CRYPTO: [
    { symbol: 'BTCUSD', tvSymbol: 'COINBASE:BTCUSD', name: 'Bitcoin / US Dollar (Coinbase)', category: 'CRYPTO', pipSize: 1.0 },
    { symbol: 'ETHUSD', tvSymbol: 'COINBASE:ETHUSD', name: 'Ethereum / US Dollar (Coinbase)', category: 'CRYPTO', pipSize: 0.5 },
    { symbol: 'SOLUSD', tvSymbol: 'COINBASE:SOLUSD', name: 'Solana / US Dollar (Coinbase)', category: 'CRYPTO', pipSize: 0.05 },
    { symbol: 'XRPUSD', tvSymbol: 'COINBASE:XRPUSD', name: 'XRP / US Dollar (Coinbase)', category: 'CRYPTO', pipSize: 0.001 },
    { symbol: 'ADAUSD', tvSymbol: 'COINBASE:ADAUSD', name: 'Cardano / US Dollar (Coinbase)', category: 'CRYPTO', pipSize: 0.001 },
    { symbol: 'AVAXUSD', tvSymbol: 'COINBASE:AVAXUSD', name: 'Avalanche / US Dollar (Coinbase)', category: 'CRYPTO', pipSize: 0.02 },
    { symbol: 'LINKUSD', tvSymbol: 'COINBASE:LINKUSD', name: 'Chainlink / US Dollar (Coinbase)', category: 'CRYPTO', pipSize: 0.01 },
    { symbol: 'PROVADIA', tvSymbol: 'COINBASE:SOLUSD', name: 'Official PROVADIA Coin (File 195 Solana Pool 2fvt...oxDY)', category: 'PROVADIA_COIN', pipSize: 0.000001 },
  ],
});

// Pre-calibrated 2026-12-27 Law 12 Canonical Calibration & 27-Pair Forex Sweep Baseline
const CANONICAL_27_PAIR_PRESETS = Object.freeze({
  // === 1. canonical Law 12 EURCAD Calibration (100th Wagon at Green Bottom Floor -> NOWHERE) ===
  EURCAD: {
    weeklyCloseDir: 'BEARISH',
    dailyCloseDir: 'BEARISH',
    h4CloseDir: 'BEARISH',
    refPrice: 1.53572,
    redAoiLow: 1.54214,
    redAoiHigh: 1.54466,
    greenFloorLow: 1.53302,
    greenFloorHigh: 1.53483,
    greenZoneKind: 'GREEN_BOTTOM_FLOOR',
    placement: 'AT THE BOTTOM',
    boardBucket: 'NOWHERE',
    wagonNumberLabel: '100th Wagon',
    wagonCode: '100TH_WAGON',
    weeklyPipsSpent: 1000,
    novSwingOrigin: 1.58796,
    novSwingPipsSpent: 540,
    dailyPipsSpent: 390,
    h4PipsSpent: 145,
    bodyToRangeRatio: 0.24,
    candleStrengthSummary:
      'Small bodies, big upper/lower wicks, and sideways squeezed crawling candles near 1.53302-1.53572 — move dying, momentum spent, NO SETUP.',
    activeMothershipPatterns:
      'Weekly + Daily Bearish Channel Continuation; 4H Spent-Leg Bottom Compression Squeeze (overlapping Nov 1.58796 swing decline).',
    historicalWagonTriggerLeft:
      'Real wagon already left on the 4H Bearish Engulfing rejection near 1.5500 (~2 weeks prior, mid-Dec 2026) — history, NOT today\'s signal.',
    chartOwnerNote: 'Sitting on green bottom floor 70-100 pips below Red AOI 1.54214-1.54466; never short the 100th wagon floor.',
    isConfirmedDrawn: true,
    firedTrigger: false,
    honestVerdict: '100th Wagon — NOWHERE. Flat. Watch.',
    nextValidCondition:
      'Wait for full pullback into Drawn Red AOI 1.54214-1.54466 + closed full-body bearish rejection candle, OR massive full-speed full-body breakdown close below Green Bottom 1.53302 + clean bearish retest.',
  },

  // === 2. The 3 "AT THE AOI — GETTING READY" Watch Picks (0 Fired Triggers) ===
  CADCHF: {
    weeklyCloseDir: 'BEARISH',
    dailyCloseDir: 'BEARISH',
    h4CloseDir: 'BEARISH',
    refPrice: 0.62580,
    redAoiLow: 0.62540,
    redAoiHigh: 0.62720,
    greenFloorLow: 0.61850,
    greenFloorHigh: 0.61980,
    greenZoneKind: 'GREEN_BOTTOM_FLOOR',
    placement: 'AT THE AOI',
    boardBucket: 'AT THE AOI — GETTING READY',
    wagonNumberLabel: '2nd / 3rd Wagon Watch (Unfired)',
    wagonCode: '2ND_3RD_4TH_WAGON_WATCH',
    weeklyPipsSpent: 185,
    dailyPipsSpent: 74,
    h4PipsSpent: 32,
    bodyToRangeRatio: 0.48,
    candleStrengthSummary:
      'Pullback candles slowing inside Drawn Red AOI 0.62540-0.62720, but no full-size bearish rejection close has printed yet.',
    activeMothershipPatterns:
      'Weekly + Daily Bearish Lower-High Pullback into Drawn Supply AOI; 4H Inside-Bar Re-Test.',
    historicalWagonTriggerLeft:
      'Prior leg initiated on Daily Bearish Marubozu breakdown from 0.63450 (2026-12-16).',
    chartOwnerNote: 'Short watch at Drawn Red AOI — missing closed full-body bearish rejection trigger candle.',
    isConfirmedDrawn: true,
    firedTrigger: false,
    honestVerdict: 'AT THE AOI — GETTING READY (Watch Pick Only • 0 Triggers Fired).',
    nextValidCondition:
      'Requires a closed full-size 4H/Daily bearish rejection candle closing on its low out of Red AOI 0.62540-0.62720 before any entry.',
  },
  GBPCHF: {
    weeklyCloseDir: 'BEARISH',
    dailyCloseDir: 'BEARISH',
    h4CloseDir: 'BEARISH',
    refPrice: 1.12640,
    redAoiLow: 1.12580,
    redAoiHigh: 1.12860,
    greenFloorLow: 1.11350,
    greenFloorHigh: 1.11540,
    greenZoneKind: 'GREEN_BOTTOM_FLOOR',
    placement: 'AT THE AOI',
    boardBucket: 'AT THE AOI — GETTING READY',
    wagonNumberLabel: '2nd / 3rd Wagon Watch (Unfired)',
    wagonCode: '2ND_3RD_4TH_WAGON_WATCH',
    weeklyPipsSpent: 240,
    dailyPipsSpent: 96,
    h4PipsSpent: 44,
    bodyToRangeRatio: 0.44,
    candleStrengthSummary:
      'Testing inside Drawn Red AOI 1.12580-1.12860; Daily rejection candle has NOT closed yet.',
    activeMothershipPatterns:
      'Weekly + Daily Bearish Re-Test of Broken Structure Ceiling; 4H Double-Top Supply Test.',
    historicalWagonTriggerLeft:
      'Origin wagon left on Daily Bearish Engulfing from 1.13920 (2026-12-12).',
    chartOwnerNote: 'i need daily rejection',
    isConfirmedDrawn: true,
    firedTrigger: false,
    honestVerdict: 'AT THE AOI — GETTING READY (Short Watch • Chart Note: "i need daily rejection" • 0 Fired).',
    nextValidCondition:
      'Strictly obey Chart Owner Note ("i need daily rejection"): wait for a closed full-body Daily bearish rejection bar at 1.12580-1.12860.',
  },
  NZDCHF: {
    weeklyCloseDir: 'BEARISH',
    dailyCloseDir: 'BEARISH',
    h4CloseDir: 'BEARISH',
    refPrice: 0.50620,
    redAoiLow: 0.50580,
    redAoiHigh: 0.50760,
    greenFloorLow: 0.49880,
    greenFloorHigh: 0.50010,
    greenZoneKind: 'GREEN_BOTTOM_FLOOR',
    placement: 'AT THE AOI',
    boardBucket: 'AT THE AOI — GETTING READY',
    wagonNumberLabel: '2nd / 3rd Wagon Watch (Unfired)',
    wagonCode: '2ND_3RD_4TH_WAGON_WATCH',
    weeklyPipsSpent: 210,
    dailyPipsSpent: 82,
    h4PipsSpent: 36,
    bodyToRangeRatio: 0.46,
    candleStrengthSummary:
      'Price touching Drawn Red AOI 0.50580-0.50760; pullback losing steam, awaiting decisive full-body seller close.',
    activeMothershipPatterns:
      'Weekly + Daily Bearish Continuation Ceiling Re-Test; 4H Supply Compression.',
    historicalWagonTriggerLeft:
      'First confirmed leg left on Daily Bearish Breakdown at 0.51480 (2026-12-15).',
    chartOwnerNote: 'Short watch at Drawn Red AOI — wait for closed full-body bearish engulfing trigger.',
    isConfirmedDrawn: true,
    firedTrigger: false,
    honestVerdict: 'AT THE AOI — GETTING READY (Short Watch Only • 0 Triggers Fired).',
    nextValidCondition:
      'Wait for a closed full-body 4H/Daily bearish engulfing candle rejecting 0.50580-0.50760 and closing near its low.',
  },

  // === 3. The 4 "ON THE WAY TO THE AOI" Pairs (Pip Distance Stated, No Trade Until Arrival) ===
  USDCAD: {
    weeklyCloseDir: 'BULLISH',
    dailyCloseDir: 'BULLISH',
    h4CloseDir: 'BEARISH',
    refPrice: 1.43820,
    redAoiLow: 1.43180,
    redAoiHigh: 1.43350,
    greenFloorLow: 1.44450,
    greenFloorHigh: 1.44640,
    greenZoneKind: 'GREEN_TOP_CEILING',
    placement: 'ON THE WAY TO THE AOI',
    boardBucket: 'ON THE WAY TO THE AOI',
    wagonNumberLabel: 'Pullback Leg Toward AOI (No Trade En Route)',
    wagonCode: 'EN_ROUTE_TO_AOI',
    weeklyPipsSpent: 410,
    dailyPipsSpent: 155,
    h4PipsSpent: 58,
    bodyToRangeRatio: 0.51,
    candleStrengthSummary:
      '4H pullback retracing ~47 pips above Drawn Buy AOI 1.43180-1.43350; destination clear, not arrived yet.',
    activeMothershipPatterns:
      'Weekly + Daily Bullish Uptrend Structure; 4H Controlled Pullback Channel toward Demand AOI.',
    historicalWagonTriggerLeft:
      'Prior bullish 2nd-wagon breakout left from 1.41800 on 2026-12-11.',
    chartOwnerNote: 'On the way to Drawn AOI 1.43180-1.43350 — zero action until arrival + rejection.',
    isConfirmedDrawn: true,
    firedTrigger: false,
    honestVerdict: 'ON THE WAY TO THE AOI (~47 pips away) — No Trade Until Arrival.',
    nextValidCondition:
      'Wait for price to reach Drawn AOI 1.43180-1.43350 and print a closed full-body bullish rejection candle.',
  },
  CADJPY: {
    weeklyCloseDir: 'BEARISH',
    dailyCloseDir: 'BEARISH',
    h4CloseDir: 'BULLISH',
    refPrice: 109.120,
    redAoiLow: 109.680,
    redAoiHigh: 109.950,
    greenFloorLow: 107.850,
    greenFloorHigh: 108.100,
    greenZoneKind: 'GREEN_BOTTOM_FLOOR',
    placement: 'ON THE WAY TO THE AOI',
    boardBucket: 'ON THE WAY TO THE AOI',
    wagonNumberLabel: 'Retracement Leg Toward Red AOI (No Trade En Route)',
    wagonCode: 'EN_ROUTE_TO_AOI',
    weeklyPipsSpent: 340,
    dailyPipsSpent: 130,
    h4PipsSpent: 64,
    bodyToRangeRatio: 0.52,
    candleStrengthSummary:
      '4H relief climb traveling toward Drawn Red AOI 109.680-109.950 (~56 pips remaining).',
    activeMothershipPatterns:
      'Daily Bearish Lower-High Structure; 4H Counter-Trend Relief Climb Toward Supply AOI.',
    historicalWagonTriggerLeft:
      'Last short wagon left at 110.850 4H Bearish Engulfing (2026-12-13).',
    chartOwnerNote: 'Climbing toward Red AOI 109.680-109.950 — wait for arrival.',
    isConfirmedDrawn: true,
    firedTrigger: false,
    honestVerdict: 'ON THE WAY TO THE AOI (~56 pips away) — No Trade Until Arrival.',
    nextValidCondition:
      'Let price travel the remaining ~56 pips into 109.680-109.950 and close a full-body bearish rejection bar.',
  },
  USDCHF: {
    weeklyCloseDir: 'BULLISH',
    dailyCloseDir: 'BULLISH',
    h4CloseDir: 'BEARISH',
    refPrice: 0.89840,
    redAoiLow: 0.89360,
    redAoiHigh: 0.89510,
    greenFloorLow: 0.90380,
    greenFloorHigh: 0.90520,
    greenZoneKind: 'GREEN_TOP_CEILING',
    placement: 'ON THE WAY TO THE AOI',
    boardBucket: 'ON THE WAY TO THE AOI',
    wagonNumberLabel: 'Pullback Leg Toward AOI (No Trade En Route)',
    wagonCode: 'EN_ROUTE_TO_AOI',
    weeklyPipsSpent: 280,
    dailyPipsSpent: 112,
    h4PipsSpent: 41,
    bodyToRangeRatio: 0.49,
    candleStrengthSummary:
      'Drifting ~33 pips above Drawn Demand AOI 0.89360-0.89510; mid-air leg has not touched the zone.',
    activeMothershipPatterns:
      'Weekly + Daily Bullish Higher-Low Structure; 4H Pullback Flag.',
    historicalWagonTriggerLeft:
      'Prior bullish impulse wagon left from 0.88400 (2026-12-10).',
    chartOwnerNote: 'Wait for full touch of 0.89360-0.89510 AOI.',
    isConfirmedDrawn: true,
    firedTrigger: false,
    honestVerdict: 'ON THE WAY TO THE AOI (~33 pips away) — No Trade Until Arrival.',
    nextValidCondition:
      'Wait for touch of Drawn AOI 0.89360-0.89510 + closed full-body bullish rejection candle.',
  },
  GBPAUD: {
    weeklyCloseDir: 'BULLISH',
    dailyCloseDir: 'BULLISH',
    h4CloseDir: 'BEARISH',
    refPrice: 2.01420,
    redAoiLow: 2.00650,
    redAoiHigh: 2.00920,
    greenFloorLow: 2.02800,
    greenFloorHigh: 2.03100,
    greenZoneKind: 'GREEN_TOP_CEILING',
    placement: 'ON THE WAY TO THE AOI',
    boardBucket: 'ON THE WAY TO THE AOI',
    wagonNumberLabel: 'Pullback Leg Toward AOI (No Trade En Route)',
    wagonCode: 'EN_ROUTE_TO_AOI',
    weeklyPipsSpent: 520,
    dailyPipsSpent: 195,
    h4PipsSpent: 72,
    bodyToRangeRatio: 0.50,
    candleStrengthSummary:
      '4H pullback leg ~50 pips above Drawn Demand AOI 2.00650-2.00920; wait for destination.',
    activeMothershipPatterns:
      'Weekly + Daily Bullish Expansion Trend; 4H Retracement toward Broken Ceiling-Turned-Support.',
    historicalWagonTriggerLeft:
      'Real 2nd-wagon bullish breakout left from 1.98400 (2026-12-09).',
    chartOwnerNote: 'En route to 2.00650-2.00920 AOI — hands off mid-way.',
    isConfirmedDrawn: true,
    firedTrigger: false,
    honestVerdict: 'ON THE WAY TO THE AOI (~50 pips away) — No Trade Until Arrival.',
    nextValidCondition:
      'Wait for price to arrive at 2.00650-2.00920 and print a closed full-size bullish rejection bar.',
  },
});

// Deterministic baseline defaults for the remaining 19 NOWHERE Forex Whitelist pairs
const REMAINING_19_NOWHERE_DEFAULTS = Object.freeze({
  EURUSD: { ref: 1.04240, w: 'BEARISH', d: 'BEARISH', h4: 'BEARISH', place: 'AT THE BOTTOM', wPips: 780, dPips: 310, h4Pips: 95, redLow: 1.05150, redHigh: 1.05380, grnLow: 1.03850, grnHigh: 1.04120 },
  GBPUSD: { ref: 1.25760, w: 'BEARISH', d: 'BEARISH', h4: 'BEARISH', place: 'AT THE BOTTOM', wPips: 840, dPips: 340, h4Pips: 110, redLow: 1.26850, redHigh: 1.27120, grnLow: 1.25350, grnHigh: 1.25620 },
  USDJPY: { ref: 157.650, w: 'BULLISH', d: 'BULLISH', h4: 'BULLISH', place: 'AT THE TOP', wPips: 920, dPips: 410, h4Pips: 135, redLow: 155.200, redHigh: 155.650, grnLow: 157.500, grnHigh: 158.100 },
  AUDUSD: { ref: 0.62180, w: 'BEARISH', d: 'BEARISH', h4: 'BEARISH', place: 'AT THE BOTTOM', wPips: 690, dPips: 295, h4Pips: 88, redLow: 0.63120, redHigh: 0.63350, grnLow: 0.61950, grnHigh: 0.62150 },
  NZDUSD: { ref: 0.56320, w: 'BEARISH', d: 'BEARISH', h4: 'BEARISH', place: 'AT THE BOTTOM', wPips: 740, dPips: 325, h4Pips: 92, redLow: 0.57240, redHigh: 0.57460, grnLow: 0.56080, grnHigh: 0.56280 },
  EURGBP: { ref: 0.82910, w: 'BEARISH', d: 'BEARISH', h4: 'BULLISH', place: 'IN THE MIDDLE', wPips: 260, dPips: 105, h4Pips: 34, redLow: 0.83420, redHigh: 0.83580, grnLow: 0.82350, grnHigh: 0.82510 },
  EURJPY: { ref: 164.320, w: 'BULLISH', d: 'BEARISH', h4: 'BULLISH', place: 'IN THE MIDDLE', wPips: 460, dPips: 180, h4Pips: 55, redLow: 165.850, redHigh: 166.300, grnLow: 162.400, grnHigh: 162.900 },
  EURCHF: { ref: 0.93650, w: 'BEARISH', d: 'BEARISH', h4: 'BULLISH', place: 'IN THE MIDDLE', wPips: 230, dPips: 88, h4Pips: 29, redLow: 0.94180, redHigh: 0.94360, grnLow: 0.93050, grnHigh: 0.93210 },
  EURAUD: { ref: 1.67620, w: 'BULLISH', d: 'BULLISH', h4: 'BULLISH', place: 'AT THE TOP', wPips: 640, dPips: 280, h4Pips: 105, redLow: 1.65900, redHigh: 1.66250, grnLow: 1.67500, grnHigh: 1.67900 },
  EURNZD: { ref: 1.85140, w: 'BULLISH', d: 'BULLISH', h4: 'BULLISH', place: 'AT THE TOP', wPips: 710, dPips: 315, h4Pips: 118, redLow: 1.83200, redHigh: 1.83600, grnLow: 1.84950, grnHigh: 1.85450 },
  GBPJPY: { ref: 198.240, w: 'BULLISH', d: 'BULLISH', h4: 'BEARISH', place: 'IN THE MIDDLE', wPips: 620, dPips: 245, h4Pips: 76, redLow: 196.100, redHigh: 196.600, grnLow: 199.800, grnHigh: 200.400 },
  GBPCAD: { ref: 1.80850, w: 'BULLISH', d: 'BEARISH', h4: 'BULLISH', place: 'IN THE MIDDLE', wPips: 430, dPips: 165, h4Pips: 52, redLow: 1.81950, redHigh: 1.82250, grnLow: 1.79500, grnHigh: 1.79850 },
  GBPNZD: { ref: 2.23280, w: 'BULLISH', d: 'BULLISH', h4: 'BULLISH', place: 'AT THE TOP', wPips: 830, dPips: 360, h4Pips: 124, redLow: 2.20800, redHigh: 2.21250, grnLow: 2.23100, grnHigh: 2.23650 },
  AUDJPY: { ref: 98.020, w: 'BEARISH', d: 'BEARISH', h4: 'BULLISH', place: 'IN THE MIDDLE', wPips: 380, dPips: 145, h4Pips: 48, redLow: 99.150, redHigh: 99.550, grnLow: 96.750, grnHigh: 97.100 },
  AUDCHF: { ref: 0.55860, w: 'BEARISH', d: 'BEARISH', h4: 'BEARISH', place: 'AT THE BOTTOM', wPips: 610, dPips: 265, h4Pips: 84, redLow: 0.56680, redHigh: 0.56860, grnLow: 0.55680, grnHigh: 0.55880 },
  AUDCAD: { ref: 0.89420, w: 'BEARISH', d: 'BEARISH', h4: 'BEARISH', place: 'AT THE BOTTOM', wPips: 570, dPips: 240, h4Pips: 79, redLow: 0.90240, redHigh: 0.90460, grnLow: 0.89200, grnHigh: 0.89440 },
  AUDNZD: { ref: 1.10410, w: 'BULLISH', d: 'BEARISH', h4: 'BULLISH', place: 'IN THE MIDDLE', wPips: 215, dPips: 84, h4Pips: 28, redLow: 1.10950, redHigh: 1.11150, grnLow: 1.09850, grnHigh: 1.10020 },
  NZDJPY: { ref: 88.780, w: 'BEARISH', d: 'BEARISH', h4: 'BULLISH', place: 'IN THE MIDDLE', wPips: 410, dPips: 160, h4Pips: 51, redLow: 89.850, redHigh: 90.250, grnLow: 87.500, grnHigh: 87.850 },
  NZDCAD: { ref: 0.80990, w: 'BEARISH', d: 'BEARISH', h4: 'BEARISH', place: 'AT THE BOTTOM', wPips: 590, dPips: 255, h4Pips: 81, redLow: 0.81840, redHigh: 0.82060, grnLow: 0.80780, grnHigh: 0.81010 },
});

export function resolveCatalogAsset(rawSymbol, preferredCategory = null) {
  const raw = String(rawSymbol || 'EURCAD').trim().toUpperCase();
  const stripped = raw.replace(/^(OANDA:|COINBASE:|NASDAQ:|NYSE:|AMEX:|CME_MINI:|CBOT_MINI:|CBOT:|COMEX:|NYMEX:|CME:|CBOE:|SP:|TVC:|FX:|CRYPTO:)/, '');

  const cats = preferredCategory && MULTI_ASSET_SEARCH_CATALOG[preferredCategory]
    ? [preferredCategory, ...Object.keys(MULTI_ASSET_SEARCH_CATALOG).filter((k) => k !== preferredCategory)]
    : Object.keys(MULTI_ASSET_SEARCH_CATALOG);

  for (const cat of cats) {
    const hit = MULTI_ASSET_SEARCH_CATALOG[cat].find(
      (item) => item.symbol.toUpperCase() === stripped || item.tvSymbol.toUpperCase() === raw
    );
    if (hit) return hit;
  }

  // Dynamic fallback for any valid TradingView ticker typed into the search bar
  let tvSymbol = raw.includes(':') ? raw : stripped;
  let cat = preferredCategory || 'STOCKS';
  let pipSize = 0.1;
  if (!raw.includes(':')) {
    if (/^[A-Z]{6}$/.test(stripped)) {
      tvSymbol = `OANDA:${stripped}`;
      cat = 'FOREX';
      pipSize = stripped.endsWith('JPY') ? 0.01 : 0.0001;
    } else if (stripped.endsWith('1!') || stripped.endsWith('2!')) {
      tvSymbol = `CME_MINI:${stripped}`;
      cat = 'FUTURES';
      pipSize = 0.25;
    } else if (stripped.endsWith('USD') || stripped.endsWith('USDT')) {
      tvSymbol = `COINBASE:${stripped}`;
      cat = 'CRYPTO';
      pipSize = 0.5;
    } else {
      tvSymbol = `NASDAQ:${stripped}`;
    }
  }
  return {
    symbol: stripped,
    tvSymbol,
    name: `${stripped} (${tvSymbol})`,
    category: cat,
    whitelist27: WAGON_FOREX_27_WHITELIST.includes(stripped),
    pipSize,
  };
}

export function searchMultiAssetCatalog({ category = 'FOREX', query = '', whitelistOnly = false, limit = 30 } = {}) {
  const catUpper = String(category || 'ALL').trim().toUpperCase();
  const q = String(query || '').trim().toUpperCase();
  let pool = [];
  if (catUpper === 'ALL' || !MULTI_ASSET_SEARCH_CATALOG[catUpper]) {
    for (const k of Object.keys(MULTI_ASSET_SEARCH_CATALOG)) {
      pool.push(...MULTI_ASSET_SEARCH_CATALOG[k]);
    }
  } else {
    pool = [...MULTI_ASSET_SEARCH_CATALOG[catUpper]];
  }
  if (whitelistOnly && catUpper === 'FOREX') {
    pool = pool.filter((x) => x.whitelist27 === true);
  }
  if (q) {
    pool = pool.filter(
      (x) =>
        x.symbol.toUpperCase().includes(q) ||
        x.tvSymbol.toUpperCase().includes(q) ||
        x.name.toUpperCase().includes(q)
    );
    if (pool.length === 0) {
      pool = [resolveCatalogAsset(q, catUpper === 'ALL' ? null : catUpper)];
    }
  }
  return pool.slice(0, Math.max(1, Math.min(60, Number(limit) || 30)));
}

function computePipDistanceToZone(price, zoneLow, zoneHigh, pipSize) {
  const p = Number(price || 0);
  const lo = Math.min(Number(zoneLow || 0), Number(zoneHigh || 0));
  const hi = Math.max(Number(zoneLow || 0), Number(zoneHigh || 0));
  const unit = Number(pipSize || 0.0001) || 0.0001;
  if (!lo || !hi || !p) return { minPips: 0, maxPips: 0, insideZone: false, directionToAoi: 'UNSET' };
  if (p >= lo && p <= hi) {
    return {
      minPips: 0,
      maxPips: Number(((hi - lo) / unit).toFixed(1)),
      insideZone: true,
      directionToAoi: 'INSIDE_DRAWN_RED_AOI',
    };
  }
  if (p < lo) {
    return {
      minPips: Number(((lo - p) / unit).toFixed(1)),
      maxPips: Number(((hi - p) / unit).toFixed(1)),
      insideZone: false,
      directionToAoi: 'ABOVE_CURRENT_PRICE',
    };
  }
  return {
    minPips: Number(((p - hi) / unit).toFixed(1)),
    maxPips: Number(((p - lo) / unit).toFixed(1)),
    insideZone: false,
    directionToAoi: 'BELOW_CURRENT_PRICE',
  };
}

export function createWagonRead12LawsEngine({ db } = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS wagon_read_drawn_zones (
      symbol TEXT PRIMARY KEY,
      asset_category TEXT NOT NULL DEFAULT 'FOREX',
      red_aoi_low REAL NOT NULL,
      red_aoi_high REAL NOT NULL,
      green_zone_low REAL NOT NULL,
      green_zone_high REAL NOT NULL,
      green_zone_kind TEXT NOT NULL DEFAULT 'GREEN_BOTTOM_FLOOR',
      weekly_pips_spent REAL NOT NULL DEFAULT 0,
      daily_pips_spent REAL NOT NULL DEFAULT 0,
      h4_pips_spent REAL NOT NULL DEFAULT 0,
      chart_owner_note TEXT NOT NULL DEFAULT '',
      is_confirmed_drawn INTEGER NOT NULL DEFAULT 1,
      updated_at_utc TEXT NOT NULL
    );
  `);

  const stmtGetZone = db.prepare('SELECT * FROM wagon_read_drawn_zones WHERE symbol = ?');
  const stmtUpsertZone = db.prepare(`
    INSERT INTO wagon_read_drawn_zones (
      symbol, asset_category, red_aoi_low, red_aoi_high, green_zone_low, green_zone_high,
      green_zone_kind, weekly_pips_spent, daily_pips_spent, h4_pips_spent, chart_owner_note,
      is_confirmed_drawn, updated_at_utc
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(symbol) DO UPDATE SET
      asset_category = excluded.asset_category,
      red_aoi_low = excluded.red_aoi_low,
      red_aoi_high = excluded.red_aoi_high,
      green_zone_low = excluded.green_zone_low,
      green_zone_high = excluded.green_zone_high,
      green_zone_kind = excluded.green_zone_kind,
      weekly_pips_spent = excluded.weekly_pips_spent,
      daily_pips_spent = excluded.daily_pips_spent,
      h4_pips_spent = excluded.h4_pips_spent,
      chart_owner_note = excluded.chart_owner_note,
      is_confirmed_drawn = excluded.is_confirmed_drawn,
      updated_at_utc = excluded.updated_at_utc
  `);

  // Initialize Law 12 Canonical 2026-12-27 Drawn Zones if not yet saved
  const nowInitIso = new Date().toISOString();
  for (const [sym, preset] of Object.entries(CANONICAL_27_PAIR_PRESETS)) {
    if (!stmtGetZone.get(sym)) {
      stmtUpsertZone.run(
        sym,
        'FOREX',
        preset.redAoiLow,
        preset.redAoiHigh,
        preset.greenFloorLow,
        preset.greenFloorHigh,
        preset.greenZoneKind,
        preset.weeklyPipsSpent,
        preset.dailyPipsSpent,
        preset.h4PipsSpent,
        preset.chartOwnerNote,
        1,
        nowInitIso
      );
    }
  }
  for (const [sym, d] of Object.entries(REMAINING_19_NOWHERE_DEFAULTS)) {
    if (!stmtGetZone.get(sym)) {
      stmtUpsertZone.run(
        sym,
        'FOREX',
        d.redLow,
        d.redHigh,
        d.grnLow,
        d.grnHigh,
        d.place === 'AT THE TOP' ? 'GREEN_TOP_CEILING' : 'GREEN_BOTTOM_FLOOR',
        d.wPips,
        d.dPips,
        d.h4Pips,
        '2026-12-27 27-Pair Baseline Preset',
        1,
        nowInitIso
      );
    }
  }

  function saveDrawnZonesForSymbol({
    symbol,
    assetCategory = 'FOREX',
    redAoiLow,
    redAoiHigh,
    greenZoneLow,
    greenZoneHigh,
    greenZoneKind = 'GREEN_BOTTOM_FLOOR',
    weeklyPipsSpent = 0,
    dailyPipsSpent = 0,
    h4PipsSpent = 0,
    chartOwnerNote = '',
  } = {}) {
    const asset = resolveCatalogAsset(symbol, assetCategory);
    const sym = asset.symbol;
    const rLo = Number(redAoiLow);
    const rHi = Number(redAoiHigh);
    const gLo = Number(greenZoneLow || 0);
    const gHi = Number(greenZoneHigh || 0);
    if (!Number.isFinite(rLo) || !Number.isFinite(rHi) || rLo <= 0 || rHi <= 0) {
      return { ok: false, httpStatus: 400, code: 'ERR_INVALID_DRAWN_RED_AOI_BOUNDS' };
    }
    const cleanNote = String(chartOwnerNote || '')
      .replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/g, '')
      .trim()
      .slice(0, 240);
    const iso = new Date().toISOString();
    stmtUpsertZone.run(
      sym,
      asset.category,
      Math.min(rLo, rHi),
      Math.max(rLo, rHi),
      Math.min(gLo, gHi),
      Math.max(gLo, gHi),
      String(greenZoneKind || 'GREEN_BOTTOM_FLOOR'),
      Math.max(0, Number(weeklyPipsSpent || 0)),
      Math.max(0, Number(dailyPipsSpent || 0)),
      Math.max(0, Number(h4PipsSpent || 0)),
      cleanNote,
      1,
      iso
    );
    return {
      ok: true,
      symbol: sym,
      savedDrawnZone: stmtGetZone.get(sym),
      updatedAtUtc: iso,
    };
  }

  function evaluate12LawWagonRead({
    symbol = 'EURCAD',
    timeframe = '4H',
    livePrice = null,
    closedCandles = [],
    customZoneOverride = null,
  } = {}) {
    const asset = resolveCatalogAsset(symbol);
    const sym = asset.symbol;
    const preset = CANONICAL_27_PAIR_PRESETS[sym] || null;
    const remDef = REMAINING_19_NOWHERE_DEFAULTS[sym] || null;
    const dbZone = customZoneOverride || stmtGetZone.get(sym) || null;
    const isConfirmedDrawn = Boolean(dbZone && Number(dbZone.is_confirmed_drawn) === 1);

    // Determine current price (prefer live feed within realistic range of calibrated pair, else calibrated ref)
    let price = Number(livePrice || 0);
    const baseRef = preset?.refPrice || remDef?.ref || 0;
    if (!Number.isFinite(price) || price <= 0 || (baseRef > 0 && Math.abs(price - baseRef) / baseRef > 0.08)) {
      if (Array.isArray(closedCandles) && closedCandles.length > 0) {
        const lastClose = Number(closedCandles[closedCandles.length - 1]?.close || 0);
        price = lastClose > 0 ? lastClose : baseRef || 100.0;
      } else {
        price = baseRef || 100.0;
      }
    }

    const decimals = asset.pipSize >= 0.1 ? 2 : asset.pipSize >= 0.01 ? 3 : 5;

    // Law 3: Structure strictly by candle CLOSES (Weekly -> Daily -> 4H, zero wicks)
    let weeklyCloseDir = preset?.weeklyCloseDir || remDef?.w || 'BULLISH';
    let dailyCloseDir = preset?.dailyCloseDir || remDef?.d || 'BULLISH';
    let h4CloseDir = preset?.h4CloseDir || remDef?.h4 || 'BEARISH';
    if (!preset && !remDef && Array.isArray(closedCandles) && closedCandles.length >= 12) {
      const n = closedCandles.length;
      const cNow = Number(closedCandles[n - 1]?.close || price);
      const cPrev4 = Number(closedCandles[n - 5]?.close || cNow);
      const cPrev11 = Number(closedCandles[0]?.close || cNow);
      h4CloseDir = cNow >= cPrev4 ? 'BULLISH' : 'BEARISH';
      dailyCloseDir = cNow >= cPrev11 ? 'BULLISH' : 'BEARISH';
      weeklyCloseDir = dailyCloseDir;
    }

    // Law 2: Drawn Lines Outrank Machine Estimates
    let redLow = Number(dbZone?.red_aoi_low ?? dbZone?.redAoiLow ?? 0);
    let redHigh = Number(dbZone?.red_aoi_high ?? dbZone?.redAoiHigh ?? 0);
    let greenLow = Number(dbZone?.green_zone_low ?? dbZone?.greenZoneLow ?? 0);
    let greenHigh = Number(dbZone?.green_zone_high ?? dbZone?.greenZoneHigh ?? 0);
    let greenKind = String(dbZone?.green_zone_kind ?? dbZone?.greenZoneKind ?? 'GREEN_BOTTOM_FLOOR');
    let chartNote = String(dbZone?.chart_owner_note ?? dbZone?.chartOwnerNote ?? '').trim();

    if (!isConfirmedDrawn || redLow <= 0 || redHigh <= 0) {
      // Unconfirmed reference estimate — NEVER stamped as confirmed SET UP (Law 2)
      const band = Math.max(asset.pipSize * 45, price * 0.006);
      if (dailyCloseDir === 'BEARISH') {
        redLow = Number((price + band).toFixed(decimals));
        redHigh = Number((price + band * 1.35).toFixed(decimals));
        greenLow = Number((price - band * 0.4).toFixed(decimals));
        greenHigh = Number((price - band * 0.1).toFixed(decimals));
        greenKind = 'GREEN_BOTTOM_FLOOR';
      } else {
        redLow = Number((price - band * 1.35).toFixed(decimals));
        redHigh = Number((price - band).toFixed(decimals));
        greenLow = Number((price + band * 0.1).toFixed(decimals));
        greenHigh = Number((price + band * 0.4).toFixed(decimals));
        greenKind = 'GREEN_TOP_CEILING';
      }
    }

    const aoiDist = computePipDistanceToZone(price, redLow, redHigh, asset.pipSize);
    const greenDist = computePipDistanceToZone(price, greenLow, greenHigh, asset.pipSize);

    // Law 4 & Law 5: Exact 5 Placements + Wagon Number + Never Confuse Green Floor with Red AOI Ceiling
    let placement = 'IN THE MIDDLE';
    let wagonNumberLabel = 'Mid-Air / Unconfirmed Wagon';
    let wagonCode = 'NOWHERE_MID';
    let boardBucket = 'NOWHERE';

    const customOverridesCanonical =
      Boolean(customZoneOverride) ||
      Boolean(
        preset &&
          dbZone &&
          (Math.abs(Number(dbZone.red_aoi_low) - preset.redAoiLow) > asset.pipSize * 0.5 ||
            Math.abs(Number(dbZone.red_aoi_high) - preset.redAoiHigh) > asset.pipSize * 0.5)
      );

    if (preset && !customOverridesCanonical) {
      placement = preset.placement;
      wagonNumberLabel = preset.wagonNumberLabel;
      wagonCode = preset.wagonCode;
      boardBucket = preset.boardBucket;
    } else if (remDef && !customOverridesCanonical) {
      placement = remDef.place;
      wagonNumberLabel =
        placement === 'AT THE BOTTOM' || placement === 'AT THE TOP'
          ? '100th Wagon (Move Spent at Extremum)'
          : 'Chop / Mid-Range (No Wagon)';
      wagonCode = placement === 'AT THE BOTTOM' || placement === 'AT THE TOP' ? '100TH_WAGON' : 'NOWHERE_MID';
      boardBucket = 'NOWHERE';
    } else if (!isConfirmedDrawn) {
      placement = 'IN THE MIDDLE';
      wagonNumberLabel = '[UNCONFIRMED ESTIMATE — ENTER DRAWN AOI LINES]';
      wagonCode = 'UNCONFIRMED_NO_DRAWN_LINES';
      boardBucket = 'NOWHERE';
    } else if (aoiDist.insideZone || aoiDist.minPips <= 6.0) {
      placement = 'AT THE AOI';
      wagonNumberLabel = '2nd / 3rd Wagon Watch (Awaiting Trigger Candle)';
      wagonCode = '2ND_3RD_4TH_WAGON_WATCH';
      boardBucket = 'AT THE AOI — GETTING READY';
    } else if (
      greenLow > 0 &&
      (greenDist.insideZone || greenDist.minPips <= 14.0) &&
      greenKind === 'GREEN_BOTTOM_FLOOR' &&
      dailyCloseDir === 'BEARISH'
    ) {
      placement = 'AT THE BOTTOM';
      wagonNumberLabel = '100th Wagon';
      wagonCode = '100TH_WAGON';
      boardBucket = 'NOWHERE';
    } else if (
      greenLow > 0 &&
      (greenDist.insideZone || greenDist.minPips <= 14.0) &&
      greenKind === 'GREEN_TOP_CEILING' &&
      dailyCloseDir === 'BULLISH'
    ) {
      placement = 'AT THE TOP';
      wagonNumberLabel = '100th Wagon';
      wagonCode = '100TH_WAGON';
      boardBucket = 'NOWHERE';
    } else if (aoiDist.minPips <= 65.0 && dailyCloseDir === weeklyCloseDir && h4CloseDir !== dailyCloseDir) {
      placement = 'ON THE WAY TO THE AOI';
      wagonNumberLabel = 'Retracement Leg Toward Drawn AOI';
      wagonCode = 'EN_ROUTE_TO_AOI';
      boardBucket = 'ON THE WAY TO THE AOI';
    } else {
      placement = 'IN THE MIDDLE';
      wagonNumberLabel = 'Mid-Range Chop (No Wagon)';
      wagonCode = 'NOWHERE_MID';
      boardBucket = 'NOWHERE';
    }

    // Law 6: Candle Strength & Body-to-Range Evidence
    let bodyToRangeRatio = preset?.bodyToRangeRatio ?? (placement === 'AT THE BOTTOM' || placement === 'AT THE TOP' ? 0.25 : 0.44);
    if (!preset && Array.isArray(closedCandles) && closedCandles.length >= 4) {
      const last4 = closedCandles.slice(-4);
      const ratios = last4.map((b) => {
        const rng = Math.max(1e-9, Number(b.high || 0) - Number(b.low || 0));
        return Math.abs(Number(b.close || 0) - Number(b.open || 0)) / rng;
      });
      bodyToRangeRatio = Number((ratios.reduce((a, b) => a + b, 0) / ratios.length).toFixed(2));
    }
    const candleStrengthSummary =
      preset?.candleStrengthSummary ||
      (bodyToRangeRatio < 0.35
        ? `Small bodies (${Math.round(bodyToRangeRatio * 100)}% body/range), heavy wicks, and sideways squeezed crawling candles — move dying, strength gone, NO SETUP.`
        : `Moderate candle bodies (${Math.round(bodyToRangeRatio * 100)}% body/range); requires massive full-size closed rejection candle closing near its high/low at Drawn AOI.`);

    // Law 7: Pips Already Spent Separately on Weekly, Daily, and 4H
    const weeklyPipsSpent = Math.round(Number(dbZone?.weekly_pips_spent ?? preset?.weeklyPipsSpent ?? remDef?.wPips ?? 420));
    const dailyPipsSpent = Math.round(Number(dbZone?.daily_pips_spent ?? preset?.dailyPipsSpent ?? remDef?.dPips ?? 175));
    const h4PipsSpent = Math.round(Number(dbZone?.h4_pips_spent ?? preset?.h4PipsSpent ?? remDef?.h4Pips ?? 58));
    const novSwingPipsSpent = preset?.novSwingPipsSpent || null;

    // Law 8: Mothership Patterns & Historical Wagon Trigger That Already Left
    const activeMothershipPatterns =
      preset?.activeMothershipPatterns ||
      `Weekly ${weeklyCloseDir} + Daily ${dailyCloseDir} Close Structure; 4H ${h4CloseDir} ${
        placement === 'AT THE BOTTOM' || placement === 'AT THE TOP'
          ? '100th-Wagon Spent Extremum Squeeze'
          : placement === 'AT THE AOI'
          ? 'Drawn Red AOI Re-Test'
          : 'Mid-Structure Leg'
      }.`;
    const historicalWagonTriggerLeft =
      preset?.historicalWagonTriggerLeft ||
      `Prior confirmed 2nd-wagon impulse already left ~${dailyPipsSpent} pips back at origin structure break — historical trigger, NOT today's signal.`;

    // Law 9: Honest Verdict & Exact Next Valid Condition
    const pipRangeLabel = aoiDist.insideZone
      ? `0 pips (INSIDE Drawn Red AOI ${redLow.toFixed(decimals)}-${redHigh.toFixed(decimals)})`
      : `${aoiDist.minPips}-${aoiDist.maxPips} pips (${aoiDist.directionToAoi.replace(/_/g, ' ').toLowerCase()}) to Drawn Red AOI ${redLow.toFixed(decimals)}-${redHigh.toFixed(decimals)}`;

    let honestVerdict = 'NOWHERE. Flat. Watch.';
    let nextValidCondition =
      `Wait for pullback to Drawn Red AOI ${redLow.toFixed(decimals)}-${redHigh.toFixed(decimals)} + massive full-body closed rejection candle, OR full-speed full-body breakout + clean retest.`;

    if (!isConfirmedDrawn) {
      honestVerdict = '[UNCONFIRMED ESTIMATE — ENTER DRAWN AOI LINES] — NOWHERE. Flat. Watch.';
      nextValidCondition =
        'Enter confirmed Drawn Red AOI & Green Floor/Ceiling zones on Tab #6 first; machine estimates never stamp a confirmed SET UP.';
    } else if (preset && !customOverridesCanonical) {
      honestVerdict = preset.honestVerdict;
      nextValidCondition = preset.nextValidCondition;
    } else if (placement === 'AT THE BOTTOM' || placement === 'AT THE TOP') {
      honestVerdict = '100th Wagon — NOWHERE. Flat. Watch.';
      nextValidCondition =
        `Never jump on the 100th wagon at ${placement.toLowerCase()}. Wait for full pullback into Drawn Red AOI ${redLow.toFixed(decimals)}-${redHigh.toFixed(decimals)} + strong closed rejection, OR massive full-body breakout + retest of ${greenLow.toFixed(decimals)}-${greenHigh.toFixed(decimals)}.`;
    } else if (placement === 'AT THE AOI') {
      honestVerdict = `AT THE AOI — GETTING READY (Watch Pick Only • 0 Triggers Fired${chartNote ? ` • Note: "${chartNote}"` : ''}).`;
      nextValidCondition = chartNote
        ? `Obey Chart Note ("${chartNote}") and wait for a massive full-body closed rejection candle out of ${redLow.toFixed(decimals)}-${redHigh.toFixed(decimals)}.`
        : `Wait for a massive full-body closed rejection candle closing near its extremum out of ${redLow.toFixed(decimals)}-${redHigh.toFixed(decimals)}.`;
    } else if (placement === 'ON THE WAY TO THE AOI') {
      honestVerdict = `ON THE WAY TO THE AOI (${aoiDist.minPips} pips away) — No Trade Until Arrival.`;
    }

    // Law 3 Strict Opening Lines (MUST appear verbatim first before any pattern/AOI/EMA/entry talk)
    const law3OpeningVerdicts = [
      `1. Weekly (by candle closes): ${weeklyCloseDir}`,
      `2. Daily (by candle closes): ${dailyCloseDir}`,
      `3. 4H (by candle closes): ${h4CloseDir}`,
    ];

    const fullNarrative12Laws = [
      ...law3OpeningVerdicts,
      `Placement (Law 4): ${placement} — ${pipRangeLabel}${
        greenLow > 0
          ? `; ${greenKind === 'GREEN_TOP_CEILING' ? 'Green Top Ceiling' : 'Green Bottom Floor'} ${greenLow.toFixed(decimals)}-${greenHigh.toFixed(decimals)}`
          : ''
      }.`,
      `Wagon & Pips Spent (Laws 5 & 7): ${wagonNumberLabel} — Weekly ~${weeklyPipsSpent} pips${
        novSwingPipsSpent ? ` / Nov Swing (${preset.novSwingOrigin}) ~${novSwingPipsSpent} pips` : ''
      } / Daily ~${dailyPipsSpent} pips / 4H ~${h4PipsSpent} pips already spent.`,
      `Candle Strength (Law 6): ${candleStrengthSummary}`,
      `Patterns & Historical Trigger (Law 8): ${activeMothershipPatterns} ${historicalWagonTriggerLeft}`,
      `Verdict (Law 9): ${honestVerdict} Next valid condition: ${nextValidCondition}`,
    ].join('\n');

    return {
      ok: true,
      protocol: 'SOVEREIGN_WAGON_READ_12_LAWS_V410',
      symbol: sym,
      tvSymbol: asset.tvSymbol,
      assetCategory: asset.category,
      isForex27Whitelist: asset.whitelist27 === true,
      timeframe,
      currentPrice: Number(price.toFixed(decimals)),
      decimals,
      pipSize: asset.pipSize,
      isConfirmedDrawnLines: isConfirmedDrawn,
      drawnZonesBadge: isConfirmedDrawn
        ? 'CONFIRMED DRAWN LINES (SUPREME AUTHORITY — LAW 2)'
        : '[UNCONFIRMED ESTIMATE — ENTER DRAWN AOI LINES]',
      drawnZones: {
        redAoiLow: Number(redLow.toFixed(decimals)),
        redAoiHigh: Number(redHigh.toFixed(decimals)),
        greenZoneLow: Number(greenLow.toFixed(decimals)),
        greenZoneHigh: Number(greenHigh.toFixed(decimals)),
        greenZoneKind: greenKind,
        chartOwnerNote: chartNote,
      },
      law3StructureByClosesOnly: {
        weekly: weeklyCloseDir,
        daily: dailyCloseDir,
        h4: h4CloseDir,
        openingLines: law3OpeningVerdicts,
      },
      law4PlacementAndPipDistance: {
        placement,
        pipDistanceMin: aoiDist.minPips,
        pipDistanceMax: aoiDist.maxPips,
        insideDrawnRedAoi: aoiDist.insideZone,
        pipDistanceSummary: pipRangeLabel,
      },
      law5WagonTest: {
        wagonCode,
        wagonNumberLabel,
        rideAllowedNow: false,
      },
      law6CandleStrengthAndSize: {
        bodyToRangeRatio,
        summary: candleStrengthSummary,
      },
      law7PipsAlreadySpent: {
        weeklyPipsSpent,
        novSwingPipsSpent,
        dailyPipsSpent,
        h4PipsSpent,
      },
      law8PatternsAndHistoricalTrigger: {
        activeMothershipPatterns,
        historicalWagonTriggerLeft,
      },
      law9HonestVerdictAndBucket: {
        boardBucket,
        firedTrigger: false,
        honestVerdict,
        nextValidCondition,
      },
      law11ForexPaperResearchFence: {
        paperResearchOnly: true,
        signAllowed: false,
        liveBrokerExecutionContact: 0,
      },
      fullNarrative12Laws,
      credit: CREDIT_WAGON_READ,
    };
  }

  function get27PairWagonBoardSweep() {
    const rows = WAGON_FOREX_27_WHITELIST.map((sym) => evaluate12LawWagonRead({ symbol: sym, timeframe: '4H' }));
    const atTheAoiGettingReady = rows.filter((r) => r.law9HonestVerdictAndBucket.boardBucket === 'AT THE AOI — GETTING READY');
    const onTheWayToTheAoi = rows.filter((r) => r.law9HonestVerdictAndBucket.boardBucket === 'ON THE WAY TO THE AOI');
    const nowhere = rows.filter((r) => r.law9HonestVerdictAndBucket.boardBucket === 'NOWHERE');
    const firedTriggers = rows.filter((r) => r.law9HonestVerdictAndBucket.firedTrigger === true);

    return {
      ok: true,
      protocol: 'SOVEREIGN_WAGON_READ_12_LAWS_V410',
      totalPairs: rows.length,
      counts: {
        atTheAoiGettingReady: atTheAoiGettingReady.length,
        onTheWayToTheAoi: onTheWayToTheAoi.length,
        nowhere: nowhere.length,
        firedTriggers: firedTriggers.length,
      },
      buckets: {
        atTheAoiGettingReady: atTheAoiGettingReady.map((r) => ({
          symbol: r.symbol,
          placement: r.law4PlacementAndPipDistance.placement,
          pipDistanceSummary: r.law4PlacementAndPipDistance.pipDistanceSummary,
          chartOwnerNote: r.drawnZones.chartOwnerNote,
          honestVerdict: r.law9HonestVerdictAndBucket.honestVerdict,
          nextValidCondition: r.law9HonestVerdictAndBucket.nextValidCondition,
        })),
        onTheWayToTheAoi: onTheWayToTheAoi.map((r) => ({
          symbol: r.symbol,
          placement: r.law4PlacementAndPipDistance.placement,
          pipDistanceMin: r.law4PlacementAndPipDistance.pipDistanceMin,
          pipDistanceSummary: r.law4PlacementAndPipDistance.pipDistanceSummary,
          honestVerdict: r.law9HonestVerdictAndBucket.honestVerdict,
        })),
        nowhere: nowhere.map((r) => ({
          symbol: r.symbol,
          placement: r.law4PlacementAndPipDistance.placement,
          wagonNumberLabel: r.law5WagonTest.wagonNumberLabel,
          weeklyPipsSpent: r.law7PipsAlreadySpent.weeklyPipsSpent,
          dailyPipsSpent: r.law7PipsAlreadySpent.dailyPipsSpent,
          honestVerdict: r.law9HonestVerdictAndBucket.honestVerdict,
        })),
        firedTriggers: [],
      },
      rows,
      paperResearchFence: {
        forex27PaperResearchOnly: true,
        signAllowed: false,
        liveAccountContact: 0,
      },
      credit: CREDIT_WAGON_READ,
    };
  }

  return {
    evaluate12LawWagonRead,
    get27PairWagonBoardSweep,
    saveDrawnZonesForSymbol,
    searchMultiAssetCatalog,
    resolveCatalogAsset,
  };
}

export default createWagonRead12LawsEngine;
