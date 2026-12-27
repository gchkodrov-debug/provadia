// PROVADIA Sovereign Glass v3.5.0 — Plain-English 2D Candlestick Pattern Badge Helper
// File: /root/provadia-forge/server/quant_v29/aeternum_4d_ideogram_alphabet.mjs
//
// Law 10 Non-Deletion Retirement of Legacy 4D/Kanji Module:
//   - 100% PURGED of all Chinese/Japanese/Kanji characters (0 matches for [\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]).
//   - 100% PURGED of Tab #7 3D/4D 240-frame hyper-candlestick choreography.
//   - Provides strictly 100% Plain-English 2D Candlestick Pattern Tags for Tab #6 Real Candlestick Desk
//     (OANDA 27-FX & Alpaca Paper).
//   - Permissive SBOM, PAPER_REAL_CHAIN, signAllowed: false ($0.00 risked). A PROVADIA Production.

export const CREDIT_ENGLISH_PATTERN_TAGS = 'A PROVADIA Production.';

export const TWELVE_ENGLISH_CANDLE_TAGS = Object.freeze([
  { tagId: 'TAG-01', code: 'PIN_HAMMER', shortName: 'BULL PIN BAR', accentHex: '#2ee59d', plainSummary: 'Buyer rejection tail absorbed selling pressure at support.' },
  { tagId: 'TAG-02', code: 'SHOOTING_STAR', shortName: 'BEAR PIN BAR', accentHex: '#ff5c6c', plainSummary: 'Seller rejection wick capped upside probe at resistance.' },
  { tagId: 'TAG-03', code: 'BULL_ENGULF', shortName: 'BULL ENGULFING', accentHex: '#2ee59d', plainSummary: 'Closed bullish body engulfed prior bearish body.' },
  { tagId: 'TAG-04', code: 'BEAR_ENGULF', shortName: 'BEAR ENGULFING', accentHex: '#ff5c6c', plainSummary: 'Closed bearish body engulfed prior bullish body.' },
  { tagId: 'TAG-05', code: 'DOJI_NEUTRAL', shortName: 'DOJI PAUSE', accentHex: '#f5c85b', plainSummary: 'Equilibrium candle awaiting closed-body confirmation.' },
  { tagId: 'TAG-06', code: 'INSIDE_COIL', shortName: 'INSIDE BAR COIL', accentHex: '#5ad4ff', plainSummary: 'Volatility compression inside mother-bar range.' },
  { tagId: 'TAG-07', code: 'TWEEZER_LEVEL', shortName: 'TWEEZER RETEST', accentHex: '#cfaeff', plainSummary: 'Dual level rejection at matching price extreme.' },
  { tagId: 'TAG-08', code: 'STAR_REVERSAL', shortName: '3-BAR STAR TURN', accentHex: '#f5c85b', plainSummary: 'Three-candle momentum exhaustion and body reversal.' },
  { tagId: 'TAG-09', code: 'LIQ_SWEEP', shortName: 'WICK SWEEP', accentHex: '#ff9d5c', plainSummary: 'Wick swept liquidity beyond swing and closed back inside.' },
  { tagId: 'TAG-10', code: 'AOI_ZONE', shortName: '3-TOUCH AOI', accentHex: '#a87cff', plainSummary: 'Weekly/Daily >=3-touch institutional support or resistance zone.' },
  { tagId: 'TAG-11', code: 'HAIR_SHIFT', shortName: 'BODY STRUCTURE SHIFT', accentHex: '#4ad8ff', plainSummary: 'Closed candle body confirmed structure shift.' },
  { tagId: 'TAG-12', code: 'BRACKET_READY', shortName: '2R BRACKET SETUP', accentHex: '#f5c85b', plainSummary: 'Top-down Daily + 4H + AOI alignment cleared >=2R paper bracket rules.' },
]);

const TAG_BY_CODE = new Map(TWELVE_ENGLISH_CANDLE_TAGS.map((t) => [t.code, t]));

export function resolveEnglishPatternTagForInspect(inspected = {}) {
  const dna = inspected?.dna4Ring || {};
  const patCode = String(dna?.hommaBibleRead?.primaryPatternCode || '').toUpperCase();
  const dir = dna?.ring1Structure?.controllingDirection || 'NEUTRAL';
  if (dna?.ignitionState === 'IGNITING') return TAG_BY_CODE.get('BRACKET_READY');
  if (patCode.includes('ENGULF')) {
    return dir === 'BEARISH' ? TAG_BY_CODE.get('BEAR_ENGULF') : TAG_BY_CODE.get('BULL_ENGULF');
  }
  if (patCode.includes('HAMMER') || patCode.includes('DRAGONFLY')) return TAG_BY_CODE.get('PIN_HAMMER');
  if (patCode.includes('SHOOTING') || patCode.includes('GRAVESTONE')) return TAG_BY_CODE.get('SHOOTING_STAR');
  if (patCode.includes('INSIDE') || patCode.includes('HARAMI')) return TAG_BY_CODE.get('INSIDE_COIL');
  if (patCode.includes('DOJI')) return TAG_BY_CODE.get('DOJI_NEUTRAL');
  if (dna?.ring2Aoi?.placement === 'AT AOI') return TAG_BY_CODE.get('AOI_ZONE');
  return dir === 'BEARISH' ? TAG_BY_CODE.get('BEAR_ENGULF') : TAG_BY_CODE.get('BULL_ENGULF');
}

export function buildClean2dEnglishCandleMarkers(closedCandles = []) {
  const arr = Array.isArray(closedCandles) ? closedCandles : [];
  const markers = [];
  const startIdx = Math.max(2, arr.length - 20);
  for (let i = startIdx; i < arr.length; i++) {
    const c = arr[i];
    const p = arr[i - 1];
    const rng = Math.max(1e-9, c.high - c.low);
    const body = Math.abs(c.close - c.open);
    const upW = c.high - Math.max(c.open, c.close);
    const loT = Math.min(c.open, c.close) - c.low;
    let tag = null;
    if (c.close > c.open && c.close >= Math.max(p.open, p.close) && c.open <= Math.min(p.open, p.close) && p.close < p.open) {
      tag = TAG_BY_CODE.get('BULL_ENGULF');
    } else if (c.close < c.open && c.open >= Math.max(p.open, p.close) && c.close <= Math.min(p.open, p.close) && p.close > p.open) {
      tag = TAG_BY_CODE.get('BEAR_ENGULF');
    } else if (loT >= Math.max(body * 2, rng * 0.58)) {
      tag = TAG_BY_CODE.get('PIN_HAMMER');
    } else if (upW >= Math.max(body * 2, rng * 0.58)) {
      tag = TAG_BY_CODE.get('SHOOTING_STAR');
    } else if (c.high < p.high && c.low > p.low) {
      tag = TAG_BY_CODE.get('INSIDE_COIL');
    } else if (body <= rng * 0.11) {
      tag = TAG_BY_CODE.get('DOJI_NEUTRAL');
    }
    if (tag) {
      markers.push({
        time: c.time,
        candleIndex: i,
        patternCode: tag.code,
        shortName: tag.shortName,
        accentHex: tag.accentHex,
        position: c.close >= c.open ? 'belowBar' : 'aboveBar',
      });
    }
  }
  return markers.slice(-12);
}

export default {
  TWELVE_ENGLISH_CANDLE_TAGS,
  resolveEnglishPatternTagForInspect,
  buildClean2dEnglishCandleMarkers,
};
