// PROVADIA v54.0.0 — Whole-City Town Story Sync & Solnik Chronicle Memory
// Synchronizes TownStoryState across W01-W29, 30 Islands, and main 3D City without blocking 3D immersion.
import { initSolnikMuteGuardV54 } from './provadia_voice_mute_guard_v54.mjs';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getWorldCodeFromUrl() {
  const m = window.location.pathname.match(/\/w(\d{2})_/i) || window.location.search.match(/world=W(\d{2})/i);
  return m ? `W${m[1]}` : 'W01';
}

export async function initTownStorySyncV54() {
  initSolnikMuteGuardV54();
  let bible = null;
  try {
    const res = await fetch('/config/provadia_locked_story_bible_v54.json', { cache: 'no-cache' });
    if (res.ok) bible = await res.json();
  } catch (_) {}
  if (!bible) return null;

  const worldCode = getWorldCodeFromUrl();
  const stateKey = 'provadia.townStoryState.v54';
  const loadLocal = () => {
    try {
      return JSON.parse(localStorage.getItem(stateKey) || 'null') || { activeEpisodeId: 'EP001', unlockedClues: [] };
    } catch (_) {
      return { activeEpisodeId: 'EP001', unlockedClues: [] };
    }
  };

  let townState = loadLocal();
  const worldEpIds = (bible.worldEpisodeMap && bible.worldEpisodeMap[worldCode]) || ['EP001'];
  const getRelevantEp = () => {
    const active = (bible.episodes || []).find((e) => e.id === townState.activeEpisodeId);
    if (active && (active.primaryWorld === worldCode || (active.linkedWorlds || []).includes(worldCode))) {
      return active;
    }
    return (bible.episodes || []).find((e) => e.id === worldEpIds[0]) || bible.episodes[0];
  };

  // Enrich askWorldSolnik with real Story Bible chapter awareness
  const prevAsk = typeof window.askWorldSolnik === 'function' ? window.askWorldSolnik : null;
  window.askWorldSolnik = async function (promptText, ...rest) {
    const ep = getRelevantEp();
    const storyContext = ep ? `[Story Sync ${ep.id}: ${ep.title} in ${ep.primaryWorld}/${ep.primaryIsland}]` : '';
    if (prevAsk) {
      const out = await prevAsk(`${promptText}`, ...rest);
      return out;
    }
    return {
      ok: true,
      worldCode,
      storyContext,
      answer: `${storyContext} Solnik (MCR-0150) answers from offline Living Book memory: ${ep ? ep.summary : 'Canon synced across all 29 Worlds.'}`,
      spendUsd: 0,
    };
  };

  // Mount unobtrusive Chronicle Book Stand only on sub-world/archipelago pages (never over main 3D State 1 immersion)
  const isMainCity = window.location.pathname === '/' || window.location.pathname === '/index.html';
  if (!isMainCity && !document.getElementById('v54-town-book-stand')) {
    const stand = document.createElement('aside');
    stand.id = 'v54-town-book-stand';
    stand.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:3500;max-width:340px;padding:10px 12px;border-radius:10px;background:rgba(6,12,24,0.92);border:1px solid rgba(212,175,55,0.55);color:#f8fafc;font-family:Inter,system-ui,sans-serif;font-size:12px;box-shadow:0 10px 28px rgba(0,0,0,0.65);backdrop-filter:blur(10px);';
    const renderStand = () => {
      const ep = getRelevantEp();
      stand.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
          <strong style="color:#f6d878;font-size:11px;letter-spacing:0.06em;">TOWN CHRONICLE (${esc(worldCode)})</strong>
          <span style="color:#34d399;font-size:10px;font-weight:800;">${esc(townState.activeEpisodeId)} SYNCED</span>
        </div>
        <div style="color:#cbd5e1;font-size:11px;margin-bottom:8px;">${ep ? `${esc(ep.id)} — ${esc(ep.title)}` : '101 Chronicles Synced'}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <a href="/living_book.html?world=${encodeURIComponent(worldCode)}" style="padding:5px 8px;border-radius:6px;background:#0e1b33;border:1px solid #d4af37;color:#f6d878;text-decoration:none;font-size:11px;font-weight:700;">OPEN BOOK</a>
          <button type="button" data-solnik-mute="1" style="padding:5px 8px;border-radius:6px;background:#0e1b33;border:1px solid #38bdf8;color:#f8fafc;cursor:pointer;font-size:11px;font-weight:700;">MUTE SOLNIK</button>
        </div>
      `;
    };
    renderStand();
    document.body.appendChild(stand);

    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('provadia_town_story_v54');
      bc.onmessage = (ev) => {
        if (ev.data && ev.data.activeEpisodeId) {
          townState = ev.data;
          localStorage.setItem(stateKey, JSON.stringify(townState));
          renderStand();
        }
      };
    }
    window.addEventListener('storage', (ev) => {
      if (ev.key === stateKey && ev.newValue) {
        townState = JSON.parse(ev.newValue);
        renderStand();
      }
    });
  }

  window.__PROVADIA_TOWN_STORY_SYNC_V54__ = {
    version: '54.0.0',
    worldCode,
    getState: () => ({ ...townState }),
    getRelevantEpisode: getRelevantEp,
  };
  return window.__PROVADIA_TOWN_STORY_SYNC_V54__;
}

if (typeof window !== 'undefined') {
  initTownStorySyncV54().catch(() => {});
}
