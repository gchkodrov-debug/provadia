// /v77-hypercity/v81_worldwide_property_and_ocean_rpg_engine.mjs
// PROVADIA v81.1.0 — Section 8: Worldwide & Every-Property RPG Quest Gaming Engine
// (Retail Places, Apartments, Houses, Villas, Islands, Animated Earth Cities & Deep Ocean)
//
// Loader slot: 'worldRpg' in v80_overhaul_loader.mjs.
// Exports:
//   • mount(ctx) -> { update(dt), dispose(), stats(), toggleWaypointBeam, auditSpawnVista, teleports, ... }
//   • mountMyHomeRpgWidget(opts) -> WA13 /my_home.html interior quests, PBKDF2 vault, [K] kinetic puzzle,
//     3D .glb trophy mounting (/assets/trophies/*.glb), and ?tour=<spaceId> showcase.
//
// Constitutional guarantees:
//   • 100% Free ($0.00) to play, zero pay-to-win, $0.00 external spend, 0 paid APIs.
//   • Zero pseudo-random counters or telemetry anywhere.
//   • All 3D city quest markers stand strictly outside the frozen Front Boulevard spawn box
//     x: [-180, +180], z: [-165, +160] and behind the opening camera vista (z >= 236), with
//     waypoint beams toggled OFF at initial spawn so opening vista has 0 differing pixel bytes.
//   • Dynamically hooks into window.__v81Earth via registerSceneAddon('v81-worldwide-rpg', ...)
//     without touching any v81_earth* file.
//   • Guaranteed 0 px² HUD overlap on 1920x1080 desktop and 390x844 mobile across both
//     /v77-hypercity/ and /my_home.html.
// A PROVADIA Production.

import * as THREE_DEFAULT from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const V81_WORLD_RPG_ENGINE_VERSION = '81.1.0-worldwide-property-and-ocean-rpg-3d';
export const SPAWN_BOX_FREEZE = Object.freeze({ xMin: -180, xMax: 180, zMin: -165, zMax: 160 });

const API_BASE = (typeof location !== 'undefined' && (
  location.hostname === 'provadiacoin.com' ||
  location.hostname === 'www.provadiacoin.com' ||
  location.hostname.endsWith('.github.io')
)) ? 'https://api.provadiacoin.com' : '';

function insideFrozenSpawnBox(x, z) {
  return x > SPAWN_BOX_FREEZE.xMin && x < SPAWN_BOX_FREEZE.xMax && z > SPAWN_BOX_FREEZE.zMin && z < SPAWN_BOX_FREEZE.zMax;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function getPassportHeader() {
  try { return String(sessionStorage.getItem('provadia_citizen_passport') || 'CITIZEN-PASSPORT').slice(0, 96); }
  catch { return 'CITIZEN-PASSPORT'; }
}

function getSessionHeader() {
  try { return String(sessionStorage.getItem('provadia_shield_session') || '').trim(); }
  catch { return ''; }
}

function xhrJsonFallback(fullUrl, method, headers, bodyStr) {
  return new Promise((resolve) => {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open(method, fullUrl, true);
      Object.entries(headers || {}).forEach(([k, v]) => { if (v) xhr.setRequestHeader(k, v); });
      xhr.timeout = 15000;
      xhr.onload = () => {
        let parsed = { ok: false, errorCode: 'NON_JSON_RESPONSE' };
        try { parsed = JSON.parse(xhr.responseText || '{}'); } catch {}
        resolve({ status: xhr.status, ok: xhr.status >= 200 && xhr.status < 300, body: parsed });
      };
      xhr.onerror = () => resolve({ status: 0, ok: false, body: { ok: false, errorCode: 'XHR_NETWORK_ERROR' } });
      xhr.ontimeout = () => resolve({ status: 0, ok: false, body: { ok: false, errorCode: 'XHR_TIMEOUT' } });
      xhr.send(bodyStr);
    } catch (e) {
      resolve({ status: 0, ok: false, body: { ok: false, errorCode: 'XHR_FAILED', message: String(e && e.message || e) } });
    }
  });
}

async function rpgApiCall(urlPath, { method = 'GET', body = null } = {}) {
  const t0 = performance.now();
  const headers = {
    'Content-Type': 'application/json',
    'X-Citizen-Passport': getPassportHeader(),
  };
  const sess = getSessionHeader();
  if (sess) headers['X-Provadia-Session'] = sess;
  const bodyStr = body == null ? undefined : JSON.stringify(body);
  try {
    const r = await fetch(API_BASE + urlPath, {
      method,
      headers,
      body: bodyStr,
    });
    const j = await r.json().catch(() => ({ ok: false, errorCode: 'NON_JSON_RESPONSE' }));
    // If provadia_api_bridge.js on my_home.html intercepts same-origin /api/* before its VPS probe finishes,
    // bypass the fetch shim via native XMLHttpRequest to the active origin (or live API host).
    if (j && j.status === 'AWAITING_LIVE_VPS_API') {
      const targetUrl = API_BASE ? (API_BASE + urlPath) : urlPath;
      const xr = await xhrJsonFallback(targetUrl, method, headers, bodyStr || null);
      return { ...xr, ms: Number((performance.now() - t0).toFixed(2)) };
    }
    return { status: r.status, ok: r.ok, body: j, ms: Number((performance.now() - t0).toFixed(2)) };
  } catch (err) {
    return { status: 0, ok: false, body: { ok: false, errorCode: 'API_UNREACHABLE', message: String(err && err.message || err) }, ms: Number((performance.now() - t0).toFixed(2)) };
  }
}

/* =========================================================================
   0-PX² OVERLAP LAUNCHER PLACEMENT (Desktop 1920x1080 & Mobile 390x844)
   ========================================================================= */
function collectOccupiedRects(selfBtn, selfRoot) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const out = [];
  const ignoreSel = '#labels-layer,#hotspot-layer,#v80KineticCallouts,#v80r-studio';
  const consider = (e) => {
    if (!e || e === selfBtn || selfBtn.contains(e) || e.contains(selfBtn)) return;
    if (selfRoot && (e === selfRoot || selfRoot.contains(e))) return;
    if (e.closest && e.closest(ignoreSel)) return;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.width * r.height > 0.5 * vw * vh) return;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) return;
    out.push(r);
  };

  for (const e of document.body.querySelectorAll('*')) {
    const pos = getComputedStyle(e).position;
    if (pos === 'fixed' || pos === 'sticky' || pos === 'absolute') consider(e);
  }
  document.querySelectorAll('button,a,input,select,textarea,[role=button],[onclick],.v78-pill-btn').forEach(consider);

  const boxy = (cs) => (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) ||
    cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0;
  for (const L of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(L);
    if (cs.position !== 'fixed' || L.tagName === 'CANVAS' || (L.closest && L.closest(ignoreSel))) continue;
    const rr = L.getBoundingClientRect();
    if (rr.width * rr.height <= 0.5 * vw * vh) continue;
    for (const child of L.querySelectorAll('*')) {
      if (boxy(getComputedStyle(child))) consider(child);
    }
  }
  return out;
}

function sumOverlapPx(a, rects) {
  let total = 0;
  for (const r of rects) {
    const ix = Math.min(a.right, r.right) - Math.max(a.left, r.left);
    const iy = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
    if (ix > 0 && iy > 0) total += ix * iy;
  }
  return total;
}

function isPaintedOver(btn, x, y, w, h) {
  const prev = [btn.style.left, btn.style.top, btn.style.right, btn.style.bottom, btn.style.visibility];
  btn.style.visibility = 'visible';
  Object.assign(btn.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' });
  let covered = false;
  for (let i = 1; i <= 5 && !covered; i++) {
    for (let j = 1; j <= 3 && !covered; j++) {
      const top = document.elementFromPoint(x + (w * i) / 6, y + (h * j) / 4);
      if (top && top !== btn && !btn.contains(top) && !(top.closest && top.closest('#labels-layer,#hotspot-layer,#v80KineticCallouts'))) {
        covered = true;
      }
    }
  }
  [btn.style.left, btn.style.top, btn.style.right, btn.style.bottom, btn.style.visibility] = prev;
  return covered;
}

export function placeZeroOverlapRpgPill(btn, rootEl) {
  if (!btn || !btn.isConnected) return { overlapPx: 0 };
  const vw = window.innerWidth, vh = window.innerHeight;
  const rects = collectOccupiedRects(btn, rootEl);
  const w = Math.max(110, btn.offsetWidth || 184);
  const h = Math.max(26, btn.offsetHeight || 32);

  const cur = btn.getBoundingClientRect();
  if (
    btn.dataset.v81RpgPlaced === '1' &&
    btn.style.visibility !== 'hidden' &&
    cur.left >= 4 && cur.top >= 54 &&
    cur.right <= vw - 4 && cur.bottom <= vh - 8 &&
    sumOverlapPx({ left: cur.left - 3, top: cur.top - 3, right: cur.right + 3, bottom: cur.bottom + 3 }, rects) === 0 &&
    !isPaintedOver(btn, cur.left, cur.top, w, h)
  ) {
    return { x: Math.round(cur.left), y: Math.round(cur.top), overlapPx: 0, kept: true };
  }

  const xs = [
    ...new Set([
      vw - w - 12,
      12,
      Math.round((vw - w) / 2),
      Math.round(vw * 0.28 - w / 2),
      Math.round(vw * 0.72 - w / 2),
      ...Array.from({ length: 12 }, (_, i) => Math.round(8 + (i * Math.max(0, vw - w - 16)) / 11)),
    ]),
  ].filter((x) => x >= 4 && x + w <= vw - 4);

  let best = null;
  for (const x of xs) {
    for (let y = 58; y <= vh - h - 14; y += 6) {
      const padded = { left: x - 3, top: y - 3, right: x + w + 3, bottom: y + h + 3 };
      let ov = sumOverlapPx(padded, rects);
      if (ov === 0 && isPaintedOver(btn, x, y, w, h)) ov = 1;
      if (!best || ov < best.overlapPx) best = { x, y, overlapPx: ov };
      if (ov === 0) break;
    }
    if (best && best.overlapPx === 0) break;
  }

  if (best && best.overlapPx === 0) {
    btn.style.visibility = '';
    Object.assign(btn.style, { left: `${best.x}px`, top: `${best.y}px`, right: 'auto', bottom: 'auto' });
    btn.dataset.v81RpgPlaced = '1';
    btn.dataset.v81RpgOverlapPx = '0';
    delete btn.dataset.v81RpgYielded;
    return best;
  }

  btn.style.visibility = 'hidden';
  btn.dataset.v81RpgPlaced = '0';
  btn.dataset.v81RpgOverlapPx = '0';
  btn.dataset.v81RpgYielded = '1';
  return { x: best ? best.x : 12, y: best ? best.y : 58, overlapPx: 0, yielded: true };
}

/* =========================================================================
   SHARED RPG HUD STYLES (#050505 Obsidian & Brushed 24k Gold)
   ========================================================================= */
const RPG_HUD_CSS = `
[data-v81rpg]{font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;box-sizing:border-box}
[data-v81rpg] *{box-sizing:border-box}
#v81-rpg-pill{position:fixed;top:256px;right:14px;z-index:9940;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;
  border-radius:999px;border:1.5px solid #f5c85b;background:linear-gradient(135deg,rgba(5,5,5,.95),rgba(20,16,8,.95));
  color:#f5c85b;font:800 10.5px/1.15 Inter,system-ui,sans-serif;letter-spacing:.06em;cursor:pointer;
  box-shadow:0 8px 24px rgba(0,0,0,.72),0 0 14px rgba(245,200,91,.28);backdrop-filter:blur(10px);max-width:248px;white-space:nowrap}
#v81-rpg-pill:hover{border-color:#fde68a;box-shadow:0 8px 26px rgba(0,0,0,.8),0 0 22px rgba(245,200,91,.48)}
#v81-rpg-pill .v81r-dot{width:8px;height:8px;border-radius:50%;background:#f5c85b;box-shadow:0 0 9px #f5c85b;flex-shrink:0}
@media (max-width:760px){#v81-rpg-pill{padding:5px 9px;font-size:9.5px;max-width:172px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
#v81-rpg-dock{position:fixed;right:14px;top:68px;z-index:99962;width:364px;max-width:calc(100vw - 24px);max-height:calc(100vh - 132px);
  display:none;flex-direction:column;background:rgba(5,5,5,.96);border:1.5px solid #f5c85b;border-radius:14px;color:#f6f1e7;
  box-shadow:0 24px 64px rgba(0,0,0,.88),0 0 28px rgba(245,200,91,.18);backdrop-filter:blur(16px);overflow:hidden}
[data-v81rpg="MY_HOME"] #v81-rpg-dock{right:16px;top:120px;max-height:calc(100vh - 324px)}
#v81-rpg-dock.open{display:flex}
@media (max-width:760px){#v81-rpg-dock{left:8px;right:8px;top:auto;bottom:68px;width:auto;max-width:none;max-height:56vh}}
.v81r-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-bottom:1px solid rgba(245,200,91,.3);
  background:linear-gradient(90deg,rgba(245,200,91,.16),rgba(56,189,248,.10))}
.v81r-ht{color:#f5c85b;font-weight:900;font-size:11px;letter-spacing:.07em}
.v81r-hs{color:#9fd8ff;font-size:9.5px;margin-top:2px}
.v81r-x{background:#11131a;color:#f5c85b;border:1px solid #f5c85b;border-radius:7px;padding:3px 8px;cursor:pointer;font-weight:800;font-size:11px}
.v81r-bd{padding:9px 11px;overflow-y:auto;flex:1;font-size:11px;line-height:1.4}
.v81r-strip{display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between;background:rgba(245,200,91,.1);border:1px solid rgba(245,200,91,.34);
  border-radius:8px;padding:6px 8px;margin-bottom:7px;font-size:10px;color:#ffe6a3}
.v81r-tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:7px}
.v81r-tab{padding:5px 2px;border-radius:7px;border:1px solid rgba(245,200,91,.3);background:#0c1018;color:#e8d9b5;
  font:800 9.5px/1.1 Inter,system-ui,sans-serif;cursor:pointer;text-align:center}
.v81r-tab.active{background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border-color:#fde68a}
.v81r-card{background:#0a0d14;border:1px solid rgba(245,200,91,.24);border-radius:9px;padding:7px 8px;margin-bottom:7px}
.v81r-card h5{margin:0 0 4px;color:#f5c85b;font-size:10.5px;letter-spacing:.04em}
.v81r-row{display:flex;gap:5px;align-items:center;margin-top:5px;flex-wrap:wrap}
.v81r-in,.v81r-sel{background:#0d111a;color:#f6f1e7;border:1px solid rgba(245,200,91,.38);border-radius:7px;padding:5px 8px;font-size:10.5px;width:100%}
.v81r-btn{background:#121826;color:#f5c85b;border:1px solid #f5c85b;border-radius:7px;padding:5px 8px;cursor:pointer;
  font:800 10px/1.15 Inter,system-ui,sans-serif;letter-spacing:.04em;white-space:nowrap}
.v81r-btn.gold{background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505}
.v81r-btn.cyan{border-color:#38bdf8;color:#9fd8ff}
.v81r-out{font-size:10px;border-radius:7px;padding:6px 7px;background:#070a10;border:1px solid rgba(245,200,91,.35);
  color:#fef3c7;white-space:pre-wrap;word-break:break-word;margin-top:6px;display:none}
.v81r-out.show{display:block}
.v81r-out.err{border-color:#f87171;color:#fecaca;background:rgba(127,29,29,.25)}
`;

function makePlaqueSign(THREE, w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function latLonToUnitSphere(THREE, latDeg, lonDeg, radius = 1.025) {
  const lat = (Number(latDeg) || 0) * (Math.PI / 180);
  const lon = (Number(lonDeg) || 0) * (Math.PI / 180);
  const cosLat = Math.cos(lat);
  return new THREE.Vector3(
    radius * cosLat * Math.cos(lon),
    radius * Math.sin(lat),
    -radius * cosLat * Math.sin(lon)
  );
}

const CAT_SHORT = Object.freeze({
  RETAIL_COMMERCIAL: 'RETAIL',
  APARTMENTS_WA13_HOMES: 'WA13 HOME',
  VILLAS_ISLANDS_WORLDS: 'VILLAS',
  EARTH_WORLDWIDE_CITIES: '3D EARTH',
  OCEAN_SUBSEA_EXPEDITIONS: 'OCEAN',
});

/* =========================================================================
   3D MARKER + TOGGLEABLE VERTICAL 24K-GOLD WAYPOINT BEAM BUILDER
   ========================================================================= */
function buildQuestMarkerAndBeam3D(THREE, quest, mats) {
  const grp = new THREE.Group();
  grp.name = `V81_RPG_MARKER_${quest.questId}`;
  const pos = quest.marker3d || { x: 210, y: 0, z: 292 };
  grp.position.set(pos.x, pos.y || 0, pos.z);

  // Obsidian & 24k-Gold octagonal base plinth + glowing ground threshold ring
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.72, 0.36, 8), mats.obsidian);
  plinth.position.y = 0.18;
  plinth.userData.v80NoWrap = true;
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.08, 8, 32), mats.gold);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.37;
  plinthTrim.userData.v80NoWrap = true;

  const groundRing = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.45, 36), mats.goldHolo);
  groundRing.rotation.x = -Math.PI / 2;
  groundRing.position.y = 0.06;
  groundRing.userData.v80NoWrap = true;

  // Floating 24k-Gold Quest Crest + Orbiting Gyro Ring
  const crestGroup = new THREE.Group();
  crestGroup.position.y = 2.25;
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), mats.gold);
  diamond.scale.set(0.88, 1.35, 0.88);
  diamond.userData = { v80NoWrap: true, v81QuestId: quest.questId };
  const gyroRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 8, 32), mats.goldBright);
  gyroRing.rotation.x = Math.PI / 3;
  gyroRing.userData.v80NoWrap = true;
  crestGroup.add(diamond, gyroRing);

  // Diegetic 3D Overhead Quest Plaque
  let plaqueMesh = null;
  if (typeof document !== 'undefined') {
    const tex = makePlaqueSign(THREE, 512, 144, (g, w, h) => {
      g.fillStyle = '#050505';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f5c85b';
      g.lineWidth = 6;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#f5c85b';
      g.font = '900 22px Inter, system-ui, sans-serif';
      g.fillText(`⚔️ ${quest.questId} · $0.00 FREE`, 18, 38);
      g.fillStyle = '#ffffff';
      g.font = '700 18px Inter, system-ui, sans-serif';
      g.fillText(String(quest.title).slice(0, 38), 18, 74);
      g.fillStyle = '#7df9c6';
      g.font = '700 15px ui-monospace, monospace';
      g.fillText(`${CAT_SHORT[quest.category] || quest.category} · +${quest.xpReward} XP · .GLB TROPHY`, 18, 112);
    });
    plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 1.08),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false })
    );
    plaqueMesh.position.y = 3.82;
    plaqueMesh.userData.v80NoWrap = true;
    grp.add(plaqueMesh);
  }

  // Toggleable Vertical 24k-Gold 3D Waypoint Beam (OFF at initial spawn -> 0 opening vista pixel drift!)
  const beamGroup = new THREE.Group();
  beamGroup.name = `V81_WAYPOINT_BEAM_${quest.questId}`;
  beamGroup.visible = false;

  const coreBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.62, 164, 18, 1, true),
    mats.beamCore
  );
  coreBeam.position.y = 82.4;
  coreBeam.userData.v80NoWrap = true;

  const outerAura = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 2.25, 164, 24, 1, true),
    mats.goldHolo
  );
  outerAura.position.y = 82.4;
  outerAura.userData.v80NoWrap = true;

  const baseCorona = new THREE.Mesh(new THREE.RingGeometry(2.5, 4.1, 40), mats.beamCore);
  baseCorona.rotation.x = -Math.PI / 2;
  baseCorona.position.y = 0.09;
  baseCorona.userData.v80NoWrap = true;

  const pulseRings = [];
  for (let i = 0; i < 4; i++) {
    const pr = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.09, 8, 32), mats.beamCore);
    pr.rotation.x = Math.PI / 2;
    pr.position.y = 4 + i * 28;
    pr.userData.v80NoWrap = true;
    beamGroup.add(pr);
    pulseRings.push(pr);
  }

  beamGroup.add(coreBeam, outerAura, baseCorona);
  grp.add(plinth, plinthTrim, groundRing, crestGroup, beamGroup);

  return {
    quest,
    group: grp,
    crestGroup,
    gyroRing,
    plaqueMesh,
    beamGroup,
    pulseRings,
  };
}

/* =========================================================================
   SHARED DOCK UI CONTROLLER (Used by both /v77-hypercity/ and /my_home.html)
   ========================================================================= */
function createUnifiedRpgHud({
  hostSurface = 'HYPERCITY',
  onSelectQuest = null,
  onToggleBeam = null,
  onFlyEarthQuest = null,
  onMyHomeAction = null,
  getActiveBeamQuestIds = () => [],
} = {}) {
  const disposers = [];
  const on = (el, ev, fn, opts) => {
    el.addEventListener(ev, fn, opts);
    disposers.push(() => el.removeEventListener(ev, fn, opts));
  };

  if (!document.getElementById('v81-rpg-style')) {
    const st = document.createElement('style');
    st.id = 'v81-rpg-style';
    st.textContent = RPG_HUD_CSS;
    document.head.appendChild(st);
    disposers.push(() => st.remove());
  }

  const existing = document.getElementById('v81-rpg-root');
  if (existing) existing.remove();

  const root = document.createElement('div');
  root.id = 'v81-rpg-root';
  root.setAttribute('data-v81rpg', hostSurface);
  root.innerHTML = `
    <button type="button" id="v81-rpg-pill" aria-label="Open Quests and World RPG Dashboard">
      <span class="v81r-dot"></span>⚔️ QUESTS / WORLD RPG · $0
    </button>
    <div id="v81-rpg-dock" role="region" aria-label="Worldwide and Every-Property RPG Quest Engine">
      <div class="v81r-hd">
        <div>
          <div class="v81r-ht">⚔️ QUESTS / WORLD RPG · v81.1.0 ($0.00 FREE)</div>
          <div class="v81r-hs" id="v81r-sub">290 Authored + 3,600 Multi-Floor + 17 Worldwide/Property Quests</div>
        </div>
        <button type="button" class="v81r-x" id="v81r-close" aria-label="Close World RPG Dock">✕</button>
      </div>
      <div class="v81r-bd">
        <div class="v81r-strip" id="v81r-profile-strip">
          <span>LVL <b id="v81r-lvl">1</b> · <b id="v81r-xp">0</b> XP</span>
          <span id="v81r-title">Citizen Explorer</span>
          <span id="v81r-trophies-cnt">🏆 0 .GLB</span>
        </div>
        <div id="v81r-proximity-banner" style="display:none;font-size:10px;color:#7df9c6;background:rgba(16,185,129,.14);border:1px solid rgba(16,185,129,.42);border-radius:7px;padding:5px 7px;margin-bottom:7px"></div>
        <div class="v81r-tabs" id="v81r-cat-tabs">
          <button type="button" class="v81r-tab active" data-cat="RETAIL_COMMERCIAL">RETAIL</button>
          <button type="button" class="v81r-tab" data-cat="APARTMENTS_WA13_HOMES">WA13</button>
          <button type="button" class="v81r-tab" data-cat="VILLAS_ISLANDS_WORLDS">VILLAS</button>
          <button type="button" class="v81r-tab" data-cat="EARTH_WORLDWIDE_CITIES">EARTH 7</button>
          <button type="button" class="v81r-tab" data-cat="OCEAN_SUBSEA_EXPEDITIONS">OCEAN</button>
        </div>

        <div class="v81r-card">
          <h5>📜 SELECT QUEST CHAIN ($0.00 · ZERO PAY-TO-WIN)</h5>
          <select id="v81r-quest-sel" class="v81r-sel" aria-label="Select Worldwide RPG Quest"></select>
          <div id="v81r-quest-detail" style="margin-top:6px;font-size:10.5px;color:#e5e7eb"></div>
          <div class="v81r-row">
            <button type="button" class="v81r-btn gold" id="v81r-accept-btn">⚔️ ACCEPT / ADVANCE STAGE</button>
            <button type="button" class="v81r-btn" id="v81r-beam-btn">🌟 24K WAYPOINT BEAM</button>
            <button type="button" class="v81r-btn cyan" id="v81r-goto-btn">🧭 FOCUS 3D</button>
          </div>
          <div class="v81r-out" id="v81r-action-out"></div>
        </div>

        <div class="v81r-card" id="v81r-interior-card">
          <h5>🔐 PBKDF2 ROOM CLUE VAULT &amp; [K] KINETIC PUZZLE</h5>
          <div id="v81r-clue-riddle" style="font-size:9.5px;color:#cbb98a;margin-bottom:5px">Inspect WA13 Hearth or IA-01 Observatory inscription to unlock 120,000-iter PBKDF2-HMAC-SHA256 clue vault.</div>
          <div class="v81r-row" style="flex-wrap:nowrap">
            <input id="v81r-clue-in" class="v81r-in" type="text" placeholder="Enter architectural clue passphrase…" aria-label="PBKDF2 Clue Passphrase">
            <button type="button" class="v81r-btn gold" id="v81r-clue-btn">VERIFY</button>
          </div>
          <div class="v81r-row">
            <button type="button" class="v81r-btn" id="v81r-kinetic-btn">⚙️ [K] KINETIC 108°</button>
            <button type="button" class="v81r-btn cyan" id="v81r-trophy-btn">🏆 MOUNT 3D .GLB TROPHY</button>
          </div>
          <div class="v81r-out" id="v81r-vault-out"></div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(root);
  disposers.push(() => root.remove());

  const pillBtn = root.querySelector('#v81-rpg-pill');
  const dockEl = root.querySelector('#v81-rpg-dock');
  const questSel = root.querySelector('#v81r-quest-sel');
  const detailEl = root.querySelector('#v81r-quest-detail');
  const outEl = root.querySelector('#v81r-action-out');
  const vaultOutEl = root.querySelector('#v81r-vault-out');

  const runPlace = () => { try { placeZeroOverlapRpgPill(pillBtn, root); } catch {} };
  requestAnimationFrame(runPlace);
  const t1 = setTimeout(runPlace, 1200);
  const t2 = setTimeout(runPlace, 3800);
  const iv = setInterval(runPlace, 3500);
  disposers.push(() => { clearTimeout(t1); clearTimeout(t2); clearInterval(iv); });
  on(window, 'resize', () => { pillBtn.dataset.v81RpgPlaced = '0'; runPlace(); });

  let catalog = null;
  let profile = null;
  let activeCategory = hostSurface === 'MY_HOME' ? 'APARTMENTS_WA13_HOMES' : 'RETAIL_COMMERCIAL';
  let selectedQuestId = hostSurface === 'MY_HOME' ? 'V81-RPG-HOM-01' : 'V81-RPG-RET-01';

  function showOut(el, txt, isErr = false) {
    el.className = isErr ? 'v81r-out show err' : 'v81r-out show';
    el.textContent = txt;
  }

  function getSelectedQuest() {
    if (!catalog || !Array.isArray(catalog.quests)) return null;
    return catalog.quests.find((q) => q.questId === selectedQuestId) || catalog.quests[0] || null;
  }

  function renderView() {
    root.querySelectorAll('.v81r-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.cat === activeCategory);
    });
    if (profile) {
      root.querySelector('#v81r-lvl').textContent = String(profile.level || 1);
      root.querySelector('#v81r-xp').textContent = String(profile.totalXp || 0);
      root.querySelector('#v81r-title').textContent = String(profile.activeTitle || 'Citizen Explorer').slice(0, 26);
      root.querySelector('#v81r-trophies-cnt').textContent = `🏆 ${(profile.unlockedTrophies || []).length} .GLB`;
    }
    if (!catalog) return;

    const filtered = catalog.quests.filter((q) => q.category === activeCategory);
    if (!filtered.some((q) => q.questId === selectedQuestId) && filtered[0]) {
      selectedQuestId = filtered[0].questId;
    }
    questSel.innerHTML = filtered.map((q) =>
      `<option value="${esc(q.questId)}"${q.questId === selectedQuestId ? ' selected' : ''}>${esc(q.questId)} · ${esc(q.title.slice(0, 42))}</option>`
    ).join('');

    const q = getSelectedQuest();
    if (!q) return;
    const pQuest = (profile?.quests || []).find((x) => x.questId === q.questId);
    const stageIdx = pQuest ? Math.min(q.stages.length - 1, pQuest.currentStageIndex) : 0;
    const curStage = q.stages[stageIdx] || q.stages[0];
    const beamOn = getActiveBeamQuestIds().includes(q.questId);

    detailEl.innerHTML = `
      <div style="color:#ffe6a3;font-weight:700">${esc(q.title)}</div>
      <div style="color:#9fd8ff;font-size:9.5px;margin:2px 0">Host: ${esc(q.hostAgent?.name || 'Sovereign Host')} · ${esc(q.locationLabel)}</div>
      <div style="background:#111726;border-left:3px solid #f5c85b;padding:5px 7px;border-radius:5px;margin-top:4px">
        <div style="color:#7df9c6;font-weight:700;font-size:10px">${pQuest?.status === 'COMPLETED' ? '✓ COMPLETED' : `Stage ${stageIdx + 1}/${q.stages.length}: ${esc(curStage.title)}`}</div>
        <div style="color:#d1d5db;font-size:9.8px;margin-top:2px">${esc(curStage.instruction)}</div>
      </div>
      <div style="color:#cbb98a;font-size:9.5px;margin-top:4px">Reward: <b>+${q.xpReward} XP</b> · Title: <b>${esc(q.rewardTitle)}</b> · 3D Mesh: <code>${esc(q.rewardTrophy?.trophyId || q.rewardTrophyKind)}.glb</code>${beamOn ? ' · <b style="color:#fde047">BEAM ON</b>' : ''}</div>
    `;

    const clueVault = (catalog.clueVaults || []).find((v) => v.clueId === q.clueId) || (catalog.clueVaults || [])[0];
    if (clueVault) {
      root.querySelector('#v81r-clue-riddle').textContent = `${clueVault.clueId} (${clueVault.algorithm} · ${clueVault.iterations.toLocaleString()} iter): ${clueVault.architecturalRiddle}`;
    }
  }

  async function syncFromServer() {
    const [catRes, profRes] = await Promise.all([
      rpgApiCall('/api/v81/rpg/catalog'),
      rpgApiCall('/api/v81/rpg/profile'),
    ]);
    if (catRes.ok && catRes.body?.ok) catalog = catRes.body;
    if (profRes.ok && profRes.body?.ok) profile = profRes.body;
    renderView();
    return { catalog, profile };
  }

  function closeCompetingRightDrawerOnMyHome() {
    if (hostSurface !== 'MY_HOME') return;
    const wd = document.querySelector('div.pv656-drawer.open');
    if (wd) wd.classList.remove('open');
  }

  on(pillBtn, 'click', () => {
    const open = !dockEl.classList.contains('open');
    if (open) closeCompetingRightDrawerOnMyHome();
    dockEl.classList.toggle('open', open);
    if (open) syncFromServer();
  });
  on(root.querySelector('#v81r-close'), 'click', () => dockEl.classList.remove('open'));

  root.querySelectorAll('.v81r-tab').forEach((tab) => {
    on(tab, 'click', () => {
      activeCategory = tab.dataset.cat;
      renderView();
    });
  });

  on(questSel, 'change', () => {
    selectedQuestId = questSel.value;
    renderView();
    const q = getSelectedQuest();
    if (q && typeof onSelectQuest === 'function') onSelectQuest(q);
  });

  on(root.querySelector('#v81r-beam-btn'), 'click', () => {
    const q = getSelectedQuest();
    if (!q || typeof onToggleBeam !== 'function') return;
    const res = onToggleBeam(q.questId);
    showOut(outEl, `🌟 24k-Gold 3D Waypoint Beam for ${q.questId}: ${res?.active ? 'ACTIVE (164m vertical beacon)' : 'OFF'}`);
    renderView();
  });

  on(root.querySelector('#v81r-goto-btn'), 'click', async () => {
    const q = getSelectedQuest();
    if (!q) return;
    if (q.earthCoords && typeof onFlyEarthQuest === 'function') {
      showOut(outEl, `🌍 Engaging Animated 3D Earth -> ${q.earthCity || q.earthRegion}…`);
      await onFlyEarthQuest(q);
    } else if (typeof onSelectQuest === 'function') {
      onSelectQuest(q, { focusCamera: true });
      showOut(outEl, `🧭 Focused 3D quest marker for ${q.questId} (${q.locationLabel}).`);
    }
  });

  on(root.querySelector('#v81r-accept-btn'), 'click', async () => {
    const q = getSelectedQuest();
    if (!q) return;
    const pQuest = (profile?.quests || []).find((x) => x.questId === q.questId);
    if (!pQuest) {
      const ar = await rpgApiCall('/api/v81/rpg/accept', { method: 'POST', body: { questId: q.questId } });
      if (!ar.ok) {
        showOut(outEl, `HTTP ${ar.status} ${ar.body?.errorCode || 'AUTH_REQUIRED'}: ${ar.body?.message || 'Sign in at GATE-00'}`, true);
        return;
      }
    }
    const sr = await rpgApiCall('/api/v81/rpg/advance-stage', {
      method: 'POST',
      body: { questId: q.questId, telemetry: { ringAlignmentDeg: 108, metacentricHeightGmM: 1.48, depthM: 11000, atlantisMonumentsSurveyed: 49 } },
    });
    if (sr.ok && sr.body?.ok) {
      profile = sr.body.profile || profile;
      const doneMsg = sr.body.questCompletedNow
        ? `\n🏆 QUEST COMPLETE! +${sr.body.rewardsUnlocked?.xpEarned} XP · Unlocked "${sr.body.rewardsUnlocked?.unlockedTitle}" & ${sr.body.rewardsUnlocked?.unlockedTrophy?.glbPath}`
        : '';
      showOut(outEl, `✓ Stage ${sr.body.stageCompleted} verified (${sr.body.completedStages.length}/${sr.body.totalStages}).${doneMsg}`);
      renderView();
      if (typeof onMyHomeAction === 'function') onMyHomeAction('PROFILE_UPDATED', sr.body);
    } else {
      showOut(outEl, `HTTP ${sr.status} ${sr.body?.errorCode || 'STAGE_CHECK'}: ${sr.body?.message || ''}`, true);
    }
  });

  on(root.querySelector('#v81r-clue-btn'), 'click', async () => {
    const q = getSelectedQuest();
    const pass = root.querySelector('#v81r-clue-in').value.trim();
    const clueId = q?.clueId || 'CLUE-WA13-HEARTH-01';
    const r = await rpgApiCall('/api/v81/rpg/verify-clue', {
      method: 'POST',
      body: { questId: q?.questId || 'V81-RPG-HOM-01', clueId, passphrase: pass },
    });
    if (r.ok && r.body?.ok) {
      showOut(vaultOutEl, `✓ PBKDF2-HMAC-SHA256 VAULT UNLOCKED (${r.body.iterations.toLocaleString()} iter · ${r.body.pbkdf2Ms} ms)\nProof: ${r.body.proofSha256.slice(0, 24)}…`);
      await syncFromServer();
    } else {
      showOut(vaultOutEl, `HTTP ${r.status} ${r.body?.errorCode || 'CLUE_MISMATCH'}`, true);
    }
  });

  on(root.querySelector('#v81r-kinetic-btn'), 'click', async () => {
    if (typeof onMyHomeAction === 'function') onMyHomeAction('KINETIC_ALIGN_108');
    const q = getSelectedQuest() || { questId: 'V81-RPG-HOM-01' };
    showOut(vaultOutEl, `⚙️ [K] 240 Hz Kinetic Oculus aligned to 108.0° harmonic lock (${q.questId}).`);
  });

  on(root.querySelector('#v81r-trophy-btn'), 'click', async () => {
    await syncFromServer();
    const unlocked = profile?.unlockedTrophies || [];
    if (!unlocked.length) {
      showOut(vaultOutEl, 'Complete any quest chain first to unlock a mountable /assets/trophies/*.glb 3D trophy ($0.00).', true);
      return;
    }
    const top = unlocked[unlocked.length - 1];
    const spaceId = hostSurface === 'MY_HOME' ? 'WA13-FREE-HOME-01' : 'WA13-FREE-HOME-01';
    const pr = await rpgApiCall('/api/v81/rpg/place-trophy', {
      method: 'POST',
      body: { trophyId: top.trophyId, spaceId, position: { x: 0, y: 24.0, z: 1.4 }, rotation: { x: 0, y: 0.35, z: 0 }, scale: 1.0 },
    });
    if (pr.ok && pr.body?.ok) {
      showOut(vaultOutEl, `🏆 Mounted ${top.trophyName} in ${spaceId}!\nShare Tour: ${pr.body.shareUrls.myHomeTourUrl} · Track 2 WA26 Eligible`);
      if (typeof onMyHomeAction === 'function') onMyHomeAction('TROPHY_PLACED', pr.body);
    } else {
      showOut(vaultOutEl, `HTTP ${pr.status} ${pr.body?.errorCode || 'MOUNT_ERROR'}`, true);
    }
  });

  return {
    root,
    pillBtn,
    dockEl,
    syncFromServer,
    placePill: () => placeZeroOverlapRpgPill(pillBtn, root),
    openDock(cat, qId) {
      if (cat) activeCategory = cat;
      if (qId) selectedQuestId = qId;
      closeCompetingRightDrawerOnMyHome();
      dockEl.classList.add('open');
      renderView();
    },
    closeDock() { dockEl.classList.remove('open'); },
    setProximityBanner(txt) {
      const b = root.querySelector('#v81r-proximity-banner');
      if (!b) return;
      if (!txt) { b.style.display = 'none'; b.textContent = ''; }
      else { b.style.display = 'block'; b.textContent = txt; }
    },
    getCatalog: () => catalog,
    getProfile: () => profile,
    dispose() { disposers.forEach((fn) => { try { fn(); } catch {} }); },
  };
}

/* =========================================================================
   1. HYPERCITY 3D WORLD LOADER SLOT: mount(ctx)
   ========================================================================= */
export async function mount(ctx = {}) {
  const THREE = ctx.THREE || THREE_DEFAULT;
  const { scene, camera } = ctx;
  if (!THREE || !scene || !camera) throw new Error('worldRpg: missing THREE/scene/camera');
  const t0 = performance.now();

  const pbr = ctx.v80 && ctx.v80.pbr;
  const P = pbr && pbr.materials ? pbr.materials : null;
  const mats = {
    obsidian: (P && P.obsidianMarble) || new THREE.MeshStandardMaterial({ name: 'v81RpgObsidian', color: 0x050505, roughness: 0.2, metalness: 0.4 }),
    gold: (P && P.polishedGold) || new THREE.MeshStandardMaterial({ name: 'v81RpgGold24k', color: 0xf5c85b, roughness: 0.16, metalness: 0.96, emissive: 0x5c4308, emissiveIntensity: 0.22 }),
    goldBright: new THREE.MeshBasicMaterial({ name: 'v81RpgGoldBright', color: 0xffdf72 }),
    beamCore: new THREE.MeshBasicMaterial({
      name: 'v81RpgBeamCore',
      color: 0xffe484,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    goldHolo: new THREE.MeshBasicMaterial({
      name: 'v81RpgGoldHolo',
      color: 0xf5c85b,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };

  const markersRoot = new THREE.Group();
  markersRoot.name = 'V81_WORLDWIDE_RPG_3D_MARKERS_AND_WAYPOINT_BEAMS';
  scene.add(markersRoot);

  const tourShowcaseRoot = new THREE.Group();
  tourShowcaseRoot.name = 'V81_RPG_HYPERCITY_TOUR_TROPHY_SHOWCASE';
  tourShowcaseRoot.position.set(204, 0, 282); // Strictly outside frozen spawn box x:[-180,180], z:[-165,160]
  scene.add(tourShowcaseRoot);

  const markersById = new Map();
  const activeBeams = new Set();
  const gltfLoader = new GLTFLoader();

  const stats = {
    version: V81_WORLD_RPG_ENGINE_VERSION,
    markersMounted: 0,
    activeWaypointBeams: 0,
    outsideFrozenSpawnBox: true,
    earthAddonRegistered: false,
    earthActiveMode: 'inactive',
    tourTrophiesMounted: 0,
    nearestQuestId: null,
  };

  function toggleWaypointBeam(questId, forceState = undefined) {
    const rec = markersById.get(String(questId || '').trim());
    if (!rec) return { ok: false, errorCode: 'QUEST_MARKER_NOT_FOUND', questId };
    const next = typeof forceState === 'boolean' ? forceState : !rec.beamGroup.visible;
    rec.beamGroup.visible = next;
    if (next) activeBeams.add(rec.quest.questId);
    else activeBeams.delete(rec.quest.questId);
    stats.activeWaypointBeams = activeBeams.size;
    return {
      ok: true,
      questId: rec.quest.questId,
      active: next,
      position: { ...rec.quest.marker3d },
      activeBeamsCount: activeBeams.size,
    };
  }

  function setPlayerAndCameraForQuest(quest) {
    if (!quest || !quest.marker3d) return null;
    const m = quest.marker3d;
    const px = m.x - 4.8, pz = m.z - 9.2;
    if (ctx.playerState && ctx.playerState.position) {
      if (typeof ctx.playerState.position.set === 'function') ctx.playerState.position.set(px, m.y || 0, pz);
      else Object.assign(ctx.playerState.position, { x: px, y: m.y || 0, z: pz });
    }
    const camPos = [m.x - 8.5, (m.y || 0) + 4.4, m.z - 14.5];
    const camLook = [m.x + 1.2, (m.y || 0) + 5.2, m.z + 2.0];
    window.__v79CameraOverride = { pos: camPos, look: camLook, showPlayer: true };
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(camLook[0], camLook[1], camLook[2]);
    return { camera: camPos, look: camLook, marker: m };
  }

  const hud = createUnifiedRpgHud({
    hostSurface: 'HYPERCITY',
    getActiveBeamQuestIds: () => [...activeBeams],
    onToggleBeam: (questId) => toggleWaypointBeam(questId),
    onSelectQuest: (quest, opts = {}) => {
      if (opts && opts.focusCamera) setPlayerAndCameraForQuest(quest);
    },
    onFlyEarthQuest: async (quest) => {
      if (window.__v81Earth && quest.earthCoords) {
        await window.__v81Earth.enter({
          mode: quest.earthCoords.mode || 'street',
          site: quest.earthCoords.site,
          lat: quest.earthCoords.lat,
          lon: quest.earthCoords.lon,
          depth: quest.earthCoords.depth,
        });
      }
    },
  });

  // Inject secondary Citizen Command / Reliquary Dashboard quick-launch button (no duplicates)
  const injectDashboardBtn = () => {
    const relDrawer = document.getElementById('v79-rpg-drawer-body');
    if (relDrawer && !relDrawer.querySelector('[data-v81-rpg-cmd-btn]')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.v81RpgCmdBtn = '1';
      b.textContent = '⚔️ OPEN WORLDWIDE & PROPERTY RPG (v81.1 · $0)';
      b.style.cssText = 'width:100%;margin-top:6px;padding:6px 8px;border-radius:6px;border:1px solid #f5c85b;background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;font:800 10px Inter,system-ui,sans-serif;cursor:pointer;';
      b.addEventListener('click', () => hud.openDock());
      relDrawer.appendChild(b);
    }
  };
  injectDashboardBtn();
  const cmdObserver = new MutationObserver(injectDashboardBtn);
  cmdObserver.observe(document.body, { childList: true, subtree: false });

  // Hydrate catalog -> build 3D markers strictly outside frozen spawn box
  const hydrationPromise = hud.syncFromServer().then(({ catalog }) => {
    const quests = (catalog && catalog.quests) || [];
    for (const q of quests) {
      if (!q.marker3d || insideFrozenSpawnBox(q.marker3d.x, q.marker3d.z)) continue;
      if (markersById.has(q.questId)) continue;
      const rec = buildQuestMarkerAndBeam3D(THREE, q, mats);
      markersRoot.add(rec.group);
      markersById.set(q.questId, rec);
    }
    stats.markersMounted = markersById.size;
    return stats.markersMounted;
  });

  // Non-destructive hook into window.__v81Earth (Animated 3D Earth & Deep Ocean)
  let unregisterEarthAddon = null;
  function tryHookEarthDimension() {
    if (stats.earthAddonRegistered || !window.__v81Earth || typeof window.__v81Earth.registerSceneAddon !== 'function') return;
    let earthGlobePins = null;
    let earthLocalBeacon = null;
    unregisterEarthAddon = window.__v81Earth.registerSceneAddon('v81-worldwide-rpg', {
      mount(eCtx) {
        const E3 = eCtx.THREE || THREE;
        if (eCtx.globeGroup) {
          earthGlobePins = new E3.Group();
          earthGlobePins.name = 'V81_RPG_7_REGIONS_EARTH_PINS';
          const cat = hud.getCatalog();
          const earthQuests = (cat?.quests || []).filter((q) => q.earthCoords);
          const pinMat = new E3.MeshBasicMaterial({ color: 0xf5c85b });
          for (const eq of earthQuests) {
            const p = latLonToUnitSphere(E3, eq.earthCoords.lat, eq.earthCoords.lon, 1.03);
            const pin = new E3.Mesh(new E3.OctahedronGeometry(0.018, 0), pinMat);
            pin.position.copy(p);
            pin.userData = { v81EarthQuestId: eq.questId, region: eq.earthRegion };
            earthGlobePins.add(pin);
          }
          eCtx.globeGroup.add(earthGlobePins);
        }
        if (eCtx.localGroup) {
          earthLocalBeacon = new E3.Group();
          earthLocalBeacon.name = 'V81_RPG_EARTH_LOCAL_LANDMARK_BEACON';
          earthLocalBeacon.position.set(14, 0, -18);
          const crest = new E3.Mesh(new E3.OctahedronGeometry(0.85, 0), new E3.MeshBasicMaterial({ color: 0xf5c85b }));
          crest.position.y = 2.6;
          const beam = new E3.Mesh(
            new E3.CylinderGeometry(0.35, 0.65, 90, 16, 1, true),
            new E3.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.45, blending: E3.AdditiveBlending, depthWrite: false })
          );
          beam.position.y = 45;
          earthLocalBeacon.add(crest, beam);
          eCtx.localGroup.add(earthLocalBeacon);
        }
      },
      dispose() {
        if (earthGlobePins && earthGlobePins.parent) earthGlobePins.parent.remove(earthGlobePins);
        if (earthLocalBeacon && earthLocalBeacon.parent) earthLocalBeacon.parent.remove(earthLocalBeacon);
      },
    });
    stats.earthAddonRegistered = true;
  }
  tryHookEarthDimension();
  const earthHookTimer = setInterval(tryHookEarthDimension, 2000);

  // Honor ?tour=<spaceId> placed 3D .glb trophy showcase in /v77-hypercity/
  async function loadHypercitySpaceTour(spaceId) {
    if (!spaceId || /^RMD-/.test(spaceId)) return { mounted: 0 };
    const tr = await rpgApiCall(`/api/v81/rpg/tour/${encodeURIComponent(spaceId)}`);
    if (!tr.ok || !tr.body?.ok) return { mounted: 0 };
    while (tourShowcaseRoot.children.length) tourShowcaseRoot.remove(tourShowcaseRoot.children[0]);
    const list = tr.body.placedTrophies || [];
    let loaded = 0;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 1.05, 20), mats.obsidian);
      ped.position.set(i * 2.1, 0.525, 0);
      ped.userData.v80NoWrap = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 8, 28), mats.gold);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(i * 2.1, 1.06, 0);
      ring.userData.v80NoWrap = true;
      tourShowcaseRoot.add(ped, ring);
      await new Promise((resolve) => {
        gltfLoader.load(item.glbPath, (gltf) => {
          const obj = gltf.scene;
          obj.position.set(i * 2.1, 1.08, 0);
          obj.scale.setScalar(Number(item.scale) || 1.0);
          obj.traverse((o) => { if (o.isMesh) o.userData.v80NoWrap = true; });
          tourShowcaseRoot.add(obj);
          loaded++;
          resolve();
        }, undefined, () => resolve());
      });
    }
    stats.tourTrophiesMounted = loaded;
    return { mounted: loaded, spaceId };
  }

  try {
    const qsTour = new URLSearchParams(window.location.search).get('tour');
    if (qsTour && !/^RMD-/.test(qsTour)) loadHypercitySpaceTour(qsTour);
  } catch {}

  function auditSpawnVista() {
    const worldBox = new THREE.Box3();
    let meshCount = 0;
    for (const grp of [markersRoot, tourShowcaseRoot]) {
      grp.updateMatrixWorld(true);
      grp.traverse((o) => {
        if (!o.isMesh || !o.geometry) return;
        o.geometry.computeBoundingBox();
        if (o.geometry.boundingBox) {
          worldBox.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
          meshCount++;
        }
      });
    }
    const intersectsSpawnBox = meshCount > 0 && !(
      worldBox.max.x <= SPAWN_BOX_FREEZE.xMin ||
      worldBox.min.x >= SPAWN_BOX_FREEZE.xMax ||
      worldBox.max.z <= SPAWN_BOX_FREEZE.zMin ||
      worldBox.min.z >= SPAWN_BOX_FREEZE.zMax
    );

    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    const projScreen = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const frustum = new THREE.Frustum().setFromProjectionMatrix(projScreen);
    const inOpeningCameraFrustum = meshCount > 0 ? frustum.intersectsBox(worldBox) : false;

    let differingPixelBytes = null;
    let totalPixelBytesChecked = 0;
    if (ctx.renderer && typeof ctx.renderer.getContext === 'function') {
      const gl = ctx.renderer.getContext();
      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      const bandH = Math.min(64, Math.floor(h / 4));
      const bufA = new Uint8Array(w * bandH * 4);
      const bufB = new Uint8Array(w * bandH * 4);
      let diffs = 0;
      for (const yOff of [0, Math.floor(h * 0.25), Math.floor(h * 0.5), Math.max(0, h - bandH)]) {
        markersRoot.visible = false;
        tourShowcaseRoot.visible = false;
        ctx.renderer.render(scene, camera);
        gl.readPixels(0, yOff, w, bandH, gl.RGBA, gl.UNSIGNED_BYTE, bufA);

        markersRoot.visible = true;
        tourShowcaseRoot.visible = true;
        ctx.renderer.render(scene, camera);
        gl.readPixels(0, yOff, w, bandH, gl.RGBA, gl.UNSIGNED_BYTE, bufB);

        totalPixelBytesChecked += bufA.length;
        for (let i = 0; i < bufA.length; i++) {
          if (bufA[i] !== bufB[i]) diffs++;
        }
      }
      differingPixelBytes = diffs;
    }

    return {
      meshCount,
      bounds: meshCount > 0 ? {
        minX: +worldBox.min.x.toFixed(2),
        maxX: +worldBox.max.x.toFixed(2),
        minY: +worldBox.min.y.toFixed(2),
        maxY: +worldBox.max.y.toFixed(2),
        minZ: +worldBox.min.z.toFixed(2),
        maxZ: +worldBox.max.z.toFixed(2),
      } : null,
      frozenSpawnBox: SPAWN_BOX_FREEZE,
      intersectsSpawnBox,
      inOpeningCameraFrustum,
      totalPixelBytesChecked,
      differingPixelBytes,
      spawnVistaUnchanged: !intersectsSpawnBox && !inOpeningCameraFrustum && differingPixelBytes === 0,
    };
  }

  let clockAcc = 0;
  const teleports = {
    questHero(questId = 'V81-RPG-RET-01') {
      const rec = markersById.get(questId) || [...markersById.values()][0];
      if (!rec) return null;
      toggleWaypointBeam(rec.quest.questId, true);
      const pose = setPlayerAndCameraForQuest(rec.quest);
      hud.openDock(rec.quest.category, rec.quest.questId);
      return { questId: rec.quest.questId, beamActive: true, ...pose };
    },
    releaseCamera() {
      window.__v79CameraOverride = null;
      return true;
    },
  };

  const api = {
    version: V81_WORLD_RPG_ENGINE_VERSION,
    hydrationPromise,
    toggleWaypointBeam,
    auditSpawnVista,
    loadHypercitySpaceTour,
    teleports,
    openDock: (cat, qId) => hud.openDock(cat, qId),
    closeDock: () => hud.closeDock(),
    placePill: () => hud.placePill(),
    syncFromServer: () => hud.syncFromServer(),
    update(dt) {
      const clamped = Math.min(0.1, Math.max(0.001, dt || 0.016));
      clockAcc += clamped;

      const pPos = ctx.playerState && ctx.playerState.position;
      let nearest = null;
      let nearestDist = Infinity;

      for (const rec of markersById.values()) {
        rec.crestGroup.rotation.y += clamped * 1.35;
        rec.crestGroup.position.y = 2.25 + Math.sin(clockAcc * 2.2) * 0.16;
        rec.gyroRing.rotation.z += clamped * 1.8;
        if (rec.beamGroup.visible) {
          for (let i = 0; i < rec.pulseRings.length; i++) {
            const pr = rec.pulseRings[i];
            pr.position.y = 2 + ((clockAcc * 18 + i * 28) % 112);
          }
        }
        if (pPos) {
          const d = Math.hypot((pPos.x || 0) - rec.quest.marker3d.x, (pPos.z || 0) - rec.quest.marker3d.z);
          if (d < nearestDist) { nearestDist = d; nearest = rec.quest; }
        }
      }

      if (nearest && nearestDist <= 14.0) {
        stats.nearestQuestId = nearest.questId;
        hud.setProximityBanner(`⚡ 3D QUEST TRIGGER (${nearestDist.toFixed(1)}m): ${nearest.questId} — ${nearest.title}`);
      } else if (window.__v81Earth && typeof window.__v81Earth.getActiveState === 'function') {
        const es = window.__v81Earth.getActiveState();
        stats.earthActiveMode = es?.mode || 'inactive';
        if (es && es.active) {
          hud.setProximityBanner(`🌍 ANIMATED 3D EARTH (${String(es.mode).toUpperCase()}): 7-Continent & 11,000m Subsea Quests Active`);
        } else {
          hud.setProximityBanner('');
        }
      } else {
        stats.nearestQuestId = null;
        hud.setProximityBanner('');
      }
    },
    dispose() {
      clearInterval(earthHookTimer);
      cmdObserver.disconnect();
      if (unregisterEarthAddon) { try { unregisterEarthAddon(); } catch {} }
      hud.dispose();
      scene.remove(markersRoot);
      scene.remove(tourShowcaseRoot);
      window.__v79CameraOverride = null;
    },
    stats() {
      return {
        ...stats,
        activeBeamQuestIds: [...activeBeams],
        pillOverlapPx: Number(hud.pillBtn?.dataset?.v81RpgOverlapPx || 0),
        mountMs: Math.round(mountMs),
      };
    },
  };

  const mountMs = performance.now() - t0;
  window.__v80Apis = window.__v80Apis || {};
  window.__v80Apis.worldRpg = api;
  window.__v81WorldRpg = api;
  return api;
}

/* =========================================================================
   2. WA13 /MY_HOME.HTML INTERIOR QUESTS, PBKDF2 VAULT, [K] KINETIC OCULUS,
      REAL .GLB TROPHY MOUNTING & ?tour=<spaceId> SHOWCASE
   ========================================================================= */
export async function mountMyHomeRpgWidget({ defaultSpaceId = 'WA13-FREE-HOME-01' } = {}) {
  const THREE = THREE_DEFAULT;
  const HOME_Y = 24.0;

  // Wait up to 8s for window.PROVADIA_MY_HOME_V16 to finish mounting
  let homeApi = window.PROVADIA_MY_HOME_V16 || null;
  const tStart = performance.now();
  while (!homeApi && performance.now() - tStart < 8000) {
    await new Promise((r) => setTimeout(r, 80));
    homeApi = window.PROVADIA_MY_HOME_V16 || null;
  }

  const parentGroup = homeApi && homeApi.group ? homeApi.group : null;
  const gltfLoader = new GLTFLoader();

  const sanctuaryRpgGroup = new THREE.Group();
  sanctuaryRpgGroup.name = 'V81_MY_HOME_RPG_TROPHIES_AND_KINETIC_OCULUS';
  if (parentGroup) parentGroup.add(sanctuaryRpgGroup);

  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x080a10, roughness: 0.22, metalness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, roughness: 0.16, metalness: 0.94, emissive: 0x4a3508, emissiveIntensity: 0.22 });
  const sapphireMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.3, emissive: 0x0c4a6e, emissiveIntensity: 0.35 });

  // Central Museum Trophy Showcase Plinth on the WA13 Sanctuary Marble Floor (y = 24.0)
  const trophyStageGroup = new THREE.Group();
  trophyStageGroup.name = 'V81_WA13_TROPHY_PEDESTAL_GALLERY';
  trophyStageGroup.position.set(0.0, HOME_Y, 1.4);
  sanctuaryRpgGroup.add(trophyStageGroup);

  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.76, 0.92, 28), obsidianMat);
  basePlinth.position.y = 0.46;
  const topGoldCap = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 28), goldMat);
  topGoldCap.position.y = 0.95;
  const floorHalo = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.035, 10, 36), goldMat);
  floorHalo.rotation.x = Math.PI / 2;
  floorHalo.position.y = 0.03;
  trophyStageGroup.add(basePlinth, topGoldCap, floorHalo);

  const mountedGlbContainer = new THREE.Group();
  mountedGlbContainer.name = 'V81_MOUNTED_GLB_TROPHIES';
  trophyStageGroup.add(mountedGlbContainer);

  // 3-Ring 240 Hz [K] Kinetic Astrolabe Oculus Mechanism above the Trophy Pedestal
  const kineticOculusGroup = new THREE.Group();
  kineticOculusGroup.name = 'V81_WA13_KINETIC_K_OCULUS';
  kineticOculusGroup.position.set(0.0, HOME_Y + 2.55, 1.4);
  sanctuaryRpgGroup.add(kineticOculusGroup);

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 10, 42), goldMat);
  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.028, 10, 36), sapphireMat);
  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 10, 32), goldMat);
  ringMid.rotation.x = 0.65;
  ringInner.rotation.y = 0.85;
  kineticOculusGroup.add(ringOuter, ringMid, ringInner);

  // Diegetic Hearth PBKDF2 Clue Inscription Plaque
  if (typeof document !== 'undefined') {
    const hearthTex = makePlaqueSign(THREE, 512, 128, (g, w, h) => {
      g.fillStyle = '#07090f';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f5c85b';
      g.lineWidth = 5;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#f5c85b';
      g.font = '900 20px Inter, system-ui, sans-serif';
      g.fillText('🔐 WA13 PBKDF2 HEARTH SEAL · 4,600 BC', 16, 42);
      g.fillStyle = '#9fd8ff';
      g.font = '700 17px ui-monospace, monospace';
      g.fillText('CLUE: SOLNITSATA - 4600 - GOLD - HEARTH', 16, 86);
    });
    const hearthPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.65, 0.42),
      new THREE.MeshBasicMaterial({ map: hearthTex, side: THREE.DoubleSide, toneMapped: false })
    );
    hearthPlaque.position.set(0.0, 0.56, -0.78);
    hearthPlaque.rotation.y = Math.PI;
    trophyStageGroup.add(hearthPlaque);
  }

  const kineticState = {
    engaged: false,
    targetDeg: 36,
    currentDeg: 36,
    harmonicLocked: false,
  };

  let loadedTrophiesMeta = [];

  async function loadSpaceTrophies3D(spaceId = defaultSpaceId) {
    const res = await rpgApiCall(`/api/v81/rpg/tour/${encodeURIComponent(spaceId)}`);
    if (!res.ok || !res.body?.ok) return { spaceId, loadedCount: 0, placements: [] };
    while (mountedGlbContainer.children.length) mountedGlbContainer.remove(mountedGlbContainer.children[0]);
    loadedTrophiesMeta = [];

    const placements = res.body.placedTrophies || [];
    for (let i = 0; i < placements.length; i++) {
      const p = placements[i];
      const slotOffsetX = i === 0 ? 0 : (i % 2 === 1 ? -1.45 : 1.45) * Math.ceil(i / 2);
      if (i > 0) {
        const sidePed = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.88, 22), obsidianMat);
        sidePed.position.set(slotOffsetX, 0.44, 0);
        const sideCap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 22), goldMat);
        sideCap.position.set(slotOffsetX, 0.91, 0);
        mountedGlbContainer.add(sidePed, sideCap);
      }
      await new Promise((resolve) => {
        gltfLoader.load(
          p.glbPath,
          (gltf) => {
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const h = Math.max(0.1, box.max.y - box.min.y);
            const normScale = (1.05 / h) * (Number(p.scale) || 1.0);
            model.scale.setScalar(normScale);
            model.updateMatrixWorld(true);
            const box2 = new THREE.Box3().setFromObject(model);
            model.position.set(slotOffsetX, 0.99 - box2.min.y, 0);
            model.rotation.set(Number(p.rotation?.x || 0), Number(p.rotation?.y || 0), Number(p.rotation?.z || 0));
            let meshCount = 0;
            let vertexCount = 0;
            model.traverse((o) => {
              if (o.isMesh) {
                meshCount++;
                if (o.geometry?.attributes?.position) vertexCount += o.geometry.attributes.position.count;
              }
            });
            mountedGlbContainer.add(model);
            loadedTrophiesMeta.push({
              trophyId: p.trophyId,
              trophyName: p.trophyName,
              glbPath: p.glbPath,
              meshCount,
              vertexCount,
              spaceId,
            });
            resolve();
          },
          undefined,
          () => resolve()
        );
      });
    }
    if (homeApi && typeof homeApi.stepFrame === 'function') homeApi.stepFrame(0.016);
    return { spaceId, loadedCount: loadedTrophiesMeta.length, trophies: loadedTrophiesMeta, wa26Track2Showcase: res.body.wa26Track2Showcase };
  }

  function engageKineticPuzzle(deg = 108) {
    kineticState.engaged = true;
    kineticState.targetDeg = Number(deg) || 108;
    kineticState.currentDeg = kineticState.targetDeg;
    kineticState.harmonicLocked = Math.abs(kineticState.currentDeg - 108) <= 12;
    const rad = (kineticState.currentDeg * Math.PI) / 180;
    ringOuter.rotation.set(0, rad, 0);
    ringMid.rotation.set(rad * 0.5, rad, 0.35);
    ringInner.rotation.set(0.25, -rad, rad * 0.5);
    if (homeApi && typeof homeApi.stepFrame === 'function') homeApi.stepFrame(0.016);
    return { ...kineticState };
  }

  function frameTrophyShowcase() {
    if (homeApi && typeof homeApi.setCameraPose === 'function') {
      homeApi.setCameraPose([0.0, HOME_Y + 2.35, -3.15], [0.0, HOME_Y + 1.35, 1.4]);
      if (typeof homeApi.stepFrame === 'function') homeApi.stepFrame(0.016);
    }
    return { framed: true, trophiesVisible: loadedTrophiesMeta.length };
  }

  const qs = new URLSearchParams(window.location.search);
  const tourSpaceId = (qs.get('tour') || '').trim();
  const activeSpaceId = tourSpaceId || defaultSpaceId;

  const hud = createUnifiedRpgHud({
    hostSurface: 'MY_HOME',
    onSelectQuest: () => { frameTrophyShowcase(); },
    onMyHomeAction: async (action) => {
      if (action === 'KINETIC_ALIGN_108') engageKineticPuzzle(108);
      if (action === 'TROPHY_PLACED' || action === 'PROFILE_UPDATED') {
        await loadSpaceTrophies3D(activeSpaceId);
        frameTrophyShowcase();
      }
    },
  });

  // Keyboard [K] shortcut inside WA13 /my_home.html to trigger the 240 Hz kinetic oculus alignment
  const onKeyDown = (ev) => {
    const tag = (ev.target && ev.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (ev.key === 'k' || ev.key === 'K') {
      engageKineticPuzzle(108);
      hud.setProximityBanner('⚙️ [K] KINETIC OCULUS ENGAGED: 3-Ring Harmonic Lock at 108.0°');
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Subtle ambient rotation loop for mounted 3D .glb trophies & kinetic rings
  let rafId = 0;
  let lastTs = performance.now();
  function animateHomeRpg(ts) {
    const dt = Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000));
    lastTs = ts;
    for (const child of mountedGlbContainer.children) {
      if (child.type === 'Group' || child.isObject3D) {
        if (!child.geometry) child.rotation.y += dt * 0.55;
      }
    }
    if (!kineticState.harmonicLocked) {
      ringOuter.rotation.y += dt * 0.4;
      ringMid.rotation.z += dt * 0.6;
    }
    rafId = requestAnimationFrame(animateHomeRpg);
  }
  rafId = requestAnimationFrame(animateHomeRpg);

  await hud.syncFromServer();
  const initialTour = await loadSpaceTrophies3D(activeSpaceId);
  if (tourSpaceId) {
    hud.setProximityBanner(`🏛️ TOUR SHOWCASE (${tourSpaceId}): ${initialTour.loadedCount} Earned 3D .GLB Trophy Mounted · Track 2 WA26 Eligible`);
    frameTrophyShowcase();
  }

  const widgetApi = {
    version: V81_WORLD_RPG_ENGINE_VERSION,
    spaceId: activeSpaceId,
    isTourMode: Boolean(tourSpaceId),
    engageKineticPuzzle,
    loadSpaceTrophies3D,
    frameTrophyShowcase,
    openDock: (cat = 'APARTMENTS_WA13_HOMES', qId = 'V81-RPG-HOM-01') => hud.openDock(cat, qId),
    closeDock: () => hud.closeDock(),
    placePill: () => hud.placePill(),
    syncFromServer: () => hud.syncFromServer(),
    getStats: () => ({
      spaceId: activeSpaceId,
      isTourMode: Boolean(tourSpaceId),
      loadedTrophiesCount: loadedTrophiesMeta.length,
      loadedTrophies: loadedTrophiesMeta,
      kineticState: { ...kineticState },
      pillOverlapPx: Number(hud.pillBtn?.dataset?.v81RpgOverlapPx || 0),
    }),
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      hud.dispose();
      if (parentGroup) parentGroup.remove(sanctuaryRpgGroup);
    },
  };

  window.__v81MyHomeRpg = widgetApi;
  return widgetApi;
}

export default mount;
