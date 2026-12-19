// PROVADIA v55.0.0 — All 29 Worlds Deep-Linking + 240-Frame Entrance Stage + W08 SHA-256 + W18 Isolation + W27 AGM
import { exactPendulumPeriodSec } from './provadia_agm_pendulum_v54.mjs';
import { initSolnikMuteGuardV54 } from './provadia_voice_mute_guard_v54.mjs';
import { mountProvadiaSurferCanvas240 } from './provadia_surfer_canvas_240_v55.mjs';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function detectWorldCode() {
  const m = window.location.pathname.match(/\/w(\d{2})_/i) || window.location.search.match(/world=W(\d{2})/i);
  return m ? `W${m[1]}` : null;
}

function ensureSurferCssLoaded() {
  if (typeof document === 'undefined') return;
  if (!document.querySelector('link[href*="provadia_surfer_horology_v55.css"]')) {
    const lk = document.createElement('link');
    lk.rel = 'stylesheet';
    lk.href = '/css/provadia_surfer_horology_v55.css';
    document.head.appendChild(lk);
  }
}

export async function sha256BytesHex(input) {
  const bytes = input instanceof Uint8Array
    ? input
    : new TextEncoder().encode(String(input == null ? '' : input));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function getW18StorageKey(citizenId) {
  const cleanId = String(citizenId || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `provadia.w18.estate.${cleanId}.v54`;
}

export function saveW18EstateIsolated(citizenId, estateObj) {
  const key = getW18StorageKey(citizenId);
  const payload = { ...estateObj, citizenId, updatedAtUtc: new Date().toISOString() };
  localStorage.setItem(key, JSON.stringify(payload));
  return { key, payload };
}

export function loadW18EstateIsolated(citizenId) {
  const key = getW18StorageKey(citizenId);
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch (_) {
    return null;
  }
}

export async function initWorldDeepLinksV54() {
  initSolnikMuteGuardV54();
  ensureSurferCssLoaded();

  const worldCode = detectWorldCode();
  if (!worldCode) return null;

  let matrix = null;
  let catalog55 = null;
  try {
    const [mRes, cRes] = await Promise.all([
      fetch('/config/world_29_software_matrix_v54.json', { cache: 'no-cache' }),
      fetch('/config/provadia_catalog_v55.json', { cache: 'no-cache' }).catch(() => null),
    ]);
    if (mRes && mRes.ok) matrix = await mRes.json();
    if (cRes && cRes.ok) catalog55 = await cRes.json();
  } catch (_) {}

  const wEntry = matrix && matrix.worlds ? matrix.worlds[worldCode] : null;
  const catWorld = catalog55 && Array.isArray(catalog55.worlds)
    ? catalog55.worlds.find((w) => w.code === worldCode)
    : null;
  const surferPackId = (catWorld && catWorld.surferPackId)
    || (worldCode === 'W01' ? 'living_book_mov_3933' : (worldCode === 'W02' ? 'living_coin_240' : (worldCode === 'W22' ? 'orichalcum_alloy_relic' : 'eternal_archive_library')));

  let karpathyLedger = null;
  if (worldCode === 'W10' || worldCode === 'W14') {
    try {
      const kRes = await fetch('/config/karpathy_healer_ledger_v54.json', { cache: 'no-cache' });
      if (kRes.ok) karpathyLedger = await kRes.json();
    } catch (_) {}
  }

  if (worldCode === 'W08') {
    window.__PROVADIA_W08_NOTARY_V54__ = { version: '55.0.0', sha256Bytes: sha256BytesHex };
  }
  if (worldCode === 'W18') {
    window.__PROVADIA_W18_STORAGE_V54__ = { version: '55.0.0', getKey: getW18StorageKey, save: saveW18EstateIsolated, load: loadW18EstateIsolated };
  }
  if (worldCode === 'W27') {
    window.__PROVADIA_W27_AGM_V54__ = { version: '55.0.0', exactPendulumPeriodSec };
  }

  // Upgrade 960x540 static preview card in #drawerWorld so clicking opens 240-Frame Seamless Canvas stage
  const staticThumb = document.querySelector('#drawerWorld img[src*="surfer_frames_v14"]');
  if (staticThumb) {
    staticThumb.style.cursor = 'pointer';
    staticThumb.title = 'Click to awaken 240-Frame #050505 Entrance Portal';
    staticThumb.addEventListener('click', () => openWorldSurferStage());
  }

  const navActions = document.querySelector('.lw-nav-actions');
  if (navActions && !document.getElementById('btnWorldSurfer240')) {
    const b240 = document.createElement('button');
    b240.type = 'button';
    b240.id = 'btnWorldSurfer240';
    b240.className = 'lw-btn gold';
    b240.textContent = '240F ENTRANCE';
    b240.onclick = () => openWorldSurferStage();
    navActions.insertBefore(b240, navActions.firstChild);
  }

  let worldSurferModal = null;
  let worldSurferCtrl = null;

  function openWorldSurferStage(initialFrame = 1) {
    if (!worldSurferModal) {
      worldSurferModal = document.createElement('div');
      worldSurferModal.id = 'v55-world-surfer240-modal';
      worldSurferModal.style.cssText = 'position:fixed;inset:0;z-index:99920;background:#050505;overflow-y:auto;';
      document.body.appendChild(worldSurferModal);
    }
    worldSurferModal.style.display = 'block';
    const rooms = (catWorld && Array.isArray(catWorld.rooms) ? catWorld.rooms : []).slice(0, 6);
    const blades = (wEntry && wEntry.assignedBlades) || [];

    const hotspots = [
      ...rooms.map((rm, idx) => ({
        id: `room_${rm.num || idx + 1}`,
        code: `ROOM ${rm.num || idx + 1}`,
        label: rm.name || `Chamber ${idx + 1}`,
        anchorX: idx % 2 === 0 ? 40 : 60,
        anchorY: 28 + Math.floor(idx / 2) * 16,
        pillX: idx % 2 === 0 ? 18 : 82,
        pillY: 24 + Math.floor(idx / 2) * 20,
        room: rm,
      })),
      ...(blades.length ? [{
        id: 'world_blades',
        code: `${worldCode} APPS`,
        label: `${blades.length} Assigned Living Softwares`,
        anchorX: 50,
        anchorY: 66,
        pillX: 50,
        pillY: 78,
      }] : []),
    ];

    worldSurferModal.innerHTML = `
      <div style="padding:10px 18px;display:flex;justify-content:space-between;align-items:center;background:#050505;border-bottom:1px solid rgba(245,200,76,0.34);">
        <strong style="color:#f5c85b;font-size:13px;letter-spacing:0.1em;">${esc(worldCode)} • ${(catWorld && esc(catWorld.name)) || '3D WORLD'} — 240-FRAME SEAMLESS ENTRANCE</strong>
        <button type="button" id="v55-world-surfer-close" style="height:36px;padding:0 14px;border-radius:8px;border:1px solid #f5c85b;background:#070b14;color:#ffe184;font-weight:800;cursor:pointer;">RETURN TO 3D WORLD ✕</button>
      </div>
      <div id="v55-world-surfer-stage"></div>
    `;
    worldSurferModal.querySelector('#v55-world-surfer-close').onclick = () => {
      if (worldSurferCtrl) { worldSurferCtrl.dispose(); worldSurferCtrl = null; }
      worldSurferModal.style.display = 'none';
    };

    const host = worldSurferModal.querySelector('#v55-world-surfer-stage');
    worldSurferCtrl = mountProvadiaSurferCanvas240(host, {
      packId: surferPackId,
      title: `${worldCode} • ${(catWorld && catWorld.name) || 'WORLD ENTRANCE'}`,
      subtitle: `${(catWorld && catWorld.roomCount) || rooms.length || 5} Walk-In Chambers • Island ${catWorld?.islandId || 'Archipelago'} • $0.00 Free Touring`,
      compact: true,
      hotspots,
      renderDrawerContent: (hs, bodyEl) => {
        if (hs.room) {
          bodyEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:10px;">
            <div style="font-size:11px;color:#00e5ff;font-weight:800;">CANONICAL CHAMBER ${hs.room.num} • API: ${esc(hs.room.endpoint || 'GET /api/world')}</div>
            <p style="color:#eef6ff;font-size:13px;line-height:1.5;">Walk directly inside ${esc(hs.room.name)} or teleport straight to its station inside the 3D world.</p>
            <a class="v4-btn v4-btn-primary" href="${esc(hs.room.teleportRoute || window.location.pathname)}">ENTER ${esc(hs.room.name.toUpperCase())} →</a>
          </div>`;
        } else {
          bodyEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;">
            ${blades.map((b) => `<a class="v4-btn" href="${esc(b.route)}" style="justify-content:space-between;"><span>${esc(b.title)}</span><strong style="color:#f5c85b;">${esc(b.suiteId.toUpperCase())}#${b.bladeIndex}</strong></a>`).join('')}
            ${worldCode === 'W22' ? '<div style="padding:10px;border-radius:8px;background:rgba(245,200,76,0.1);border:1px solid #f5c85b;font-size:11.5px;color:#ffe184;">1/1 Living Coin NFT: <code>7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV</code> — READ-ONLY Provenance Exhibition (Zero Buy Button).</div>' : ''}
          </div>`;
        }
        return bodyEl.firstElementChild;
      },
    });
    if (initialFrame > 1) {
      worldSurferCtrl.seekToFrame(initialFrame, { immediate: true, openDrawer: initialFrame === 140 });
    }
  }

  // Mount unobtrusive left-bottom World Tools & Software Matrix card
  if (!document.getElementById('v54-world-software-dock')) {
    const dock = document.createElement('section');
    dock.id = 'v54-world-software-dock';
    dock.setAttribute('aria-label', `${worldCode} Deep-Linked Living Softwares`);
    dock.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:3500;max-width:390px;padding:10px 12px;border-radius:10px;background:rgba(6,12,24,0.94);border:1px solid rgba(56,189,248,0.48);color:#f8fafc;font-family:Inter,system-ui,sans-serif;font-size:12px;box-shadow:0 10px 28px rgba(0,0,0,0.68);backdrop-filter:blur(10px);';

    const blades = (wEntry && wEntry.assignedBlades) || [];
    const karpathyHtml = karpathyLedger
      ? `<div style="margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(52,211,153,0.12);border:1px solid #34d399;font-size:11px;">
           <strong>KARPATHY HEALER:</strong> ${Number(karpathyLedger.karpathyWebsiteScore).toFixed(2)}/100 • Blueprint Wall 17/17 OK
           <a href="/karpathy_self_healer_v54.html" style="color:#f6d878;margin-left:6px;">Ledger →</a>
         </div>`
      : '';

    const w27Html = worldCode === 'W27'
      ? `<div style="margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(212,175,55,0.12);border:1px solid #d4af37;font-size:11px;" id="v54-w27-agm-box">
           <strong>W27 EXACT AGM PENDULUM (L=2m, 120°):</strong> ${exactPendulumPeriodSec({ lengthM: 2, theta0Deg: 120 }).exactAgmPeriodSec} s
         </div>`
      : '';

    dock.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <strong style="color:#f6d878;font-size:11px;letter-spacing:0.06em;">${esc(worldCode)} • ASSIGNED LIVING SOFTWARES (v55.0.0)</strong>
        <button type="button" id="v55-dock-240f-btn" style="background:none;border:0;color:#00e5ff;font-size:11px;font-weight:800;cursor:pointer;padding:0;">240F PORTAL ↗</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${blades.slice(0, 3).map((b) => `<a href="${esc(b.route)}" style="padding:4px 7px;border-radius:5px;background:#0e1b33;border:1px solid rgba(212,175,55,0.35);color:#f8fafc;text-decoration:none;font-size:11px;display:flex;justify-content:space-between;gap:8px;">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(b.title)}</span>
          <span style="color:#f6d878;font-weight:700;">${esc(b.suiteId.toUpperCase())}#${b.bladeIndex}</span>
        </a>`).join('')}
      </div>
      ${karpathyHtml}
      ${w27Html}
    `;
    document.body.appendChild(dock);
    const b240Dock = document.getElementById('v55-dock-240f-btn');
    if (b240Dock) b240Dock.onclick = () => openWorldSurferStage();
  }

  const qs = new URLSearchParams(window.location.search);
  if (qs.get('surfer') === '1') {
    const f = parseInt(qs.get('frame') || '1', 10) || 1;
    openWorldSurferStage(f);
  }

  window.__PROVADIA_WORLD_DEEP_LINKS_V54__ = {
    version: '55.0.0',
    worldCode,
    surferPackId,
    matrixEntry: wEntry,
    openSurfer240: openWorldSurferStage,
  };
  return window.__PROVADIA_WORLD_DEEP_LINKS_V54__;
}

if (typeof window !== 'undefined') {
  initWorldDeepLinksV54().catch(() => {});
}
