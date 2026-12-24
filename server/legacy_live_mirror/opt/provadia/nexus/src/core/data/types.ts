/**
 * NEXUS — Module Data Contracts (Phase 3)
 *
 * One payload type per module. These are the shapes the surfaces render and the
 * shapes the assistant reads when you ask "explain this" — so they are written
 * to be *self-describing*: labels, units and provenance travel with the values.
 *
 * `source` and `fetchedAt` are mandatory on every payload. A number on screen
 * that cannot say where it came from is indistinguishable from a placeholder,
 * and Phase 3 exists specifically to remove placeholders.
 */

export type DataStatus = 'idle' | 'loading' | 'ready' | 'error' | 'unconfigured';

export interface DataEnvelope<T> {
  status: DataStatus;
  data: T | null;
  /** Human-readable provenance, shown on the surface. */
  source: string;
  fetchedAt: number;
  error?: string;
  /** Set when the integration needs credentials the user has not supplied. */
  setupHint?: string;
}

/* ------------------------------------------------------------------ */
/* Weather                                                             */
/* ------------------------------------------------------------------ */

export type WeatherKind = 'clear' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm';

export interface WeatherData {
  /** Units the figures are in, as chosen in the setup screen. */
  units: { temperature: 'c' | 'f'; wind: 'km/h' | 'mph' };
  place: string;
  latitude: number;
  longitude: number;
  temperature: number;
  apparent: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  precipitation: number;
  cloudCover: number;
  isDay: boolean;
  code: number;
  kind: WeatherKind;
  description: string;
  /** Next 24 hours */
  hourly: { time: string; temperature: number; precipitationChance: number }[];
  daily: { date: string; min: number; max: number; code: number; kind: WeatherKind }[];
}

/* ------------------------------------------------------------------ */
/* Stocks                                                              */
/* ------------------------------------------------------------------ */

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  currency: string;
  marketState: string;
  /** Intraday or daily closes, oldest first. */
  series: number[];
  dayHigh: number;
  dayLow: number;
}

export interface Position extends Quote {
  quantity: number;
  costBasis: number;
  marketValue: number;
  bookValue: number;
  profit: number;
  profitPercent: number;
  sector: string;
  /** Share of total portfolio value, 0..1 */
  weight: number;
}

export interface StocksData {
  /** Which markets view this is — set in the setup screen. */
  mode: 'portfolio' | 'watchlist' | 'crypto' | 'indices';
  /** Currency of the tracked symbols, when they share one. */
  currency: string;
  positions: Position[];
  indices: Quote[];
  totalValue: number;
  totalCost: number;
  totalProfit: number;
  totalProfitPercent: number;
  dayChange: number;
  dayChangePercent: number;
  sectors: { sector: string; value: number; weight: number }[];
  best: Position | null;
  worst: Position | null;
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export interface Project {
  id: number;
  name: string;
  fullName: string;
  description: string;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  issues: number;
  watchers: number;
  updatedAt: string;
  pushedAt: string;
  topics: string[];
  /** OpenGraph render — a real image of the repository. */
  imageUrl: string;
  ownerAvatar: string;
  /** Weekly commit counts for the last year, when available. */
  activity: number[];
}

export interface ProjectsData {
  owner: string;
  ownerAvatar: string;
  projects: Project[];
  totalStars: number;
  languages: { name: string; count: number }[];
}

/* ------------------------------------------------------------------ */
/* Sports                                                              */
/* ------------------------------------------------------------------ */

export interface Fixture {
  id: string;
  league: string;
  leagueShort: string;
  status: 'pre' | 'in' | 'post';
  statusDetail: string;
  clock: string;
  date: string;
  home: { name: string; short: string; score: string; logo: string; record: string };
  away: { name: string; short: string; score: string; logo: string; record: string };
}

export interface StandingRow {
  rank: number;
  team: string;
  short: string;
  played: number;
  points: number;
  wins: number;
  draws: number;
  losses: number;
  goalDiff: number;
}

export interface SportsData {
  live: Fixture[];
  upcoming: Fixture[];
  recent: Fixture[];
  standings: { league: string; rows: StandingRow[] }[];
}

/* ------------------------------------------------------------------ */
/* News                                                               */
/* ------------------------------------------------------------------ */

export interface Article {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: string;
  points?: number;
  comments?: number;
  /** Filled in lazily by the assistant when a card is opened. */
  aiSummary?: string;
}

export interface NewsData {
  articles: Article[];
  feeds: string[];
}

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  location?: string;
  description?: string;
  /** Minutes from now; negative when already started. */
  minutesAway: number;
}

export interface CalendarData {
  events: CalendarEvent[];
  today: CalendarEvent[];
  next: CalendarEvent | null;
  busyMinutesToday: number;
  freeMinutesToday: number;
}

/* ------------------------------------------------------------------ */
/* Instagram                                                           */
/* ------------------------------------------------------------------ */

export interface InstagramMedia {
  id: string;
  caption: string;
  mediaType: string;
  mediaUrl: string;
  permalink: string;
  timestamp: string;
  likes: number;
  comments: number;
  reach?: number;
  impressions?: number;
  /** Reels only. */
  views?: number;
  shares?: number;
  saved?: number;
}

export interface InstagramData {
  username: string;
  followers: number;
  follows: number;
  mediaCount: number;
  profilePicture: string;
  reach: number;
  impressions: number;
  profileViews: number;
  /** Cumulative follower count per day for the last 30 days.
   *  The API returns daily *deltas*; those are back-accumulated from the
   *  current total so the chart shows an actual trajectory rather than a noisy
   *  bar chart of daily signups. */
  growth: number[];
  /** New followers over the window — the headline growth number. */
  gained30d: number;
  reachSeries: number[];
  engagementRate: number;
  reels: number;
  /** Accounts that engaged, and total interactions, over the period. */
  accountsEngaged: number;
  interactions: number;
  topMedia: InstagramMedia[];
}

/* ------------------------------------------------------------------ */
/* System                                                              */
/* ------------------------------------------------------------------ */

export interface SystemData {
  cpuCores: number;
  /** Estimated 0..1 load from main-thread timing pressure. */
  cpuLoad: number;
  gpu: string;
  gpuVendor: string;
  renderer: 'WebGL 2' | 'WebGL 1' | 'None';
  fps: number;
  frameTime: number;
  drawCalls: number;
  triangles: number;
  /** JS heap, MB. Chromium only. */
  heapUsed: number | null;
  heapLimit: number | null;
  deviceMemory: number | null;
  storageUsed: number | null;
  storageQuota: number | null;
  battery: { level: number; charging: boolean; dischargingTime: number } | null;
  network: { type: string; downlink: number; rtt: number; saveData: boolean } | null;
  online: boolean;
  platform: string;
  /** Seconds since the session started. */
  uptime: number;
  /** Rolling FPS history for the diagnostic chart. */
  fpsHistory: number[];
  cpuHistory: number[];
}

/* ------------------------------------------------------------------ */
/* Music                                                               */
/* ------------------------------------------------------------------ */

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: number;
  /** Set for user-loaded local files. */
  objectUrl?: string;
  generative?: boolean;
}

export interface MusicData {
  tracks: Track[];
  current: Track | null;
  playing: boolean;
  position: number;
  /** 32-bin spectrum, 0..1 — updated per frame outside React. */
  spectrum: Float32Array;
  output: 'SPATIAL' | 'STEREO';
}

/* ------------------------------------------------------------------ */
/* Union                                                               */
/* ------------------------------------------------------------------ */

export interface ModulePayloads {
  weather: WeatherData;
  stocks: StocksData;
  projects: ProjectsData;
  sports: SportsData;
  news: NewsData;
  calendar: CalendarData;
  instagram: InstagramData;
  system: SystemData;
  music: MusicData;
  ai: null;
}
