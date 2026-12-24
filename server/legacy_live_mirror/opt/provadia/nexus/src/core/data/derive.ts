/**
 * NEXUS — Payload → Card Face
 *
 * Every module's live payload reduced to the handful of values a card shows at
 * orbit distance: two headline stats, a series for the sparkline, a status word
 * and a provenance line.
 *
 * This is the seam that removes the placeholders. Phase 1 read these from a
 * static table in `modules.ts`; Phase 3 derives them from whatever the feed
 * actually returned — including when the feed returned nothing, which renders
 * as an honest dash rather than a leftover sample number.
 */

import type { ModuleId, ModuleStat } from '@/config/modules';
import type { DataEnvelope } from './types';
import type {
  CalendarData,
  InstagramData,
  MusicData,
  NewsData,
  ProjectsData,
  SportsData,
  StocksData,
  SystemData,
  WeatherData,
} from './types';

export interface DerivedFace {
  stats: ModuleStat[];
  /** Normalised 0..1 for the sparkline. Empty hides it. */
  series: number[];
  status: string;
  /** Small provenance line in the footer. */
  provenance: string;
  /** Replaces the static descriptor when the feed says something better. */
  headline?: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Scale any series to 0..1 with a little headroom so peaks are not clipped. */
export const normalise = (values: number[]): number[] => {
  if (!values.length) return [];
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];

  const span = max - min;
  // A flat line should sit mid-height, not collapse to zero.
  if (span < 1e-9) return values.map(() => 0.5);

  return values.map((v) => 0.06 + ((v - min) / span) * 0.88);
};

/**
 * Scale against a FIXED range rather than the data's own min/max.
 *
 * Auto-scaling is right for a price series, where only the shape matters. It is
 * actively misleading for a bounded metric: a frame rate dipping 60 → 55 fills
 * the entire chart height and reads as a catastrophe, while a machine pinned at
 * 20fps draws a serene flat line. Bounded metrics get an absolute axis so the
 * height of the line means what the reader assumes it means.
 */
export const normaliseAbsolute = (values: number[], min: number, max: number): number[] => {
  if (!values.length) return [];
  const span = max - min || 1;
  return values.map((v) => 0.06 + Math.max(0, Math.min(1, (v - min) / span)) * 0.88);
};

const compact = (n: number): string => {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(abs >= 1e4 ? 0 : 1)}K`;
  return String(Math.round(n));
};

const signedPercent = (n: number, digits = 2): string =>
  `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`;

const clock = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const relative = (minutes: number): string => {
  if (minutes < 0) return 'NOW';
  if (minutes < 60) return `${Math.round(minutes)}M`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}H ${Math.round(minutes % 60)}M`;
  return `${Math.floor(minutes / 1440)}D`;
};

/* ------------------------------------------------------------------ */
/* Per-module derivation                                               */
/* ------------------------------------------------------------------ */

export const deriveFace = (
  id: ModuleId,
  envelope: DataEnvelope<unknown>,
): DerivedFace | null => {
  const { status, data, source } = envelope;

  if (status === 'unconfigured') {
    return {
      stats: [
        { label: 'STATUS', value: 'SETUP' },
        { label: 'AUTH', value: 'REQUIRED', warn: true },
      ],
      series: [],
      status: 'LOCKED',
      provenance: source || 'Not connected',
      headline: envelope.setupHint?.slice(0, 90),
    };
  }

  if (status === 'error') {
    return {
      stats: [
        { label: 'STATUS', value: 'OFFLINE', warn: true },
        { label: 'RETRY', value: 'AUTO' },
      ],
      series: [],
      status: 'FAULT',
      provenance: `${source} unreachable`,
      headline: envelope.error?.slice(0, 90),
    };
  }

  if (status !== 'ready' || !data) {
    return {
      stats: [
        { label: 'STATUS', value: '····' },
        { label: 'FEED', value: '····' },
      ],
      series: [],
      status: 'SYNC',
      provenance: source || 'Connecting…',
    };
  }

  const age = (() => {
    const seconds = (Date.now() - envelope.fetchedAt) / 1000;
    if (seconds < 90) return 'LIVE';
    if (seconds < 3600) return `${Math.round(seconds / 60)}M AGO`;
    return `${Math.round(seconds / 3600)}H AGO`;
  })();

  switch (id) {
    /* ---------------- Weather ---------------- */
    case 'weather': {
      const w = data as WeatherData;
      return {
        stats: [
          { label: 'TEMP', value: `${Math.round(w.temperature)}°${w.units?.temperature === 'f' ? 'F' : ''}` },
          {
            label: 'WIND',
            value: `${Math.round(w.windSpeed)}${w.units?.wind === 'mph' ? 'MPH' : 'KM/H'}`,
            warn: w.windSpeed > (w.units?.wind === 'mph' ? 28 : 45),
          },
        ],
        series: normalise(w.hourly.map((h) => h.temperature)),
        status: w.description.toUpperCase(),
        provenance: `${w.place} · ${source} · ${age}`,
        headline: `${w.description}, feels like ${Math.round(w.apparent)}°. ${w.humidity}% humidity.`,
      };
    }

    /* ---------------- Stocks ---------------- */
    case 'stocks': {
      const s = data as StocksData;
      const cur = currencySymbol(s.currency);

      /* A watchlist, a crypto board or the indices: no positions to value, so
         the card leads with the first symbol's price and the average move. */
      if (s.mode && s.mode !== 'portfolio') {
        const lead = s.positions[0];
        const label = s.mode === 'crypto' ? 'CRYPTO' : s.mode === 'indices' ? 'INDICES' : 'WATCHLIST';
        const movers = s.positions
          .slice(0, 3)
          .map((p) => `${shortSymbol(p.symbol)} ${signedPercent(p.changePercent)}`)
          .join(' · ');
        return {
          stats: [
            {
              label: lead ? shortSymbol(lead.symbol) : label,
              value: lead ? `${s.mode === 'indices' ? '' : currencySymbol(lead.currency)}${compactPrice(lead.price)}` : '—',
            },
            { label: 'AVG DAY', value: signedPercent(s.dayChangePercent), warn: s.dayChangePercent < -1.5 },
          ],
          series: normalise(lead?.series ?? []),
          status:
            s.mode === 'crypto'
              ? '24/7 MARKET'
              : lead?.marketState === 'REGULAR'
                ? 'MARKET OPEN'
                : 'MARKET CLOSED',
          provenance: `${s.positions.length} ${s.mode === 'indices' ? 'indices' : 'symbols'} · ${source} · ${age}`,
          headline: `${label[0]}${label.slice(1).toLowerCase()}: ${movers}.`,
        };
      }

      return {
        stats: [
          { label: 'VALUE', value: `${cur}${compact(s.totalValue)}` },
          {
            label: 'DAY',
            value: signedPercent(s.dayChangePercent),
            warn: s.dayChangePercent < -1.5,
          },
        ],
        series: normalise(s.positions[0]?.series ?? []),
        status: s.positions[0]?.marketState === 'REGULAR' ? 'MARKET OPEN' : 'MARKET CLOSED',
        provenance: `${s.positions.length} positions · ${source} · ${age}`,
        headline: `Portfolio ${signedPercent(s.totalProfitPercent)} all time. ${
          s.best ? `${s.best.symbol} leading at ${signedPercent(s.best.profitPercent)}.` : ''
        }`,
      };
    }

    /* ---------------- Projects ---------------- */
    case 'projects': {
      const p = data as ProjectsData;
      const activity = p.projects.find((x) => x.activity.length)?.activity ?? [];
      const openIssues = p.projects.reduce((sum, x) => sum + x.issues, 0);
      return {
        stats: [
          { label: 'ACTIVE', value: String(p.projects.length).padStart(2, '0') },
          { label: 'ISSUES', value: String(openIssues), warn: openIssues > 40 },
        ],
        series: normalise(activity),
        status: 'ONLINE',
        provenance: `@${p.owner} · ${compact(p.totalStars)} stars · ${age}`,
        headline: p.projects[0]?.description?.slice(0, 90),
      };
    }

    /* ---------------- Sports ---------------- */
    case 'sports': {
      const s = data as SportsData;
      const next = s.upcoming[0];
      return {
        stats: [
          { label: 'LIVE', value: String(s.live.length).padStart(2, '0') },
          { label: 'NEXT', value: next ? clock(next.date) : '—' },
        ],
        series: normalise(s.standings[0]?.rows.map((r) => r.points) ?? []),
        status: s.live.length ? 'IN PLAY' : 'SCHEDULED',
        provenance: `${source} · ${age}`,
        headline: s.live.length
          ? `${s.live[0].home.short} ${s.live[0].home.score}–${s.live[0].away.score} ${s.live[0].away.short} · ${s.live[0].clock}`
          : next
            ? `Next: ${next.home.short} vs ${next.away.short}, ${clock(next.date)}`
            : undefined,
      };
    }

    /* ---------------- News ---------------- */
    case 'news': {
      const n = data as NewsData;
      return {
        stats: [
          { label: 'STORIES', value: String(n.articles.length) },
          { label: 'FEEDS', value: String(n.feeds.length) },
        ],
        series: normalise(n.articles.slice(0, 20).map((a) => a.points ?? 20)),
        status: 'ONLINE',
        provenance: `${n.feeds.join(' · ')} · ${age}`,
        headline: n.articles[0]?.title?.slice(0, 92),
      };
    }

    /* ---------------- Calendar ---------------- */
    case 'calendar': {
      const c = data as CalendarData;
      return {
        stats: [
          { label: 'TODAY', value: String(c.today.length).padStart(2, '0') },
          { label: 'NEXT', value: c.next ? relative(c.next.minutesAway) : '—' },
        ],
        // Hour-by-hour busy map for the day.
        series: (() => {
          const hours = new Array(16).fill(0.06);
          for (const event of c.today) {
            const start = new Date(event.start).getHours();
            const end = new Date(event.end).getHours();
            for (let h = start; h <= end; h++) {
              const slot = h - 6;
              if (slot >= 0 && slot < 16) hours[slot] = 0.9;
            }
          }
          return hours;
        })(),
        status: c.next ? 'SCHEDULED' : 'CLEAR',
        provenance: `${c.busyMinutesToday}m booked · ${age}`,
        headline: c.next ? `${c.next.title} — ${relative(c.next.minutesAway)}` : 'Nothing scheduled.',
      };
    }

    /* ---------------- Instagram ---------------- */
    case 'instagram': {
      const i = data as InstagramData;

      /* Growth over the window is the number that actually says how the account
         is doing — a raw follower count is a lagging indicator. Shown as a
         signed delta so a flat or declining month reads honestly. */
      const growthPct = i.followers - i.gained30d > 0
        ? (i.gained30d / (i.followers - i.gained30d)) * 100
        : 0;

      return {
        stats: [
          { label: 'FOLLOWERS', value: compact(i.followers) },
          { label: '30D', value: `${i.gained30d >= 0 ? '+' : ''}${compact(i.gained30d)}` },
        ],
        series: normalise(i.growth),
        status: 'ONLINE',
        provenance: `@${i.username} · ${source} · ${age}`,
        headline:
          `${compact(i.reach)} reach · ${compact(i.interactions)} interactions · ` +
          `${i.engagementRate.toFixed(1)}% engagement` +
          (growthPct > 0 ? ` · +${growthPct.toFixed(0)}% growth in 30d.` : '.'),
      };
    }

    /* ---------------- System ---------------- */
    case 'system': {
      const s = data as SystemData;
      return {
        stats: [
          { label: 'FRAME', value: `${s.fps}` },
          { label: 'LOAD', value: `${Math.round(s.cpuLoad * 100)}%`, warn: s.cpuLoad > 0.7 },
        ],
        // Absolute 0–70fps axis: a flat line at the top genuinely means "pinned
        // at target", and a dip is proportional to how bad it actually was.
        series: normaliseAbsolute(s.fpsHistory, 0, 70),
        status: s.online ? 'NOMINAL' : 'OFFLINE',
        provenance: `${s.cpuCores} cores · ${s.renderer} · live`,
        headline: `${s.gpu}. ${
          s.heapUsed ? `${Math.round(s.heapUsed)}MB heap.` : ''
        } ${s.battery ? `Battery ${Math.round(s.battery.level * 100)}%.` : ''}`.trim(),
      };
    }

    /* ---------------- Music ---------------- */
    case 'music': {
      const m = data as MusicData;
      return {
        stats: [
          { label: 'TRACKS', value: String(m.tracks.length) },
          { label: 'OUT', value: m.output },
        ],
        series: Array.from(m.spectrum ?? []).slice(0, 24),
        status: m.playing ? 'PLAYING' : 'READY',
        provenance: m.current ? `${m.current.title} · ${m.current.artist}` : 'No track loaded',
        headline: m.current?.generative
          ? 'Composed live. Never repeats.'
          : m.current?.title,
      };
    }

    default:
      return null;
  }
};

export { compact, signedPercent, clock, relative };

/* ------------------------------------------------------------------ */
/* Markets helpers                                                     */
/* ------------------------------------------------------------------ */

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$', INR: '₹', EUR: '€', GBP: '£', JPY: '¥', CNY: '¥', HKD: 'HK$', CHF: 'CHF ', CAD: 'C$', AUD: 'A$',
};

/** "$" for USD, "₹" for INR — and nothing at all when the symbols are mixed. */
function currencySymbol(code: string | undefined): string {
  if (!code || code === 'MIXED') return '';
  return CURRENCY_SYMBOLS[code] ?? `${code} `;
}

/** "BTC-USD" → "BTC", "RELIANCE.NS" → "RELIANCE", "^GSPC" → "S&P 500". */
const INDEX_NAMES: Record<string, string> = {
  '^GSPC': 'S&P 500', '^IXIC': 'NASDAQ', '^DJI': 'DOW', '^NSEI': 'NIFTY', '^BSESN': 'SENSEX', '^NSEBANK': 'BANKNIFTY',
  '^FTSE': 'FTSE', '^GDAXI': 'DAX', '^FCHI': 'CAC', '^N225': 'NIKKEI', '^HSI': 'HANG SENG', '000001.SS': 'SSE',
};
function shortSymbol(symbol: string): string {
  return INDEX_NAMES[symbol] ?? symbol.replace(/-USD$/, '').replace(/\.[A-Z]{1,3}$/, '');
}

/** Prices keep their precision; 64,231.5 reads better as 64.2K only past six figures. */
function compactPrice(n: number): string {
  if (n >= 100_000) return compact(n);
  if (n >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
  return n.toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 4 : 2 });
}
