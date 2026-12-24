/**
 * NEXUS — Local knowledge
 *
 * Reference material NEXUS can answer from, supplied by the operator.
 *
 * The model knows the world up to its training date and, with grounding, the
 * web. It does not know the things that matter most to whoever is running
 * NEXUS: their product, their company, the page they want it to speak about
 * with authority. This lets those be handed to it — as CONTENT, not code.
 *
 * `public/local/knowledge.json` (git-ignored, fetched once at boot) holds
 * topics: phrasings that match, a summary, facts, and what to stage. When an
 * utterance matches a topic, its material is attached to that turn's context
 * as authoritative reference — and stays attached for the next few turns, so
 * "what does it cost?" after "tell me about X" still has X in front of it —
 * and its stage (a logo at the top, panels beside the scene) goes up.
 * Nothing about the material is compiled into the application or committed
 * to the repository.
 */

import type { ShowcasePanel, ShowcaseSpec } from './scripted';

export interface KnowledgeTopic {
  id: string;
  name: string;
  /** Regular-expression sources, matched case-insensitively. */
  match: string[];
  /** One paragraph the model can quote from. */
  summary: string;
  /** Short, individually true statements. */
  facts: string[];
  /** Where to send people. */
  links?: Record<string, string>;
  /** A logo or wordmark shown large at the top while the topic is up. */
  logo?: string;
  /** Images to stage beside the scene when the topic comes up. */
  panels?: ShowcasePanel[];
  /** A caption above the staged panels (below the logo, if any). */
  caption?: string;
}

const KNOWLEDGE_URL = '/local/knowledge.json';
/** How many turns a matched topic stays in the context after its match. */
const STICKY_TURNS = 3;
/** How long a topic's stage stays up. */
const STAGE_HOLD_MS = 60_000;

interface Compiled {
  topic: KnowledgeTopic;
  patterns: RegExp[];
}

let compiled: Compiled[] = [];
let loading: Promise<number> | null = null;
/** Topics recently raised, with how many more turns they stay attached. */
const active = new Map<string, { topic: KnowledgeTopic; turns: number }>();

const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string' && s.trim().length > 0) : [];

const readTopic = (v: unknown, index: number): Compiled | null => {
  if (!isRecord(v)) return null;
  if (typeof v.summary !== 'string' || !v.summary.trim()) return null;

  const patterns: RegExp[] = [];
  for (const source of strings(v.match)) {
    try {
      patterns.push(new RegExp(source, 'i'));
    } catch {
      console.warn(`[nexus] knowledge topic ${index}: invalid pattern ${JSON.stringify(source)}`);
    }
  }
  if (!patterns.length) return null;

  const links: Record<string, string> = {};
  if (isRecord(v.links)) {
    for (const [k, u] of Object.entries(v.links)) if (typeof u === 'string') links[k] = u;
  }
  const panels = Array.isArray(v.panels)
    ? v.panels.filter(
        (p): p is ShowcasePanel => isRecord(p) && typeof p.title === 'string' && typeof p.image === 'string',
      )
    : [];

  return {
    patterns,
    topic: {
      id: typeof v.id === 'string' && v.id ? v.id : `topic-${index}`,
      name: typeof v.name === 'string' && v.name ? v.name : `Topic ${index + 1}`,
      match: patterns.map((p) => p.source),
      summary: v.summary.trim(),
      facts: strings(v.facts),
      links: Object.keys(links).length ? links : undefined,
      logo: typeof v.logo === 'string' && v.logo.trim() ? v.logo : undefined,
      panels: panels.length ? panels : undefined,
      caption: typeof v.caption === 'string' ? v.caption : undefined,
    },
  };
};

/** Fetch and compile. Idempotent. Zero topics is the normal case. */
export const loadKnowledge = (): Promise<number> => {
  if (loading) return loading;
  if (typeof window === 'undefined') return Promise.resolve(0);

  loading = (async () => {
    try {
      const res = await fetch(KNOWLEDGE_URL, { cache: 'no-store' });
      if (!res.ok || !/json/i.test(res.headers.get('content-type') ?? '')) return 0;
      const json = (await res.json()) as unknown;
      const list = isRecord(json) && Array.isArray(json.topics) ? json.topics : [];
      compiled = list.map((t, i) => readTopic(t, i)).filter((t): t is Compiled => t !== null);
      return compiled.length;
    } catch {
      compiled = [];
      return 0;
    }
  })();

  return loading;
};

/**
 * Note an utterance. Returns the topics it raised — newly matched ones, which
 * the caller may want to stage — and refreshes their stickiness. Topics raised
 * in earlier turns count down and drop out.
 */
export const noteUtterance = (text: string): KnowledgeTopic[] => {
  const t = text.trim();
  const raised: KnowledgeTopic[] = [];

  for (const [id, entry] of active) {
    entry.turns -= 1;
    if (entry.turns <= 0) active.delete(id);
  }

  if (t) {
    for (const entry of compiled) {
      if (!entry.patterns.some((p) => p.test(t))) continue;
      const fresh = !active.has(entry.topic.id);
      active.set(entry.topic.id, { topic: entry.topic, turns: STICKY_TURNS });
      if (fresh) raised.push(entry.topic);
    }
  }
  return raised;
};

/** What a topic puts on screen, or undefined if it has nothing to show. */
export const stageFor = (topic: KnowledgeTopic): ShowcaseSpec | undefined => {
  if (!topic.logo && !topic.panels?.length) return undefined;
  return {
    logo: topic.logo,
    logoAt: 150,
    caption: topic.caption ?? topic.name.toUpperCase(),
    panels: topic.panels,
    panelsAt: 500,
    hold: STAGE_HOLD_MS,
  };
};

/** The reference block for the current turn, or undefined when nothing is raised. */
export const knowledgeBlock = (): string | undefined => {
  if (!active.size) return undefined;
  const parts: string[] = [];
  for (const { topic } of active.values()) {
    const lines = [`### ${topic.name}`, topic.summary];
    if (topic.facts.length) lines.push(...topic.facts.map((f) => `- ${f}`));
    if (topic.links) {
      lines.push(...Object.entries(topic.links).map(([k, u]) => `- ${k}: ${u}`));
    }
    parts.push(lines.join('\n'));
  }
  return parts.join('\n\n');
};

/** Drop everything raised — a new conversation. */
export const clearKnowledge = () => active.clear();

/** How many topics are loaded. For diagnostics. */
export const knowledgeCount = () => compiled.length;
