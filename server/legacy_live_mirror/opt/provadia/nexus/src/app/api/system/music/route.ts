/**
 * POST /api/system/music — play something specific.
 *
 * { query, kind?: 'track' | 'artist' | 'album' | 'playlist' | 'any',
 *   app?: 'spotify' | 'apple_music' | 'youtube' }
 *
 * See `_apps.ts` for how each app is driven and what needs Spotify keys.
 */

import { assertBridgeAllowed, BridgeError } from '../_bridge';
import { playMusic, type MusicApp, type MusicKind } from '../_apps';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const KINDS: MusicKind[] = ['track', 'artist', 'album', 'playlist', 'any'];
const APPS: MusicApp[] = ['spotify', 'apple_music', 'youtube'];

export async function POST(request: Request) {
  try {
    assertBridgeAllowed(request);
    const b = (await request.json().catch(() => ({}))) as { query?: string; kind?: string; app?: string };
    const kind = KINDS.includes(b.kind as MusicKind) ? (b.kind as MusicKind) : 'any';
    const app = APPS.includes(b.app as MusicApp) ? (b.app as MusicApp) : 'spotify';
    return Response.json(await playMusic(b.query ?? '', kind, app));
  } catch (err) {
    const status = err instanceof BridgeError ? err.status : 500;
    return Response.json({ ok: false, summary: (err as Error).message }, { status });
  }
}
