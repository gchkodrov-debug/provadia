// PROVADIA v54.0.0-MASTER-CIVILIZATION-LIVE — SE10 Synchronous <50ms Solnik Voice & Synth Mute Guard
const MUTE_STORAGE_KEY = 'provadia.solnikMuted.v54';

function syncMuteUi(muted) {
  try {
    document.querySelectorAll('[data-solnik-mute="1"], #v54-mute-btn, #btn-mute-solnik').forEach((btn) => {
      btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
      if (btn.id === 'v54-mute-btn') {
        btn.textContent = muted ? '🔇 SOLNIK MUTED' : '🔊 VOICE ON';
      }
      btn.classList.toggle('is-muted', muted);
    });
  } catch (_) {}
}

export function applyMuteStateSync(muted) {
  const t0 = performance.now();
  const nextMuted = Boolean(muted);
  window.__PROVADIA_VOICE_MUTED__ = nextMuted;
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, nextMuted ? '1' : '0');
  } catch (_) {}

  if (nextMuted) {
    try {
      if (typeof window.speechSynthesis !== 'undefined') {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
    try {
      document.querySelectorAll('audio, video').forEach((el) => {
        el.muted = true;
        if (!el.paused && typeof el.pause === 'function') el.pause();
      });
    } catch (_) {}
  } else {
    try {
      document.querySelectorAll('audio').forEach((el) => {
        el.muted = false;
      });
    } catch (_) {}
  }

  try {
    const gainNodes = window.__PROVADIA_MASTER_GAINS__ || [];
    for (const g of gainNodes) {
      if (g && g.gain) g.gain.value = nextMuted ? 0 : 0.25;
    }
  } catch (_) {}

  syncMuteUi(nextMuted);
  const elapsedMs = Number((performance.now() - t0).toFixed(3));
  window.__PROVADIA_MUTE_GUARD_V54__ = {
    muted: nextMuted,
    lastToggleLatencyMs: elapsedMs,
    maxAllowedMs: 50,
    se10Compliant: elapsedMs < 50,
    updatedAtUtc: new Date().toISOString(),
  };

  try {
    window.dispatchEvent(new CustomEvent('provadia:voice-mute', { detail: window.__PROVADIA_MUTE_GUARD_V54__ }));
  } catch (_) {}

  return window.__PROVADIA_MUTE_GUARD_V54__;
}

export function toggleSolnikMute() {
  return applyMuteStateSync(!Boolean(window.__PROVADIA_VOICE_MUTED__));
}

export function initSolnikMuteGuardV54() {
  if (window.__PROVADIA_MUTE_GUARD_INSTALLED__) {
    syncMuteUi(Boolean(window.__PROVADIA_VOICE_MUTED__));
    return window.__PROVADIA_MUTE_GUARD_V54__;
  }
  window.__PROVADIA_MUTE_GUARD_INSTALLED__ = true;
  let initialMuted = false;
  try {
    initialMuted = localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch (_) {}

  const handler = (ev) => {
    const target = ev.target && ev.target.closest ? ev.target.closest('[data-solnik-mute="1"], #v54-mute-btn, #btn-mute-solnik') : null;
    if (!target) return;
    ev.preventDefault();
    ev.stopPropagation();
    toggleSolnikMute();
  };

  document.addEventListener('click', handler, true);
  window.addEventListener('keydown', (ev) => {
    const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (ev.key && ev.key.toLowerCase() === 'm' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      toggleSolnikMute();
    }
  });

  window.provadiaMuteSolnikV54 = toggleSolnikMute;
  return applyMuteStateSync(initialMuted);
}
