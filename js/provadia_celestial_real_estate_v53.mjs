/**
 * PROVADIA v53.0.0-LIVE — <OrbitalRealEstateDirectory /> & Celestial Flight/Lift HUD
 * ====================================================================================
 * Pure ES Module · Zero external dependencies · Strict Free-First & Coin/777111 Rail Law.
 * - Touring, Free Flight, 6 Sky-Gondola Lifts, 1,024-Video Portals, Walk-Ins = $0.00 FREE.
 * - 94 Orbital Units quote strictly via PROVADIA Coin (-20%) & Chain 777111 (C01-C22, -20%).
 * - `signAllowed` stays strictly `false` (REHEARSAL fence).
 */

export const V53_HUD_VERSION = '53.0.0-live';

function fmtUsd(v) {
  const n = Number(v || 0);
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function mountCelestialRealEstateHudV53({ getWorld, isCelestialActive, onToggleRealmMode, onOpenCatalogFallback }) {
  if (document.getElementById('v53-celestial-hud-bar')) return window.__PROVADIA_V53_UI__;

  let catalogData = null;
  let activeCategory = 'ALL';
  let selectedUnit = null;
  let selectedRail = 'PROVADIA_COIN_SOLANA';
  let selectedAdOption = 'campaign_30d';

  const style = document.createElement('style');
  style.textContent = `
    #v53-celestial-hud-bar {
      position: fixed; bottom: 54px; left: 50%; transform: translateX(-50%); z-index: 34;
      display: none; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: center;
      background: rgba(6, 16, 26, 0.90); border: 1px solid rgba(84, 236, 255, 0.55);
      border-radius: 999px; padding: 5px 12px; backdrop-filter: blur(12px);
      box-shadow: 0 10px 32px rgba(0, 0, 0, 0.68), 0 0 22px rgba(84, 236, 255, 0.16);
      max-width: calc(100vw - 20px);
    }
    body:not(.on-landing) #v53-celestial-hud-bar { display: flex; }
    .v53-pill {
      display: inline-flex; align-items: center; gap: 5px; cursor: pointer;
      padding: 6px 11px; border-radius: 999px; font-size: 10px; font-weight: 700;
      letter-spacing: 0.05em; text-transform: uppercase; border: 1px solid rgba(240,201,117,0.52);
      background: rgba(10, 22, 36, 0.92); color: #f3f8ff; white-space: nowrap;
    }
    .v53-pill.cyan { border-color: #54ecff; color: #b8faff; }
    .v53-pill.cyan.active { background: #54ecff; color: #04121d; }
    .v53-pill.gold { border-color: #f0c975; color: #ffe7a6; }
    .v53-pill.gold.active { background: #f0c975; color: #06121c; }

    #v53-lifts-popover {
      position: fixed; bottom: 108px; left: 50%; transform: translateX(-50%); z-index: 38;
      display: none; flex-direction: column; gap: 6px; width: min(330px, calc(100vw - 20px));
      padding: 10px; background: rgba(7, 17, 28, 0.96); border: 1px solid #54ecff;
      border-radius: 12px; box-shadow: 0 18px 46px rgba(0, 0, 0, 0.8);
    }
    #v53-lifts-popover.open { display: flex; }

    #v53-orbital-directory-modal {
      position: fixed; inset: 0; z-index: 75; display: none; align-items: center; justify-content: center;
      background: rgba(3, 9, 17, 0.78); backdrop-filter: blur(8px); padding: 14px;
    }
    #v53-orbital-directory-modal.open { display: flex; }
    #v53-dir-card {
      width: min(1060px, 100%); max-height: calc(100vh - 32px); display: flex; flex-direction: column;
      background: rgba(7, 17, 28, 0.97); border: 1px solid rgba(240, 201, 117, 0.65);
      border-radius: 14px; box-shadow: 0 28px 84px rgba(0, 0, 0, 0.88); overflow: hidden;
    }
    .v53-dir-head {
      padding: 12px 16px; border-bottom: 1px solid rgba(240,201,117,0.24);
      display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
    }
    .v53-dir-grid-wrap {
      display: grid; grid-template-columns: 1.35fr 1fr; gap: 12px; padding: 12px 16px; overflow: hidden; flex: 1;
    }
    @media (max-width: 820px) { .v53-dir-grid-wrap { grid-template-columns: 1fr; overflow-y: auto; } }
    .v53-unit-list { overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; padding-right: 4px; max-height: 58vh; }
    .v53-unit-item {
      border: 1px solid rgba(84,236,255,0.28); background: rgba(6, 15, 25, 0.88);
      border-radius: 8px; padding: 8px 10px; cursor: pointer; display: flex; flex-direction: column; gap: 4px;
    }
    .v53-unit-item.selected { border-color: #f0c975; background: rgba(240, 201, 117, 0.10); }
    .v53-quote-panel {
      border: 1px solid rgba(240,201,117,0.36); background: rgba(4, 11, 19, 0.92);
      border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 8px; overflow-y: auto;
    }
  `;
  document.head.appendChild(style);

  const hud = document.createElement('div');
  hud.id = 'v53-celestial-hud-bar';
  hud.innerHTML = `
    <button id="v53-btn-realm-toggle" type="button" class="v53-pill gold active">✦ CELESTIAL CITADEL v53</button>
    <button id="v53-btn-free-flight" type="button" class="v53-pill cyan" title="Toggle Free Sky-Glider Flight (Hotkey F)">🪽 FREE FLIGHT (F) · $0</button>
    <button id="v53-btn-lifts-menu" type="button" class="v53-pill cyan">🛗 SKY-LIFTS (6 PADS) · $0</button>
    <button id="v53-btn-cycle-portals" type="button" class="v53-pill">🌀 1,024-VID PORTALS</button>
    <button id="v53-btn-orbital-dir" type="button" class="v53-pill gold">🏛️ ORBITAL REAL ESTATE &amp; ADS (94 UNITS)</button>
  `;
  document.body.appendChild(hud);

  const liftsPop = document.createElement('div');
  liftsPop.id = 'v53-lifts-popover';
  liftsPop.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <strong style="font-size:10px;color:#54ecff;letter-spacing:0.1em;">MECH-03 · CRYSTAL SKY-GONDOLA LIFTS ($0 FREE)</strong>
      <button id="v53-lifts-close" type="button" class="v53-pill" style="padding:3px 8px;">✕</button>
    </div>
    <div id="v53-lifts-list" style="display:flex;flex-direction:column;gap:5px;"></div>
  `;
  document.body.appendChild(liftsPop);

  const modal = document.createElement('div');
  modal.id = 'v53-orbital-directory-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'PROVADIA OrbitalRealEstateDirectory');
  modal.innerHTML = `
    <div id="v53-dir-card">
      <div class="v53-dir-head">
        <div>
          <div style="font-size:9px;letter-spacing:0.14em;color:#54ecff;font-weight:700;">OPERATION CELESTIAL CITADEL v53.0.0 · &lt;OrbitalRealEstateDirectory /&gt;</div>
          <div style="font-size:14px;font-weight:800;color:#fff;">94 Prime Orbital Apartments, Sky-Businesses, Scenic Ads &amp; Crown Penthouses</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <span style="font-size:9px;padding:3px 8px;border:1px solid #5ceab8;color:#5ceab8;border-radius:999px;">WALK-IN &amp; FLIGHT: $0.00 FREE</span>
          <span style="font-size:9px;padding:3px 8px;border:1px solid #ffba6b;color:#ffba6b;border-radius:999px;">REHEARSAL · signAllowed: false</span>
          <button id="v53-dir-close" type="button" class="v53-pill">Close ✕</button>
        </div>
      </div>
      <div style="padding:8px 16px;border-bottom:1px solid rgba(84,236,255,0.16);display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <button class="v53-pill gold active" data-v53-cat="ALL" type="button">All (94)</button>
        <button class="v53-pill" data-v53-cat="APARTMENT" type="button">Sky-Apartments (48)</button>
        <button class="v53-pill" data-v53-cat="BUSINESS" type="button">Sky-Businesses (24)</button>
        <button class="v53-pill" data-v53-cat="SCENIC_AD" type="button">Scenic Runic Ads (16)</button>
        <button class="v53-pill" data-v53-cat="CROWN_PENTHOUSE" type="button">Crown Penthouses (6)</button>
        <span style="margin-left:auto;font-size:9.5px;color:#aef6dc;">Strictly PROVADIA Coin (-20%) &amp; Chain 777111 C01-C22 (-20%) · Zero Stripe/PayPal</span>
      </div>
      <div class="v53-dir-grid-wrap">
        <div class="v53-unit-list" id="v53-unit-list">Loading 94 orbital units…</div>
        <div class="v53-quote-panel" id="v53-quote-panel"></div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  async function ensureCatalogLoaded() {
    if (catalogData?.units?.length === 94) return catalogData;
    const urls = ['/api/v53/celestial-orbit/catalog', '/config/celestial_orbit_real_estate_v53.json'];
    for (const u of urls) {
      try {
        const res = await fetch(u, { cache: 'no-store' });
        if (res.ok) {
          const j = await res.json();
          if (Array.isArray(j?.units) && j.units.length >= 94) {
            catalogData = j;
            const w = getWorld();
            if (w) w.mountRealEstateMarkers(catalogData.units);
            return catalogData;
          }
        }
      } catch {}
    }
    if (typeof onOpenCatalogFallback === 'function') {
      catalogData = await onOpenCatalogFallback();
    }
    return catalogData;
  }

  function renderQuotePanel() {
    const qp = document.getElementById('v53-quote-panel');
    if (!qp) return;
    if (!selectedUnit) {
      qp.innerHTML = '<div style="font-size:11px;color:#ffd27e;">Select any orbital apartment, kiosk, scenic runic ad frame, or penthouse to inspect.</div>';
      return;
    }
    const u = selectedUnit;
    const isAd = u.category === 'SCENIC_AD';
    const baseUsd = isAd ? (selectedAdOption === 'perpetual_deed' ? u.perpetualDeed.baseUsdEquiv : u.campaign30Day.baseUsdEquiv) : u.baseUsdEquiv;
    const coinUsd = Number((baseUsd * 0.80).toFixed(2));
    const deepLink = u.wa13HomeLink
      ? `<a class="v53-pill cyan" href="${u.wa13HomeLink}" style="text-decoration:none;">WA13 Personal Home Link →</a>`
      : (u.citizenWorldForgeLink
        ? `<a class="v53-pill gold" href="${u.citizenWorldForgeLink}" style="text-decoration:none;">CitizenWorldForge 70/30 Bazar →</a>`
        : '');

    qp.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:10px;color:#54ecff;font-weight:800;">${u.unitId} · ${u.category}</span>
        <span style="font-size:9px;padding:2px 6px;border:1px solid #ffba6b;color:#ffba6b;border-radius:4px;">REHEARSAL · signAllowed: false</span>
      </div>
      <div style="font-size:14px;font-weight:800;color:#fff;">${u.title}</div>
      <div style="font-size:10px;color:#cde4f5;">Zone: <code>${u.zoneId}</code> · Coords: <code>[${u.coordinates.map((n) => Number(n).toFixed(1)).join(', ')}]</code></div>
      <div style="border:1px solid rgba(92,234,184,0.45);background:rgba(92,234,184,0.08);padding:8px;border-radius:8px;">
        <div style="font-size:10px;color:#5ceab8;font-weight:700;">WALK-IN PREVIEW &amp; SKY-FLIGHT: $0.00 FREE</div>
        <button id="v53-btn-fly-unit" type="button" class="v53-pill cyan active" style="margin-top:6px;width:100%;justify-content:center;">🪽 FLY / TELEPORT TO ${u.unitId} ($0 FREE)</button>
      </div>
      ${isAd ? `
      <div style="display:flex;gap:6px;">
        <button type="button" data-ad-opt="campaign_30d" class="v53-pill ${selectedAdOption === 'campaign_30d' ? 'gold active' : ''}" style="flex:1;justify-content:center;">30-Day ($99 → $79.20)</button>
        <button type="button" data-ad-opt="perpetual_deed" class="v53-pill ${selectedAdOption === 'perpetual_deed' ? 'gold active' : ''}" style="flex:1;justify-content:center;">Perpetual ($990 → $792)</button>
      </div>` : ''}
      <div style="display:flex;gap:6px;">
        <button type="button" data-rail="PROVADIA_COIN_SOLANA" class="v53-pill ${selectedRail === 'PROVADIA_COIN_SOLANA' ? 'cyan active' : ''}" style="flex:1;justify-content:center;">PROVADIA Coin (-20%)</button>
        <button type="button" data-rail="CHAIN_777111_SMART_CONTRACT" class="v53-pill ${selectedRail === 'CHAIN_777111_SMART_CONTRACT' ? 'gold active' : ''}" style="flex:1;justify-content:center;">Chain 777111 C01-C22 (-20%)</button>
      </div>
      <div style="border:1px solid rgba(240,201,117,0.35);padding:9px;border-radius:8px;font-size:11px;">
        <div>Reference USD-Equiv: <span style="text-decoration:line-through;opacity:.72;">${fmtUsd(baseUsd)} USD</span></div>
        <div style="font-size:15px;font-weight:800;color:#5ceab8;">Coin &amp; Chain 777111 (-20% OFF): ${fmtUsd(coinUsd)}</div>
        <div style="font-size:9px;color:#ffd27e;margin-top:3px;">Stripe/PayPal forbidden · Solana Mint <code>9UE6...pump</code> &amp; Chain <code>777111</code> isolated · Ghost PMUSD blocked.</div>
      </div>
      <ul style="padding-left:16px;font-size:10px;color:#cfe7f7;display:flex;flex-direction:column;gap:3px;">
        ${(u.features || []).map((f) => `<li>${f}</li>`).join('')}
      </ul>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button id="v53-btn-live-quote" type="button" class="v53-pill gold">Run API Quote Check (signAllowed=false)</button>
        ${deepLink}
      </div>
      <pre id="v53-quote-out" style="white-space:pre-wrap;font-size:9.5px;color:#aef6dc;background:#030911;padding:7px;border-radius:6px;min-height:42px;">Click "Run API Quote Check" to verify live server -20% quote &amp; rail isolation.</pre>
    `;

    qp.querySelectorAll('[data-ad-opt]').forEach((b) => {
      b.onclick = () => { selectedAdOption = b.getAttribute('data-ad-opt'); renderQuotePanel(); };
    });
    qp.querySelectorAll('[data-rail]').forEach((b) => {
      b.onclick = () => { selectedRail = b.getAttribute('data-rail'); renderQuotePanel(); };
    });
    const flyBtn = document.getElementById('v53-btn-fly-unit');
    if (flyBtn) {
      flyBtn.onclick = () => {
        if (!isCelestialActive()) onToggleRealmMode(true);
        const w = getWorld();
        if (w) w.teleportToUnit(u);
        modal.classList.remove('open');
      };
    }
    const quoteBtn = document.getElementById('v53-btn-live-quote');
    if (quoteBtn) {
      quoteBtn.onclick = async () => {
        const out = document.getElementById('v53-quote-out');
        if (out) out.textContent = 'Requesting POST /api/v53/celestial-orbit/quote...';
        try {
          const r = await fetch('/api/v53/celestial-orbit/quote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ unitId: u.unitId, rail: selectedRail, adOption: selectedAdOption }),
          });
          const j = await r.json();
          if (out) out.textContent = JSON.stringify(j, null, 2);
        } catch (err) {
          if (out) out.textContent = `Quote error: ${err?.message || err}`;
        }
      };
    }
  }

  function renderUnitList() {
    const listEl = document.getElementById('v53-unit-list');
    if (!listEl || !catalogData?.units) return;
    const rows = activeCategory === 'ALL' ? catalogData.units : catalogData.units.filter((u) => u.category === activeCategory);
    if (!selectedUnit || !rows.some((r) => r.unitId === selectedUnit.unitId)) selectedUnit = rows[0] || null;
    listEl.innerHTML = rows.map((u) => `
      <div class="v53-unit-item ${selectedUnit?.unitId === u.unitId ? 'selected' : ''}" data-unit-id="${u.unitId}">
        <div style="display:flex;justify-content:space-between;font-size:9.5px;color:#54ecff;font-weight:700;">
          <span>${u.unitId}</span><span>${u.category}</span>
        </div>
        <div style="font-size:11px;font-weight:700;color:#fff;">${u.title}</div>
        <div style="font-size:10px;color:#5ceab8;">${fmtUsd(u.coinContractUsdEquiv)} Coin/777111 (-20%) <span style="opacity:.65;color:#cde4f5;">vs ${fmtUsd(u.baseUsdEquiv)}</span></div>
      </div>
    `).join('');
    listEl.querySelectorAll('[data-unit-id]').forEach((el) => {
      el.onclick = () => {
        const id = el.getAttribute('data-unit-id');
        selectedUnit = catalogData.units.find((x) => x.unitId === id) || selectedUnit;
        renderUnitList();
        renderQuotePanel();
      };
    });
    renderQuotePanel();
  }

  async function openDirectory(category = null, preselectUnitId = null) {
    await ensureCatalogLoaded();
    if (category) activeCategory = category;
    if (preselectUnitId && catalogData?.units) {
      const hit = catalogData.units.find((u) => u.unitId === preselectUnitId);
      if (hit) selectedUnit = hit;
    }
    modal.querySelectorAll('[data-v53-cat]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-v53-cat') === activeCategory);
      b.classList.toggle('gold', b.getAttribute('data-v53-cat') === activeCategory);
    });
    renderUnitList();
    modal.classList.add('open');
  }

  // Wire HUD Buttons
  const btnRealm = document.getElementById('v53-btn-realm-toggle');
  const btnFlight = document.getElementById('v53-btn-free-flight');
  const btnLifts = document.getElementById('v53-btn-lifts-menu');
  const btnCycle = document.getElementById('v53-btn-cycle-portals');
  const btnDir = document.getElementById('v53-btn-orbital-dir');

  function syncButtonsState() {
    const active = isCelestialActive();
    btnRealm.textContent = active ? '✦ CELESTIAL CITADEL v53' : '⚓ ATLANTIS CLASSIC (SWITCH TO v53)';
    btnRealm.classList.toggle('active', active);
    const w = getWorld();
    const fl = Boolean(w && w.getTelemetry().freeFlight);
    btnFlight.classList.toggle('active', fl);
    btnFlight.textContent = fl ? '🪽 FLIGHT ON (WASD+SPACE)' : '🪽 FREE FLIGHT (F) · $0';
  }

  btnRealm.onclick = () => {
    onToggleRealmMode(!isCelestialActive());
    syncButtonsState();
  };
  btnFlight.onclick = () => {
    if (!isCelestialActive()) onToggleRealmMode(true);
    const w = getWorld();
    if (w) w.toggleFreeFlight();
    syncButtonsState();
  };
  window.addEventListener('provadia:v53:flight-toggle', syncButtonsState);

  btnLifts.onclick = () => {
    if (!isCelestialActive()) onToggleRealmMode(true);
    const w = getWorld();
    const list = document.getElementById('v53-lifts-list');
    if (w && list) {
      list.innerHTML = w.SKY_LIFT_PADS.map((p) => `<button type="button" class="v53-pill cyan" data-lift-pad="${p.id}" style="justify-content:space-between;"><span>${p.label}</span><span>$0 RIDE →</span></button>`).join('');
      list.querySelectorAll('[data-lift-pad]').forEach((b) => {
        b.onclick = () => {
          w.rideSkyLift(b.getAttribute('data-lift-pad'));
          liftsPop.classList.remove('open');
          syncButtonsState();
        };
      });
    }
    liftsPop.classList.toggle('open');
  };
  document.getElementById('v53-lifts-close').onclick = () => liftsPop.classList.remove('open');

  btnCycle.onclick = () => {
    const w = getWorld();
    if (w) w.cyclePortalVideoCatalog();
  };
  btnDir.onclick = () => openDirectory();
  document.getElementById('v53-dir-close').onclick = () => modal.classList.remove('open');
  modal.querySelectorAll('[data-v53-cat]').forEach((b) => {
    b.onclick = () => {
      activeCategory = b.getAttribute('data-v53-cat');
      modal.querySelectorAll('[data-v53-cat]').forEach((x) => {
        const isSel = x === b;
        x.classList.toggle('active', isSel);
        x.classList.toggle('gold', isSel);
      });
      renderUnitList();
    };
  });

  // Warm-load catalog markers quietly without blocking initial boot
  setTimeout(() => { ensureCatalogLoaded().catch(() => {}); }, 800);

  window.__PROVADIA_V53_UI__ = {
    openDirectory,
    closeDirectory: () => modal.classList.remove('open'),
    ensureCatalogLoaded,
    syncButtonsState,
  };
  return window.__PROVADIA_V53_UI__;
}
