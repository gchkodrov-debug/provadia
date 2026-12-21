// PROVADIA v72.0.0 — Self-Hosted $0 SearXNG Client
// A PROVADIA Production.

export async function searchLocalSearXNG(query, { endpoint = 'http://127.0.0.1:4585/search', timeoutMs = 4000 } = {}) {
  const url = `${endpoint}?q=${encodeURIComponent(query)}&format=json`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return { ok: false, status: res.status, results: [], fallback: 'LOCAL_TIER_1_2_MEMORY' };
    const data = await res.json();
    return { ok: true, results: (data.results || []).slice(0, 10) };
  } catch (e) {
    return { ok: false, reason: 'SEARXNG_NOT_STARTED_STAGING_MODE', detail: e.message, results: [] };
  } finally {
    clearTimeout(timer);
  }
}
