/**
 * /api/settings — what the setup screen reads and writes.
 *
 * GET   settings (not secret), the status of each secret (set? last four
 *       characters), the host platform, and whether this server can save.
 * POST  { settings?: Partial<NexusSettings>, secrets?: Record<key, value> }
 *
 * Secrets are write-only from the browser's point of view: nothing in this
 * route ever returns a secret's value. Writes are accepted only from a page on
 * this machine (see `_local.ts`), and only for the allowlisted variables.
 */

import { assertLocalRequest, isLoopbackHost, LocalOnlyError } from '../_local';
import {
  canPersist,
  getSettings,
  hostPlatform,
  saveSecrets,
  saveSettings,
  secretStatus,
  SecretError,
} from '../_settings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const snapshot = async (request: Request) => {
  const { settings, exists } = await getSettings();
  const local = isLoopbackHost(request.headers.get('host'));
  return {
    ok: true,
    settings,
    /** First run: no settings file has ever been written. */
    firstRun: !exists,
    // Off this machine, even the "is it set" summary stays private.
    secrets: local ? secretStatus() : null,
    platform: hostPlatform(),
    writable: local && canPersist(),
  };
};

export async function GET(request: Request) {
  return Response.json(await snapshot(request), { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  try {
    assertLocalRequest(request, 'The settings API');
    if (!canPersist()) {
      return Response.json(
        { ok: false, error: 'This deployment cannot save settings. Set environment variables in your host dashboard instead.' },
        { status: 501 },
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      settings?: unknown;
      secrets?: Record<string, unknown>;
    };

    if (body.secrets && typeof body.secrets === 'object') await saveSecrets(body.secrets);
    if (body.settings !== undefined) await saveSettings(body.settings);

    return Response.json(await snapshot(request), { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    const status = err instanceof LocalOnlyError ? err.status : err instanceof SecretError ? 400 : 500;
    return Response.json({ ok: false, error: (err as Error).message }, { status });
  }
}
