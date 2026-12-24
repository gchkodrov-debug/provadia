/**
 * GET /api/system/apps — what is installed on this machine.
 *
 * The launcher HUD renders this, and the assistant's system prompt embeds a
 * trimmed version so the model knows what it can actually open rather than
 * guessing at app names and failing.
 */

import { assertBridgeAllowed, BridgeError, discoverApps } from '../_bridge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    assertBridgeAllowed(request);
    const apps = await discoverApps();
    return Response.json({
      ok: true,
      platform: process.platform,
      apps: apps.map((a) => ({ name: a.name, system: a.system })),
    });
  } catch (err) {
    const status = err instanceof BridgeError ? err.status : 500;
    return Response.json({ ok: false, error: (err as Error).message, apps: [] }, { status });
  }
}
