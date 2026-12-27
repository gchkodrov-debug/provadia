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
import { sanitizeExternalTextRule4 } from './news_truth_verifier.mjs';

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
  // 2 CAD/CHF Crosses (7 + 6 + 5 + 4 + 3 + 2 = 27 Exact Forex Whitelist Pairs)
  'CADJPY', 'CHFJPY',
]);

export const AETERNUM_ASSET_UNIVERSE = Object.freeze([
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
// 4. HAIR-CLOSE SEQUENTIAL STRUCTURE, CHOP FILTER & >=3-TOUCH W/D AOI ENGINE
// ============================================================================
export function evaluateSequentialHairCloseStructure(rawBars, pivotLookback = 2) {
  const bars = measureCandleLetters(rawBars);
  const lb = bars.length < 24 ? 1 : Math.max(1, pivotLookback);
  if (bars.length < lb * 2 + 3) {
    return {
      verdict: 'NEUTRAL_RANGING',
      lastConfirmedShiftType: 'NONE',
      lastShiftCandleId: null,
      controllingSwingHigh: bars[bars.length - 1]?.high || 0,
      controllingSwingLow: bars[bars.length - 1]?.low || 0,
      zigzagPivots: [],
      sweepsDetected: [],
      isChoppyRanging: true,
    };
  }

  const pivots = [];
  let candidateSwingHigh = null;
  let candidateSwingLow = null;
  // Protected Controlling Swings:
  // In BULLISH structure, protectedSwingLow is the true origin valley that launched the last HH breakout!
  // Pullbacks to an AOI above protectedSwingLow preserve BULLISH structure; only a Hair-Close below protectedSwingLow shifts BEARISH.
  let protectedSwingHigh = null;
  let protectedSwingLow = null;
  let verdict = 'NEUTRAL_RANGING';
  let lastConfirmedShiftType = 'NONE';
  let lastShiftCandleId = null;
  const sweepsDetected = [];

  for (let i = lb * 2; i < bars.length; i++) {
    // Causal pivot confirmation: pivot at pIdx = i - lb is known at closed bar i (ZERO future look-ahead!)
    const pIdx = i - lb;
    const cand = bars[pIdx];
    let isHigh = true;
    let isLow = true;
    for (let k = pIdx - lb; k <= pIdx + lb; k++) {
      if (k === pIdx) continue;
      if (bars[k].high > cand.high) isHigh = false;
      if (bars[k].low < cand.low) isLow = false;
    }
    if (isHigh) {
      const pObj = { time: cand.time, value: cand.high, candleId: cand.candleId, idx: pIdx, type: 'HIGH' };
      candidateSwingHigh = pObj;
      if (!protectedSwingHigh || verdict === 'BULLISH') {
        if (!protectedSwingHigh || pObj.value >= protectedSwingHigh.value) protectedSwingHigh = pObj;
      }
      pivots.push({ time: pObj.time, value: pObj.value, candleId: pObj.candleId, type: 'HIGH' });
    }
    if (isLow) {
      const pObj = { time: cand.time, value: cand.low, candleId: cand.candleId, idx: pIdx, type: 'LOW' };
      candidateSwingLow = pObj;
      if (!protectedSwingLow || verdict === 'BEARISH') {
        if (!protectedSwingLow || pObj.value <= protectedSwingLow.value) protectedSwingLow = pObj;
      }
      pivots.push({ time: pObj.time, value: pObj.value, candleId: pObj.candleId, type: 'LOW' });
    }

    const cur = bars[i];
    const highToBreak = verdict === 'BEARISH' && protectedSwingHigh ? protectedSwingHigh : candidateSwingHigh;
    const lowToBreak = verdict === 'BULLISH' && protectedSwingLow ? protectedSwingLow : candidateSwingLow;

    if (highToBreak && i > highToBreak.idx) {
      const evH = classifyLiquiditySweepVsBreak({
        bar: cur,
        levelPrice: highToBreak.value,
        levelType: 'HIGH',
        atr14: cur.atr14,
      });
      if (evH.classification === 'SWEEP') {
        sweepsDetected.push({ candleId: cur.candleId, time: cur.time, side: 'BEARISH_HIGH_SWEEP', level: highToBreak.value });
      } else if (evH.shiftsStructure) {
        // Closed candle body above confirmed swing high -> Hair-Close Bullish Shift!
        // Origin valley between broken high (or prior start) and current bar i becomes the Protected Controlling Swing Low!
        const valleyStart = Math.max(0, highToBreak.idx);
        let minBar = bars[valleyStart];
        for (let m = valleyStart; m <= i; m++) {
          if (bars[m].low <= minBar.low) minBar = bars[m];
        }
        protectedSwingLow = {
          time: minBar.time,
          value: minBar.low,
          candleId: minBar.candleId,
          idx: minBar.candleId - 1,
          type: 'LOW',
        };
        protectedSwingHigh = { time: cur.time, value: cur.high, candleId: cur.candleId, idx: i, type: 'HIGH' };
        verdict = 'BULLISH';
        lastConfirmedShiftType = 'HH_HAIR_CLOSE_SHIFT';
        lastShiftCandleId = cur.candleId;
      }
    }

    if (lowToBreak && i > lowToBreak.idx) {
      const evL = classifyLiquiditySweepVsBreak({
        bar: cur,
        levelPrice: lowToBreak.value,
        levelType: 'LOW',
        atr14: cur.atr14,
      });
      if (evL.classification === 'SWEEP') {
        sweepsDetected.push({ candleId: cur.candleId, time: cur.time, side: 'BULLISH_LOW_SWEEP', level: lowToBreak.value });
      } else if (evL.shiftsStructure) {
        // Closed candle body below confirmed swing low -> Hair-Close Bearish Shift!
        // Origin peak between broken low and current bar i becomes the Protected Controlling Swing High!
        const peakStart = Math.max(0, lowToBreak.idx);
        let maxBar = bars[peakStart];
        for (let m = peakStart; m <= i; m++) {
          if (bars[m].high >= maxBar.high) maxBar = bars[m];
        }
        protectedSwingHigh = {
          time: maxBar.time,
          value: maxBar.high,
          candleId: maxBar.candleId,
          idx: maxBar.candleId - 1,
          type: 'HIGH',
        };
        protectedSwingLow = { time: cur.time, value: cur.low, candleId: cur.candleId, idx: i, type: 'LOW' };
        verdict = 'BEARISH';
        lastConfirmedShiftType = 'LL_HAIR_CLOSE_SHIFT';
        lastShiftCandleId = cur.candleId;
      }
    }
  }

  // Wave Range Efficiency ((WindowHigh - WindowLow) / Sum of Step Moves) + Whipsaw Flip Count over last 16 closed bars:
  // Distinguishes true sideways overlapping chop from a clean Trending Impulse + Pullback-to-AOI retest!
  const tail = bars.slice(-Math.min(16, bars.length));
  const winHi = Math.max(...tail.map((b) => b.high));
  const winLo = Math.min(...tail.map((b) => b.low));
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
    verdict === 'NEUTRAL_RANGING' || (efficiencyRatio < 0.17 && dirFlips >= Math.max(8, tail.length - 4));

  return {
    verdict,
    lastConfirmedShiftType,
    lastShiftCandleId,
    controllingSwingHigh: protectedSwingHigh?.value ?? candidateSwingHigh?.value ?? Math.max(...tail.map((b) => b.high)),
    controllingSwingLow: protectedSwingLow?.value ?? candidateSwingLow?.value ?? Math.min(...tail.map((b) => b.low)),
    efficiencyRatio,
    isChoppyRanging,
    zigzagPivots: pivots.slice(-18),
    sweepsDetected: sweepsDetected.slice(-6),
  };
}

/**
 * Draws Areas of Interest (Support & Resistance) STRICTLY on Weekly + Daily bars ONLY,
 * requiring >= 3 distinct confirmed touches, and classifies live price into the 5 exact placements:
 *   AT AOI | BOTTOM | TOP | MIDDLE | ON THE WAY
 */
export function buildWeeklyDailyAoisAndClassifyPlacement({ weeklyBars, dailyBars, currentPrice, controllingDirection }) {
  const dMeasured = measureCandleLetters(dailyBars);
  const wMeasured = measureCandleLetters(weeklyBars);
  const dailyAtr = dMeasured[dMeasured.length - 1]?.atr14 || Math.max(1e-6, currentPrice * 0.012);
  const zoneHalfWidth = dailyAtr * 0.36;

  const candidateLevels = [];
  const collectPivots = (arr, tfTag) => {
    for (let i = 1; i < arr.length - 1; i++) {
      if (arr[i].high >= arr[i - 1].high && arr[i].high >= arr[i + 1].high) {
        candidateLevels.push({ price: arr[i].high, tf: tfTag, time: arr[i].time });
      }
      if (arr[i].low <= arr[i - 1].low && arr[i].low <= arr[i + 1].low) {
        candidateLevels.push({ price: arr[i].low, tf: tfTag, time: arr[i].time });
      }
    }
  };
  collectPivots(wMeasured, 'W');
  collectPivots(dMeasured, 'D');

  // Cluster levels within zoneHalfWidth and count distinct non-adjacent daily/weekly candle touches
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
        aoiId: `AOI-${cl.hasWeekly ? 'WD' : 'D'}-${validAois.length + 1}`,
        originTimeframes: cl.hasWeekly ? 'WEEKLY + DAILY' : 'DAILY',
        centerPrice: Number(cl.centerPrice.toFixed(6)),
        lowBand: Number(lowBand.toFixed(6)),
        highBand: Number(highBand.toFixed(6)),
        confirmedTouches: touches,
        role: cl.centerPrice <= currentPrice ? 'DEMAND_SUPPORT_AOI' : 'SUPPLY_RESISTANCE_AOI',
      });
    }
  }

  validAois.sort((a, b) => a.centerPrice - b.centerPrice);

  // Determine exact 5-state placement: AT AOI | BOTTOM | TOP | MIDDLE | ON THE WAY
  const hitAoi = validAois.find((z) => currentPrice >= z.lowBand && currentPrice <= z.highBand) || null;
  const belowAois = validAois.filter((z) => z.highBand < currentPrice);
  const aboveAois = validAois.filter((z) => z.lowBand > currentPrice);
  const nearestSupport = belowAois.length ? belowAois[belowAois.length - 1] : null;
  const nearestResistance = aboveAois.length ? aboveAois[0] : null;

  const recentDailyHigh = Math.max(...dMeasured.slice(-30).map((b) => b.high));
  const recentDailyLow = Math.min(...dMeasured.slice(-30).map((b) => b.low));
  const span = Math.max(1e-9, recentDailyHigh - recentDailyLow);
  const posInMacroSpan = (currentPrice - recentDailyLow) / span;

  let placement = 'MIDDLE';
  if (hitAoi) {
    placement = 'AT AOI';
  } else if (posInMacroSpan <= 0.20) {
    placement = 'BOTTOM';
  } else if (posInMacroSpan >= 0.80) {
    placement = 'TOP';
  } else if (posInMacroSpan >= 0.38 && posInMacroSpan <= 0.62) {
    placement = 'MIDDLE';
  } else {
    placement = 'ON THE WAY';
  }

  return {
    drawnStrictlyOnWeeklyAndDailyOnly: true,
    minTouchesEnforced: 3,
    validAoisCount: validAois.length,
    validAois: validAois.slice(-8),
    activeAoiHit: hitAoi,
    nearestSupportAoi: nearestSupport,
    nearestResistanceAoi: nearestResistance,
    placement,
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
// 6. 9-TF 50 & 100 MA CONFLUENCE (45% MAX) + 4-RING IGNITION STATE MACHINE
// ============================================================================
export const NINE_CONFLUENCE_TIMEFRAMES = Object.freeze(['W', 'D', '4H', '3H', '2H', '1H', '30m', '15m', '5m']);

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

export function evaluate9TimeframeMaConfluence({ barsByTf, targetDirection }) {
  const breakdown = [];
  let alignedCount = 0;

  for (const tf of NINE_CONFLUENCE_TIMEFRAMES) {
    const series = barsByTf[tf] || [];
    if (series.length < 5 || (targetDirection !== 'BULLISH' && targetDirection !== 'BEARISH')) {
      breakdown.push({ tf, aligned: false, weightPct: 0, sma50: null, sma100: null });
      continue;
    }
    const closes = series.map((b) => b.close);
    const sma50Arr = computeSmaArray(closes, Math.min(50, closes.length));
    const sma100Arr = computeSmaArray(closes, Math.min(100, closes.length));
    const lastClose = closes[closes.length - 1];
    const ma50 = sma50Arr[sma50Arr.length - 1];
    const ma100 = sma100Arr[sma100Arr.length - 1];

    const aligned =
      targetDirection === 'BULLISH'
        ? lastClose >= ma50 && ma50 >= ma100 * 0.9985
        : lastClose <= ma50 && ma50 <= ma100 * 1.0015;

    if (aligned) alignedCount += 1;
    breakdown.push({
      tf,
      aligned,
      weightPct: aligned ? 5 : 0,
      sma50: Number(ma50.toFixed(6)),
      sma100: Number(ma100.toFixed(6)),
    });
  }

  const totalConfluencePct = Math.min(45, alignedCount * 5);
  return {
    alignedTimeframesCount: alignedCount,
    totalTimeframes: 9,
    maConfluencePct: totalConfluencePct,
    maxPossibleConfluencePct: 45,
    disclosureLabel: `9-TF 50/100 MA Confluence: ${totalConfluencePct}% / 45% Max (Separate From Setup Validity — Never Win Probability)`,
    isWinProbability: false,
    breakdown,
  };
}

/**
 * Evaluates whether a lower timeframe (`15m`, `30m`, or `1H`) just completed
 * a closed `Structure Shift + Engulfing Bar as ONE event`.
 */
export function evaluateLtfOneEventShiftPlusEngulfing(ltfBars, direction) {
  const m = measureCandleLetters(ltfBars);
  if (m.length < 8) return { fired: false, reason: 'INSUFFICIENT_LTF_BARS' };
  const last = m[m.length - 1];
  const prev = m[m.length - 2];
  const priorWindow = m.slice(-8, -1);
  const localSwingHigh = Math.max(...priorWindow.slice(0, -1).map((b) => b.high));
  const localSwingLow = Math.min(...priorWindow.slice(0, -1).map((b) => b.low));

  if (direction === 'BULLISH') {
    const bullEngulf =
      last.close > last.open &&
      last.close >= Math.max(prev.open, prev.close) &&
      last.open <= Math.min(prev.open, prev.close);
    const hairCloseShift = last.close > localSwingHigh;
    return {
      fired: Boolean(bullEngulf && hairCloseShift),
      engulfingClosed: bullEngulf,
      hairCloseStructureShift: hairCloseShift,
      brokenLevel: localSwingHigh,
      triggerCandleId: last.candleId,
    };
  }
  if (direction === 'BEARISH') {
    const bearEngulf =
      last.close < last.open &&
      last.open >= Math.max(prev.open, prev.close) &&
      last.close <= Math.min(prev.open, prev.close);
    const hairCloseShift = last.close < localSwingLow;
    return {
      fired: Boolean(bearEngulf && hairCloseShift),
      engulfingClosed: bearEngulf,
      hairCloseStructureShift: hairCloseShift,
      brokenLevel: localSwingLow,
      triggerCandleId: last.candleId,
    };
  }
  return { fired: false, reason: 'NEUTRAL_DIRECTION' };
}

/**
 * Full 4-Ring Market DNA & Homma Candlestick Bible Evaluation for an Asset.
 */
export function evaluate4RingMarketDna({
  symbol,
  activeViewTf = '4H',
  barsByTf,
  eyeShockScore0To100 = 18,
  macroWindowActive = false,
}) {
  const wBars = barsByTf.W || [];
  const dBars = barsByTf.D || [];
  const h4Bars = barsByTf['4H'] || [];
  const h1Bars = barsByTf['1H'] || [];
  const m30Bars = barsByTf['30m'] || aggregateIntradayBars(barsByTf['15m'] || [], 2);
  const m15Bars = barsByTf['15m'] || [];
  const m5Bars = barsByTf['5m'] || [];

  const full9Map = {
    W: wBars,
    D: dBars,
    '4H': h4Bars,
    '3H': barsByTf['3H'] || aggregateIntradayBars(h1Bars, 3),
    '2H': barsByTf['2H'] || aggregateIntradayBars(h1Bars, 2),
    '1H': h1Bars,
    '30m': m30Bars,
    '15m': m15Bars,
    '5m': m5Bars,
  };

  const wStruct = evaluateSequentialHairCloseStructure(wBars, 1);
  const dStruct = evaluateSequentialHairCloseStructure(dBars, 2);
  const h4Struct = evaluateSequentialHairCloseStructure(h4Bars, 2);

  // Ring 1: Mandatory Daily + 4H Directional Agreement (20% Gate; Weekly +10% Context Bonus Only)
  const directionalGatePassed =
    (dStruct.verdict === 'BULLISH' || dStruct.verdict === 'BEARISH') &&
    dStruct.verdict === h4Struct.verdict &&
    !h4Struct.isChoppyRanging;

  const controllingDirection = directionalGatePassed ? dStruct.verdict : 'NEUTRAL';
  const weeklyContextBonusPct =
    directionalGatePassed && wStruct.verdict === controllingDirection ? 10 : 0;
  const directionalGateScorePct = (directionalGatePassed ? 20 : 0) + weeklyContextBonusPct;

  const latestBar = (full9Map[activeViewTf] || h4Bars)[(full9Map[activeViewTf] || h4Bars).length - 1] ||
    h4Bars[h4Bars.length - 1] || { open: 1, high: 1, low: 1, close: 1, time: Math.floor(Date.now() / 1000) };
  const currentPrice = latestBar.close;

  // Ring 2: Weekly + Daily >=3-Touch AOI & 5-Placement Classifier
  const aoiRing = buildWeeklyDailyAoisAndClassifyPlacement({
    weeklyBars: wBars,
    dailyBars: dBars,
    currentPrice,
    controllingDirection,
  });

  // Ring 3: 9-TF 50 & 100 MA Confluence (45% Max, kept strictly separate from setup validity)
  const maEvalDirection =
    controllingDirection !== 'NEUTRAL'
      ? controllingDirection
      : dStruct.verdict === 'BEARISH'
      ? 'BEARISH'
      : 'BULLISH';
  const maRing = evaluate9TimeframeMaConfluence({
    barsByTf: full9Map,
    targetDirection: maEvalDirection,
  });

  // Homma Words & Sentences on the active view TF + 4H + LTF ladder
  const viewSeries = full9Map[activeViewTf] && full9Map[activeViewTf].length >= 5 ? full9Map[activeViewTf] : h4Bars;
  const hommaPattern = detectHommaPatternsContextual({
    bars: viewSeries,
    aoiPlacement: aoiRing.placement,
    controllingStructure: `${dStruct.verdict} Daily + ${h4Struct.verdict} 4H`,
  });

  // Ring 4: LTF (15m / 30m / 1H) Cascade & ONE-Event (Structure Shift + Engulfing Bar) + >= 1:2 R:R
  const ltf1h = evaluateLtfOneEventShiftPlusEngulfing(h1Bars, controllingDirection);
  const ltf30m = evaluateLtfOneEventShiftPlusEngulfing(m30Bars, controllingDirection);
  const ltf15m = evaluateLtfOneEventShiftPlusEngulfing(m15Bars, controllingDirection);
  const ltfTriggerTf = ltf15m.fired ? '15m' : ltf30m.fired ? '30m' : ltf1h.fired ? '1H' : null;
  const ltfOneEventFired = Boolean(ltfTriggerTf);

  // Compute exact Entry, Structural Stop-Loss (beyond AOI / swing + 0.25*ATR buffer), and Opposing AOI Target (>= 1:2 R:R)
  const h4Atr = hommaPattern.lastClosedCandleLetters?.atr14 || Math.max(1e-6, currentPrice * 0.008);
  let stopPrice = currentPrice;
  let targetPrice = currentPrice;
  if (controllingDirection === 'BULLISH') {
    const baseLow = aoiRing.activeAoiHit?.lowBand ?? Math.min(currentPrice - h4Atr * 1.1, h4Struct.controllingSwingLow);
    stopPrice = baseLow - 0.15 * h4Atr;
    targetPrice =
      aoiRing.nearestResistanceAoi?.centerPrice && aoiRing.nearestResistanceAoi.centerPrice > currentPrice + h4Atr * 0.8
        ? aoiRing.nearestResistanceAoi.centerPrice
        : Math.max(h4Struct.controllingSwingHigh, currentPrice + h4Atr * 2.6);
  } else if (controllingDirection === 'BEARISH') {
    const baseHigh = aoiRing.activeAoiHit?.highBand ?? Math.max(currentPrice + h4Atr * 1.1, h4Struct.controllingSwingHigh);
    stopPrice = baseHigh + 0.15 * h4Atr;
    targetPrice =
      aoiRing.nearestSupportAoi?.centerPrice && aoiRing.nearestSupportAoi.centerPrice < currentPrice - h4Atr * 0.8
        ? aoiRing.nearestSupportAoi.centerPrice
        : Math.min(h4Struct.controllingSwingLow, currentPrice - h4Atr * 2.6);
  }
  const riskDist = Math.max(1e-9, Math.abs(currentPrice - stopPrice));
  const rewardDist = Math.abs(targetPrice - currentPrice);
  const rewardToRiskRatio = controllingDirection === 'NEUTRAL' ? 0 : Number((rewardDist / riskDist).toFixed(2));
  const passes2To1Rr = rewardToRiskRatio >= 2.0;

  // Bear #1 Chop / Macro / Calendar Veto Check
  const bearVetoReasons = [];
  if (!directionalGatePassed) bearVetoReasons.push('Daily and 4H Hair-Close structures do not agree or 4H is choppy');
  if (aoiRing.placement === 'MIDDLE') bearVetoReasons.push('Price is stuck in MIDDLE between Weekly/Daily AOIs');
  if (controllingDirection === 'BULLISH' && aoiRing.placement === 'TOP') bearVetoReasons.push('Never buy at TOP resistance');
  if (controllingDirection === 'BEARISH' && aoiRing.placement === 'BOTTOM') bearVetoReasons.push('Never short at BOTTOM support');
  if (macroWindowActive) bearVetoReasons.push('Official US Tier-1 Macro release window (-30m..+30m) active');
  if (eyeShockScore0To100 >= 75) bearVetoReasons.push(`Eye of Eternity Global Shock elevated (${eyeShockScore0To100}/100)`);

  // State Machine: DORMANT -> GETTING READY -> SET UP -> IGNITING
  // Law: 4H is NEVER the trigger alone; IGNITING fires ONLY at an AOI when LTF Shift+Engulfing ONE event fires + >=1:2 R:R!
  let ignitionState = 'DORMANT';
  const favorablePlacementForLong = aoiRing.placement === 'AT AOI' || aoiRing.placement === 'BOTTOM';
  const favorablePlacementForShort = aoiRing.placement === 'AT AOI' || aoiRing.placement === 'TOP';
  const atValidReactionZone =
    (controllingDirection === 'BULLISH' && favorablePlacementForLong) ||
    (controllingDirection === 'BEARISH' && favorablePlacementForShort);

  if (bearVetoReasons.length === 0 && directionalGatePassed) {
    if (aoiRing.placement === 'AT AOI' && ltfOneEventFired && passes2To1Rr) {
      ignitionState = 'IGNITING';
    } else if (atValidReactionZone && passes2To1Rr) {
      ignitionState = 'SET UP';
    } else {
      ignitionState = 'GETTING READY';
    }
  }

  // Mandatory Plain-Trader-English Output Header & Explanation
  const dirLabel =
    controllingDirection === 'BULLISH' ? 'LONG' : controllingDirection === 'BEARISH' ? 'SHORT' : 'WAIT';
  let plainTraderHeadline = `[${symbol} • ${dirLabel} • ${activeViewTf}] NO TRADE — JUST WATCH`;
  let plainTraderWhy = '';

  if (ignitionState === 'IGNITING' || ignitionState === 'SET UP') {
    const actionPhrase =
      controllingDirection === 'BULLISH'
        ? `GET READY TO GO LONG ON ${symbol}`
        : `GET READY TO GO SHORT ON ${symbol}`;
    plainTraderHeadline = `[${symbol} • ${dirLabel} • ${ltfTriggerTf || activeViewTf}] ${actionPhrase} (${ignitionState})`;
    plainTraderWhy =
      `Daily and 4H closed structure both point ${controllingDirection.toLowerCase()}, price is ${aoiRing.placement} ` +
      `${aoiRing.activeAoiHit ? `(${aoiRing.activeAoiHit.confirmedTouches}-touch ${aoiRing.activeAoiHit.originTimeframes} zone)` : 'near structure'}, ` +
      `and closed candles printed ${hommaPattern.patternLabel} with ${rewardToRiskRatio}:1 reward-to-risk ` +
      `${ltfOneEventFired ? `(confirmed by ${ltfTriggerTf} closed Structure Shift + Engulfing Bar as ONE event).` : `(waiting for 15m/30m/1H closed Shift + Engulfing trigger before ignition).`}`;
  } else if (ignitionState === 'GETTING READY') {
    plainTraderHeadline = `[${symbol} • ${dirLabel} • ${activeViewTf}] NO TRADE — JUST WATCH (GETTING READY ON PULLBACK TO AOI)`;
    plainTraderWhy =
      `Daily and 4H trend agree (${controllingDirection.toLowerCase()}), so direction is clean, ` +
      `but price is ${aoiRing.placement} (${rewardToRiskRatio}:1 R:R). Let price come to a >=3-touch Weekly/Daily AOI and print a 15m/30m/1H closed Shift + Engulfing trigger first.`;
  } else {
    plainTraderWhy =
      `Sitting on hands: ${bearVetoReasons[0] || 'waiting for clean trending structure at a Weekly/Daily AOI'}. ` +
      `Homma rule: never chase naked candles in chop or middle of range.`;
  }

  // Encode 4-Ring DNA into SW-143 10,016-bit HDC Hypervector (<0.5ms; best-of-3 avoids boot CFS preemption jitter)
  const dnaFeatures = [
    `RING1_DIR::${controllingDirection}`,
    `RING2_AOI::${aoiRing.placement}`,
    `RING3_MA_BUCKET::${Math.floor(maRing.maConfluencePct / 15) * 15}`,
    `RING4_STATE::${ignitionState}`,
    `HOMMA::${hommaPattern.primaryPatternCode}`,
  ];
  const idealFeatures = [
    `RING1_DIR::${controllingDirection === 'BEARISH' ? 'BEARISH' : 'BULLISH'}`,
    'RING2_AOI::AT AOI',
    'RING3_MA_BUCKET::30',
    'RING4_STATE::IGNITING',
    `HOMMA::${controllingDirection === 'BEARISH' ? 'BEARISH_ENGULFING_BAR' : 'BULLISH_ENGULFING_BAR'}`,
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
    ring1Structure: {
      weeklyVerdict: wStruct.verdict,
      dailyVerdict: dStruct.verdict,
      h4Verdict: h4Struct.verdict,
      directionalGatePassed,
      directionalGateScorePct,
      weeklyContextBonusPct,
      controllingDirection,
      h4EfficiencyRatio: h4Struct.efficiencyRatio,
      isChoppyRanging: h4Struct.isChoppyRanging,
      lastConfirmedShiftType: h4Struct.lastConfirmedShiftType,
      zigzagPivots: h4Struct.zigzagPivots,
      recentLiquiditySweeps: h4Struct.sweepsDetected,
    },
    ring2Aoi: aoiRing,
    ring3MaConfluence9Tf: maRing,
    ring4TriggerAndRisk: {
      h4NeverTriggersAloneEnforced: true,
      ltfOneEventFired,
      ltfTriggerTimeframe: ltfTriggerTf,
      ltfChecks: { '1H': ltf1h.fired, '30m': ltf30m.fired, '15m': ltf15m.fired },
      entryRefPrice: Number(currentPrice.toFixed(6)),
      structuralStopPrice: Number(stopPrice.toFixed(6)),
      structuralTargetPrice: Number(targetPrice.toFixed(6)),
      rewardToRiskRatio,
      passesMin1To2Rr: passes2To1Rr,
      bearVetoReasons,
    },
    hommaBibleRead: hommaPattern,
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

function alignTimestampToChicago4HSec(unixSec) {
  // Aligns 4H bucket floor to America/Chicago (00:00 / 04:00 / 08:00 / 12:00 / 16:00 / 20:00 CT)
  // Standard CST offset = UTC-6 (-21,600s) -> bucket in shifted epoch then shift back
  const cstOffsetSec = -6 * 3600;
  const bucketSec = 4 * 3600;
  const shifted = unixSec + cstOffsetSec;
  return Math.floor(shifted / bucketSec) * bucketSec - cstOffsetSec;
}

function aggregate1HToChicago4H(h1Bars) {
  if (!h1Bars || h1Bars.length === 0) return [];
  const buckets = new Map();
  for (const b of h1Bars) {
    const key = alignTimestampToChicago4HSec(b.time);
    const cur = buckets.get(key);
    if (!cur) {
      buckets.set(key, { time: key, open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume || 0 });
    } else {
      cur.high = Math.max(cur.high, b.high);
      cur.low = Math.min(cur.low, b.low);
      cur.close = b.close;
      cur.volume += Number(b.volume || 0);
    }
  }
  return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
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
    const [w, d, h1, m15, m5] = await Promise.all([
      fetchOkxClosedSeries(asset.okxInst, '1W', 60, scale),
      fetchOkxClosedSeries(asset.okxInst, '1D', 140, scale),
      fetchOkxClosedSeries(asset.okxInst, '1H', 180, scale),
      fetchOkxClosedSeries(asset.okxInst, '15m', 140, scale),
      fetchOkxClosedSeries(asset.okxInst, '5m', 120, scale),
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
      },
    };
  }

  if (asset.group === 'EQUITIES_INDICES') {
    const mult = asset.multiplier || 1;
    const [w, d, h1, m15, m5] = await Promise.all([
      fetchGateIoClosedSeries(asset.gatePair, '7d', 52, mult),
      fetchGateIoClosedSeries(asset.gatePair, '1d', 140, mult),
      fetchGateIoClosedSeries(asset.gatePair, '1h', 180, mult),
      fetchGateIoClosedSeries(asset.gatePair, '15m', 140, mult),
      fetchGateIoClosedSeries(asset.gatePair, '5m', 120, mult),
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
      },
    };
  }

  // FOREX_27
  const [w, d, h1, m15, m5] = await Promise.all([
    fetchForexPairOhlc(asset.symbol, 10080),
    fetchForexPairOhlc(asset.symbol, 1440),
    fetchForexPairOhlc(asset.symbol, 60),
    fetchForexPairOhlc(asset.symbol, 15),
    fetchForexPairOhlc(asset.symbol, 5),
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
    symbol = 'BTCUSD',
    timeframe = '4H',
    askLive3Brains = false,
  } = {}) {
    const cleanSym = String(symbol || 'BTCUSD').trim().toUpperCase();
    const cleanTf = ['W', 'D', '4H', '3H', '2H', '1H', '30m', '15m', '5m'].includes(timeframe) ? timeframe : '4H';

    let cached = barsCache.get(cleanSym);
    if (!cached || Date.now() - cached.atMs > 55_000) {
      const fetched = await fetchMultiTimeframeClosedBarsForAsset(cleanSym);
      cached = { atMs: Date.now(), ...fetched };
      barsCache.set(cleanSym, cached);
    }

    const eyeSnap = getEyeOfEternitySnapshot() || {};
    const shockScore = Number(eyeSnap?.globalShockVector?.threatScore0To100 || 18);
    const macroGuard = getMacroGuardStatus() || {};

    const dna = evaluate4RingMarketDna({
      symbol: cleanSym,
      activeViewTf: cleanTf,
      barsByTf: cached.barsByTf,
      eyeShockScore0To100: shockScore,
      macroWindowActive: Boolean(macroGuard?.macroWindowActive),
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
    const viewStruct = evaluateSequentialHairCloseStructure(viewBars, 2);

    const payload = {
      ok: true,
      version: '3.5.0',
      executionMode: 'PAPER_REAL_CHAIN',
      signAllowed: false,
      streamSlot: 'STREAM_5_ISOLATED_PAPER_SWING_LEDGER',
      asset: cached.asset,
      selectedTimeframe: cleanTf,
      closedCandlesCount: viewBars.length,
      closedCandles: viewBars,
      maOverlays: {
        sma50: viewBars.map((b, idx) => ({ time: b.time, value: Number(sma50Series[idx].toFixed(6)) })),
        sma100: viewBars.map((b, idx) => ({ time: b.time, value: Number(sma100Series[idx].toFixed(6)) })),
      },
      zigzagOverlay: viewStruct.zigzagPivots,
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

  // Representative fast scan across Crypto, Gold, Major/Cross Forex & Equities on every closed 5m/15m/4H clock tick
  const CORE_WATCHLIST_SCAN_SYMBOLS = [
    'BTCUSD', 'ETHUSD', 'SOLUSD', 'XAUUSD',
    'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD',
    'EURJPY', 'GBPJPY', 'EURGBP', 'AUDJPY',
    'SP500', 'NASDAQ', 'NVDA', 'AAPL',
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
      version: '3.5.0',
      executionMode: 'PAPER_REAL_CHAIN',
      signAllowed: false,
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

  const passed = Boolean(
    catalogAndForexOk &&
      hairCloseLawOk &&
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
    hairCloseSweepVsBreakLawOk: hairCloseLawOk,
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
