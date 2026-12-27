// PROVADIA Sovereign Glass v3.6.0 / v3.7.0 — Loopback OANDA v20 Practice & TradingView TA MCP Bridge
// File: /root/provadia-forge/server/quant_v29/oanda_tradingview_mcp_bridge.mjs
//
// Modeled on MIT `florinel-chis/oanda-mcp` clean-room MCP tool schema, hard-fenced strictly to
// `https://api-fxpractice.oanda.com` (HTTP 400 on any live OANDA URL) with zero-key closed-candle fallback:
//   - Wires all 27 `OANDA:` Forex whitelist pairs (`OANDA:EURUSD`, `OANDA:EURCAD`, `OANDA:USDJPY`,
//     `OANDA:GBPUSD`, `OANDA:AUDCHF`, ...) + `OANDA:XAUUSD`, `COINBASE:BTCUSD`, `COINBASE:SOLUSD`, `NASDAQ:NVDA`
//   - Syncs 1-to-1 with Tab #7 (`7. REAL TRADINGVIEW & OANDA MCP DESK`) and the Right-Side Model Panel's
//     `Candlesticks Only (This Chart)` 3-card plain-English trader reader!
//   - PAPER_REAL_CHAIN, signAllowed: false ($0.00 risked). A PROVADIA Production.

import { FOREX_27_WHITELIST, computeEmaArray, computeAtr14Array } from './aeternum_homma_dna_alphabet.mjs';
import { toOandaInstrument } from './oanda_practice_fx_bridge.mjs';
import { validateBrokerPaperEndpointUrl } from '../../scripts/provadia-set-broker-paper-keys.mjs';

export const CREDIT_OANDA_TV_MCP = 'A PROVADIA Production.';

export const TRADINGVIEW_OANDA_31_SYMBOLS = Object.freeze([
  ...FOREX_27_WHITELIST.map((fx) =>
    Object.freeze({
      symbol: fx,
      tvSymbol: `OANDA:${fx}`,
      oandaInstrument: `${fx.slice(0, 3)}_${fx.slice(3, 6)}`,
      group: 'FOREX_27',
      label: `${fx.slice(0, 3)}/${fx.slice(3, 6)}`,
    })
  ),
  Object.freeze({ symbol: 'XAUUSD', tvSymbol: 'OANDA:XAUUSD', oandaInstrument: 'XAU_USD', group: 'METALS', label: 'XAU/USD Gold' }),
  Object.freeze({ symbol: 'BTCUSD', tvSymbol: 'COINBASE:BTCUSD', oandaInstrument: 'BTC_USD', group: 'CRYPTO', label: 'BTC/USD' }),
  Object.freeze({ symbol: 'SOLUSD', tvSymbol: 'COINBASE:SOLUSD', oandaInstrument: 'SOL_USD', group: 'CRYPTO', label: 'SOL/USD' }),
  Object.freeze({ symbol: 'NVDA', tvSymbol: 'NASDAQ:NVDA', oandaInstrument: 'NVDA_USD', group: 'EQUITIES', label: 'NASDAQ:NVDA' }),
]);

export const OANDA_TV_MCP_TOOLS = Object.freeze([
  Object.freeze({
    name: 'list_oanda_tradingview_symbols',
    description: 'Lists all 27 OANDA Forex whitelist symbols + Gold, BTC, SOL, and NVDA TradingView symbols.',
  }),
  Object.freeze({
    name: 'inspect_oanda_tradingview_chart',
    description: 'Queries closed candles, EMA 50 & EMA 100, OANDA v20 Practice quote/orderbook, and synced 3-Card Candlesticks-Only reader.',
  }),
  Object.freeze({
    name: 'verify_oanda_practice_sandbox_fence',
    description: 'Verifies OANDA v20 Practice sandbox fence (https://api-fxpractice.oanda.com allowed; live URLs rejected HTTP 400).',
  }),
]);

export function parseTradingViewOrPlainSymbol(rawSymbol = 'OANDA:EURCAD') {
  const raw = String(rawSymbol || 'OANDA:EURCAD').trim().toUpperCase();
  const stripped = raw.includes(':') ? raw.split(':')[1] : raw;
  const clean = stripped.replace(/[^A-Z0-9]/g, '');
  const found = TRADINGVIEW_OANDA_31_SYMBOLS.find((x) => x.symbol === clean || x.tvSymbol === raw);
  if (found) return found;
  if (FOREX_27_WHITELIST.includes(clean)) {
    return {
      symbol: clean,
      tvSymbol: `OANDA:${clean}`,
      oandaInstrument: toOandaInstrument(clean),
      group: 'FOREX_27',
      label: `${clean.slice(0, 3)}/${clean.slice(3, 6)}`,
    };
  }
  return TRADINGVIEW_OANDA_31_SYMBOLS[10]; // OANDA:EURCAD default
}

export function mapTimeframeToTradingViewInterval(tf = '4H') {
  const map = {
    W: 'W',
    D: 'D',
    '4H': '240',
    '3H': '180',
    '2H': '120',
    '1H': '60',
    '30m': '30',
    '15m': '15',
    '5m': '5',
    '1m': '1',
  };
  return map[tf] || '240';
}

function computeRsi14(closes = []) {
  if (!closes || closes.length < 15) return 50.0;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - 14; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  const avgGain = gains / 14;
  const avgLoss = losses / 14;
  if (avgLoss <= 1e-12) return 100.0;
  const rs = avgGain / avgLoss;
  return Number((100 - 100 / (1 + rs)).toFixed(2));
}

export function createOandaTradingViewMcpBridge({
  aeternumEngine,
  oandaPracticeBridge,
  chartTrader = null,
} = {}) {
  async function executeMcpQuery({
    tool = 'inspect_oanda_tradingview_chart',
    symbol = 'OANDA:EURCAD',
    timeframe = '4H',
    targetOriginUrl = null,
  } = {}) {
    if (targetOriginUrl) {
      const fence = validateBrokerPaperEndpointUrl('OANDA', targetOriginUrl);
      if (!fence.ok) {
        return {
          ok: false,
          httpStatus: 400,
          mcpProtocol: 'provadia-oanda-tradingview-mcp/3.7.0',
          fenceError: fence,
          signAllowed: false,
          credit: CREDIT_OANDA_TV_MCP,
        };
      }
    }

    if (tool === 'list_oanda_tradingview_symbols') {
      return {
        ok: true,
        httpStatus: 200,
        mcpProtocol: 'provadia-oanda-tradingview-mcp/3.7.0',
        architectureReference: 'MIT florinel-chis/oanda-mcp clean-room loopback adapter',
        sandboxOrigin: 'https://api-fxpractice.oanda.com',
        tools: OANDA_TV_MCP_TOOLS,
        forex27Count: FOREX_27_WHITELIST.length,
        symbolsCount: TRADINGVIEW_OANDA_31_SYMBOLS.length,
        symbols: TRADINGVIEW_OANDA_31_SYMBOLS,
        signAllowed: false,
        credit: CREDIT_OANDA_TV_MCP,
      };
    }

    if (tool === 'verify_oanda_practice_sandbox_fence') {
      const fenceTest = oandaPracticeBridge.runSandboxFenceSelfTest();
      return {
        ok: fenceTest.passed,
        httpStatus: 200,
        mcpProtocol: 'provadia-oanda-tradingview-mcp/3.7.0',
        sandboxFence: fenceTest,
        signAllowed: false,
        credit: CREDIT_OANDA_TV_MCP,
      };
    }

    const symMeta = parseTradingViewOrPlainSymbol(symbol);
    const cleanTf = ['W', 'D', '4H', '3H', '2H', '1H', '30m', '15m', '5m', '1m'].includes(timeframe)
      ? timeframe
      : '4H';

    const inspected = await aeternumEngine.inspectAssetWorkstation({
      symbol: symMeta.symbol,
      timeframe: cleanTf,
      askLive3Brains: false,
    });

    const closedBars = inspected.closedCandles || [];
    const closes = closedBars.map((b) => b.close);
    const ema50Arr = closes.length ? computeEmaArray(closes, Math.min(50, closes.length)) : [0];
    const ema100Arr = closes.length ? computeEmaArray(closes, Math.min(100, closes.length)) : [0];
    const atrArr = closedBars.length ? computeAtr14Array(closedBars) : [0];

    const lastClose = closes[closes.length - 1] || inspected.dna4Ring?.currentPrice || 1;
    const ema50 = Number((ema50Arr[ema50Arr.length - 1] || lastClose).toFixed(6));
    const ema100 = Number((ema100Arr[ema100Arr.length - 1] || lastClose).toFixed(6));
    const atr14 = Number((atrArr[atrArr.length - 1] || 0).toFixed(6));
    const rsi14 = computeRsi14(closes);

    const oandaBook = await oandaPracticeBridge.fetchOandaOrderBookAndQuote({
      symbol: symMeta.symbol,
      fallbackMid: lastClose,
      closedBars,
      validAois: inspected.dna4Ring?.ring2Aoi?.validAois || [],
    });

    const bracketState = chartTrader
      ? await chartTrader.evaluateAndManageChartBracketForInspection(inspected, null)
      : { activeBracketForSymbol: null, allOpenBrackets: [], sniperSlotOccupied: false };

    return {
      ok: true,
      httpStatus: 200,
      mcpProtocol: 'provadia-oanda-tradingview-mcp/3.7.0',
      architectureReference: 'MIT florinel-chis/oanda-mcp clean-room loopback adapter',
      sandboxOrigin: 'https://api-fxpractice.oanda.com',
      executionMode: 'PAPER_REAL_CHAIN',
      signAllowed: false,
      symbolMeta: symMeta,
      selectedTimeframe: cleanTf,
      tradingViewInterval: mapTimeframeToTradingViewInterval(cleanTf),
      tradingViewTimezone: 'America/Chicago',
      closedCandlesCount: closedBars.length,
      technicalSummary: {
        lastClosedPrice: lastClose,
        ema50,
        ema100,
        ema50Vs100Stack: ema50 > ema100 ? 'BULLISH_EMA50_ABOVE_EMA100' : ema50 < ema100 ? 'BEARISH_EMA50_BELOW_EMA100' : 'FLAT',
        rsi14,
        atr14,
      },
      oandaPracticeQuoteAndBook: oandaBook,
      aeternum4Layers: inspected.dna4Ring?.aeternum4Layers || null,
      sundaySwingsScorecard: inspected.dna4Ring?.sundaySwingsScorecard || null,
      candlesticksOnlyCards: inspected.candlesticksOnlyCards || inspected.dna4Ring?.candlesticksOnlyCards || null,
      sniperBracketState: bracketState,
      toolsAvailable: OANDA_TV_MCP_TOOLS,
      symbols31: TRADINGVIEW_OANDA_31_SYMBOLS,
      credit: CREDIT_OANDA_TV_MCP,
    };
  }

  return {
    executeMcpQuery,
    listSymbols: () => TRADINGVIEW_OANDA_31_SYMBOLS,
    listTools: () => OANDA_TV_MCP_TOOLS,
  };
}

export default createOandaTradingViewMcpBridge;
