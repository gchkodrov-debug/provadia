/**
 * NEXUS — Data Source Configuration
 *
 * Phase 3 replaced every sample value with a live feed. This file is the one
 * place a user personalises what those feeds point at.
 *
 * Everything here works without an API key. The two integrations that cannot
 * (Instagram, and Calendar beyond a public ICS) are credential-gated and say so
 * honestly in the UI rather than inventing numbers.
 */

export interface Holding {
  symbol: string;
  /** Units held. Set to 0 to watch a symbol without owning it. */
  quantity: number;
  /** Average cost basis per unit, in the symbol's currency. */
  costBasis: number;
  /** Used for the sector-exposure ring. */
  sector: Sector;
}

export type Sector =
  | 'Technology'
  | 'Semiconductors'
  | 'Consumer'
  | 'Financials'
  | 'Healthcare'
  | 'Energy'
  | 'Index'
  | 'Crypto';

/**
 * Portfolio.
 *
 * THE HOLDINGS BELOW ARE PLACEHOLDER DATA, not anyone's real position. Replace
 * them with your own — quantity and cost basis are yours to set; prices are
 * fetched live.
 *
 * Nothing here is transmitted anywhere except the symbol list, which goes to
 * the quote endpoint. Note that this file is committed, so if you do put real
 * holdings here, keep the repository private.
 */
export const PORTFOLIO: Holding[] = [
  { symbol: 'NVDA', quantity: 18, costBasis: 118.4, sector: 'Semiconductors' },
  { symbol: 'AAPL', quantity: 24, costBasis: 189.2, sector: 'Technology' },
  { symbol: 'MSFT', quantity: 12, costBasis: 402.5, sector: 'Technology' },
  { symbol: 'GOOGL', quantity: 30, costBasis: 158.9, sector: 'Technology' },
  { symbol: 'TSLA', quantity: 9, costBasis: 242.1, sector: 'Consumer' },
  { symbol: 'AMD', quantity: 22, costBasis: 141.7, sector: 'Semiconductors' },
];

/** Rendered as the market backdrop, not part of the portfolio. */
export const MARKET_INDICES = ['^GSPC', '^IXIC', '^DJI'] as const;

/** GitHub account whose repositories become the Projects worlds.
 *  Also backs the "my github" / "my repos" launcher destinations, so setting
 *  this to your own handle points those at you rather than at the placeholder. */
export const GITHUB_USER = 'vercel';

/**
 * Explicit project pins.
 *
 * When set, these repositories are shown in this order instead of the account's
 * most-recently-updated. Use `owner/name`.
 */
export const GITHUB_PINS: string[] = [];

/** ESPN league slugs. Sports data comes from ESPN's public scoreboard API. */
export const SPORTS_LEAGUES = [
  { id: 'eng.1', sport: 'soccer', label: 'PREMIER LEAGUE', short: 'EPL' },
  { id: 'nba', sport: 'basketball', label: 'NBA', short: 'NBA' },
  { id: 'usa.1', sport: 'soccer', label: 'MLS', short: 'MLS' },
] as const;

/** News feeds. RSS and the Hacker News API — both public, both keyless. */
export const NEWS_FEEDS = [
  { id: 'hn', label: 'HACKER NEWS', kind: 'hn' as const, url: '' },
  {
    id: 'ars',
    label: 'ARS TECHNICA',
    kind: 'rss' as const,
    url: 'https://feeds.arstechnica.com/arstechnica/index',
  },
  {
    id: 'bbc-tech',
    label: 'BBC TECHNOLOGY',
    kind: 'rss' as const,
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
  },
];

/**
 * Calendar.
 *
 * Any calendar that publishes an ICS URL works — Google Calendar exposes one
 * under "Secret address in iCal format", as do Apple, Outlook and Fastmail.
 * Set CALENDAR_ICS_URL in .env.local; it is fetched server-side because ICS
 * endpoints do not send CORS headers.
 */
export const CALENDAR_ENABLED_HINT =
  'Set CALENDAR_ICS_URL in .env.local to a published ICS feed.';

/** Fallback coordinates if geolocation is denied. Change to your own city. */
export const DEFAULT_LOCATION = { latitude: 19.076, longitude: 72.877, label: 'Mumbai' };

/** How long each module's data stays fresh, in seconds. */
export const REFRESH_INTERVAL = {
  weather: 900,
  stocks: 60,
  sports: 120,
  news: 600,
  projects: 1800,
  calendar: 900,
  instagram: 1800,
  system: 2,
  music: 0,
  ai: 0,
} as const;
