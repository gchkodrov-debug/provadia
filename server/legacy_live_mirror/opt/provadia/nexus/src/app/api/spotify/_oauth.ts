/**
 * "Connect Spotify account" — the shared pieces of the two routes.
 *
 * The OAuth `state` is signed rather than stored: Next.js bundles each route
 * separately, so the login and callback routes share no memory. The state is
 * `<time>.<nonce>.<HMAC-SHA256 of both, keyed by the app secret>` and is
 * accepted for ten minutes.
 *
 * Spotify accepts loopback redirect URIs only as an IP literal — never
 * "localhost" — so the callback is always http://127.0.0.1:<port>/….
 */

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

import { isLoopbackHost } from '../_local';

const STATE_TTL_MS = 10 * 60_000;

const sign = (payload: string) =>
  createHmac('sha256', `nexus-spotify:${process.env.SPOTIFY_CLIENT_SECRET ?? ''}`).update(payload).digest('base64url');

export const makeState = () => {
  const payload = `${Date.now()}.${randomBytes(12).toString('base64url')}`;
  return `${payload}.${sign(payload)}`;
};

export const checkState = (state: string | null): boolean => {
  if (!state) return false;
  const parts = state.split('.');
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const want = Buffer.from(sign(payload));
  const got = Buffer.from(parts[2]);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return false;
  const age = Date.now() - Number(parts[0]);
  return Number.isFinite(age) && age >= 0 && age < STATE_TTL_MS;
};

/** The redirect URI for this server — what must be registered in the Spotify app. */
export const redirectUriFor = (host: string | null): string | null => {
  if (!isLoopbackHost(host)) return null;
  const port = /:(\d+)$/.exec(host ?? '')?.[1];
  return `http://127.0.0.1${port ? `:${port}` : ''}/api/spotify/callback`;
};

/** A small page for the popup: tells the setup screen, then closes. */
export const resultPage = (ok: boolean, message: string) => {
  const esc = message.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  return new Response(
    `<!doctype html><meta charset="utf-8"><title>NEXUS · Spotify</title>
<body style="margin:0;display:grid;place-items:center;height:100vh;background:#05060f;color:#e8ecff;font:16px system-ui,sans-serif">
<div style="max-width:420px;text-align:center;padding:24px">
<div style="letter-spacing:.3em;font-size:11px;color:${ok ? '#1ed760' : '#ff8a7a'}">${ok ? 'SPOTIFY CONNECTED' : 'NOT CONNECTED'}</div>
<p style="line-height:1.5">${esc}</p><p style="color:#8a90b0;font-size:13px">You can close this window.</p></div>
<script>try{window.opener&&window.opener.postMessage({nexus:'spotify',ok:${ok ? 'true' : 'false'}},'*');setTimeout(function(){window.close()},${ok ? 1200 : 6000})}catch(e){}</script>`,
    { status: ok ? 200 : 400, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  );
};
