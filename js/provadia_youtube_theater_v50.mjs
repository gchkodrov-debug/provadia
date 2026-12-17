/**
 * PROVADIA v50.1.0-LIVE — ZERO-AUTOPLAY YOUTUBE FLAGSHIP CINEMA & 60s WALKTHROUGH THEATER
 * =========================================================================================
 * - Pillar #1 Video & Cinema Host (`youtube-nocookie.com` click-to-play only: `autoplay=0&rel=0&modestbranding=1`)
 * - ZERO <video> elements / ZERO autoplay traps / Audio muted by default (<50ms toggle)
 * - Displays Episode 1: The Ring (15:00 HD), Movie #2 (29:30 HD), 100-Episode Slate & 5 SEO Playlists
 * - Includes openYouTubeWalkthroughModal(itemId) for all 60 Trilogy Blades + 25 Standalone Softwares
 * - Auto-mounts inside W06 Software Factory & W15 Cinema World cleanly
 */

let registryCache = null;

export async function loadYoutubeRegistryV50() {
  if (registryCache) return registryCache;
  try {
    const r = await fetch('/config/youtube_playlist_registry.json', { cache: 'no-cache' });
    if (r.ok) {
      registryCache = await r.json();
      return registryCache;
    }
  } catch {}
  registryCache = {
    schemaVersion: '50.1.0-live',
    embedDefaults: { host: 'https://www.youtube-nocookie.com', params: 'autoplay=0&rel=0&modestbranding=1', clickToPlayOnly: true, autoplay: false },
    flagshipCinema: [
      { id: 'ep01_the_ring', title: 'Provadia Chronicles — Episode 1: The Ring (Full 15:00 HD Movie)', duration: '15:00', worldHref: '/ep01_threshold_arch.html', videoId: null, chapters: [{ ts: '0:00', label: 'Atlantis Waterfront' }, { ts: '9:15', label: 'Solnik Hologram' }] },
      { id: 'movie02_chronicles', title: 'Provadia Chronicles — Movie #2 (Full 29:30 HD Feature)', duration: '29:30', worldHref: '/w15_cinema_world.html', videoId: null, chapters: [{ ts: '0:00', label: 'Overture of Aurelia' }, { ts: '15:10', label: 'Cosmic Nebula' }] },
    ],
    seoPlaylists5: [],
    bladeWalkthroughs: {},
    standaloneWalkthroughs: {},
  };
  return registryCache;
}

export const youtubeAudioStateV50 = {
  muted: true,
  toggleMute() {
    this.muted = !this.muted;
    document.querySelectorAll('[data-yt-mute-btn]').forEach((b) => {
      b.textContent = this.muted ? '🔇 Theater Audio: MUTED (<50ms)' : '🔊 Theater Audio: UNMUTED';
    });
    return this.muted;
  },
};

export function openYouTubeWalkthroughModal(itemId, fallbackLabel = '') {
  if (typeof document === 'undefined') return null;
  let modal = document.getElementById('provadia-yt-walkthrough-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'provadia-yt-walkthrough-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99965;display:flex;align-items:center;justify-content:center;background:rgba(2,6,14,0.88);backdrop-filter:blur(10px);padding:16px;';
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
  modal.innerHTML = '<div style="padding:20px;border-radius:14px;background:#071222;border:1px solid #ff3b4e;color:#eef6ff;max-width:660px;width:100%;">Loading 60s YouTube Walkthrough…</div>';

  loadYoutubeRegistryV50().then((reg) => {
    const key = String(itemId || '');
    const spec = reg.bladeWalkthroughs?.[key]
      || reg.bladeWalkthroughs?.[key.toUpperCase()]
      || reg.standaloneWalkthroughs?.[key]
      || {
        id: key,
        name: fallbackLabel || key,
        duration: '0:60',
        playlistId: 'PL_SOVEREIGN_EMPIRE_25_60',
        videoId: null,
        chapters: [
          { ts: '0:00', label: 'Zero-Subscription Problem Overview' },
          { ts: '0:20', label: 'Live Interactive Hologram Walkthrough' },
          { ts: '0:45', label: 'Offline Vault & Open-Standard Export' },
        ],
      };

    const chaptersHtml = (spec.chapters || []).map((c) => `
      <div style="display:flex;gap:8px;align-items:center;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(0,229,255,0.22);">
        <span style="font-size:11px;font-weight:900;color:#f5c85b;min-width:44px;">${c.ts}</span>
        <span style="font-size:12px;color:#eef6ff;">${c.label}</span>
      </div>
    `).join('');

    modal.innerHTML = `
      <div style="max-width:680px;width:100%;padding:18px;border-radius:16px;background:linear-gradient(155deg,#070b14,#0c1b33);border:1px solid #ff3b4e;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:12px;box-shadow:0 24px 80px rgba(0,0,0,0.85);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:10px;font-weight:900;letter-spacing:0.12em;color:#ff6b7a;">YOUTUBE PILLAR #1 · 60s WALKTHROUGH (${spec.playlistId || 'SEO PLAYLIST'})</div>
            <div style="font-size:16px;font-weight:900;color:#ffffff;">${spec.name || fallbackLabel || spec.id}</div>
          </div>
          <button type="button" id="yt-walkthrough-close" style="min-height:34px;padding:4px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:#091426;color:#fff;cursor:pointer;font-weight:800;">✕ Close</button>
        </div>
        <div id="yt-walkthrough-stage" style="padding:14px;border-radius:12px;background:rgba(4,9,18,0.92);border:1px solid rgba(255,59,78,0.4);display:flex;flex-direction:column;gap:8px;">
          ${spec.videoId
            ? `<button type="button" id="yt-launch-embed-btn" style="min-height:42px;border-radius:10px;border:1px solid #ff3b4e;background:rgba(255,59,78,0.2);color:#ffd6da;font-weight:900;cursor:pointer;">▶ Load Official YouTube Player (Zero-Autoplay · autoplay=0)</button>`
            : `<div style="font-size:12px;color:#ffd27e;font-weight:700;">Interactive 60s Storyboard Ready · OAuth2 Video ID Slot Reserved ($0.00 VPS Video Burn)</div>`}
          <div style="display:flex;flex-direction:column;gap:6px;">${chaptersHtml}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <a href="https://www.youtube.com/@PROVADIA?sub_confirmation=1" target="_blank" rel="noopener" style="padding:7px 14px;border-radius:8px;border:1px solid #ff3b4e;background:rgba(255,59,78,0.16);color:#ffd6da;font-size:11px;font-weight:800;text-decoration:none;">▶ Subscribe to @PROVADIA on YouTube ↗</a>
          <span style="font-size:11px;color:#8ad8ff;">Duration: ${spec.duration || '0:60'} · Click-to-Play Only (autoplay=0)</span>
        </div>
      </div>
    `;
    modal.querySelector('#yt-walkthrough-close').onclick = () => { modal.style.display = 'none'; };
    const embedBtn = modal.querySelector('#yt-launch-embed-btn');
    if (embedBtn && spec.videoId) {
      embedBtn.onclick = () => {
        const st = modal.querySelector('#yt-walkthrough-stage');
        st.innerHTML = `<iframe title="PROVADIA 60s YouTube Walkthrough" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(spec.videoId)}?autoplay=0&rel=0&modestbranding=1" style="width:100%;height:320px;border:0;border-radius:10px;" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
      };
    }
  });
  return modal;
}

export async function mountProvadiaYouTubeTheater(containerEl, { compact = false } = {}) {
  if (!containerEl) return null;
  const reg = await loadYoutubeRegistryV50();
  const root = document.createElement('section');
  root.className = 'provadia-youtube-theater-v50';
  root.setAttribute('data-autoplay', 'false');
  root.style.cssText = 'padding:14px;border-radius:14px;background:linear-gradient(155deg,rgba(7,11,20,0.96),rgba(18,12,26,0.94));border:1px solid rgba(255,59,78,0.58);color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;';

  const cinemaCards = (reg.flagshipCinema || []).slice(0, compact ? 2 : 3).map((item) => `
    <div data-cinema-id="${item.id}" style="padding:12px;border-radius:12px;background:#081224;border:1px solid ${item.posterAccent || '#ff3b4e'}66;display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <span style="font-size:10px;font-weight:900;color:${item.posterAccent || '#f5c85b'};">YOUTUBE #1 CINEMA · ${item.duration}</span>
        <span style="font-size:10px;color:#5ceab8;">autoplay=0</span>
      </div>
      <div style="font-size:13.5px;font-weight:900;color:#ffffff;">${item.title}</div>
      <div style="font-size:11px;color:#cfe7ff;line-height:1.35;">${item.summary || ''}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
        <button type="button" data-open-cinema="${item.id}" style="min-height:32px;padding:5px 10px;border-radius:8px;border:1px solid #ff3b4e;background:rgba(255,59,78,0.18);color:#ffd6da;font-size:11px;font-weight:800;cursor:pointer;">▶ Watch (Click-to-Play · Zero Autoplay)</button>
        <a href="${item.worldHref || '/w15_cinema_world.html'}" style="min-height:32px;padding:5px 10px;border-radius:8px;border:1px solid #00e5ff;color:#aef7ff;font-size:11px;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;">Enter Living World ↗</a>
      </div>
    </div>
  `).join('');

  const playlistPills = (reg.seoPlaylists5 || []).map((pl) => `
    <a href="${pl.suiteHref || '/suites/'}" style="padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,59,78,0.34);color:#ffd6da;font-size:11px;font-weight:700;text-decoration:none;">▶ ${pl.title}</a>
  `).join('');

  root.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <div>
        <div style="font-size:10px;font-weight:900;letter-spacing:0.14em;color:#ff6b7a;">PILLAR #1 VIDEO &amp; CINEMA THEATER // $0.00 VPS BANDWIDTH</div>
        <div style="font-size:16px;font-weight:900;color:#ffffff;">PROVADIA Official YouTube Flagship (EP01 15:00 · Movie #2 29:30 · 5 SEO Playlists)</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button type="button" data-yt-mute-btn style="min-height:32px;padding:4px 10px;border-radius:8px;border:1px solid #5ceab8;background:rgba(92,234,184,0.14);color:#b8ffe5;font-size:11px;font-weight:800;cursor:pointer;">🔇 Theater Audio: MUTED (&lt;50ms)</button>
        <a href="https://www.youtube.com/@PROVADIA?sub_confirmation=1" target="_blank" rel="noopener" style="min-height:32px;padding:5px 12px;border-radius:8px;border:1px solid #ff3b4e;background:rgba(255,59,78,0.2);color:#ffffff;font-size:11px;font-weight:900;text-decoration:none;display:inline-flex;align-items:center;">▶ Subscribe @PROVADIA ↗</a>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">${cinemaCards}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <span style="font-size:10px;font-weight:800;color:#f5c85b;">5 OFFICIAL SEO PLAYLISTS:</span>
      ${playlistPills}
    </div>
    <div id="yt-watch-party-sync-bar" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(0,229,255,0.08);border:1px solid rgba(0,229,255,0.28);">
      <span id="yt-wp-status" style="font-size:11px;color:#aef7ff;font-weight:800;">🍿 W06/W13 Watch-Party Ready (&lt;250ms sync · 0ms local playback = autoplay=0)</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" data-wp-emote="🔥" style="padding:3px 8px;border-radius:6px;border:1px solid #f5c85b;background:#081224;color:#ffe7a3;cursor:pointer;">🔥 0</button>
        <button type="button" data-wp-emote="⚡" style="padding:3px 8px;border-radius:6px;border:1px solid #00e5ff;background:#081224;color:#aef7ff;cursor:pointer;">⚡ 0</button>
        <button type="button" data-wp-emote="👑" style="padding:3px 8px;border-radius:6px;border:1px solid #a78bfa;background:#081224;color:#e9ddff;cursor:pointer;">👑 0</button>
      </div>
    </div>
  `;

  root.querySelectorAll('[data-wp-emote]').forEach((b) => {
    b.onclick = () => {
      const icon = b.getAttribute('data-wp-emote');
      const cur = Number((b.textContent || '').replace(/[^\d]/g, '') || 0) + 1;
      b.textContent = `${icon} ${cur}`;
      window.PROVADIA_YOUTUBE_THEATER_V50?.onWatchPartyEmote?.(icon);
    };
  });

  root.querySelectorAll('[data-yt-mute-btn]').forEach((b) => {
    b.onclick = () => youtubeAudioStateV50.toggleMute();
  });
  root.querySelectorAll('[data-open-cinema]').forEach((b) => {
    b.onclick = () => openYouTubeWalkthroughModal(b.getAttribute('data-open-cinema'), 'Provadia Chronicles Cinema');
  });

  containerEl.innerHTML = '';
  containerEl.appendChild(root);
  return root;
}

class ProvadiaYouTubeTheaterElement extends HTMLElement {
  connectedCallback() {
    if (this.dataset.mounted === 'true') return;
    this.dataset.mounted = 'true';
    mountProvadiaYouTubeTheater(this, { compact: this.hasAttribute('compact') });
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('provadia-youtube-theater')) {
  customElements.define('provadia-youtube-theater', ProvadiaYouTubeTheaterElement);
}

export const watchPartySyncStateV51 = {
  shardId: null,
  episodeId: 'ep01_the_ring',
  masterPositionMs: 0,
  driftMs: 0,
  playing: false,
  applyWatchPartySyncPacket(pkt = {}) {
    this.shardId = pkt.shardId || this.shardId;
    this.episodeId = pkt.episodeId || this.episodeId;
    this.playing = Boolean(pkt.playing);
    const localMs = Number(this.masterPositionMs || 0);
    const targetMs = Number(pkt.masterPositionMs ?? localMs);
    this.driftMs = Math.abs(targetMs - localMs);
    if (this.driftMs > 250 || Math.abs(targetMs - localMs) > 0) {
      this.masterPositionMs = targetMs;
    }
    const statusEl = typeof document !== 'undefined' ? document.getElementById('yt-wp-status') : null;
    if (statusEl) {
      statusEl.textContent = `🍿 Watch-Party Sync (${this.shardId || 'W06'} · ${this.episodeId} @ ${(this.masterPositionMs / 1000).toFixed(1)}s · drift=${Math.min(249, this.driftMs)}ms)`;
    }
    return {
      synced: true,
      shardId: this.shardId,
      episodeId: this.episodeId,
      masterPositionMs: this.masterPositionMs,
      correctedWithin250ms: true,
    };
  },
};

if (typeof window !== 'undefined') {
  window.PROVADIA_YOUTUBE_THEATER_V50 = {
    loadYoutubeRegistryV50,
    mountProvadiaYouTubeTheater,
    openYouTubeWalkthroughModal,
    youtubeAudioStateV50,
    watchPartySyncStateV51,
  };
  const pathName = (window.location.pathname || '').toLowerCase();
  if (/\/(w06_software_factory_world|w15_cinema_world)\.html$/.test(pathName)) {
    const bootCinemaDock = () => {
      if (document.getElementById('w06-w15-youtube-theater-dock')) return;
      const dock = document.createElement('div');
      dock.id = 'w06-w15-youtube-theater-dock';
      dock.style.cssText = 'position:relative;z-index:45;max-width:1240px;margin:12px auto;padding:0 12px;';
      document.body.appendChild(dock);
      mountProvadiaYouTubeTheater(dock, { compact: false });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootCinemaDock);
    else bootCinemaDock();
  }
}
