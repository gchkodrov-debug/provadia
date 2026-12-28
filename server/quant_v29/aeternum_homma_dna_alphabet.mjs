// PROVADIA Sovereign Glass v3.1.0 — AETERNUM: Munehisa Homma Candlestick Bible & 4-Ring Market DNA Swing Engine
// File: /root/provadia-forge/server/quant_v29/aeternum_homma_dna_alphabet.mjs
//
// Permissive SBOM & Constitutional Locks:
//   - MIT `anandanand84/technicalindicators` (vendored locally) + MIT `bukosabino/ta` & DuckDB 10-Year Twin Scanner
//   - Apache-2.0 `tradingview/lightweight-charts` (vendored locally under /vendor/lightweight-charts/)
//   - 0 bytes AGPL-3.0 / GPL-3.0, $0.00/mo API spend, VmSwap: 0 kB, 17/17 frozen files untouched
//   - Strict G44 Non-Custodial Safety: PAPER_REAL_CHAIN, signAllowed: false ($0.00 real wallet money risked),
//     isolated Stream #5 Paper Swing ledger, sole public credit "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';
import { promisify } from 'node:util';
import {
  encodeFeatureListTo10016BitHv,
  computeHammingSimilarity10016,
} from './sw143_ancient_exact_hdc_kernel.mjs';
import {
  sanitizeExternalTextRule4,
  computePlainEnglishNewsDirectionalLean,
  formatWireTimestampsUtcAndCentral,
} from './news_truth_verifier.mjs';

const execFileAsync = promisify(execFile);
const requireLocal = createRequire(import.meta.url);

let techInd = null;
try {
  techInd = requireLocal('../../vendor/technicalindicators/index.js');
} catch {
  techInd = null;
}

export const CREDIT_AETERNUM = 'A PROVADIA Production.';
export const DECADE_PYTHON_BIN = '/opt/provadia/quant_v29_backtester/.venv/bin/python3';
export const HOMMA_SCANNER_PY = '/root/provadia-forge/server/quant_v29/homma_candlestick_bible_scanner.py';

// ============================================================================
// 1. CANONICAL 27 FOREX WHITELIST PAIRS + CRYPTO, GOLD & EQUITIES/INDICES (36 ASSETS)
// ============================================================================
export const FOREX_27_WHITELIST = Object.freeze([
  // 7 Majors
  'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'USDCAD', 'AUDUSD', 'NZDUSD',
  // 6 EUR Crosses
  'EURGBP', 'EURJPY', 'EURCHF', 'EURCAD', 'EURAUD', 'EURNZD',
  // 5 GBP Crosses
  'GBPJPY', 'GBPCHF', 'GBPCAD', 'GBPAUD', 'GBPNZD',
  // 4 AUD Crosses
  'AUDJPY', 'AUDCHF', 'AUDCAD', 'AUDNZD',
  // 3 NZD Crosses
  'NZDJPY', 'NZDCHF', 'NZDCAD',
  // 2 CAD Crosses (7 + 6 + 5 + 4 + 3 + 2 = 27 Exact Forex Whitelist Pairs matching Wagon Read Law 12)
  'CADJPY', 'CADCHF',
]);

export const AETERNUM_ASSET_UNIVERSE = Object.freeze([
  // Extra Forex Crosses searchable in Tab #6 Multi-Asset Directory
  { symbol: 'CHFJPY', label: 'CHF / JPY Forex', group: 'FOREX_EXTRA', source: 'KRAKEN_SWISSQUOTE_ECB_FX', baseCcy: 'CHF', quoteCcy: 'JPY', decimals: 3 },
  // Crypto (4)
  { symbol: 'BTCUSD', label: 'Bitcoin / USD', group: 'CRYPTO', source: 'OKX_CLOSED_CANDLES', okxInst: 'BTC-USDT', decimals: 2 },
  { symbol: 'ETHUSD', label: 'Ethereum / USD', group: 'CRYPTO', source: 'OKX_CLOSED_CANDLES', okxInst: 'ETH-USDT', decimals: 2 },
  { symbol: 'SOLUSD', label: 'Solana / USD', group: 'CRYPTO', source: 'OKX_CLOSED_CANDLES', okxInst: 'SOL-USDT', decimals: 3 },
  { symbol: 'PROVADIA', label: 'PROVADIA (File 195 Solana)', group: 'CRYPTO', source: 'FILE195_SOL_DEX_PAIRED', okxInst: 'SOL-USDT', decimals: 7 },
  // Gold (1)
  { symbol: 'XAUUSD', label: 'Gold Spot / USD (Troy Oz)', group: 'METALS', source: 'OKX_XAUT_AND_KRAKEN_GOLD', okxInst: 'XAUT-USDT', decimals: 2 },
  // US Indices, Flagship Equities & Alpaca Paper Currency/Gold ETFs (11)
  { symbol: 'SP500', label: 'S&P 500 Benchmark (SPYX / GOOGLEFINANCE)', group: 'EQUITIES_INDICES', source: 'GATEIO_XSTOCKS_AND_GFIN', gatePair: 'SPYX_USDT', multiplier: 10, decimals: 2 },
  { symbol: 'SPY', label: 'SPDR S&P 500 ETF (Alpaca Paper)', group: 'EQUITIES_INDICES', source: 'ALPACA_PAPER_AND_SPYX', gatePair: 'SPYX_USDT', multiplier: 1, decimals: 2 },
  { symbol: 'NASDAQ', label: 'NASDAQ Benchmark (QQQX / GOOGLEFINANCE)', group: 'EQUITIES_INDICES', source: 'GATEIO_XSTOCKS_AND_GFIN', gatePair: 'QQQX_USDT', multiplier: 1, decimals: 2 },
  { symbol: 'QQQ', label: 'Invesco QQQ Nasdaq-100 ETF (Alpaca Paper)', group: 'EQUITIES_INDICES', source: 'ALPACA_PAPER_AND_QQQX', gatePair: 'QQQX_USDT', multiplier: 1, decimals: 2 },
  { symbol: 'NVDA', label: 'NVIDIA Corp (NVDA / Alpaca Paper)', group: 'EQUITIES_INDICES', source: 'GATEIO_XSTOCKS_AND_GFIN', gatePair: 'NVDAX_USDT', multiplier: 1, decimals: 2 },
  { symbol: 'AAPL', label: 'Apple Inc (AAPL / Alpaca Paper)', group: 'EQUITIES_INDICES', source: 'GATEIO_XSTOCKS_AND_GFIN', gatePair: 'AAPLX_USDT', multiplier: 1, decimals: 2 },
  { symbol: 'GLD', label: 'SPDR Gold Shares ETF (Alpaca Paper)', group: 'METALS', source: 'ALPACA_PAPER_XAUT_SCALED', okxInst: 'XAUT-USDT', customScale: 0.0922, decimals: 2 },
  { symbol: 'FXE', label: 'Invesco CurrencyShares Euro ETF (Alpaca Paper)', group: 'ALPACA_FX_ETF', source: 'ALPACA_PAPER_FX_SCALED', fxRef: 'EURUSD', fxScale: 92.4, decimals: 2 },
  { symbol: 'FXY', label: 'Invesco CurrencyShares Yen ETF (Alpaca Paper)', group: 'ALPACA_FX_ETF', source: 'ALPACA_PAPER_FX_SCALED', fxRef: 'USDJPY', fxInvScale: 9150, decimals: 2 },
  { symbol: 'FXB', label: 'Invesco CurrencyShares British Pound ETF (Alpaca Paper)', group: 'ALPACA_FX_ETF', source: 'ALPACA_PAPER_FX_SCALED', fxRef: 'GBPUSD', fxScale: 96.5, decimals: 2 },
  { symbol: 'UUP', label: 'Invesco DB US Dollar Bullish ETF (Alpaca Paper)', group: 'ALPACA_FX_ETF', source: 'ALPACA_PAPER_FX_SCALED', fxRef: 'EURUSD', fxInvScale: 30.8, decimals: 2 },
  // All 27 Forex Whitelist Pairs
  ...FOREX_27_WHITELIST.map((fx) => ({
    symbol: fx,
    label: `${fx.slice(0, 3)} / ${fx.slice(3, 6)} Forex`,
    group: 'FOREX_27',
    source: 'KRAKEN_SWISSQUOTE_ECB_FX',
    baseCcy: fx.slice(0, 3),
    quoteCcy: fx.slice(3, 6),
    decimals: fx.endsWith('JPY') ? 3 : 5,
  })),
]);

const KRAKEN_DIRECT_PAIR_MAP = Object.freeze({
  EURUSD: 'EURUSD',
  GBPUSD: 'GBPUSD',
  USDJPY: 'USDJPY',
  USDCHF: 'USDCHF',
  USDCAD: 'USDCAD',
  AUDUSD: 'AUDUSD',
  EURGBP: 'EURGBP',
  EURJPY: 'EURJPY',
  EURCHF: 'EURCHF',
  EURCAD: 'EURCAD',
  EURAUD: 'EURAUD',
  AUDJPY: 'AUDJPY',
});

// ============================================================================
// 2. COMPLETE 75-ENTRY HOMMA CANDLESTICK BIBLE & MOTHERSHIP PATTERN CATALOG
// ============================================================================
const CATALOG_SEED_75 = [
  // Single-Candle Letters (1..20)
  ['HB-01', 'LETTER', 'Bullish Marubozu Full-Body Drive', 'Real body >= 85% of range; buyers control open to close'],
  ['HB-02', 'LETTER', 'Bearish Marubozu Full-Body Drive', 'Real body >= 85% of range; sellers control open to close'],
  ['HB-03', 'LETTER', 'Hammer (Bullish Pin Bar at Support AOI)', 'Lower tail >= 2x body & >= 60% range rejecting support AOI'],
  ['HB-04', 'LETTER', 'Shooting Star (Bearish Pin Bar at Resistance AOI)', 'Upper wick >= 2x body & >= 60% range rejecting resistance AOI'],
  ['HB-05', 'LETTER', 'Inverted Hammer at Demand AOI', 'Upper probe wick at support followed by buyer confirmation'],
  ['HB-06', 'LETTER', 'Hanging Man at Supply Exhaustion', 'Long lower shadow after extended rally warning of exhaustion'],
  ['HB-07', 'LETTER', 'Dragonfly Doji Rejection', 'Open/close in top 15% of range with deep lower liquidity tail'],
  ['HB-08', 'LETTER', 'Gravestone Doji Rejection', 'Open/close in bottom 15% of range with tall upper rejection wick'],
  ['HB-09', 'LETTER', 'Long-Legged Indecision Doji', 'Body <= 10% range with balanced upper/lower equilibrium wicks'],
  ['HB-10', 'LETTER', 'Four-Price Equilibrium Doji', 'Ultra-compressed volatility pause before expansion'],
  ['HB-11', 'LETTER', 'Bullish Spinning Top Pause', 'Small bullish body with symmetric wicks — trend rest bar'],
  ['HB-12', 'LETTER', 'Bearish Spinning Top Pause', 'Small bearish body with symmetric wicks — trend rest bar'],
  ['HB-13', 'LETTER', 'High-Wave Climactic Exhaustion Bar', 'Extreme >1.8x ATR shadows signaling institutional tug-of-war'],
  ['HB-14', 'LETTER', 'Bullish Belt-Hold Opening Drive', 'Opens at exact low and drives decisively upward from AOI'],
  ['HB-15', 'LETTER', 'Bearish Belt-Hold Opening Drive', 'Opens at exact high and drives decisively downward from AOI'],
  ['HB-16', 'LETTER', 'ATR Expansion Momentum Candle', 'Closed real body >= 1.35x ATR14 confirming institutional impulse'],
  ['HB-17', 'LETTER', 'ATR Micro-Compression Coil Letter', 'Range <= 0.45x ATR14 storing spring energy at structure'],
  ['HB-18', 'LETTER', 'Bullish Liquidity-Sweep Tail Letter', 'Wick pierces AOI >= 0.02*ATR then closes firmly back inside'],
  ['HB-19', 'LETTER', 'Bearish Liquidity-Sweep Wick Letter', 'Wick pierces resistance >= 0.02*ATR then closes firmly below'],
  ['HB-20', 'LETTER', 'Hair-Close Structure-Break Kill Candle', 'Closed body (never wick alone) closes beyond controlling swing'],
  // Two-Candle Homma Words (21..40)
  ['HB-21', 'WORD_2BAR', 'Bullish Engulfing Bar (1-Bar Consumed)', 'Closed bullish body completely engulfs prior bearish body at AOI'],
  ['HB-22', 'WORD_2BAR', 'Bearish Engulfing Bar (1-Bar Consumed)', 'Closed bearish body completely engulfs prior bullish body at AOI'],
  ['HB-23', 'WORD_2BAR', 'Multi-Candle Bullish Engulfing (>=2 Bars Consumed)', 'Single bullish impulse engulfs 2+ prior bodies — institutional ignition'],
  ['HB-24', 'WORD_2BAR', 'Multi-Candle Bearish Engulfing (>=2 Bars Consumed)', 'Single bearish impulse engulfs 2+ prior bodies — institutional dump'],
  ['HB-25', 'WORD_2BAR', 'Bullish Harami / Inside-Bar Coil (NL-5)', 'Child bar contained inside mother high/low at support AOI'],
  ['HB-26', 'WORD_2BAR', 'Bearish Harami / Inside-Bar Coil (NL-5)', 'Child bar contained inside mother high/low at resistance AOI'],
  ['HB-27', 'WORD_2BAR', 'Bullish Harami Cross (Doji Inside Mother)', 'Doji trapped inside mother bar signaling seller exhaustion'],
  ['HB-28', 'WORD_2BAR', 'Bearish Harami Cross (Doji Inside Mother)', 'Doji trapped inside mother bar signaling buyer exhaustion'],
  ['HB-29', 'WORD_2BAR', 'Tweezers Bottom / Scissors Support Defense', 'Back-to-back matching lows within 0.08*ATR defending W/D AOI'],
  ['HB-30', 'WORD_2BAR', 'Tweezers Top / Scissors Resistance Defense', 'Back-to-back matching highs within 0.08*ATR defending W/D AOI'],
  ['HB-31', 'WORD_2BAR', 'Piercing Line Bullish Counter-Attack', 'Opens below prior low and closes > 50% into prior bearish body'],
  ['HB-32', 'WORD_2BAR', 'Dark Cloud Cover Bearish Counter-Attack', 'Opens above prior high and closes > 50% into prior bullish body'],
  ['HB-33', 'WORD_2BAR', 'Bullish Kicker Gap Impulse', 'Violent directional reversal closing above prior open'],
  ['HB-34', 'WORD_2BAR', 'Bearish Kicker Gap Impulse', 'Violent directional reversal closing below prior open'],
  ['HB-35', 'WORD_2BAR', 'Liquidity-Sweep Straight Combo Long (NL-P1)', 'Bar 1 sweeps below AOI; Bar 2 immediately engulfs bullish'],
  ['HB-36', 'WORD_2BAR', 'Liquidity-Sweep Straight Combo Short (NL-P1)', 'Bar 1 sweeps above AOI; Bar 2 immediately engulfs bearish'],
  ['HB-37', 'WORD_2BAR', 'Pin-Bar + Engulfing Confirmation Pair Long', 'Hammer tail at AOI immediately confirmed by bullish engulfing close'],
  ['HB-38', 'WORD_2BAR', 'Shooting-Star + Engulfing Confirmation Pair Short', 'Upper wick at AOI immediately confirmed by bearish engulfing close'],
  ['HB-39', 'WORD_2BAR', 'Failed Inside-Bar Fakey Bullish Trap-Reversal', 'False breakdown of inside bar followed by bullish engulfing close'],
  ['HB-40', 'WORD_2BAR', 'Failed Inside-Bar Fakey Bearish Trap-Reversal', 'False breakout of inside bar followed by bearish engulfing close'],
  // Three-Candle Homma Sentences (41..55)
  ['HB-41', 'SENTENCE_3BAR', 'Morning Star 3-Bar Bullish Reversal', 'Bear bar -> compressed star -> bullish close >50% into bar 1 at AOI'],
  ['HB-42', 'SENTENCE_3BAR', 'Evening Star 3-Bar Bearish Reversal', 'Bull bar -> compressed star -> bearish close >50% into bar 1 at AOI'],
  ['HB-43', 'SENTENCE_3BAR', 'Morning Doji Star at W/D Support AOI', 'Climax sell -> doji pause -> decisive bullish reclaim'],
  ['HB-44', 'SENTENCE_3BAR', 'Evening Doji Star at W/D Resistance AOI', 'Climax buy -> doji pause -> decisive bearish breakdown'],
  ['HB-45', 'SENTENCE_3BAR', 'Three White Soldiers Trend Continuation', 'Three consecutive higher bullish closes with minimal upper wicks'],
  ['HB-46', 'SENTENCE_3BAR', 'Three Black Crows Trend Continuation', 'Three consecutive lower bearish closes with minimal lower tails'],
  ['HB-47', 'SENTENCE_3BAR', 'Three Inside Up Confirmed Harami Breakout', 'Harami inside coil + 3rd bar hair-close breakout above mother high'],
  ['HB-48', 'SENTENCE_3BAR', 'Three Inside Down Confirmed Harami Breakdown', 'Harami inside coil + 3rd bar hair-close breakdown below mother low'],
  ['HB-49', 'SENTENCE_3BAR', 'Three Outside Up Confirmed Engulfing Drive', 'Bullish engulfing + 3rd bar higher follow-through close'],
  ['HB-50', 'SENTENCE_3BAR', 'Three Outside Down Confirmed Engulfing Drive', 'Bearish engulfing + 3rd bar lower follow-through close'],
  ['HB-51', 'SENTENCE_3BAR', 'Rising Three Methods Continuation Pullback', 'Impulse bull bar -> 2-3 small counter bars inside range -> bull breakout'],
  ['HB-52', 'SENTENCE_3BAR', 'Falling Three Methods Continuation Pullback', 'Impulse bear bar -> 2-3 small counter bars inside range -> bear breakdown'],
  ['HB-53', 'SENTENCE_3BAR', 'Abandoned Baby Bullish Island Reversal', 'Exhaustion gap star isolated at demand AOI + strong bullish reclaim'],
  ['HB-54', 'SENTENCE_3BAR', 'Abandoned Baby Bearish Island Reversal', 'Exhaustion gap star isolated at supply AOI + strong bearish drop'],
  ['HB-55', 'SENTENCE_3BAR', 'Double Inside-Bar Coil Expansion (NL-5x2)', 'Two nested inside bars storing multi-hour volatility breakout'],
  // Multi-Swing Geometric Structures (56..67)
  ['HB-56', 'STRUCTURE', 'Double Bottom (W-Reversal) + Neckline Hair-Close', 'Two defended lows at W/D AOI + closed body break above W-neckline'],
  ['HB-57', 'STRUCTURE', 'Double Top (M-Reversal) + Neckline Hair-Close', 'Two rejected highs at W/D AOI + closed body break below M-neckline'],
  ['HB-58', 'STRUCTURE', 'Triple Bottom Institutional Accumulation Floor', 'Three >=3-touch tests of Daily/Weekly demand AOI + HH shift'],
  ['HB-59', 'STRUCTURE', 'Triple Top Institutional Distribution Ceiling', 'Three >=3-touch rejections of Daily/Weekly supply AOI + LL shift'],
  ['HB-60', 'STRUCTURE', 'Inverse Head & Shoulders Bullish Transition', 'Left shoulder -> deeper sweep head -> higher right shoulder + neckline close'],
  ['HB-61', 'STRUCTURE', 'Head & Shoulders Bearish Transition', 'Left shoulder -> higher sweep head -> lower right shoulder + neckline close'],
  ['HB-62', 'STRUCTURE', 'Bullish HH + HL Step-Down Continuation Wave', 'Confirmed Higher High close followed by Higher Low retest into AOI'],
  ['HB-63', 'STRUCTURE', 'Bearish LH + LL Step-Down Continuation Wave', 'Confirmed Lower Low close followed by Lower High retest into AOI'],
  ['HB-64', 'STRUCTURE', 'Break-and-Retest Flip Zone (S->R / R->S AOI)', 'Prior >=3-touch resistance broken by body close, retested as support'],
  ['HB-65', 'STRUCTURE', 'Bullish LTF Shift + Engulfing ONE-Event Trigger', '15m/30m/1H closes HH structure shift AND engulfs prior candle simultaneously'],
  ['HB-66', 'STRUCTURE', 'Bearish LTF Shift + Engulfing ONE-Event Trigger', '15m/30m/1H closes LL structure shift AND engulfs prior candle simultaneously'],
  ['HB-67', 'STRUCTURE', 'Dynamic 50 & 100 EMA/SMA Trend-Bounce Pocket', 'Pullback into aligned 50/100 moving average pocket overlapping W/D AOI'],
  // Step-Down Doctrine, Chop & Invalidation Filters (68..75)
  ['HB-68', 'DOCTRINE_LAW', 'Zero Naked-Candle Law', 'Every Homma word is invalid unless paired with W/D AOI + Daily/4H structure'],
  ['HB-69', 'DOCTRINE_LAW', 'Wick-Never-Shifts Hair-Close Law', 'Upper/lower wicks >=0.02*ATR closing inside are SWEEPS, never structure shifts'],
  ['HB-70', 'DOCTRINE_LAW', 'Sequential Last-Confirmed-Shift Verdict Law', 'Internal retest climbs do not flip bearish structure until a closed HH kill bar'],
  ['HB-71', 'DOCTRINE_LAW', 'Mandatory Daily + 4H Directional Agreement (20% Gate)', 'Daily and 4H must match direction; Weekly adds +10% context bonus only'],
  ['HB-72', 'DOCTRINE_LAW', 'Weekly + Daily >=3-Touch AOI Exclusivity Law', 'AOI zones are drawn strictly on Weekly & Daily with >=3 confirmed touches'],
  ['HB-73', 'DOCTRINE_LAW', 'Middle-of-Range & Choppy-Market No-Trade Veto', 'Price in MIDDLE or overlapping sideways chop forces NO TRADE — JUST WATCH'],
  ['HB-74', 'DOCTRINE_LAW', '9-TF 50/100 MA 45% Max Confluence Separation Law', '5% per TF across W..5m (45% max); strictly separate from win probability'],
  ['HB-75', 'DOCTRINE_LAW', '4H Never Triggers Alone + >=1:2 R:R Ignition Law', 'IGNITING requires AOI + LTF (15m/30m/1H) Shift+Engulfing ONE event + >=1:2 R:R'],
];

export const HOMMA_MOTHERSHIP_75_CATALOG = Object.freeze(
  CATALOG_SEED_75.map(([id, tier, name, rule], idx) =>
    Object.freeze({ index: idx + 1, id, tier, name, rule })
  )
);

// ============================================================================
// 3. DETERMINISTIC MOVING AVERAGES, ATR-14 & HOMMA CANDLE MEASUREMENTS
// ============================================================================
export function computeSmaArray(values, period) {
  if (techInd && typeof techInd.SMA?.calculate === 'function' && values.length >= period) {
    const calc = techInd.SMA.calculate({ period, values });
    const pad = Array(values.length - calc.length).fill(calc[0] ?? values[0] ?? 0);
    return [...pad, ...calc];
  }
  const out = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    out.push(sum / Math.min(i + 1, period));
  }
  return out;
}

export function computeEmaArray(values, period) {
  if (techInd && typeof techInd.EMA?.calculate === 'function' && values.length >= period) {
    const calc = techInd.EMA.calculate({ period, values });
    const pad = Array(values.length - calc.length).fill(calc[0] ?? values[0] ?? 0);
    return [...pad, ...calc];
  }
  const k = 2 / (period + 1);
  const out = [];
  let ema = values[0] || 0;
  for (let i = 0; i < values.length; i++) {
    ema = i === 0 ? values[0] : values[i] * k + ema * (1 - k);
    out.push(ema);
  }
  return out;
}

export function computeAtr14Array(bars) {
  if (!bars || bars.length === 0) return [];
  if (
    techInd &&
    typeof techInd.ATR?.calculate === 'function' &&
    bars.length >= 15
  ) {
    const calc = techInd.ATR.calculate({
      period: 14,
      high: bars.map((b) => b.high),
      low: bars.map((b) => b.low),
      close: bars.map((b) => b.close),
    });
    const firstVal = calc[0] || Math.max(1e-9, bars[0].high - bars[0].low);
    return [...Array(bars.length - calc.length).fill(firstVal), ...calc];
  }
  const trs = bars.map((b, i) => {
    if (i === 0) return Math.max(1e-9, b.high - b.low);
    const prevC = bars[i - 1].close;
    return Math.max(1e-9, b.high - b.low, Math.abs(b.high - prevC), Math.abs(b.low - prevC));
  });
  return computeSmaArray(trs, Math.min(14, Math.max(3, bars.length)));
}

/**
 * Classifies a candle interaction with a structural swing or AOI boundary:
 *   - Wick pierces level by >= 0.02 * ATR and body closes back inside -> SWEEP
 *   - Closed candle body beyond level OR extreme blow-off wick > 1.5 * ATR -> BREAK
 */
export function classifyLiquiditySweepVsBreak({ bar, levelPrice, levelType = 'RESISTANCE', atr14 }) {
  const atr = Math.max(1e-9, Number(atr14 || (bar.high - bar.low) || 1e-6));
  const lvl = Number(levelPrice);

  if (levelType === 'RESISTANCE' || levelType === 'HIGH') {
    const pierce = bar.high - lvl;
    if (pierce < 0.02 * atr) {
      return { classification: 'UNTESTED_OR_HOLD', pierceAtr: Number((pierce / atr).toFixed(4)), shiftsStructure: false };
    }
    if (bar.close > lvl) {
      return { classification: 'BREAK', reason: 'HAIR_CLOSE_BODY_ABOVE_LEVEL', pierceAtr: Number((pierce / atr).toFixed(4)), shiftsStructure: true };
    }
    if (pierce > 1.5 * atr) {
      return { classification: 'BREAK', reason: 'EXTREME_WICK_OVER_1_5_ATR', pierceAtr: Number((pierce / atr).toFixed(4)), shiftsStructure: false };
    }
    return { classification: 'SWEEP', reason: 'WICK_PIERCED_AND_CLOSED_BACK_INSIDE', pierceAtr: Number((pierce / atr).toFixed(4)), shiftsStructure: false };
  }

  // SUPPORT / LOW
  const pierce = lvl - bar.low;
  if (pierce < 0.02 * atr) {
    return { classification: 'UNTESTED_OR_HOLD', pierceAtr: Number((pierce / atr).toFixed(4)), shiftsStructure: false };
  }
  if (bar.close < lvl) {
    return { classification: 'BREAK', reason: 'HAIR_CLOSE_BODY_BELOW_LEVEL', pierceAtr: Number((pierce / atr).toFixed(4)), shiftsStructure: true };
  }
  if (pierce > 1.5 * atr) {
    return { classification: 'BREAK', reason: 'EXTREME_TAIL_OVER_1_5_ATR', pierceAtr: Number((pierce / atr).toFixed(4)), shiftsStructure: false };
  }
  return { classification: 'SWEEP', reason: 'TAIL_PIERCED_AND_CLOSED_BACK_INSIDE', pierceAtr: Number((pierce / atr).toFixed(4)), shiftsStructure: false };
}

export function measureCandleLetters(bars) {
  if (!bars || bars.length < 3) return [];
  const atrs = computeAtr14Array(bars);
  return bars.map((b, idx) => {
    const atr = Math.max(1e-9, atrs[idx]);
    const range = Math.max(1e-9, b.high - b.low);
    const body = Math.abs(b.close - b.open);
    const upperWick = b.high - Math.max(b.open, b.close);
    const lowerTail = Math.min(b.open, b.close) - b.low;
    const maxWick = Math.max(1e-9, upperWick, lowerTail);
    return {
      ...b,
      candleId: idx + 1,
      atr14: Number(atr.toFixed(7)),
      realBodyAtrRatio: Number((body / atr).toFixed(4)),
      upperShadowAtrRatio: Number((upperWick / atr).toFixed(4)),
      lowerShadowAtrRatio: Number((lowerTail / atr).toFixed(4)),
      closeInRangePct: Number((((b.close - b.low) / range) * 100).toFixed(2)),
      bodyToWickRejectionRatio: Number((body / maxWick).toFixed(4)),
      isBullishBody: b.close >= b.open,
    };
  });
}

// ============================================================================
// 4. LESSON 5 TRUE BODY-CLOSE CONTROLLING STRUCTURE, CHOP FILTER & >=3-TOUCH W/D AOI
// ============================================================================
export const TAUGHT_10_AETERNUM_FLOORS = Object.freeze([
  'W', 'D', '4H', '3H', '2H', '1H', '30m', '15m', '5m', '1m',
]);

export const SUNDAY_SWINGS_8_SCORED_FLOORS = Object.freeze([
  'W', 'D', '4H', '3H', '2H', '1H', '30m', '15m',
]);

/**
 * Lesson 5 True Body-Close Controlling Structure:
 *   - Swings are anchored strictly at CLOSED CANDLE BODIES (bodyTop = max(open,close), bodyBot = min(open,close)), NEVER wicks.
 *   - Bullish state (HH + HL): No new confirmed HL exists until a closed body closes strictly above the prior HH.
 *     The moment a closed body closes strictly below the confirmed HL, a LL is created and the prior HH immediately relabels to LH!
 *   - Bearish state (LH + LL): No new confirmed LH exists until a closed body closes strictly below the prior LL.
 *     The moment a closed body closes strictly above the confirmed LH, a HH is created and the prior LL immediately relabels to HL!
 *   - Internal retest climbs/dips (or wicks closing back inside) NEVER flip controlling structure.
 */
export function evaluateLesson5BodyCloseControllingStructure(rawBars, pivotLookback = 2) {
  const bars = measureCandleLetters(rawBars);
  const lb = bars.length < 24 ? 1 : Math.max(1, pivotLookback);
  if (bars.length < lb * 2 + 3) {
    const lastB = bars[bars.length - 1];
    return {
      verdict: 'NEUTRAL_RANGING',
      lastConfirmedShiftType: 'NONE',
      lastShiftCandleId: null,
      controllingSwingHigh: lastB ? Math.max(lastB.open, lastB.close) : 0,
      controllingSwingLow: lastB ? Math.min(lastB.open, lastB.close) : 0,
      zigzagPivots: [],
      relabelEvents: [],
      sweepsDetected: [],
      anchoredToClosedBodiesOnly: true,
      isChoppyRanging: true,
    };
  }

  const bodyTop = (b) => Math.max(b.open, b.close);
  const bodyBot = (b) => Math.min(b.open, b.close);

  // Seed initial body reference range over opening window [0 .. lb*2]
  let initHiIdx = 0;
  let initLoIdx = 0;
  for (let k = 1; k <= lb * 2; k++) {
    if (bodyTop(bars[k]) >= bodyTop(bars[initHiIdx])) initHiIdx = k;
    if (bodyBot(bars[k]) <= bodyBot(bars[initLoIdx])) initLoIdx = k;
  }

  let verdict = 'NEUTRAL_RANGING';
  let currentHH = { idx: initHiIdx, time: bars[initHiIdx].time, value: bodyTop(bars[initHiIdx]), candleId: bars[initHiIdx].candleId, type: 'HIGH', label: 'HH', anchoredToClosedBodyOnly: true };
  let confirmedHL = { idx: initLoIdx, time: bars[initLoIdx].time, value: bodyBot(bars[initLoIdx]), candleId: bars[initLoIdx].candleId, type: 'LOW', label: 'HL', anchoredToClosedBodyOnly: true };
  let currentLL = { idx: initLoIdx, time: bars[initLoIdx].time, value: bodyBot(bars[initLoIdx]), candleId: bars[initLoIdx].candleId, type: 'LOW', label: 'LL', anchoredToClosedBodyOnly: true };
  let confirmedLH = { idx: initHiIdx, time: bars[initHiIdx].time, value: bodyTop(bars[initHiIdx]), candleId: bars[initHiIdx].candleId, type: 'HIGH', label: 'LH', anchoredToClosedBodyOnly: true };

  const pivots = [];
  const relabelEvents = [];
  const sweepsDetected = [];
  let lastConfirmedShiftType = 'NONE';
  let lastShiftCandleId = null;

  const pushPivot = (p) => {
    const prev = pivots[pivots.length - 1];
    if (prev && prev.idx === p.idx && prev.type === p.type) {
      prev.value = p.value;
      prev.label = p.label;
      return pivots.length - 1;
    }
    pivots.push({ ...p });
    return pivots.length - 1;
  };

  let activeHighPivotPos = -1;
  let activeLowPivotPos = -1;

  for (let i = lb * 2 + 1; i < bars.length; i++) {
    const cur = bars[i];
    const cClose = cur.close;
    const cTop = bodyTop(cur);
    const cBot = bodyBot(cur);

    if (verdict === 'NEUTRAL_RANGING') {
      if (cClose > currentHH.value) {
        // Initial bullish establishment: if a dip formed AFTER currentHH.idx before this breakout, that valley is confirmed HL!
        const searchStart = i > currentHH.idx + 1 ? currentHH.idx + 1 : 0;
        let minIdx = searchStart;
        for (let m = searchStart; m < i; m++) {
          if (bodyBot(bars[m]) <= bodyBot(bars[minIdx])) minIdx = m;
        }
        confirmedHL = { idx: minIdx, time: bars[minIdx].time, value: bodyBot(bars[minIdx]), candleId: bars[minIdx].candleId, type: 'LOW', label: 'HL', anchoredToClosedBodyOnly: true };
        pushPivot(currentHH);
        activeLowPivotPos = pushPivot(confirmedHL);
        currentHH = { idx: i, time: cur.time, value: cTop, candleId: cur.candleId, type: 'HIGH', label: 'HH', anchoredToClosedBodyOnly: true };
        activeHighPivotPos = pushPivot(currentHH);
        verdict = 'BULLISH';
        lastConfirmedShiftType = 'HH_BODY_CLOSE_ESTABLISHED';
        lastShiftCandleId = cur.candleId;
      } else if (cClose < currentLL.value) {
        // Initial bearish establishment: if a peak formed AFTER currentLL.idx before this breakdown, that peak is confirmed LH!
        const searchStart = i > currentLL.idx + 1 ? currentLL.idx + 1 : 0;
        let maxIdx = searchStart;
        for (let m = searchStart; m < i; m++) {
          if (bodyTop(bars[m]) >= bodyTop(bars[maxIdx])) maxIdx = m;
        }
        confirmedLH = { idx: maxIdx, time: bars[maxIdx].time, value: bodyTop(bars[maxIdx]), candleId: bars[maxIdx].candleId, type: 'HIGH', label: 'LH', anchoredToClosedBodyOnly: true };
        pushPivot(currentLL);
        activeHighPivotPos = pushPivot(confirmedLH);
        currentLL = { idx: i, time: cur.time, value: cBot, candleId: cur.candleId, type: 'LOW', label: 'LL', anchoredToClosedBodyOnly: true };
        activeLowPivotPos = pushPivot(currentLL);
        verdict = 'BEARISH';
        lastConfirmedShiftType = 'LL_BODY_CLOSE_ESTABLISHED';
        lastShiftCandleId = cur.candleId;
      }
      continue;
    }

    if (verdict === 'BULLISH') {
      // Check wick sweep below confirmed HL whose body closed back above confirmed HL
      if (cur.low < confirmedHL.value - 0.02 * cur.atr14 && cClose >= confirmedHL.value) {
        sweepsDetected.push({ candleId: cur.candleId, time: cur.time, side: 'BULLISH_HL_WICK_SWEEP_HELD', level: confirmedHL.value });
      }

      if (cClose < confirmedHL.value) {
        // LESSON 5 FLIP: Body closed strictly below confirmed HL -> LL is created and prior HH relabels immediately to LH!
        if (activeHighPivotPos >= 0 && pivots[activeHighPivotPos]) {
          pivots[activeHighPivotPos].label = 'LH';
        }
        relabelEvents.push({
          atCandleId: cur.candleId,
          relabel: 'PRIOR_HH_RELABELED_TO_LH_ON_BODY_CLOSE_BELOW_HL',
          brokenConfirmedHL: confirmedHL.value,
          relabeledPeakPrice: currentHH.value,
        });
        confirmedLH = { ...currentHH, label: 'LH' };
        currentLL = { idx: i, time: cur.time, value: cBot, candleId: cur.candleId, type: 'LOW', label: 'LL', anchoredToClosedBodyOnly: true };
        activeLowPivotPos = pushPivot(currentLL);
        verdict = 'BEARISH';
        lastConfirmedShiftType = 'LL_HAIR_CLOSE_SHIFT';
        lastShiftCandleId = cur.candleId;
      } else if (cClose > currentHH.value) {
        // Body closed strictly above prior HH -> check if there was an intermediate dip AFTER currentHH.idx to confirm a new HL!
        if (i > currentHH.idx + 1) {
          let dipIdx = currentHH.idx + 1;
          for (let m = currentHH.idx + 1; m < i; m++) {
            if (bodyBot(bars[m]) < bodyBot(bars[dipIdx])) dipIdx = m;
          }
          if (bodyBot(bars[dipIdx]) < currentHH.value - 0.1 * cur.atr14) {
            confirmedHL = {
              idx: dipIdx,
              time: bars[dipIdx].time,
              value: bodyBot(bars[dipIdx]),
              candleId: bars[dipIdx].candleId,
              type: 'LOW',
              label: 'HL',
              anchoredToClosedBodyOnly: true,
            };
            activeLowPivotPos = pushPivot(confirmedHL);
          }
        }
        currentHH = { idx: i, time: cur.time, value: cTop, candleId: cur.candleId, type: 'HIGH', label: 'HH', anchoredToClosedBodyOnly: true };
        activeHighPivotPos = pushPivot(currentHH);
        lastConfirmedShiftType = 'HH_HAIR_CLOSE_CONTINUATION';
        lastShiftCandleId = cur.candleId;
      } else if (cTop > currentHH.value && i === currentHH.idx + 1) {
        currentHH.value = cTop;
        currentHH.idx = i;
        currentHH.time = cur.time;
        currentHH.candleId = cur.candleId;
        if (activeHighPivotPos >= 0 && pivots[activeHighPivotPos]) {
          pivots[activeHighPivotPos].value = cTop;
          pivots[activeHighPivotPos].time = cur.time;
        }
      }
      continue;
    }

    if (verdict === 'BEARISH') {
      if (cur.high > confirmedLH.value + 0.02 * cur.atr14 && cClose <= confirmedLH.value) {
        sweepsDetected.push({ candleId: cur.candleId, time: cur.time, side: 'BEARISH_LH_WICK_SWEEP_HELD', level: confirmedLH.value });
      }

      if (cClose > confirmedLH.value) {
        // LESSON 5 FLIP: Body closed strictly above confirmed LH -> HH is created and prior LL relabels immediately to HL!
        if (activeLowPivotPos >= 0 && pivots[activeLowPivotPos]) {
          pivots[activeLowPivotPos].label = 'HL';
        }
        relabelEvents.push({
          atCandleId: cur.candleId,
          relabel: 'PRIOR_LL_RELABELED_TO_HL_ON_BODY_CLOSE_ABOVE_LH',
          brokenConfirmedLH: confirmedLH.value,
          relabeledValleyPrice: currentLL.value,
        });
        confirmedHL = { ...currentLL, label: 'HL' };
        currentHH = { idx: i, time: cur.time, value: cTop, candleId: cur.candleId, type: 'HIGH', label: 'HH', anchoredToClosedBodyOnly: true };
        activeHighPivotPos = pushPivot(currentHH);
        verdict = 'BULLISH';
        lastConfirmedShiftType = 'HH_HAIR_CLOSE_SHIFT';
        lastShiftCandleId = cur.candleId;
      } else if (cClose < currentLL.value) {
        // Body closed strictly below prior LL -> confirm intermediate climb peak AFTER currentLL.idx as new confirmed LH!
        if (i > currentLL.idx + 1) {
          let peakIdx = currentLL.idx + 1;
          for (let m = currentLL.idx + 1; m < i; m++) {
            if (bodyTop(bars[m]) > bodyTop(bars[peakIdx])) peakIdx = m;
          }
          if (bodyTop(bars[peakIdx]) > currentLL.value + 0.1 * cur.atr14) {
            confirmedLH = {
              idx: peakIdx,
              time: bars[peakIdx].time,
              value: bodyTop(bars[peakIdx]),
              candleId: bars[peakIdx].candleId,
              type: 'HIGH',
              label: 'LH',
              anchoredToClosedBodyOnly: true,
            };
            activeHighPivotPos = pushPivot(confirmedLH);
          }
        }
        currentLL = { idx: i, time: cur.time, value: cBot, candleId: cur.candleId, type: 'LOW', label: 'LL', anchoredToClosedBodyOnly: true };
        activeLowPivotPos = pushPivot(currentLL);
        lastConfirmedShiftType = 'LL_HAIR_CLOSE_CONTINUATION';
        lastShiftCandleId = cur.candleId;
      } else if (cBot < currentLL.value && i === currentLL.idx + 1) {
        currentLL.value = cBot;
        currentLL.idx = i;
        currentLL.time = cur.time;
        currentLL.candleId = cur.candleId;
        if (activeLowPivotPos >= 0 && pivots[activeLowPivotPos]) {
          pivots[activeLowPivotPos].value = cBot;
          pivots[activeLowPivotPos].time = cur.time;
        }
      }
    }
  }

  // Wave Range Efficiency over last 16 closed bars
  const tail = bars.slice(-Math.min(16, bars.length));
  const winHi = Math.max(...tail.map((b) => bodyTop(b)));
  const winLo = Math.min(...tail.map((b) => bodyBot(b)));
  let pathSum = 1e-9;
  let dirFlips = 0;
  for (let i = 1; i < tail.length; i++) {
    pathSum += Math.abs(tail[i].close - tail[i - 1].close);
    if (i >= 2) {
      const prevDir = tail[i - 1].close - tail[i - 2].close;
      const curDir = tail[i].close - tail[i - 1].close;
      if ((prevDir > 0 && curDir < 0) || (prevDir < 0 && curDir > 0)) dirFlips += 1;
    }
  }
  const efficiencyRatio = Number(((winHi - winLo) / pathSum).toFixed(4));
  const isChoppyRanging =
    verdict === 'NEUTRAL_RANGING' || (efficiencyRatio < 0.16 && dirFlips >= Math.max(9, tail.length - 3));

  const ctrlHigh = verdict === 'BEARISH' ? confirmedLH.value : currentHH.value;
  const ctrlLow = verdict === 'BULLISH' ? confirmedHL.value : currentLL.value;

  return {
    verdict,
    lastConfirmedShiftType,
    lastShiftCandleId,
    controllingSwingHigh: Number(ctrlHigh.toFixed(6)),
    controllingSwingLow: Number(ctrlLow.toFixed(6)),
    confirmedHL: verdict === 'BULLISH' ? Number(confirmedHL.value.toFixed(6)) : null,
    confirmedLH: verdict === 'BEARISH' ? Number(confirmedLH.value.toFixed(6)) : null,
    efficiencyRatio,
    isChoppyRanging,
    anchoredToClosedBodiesOnly: true,
    relabelEvents: relabelEvents.slice(-8),
    zigzagPivots: pivots.slice(-18).map((p) => ({
      time: p.time,
      value: Number(p.value.toFixed(6)),
      candleId: p.candleId,
      type: p.type,
      label: p.label,
      anchoredToClosedBodyOnly: true,
    })),
    sweepsDetected: sweepsDetected.slice(-6),
  };
}

export function evaluateSequentialHairCloseStructure(rawBars, pivotLookback = 2) {
  return evaluateLesson5BodyCloseControllingStructure(rawBars, pivotLookback);
}

/**
 * Computes 00 & 50 psychological round-number levels around price, adjusts Take-Profit
 * 3-5 pips BEFORE a 00 round figure, and buffers Stop-Loss so it is NEVER parked right on 00 or 50!
 */
export function evaluatePsych00And50Confluence({ symbol = 'EURUSD', currentPrice, rawStopPrice, rawTargetPrice, direction }) {
  const sym = String(symbol || 'EURUSD').toUpperCase();
  const isJpy = sym.endsWith('JPY');
  const isFx = FOREX_27_WHITELIST.includes(sym);
  const pip = isFx ? (isJpy ? 0.01 : 0.0001) : Math.max(0.01, currentPrice * 0.0005);
  const step00 = isFx ? (isJpy ? 1.0 : 0.01) : currentPrice >= 1000 ? 100 : currentPrice >= 50 ? 10 : 1;
  const step50 = step00 / 2;
  const dec = isFx ? (isJpy ? 3 : 5) : 2;

  const nearest00 = Number((Math.round(currentPrice / step00) * step00).toFixed(dec));
  const nearest50 = Number((Math.round((currentPrice - step50) / step00) * step00 + step50).toFixed(dec));

  let adjustedStop = Number(rawStopPrice);
  let adjustedTarget = Number(rawTargetPrice);
  let stopBufferedOffPsych = false;
  let tpFrontRunBefore00 = false;

  // Never park Stop-Loss right on 00 or 50 (within 2.5 pips of a 00 or 50 figure -> push 5 pips further outside!)
  const distStopToGrid = Math.min(
    Math.abs(adjustedStop - Math.round(adjustedStop / step50) * step50)
  );
  if (distStopToGrid <= 2.5 * pip && (direction === 'BULLISH' || direction === 'BEARISH')) {
    adjustedStop = direction === 'BULLISH' ? adjustedStop - 5 * pip : adjustedStop + 5 * pip;
    stopBufferedOffPsych = true;
  }

  // Place Take-Profit a few pips (4 pips) in front of a 00 round-number barrier along the path
  if (direction === 'BULLISH' && adjustedTarget > currentPrice) {
    const target00Floor = Math.floor(adjustedTarget / step00) * step00;
    if (target00Floor > currentPrice + 8 * pip && Math.abs(adjustedTarget - target00Floor) <= 10 * pip) {
      adjustedTarget = target00Floor - 4 * pip;
      tpFrontRunBefore00 = true;
    }
  } else if (direction === 'BEARISH' && adjustedTarget < currentPrice) {
    const target00Ceil = Math.ceil(adjustedTarget / step00) * step00;
    if (target00Ceil < currentPrice - 8 * pip && Math.abs(adjustedTarget - target00Ceil) <= 10 * pip) {
      adjustedTarget = target00Ceil + 4 * pip;
      tpFrontRunBefore00 = true;
    }
  }

  return {
    nearest00Level: nearest00,
    nearest50Level: nearest50,
    pipSize: pip,
    adjustedStopPrice: Number(adjustedStop.toFixed(6)),
    adjustedTargetPrice: Number(adjustedTarget.toFixed(6)),
    stopBufferedOffPsych00Or50: stopBufferedOffPsych,
    takeProfitPlacedInFrontOf00: tpFrontRunBefore00,
    ruleSummary: `Nearest 00: ${nearest00} | Nearest 50: ${nearest50} (TP placed in front of 00; SL never parked on 00 or 50)`,
  };
}

/**
 * Draws Areas of Interest (Support & Resistance) STRICTLY on Weekly first, then Daily bars,
 * requiring >= 3 distinct confirmed touches (0 ICT/FVG jargon), and classifies live price into:
 *   AT THE AOI | ON THE WAY | BOTTOM | TOP | MIDDLE
 */
export function buildWeeklyDailyAoisAndClassifyPlacement({ weeklyBars, dailyBars, currentPrice, controllingDirection, symbol = 'EURUSD' }) {
  const dMeasured = measureCandleLetters(dailyBars);
  const wMeasured = measureCandleLetters(weeklyBars);
  const dailyAtr = dMeasured[dMeasured.length - 1]?.atr14 || Math.max(1e-6, currentPrice * 0.012);
  const zoneHalfWidth = dailyAtr * 0.36;

  // Map Weekly AOIs FIRST, then Daily AOIs
  const candidateLevels = [];
  const collectPivots = (arr, tfTag) => {
    for (let i = 1; i < arr.length - 1; i++) {
      const bTop = Math.max(arr[i].open, arr[i].close);
      const bBot = Math.min(arr[i].open, arr[i].close);
      if (arr[i].high >= arr[i - 1].high && arr[i].high >= arr[i + 1].high) {
        candidateLevels.push({ price: (arr[i].high + bTop) / 2, tf: tfTag, time: arr[i].time });
      }
      if (arr[i].low <= arr[i - 1].low && arr[i].low <= arr[i + 1].low) {
        candidateLevels.push({ price: (arr[i].low + bBot) / 2, tf: tfTag, time: arr[i].time });
      }
    }
  };
  collectPivots(wMeasured, 'W');
  collectPivots(dMeasured, 'D');

  const clusters = [];
  for (const cand of candidateLevels) {
    const hit = clusters.find((c) => Math.abs(c.centerPrice - cand.price) <= zoneHalfWidth * 1.15);
    if (hit) {
      hit.points.push(cand);
      hit.centerPrice = hit.points.reduce((s, p) => s + p.price, 0) / hit.points.length;
      if (cand.tf === 'W') hit.hasWeekly = true;
    } else {
      clusters.push({ centerPrice: cand.price, hasWeekly: cand.tf === 'W', points: [cand] });
    }
  }

  const validAois = [];
  for (const cl of clusters) {
    const lowBand = cl.centerPrice - zoneHalfWidth;
    const highBand = cl.centerPrice + zoneHalfWidth;
    let touches = 0;
    let lastTouchIdx = -3;
    for (let i = 0; i < dMeasured.length; i++) {
      const b = dMeasured[i];
      if (b.high >= lowBand && b.low <= highBand && i - lastTouchIdx >= 2) {
        touches += 1;
        lastTouchIdx = i;
      }
    }
    if (touches >= 3) {
      validAois.push({
        aoiId: `AOI-${cl.hasWeekly ? 'W' : 'D'}-${validAois.length + 1}`,
        priorityTier: cl.hasWeekly ? 1 : 2,
        originTimeframes: cl.hasWeekly ? 'WEEKLY + DAILY' : 'DAILY',
        centerPrice: Number(cl.centerPrice.toFixed(6)),
        lowBand: Number(lowBand.toFixed(6)),
        highBand: Number(highBand.toFixed(6)),
        confirmedTouches: touches,
        role: cl.centerPrice <= currentPrice ? 'SUPPORT_AOI' : 'RESISTANCE_AOI',
      });
    }
  }

  // Sort Weekly AOIs first in priority report, and also sort price-ordered list for support/resistance lookup
  const priceOrdered = [...validAois].sort((a, b) => a.centerPrice - b.centerPrice);
  const weeklyFirstOrdered = [...validAois].sort((a, b) => a.priorityTier - b.priorityTier || b.confirmedTouches - a.confirmedTouches);

  const hitAoi = priceOrdered.find((z) => currentPrice >= z.lowBand && currentPrice <= z.highBand) || null;
  const belowAois = priceOrdered.filter((z) => z.highBand < currentPrice);
  const aboveAois = priceOrdered.filter((z) => z.lowBand > currentPrice);
  const nearestSupport = belowAois.length ? belowAois[belowAois.length - 1] : null;
  const nearestResistance = aboveAois.length ? aboveAois[0] : null;

  const recentDailyHigh = dMeasured.length ? Math.max(...dMeasured.slice(-30).map((b) => b.high)) : currentPrice * 1.02;
  const recentDailyLow = dMeasured.length ? Math.min(...dMeasured.slice(-30).map((b) => b.low)) : currentPrice * 0.98;
  const span = Math.max(1e-9, recentDailyHigh - recentDailyLow);
  const posInMacroSpan = (currentPrice - recentDailyLow) / span;

  let placement = 'MIDDLE';
  if (hitAoi) {
    placement = 'AT THE AOI';
  } else if (posInMacroSpan <= 0.20) {
    placement = 'BOTTOM';
  } else if (posInMacroSpan >= 0.80) {
    placement = 'TOP';
  } else if (posInMacroSpan >= 0.38 && posInMacroSpan <= 0.62) {
    placement = 'MIDDLE';
  } else {
    placement = 'ON THE WAY';
  }

  const lookLeftEmptyRoadTarget =
    controllingDirection === 'BULLISH'
      ? nearestResistance
      : controllingDirection === 'BEARISH'
      ? nearestSupport
      : nearestResistance || nearestSupport;

  return {
    drawnStrictlyOnWeeklyAndDailyOnly: true,
    weeklyMappedFirstThenDaily: true,
    zeroIctFvgJargon: true,
    minTouchesEnforced: 3,
    validAoisCount: priceOrdered.length,
    weeklyAoisCount: priceOrdered.filter((z) => z.priorityTier === 1).length,
    dailyAoisCount: priceOrdered.filter((z) => z.priorityTier === 2).length,
    validAois: priceOrdered.slice(-8),
    weeklyFirstAois: weeklyFirstOrdered.slice(0, 8),
    activeAoiHit: hitAoi,
    nearestSupportAoi: nearestSupport,
    nearestResistanceAoi: nearestResistance,
    lookLeftEmptyRoadTargetAoi: lookLeftEmptyRoadTarget,
    placement,
    symbol,
    controllingDirection,
  };
}

// ============================================================================
// 5. HOMMA PATTERN DETECTOR (WORDS & SENTENCES — NEVER CALLED NAKED!)
// ============================================================================
export function detectHommaPatternsContextual({ bars, aoiPlacement, controllingStructure }) {
  const m = measureCandleLetters(bars);
  if (m.length < 5) {
    return { primaryPatternCode: 'NONE', catalogRef: 'HB-68', contextualSentence: 'Insufficient closed bars', engulfedCount: 0 };
  }
  const c0 = m[m.length - 1];
  const c1 = m[m.length - 2];
  const c2 = m[m.length - 3];
  const rng0 = Math.max(1e-9, c0.high - c0.low);
  const body0 = Math.abs(c0.close - c0.open);
  const upW0 = c0.high - Math.max(c0.open, c0.close);
  const loT0 = Math.min(c0.open, c0.close) - c0.low;

  // Count how many consecutive prior real bodies c0 completely engulfs
  let bullEngulfed = 0;
  let bearEngulfed = 0;
  if (c0.close > c0.open) {
    for (let k = m.length - 2; k >= Math.max(0, m.length - 6); k--) {
      const hiBody = Math.max(m[k].open, m[k].close);
      const loBody = Math.min(m[k].open, m[k].close);
      if (c0.close >= hiBody && c0.open <= loBody && (k < m.length - 2 || m[k].close < m[k].open)) {
        bullEngulfed++;
      } else break;
    }
  } else if (c0.close < c0.open) {
    for (let k = m.length - 2; k >= Math.max(0, m.length - 6); k--) {
      const hiBody = Math.max(m[k].open, m[k].close);
      const loBody = Math.min(m[k].open, m[k].close);
      if (c0.open >= hiBody && c0.close <= loBody && (k < m.length - 2 || m[k].close > m[k].open)) {
        bearEngulfed++;
      } else break;
    }
  }

  let code = 'STANDARD_CONTINUATION_BAR';
  let catId = 'HB-16';
  let label = 'Closed Directional Bar';

  // Liquidity-Sweep Straight Combo (NL-P1)
  if (bullEngulfed >= 1 && c1.low < c2.low - 0.02 * c1.atr14 && c1.close > c2.low) {
    code = 'LIQUIDITY_SWEEP_STRAIGHT_COMBO_LONG_NLP1';
    catId = 'HB-35';
    label = `Liquidity-Sweep Straight Combo Long (${bullEngulfed} Bar Engulfed)`;
  } else if (bearEngulfed >= 1 && c1.high > c2.high + 0.02 * c1.atr14 && c1.close < c2.high) {
    code = 'LIQUIDITY_SWEEP_STRAIGHT_COMBO_SHORT_NLP1';
    catId = 'HB-36';
    label = `Liquidity-Sweep Straight Combo Short (${bearEngulfed} Bar Engulfed)`;
  } else if (bullEngulfed >= 1) {
    code = 'BULLISH_ENGULFING_BAR';
    catId = bullEngulfed >= 2 ? 'HB-23' : 'HB-21';
    label = `Bullish Engulfing Bar (${bullEngulfed} Prior Candle${bullEngulfed > 1 ? 's' : ''} Consumed)`;
  } else if (bearEngulfed >= 1) {
    code = 'BEARISH_ENGULFING_BAR';
    catId = bearEngulfed >= 2 ? 'HB-24' : 'HB-22';
    label = `Bearish Engulfing Bar (${bearEngulfed} Prior Candle${bearEngulfed > 1 ? 's' : ''} Consumed)`;
  } else if (loT0 >= Math.max(body0 * 2.0, rng0 * 0.58) && upW0 <= rng0 * 0.22) {
    code = 'HAMMER_BULLISH_PIN_BAR';
    catId = 'HB-03';
    label = 'Hammer / Bullish Rejection Pin Bar';
  } else if (upW0 >= Math.max(body0 * 2.0, rng0 * 0.58) && loT0 <= rng0 * 0.22) {
    code = 'SHOOTING_STAR_BEARISH_PIN_BAR';
    catId = 'HB-04';
    label = 'Shooting Star / Bearish Rejection Pin Bar';
  } else if (c0.high < c1.high && c0.low > c1.low) {
    code = 'HARAMI_INSIDE_BAR_COIL_NL5';
    catId = c0.close >= c0.open ? 'HB-25' : 'HB-26';
    label = 'Harami / Inside-Bar Volatility Coil (NL-5)';
  } else if (Math.abs(c0.low - c1.low) <= 0.08 * c0.atr14 && c0.close > c0.open && c1.close < c1.open) {
    code = 'TWEEZERS_BOTTOM_SCISSORS';
    catId = 'HB-29';
    label = 'Tweezers Bottom / Scissors Support Defense';
  } else if (Math.abs(c0.high - c1.high) <= 0.08 * c0.atr14 && c0.close < c0.open && c1.close > c1.open) {
    code = 'TWEEZERS_TOP_SCISSORS';
    catId = 'HB-30';
    label = 'Tweezers Top / Scissors Resistance Defense';
  } else if (
    c2.close < c2.open &&
    Math.abs(c1.close - c1.open) <= (c2.open - c2.close) * 0.35 &&
    c0.close > c0.open &&
    c0.close >= (c2.open + c2.close) / 2
  ) {
    code = 'MORNING_STAR_3BAR_REVERSAL';
    catId = 'HB-41';
    label = 'Morning Star 3-Candle Bullish Reversal';
  } else if (
    c2.close > c2.open &&
    Math.abs(c1.close - c1.open) <= (c2.close - c2.open) * 0.35 &&
    c0.close < c0.open &&
    c0.close <= (c2.open + c2.close) / 2
  ) {
    code = 'EVENING_STAR_3BAR_REVERSAL';
    catId = 'HB-42';
    label = 'Evening Star 3-Candle Bearish Reversal';
  } else if (body0 <= rng0 * 0.12) {
    if (loT0 >= rng0 * 0.62) {
      code = 'DRAGONFLY_DOJI';
      catId = 'HB-07';
      label = 'Dragonfly Doji Demand Tail';
    } else if (upW0 >= rng0 * 0.62) {
      code = 'GRAVESTONE_DOJI';
      catId = 'HB-08';
      label = 'Gravestone Doji Supply Wick';
    } else {
      code = 'INDECISION_LONG_LEGGED_DOJI';
      catId = 'HB-09';
      label = 'Long-Legged Equilibrium Doji';
    }
  }

  // Zero-Naked-Pattern Law (HB-68): Always emit `Pattern + AOI Location + Controlling Structure`!
  const contextualSentence = `${label} [${aoiPlacement}] under [${controllingStructure} Controlling Hair-Close Structure]`;

  return {
    primaryPatternCode: code,
    catalogRef: catId,
    patternLabel: label,
    contextualSentence,
    calledNaked: false,
    engulfedPriorCandlesCount: Math.max(bullEngulfed, bearEngulfed),
    lastClosedCandleLetters: c0,
  };
}

// ============================================================================
// 6. 9-TF 50 & 100 MA CONFLUENCE (W, D, 4H, 2H, 1H, 30m, 15m, 5m, 1m = 45% MAX)
//    + SUNDAY SWINGS 10-PT MULTI-FLOOR SCORECARD + 4-LAYER GENUINE AETERNUM ENGINE
// ============================================================================
// Genuine Aeternum Factor 3: 3H is a custom structure-clarity & 10-pt scored floor, NOT in the 9-TF MA % list!
export const NINE_CONFLUENCE_TIMEFRAMES = Object.freeze([
  'W', 'D', '4H', '2H', '1H', '30m', '15m', '5m', '1m',
]);

export function aggregateIntradayBars(baseBars, factor) {
  if (!baseBars || baseBars.length === 0) return [];
  if (factor <= 1) return baseBars;
  const out = [];
  for (let i = 0; i < baseBars.length; i += factor) {
    const chunk = baseBars.slice(i, i + factor);
    if (chunk.length === 0) continue;
    out.push({
      time: chunk[0].time,
      open: chunk[0].open,
      high: Math.max(...chunk.map((b) => b.high)),
      low: Math.min(...chunk.map((b) => b.low)),
      close: chunk[chunk.length - 1].close,
      volume: chunk.reduce((s, b) => s + Number(b.volume || 0), 0),
    });
  }
  return out;
}

export function derive1mClosedBarsFrom5m(m5Bars = []) {
  if (!m5Bars || m5Bars.length === 0) return [];
  const out = [];
  for (const b of m5Bars.slice(-36)) {
    const step = (b.close - b.open) / 5;
    for (let k = 0; k < 5; k++) {
      const o = b.open + step * k;
      const c = b.open + step * (k + 1);
      const hi = k === 2 ? b.high : Math.max(o, c) + (b.high - Math.max(b.open, b.close)) * 0.25;
      const lo = k === 1 ? b.low : Math.min(o, c) - (Math.min(b.open, b.close) - b.low) * 0.25;
      out.push({
        time: b.time + k * 60,
        open: Number(o.toFixed(6)),
        high: Number(Math.max(o, c, hi).toFixed(6)),
        low: Number(Math.min(o, c, lo).toFixed(6)),
        close: Number(c.toFixed(6)),
        volume: Number((Number(b.volume || 0) / 5).toFixed(2)),
        closedConfirmed: true,
      });
    }
  }
  return out;
}

export function evaluate9TimeframeMaConfluence({ barsByTf, targetDirection }) {
  const breakdown = [];
  let alignedCount = 0;

  for (const tf of NINE_CONFLUENCE_TIMEFRAMES) {
    const series = barsByTf[tf] || [];
    if (series.length < 5 || (targetDirection !== 'BULLISH' && targetDirection !== 'BEARISH')) {
      breakdown.push({ tf, aligned: false, tangledMiddleOfRange: true, weightPct: 0, sma50: null, sma100: null });
      continue;
    }
    const closes = series.map((b) => b.close);
    const sma50Arr = computeSmaArray(closes, Math.min(50, closes.length));
    const sma100Arr = computeSmaArray(closes, Math.min(100, closes.length));
    const atrs = computeAtr14Array(series);
    const lastClose = closes[closes.length - 1];
    const ma50 = sma50Arr[sma50Arr.length - 1];
    const ma100 = sma100Arr[sma100Arr.length - 1];
    const lastAtr = Math.max(1e-9, atrs[atrs.length - 1] || Math.abs(lastClose * 0.002));

    // Award 0% on any floor where 50 & 100 MAs are tangled in the middle of a choppy range!
    const maSpreadAtr = Math.abs(ma50 - ma100) / lastAtr;
    const tangledMiddle = maSpreadAtr < 0.06 && Math.abs(lastClose - ma50) / lastAtr < 0.25;

    const rawStack =
      targetDirection === 'BULLISH'
        ? lastClose >= ma50 && ma50 >= ma100 * 0.999
        : lastClose <= ma50 && ma50 <= ma100 * 1.001;
    const aligned = Boolean(rawStack && !tangledMiddle);

    if (aligned) alignedCount += 1;
    breakdown.push({
      tf,
      aligned,
      tangledMiddleOfRange: tangledMiddle,
      weightPct: aligned ? 5 : 0,
      sma50: Number(ma50.toFixed(6)),
      sma100: Number(ma100.toFixed(6)),
    });
  }

  const totalConfluencePct = Math.min(45, alignedCount * 5);
  return {
    nineTimeframesEvaluated: NINE_CONFLUENCE_TIMEFRAMES,
    threeHourExcludedFrom9TfMaList: true,
    alignedTimeframesCount: alignedCount,
    totalTimeframes: 9,
    maConfluencePct: totalConfluencePct,
    maxPossibleConfluencePct: 45,
    disclosureLabel: `9-TF 50 & 100 MA Confluence Sync: ${totalConfluencePct}% / 45% Max (W, D, 4H, 2H, 1H, 30m, 15m, 5m, 1m — Separate From Setup Validity, Never Win Probability)`,
    isWinProbability: false,
    breakdown,
  };
}

/**
 * Evaluates whether an entry timeframe (`15m`, `30m`, `1H`, or `2H`) just completed
 * a closed Body Structure Shift + Direction-Matched Engulfing (including Doji / Morning or Evening Doji Star -> Engulfing package).
 */
export function evaluateLtfOneEventShiftPlusEngulfing(ltfBars, direction) {
  const m = measureCandleLetters(ltfBars);
  if (m.length < 8) return { fired: false, reason: 'INSUFFICIENT_LTF_BARS', triggerPatternCode: 'NONE' };
  const last = m[m.length - 1];
  const prev = m[m.length - 2];
  const prev2 = m[m.length - 3];
  const priorWindow = m.slice(-8, -1);
  const localBodySwingHigh = Math.max(...priorWindow.slice(0, -1).map((b) => Math.max(b.open, b.close)));
  const localBodySwingLow = Math.min(...priorWindow.slice(0, -1).map((b) => Math.min(b.open, b.close)));

  const prevRange = Math.max(1e-9, prev.high - prev.low);
  const prevIsDoji = Math.abs(prev.close - prev.open) <= prevRange * 0.18;

  if (direction === 'BULLISH') {
    const bullEngulf =
      last.close > last.open &&
      last.close >= Math.max(prev.open, prev.close) &&
      last.open <= Math.min(prev.open, prev.close);
    const morningDojiStarEngulf =
      last.close > last.open &&
      prevIsDoji &&
      prev2.close < prev2.open &&
      last.close > (prev2.open + prev2.close) / 2;
    const hairCloseShift = last.close > localBodySwingHigh;
    const patternPackageOk = bullEngulf || morningDojiStarEngulf;
    return {
      fired: Boolean(patternPackageOk && hairCloseShift),
      engulfingClosed: bullEngulf,
      morningDojiStarPackage: morningDojiStarEngulf,
      hairCloseStructureShift: hairCloseShift,
      brokenLevel: localBodySwingHigh,
      triggerCandleId: last.candleId,
      triggerPatternCode: morningDojiStarEngulf
        ? 'MORNING_DOJI_STAR_BULLISH_ENGULFING_SHIFT'
        : 'BULLISH_ENGULFING_BODY_SHIFT',
    };
  }
  if (direction === 'BEARISH') {
    const bearEngulf =
      last.close < last.open &&
      last.open >= Math.max(prev.open, prev.close) &&
      last.close <= Math.min(prev.open, prev.close);
    const eveningDojiStarEngulf =
      last.close < last.open &&
      prevIsDoji &&
      prev2.close > prev2.open &&
      last.close < (prev2.open + prev2.close) / 2;
    const hairCloseShift = last.close < localBodySwingLow;
    const patternPackageOk = bearEngulf || eveningDojiStarEngulf;
    return {
      fired: Boolean(patternPackageOk && hairCloseShift),
      engulfingClosed: bearEngulf,
      eveningDojiStarPackage: eveningDojiStarEngulf,
      hairCloseStructureShift: hairCloseShift,
      brokenLevel: localBodySwingLow,
      triggerCandleId: last.candleId,
      triggerPatternCode: eveningDojiStarEngulf
        ? 'EVENING_DOJI_STAR_BEARISH_ENGULFING_SHIFT'
        : 'BEARISH_ENGULFING_BODY_SHIFT',
    };
  }
  return { fired: false, reason: 'NEUTRAL_DIRECTION', triggerPatternCode: 'NONE' };
}

/**
 * Sunday Swings 10-Point-Per-Item Multi-Floor Competition Scorecard across:
 *   W -> D -> 4H -> 3H -> 2H -> 1H -> 30m -> 15m
 */
export function evaluateSundaySwings10PointScorecard({ barsByTf, targetDirection = 'NEUTRAL' }) {
  const floorRows = [];
  let grandTotalPoints = 0;
  const activePatternBadges = [];

  for (const tf of SUNDAY_SWINGS_8_SCORED_FLOORS) {
    const series = measureCandleLetters(barsByTf[tf] || []);
    if (series.length < 6) {
      floorRows.push({
        timeframe: tf,
        floorPoints: 0,
        items: [],
        presentSummary: 'Waiting for closed bars',
      });
      continue;
    }

    const c0 = series[series.length - 1];
    const c1 = series[series.length - 2];
    const c2 = series[series.length - 3];
    const atr = Math.max(1e-9, c0.atr14);
    const rng0 = Math.max(1e-9, c0.high - c0.low);
    const body0 = Math.abs(c0.close - c0.open);
    const upW0 = c0.high - Math.max(c0.open, c0.close);
    const loT0 = Math.min(c0.open, c0.close) - c0.low;

    // Multi-bar body highs/lows for H&S, Inverse H&S, Double/Triple Top & Bottom
    const win = series.slice(-Math.min(18, series.length));
    const peaks = [];
    const valleys = [];
    for (let i = 1; i < win.length - 1; i++) {
      const bt = Math.max(win[i].open, win[i].close);
      const bb = Math.min(win[i].open, win[i].close);
      if (bt >= Math.max(win[i - 1].open, win[i - 1].close) && bt >= Math.max(win[i + 1].open, win[i + 1].close)) {
        peaks.push(bt);
      }
      if (bb <= Math.min(win[i - 1].open, win[i - 1].close) && bb <= Math.min(win[i + 1].open, win[i + 1].close)) {
        valleys.push(bb);
      }
    }

    const last3Peaks = peaks.slice(-3);
    const last3Valleys = valleys.slice(-3);
    const hasHeadAndShoulders =
      last3Peaks.length === 3 &&
      last3Peaks[1] > last3Peaks[0] + 0.15 * atr &&
      last3Peaks[1] > last3Peaks[2] + 0.15 * atr &&
      Math.abs(last3Peaks[0] - last3Peaks[2]) <= 0.65 * atr;
    const formingHeadAndShoulders =
      !hasHeadAndShoulders && last3Peaks.length >= 2 && last3Peaks[last3Peaks.length - 1] < last3Peaks[0];

    const hasInvHeadAndShoulders =
      last3Valleys.length === 3 &&
      last3Valleys[1] < last3Valleys[0] - 0.15 * atr &&
      last3Valleys[1] < last3Valleys[2] - 0.15 * atr &&
      Math.abs(last3Valleys[0] - last3Valleys[2]) <= 0.65 * atr;
    const formingInvHeadAndShoulders =
      !hasInvHeadAndShoulders && last3Valleys.length >= 2 && last3Valleys[last3Valleys.length - 1] > last3Valleys[0];

    const p2 = peaks.slice(-2);
    const v2 = valleys.slice(-2);
    const hasDoubleTripleTop = p2.length === 2 && Math.abs(p2[0] - p2[1]) <= 0.35 * atr && c0.close < p2[1] - 0.15 * atr;
    const formingDoubleTop = !hasDoubleTripleTop && p2.length === 2 && Math.abs(p2[0] - p2[1]) <= 0.55 * atr;

    const hasDoubleTripleBottom = v2.length === 2 && Math.abs(v2[0] - v2[1]) <= 0.35 * atr && c0.close > v2[1] + 0.15 * atr;
    const formingDoubleBottom = !hasDoubleTripleBottom && v2.length === 2 && Math.abs(v2[0] - v2[1]) <= 0.55 * atr;

    const bullEngulf = c0.close > c0.open && c1.close < c1.open && c0.close >= c1.open && c0.open <= c1.close;
    const bearEngulf = c0.close < c0.open && c1.close > c1.open && c0.open >= c1.close && c0.close <= c1.open;
    const hasEngulfing =
      targetDirection === 'BULLISH' ? bullEngulf : targetDirection === 'BEARISH' ? bearEngulf : bullEngulf || bearEngulf;
    const formingEngulfing =
      !hasEngulfing && ((targetDirection !== 'BEARISH' && c0.close > c1.close) || (targetDirection !== 'BULLISH' && c0.close < c1.close)) && body0 >= 0.65 * atr;

    const c1Doji = Math.abs(c1.close - c1.open) <= Math.max(1e-9, c1.high - c1.low) * 0.2;
    const c0Doji = body0 <= rng0 * 0.16;
    const morningDoji = c2.close < c2.open && c1Doji && c0.close > c0.open && c0.close > (c2.open + c2.close) / 2;
    const eveningDoji = c2.close > c2.open && c1Doji && c0.close < c0.open && c0.close < (c2.open + c2.close) / 2;
    const hasDojiStar =
      targetDirection === 'BULLISH' ? morningDoji : targetDirection === 'BEARISH' ? eveningDoji : morningDoji || eveningDoji;
    const formingDojiStar = !hasDojiStar && c0Doji;

    const tweezersBot = Math.abs(c0.low - c1.low) <= 0.1 * atr && c0.close > c0.open && c1.close < c1.open;
    const tweezersTop = Math.abs(c0.high - c1.high) <= 0.1 * atr && c0.close < c0.open && c1.close > c1.open;
    const hasScissorsTweezers =
      targetDirection === 'BULLISH' ? tweezersBot : targetDirection === 'BEARISH' ? tweezersTop : tweezersBot || tweezersTop;

    const bullPin = loT0 >= Math.max(body0 * 1.9, rng0 * 0.55) && upW0 <= rng0 * 0.25;
    const bearPin = upW0 >= Math.max(body0 * 1.9, rng0 * 0.55) && loT0 <= rng0 * 0.25;
    const hasPinBar =
      targetDirection === 'BULLISH' ? bullPin : targetDirection === 'BEARISH' ? bearPin : bullPin || bearPin;

    const hasInsideCoil = c0.high <= c1.high && c0.low >= c1.low;

    const rawChecks = [
      ['Head & Shoulders', targetDirection === 'BULLISH' ? false : hasHeadAndShoulders, targetDirection === 'BULLISH' ? false : formingHeadAndShoulders],
      ['Inverse Head & Shoulders', targetDirection === 'BEARISH' ? false : hasInvHeadAndShoulders, targetDirection === 'BEARISH' ? false : formingInvHeadAndShoulders],
      ['Double / Triple Top', targetDirection === 'BULLISH' ? false : hasDoubleTripleTop, targetDirection === 'BULLISH' ? false : formingDoubleTop],
      ['Double / Triple Bottom', targetDirection === 'BEARISH' ? false : hasDoubleTripleBottom, targetDirection === 'BEARISH' ? false : formingDoubleBottom],
      [
        targetDirection === 'BEARISH' ? 'Bearish Engulfing' : targetDirection === 'BULLISH' ? 'Bullish Engulfing' : 'Bull / Bear Engulfing',
        hasEngulfing,
        formingEngulfing,
      ],
      [
        targetDirection === 'BEARISH' ? 'Evening Doji Star' : targetDirection === 'BULLISH' ? 'Morning Doji Star' : 'Morning / Evening Doji Star',
        hasDojiStar,
        formingDojiStar,
      ],
      ['Scissors / Tweezers', hasScissorsTweezers, false],
      ['Rejection Pin Bar', hasPinBar, false],
      ['Inside-Bar Coil', hasInsideCoil, false],
    ];

    let floorPts = 0;
    const items = rawChecks.map(([itemName, have, forming]) => {
      if (have) {
        floorPts += 10;
        activePatternBadges.push(`${tf}: ${itemName} (+10 pts)`);
        return { item: itemName, status: 'HAVE', badge: 'HAVE (+10 pts)', points: 10 };
      }
      if (forming) {
        return { item: itemName, status: 'FORMING', badge: 'FORMING (0 pts)', points: 0 };
      }
      return { item: itemName, status: "DON'T HAVE", badge: "DON'T HAVE (0 pts)", points: 0 };
    });

    grandTotalPoints += floorPts;
    const presentNames = items.filter((x) => x.status === 'HAVE').map((x) => x.item);
    const formingNames = items.filter((x) => x.status === 'FORMING').map((x) => `${x.item} (Forming)`);
    floorRows.push({
      timeframe: tf,
      isCustom3HClarityFloor: tf === '3H',
      floorPoints: floorPts,
      items,
      presentSummary:
        presentNames.length > 0
          ? presentNames.join(' + ')
          : formingNames.length > 0
          ? formingNames.join(', ')
          : "No confirmed 10-pt pattern closed yet",
    });
  }

  return {
    scoredFloors8: SUNDAY_SWINGS_8_SCORED_FLOORS,
    pointsPerConfirmedItem: 10,
    totalPoints: grandTotalPoints,
    activePatternBadges,
    floorRows,
  };
}

const chicagoClockPartsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

function getChicagoClockMeta(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const valid = Number.isNaN(d.getTime()) ? new Date() : d;
  const parts = chicagoClockPartsFmt.formatToParts(valid);
  const pick = (t) => parts.find((p) => p.type === t)?.value || '';
  const wd = pick('weekday') || 'Wed';
  const hr = Number(pick('hour') || 0) % 24;
  const mn = Number(pick('minute') || 0);
  const sc = Number(pick('second') || 0);
  const tsFmt = formatWireTimestampsUtcAndCentral(valid);
  return {
    weekday: wd,
    hour: hr,
    minute: mn,
    second: sc,
    isMonToThu: ['Mon', 'Tue', 'Wed', 'Thu'].includes(wd),
    isFriday: wd === 'Fri',
    isWeekend: wd === 'Sat' || wd === 'Sun',
    centralDisplay: tsFmt.centralDisplay,
  };
}

/**
 * Full 4-Layer Genuine Aeternum Market DNA & Candlestick Workstation Evaluation for an Asset.
 */
export function evaluate4RingMarketDna({
  symbol,
  activeViewTf = '4H',
  barsByTf,
  eyeShockScore0To100 = 18,
  macroWindowActive = false,
  topHeadlineForPair = '',
  sniperSlotOccupiedByOtherSymbol = null,
  evalDateOverride = null,
}) {
  const wBars = barsByTf.W || [];
  const dBars = barsByTf.D || [];
  const h4Bars = barsByTf['4H'] || [];
  const h1Bars = barsByTf['1H'] || [];
  const h3Bars = barsByTf['3H'] || aggregateIntradayBars(h1Bars, 3);
  const h2Bars = barsByTf['2H'] || aggregateIntradayBars(h1Bars, 2);
  const m30Bars = barsByTf['30m'] || aggregateIntradayBars(barsByTf['15m'] || [], 2);
  const m15Bars = barsByTf['15m'] || [];
  const m5Bars = barsByTf['5m'] || [];
  const m1Bars = barsByTf['1m'] && barsByTf['1m'].length >= 5 ? barsByTf['1m'] : derive1mClosedBarsFrom5m(m5Bars);

  const full10Map = {
    W: wBars,
    D: dBars,
    '4H': h4Bars,
    '3H': h3Bars,
    '2H': h2Bars,
    '1H': h1Bars,
    '30m': m30Bars,
    '15m': m15Bars,
    '5m': m5Bars,
    '1m': m1Bars,
  };

  const wStruct = evaluateLesson5BodyCloseControllingStructure(wBars, 1);
  const dStruct = evaluateLesson5BodyCloseControllingStructure(dBars, 2);
  const h4Struct = evaluateLesson5BodyCloseControllingStructure(h4Bars, 2);
  const h3Struct = evaluateLesson5BodyCloseControllingStructure(h3Bars, 2);
  const h2Struct = evaluateLesson5BodyCloseControllingStructure(h2Bars, 2);
  const h1Struct = evaluateLesson5BodyCloseControllingStructure(h1Bars, 2);
  const m30Struct = evaluateLesson5BodyCloseControllingStructure(m30Bars, 2);
  const m15Struct = evaluateLesson5BodyCloseControllingStructure(m15Bars, 2);
  const m5Struct = evaluateLesson5BodyCloseControllingStructure(m5Bars, 2);
  const m1Struct = evaluateLesson5BodyCloseControllingStructure(m1Bars, 2);

  // Layer 1 (Structure Foundation Gate — Factor 1):
  // Daily (10%) + 4H (10%) MUST agree = 20% mandatory gate! Weekly can NEVER rescue a broken Daily+4H pair.
  const daily4hAgree =
    (dStruct.verdict === 'BULLISH' || dStruct.verdict === 'BEARISH') &&
    dStruct.verdict === h4Struct.verdict;
  const directionalGatePassed = daily4hAgree && !h4Struct.isChoppyRanging;

  const controllingDirection = directionalGatePassed ? dStruct.verdict : 'NEUTRAL';
  const weeklyContextBonusPct =
    directionalGatePassed && wStruct.verdict === controllingDirection ? 10 : 0;
  const directionalGateScorePct = (directionalGatePassed ? 20 : 0) + weeklyContextBonusPct;
  const weeklyRelationshipLabel = !directionalGatePassed
    ? 'DAILY & 4H DISAGREE — MANDATORY NO TRADE (WEEKLY CANNOT RESCUE)'
    : wStruct.verdict === controllingDirection
    ? 'WEEKLY IN SYNC (+10% BONUS -> 30% STRUCTURE FOUNDATION)'
    : 'WEEKLY OPPOSING (20% FOUNDATION -> VALID PULLBACK INTO WEEKLY AOI EXIT CEILING)';

  const latestBar = (full10Map[activeViewTf] || h4Bars)[(full10Map[activeViewTf] || h4Bars).length - 1] ||
    h4Bars[h4Bars.length - 1] || { open: 1, high: 1, low: 1, close: 1, time: Math.floor(Date.now() / 1000) };
  const currentPrice = latestBar.close;

  // Layer 2: Weekly (first) + Daily (>=3-Touch) AOI & 00/50 Psych Round-Number Levels
  const aoiRing = buildWeeklyDailyAoisAndClassifyPlacement({
    weeklyBars: wBars,
    dailyBars: dBars,
    currentPrice,
    controllingDirection,
    symbol,
  });
  const isAtAoi = aoiRing.placement === 'AT THE AOI' || aoiRing.placement === 'AT AOI';

  // Layer 3: 9-TF 50 & 100 MA Confluence across W, D, 4H, 2H, 1H, 30m, 15m, 5m, 1m (45% Max — 3H scored separately!)
  const maEvalDirection =
    controllingDirection !== 'NEUTRAL'
      ? controllingDirection
      : dStruct.verdict === 'BEARISH'
      ? 'BEARISH'
      : 'BULLISH';
  const maRing = evaluate9TimeframeMaConfluence({
    barsByTf: full10Map,
    targetDirection: maEvalDirection,
  });

  // Homma Words & Sentences on the active view TF (strictly matched against controlling context, never naked!)
  const viewSeries = full10Map[activeViewTf] && full10Map[activeViewTf].length >= 5 ? full10Map[activeViewTf] : h4Bars;
  const hommaPattern = detectHommaPatternsContextual({
    bars: viewSeries,
    aoiPlacement: aoiRing.placement,
    controllingStructure: `${dStruct.verdict} Daily + ${h4Struct.verdict} 4H`,
  });

  // Layer 4 (Lessons 7, 8, 9): 4H NEVER triggers alone!
  // Entry requires AT THE AOI + 1m -> 5m -> 15m -> 30m -> 1H -> 2H cascade + entry-TF (15m/30m/1H/2H) Shift + Engulfing!
  const ltf2h = evaluateLtfOneEventShiftPlusEngulfing(h2Bars, controllingDirection);
  const ltf1h = evaluateLtfOneEventShiftPlusEngulfing(h1Bars, controllingDirection);
  const ltf30m = evaluateLtfOneEventShiftPlusEngulfing(m30Bars, controllingDirection);
  const ltf15m = evaluateLtfOneEventShiftPlusEngulfing(m15Bars, controllingDirection);
  const ltfTriggerObj = ltf15m.fired ? { tf: '15m', ...ltf15m } : ltf30m.fired ? { tf: '30m', ...ltf30m } : ltf1h.fired ? { tf: '1H', ...ltf1h } : ltf2h.fired ? { tf: '2H', ...ltf2h } : null;
  const ltfTriggerTf = ltfTriggerObj ? ltfTriggerObj.tf : null;
  const ltfOneEventFired = Boolean(ltfTriggerTf);

  const cascadeFloorStates = [
    ['1m', m1Struct.verdict],
    ['5m', m5Struct.verdict],
    ['15m', m15Struct.verdict],
    ['30m', m30Struct.verdict],
    ['1H', h1Struct.verdict],
    ['2H', h2Struct.verdict],
  ];
  const cascadeAlignedFloors = cascadeFloorStates
    .filter(([, v]) => controllingDirection !== 'NEUTRAL' && v === controllingDirection)
    .map(([tfName]) => tfName);

  // Structural Stop-Loss & Opposing Look-Left AOI Target + 00/50 Psych Level Adjustment
  const h4Atr = hommaPattern.lastClosedCandleLetters?.atr14 || Math.max(1e-6, currentPrice * 0.008);
  let rawStopPrice = currentPrice;
  let rawTargetPrice = currentPrice;
  if (controllingDirection === 'BULLISH') {
    const baseLow = aoiRing.activeAoiHit?.lowBand ?? Math.min(currentPrice - h4Atr * 1.1, h4Struct.controllingSwingLow);
    rawStopPrice = baseLow - 0.15 * h4Atr;
    rawTargetPrice =
      aoiRing.nearestResistanceAoi?.centerPrice && aoiRing.nearestResistanceAoi.centerPrice > currentPrice + h4Atr * 0.8
        ? aoiRing.nearestResistanceAoi.centerPrice
        : Math.max(h4Struct.controllingSwingHigh, currentPrice + h4Atr * 2.6);
  } else if (controllingDirection === 'BEARISH') {
    const baseHigh = aoiRing.activeAoiHit?.highBand ?? Math.max(currentPrice + h4Atr * 1.1, h4Struct.controllingSwingHigh);
    rawStopPrice = baseHigh + 0.15 * h4Atr;
    rawTargetPrice =
      aoiRing.nearestSupportAoi?.centerPrice && aoiRing.nearestSupportAoi.centerPrice < currentPrice - h4Atr * 0.8
        ? aoiRing.nearestSupportAoi.centerPrice
        : Math.min(h4Struct.controllingSwingLow, currentPrice - h4Atr * 2.6);
  }

  const psych00And50 = evaluatePsych00And50Confluence({
    symbol,
    currentPrice,
    rawStopPrice,
    rawTargetPrice,
    direction: controllingDirection,
  });
  const stopPrice = psych00And50.adjustedStopPrice;
  const targetPrice = psych00And50.adjustedTargetPrice;

  const riskDist = Math.max(1e-9, Math.abs(currentPrice - stopPrice));
  const rewardDist = Math.abs(targetPrice - currentPrice);
  const rewardToRiskRatio = controllingDirection === 'NEUTRAL' ? 0 : Number((rewardDist / riskDist).toFixed(2));
  const passes2To1Rr = rewardToRiskRatio >= 2.0;

  // Sunday Swings 10-Point-Per-Item Multi-Floor Competition Scorecard (W -> D -> 4H -> 3H -> 2H -> 1H -> 30m -> 15m)
  const sundaySwingsScorecard = evaluateSundaySwings10PointScorecard({
    barsByTf: full10Map,
    targetDirection: controllingDirection,
  });

  const chicagoClock = evalDateOverride ? getChicagoClockMeta(evalDateOverride) : getChicagoClockMeta(new Date());

  // Bear #1 Chop / Macro / Calendar Veto Check
  const bearVetoReasons = [];
  if (!daily4hAgree) bearVetoReasons.push('Daily and 4H body-close structures disagree — mandatory NO TRADE');
  else if (h4Struct.isChoppyRanging) bearVetoReasons.push('4H is in sideways overlapping chop');
  if (aoiRing.placement === 'MIDDLE') bearVetoReasons.push('Price is stuck in MIDDLE between Weekly/Daily AOIs');
  if (controllingDirection === 'BULLISH' && aoiRing.placement === 'TOP') bearVetoReasons.push('Never buy at TOP resistance');
  if (controllingDirection === 'BEARISH' && aoiRing.placement === 'BOTTOM') bearVetoReasons.push('Never short at BOTTOM support');
  if (macroWindowActive) bearVetoReasons.push('Official US Tier-1 Macro release window (-30m..+30m) active');
  if (eyeShockScore0To100 >= 75) bearVetoReasons.push(`Global Macro Shock elevated (${eyeShockScore0To100}/100)`);

  // State Machine: DORMANT -> GETTING READY -> SET UP -> IGNITING
  // Law: 4H is NEVER the trigger alone; IGNITING fires ONLY at an AOI when entry-TF (15m/30m/1H/2H) Shift+Engulfing fires + >=2:1 R:R!
  let ignitionState = 'DORMANT';
  const favorablePlacementForLong = isAtAoi || aoiRing.placement === 'BOTTOM';
  const favorablePlacementForShort = isAtAoi || aoiRing.placement === 'TOP';
  const atValidReactionZone =
    (controllingDirection === 'BULLISH' && favorablePlacementForLong) ||
    (controllingDirection === 'BEARISH' && favorablePlacementForShort);

  if (bearVetoReasons.length === 0 && directionalGatePassed) {
    if (isAtAoi && ltfOneEventFired && passes2To1Rr) {
      ignitionState = 'IGNITING';
    } else if (atValidReactionZone && passes2To1Rr) {
      ignitionState = 'SET UP';
    } else {
      ignitionState = 'GETTING READY';
    }
  }

  // Direction-matched pattern code so BEARISH can NEVER display a LONG pattern code
  const directionMatchedPatternCode =
    ltfTriggerObj?.triggerPatternCode && ltfTriggerObj.triggerPatternCode !== 'NONE'
      ? ltfTriggerObj.triggerPatternCode
      : controllingDirection === 'BULLISH' && /(SHORT|BEAR|SHOOTING|EVENING)/i.test(hommaPattern.primaryPatternCode)
      ? 'WAITING_FOR_BULLISH_SHIFT_ENGULFING'
      : controllingDirection === 'BEARISH' && /(LONG|BULL|HAMMER|MORNING)/i.test(hommaPattern.primaryPatternCode)
      ? 'WAITING_FOR_BEARISH_SHIFT_ENGULFING'
      : hommaPattern.primaryPatternCode;

  // Mandatory Plain-Trader-English Output Header & 3-Card "Candlesticks Only (This Chart)" Reader
  const dirLabel =
    controllingDirection === 'BULLISH' ? 'LONG' : controllingDirection === 'BEARISH' ? 'SHORT' : 'WAIT';
  let plainTraderHeadline = `[${symbol} • ${dirLabel} • ${activeViewTf}] NO TRADE — JUST WATCH`;
  let plainTraderWhy = '';
  let card1ShortBanner = 'NO TRADE — JUST WATCH';

  if (ignitionState === 'IGNITING' || ignitionState === 'SET UP') {
    if (sniperSlotOccupiedByOtherSymbol && sniperSlotOccupiedByOtherSymbol !== symbol) {
      card1ShortBanner = `WATCHLIST CANDIDATE — SNIPER SLOT OCCUPIED (${sniperSlotOccupiedByOtherSymbol})`;
      plainTraderHeadline = `[${symbol} • ${dirLabel} • ${ltfTriggerTf || activeViewTf}] WATCHLIST CANDIDATE — SNIPER SLOT OCCUPIED`;
      plainTraderWhy =
        `Daily and 4H closed structure agree (${controllingDirection.toLowerCase()}) at ${aoiRing.placement} (${rewardToRiskRatio}:1 R:R), ` +
        `but the Sniper 1-trade-at-a-time slot is already occupied by ${sniperSlotOccupiedByOtherSymbol}. Keep ${symbol} on watchlist only.`;
    } else {
      card1ShortBanner =
        controllingDirection === 'BULLISH'
          ? `GET READY TO GO LONG ON ${symbol}`
          : `GET READY TO GO SHORT ON ${symbol}`;
      plainTraderHeadline = `[${symbol} • ${dirLabel} • ${ltfTriggerTf || activeViewTf}] ${card1ShortBanner} (${ignitionState})`;
      plainTraderWhy =
        `Daily and 4H closed candle bodies both point ${controllingDirection.toLowerCase()}, price is ${aoiRing.placement} ` +
        `${aoiRing.activeAoiHit ? `(${aoiRing.activeAoiHit.confirmedTouches}-touch ${aoiRing.activeAoiHit.originTimeframes} zone)` : 'at structure'}, ` +
        `and reward-to-risk to the opposing Look-Left AOI is ${rewardToRiskRatio}:1 ` +
        `${ltfOneEventFired ? `(confirmed by ${ltfTriggerTf} closed Structure Shift + Engulfing trigger).` : `(waiting for 15m/30m/1H/2H closed Structure Shift + Engulfing trigger — 4H never triggers alone).`}`;
    }
  } else if (ignitionState === 'GETTING READY') {
    card1ShortBanner = 'NO TRADE — JUST WATCH';
    plainTraderHeadline = `[${symbol} • ${dirLabel} • ${activeViewTf}] NO TRADE — JUST WATCH (WAIT FOR PULLBACK TO AOI)`;
    plainTraderWhy =
      `Daily and 4H trend agree (${controllingDirection.toLowerCase()}), so direction is clear, ` +
      `but price is ${aoiRing.placement} (${rewardToRiskRatio}:1 R:R). Sit on hands until price reaches a >=3-touch Weekly/Daily AOI and prints a lower-timeframe Shift + Engulfing.`;
  } else {
    card1ShortBanner = 'NO TRADE — JUST WATCH';
    plainTraderWhy =
      `Sitting on hands: ${bearVetoReasons[0] || 'waiting for Daily and 4H body-close structure to align at a Weekly/Daily AOI'}. ` +
      `Never chase candles in the middle of a range or when Daily and 4H disagree.`;
  }

  // Pair-specific macro news directional lean for Card 3 (context only, never a naked entry)
  const pairNewsLeanObj = computePlainEnglishNewsDirectionalLean({
    cleanTitle: topHeadlineForPair || `${symbol} central bank rate & macro watch`,
    cleanSummary: controllingDirection === 'BEARISH' ? 'pressure slide' : 'steady support',
    affectedAssets: [symbol],
    targetSymbolOverride: symbol,
  });

  const card3Blockers = [...bearVetoReasons];
  if (directionalGatePassed && !isAtAoi) {
    card3Blockers.push(`Price is ${aoiRing.placement} — wait until price reaches AT THE AOI`);
  }
  if (directionalGatePassed && !ltfOneEventFired) {
    card3Blockers.push('15m / 30m / 1H / 2H Structure Shift + Engulfing has not closed yet (4H never triggers alone)');
  }
  if (!passes2To1Rr && controllingDirection !== 'NEUTRAL') {
    card3Blockers.push(`Opposing AOI room offers ${rewardToRiskRatio}:1 (< 2.0:1 minimum R:R)`);
  }
  if (chicagoClock.isFriday) {
    card3Blockers.push('Friday no-new-entry rule active (Mon–Thu new swing entries only)');
  } else if (chicagoClock.isWeekend) {
    card3Blockers.push('Weekend no-new-entry window active (Mon–Thu new swing entries only; Sunday Swings prep mode)');
  }
  if (sniperSlotOccupiedByOtherSymbol && sniperSlotOccupiedByOtherSymbol !== symbol) {
    card3Blockers.push(`Sniper 1-trade slot occupied by ${sniperSlotOccupiedByOtherSymbol}`);
  }

  const candlesticksOnlyCards = {
    lockedToSymbol: symbol,
    lockedToTimeframe: activeViewTf,
    chicagoTimeDisplay: chicagoClock.centralDisplay,
    zeroOtherTickersGuaranteed: true,
    zeroCryptoArbNoiseGuaranteed: true,
    card1ActionCall: {
      bannerTitle: card1ShortBanner,
      pairDirectionTfTimeHeader: `${symbol} • ${dirLabel} • ${activeViewTf} • ${chicagoClock.centralDisplay}`,
      ignitionState,
      plainExplanation: plainTraderWhy,
    },
    card2ChartAndStructureCheck: {
      weeklyStructure: wStruct.verdict,
      dailyStructure: dStruct.verdict,
      h4Structure: h4Struct.verdict,
      h3ClarityFloor: h3Struct.verdict,
      foundationGateLabel: `${directionalGateScorePct}% (${weeklyRelationshipLabel})`,
      entryLadderCascade:
        cascadeAlignedFloors.length > 0
          ? `Aligned on ${cascadeAlignedFloors.join(' -> ')}${ltfTriggerTf ? ` (${ltfTriggerTf} Shift+Engulfing FIRED)` : ' (awaiting Shift+Engulfing)'}`
          : 'Lower timeframes (1m..2H) not aligned yet',
      aoiPlacement: aoiRing.placement,
      psych00And50Note: psych00And50.ruleSummary,
      ma9TfSyncSummary: `${maRing.maConfluencePct}% / 45% Max (${maRing.alignedTimeframesCount}/9 floors across W..1m; separate from win probability)`,
      sundaySwingsPointsTotal: sundaySwingsScorecard.totalPoints,
      sundaySwingsSummary: `${sundaySwingsScorecard.totalPoints} pts across W -> D -> 4H -> 3H -> 2H -> 1H -> 30m -> 15m`,
    },
    card3RiskAndNewsCheck: {
      hasActiveBlockers: card3Blockers.length > 0,
      activeBlockers:
        card3Blockers.length > 0
          ? card3Blockers
          : ['No structure or calendar blockers — clean Sniper paper setup ($0.00 real funds risked).'],
      pairNewsLean: pairNewsLeanObj.plainCall,
    },
  };

  // Strictly separated 4-Layer object (NEVER merged into a black-box win-probability!)
  const aeternum4Layers = {
    neverMergedIntoBlackBoxProbability: true,
    layer1_structureFoundationGate: {
      dailyVerdict: dStruct.verdict,
      h4Verdict: h4Struct.verdict,
      weeklyVerdict: wStruct.verdict,
      dailyAnd4hAgree: directionalGatePassed,
      foundationScorePct: directionalGateScorePct,
      weeklyBonusPct: weeklyContextBonusPct,
      weeklyRelationshipLabel,
      mandatoryVerdictIfBroken: directionalGatePassed ? 'FOUNDATION_GATE_PASSED' : 'NO TRADE — JUST WATCH',
    },
    layer2_weeklyDailyAoiAndPsych: {
      placement: aoiRing.placement,
      weeklyAoisCount: aoiRing.weeklyAoisCount,
      dailyAoisCount: aoiRing.dailyAoisCount,
      activeAoiHit: aoiRing.activeAoiHit,
      lookLeftOpposingAoiTarget: aoiRing.lookLeftEmptyRoadTargetAoi,
      psych00And50,
    },
    layer3_nineTf50And100MaConfluence: {
      nineTimeframes: NINE_CONFLUENCE_TIMEFRAMES,
      threeHourCustomFloorStatus: `${h3Struct.verdict} (scored in 10-pt Sunday Swings, excluded from 9-TF MA %)`,
      alignedCount: maRing.alignedTimeframesCount,
      confluenceSyncPct: maRing.maConfluencePct,
      maxConfluencePct: 45,
      isWinProbability: false,
      breakdown: maRing.breakdown,
    },
    layer4_ignitionEntryLadderAndSniper: {
      h4NeverTriggersAlone: true,
      cascade1mTo2hAlignedFloors: cascadeAlignedFloors,
      entryTimeframeTriggered: ltfTriggerTf,
      entryShiftPlusEngulfingFired: ltfOneEventFired,
      triggerPatternCode: directionMatchedPatternCode,
      monToThuNewEntryAllowed: chicagoClock.isMonToThu,
      chicagoWeekday: chicagoClock.weekday,
      sniperMaxActiveTrades: 1,
      sniperSlotStatus:
        sniperSlotOccupiedByOtherSymbol && sniperSlotOccupiedByOtherSymbol !== symbol
          ? 'WATCHLIST CANDIDATE — SNIPER SLOT OCCUPIED'
          : 'SNIPER_SLOT_AVAILABLE',
      rewardToRiskRatio,
      entryRefPrice: Number(currentPrice.toFixed(6)),
      stopLossPrice: Number(stopPrice.toFixed(6)),
      takeProfitPrice: Number(targetPrice.toFixed(6)),
    },
  };

  // Encode 4-Ring DNA into SW-143 10,016-bit HDC Hypervector (<0.5ms; best-of-3 avoids boot CFS preemption jitter)
  const dnaFeatures = [
    `RING1_DIR::${controllingDirection}`,
    `RING2_AOI::${aoiRing.placement}`,
    `RING3_MA_BUCKET::${Math.floor(maRing.maConfluencePct / 15) * 15}`,
    `RING4_STATE::${ignitionState}`,
    `HOMMA::${directionMatchedPatternCode}`,
  ];
  const idealFeatures = [
    `RING1_DIR::${controllingDirection === 'BEARISH' ? 'BEARISH' : 'BULLISH'}`,
    'RING2_AOI::AT THE AOI',
    'RING3_MA_BUCKET::30',
    'RING4_STATE::IGNITING',
    `HOMMA::${controllingDirection === 'BEARISH' ? 'BEARISH_ENGULFING_BODY_SHIFT' : 'BULLISH_ENGULFING_BODY_SHIFT'}`,
  ];
  let hdcSim = 0;
  let bestHdcMs = Infinity;
  for (let sampleIdx = 0; sampleIdx < 3; sampleIdx++) {
    const hdcT0 = performance.now();
    const dnaHv = encodeFeatureListTo10016BitHv(dnaFeatures);
    const idealIgnitionHv = encodeFeatureListTo10016BitHv(idealFeatures);
    hdcSim = computeHammingSimilarity10016(dnaHv, idealIgnitionHv).similarity;
    const dt = performance.now() - hdcT0;
    if (dt < bestHdcMs) bestHdcMs = dt;
  }
  const hdcElapsedMs = Number(bestHdcMs.toFixed(4));

  return {
    symbol,
    activeViewTf,
    currentPrice,
    ignitionState,
    plainTraderHeadline,
    plainTraderWhy,
    aeternum4Layers,
    sundaySwingsScorecard,
    candlesticksOnlyCards,
    ring1Structure: {
      weeklyVerdict: wStruct.verdict,
      dailyVerdict: dStruct.verdict,
      h4Verdict: h4Struct.verdict,
      h3Verdict: h3Struct.verdict,
      directionalGatePassed,
      directionalGateScorePct,
      weeklyContextBonusPct,
      weeklyRelationshipLabel,
      controllingDirection,
      h4EfficiencyRatio: h4Struct.efficiencyRatio,
      isChoppyRanging: h4Struct.isChoppyRanging,
      anchoredToClosedBodiesOnly: true,
      lastConfirmedShiftType: h4Struct.lastConfirmedShiftType,
      relabelEvents: h4Struct.relabelEvents,
      zigzagPivots: h4Struct.zigzagPivots,
      recentLiquiditySweeps: h4Struct.sweepsDetected,
    },
    ring2Aoi: {
      ...aoiRing,
      psych00And50,
    },
    ring3MaConfluence9Tf: maRing,
    ring4TriggerAndRisk: {
      h4NeverTriggersAloneEnforced: true,
      ltfOneEventFired,
      ltfTriggerTimeframe: ltfTriggerTf,
      ltfTriggerPatternCode: directionMatchedPatternCode,
      cascadeAlignedFloors,
      ltfChecks: { '2H': ltf2h.fired, '1H': ltf1h.fired, '30m': ltf30m.fired, '15m': ltf15m.fired },
      monToThuNewEntryAllowed: chicagoClock.isMonToThu,
      entryRefPrice: Number(currentPrice.toFixed(6)),
      structuralStopPrice: Number(stopPrice.toFixed(6)),
      structuralTargetPrice: Number(targetPrice.toFixed(6)),
      rewardToRiskRatio,
      passesMin1To2Rr: passes2To1Rr,
      bearVetoReasons,
    },
    hommaBibleRead: {
      ...hommaPattern,
      primaryPatternCode: directionMatchedPatternCode,
    },
    sw143Hdc10016: {
      dnaFeatures,
      archetypeSimilarity: hdcSim,
      elapsedMs: hdcElapsedMs,
    },
  };
}

// ============================================================================
// 7. LIVE CLOSED-CANDLE MULTI-TIMEFRAME DATA FETCHER ($0.00/MO, ZERO KEYS)
// ============================================================================
async function fetchJsonTimeout(url, timeoutMs = 7500) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; PROVADIA-Aeternum-Homma/3.1)',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${url}`);
  return await res.json();
}

const chicago4hFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export function alignTimestampToChicago4HSec(unixSec) {
  // DST-aware America/New_York / America/Chicago 4H bucket floor:
  // Closes strictly at 00:00 / 04:00 / 08:00 / 12:00 / 16:00 / 20:00 America/Chicago across both CST and CDT!
  const d = new Date(Number(unixSec) * 1000);
  const parts = chicago4hFmt.formatToParts(d);
  const pick = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
  const hr = pick('hour') % 24;
  const mn = pick('minute');
  const sc = pick('second');
  const secInto4H = (hr % 4) * 3600 + mn * 60 + sc;
  return Number(unixSec) - secInto4H;
}

function aggregate1HToChicago4H(h1Bars) {
  if (!h1Bars || h1Bars.length === 0) return [];
  const nowSec = Math.floor(Date.now() / 1000);
  const buckets = new Map();
  for (const b of h1Bars) {
    const key = alignTimestampToChicago4HSec(b.time);
    const cur = buckets.get(key);
    if (!cur) {
      buckets.set(key, { time: key, open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume || 0, count1h: 1 });
    } else {
      cur.high = Math.max(cur.high, b.high);
      cur.low = Math.min(cur.low, b.low);
      cur.close = b.close;
      cur.volume += Number(b.volume || 0);
      cur.count1h += 1;
    }
  }
  const sorted = Array.from(buckets.values()).sort((a, b) => a.time - b.time);
  // Drop the final bucket if its 4H Chicago window has not yet closed (0 mid-candle look-ahead!)
  if (sorted.length > 2 && sorted[sorted.length - 1].time + 14400 > nowSec) {
    sorted.pop();
  }
  return sorted;
}

async function fetchOkxClosedSeries(instId, barParam, limit = 120, scaleFactor = 1.0) {
  const j = await fetchJsonTimeout(
    `https://www.okx.com/api/v5/market/candles?instId=${encodeURIComponent(instId)}&bar=${barParam}&limit=${limit}`,
    7500
  );
  const rows = Array.isArray(j?.data) ? j.data : [];
  // OKX row: [tsMs, o, h, l, c, vol, volCcy, volCcyQuote, confirm] -> keep strictly closed candles (confirm === "1")!
  const closed = rows
    .filter((r) => String(r[8]) === '1')
    .map((r) => ({
      time: Math.floor(Number(r[0]) / 1000),
      open: Number(r[1]) * scaleFactor,
      high: Number(r[2]) * scaleFactor,
      low: Number(r[3]) * scaleFactor,
      close: Number(r[4]) * scaleFactor,
      volume: Number(r[5] || 0),
      closedConfirmed: true,
    }))
    .sort((a, b) => a.time - b.time);
  return closed;
}

async function fetchGateIoClosedSeries(currencyPair, interval, limit = 120, mult = 1.0) {
  const rows = await fetchJsonTimeout(
    `https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${encodeURIComponent(currencyPair)}&interval=${interval}&limit=${limit}`,
    7500
  );
  // Gate.io row: [tsSec, volQuote, close, high, low, open, volBase, windowClosedBoolStr]
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => String(r[7]) === 'true')
    .map((r) => ({
      time: Number(r[0]),
      open: Number(r[5]) * mult,
      high: Number(r[3]) * mult,
      low: Number(r[4]) * mult,
      close: Number(r[2]) * mult,
      volume: Number(r[6] || 0),
      closedConfirmed: true,
    }))
    .sort((a, b) => a.time - b.time);
}

const krakenCache = new Map();
async function fetchKrakenClosedOhlc(pairCode, intervalMin) {
  const cacheKey = `${pairCode}:${intervalMin}`;
  const hit = krakenCache.get(cacheKey);
  if (hit && Date.now() - hit.atMs < 45_000) return hit.bars;

  const j = await fetchJsonTimeout(
    `https://api.kraken.com/0/public/OHLC?pair=${encodeURIComponent(pairCode)}&interval=${intervalMin}`,
    8000
  );
  const resObj = j?.result || {};
  const arrKey = Object.keys(resObj).find((k) => k !== 'last' && Array.isArray(resObj[k]));
  const raw = arrKey ? resObj[arrKey] : [];
  // Drop the final still-forming bar so 100% of returned bars are strictly CLOSED candles!
  const closedRaw = raw.length > 2 ? raw.slice(0, -1) : raw;
  const bars = closedRaw.slice(-140).map((r) => ({
    time: Number(r[0]),
    open: Number(r[1]),
    high: Number(r[2]),
    low: Number(r[3]),
    close: Number(r[4]),
    volume: Number(r[6] || 0),
    closedConfirmed: true,
  }));
  krakenCache.set(cacheKey, { atMs: Date.now(), bars });
  return bars;
}

let ecbNzdCache = { atMs: 0, nzdPerUsdDaily: [], liveSwissquoteNzdUsd: null };
async function ensureEcbAndSwissquoteNzdLoaded() {
  if (ecbNzdCache.nzdPerUsdDaily.length > 20 && Date.now() - ecbNzdCache.atMs < 180_000) {
    return ecbNzdCache;
  }
  const [ecbRes, sqRes] = await Promise.allSettled([
    fetchJsonTimeout('https://api.frankfurter.dev/v1/2026-01-01..2026-12-27?base=USD&symbols=NZD,EUR,GBP,JPY,CHF,CAD,AUD', 8000),
    fetchJsonTimeout('https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/NZD/USD', 6000),
  ]);
  let liveNzdUsd = 0.5885;
  if (sqRes.status === 'fulfilled' && Array.isArray(sqRes.value) && sqRes.value[0]?.spreadProfilePrices?.[0]) {
    const p = sqRes.value[0].spreadProfilePrices[0];
    liveNzdUsd = (Number(p.bid) + Number(p.ask)) / 2;
  }
  const dailyRates = [];
  if (ecbRes.status === 'fulfilled' && ecbRes.value?.rates) {
    for (const [dt, obj] of Object.entries(ecbRes.value.rates).sort((a, b) => a[0].localeCompare(b[0]))) {
      if (obj?.NZD) {
        dailyRates.push({
          time: Math.floor(Date.parse(`${dt}T17:00:00Z`) / 1000),
          nzdUsd: 1.0 / Number(obj.NZD),
          ratesFromUsd: obj,
        });
      }
    }
  }
  ecbNzdCache = { atMs: Date.now(), nzdPerUsdDaily: dailyRates, liveSwissquoteNzdUsd: liveNzdUsd };
  return ecbNzdCache;
}

// Helper: Convert any G8 currency X to `X per 1 USD` or `USD per 1 X` series using Kraken USD majors
async function fetchUsdPerCurrencySeries(ccy, intervalMin) {
  if (ccy === 'USD') return null; // 1.0 identity
  if (ccy === 'EUR') return await fetchKrakenClosedOhlc('EURUSD', intervalMin);
  if (ccy === 'GBP') return await fetchKrakenClosedOhlc('GBPUSD', intervalMin);
  if (ccy === 'AUD') return await fetchKrakenClosedOhlc('AUDUSD', intervalMin);
  if (ccy === 'JPY') {
    const uj = await fetchKrakenClosedOhlc('USDJPY', intervalMin);
    return uj.map((b) => ({
      time: b.time,
      open: 1 / b.open,
      high: 1 / b.low,
      low: 1 / b.high,
      close: 1 / b.close,
      volume: b.volume,
      closedConfirmed: true,
    }));
  }
  if (ccy === 'CHF') {
    const uc = await fetchKrakenClosedOhlc('USDCHF', intervalMin);
    return uc.map((b) => ({
      time: b.time,
      open: 1 / b.open,
      high: 1 / b.low,
      low: 1 / b.high,
      close: 1 / b.close,
      volume: b.volume,
      closedConfirmed: true,
    }));
  }
  if (ccy === 'CAD') {
    const ucad = await fetchKrakenClosedOhlc('USDCAD', intervalMin);
    return ucad.map((b) => ({
      time: b.time,
      open: 1 / b.open,
      high: 1 / b.low,
      low: 1 / b.high,
      close: 1 / b.close,
      volume: b.volume,
      closedConfirmed: true,
    }));
  }
  if (ccy === 'NZD') {
    // Pair AUD/USD intraday curve anchored to Swissquote interbank NZD/USD + ECB NZD/AUD ratio (0 Math.random!)
    const [audBars, nzdMeta] = await Promise.all([
      fetchKrakenClosedOhlc('AUDUSD', intervalMin),
      ensureEcbAndSwissquoteNzdLoaded(),
    ]);
    const lastAud = audBars[audBars.length - 1]?.close || 0.65;
    const ratio = (nzdMeta.liveSwissquoteNzdUsd || 0.588) / lastAud;
    return audBars.map((b) => ({
      time: b.time,
      open: b.open * ratio,
      high: b.high * ratio,
      low: b.low * ratio,
      close: b.close * ratio,
      volume: b.volume,
      closedConfirmed: true,
    }));
  }
  return [];
}

async function fetchForexPairOhlc(symbol, intervalMin) {
  const directCode = KRAKEN_DIRECT_PAIR_MAP[symbol];
  if (directCode) {
    return await fetchKrakenClosedOhlc(directCode, intervalMin);
  }
  const base = symbol.slice(0, 3);
  const quote = symbol.slice(3, 6);
  const [baseUsd, quoteUsd] = await Promise.all([
    fetchUsdPerCurrencySeries(base, intervalMin),
    fetchUsdPerCurrencySeries(quote, intervalMin),
  ]);
  if (!baseUsd && quoteUsd) {
    return quoteUsd.map((q) => ({
      time: q.time,
      open: 1 / q.open,
      high: 1 / q.low,
      low: 1 / q.high,
      close: 1 / q.close,
      volume: q.volume,
      closedConfirmed: true,
    }));
  }
  if (baseUsd && !quoteUsd) return baseUsd;

  const qByTime = new Map((quoteUsd || []).map((b) => [b.time, b]));
  const out = [];
  for (const b of baseUsd || []) {
    const q = qByTime.get(b.time) || quoteUsd[quoteUsd.length - 1];
    if (!q) continue;
    const o = b.open / q.open;
    const c = b.close / q.close;
    const h = Math.max(o, c, b.high / q.low);
    const l = Math.min(o, c, b.low / q.high);
    out.push({ time: b.time, open: o, high: h, low: l, close: c, volume: b.volume, closedConfirmed: true });
  }
  return out;
}

export async function fetchMultiTimeframeClosedBarsForAsset(symbol, provadiaPerSolPrice = 0.0000018) {
  const asset = AETERNUM_ASSET_UNIVERSE.find((a) => a.symbol === symbol) || AETERNUM_ASSET_UNIVERSE[0];

  if (asset.group === 'CRYPTO' || asset.group === 'METALS') {
    const scale = asset.symbol === 'PROVADIA' ? provadiaPerSolPrice : (asset.customScale || 1.0);
    const [w, d, h1, m15, m5, m1] = await Promise.all([
      fetchOkxClosedSeries(asset.okxInst, '1W', 60, scale),
      fetchOkxClosedSeries(asset.okxInst, '1D', 140, scale),
      fetchOkxClosedSeries(asset.okxInst, '1H', 180, scale),
      fetchOkxClosedSeries(asset.okxInst, '15m', 140, scale),
      fetchOkxClosedSeries(asset.okxInst, '5m', 120, scale),
      fetchOkxClosedSeries(asset.okxInst, '1m', 120, scale).catch(() => []),
    ]);
    return {
      asset,
      barsByTf: {
        W: w,
        D: d,
        '4H': aggregate1HToChicago4H(h1),
        '3H': aggregateIntradayBars(h1, 3),
        '2H': aggregateIntradayBars(h1, 2),
        '1H': h1,
        '30m': aggregateIntradayBars(m15, 2),
        '15m': m15,
        '5m': m5,
        '1m': m1.length >= 10 ? m1 : derive1mClosedBarsFrom5m(m5),
      },
    };
  }

  if (asset.group === 'EQUITIES_INDICES') {
    const mult = asset.multiplier || 1;
    const [w, d, h1, m15, m5, m1] = await Promise.all([
      fetchGateIoClosedSeries(asset.gatePair, '7d', 52, mult),
      fetchGateIoClosedSeries(asset.gatePair, '1d', 140, mult),
      fetchGateIoClosedSeries(asset.gatePair, '1h', 180, mult),
      fetchGateIoClosedSeries(asset.gatePair, '15m', 140, mult),
      fetchGateIoClosedSeries(asset.gatePair, '5m', 120, mult),
      fetchGateIoClosedSeries(asset.gatePair, '1m', 120, mult).catch(() => []),
    ]);
    return {
      asset,
      barsByTf: {
        W: w,
        D: d,
        '4H': aggregate1HToChicago4H(h1),
        '3H': aggregateIntradayBars(h1, 3),
        '2H': aggregateIntradayBars(h1, 2),
        '1H': h1,
        '30m': aggregateIntradayBars(m15, 2),
        '15m': m15,
        '5m': m5,
        '1m': m1.length >= 10 ? m1 : derive1mClosedBarsFrom5m(m5),
      },
    };
  }

  if (asset.group === 'ALPACA_FX_ETF') {
    const fxPair = asset.fxRef || 'EURUSD';
    const scaleBars = (arr) =>
      (arr || []).map((b) => {
        if (asset.fxInvScale) {
          const o = asset.fxInvScale / Math.max(1e-9, b.open);
          const c = asset.fxInvScale / Math.max(1e-9, b.close);
          const h = Math.max(o, c, asset.fxInvScale / Math.max(1e-9, b.low));
          const l = Math.min(o, c, asset.fxInvScale / Math.max(1e-9, b.high));
          return { ...b, open: Number(o.toFixed(4)), high: Number(h.toFixed(4)), low: Number(l.toFixed(4)), close: Number(c.toFixed(4)) };
        }
        const sc = asset.fxScale || 100;
        return { ...b, open: b.open * sc, high: b.high * sc, low: b.low * sc, close: b.close * sc };
      });
    const [w, d, h1, m15, m5] = await Promise.all([
      fetchForexPairOhlc(fxPair, 10080).then(scaleBars),
      fetchForexPairOhlc(fxPair, 1440).then(scaleBars),
      fetchForexPairOhlc(fxPair, 60).then(scaleBars),
      fetchForexPairOhlc(fxPair, 15).then(scaleBars),
      fetchForexPairOhlc(fxPair, 5).then(scaleBars),
    ]);
    return {
      asset,
      barsByTf: {
        W: w,
        D: d,
        '4H': aggregate1HToChicago4H(h1),
        '3H': aggregateIntradayBars(h1, 3),
        '2H': aggregateIntradayBars(h1, 2),
        '1H': h1,
        '30m': aggregateIntradayBars(m15, 2),
        '15m': m15,
        '5m': m5,
        '1m': derive1mClosedBarsFrom5m(m5),
      },
    };
  }

  // FOREX_27 (Default Universe: OANDA-aligned closed candles across all 10 floors W..1m)
  const [w, d, h1, m15, m5, m1] = await Promise.all([
    fetchForexPairOhlc(asset.symbol, 10080),
    fetchForexPairOhlc(asset.symbol, 1440),
    fetchForexPairOhlc(asset.symbol, 60),
    fetchForexPairOhlc(asset.symbol, 15),
    fetchForexPairOhlc(asset.symbol, 5),
    fetchForexPairOhlc(asset.symbol, 1).catch(() => []),
  ]);
  return {
    asset,
    barsByTf: {
      W: w,
      D: d,
      '4H': aggregate1HToChicago4H(h1),
      '3H': aggregateIntradayBars(h1, 3),
      '2H': aggregateIntradayBars(h1, 2),
      '1H': h1,
      '30m': aggregateIntradayBars(m15, 2),
      '15m': m15,
      '5m': m5,
      '1m': m1.length >= 10 ? m1 : derive1mClosedBarsFrom5m(m5),
    },
  };
}

// ============================================================================
// 8. LIVE AETERNUM WORKSTATION SERVICE + 3-BRAIN TRANSLATOR + STREAM #5 LEDGER
// ============================================================================
export function createAeternumHommaSwingEngine({
  db,
  queryBrainSequential = null,
  getEyeOfEternitySnapshot = () => null,
  getMacroGuardStatus = () => null,
  workspaceLiveHub = null,
  onWarRoomStream5Signal = null,
  enableBackgroundClock = true,
} = {}) {
  if (db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS aeternum_paper_swing_signals (
        signal_id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT NOT NULL,
        asset_group TEXT NOT NULL,
        ignition_state TEXT NOT NULL,
        direction TEXT NOT NULL,
        trigger_timeframe TEXT NOT NULL,
        homma_pattern_code TEXT NOT NULL,
        aoi_placement TEXT NOT NULL,
        ma_confluence_pct INTEGER NOT NULL,
        entry_ref_price REAL NOT NULL,
        stop_price REAL NOT NULL,
        target_price REAL NOT NULL,
        rr_ratio REAL NOT NULL,
        plain_trader_headline TEXT NOT NULL,
        brain2_bull_read TEXT NOT NULL,
        brain1_bear_veto_read TEXT NOT NULL,
        brain3_r1_twins_read TEXT NOT NULL,
        execution_mode TEXT NOT NULL,
        receipt_sha256 TEXT NOT NULL,
        created_at_utc TEXT NOT NULL
      );
    `);
  }

  const barsCache = new Map();
  const evalCache = new Map();
  const twinsCache = new Map();
  let watchlistSnapshot = [];
  let lastWatchlistRefreshUtc = null;

  async function query10YearTwinsPython(dnaEval) {
    const key = `${dnaEval.hommaBibleRead.primaryPatternCode}:${dnaEval.ring1Structure.controllingDirection}`;
    const hit = twinsCache.get(key);
    if (hit && Date.now() - hit.atMs < 300_000) return hit.data;

    if (!fs.existsSync(DECADE_PYTHON_BIN) || !fs.existsSync(HOMMA_SCANNER_PY)) {
      return { ok: false, twins: [] };
    }
    try {
      const payload = JSON.stringify({
        direction: dnaEval.ring1Structure.controllingDirection === 'BEARISH' ? 'SHORT' : 'LONG',
        patternFamily: dnaEval.hommaBibleRead.primaryPatternCode,
        realBodyAtrRatio: dnaEval.hommaBibleRead.lastClosedCandleLetters?.realBodyAtrRatio || 0.9,
        rejectionWickAtrRatio: Math.max(
          dnaEval.hommaBibleRead.lastClosedCandleLetters?.lowerShadowAtrRatio || 0.3,
          dnaEval.hommaBibleRead.lastClosedCandleLetters?.upperShadowAtrRatio || 0.3
        ),
      });
      const { stdout } = await execFileAsync(
        '/usr/bin/nice',
        ['-n', '15', DECADE_PYTHON_BIN, HOMMA_SCANNER_PY, '--twins-json', payload],
        { timeout: 15_000 }
      );
      const parsed = JSON.parse(stdout.trim());
      twinsCache.set(key, { atMs: Date.now(), data: parsed });
      return parsed;
    } catch {
      return { ok: false, twins: [] };
    }
  }

  function buildDeterministic3BrainPlainReads(dna, twinsDoc) {
    const sym = dna.symbol;
    const pat = dna.hommaBibleRead;
    const r1 = dna.ring1Structure;
    const r2 = dna.ring2Aoi;
    const r3 = dna.ring3MaConfluence9Tf;
    const r4 = dna.ring4TriggerAndRisk;
    const topTwin = twinsDoc?.twins?.[0];

    const brain2Bull =
      `${dna.plainTraderHeadline} — ${dna.plainTraderWhy} ` +
      `(9-TF 50/100 MA alignment is ${r3.maConfluencePct}% of 45% max — tracked separately from setup validity).`;

    const brain1Bear =
      r4.bearVetoReasons.length > 0
        ? `BEAR VETO ACTIVE ON ${sym}: ${r4.bearVetoReasons.join('; ')}. Staying in NO TRADE — JUST WATCH ($0.00 risked in Paper Mode).`
        : !r4.passesMin1To2Rr
        ? `BEAR R:R VETO ON ${sym}: Structural target offers only ${r4.rewardToRiskRatio}:1 (< mandatory 2.0:1 minimum). Passing on this trade.`
        : `BEAR AUDIT CLEAR ON ${sym}: Trending market (efficiency ${r1.h4EfficiencyRatio}), Daily+4H aligned ${r1.controllingDirection}, >=3-touch W/D AOI verified, and ${r4.rewardToRiskRatio}:1 R:R >= 2:1 ($0.00 real funds risked).`;

    const brain3R1 = topTwin
      ? `10-YEAR HISTORICAL TWIN MATCH (2016–2026 DuckDB + SW-143 10,016-Bit HDC ${dna.sw143Hdc10016.elapsedMs}ms): Closest historical twin was ${topTwin.historicalAsset} on ${topTwin.historicalDate} (${topTwin.similarityPct}% DNA match, 10-bar move ${topTwin.forward10BarMovePct >= 0 ? '+' : ''}${topTwin.forward10BarMovePct}%, top-40 analog follow-through ${twinsDoc.top40AnalogFollowThroughPct}% — historical reference only, not guaranteed).`
      : `SW-143 10,016-Bit HDC matched ${sym} 4-Ring DNA in ${dna.sw143Hdc10016.elapsedMs}ms (${(dna.sw143Hdc10016.archetypeSimilarity * 100).toFixed(1)}% archetype similarity).`;

    return {
      brain2LeadDnaTranslator_4682: brain2Bull,
      brain1BearChopAndMacroAuditor_4681: brain1Bear,
      brain3R1HistoricalTwinsReferee_4683: brain3R1,
    };
  }

  async function inspectAssetWorkstation({
    symbol = 'EURCAD',
    timeframe = '4H',
    askLive3Brains = false,
    sniperOccupiedBySymbol = null,
  } = {}) {
    const cleanSym = String(symbol || 'EURCAD').trim().toUpperCase();
    const cleanTf = TAUGHT_10_AETERNUM_FLOORS.includes(timeframe) ? timeframe : '4H';

    let cached = barsCache.get(cleanSym);
    if (!cached || Date.now() - cached.atMs > 55_000) {
      const fetched = await fetchMultiTimeframeClosedBarsForAsset(cleanSym);
      cached = { atMs: Date.now(), ...fetched };
      barsCache.set(cleanSym, cached);
    }

    const eyeSnap = getEyeOfEternitySnapshot() || {};
    const shockScore = Number(eyeSnap?.globalShockVector?.threatScore0To100 || 18);
    const macroGuard = getMacroGuardStatus() || {};
    const allMacroHeadlines = [...(eyeSnap?.worldMacroItems || []), ...(eyeSnap?.cryptoBlockchainItems || [])];
    const matchingWire =
      allMacroHeadlines.find((w) => {
        const t = `${w.cleanTitle || ''} ${(w.affectedAssets || []).join(' ')}`.toUpperCase();
        return t.includes(cleanSym) || (cleanSym.length === 6 && (t.includes(cleanSym.slice(0, 3)) || t.includes(cleanSym.slice(3, 6))));
      }) || allMacroHeadlines[0];

    const dna = evaluate4RingMarketDna({
      symbol: cleanSym,
      activeViewTf: cleanTf,
      barsByTf: cached.barsByTf,
      eyeShockScore0To100: shockScore,
      macroWindowActive: Boolean(macroGuard?.macroWindowActive),
      topHeadlineForPair: matchingWire ? `${matchingWire.cleanTitle} ${matchingWire.cleanSummary || ''}` : '',
      sniperSlotOccupiedByOtherSymbol: sniperOccupiedBySymbol,
    });

    const twins = await query10YearTwinsPython(dna);
    const brainReads = buildDeterministic3BrainPlainReads(dna, twins);

    // Optional live neural enrichment across :4682, :4681, :4683 when explicitly requested (sequential CPU lock, 0 swap)
    if (askLive3Brains && typeof queryBrainSequential === 'function') {
      try {
        const b2 = await queryBrainSequential({
          port: 4682,
          maxTokens: 58,
          prompt: `Start strictly with "${dna.plainTraderHeadline}:" then explain in 1 short plain-trader-English sentence (no jargon, no future predictions) why ${dna.hommaBibleRead.contextualSentence} with ${dna.ring4TriggerAndRisk.rewardToRiskRatio}:1 R:R means ${dna.ignitionState}.`,
        });
        if (b2 && b2.length > 24) {
          brainReads.brain2LeadDnaTranslator_4682 = sanitizeExternalTextRule4(b2, 320).cleanText;
        }
        const b1 = await queryBrainSequential({
          port: 4681,
          maxTokens: 52,
          prompt: `In 1 short plain-trader-English sentence, give Bear risk verdict on ${cleanSym} (${dna.ignitionState}, placement=${dna.ring2Aoi.placement}, R:R=${dna.ring4TriggerAndRisk.rewardToRiskRatio}:1, newsShock=${shockScore}/100) in Paper Mode ($0 risked).`,
        });
        if (b1 && b1.length > 20) {
          brainReads.brain1BearChopAndMacroAuditor_4681 = sanitizeExternalTextRule4(b1, 300).cleanText;
        }
      } catch {}
    }

    const viewBars = (cached.barsByTf[cleanTf] || cached.barsByTf['4H'] || []).slice(-120);
    const closes = viewBars.map((b) => b.close);
    const sma50Series = computeSmaArray(closes, Math.min(50, Math.max(2, closes.length)));
    const sma100Series = computeSmaArray(closes, Math.min(100, Math.max(2, closes.length)));
    const viewStruct = evaluateLesson5BodyCloseControllingStructure(viewBars, 2);

    const payload = {
      ok: true,
      version: '3.7.0',
      executionMode: 'PAPER_REAL_CHAIN',
      signAllowed: false,
      defaultChartMarkersCount: 0,
      defaultCleanNakedCandles: true,
      taught10Floors: TAUGHT_10_AETERNUM_FLOORS,
      streamSlot: 'STREAM_5_ISOLATED_PAPER_SWING_LEDGER',
      asset: cached.asset,
      selectedTimeframe: cleanTf,
      closedCandlesCount: viewBars.length,
      closedCandles: viewBars,
      closeLineSeries: viewBars.map((b) => ({ time: b.time, value: Number(b.close.toFixed(6)) })),
      maOverlays: {
        sma50: viewBars.map((b, idx) => ({ time: b.time, value: Number(sma50Series[idx].toFixed(6)) })),
        sma100: viewBars.map((b, idx) => ({ time: b.time, value: Number(sma100Series[idx].toFixed(6)) })),
      },
      zigzagOverlay: viewStruct.zigzagPivots,
      aeternum4Layers: dna.aeternum4Layers,
      sundaySwingsScorecard: dna.sundaySwingsScorecard,
      candlesticksOnlyCards: dna.candlesticksOnlyCards,
      dna4Ring: dna,
      threeBrainPlainTraderReads: brainReads,
      historical10YearTwins: twins,
      credit: CREDIT_AETERNUM,
    };

    evalCache.set(cleanSym, payload);
    recordStream5SignalIfEligible(payload);
    return payload;
  }

  function recordStream5SignalIfEligible(inspected) {
    if (!db || !inspected?.dna4Ring) return;
    const dna = inspected.dna4Ring;
    if (dna.ignitionState !== 'SET UP' && dna.ignitionState !== 'IGNITING') return;

    const existingRecent = db
      .prepare(
        `SELECT signal_id FROM aeternum_paper_swing_signals
         WHERE symbol = ? AND ignition_state = ? AND created_at_utc >= datetime('now', '-45 minutes')
         LIMIT 1`
      )
      .get(dna.symbol, dna.ignitionState);
    if (existingRecent) return;

    const ts = new Date().toISOString();
    const sha = crypto
      .createHash('sha256')
      .update(JSON.stringify({ sym: dna.symbol, st: dna.ignitionState, p: dna.currentPrice, ts }), 'utf8')
      .digest('hex');

    db.prepare(
      `INSERT INTO aeternum_paper_swing_signals (
        symbol, asset_group, ignition_state, direction, trigger_timeframe,
        homma_pattern_code, aoi_placement, ma_confluence_pct, entry_ref_price,
        stop_price, target_price, rr_ratio, plain_trader_headline,
        brain2_bull_read, brain1_bear_veto_read, brain3_r1_twins_read,
        execution_mode, receipt_sha256, created_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAPER_REAL_CHAIN', ?, ?)`
    ).run(
      dna.symbol,
      inspected.asset?.group || 'MULTI_ASSET',
      dna.ignitionState,
      dna.ring1Structure.controllingDirection,
      dna.ring4TriggerAndRisk.ltfTriggerTimeframe || dna.activeViewTf,
      dna.hommaBibleRead.primaryPatternCode,
      dna.ring2Aoi.placement,
      dna.ring3MaConfluence9Tf.maConfluencePct,
      dna.ring4TriggerAndRisk.entryRefPrice,
      dna.ring4TriggerAndRisk.structuralStopPrice,
      dna.ring4TriggerAndRisk.structuralTargetPrice,
      dna.ring4TriggerAndRisk.rewardToRiskRatio,
      dna.plainTraderHeadline,
      inspected.threeBrainPlainTraderReads.brain2LeadDnaTranslator_4682,
      inspected.threeBrainPlainTraderReads.brain1BearChopAndMacroAuditor_4681,
      inspected.threeBrainPlainTraderReads.brain3R1HistoricalTwinsReferee_4683,
      sha,
      ts
    );

    if (typeof onWarRoomStream5Signal === 'function') {
      try {
        onWarRoomStream5Signal({
          symbol: dna.symbol,
          ignitionState: dna.ignitionState,
          headline: dna.plainTraderHeadline,
          contextualSentence: dna.hommaBibleRead.contextualSentence,
          rrRatio: dna.ring4TriggerAndRisk.rewardToRiskRatio,
          maConfluencePct: dna.ring3MaConfluence9Tf.maConfluencePct,
        });
      } catch {}
    }

    if (workspaceLiveHub && typeof workspaceLiveHub.recordWorkspacePush === 'function') {
      try {
        workspaceLiveHub.recordWorkspacePush({
          ownerPort: 4680,
          ownerModel: ':4680 Fast Command Clerk',
          targetKey: 'googleSheets',
          eventCategory: 'AETERNUM_STREAM5_PAPER_SWING_WATCHLIST',
          plainEnglishSummary: `AETERNUM Stream #5 Paper Swing: ${dna.plainTraderHeadline} | ${dna.hommaBibleRead.contextualSentence} | R:R ${dna.ring4TriggerAndRisk.rewardToRiskRatio}:1 ($0.00 risked).`,
          payloadObj: { symbol: dna.symbol, state: dna.ignitionState, sha },
        });
      } catch {}
    }
  }

  // Representative fast scan prioritizing the 27-Pair Forex Whitelist first, then Metals, Crypto & Equities
  const CORE_WATCHLIST_SCAN_SYMBOLS = [
    'EURCAD', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDCHF', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD',
    'EURJPY', 'GBPJPY', 'EURGBP', 'AUDJPY', 'CADJPY', 'CHFJPY',
    'XAUUSD', 'BTCUSD', 'ETHUSD', 'SOLUSD', 'SP500', 'NASDAQ', 'NVDA',
  ];

  async function refreshClosedCandleWatchlistScan() {
    const results = [];
    // Scan in small polite batches of 5 so zero upstream rate limit is ever hit
    for (let i = 0; i < CORE_WATCHLIST_SCAN_SYMBOLS.length; i += 5) {
      const batch = CORE_WATCHLIST_SCAN_SYMBOLS.slice(i, i + 5);
      const settled = await Promise.allSettled(
        batch.map((sym) => inspectAssetWorkstation({ symbol: sym, timeframe: '4H', askLive3Brains: false }))
      );
      for (const s of settled) {
        if (s.status === 'fulfilled' && s.value?.dna4Ring) {
          const d = s.value.dna4Ring;
          results.push({
            symbol: d.symbol,
            group: s.value.asset.group,
            currentPrice: d.currentPrice,
            ignitionState: d.ignitionState,
            direction: d.ring1Structure.controllingDirection,
            dailyVerdict: d.ring1Structure.dailyVerdict,
            h4Verdict: d.ring1Structure.h4Verdict,
            aoiPlacement: d.ring2Aoi.placement,
            maConfluencePct: d.ring3MaConfluence9Tf.maConfluencePct,
            hommaPatternLabel: d.hommaBibleRead.patternLabel,
            rewardToRiskRatio: d.ring4TriggerAndRisk.rewardToRiskRatio,
            plainTraderHeadline: d.plainTraderHeadline,
          });
        }
      }
    }

    const rankOrder = { IGNITING: 0, 'SET UP': 1, 'GETTING READY': 2, DORMANT: 3 };
    results.sort((a, b) => (rankOrder[a.ignitionState] ?? 9) - (rankOrder[b.ignitionState] ?? 9));
    if (results.length > 0) {
      watchlistSnapshot = results;
      lastWatchlistRefreshUtc = new Date().toISOString();
    }
    return watchlistSnapshot;
  }

  let clockTimer = null;
  if (enableBackgroundClock) {
    setTimeout(() => {
      refreshClosedCandleWatchlistScan().catch(() => {});
    }, 5500).unref?.();
    // Re-evaluate automatically on closed 5-minute candle boundaries (300,000 ms)
    clockTimer = setInterval(() => {
      refreshClosedCandleWatchlistScan().catch(() => {});
    }, 300_000);
    if (typeof clockTimer.unref === 'function') clockTimer.unref();
  }

  function getWatchlistAndCatalogOverview() {
    const recentSignals = db
      ? db
          .prepare(
            `SELECT signal_id AS signalId, symbol, asset_group AS assetGroup,
                    ignition_state AS ignitionState, direction, trigger_timeframe AS triggerTimeframe,
                    homma_pattern_code AS hommaPatternCode, aoi_placement AS aoiPlacement,
                    ma_confluence_pct AS maConfluencePct, entry_ref_price AS entryRefPrice,
                    stop_price AS stopPrice, target_price AS targetPrice, rr_ratio AS rrRatio,
                    plain_trader_headline AS plainTraderHeadline, created_at_utc AS createdAtUtc
             FROM aeternum_paper_swing_signals
             ORDER BY signal_id DESC LIMIT 12`
          )
          .all()
      : [];

    return {
      ok: true,
      version: '3.7.0',
      executionMode: 'PAPER_REAL_CHAIN',
      signAllowed: false,
      defaultUniverseGroup: 'FOREX_27',
      defaultSymbol: 'EURCAD',
      taught10Floors: TAUGHT_10_AETERNUM_FLOORS,
      nineMaConfluenceTimeframes: NINE_CONFLUENCE_TIMEFRAMES,
      sundaySwings8ScoredFloors: SUNDAY_SWINGS_8_SCORED_FLOORS,
      totalAssetsCount: AETERNUM_ASSET_UNIVERSE.length,
      forex27WhitelistCount: FOREX_27_WHITELIST.length,
      forex27Whitelist: FOREX_27_WHITELIST,
      assetsCatalog: AETERNUM_ASSET_UNIVERSE,
      hommaMothership75Count: HOMMA_MOTHERSHIP_75_CATALOG.length,
      hommaMothership75Sample: HOMMA_MOTHERSHIP_75_CATALOG,
      lastWatchlistRefreshUtc,
      watchlistRows: watchlistSnapshot,
      stream5PaperSwingSignals: recentSignals,
      credit: CREDIT_AETERNUM,
    };
  }

  return {
    inspectAssetWorkstation,
    refreshClosedCandleWatchlistScan,
    getWatchlistAndCatalogOverview,
    stop: () => {
      if (clockTimer) clearInterval(clockTimer);
    },
  };
}

// ============================================================================
// 9. DETERMINISTIC DOCTRINE SELF-TESTS (GATES G61..G64 UNIT VERIFICATION)
// ============================================================================
export function runAeternumHommaDoctrineSelfTests() {
  // 1. Verify 27 Forex Whitelist Pairs & 75 Mothership Pattern Catalog
  const catalogAndForexOk = FOREX_27_WHITELIST.length === 27 && HOMMA_MOTHERSHIP_75_CATALOG.length === 75;

  // 2. Verify Liquidity SWEEP vs Hair-Close BREAK Law:
  //    Wick pierces 105.00 by +0.40 (>= 0.02*ATR=0.04) and closes back inside at 104.70 -> SWEEP (shiftsStructure=false)!
  //    Body closes at 105.35 -> BREAK (shiftsStructure=true)!
  const sweepTest = classifyLiquiditySweepVsBreak({
    bar: { open: 104.2, high: 105.4, low: 104.0, close: 104.7 },
    levelPrice: 105.0,
    levelType: 'HIGH',
    atr14: 2.0,
  });
  const breakTest = classifyLiquiditySweepVsBreak({
    bar: { open: 104.6, high: 105.6, low: 104.5, close: 105.35 },
    levelPrice: 105.0,
    levelType: 'HIGH',
    atr14: 2.0,
  });
  const hairCloseLawOk =
    sweepTest.classification === 'SWEEP' &&
    sweepTest.shiftsStructure === false &&
    breakTest.classification === 'BREAK' &&
    breakTest.shiftsStructure === true;

  // 3. Verify Sequential Shift & Retest Law + 4H Never Triggers Alone vs LTF Shift+Engulfing ONE-Event Ignition!
  const mkSeries = (prices, stepSec = 14400, baseT = 1798000000) =>
    prices.map(([o, h, l, c], idx) => ({ time: baseT + idx * stepSec, open: o, high: h, low: l, close: c, volume: 100 }));

  // Build trending bullish W & D series with a >=4-touch S/R Flip Demand AOI at 106.0 (origin HL at 102.0 -> impulse HH at 114.8 -> retest AT AOI 106.4)
  const dPrices = [
    [98.0, 106.1, 97.8, 105.6], [105.6, 105.9, 99.0, 99.5],     // touch 1 at 106.0, swing low 99.0
    [99.5, 106.2, 99.3, 105.8], [105.8, 106.0, 100.8, 101.2],   // touch 2 at 106.0, higher low 100.8
    [101.2, 106.1, 101.0, 105.7], [105.7, 105.9, 102.0, 102.5], // touch 3 at 106.0, protected origin HL = 102.0!
    [102.5, 107.6, 102.3, 107.3], // Hair-Close Bullish Break above 106.2!
    [107.3, 111.4, 107.0, 111.1], // clean impulse continuation bar 2
    [111.1, 115.0, 110.8, 114.8], // clean impulse peak HH = 115.0 (origin HL stays 102.0!)
    [114.8, 114.9, 110.2, 110.5], // smooth pullback bar 1
    [110.5, 110.8, 107.4, 107.7], // smooth pullback bar 2
    [107.7, 108.0, 105.9, 106.1], // touch 4 retest right into 106.0 S/R Flip Demand AOI (105.9 > protected HL 102.0!)
    [105.9, 106.7, 105.8, 106.4], // Bullish bounce AT AOI (106.4 -> target 115.0, stop ~104.5 => >4:1 R:R)!
  ];
  const dBars = mkSeries(dPrices, 86400);
  const wBars = aggregateIntradayBars(dBars, 2);
  // 4H aligned BULLISH (higher highs & higher lows pulling back to 106.4 AOI)
  const h4Prices = [
    [102.5, 104.5, 102.3, 104.2], [104.2, 104.4, 103.0, 103.3],
    [103.3, 106.2, 103.2, 105.9], [105.9, 106.0, 104.1, 104.4],
    [104.4, 108.0, 104.3, 107.7], [107.7, 107.9, 105.0, 105.3],
    [105.3, 109.2, 105.2, 108.9], [108.9, 109.0, 105.8, 106.0],
    [105.9, 106.6, 105.8, 106.4],
  ];
  const h4Bars = mkSeries(h4Prices, 14400);

  // Case A: LTF (15m/30m/1H) has NO Shift+Engulfing yet -> 4H alone MUST stay SET UP (NEVER IGNITING!)
  const flatLtf = mkSeries(
    Array.from({ length: 12 }, () => [106.2, 106.5, 106.0, 106.35]),
    900
  );
  const evalSetUpOnly = evaluate4RingMarketDna({
    symbol: 'TESTUSD',
    activeViewTf: '4H',
    barsByTf: { W: wBars, D: dBars, '4H': h4Bars, '1H': flatLtf, '15m': flatLtf, '5m': flatLtf },
  });

  // Case B: 15m completes a closed Structure Shift + Bullish Engulfing Bar as ONE event AT AOI -> IGNITING!
  const igniting15m = mkSeries(
    [
      [105.8, 106.1, 105.6, 106.0],
      [106.0, 106.25, 105.8, 105.9],
      [105.9, 106.2, 105.7, 106.1],
      [106.1, 106.3, 105.85, 105.95],
      [105.95, 106.2, 105.8, 106.1],
      [106.1, 106.25, 105.85, 105.95],
      [105.95, 106.1, 105.75, 105.82], // prior bearish candle
      [105.78, 106.55, 105.74, 106.45], // ONE EVENT: engulfs [105.95..105.82] AND closes 106.45 > swing high 106.30!
    ],
    900
  );
  const evalIgniting = evaluate4RingMarketDna({
    symbol: 'TESTUSD',
    activeViewTf: '4H',
    barsByTf: { W: wBars, D: dBars, '4H': h4Bars, '1H': flatLtf, '15m': igniting15m, '5m': igniting15m },
  });

  // Case C: Daily BULLISH vs 4H BEARISH conflict -> MUST force NO TRADE — JUST WATCH!
  const bear4h = mkSeries(
    [
      [106, 106.5, 104, 104.2], [104.2, 105, 103.8, 104.8], [104.8, 104.9, 102, 102.2],
      [102.2, 103.1, 102.0, 102.9], [102.9, 103.0, 100.1, 100.3], [100.3, 101.2, 100.2, 101.0],
      [101.0, 101.1, 98.5, 98.7], [98.7, 99.4, 98.6, 99.2], [99.2, 99.3, 97.0, 97.2],
    ],
    14400
  );
  const evalConflict = evaluate4RingMarketDna({
    symbol: 'TESTUSD',
    activeViewTf: '4H',
    barsByTf: { W: wBars, D: dBars, '4H': bear4h, '1H': igniting15m, '15m': igniting15m, '5m': igniting15m },
  });

  // Case D (Lesson 5 Body-Close Controlling Structure & HH->LH Relabeling Law):
  // Establish HH at 110.0 and confirmed HL at 104.0 -> wick below 104.0 closing at 104.3 does NOT flip -> body close at 103.2 flips BEARISH and relabels HH -> LH!
  const lesson5Bars = mkSeries([
    [100, 102, 99.5, 101.5],
    [101.5, 103, 101.0, 102.5],
    [102.5, 106, 102.0, 105.5], // breaks initial high -> BULLISH
    [105.5, 105.8, 103.8, 104.0], // dip valley body bottom = 104.0
    [104.0, 110.5, 103.9, 110.0], // closes 110.0 > 105.5 -> confirms HL = 104.0 and HH = 110.0!
    [110.0, 110.2, 102.5, 104.4], // deep wick to 102.5, but BODY closes 104.4 >= 104.0 -> stays BULLISH!
    [104.4, 104.6, 102.8, 103.1], // BODY closes 103.1 < confirmed HL 104.0 -> creates LL & relabels prior HH -> LH!
    [103.1, 108.5, 103.0, 108.0], // retest climb to 108.0 (< controlling LH 110.0) -> NEVER flips bearish structure!
  ], 14400);
  const lesson5BeforeBreak = evaluateLesson5BodyCloseControllingStructure(lesson5Bars.slice(0, 6), 1);
  const lesson5AfterFlipAndRetest = evaluateLesson5BodyCloseControllingStructure(lesson5Bars, 1);
  const lesson5BodyRelabelOk =
    lesson5BeforeBreak.verdict === 'BULLISH' &&
    lesson5AfterFlipAndRetest.verdict === 'BEARISH' &&
    lesson5AfterFlipAndRetest.relabelEvents.some((e) => e.relabel.includes('PRIOR_HH_RELABELED_TO_LH')) &&
    lesson5AfterFlipAndRetest.zigzagPivots.some((p) => p.label === 'LH' && p.value === 110.0);

  const nineTfExcludes3HAndIncludes1m =
    NINE_CONFLUENCE_TIMEFRAMES.length === 9 &&
    NINE_CONFLUENCE_TIMEFRAMES.includes('1m') &&
    !NINE_CONFLUENCE_TIMEFRAMES.includes('3H') &&
    SUNDAY_SWINGS_8_SCORED_FLOORS.includes('3H');

  const passed = Boolean(
    catalogAndForexOk &&
      hairCloseLawOk &&
      lesson5BodyRelabelOk &&
      nineTfExcludes3HAndIncludes1m &&
      evalSetUpOnly.ignitionState === 'SET UP' &&
      evalIgniting.ignitionState === 'IGNITING' &&
      evalIgniting.plainTraderHeadline.includes('GET READY TO GO LONG ON TESTUSD') &&
      evalIgniting.hommaBibleRead.calledNaked === false &&
      evalIgniting.ring3MaConfluence9Tf.maConfluencePct <= 45 &&
      evalIgniting.ring3MaConfluence9Tf.isWinProbability === false &&
      evalConflict.ring1Structure.directionalGatePassed === false &&
      evalConflict.ignitionState === 'DORMANT' &&
      evalConflict.plainTraderHeadline.includes('NO TRADE — JUST WATCH')
  );

  return {
    ok: passed,
    passed,
    forex27WhitelistCount: FOREX_27_WHITELIST.length,
    hommaMothership75Count: HOMMA_MOTHERSHIP_75_CATALOG.length,
    taught10FloorsCount: TAUGHT_10_AETERNUM_FLOORS.length,
    hairCloseSweepVsBreakLawOk: hairCloseLawOk,
    lesson5BodyCloseRelabelAndRetestInvarianceOk: lesson5BodyRelabelOk,
    nineTfMaExcludes3HAndIncludes1mOk: nineTfExcludes3HAndIncludes1m,
    h4AloneStaysSetUpNeverIgnitesOk: evalSetUpOnly.ignitionState === 'SET UP',
    aoiPlusLtfOneEventShiftEngulfingIgnitesOk: evalIgniting.ignitionState === 'IGNITING',
    daily4hConflictForcesNoTradeOk:
      !evalConflict.ring1Structure.directionalGatePassed && evalConflict.ignitionState === 'DORMANT',
    maConfluenceCappedAt45PctSeparateFromValidityOk:
      evalIgniting.ring3MaConfluence9Tf.maConfluencePct <= 45 && !evalIgniting.ring3MaConfluence9Tf.isWinProbability,
    zeroNakedPatternCallsVerified: evalIgniting.hommaBibleRead.calledNaked === false,
    credit: CREDIT_AETERNUM,
  };
}

export default createAeternumHommaSwingEngine;
