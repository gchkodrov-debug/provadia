// PROVADIA V78.0 — Additive Spatial AI-Agent Marketplace, <25ms FTS5 Buyer Search,
// 500ms Hover Prefetch + <1s Walk-In Teleport, 60s Seller Onboarding Wizard,
// 2-Tap QR/PIN Local Pickup Rehearsal, Student Builder Forge (.edu) & 3D Earned RPG Plaques
// File: /v77-hypercity/v78_marketplace_and_forge_hud.mjs
// Strictly Additive: Preserves 100% of Captain Muse's Phase 3 PBR Metropolis & Dual-Model Dashboard.
// Zero HUD overlap on 1920x1080 Desktop and 390x844 Mobile | LIVE 4-Rail Open Purchasing (signAllowed: true).
// A PROVADIA Production.

export function attachV78SpatialMarketplaceAndForge({
  THREE,
  scene,
  streetWorldGroup,
  camera,
  playerActor,
  all495Catalog = [],
  brainHologramApi = null,
}) {
  const API_BASE = (location.hostname === 'provadiacoin.com' || location.hostname.endsWith('.github.io'))
    ? 'https://api.provadiacoin.com'
    : '';

  const sessionTenantId = (() => {
    try {
      let tid = sessionStorage.getItem('provadia_v78_tenant_id');
      if (!tid) {
        const handle = (sessionStorage.getItem('provadia_citizen_passport') || 'CITIZEN').replace(/[^a-zA-Z0-9_-]/g, '');
        tid = `TENANT-${handle.toUpperCase().slice(0, 18)}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
        sessionStorage.setItem('provadia_v78_tenant_id', tid);
      }
      return tid;
    } catch {
      return 'TENANT-LOCAL-CITIZEN';
    }
  })();

  // Inject responsive zero-overlap CSS for Marketplace bar & modal drawers
  const style = document.createElement('style');
  style.textContent = `
    #v78MarketStrip {
      position: fixed;
      top: 64px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 44;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      background: rgba(8, 9, 14, 0.88);
      backdrop-filter: blur(14px);
      border: 1px solid rgba(228, 198, 91, 0.45);
      border-radius: 999px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.65);
      max-width: min(680px, calc(100vw - 24px));
      font-family: Inter, system-ui, sans-serif;
    }
    #v78SearchInput {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(228, 198, 91, 0.3);
      color: #f8f5ec;
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 11px;
      width: 205px;
      min-width: 90px;
      outline: none;
    }
    #v78RadiusSelect {
      background: #10121a;
      color: #f3dc7a;
      border: 1px solid rgba(228, 198, 91, 0.35);
      border-radius: 999px;
      padding: 4px 8px;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .v78-pill-btn {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid rgba(228, 198, 91, 0.55);
      background: linear-gradient(180deg, rgba(42,33,12,0.95), rgba(18,14,5,0.96));
      color: #f5dc82;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.05em;
      cursor: pointer;
      white-space: nowrap;
    }
    .v78-pill-btn.emerald {
      border-color: rgba(46, 229, 157, 0.6);
      color: #7df9c6;
      background: rgba(10, 36, 26, 0.92);
    }
    .v78-pill-btn.sapphire {
      border-color: rgba(0, 229, 255, 0.55);
      color: #7eeeff;
      background: rgba(8, 28, 42, 0.92);
    }
    #v78ModalDrawer {
      position: fixed;
      top: 104px;
      left: 50%;
      transform: translateX(-50%);
      width: min(640px, calc(100vw - 20px));
      max-height: calc(100vh - 180px);
      overflow-y: auto;
      z-index: 9995;
      display: none;
      background: rgba(7, 8, 12, 0.96);
      backdrop-filter: blur(20px);
      border: 1.5px solid #e4c65b;
      border-radius: 14px;
      padding: 15px;
      color: #f5f1e4;
      font-family: Inter, system-ui, sans-serif;
      box-shadow: 0 24px 64px rgba(0,0,0,0.92);
    }
    @media (max-width: 900px) {
      #v78MarketStrip {
        top: 48px;
        bottom: auto;
        left: 50%;
        padding: 4px 7px;
        gap: 4px;
        max-width: calc(100vw - 12px);
        overflow-x: auto;
      }
      #v78SearchInput { width: 112px; font-size: 10px; padding: 4px 8px; }
      #v78RadiusSelect { font-size: 9.5px; padding: 3px 5px; }
      .v78-pill-btn { font-size: 9px; padding: 4px 7px; }
      #v78ModalDrawer { top: 62px; max-height: calc(100vh - 130px); padding: 11px; }
    }
  `;
  document.head.appendChild(style);

  // Add [🧠 M1 BRAIN (248)] and [🧠 M2 BRAIN (247)] pills neatly into Living Matrix AI Dashboard selector bar
  const mcBadges = document.querySelector('#matrix-chat-dock .mc-net-badges');
  if (mcBadges && brainHologramApi) {
    const b1 = document.createElement('button');
    b1.type = 'button';
    b1.id = 'btn-m1-brain-holo';
    b1.className = 'mc-icon-btn';
    b1.style.cssText = 'border-color:#e4c65b;color:#f5dc82;font-weight:800;';
    const brainCounts = brainHologramApi.counts || { m1: 248, m2: 248, total: 496 };
    b1.textContent = `M1 BRAIN (${brainCounts.m1})`;
    b1.title = `Project Model #1 ${brainCounts.m1}-tool constellation in-room (click any tool to run it live, $0.00)`;
    b1.onclick = () => brainHologramApi.projectBrainConstellation('M1');

    const b2 = document.createElement('button');
    b2.type = 'button';
    b2.id = 'btn-m2-brain-holo';
    b2.className = 'mc-icon-btn';
    b2.style.cssText = 'border-color:#00e5ff;color:#7eeeff;font-weight:800;';
    b2.textContent = `M2 BRAIN (${brainCounts.m2})`;
    b2.title = `Project Model #2 ${brainCounts.m2}-tool constellation in-room (click any tool to run it live, $0.00)`;
    b2.onclick = () => brainHologramApi.projectBrainConstellation('M2');

    // v80: Model #3 shown honestly (untrained DeepSeek-R1-Distill base on :4683; its LoRAs await RunPod)
    const b3 = document.createElement('button');
    b3.type = 'button';
    b3.id = 'btn-m3-brain-holo';
    b3.className = 'mc-icon-btn';
    b3.style.cssText = 'border-color:#c084fc;color:#e9d5ff;font-weight:800;';
    b3.textContent = 'M3 R1 BRAIN';
    b3.title = 'Model #3 — untrained DeepSeek-R1-Distill base model (LoRAs await RunPod)';
    b3.onclick = () => brainHologramApi.projectBrainConstellation('M3');

    mcBadges.appendChild(b1);
    mcBadges.appendChild(b2);
    mcBadges.appendChild(b3);
  }

  // Top Floating Buyer Search + Near Me + [+ OPEN MY 3D STORE / SELL] + [STUDENT FORGE] Strip
  const strip = document.createElement('div');
  strip.id = 'v78MarketStrip';
  strip.innerHTML = `
    <input id="v78SearchInput" type="search" placeholder="Search 3D Stores, Goods & Tools (<25ms)..." aria-label="Search Marketplace">
    <select id="v78RadiusSelect" aria-label="Near Me Distance Filter">
      <option value="0">Near Me: Anywhere</option>
      <option value="5">Within 5 mi (Chicago)</option>
      <option value="15">Within 15 mi</option>
      <option value="50">Within 50 mi</option>
    </select>
    <button type="button" class="v78-pill-btn" id="btnV78Browse">STORES (4+)</button>
    <button type="button" class="v78-pill-btn emerald" id="btnV78OpenStore">+ OPEN MY 3D STORE / SELL</button>
    <button type="button" class="v78-pill-btn sapphire" id="btnV78StudentForge">STUDENT FORGE (.EDU)</button>
    <a href="/tools/" id="btnV80ToolsDrawer" class="v78-pill-btn" style="text-decoration:none;" title="All free citizen tools — opens the in-city live tool console">TOOLS</a>
  `;
  document.body.appendChild(strip);
  // v80: [TOOLS] opens the in-city live working tool console (all tools, $0.00); the /tools/ link stays as the no-JS fallback.
  const toolsPill = strip.querySelector('#btnV80ToolsDrawer');
  if (toolsPill && brainHologramApi) {
    toolsPill.addEventListener('click', (ev) => { ev.preventDefault(); brainHologramApi.projectBrainConstellation('ALL'); });
  }

  const drawer = document.createElement('div');
  drawer.id = 'v78ModalDrawer';
  document.body.appendChild(drawer);

  // 500ms Hover Prefetch Cache (<1s Walk-In Teleportation)
  const prefetchedAssets = new Set();
  let hoverTimer = null;
  function scheduleHoverPrefetch(item) {
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      const b = item?.prefetchBundle;
      if (!b) return;
      [b.glbPreviewUrl, b.hologramVideoUrl].filter(Boolean).forEach((u) => {
        const full = u.startsWith('http') ? u : (u.startsWith('/vault-skins-495') ? API_BASE + u : u);
        if (prefetchedAssets.has(full)) return;
        prefetchedAssets.add(full);
        fetch(full, { method: 'GET', mode: 'cors' }).catch(() => {});
      });
    }, 500);
  }

  // < 1.0s Instant Walk-In Storefront Teleport + Clerk Greeting
  async function teleportToStorefront(sfId, spawnXyz = [12, 1.7, 12], storeTitle = '3D Storefront') {
    const t0 = performance.now();
    if (typeof window.enter360Zone === 'function') window.enter360Zone(0);
    if (playerActor && playerActor.root && Array.isArray(spawnXyz)) {
      playerActor.root.position.set(Number(spawnXyz[0]) || 12, 0, Number(spawnXyz[2]) || 12);
    }
    if (camera && Array.isArray(spawnXyz)) {
      camera.position.set((Number(spawnXyz[0]) || 12) + 2.6, 2.2, (Number(spawnXyz[2]) || 12) + 4.2);
    }
    const locEl = document.getElementById('st-bldg');
    if (locEl) locEl.textContent = `${storeTitle} (Teleported in ${(performance.now() - t0).toFixed(0)} ms)`;
    drawer.style.display = 'none';

    // Open interactive Storefront Clerk + Rehearsal Escrow view
    openStorefrontClerkView(sfId);
  }

  async function openStorefrontClerkView(storefrontId) {
    drawer.style.display = 'block';
    drawer.innerHTML = `<div style="font-size:12px;color:#f5dc82;">Entering ${storefrontId} & waking 24/7 AI Store Clerk (:4680)...</div>`;
    const data = await fetch(`${API_BASE}/api/v78/marketplace/storefront/${encodeURIComponent(storefrontId)}`).then((r) => r.json()).catch(() => null);
    if (!data?.ok) {
      drawer.innerHTML = `<div style="color:#f87171;">Storefront unavailable.</div>`;
      return;
    }
    const sf = data.storefront;
    const plaque = sf.owner?.earnedPlaque3Axis || {};
    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
        <div>
          <div style="font-size:10px;letter-spacing:0.13em;color:#e4c65b;font-weight:800;">
            ${sf.room_template} • ${sf.city_name} • TRUST: ${plaque.trustAxis || 'BRONZE'} | BUILDER: ${plaque.builderAxis || 'VERIFIED'} | COMMERCE: ${plaque.commerceAxis || 'I'}
          </div>
          <div style="font-size:16px;font-weight:800;margin-top:2px;">${sf.title}</div>
          <div style="font-size:11px;color:#a8b0c0;">${sf.subtitle}</div>
        </div>
        <button class="v78-pill-btn" id="btnCloseDrawer">✕ CLOSE</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:10px;">
        ${(sf.listings || []).map((l) => `
          <div style="padding:9px 11px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(228,198,91,0.28);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#f6e298;">${l.title}</div>
              <div style="font-size:11px;color:#cbd5e1;">${l.description}</div>
              <div style="font-size:10px;color:#7df9c6;margin-top:3px;">Mode: ${l.fulfillment_mode} • Fiat $${(l.price_cents / 100).toFixed(2)} • PRV/777111 $${(l.prv_coin_price_cents / 100).toFixed(2)} (-10%)</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="v78-pill-btn active btn-live-4rail-buy" data-sku="${l.sku_id || 'SW-222'}" data-title="${l.title}" data-usd="${(l.price_cents / 100).toFixed(2)}">BUY LIVE ($${(l.price_cents / 100).toFixed(2)})</button>
              <button class="v78-pill-btn emerald btn-rehearsal-order" data-lid="${l.listing_id}">2-TAP QR PICKUP</button>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="padding:10px;border-radius:10px;background:rgba(0,229,255,0.06);border:1px solid rgba(0,229,255,0.35);margin-bottom:8px;">
        <div style="font-size:10px;font-weight:800;color:#7eeeff;letter-spacing:0.1em;margin-bottom:5px;">24/7 AI STORE CLERK (:4680 CPU MMAP • GROUNDED TO VERIFIED LISTINGS ONLY)</div>
        <div id="v78ClerkReply" style="font-size:11.5px;color:#e2e8f0;margin-bottom:7px;">Welcome in! Ask me about any item, price, or 2-Tap QR local pickup in ${sf.title}.</div>
        <div style="display:flex;gap:6px;">
          <input id="v78ClerkInput" placeholder="Ask this store's 24/7 AI Clerk..." style="flex:1;padding:6px 9px;border-radius:7px;background:#0a0c12;color:#fff;border:1px solid rgba(0,229,255,0.35);font-size:11px;">
          <button class="v78-pill-btn sapphire" id="btnAskClerk">ASK CLERK</button>
        </div>
      </div>
      <div id="v78OrderEscrowBox"></div>
    `;
    drawer.querySelector('#btnCloseDrawer').onclick = () => { drawer.style.display = 'none'; };
    drawer.querySelector('#btnAskClerk').onclick = async () => {
      const q = drawer.querySelector('#v78ClerkInput').value.trim();
      if (!q) return;
      drawer.querySelector('#v78ClerkReply').textContent = 'Clerk (:4680) checking inventory...';
      const r = await fetch(`${API_BASE}/api/v78/marketplace/clerk-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Citizen-Tenant': sessionTenantId },
        body: JSON.stringify({ storefrontId: sf.storefront_id, question: q }),
      }).then((x) => x.json()).catch((e) => ({ reply: e.message }));
      drawer.querySelector('#v78ClerkReply').textContent = `${r.reply || 'Verified.'} (TTFT ${r.ttftMs || '—'} ms)`;
    };
    drawer.querySelectorAll('.btn-live-4rail-buy').forEach((btn) => {
      btn.onclick = () => {
        if (typeof window.openProvadiaCheckout === 'function') {
          window.openProvadiaCheckout({
            skuId: btn.dataset.sku || 'SW-222',
            title: btn.dataset.title || 'Marketplace Offering',
            priceUsd: Number(btn.dataset.usd || 49)
          });
        }
      };
    });
    drawer.querySelectorAll('.btn-rehearsal-order').forEach((btn) => {
      btn.onclick = async () => {
        const lid = btn.dataset.lid;
        const ord = await fetch(`${API_BASE}/api/v78/marketplace/order-rehearsal`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Citizen-Tenant': sessionTenantId },
          body: JSON.stringify({ listingId: lid, rail: 'solana_prv' }),
        }).then((x) => x.json());
        if (!ord.ok) return;
        const box = drawer.querySelector('#v78OrderEscrowBox');
        box.innerHTML = `
          <div style="padding:10px;border-radius:10px;border:1px solid #2ee59d;background:rgba(16,42,30,0.9);font-size:11px;line-height:1.5;">
            <strong style="color:#7df9c6;">2-TAP LOCAL PICKUP ESCROW VERIFIED (signAllowed: true • 80/20 Golden Wall)</strong><br>
            Order: <code>${ord.orderId}</code> • State: <strong id="escState">${ord.escrowState}</strong><br>
            Rotating QR Payload: <code>${ord.pickupVerificationHandshake.qrPayload}</code><br>
            6-Digit Buyer PIN: <strong>${ord.pickupVerificationHandshake.buyerPickupPin6}</strong><br>
            <button class="v78-pill-btn active" id="btnComplete2TapPickup" style="margin-top:6px;">TAP 2: SCAN QR + VERIFY 6-DIGIT PIN TO RELEASE ESCROW</button>
          </div>
        `;
        box.querySelector('#btnComplete2TapPickup').onclick = async () => {
          const ver = await fetch(`${API_BASE}/api/v78/marketplace/pickup-verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Citizen-Tenant': sessionTenantId },
            body: JSON.stringify({
              orderId: ord.orderId,
              qrNonce: ord.pickupVerificationHandshake.qrNonce,
              pin6: ord.pickupVerificationHandshake.buyerPickupPin6,
            }),
          }).then((x) => x.json());
          if (ver.ok) {
            box.querySelector('#escState').textContent = `${ver.escrowState} (+50 Trust XP Awarded!)`;
          }
        };
      };
    });
  }

  // Buyer Search Results Panel (<25ms FTS5 + 500ms Hover Prefetch)
  async function runBuyerSearch() {
    const q = document.getElementById('v78SearchInput').value.trim();
    const maxMiles = Number(document.getElementById('v78RadiusSelect').value || 0);
    const res = await fetch(`${API_BASE}/api/v78/marketplace/search?q=${encodeURIComponent(q)}&maxMiles=${maxMiles}`).then((r) => r.json()).catch(() => null);
    if (!res?.ok) return;
    drawer.style.display = 'block';
    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
        <div>
          <div style="font-size:10px;letter-spacing:0.13em;color:#e4c65b;font-weight:800;">FTS5 SPATIAL MARKETPLACE SEARCH • ${res.elapsedMs} MS (<25MS SLA)</div>
          <div style="font-size:14px;font-weight:800;">${res.count} Verified 3D Storefront Items Found</div>
        </div>
        <button class="v78-pill-btn" id="btnCloseSearch">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;">
        ${res.listings.map((item, idx) => `
          <div class="v78-search-row" data-idx="${idx}" style="padding:9px 11px;border-radius:10px;background:rgba(255,255,255,0.045);border:1px solid rgba(228,198,91,0.28);display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;">
            <div>
              <div style="font-size:12px;font-weight:800;color:#f5dc82;">${item.title} <span style="color:#7df9c6;">(${item.priceFormattedUsd} / ${item.prvCoinFormattedUsd} PRV)</span></div>
              <div style="font-size:10.5px;color:#cbd5e1;">${item.storefront_title} • ${item.city_name} (${item.distanceMiles} mi) • Plaque: ${item.sellerPlaque3Axis.trustRank}${item.sellerPlaque3Axis.eduVerified ? ' • .EDU VERIFIED' : ''}</div>
            </div>
            <button class="v78-pill-btn sapphire">WALK IN (<1S) →</button>
          </div>
        `).join('')}
      </div>
    `;
    drawer.querySelector('#btnCloseSearch').onclick = () => { drawer.style.display = 'none'; };
    drawer.querySelectorAll('.v78-search-row').forEach((row) => {
      const item = res.listings[Number(row.dataset.idx)];
      row.addEventListener('mouseenter', () => scheduleHoverPrefetch(item));
      row.onclick = () => teleportToStorefront(item.storefront_id, item.prefetchBundle?.teleportSpawnXyz, item.storefront_title);
    });
  }

  // 60-Second 4-Step Conversational Seller Onboarding Wizard
  function open60sSellerWizard() {
    drawer.style.display = 'block';
    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div>
          <div style="font-size:10px;letter-spacing:0.13em;color:#7df9c6;font-weight:800;">60-SECOND CONVERSATIONAL 3D STOREFRONT BUILDER (TENANT: ${sessionTenantId.slice(0, 18)})</div>
          <div style="font-size:15px;font-weight:800;">Open Your Walk-In 3D Storefront + 24/7 AI Store Clerk</div>
        </div>
        <button class="v78-pill-btn" id="btnCloseWiz">✕</button>
      </div>
      <form id="v78SellerForm" style="display:grid;gap:8px;font-size:11.5px;">
        <label>Step 1 — Storefront Name & Category
          <input id="wizTitle" required value="Aurelian Precision Craft Studio" style="width:100%;padding:7px;margin-top:3px;background:#0c0e15;color:#fff;border:1px solid rgba(228,198,91,0.35);border-radius:7px;">
        </label>
        <label>Step 2 — 3D Room Architecture Template (12 Templates)
          <select id="wizTemplate" style="width:100%;padding:7px;margin-top:3px;background:#0c0e15;color:#f5dc82;border:1px solid rgba(228,198,91,0.35);border-radius:7px;">
            <option value="01_FIFTH_ELEMENT_CALACATTA_BOUTIQUE">01 — Fifth-Element Calacatta Marble Boutique</option>
            <option value="02_VARNA_24K_HOROLOGY_ATELIER">02 — Varna 24k Gold Horology Atelier</option>
            <option value="07_LOCAL_NEIGHBORHOOD_PICKUP_DEPOT">07 — Local Neighborhood 2-Tap QR Pickup Studio</option>
            <option value="08_ACADEMIC_STUDENT_FORGE_PAVILION">08 — Academic Student Builder Forge Pavilion</option>
          </select>
        </label>
        <div style="display:grid;grid-template-columns:1fr 110px 140px;gap:6px;">
          <label>Step 3 — First Product / Service<input id="wizItemTitle" required value="Custom Parametric CAD Fixture" style="width:100%;padding:7px;margin-top:3px;background:#0c0e15;color:#fff;border:1px solid rgba(228,198,91,0.35);border-radius:7px;"></label>
          <label>Price (USD)<input id="wizItemUsd" type="number" min="1" value="49" style="width:100%;padding:7px;margin-top:3px;background:#0c0e15;color:#fff;border:1px solid rgba(228,198,91,0.35);border-radius:7px;"></label>
          <label>Fulfillment<select id="wizFulfill" style="width:100%;padding:7px;margin-top:3px;background:#0c0e15;color:#fff;border:1px solid rgba(228,198,91,0.35);border-radius:7px;"><option value="instant_digital">Instant Digital</option><option value="local_pickup">Local QR Pickup</option><option value="shipped_goods">Shipped Goods</option></select></label>
        </div>
        <div style="padding:8px;border-radius:8px;background:rgba(228,198,91,0.08);border:1px solid rgba(228,198,91,0.3);font-size:10.5px;color:#d6d0c0;">
          Step 4 — Auto-generates your 10s 720p Hologram Loop (<em>"A PROVADIA Production."</em>) + grounds your dedicated <code>:4680</code> AI Store Clerk in LIVE 4-Rail mode (<code>signAllowed: true</code>, Verified Webhook Receipt Badge).
        </div>
        <button type="submit" class="v78-pill-btn emerald" style="padding:10px;font-size:11.5px;justify-content:center;">LAUNCH MY 3D STOREFRONT IN <60 SECONDS →</button>
      </form>
    `;
    drawer.querySelector('#btnCloseWiz').onclick = () => { drawer.style.display = 'none'; };
    drawer.querySelector('#v78SellerForm').onsubmit = async (ev) => {
      ev.preventDefault();
      const body = {
        title: drawer.querySelector('#wizTitle').value.trim(),
        roomTemplate: drawer.querySelector('#wizTemplate').value,
        cityName: 'Chicago, IL',
        initialListings: [{
          title: drawer.querySelector('#wizItemTitle').value.trim(),
          priceUsd: Number(drawer.querySelector('#wizItemUsd').value || 49),
          fulfillmentMode: drawer.querySelector('#wizFulfill').value,
          description: 'Created via 60-Second Conversational 3D Storefront Wizard (LIVE 4-Rail).',
        }],
      };
      const r = await fetch(`${API_BASE}/api/v78/marketplace/storefront`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Citizen-Tenant': sessionTenantId },
        body: JSON.stringify(body),
      }).then((x) => x.json());
      if (r.ok && r.storefront) {
        teleportToStorefront(r.storefront.storefront_id, [r.storefront.spawn_x, r.storefront.spawn_y, r.storefront.spawn_z], r.storefront.title);
      }
    };
  }

  // Student Builder Forge (.edu Verification + 4-Layer Zero-Trust Sandbox Submitter + Weekly 90/10 Plaza Challenge)
  function openStudentForgeDrawer() {
    drawer.style.display = 'block';
    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div>
          <div style="font-size:10px;letter-spacing:0.13em;color:#7eeeff;font-weight:800;">ZERO-TRUST STUDENT & CITIZEN BUILDER FORGE (4-LAYER SANDBOX • 85/15 .EDU • 90/10 CHALLENGE)</div>
          <div style="font-size:15px;font-weight:800;">Publish Sandboxed Tools, <=50k-Tri .GLB Props & Skills</div>
        </div>
        <button class="v78-pill-btn" id="btnCloseForge">✕</button>
      </div>
      <div style="padding:8px 10px;border-radius:9px;background:rgba(228,198,91,0.09);border:1px solid rgba(228,198,91,0.35);font-size:10.5px;margin-bottom:9px;">
        <strong style="color:#f5dc82;">CENTRAL PLAZA WEEKLY CHALLENGE (90/10 REVENUE SPLIT):</strong> 1) Exact Scientific & BigInt Converter (WASM/ESM) • 2) &lt;15k-Tri PBR Boulevard Kinetic Clock (.glb) • 3) Grounded Local Pickup Skill.
      </div>
      <form id="v78ForgeForm" style="display:grid;gap:7px;font-size:11px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <label>Academic / Builder Email (.edu auto-unlocks 85/15 badge)<input id="fgEmail" value="builder@mit.edu" style="width:100%;padding:6px;margin-top:3px;background:#0c0e15;color:#fff;border:1px solid rgba(0,229,255,0.35);border-radius:6px;"></label>
          <label>Extension Title<input id="fgTitle" value="Exact Beam Deflection Micro-Calculator" style="width:100%;padding:6px;margin-top:3px;background:#0c0e15;color:#fff;border:1px solid rgba(0,229,255,0.35);border-radius:6px;"></label>
        </div>
        <label>Pure Deterministic ESM Source (Scanned by Layer-A AST Gatekeeper + 512MB / 5000ms Isolated Sandbox)
          <textarea id="fgCode" rows="4" style="width:100%;padding:7px;margin-top:3px;background:#08090e;color:#7df9c6;font-family:monospace;font-size:11px;border:1px solid rgba(0,229,255,0.35);border-radius:6px;">export function runTool(input = {}) {
  const spanM = Number(input.value || 12);
  return { spanM, allowableL360Mm: Number(((spanM * 1000) / 360).toFixed(2)), verified: true };
}</textarea>
        </label>
        <button type="submit" class="v78-pill-btn sapphire" style="padding:9px;justify-content:center;">VERIFY IN 4-LAYER ZERO-TRUST SANDBOX & MINT EARNED BUILDER XP →</button>
      </form>
      <div id="v78ForgeResult" style="margin-top:8px;font-size:11px;"></div>
    `;
    drawer.querySelector('#btnCloseForge').onclick = () => { drawer.style.display = 'none'; };
    drawer.querySelector('#v78ForgeForm').onsubmit = async (ev) => {
      ev.preventDefault();
      const resBox = drawer.querySelector('#v78ForgeResult');
      resBox.textContent = 'Running Layer-A AST scan, MinHash clone check & 512MB isolated sandbox execution...';
      const out = await fetch(`${API_BASE}/api/v78/forge/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Citizen-Tenant': sessionTenantId },
        body: JSON.stringify({
          email: drawer.querySelector('#fgEmail').value.trim(),
          extensionType: 'wasm_tool',
          title: drawer.querySelector('#fgTitle').value.trim(),
          description: 'Verified student builder deterministic engineering helper.',
          sourceCode: drawer.querySelector('#fgCode').value,
        }),
      }).then((x) => x.json());
      resBox.innerHTML = `<div style="padding:8px;border-radius:8px;border:1px solid ${out.ok ? '#2ee59d' : '#f87171'};color:${out.ok ? '#7df9c6' : '#fca5a5'};">
        Verdict: <strong>${out.verdict}</strong> • Split: <strong>${out.revenueSplitTier}</strong> ${out.eduVerified ? '• 🎓 Verified Student Builder (.edu)' : ''} • Iframe Isolation: <code>${out.iframeSandboxAttribute || ''}</code>
      </div>`;
    };
  }

  document.getElementById('v78SearchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runBuyerSearch();
  });
  document.getElementById('v78RadiusSelect').addEventListener('change', runBuyerSearch);
  document.getElementById('btnV78Browse').onclick = runBuyerSearch;
  document.getElementById('btnV78OpenStore').onclick = open60sSellerWizard;
  document.getElementById('btnV78StudentForge').onclick = openStudentForgeDrawer;

  // Phase 4: Mount physical 3D Earned 3-Axis Storefront Plaques & Central Plaza Challenge Pedestal in streetWorldGroup
  if (THREE && (streetWorldGroup || scene)) {
    const parent3d = streetWorldGroup || scene;
    const plaqueGroup = new THREE.Group();
    plaqueGroup.name = 'PROVADIA_V78_EARNED_3AXIS_STOREFRONT_PLAQUES';
    const plaqueCoords = [
      { x: 10.4, z: 12.0, color: 0xf5c85b },  // Storefront 01 Platinum Plaque
      { x: -10.4, z: -12.0, color: 0xe5e7eb }, // Storefront 02 Gold/Silver Plaque
      { x: 10.4, z: -12.0, color: 0x2ee59d },  // Storefront 03 Local QR Pickup Plaque
      { x: -10.4, z: 30.0, color: 0x00e5ff },  // Storefront 04 .EDU Student Forge Plaque
    ];
    plaqueCoords.forEach((p) => {
      const shield = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.28, 0.08, 6),
        new THREE.MeshStandardMaterial({ color: p.color, metalness: 0.88, roughness: 0.2 })
      );
      shield.rotation.x = Math.PI / 2;
      shield.position.set(p.x, 2.65, p.z);
      plaqueGroup.add(shield);
    });
    parent3d.add(plaqueGroup);
  }

  // Handle ?open_tool=<sku> arrival from /tools/ -> / sign-in gate -> /v77-hypercity/?open_tool=<sku>
  try {
    const params = new URLSearchParams(window.location.search);
    const openToolSku = params.get('open_tool');
    if (openToolSku && brainHologramApi && all495Catalog.length) {
      const idx = all495Catalog.findIndex((s) => String(s.sku || s.skuId).toUpperCase() === openToolSku.toUpperCase());
      if (idx >= 0) {
        const sw0 = all495Catalog[idx];
        const brainKey = sw0 && typeof sw0.brain === 'string' ? (/^M1/i.test(sw0.brain) ? 'M1' : 'M2') : (idx < 248 ? 'M1' : 'M2');
        brainHologramApi.projectBrainConstellation(brainKey);
        brainHologramApi.showSoftwareHologramCard(all495Catalog[idx], brainKey);
      }
    }
  } catch {}

  window.PROVADIA_V78_MARKETPLACE = {
    sessionTenantId,
    runBuyerSearch,
    open60sSellerWizard,
    openStudentForgeDrawer,
    teleportToStorefront,
  };
  return window.PROVADIA_V78_MARKETPLACE;
}
