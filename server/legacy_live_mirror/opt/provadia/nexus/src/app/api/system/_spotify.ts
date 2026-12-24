/**
 * NEXUS — Spotify (server only)
 *
 * Two kinds of access, both optional:
 *
 *  APP KEYS      SPOTIFY_CLIENT_ID + SPOTIFY_CLIENT_SECRET. Client-credentials
 *                search of the catalogue: "play Blinding Lights" becomes an
 *                exact spotify:track: URI. No account involved.
 *
 *  YOUR ACCOUNT  SPOTIFY_REFRESH_TOKEN, written by "Connect Spotify account"
 *                in Setup → Music (authorization-code flow, two scopes:
 *                read and modify playback state). With it NEXUS starts
 *                exactly what was asked for — a playlist, an album, an
 *                artist — on this computer's Spotify through Spotify's own
 *                playback API. Spotify allows that for Premium accounts only;
 *                a Free account falls back to the app-link path.
 *
 * Why the account matters on Windows: the desktop app autoplays a
 * spotify:track: link, but a playlist, album or artist link only opens its
 * page — and the system play key resumes whatever played last, not the page.
 * macOS doesn't need it: Spotify's AppleScript plays any URI directly.
 */

import { hostname } from 'node:os';

import { saveSecrets } from '../_settings';
import { BridgeError } from './_bridge-shared';

export type MusicKind = 'track' | 'artist' | 'album' | 'playlist' | 'any';

export interface SpotifyItem {
  uri: string;
  name: string;
  by: string;
  kind: Exclude<MusicKind, 'any'>;
}

export const SPOTIFY_SCOPES = 'user-read-playback-state user-modify-playback-state';

const ACCOUNTS = 'https://accounts.spotify.com';
const API = 'https://api.spotify.com/v1';

const basic = () => {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  return id && secret ? `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}` : null;
};

const tokenRequest = async (body: Record<string, string>) => {
  const auth = basic();
  if (!auth) throw new BridgeError('Spotify app keys are not set. Add them in Setup → Music.', 400);
  const res = await fetch(`${ACCOUNTS}/api/token`, {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body).toString(),
    signal: AbortSignal.timeout(8000),
  });
  const json = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };
  return { status: res.status, json };
};

/* ------------------------------------------------------------------ */
/* App keys: catalogue search                                          */
/* ------------------------------------------------------------------ */

let appToken: { value: string; until: number } | null = null;

const spotifyAppToken = async (): Promise<string | null> => {
  if (!basic()) return null;
  if (appToken && Date.now() < appToken.until) return appToken.value;
  const { status, json } = await tokenRequest({ grant_type: 'client_credentials' });
  if (status !== 200 || !json.access_token) {
    throw new BridgeError(`Spotify rejected the app keys (${status}). Check them in Setup → Music.`, 401);
  }
  appToken = { value: json.access_token, until: Date.now() + ((json.expires_in ?? 3600) - 60) * 1000 };
  return json.access_token;
};

/** Words that make a request a mood or genre, best answered by a playlist. */
export const MOOD = /\b(playlist|mix|radio|beats|music for|focus|chill|lo-?fi|workout|sleep|study|vibes|hits|relax|party|jazz|piano|ambient)\b/;

/** Search Spotify and pick what was meant. Null when no app keys are configured. */
export const spotifySearch = async (query: string, kind: MusicKind = 'any'): Promise<SpotifyItem | null> => {
  const token = await spotifyAppToken();
  if (!token) return null;
  const types = kind === 'any' ? 'track,artist,playlist,album' : kind;
  const res = await fetch(`${API}/search?q=${encodeURIComponent(query)}&type=${types}&limit=5`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new BridgeError(`Spotify search failed (${res.status}).`, 502);
  type Item = { uri: string; name: string; artists?: { name: string }[]; owner?: { display_name?: string } } | null;
  const j = (await res.json()) as Record<string, { items?: Item[] }>;
  const list = (k: string) => (j[`${k}s`]?.items ?? []).filter((x): x is NonNullable<Item> => !!x && !!x.uri);
  const pick = (k: Exclude<MusicKind, 'any'>, it: NonNullable<Item>): SpotifyItem => ({
    uri: it.uri,
    name: it.name,
    by: it.artists?.map((a) => a.name).join(', ') || it.owner?.display_name || '',
    kind: k,
  });

  if (kind !== 'any') {
    const first = list(kind)[0];
    return first ? pick(kind, first) : null;
  }
  const q = query.trim().toLowerCase();
  // Exactly an artist's name → play that artist.
  const artist = list('artist').find((a) => a.name.toLowerCase() === q);
  if (artist) return pick('artist', artist);
  // Moods and genres read as playlists: "lo-fi beats", "focus music", "chill mix".
  if (MOOD.test(q)) {
    const pl = list('playlist')[0];
    if (pl) return pick('playlist', pl);
  }
  const track = list('track')[0];
  if (track) return pick('track', track);
  const pl = list('playlist')[0];
  if (pl) return pick('playlist', pl);
  const al = list('album')[0];
  return al ? pick('album', al) : null;
};

/** The artist's most popular track — what "play <artist>" can start without an account. */
export const spotifyTopTrack = async (artist: string): Promise<SpotifyItem | null> =>
  spotifySearch(`artist:"${artist.replace(/"/g, '')}"`, 'track');

export const describeItem = (it: SpotifyItem) =>
  it.kind === 'artist' ? it.name : it.kind === 'playlist' ? `the playlist ${it.name}` : `${it.name}${it.by ? ` by ${it.by}` : ''}`;

/* ------------------------------------------------------------------ */
/* Your account: playback                                              */
/* ------------------------------------------------------------------ */

let userToken: { value: string; until: number } | null = null;

export const spotifyAccountConnected = () => !!process.env.SPOTIFY_REFRESH_TOKEN && !!basic();

/** The authorize URL for "Connect Spotify account". */
export const spotifyAuthorizeUrl = (redirectUri: string, state: string) => {
  const id = process.env.SPOTIFY_CLIENT_ID;
  if (!id) throw new BridgeError('Add your Spotify app keys first (Setup → Music).', 400);
  const q = new URLSearchParams({
    response_type: 'code',
    client_id: id,
    scope: SPOTIFY_SCOPES,
    redirect_uri: redirectUri,
    state,
    show_dialog: 'true',
  });
  return `${ACCOUNTS}/authorize?${q.toString()}`;
};

/** Finish "Connect Spotify account": trade the code for a refresh token and keep it in .env.local. */
export const spotifyConnect = async (code: string, redirectUri: string): Promise<void> => {
  const { status, json } = await tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: redirectUri });
  if (status !== 200 || !json.refresh_token) {
    throw new BridgeError(json.error_description || json.error || `Spotify refused the connection (${status}).`, 400);
  }
  await saveSecrets({ SPOTIFY_REFRESH_TOKEN: json.refresh_token });
  userToken = json.access_token ? { value: json.access_token, until: Date.now() + ((json.expires_in ?? 3600) - 60) * 1000 } : null;
};

export const spotifyDisconnect = async () => {
  userToken = null;
  await saveSecrets({ SPOTIFY_REFRESH_TOKEN: '' });
};

const spotifyUserToken = async (): Promise<string | null> => {
  const refresh = process.env.SPOTIFY_REFRESH_TOKEN;
  if (!refresh || !basic()) return null;
  if (userToken && Date.now() < userToken.until) return userToken.value;
  const { status, json } = await tokenRequest({ grant_type: 'refresh_token', refresh_token: refresh });
  if (status !== 200 || !json.access_token) {
    // Revoked or expired: forget it, so the next request uses the app-link path.
    if (json.error === 'invalid_grant') await spotifyDisconnect().catch(() => undefined);
    return null;
  }
  // Spotify may rotate the refresh token.
  if (json.refresh_token && json.refresh_token !== refresh) await saveSecrets({ SPOTIFY_REFRESH_TOKEN: json.refresh_token });
  userToken = { value: json.access_token, until: Date.now() + ((json.expires_in ?? 3600) - 60) * 1000 };
  return json.access_token;
};

interface Device {
  id: string;
  name: string;
  type: string;
  is_active: boolean;
  is_restricted: boolean;
}

/**
 * A call on the user's behalf. A 401 means the cached access token is no
 * longer good (revoked, or expired early): refresh once and retry — and if the
 * refresh itself is refused, the account is forgotten (see spotifyUserToken).
 */
const userFetch = async (path: string, init: RequestInit = {}): Promise<Response | null> => {
  for (let attempt = 0; attempt < 2; attempt++) {
    const token = await spotifyUserToken().catch(() => null);
    if (!token) return null;
    const res = await fetch(`${API}${path}`, {
      ...init,
      headers: { ...(init.headers as Record<string, string>), Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status !== 401) return res;
    userToken = null;
  }
  return null;
};

const devices = async (): Promise<Device[] | null> => {
  const res = await userFetch('/me/player/devices');
  if (!res) return null;
  if (!res.ok) return [];
  return ((await res.json()) as { devices?: Device[] }).devices?.filter((d) => d.id && !d.is_restricted) ?? [];
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/\.local$/, '')
    .replace(/[^a-z0-9]/g, '');

/** The device that is this computer's Spotify — Spotify names it after the computer. */
const thisComputer = (list: Device[]): Device | undefined => {
  const me = norm(hostname());
  return list.find((d) => {
    if (d.type.toLowerCase() !== 'computer') return false;
    const n = norm(d.name);
    return !!n && (n === me || n.includes(me) || me.includes(n));
  });
};

export type ConnectPlay =
  | { state: 'played'; device: string }
  | { state: 'unavailable' } // no account connected, or the token was refused
  | { state: 'premium' } // Free account: Spotify only lets Premium start playback
  | { state: 'no-device' };

/**
 * Start exactly this item through Spotify's playback API, on this computer
 * when Spotify is installed here — even if a phone is the account's active
 * device. If this computer's Spotify isn't running, it is started and given a
 * few seconds to appear.
 */
export const spotifyConnectPlay = async (
  item: SpotifyItem,
  local: { installed: boolean; running: boolean; start: () => Promise<void> },
): Promise<ConnectPlay> => {
  const first = await devices();
  if (!first) return { state: 'unavailable' };
  let list = first;
  let device = thisComputer(list);
  const computers = () => list.filter((d) => d.type.toLowerCase() === 'computer');

  // Running here but renamed: one computer on the account is this one.
  if (!device && local.running && computers().length === 1) device = computers()[0];

  if (!device && local.installed && !local.running) {
    await local.start();
    for (let i = 0; i < 16 && !device; i++) {
      await new Promise((r) => setTimeout(r, 750));
      list = (await devices()) ?? list;
      device = thisComputer(list) ?? (computers().length === 1 ? computers()[0] : undefined);
    }
  }
  device ??= list.find((d) => d.is_active) ?? computers()[0] ?? list[0];
  if (!device) return { state: 'no-device' };

  const body = item.kind === 'track' ? { uris: [item.uri] } : { context_uri: item.uri };
  const res = await userFetch(`/me/player/play?device_id=${encodeURIComponent(device.id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res) return { state: 'unavailable' };
  if (res.status === 204 || res.status === 202 || res.ok) return { state: 'played', device: device.name };
  const err = (await res.json().catch(() => ({}))) as { error?: { reason?: string; message?: string } };
  if (res.status === 403 && /premium/i.test(`${err.error?.reason} ${err.error?.message}`)) return { state: 'premium' };
  if (res.status === 404) return { state: 'no-device' };
  return { state: 'unavailable' };
};
