/**
 * POST /api/chat/warm — load the local model before it is needed.
 *
 * Called when NEXUS starts listening and when it hears "Nexus", so the model
 * loads while the user is still speaking instead of after: from cold, a
 * reply otherwise waited 10–40 s for the model (qwen3.5:9b, RTX 3060).
 * Does nothing unless the brain uses Ollama, and nothing if the model is
 * already loaded.
 */

import { assertLocalRequest, LocalOnlyError } from '../../_local';
import { getSettings } from '../../_settings';
import { probeOllama } from '../_ollama';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    assertLocalRequest(request, 'The warm-up route');
  } catch (err) {
    const status = err instanceof LocalOnlyError ? err.status : 500;
    return Response.json({ ok: false, error: (err as Error).message }, { status });
  }

  const { brain } = (await getSettings()).settings;
  if (brain.engine !== 'local' && brain.engine !== 'auto') return Response.json({ ok: true, skipped: true });

  const base = brain.localUrl.trim().replace(/\/+$/, '');
  const model = brain.localModel;
  try {
    // /api/ps lists the models in memory; a bare name is listed as name:latest.
    const ps = (await fetch(`${base}/api/ps`, { signal: AbortSignal.timeout(2000) }).then((r) => r.json())) as {
      models?: { name?: string }[];
    };
    if (ps.models?.some((m) => m.name === model || m.name === `${model}:latest`)) {
      return Response.json({ ok: true, loaded: true });
    }
  } catch {
    return Response.json({ ok: false, error: 'Ollama is not reachable.' });
  }

  const probe = await probeOllama(base, model);
  return Response.json(probe.ok ? { ok: true, ms: probe.ms } : { ok: false, error: probe.error });
}
