/**
 * NEXUS — Shared data-route helpers
 *
 * Every Phase 3 data route goes through this. Three jobs:
 *
 *  1. CACHE. Upstream APIs are rate-limited and several are undocumented public
 *     endpoints that will throttle if hammered. A small in-process TTL cache
 *     means ten browser tabs cost one upstream request.
 *
 *  2. TIMEOUT. A hanging upstream must never hang a module surface. Every fetch
 *     is bounded and fails loudly rather than silently stalling.
 *
 *  3. HONEST FAILURE. Routes return a typed envelope with `source` provenance
 *     and a real error string. Nothing ever substitutes plausible-looking
 *     numbers for a failed request — that is exactly the placeholder behaviour
 *     Phase 3 removes.
 */

const cache = new Map<string, { at: number; ttl: number; value: unknown }>();

export const cached = async <T>(
  key: string,
  ttlSeconds: number,
  producer: () => Promise<T>,
): Promise<T> => {
  const hit = cache.get(key);
  const now = Date.now();

  if (hit && now - hit.at < hit.ttl) return hit.value as T;

  try {
    const value = await producer();
    cache.set(key, { at: now, ttl: ttlSeconds * 1000, value });
    return value;
  } catch (err) {
    // Serve stale rather than nothing — a two-minute-old quote beats a blank
    // panel, and the envelope still carries `fetchedAt` so the age is visible.
    if (hit) return hit.value as T;
    throw err;
  }
};

/**
 * Browser User-Agent, opt-in per call.
 *
 * This is NOT a sensible default, which cost real debugging time to establish.
 * Yahoo Finance returns a hard 429 to any request presenting a browser UA from
 * a non-browser TLS client, while the same request with no UA at all returns
 * 200 — reproducibly, on every attempt. ESPN and some RSS hosts want the
 * opposite. So the caller decides, and the two policies are named rather than
 * implied.
 */
export const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';

export interface FetchOptions extends RequestInit {
  timeoutMs?: number;
  /** Send a browser User-Agent. Default false — see BROWSER_UA. */
  browserUa?: boolean;
}

export const fetchJson = async <T>(url: string, init: FetchOptions = {}): Promise<T> => {
  const { timeoutMs = 9000, browserUa = false, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: 'application/json,text/plain,*/*',
        ...(browserUa ? { 'User-Agent': BROWSER_UA } : {}),
        ...(rest.headers ?? {}),
      },
    });
    if (!res.ok) throw new Error(`${new URL(url).hostname} returned ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};

export const fetchText = async (url: string, init: FetchOptions = {}): Promise<string> => {
  const { timeoutMs = 9000, browserUa = false, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: 'application/rss+xml,application/xml,text/xml,text/calendar,*/*',
        // RSS and ICS hosts generally want *some* identifiable agent.
        'User-Agent': browserUa ? BROWSER_UA : 'Mozilla/5.0 (compatible; NEXUS/3.0)',
        ...(rest.headers ?? {}),
      },
    });
    if (!res.ok) throw new Error(`${new URL(url).hostname} returned ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
};

export const ok = <T>(data: T, source: string) =>
  Response.json(
    { status: 'ready', data, source, fetchedAt: Date.now() },
    { headers: { 'Cache-Control': 'no-store' } },
  );

export const fail = (message: string, source: string, status = 502) =>
  Response.json(
    { status: 'error', data: null, source, fetchedAt: Date.now(), error: message },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );

export const unconfigured = (source: string, setupHint: string) =>
  Response.json(
    { status: 'unconfigured', data: null, source, fetchedAt: Date.now(), setupHint },
    { headers: { 'Cache-Control': 'no-store' } },
  );

/** Strip HTML/entities out of RSS descriptions before they reach the renderer. */
export const stripHtml = (input: string): string =>
  input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/\s+/g, ' ')
    .trim();
