/**
 * NEXUS — Settings schema
 *
 * What a person configures in the setup screen, shared by the server (which
 * stores it and feeds it to the data routes) and the browser (which edits it).
 *
 * Two kinds of thing, kept apart on purpose:
 *
 *  - SETTINGS are not secret — a city, a watchlist, which news feeds to read.
 *    They live in `.nexus/settings.json` (git-ignored) and are served to the
 *    page so the setup screen can show them.
 *
 *  - SECRETS are API keys and private URLs. They live in `.env.local`, where
 *    they always have, and are NEVER sent to the browser — the page only ever
 *    learns whether each one is set, and its last four characters.
 *
 * Defaults are taken from `sources.ts`, so an installation that predates the
 * setup screen behaves exactly as before until someone changes something.
 */

import {
  DEFAULT_LOCATION,
  GITHUB_PINS,
  GITHUB_USER,
  MARKET_INDICES,
  NEWS_FEEDS,
  PORTFOLIO,
  SPORTS_LEAGUES,
  type Holding,
  type Sector,
} from './sources';

/* ------------------------------------------------------------------ */
/* Catalogs — the choices the setup screen offers                      */
/* ------------------------------------------------------------------ */

export type MarketMode = 'portfolio' | 'watchlist' | 'crypto' | 'indices';

export const MARKET_MODES: { id: MarketMode; label: string; blurb: string }[] = [
  {
    id: 'portfolio',
    label: 'Portfolio',
    blurb: 'Your holdings with quantity and cost — value, profit and day change.',
  },
  {
    id: 'watchlist',
    label: 'Watchlist',
    blurb: 'Symbols you follow, no positions — prices and day moves only.',
  },
  { id: 'crypto', label: 'Crypto', blurb: 'Coins priced in real time, around the clock.' },
  { id: 'indices', label: 'Indices', blurb: 'The market itself — the headline indices of your region.' },
];

export type IndexRegion = 'us' | 'india' | 'europe' | 'asia';

export const INDEX_REGIONS: Record<IndexRegion, { label: string; symbols: string[]; names: string }> = {
  us: { label: 'United States', symbols: ['^GSPC', '^IXIC', '^DJI'], names: 'S&P 500 · Nasdaq · Dow' },
  india: { label: 'India', symbols: ['^NSEI', '^BSESN', '^NSEBANK'], names: 'Nifty 50 · Sensex · Bank Nifty' },
  europe: { label: 'Europe', symbols: ['^FTSE', '^GDAXI', '^FCHI'], names: 'FTSE 100 · DAX · CAC 40' },
  asia: { label: 'Asia', symbols: ['^N225', '^HSI', '000001.SS'], names: 'Nikkei · Hang Seng · Shanghai' },
};

export const WATCHLIST_PRESETS: { id: string; label: string; symbols: string[] }[] = [
  { id: 'us-tech', label: 'US Tech', symbols: ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN', 'META', 'TSLA'] },
  {
    id: 'india',
    label: 'India large caps',
    symbols: ['RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'ICICIBANK.NS', 'ITC.NS'],
  },
  { id: 'europe', label: 'Europe', symbols: ['ASML', 'SAP.DE', 'MC.PA', 'NESN.SW', 'SHEL.L'] },
  { id: 'etfs', label: 'ETFs', symbols: ['SPY', 'QQQ', 'VTI', 'VOO', 'GLD'] },
];

export const CRYPTO_PRESETS = ['BTC-USD', 'ETH-USD', 'SOL-USD', 'XRP-USD', 'DOGE-USD', 'ADA-USD'];

export const SECTORS: Sector[] = [
  'Technology',
  'Semiconductors',
  'Consumer',
  'Financials',
  'Healthcare',
  'Energy',
  'Index',
  'Crypto',
];

export interface NewsFeed {
  id: string;
  label: string;
  kind: 'hn' | 'rss';
  url: string;
}

/** Every one public and keyless. RSS and Atom both parse. */
export const NEWS_CATALOG: (NewsFeed & { group: string })[] = [
  { id: 'hn', label: 'HACKER NEWS', kind: 'hn', url: '', group: 'Technology' },
  { id: 'ars', label: 'ARS TECHNICA', kind: 'rss', url: 'https://feeds.arstechnica.com/arstechnica/index', group: 'Technology' },
  { id: 'bbc-tech', label: 'BBC TECHNOLOGY', kind: 'rss', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', group: 'Technology' },
  { id: 'verge', label: 'THE VERGE', kind: 'rss', url: 'https://www.theverge.com/rss/index.xml', group: 'Technology' },
  { id: 'techcrunch', label: 'TECHCRUNCH', kind: 'rss', url: 'https://techcrunch.com/feed/', group: 'Technology' },
  { id: 'wired', label: 'WIRED', kind: 'rss', url: 'https://www.wired.com/feed/rss', group: 'Technology' },
  { id: 'mit-tr', label: 'MIT TECH REVIEW', kind: 'rss', url: 'https://www.technologyreview.com/feed/', group: 'Technology' },
  { id: 'bbc-world', label: 'BBC WORLD', kind: 'rss', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', group: 'World' },
  { id: 'aljazeera', label: 'AL JAZEERA', kind: 'rss', url: 'https://www.aljazeera.com/xml/rss/all.xml', group: 'World' },
  { id: 'nyt-world', label: 'NYT WORLD', kind: 'rss', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', group: 'World' },
  { id: 'toi', label: 'TIMES OF INDIA', kind: 'rss', url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms', group: 'India' },
  { id: 'et-markets', label: 'ET MARKETS', kind: 'rss', url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms', group: 'Business' },
  { id: 'cnbc', label: 'CNBC', kind: 'rss', url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html', group: 'Business' },
];

export interface League {
  id: string;
  sport: string;
  label: string;
  short: string;
}

/** ESPN's public scoreboard API. Every one keyless. */
export const LEAGUE_CATALOG: (League & { group: string })[] = [
  { id: 'eng.1', sport: 'soccer', label: 'PREMIER LEAGUE', short: 'EPL', group: 'Football' },
  { id: 'esp.1', sport: 'soccer', label: 'LALIGA', short: 'LIGA', group: 'Football' },
  { id: 'ger.1', sport: 'soccer', label: 'BUNDESLIGA', short: 'BUN', group: 'Football' },
  { id: 'ita.1', sport: 'soccer', label: 'SERIE A', short: 'SA', group: 'Football' },
  { id: 'fra.1', sport: 'soccer', label: 'LIGUE 1', short: 'L1', group: 'Football' },
  { id: 'uefa.champions', sport: 'soccer', label: 'CHAMPIONS LEAGUE', short: 'UCL', group: 'Football' },
  { id: 'usa.1', sport: 'soccer', label: 'MLS', short: 'MLS', group: 'Football' },
  { id: 'ind.1', sport: 'soccer', label: 'INDIAN SUPER LEAGUE', short: 'ISL', group: 'Football' },
  { id: 'nba', sport: 'basketball', label: 'NBA', short: 'NBA', group: 'US sports' },
  { id: 'nfl', sport: 'football', label: 'NFL', short: 'NFL', group: 'US sports' },
  { id: 'mlb', sport: 'baseball', label: 'MLB', short: 'MLB', group: 'US sports' },
  { id: 'nhl', sport: 'hockey', label: 'NHL', short: 'NHL', group: 'US sports' },
];

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export interface NexusSettings {
  version: 1;
  /** False until the setup screen has been finished or skipped once. */
  setupComplete: boolean;
  profile: { name: string };
  location: {
    label: string;
    latitude: number;
    longitude: number;
    /** Ask the browser for the device's position; otherwise always use the above. */
    useDevice: boolean;
  };
  units: { temperature: 'c' | 'f' };
  markets: {
    mode: MarketMode;
    holdings: Holding[];
    watchlist: string[];
    crypto: string[];
    /** Shown behind every mode, and as the content of `indices` mode. */
    indexRegions: IndexRegion[];
  };
  news: { feeds: NewsFeed[] };
  sports: { leagues: string[] };
  projects: { githubUser: string; pins: string[] };
  /** Where NEXUS does its thinking — see BRAIN_ENGINES. */
  brain: {
    engine: BrainEngine;
    /** An Ollama server (or anything OpenAI-compatible). */
    localUrl: string;
    localModel: string;
    /** A running OpenJarvis server (`jarvis serve`). */
    openjarvisUrl: string;
    openjarvisModel: string;
  };
  assistant: {
    /** "HH:MM" — the daily briefing is offered at or after this time. Empty: off. */
    briefingTime: string;
    briefingSections: BriefingSection[];
    /** Reminders also appear as system notifications. */
    notify: boolean;
  };
  /** Named sequences of steps, run by name: "start my focus routine". */
  routines: Routine[];
}

export type BrainEngine = 'gemini' | 'local' | 'openjarvis' | 'auto';

/**
 * The engines, after OpenJarvis's idea that a personal assistant should think
 * on the device by default and reach for the cloud only when it must.
 */
export const BRAIN_ENGINES: { id: BrainEngine; label: string; blurb: string }[] = [
  { id: 'gemini', label: 'Gemini (cloud)', blurb: 'Google Gemini — strongest, with live web search. Needs the free key.' },
  {
    id: 'auto',
    label: 'Local first',
    blurb: 'Your own model answers; questions about live events, and anything it cannot do, go to Gemini.',
  },
  { id: 'local', label: 'Local only', blurb: 'Everything stays on this machine, via Ollama. Works offline; no web search.' },
  { id: 'openjarvis', label: 'OpenJarvis', blurb: 'Route through a running OpenJarvis server — its agents, models and routing.' },
];

export type BriefingSection = 'calendar' | 'weather' | 'reminders' | 'markets' | 'news';
export const BRIEFING_SECTIONS: { id: BriefingSection; label: string }[] = [
  { id: 'calendar', label: 'CALENDAR' },
  { id: 'reminders', label: 'REMINDERS' },
  { id: 'weather', label: 'WEATHER' },
  { id: 'markets', label: 'MARKETS' },
  { id: 'news', label: 'NEWS' },
];

export interface Routine {
  id: string;
  name: string;
  /** Plain instructions, run in order: "open Spotify and play lo-fi beats", "volume 30". */
  steps: string[];
}

const regionsFor = (symbols: readonly string[]): IndexRegion[] => {
  const found = (Object.keys(INDEX_REGIONS) as IndexRegion[]).filter((r) =>
    INDEX_REGIONS[r].symbols.some((s) => symbols.includes(s)),
  );
  return found.length ? found : ['us'];
};

export const DEFAULT_SETTINGS: NexusSettings = {
  version: 1,
  setupComplete: false,
  profile: { name: '' },
  location: { ...DEFAULT_LOCATION, useDevice: true },
  units: { temperature: 'c' },
  markets: {
    mode: 'portfolio',
    holdings: PORTFOLIO.map((h) => ({ ...h })),
    watchlist: WATCHLIST_PRESETS[0].symbols,
    crypto: CRYPTO_PRESETS.slice(0, 3),
    indexRegions: regionsFor(MARKET_INDICES),
  },
  news: { feeds: NEWS_FEEDS.map((f) => ({ ...f })) },
  sports: { leagues: SPORTS_LEAGUES.map((l) => l.id) },
  projects: { githubUser: GITHUB_USER, pins: [...GITHUB_PINS] },
  brain: {
    engine: 'gemini',
    localUrl: 'http://127.0.0.1:11434',
    localModel: 'llama3.2',
    openjarvisUrl: 'http://127.0.0.1:8000',
    openjarvisModel: '',
  },
  assistant: {
    briefingTime: '08:00',
    briefingSections: ['calendar', 'reminders', 'weather', 'markets', 'news'],
    notify: true,
  },
  routines: [],
};

/* ------------------------------------------------------------------ */
/* Validation — the one gate both sides use                            */
/* ------------------------------------------------------------------ */

const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

const str = (v: unknown, fallback: string, max = 200): string =>
  typeof v === 'string' ? v.trim().slice(0, max) : fallback;

const num = (v: unknown, fallback: number, min: number, max: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

/** Ticker symbols: letters, digits and the punctuation Yahoo uses (^ . - = &). */
const SYMBOL = /^[A-Z0-9^.\-=&]{1,20}$/;
const symbols = (v: unknown, fallback: string[], max = 24): string[] => {
  if (!Array.isArray(v)) return fallback;
  const out: string[] = [];
  for (const s of v) {
    if (typeof s !== 'string') continue;
    const up = s.trim().toUpperCase();
    if (SYMBOL.test(up) && !out.includes(up)) out.push(up);
    if (out.length >= max) break;
  }
  return out;
};

const isHttpUrl = (u: string) => {
  try {
    const p = new URL(u);
    return p.protocol === 'https:' || p.protocol === 'http:';
  } catch {
    return false;
  }
};

/**
 * Coerce anything into valid settings. Unknown fields are dropped, bad values
 * fall back to the current value (or the default), lists are capped. Never
 * throws: a half-valid file still produces a working NEXUS.
 */
export const sanitizeSettings = (raw: unknown, base: NexusSettings = DEFAULT_SETTINGS): NexusSettings => {
  const r = isRecord(raw) ? raw : {};
  const loc = isRecord(r.location) ? r.location : {};
  const units = isRecord(r.units) ? r.units : {};
  const mk = isRecord(r.markets) ? r.markets : {};
  const news = isRecord(r.news) ? r.news : {};
  const sports = isRecord(r.sports) ? r.sports : {};
  const proj = isRecord(r.projects) ? r.projects : {};
  const profile = isRecord(r.profile) ? r.profile : {};
  const brain = isRecord(r.brain) ? r.brain : {};
  const asst = isRecord(r.assistant) ? r.assistant : {};
  const url = (v: unknown, fallback: string) => {
    const u = typeof v === 'string' ? v.trim().replace(/\/+$/, '') : '';
    return u && isHttpUrl(u) ? u.slice(0, 200) : fallback;
  };
  const model = (v: unknown, fallback: string) =>
    typeof v === 'string' && /^[\w.:/@-]{0,80}$/.test(v.trim()) ? v.trim() : fallback;
  const routines: Routine[] = Array.isArray(r.routines)
    ? r.routines
        .filter(isRecord)
        .map((x) => ({
          id: str(x.id, '', 40) || `r-${Math.random().toString(36).slice(2, 8)}`,
          name: str(x.name, '', 60),
          steps: Array.isArray(x.steps)
            ? x.steps.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).map((t) => t.trim().slice(0, 200)).slice(0, 12)
            : [],
        }))
        .filter((x) => x.name && x.steps.length)
        .slice(0, 30)
    : base.routines;

  const holdings: Holding[] = Array.isArray(mk.holdings)
    ? mk.holdings
        .filter(isRecord)
        .map((h) => ({
          symbol: str(h.symbol, '', 20).toUpperCase(),
          quantity: num(h.quantity, 0, 0, 1e12),
          costBasis: num(h.costBasis, 0, 0, 1e12),
          sector: (SECTORS as string[]).includes(h.sector as string) ? (h.sector as Sector) : 'Technology',
        }))
        .filter((h) => SYMBOL.test(h.symbol))
        .slice(0, 24)
    : base.markets.holdings;

  const regions = Array.isArray(mk.indexRegions)
    ? (mk.indexRegions.filter((x) => typeof x === 'string' && x in INDEX_REGIONS) as IndexRegion[])
    : base.markets.indexRegions;

  const feeds: NewsFeed[] = Array.isArray(news.feeds)
    ? news.feeds
        .filter(isRecord)
        .map((f) => ({
          id: str(f.id, '', 40) || `custom-${Math.random().toString(36).slice(2, 8)}`,
          label: str(f.label, 'FEED', 40).toUpperCase(),
          kind: f.kind === 'hn' ? ('hn' as const) : ('rss' as const),
          url: str(f.url, '', 500),
        }))
        .filter((f) => f.kind === 'hn' || isHttpUrl(f.url))
        .slice(0, 12)
    : base.news.feeds;

  const leagues = Array.isArray(sports.leagues)
    ? sports.leagues.filter(
        (id): id is string => typeof id === 'string' && LEAGUE_CATALOG.some((l) => l.id === id),
      )
    : base.sports.leagues;

  const pins = Array.isArray(proj.pins)
    ? proj.pins
        .filter((p): p is string => typeof p === 'string' && /^[\w.-]+\/[\w.-]+$/.test(p.trim()))
        .map((p) => p.trim())
        .slice(0, 12)
    : base.projects.pins;

  const mode = MARKET_MODES.some((m) => m.id === mk.mode) ? (mk.mode as MarketMode) : base.markets.mode;
  const githubUser = str(proj.githubUser, base.projects.githubUser, 39);

  return {
    version: 1,
    setupComplete: typeof r.setupComplete === 'boolean' ? r.setupComplete : base.setupComplete,
    profile: { name: str(profile.name, base.profile.name, 60) },
    location: {
      label: str(loc.label, base.location.label, 80) || base.location.label,
      latitude: num(loc.latitude, base.location.latitude, -90, 90),
      longitude: num(loc.longitude, base.location.longitude, -180, 180),
      useDevice: typeof loc.useDevice === 'boolean' ? loc.useDevice : base.location.useDevice,
    },
    units: { temperature: units.temperature === 'f' ? 'f' : units.temperature === 'c' ? 'c' : base.units.temperature },
    markets: {
      mode,
      holdings,
      watchlist: symbols(mk.watchlist, base.markets.watchlist),
      crypto: symbols(mk.crypto, base.markets.crypto, 12),
      indexRegions: regions.length ? regions : ['us'],
    },
    news: { feeds: feeds.length ? feeds : base.news.feeds },
    sports: { leagues: leagues.length ? leagues : base.sports.leagues },
    projects: {
      githubUser: /^[A-Za-z0-9-]{1,39}$/.test(githubUser) ? githubUser : base.projects.githubUser,
      pins,
    },
    brain: {
      engine: BRAIN_ENGINES.some((e) => e.id === brain.engine) ? (brain.engine as BrainEngine) : base.brain.engine,
      localUrl: url(brain.localUrl, base.brain.localUrl),
      localModel: model(brain.localModel, base.brain.localModel),
      openjarvisUrl: url(brain.openjarvisUrl, base.brain.openjarvisUrl),
      openjarvisModel: model(brain.openjarvisModel, base.brain.openjarvisModel),
    },
    assistant: {
      briefingTime:
        typeof asst.briefingTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$|^$/.test(asst.briefingTime)
          ? asst.briefingTime
          : base.assistant.briefingTime,
      briefingSections: Array.isArray(asst.briefingSections)
        ? (asst.briefingSections.filter((x) => BRIEFING_SECTIONS.some((b) => b.id === x)) as BriefingSection[])
        : base.assistant.briefingSections,
      notify: typeof asst.notify === 'boolean' ? asst.notify : base.assistant.notify,
    },
    routines,
  };
};

/** The symbols a markets mode tracks, and the index backdrop shown with it. */
export const marketSymbols = (m: NexusSettings['markets']) => {
  const indices = m.indexRegions.flatMap((r) => INDEX_REGIONS[r].symbols);
  switch (m.mode) {
    case 'portfolio':
      return { tracked: m.holdings.map((h) => h.symbol), indices };
    case 'watchlist':
      return { tracked: m.watchlist, indices };
    case 'crypto':
      return { tracked: m.crypto, indices };
    case 'indices':
      return { tracked: indices, indices: [] as string[] };
  }
};

export const leaguesFor = (ids: string[]): League[] =>
  ids
    .map((id) => LEAGUE_CATALOG.find((l) => l.id === id))
    .filter((l): l is League & { group: string } => !!l)
    .map(({ id, sport, label, short }) => ({ id, sport, label, short }));

/* ------------------------------------------------------------------ */
/* Secrets — what the setup screen may write into .env.local           */
/* ------------------------------------------------------------------ */

export type SecretKey =
  | 'GEMINI_API_KEY'
  | 'GEMINI_MODEL'
  | 'GEMINI_TTS_MODEL'
  | 'CALENDAR_ICS_URL'
  | 'INSTAGRAM_ACCESS_TOKEN'
  | 'INSTAGRAM_USER_ID'
  | 'GITHUB_TOKEN'
  | 'NEXUS_DESKTOP_BRIDGE'
  | 'SPOTIFY_CLIENT_ID'
  | 'SPOTIFY_CLIENT_SECRET'
  /** Written by "Connect Spotify account" (Setup → Music), never typed. */
  | 'SPOTIFY_REFRESH_TOKEN';

/** The ONLY variables the settings API will write. Anything else is refused. */
export const SECRET_KEYS: readonly SecretKey[] = [
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'GEMINI_TTS_MODEL',
  'CALENDAR_ICS_URL',
  'INSTAGRAM_ACCESS_TOKEN',
  'INSTAGRAM_USER_ID',
  'GITHUB_TOKEN',
  'NEXUS_DESKTOP_BRIDGE',
  'SPOTIFY_CLIENT_ID',
  'SPOTIFY_CLIENT_SECRET',
  'SPOTIFY_REFRESH_TOKEN',
];

/** What the browser learns about a secret: whether it is set, and its tail. */
export interface SecretStatus {
  set: boolean;
  /** Last four characters, for recognition. Empty when unset. */
  hint: string;
}

export type SecretMap = Record<SecretKey, SecretStatus>;

/** Runtime platform, as the setup screen needs to describe it. */
export type HostPlatform = 'darwin' | 'win32' | 'linux' | 'other';
