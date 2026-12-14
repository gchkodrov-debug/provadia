/**
 * PROVADIA OPERATION INFINITY (v40.0.0-rc1 — Lane A G04 Workspace Integrity & Recovery Wiring)
 * MAIN INTERACTIVE COMMAND CENTER ORCHESTRATOR
 *
 * Unifies:
 *   - Aurelia 3D Golden Capital + Product #501 Infinity Eye (infinity_aurelia_3d_scene_v34.mjs)
 *   - 22-Control & 8-Layout Holographic Workspace (infinity_hologram_workspace_v34.mjs)
 *   - Fixed Per-Resident Auth & All 15 Platforms (infinity_15_platforms_registry_v34.mjs)
 *   - 16-Category Movable Infinity Eye Observatory (infinity_eye_observatory_v34.mjs)
 *   - SOLNIK 9-Command Workspace Assistant + Solnik Offline Mind v26 (infinity_solnik_assistant_v34.mjs)
 */
import {
  HONEST_CONNECTION_STATES,
  INFINITY_PLATFORMS_15,
  getPlatformSpec,
  InfinityAuthManagerV34,
} from './infinity_15_platforms_registry_v34.mjs';
import {
  GLOBE_REGIONS,
  INFINITY_EYE_CATEGORIES_16,
  InfinityEyeObservatoryV34,
} from './infinity_eye_observatory_v34.mjs';
import { AureliaInfinitySceneV34 } from './infinity_aurelia_3d_scene_v34.mjs';
import {
  WORKSPACE_LAYOUTS_8,
  InfinityHologramWorkspaceV34,
} from './infinity_hologram_workspace_v34.mjs';
import { InfinitySolnikAssistantV34 } from './infinity_solnik_assistant_v34.mjs';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function badgeClass(state) {
  switch (state) {
    case HONEST_CONNECTION_STATES.CONNECTED_AND_VERIFIED:     return 'badge-verified';
    case HONEST_CONNECTION_STATES.OFFICIAL_EMBED:             return 'badge-embed';
    case HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY:        return 'badge-public';
    case HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED:           return 'badge-signin';
    case HONEST_CONNECTION_STATES.AUTHORIZATION_PENDING:      return 'badge-pending';
    case HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED: return 'badge-approval';
    case HONEST_CONNECTION_STATES.PAID_ACCESS_REQUIRED:       return 'badge-paid';
    case HONEST_CONNECTION_STATES.LIMITED_ACCESS:             return 'badge-limited';
    case HONEST_CONNECTION_STATES.PERMISSION_EXPIRED:         return 'badge-expired';
    case HONEST_CONNECTION_STATES.EXTERNAL_APPLICATION:       return 'badge-external';
    case HONEST_CONNECTION_STATES.OFFLINE:
    case HONEST_CONNECTION_STATES.UNAVAILABLE:
    default:                                                  return 'badge-offline';
  }
}

function freshnessClass(f) {
  if (f === 'LIVE') return 'fresh-live';
  if (f === 'CACHED' || f === 'STALE' || f === 'PARTIAL') return 'fresh-cached';
  if (f === 'HISTORICAL' || f === 'LOCAL_VERIFIED') return 'fresh-hist';
  if (f === 'SIGN IN REQUIRED') return 'fresh-auth';
  return 'fresh-unavail';
}

export async function bootOperationInfinityV34() {
  // Optionally load real Solnik Offline Mind v26 ($0.00) from preserved baseline
  let solnikOfflineFn = null;
  try {
    const mod = await import('/js/solnik_offline_mind_v26.mjs');
    if (typeof mod.askSolnikOffline === 'function') {
      solnikOfflineFn = (q) => {
        const out = mod.askSolnikOffline(q);
        return { answer: out.explanation };
      };
    }
  } catch (_) {}

  const canvas = document.getElementById('aurelia-canvas');
  const stageEl = document.getElementById('holo-stage');
  const minDockEl = document.getElementById('minimized-dock');
  const inspectorEl = document.getElementById('selected-inspector');
  const toastEl = document.getElementById('oi-toast');

  let toastTimer = null;
  function showToast(msg, kind = 'info') {
    toastEl.textContent = msg;
    toastEl.dataset.kind = kind;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 4200);
  }

  // 1. Core Engines
  const authManager = new InfinityAuthManagerV34();
  const observatory = new InfinityEyeObservatoryV34({ authManager });

  // Movable, resizable independent Infinity Eye Observatory panel state (§7)
  const eyePanelState = {
    open: false,
    x: Math.max(16, window.innerWidth - 468),
    y: 72,
    width: 446,
    height: Math.min(540, Math.max(360, window.innerHeight - 210)),
    lastData: null,
    loading: false,
  };

  let scene3d = null;
  let workspace = null;

  async function openEyePanel(categoryId = observatory.selectedCategory || 'seismic') {
    eyePanelState.open = true;
    observatory.selectedCategory = categoryId;
    renderEyePanelChrome();
    await loadEyeCategory(categoryId);
  }

  function closeEyePanel() {
    eyePanelState.open = false;
    renderEyePanelChrome();
  }

  scene3d = new AureliaInfinitySceneV34({
    canvas,
    onClickEye: () => {
      openEyePanel(observatory.selectedCategory || 'seismic');
      showToast('Opened Product #501 Infinity Eye Observatory (movable alongside active social monitors).');
    },
  });

  // Track mounted monitor DOM elements so live iframes (YouTube!) stay alive across frame updates & layout moves!
  const cardNodes = new Map(); // platformId -> { el, bodyEl, iframeMountedUrl, lastBodyKey }

  workspace = new InfinityHologramWorkspaceV34({
    authManager,
    scene3d,
    onChange: (reason, detail) => {
      syncTopbarControls();
      renderCardsStructure();
      renderMinimizedDock();
      renderSelectedInspector();
      if (reason === 'ORBIT_PAUSED') showToast('All holographic orbital movement PAUSED.');
      if (reason === 'ORBIT_RESUMED') showToast('Holographic orbital movement RESUMED.');
      if (reason === 'UNSAVED_DRAFT_PRESERVED' && detail?.residentId) {
        showToast(`Unsaved edits for ${detail.residentId} preserved in isolated memory draft (not discarded; hidden from other residents).`, 'warn');
      }
      if (reason === 'RESIDENT_LOAD_FAILED') {
        showToast(`Storage read FAILED (${detail?.error || 'LOAD_READ_FAILED'}) — NOT treated as missing layout. Use Retry Load or Save Current.`, 'err');
      }
      if (reason === 'RESIDENT_UNSAVED_DRAFT_RESTORED' && detail?.residentId) {
        showToast(`Restored unsaved in-memory draft for ${detail.residentId}. Click Retry Save to persist locally or Discard Draft.`, 'warn');
      }
    },
  });

  const solnik = new InfinitySolnikAssistantV34({
    workspace,
    authManager,
    observatory,
    openEyePanelFn: (cat) => { openEyePanel(cat); },
    solnikOfflineFn,
  });

  // === HOLOGRAM CARD MOUNTING & SPATIAL TRANSFORMS ===
  function createCardElement(platformId) {
    const spec = getPlatformSpec(platformId);
    const card = document.createElement('section');
    card.className = 'holo-card';
    card.dataset.platform = platformId;
    card.style.setProperty('--accent', spec.accent);
    card.tabIndex = 0;

    card.innerHTML = `
      <header class="holo-head" data-drag-handle="${platformId}" title="Drag to move · Auto-stops orbit and faces resident">
        <div class="holo-head-top">
          <div class="holo-title-group">
            <span class="holo-icon" style="color:${spec.accent}">${esc(spec.icon)}</span>
            <span class="holo-name">${esc(spec.name)}</span>
          </div>
          <div class="holo-head-btns">
            <button type="button" class="hb" data-act="auth" title="Authorize / Manage Account">🔐</button>
            <button type="button" class="hb" data-act="pin" title="Pin in position">📌</button>
            <button type="button" class="hb" data-act="lock" title="Lock position">🔒</button>
            <button type="button" class="hb" data-act="min" title="Minimize (suspends rendering)">—</button>
            <button type="button" class="hb" data-act="max" title="Maximize">□</button>
            <button type="button" class="hb" data-act="full" title="Fullscreen">⛶</button>
            <button type="button" class="hb" data-act="orbit" title="Return to Orbit">◎</button>
            <button type="button" class="hb hb-close" data-act="close" title="Close screen">✕</button>
          </div>
        </div>
        <div class="holo-badge-row"><span class="holo-badge" data-role="badge"></span></div>
      </header>
      <div class="holo-body-wrap">
        <div class="holo-body" data-role="body"></div>
      </div>
      <footer class="holo-foot" data-role="foot"></footer>
      <div class="holo-resize" data-resize-handle="${platformId}" title="Drag to resize screen"></div>
    `;

    // Clicking anywhere on card selects it & stops its orbit (§2)
    card.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, input, select, a, iframe')) return;
      workspace.selectScreen(platformId);
    });

    // Header actions
    card.querySelector('.holo-head-btns').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === 'auth') openAuthModal(platformId);
      else if (act === 'pin') workspace.togglePin(platformId);
      else if (act === 'lock') workspace.toggleLock(platformId);
      else if (act === 'min') workspace.minimizeScreen(platformId);
      else if (act === 'max') workspace.maximizeScreen(platformId);
      else if (act === 'full') workspace.toggleFullscreen(platformId);
      else if (act === 'orbit') workspace.returnToOrbit(platformId);
      else if (act === 'close') workspace.closeScreen(platformId);
    });

    // Drag-to-move header (freezes 3D camera + auto-stops orbit + faces resident!)
    const headEl = card.querySelector('.holo-head');
    headEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const st = workspace.screens.get(platformId);
      if (!st) return;
      e.preventDefault();
      e.stopPropagation();
      workspace.beginManipulation(platformId);
      if (st.locked) {
        showToast(`${spec.name} is LOCKED. Unlock it first to move.`, 'warn');
        workspace.endManipulation();
        return;
      }
      let lastX = e.clientX;
      let lastY = e.clientY;
      headEl.setPointerCapture?.(e.pointerId);
      const onMove = (mv) => {
        const dx = mv.clientX - lastX;
        const dy = mv.clientY - lastY;
        lastX = mv.clientX;
        lastY = mv.clientY;
        workspace.moveScreen(platformId, dx, dy);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        workspace.endManipulation();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // Resize handle
    const resEl = card.querySelector('.holo-resize');
    resEl.addEventListener('pointerdown', (e) => {
      const st = workspace.screens.get(platformId);
      if (!st) return;
      e.preventDefault();
      e.stopPropagation();
      workspace.beginManipulation(platformId);
      if (st.locked) {
        showToast(`${spec.name} is LOCKED. Unlock it first to resize.`, 'warn');
        workspace.endManipulation();
        return;
      }
      let lastX = e.clientX;
      let lastY = e.clientY;
      const onMove = (mv) => {
        const dw = mv.clientX - lastX;
        const dh = mv.clientY - lastY;
        lastX = mv.clientX;
        lastY = mv.clientY;
        workspace.resizeScreen(platformId, dw, dh);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        workspace.endManipulation();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    stageEl.appendChild(card);
    return {
      el: card,
      badgeEl: card.querySelector('[data-role="badge"]'),
      bodyEl: card.querySelector('[data-role="body"]'),
      footEl: card.querySelector('[data-role="foot"]'),
      lastBodyKey: '',
      feedLoading: false,
    };
  }

  async function triggerPublicFeedLoad(platformId, customQuery = null) {
    const st = workspace.screens.get(platformId);
    const node = cardNodes.get(platformId);
    if (!st || !node) return;
    if (customQuery !== null) st.publicQuery = customQuery;
    node.feedLoading = true;
    node.lastBodyKey = '';
    renderCardContent(platformId, st, node);
    const res = await authManager.fetchRealPublicFeed(platformId, st.publicQuery);
    st.liveFeedData = res;
    node.feedLoading = false;
    node.lastBodyKey = '';
    renderCardContent(platformId, st, node);
  }

  function renderCardContent(platformId, st, node) {
    const spec = getPlatformSpec(platformId);
    const conn = authManager.connections[platformId];
    const masked = Boolean(st.privacyMasked || workspace.globalPrivacyMask);
    const isSuspended = !st.open || st.minimized;

    // §10 Suspend rendering & media completely when closed or minimized!
    if (isSuspended) {
      if (node.lastBodyKey !== 'SUSPENDED') {
        node.bodyEl.innerHTML = '';
        node.lastBodyKey = 'SUSPENDED';
      }
      return;
    }

    // Update badge & footer metadata
    node.badgeEl.textContent = conn.status;
    node.badgeEl.className = `holo-badge ${badgeClass(conn.status)}`;
    node.footEl.innerHTML = `
      <span class="foot-meta">${conn.verifiedAccountHandle ? `Verified: ${esc(conn.verifiedAccountHandle)}` : esc(spec.group === 'ORIGINAL_7' ? 'Original 7' : 'Extended 8')}</span>
      <span class="foot-meta">Zoom ${Math.round(st.contentZoom * 100)}% · ${st.muted ? '🔇 Muted' : `🔊 ${st.volume}%`} · ${st.inOrbit && !st.orbitStopped ? 'Orbiting' : (st.locked ? 'Locked' : (st.pinned ? 'Pinned' : 'Held'))}</span>
    `;

    // Button active states
    node.el.querySelector('[data-act="pin"]').classList.toggle('active', st.pinned);
    node.el.querySelector('[data-act="lock"]').classList.toggle('active', st.locked);
    node.el.querySelector('[data-act="max"]').classList.toggle('active', st.maximized);
    node.el.querySelector('[data-act="full"]').classList.toggle('active', workspace.fullscreenId === platformId);

    // Apply independent content zoom
    node.bodyEl.style.transform = `scale(${st.contentZoom})`;
    node.bodyEl.style.transformOrigin = 'top left';
    node.bodyEl.style.width = `${(100 / st.contentZoom).toFixed(2)}%`;

    if (masked) {
      const k = `MASKED:${platformId}`;
      if (node.lastBodyKey !== k) {
        node.lastBodyKey = k;
        node.bodyEl.innerHTML = `
          <div class="privacy-veil">
            <div class="pv-icon">🛡️</div>
            <div class="pv-title">Privacy Screen Active</div>
            <p class="pv-sub">${esc(spec.name)} content hidden from observers inside Aurelia (§9).</p>
            <button type="button" class="oi-btn oi-btn-gold" data-unmask="${platformId}">Reveal Screen</button>
          </div>
        `;
        node.bodyEl.querySelector('[data-unmask]')?.addEventListener('click', () => {
          if (workspace.globalPrivacyMask) workspace.togglePrivacyMask(null);
          else workspace.togglePrivacyMask(platformId);
        });
      }
      return;
    }

    // 1. YOUTUBE — Real Official Privacy-Enhanced Embed + Independent Playback/Audio + Real Google OAuth Option!
    if (platformId === 'youtube') {
      const vid = st.activeVideoId || spec.sampleVideos[0].id;
      const bodyKey = `YT:${vid}:${st.muted}:${st.playing}:${conn.status}:${conn.verifiedAccountHandle || ''}`;
      if (node.lastBodyKey === bodyKey) return;
      node.lastBodyKey = bodyKey;
      const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?enablejsapi=1&mute=${st.muted ? 1 : 0}&rel=0`;
      node.bodyEl.innerHTML = `
        <div class="yt-wrap">
          ${st.playing
            ? `<iframe class="yt-iframe" src="${embedUrl}" title="YouTube Official Embed" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
            : `<div class="yt-paused-box"><span>⏸ Playback Paused by Resident</span><button type="button" class="oi-btn oi-btn-gold" data-yt-resume>Resume Official Embed</button></div>`}
          <div class="yt-controls">
            <div class="yt-video-pills">
              ${spec.sampleVideos.map((v, i) => `<button type="button" class="mini-pill ${v.id === vid ? 'active' : ''}" data-vid="${v.id}">Clip ${i + 1}</button>`).join('')}
            </div>
            <div class="yt-audio-row">
              <button type="button" class="mini-pill" data-yt-play>${st.playing ? '⏸ Pause' : '▶ Play'}</button>
              <button type="button" class="mini-pill" data-yt-mute>${st.muted ? '🔇 Muted (Default)' : '🔊 Audio On'}</button>
              <button type="button" class="mini-pill" data-yt-oauth>🔐 ${conn.connected ? 'Verified' : 'OAuth'}</button>
              <a class="mini-pill" href="${esc(spec.officialAppUrl)}" target="_blank" rel="noopener noreferrer">↗ App</a>
            </div>
          </div>
          <div class="honest-note">Official YouTube Embed (${esc(conn.status)}). Personal subscriptions & uploads require verified Google OAuth 2.0.</div>
        </div>
      `;
      node.bodyEl.querySelectorAll('[data-vid]').forEach((b) => b.addEventListener('click', () => {
        st.activeVideoId = b.dataset.vid;
        st.playing = true;
        renderCardContent(platformId, st, node);
      }));
      node.bodyEl.querySelector('[data-yt-play]')?.addEventListener('click', () => {
        st.playing = !st.playing;
        renderCardContent(platformId, st, node);
      });
      node.bodyEl.querySelector('[data-yt-resume]')?.addEventListener('click', () => {
        st.playing = true;
        renderCardContent(platformId, st, node);
      });
      node.bodyEl.querySelector('[data-yt-mute]')?.addEventListener('click', () => workspace.toggleMute(platformId));
      node.bodyEl.querySelector('[data-yt-oauth]')?.addEventListener('click', () => openAuthModal(platformId));
      return;
    }

    // 2. LIVE OPEN PUBLIC FEED PLATFORMS (Bluesky ATProto · Reddit Public JSON · Mastodon ActivityPub)
    if (spec.livePublicFetcher) {
      const feed = st.liveFeedData;
      const bodyKey = `FEED:${platformId}:${st.publicQuery}:${node.feedLoading}:${feed?.fetchedAtUtc || 'none'}:${feed?.freshness || ''}:${conn.status}:${conn.verifiedAccountHandle || ''}`;
      if (node.lastBodyKey === bodyKey) return;
      node.lastBodyKey = bodyKey;

      const labelPlaceholder = platformId === 'bluesky' ? 'Handle (e.g. bsky.app)' : (platformId === 'reddit' ? 'Subreddit (e.g. technology)' : 'Hashtag (e.g. technology)');
      node.bodyEl.innerHTML = `
        <div class="feed-box">
          <div class="feed-bar">
            <input type="text" class="feed-input" value="${esc(st.publicQuery)}" placeholder="${labelPlaceholder}" aria-label="${esc(spec.name)} query" />
            <button type="button" class="mini-pill" data-feed-go>↻ Load Live</button>
            <button type="button" class="mini-pill" data-feed-auth>🔐 Auth</button>
          </div>
          ${feed ? `
            <div class="feed-prov">
              <span class="fresh-tag ${freshnessClass(feed.freshness)}">${esc(feed.freshness)}</span>
              <span>${esc(feed.source || spec.name)}</span>
              <span>UTC ${esc((feed.fetchedAtUtc || '').slice(11, 19))}Z</span>
            </div>
          ` : ''}
          <div class="feed-list">
            ${node.feedLoading ? `<div class="feed-empty">Fetching real live public ${esc(spec.name)} data…</div>` : (
              feed && feed.items && feed.items.length
                ? feed.items.map((it) => `
                  <article class="feed-item">
                    <div class="fi-head"><strong>${esc(it.author)}</strong><span>${esc((it.createdAtUtc || '').slice(0, 16).replace('T', ' '))}Z</span></div>
                    <div class="fi-text">${esc(it.text)}</div>
                    <a class="fi-link" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Open on ${esc(spec.name)} ↗</a>
                  </article>
                `).join('')
                : `<div class="feed-empty">${feed?.error ? `Upstream unavailable (${esc(feed.error)}). Zero fabricated posts shown.` : `Click <b>Load Live</b> to fetch real public ${esc(spec.name)} posts ($0.00).`}</div>`
            )}
          </div>
          <div class="honest-note">${esc(spec.officialProtocol)} · Posting/private feed requires verified OAuth.</div>
        </div>
      `;
      const inp = node.bodyEl.querySelector('.feed-input');
      node.bodyEl.querySelector('[data-feed-go]')?.addEventListener('click', () => triggerPublicFeedLoad(platformId, inp.value.trim()));
      inp?.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') triggerPublicFeedLoad(platformId, inp.value.trim()); });
      node.bodyEl.querySelector('[data-feed-auth]')?.addEventListener('click', () => openAuthModal(platformId));
      if (!feed && !node.feedLoading) {
        setTimeout(() => triggerPublicFeedLoad(platformId, st.publicQuery), 60);
      }
      return;
    }

    // 3. ALL OTHER PLATFORMS (Honest Protocol Card + Provider Approval / Paid Gate / External App / Telegram Service)
    const bodyKey = `SPEC:${platformId}:${conn.status}:${conn.verifiedAccountHandle || ''}`;
    if (node.lastBodyKey === bodyKey) return;
    node.lastBodyKey = bodyKey;
    node.bodyEl.innerHTML = `
      <div class="spec-card">
        <div class="spec-status-row">
          <span class="holo-badge ${badgeClass(conn.status)}">${esc(conn.status)}</span>
          <span class="spec-proto">${esc(spec.officialProtocol)}</span>
        </div>
        ${conn.connected
          ? `<div class="spec-verified-box">✅ Connected & Verified as <b>${esc(conn.verifiedAccountHandle)}</b> via ${esc(conn.providerProofEndpoint)}</div>`
          : `<div class="spec-honest-box"><strong>Honest Boundary:</strong> ${esc(spec.commercialRestrictions)}</div>`}
        <div class="spec-list-title">Permitted Now (Without Fake Auth):</div>
        <ul class="spec-ul">${spec.permittedWithoutAuth.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="spec-list-title">External Registration Required for Full OAuth:</div>
        <div class="spec-req">${esc(spec.externalRegistrationRequired)}</div>
        <div class="spec-actions">
          <button type="button" class="oi-btn oi-btn-cyan" data-open-auth>🔐 Authorize / Confirm Action</button>
          <a class="oi-btn oi-btn-ghost" href="${esc(spec.officialAppUrl)}" target="_blank" rel="noopener noreferrer">↗ Official ${esc(spec.name)}</a>
        </div>
      </div>
    `;
    node.bodyEl.querySelector('[data-open-auth]')?.addEventListener('click', () => openAuthModal(platformId));
  }

  function renderCardsStructure() {
    const isMobile = window.innerWidth <= 780;
    for (const [pid, st] of workspace.screens.entries()) {
      let node = cardNodes.get(pid);
      if (st.open && !node) {
        node = createCardElement(pid);
        cardNodes.set(pid, node);
      }
      if (!node) continue;

      const visible = st.open && !st.minimized;
      node.el.style.display = visible ? 'flex' : 'none';
      node.el.classList.toggle('selected', workspace.selectedId === pid);
      node.el.classList.toggle('is-fullscreen', workspace.fullscreenId === pid);
      node.el.classList.toggle('is-pinned', st.pinned);
      node.el.classList.toggle('is-locked', st.locked);
      renderCardContent(pid, st, node);

      if (visible) {
        if (workspace.fullscreenId === pid) {
          node.el.style.width = 'calc(100vw - 28px)';
          node.el.style.height = 'calc(100vh - 134px)';
          node.el.style.left = '14px';
          node.el.style.top = '64px';
          node.el.style.transform = 'none';
          node.el.style.zIndex = '900';
        } else if (isMobile) {
          node.el.style.position = 'relative';
          node.el.style.left = 'auto';
          node.el.style.top = 'auto';
          node.el.style.width = '100%';
          node.el.style.height = '310px';
          node.el.style.transform = 'none';
          node.el.style.zIndex = String(st.zIndex);
        } else {
          node.el.style.position = 'absolute';
          node.el.style.width = `${st.width}px`;
          node.el.style.height = `${st.height}px`;
          node.el.style.left = `calc(50% - ${Math.round(st.width / 2)}px)`;
          node.el.style.top = `calc(50% - ${Math.round(st.height / 2)}px)`;
          const depthScale = Math.max(0.76, Math.min(1.22, 1 + st.z / 760));
          node.el.style.transform = `translate3d(${st.x}px, ${st.y}px, ${st.z}px) rotateY(${st.rotateY}deg) rotateX(${st.tiltX}deg) scale(${depthScale.toFixed(3)})`;
          node.el.style.zIndex = String(st.zIndex + (workspace.selectedId === pid ? 50 : 0));
        }
      }
    }
  }

  function updateOrbitTransformsFast() {
    if (window.innerWidth <= 780) return;
    for (const [pid, st] of workspace.screens.entries()) {
      if (!st.open || st.minimized || workspace.fullscreenId === pid) continue;
      if (!st.inOrbit || st.orbitStopped || st.pinned || st.locked) continue;
      const node = cardNodes.get(pid);
      if (!node) continue;
      const depthScale = Math.max(0.76, Math.min(1.22, 1 + st.z / 760));
      node.el.style.transform = `translate3d(${st.x}px, ${st.y}px, ${st.z}px) rotateY(${st.rotateY}deg) rotateX(${st.tiltX}deg) scale(${depthScale.toFixed(3)})`;
      node.el.style.zIndex = String(Math.round(30 + (st.z + 200) / 10));
    }
  }

  function renderMinimizedDock() {
    const mins = [...workspace.screens.values()].filter((s) => s.open && s.minimized);
    if (!mins.length) {
      minDockEl.innerHTML = '';
      minDockEl.style.display = 'none';
      return;
    }
    minDockEl.style.display = 'flex';
    minDockEl.innerHTML = `<span class="md-label">Suspended (${mins.length}):</span>` + mins.map((s) => {
      const sp = getPlatformSpec(s.platformId);
      return `<button type="button" class="md-pill" data-restore="${s.platformId}">${esc(sp.icon)} ${esc(sp.name)} (Restore)</button>`;
    }).join('');
    minDockEl.querySelectorAll('[data-restore]').forEach((b) => {
      b.addEventListener('click', () => workspace.reopenScreen(b.dataset.restore));
    });
  }

  // === SELECTED SCREEN 22-CONTROL INSPECTOR BAR ===
  function renderSelectedInspector() {
    const sid = workspace.selectedId;
    const st = sid ? workspace.screens.get(sid) : null;
    if (!st || !st.open || st.minimized) {
      inspectorEl.classList.remove('open');
      return;
    }
    const spec = getPlatformSpec(sid);
    inspectorEl.classList.add('open');
    inspectorEl.innerHTML = `
      <div class="ins-title">${esc(spec.icon)} <strong>${esc(spec.name)}</strong> <span class="ins-xy">X:${st.x} Y:${st.y} Z:${st.z} · ${st.width}×${st.height} · Rot:${st.rotateY}°/${st.tiltX}°</span></div>
      <div class="ins-controls">
        <button type="button" class="ic" data-ic="pull" title="Pull closer (+Z)">↙ Pull Closer</button>
        <button type="button" class="ic" data-ic="push" title="Push farther (-Z)">↗ Push Away</button>
        <button type="button" class="ic" data-ic="left" title="Move left">←</button>
        <button type="button" class="ic" data-ic="up" title="Move up">↑</button>
        <button type="button" class="ic" data-ic="down" title="Move down">↓</button>
        <button type="button" class="ic" data-ic="right" title="Move right">→</button>
        <button type="button" class="ic" data-ic="rotL" title="Rotate Left">⟲ Yaw</button>
        <button type="button" class="ic" data-ic="rotR" title="Rotate Right">⟳ Yaw</button>
        <button type="button" class="ic" data-ic="tiltU" title="Tilt Up">⤢ Tilt</button>
        <button type="button" class="ic" data-ic="tiltD" title="Tilt Down">⤣ Tilt</button>
        <button type="button" class="ic" data-ic="grow" title="Resize Larger">⤢ Size+</button>
        <button type="button" class="ic" data-ic="shrink" title="Resize Smaller">⤡ Size−</button>
        <button type="button" class="ic" data-ic="zoomIn" title="Zoom Content In">🔍+</button>
        <button type="button" class="ic" data-ic="zoomOut" title="Zoom Content Out">🔍−</button>
        <button type="button" class="ic ${st.orbitStopped ? 'active' : ''}" data-ic="stop">⏹ Stop</button>
        <button type="button" class="ic ${st.pinned ? 'active' : ''}" data-ic="pin">📌 Pin</button>
        <button type="button" class="ic ${st.locked ? 'active' : ''}" data-ic="lock">🔒 Lock</button>
        <button type="button" class="ic" data-ic="mute">${st.muted ? '🔇 Muted' : '🔊 Audio'}</button>
        <input type="range" class="ins-vol" min="0" max="100" value="${st.volume}" title="Independent Volume" aria-label="Volume" />
        <button type="button" class="ic ${st.privacyMasked ? 'active' : ''}" data-ic="mask">🛡️ Mask</button>
        <button type="button" class="ic" data-ic="orbit">◎ Orbit</button>
      </div>
    `;
    inspectorEl.querySelectorAll('[data-ic]').forEach((b) => b.addEventListener('click', () => {
      const c = b.dataset.ic;
      if (c === 'pull') workspace.bringScreenCloser(sid, 120);
      else if (c === 'push') workspace.pushScreenFarther(sid, 100);
      else if (c === 'left') workspace.moveScreen(sid, -60, 0);
      else if (c === 'right') workspace.moveScreen(sid, 60, 0);
      else if (c === 'up') workspace.moveScreen(sid, 0, -45);
      else if (c === 'down') workspace.moveScreen(sid, 0, 45);
      else if (c === 'rotL') workspace.rotateAndTiltScreen(sid, -8, 0);
      else if (c === 'rotR') workspace.rotateAndTiltScreen(sid, 8, 0);
      else if (c === 'tiltU') workspace.rotateAndTiltScreen(sid, 0, 6);
      else if (c === 'tiltD') workspace.rotateAndTiltScreen(sid, 0, -6);
      else if (c === 'grow') workspace.resizeScreen(sid, 55, 40);
      else if (c === 'shrink') workspace.resizeScreen(sid, -55, -40);
      else if (c === 'zoomIn') workspace.zoomScreenContent(sid, 0.15);
      else if (c === 'zoomOut') workspace.zoomScreenContent(sid, -0.15);
      else if (c === 'stop') workspace.stopIndividualScreen(sid);
      else if (c === 'pin') workspace.togglePin(sid);
      else if (c === 'lock') workspace.toggleLock(sid);
      else if (c === 'mute') workspace.toggleMute(sid);
      else if (c === 'mask') workspace.togglePrivacyMask(sid);
      else if (c === 'orbit') workspace.returnToOrbit(sid);
    }));
    inspectorEl.querySelector('.ins-vol')?.addEventListener('input', (e) => {
      workspace.setVolume(sid, Number(e.target.value));
    });
  }

  // === INDEPENDENT MOVABLE & RESIZABLE PRODUCT #501 INFINITY EYE OBSERVATORY PANEL (§7) ===
  const eyePanelEl = document.getElementById('infinity-eye-panel');

  function renderEyePanelChrome() {
    eyePanelEl.classList.toggle('open', eyePanelState.open);
    if (!eyePanelState.open) return;
    if (window.innerWidth > 780) {
      eyePanelEl.style.left = `${eyePanelState.x}px`;
      eyePanelEl.style.top = `${eyePanelState.y}px`;
      eyePanelEl.style.width = `${eyePanelState.width}px`;
      eyePanelEl.style.height = `${eyePanelState.height}px`;
    }
    const catBar = eyePanelEl.querySelector('#eye-cat-bar');
    catBar.innerHTML = INFINITY_EYE_CATEGORIES_16.map((c) => `
      <button type="button" class="eye-cat-pill ${observatory.selectedCategory === c.id ? 'active' : ''}" data-eyecat="${c.id}">
        <span>${String(c.num).padStart(2, '0')}</span> ${esc(c.label)}
      </button>
    `).join('');
    catBar.querySelectorAll('[data-eyecat]').forEach((b) => {
      b.addEventListener('click', () => loadEyeCategory(b.dataset.eyecat));
    });
    renderEyeFeedItems();
  }

  function renderEyeFeedItems() {
    const listEl = eyePanelEl.querySelector('#eye-feed-list');
    const metaEl = eyePanelEl.querySelector('#eye-feed-meta');
    if (eyePanelState.loading) {
      metaEl.innerHTML = `<span class="fresh-tag fresh-cached">LOADING</span> Querying authorized public source…`;
      listEl.innerHTML = `<div class="feed-empty">Contacting live public telemetry endpoint…</div>`;
      return;
    }
    const d = eyePanelState.lastData;
    if (!d) {
      metaEl.innerHTML = `Select any of the 16 categories above.`;
      listEl.innerHTML = '';
      return;
    }
    const q = (observatory.filterText || '').trim().toLowerCase();
    const filtered = (d.items || []).filter((it) => !q || `${it.title} ${it.detail} ${it.source}`.toLowerCase().includes(q));
    metaEl.innerHTML = `
      <span class="fresh-tag ${freshnessClass(d.freshness)}">${esc(d.freshness)}</span>
      <strong>${esc(d.source)}</strong>
      <span>UTC ${esc((d.fetchedAtUtc || '').slice(0, 19).replace('T', ' '))}Z</span>
    `;
    listEl.innerHTML = filtered.length ? filtered.map((it) => `
      <article class="eye-item">
        <div class="ei-top">
          <span class="fresh-tag ${freshnessClass(it.freshness)}">${esc(it.freshness)}</span>
          <span class="ei-ts">${esc((it.timestampUtc || '').slice(0, 19).replace('T', ' '))}Z</span>
        </div>
        <div class="ei-title">${esc(it.title)}</div>
        <div class="ei-detail">${esc(it.detail)}</div>
        <div class="ei-foot">
          <span>Source: ${esc(it.source)}</span>
          ${it.url ? `<a href="${esc(it.url)}" ${it.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>Open ↗</a>` : ''}
        </div>
      </article>
    `).join('') : `<div class="feed-empty">No entries match filter "${esc(observatory.filterText)}".</div>`;
  }

  async function loadEyeCategory(categoryId, { forceRefresh = false } = {}) {
    observatory.selectedCategory = categoryId;
    eyePanelState.loading = true;
    renderEyePanelChrome();
    const data = await observatory.loadCategory(categoryId, { forceRefresh });
    eyePanelState.lastData = data;
    eyePanelState.loading = false;
    renderEyePanelChrome();
    return data;
  }

  // Bind Infinity Eye Panel Drag & Resize & Globe/Strata Controls
  (function initEyePanelControls() {
    const regSel = eyePanelEl.querySelector('#eye-region-select');
    regSel.innerHTML = GLOBE_REGIONS.map((r) => `<option value="${r.id}">${esc(r.label)}</option>`).join('');
    regSel.addEventListener('change', () => {
      const reg = observatory.setRegion(regSel.value);
      scene3d.focusGlobeRegion(reg.lat, reg.lon);
      if (observatory.selectedCategory === 'weather' || observatory.selectedCategory === 'earth_env') {
        loadEyeCategory(observatory.selectedCategory, { forceRefresh: true });
      }
      showToast(`Real Earth Globe focused on ${reg.label}.`);
    });

    eyePanelEl.querySelector('#eye-globe-pause').addEventListener('click', (e) => {
      scene3d.globePaused = !scene3d.globePaused;
      e.currentTarget.textContent = scene3d.globePaused ? '▶ Resume Globe' : '⏸ Pause Globe';
    });
    eyePanelEl.querySelector('#eye-globe-left').addEventListener('click', () => {
      scene3d.globePaused = true;
      scene3d.earthGlobe.rotation.y -= 0.4;
    });
    eyePanelEl.querySelector('#eye-globe-right').addEventListener('click', () => {
      scene3d.globePaused = true;
      scene3d.earthGlobe.rotation.y += 0.4;
    });
    eyePanelEl.querySelector('#eye-globe-zoom').addEventListener('input', (e) => {
      scene3d.setGlobeZoom(Number(e.target.value));
    });
    eyePanelEl.querySelector('#eye-strata-slider').addEventListener('input', (e) => {
      scene3d.setStrataSeparation(Number(e.target.value));
    });
    eyePanelEl.querySelector('#eye-filter-input').addEventListener('input', (e) => {
      observatory.filterText = e.target.value;
      renderEyeFeedItems();
    });
    eyePanelEl.querySelector('#eye-refresh-btn').addEventListener('click', () => {
      loadEyeCategory(observatory.selectedCategory, { forceRefresh: true });
    });
    eyePanelEl.querySelector('#eye-close-btn').addEventListener('click', closeEyePanel);

    const head = eyePanelEl.querySelector('.eye-panel-head');
    head.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      e.preventDefault();
      scene3d.setInteractionLocked(true);
      let lx = e.clientX;
      let ly = e.clientY;
      const onMove = (mv) => {
        eyePanelState.x = Math.max(8, Math.min(window.innerWidth - 260, eyePanelState.x + (mv.clientX - lx)));
        eyePanelState.y = Math.max(58, Math.min(window.innerHeight - 160, eyePanelState.y + (mv.clientY - ly)));
        lx = mv.clientX; ly = mv.clientY;
        eyePanelEl.style.left = `${eyePanelState.x}px`;
        eyePanelEl.style.top = `${eyePanelState.y}px`;
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        scene3d.setInteractionLocked(false);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    const res = eyePanelEl.querySelector('.eye-panel-resize');
    res.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      scene3d.setInteractionLocked(true);
      let lx = e.clientX;
      let ly = e.clientY;
      const onMove = (mv) => {
        eyePanelState.width = Math.max(330, Math.min(820, eyePanelState.width + (mv.clientX - lx)));
        eyePanelState.height = Math.max(300, Math.min(window.innerHeight - 110, eyePanelState.height + (mv.clientY - ly)));
        lx = mv.clientX; ly = mv.clientY;
        eyePanelEl.style.width = `${eyePanelState.width}px`;
        eyePanelEl.style.height = `${eyePanelState.height}px`;
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        scene3d.setInteractionLocked(false);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  })();

  // === MODALS: 15-PLATFORM DRAWER · RESIDENT ISOLATION · PER-PLATFORM EXTERNAL AUTH ===
  const modalBackdrop = document.getElementById('oi-modal-backdrop');
  const modalBox = document.getElementById('oi-modal-box');

  function closeModal() {
    modalBackdrop.classList.remove('open');
    modalBox.innerHTML = '';
    scene3d.setInteractionLocked(false);
  }
  modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });

  function openPlatformsDrawer() {
    scene3d.setInteractionLocked(true);
    modalBackdrop.classList.add('open');
    modalBox.innerHTML = `
      <div class="mod-head">
        <h3>🌐 All 15 Social Platforms · Honest Status Matrix (§5, §6)</h3>
        <button type="button" class="hb" id="mod-x">✕</button>
      </div>
      <p class="mod-sub">Original 7 preserved (01–07) + Extended 8 (08–15, Telegram replaces Messenger per standing Founder ruling). Reopen or add any screen simultaneously.</p>
      <div class="plat-grid">
        ${INFINITY_PLATFORMS_15.map((p) => {
          const st = workspace.screens.get(p.id);
          const conn = authManager.connections[p.id];
          return `
            <div class="plat-row">
              <div class="pr-left">
                <span class="pr-num">${String(p.num).padStart(2, '0')}</span>
                <span class="pr-icon" style="color:${p.accent}">${esc(p.icon)}</span>
                <div>
                  <div class="pr-name">${esc(p.name)} <span class="holo-badge ${badgeClass(conn.status)}">${esc(conn.status)}</span></div>
                  <div class="pr-proto">${esc(p.officialProtocol)}</div>
                </div>
              </div>
              <div class="pr-actions">
                <button type="button" class="mini-pill ${st.open && !st.minimized ? 'active' : ''}" data-toggle-screen="${p.id}">${st.open && !st.minimized ? 'Close' : 'Open Screen'}</button>
                <button type="button" class="mini-pill" data-manage-auth="${p.id}">🔐 Auth</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    modalBox.querySelector('#mod-x').addEventListener('click', closeModal);
    modalBox.querySelectorAll('[data-toggle-screen]').forEach((b) => b.addEventListener('click', () => {
      const pid = b.dataset.toggleScreen;
      const st = workspace.screens.get(pid);
      if (st.open && !st.minimized) workspace.closeScreen(pid);
      else workspace.reopenScreen(pid);
      openPlatformsDrawer();
    }));
    modalBox.querySelectorAll('[data-manage-auth]').forEach((b) => b.addEventListener('click', () => openAuthModal(b.dataset.manageAuth)));
  }

  function openResidentModal() {
    scene3d.setInteractionLocked(true);
    modalBackdrop.classList.add('open');
    const snap = authManager.getSnapshot();
    const unsavedWarn = workspace.hasUnsavedChanges && snap.provadiaSignedIn
      ? `<div class="auth-law-banner" data-role="unsaved-switch-warning"><strong>Unsaved Edits Notice:</strong> Switching residents preserves your uncommitted edits for <b>${esc(snap.residentId)}</b> in a private per-resident memory draft (never discarded, never visible to another resident).</div>`
      : '';
    modalBox.innerHTML = `
      <div class="mod-head">
        <h3>🪪 PROVADIA Resident Identity & Strict Privacy Isolation (§4, §9)</h3>
        <button type="button" class="hb" id="mod-x">✕</button>
      </div>
      <div class="auth-law-banner">
        <strong>Guardian Remediation Active:</strong> Signing into PROVADIA establishes ONLY your isolated resident workspace. It sets <b>0 of 15</b> external social platforms to connected. Resident B can NEVER view Resident A's layout, drafts, feeds, notifications, or provider tokens.
      </div>
      ${unsavedWarn}
      <div class="res-current">
        Current Session: <strong>${snap.provadiaSignedIn ? `${esc(snap.residentDisplayName)} (${esc(snap.residentId)})` : 'Signed Out (Public Guest View)'}</strong>
        · Verified External Accounts: <strong>${snap.verifiedExternalCount}/15</strong>
      </div>
      <div class="res-quick-row">
        <button type="button" class="oi-btn oi-btn-gold" id="btn-res-a">Sign In as Resident A (George)</button>
        <button type="button" class="oi-btn oi-btn-cyan" id="btn-res-b">Switch to Resident B (Elena · Isolated)</button>
      </div>
      <div class="res-custom-row">
        <input type="text" id="res-custom-id" class="oi-input" placeholder="Or enter Resident ID (e.g. resident.marco)" />
        <button type="button" class="oi-btn oi-btn-ghost" id="btn-res-custom">Sign In</button>
      </div>
      <div class="res-danger-row">
        <button type="button" class="oi-btn oi-btn-ghost" id="btn-revoke-all">Disconnect All 15 External Providers</button>
        <button type="button" class="oi-btn oi-btn-rose" id="btn-sign-out">Sign Out & Clear Active View</button>
      </div>
    `;
    modalBox.querySelector('#mod-x').addEventListener('click', closeModal);
    const finishSignIn = (id, name) => {
      authManager.signInProvadia(id, name);
      const restored = workspace.loadForActiveResident();
      updateSaveBannerFromResult(restored);
      syncTopbarControls();
      renderCardsStructure();
      let summary = 'Clean isolated workspace loaded (NO_SAVED_LAYOUT_YET)';
      let toastKind = 'info';
      if (restored.reason === 'LOAD_READ_FAILED') {
        summary = `Storage READ FAILED (${restored.error}) — NOT treated as empty`;
        toastKind = 'err';
      } else if (restored.restoredFromDraft) {
        summary = 'Unsaved in-memory draft restored — click Retry Save to persist';
        toastKind = 'warn';
      } else if (restored.restored) {
        summary = 'Local-only personal workspace restored';
      }
      const draftNote = restored.preservedDraftForResident
        ? ` · Preserved unsaved draft for ${restored.preservedDraftForResident}`
        : '';
      showToast(`Signed into PROVADIA as ${name} (0 external platforms auto-connected · ${summary}${draftNote}).`, toastKind);
      closeModal();
    };
    modalBox.querySelector('#btn-res-a').addEventListener('click', () => finishSignIn('resident.george', 'Founder George'));
    modalBox.querySelector('#btn-res-b').addEventListener('click', () => finishSignIn('resident.elena', 'Resident Elena'));
    modalBox.querySelector('#btn-res-custom').addEventListener('click', () => {
      const v = modalBox.querySelector('#res-custom-id').value.trim();
      if (!v) return;
      finishSignIn(v, v);
    });
    modalBox.querySelector('#btn-revoke-all').addEventListener('click', () => {
      authManager.revokeAllProviders();
      renderCardsStructure();
      showToast('All external platform connections disconnected & revoked cleanly.');
      openResidentModal();
    });
    modalBox.querySelector('#btn-sign-out').addEventListener('click', () => {
      authManager.signOutResident();
      const out = workspace.loadForActiveResident();
      updateSaveBannerFromResult(out);
      syncTopbarControls();
      renderCardsStructure();
      if (out.preservedDraftForResident) {
        showToast(`Signed out. Active view cleared; unsaved draft for ${out.preservedDraftForResident} preserved privately in memory.`, 'warn');
      } else {
        showToast('Signed out of PROVADIA. All active resident state purged.');
      }
      closeModal();
    });
  }

  function openAuthModal(platformId) {
    scene3d.setInteractionLocked(true);
    modalBackdrop.classList.add('open');
    const spec = getPlatformSpec(platformId);
    const conn = authManager.connections[platformId];
    const snap = authManager.getSnapshot();
    const supportsTokenVerify = ['bluesky', 'youtube', 'mastodon'].includes(platformId);

    modalBox.innerHTML = `
      <div class="mod-head">
        <h3>${esc(spec.icon)} ${esc(spec.name)} — Official Authorization & Action Gate (§4–§6)</h3>
        <button type="button" class="hb" id="mod-x">✕</button>
      </div>
      <div class="auth-meta-row">
        <span>Status: <span class="holo-badge ${badgeClass(conn.status)}">${esc(conn.status)}</span></span>
        <span>Resident: <strong>${snap.provadiaSignedIn ? esc(snap.residentDisplayName) : 'Not Signed In'}</strong></span>
      </div>
      <div class="spec-honest-box">
        <div><strong>Official Protocol:</strong> ${esc(spec.officialProtocol)}</div>
        <div><strong>Free Quota / Terms:</strong> ${esc(spec.freeQuota)}</div>
        <div><strong>Restrictions:</strong> ${esc(spec.commercialRestrictions)}</div>
        <div><strong>External OAuth Registration Needed:</strong> ${esc(spec.externalRegistrationRequired)}</div>
      </div>
      <div class="auth-law-banner">
        <strong>Zero Password Collection Policy:</strong> PROVADIA never asks for your ${esc(spec.name)} password. Authorization occurs strictly through official external provider OAuth verification.
      </div>
      ${platformId === 'bluesky' ? `
        <div class="auth-section">
          <label class="auth-lbl">1. Inspect Real Public Bluesky Handle (ATProto Read-Only · PUBLIC CONTENT ONLY):</label>
          <div class="res-custom-row">
            <input type="text" id="auth-bsky-handle" class="oi-input" value="bsky.app" placeholder="e.g. bsky.app" />
            <button type="button" class="oi-btn oi-btn-cyan" id="btn-bsky-public">Verify Public Profile</button>
          </div>
        </div>
      ` : ''}
      ${supportsTokenVerify ? `
        <div class="auth-section">
          <label class="auth-lbl">Official Provider OAuth Access Token Verification (Tested Live Against ${esc(spec.name)} Server):</label>
          <div class="res-custom-row">
            <input type="text" id="auth-oauth-token" class="oi-input" placeholder="Paste official OAuth bearer token (never a password)" />
            <button type="button" class="oi-btn oi-btn-gold" id="btn-verify-oauth">Verify With Provider</button>
          </div>
        </div>
      ` : `
        <div class="auth-section">
          <button type="button" class="oi-btn oi-btn-gold" id="btn-request-oauth">Start Official ${esc(spec.name)} Provider Check</button>
          <a class="oi-btn oi-btn-ghost" href="${esc(spec.officialAppUrl)}" target="_blank" rel="noopener noreferrer">Launch Official ${esc(spec.name)} App ↗</a>
        </div>
      `}
      <div class="auth-section">
        <label class="auth-lbl">Deliberate Resident Confirmation Gate (Required Before Any External Publish / Message):</label>
        <input type="text" id="auth-action-text" class="oi-input" placeholder="Draft message or post text…" />
        <label class="confirm-chk"><input type="checkbox" id="auth-confirm-chk" /> I explicitly confirm I want to perform this external action on ${esc(spec.name)}.</label>
        <div class="res-custom-row">
          <button type="button" class="oi-btn oi-btn-cyan" id="btn-confirm-action">Submit Confirmed Action</button>
          <button type="button" class="oi-btn oi-btn-rose" id="btn-disconnect-plat">Disconnect & Revoke</button>
        </div>
      </div>
      <div id="auth-result-box" class="auth-result-box"></div>
    `;

    const resBox = modalBox.querySelector('#auth-result-box');
    const showRes = (obj) => {
      resBox.textContent = JSON.stringify(obj, null, 2);
      resBox.classList.add('visible');
      renderCardsStructure();
    };

    modalBox.querySelector('#mod-x').addEventListener('click', closeModal);
    modalBox.querySelector('#btn-bsky-public')?.addEventListener('click', async () => {
      const h = modalBox.querySelector('#auth-bsky-handle').value.trim();
      const out = await authManager.verifyExternalProvider('bluesky', { handle: h });
      showRes(out);
    });
    modalBox.querySelector('#btn-verify-oauth')?.addEventListener('click', async () => {
      const tok = modalBox.querySelector('#auth-oauth-token').value.trim();
      const out = await authManager.verifyExternalProvider(platformId, { oauthAccessToken: tok });
      showRes(out);
    });
    modalBox.querySelector('#btn-request-oauth')?.addEventListener('click', async () => {
      const out = await authManager.verifyExternalProvider(platformId, {});
      showRes(out);
    });
    modalBox.querySelector('#btn-confirm-action').addEventListener('click', () => {
      const out = authManager.requestExternalActionConfirmation({
        platformId,
        actionType: 'PUBLISH_OR_SHARE',
        contentPreview: modalBox.querySelector('#auth-action-text').value.trim(),
        confirmedByResident: modalBox.querySelector('#auth-confirm-chk').checked,
      });
      showRes(out);
    });
    modalBox.querySelector('#btn-disconnect-plat').addEventListener('click', () => {
      const out = authManager.disconnectPlatform(platformId);
      showRes(out);
      showToast(`${spec.name} disconnected and revoked.`);
    });
  }

  // === TOPBAR & SOLNIK COMMAND BAR WIRING ===
  const btnOrbitToggle = document.getElementById('btn-orbit-toggle');
  const rngOrbitSpeed = document.getElementById('rng-orbit-speed');
  const lblOrbitSpeed = document.getElementById('lbl-orbit-speed');
  const btnOrbitReverse = document.getElementById('btn-orbit-reverse');
  const selLayout = document.getElementById('sel-layout');
  const btnReducedMotion = document.getElementById('btn-reduced-motion');
  const btnPrivacyAll = document.getElementById('btn-privacy-all');
  const btnResident = document.getElementById('btn-resident');

  selLayout.innerHTML = WORKSPACE_LAYOUTS_8.map((l) => `<option value="${l.id}">${esc(l.label)}</option>`).join('');

  function syncTopbarControls() {
    btnOrbitToggle.textContent = workspace.orbitPaused ? '▶ Resume Orbit' : '⏸ Pause Orbit';
    btnOrbitToggle.classList.toggle('active', workspace.orbitPaused);
    rngOrbitSpeed.value = String(workspace.orbitSpeed);
    lblOrbitSpeed.textContent = `${workspace.orbitSpeed.toFixed(1)}×`;
    btnOrbitReverse.textContent = workspace.orbitDirection === 1 ? '⇄ CW' : '⇄ CCW';
    selLayout.value = workspace.activeLayout;
    btnReducedMotion.classList.toggle('active', workspace.reducedMotion);
    btnPrivacyAll.classList.toggle('active', workspace.globalPrivacyMask);
    const snap = authManager.getSnapshot();
    btnResident.textContent = snap.provadiaSignedIn
      ? `🪪 ${snap.residentDisplayName} (${snap.verifiedExternalCount}/15)`
      : '🪪 Sign In (PROVADIA)';
  }

  btnOrbitToggle.addEventListener('click', () => {
    if (workspace.orbitPaused) workspace.resumeOrbit();
    else workspace.pauseOrbit();
  });
  rngOrbitSpeed.addEventListener('input', () => workspace.setOrbitSpeed(Number(rngOrbitSpeed.value)));
  btnOrbitReverse.addEventListener('click', () => workspace.reverseOrbit());
  selLayout.addEventListener('change', () => {
    const out = workspace.applyLayout(selLayout.value);
    if (out && out.errorCode === 'LOAD_READ_FAILED') {
      updateSaveBannerFromResult(out);
      showToast(`Storage read failed (${out.error}) — NOT treated as empty.`, 'err');
    } else {
      showToast(`Applied layout: ${WORKSPACE_LAYOUTS_8.find((x) => x.id === selLayout.value)?.label || selLayout.value}`);
    }
  });
  btnReducedMotion.addEventListener('click', () => {
    workspace.setReducedMotion(!workspace.reducedMotion);
    showToast(`Reduced Motion ${workspace.reducedMotion ? 'ENABLED' : 'DISABLED'}.`);
  });
  btnPrivacyAll.addEventListener('click', () => {
    workspace.togglePrivacyMask(null);
    showToast(`Workspace Privacy Mask ${workspace.globalPrivacyMask ? 'ACTIVE' : 'OFF'}.`);
  });

  const saveBanner = document.getElementById('workspace-save-banner');
  const saveBannerText = document.getElementById('workspace-save-banner-text');
  const btnRetrySave = document.getElementById('btn-retry-save');
  const btnDismissSaveBanner = document.getElementById('btn-dismiss-save-banner');
  let bannerRetryAction = 'SAVE'; // 'SAVE' | 'LOAD'

  function updateSaveBannerFromResult(r) {
    if (!saveBanner || !saveBannerText || !r) return;
    if (r.errorCode === 'LOAD_READ_FAILED' || r.reason === 'LOAD_READ_FAILED') {
      bannerRetryAction = 'LOAD';
      saveBanner.dataset.state = 'LOAD_READ_FAILED';
      saveBannerText.textContent = `Storage Read Failed (${r.error || 'LOAD_READ_FAILED'}) — Could not read saved layout (NOT treated as missing). Click Retry Load or Save Current.`;
      if (btnRetrySave) { btnRetrySave.textContent = 'Retry Load'; btnRetrySave.style.display = 'inline-flex'; }
      saveBanner.classList.add('visible');
    } else if (r.restoredFromDraft) {
      bannerRetryAction = 'SAVE';
      saveBanner.dataset.state = 'UNSAVED_DRAFT_RESTORED';
      saveBannerText.textContent = `Unsaved edits for ${r.residentId} restored from private in-memory draft (not yet persisted to browser storage). Click Retry Save to persist locally.`;
      if (btnRetrySave) { btnRetrySave.textContent = 'Retry Save'; btnRetrySave.style.display = 'inline-flex'; }
      saveBanner.classList.add('visible');
    } else if (r.ok && r.savedAtUtc) {
      bannerRetryAction = 'SAVE';
      saveBanner.dataset.state = 'SAVED_LOCAL_ONLY';
      saveBannerText.textContent = `Saved locally in this browser for ${r.residentId} (${r.screenCount ?? workspace.getOpenScreens().length} screens · ${r.savedAtUtc}) · Local-only persistence (not synced to server).`;
      if (btnRetrySave) btnRetrySave.style.display = 'none';
      saveBanner.classList.add('visible');
    } else if (r.errorCode === 'STORAGE_WRITE_FAILED') {
      bannerRetryAction = 'SAVE';
      saveBanner.dataset.state = 'SAVE_FAILED';
      saveBannerText.textContent = `Save Failed (${r.errorName}: ${r.errorMessage}) — Local browser storage rejected the write. Your unsaved workspace edits remain retained in memory.`;
      if (btnRetrySave) { btnRetrySave.textContent = 'Retry Save'; btnRetrySave.style.display = 'inline-flex'; }
      saveBanner.classList.add('visible');
    } else if (r.errorCode === 'SIGN_IN_REQUIRED' || r.reason === 'SIGNED_OUT' || r.reason === 'NO_SAVED_LAYOUT_YET') {
      saveBanner.classList.remove('visible');
    }
  }

  function attemptWorkspaceSave(source = 'TOOLBAR') {
    const r = workspace.savePersonalArrangement();
    updateSaveBannerFromResult(r);
    if (r.ok) {
      showToast(`Saved locally in this browser for ${r.residentId} (${r.screenCount} screens · local-only storage, not server-synced).`, 'ok');
    } else if (r.errorCode === 'STORAGE_WRITE_FAILED') {
      showToast(`Save FAILED (${r.errorName}: ${r.errorMessage}). Unsaved edits retained — click Retry Save.`, 'err');
    } else {
      showToast('Sign into PROVADIA first to save your personal workspace locally.', 'warn');
      if (source === 'TOOLBAR') openResidentModal();
    }
    syncTopbarControls();
    return r;
  }

  document.getElementById('btn-save-layout').addEventListener('click', () => attemptWorkspaceSave('TOOLBAR'));
  btnRetrySave?.addEventListener('click', () => {
    if (bannerRetryAction === 'LOAD') {
      const r = workspace.loadForActiveResident();
      updateSaveBannerFromResult(r);
      syncTopbarControls();
      renderCardsStructure();
    } else {
      attemptWorkspaceSave('RETRY');
    }
  });
  btnDismissSaveBanner?.addEventListener('click', () => saveBanner?.classList.remove('visible'));
  document.getElementById('btn-reset-layout').addEventListener('click', () => {
    workspace.resetLayout();
    scene3d.resetCameraView();
    showToast('Returned all screens to original 7-screen Aurelia orbit.');
  });
  document.getElementById('btn-open-eye').addEventListener('click', () => {
    if (eyePanelState.open) closeEyePanel();
    else openEyePanel(observatory.selectedCategory || 'seismic');
  });
  document.getElementById('btn-platforms-15').addEventListener('click', openPlatformsDrawer);
  btnResident.addEventListener('click', openResidentModal);

  // SOLNIK Workspace Assistant Bar (§8)
  const solnikInput = document.getElementById('solnik-input');
  const solnikReply = document.getElementById('solnik-reply');
  async function runSolnikCommand(text) {
    const out = await solnik.handleCommand(text);
    solnikReply.textContent = `SOLNIK: ${out.reply}`;
    solnikReply.classList.add('visible');
    solnikReply.dataset.ok = String(out.ok);
    if (out.action === 'SAVE_ARRANGEMENT' && out.ok) {
      updateSaveBannerFromResult({ ok: true, residentId: authManager.getSnapshot().residentId, screenCount: workspace.getOpenScreens().length, savedAtUtc: workspace.lastSavedAtUtc });
    } else if (out.action === 'SAVE_ARRANGEMENT_FAILED') {
      updateSaveBannerFromResult({ ok: false, errorCode: 'STORAGE_WRITE_FAILED', errorName: 'StorageError', errorMessage: workspace.lastSaveError || 'Write failed' });
    }
    syncTopbarControls();
    renderCardsStructure();
    return out;
  }
  document.getElementById('solnik-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = solnikInput.value.trim();
    if (!v) return;
    await runSolnikCommand(v);
    solnikInput.value = '';
  });
  document.querySelectorAll('[data-solnik-chip]').forEach((b) => {
    b.addEventListener('click', () => runSolnikCommand(b.dataset.solnikChip));
  });

  // Keyboard Accessibility Controls for Selected Screen (§2, §10)
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (e.key === 'Escape') {
      if (modalBackdrop.classList.contains('open')) { closeModal(); return; }
      if (workspace.fullscreenId) { workspace.toggleFullscreen(workspace.fullscreenId); return; }
    }
    const sid = workspace.selectedId;
    if (!sid) return;
    if (e.key === 'ArrowLeft')  { e.preventDefault(); e.shiftKey ? workspace.rotateAndTiltScreen(sid, -6, 0) : workspace.moveScreen(sid, -40, 0); }
    if (e.key === 'ArrowRight') { e.preventDefault(); e.shiftKey ? workspace.rotateAndTiltScreen(sid, 6, 0) : workspace.moveScreen(sid, 40, 0); }
    if (e.key === 'ArrowUp')    { e.preventDefault(); e.shiftKey ? workspace.rotateAndTiltScreen(sid, 0, 5) : workspace.moveScreen(sid, 0, -35); }
    if (e.key === 'ArrowDown')  { e.preventDefault(); e.shiftKey ? workspace.rotateAndTiltScreen(sid, 0, -5) : workspace.moveScreen(sid, 0, 35); }
    if (e.key === '+' || e.key === '=') workspace.bringScreenCloser(sid, 80);
    if (e.key === '-') workspace.pushScreenFarther(sid, 80);
    if (e.key === ']') workspace.zoomScreenContent(sid, 0.1);
    if (e.key === '[') workspace.zoomScreenContent(sid, -0.1);
  });

  window.addEventListener('resize', () => renderCardsStructure());

  workspace.applyLayout('SEVEN_ORIGINAL');
  syncTopbarControls();
  renderCardsStructure();

  let prev = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
    prev = now;
    workspace.tickOrbit(dt);
    updateOrbitTransformsFast();
    scene3d.tick(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.PROVADIA_INFINITY_V34 = {
    version: 'v40.0.0-rc1',
    attemptWorkspaceSave,
    discardUnsavedDraft: () => workspace.discardUnsavedDraft(),
    HONEST_CONNECTION_STATES,
    INFINITY_PLATFORMS_15,
    INFINITY_EYE_CATEGORIES_16,
    WORKSPACE_LAYOUTS_8,
    authManager,
    workspace,
    observatory,
    solnik,
    scene3d,
    eyePanelState,
    openEyePanel,
    closeEyePanel,
    loadEyeCategory,
    runSolnikCommand,
    openPlatformsDrawer,
    openResidentModal,
    openAuthModal,
    closeModal,
    triggerPublicFeedLoad,
    moveEyePanel(x, y) {
      eyePanelState.x = x; eyePanelState.y = y;
      renderEyePanelChrome();
    },
    resizeEyePanel(w, h) {
      eyePanelState.width = w; eyePanelState.height = h;
      renderEyePanelChrome();
    },
    getMountedIframeCount() {
      return document.querySelectorAll('.holo-card iframe').length;
    },
    getFullDiagnostics() {
      return {
        version: 'v40.0.0-rc1',
        auth: authManager.getSnapshot(),
        workspace: workspace.getStateSummary(),
        eyePanel: {
          open: eyePanelState.open,
          x: eyePanelState.x,
          y: eyePanelState.y,
          width: eyePanelState.width,
          height: eyePanelState.height,
          selectedCategory: observatory.selectedCategory,
          region: observatory.region.id,
          strataSeparation: scene3d.strataSeparation,
          globePaused: scene3d.globePaused,
          globeZoom: scene3d.globeZoom,
          lastFreshness: eyePanelState.lastData?.freshness || null,
          lastItemCount: eyePanelState.lastData?.items?.length || 0,
        },
        camera: {
          interactionLocked: scene3d.interactionLocked,
          camRadius: scene3d.camRadius,
          camYaw: scene3d.camYaw,
        },
        mountedIframeCount: document.querySelectorAll('.holo-card iframe').length,
      };
    },
  };

  return window.PROVADIA_INFINITY_V34;
}
