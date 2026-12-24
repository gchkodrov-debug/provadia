/**
 * Stocks — Yahoo Finance chart endpoint.
 *
 * The `v8/finance/chart` endpoint is public and keyless, returns both a quote
 * and a price series in one call, and needs no session cookie — which is why it
 * is used here rather than the `quoteSummary` endpoints that now require crumb
 * authentication.
 *
 * Portfolio arithmetic (market value, P&L, weights, sector exposure) is done
 * here rather than in the browser so the assistant and the surface always agree
 * on the numbers, and so quantities never travel further than they must.
 */

import { marketSymbols } from '@/config/settings';
import type { Position, Quote, StocksData } from '@/core/data/types';
import { getSettings } from '../../_settings';
import { cached, fail, fetchJson, ok } from '../_lib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SOURCE = 'Yahoo Finance';

interface ChartResponse {
  chart: {
    result?: Array<{
      meta: {
        symbol: string;
        shortName?: string;
        longName?: string;
        regularMarketPrice: number;
        chartPreviousClose?: number;
        previousClose?: number;
        currency: string;
        marketState?: string;
        regularMarketDayHigh?: number;
        regularMarketDayLow?: number;
      };
      indicators: { quote: Array<{ close?: (number | null)[] }> };
    }>;
    error?: { description?: string };
  };
}

/** Collects the first real failure so the route can report *why*, not just that. */
const failures: string[] = [];

const fetchQuote = async (symbol: string): Promise<Quote | null> => {
  try {
    const json = await fetchJson<ChartResponse>(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=3mo`,
      // No browser User-Agent. Yahoo answers 429 to browser-UA requests from a
      // non-browser client, and 200 to the same request with none. See _lib.
      { browserUa: false, timeoutMs: 8000 },
    );

    const result = json.chart?.result?.[0];
    if (!result) return null;

    const meta = result.meta;
    const price = meta.regularMarketPrice;
    if (typeof price !== 'number') return null;

    // Null closes appear on holidays and halts — drop them rather than letting
    // a gap render as a spike to zero.
    const closes = (result.indicators?.quote?.[0]?.close ?? []).filter(
      (v): v is number => typeof v === 'number' && Number.isFinite(v),
    );
    const series = closes.slice(-60);

    /* Yesterday's close, from the daily series itself.

       `chartPreviousClose` looks like the right field and is not: it is the
       close before the START of the requested range — three months ago for
       `range=3mo` — so every "day change" this card ever showed was really a
       three-month change. The last bar is today's (or the latest session's);
       the one before it is the previous session's close. */
    const previousClose =
      closes.length >= 2 ? closes[closes.length - 2] : (meta.previousClose ?? meta.chartPreviousClose ?? price);

    return {
      symbol: meta.symbol,
      name: meta.shortName || meta.longName || meta.symbol,
      price,
      previousClose,
      change: price - previousClose,
      changePercent: previousClose ? ((price - previousClose) / previousClose) * 100 : 0,
      currency: meta.currency ?? 'USD',
      marketState: meta.marketState ?? 'CLOSED',
      series: series.length ? series : [price],
      dayHigh: meta.regularMarketDayHigh ?? price,
      dayLow: meta.regularMarketDayLow ?? price,
    };
  } catch (err) {
    // One bad symbol must not take down the portfolio — but silently mapping
    // every failure to null once turned a plain 429 into the useless message
    // "No quotes returned". Keep the reason.
    failures.push(`${symbol}: ${(err as Error).message}`);
    return null;
  }
};

/**
 * Fetch with bounded concurrency.
 *
 * Nine simultaneous requests to an undocumented public endpoint is how you get
 * throttled. Three at a time is quick enough (the route is cached for 45s) and
 * markedly more polite.
 */
const inBatches = async <T, R>(items: T[], size: number, fn: (item: T) => Promise<R>) => {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  }
  return out;
};

export async function GET() {
  try {
    const { settings, rev } = await getSettings();
    const markets = settings.markets;
    const { tracked, indices: indexSymbols } = marketSymbols(markets);
    /* Portfolio mode values real holdings; every other mode watches symbols
       with no position, so value and profit stay zero and the card reports
       prices and day moves instead. */
    const PORTFOLIO =
      markets.mode === 'portfolio'
        ? markets.holdings
        : tracked.map((symbol) => ({
            symbol,
            quantity: 0,
            costBasis: 0,
            sector: (markets.mode === 'crypto' ? 'Crypto' : markets.mode === 'indices' ? 'Index' : 'Technology') as Position['sector'],
          }));
    const MARKET_INDICES = indexSymbols;

    if (!PORTFOLIO.length) throw new Error('No symbols to track — add some in Setup → Markets.');

    const data = await cached<StocksData>(`stocks:${markets.mode}:${rev}`, 45, async () => {
      failures.length = 0;
      const symbols = [...new Set([...PORTFOLIO.map((h) => h.symbol), ...MARKET_INDICES])];
      const quotes = await inBatches(symbols, 3, fetchQuote);

      const bySymbol = new Map<string, Quote>();
      quotes.forEach((q) => {
        if (q) bySymbol.set(q.symbol, q);
      });

      if (!bySymbol.size) {
        throw new Error(
          failures.length ? `No quotes returned — ${failures[0]}` : 'No quotes returned',
        );
      }

      /* ---- Positions ----
         Built with an explicit loop rather than map+filter: a holding whose
         quote failed must be skipped, and the narrowing that requires reads far
         more clearly this way than a type predicate over a union. */
      const raw: Position[] = [];

      for (const holding of PORTFOLIO) {
        const quote = bySymbol.get(holding.symbol);
        if (!quote) continue;

        const marketValue = quote.price * holding.quantity;
        const bookValue = holding.costBasis * holding.quantity;

        raw.push({
          ...quote,
          quantity: holding.quantity,
          costBasis: holding.costBasis,
          marketValue,
          bookValue,
          profit: marketValue - bookValue,
          profitPercent: bookValue ? ((marketValue - bookValue) / bookValue) * 100 : 0,
          sector: holding.sector,
          weight: 0,
        });
      }

      const totalValue = raw.reduce((sum, p) => sum + p.marketValue, 0);
      const totalCost = raw.reduce((sum, p) => sum + p.bookValue, 0);

      const positions: Position[] = raw
        .map((p) => ({ ...p, weight: totalValue ? p.marketValue / totalValue : 0 }))
        // Holdings by value; watched symbols keep the order they were listed in.
        .sort((a, b) => (markets.mode === 'portfolio' ? b.marketValue - a.marketValue : 0));

      /* ---- Day change ----
         Value-weighted for a portfolio; for a watchlist with no positions, the
         plain average of the symbols' moves. */
      const watching = markets.mode !== 'portfolio';
      const dayChange = watching ? 0 : positions.reduce((sum, p) => sum + p.change * p.quantity, 0);
      const previousValue = positions.reduce((sum, p) => sum + p.previousClose * p.quantity, 0);
      const averageMove = positions.length
        ? positions.reduce((sum, p) => sum + p.changePercent, 0) / positions.length
        : 0;
      const currencies = new Set(positions.map((p) => p.currency));

      /* ---- Sector exposure ---- */
      const sectorMap = new Map<string, number>();
      for (const p of positions) {
        sectorMap.set(p.sector, (sectorMap.get(p.sector) ?? 0) + p.marketValue);
      }
      const sectors = [...sectorMap.entries()]
        .map(([sector, value]) => ({
          sector,
          value,
          weight: totalValue ? value / totalValue : 0,
        }))
        .sort((a, b) => b.value - a.value);

      const byPerformance = [...positions].sort((a, b) =>
        watching ? b.changePercent - a.changePercent : b.profitPercent - a.profitPercent,
      );

      return {
        mode: markets.mode,
        currency: currencies.size === 1 ? [...currencies][0] : 'MIXED',
        positions,
        indices: MARKET_INDICES.map((s) => bySymbol.get(s)).filter((q): q is Quote => !!q),
        totalValue,
        totalCost,
        totalProfit: totalValue - totalCost,
        totalProfitPercent: totalCost ? ((totalValue - totalCost) / totalCost) * 100 : 0,
        dayChange,
        dayChangePercent: watching ? averageMove : previousValue ? (dayChange / previousValue) * 100 : 0,
        sectors,
        best: byPerformance[0] ?? null,
        worst: byPerformance[byPerformance.length - 1] ?? null,
      } satisfies StocksData;
    });

    return ok(data, SOURCE);
  } catch (err) {
    return fail((err as Error).message, SOURCE);
  }
}
