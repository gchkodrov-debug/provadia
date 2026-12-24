/**
 * GET /api/system/screens — the attached displays.
 *
 * Lets the assistant say "on your LG ultrawide" instead of "on the second
 * screen", and lets the HUD offer real display names rather than indices.
 */

import { assertBridgeAllowed, BridgeError, listScreens } from '../_bridge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    assertBridgeAllowed(request);
    return Response.json({ ok: true, screens: await listScreens() });
  } catch (err) {
    const status = err instanceof BridgeError ? err.status : 500;
    return Response.json({ ok: false, error: (err as Error).message, screens: [] }, { status });
  }
}
