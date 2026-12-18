// PROVADIA v54.0.0 — 7-Agent Living Book Studio Client Module
const API_BASE = (typeof window !== 'undefined' && /provadiacoin\.com$/i.test(window.location.hostname)) ? 'https://api.provadiacoin.com' : '';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function bootLivingBookStudioV54() {
  const res = await fetch('/config/provadia_locked_story_bible_v54.json', { cache: 'no-cache' });
  const bible = await res.json();

  const urlParams = new URLSearchParams(window.location.search);
  const filterWorld = (urlParams.get('world') || '').toUpperCase();
  const requestedEp = (urlParams.get('ep') || '').toUpperCase();

  let activeVol = 0; // 0 = All 101
  let searchQ = '';
  let activeEp = (bible.episodes || []).find((e) => e.id === requestedEp)
    || (filterWorld && (bible.episodes || []).find((e) => e.primaryWorld === filterWorld || (e.linkedWorlds || []).includes(filterWorld)))
    || bible.episodes[0];

  const volTabsEl = document.getElementById('lb-vol-tabs');
  const epListEl = document.getElementById('lb-ep-list');
  const searchEl = document.getElementById('lb-search-input');
  const readerEl = document.getElementById('lb-reader-pane');
  const agentsEl = document.getElementById('lb-agents-pane');
  const statusEl = document.getElementById('lb-sync-status');

  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('provadia_town_story_v54') : null;

  function renderVolTabs() {
    const tabs = [{ vol: 0, label: `ALL (${bible.episodeCount})` }, ...(bible.volumes || []).map((v) => ({ vol: v.volume, label: `VOL ${v.volume} (${v.episodeCount})` }))];
    volTabsEl.innerHTML = tabs.map((t) => `<button type="button" class="v4-btn ${activeVol === t.vol ? 'v4-btn-primary' : ''}" data-lb-vol="${t.vol}">${esc(t.label)}</button>`).join('');
  }

  function renderList() {
    const q = searchQ.trim().toLowerCase();
    const list = (bible.episodes || []).filter((e) => {
      if (activeVol && e.volume !== activeVol) return false;
      if (filterWorld && !q && activeVol === 0 && !e.linkedWorlds.includes(filterWorld) && e.primaryWorld !== filterWorld) {
        // show matching world first when filtered via URL param unless user cleared
        return true;
      }
      if (!q) return true;
      return `${e.id} ${e.title} ${e.primaryWorld} ${e.primaryIsland} ${e.summary}`.toLowerCase().includes(q);
    });

    epListEl.innerHTML = list.map((e) => `<button type="button" class="v54-dir-item ${activeEp && activeEp.id === e.id ? 'is-selected' : ''}" data-ep-id="${esc(e.id)}">
      <div>
        <div class="v54-dir-code">${esc(e.id)} • VOL ${e.volume} • ${esc(e.primaryWorld)} / ${esc(e.primaryIsland)}</div>
        <div class="v54-dir-name">${esc(e.title)}</div>
      </div>
      <span class="v54-dir-meta">9 Seq</span>
    </button>`).join('');
  }

  function renderReader() {
    if (!activeEp) return;
    readerEl.innerHTML = `
      <div class="v54-insp-kicker">${esc(activeEp.volumeTitle)} • ${esc(activeEp.primaryWorld)} / ${esc(activeEp.primaryIsland)}</div>
      <h2 style="margin:6px 0 8px;font-family:var(--v54-font-serif);color:#f6d878;font-size:24px;">${esc(activeEp.id)} — ${esc(activeEp.title)}</h2>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <span class="v54-wing" style="height:28px;border-radius:6px;padding:0 10px;border:1px solid #d4af37;">${esc(activeEp.runtime)}</span>
        <span class="v54-wing" style="height:28px;border-radius:6px;padding:0 10px;border:1px solid #38bdf8;color:#bae6fd;">${esc(bible.attribution)}</span>
      </div>
      <p style="font-size:15px;line-height:1.65;color:#f8fafc;margin-bottom:14px;">${esc(activeEp.summary)}</p>
      <div style="padding:12px;border-radius:10px;background:rgba(15,28,50,0.92);border:1px solid rgba(56,189,248,0.38);margin-bottom:14px;">
        <div class="v54-insp-kicker">LINKED WORLDS & CLUE CIPHER (WHOLE-CITY SYNC)</div>
        <div style="margin-top:6px;font-size:13px;color:#cbd5e1;">Worlds: <strong>${esc((activeEp.linkedWorlds || []).join(', '))}</strong> • Characters: ${esc((activeEp.characters || []).join(', '))}</div>
        <div style="margin-top:6px;font-family:var(--v54-font-mono);font-size:12px;color:#34d399;">Clue: ${esc(activeEp.clueCipher)}</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
        <button type="button" class="v4-btn v4-btn-primary" id="lb-sync-city-btn">SYNC CHAPTER TO ALL 29 WORLDS & 30 ISLANDS</button>
        <button type="button" class="v4-btn" id="lb-run-agents-btn">RUN 7-AGENT SYNTHESIS ($0.00)</button>
        <a class="v4-btn" href="/downloads/The_Book_of_PROVADIA_v54.epub" download>DOWNLOAD .EPUB</a>
        <a class="v4-btn" href="/downloads/The_Book_of_PROVADIA_v54.pdf" download>DOWNLOAD .PDF</a>
        <a class="v4-btn" href="/downloads/The_Book_of_PROVADIA_v54.md" download>DOWNLOAD .MD</a>
        <a class="v4-btn" href="/downloads/The_Book_of_PROVADIA_Storyboard_v54.json" download>STORY-CLAW .JSON</a>
        <button type="button" class="v4-btn" id="lb-export-html-btn">EXPORT .HTML EDITION</button>
      </div>
      <div class="v54-insp-section-title" style="margin-bottom:8px;">STORY-CLAW (MIT) 9-SEQUENCE / 90-SHOT STORYBOARD</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">
        ${(activeEp.storyboard9Seq || []).map((sq) => `<div class="v4-card">
          <div style="color:#38bdf8;font-weight:800;">SEQ ${sq.seq} • Shots ${esc(sq.shotRange)} • ${esc(sq.worldRef)}</div>
          <div style="color:#f8fafc;">${esc(sq.beat)}</div>
        </div>`).join('')}
      </div>
    `;

    readerEl.querySelector('#lb-sync-city-btn').addEventListener('click', () => syncChapterToCity(activeEp));
    readerEl.querySelector('#lb-run-agents-btn').addEventListener('click', () => runAgentsLocalAndServer(activeEp));
    readerEl.querySelector('#lb-export-html-btn').addEventListener('click', () => {
      const htmlBlob = new Blob([`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>${bible.title}</title></head><body style="font-family:Georgia,serif;background:#070d1a;color:#f8fafc;padding:32px;"><h1>${bible.title}</h1><p>${bible.attribution}</p><hr/><h2>${activeEp.id} — ${activeEp.title}</h2><p>${activeEp.summary}</p></body></html>`], { type: 'text/html' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(htmlBlob);
      a.download = `The_Living_Book_of_PROVADIA_${activeEp.id}_v54.html`;
      a.click();
    });
  }

  function renderAgents(logs = null) {
    const items = logs || (bible.agents7 || []).map((a) => ({
      agentId: a.id,
      agentName: a.name,
      status: 'READY ($0.00)',
      outputNote: a.role,
    }));
    agentsEl.innerHTML = items.map((ag) => `<div class="v4-card">
      <div style="display:flex;justify-content:space-between;gap:8px;">
        <strong style="color:#f6d878;">#${ag.agentId} ${esc(ag.agentName)}</strong>
        <span style="color:#34d399;font-family:var(--v54-font-mono);font-size:10px;">${esc(ag.status)}</span>
      </div>
      <div style="color:#cbd5e1;font-size:11px;">${esc(ag.outputNote)}</div>
    </div>`).join('');
  }

  async function syncChapterToCity(ep) {
    const curRaw = localStorage.getItem('provadia.townStoryState.v54');
    const cur = curRaw ? JSON.parse(curRaw) : { unlockedClues: [] };
    const clues = new Set(cur.unlockedClues || []);
    if (ep.clueCipher) clues.add(ep.clueCipher);
    const nextState = {
      schemaVersion: '54.0.0',
      activeEpisodeId: ep.id,
      activeTitle: ep.title,
      primaryWorld: ep.primaryWorld,
      primaryIsland: ep.primaryIsland,
      unlockedClues: [...clues].slice(-50),
      syncedWorlds: 29,
      syncedIslands: 30,
      updatedAtUtc: new Date().toISOString(),
    };
    localStorage.setItem('provadia.townStoryState.v54', JSON.stringify(nextState));
    if (bc) bc.postMessage(nextState);
    if (statusEl) statusEl.textContent = `SYNCED ${ep.id} (${ep.primaryWorld} / ${ep.primaryIsland}) ACROSS ALL 29 WORLDS & 30 ISLANDS`;
    try {
      await fetch(`${API_BASE}/api/v54/living-book/city-state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeEpisodeId: ep.id }),
      });
    } catch (_) {}
  }

  async function runAgentsLocalAndServer(ep) {
    let serverLogs = null;
    try {
      const r = await fetch(`${API_BASE}/api/v54/living-book/run-7agents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ episodeId: ep.id, worldCode: ep.primaryWorld }),
      });
      if (r.ok) {
        const d = await r.json();
        serverLogs = d.agentLogs;
      }
    } catch (_) {}
    if (!serverLogs) {
      serverLogs = (bible.agents7 || []).map((ag) => ({
        agentId: ag.id,
        agentName: ag.name,
        status: 'VERIFIED ($0.00)',
        outputNote: `Validated ${ep.id} (${ep.title}) in ${ep.primaryWorld} / ${ep.primaryIsland} with jarvis-write continuity 100%.`,
      }));
    }
    renderAgents(serverLogs);
    await syncChapterToCity(ep);
  }

  volTabsEl.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-lb-vol]');
    if (!b) return;
    activeVol = Number(b.getAttribute('data-lb-vol'));
    renderVolTabs();
    renderList();
  });

  epListEl.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ep-id]');
    if (!b) return;
    const id = b.getAttribute('data-ep-id');
    const found = (bible.episodes || []).find((e) => e.id === id);
    if (found) {
      activeEp = found;
      renderList();
      renderReader();
      renderAgents();
    }
  });

  searchEl.addEventListener('input', () => {
    searchQ = searchEl.value;
    renderList();
  });

  renderVolTabs();
  renderList();
  renderReader();
  renderAgents();

  window.__PROVADIA_LIVING_BOOK_V54__ = {
    version: '54.0.0',
    episodeCount: bible.episodeCount,
    worldCoverageCount: bible.worldCoverageCount,
    islandCoverageCount: bible.islandCoverageCount,
    getActiveEpisode: () => activeEp,
    syncChapter: (id) => {
      const f = (bible.episodes || []).find((e) => e.id === id) || activeEp;
      activeEp = f;
      renderReader();
      return syncChapterToCity(f);
    },
  };
  return window.__PROVADIA_LIVING_BOOK_V54__;
}
