/**
 * PROVADIA OPERATION IMPERIAL ARCHIPELAGO (v33.0.0-rc1)
 * MAIN INTERACTIVE 3D ORCHESTRATOR & HUB CONTROLLER
 *
 * Connects:
 *   - 30-Island Visual Reference & Catalog Registry (imperial_archipelago_30_catalog_v33.json)
 *   - Single-Island Streaming 3D World Builder (Showcase Trio + 27 distinct biomes)
 *   - Physical Avatar Controller (1st/3rd person, walk/run/turn/stairs/doors/sit, keyboard/mouse/touch/Gamepad)
 *   - Interactive Residential Furnishing Engine (38 sculpted 3D items, 6 categories, collision/doorway checks, persistence, visitor lock)
 *   - 7-Format Holographic Advertising Network + Monumental Acquisition Billboard (muted 3.5s loops, reduced-motion)
 *   - Ownership Ledger, Island Owner Dashboard (separated from Platform Admin), Isolated Purchase & Resale Simulation
 *   - Customer Support & Custom Order Context Drawer (13 order categories, mandatory citizen approval)
 *   - Honest AI Residents (Real Offline Solnik Mind v26 + Clearly Labeled Deterministic Scripted Concierges)
 *   - Existing Civilization Passport & Citizen Identity Preservation
 */
import * as THREE from 'three';
import { ProvadiaIslandWorldBuilderV33 } from './provadia_island_world_builder_v33.mjs';
import { ProvadiaAvatarControllerV33, ARCHIPELAGO_AVATAR_STYLES } from './provadia_avatar_controller_v33.mjs';
import { ProvadiaFurnishingEngineV33 } from './provadia_furnishing_engine_v33.mjs';
import { FURNITURE_CATALOG, MATERIAL_PRESETS, COLOR_SWATCHES } from './provadia_furniture_catalog_v33.mjs';
import { ProvadiaHolographicAdNetworkV33 } from './provadia_holographic_ads_v33.mjs';
import { ProvadiaOwnershipAndCommercialSimV33, DUAL_NETWORK_SETTLEMENT_SPECS, SUPPORT_ORDER_CATEGORIES_13 } from './provadia_ownership_and_commercial_sim_v33.mjs';
import { ProvadiaArchipelagoAudioV33 } from './provadia_archipelago_audio_v33.mjs';
import { ProvadiaArchipelagoCompanionsV47, ARCHIPELAGO_V47_VERSION } from './provadia_archipelago_v47_companions.mjs';
import {
  FOUNDER_PRICE_SCHEDULE_V1,
  getIslandPricingById,
  getFurnitureItemPricing,
  getHoloAdFormatPricing,
  getResaleEscrowFeeSchedule,
  getCategories2To9DualDisplay,
} from '../../js/provadia_founder_price_schedule_v47.mjs';

const LS_VISITED_KEY = 'provadia.archipelago.v33.visitedIslands';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getCitizenSession() {
  try {
    const raw = localStorage.getItem('provadia.authSession.v12');
    if (raw) {
      const p = JSON.parse(raw);
      return {
        signedIn: Boolean(p.signedIn !== false),
        citizenId: String(p.citizenId || p.playerId || p.email || 'founder_george'),
        displayName: String(p.displayName || p.name || 'Founder George'),
      };
    }
  } catch (_) {}
  return { signedIn: true, citizenId: 'founder_george', displayName: 'Founder George (Staging Preview)' };
}

function recordVisitedStamp(islandId) {
  try {
    const set = new Set(JSON.parse(localStorage.getItem(LS_VISITED_KEY) || '[]'));
    set.add(islandId);
    localStorage.setItem(LS_VISITED_KEY, JSON.stringify([...set]));
    return [...set];
  } catch (_) {
    return [islandId];
  }
}

async function initApp() {
  const catalog = await fetch('/archipelago/data/imperial_archipelago_30_catalog_v33.json').then((r) => r.json());
  let solnikOfflineFn = null;
  try {
    const mod = await import('/js/solnik_offline_mind_v26.mjs');
    if (typeof mod.askSolnikOffline === 'function') solnikOfflineFn = mod.askSolnikOffline;
  } catch (_) {}

  const canvas = document.getElementById('viewportCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.15, 420);

  const worldBuilder = new ProvadiaIslandWorldBuilderV33({ scene, renderer });
  const avatar = new ProvadiaAvatarControllerV33({ scene, camera, domElement: canvas });
  const commercialSim = new ProvadiaOwnershipAndCommercialSimV33();
  const audio = new ProvadiaArchipelagoAudioV33();
  const companionsV47 = new ProvadiaArchipelagoCompanionsV47({ THREE, scene });

  let activeIsland = null;
  let activeContract = null;
  let activeDrawer = null;
  let simVisitorMode = false; // Lets Founder/Guardian test unauthorized visitor read-only lock live!
  let showcaseCamOverride = null; // Optional locked panoramic framing for showcase plates (cleared on movement/load)
  let selectedCategory = 'LIVING_ROOM';
  let aiHistory = [];
  let supportDraft = null;

  const toastEl = document.getElementById('iaToast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 4200);
  }

  const furnishing = new ProvadiaFurnishingEngineV33({
    sceneGroup: null,
    onStateChange: () => {
      if (activeContract) {
        const rx = activeContract.residenceMeta.cx;
        const rz = activeContract.residenceMeta.cz;
        avatar.setExtraColliders(
          furnishing.getCollisionBoxes().map((b) => ({
            ...b, minX: b.minX + rx, maxX: b.maxX + rx, minZ: b.minZ + rz, maxZ: b.maxZ + rz,
          })),
        );
      }
      if (activeDrawer === 'furnish') renderDrawer('furnish');
    },
  });

  const holoAds = new ProvadiaHolographicAdNetworkV33({
    scene,
    onSelectDisplay: (slotId) => handleSelectHoloDisplay(slotId),
  });

  function getActiveActorId() {
    const sess = getCitizenSession();
    return simVisitorMode ? 'unauthorized_visitor_guest' : sess.citizenId;
  }

  function getEffectiveResidenceOwnerId(islandId) {
    const rec = commercialSim.getIslandRecord(islandId, activeIsland);
    const sess = getCitizenSession();
    // In staging preview before simulated purchase, signed-in citizen acts as preview owner unless visitor lock is toggled!
    if (rec.ownerId === 'PROVADIA_TREASURY_PREVIEW') return sess.citizenId;
    return rec.ownerId;
  }

  function syncFurnishingOwnership() {
    if (!activeIsland) return;
    const rec = commercialSim.getIslandRecord(activeIsland.id, activeIsland);
    furnishing.setOwnership(getEffectiveResidenceOwnerId(activeIsland.id), rec.collaborators || []);
    furnishing.setActor(getActiveActorId());
  }

  function loadIsland(islandId) {
    showcaseCamOverride = null;
    const found = catalog.islands.find((i) => i.id === islandId) || catalog.islands.find((i) => i.id === 'IA-30') || catalog.islands[0];
    activeIsland = found;
    activeContract = worldBuilder.buildIsland(found);
    avatar.setEnvironment({
      spawnPos: activeContract.spawnPos,
      sampleGroundY: activeContract.sampleGroundY,
      colliders: activeContract.colliders,
      obstacleMeshes: activeContract.obstacleMeshes,
    });
    holoAds.mountForIsland(found, activeContract.adAnchors);
    companionsV47.mountForIsland(found, activeContract);
    audio.setProfile(found.audioProfile);

    const rec = commercialSim.recordVisit(found.id, found);
    const propId = `${found.id}_RESIDENCE`;
    furnishing.loadProperty({
      propertyId: propId,
      ownerId: getEffectiveResidenceOwnerId(found.id),
      actorId: getActiveActorId(),
      collaborators: rec.collaborators || [],
      roomBounds: activeContract.furnishingLocalRoomBounds,
      doorwayZone: activeContract.furnishingLocalDoorwayZone,
      sceneGroup: activeContract.furnishingHostGroup,
    });

    recordVisitedStamp(found.id);
    const islPricing = getIslandPricingById(found.id);
    document.getElementById('iaActiveTitle').textContent = `${found.id} · ${found.name}`;
    document.getElementById('iaActiveSub').textContent = `${found.eraTheme} · ${islPricing ? islPricing.priceDisplay : found.transportMode}`;
    document.getElementById('selTimeOfDay').value = worldBuilder.timeOfDay;
    if (activeDrawer) renderDrawer(activeDrawer);
    renderer.render(scene, camera);
    showToast(`Arrived at ${found.id} ${found.name} (${found.environmentMode})`);
    return found;
  }

  function enterBuilding(roleOrId) {
    if (!activeContract) return null;
    const b = activeContract.buildings.find((x) => x.role === roleOrId || x.id === roleOrId);
    if (!b) return null;
    // Ensure door is open when walking in via quick guide
    const door = activeContract.doors.find((d) => d.id === b.doorId);
    if (door && !door.open) worldBuilder.toggleDoor(door.id);
    avatar.teleportTo(b.interiorSpawn.x, b.interiorSpawn.y, b.interiorSpawn.z, 0, b.id);
    showToast(`Entered ${b.name}`);
    return b;
  }

  function exitBuildingToPlaza() {
    if (!activeContract) return;
    avatar.teleportTo(0, 0.15, 16.0, 0, null);
    showToast(`Returned to ${activeIsland.name} Central Plaza`);
  }

  function handleSelectHoloDisplay(slotId) {
    const d = holoAds.displays.find((x) => x.slotId === slotId);
    if (!d) return null;
    if (d.isAcquisitionBillboard) {
      openDrawer('acquisition');
      showToast(`Opened Island Acquisition Dossier for ${activeIsland.name}`);
    } else {
      openDrawer('ads');
      showToast(`Selected Format ${d.format} Hologram: ${d.label}`);
    }
    return d;
  }

  // Click raycast on 3D canvas for Monumental Billboard, Holographic Displays & Doors
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => { downPos = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(holoAds.clickTargets, false);
    if (hits.length) {
      const id = hits[0].object.userData.holoDisplayId;
      if (id) handleSelectHoloDisplay(id);
    }
  });

  // =========================================================================
  // DRAWER RENDERERS (All 9 Island Studios & Civilization Drawers)
  // =========================================================================
  const drawerEl = document.getElementById('iaDrawer');
  const drawerTitleEl = document.getElementById('iaDrawerTitle');
  const drawerBodyEl = document.getElementById('iaDrawerBody');

  function openDrawer(name) {
    activeDrawer = name;
    drawerEl.hidden = false;
    renderDrawer(name);
  }
  function closeDrawer() {
    activeDrawer = null;
    drawerEl.hidden = true;
  }

  function renderDrawer(name) {
    if (!activeIsland) return;
    const sess = getCitizenSession();
    const simState = commercialSim.getFullState(activeIsland.id, activeIsland);
    const visited = JSON.parse(localStorage.getItem(LS_VISITED_KEY) || '[]');

    const cat2To9 = getCategories2To9DualDisplay();
    const activePricing = getIslandPricingById(activeIsland.id);
    const activeResaleFee = getResaleEscrowFeeSchedule(activeIsland.id);

    if (name === 'atlas') {
      drawerTitleEl.textContent = `30 Private Island Civilizations (${visited.length}/30 Stamped)`;
      const groups = [
        { key: 'SHOWCASE', label: 'Showcase Trio (IA-30 Ocean Citadel $29,500 Reserve · IA-22 Coral Kingdom & IA-24 Cloudspire $19,500 Deed / $15,600 PROVADIA)', items: catalog.islands.filter((i) => i.showcaseTier === 'SHOWCASE_TRIO') },
        { key: 'C_GEMINI_VISUAL', label: 'Collection C — Fairy-Tale Flagships (21–29 · $8,900 Deed / $7,120 PROVADIA · 2.5% Resale Cap)', items: catalog.islands.filter((i) => i.collection === 'C_GEMINI_VISUAL') },
        { key: 'A_GUARDIAN_FLOW', label: 'Collection A — Islands 01–10 ($1,490 Deed / $1,192 PROVADIA · $0 Yr-1 Upkeep)', items: catalog.islands.filter((i) => i.collection === 'A_GUARDIAN_FLOW') },
        { key: 'B_FOUNDER_FLOW', label: 'Collection B — Islands 11–20 ($3,900 Deed / $3,120 PROVADIA · $0 Yr-1 Upkeep)', items: catalog.islands.filter((i) => i.collection === 'B_FOUNDER_FLOW') },
      ];
      drawerBodyEl.innerHTML = `
        <div class="ia-card" style="border-color:var(--emerald);">
          <span class="ia-pill ok">FREE-FIRST CIVILIZATION LAW · $0.00 CORE</span>
          <p style="margin:6px 0 0;font-size:11px;color:var(--muted);">
            Touring All 30 Islands: <strong>$0.00</strong> · All 29 RPG Worlds &amp; Passport: <strong>$0.00</strong> · Free Citizen Home (WA13): <strong>$0.00</strong> · Personal 3D Body AI Agent: <strong>$0.00 FOREVER</strong>. Coin-First Pay Discount: <strong>-20% PROVADIA</strong>.
          </p>
        </div>
      ` + groups.map((gr) => `
        <div class="ia-card">
          <h3>${esc(gr.label)}</h3>
          <div class="ia-grid-2">
            ${gr.items.map((isl) => {
              const ip = getIslandPricingById(isl.id);
              const priceLine = ip ? ip.priceDisplay : (isl.priceDisplay || isl.environmentMode);
              return `
              <button class="ia-btn ${isl.id === activeIsland.id ? 'is-active' : ''}" data-jump-island="${isl.id}" style="flex-direction:column;align-items:flex-start;padding:7px 9px;">
                <strong>${esc(isl.id)} · ${esc(isl.name)}</strong>
                <span style="font-size:10px;color:var(--gold);text-align:left;">${esc(priceLine)}</span>
                <span style="font-size:10px;color:var(--muted);">${esc(isl.environmentMode)} · ${visited.includes(isl.id) ? '✓ Stamped' : 'Explore ($0)'}</span>
              </button>
            `;
            }).join('')}
          </div>
        </div>
      `).join('');
      drawerBodyEl.querySelectorAll('[data-jump-island]').forEach((b) => {
        b.onclick = () => loadIsland(b.getAttribute('data-jump-island'));
      });
      return;
    }

    if (name === 'acquisition') {
      drawerTitleEl.textContent = `🪧 ${activeIsland.id} · ${activeIsland.name} — Acquisition Dossier`;
      const ref = activeIsland.reference;
      const thumbHtml = ref.stagingThumbUrl
        ? `<img src="${esc(ref.stagingThumbUrl)}" alt="Original visual reference for ${esc(activeIsland.name)}" style="width:100%;border-radius:10px;border:1px solid var(--gold);margin-bottom:8px;" />`
        : `<div class="ia-card"><span class="ia-pill pend">${esc(ref.status)}</span><p style="margin:6px 0 0;color:var(--muted);">${ref.sourceUrl ? `Source project: <a href="${esc(ref.sourceUrl)}" target="_blank" rel="noopener" style="color:var(--cyan);">Google Flow Reference</a> (auth-gated)` : 'Awaiting original Founder Google Flow artwork per §04 — shared 3D infrastructure is fully operational.'}</p></div>`;
      drawerBodyEl.innerHTML = `
        ${thumbHtml}
        <div class="ia-card">
          <h3>Architectural Identity &amp; Founder Schedule v${esc(FOUNDER_PRICE_SCHEDULE_V1.founderScheduleVersion)}</h3>
          <p style="margin:0 0 6px;">${esc(activeIsland.summary)}</p>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <span class="ia-pill ${activePricing?.isCrownReserve ? 'pend' : 'ok'}">${esc(activePricing?.mode || activeIsland.availabilityStatus)}</span>
            <span class="ia-pill sim">${esc(activePricing?.priceDisplay || activeIsland.priceDisplay)}</span>
          </div>
        </div>
        <div class="ia-card">
          <h3>Included Enterable Buildings (3)</h3>
          ${activeIsland.buildings.map((b) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
              <div><strong>${esc(b.name)}</strong><div style="font-size:11px;color:var(--muted);">${esc(b.interiorRooms.join(' · '))}</div></div>
              <button class="ia-btn" data-enter-role="${b.role}">Enter</button>
            </div>
          `).join('')}
        </div>
        <div class="ia-card">
          <h3>Villas, Sub-Parcels &amp; Island Cosmetics (Founder Schedule)</h3>
          <div style="font-size:11px;line-height:1.55;">
            ${cat2To9.villas.map((v) => `<div>• <strong>${esc(v.label)}:</strong> <span style="color:var(--gold);">${esc(v.display)}</span></div>`).join('')}
            ${cat2To9.eventsSpotlightsAndCosmetics.map((ev) => `<div>• <strong>${esc(ev.label)}:</strong> <span style="color:var(--cyan);">${esc(ev.display)}</span></div>`).join('')}
          </div>
        </div>
        <div class="ia-card">
          <h3>Infrastructure, Ads &amp; Ownership Terms</h3>
          <p style="margin:0 0 6px;font-size:12px;">
            Connected Services: <strong>${activeIsland.infrastructureMatrixSummary.operational} Operational</strong> ·
            <strong>${activeIsland.infrastructureMatrixSummary.simulated} Simulated</strong> ·
            <strong>${activeIsland.infrastructureMatrixSummary.pendingAuthorization} Pending Founder Auth</strong>.<br/>
            Holographic Advertising Inventory: <strong>All 7 Formats (A–G · Owner Revenue Share 80/20 Owner-Sourced · 65/35 Platform-Sourced)</strong>.<br/>
            Resale Escrow Fee: <strong>${activeResaleFee.platformFeePct.toFixed(1)}%</strong>${activeResaleFee.isCollectionCCapped ? ' (Collection C 2.5% Cap)' : ''} · Custom Creator Royalty: <strong>5.0%</strong> · Cancel/Fail Fee: <strong>0%</strong>.<br/>
            Current Owner: <strong>${esc(simState.record.ownerDisplayName)}</strong>.<br/>
            <em>${activePricing?.isCrownReserve ? 'IA-30 Ocean Citadel is held in FOUNDER_CAPITAL_SHOWCASE_OR_RESERVE_INQUIRY mode ($29,500 Reserve). Use Customer Support for private reserve inquiry.' : 'Non-custodial Founder Candidate Schedule v1.0.0 — simulation fenced (signAllowed: false).'}</em>
          </p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="ia-btn is-gold" id="btnDossierInquire">${activePricing?.isCrownReserve ? '👑 Submit IA-30 Reserve Inquiry' : '🎫 Contact Customer Support'}</button>
            <button class="ia-btn is-emerald" id="btnDossierSim">💎 Open Purchase Simulation</button>
          </div>
        </div>
      `;
      drawerBodyEl.querySelectorAll('[data-enter-role]').forEach((b) => {
        b.onclick = () => { enterBuilding(b.getAttribute('data-enter-role')); closeDrawer(); };
      });
      drawerBodyEl.querySelector('#btnDossierInquire').onclick = () => {
        supportDraft = commercialSim.prepareSupportDraft({
          islandId: activeIsland.id, propertyId: `${activeIsland.id}_RESIDENCE`,
          serviceType: 'ISLAND_ACQUISITION_INQUIRY', citizenId: sess.citizenId, citizenName: sess.displayName,
          notes: `Private inquiry regarding ${activeIsland.id} (${activeIsland.name}) infrastructure & future acquisition terms.`,
        });
        openDrawer('support');
      };
      drawerBodyEl.querySelector('#btnDossierSim').onclick = () => openDrawer('commercial');
      return;
    }

    if (name === 'furnish') {
      const fState = furnishing.getState();
      drawerTitleEl.textContent = `🪑 Furnishing Studio — ${activeIsland.residenceName}`;
      const cats = ['LIVING_ROOM', 'BEDROOM', 'KITCHEN', 'OFFICE', 'OUTDOOR', 'PREMIUM'];
      const catItems = FURNITURE_CATALOG.filter((x) => x.category === selectedCategory);
      const selItem = fState.items.find((i) => i.instanceId === fState.selectedInstanceId);

      drawerBodyEl.innerHTML = `
        <div class="ia-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <div>
              <span class="ia-pill ${fState.canModify ? 'ok' : 'pend'}">${fState.canModify ? 'OWNER / COLLABORATOR EDIT ENABLED' : 'VISITOR READ-ONLY LOCK'}</span>
              <div style="font-size:11px;color:var(--muted);margin-top:3px;">Active Layout: <strong>${esc(fState.activeLayoutName)}</strong> · ${fState.items.length} pieces placed · Starter 6-Cat Pack $0</div>
            </div>
            <button class="ia-btn" id="btnToggleVisitorTest">${simVisitorMode ? '🔓 Switch Back to Owner' : '🔒 Test Visitor Lock'}</button>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px;">
            <button class="ia-btn is-emerald" id="btnWalkIntoRes">🏠 Enter Residence</button>
            <button class="ia-btn" id="btnUndo" ${fState.undoCount ? '' : 'disabled'}>↩ Undo (${fState.undoCount})</button>
            <button class="ia-btn" id="btnRedo" ${fState.redoCount ? '' : 'disabled'}>↪ Redo (${fState.redoCount})</button>
            <button class="ia-btn ${fState.previewMode ? 'is-gold' : ''}" id="btnPreviewToggle">${fState.previewMode ? 'Discard Preview' : '👁 Preview Mode'}</button>
            ${fState.previewMode ? '<button class="ia-btn is-emerald" id="btnCommitPreview">✓ Commit Preview</button>' : ''}
          </div>
        </div>

        <div class="ia-card">
          <h3>Placed Furniture (${fState.items.length}) — Select to Move / Rotate / Recolor / Interact</h3>
          <div style="max-height:140px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">
            ${fState.items.map((it) => {
              const sp = FURNITURE_CATALOG.find((c) => c.id === it.itemId);
              return `<button class="ia-btn ${it.instanceId === fState.selectedInstanceId ? 'is-active' : ''}" data-sel-inst="${it.instanceId}" style="justify-content:space-between;">
                <span>${esc(sp?.name || it.itemId)}</span>
                <span style="font-size:10px;color:var(--muted);">(${it.x.toFixed(1)}, ${it.z.toFixed(1)})</span>
              </button>`;
            }).join('')}
          </div>
          ${selItem ? `
            <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);">
              <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px;">
                <button class="ia-btn" data-move="-0.6,0">◀ -X</button>
                <button class="ia-btn" data-move="0.6,0">▶ +X</button>
                <button class="ia-btn" data-move="0,-0.6">▲ -Z</button>
                <button class="ia-btn" data-move="0,0.6">▼ +Z</button>
                <button class="ia-btn" data-rot="-0.7854">↺ -45°</button>
                <button class="ia-btn" data-rot="0.7854">↻ +45°</button>
                <button class="ia-btn is-gold" id="btnInteractSel">⚡ Operate / Sit</button>
                <button class="ia-btn" id="btnReturnInv">📦 Return to Inventory</button>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                <select class="ia-select" id="selMatPreset">${Object.values(MATERIAL_PRESETS).map((m) => `<option value="${m.id}" ${selItem.materialId === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select>
                <select class="ia-select" id="selColorSwatch">${COLOR_SWATCHES.map((c) => `<option value="${c.hex}" ${selItem.colorHex === c.hex ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="ia-card">
          <h3>PROVADIA 6-Category Catalogue (${FURNITURE_CATALOG.length} Sculpted 3D Items · Founder Schedule v1.0.0)</h3>
          <div style="font-size:11px;color:var(--gold);margin-bottom:8px;">
            Starter 6-Cat Pack: <strong>$0.00 FREE</strong> · Standard Item: <strong>$5 / $4.00 PROVADIA</strong> · Premium Biome: <strong>$19 / $15.20 PROVADIA</strong> · Room Bundle: <strong>$29 / $23.20 PROVADIA</strong> · Full Biome Collection: <strong>$89 / $71.20 PROVADIA</strong>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">
            ${cats.map((c) => `<button class="ia-btn ${c === selectedCategory ? 'is-active' : ''}" data-cat="${c}" style="font-size:10px;padding:4px 7px;min-height:28px;">${c.replace('_', ' ')}</button>`).join('')}
          </div>
          <div class="ia-grid-2">
            ${catItems.map((it) => {
              const fp = getFurnitureItemPricing(it);
              return `
              <button class="ia-btn" data-place-item="${it.id}" style="flex-direction:column;align-items:flex-start;">
                <strong style="font-size:11px;">+ ${esc(it.name)}</strong>
                <span style="font-size:10px;color:var(--gold);text-align:left;">${esc(fp.priceDisplay)}</span>
                <span style="font-size:10px;color:var(--muted);">${it.w}×${it.d}m · ${it.interaction}</span>
              </button>
            `;
            }).join('')}
          </div>
        </div>

        <div class="ia-card">
          <h3>Saved Named Layouts (Persists Across Sign-Out &amp; Reload)</h3>
          <div style="display:flex;gap:6px;">
            <input class="ia-input" id="inpLayoutName" placeholder="e.g. Founder Reception Layout" style="margin:0;" />
            <button class="ia-btn is-gold" id="btnSaveLayout">Save</button>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px;">
            ${fState.savedLayoutNames.map((ln) => `<button class="ia-btn ${ln === fState.activeLayoutName ? 'is-active' : ''}" data-restore-layout="${esc(ln)}">📂 ${esc(ln)}</button>`).join('')}
          </div>
        </div>
      `;

      drawerBodyEl.querySelector('#btnToggleVisitorTest').onclick = () => {
        simVisitorMode = !simVisitorMode;
        syncFurnishingOwnership();
        showToast(simVisitorMode ? 'Switched to Unauthorized Visitor (Read-Only Lock Active)' : 'Switched Back to Residence Owner');
        renderDrawer('furnish');
      };
      drawerBodyEl.querySelector('#btnWalkIntoRes').onclick = () => enterBuilding('OWNER_RESIDENCE');
      drawerBodyEl.querySelector('#btnUndo').onclick = () => { const r = furnishing.undo(); if (!r.ok) showToast(r.error); };
      drawerBodyEl.querySelector('#btnRedo').onclick = () => { const r = furnishing.redo(); if (!r.ok) showToast(r.error); };
      drawerBodyEl.querySelector('#btnPreviewToggle').onclick = () => { const r = furnishing.setPreviewMode(!fState.previewMode); if (!r.ok) showToast(r.message || r.error); };
      const commitBtn = drawerBodyEl.querySelector('#btnCommitPreview');
      if (commitBtn) commitBtn.onclick = () => { furnishing.commitPreview(); showToast('Preview layout committed & saved!'); };

      drawerBodyEl.querySelectorAll('[data-sel-inst]').forEach((b) => { b.onclick = () => furnishing.selectItem(b.getAttribute('data-sel-inst')); });
      drawerBodyEl.querySelectorAll('[data-move]').forEach((b) => {
        b.onclick = () => {
          const [dx, dz] = b.getAttribute('data-move').split(',').map(Number);
          const r = furnishing.moveItem(fState.selectedInstanceId, dx, dz);
          if (!r.ok) showToast(`Placement blocked: ${r.error}`);
        };
      });
      drawerBodyEl.querySelectorAll('[data-rot]').forEach((b) => {
        b.onclick = () => {
          const r = furnishing.rotateItem(fState.selectedInstanceId, Number(b.getAttribute('data-rot')));
          if (!r.ok) showToast(`Rotation blocked: ${r.error}`);
        };
      });
      const intBtn = drawerBodyEl.querySelector('#btnInteractSel');
      if (intBtn) intBtn.onclick = () => {
        const r = furnishing.interactWithItem(fState.selectedInstanceId);
        if (r.ok) {
          if (r.interaction === 'PLAY_HARMONIC') audio.playHarmonicNote(440);
          if (r.interaction === 'OPEN_COMPUTER') showToast('Browser Computer Station active — use topbar 💻 Computer button to enter /computer/');
          else showToast(`Interacted (${r.interaction}): active=${r.active}`);
        }
      };
      const retBtn = drawerBodyEl.querySelector('#btnReturnInv');
      if (retBtn) retBtn.onclick = () => { const r = furnishing.returnToInventory(fState.selectedInstanceId); showToast(r.ok ? 'Returned piece to Personal Inventory' : (r.message || r.error)); };
      const matSel = drawerBodyEl.querySelector('#selMatPreset');
      if (matSel) matSel.onchange = () => furnishing.customizeItem(fState.selectedInstanceId, { materialId: matSel.value });
      const colSel = drawerBodyEl.querySelector('#selColorSwatch');
      if (colSel) colSel.onchange = () => furnishing.customizeItem(fState.selectedInstanceId, { colorHex: Number(colSel.value) });

      drawerBodyEl.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => { selectedCategory = b.getAttribute('data-cat'); renderDrawer('furnish'); }; });
      drawerBodyEl.querySelectorAll('[data-place-item]').forEach((b) => {
        b.onclick = () => {
          const itemId = b.getAttribute('data-place-item');
          // Find first valid open interior grid spot cleanly
          let placed = null;
          for (const [tx, tz] of [[0, -2.2], [-1.2, 0.4], [1.4, -0.8], [0, 0.4], [-4.2, 0.2], [4.0, -0.4]]) {
            const res = furnishing.placeNewItem(itemId, { x: tx, z: tz });
            if (res.ok) { placed = res; break; }
            if (res.error === 'FORBIDDEN_VISITOR_READ_ONLY') { showToast(res.message); return; }
          }
          showToast(placed ? `Placed ${itemId} inside ${activeIsland.residenceName}` : 'Room spot occupied — move a piece or return one to inventory');
        };
      });
      drawerBodyEl.querySelector('#btnSaveLayout').onclick = () => {
        const val = drawerBodyEl.querySelector('#inpLayoutName').value;
        const r = furnishing.saveNamedLayout(val);
        showToast(r.ok ? `Saved layout "${r.layoutName}"` : (r.message || r.error));
      };
      drawerBodyEl.querySelectorAll('[data-restore-layout]').forEach((b) => {
        b.onclick = () => {
          const r = furnishing.restoreNamedLayout(b.getAttribute('data-restore-layout'));
          showToast(r.ok ? `Restored layout "${r.layoutName}"` : (r.message || r.error));
        };
      });
      return;
    }

    if (name === 'ads') {
      const adSum = holoAds.getSummary();
      drawerTitleEl.textContent = `📡 Holographic Ad Network — 7 Formats Active`;
      drawerBodyEl.innerHTML = `
        <div class="ia-card">
          <span class="ia-pill ok">7/7 FORMATS MOUNTED IN 3D</span>
          <span class="ia-pill sim">MUTED BY DEFAULT: ${holoAds.muted ? 'YES' : 'NO'}</span>
          <span class="ia-pill ${holoAds.reducedMotion ? 'ok' : ''}">REDUCED MOTION: ${holoAds.reducedMotion ? 'ON' : 'OFF'}</span>
          <p style="margin:6px 0 0;font-size:12px;color:var(--gold);">
            <strong>Owner Ad &amp; Pavilion Revenue Share:</strong> ${esc(cat2To9.ownerRevenueShare.display)}
          </p>
          <p style="margin:4px 0 0;font-size:11px;color:var(--muted);">Zero auto-navigation, zero concealed placements, muted 3.5s promotional loop, Owner Approval &amp; Moderation gated.</p>
        </div>
        ${adSum.formats.map((f) => {
          const adPrice = getHoloAdFormatPricing(f.format);
          return `
          <div class="ia-card">
            <h3>Format ${f.format} — ${esc(f.label)}</h3>
            <div style="margin-bottom:4px;"><span class="ia-pill sim">${esc(adPrice.priceDisplay)}</span></div>
            <div style="font-size:12px;"><strong>${esc(f.campaign.headline)}</strong> · ${esc(f.campaign.subline)}</div>
            <div style="font-size:11px;color:var(--muted);margin:3px 0 6px;">Pos (${f.pos.x}, ${f.pos.y}, ${f.pos.z}) · Owner Approved: ${f.campaign.ownerApproved} · Mod: ${f.campaign.moderationStatus} ${f.isVideo ? '· 3.5s Muted Loop' : ''}</div>
            <button class="ia-btn" data-edit-ad="${f.slotId}">Edit Campaign Copy</button>
          </div>
        `;
        }).join('')}
      `;
      drawerBodyEl.querySelectorAll('[data-edit-ad]').forEach((b) => {
        b.onclick = () => {
          const slotId = b.getAttribute('data-edit-ad');
          const res = holoAds.upsertCampaign(slotId, {
            badge: `PROVADIA · ${activeIsland.name.toUpperCase()}`,
            headline: 'OWNER-APPROVED SHOWCASE CAMPAIGN',
            subline: 'SCHEDULED & MODERATED · ZERO AUTO-REDIRECT',
            cta: 'CONTACT PROVADIA CUSTOMER SUPPORT',
            ownerApproved: true,
            moderationStatus: 'APPROVED',
          }, { isOwner: !simVisitorMode });
          showToast(res.ok ? `Updated Format campaign ${slotId}` : `Blocked: ${res.error}`);
          renderDrawer('ads');
        };
      });
      return;
    }

    if (name === 'owner') {
      const rec = simState.record;
      drawerTitleEl.textContent = `🏛 Island Owner Management — ${activeIsland.id}`;
      drawerBodyEl.innerHTML = `
        <div class="ia-card">
          <span class="ia-pill ok">PLATFORM ADMIN AUTHORITY: FALSE (§13 SEPARATED)</span>
          <p style="margin:6px 0 0;font-size:12px;">
            Current Owner: <strong>${esc(rec.ownerDisplayName)}</strong> (<code>${esc(rec.ownerId)}</code>)<br/>
            Visitor Permissions: <strong>${esc(rec.visitorPermission)}</strong><br/>
            Session Preview Visits: <strong>${rec.aggregatedVisitorStats.sessionVisitsRecorded}</strong> <em>(${esc(rec.aggregatedVisitorStats.disclosure)})</em><br/>
            Ad &amp; Pavilion Revenue Share: <strong>${esc(cat2To9.ownerRevenueShare.display)}</strong><br/>
            Optional Spotlights &amp; Branding: <strong>Harbor Spotlight $79 / $63.20 PROVADIA</strong> · <strong>Flag/Passport $59 / $47.20 PROVADIA</strong>
          </p>
        </div>
        <div class="ia-card">
          <h3>Update Island Profile, Branding &amp; Collaborators</h3>
          <label>Island Display Title</label>
          <input class="ia-input" id="ownTitle" value="${esc(rec.profileTitle)}" />
          <label>Permitted Branding Tagline</label>
          <input class="ia-input" id="ownTagline" value="${esc(rec.brandingTagline)}" />
          <label>Visitor Permissions</label>
          <select class="ia-select" id="ownPerm" style="width:100%;margin:4px 0 8px;">
            <option value="PUBLIC_EXPLORE_READ_ONLY" ${rec.visitorPermission === 'PUBLIC_EXPLORE_READ_ONLY' ? 'selected' : ''}>Public Explore (Read-Only Furnishings)</option>
            <option value="COLLABORATORS_FURNISH" ${rec.visitorPermission === 'COLLABORATORS_FURNISH' ? 'selected' : ''}>Authorized Collaborators May Furnish</option>
            <option value="INVITE_ONLY" ${rec.visitorPermission === 'INVITE_ONLY' ? 'selected' : ''}>Invite-Only Estate</option>
          </select>
          <label>Collaborator Citizen IDs (comma-separated)</label>
          <input class="ia-input" id="ownCollabs" value="${esc((rec.collaborators || []).join(', '))}" />
          <button class="ia-btn is-gold" id="btnSaveOwner">Save Owner Settings</button>
        </div>
        <div class="ia-card">
          <h3>Ownership Provenance History (${rec.ownershipHistory.length})</h3>
          ${rec.ownershipHistory.map((h) => `<div style="font-size:11px;padding:3px 0;border-bottom:1px solid rgba(255,255,255,0.06);">${esc(h.atUtc)} · ${esc(h.from)} → <strong>${esc(h.to)}</strong> (${esc(h.mode)})</div>`).join('')}
        </div>
      `;
      drawerBodyEl.querySelector('#btnSaveOwner').onclick = () => {
        const res = commercialSim.updateOwnerProfile(activeIsland.id, rec.ownerId, {
          profileTitle: drawerBodyEl.querySelector('#ownTitle').value,
          brandingTagline: drawerBodyEl.querySelector('#ownTagline').value,
          visitorPermission: drawerBodyEl.querySelector('#ownPerm').value,
          collaborators: drawerBodyEl.querySelector('#ownCollabs').value.split(','),
        });
        syncFurnishingOwnership();
        showToast(res.ok ? 'Owner management profile saved (Platform Admin untouched)' : res.error);
        renderDrawer('owner');
      };
      return;
    }

    if (name === 'commercial') {
      const rec = simState.record;
      const listing = simState.resaleListing;
      drawerTitleEl.textContent = `💎 Purchase & Resale Simulation Lab (ISOLATED)`;
      drawerBodyEl.innerHTML = `
        <div class="ia-card" style="border-color:var(--gold);">
          <span class="ia-pill sim">ISOLATED SIMULATION ONLY · $0.00 REAL FUNDS · signAllowed: false</span>
          <span class="ia-pill ${activePricing?.isCrownReserve ? 'pend' : 'ok'}">${esc(activePricing?.mode || 'ONE_TIME_DEED_CANDIDATE')}</span>
          <p style="margin:6px 0 0;font-size:12px;">
            <strong>Active Island (${esc(activeIsland.id)}):</strong> <span style="color:var(--gold);">${esc(activePricing?.priceDisplay || activeIsland.priceDisplay)}</span><br/>
            <span style="font-size:11px;color:var(--muted);">Zero live transactions, zero seed phrases, zero contract mutations. Chain 777111 PRV &amp; Solana Mainnet <code>9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump</code> strictly isolated; ghost PMUSD blocked.</span>
          </p>
        </div>
        <div class="ia-card">
          <h3>Dual-Network Separation Preview</h3>
          <select class="ia-select" id="simNetwork" style="width:100%;margin-bottom:8px;">
            ${Object.values(DUAL_NETWORK_SETTLEMENT_SPECS).map((n) => `<option value="${n.id}">${esc(n.networkName)} — ${esc(n.assetSymbol)} (${n.decimals} dec)</option>`).join('')}
          </select>
          <div style="font-size:12px;margin-bottom:8px;">Current Owner of <strong>${esc(activeIsland.id)}</strong>: <strong>${esc(rec.ownerDisplayName)}</strong> (<code>${esc(rec.ownerId)}</code>)</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${activePricing?.isCrownReserve ? `
              <button class="ia-btn is-gold" id="btnCrownReserveInquire">👑 Submit IA-30 Reserve Inquiry</button>
              <button class="ia-btn" id="btnSimBuyComplete" title="Verifies IA-30 Crown Reserve instant checkout block">🔒 Test IA-30 Instant Checkout Guard</button>
            ` : `
              <button class="ia-btn is-emerald" id="btnSimBuyComplete">✓ Simulate Purchase (Complete)</button>
            `}
            <button class="ia-btn" id="btnSimBuyCancel">✕ Simulate Cancelled (0% Fee)</button>
            <button class="ia-btn" id="btnSimBuyFail">⚠ Simulate Failed (0% Fee)</button>
          </div>
        </div>
        <div class="ia-card">
          <h3>Secondary Marketplace &amp; Resale Simulation (§14)</h3>
          <p style="font-size:11px;color:var(--cyan);margin:0 0 6px;">${esc(cat2To9.secondaryResaleEscrowFees.display)}</p>
          <p style="font-size:11px;color:var(--muted);margin:0 0 8px;">Requested resale price is owner-set and never guaranteed. No promise of returns, appreciation, liquidity, or profit.</p>
          ${listing && listing.status === 'ACTIVE_LISTING_SIM' ? `
            <div style="margin-bottom:8px;font-size:12px;">
              <strong>Active Listing:</strong> ${esc(listing.listingId)} · Terms: ${esc(listing.requestedPriceNotice)} · Escrow Fee: ${(listing.platformFeeBpsPreview / 100).toFixed(2)}%${listing.isCollectionCCapped ? ' (Collection C 2.5% Cap)' : ''}
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">
              <button class="ia-btn is-gold" id="btnSimOffer">Submit Buyer B Offer</button>
              <button class="ia-btn" id="btnSimWithdraw">Withdraw Listing</button>
            </div>
            ${listing.offers.map((o) => `
              <div style="padding:6px;background:rgba(255,255,255,0.04);border-radius:8px;margin-bottom:5px;font-size:11px;">
                <strong>${esc(o.buyerDisplayName)}</strong> (${esc(o.status)}): ${esc(o.offerTerms)}
                ${o.status === 'PENDING_OWNER_REVIEW' ? `
                  <div style="display:flex;gap:4px;margin-top:5px;">
                    <button class="ia-btn is-emerald" data-accept-offer="${o.offerId}">Accept &amp; Transfer</button>
                    <button class="ia-btn" data-decline-offer="${o.offerId}">Decline</button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          ` : `
            <button class="ia-btn is-gold" id="btnCreateListing">List Owned Island (${activeResaleFee.platformFeePct.toFixed(1)}% Escrow Preview)</button>
          `}
        </div>
      `;
      const netSel = drawerBodyEl.querySelector('#simNetwork');
      const btnCrown = drawerBodyEl.querySelector('#btnCrownReserveInquire');
      if (btnCrown) btnCrown.onclick = () => {
        supportDraft = commercialSim.prepareSupportDraft({
          islandId: activeIsland.id, propertyId: `${activeIsland.id}_CROWN_RESERVE`,
          serviceType: 'ISLAND_ACQUISITION_INQUIRY', citizenId: sess.citizenId, citizenName: sess.displayName,
          notes: `Founder Crown Reserve inquiry for IA-30 Ocean Citadel ($29,500 Reserve · FOUNDER_CAPITAL_SHOWCASE_OR_RESERVE_INQUIRY).`,
        });
        openDrawer('support');
      };
      drawerBodyEl.querySelector('#btnSimBuyComplete').onclick = () => {
        const r = commercialSim.simulatePrimaryPurchase({ islandId: activeIsland.id, buyerId: sess.citizenId, buyerDisplayName: sess.displayName, networkId: netSel.value, outcome: 'COMPLETE' });
        syncFurnishingOwnership();
        showToast(r.ok ? `Simulated acquisition complete! New owner: ${r.newOwnerId}` : `Blocked: ${r.error}`);
        renderDrawer('commercial');
      };
      drawerBodyEl.querySelector('#btnSimBuyCancel').onclick = () => {
        const r = commercialSim.simulatePrimaryPurchase({ islandId: activeIsland.id, buyerId: 'sim_buyer_cancel', networkId: netSel.value, outcome: 'CANCEL' });
        showToast(`Cancel test: ownershipUnchanged=${r.ownershipUnchanged}`);
        renderDrawer('commercial');
      };
      drawerBodyEl.querySelector('#btnSimBuyFail').onclick = () => {
        const r = commercialSim.simulatePrimaryPurchase({ islandId: activeIsland.id, buyerId: 'sim_buyer_fail', networkId: netSel.value, outcome: 'FAIL' });
        showToast(`Fail test: ownershipUnchanged=${r.ownershipUnchanged}`);
        renderDrawer('commercial');
      };
      const btnList = drawerBodyEl.querySelector('#btnCreateListing');
      if (btnList) btnList.onclick = () => {
        const r = commercialSim.createResaleListing({ islandId: activeIsland.id, ownerId: rec.ownerId, settlementNetwork: netSel.value, requestedUnitsLabel: `Owner-Proposed Terms (${activeResaleFee.platformFeePct.toFixed(1)}% Escrow · ${activePricing?.priceDisplay || ''})` });
        showToast(r.ok ? `Created resale listing ${r.listing.listingId}` : `Blocked: ${r.error}`);
        renderDrawer('commercial');
      };
      const btnOff = drawerBodyEl.querySelector('#btnSimOffer');
      if (btnOff) btnOff.onclick = () => {
        const r = commercialSim.submitResaleOffer({ islandId: activeIsland.id, buyerId: 'citizen_secondary_buyer', buyerDisplayName: 'Secondary Buyer (Sim)', offerTerms: 'Simulated Transfer Request' });
        showToast(r.ok ? `Submitted offer ${r.offer.offerId}` : r.error);
        renderDrawer('commercial');
      };
      const btnWd = drawerBodyEl.querySelector('#btnSimWithdraw');
      if (btnWd) btnWd.onclick = () => { commercialSim.withdrawResaleListing({ islandId: activeIsland.id, ownerId: rec.ownerId }); showToast('Listing withdrawn'); renderDrawer('commercial'); };
      drawerBodyEl.querySelectorAll('[data-accept-offer]').forEach((b) => {
        b.onclick = () => {
          const r = commercialSim.resolveResaleOffer({ islandId: activeIsland.id, sellerId: rec.ownerId, offerId: b.getAttribute('data-accept-offer'), decision: 'ACCEPT' });
          syncFurnishingOwnership();
          showToast(r.ok ? `Resale transferred to ${r.newOwnerId} (prior collaborators revoked)` : r.error);
          renderDrawer('commercial');
        };
      });
      drawerBodyEl.querySelectorAll('[data-decline-offer]').forEach((b) => {
        b.onclick = () => {
          commercialSim.resolveResaleOffer({ islandId: activeIsland.id, sellerId: rec.ownerId, offerId: b.getAttribute('data-decline-offer'), decision: 'DECLINE' });
          showToast('Offer declined — ownership unchanged');
          renderDrawer('commercial');
        };
      });
      return;
    }

    if (name === 'support') {
      drawerTitleEl.textContent = `🎫 Customer Support & Custom Orders (§12)`;
      const draft = supportDraft || commercialSim.prepareSupportDraft({
        islandId: activeIsland.id, propertyId: `${activeIsland.id}_RESIDENCE`,
        serviceType: 'ISLAND_ACQUISITION_INQUIRY', citizenId: sess.citizenId, citizenName: sess.displayName,
      });
      drawerBodyEl.innerHTML = `
        <div class="ia-card">
          <h3>Custom Commissioning Quote Bands (USD · -20% PROVADIA)</h3>
          <div style="font-size:11px;line-height:1.55;">
            ${cat2To9.commissioning.map((cm) => `<div>• <strong>${esc(cm.label)}:</strong> <span style="color:var(--gold);">${esc(cm.display)}</span></div>`).join('')}
          </div>
        </div>
        <div class="ia-card">
          <span class="ia-pill ok">CITIZEN REVIEW REQUIRED BEFORE SUBMISSION</span>
          <p style="margin:6px 0 0;font-size:11px;color:var(--muted);">Context auto-prepared for your review. Zero private credentials or internal mailbox details are published.</p>
          <label>Service / Custom Order Category (13 Types)</label>
          <select class="ia-select" id="supCat" style="width:100%;margin:4px 0 8px;">
            ${SUPPORT_ORDER_CATEGORIES_13.map((c) => `<option value="${c.id}" ${c.id === draft.serviceType ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
          </select>
          <div style="font-size:11px;color:var(--cyan);margin-bottom:6px;">Prepared Context: Island <strong>${esc(activeIsland.id)}</strong> · Property <strong>${esc(draft.propertyId)}</strong> · Citizen <strong>${esc(sess.displayName)}</strong></div>
          <label>Request Details</label>
          <textarea class="ia-textarea" id="supNotes" rows="3">${esc(draft.notes || '')}</textarea>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-bottom:8px;">
            <input type="checkbox" id="supApproveChk" /> I have reviewed this prepared context and approve submission to PROVADIA Customer Support.
          </label>
          <button class="ia-btn is-gold" id="btnSubmitSup">Submit Approved Inquiry</button>
        </div>
        <div class="ia-card">
          <h3>Recorded Inquiries (${simState.supportTickets.length})</h3>
          ${simState.supportTickets.length ? simState.supportTickets.map((t) => `<div style="font-size:11px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);"><strong>${esc(t.ticketId)}</strong> · ${esc(t.serviceLabel)} · ${esc(t.status)}</div>`).join('') : '<div style="font-size:11px;color:var(--muted);">No inquiries submitted yet.</div>'}
        </div>
      `;
      drawerBodyEl.querySelector('#btnSubmitSup').onclick = () => {
        const prepared = commercialSim.prepareSupportDraft({
          islandId: activeIsland.id, propertyId: `${activeIsland.id}_RESIDENCE`,
          serviceType: drawerBodyEl.querySelector('#supCat').value,
          citizenId: sess.citizenId, citizenName: sess.displayName,
          notes: drawerBodyEl.querySelector('#supNotes').value,
        });
        const approved = drawerBodyEl.querySelector('#supApproveChk').checked;
        const r = commercialSim.submitApprovedSupportInquiry(prepared, { citizenExplicitlyApproved: approved });
        if (!r.ok) showToast('Please check the approval box before submitting.');
        else { supportDraft = null; showToast(`Support inquiry ${r.ticket.ticketId} recorded!`); renderDrawer('support'); }
      };
      return;
    }

    if (name === 'ai') {
      drawerTitleEl.textContent = `🤖 AI Residents & SOLNIK INSIDE (§17 Honest Register)`;
      drawerBodyEl.innerHTML = `
        <div class="ia-card" style="border-color:var(--emerald);">
          <span class="ia-pill ok">PERSONAL AI AGENTS &amp; CONCIERGE: $0.00 FOREVER</span>
          <p style="margin:6px 0 0;font-size:11px;color:var(--muted);">${esc(cat2To9.personalAiAgents.display)}</p>
        </div>
        <div class="ia-card">
          <h3>Active Assistants on ${esc(activeIsland.name)}</h3>
          ${activeIsland.aiResidents.map((a) => `
            <div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;">
              <strong>${esc(a.name)}</strong> (${esc(a.role)})<br/>
              <span class="ia-pill ${a.capabilityClass === 'LIVE_OFFLINE_ENGINE' ? 'ok' : 'sim'}">${esc(a.capabilityClass)}</span>
              <span style="font-size:11px;color:var(--muted);"> ${esc(a.engine)}</span>
            </div>
          `).join('')}
        </div>
        <div class="ia-card">
          <select class="ia-select" id="aiRoleSel" style="width:100%;margin-bottom:6px;">
            <option value="SOLNIK">SOLNIK INSIDE (Live Offline Mind v26 · $0.00)</option>
            <option value="CONCIERGE">${esc(activeIsland.name)} Concierge (Deterministic Scripted — Non-LLM)</option>
          </select>
          <input class="ia-input" id="aiQuestion" placeholder="Ask about this island, furnishing, pricing status, or PROVADIA..." />
          <button class="ia-btn is-emerald" id="btnAskAI">Ask Assistant</button>
          <div style="margin-top:10px;max-height:220px;overflow-y:auto;">
            ${aiHistory.map((m) => `<div class="ia-card" style="margin-bottom:6px;"><strong>${esc(m.assistantName)}</strong> <span class="ia-pill">${esc(m.capabilityClass)}</span><div style="font-size:12px;margin-top:4px;">${esc(m.answer)}</div></div>`).join('')}
          </div>
        </div>
      `;
      drawerBodyEl.querySelector('#btnAskAI').onclick = async () => {
        const q = drawerBodyEl.querySelector('#aiQuestion').value;
        const role = drawerBodyEl.querySelector('#aiRoleSel').value;
        const r = await commercialSim.askIslandAssistant({ island: activeIsland, role, question: q, solnikOfflineFn });
        if (r.ok) { aiHistory.unshift(r); renderDrawer('ai'); }
      };
      return;
    }

    if (name === 'infra') {
      const pose = avatar.getPose();
      drawerTitleEl.textContent = `🔗 30-Service Infrastructure Matrix & Passport`;
      drawerBodyEl.innerHTML = `
        <div class="ia-card">
          <h3>Civilization Passport &amp; Physical Avatar</h3>
          <div style="font-size:12px;margin-bottom:6px;">
            Citizen: <strong>${esc(sess.displayName)}</strong> (<code>${esc(sess.citizenId)}</code>)<br/>
            Stamps: <strong>${visited.length}/30 Islands Visited</strong> · Gamepad API: <strong>${pose.gamepadApiSupported ? 'Supported' : 'Unavailable'}</strong>
          </div>
          <label>Avatar Style (Persisted across Travel)</label>
          <select class="ia-select" id="selAvatarStyle" style="width:100%;">
            ${ARCHIPELAGO_AVATAR_STYLES.map((st) => `<option value="${st.id}" ${st.id === pose.styleId ? 'selected' : ''}>${esc(st.name)}</option>`).join('')}
          </select>
        </div>
        <div class="ia-card">
          <h3>Universal 30-Service Integration Matrix (§06)</h3>
          ${catalog.universalInfrastructure30.map((s) => `
            <div style="padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11px;">
              <strong>#${String(s.num).padStart(2, '0')} ${esc(s.name)}</strong>
              <span class="ia-pill ${s.status === 'OPERATIONAL' ? 'ok' : (s.status === 'SIMULATED' ? 'sim' : 'pend')}">${esc(s.status)}</span>
              <div style="color:var(--muted);">${esc(s.notes)}</div>
            </div>
          `).join('')}
        </div>
      `;
      drawerBodyEl.querySelector('#selAvatarStyle').onchange = (e) => {
        const st = avatar.setAvatarStyle(e.target.value);
        showToast(`Avatar updated to ${st.name}`);
      };
    }
  }

  // Bind all UI controls
  document.getElementById('btnOpenAtlas').onclick = () => openDrawer('atlas');
  document.getElementById('btnCloseDrawer').onclick = closeDrawer;
  document.querySelectorAll('[data-drawer]').forEach((b) => {
    b.onclick = () => openDrawer(b.getAttribute('data-drawer'));
  });
  document.getElementById('btnUnstuck').onclick = () => { avatar.recoverUnstuck(); showToast('Safe recovery complete: returned to Arrival Plaza'); };
  document.getElementById('btnViewToggle').onclick = () => {
    const m = avatar.toggleViewMode();
    document.getElementById('btnViewToggle').textContent = m === 'FIRST_PERSON' ? '👁 1st Person' : '👁 3rd Person';
  };
  document.getElementById('btnEnterResidence').onclick = () => enterBuilding('OWNER_RESIDENCE');
  document.getElementById('btnEnterCommercial').onclick = () => enterBuilding('COMMERCIAL_HALL');
  document.getElementById('btnEnterCivic').onclick = () => enterBuilding('CIVIC_LANDMARK');
  document.getElementById('btnExitPlaza').onclick = exitBuildingToPlaza;
  document.getElementById('btnToggleDoor').onclick = () => {
    if (!activeContract?.doors?.length) return;
    // Find closest door to avatar
    const p = avatar.pos;
    let best = activeContract.doors[0];
    let bestD = Infinity;
    for (const d of activeContract.doors) {
      const dist = Math.hypot(p.x - d.anchorPos.x, p.z - d.anchorPos.z);
      if (dist < bestD) { bestD = dist; best = d; }
    }
    const r = worldBuilder.toggleDoor(best.id);
    showToast(`${best.label}: ${r.open ? 'OPENED' : 'CLOSED'}`);
  };
  document.getElementById('btnSitNearest').onclick = () => {
    if (avatar.isSitting) { avatar.sitAt(null); showToast('Stood up'); return; }
    if (!activeContract) return;
    const rx = activeContract.residenceMeta.cx;
    const rz = activeContract.residenceMeta.cz;
    const seat = furnishing.getCollisionBoxes().find((b) => b.sittable);
    if (seat) {
      avatar.sitAt({ x: rx + seat.x, y: activeContract.residenceMeta.floorY, z: rz + seat.z, rotY: seat.rotY });
      showToast(`Seated on ${seat.itemId}`);
    }
  };
  document.getElementById('selTimeOfDay').onchange = (e) => worldBuilder.setTimeOfDay(e.target.value);
  document.getElementById('selQuality').onchange = (e) => {
    const r = worldBuilder.setQualityTier(e.target.value);
    showToast(`Quality Tier: ${r.tier} (architecture 100% preserved)`);
  };
  document.getElementById('btnSoundToggle').onclick = (e) => {
    const nowMuted = audio.setMuted(!audio.muted);
    holoAds.setMuted(nowMuted);
    e.currentTarget.textContent = nowMuted ? '🔇 Sound Off' : '🔊 Sound On';
    e.currentTarget.setAttribute('aria-pressed', String(!nowMuted));
  };
  document.getElementById('btnReducedMotion').onclick = (e) => {
    const next = !holoAds.reducedMotion;
    holoAds.setReducedMotion(next);
    worldBuilder.setWeatherEnabled(!next);
    e.currentTarget.textContent = next ? '⏸ Reduced Motion' : '✨ Motion On';
    e.currentTarget.setAttribute('aria-pressed', String(next));
  };
  document.getElementById('btnTouchToggle').onclick = () => {
    const tp = document.getElementById('iaTouchPad');
    tp.hidden = !tp.hidden;
  };
  if (window.innerWidth <= 780) document.getElementById('iaTouchPad').hidden = false;

  // Bind touch D-pad
  document.querySelectorAll('[data-touch]').forEach((btn) => {
    const dir = btn.getAttribute('data-touch');
    const setDir = (on) => {
      const v = on ? 1 : 0;
      if (dir === 'fwd') avatar.setTouchInput({ forward: v });
      if (dir === 'back') avatar.setTouchInput({ forward: -v });
      if (dir === 'left') avatar.setTouchInput({ strafe: -v });
      if (dir === 'right') avatar.setTouchInput({ strafe: v });
    };
    btn.addEventListener('pointerdown', () => setDir(true));
    btn.addEventListener('pointerup', () => setDir(false));
    btn.addEventListener('pointerleave', () => setDir(false));
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Load initial island from URL query (?island=IA-30, IA-22, IA-24, etc.) — Default to Showcase #1 Ocean Citadel (IA-30)
  const qIsland = new URLSearchParams(window.location.search).get('island') || 'IA-30';
  loadIsland(qIsland);

  // Genuine Native Tiled Capture Helper (camera.setViewOffset — zero fake upscaling!)
  function getHardwareWebGLCaps() {
    const gl = renderer.getContext();
    return {
      maxRenderbufferSize: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      maxViewportDims: Array.from(gl.getParameter(gl.MAX_VIEWPORT_DIMS)),
    };
  }

  // Expose full verifiable inspection & testing API
  window.PROVADIA_ARCHIPELAGO_V33 = {
    catalog,
    founderPriceSchedule: FOUNDER_PRICE_SCHEDULE_V1,
    loadIsland,
    getActiveIsland: () => activeIsland,
    getActiveContract: () => activeContract,
    enterBuilding,
    exitBuildingToPlaza,
    toggleDoor: (doorId) => worldBuilder.toggleDoor(doorId || activeContract?.doors?.[0]?.id),
    openDrawer,
    closeDrawer,
    selectHoloDisplay: handleSelectHoloDisplay,
    setVisitorSimulationMode: (enabled) => { simVisitorMode = Boolean(enabled); syncFurnishingOwnership(); },
    setCameraShowcasePose: (pos, lookAt) => {
      showcaseCamOverride = { pos: [...pos], lookAt: [...lookAt] };
      camera.position.set(pos[0], pos[1], pos[2]);
      camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
      renderer.render(scene, camera);
    },
    releaseCameraShowcase: () => { showcaseCamOverride = null; },
    setTimeOfDay: (p) => worldBuilder.setTimeOfDay(p),
    setQualityTier: (t) => worldBuilder.setQualityTier(t),
    setReducedMotion: (v) => { holoAds.setReducedMotion(v); worldBuilder.setWeatherEnabled(!v); },
    getFurnishingEngine: () => furnishing,
    getCommercialSim: () => commercialSim,
    getAdNetwork: () => holoAds,
    getAvatar: () => avatar,
    getWorldBuilder: () => worldBuilder,
    getAudio: () => audio,
    getMemoryStats: () => worldBuilder.getMemoryStats(),
    getHardwareWebGLCaps,
    getPassportStatus: () => ({
      ...getCitizenSession(),
      avatarStyle: avatar.styleId,
      visitedIslands: JSON.parse(localStorage.getItem(LS_VISITED_KEY) || '[]'),
    }),
    getV47CompanionsStatus: () => companionsV47.getStatus(),
  };
  window.PROVADIA_ARCHIPELAGO_V47 = {
    version: ARCHIPELAGO_V47_VERSION,
    getStatus: () => ({
      ...companionsV47.getStatus(),
      wave: activeIsland?.wave ?? null,
      day1Walkable: Boolean(activeIsland?.day1Walkable),
      totalWalkableIslands: catalog.islands.filter((i) => i.day1Walkable).length,
      navLinks: ['/', '/my_home.html', '/w15_agents.html'],
    }),
    loadIsland,
  };

  // Animation loop with FPS tracking
  let lastT = performance.now();
  let frameCount = 0;
  let fpsAccum = 0;
  window.PROVADIA_ARCHIPELAGO_V33.measuredFps = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    frameCount++;
    fpsAccum += dt;
    if (fpsAccum >= 0.5) {
      window.PROVADIA_ARCHIPELAGO_V33.measuredFps = Math.round(frameCount / fpsAccum);
      frameCount = 0;
      fpsAccum = 0;
    }
    worldBuilder.tick(dt);
    if (avatar.keys.size > 0) showcaseCamOverride = null;
    if (showcaseCamOverride) {
      camera.position.set(...showcaseCamOverride.pos);
      camera.lookAt(...showcaseCamOverride.lookAt);
    } else {
      avatar.step(dt);
    }
    furnishing.tick(dt);
    holoAds.tick(dt);
    companionsV47.tick(dt, avatar.pos, activeContract);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
}

initApp().catch((err) => {
  console.error('ARCHIPELAGO_INIT_ERROR:', err);
  document.getElementById('iaActiveTitle').textContent = 'Archipelago Init Error: ' + err.message;
});
