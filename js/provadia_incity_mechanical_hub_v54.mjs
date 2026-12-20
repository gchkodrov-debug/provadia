// PROVADIA v54.0.0-MASTER-CIVILIZATION-LIVE — 2-State In-City Mechanical Hub Overlay
// Floats purely above the untouched v53.0.0 WebGL2 3D Celestial Citadel / Classic Cities canvas.
import { initSolnikMuteGuardV54 } from './provadia_voice_mute_guard_v54.mjs';

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function playMechanicalGearLatch(opening) {
  try {
    if (window.__PROVADIA_VOICE_MUTED__) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = window.__PROVADIA_HUB_AUDIO__ || new AudioCtx();
    window.__PROVADIA_HUB_AUDIO__ = ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    window.__PROVADIA_MASTER_GAINS__ = window.__PROVADIA_MASTER_GAINS__ || [];
    if (!window.__PROVADIA_MASTER_GAINS__.includes(master)) {
      window.__PROVADIA_MASTER_GAINS__.push(master);
    }

    // Brass escapement clicks (0..220ms)
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(opening ? 320 + i * 95 : 540 - i * 85, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.055);
    }

    // Sapphire harmonic chime (220..400ms)
    const chime = ctx.createOscillator();
    const cg = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(opening ? 660 : 440, now + 0.2);
    chime.frequency.exponentialRampToValueAtTime(opening ? 880 : 330, now + 0.4);
    cg.gain.setValueAtTime(0.001, now + 0.2);
    cg.gain.exponentialRampToValueAtTime(0.18, now + 0.24);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    chime.connect(cg);
    cg.connect(master);
    chime.start(now + 0.2);
    chime.stop(now + 0.41);
  } catch (_) {}
}

export async function mountInCityMechanicalHubV54(bridge = {}) {
  initSolnikMuteGuardV54();

  // Avoid duplicate mounts
  let root = document.getElementById('provadia-v54-hub');
  if (root) return window.__PROVADIA_HUB_V54__;

  let catalog = null;
  try {
    const res = await fetch('/config/provadia_catalog_v59.json', { cache: 'no-cache' });
    catalog = res.ok ? await res.json() : await fetch('/config/provadia_catalog_v58.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : fetch('/config/provadia_catalog_v54.json', { cache: 'no-cache' }).then((x) => x.json())));
  } catch (err) {
    console.warn('[v54-hub] Failed to fetch catalog JSON, using minimal fallback:', err);
    catalog = { worlds: [], imperialIslands: [], orbitalUnits: [], ancientMachineIslands: [], celestialPlanets: [], wonderPlanets: [], earthCorridors: [], v59FrontierRealms: [], socialChannels10: [], superSuites: [], standaloneSoftwares: [], onejobkitsPdfs: [] };
  }

  let matrix = null;
  try {
    const mRes = await fetch('/config/world_29_software_matrix_v54.json', { cache: 'no-cache' });
    matrix = await mRes.json();
  } catch (_) {
    matrix = { worlds: {} };
  }

  document.body.classList.add('v54-hub-active');

  // Cleanly suppress any legacy fixed floating HUD bars on /?stay=city&enter=1 so State 1 & State 2 have zero overlap
  const ALLOWED_BODY_IDS = new Set([
    'view',
    'provadia-v54-hub',
    'landing-veil',
    'v54-town-book-stand',
    'v54-world-software-dock',
  ]);
  const tagLegacyFloatingChrome = () => {
    try {
      document.querySelectorAll('[data-channel-count="10"]').forEach((bar) => {
        bar.setAttribute('data-v54-superseded', '1');
        if (bar.parentElement && bar.parentElement !== document.body && getComputedStyle(bar.parentElement).position === 'fixed') {
          bar.parentElement.setAttribute('data-v54-superseded', '1');
        }
      });
      for (const el of document.body.children) {
        if (!el || el.nodeType !== 1) continue;
        if (ALLOWED_BODY_IDS.has(el.id)) continue;
        const tag = el.tagName.toLowerCase();
        if (tag === 'canvas' || tag === 'script' || tag === 'style' || tag === 'link') continue;
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed' || /hud|bar|orb|pill|follow|celestial|agent|banner/i.test(`${el.id} ${el.className}`)) {
          el.setAttribute('data-v54-superseded', '1');
        }
      }
    } catch (_) {}
  };
  tagLegacyFloatingChrome();
  const hubObs = new MutationObserver(() => tagLegacyFloatingChrome());
  hubObs.observe(document.body, { childList: true });

  const state = {
    hubState: 'collapsed', // State 1 default: Pure Immersion ('collapsed' vs 'expanded')
    dirTab: 'worlds',      // 'worlds' | 'islands' | 'orbit'
    search: '',
    activeCityLabel: 'W01 ATLANTIS',
    lightingPreset: 'GOLDEN',
    selectedKind: 'world', // 'world' | 'island' | 'orbit'
    selectedWorldCode: 'W13', // Right inspector defaults to W13 Social Media Universe
    selectedIslandId: 'IA-01',
    selectedOrbitId: (catalog.orbitalUnits[0] && catalog.orbitalUnits[0].unitId) || 'SKY-APT-01',
    selectedRoomNum: 1,
    fpsEstimate: 60,
  };

  root = document.createElement('div');
  root.id = 'provadia-v54-hub';
  root.setAttribute('data-hub-state', state.hubState);
  root.innerHTML = `
    <div class="v54-medallion-cluster" role="region" aria-label="Mechanical City Hub Toggle">
      <div class="v54-wing v54-wing-left" id="v54-wing-left">PROVADIA • ${escapeHtml(state.activeCityLabel)}</div>
      <button type="button" class="v54-iris-btn" id="v54-iris-medallion-btn" aria-expanded="false" title="Toggle City Command Hub (Hotkey: H)">
        <svg class="v54-iris-svg" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id="v54GoldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fff2b2"/>
              <stop offset="50%" stop-color="#d4af37"/>
              <stop offset="100%" stop-color="#7a5812"/>
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="45" fill="none" stroke="url(#v54GoldGrad)" stroke-width="3"/>
          <circle cx="50" cy="50" r="36" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="6 4"/>
          <path d="M50 14 L60 36 L85 36 L65 50 L74 75 L50 61 L26 75 L35 50 L15 36 L40 36 Z" fill="rgba(212,175,55,0.22)" stroke="url(#v54GoldGrad)" stroke-width="1.8"/>
          <circle cx="50" cy="50" r="14" fill="#061224" stroke="#f6d878" stroke-width="2.2"/>
          <circle cx="50" cy="50" r="5" fill="#38bdf8"/>
        </svg>
        <span class="v54-iris-label" id="v54-iris-btn-text">ACTIVATE CITY HUB</span>
      </button>
      <div class="v54-wing v54-wing-right" id="v54-wing-right">ALL PANELS HIDDEN</div>
    </div>

    <div class="v54-flight-compass" id="v54-flight-compass">
      <span class="v54-compass-dot" aria-hidden="true"></span>
      <span id="v54-compass-text">WASD / FLIGHT • 60 FPS</span>
    </div>

    <div class="v54-hub-expanded-layer" id="v54-expanded-layer">
      <nav class="v54-crown-bar" aria-label="Primary City Teleport & Tools">
        <button type="button" class="v54-crown-btn" data-city-nav="CITY_01_ATLANTIS">01 ATLANTIS</button>
        <button type="button" class="v54-crown-btn" data-city-nav="CITY_02_AURELIA">13 AURELIA SOCIAL</button>
        <button type="button" class="v54-crown-btn" data-city-nav="CITY_03_SOLNITSATA">03 SOLNITSATA</button>
        <button type="button" class="v54-crown-btn is-active" data-city-nav="SKY_ORBIT_V53">SKY-ORBIT CITADEL</button>
        <div class="v54-light-dial" role="group" aria-label="Lighting Dial">
          <button type="button" data-light="DAY">DAY</button>
          <button type="button" class="is-active" data-light="GOLDEN">GOLDEN</button>
          <button type="button" data-light="NIGHT">NIGHT</button>
        </div>
        <button type="button" class="v54-crown-btn" id="v54-open-sw97-btn">136 LIVING SOFTWARES</button>
        <a class="v54-crown-btn" href="/planets/cp10_live_observatory.html">CP-10 OBSERVATORY</a>
        <a class="v54-crown-btn" href="/earth_cities/">177 EARTH CITIES</a>
        <a class="v54-crown-btn" href="/living_book.html">LIVING BOOK (101)</a>
        <a class="v54-crown-btn" href="/blockchain.html">CHAIN 777111</a>
        <a class="v54-crown-btn" href="/passport.html">CITIZEN PASSPORT</a>
        <button type="button" class="v54-crown-btn" id="v54-mute-btn" data-solnik-mute="1">🔊 VOICE ON</button>
      </nav>

      <aside class="v54-left-rack" aria-label="Civilization Directory Rack">
        <div class="v54-rack-tabs" style="flex-wrap:wrap;gap:4px;">
          <button type="button" class="v54-rack-tab is-active" data-dir-tab="worlds">29 WORLDS</button>
          <button type="button" class="v54-rack-tab" data-dir-tab="islands">30 ISLANDS</button>
          <button type="button" class="v54-rack-tab" data-dir-tab="machines">7 MACHINES</button>
          <button type="button" class="v54-rack-tab" data-dir-tab="planets">18 PLANETS</button>
          <button type="button" class="v54-rack-tab" data-dir-tab="earth">177 EARTH / ZOO</button>
          <button type="button" class="v54-rack-tab" data-dir-tab="frontier">v59 FRONTIER</button>
          <button type="button" class="v54-rack-tab" data-dir-tab="orbit">94 ORBIT</button>
        </div>
        <div class="v54-rack-search">
          <input type="search" id="v54-dir-search" placeholder="Search 29 Worlds, 30 IA, AM-01..07, CP-01..11, 177 Earth, 108 Zoo..." aria-label="Filter Civilization Directory"/>
        </div>
        <div class="v54-rack-list" id="v54-dir-list"></div>
      </aside>

      <aside class="v54-right-inspector" id="v54-right-inspector" aria-label="Active World Inspector"></aside>

      <footer class="v54-bottom-keybar" role="navigation" aria-label="Six Quick Action Keys">
        <a class="v54-keybar-btn" href="/my_home.html">MY HOME (WA13)</a>
        <a class="v54-keybar-btn" href="/mint.html">LIVING MINT ($245/$196)</a>
        <button type="button" class="v54-keybar-btn" id="v54-keybar-sw-btn">136 SOFTWARES</button>
        <a class="v54-keybar-btn" href="/walkin_estates/">3-MODE CASTLES</a>
        <a class="v54-keybar-btn" href="/sanctuaries/">108 SANCTUARIES</a>
        <a class="v54-keybar-btn" href="/support_panel.html">CUSTOMER SUPPORT</a>
      </footer>
    </div>

    <div class="v54-modal-backdrop" id="v54-sw97-modal" role="dialog" aria-modal="true" aria-label="136 Living Softwares Showroom">
      <div class="v54-modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid rgba(212,175,55,0.35);padding-bottom:12px;margin-bottom:14px;">
          <div>
            <div class="v54-insp-kicker">PERPETUAL ONE-TIME LICENSE • ZERO HOUSE AI BURN • -10% COIN & CHAIN 777111 (-20% ON WA03 MINT)</div>
            <h2 style="margin:4px 0 0;font-family:var(--v54-font-serif);color:#f6d878;font-size:20px;">136 LIVING SOFTWARES CATALOG (5x 20-IN-1 = 100 BLADES + 26 STANDALONE + 10 PDFS)</h2>
          </div>
          <button type="button" class="v4-btn" id="v54-close-sw97-btn">CLOSE</button>
        </div>
        <div id="v54-sw97-body"></div>
      </div>
    </div>
  `;

  document.body.appendChild(root);

  const irisBtn = root.querySelector('#v54-iris-medallion-btn');
  const irisLabel = root.querySelector('#v54-iris-btn-text');
  const wingLeft = root.querySelector('#v54-wing-left');
  const wingRight = root.querySelector('#v54-wing-right');
  const dirList = root.querySelector('#v54-dir-list');
  const dirSearch = root.querySelector('#v54-dir-search');
  const insp = root.querySelector('#v54-right-inspector');
  const swModal = root.querySelector('#v54-sw97-modal');
  const swBody = root.querySelector('#v54-sw97-body');

  function updateWings() {
    wingLeft.textContent = `PROVADIA • ${state.activeCityLabel}`;
    if (state.hubState === 'expanded') {
      wingRight.textContent = 'COMMAND DECK • 29 WORLDS / 30 IA / 7 AM / 18 PLANETS / 177 EARTH';
      irisLabel.textContent = 'DEACTIVATE — HIDE ALL';
      irisBtn.setAttribute('aria-expanded', 'true');
    } else {
      wingRight.textContent = 'ALL PANELS HIDDEN';
      irisLabel.textContent = 'ACTIVATE CITY HUB';
      irisBtn.setAttribute('aria-expanded', 'false');
    }
    root.setAttribute('data-hub-state', state.hubState);
  }

  function renderDirectory() {
    const q = state.search.trim().toLowerCase();
    let html = '';
    if (state.dirTab === 'worlds') {
      const items = (catalog.worlds || []).filter((w) =>
        !q || `${w.code} ${w.name} ${w.ring}`.toLowerCase().includes(q)
      );
      html = items.map((w) => {
        const selected = state.selectedKind === 'world' && state.selectedWorldCode === w.code;
        return `<button type="button" class="v54-dir-item ${selected ? 'is-selected' : ''}" data-pick-world="${escapeHtml(w.code)}">
          <div>
            <div class="v54-dir-code">${escapeHtml(w.code)} • ${escapeHtml(w.ring)}</div>
            <div class="v54-dir-name">${escapeHtml(w.name)}</div>
          </div>
          <span class="v54-dir-meta">${w.roomCount} rooms</span>
        </button>`;
      }).join('');
    } else if (state.dirTab === 'islands') {
      const items = (catalog.imperialIslands || []).filter((isl) =>
        !q || `${isl.id} ${isl.name} ${isl.biomeType}`.toLowerCase().includes(q)
      );
      html = items.map((isl) => {
        const selected = state.selectedKind === 'island' && state.selectedIslandId === isl.id;
        return `<button type="button" class="v54-dir-item ${selected ? 'is-selected' : ''}" data-pick-island="${escapeHtml(isl.id)}">
          <div>
            <div class="v54-dir-code">${escapeHtml(isl.id)} • FREE TOUR</div>
            <div class="v54-dir-name">${escapeHtml(isl.name)}</div>
          </div>
          <span class="v54-dir-meta">$${isl.coinContractUsdEquiv} Coin</span>
        </button>`;
      }).join('');
    } else if (state.dirTab === 'machines') {
      const items = (catalog.ancientMachineIslands || []).filter((m) =>
        !q || `${m.id} ${m.name} ${m.engine}`.toLowerCase().includes(q)
      );
      html = items.map((m) => `<a class="v54-dir-item" href="${escapeHtml(m.route)}" style="text-decoration:none;">
        <div>
          <div class="v54-dir-code">${escapeHtml(m.id)} • $0.00 LIVING MACHINE</div>
          <div class="v54-dir-name">${escapeHtml(m.name)}</div>
        </div>
        <span class="v54-dir-meta">WALK IN →</span>
      </a>`).join('');
    } else if (state.dirTab === 'planets') {
      const items = [...(catalog.celestialPlanets || []), ...(catalog.wonderPlanets || [])].filter((p) =>
        !q || `${p.id} ${p.name} ${p.machineRole || p.ancient || ''}`.toLowerCase().includes(q)
      );
      html = items.map((p) => `<a class="v54-dir-item" href="${escapeHtml(p.route)}" style="text-decoration:none;">
        <div>
          <div class="v54-dir-code">${escapeHtml(p.id)} • 24/7 FREE · 1/1 REGIME B</div>
          <div class="v54-dir-name">${escapeHtml(p.name)}</div>
        </div>
        <span class="v54-dir-meta">$${Number(p.usdEquiv || 29500).toLocaleString()} →</span>
      </a>`).join('');
    } else if (state.dirTab === 'earth') {
      const items = (catalog.earthCorridors || []).filter((c) =>
        !q || `${c.id} ${c.name}`.toLowerCase().includes(q)
      );
      html = items.map((c) => `<a class="v54-dir-item" href="${escapeHtml(c.route)}" style="text-decoration:none;">
        <div>
          <div class="v54-dir-code">${escapeHtml(c.id)} • TIER A $0 FOREVER</div>
          <div class="v54-dir-name">${escapeHtml(c.name)}</div>
        </div>
        <span class="v54-dir-meta">PORTAL →</span>
      </a>`).join('');
    } else if (state.dirTab === 'frontier') {
      const items = (catalog.v59FrontierRealms || []).filter((f) =>
        !q || `${f.id} ${f.name} ${f.kind}`.toLowerCase().includes(q)
      );
      html = items.map((f) => `<a class="v54-dir-item" href="${escapeHtml(f.route)}" style="text-decoration:none;">
        <div>
          <div class="v54-dir-code">${escapeHtml(f.id)} • v59 FRONTIER</div>
          <div class="v54-dir-name">${escapeHtml(f.name)}</div>
        </div>
        <span class="v54-dir-meta">ENTER →</span>
      </a>`).join('');
    } else {
      const items = (catalog.orbitalUnits || []).filter((u) =>
        !q || `${u.unitId} ${u.title} ${u.category}`.toLowerCase().includes(q)
      );
      html = items.map((u) => {
        const selected = state.selectedKind === 'orbit' && state.selectedOrbitId === u.unitId;
        return `<button type="button" class="v54-dir-item ${selected ? 'is-selected' : ''}" data-pick-orbit="${escapeHtml(u.unitId)}">
          <div>
            <div class="v54-dir-code">${escapeHtml(u.unitId)} • ${escapeHtml(u.category)}</div>
            <div class="v54-dir-name">${escapeHtml(u.title)}</div>
          </div>
          <span class="v54-dir-meta">$${u.coinContractUsdEquiv} (-20%)</span>
        </button>`;
      }).join('');
    }
    dirList.innerHTML = html || '<div style="padding:14px;color:#94a3b8;font-size:12px;">No matching entries.</div>';
  }

  function renderInspector() {
    if (state.selectedKind === 'island') {
      const isl = (catalog.imperialIslands || []).find((x) => x.id === state.selectedIslandId) || catalog.imperialIslands[0];
      if (!isl) return;
      insp.innerHTML = `
        <div class="v54-insp-header">
          <div class="v54-insp-kicker">IMPERIAL ARCHIPELAGO • ${escapeHtml(isl.id)} • $0 FREE TOURING</div>
          <h3 class="v54-insp-title">${escapeHtml(isl.name)}</h3>
          <div class="v54-insp-sub">${escapeHtml(isl.eraTheme)} • Transport: ${escapeHtml(isl.transportMode)}</div>
        </div>
        <div class="v54-sw-link-chip"><span>Deed List / PROVADIA Coin (-20%)</span><strong>$${isl.baseUsdEquiv} → $${isl.coinContractUsdEquiv}</strong></div>
        <div class="v54-sw-link-chip"><span>Allowed City Settlement Rails</span><strong>Solana Coin / 777111</strong></div>
        <button type="button" class="v54-teleport-btn" data-teleport-url="${escapeHtml(isl.route)}">SAIL TO ${escapeHtml(isl.id)}</button>
        <a class="v54-sw-link-chip" href="/living_book.html"><span>Living Book Linked Chronicle</span><span>Read 101 Stories →</span></a>
      `;
      return;
    }

    if (state.selectedKind === 'orbit') {
      const u = (catalog.orbitalUnits || []).find((x) => x.unitId === state.selectedOrbitId) || catalog.orbitalUnits[0];
      if (!u) return;
      insp.innerHTML = `
        <div class="v54-insp-header">
          <div class="v54-insp-kicker">CELESTIAL ORBIT REAL ESTATE • ${escapeHtml(u.unitId)} (${escapeHtml(u.category)})</div>
          <h3 class="v54-insp-title">${escapeHtml(u.title)}</h3>
          <div class="v54-insp-sub">Zone: ${escapeHtml(u.zoneId)} • Walk-In Preview: $0.00 FREE</div>
        </div>
        <div class="v54-sw-link-chip"><span>Standard List / -20% Coin & 777111</span><strong>$${u.baseUsdEquiv} → $${u.coinContractUsdEquiv}</strong></div>
        <div class="v54-sw-link-chip"><span>Settlement Policy</span><strong>Coin / 777111 Only (Rehearsal)</strong></div>
        <button type="button" class="v54-teleport-btn" id="v54-fly-orbit-btn" data-orbit-id="${escapeHtml(u.unitId)}">FLY TO ${escapeHtml(u.unitId)} IN 3D</button>
        <a class="v54-sw-link-chip" href="${escapeHtml(u.wa13HomeLink || '/my_home.html')}"><span>Open WA13 Personal Home Link</span><span>Enter →</span></a>
      `;
      const flyBtn = insp.querySelector('#v54-fly-orbit-btn');
      if (flyBtn) {
        flyBtn.addEventListener('click', () => {
          if (typeof bridge.setCelestialMode === 'function') bridge.setCelestialMode(true);
          if (typeof bridge.focusOrbitUnit === 'function') bridge.focusOrbitUnit(u);
          state.activeCityLabel = u.unitId;
          updateWings();
        });
      }
      return;
    }

    // World Inspector (defaults to W13 Social Media Universe — Aurelia Golden Dome)
    const w = (catalog.worlds || []).find((x) => x.code === state.selectedWorldCode) || catalog.worlds[12] || catalog.worlds[0];
    if (!w) return;
    const mWorld = (matrix && matrix.worlds && matrix.worlds[w.code]) || w;
    const rooms = w.rooms || [];
    const socialChannels = catalog.socialChannels10 || [];
    const assignedBlades = (mWorld.assignedBlades || []).slice(0, 3);
    const assignedStandalone = (mWorld.assignedStandalone || []).slice(0, 2);

    const socialSection = (w.code === 'W13')
      ? `<div class="v54-insp-section-title">10 Official Social Channels (Aurelia Dome)</div>
         <div class="v54-social-grid-10">
           ${socialChannels.map((ch) => `<a class="v54-social-btn" href="/w13_social_universe.html?platform=${encodeURIComponent(ch.id)}" title="${escapeHtml(ch.name)}">
             <span style="color:${escapeHtml(ch.colorAccent || '#f6d878')}">${escapeHtml(ch.iconSvg || '◈')}</span>
             <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(ch.id === 'email_newsletter' ? 'Support Desk' : ch.id.toUpperCase())}</span>
           </a>`).join('')}
         </div>`
      : '';

    insp.innerHTML = `
      <div class="v54-insp-header">
        <div class="v54-insp-kicker">${escapeHtml(w.code)} • ${escapeHtml(w.ring)} • ${escapeHtml(w.islandId)}</div>
        <h3 class="v54-insp-title">${escapeHtml(w.name)}</h3>
        <div class="v54-insp-sub">Walk-in 3D World • ${w.roomCount} Verified Interior Rooms • Stories: ${escapeHtml((mWorld.linkedEpisodeIds || []).join(', '))}</div>
        ${w.code === 'W13' ? `<div class="v54-insp-sub" data-w13-cx="2107" data-w13-podium-y="852" style="color:#bae6fd;font-family:var(--v54-font-mono);font-size:10px;margin-top:4px;">Dry Podium: cx = 2107, podium_y = 852</div>` : ''}
      </div>
      ${socialSection}
      <div class="v54-insp-section-title">Select Interior Room (${rooms.length})</div>
      <select class="v54-room-select" id="v54-insp-room-select" aria-label="Select Interior Room">
        ${rooms.map((r) => `<option value="${r.num}">Room ${r.num}: ${escapeHtml(r.name)}</option>`).join('')}
      </select>
      <button type="button" class="v54-teleport-btn" id="v54-teleport-room-btn">TELEPORT TO ROOM</button>
      ${w.code === 'W13' ? `<button type="button" class="v4-btn" style="width:100%;" id="v54-focus-aurelia-dome-btn">VIEW GOLDEN AURELIA DOME IN 3D</button>` : ''}
      <div class="v54-insp-section-title">Assigned Living Softwares (Deep-Linked)</div>
      ${assignedBlades.map((b) => `<a class="v54-sw-link-chip" href="${escapeHtml(b.route)}"><span>${escapeHtml(b.title)}</span><span>${escapeHtml(b.suiteId.toUpperCase())} #${b.bladeIndex}</span></a>`).join('')}
      ${assignedStandalone.map((s) => `<a class="v54-sw-link-chip" href="${escapeHtml(s.route || '/suites/')}"><span>${escapeHtml(s.code)}</span><span>$${s.coin} Coin</span></a>`).join('')}
      <a class="v54-sw-link-chip" href="/living_book.html?world=${escapeHtml(w.code)}"><span>Open Living Book Stories for ${escapeHtml(w.code)}</span><span>101 Episodes →</span></a>
    `;

    const selEl = insp.querySelector('#v54-insp-room-select');
    const tpBtn = insp.querySelector('#v54-teleport-room-btn');
    if (tpBtn) {
      tpBtn.addEventListener('click', () => {
        const rNum = selEl ? Number(selEl.value || 1) : 1;
        window.location.href = `${w.canonicalRoute}?room=${rNum}`;
      });
    }
    const aurBtn = insp.querySelector('#v54-focus-aurelia-dome-btn');
    if (aurBtn) {
      aurBtn.addEventListener('click', () => {
        if (typeof bridge.showCityRegion === 'function') bridge.showCityRegion('CITY_02_AURELIA');
        state.activeCityLabel = 'W13 AURELIA GOLDEN DOME';
        updateWings();
      });
    }
  }

  function renderSw97Modal() {
    const suites = catalog.superSuites || [];
    const standalone = catalog.standaloneSoftwares || [];
    const pdfs = catalog.onejobkitsPdfs || [];
    swBody.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:16px;">
        ${suites.map((s) => `<div class="v4-card">
          <div style="color:#38bdf8;font-weight:800;">${escapeHtml(s.ages)}</div>
          <div style="color:#f6d878;font-weight:800;font-size:13px;">${escapeHtml(s.name)}</div>
          <div>USD $${s.usd} • PROVADIA Coin (-10%) $${s.coin}</div>
          <a class="v4-btn v4-btn-primary" style="margin-top:6px;" href="/suites/?suite=${encodeURIComponent(s.id)}&blade=1">OPEN 20 BLADES →</a>
        </div>`).join('')}
      </div>
      <div class="v54-insp-section-title" style="margin-bottom:8px;">27 Standalone Living Softwares (incl. #970 Living Book Studio)</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:6px;margin-bottom:16px;">
        ${standalone.map((st) => `<a class="v54-sw-link-chip" href="${escapeHtml(st.route || '/suites/')}">
          <span>${escapeHtml(st.code)}</span>
          <strong>${st.coin === 0 ? 'FREE' : `$${st.coin} Coin`}</strong>
        </a>`).join('')}
      </div>
      <div class="v54-insp-section-title" style="margin-bottom:8px;">10 Interactive OneJobKits Instrument PDFs</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:6px;">
        ${pdfs.map((p) => `<a class="v54-sw-link-chip" href="/suites/">
          <span>${escapeHtml(p.code)}</span>
          <strong>$${p.coin} Coin</strong>
        </a>`).join('')}
      </div>
    `;
  }

  function setHubState(next, silent = false) {
    state.hubState = next === 'expanded' ? 'expanded' : 'collapsed';
    if (!silent) playMechanicalGearLatch(state.hubState === 'expanded');
    updateWings();
    if (state.hubState === 'expanded') {
      renderDirectory();
      renderInspector();
    }
  }

  irisBtn.addEventListener('click', () => {
    setHubState(state.hubState === 'expanded' ? 'collapsed' : 'expanded');
  });

  window.addEventListener('keydown', (ev) => {
    const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (ev.key && ev.key.toLowerCase() === 'h' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      setHubState(state.hubState === 'expanded' ? 'collapsed' : 'expanded');
    }
  });

  root.querySelectorAll('[data-city-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('[data-city-nav]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const target = btn.getAttribute('data-city-nav');
      if (target === 'SKY_ORBIT_V53') {
        if (typeof bridge.setCelestialMode === 'function') bridge.setCelestialMode(true);
        state.activeCityLabel = 'SKY-ORBIT CITADEL';
      } else {
        if (typeof bridge.showCityRegion === 'function') bridge.showCityRegion(target);
        state.activeCityLabel = target === 'CITY_02_AURELIA' ? '13 AURELIA GOLDEN DOME' : (target === 'CITY_03_SOLNITSATA' ? '03 SOLNITSATA' : '01 ATLANTIS');
        if (target === 'CITY_02_AURELIA') {
          state.selectedKind = 'world';
          state.selectedWorldCode = 'W13';
          renderDirectory();
          renderInspector();
        }
      }
      updateWings();
    });
  });

  root.querySelectorAll('[data-light]').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('[data-light]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const preset = btn.getAttribute('data-light');
      state.lightingPreset = preset;
      if (typeof bridge.setLightingPreset === 'function') bridge.setLightingPreset(preset);
    });
  });

  root.querySelectorAll('[data-dir-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      root.querySelectorAll('[data-dir-tab]').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      state.dirTab = tab.getAttribute('data-dir-tab');
      renderDirectory();
    });
  });

  dirSearch.addEventListener('input', () => {
    state.search = dirSearch.value;
    renderDirectory();
  });

  insp.addEventListener('click', (ev) => {
    const tp = ev.target.closest('[data-teleport-url]');
    if (tp) {
      const dest = tp.getAttribute('data-teleport-url');
      if (dest) window.location.href = dest;
    }
  });

  dirList.addEventListener('click', (ev) => {
    const wBtn = ev.target.closest('[data-pick-world]');
    if (wBtn) {
      state.selectedKind = 'world';
      state.selectedWorldCode = wBtn.getAttribute('data-pick-world');
      renderDirectory();
      renderInspector();
      return;
    }
    const iBtn = ev.target.closest('[data-pick-island]');
    if (iBtn) {
      state.selectedKind = 'island';
      state.selectedIslandId = iBtn.getAttribute('data-pick-island');
      renderDirectory();
      renderInspector();
      return;
    }
    const oBtn = ev.target.closest('[data-pick-orbit]');
    if (oBtn) {
      state.selectedKind = 'orbit';
      state.selectedOrbitId = oBtn.getAttribute('data-pick-orbit');
      renderDirectory();
      renderInspector();
    }
  });

  const openSwModal = () => {
    renderSw97Modal();
    swModal.classList.add('is-open');
  };
  root.querySelector('#v54-open-sw97-btn').addEventListener('click', openSwModal);
  root.querySelector('#v54-keybar-sw-btn').addEventListener('click', openSwModal);
  root.querySelector('#v54-close-sw97-btn').addEventListener('click', () => swModal.classList.remove('is-open'));
  swModal.addEventListener('click', (ev) => {
    if (ev.target === swModal) swModal.classList.remove('is-open');
  });

  // Update telemetry FPS readout cleanly
  let frames = 0;
  let lastT = performance.now();
  function tickFps() {
    frames++;
    const now = performance.now();
    if (now - lastT >= 1000) {
      state.fpsEstimate = Math.min(120, Math.max(24, Math.round((frames * 1000) / (now - lastT))));
      const compEl = root.querySelector('#v54-compass-text');
      if (compEl) compEl.textContent = `WASD / FLIGHT • ${state.fpsEstimate} FPS`;
      frames = 0;
      lastT = now;
    }
    requestAnimationFrame(tickFps);
  }
  requestAnimationFrame(tickFps);

  // Initial quiet State 1 mount
  setHubState('collapsed', true);

  window.__PROVADIA_HUB_V54__ = {
    version: '54.1.0',
    w13DryPodiumAnchor: {
      cx: 2107,
      podium_y: 852,
      localCameraPos: [24.5, 25.5, 31.5],
      localCameraTarget: [0, 18.8, -11.5],
    },
    getState: () => ({ ...state }),
    setState: (s) => setHubState(s, false),
    toggle: () => setHubState(state.hubState === 'expanded' ? 'collapsed' : 'expanded', false),
    selectWorld: (code) => {
      state.dirTab = 'worlds';
      state.selectedKind = 'world';
      state.selectedWorldCode = code;
      renderDirectory();
      renderInspector();
    },
    selectTab: (tab) => {
      state.dirTab = tab;
      renderDirectory();
    },
    getCounts: () => catalog.counts || {},
  };

  return window.__PROVADIA_HUB_V54__;
}
