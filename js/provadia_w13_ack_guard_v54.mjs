// PROVADIA v54.0.0 — W13 Social Universe Strict HTTP 200 ACK & 409 Stale Conflict Guard
const W13_API_BASE = (typeof window !== 'undefined' && /provadiacoin\.com$/i.test(window.location.hostname)) ? 'https://api.provadiacoin.com' : '';

export function initW13AckGuardV54() {
  const state = {
    citizenId: 'CITIZEN-W13-DEFAULT',
    baseUpdatedAtUtc: null,
    lastStatus: 'IDLE',
    serverAcknowledged: false,
    conflictDetected: false,
    lastError: null,
  };

  try {
    const auth = JSON.parse(localStorage.getItem('provadia.authSession.v12') || 'null');
    if (auth && auth.citizenId) state.citizenId = auth.citizenId;
  } catch (_) {}

  function ensureBanner() {
    let el = document.getElementById('v54-w13-sync-status');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v54-w13-sync-status';
      el.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:3600;padding:10px 14px;border-radius:10px;background:rgba(6,12,24,0.94);border:1px solid #d4af37;color:#f8fafc;font-family:JetBrains Mono,monospace;font-size:11px;max-width:420px;box-shadow:0 8px 24px rgba(0,0,0,0.65);';
      el.textContent = 'W13 SYNC GUARD ACTIVE (Requires HTTP 200 serverAcknowledged)';
      document.body.appendChild(el);
    }
    return el;
  }

  async function saveArrangement(arrangement, opts = {}) {
    const banner = ensureBanner();
    state.serverAcknowledged = false;
    state.conflictDetected = false;
    state.lastError = null;
    banner.style.borderColor = '#38bdf8';
    banner.textContent = 'Syncing arrangement with server (awaiting HTTP 200 ACK)...';

    const res = await fetch(`${W13_API_BASE}/api/citizen/arrangement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        citizenId: opts.citizenId || state.citizenId,
        screen: opts.screen || 'w13_social_universe',
        arrangement,
        baseUpdatedAtUtc: opts.baseUpdatedAtUtc !== undefined ? opts.baseUpdatedAtUtc : state.baseUpdatedAtUtc,
        forceOverwrite: Boolean(opts.forceOverwrite),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 200 && data && data.serverAcknowledged === true) {
      state.lastStatus = '200_ACK';
      state.serverAcknowledged = true;
      state.baseUpdatedAtUtc = data.updatedAtUtc || new Date().toISOString();
      banner.style.borderColor = '#34d399';
      banner.style.color = '#34d399';
      banner.textContent = `Saved (Server Acknowledged HTTP 200 • ${state.baseUpdatedAtUtc})`;
      return { ok: true, status: 200, ...data };
    }

    if (res.status === 409) {
      state.lastStatus = '409_CONFLICT';
      state.conflictDetected = true;
      state.lastError = data.error || 'CONFLICT_STALE_LOCAL';
      banner.style.borderColor = '#fb7185';
      banner.style.color = '#fb7185';
      banner.textContent = `409 CONFLICT_STALE_LOCAL — Reload server state before overwriting.`;
      return { ok: false, status: 409, error: state.lastError, ...data };
    }

    state.lastStatus = `HTTP_${res.status}`;
    state.lastError = data.error || `HTTP_${res.status}`;
    banner.style.borderColor = '#fb7185';
    banner.style.color = '#fb7185';
    banner.textContent = `Save blocked (${state.lastStatus}) — NOT acknowledged by server.`;
    return { ok: false, status: res.status, error: state.lastError };
  }

  async function resetArrangement(opts = {}) {
    const banner = ensureBanner();
    const res = await fetch(`${W13_API_BASE}/api/citizen/arrangement?citizenId=${encodeURIComponent(opts.citizenId || state.citizenId)}&screen=w13_social_universe`, {
      method: 'DELETE',
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      state.lastStatus = 'RESET_200';
      state.serverAcknowledged = true;
      state.conflictDetected = false;
      state.baseUpdatedAtUtc = null;
      banner.style.borderColor = '#34d399';
      banner.style.color = '#34d399';
      banner.textContent = 'Reset Default (DELETE Server Acknowledged)';
    }
    return { ok: res.ok, status: res.status, ...data };
  }

  window.__PROVADIA_W13_SAVE_GUARD__ = {
    version: '54.0.0',
    saveArrangement,
    resetArrangement,
    getState: () => ({ ...state }),
  };
  return window.__PROVADIA_W13_SAVE_GUARD__;
}

if (typeof window !== 'undefined' && /w13_social_universe/i.test(window.location.pathname)) {
  initW13AckGuardV54();
}
