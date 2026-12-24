/**
 * NEXUS — Module Registry
 *
 * Identity and presentation only: name, index, glyph, accent, orbit order.
 *
 * IMPORTANT (Phase 3): `stats` and `series` here are NOT data. They are the
 * skeleton a card renders for the fraction of a second before its live feed
 * resolves, and they are replaced wholesale by `deriveFace()` the moment real
 * values arrive. Nothing in the running system displays them once a feed is
 * connected — see `src/core/data/derive.ts`.
 */

export type ModuleId =
  | 'instagram'
  | 'stocks'
  | 'projects'
  | 'sports'
  | 'calendar'
  | 'weather'
  | 'ai'
  | 'news'
  | 'music'
  | 'system';

/** Glyph primitives drawn procedurally in-scene — no icon fonts, no sprites. */
export type GlyphId =
  | 'aperture'
  | 'candles'
  | 'stack'
  | 'trajectory'
  | 'grid'
  | 'precipitation'
  | 'core'
  | 'signal'
  | 'waveform'
  | 'reactor';

export interface ModuleStat {
  label: string;
  value: string;
  /** Renders in the warning colour. Use sparingly — this is a real signal. */
  warn?: boolean;
}

export interface ModuleDefinition {
  id: ModuleId;
  /** Short display name on the card face */
  label: string;
  /** Teenage-Engineering-style hardware index */
  index: string;
  /** One-line description shown on expand */
  descriptor: string;
  glyph: GlyphId;
  /** Sub-hue applied to the card's holographic accents (kept in the blue/cyan band) */
  /** Signature colour.
   *  These deliberately span violet → blue → cyan rather than clustering on one
   *  hue. Ten near-identical blues make the carousel read as a single gradient
   *  and give the eye nothing to navigate by; a spread lets you recognise a
   *  module from its colour alone, in peripheral vision, mid-rotation. */
  accent: string;
  /** Pre-fetch skeleton only. Replaced by the live feed via deriveFace(). */
  stats: ModuleStat[];
  /** Pre-fetch skeleton only. Replaced by the live series. */
  series: number[];
  /** Retained for ordering/eligibility; no longer gates data. */
  phase: 1 | 2 | 3;
  status: 'ONLINE' | 'STANDBY' | 'LOCKED';
}

const series = (seed: number, n = 24): number[] => {
  const out: number[] = [];
  let v = 0.5;
  for (let i = 0; i < n; i++) {
    // Deterministic pseudo-random walk so SSR and client agree.
    const r = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    v += ((r - Math.floor(r)) - 0.5) * 0.34;
    v = Math.max(0.06, Math.min(0.94, v));
    out.push(v);
  }
  return out;
};

export const MODULES: ModuleDefinition[] = [
  {
    id: 'instagram',
    label: 'SOCIAL',
    index: 'M-01',
    descriptor: 'Aggregated social graph and media stream',
    glyph: 'aperture',
    accent: '#9d8cff',
    stats: [
      { label: 'FEED', value: '248' },
      { label: 'REACH', value: '12.4K' },
    ],
    series: series(1),
    phase: 2,
    status: 'STANDBY',
  },
  {
    id: 'stocks',
    label: 'MARKETS',
    index: 'M-02',
    descriptor: 'Realtime equities, futures and volatility surface',
    glyph: 'candles',
    accent: '#5aa9ff',
    stats: [
      { label: 'IDX', value: '+1.24%' },
      { label: 'VOL', value: 'HIGH', warn: true },
    ],
    series: series(2),
    phase: 2,
    status: 'STANDBY',
  },
  {
    id: 'projects',
    label: 'PROJECTS',
    index: 'M-03',
    descriptor: 'Active workstreams, dependencies and velocity',
    glyph: 'stack',
    accent: '#6fb4ff',
    stats: [
      { label: 'ACTIVE', value: '07' },
      { label: 'BLOCKED', value: '01', warn: true },
    ],
    series: series(3),
    phase: 2,
    status: 'STANDBY',
  },
  {
    id: 'sports',
    label: 'SPORTS',
    index: 'M-04',
    descriptor: 'Live fixtures, standings and performance vectors',
    glyph: 'trajectory',
    accent: '#4fd6e8',
    stats: [
      { label: 'LIVE', value: '03' },
      { label: 'NEXT', value: '19:45' },
    ],
    series: series(4),
    phase: 3,
    status: 'STANDBY',
  },
  {
    id: 'calendar',
    label: 'CALENDAR',
    index: 'M-05',
    descriptor: 'Temporal scheduling and availability mesh',
    glyph: 'grid',
    accent: '#a3b4ff',
    stats: [
      { label: 'TODAY', value: '04' },
      { label: 'FREE', value: '2H 10M' },
    ],
    series: series(5),
    phase: 2,
    status: 'STANDBY',
  },
  {
    id: 'weather',
    label: 'WEATHER',
    index: 'M-06',
    descriptor: 'Atmospheric conditions and predictive modelling',
    glyph: 'precipitation',
    accent: '#63d4ee',
    stats: [
      { label: 'TEMP', value: '18°' },
      { label: 'WIND', value: '12KT' },
    ],
    series: series(6),
    phase: 2,
    status: 'STANDBY',
  },
  {
    id: 'ai',
    label: 'COGNITION',
    index: 'M-07',
    descriptor: 'Reasoning core — reserved for Phase 3 activation',
    glyph: 'core',
    accent: '#c9b6ff',
    stats: [
      { label: 'MODEL', value: 'OFFLINE' },
      { label: 'CTX', value: '—' },
    ],
    series: series(7),
    phase: 3,
    status: 'LOCKED',
  },
  {
    id: 'news',
    label: 'INTEL',
    index: 'M-08',
    descriptor: 'Global signal aggregation and relevance ranking',
    glyph: 'signal',
    accent: '#6aaeff',
    stats: [
      { label: 'FEEDS', value: '32' },
      { label: 'PRIORITY', value: '05' },
    ],
    series: series(8),
    phase: 2,
    status: 'STANDBY',
  },
  {
    id: 'music',
    label: 'AUDIO',
    index: 'M-09',
    descriptor: 'Spatial audio playback and library synthesis',
    glyph: 'waveform',
    accent: '#7fdcea',
    stats: [
      { label: 'TRACKS', value: '1.2K' },
      { label: 'OUT', value: 'SPATIAL' },
    ],
    series: series(9),
    phase: 2,
    status: 'STANDBY',
  },
  {
    id: 'system',
    label: 'SYSTEM',
    index: 'M-10',
    descriptor: 'Runtime diagnostics, quality tiers and device I/O',
    glyph: 'reactor',
    accent: '#c3d9ff',
    stats: [
      { label: 'CORE', value: 'NOMINAL' },
      { label: 'UPTIME', value: 'LIVE' },
    ],
    series: series(10),
    phase: 1,
    status: 'ONLINE',
  },
];

export const MODULE_COUNT = MODULES.length;

export const getModule = (id: ModuleId): ModuleDefinition =>
  MODULES.find((m) => m.id === id) ?? MODULES[0];
