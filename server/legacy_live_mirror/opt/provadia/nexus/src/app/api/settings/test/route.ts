/**
 * POST /api/settings/test — "does this actually work?"
 *
 * Every section of the setup screen has a Test button, and this answers it by
 * making the same kind of request the module will make, with either the value
 * the person has just typed (not yet saved) or the stored one. It returns a
 * sentence a person can act on, never a stack trace — and it never echoes a
 * secret back.
 *
 *   gemini     list models with the key
 *   calendar   fetch the ICS feed and count its events
 *   instagram  read the profile the token authorises
 *   github     look up the user (and the token, if one is given)
 *   symbols    resolve ticker symbols to names and prices
 *   location   search for a city by name
 *   feed       fetch an RSS/Atom feed and count its items
 */

import { assertLocalRequest, LocalOnlyError } from '../../_local';
import { fetchJson, fetchText } from '../../data/_lib';

import { probeOllama } from '../../chat/_ollama';
import { probeChat } from '../../chat/_openai';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Kind = 'gemini' | 'calendar' | 'instagram' | 'github' | 'symbols' | 'location' | 'feed' | 'local' | 'openjarvis' | 'spotify';

interface Body {
  kind?: Kind;
  /** The value to test. Omitted: test what is stored. */
  value?: string;
  /** Secondary value — Instagram user id, GitHub token. */
  extra?: string;
  /** For `symbols`. */
  symbols?: string[];
}

type Result = { ok: boolean; message: string; detail?: unknown };

const reason = (err: unknown) => {
  const m = (err as Error)?.message ?? String(err);
  if (/aborted|timeout/i.test(m)) return 'The service did not answer in time — check your connection and try again.';
  return m;
};

const tests: Record<Kind, (b: Body) => Promise<Result>> = {
  async gemini(b) {
    const key = (b.value || process.env.GEMINI_API_KEY || '').trim();
    if (!key) return { ok: false, message: 'No key entered yet.' };
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=50', {
      headers: { 'x-goog-api-key': key },
      signal: AbortSignal.timeout(9000),
    });
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      return { ok: false, message: 'Google rejected this key. Copy it again from AI Studio — it starts with "AIza".' };
    }
    if (!res.ok) return { ok: false, message: `Google answered ${res.status}. Try again in a moment.` };
    const json = (await res.json()) as { models?: { name: string }[] };
    const n = json.models?.length ?? 0;
    return { ok: true, message: `Key works — ${n}+ models available. NEXUS can think and speak.` };
  },

  async calendar(b) {
    const raw = (b.value || process.env.CALENDAR_ICS_URL || '').trim();
    if (!raw) return { ok: false, message: 'No calendar address entered yet.' };
    const url = raw.replace(/^webcal:\/\//i, 'https://');
    const text = await fetchText(url, { timeoutMs: 10000, browserUa: true });
    if (!/BEGIN:VCALENDAR/i.test(text)) {
      return { ok: false, message: 'That address answered, but not with a calendar. Use the "iCal format" link, not the page link.' };
    }
    const events = (text.match(/BEGIN:VEVENT/gi) ?? []).length;
    const name = /X-WR-CALNAME:(.+)/i.exec(text)?.[1]?.trim();
    return { ok: true, message: `Calendar${name ? ` "${name}"` : ''} found with ${events} events.` };
  },

  async instagram(b) {
    const token = (b.value || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
    if (!token) return { ok: false, message: 'No token entered yet.' };
    const ig = token.startsWith('IG');
    const userId = (b.extra || process.env.INSTAGRAM_USER_ID || '').trim();
    if (!ig && !userId) {
      return { ok: false, message: 'A Facebook token (EAA…) also needs the numeric Instagram account id.' };
    }
    const api = ig ? 'https://graph.instagram.com/v21.0' : 'https://graph.facebook.com/v21.0';
    const node = ig ? 'me' : userId;
    try {
      const p = await fetchJson<{ username?: string; followers_count?: number }>(
        `${api}/${node}?fields=username,followers_count&access_token=${encodeURIComponent(token)}`,
        { timeoutMs: 9000 },
      );
      return {
        ok: true,
        message: `Connected as @${p.username ?? 'unknown'}${p.followers_count !== undefined ? ` · ${p.followers_count} followers` : ''}.`,
      };
    } catch (err) {
      return {
        ok: false,
        message: /400|401|190/.test(reason(err))
          ? 'Instagram rejected this token — it may have expired (they last 60 days). Generate a new one.'
          : reason(err),
      };
    }
  },

  async github(b) {
    const user = (b.value || '').trim();
    const token = (b.extra || process.env.GITHUB_TOKEN || '').trim();
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (token) {
      const res = await fetch('https://api.github.com/user', { headers, signal: AbortSignal.timeout(8000) });
      if (res.status === 401) return { ok: false, message: 'GitHub rejected the token.' };
    }
    if (!user) return { ok: true, message: token ? 'Token accepted.' : 'Enter a username to test.' };
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 404) return { ok: false, message: `No GitHub account named "${user}".` };
    if (!res.ok) return { ok: false, message: `GitHub answered ${res.status}.` };
    const u = (await res.json()) as { public_repos?: number; name?: string };
    return { ok: true, message: `Found ${u.name || user} — ${u.public_repos ?? 0} public repositories.` };
  },

  async symbols(b) {
    const list = (b.symbols ?? []).slice(0, 12).map((s) => String(s).trim().toUpperCase()).filter(Boolean);
    if (!list.length) return { ok: false, message: 'No symbols to check.' };
    const results = await Promise.all(
      list.map(async (symbol) => {
        try {
          const j = await fetchJson<{
            chart: { result?: { meta: { shortName?: string; longName?: string; regularMarketPrice?: number; currency?: string } }[] };
          }>(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`, {
            timeoutMs: 8000,
          });
          const meta = j.chart?.result?.[0]?.meta;
          if (!meta || typeof meta.regularMarketPrice !== 'number') return { symbol, found: false };
          return {
            symbol,
            found: true,
            name: meta.shortName || meta.longName || symbol,
            price: meta.regularMarketPrice,
            currency: meta.currency ?? 'USD',
          };
        } catch {
          return { symbol, found: false };
        }
      }),
    );
    const missing = results.filter((r) => !r.found).map((r) => r.symbol);
    return {
      ok: missing.length === 0,
      message: missing.length
        ? `Not found: ${missing.join(', ')}. Check the spelling, or add the exchange suffix (.NS for NSE, .L for London).`
        : `All ${results.length} symbols found.`,
      detail: results,
    };
  },

  async location(b) {
    const q = (b.value || '').trim();
    if (q.length < 2) return { ok: false, message: 'Type at least two letters of a city.' };
    const j = await fetchJson<{
      results?: { name: string; admin1?: string; country?: string; latitude: number; longitude: number }[];
    }>(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en`, {
      timeoutMs: 8000,
    });
    const results = (j.results ?? []).map((r) => ({
      label: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
      short: r.name,
      latitude: r.latitude,
      longitude: r.longitude,
    }));
    return results.length
      ? { ok: true, message: `${results.length} places found.`, detail: results }
      : { ok: false, message: `No place called "${q}".` };
  },

  /** An Ollama server: is it up, and which models does it have? */
  async local(b) {
    const base = (b.value || 'http://127.0.0.1:11434').trim().replace(/\/+$/, '');
    let models: string[];
    try {
      const j = await fetchJson<{ models?: { name: string; size?: number }[] }>(`${base}/api/tags`, { timeoutMs: 4000 });
      models = (j.models ?? []).map((m) => m.name);
    } catch {
      return { ok: false, message: `Nothing answered at ${base}. Install Ollama from ollama.com and start it.` };
    }
    if (!models.length) {
      return { ok: false, message: 'Ollama is running but has no models. Run: ollama pull qwen2.5:7b', detail: { models } };
    }
    const want = (b.extra || '').trim();
    const match = !want ? models[0] : models.find((m) => m === want || m === `${want}:latest` || m.split(':')[0] === want);
    if (!match) {
      return { ok: false, message: `Ollama is running, but "${want}" isn't pulled. Run: ollama pull ${want} — or pick one of: ${models.slice(0, 5).join(', ')}.`, detail: { models } };
    }
    // A real request through the same API and context window NEXUS will use —
    // it proves the model loads and answers, and leaves it loaded and warm.
    const probe = await probeOllama(base, match);
    if (!probe.ok) return { ok: false, message: `Ollama has ${match}, but it didn't answer: ${probe.error}`, detail: { models } };
    return {
      ok: true,
      message: `${match} answered in ${(probe.ms / 1000).toFixed(1)} s (${models.length} model${models.length > 1 ? 's' : ''} in Ollama).`,
      detail: { models },
    };
  },

  /** An OpenJarvis server (`jarvis serve`). */
  async openjarvis(b) {
    const base = (b.value || 'http://127.0.0.1:8000').trim().replace(/\/+$/, '');
    try {
      await fetchJson(`${base}/health`, { timeoutMs: 4000 });
    } catch {
      return { ok: false, message: `No OpenJarvis server at ${base}. Start it with: jarvis serve` };
    }
    const j = await fetchJson<{ data?: { id: string }[] }>(`${base}/v1/models`, { timeoutMs: 4000 }).catch(() => ({ data: [] as { id: string }[] }));
    const models = (j.data ?? []).map((m) => m.id);
    const probe = await probeChat(base, (b.extra || '').trim());
    if (!probe.ok) return { ok: false, message: `OpenJarvis is running but didn't answer a chat request: ${probe.error}`, detail: { models } };
    return {
      ok: true,
      message: `OpenJarvis answered in ${(probe.ms / 1000).toFixed(1)} s using ${probe.model || 'its default model'}${models.length > 1 ? ` (also has: ${models.filter((m) => m !== probe.model).slice(0, 4).join(', ')})` : ''}.`,
      detail: { models },
    };
  },

  /** Spotify app keys: can they get a token and search? */
  async spotify(b) {
    const id = (b.value || process.env.SPOTIFY_CLIENT_ID || '').trim();
    const secret = (b.extra || process.env.SPOTIFY_CLIENT_SECRET || '').trim();
    if (!id || !secret) return { ok: false, message: 'Both the Client ID and the Client Secret are needed.' };
    const tok = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
      signal: AbortSignal.timeout(8000),
    });
    if (!tok.ok) return { ok: false, message: 'Spotify rejected these keys. Copy both again from your app in the Spotify developer dashboard.' };
    const { access_token } = (await tok.json()) as { access_token: string };
    const s = await fetch('https://api.spotify.com/v1/search?q=Blinding%20Lights&type=track&limit=1', {
      headers: { Authorization: `Bearer ${access_token}` },
      signal: AbortSignal.timeout(8000),
    });
    const j = (await s.json().catch(() => ({}))) as { tracks?: { items?: { name: string; artists: { name: string }[] }[] } };
    const t = j.tracks?.items?.[0];
    return t
      ? { ok: true, message: `Keys work — found "${t.name}" by ${t.artists[0]?.name}. Say "play Blinding Lights".` }
      : { ok: false, message: 'The keys work, but search returned nothing — try again in a minute.' };
  },

  async feed(b) {
    const url = (b.value || '').trim();
    if (!/^https?:\/\//i.test(url)) return { ok: false, message: 'A feed address starts with https://' };
    const xml = await fetchText(url, { timeoutMs: 9000 });
    const items = (xml.match(/<(item|entry)\b/gi) ?? []).length;
    if (!items) return { ok: false, message: 'That address answered, but it is not an RSS or Atom feed.' };
    const title = /<title\b[^>]*>(?:<!\[CDATA\[)?([^<\]]+)/i.exec(xml)?.[1]?.trim();
    return { ok: true, message: `${title ? `"${title}" — ` : ''}${items} stories.`, detail: { title: title ?? '' } };
  },
};

export async function POST(request: Request) {
  try {
    assertLocalRequest(request, 'The settings API');
    const body = (await request.json().catch(() => ({}))) as Body;
    const test = body.kind ? tests[body.kind] : undefined;
    if (!test) return Response.json({ ok: false, message: 'Unknown test.' }, { status: 400 });
    return Response.json(await test(body));
  } catch (err) {
    const status = err instanceof LocalOnlyError ? err.status : 200;
    return Response.json({ ok: false, message: reason(err) }, { status });
  }
}
