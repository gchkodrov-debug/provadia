/**
 * PROVADIA v53.0.0-LIVE — Celestial Citadel API Route Mount
 * Mounts:
 *   - GET  /api/v53/status
 *   - GET  /api/v53/celestial-orbit/catalog
 *   - POST /api/v53/celestial-orbit/quote
 */

export const V53_MOUNT_VERSION = '53.0.0-live';

export async function handleV53CelestialRoutes(req, res, url, method, ctx) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const { readJsonBody, sendJson, celestialOrbitService } = ctx;

  if (method === 'GET' && p === '/api/v53/status') {
    return sendJson(res, celestialOrbitService.getStatus());
  }

  if (method === 'GET' && p === '/api/v53/celestial-orbit/catalog') {
    const category = url.searchParams.get('category') || '';
    return sendJson(res, celestialOrbitService.listCatalog({ category }));
  }

  if (method === 'POST' && p === '/api/v53/celestial-orbit/quote') {
    const body = await readJsonBody(req).catch(() => ({}));
    const result = celestialOrbitService.evaluateQuote(body || {});
    return sendJson(res, result, result.statusCode || 200);
  }

  return false;
}
