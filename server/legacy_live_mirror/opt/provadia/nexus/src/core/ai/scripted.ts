/**
 * NEXUS — Scripted moments
 *
 * Lines NEXUS says verbatim, matched locally, with an optional staged visual.
 *
 * A model reply is the right thing almost always. It is the wrong thing when
 * a line has to land word-for-word on a beat — a recorded walkthrough, a
 * demo, a launch — where "roughly that, eventually" is a take you throw away.
 * So a small script can sit beside the model: phrasings that match locally,
 * the exact line to say, when to say it, and what to put on screen while it
 * is said. Anything the script does not claim goes to the model as usual.
 *
 * The script is CONTENT, not code. It lives in `public/local/script.json`,
 * which is git-ignored, and is fetched once at boot; a missing file simply
 * means there are no scripted moments. Nothing about what the lines say is
 * compiled into the application.
 *
 * Both sides of a scripted exchange are written into the model's history, so
 * a follow-up question about a scripted answer is answered in context.
 */

export interface ShowcasePanel {
  /** Small label above the image. */
  title: string;
  /** Path under `public/`, e.g. `/local/panel-1.png`. */
  image: string;
  /** Optional one-line caption beneath the image. */
  caption?: string;
}

/**
 * What is staged on screen for a moment. Every field is optional; a moment
 * with no `show` says its line and leaves whatever is already staged alone.
 *
 * The timeline is expressed in milliseconds from the moment starting, so the
 * visual can be cut against the spoken line (`sayAfter` on the moment).
 */
export interface ShowcaseSpec {
  /** A logo or wordmark, large, at the top centre of the screen. */
  logo?: string;
  /** When the logo appears. Default 200. */
  logoAt?: number;
  /** Small tracking-heavy label above the names (below the logo, if any). */
  caption?: string;
  /** Names that appear one by one across the top of the screen. */
  names?: string[];
  /** When the first name appears. Default 0. */
  namesAt?: number;
  /** Gap between names. Default 520. */
  namesEvery?: number;
  /** Names arrive lit — bright, with a glow — rather than dim. */
  lit?: boolean;
  /** A line the names converge into. */
  resolve?: string;
  /** When they converge. Default: 800 ms after the last name. */
  resolveAt?: number;
  /** Small line beneath the resolved one. */
  tagline?: string;
  /** Panels presented beside the scene. */
  panels?: ShowcasePanel[];
  /** When the panels enter. Default: 900 ms after the names resolve. */
  panelsAt?: number;
  /** How long the stage stays before leaving on its own. Default 45 000. */
  hold?: number;
}

export interface ScriptedMoment {
  id: string;
  /** Regular-expression sources, matched case-insensitively against the utterance. */
  match: string[];
  /** The line, spoken and shown verbatim. */
  say: string;
  /** Delay before speaking, so the line can land on a visual beat. Default 0. */
  sayAfter?: number;
  /** What to stage while the line is said. */
  show?: ShowcaseSpec;
  /** A URL to open, through the same path as "open …" commands. */
  open?: string;
}

/** Where the script lives. Under `public/`, git-ignored, fetched at boot. */
const SCRIPT_URL = '/local/script.json';

interface Compiled {
  moment: ScriptedMoment;
  patterns: RegExp[];
}

let compiled: Compiled[] = [];
let loading: Promise<number> | null = null;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

const isPanel = (v: unknown): v is ShowcasePanel =>
  isRecord(v) && typeof v.title === 'string' && typeof v.image === 'string';

/** Keep only what the schema knows; anything else in the file is ignored. */
export const readShow = (v: unknown): ShowcaseSpec | undefined => {
  if (!isRecord(v)) return undefined;
  const num = (k: string) => (typeof v[k] === 'number' && Number.isFinite(v[k]) ? (v[k] as number) : undefined);
  const str = (k: string) => (typeof v[k] === 'string' && (v[k] as string).trim() ? (v[k] as string) : undefined);
  const names = Array.isArray(v.names)
    ? v.names.filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
    : undefined;
  const panels = Array.isArray(v.panels) ? v.panels.filter(isPanel) : undefined;

  return {
    logo: str('logo'),
    logoAt: num('logoAt'),
    caption: str('caption'),
    names: names?.length ? names : undefined,
    namesAt: num('namesAt'),
    namesEvery: num('namesEvery'),
    lit: v.lit === true,
    resolve: str('resolve'),
    resolveAt: num('resolveAt'),
    tagline: str('tagline'),
    panels: panels?.length ? panels : undefined,
    panelsAt: num('panelsAt'),
    hold: num('hold'),
  };
};

const readMoment = (v: unknown, index: number): Compiled | null => {
  if (!isRecord(v)) return null;
  if (typeof v.say !== 'string' || !v.say.trim()) return null;
  if (!Array.isArray(v.match)) return null;

  const patterns: RegExp[] = [];
  for (const source of v.match) {
    if (typeof source !== 'string' || !source.trim()) continue;
    try {
      patterns.push(new RegExp(source, 'i'));
    } catch {
      console.warn(`[nexus] scripted moment ${index}: invalid pattern ${JSON.stringify(source)}`);
    }
  }
  if (!patterns.length) return null;

  const open = typeof v.open === 'string' && /^https?:\/\//i.test(v.open) ? v.open : undefined;

  return {
    patterns,
    moment: {
      id: typeof v.id === 'string' && v.id ? v.id : `moment-${index}`,
      match: patterns.map((p) => p.source),
      say: v.say.trim(),
      sayAfter: typeof v.sayAfter === 'number' && v.sayAfter > 0 ? v.sayAfter : undefined,
      show: readShow(v.show),
      open,
    },
  };
};

/**
 * Fetch and compile the script. Idempotent; safe to call from several mounts.
 *
 * @returns the number of moments loaded — zero when there is no script, which
 * is the normal case and not an error.
 */
export const loadScriptedMoments = (): Promise<number> => {
  if (loading) return loading;
  if (typeof window === 'undefined') return Promise.resolve(0);

  loading = (async () => {
    try {
      const res = await fetch(SCRIPT_URL, { cache: 'no-store' });
      // A missing file comes back as the 404 page, so check the type as well
      // as the status before trying to parse it.
      if (!res.ok || !/json/i.test(res.headers.get('content-type') ?? '')) return 0;
      const json = (await res.json()) as unknown;
      const list = isRecord(json) && Array.isArray(json.moments) ? json.moments : [];
      compiled = list
        .map((m, i) => readMoment(m, i))
        .filter((m): m is Compiled => m !== null);
      return compiled.length;
    } catch {
      compiled = [];
      return 0;
    }
  })();

  return loading;
};

/** The first moment whose patterns match the utterance, or null. */
export const matchScripted = (text: string): ScriptedMoment | null => {
  const t = text.trim();
  if (!t || !compiled.length) return null;
  for (const entry of compiled) {
    if (entry.patterns.some((p) => p.test(t))) return entry.moment;
  }
  return null;
};

/** How many moments are loaded. For diagnostics. */
export const scriptedCount = () => compiled.length;
