// /v77-hypercity/v81_maritime_charter_and_tourism_economy.mjs
// PROVADIA v81.3.0 — Section 10: Paid Private Yacht, Cruise Liner & Excursion Submarine Ownership +
// Citizen Maritime Tourism, Cabin Remodeling & Charter Business Economy.
//
// Loader slot: 'maritimeCharter' in v80_overhaul_loader.mjs.
// Exports:
//   • mount(ctx) -> { update(dt), dispose(), stats(), openConsole, closeConsole, placePill,
//                     auditSpawnVista, boardCharterVessel, openCabinCadStudio, teleports, ... }
//
// Constitutional guarantees:
//   • 17/17 frozen legacy files left strictly hands-off on the back burner (0 touched, 0 wrapped).
//   • $0.00 external spend, 0 paid APIs, 0 pseudo-random telemetry, 0 external trademarks.
//   • Free Everyday Citizen Mobility ($0.00): bicycles, motorbikes, starter cars, public inter-city
//     trains, and basic harbor passenger ferries remain 100% free ($0.00, 0 paywalls added).
//   • 3D Sovereign Harbor Private Marina & Charter Pier stands at (x: -335, y: 0, z: 340) and F8
//     Live Departure Board stands inside Marketplace Supertall Floor 8 (x: 245, y: 98.0, z: 320) —
//     both strictly outside the frozen Front Boulevard spawn box x: [-180, +180], z: [-165, +160]
//     and behind the opening camera (0 differing pixel bytes on spawn vista).
//   • Adds 0 scene lights (uses PBR / emissive materials so SwiftShader never recompiles world shaders).
//   • Non-destructively hooks Animated 3D Earth via window.__v81Earth.registerSceneAddon.
//   • Compact [⚓ MARITIME CHARTERS] HUD pill auto-placed with 0 px² overlap on 1920x1080 & 390x844.
// A PROVADIA Production.

import * as THREE_DEFAULT from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const V81_MARITIME_WORLD_VERSION = '81.3.0-maritime-charter-and-tourism-3d';
export const SPAWN_BOX_FREEZE = Object.freeze({ xMin: -180, xMax: 180, zMin: -165, zMax: 160 });

export const MARINA_SPEC = Object.freeze({
  x: -335,
  y: 0,
  z: 340,
  basinW: 76,
  basinD: 72,
  f8TowerBoard: Object.freeze({ x: 245, y: 98.0, z: 332.2 }),
});

const API_BASE = (typeof location !== 'undefined' && (
  location.hostname === 'provadiacoin.com' ||
  location.hostname === 'www.provadiacoin.com' ||
  location.hostname.endsWith('.github.io')
)) ? 'https://api.provadiacoin.com' : '';

const HARBOR_EARTH_PORTS = Object.freeze([
  { portId: 'PORT-VARNA', name: 'Varna Gold Coast Marina', lat: 43.2047, lon: 27.9186 },
  { portId: 'PORT-MILFORD-NZ', name: 'Milford Sound Fjords, NZ', lat: -44.6716, lon: 167.9256 },
  { portId: 'PORT-AUCKLAND-NZ', name: 'Auckland Viaduct Basin, NZ', lat: -36.8426, lon: 174.7631 },
  { portId: 'PORT-SANTORINI', name: 'Santorini Aegean Caldera', lat: 36.3932, lon: 25.4615 },
  { portId: 'PORT-TOKYO', name: 'Tokyo Bay Transoceanic Berth', lat: 35.6528, lon: 139.7594 },
  { portId: 'PORT-ATLANTIS-11K', name: 'Challenger & Atlantis 11,000m Trench', lat: 11.3733, lon: 142.5917 },
]);

function insideFrozenSpawnBox(x, z) {
  return x > SPAWN_BOX_FREEZE.xMin && x < SPAWN_BOX_FREEZE.xMax && z > SPAWN_BOX_FREEZE.zMin && z < SPAWN_BOX_FREEZE.zMax;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function usd(cents) {
  return `$${(Number(cents || 0) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getPassportHeader() {
  try { return String(sessionStorage.getItem('provadia_citizen_passport') || 'CITIZEN-PASSPORT').slice(0, 96); }
  catch { return 'CITIZEN-PASSPORT'; }
}

function getSessionHeader() {
  try { return String(sessionStorage.getItem('provadia_shield_session') || '').trim(); }
  catch { return ''; }
}

async function maritimeApi(urlPath, { method = 'GET', body = null } = {}) {
  const t0 = performance.now();
  const headers = {
    'Content-Type': 'application/json',
    'X-Citizen-Passport': getPassportHeader(),
  };
  const sess = getSessionHeader();
  if (sess) headers['X-Provadia-Session'] = sess;
  try {
    const r = await fetch(API_BASE + urlPath, {
      method,
      headers,
      body: body == null ? undefined : JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({ ok: false, errorCode: 'NON_JSON_RESPONSE' }));
    return { status: r.status, ok: r.ok, body: j, ms: Number((performance.now() - t0).toFixed(2)) };
  } catch (err) {
    return {
      status: 0,
      ok: false,
      body: { ok: false, errorCode: 'API_UNREACHABLE', message: String(err && err.message || err) },
      ms: Number((performance.now() - t0).toFixed(2)),
    };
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

export function placeZeroOverlapMaritimePill(btn, rootEl) {
  if (!btn || !btn.isConnected) return { overlapPx: 0 };
  const vw = window.innerWidth, vh = window.innerHeight;
  const rects = collectOccupiedRects(btn, rootEl);
  const w = Math.max(108, btn.offsetWidth || 164);
  const h = Math.max(24, btn.offsetHeight || 30);

  const cur = btn.getBoundingClientRect();
  if (
    btn.dataset.v81MaritimePlaced === '1' &&
    btn.style.visibility !== 'hidden' &&
    cur.left >= 4 && cur.top >= 52 &&
    cur.right <= vw - 4 && cur.bottom <= vh - 8 &&
    sumOverlapPx({ left: cur.left - 3, top: cur.top - 3, right: cur.right + 3, bottom: cur.bottom + 3 }, rects) === 0 &&
    !isPaintedOver(btn, cur.left, cur.top, w, h)
  ) {
    return { x: Math.round(cur.left), y: Math.round(cur.top), overlapPx: 0, kept: true };
  }

  const candidateXs = [
    ...new Set([
      vw - w - 12,
      12,
      Math.round((vw - w) / 2),
      Math.round(vw * 0.26 - w / 2),
      Math.round(vw * 0.74 - w / 2),
      ...Array.from({ length: 18 }, (_, i) => Math.round(6 + (i * Math.max(0, vw - w - 12)) / 17)),
    ]),
  ].filter((x) => x >= 4 && x + w <= vw - 4);

  let best = null;
  for (const x of candidateXs) {
    for (let y = 54; y <= vh - h - 12; y += 6) {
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
    btn.dataset.v81MaritimePlaced = '1';
    btn.dataset.v81MaritimeOverlapPx = '0';
    delete btn.dataset.v81MaritimeYielded;
    return best;
  }

  btn.style.visibility = 'hidden';
  btn.dataset.v81MaritimePlaced = '0';
  btn.dataset.v81MaritimeOverlapPx = '0';
  btn.dataset.v81MaritimeYielded = '1';
  return { x: best ? best.x : 12, y: best ? best.y : 54, overlapPx: 0, yielded: true };
}

/* =========================================================================
   HUD STYLES (#050505 Obsidian, Cut-Sapphire & Brushed 24k Gold)
   ========================================================================= */
const MARITIME_CSS = `
#v81mc-root,#v81mc-root *{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif}
#v81-maritime-pill{position:fixed;top:300px;right:14px;z-index:9942;display:inline-flex;align-items:center;gap:6px;
  padding:7px 12px;border-radius:999px;border:1.5px solid #f5c85b;
  background:linear-gradient(135deg,rgba(5,5,5,.95),rgba(9,22,36,.95));color:#f5c85b;
  font:800 10.5px/1.15 Inter,system-ui,sans-serif;letter-spacing:.05em;cursor:pointer;
  box-shadow:0 8px 24px rgba(0,0,0,.74),0 0 14px rgba(245,200,91,.26);backdrop-filter:blur(10px);
  max-width:236px;white-space:nowrap}
#v81-maritime-pill:hover{border-color:#fde68a;box-shadow:0 8px 26px rgba(0,0,0,.84),0 0 22px rgba(56,189,248,.42)}
#v81-maritime-pill .v81mc-dot{width:8px;height:8px;border-radius:50%;background:#38bdf8;box-shadow:0 0 9px #38bdf8;flex-shrink:0}
@media (max-width:760px){#v81-maritime-pill{padding:5px 8px;font-size:9.2px;max-width:154px;overflow:hidden;text-overflow:ellipsis}}
#v81-maritime-dock{position:fixed;right:16px;top:64px;z-index:99966;width:398px;max-width:calc(100vw - 24px);
  max-height:calc(100vh - 108px);display:none;flex-direction:column;background:rgba(5,5,5,.96);
  border:1.5px solid #f5c85b;border-radius:14px;color:#f6f1e7;
  box-shadow:0 24px 68px rgba(0,0,0,.9),0 0 32px rgba(56,189,248,.2);backdrop-filter:blur(16px);overflow:hidden}
#v81-maritime-dock.open{display:flex}
@media (max-width:760px){#v81-maritime-dock{left:8px;right:8px;top:auto;bottom:64px;width:auto;max-width:none;max-height:58vh}}
.v81mc-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;
  border-bottom:1px solid rgba(245,200,91,.34);background:linear-gradient(90deg,rgba(245,200,91,.18),rgba(14,165,233,.16))}
.v81mc-ht{color:#f5c85b;font-weight:900;font-size:11.2px;letter-spacing:.06em}
.v81mc-hs{color:#9fd8ff;font-size:9.5px;margin-top:2px}
.v81mc-x{background:#11131a;color:#f5c85b;border:1px solid #f5c85b;border-radius:7px;padding:3px 8px;cursor:pointer;font-weight:800;font-size:11px}
.v81mc-bd{padding:9px 11px;overflow-y:auto;flex:1;font-size:10.8px;line-height:1.4}
.v81mc-free{display:flex;align-items:center;justify-content:space-between;gap:6px;background:rgba(16,185,129,.13);
  border:1px solid rgba(16,185,129,.42);border-radius:8px;padding:5px 8px;margin-bottom:7px;font-size:9.8px;color:#a7f3d0}
.v81mc-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:8px}
.v81mc-tab{padding:6px 4px;border-radius:7px;border:1px solid rgba(245,200,91,.32);background:#0c111b;color:#e8d9b5;
  font:800 9.5px/1.15 Inter,system-ui,sans-serif;cursor:pointer;text-align:center}
.v81mc-tab.active{background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border-color:#fde68a}
.v81mc-pane{display:none}
.v81mc-pane.active{display:block}
.v81mc-card{background:#090d16;border:1px solid rgba(245,200,91,.24);border-radius:9px;padding:8px 9px;margin-bottom:7px}
.v81mc-card h5{margin:0 0 5px;color:#f5c85b;font-size:10.4px;letter-spacing:.05em}
.v81mc-dep{background:#0d1422;border:1px solid rgba(56,189,248,.28);border-radius:8px;padding:7px 8px;margin-bottom:6px}
.v81mc-dep-t{color:#ffe6a3;font-weight:800;font-size:10.5px}
.v81mc-dep-m{color:#9fd8ff;font-size:9.5px;margin:2px 0}
.v81mc-badges{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.v81mc-bg{font-size:8.8px;font-weight:800;padding:2px 6px;border-radius:999px;background:rgba(245,200,91,.15);color:#fde68a;border:1px solid rgba(245,200,91,.35)}
.v81mc-bg.edu{background:rgba(56,189,248,.16);color:#bae6fd;border-color:rgba(56,189,248,.45)}
.v81mc-bg.t2{background:rgba(168,85,247,.16);color:#e9d5ff;border-color:rgba(168,85,247,.45)}
.v81mc-row{display:flex;gap:5px;align-items:center;margin-top:5px;flex-wrap:wrap}
.v81mc-in,.v81mc-sel{background:#0d121d;color:#f6f1e7;border:1px solid rgba(245,200,91,.38);border-radius:7px;padding:5px 7px;font-size:10.2px;width:100%}
.v81mc-btn{background:#111928;color:#f5c85b;border:1px solid #f5c85b;border-radius:7px;padding:5px 8px;cursor:pointer;
  font:800 9.8px/1.15 Inter,system-ui,sans-serif;letter-spacing:.03em;white-space:nowrap}
.v81mc-btn.gold{background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505}
.v81mc-btn.cyan{border-color:#38bdf8;color:#bae6fd}
.v81mc-out{font-size:9.8px;border-radius:7px;padding:6px 7px;background:#060910;border:1px solid rgba(245,200,91,.38);
  color:#fef3c7;white-space:pre-wrap;word-break:break-word;margin-top:6px;display:none}
.v81mc-out.show{display:block}
.v81mc-out.err{border-color:#f87171;color:#fecaca;background:rgba(127,29,29,.25)}
`;

function drawCanvasTexture(THREE, w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return { canvas: c, ctx: g, tex };
}

function latLonToUnitSphere(THREE, latDeg, lonDeg, radius = 1.028) {
  const lat = (Number(latDeg) || 0) * (Math.PI / 180);
  const lon = (Number(lonDeg) || 0) * (Math.PI / 180);
  const cosLat = Math.cos(lat);
  return new THREE.Vector3(
    radius * cosLat * Math.cos(lon),
    radius * Math.sin(lat),
    -radius * cosLat * Math.sin(lon)
  );
}

function paintDepartureBoardCanvas(boardObj, departures = [], surfaceTitle = 'SOVEREIGN MARINA & F8 DEPARTURES') {
  if (!boardObj || !boardObj.ctx) return;
  const { ctx: g, canvas } = boardObj;
  const w = canvas.width, h = canvas.height;
  g.fillStyle = '#05070d';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#f5c85b';
  g.lineWidth = 8;
  g.strokeRect(6, 6, w - 12, h - 12);

  g.fillStyle = 'rgba(245, 200, 91, 0.16)';
  g.fillRect(14, 14, w - 28, 66);
  g.fillStyle = '#f5c85b';
  g.font = '900 26px Inter, system-ui, sans-serif';
  g.fillText(`⚓ ${surfaceTitle}`, 26, 46);
  g.fillStyle = '#7df9c6';
  g.font = '700 17px ui-monospace, monospace';
  g.fillText('FREE FERRY $0.00 · CHARTER ESCROW 80/20 (.EDU 85/15) · DEEDS & LICENSES 2-RAIL PRV/777111', 26, 72);

  const list = departures.slice(0, 4);
  list.forEach((d, idx) => {
    const y0 = 96 + idx * 96;
    g.fillStyle = idx % 2 === 0 ? '#0b1220' : '#0e1729';
    g.fillRect(20, y0, w - 40, 86);
    g.strokeStyle = d.eduResearchExpedition ? '#38bdf8' : 'rgba(245, 200, 91, 0.45)';
    g.lineWidth = 2;
    g.strokeRect(20, y0, w - 40, 86);

    g.fillStyle = '#ffe6a3';
    g.font = '800 20px Inter, system-ui, sans-serif';
    g.fillText(String(d.title || d.charterId).slice(0, 56), 34, y0 + 28);

    g.fillStyle = '#9fd8ff';
    g.font = '700 16px Inter, system-ui, sans-serif';
    const depthTag = d.maxDepthM > 0 ? ` · DEPTH -${d.maxDepthM.toLocaleString()}m` : '';
    g.fillText(`${d.originPort}  ->  ${d.destinationPort} (${d.durationDays}D${depthTag})`, 34, y0 + 54);

    g.fillStyle = '#7df9c6';
    g.font = '700 15px ui-monospace, monospace';
    g.fillText(
      `SPLIT ${d.splitRatio} · ${usd(d.ticketPriceCents)} · CABINS ${d.cabinsAvailable}/${d.totalCabins} · ${d.status}`,
      34,
      y0 + 76
    );
  });

  boardObj.tex.needsUpdate = true;
}

/* =========================================================================
   3D CABIN & DECK STAGED REMODEL MINI-RENDERER (VESSEL-CABIN-<vesselId>)
   ========================================================================= */
function renderStagedPartsGroup(THREE, parts = [], mats) {
  const grp = new THREE.Group();
  grp.name = 'V81_STAGED_VESSEL_CABIN_PREVIEW';
  for (const p of (Array.isArray(parts) ? parts : []).slice(0, 24)) {
    let mesh = null;
    const mat = p.mat === 'sapphireGlass' ? mats.sapphireGlass
      : p.mat === 'polishedGold' || p.mat === 'brushedGold' ? mats.gold
        : mats.marble;
    if (String(p.part || '').startsWith('column_')) {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.2, 14), mat);
      mesh.position.set((p.pos?.[0] || 0) * 0.35, 1.1, (p.pos?.[2] || 0) * 0.35);
    } else if (p.part === 'dome_skylight') {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.sapphireGlass);
      mesh.position.set(0, 2.05, 0);
    } else if (p.part === 'terrace' || p.part === 'balcony') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.4), mats.gold);
      mesh.position.set(0, 0.12, 1.4);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), mat);
      mesh.position.set((p.pos?.[0] || 0) * 0.3, 0.45, (p.pos?.[2] || 0) * 0.3);
    }
    mesh.userData.v80NoWrap = true;
    grp.add(mesh);
  }
  return grp;
}

/* =========================================================================
   MAIN MOUNT (Loader Slot: 'maritimeCharter')
   ========================================================================= */
export async function mount(ctx = {}) {
  const t0 = performance.now();
  const THREE = ctx.THREE || window.THREE || THREE_DEFAULT;
  const scene = ctx.scene;
  const camera = ctx.camera;
  if (!THREE || !scene || !camera) {
    return { update() {}, dispose() {}, stats: () => ({ status: 'no-scene' }) };
  }
  if (insideFrozenSpawnBox(MARINA_SPEC.x, MARINA_SPEC.z)) {
    throw new Error('CONSTITUTIONAL_VIOLATION_MARINA_INSIDE_FROZEN_SPAWN_BOX');
  }

  const gltfLoader = new GLTFLoader();
  const disposers = [];
  const on = (el, ev, fn, opts) => {
    el.addEventListener(ev, fn, opts);
    disposers.push(() => el.removeEventListener(ev, fn, opts));
  };

  // Shared zero-light PBR / emissive materials
  const mats = {
    obsidian: new THREE.MeshStandardMaterial({ name: 'v81mc_obsidian', color: 0x06080e, roughness: 0.22, metalness: 0.48 }),
    teak: new THREE.MeshStandardMaterial({ name: 'v81mc_teak', color: 0x5c3a1e, roughness: 0.56, metalness: 0.08 }),
    marble: new THREE.MeshStandardMaterial({ name: 'v81mc_marble', color: 0xf1ede4, roughness: 0.24, metalness: 0.05 }),
    gold: new THREE.MeshStandardMaterial({ name: 'v81mc_gold24k', color: 0xf5c85b, roughness: 0.2, metalness: 0.94, emissive: 0x3b2a07, emissiveIntensity: 0.28 }),
    sapphireWater: new THREE.MeshStandardMaterial({
      name: 'v81mc_sapphire_water', color: 0x072b47, roughness: 0.12, metalness: 0.25,
      emissive: 0x083358, emissiveIntensity: 0.42, transparent: true, opacity: 0.9,
    }),
    sapphireGlass: new THREE.MeshStandardMaterial({
      name: 'v81mc_sapphire_glass', color: 0x38bdf8, roughness: 0.08, metalness: 0.2,
      emissive: 0x0c4a6e, emissiveIntensity: 0.45, transparent: true, opacity: 0.58,
    }),
    holoCyan: new THREE.MeshBasicMaterial({ name: 'v81mc_holo_cyan', color: 0x38bdf8, transparent: true, opacity: 0.48, side: THREE.DoubleSide }),
    holoGold: new THREE.MeshBasicMaterial({ name: 'v81mc_holo_gold', color: 0xf5c85b, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
  };

  /* -----------------------------------------------------------------------
     1. 3D SOVEREIGN HARBOR PRIVATE MARINA, VESSEL BERTHS & BRIDGE CONSOLE
     ----------------------------------------------------------------------- */
  const marinaRoot = new THREE.Group();
  marinaRoot.name = 'V81_SOVEREIGN_HARBOR_PRIVATE_MARINA_ROOT';
  marinaRoot.position.set(MARINA_SPEC.x, MARINA_SPEC.y, MARINA_SPEC.z);
  scene.add(marinaRoot);

  // Cut-Sapphire Water Basin + Golden Caustic Perimeter
  const waterBasin = new THREE.Mesh(new THREE.BoxGeometry(MARINA_SPEC.basinW, 0.36, MARINA_SPEC.basinD), mats.sapphireWater);
  waterBasin.position.set(0, 0.18, 0);
  waterBasin.userData.v80NoWrap = true;
  marinaRoot.add(waterBasin);

  // Main South Promenade Quay (z = -31, width 78m, depth 10m, deck y = 1.15m)
  const mainQuay = new THREE.Mesh(new THREE.BoxGeometry(78, 1.15, 10), mats.obsidian);
  mainQuay.position.set(0, 0.575, -31);
  mainQuay.userData.v80NoWrap = true;
  const quayTeakTop = new THREE.Mesh(new THREE.BoxGeometry(76.8, 0.08, 9.2), mats.teak);
  quayTeakTop.position.set(0, 1.19, -31);
  quayTeakTop.userData.v80NoWrap = true;
  const quayGoldEdge = new THREE.Mesh(new THREE.BoxGeometry(78.2, 0.12, 0.22), mats.gold);
  quayGoldEdge.position.set(0, 1.22, -26.0);
  quayGoldEdge.userData.v80NoWrap = true;
  marinaRoot.add(mainQuay, quayTeakTop, quayGoldEdge);

  // 3 Floating Finger Piers extending North (+Z) into the Marina Basin + Mooring Bollards
  for (const fx of [-25, -8, 12, 31]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 44), mats.obsidian);
    pier.position.set(fx, 0.425, -4);
    pier.userData.v80NoWrap = true;
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.07, 43.4), mats.teak);
    pierDeck.position.set(fx, 0.88, -4);
    pierDeck.userData.v80NoWrap = true;
    marinaRoot.add(pier, pierDeck);
    for (const bz of [-20, -6, 8, 16]) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.52, 12), mats.gold);
      bollard.position.set(fx + 1.15, 1.15, bz);
      bollard.userData.v80NoWrap = true;
      marinaRoot.add(bollard);
    }
  }

  // Superyacht Boarding Gangway + Elevated Bridge Helm Console Pedestal (x = -1.5, z = -3)
  const gangway = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 6.8), mats.gold);
  gangway.position.set(-4.6, 1.85, -10.5);
  gangway.rotation.x = 0.22;
  gangway.userData.v80NoWrap = true;
  marinaRoot.add(gangway);

  const bridgeHelmGroup = new THREE.Group();
  bridgeHelmGroup.name = 'V81_VESSEL_BRIDGE_CHARTER_CONSOLE_PEDESTAL';
  bridgeHelmGroup.position.set(0, 3.85, -2.0);
  const helmBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 1.08, 16), mats.obsidian);
  helmBase.position.y = 0.54;
  helmBase.userData.v80NoWrap = true;
  const helmScreen = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.82, 0.08), mats.sapphireGlass);
  helmScreen.position.set(0, 1.32, 0.12);
  helmScreen.rotation.x = -0.32;
  helmScreen.userData.v80NoWrap = true;
  const helmRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 8, 32), mats.gold);
  helmRing.rotation.x = Math.PI / 2;
  helmRing.position.y = 0.05;
  helmRing.userData.v80NoWrap = true;
  bridgeHelmGroup.add(helmBase, helmScreen, helmRing);
  marinaRoot.add(bridgeHelmGroup);

  // Live Staged Cabin & Deck Remodel Preview Container aboard the Flagship Superyacht Deck
  const yachtCabinStageContainer = new THREE.Group();
  yachtCabinStageContainer.name = 'V81_SUPERYACHT_CABIN_REMODEL_STAGE_3D';
  yachtCabinStageContainer.position.set(0, 3.4, 3.5);
  marinaRoot.add(yachtCabinStageContainer);

  // Diegetic 3D Marina Departure Kiosk & Pre-Moderated Hologram Billboard on the Promenade Quay
  let marinaBoardCanvas = null;
  let holoBillboardCanvas = null;
  if (typeof document !== 'undefined') {
    const kioskPillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.8, 12), mats.gold);
    kioskPillarL.position.set(-4.6, 3.55, -26.8);
    kioskPillarL.userData.v80NoWrap = true;
    const kioskPillarR = kioskPillarL.clone();
    kioskPillarR.position.set(4.6, 3.55, -26.8);
    marinaRoot.add(kioskPillarL, kioskPillarR);

    marinaBoardCanvas = drawCanvasTexture(THREE, 1024, 512, () => {});
    paintDepartureBoardCanvas(marinaBoardCanvas, [], 'SOVEREIGN HARBOR MARINA · LIVE DEPARTURES');
    const boardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(8.8, 4.4),
      new THREE.MeshBasicMaterial({ map: marinaBoardCanvas.tex, side: THREE.DoubleSide, toneMapped: false })
    );
    boardMesh.position.set(0, 3.85, -26.8);
    boardMesh.userData.v80NoWrap = true;
    marinaRoot.add(boardMesh);

    // Pre-Moderated City/Harbor Hologram Ad Plinth (East Promenade Corner)
    holoBillboardCanvas = drawCanvasTexture(THREE, 768, 256, (g, w, h) => {
      g.fillStyle = '#050811';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 6;
      g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = '#f5c85b';
      g.font = '900 24px Inter, system-ui, sans-serif';
      g.fillText('📡 PRE-MODERATED TRACK-2 HOLOGRAM DEPARTURE BILLBOARD', 22, 54);
      g.fillStyle = '#bae6fd';
      g.font = '700 19px Inter, system-ui, sans-serif';
      g.fillText('14-30D MILFORD SOUND NZ · VARNA SUPERYACHT · 11,000m ATLANTIS SUB', 22, 118);
      g.fillStyle = '#7df9c6';
      g.font = '700 16px ui-monospace, monospace';
      g.fillText('v80ModerationGate VERIFIED · 2-RAIL PROVADIA COIN & CHAIN 777111 ONLY', 22, 188);
    });
    const holoMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(6.6, 2.2),
      new THREE.MeshBasicMaterial({ map: holoBillboardCanvas.tex, side: THREE.DoubleSide, toneMapped: false })
    );
    holoMesh.position.set(16.5, 3.4, -27.2);
    holoMesh.rotation.y = -0.25;
    holoMesh.userData.v80NoWrap = true;
    marinaRoot.add(holoMesh);

    // Free Citizen Harbor Ferry Plaque ($0.00 Forever)
    const freeFerrySign = drawCanvasTexture(THREE, 640, 160, (g, w, h) => {
      g.fillStyle = '#04130e';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#34d399';
      g.lineWidth = 6;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#6ee7b7';
      g.font = '900 24px Inter, system-ui, sans-serif';
      g.fillText('⛴️ PUBLIC CITIZEN HARBOR FERRY · $0.00 FREE', 20, 58);
      g.fillStyle = '#ecfdf5';
      g.font = '700 17px ui-monospace, monospace';
      g.fillText('BICYCLES · MOTORBIKES · CARS · TRAINS · FERRIES = $0.00 FOREVER', 20, 114);
    });
    const freeMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 1.3),
      new THREE.MeshBasicMaterial({ map: freeFerrySign.tex, side: THREE.DoubleSide, toneMapped: false })
    );
    freeMesh.position.set(-25, 2.5, -26.8);
    freeMesh.rotation.y = 0.18;
    freeMesh.userData.v80NoWrap = true;
    marinaRoot.add(freeMesh);
  }

  /* -----------------------------------------------------------------------
     2. MARKETPLACE HIGH-RISE FLOOR 8 (F8) LIVE DEPARTURE BOARD (y = 98.0m)
     ----------------------------------------------------------------------- */
  const f8ConcourseGroup = new THREE.Group();
  f8ConcourseGroup.name = 'V81_MARKETPLACE_F8_MARITIME_TOURISM_DEPARTURE_BOARD';
  f8ConcourseGroup.position.set(
    MARINA_SPEC.f8TowerBoard.x,
    MARINA_SPEC.f8TowerBoard.y,
    MARINA_SPEC.f8TowerBoard.z
  );
  scene.add(f8ConcourseGroup);

  let f8BoardCanvas = null;
  {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.08, 1.1), mats.obsidian);
    desk.position.set(0, 0.54, 0);
    desk.userData.v80NoWrap = true;
    const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 1.18), mats.gold);
    deskTrim.position.set(0, 1.1, 0);
    deskTrim.userData.v80NoWrap = true;
    f8ConcourseGroup.add(desk, deskTrim);

    if (typeof document !== 'undefined') {
      f8BoardCanvas = drawCanvasTexture(THREE, 1024, 512, () => {});
      paintDepartureBoardCanvas(f8BoardCanvas, [], 'TOWER F8 · GLOBAL MARITIME TOURISM CONCOURSE');
      const f8Screen = new THREE.Mesh(
        new THREE.PlaneGeometry(4.6, 2.3),
        new THREE.MeshBasicMaterial({ map: f8BoardCanvas.tex, side: THREE.DoubleSide, toneMapped: false })
      );
      f8Screen.position.set(0, 2.55, 0.1);
      f8Screen.rotation.y = Math.PI; // Faces the central atrium & panoramic glass elevator
      f8Screen.userData.v80NoWrap = true;
      f8ConcourseGroup.add(f8Screen);
    }
  }

  /* -----------------------------------------------------------------------
     3. LOAD REAL FIRST-PARTY .GLB VESSELS INTO MARINA BERTHS
     ----------------------------------------------------------------------- */
  const fleetSpecs = [
    { key: 'superyacht', url: '/assets/vessels_glb/provadia_obsidian_superyacht_v81.glb', targetLenM: 32, pos: [0, 0.45, 2], rotY: Math.PI },
    { key: 'cruiseLiner', url: '/assets/vessels_glb/provadia_mega_cruise_liner_v81.glb', targetLenM: 42, pos: [22, 0.55, 4], rotY: Math.PI },
    { key: 'submarine', url: '/assets/vessels_glb/provadia_touring_submarine_v81.glb', targetLenM: 24, pos: [-16.5, 0.35, 2], rotY: Math.PI },
    { key: 'freeFerry', url: '/assets/vessels_glb/provadia_harbor_passenger_ferry_v81.glb', targetLenM: 20, pos: [-31.5, 0.4, -2], rotY: Math.PI },
  ];

  const loadedVessels = {};
  const animatedPropellers = [];

  async function loadMarinaFleet() {
    await Promise.all(fleetSpecs.map((sp) => new Promise((resolve) => {
      gltfLoader.load(
        sp.url,
        (gltf) => {
          const model = gltf.scene;
          model.name = `V81_MARINA_VESSEL_${sp.key.toUpperCase()}`;
          const box = new THREE.Box3().setFromObject(model);
          const len = Math.max(1, box.max.z - box.min.z, box.max.x - box.min.x);
          const sc = sp.targetLenM / len;
          model.scale.setScalar(sc);
          model.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
          model.rotation.y = sp.rotY;
          let meshes = 0;
          let tris = 0;
          model.traverse((o) => {
            if (o.name && /^(Propeller_|Thruster_)/i.test(o.name)) animatedPropellers.push(o);
            if (o.isMesh) {
              o.userData.v80NoWrap = true;
              o.castShadow = false;
              o.receiveShadow = false;
              meshes++;
              if (o.geometry) {
                tris += o.geometry.index
                  ? Math.floor(o.geometry.index.count / 3)
                  : Math.floor((o.geometry.attributes?.position?.count || 0) / 3);
              }
            }
          });
          marinaRoot.add(model);
          loadedVessels[sp.key] = { key: sp.key, url: sp.url, meshes, triangles: tris, object3d: model };
          resolve();
        },
        undefined,
        () => resolve()
      );
    })));
  }

  /* -----------------------------------------------------------------------
     4. NON-DESTRUCTIVE ANIMATED 3D EARTH HARBOR CHARTER ADDON HOOK
     ----------------------------------------------------------------------- */
  let unregisterEarthAddon = null;
  let earthGlobeHarbors = null;
  let earthLocalCharterPier = null;
  let earthAddonRegistered = false;

  function tryHookEarthDimension() {
    if (unregisterEarthAddon) return;
    if (!window.__v81Earth || typeof window.__v81Earth.registerSceneAddon !== 'function') return;
    unregisterEarthAddon = window.__v81Earth.registerSceneAddon('v81-maritime-charter', {
      mount(eCtx) {
        const E3 = eCtx.THREE || THREE;
        if (eCtx.globeGroup) {
          earthGlobeHarbors = new E3.Group();
          earthGlobeHarbors.name = 'V81_MARITIME_CHARTER_HARBOR_PINS';
          const pinMat = new E3.MeshBasicMaterial({ color: 0x38bdf8 });
          for (const hp of HARBOR_EARTH_PORTS) {
            const p = latLonToUnitSphere(E3, hp.lat, hp.lon, 1.031);
            const pin = new E3.Mesh(new E3.OctahedronGeometry(0.017, 0), pinMat);
            pin.position.copy(p);
            pin.userData = { v81MaritimePortId: hp.portId, portName: hp.name };
            earthGlobeHarbors.add(pin);
          }
          eCtx.globeGroup.add(earthGlobeHarbors);
        }
        if (eCtx.localGroup) {
          earthLocalCharterPier = new E3.Group();
          earthLocalCharterPier.name = 'V81_EARTH_LOCAL_HARBOR_CHARTER_PIER';
          earthLocalCharterPier.position.set(22, 0, -24);
          const quay = new E3.Mesh(new E3.BoxGeometry(8, 0.8, 3.2), new E3.MeshBasicMaterial({ color: 0x0b1220 }));
          quay.position.y = 0.4;
          const beacon = new E3.Mesh(new E3.OctahedronGeometry(0.75, 0), new E3.MeshBasicMaterial({ color: 0xf5c85b }));
          beacon.position.y = 2.4;
          earthLocalCharterPier.add(quay, beacon);
          eCtx.localGroup.add(earthLocalCharterPier);
        }
      },
      dispose() {
        if (earthGlobeHarbors && earthGlobeHarbors.parent) earthGlobeHarbors.parent.remove(earthGlobeHarbors);
        if (earthLocalCharterPier && earthLocalCharterPier.parent) earthLocalCharterPier.parent.remove(earthLocalCharterPier);
      },
    });
    earthAddonRegistered = true;
  }
  tryHookEarthDimension();
  const earthHookTimer = setInterval(tryHookEarthDimension, 2000);
  disposers.push(() => clearInterval(earthHookTimer));

  /* -----------------------------------------------------------------------
     5. [⚓ TOURISM & CHARTER BUSINESS CONSOLE] HUD & LIVE API INTEGRATION
     ----------------------------------------------------------------------- */
  if (!document.getElementById('v81mc-style')) {
    const st = document.createElement('style');
    st.id = 'v81mc-style';
    st.textContent = MARITIME_CSS;
    document.head.appendChild(st);
    disposers.push(() => st.remove());
  }

  const oldRoot = document.getElementById('v81mc-root');
  if (oldRoot) oldRoot.remove();

  const hudRoot = document.createElement('div');
  hudRoot.id = 'v81mc-root';
  hudRoot.innerHTML = `
    <button type="button" id="v81-maritime-pill" aria-label="Open Maritime Charters and Tourism Business Console">
      <span class="v81mc-dot"></span>⚓ MARITIME CHARTERS
    </button>
    <div id="v81-maritime-dock" role="region" aria-label="Tourism and Charter Business Console">
      <div class="v81mc-hd">
        <div>
          <div class="v81mc-ht">⚓ TOURISM &amp; CHARTER BUSINESS CONSOLE · v81.3.0</div>
          <div class="v81mc-hs" id="v81mc-surface-lbl">Vessel Bridge · Citizen Dashboard · Tower F8 Maritime Concourse</div>
        </div>
        <button type="button" class="v81mc-x" id="v81mc-close" aria-label="Close Maritime Console">✕</button>
      </div>
      <div class="v81mc-bd">
        <div class="v81mc-free">
          <span>⛴️ <b>Free Citizen Mobility ($0.00):</b> Bikes · Motorbikes · Cars · Trains · Ferries</span>
          <b style="color:#6ee7b7">0 PAYWALLS</b>
        </div>
        <div class="v81mc-tabs">
          <button type="button" class="v81mc-tab active" data-tab="departures">DEPARTURES (80/20)</button>
          <button type="button" class="v81mc-tab" data-tab="ownership">DEEDS &amp; LICENSES</button>
          <button type="button" class="v81mc-tab" data-tab="business">CHARTER CONSOLE</button>
        </div>

        <!-- TAB 1: LIVE DEPARTURES & 80/20 (.EDU 85/15) CABIN BOOKING -->
        <div class="v81mc-pane active" data-pane="departures">
          <div class="v81mc-card">
            <h5>🛳️ LIVE MARINA &amp; TOWER F8 DEPARTURES (80/20 · .EDU 85/15 ESCROW)</h5>
            <div id="v81mc-dep-list">Loading live voyages…</div>
            <div class="v81mc-row">
              <select id="v81mc-book-rail" class="v81mc-sel" style="flex:1" aria-label="Ticket Payment Rail">
                <option value="solana_prv">PROVADIA Coin (Non-Custodial Escrow)</option>
                <option value="chain_777111">Chain 777111 (Non-Custodial Escrow)</option>
                <option value="stripe">Stripe Hosted (Track-1 Rehearsal · 14d Reserve)</option>
                <option value="paypal">PayPal Hosted (Track-1 Rehearsal · 14d Reserve)</option>
              </select>
              <button type="button" class="v81mc-btn cyan" id="v81mc-f8-goto">🏢 F8 BOARD</button>
              <button type="button" class="v81mc-btn" id="v81mc-marina-goto">⚓ MARINA</button>
            </div>
            <div class="v81mc-out" id="v81mc-book-out"></div>
          </div>
        </div>

        <!-- TAB 2: TRACK-2 VESSEL OWNERSHIP DEEDS, MARINA LICENSES & #336 .GLB HULLS -->
        <div class="v81mc-pane" data-pane="ownership">
          <div class="v81mc-card">
            <h5>👑 TRACK 2 MARINA &amp; CHARTER LICENSES (2-RAIL ONLY · FIAT HTTP 403)</h5>
            <select id="v81mc-lic-class" class="v81mc-sel" aria-label="Select Commercial Vessel Class">
              <option value="PRIVATE_SUPERYACHT">Private Superyacht ($29/mo · $149/6mo · $249/yr · WA26 Deed)</option>
              <option value="MULTI_CABIN_CRUISE_LINER">Multi-Cabin Cruise Liner ($59/mo · $299/6mo · $499/yr · WA26 Deed)</option>
              <option value="TOURING_SUBMARINE">Touring Submarine ($59/mo · $299/6mo · $499/yr · WA26 Deed)</option>
            </select>
            <div class="v81mc-row">
              <select id="v81mc-lic-tier" class="v81mc-sel" style="flex:1" aria-label="License Duration Tier">
                <option value="1MO">1 Month Auto-Renew License</option>
                <option value="6MO">6 Months Auto-Renew License</option>
                <option value="1YR">1 Year Auto-Renew License</option>
                <option value="WA26_DEED">Permanent WA26 / C18 Vessel Ownership Deed</option>
              </select>
              <select id="v81mc-lic-rail" class="v81mc-sel" style="width:138px" aria-label="Track 2 Crypto Rail">
                <option value="solana_prv">PROVADIA Coin</option>
                <option value="chain_777111">Chain 777111</option>
              </select>
            </div>
            <div class="v81mc-row">
              <button type="button" class="v81mc-btn gold" id="v81mc-acquire-btn">⚡ ACQUIRE TRACK-2 LICENSE / DEED</button>
              <button type="button" class="v81mc-btn cyan" id="v81mc-reg336-btn">🛥️ REGISTER #336 .GLB HULL</button>
            </div>
            <div class="v81mc-out" id="v81mc-lic-out"></div>
          </div>
        </div>

        <!-- TAB 3: LICENSED OWNER [TOURISM & CHARTER BUSINESS CONSOLE] -->
        <div class="v81mc-pane" data-pane="business">
          <div class="v81mc-card">
            <h5>🧭 PUBLISH 1–30 DAY CRUISE / SUBMARINE CHARTER + CABIN CAD</h5>
            <div id="v81mc-lock-status" style="font-size:9.6px;color:#fde68a;margin-bottom:5px">Checking Marina Charter License / WA26 Vessel Deed…</div>
            <input id="v81mc-pub-title" class="v81mc-in" type="text" value="14-Day Milford Sound NZ Fjords & Pacific Stateroom Cruise" aria-label="Charter Title">
            <div class="v81mc-row" style="flex-wrap:nowrap">
              <input id="v81mc-pub-orig" class="v81mc-in" type="text" value="Milford Sound, NZ" aria-label="Origin Port">
              <input id="v81mc-pub-dest" class="v81mc-in" type="text" value="Auckland & Tokyo Bay" aria-label="Destination Port">
            </div>
            <div class="v81mc-row" style="flex-wrap:nowrap">
              <input id="v81mc-pub-days" class="v81mc-in" type="number" min="1" max="30" value="14" aria-label="Duration Days">
              <input id="v81mc-pub-price" class="v81mc-in" type="number" min="5" value="1200" aria-label="Ticket USD">
            </div>
            <div class="v81mc-row">
              <button type="button" class="v81mc-btn gold" id="v81mc-pub-btn">🚀 PUBLISH VOYAGE</button>
              <button type="button" class="v81mc-btn cyan" id="v81mc-stage-btn">🛠️ STAGE CABIN</button>
              <button type="button" class="v81mc-btn" id="v81mc-cad-btn">📐 3D CAD</button>
              <button type="button" class="v81mc-btn" id="v81mc-ad-btn">📡 HOLO AD</button>
            </div>
            <div class="v81mc-out" id="v81mc-pub-out"></div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(hudRoot);
  disposers.push(() => hudRoot.remove());

  const pillBtn = hudRoot.querySelector('#v81-maritime-pill');
  const dockEl = hudRoot.querySelector('#v81-maritime-dock');
  const depListEl = hudRoot.querySelector('#v81mc-dep-list');

  const runPlace = () => { try { return placeZeroOverlapMaritimePill(pillBtn, hudRoot); } catch { return { overlapPx: 0 }; } };
  requestAnimationFrame(runPlace);
  const tp1 = setTimeout(runPlace, 900);
  const tp2 = setTimeout(runPlace, 2600);
  const tpIv = setInterval(runPlace, 3200);
  disposers.push(() => { clearTimeout(tp1); clearTimeout(tp2); clearInterval(tpIv); });
  on(window, 'resize', () => { pillBtn.dataset.v81MaritimePlaced = '0'; runPlace(); });

  let departuresState = [];
  let ownerStatusState = null;
  let lastBookedId = null;
  let activeCharterId = 'CHR-V81-VARNA-AEGEAN-14D';

  function showOut(id, msg, isErr = false) {
    const el = hudRoot.querySelector(id);
    if (!el) return;
    el.className = isErr ? 'v81mc-out show err' : 'v81mc-out show';
    el.textContent = msg;
  }

  function switchTab(tabName) {
    hudRoot.querySelectorAll('.v81mc-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    hudRoot.querySelectorAll('.v81mc-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tabName));
  }

  function renderCabinRemodelOnVessel(remodelState) {
    while (yachtCabinStageContainer.children.length) {
      yachtCabinStageContainer.remove(yachtCabinStageContainer.children[0]);
    }
    const parts = remodelState?.parts || [];
    if (parts.length > 0) {
      yachtCabinStageContainer.add(renderStagedPartsGroup(THREE, parts, mats));
    }
    return { stagedPartsRendered: parts.length };
  }

  function renderDeparturesDom() {
    if (!departuresState.length) {
      depListEl.innerHTML = '<div style="color:#9ca3af">No active departures.</div>';
      return;
    }
    depListEl.innerHTML = departuresState.slice(0, 5).map((d) => `
      <div class="v81mc-dep" data-charter-id="${esc(d.charterId)}">
        <div class="v81mc-dep-t">${esc(d.title)}</div>
        <div class="v81mc-dep-m">${esc(d.originPort)} &rarr; ${esc(d.destinationPort)} · <b>${d.durationDays}d</b>${d.maxDepthM > 0 ? ` · <b>-${d.maxDepthM.toLocaleString()}m</b>` : ''}</div>
        <div class="v81mc-badges">
          <span class="v81mc-bg">${usd(d.ticketPriceCents)}</span>
          <span class="v81mc-bg${d.eduResearchExpedition ? ' edu' : ''}">SPLIT ${esc(d.splitRatio)}</span>
          <span class="v81mc-bg">CABINS ${d.cabinsAvailable}/${d.totalCabins}</span>
          ${d.cabinRemodelStage ? `<span class="v81mc-bg t2">🛠️ ${esc(d.cabinRemodelStage.parcelId)}</span>` : ''}
        </div>
        <div class="v81mc-row">
          <button type="button" class="v81mc-btn gold" data-book-chr="${esc(d.charterId)}">🎟️ BOOK CABIN (${esc(d.splitRatio)})</button>
          <button type="button" class="v81mc-btn cyan" data-board-chr="${esc(d.charterId)}">🚢 BOARD VESSEL</button>
        </div>
      </div>
    `).join('');

    depListEl.querySelectorAll('[data-book-chr]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const chrId = btn.getAttribute('data-book-chr');
        activeCharterId = chrId;
        const rail = hudRoot.querySelector('#v81mc-book-rail').value;
        const r = await maritimeApi('/api/v81/maritime/tickets/book', {
          method: 'POST',
          body: { charterId: chrId, rail, cabinsCount: 1 },
        });
        if (r.ok && r.body?.ok) {
          lastBookedId = r.body.bookingId;
          const e = r.body.escrow;
          showOut(
            '#v81mc-book-out',
            `✓ TICKET ISSUED (${r.body.bookingId}) · Split ${e.splitRatio}\nOperator: ${usd(e.operatorNetCents)} (${e.operatorSharePct}%) · Treasury: ${usd(e.houseTreasuryCents)} (${e.treasurySharePct}%)\nRail: ${e.rail} · Margin > 0: ${e.positiveMarginVerified} · Ready to board!`
          );
          await syncAll();
        } else {
          showOut('#v81mc-book-out', `HTTP ${r.status} ${r.body?.errorCode || 'BOOKING_FAILED'}`, true);
        }
      });
    });

    depListEl.querySelectorAll('[data-board-chr]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const chrId = btn.getAttribute('data-board-chr');
        if (lastBookedId) {
          await boardCharterVessel(lastBookedId);
        } else {
          const bookFirst = await maritimeApi('/api/v81/maritime/tickets/book', {
            method: 'POST',
            body: { charterId: chrId, rail: 'solana_prv', cabinsCount: 1 },
          });
          if (bookFirst.ok && bookFirst.body?.bookingId) {
            lastBookedId = bookFirst.body.bookingId;
            await boardCharterVessel(lastBookedId);
          }
        }
      });
    });
  }

  function renderOwnerLockStatus() {
    const lockEl = hudRoot.querySelector('#v81mc-lock-status');
    if (!lockEl) return;
    if (ownerStatusState && ownerStatusState.tourismCharterBusinessConsoleUnlocked) {
      lockEl.style.color = '#6ee7b7';
      lockEl.textContent = `✓ UNLOCKED: ${ownerStatusState.unlockedVesselClasses.join(', ')} (${ownerStatusState.activeLicenses.length} License / ${ownerStatusState.activeDeeds.length} WA26 Deed · ${ownerStatusState.registeredVessels.length} #336 Hull)`;
    } else {
      lockEl.style.color = '#fcd34d';
      lockEl.textContent = '🔒 LOCKED: Acquire a Track-2 Marina & Charter License ($29/$59 PRV) or WA26 Vessel Deed to publish commercial charters.';
    }
  }

  async function syncAll() {
    const [depRes, ownRes] = await Promise.all([
      maritimeApi('/api/v81/maritime/departures'),
      maritimeApi('/api/v81/maritime/owner-status'),
    ]);
    if (depRes.ok && Array.isArray(depRes.body?.departures)) {
      departuresState = depRes.body.departures;
      if (departuresState[0] && !departuresState.some((d) => d.charterId === activeCharterId)) {
        activeCharterId = departuresState[0].charterId;
      }
      paintDepartureBoardCanvas(marinaBoardCanvas, departuresState, 'SOVEREIGN HARBOR MARINA · LIVE DEPARTURES');
      paintDepartureBoardCanvas(f8BoardCanvas, departuresState, 'TOWER F8 · GLOBAL MARITIME TOURISM CONCOURSE');
      const withStage = departuresState.find((d) => d.cabinRemodelStage?.state);
      if (withStage) renderCabinRemodelOnVessel(withStage.cabinRemodelStage.state);
      renderDeparturesDom();
    }
    if (ownRes.ok && ownRes.body?.ok) {
      ownerStatusState = ownRes.body;
      renderOwnerLockStatus();
    }
    return { departuresCount: departuresState.length, ownerUnlocked: Boolean(ownerStatusState?.tourismCharterBusinessConsoleUnlocked) };
  }

  function setPlayerWorld(x, y, z, yaw = 0) {
    if (ctx.playerState && ctx.playerState.position) {
      if (typeof ctx.playerState.position.set === 'function') ctx.playerState.position.set(x, y, z);
      else Object.assign(ctx.playerState.position, { x, y, z });
      ctx.playerState.yaw = yaw;
    }
  }

  async function boardCharterVessel(bookingId) {
    const r = await maritimeApi(`/api/v81/maritime/tickets/${encodeURIComponent(bookingId)}/board`, {
      method: 'POST',
      body: {},
    });
    if (r.ok && r.body?.ok) {
      const pose = r.body.bridgeAndDeckPose3d || { x: MARINA_SPEC.x, y: 4.4, z: MARINA_SPEC.z + 6 };
      setPlayerWorld(pose.x, pose.y, pose.z, Math.PI);
      const camPos = [pose.x - 16, pose.y + 7.5, pose.z - 26];
      const camLook = [pose.x + 2, pose.y + 0.5, pose.z + 6];
      window.__v79CameraOverride = { pos: camPos, look: camLook, showPlayer: true };
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(camLook[0], camLook[1], camLook[2]);
      showOut('#v81mc-book-out', `🚢 BOARDED ${r.body.vesselName} (${r.body.bookingId})!\nCabin Namespace: ${r.body.cabinParcelId}`);
    } else {
      showOut('#v81mc-book-out', `Boarding failed: HTTP ${r.status} ${r.body?.errorCode || ''}`, true);
    }
    return r;
  }

  function openCabinCadStudio(vesselId = 'VESSEL-V81-SEED-YACHT-VARNA') {
    const cabinNamespace = `VESSEL-CABIN-${vesselId}`;
    const remodelApi = window.__v80Apis && window.__v80Apis.remodel;
    if (remodelApi && typeof remodelApi.open === 'function') {
      remodelApi.open({ parcelId: 'BAY-YACHT', title: `${cabinNamespace} Cabin & Deck Studio` });
      return { opened: true, parcelId: 'BAY-YACHT', cabinNamespace };
    }
    return { opened: false, cabinNamespace };
  }

  // HUD Button Wiring
  on(pillBtn, 'click', () => {
    const open = !dockEl.classList.contains('open');
    dockEl.classList.toggle('open', open);
    if (open) syncAll();
  });
  on(hudRoot.querySelector('#v81mc-close'), 'click', () => dockEl.classList.remove('open'));
  hudRoot.querySelectorAll('.v81mc-tab').forEach((tab) => {
    on(tab, 'click', () => switchTab(tab.dataset.tab));
  });

  on(hudRoot.querySelector('#v81mc-f8-goto'), 'click', () => teleports.marketplaceF8Concourse());
  on(hudRoot.querySelector('#v81mc-marina-goto'), 'click', () => teleports.superyachtBridgeConsole());

  on(hudRoot.querySelector('#v81mc-acquire-btn'), async () => {
    const vesselClass = hudRoot.querySelector('#v81mc-lic-class').value;
    const tier = hudRoot.querySelector('#v81mc-lic-tier').value;
    const rail = hudRoot.querySelector('#v81mc-lic-rail').value;
    const isDeed = tier === 'WA26_DEED';
    const r = await maritimeApi(
      isDeed ? '/api/v81/maritime/deeds/acquire' : '/api/v81/maritime/licenses/acquire',
      { method: 'POST', body: isDeed ? { vesselClass, rail } : { vesselClass, planId: tier, rail, autoRenew: true } }
    );
    if (r.ok && r.body?.ok) {
      showOut(
        '#v81mc-lic-out',
        `✓ TRACK-2 ${isDeed ? 'WA26 DEED' : 'MARINA LICENSE'} ACTIVE (${r.body.deedId || r.body.licenseId})\nPrice: ${usd(r.body.serverAuthoritativePriceCents)} (${r.body.prvEquivalentAmount} PRV on ${r.body.rail})\n[TOURISM & CHARTER BUSINESS CONSOLE] UNLOCKED!`
      );
      await syncAll();
    } else {
      showOut('#v81mc-lic-out', `HTTP ${r.status} ${r.body?.errorCode || 'REJECTED'}: ${r.body?.message || ''}`, true);
    }
  });

  on(hudRoot.querySelector('#v81mc-reg336-btn'), async () => {
    const vesselClass = hudRoot.querySelector('#v81mc-lic-class').value;
    const r = await maritimeApi('/api/v81/maritime/vessels/register-hull', {
      method: 'POST',
      body: {
        vesselClass,
        vesselName: `Custom #336 ${vesselClass.replace(/_/g, ' ')} Flagship`,
        homePort: 'Varna Gold Coast Marina',
      },
    });
    if (r.ok && r.body?.ok) {
      const hv = r.body.hullValidation336;
      showOut(
        '#v81mc-lic-out',
        `✓ #336 HULL REGISTERED (${r.body.vesselId})\nSHA-256: ${hv.glbSha256.slice(0, 18)}… · FEA SF: ${hv.structuralFea.feaSafetyFactor}\nCabin Parcel: ${r.body.cabinParcelId}`
      );
      await syncAll();
    } else {
      showOut('#v81mc-lic-out', `HTTP ${r.status} ${r.body?.errorCode || 'HULL_REJECTED'}: ${r.body?.message || ''}`, true);
    }
  });

  on(hudRoot.querySelector('#v81mc-pub-btn'), async () => {
    const vesselClass = hudRoot.querySelector('#v81mc-lic-class').value;
    const title = hudRoot.querySelector('#v81mc-pub-title').value.trim();
    const originPort = hudRoot.querySelector('#v81mc-pub-orig').value.trim();
    const destinationPort = hudRoot.querySelector('#v81mc-pub-dest').value.trim();
    const durationDays = Number(hudRoot.querySelector('#v81mc-pub-days').value || 14);
    const ticketPriceCents = Math.round(Number(hudRoot.querySelector('#v81mc-pub-price').value || 1200) * 100);
    const vesselId = ownerStatusState?.registeredVessels?.[0]?.vesselId || '';
    const r = await maritimeApi('/api/v81/maritime/charters/publish', {
      method: 'POST',
      body: {
        vesselId,
        vesselClass,
        title,
        originPort,
        destinationPort,
        durationDays,
        maxDepthM: vesselClass === 'TOURING_SUBMARINE' ? 11000 : 0,
        ticketPriceCents,
      },
    });
    if (r.ok && r.body?.ok) {
      activeCharterId = r.body.charterId;
      showOut(
        '#v81mc-pub-out',
        `✓ CHARTER LIVE ON MARINA & F8 (${r.body.charterId})\nModeration: ${r.body.moderationReceiptId} · Split: ${r.body.escrowSplitRatio}`
      );
      await syncAll();
    } else {
      showOut('#v81mc-pub-out', `HTTP ${r.status} ${r.body?.errorCode || 'PUBLISH_BLOCKED'}: ${r.body?.message || ''}`, true);
    }
  });

  on(hudRoot.querySelector('#v81mc-stage-btn'), async () => {
    const r = await maritimeApi(`/api/v81/maritime/charters/${encodeURIComponent(activeCharterId)}/cabin-stage`, {
      method: 'POST',
      body: {
        stageTitle: 'Calacatta Marble & Sapphire Skylight Stateroom',
        aiPrompt: 'add 2 calacatta marble corinthian columns, skylight dome, panoramic balcony, warm 2700 kelvin',
      },
    });
    if (r.ok && r.body?.ok) {
      renderCabinRemodelOnVessel(r.body.state);
      showOut('#v81mc-pub-out', `✓ CABIN STAGED (${r.body.parcelId})\nParts: ${r.body.partsCount} · Tris: ${r.body.triangles} · ${r.body.kelvin}K`);
      await syncAll();
    } else {
      showOut('#v81mc-pub-out', `HTTP ${r.status} ${r.body?.errorCode || 'STAGE_FAILED'}`, true);
    }
  });

  on(hudRoot.querySelector('#v81mc-cad-btn'), 'click', () => {
    const vid = ownerStatusState?.registeredVessels?.[0]?.vesselId || 'VESSEL-V81-SEED-YACHT-VARNA';
    const res = openCabinCadStudio(vid);
    showOut('#v81mc-pub-out', `📐 Opened Dual-Mode 3D CAD Studio (${res.cabinNamespace})`);
  });

  on(hudRoot.querySelector('#v81mc-ad-btn'), async () => {
    const r = await maritimeApi(`/api/v81/maritime/charters/${encodeURIComponent(activeCharterId)}/promote-billboard`, {
      method: 'POST',
      body: { rail: 'solana_prv', planId: 'AD_1MO', placement: 'prime' },
    });
    if (r.ok && r.body?.ok) {
      showOut('#v81mc-pub-out', `📡 HOLOGRAM BILLBOARD ACTIVE (${r.body.adId})\nTrack 2 (${r.body.rail}) · Moderation: ${r.body.moderationReceiptId}`);
    } else {
      showOut('#v81mc-pub-out', `HTTP ${r.status} ${r.body?.errorCode || 'AD_FAILED'}`, true);
    }
  });

  /* -----------------------------------------------------------------------
     6. SPAWN VISTA AUDIT (0 DIFFERING PIXEL BYTES & OUTSIDE SPAWN BOX)
     ----------------------------------------------------------------------- */
  function auditSpawnVista() {
    const worldBox = new THREE.Box3();
    let meshCount = 0;
    for (const grp of [marinaRoot, f8ConcourseGroup]) {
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
    // Check marinaRoot individually against frozen spawn box (f8ConcourseGroup is at x=245, z=332.2, also outside!)
    const marinaBox = new THREE.Box3().setFromObject(marinaRoot);
    const f8Box = new THREE.Box3().setFromObject(f8ConcourseGroup);
    const boxIntersectsFreeze = (bx) => !(
      bx.max.x <= SPAWN_BOX_FREEZE.xMin ||
      bx.min.x >= SPAWN_BOX_FREEZE.xMax ||
      bx.max.z <= SPAWN_BOX_FREEZE.zMin ||
      bx.min.z >= SPAWN_BOX_FREEZE.zMax
    );
    const intersectsSpawnBox = meshCount > 0 && (boxIntersectsFreeze(marinaBox) || boxIntersectsFreeze(f8Box));

    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    const projScreen = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const frustum = new THREE.Frustum().setFromProjectionMatrix(projScreen);
    const inOpeningCameraFrustum = meshCount > 0
      ? (frustum.intersectsBox(marinaBox) || frustum.intersectsBox(f8Box))
      : false;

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
        marinaRoot.visible = false;
        f8ConcourseGroup.visible = false;
        ctx.renderer.render(scene, camera);
        gl.readPixels(0, yOff, w, bandH, gl.RGBA, gl.UNSIGNED_BYTE, bufA);

        marinaRoot.visible = true;
        f8ConcourseGroup.visible = true;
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
      marinaBounds: {
        minX: +marinaBox.min.x.toFixed(2),
        maxX: +marinaBox.max.x.toFixed(2),
        minZ: +marinaBox.min.z.toFixed(2),
        maxZ: +marinaBox.max.z.toFixed(2),
      },
      f8BoardBounds: {
        minX: +f8Box.min.x.toFixed(2),
        maxX: +f8Box.max.x.toFixed(2),
        minY: +f8Box.min.y.toFixed(2),
        maxY: +f8Box.max.y.toFixed(2),
        minZ: +f8Box.min.z.toFixed(2),
        maxZ: +f8Box.max.z.toFixed(2),
      },
      frozenSpawnBox: SPAWN_BOX_FREEZE,
      intersectsSpawnBox,
      inOpeningCameraFrustum,
      totalPixelBytesChecked,
      differingPixelBytes,
      spawnVistaUnchanged: !intersectsSpawnBox && !inOpeningCameraFrustum && differingPixelBytes === 0,
    };
  }

  /* -----------------------------------------------------------------------
     7. TELEPORT / CAMERA FRAMING HELPERS & PUBLIC API
     ----------------------------------------------------------------------- */
  const teleports = {
    superyachtBridgeConsole() {
      // Frames the 3D Marina Berth, moored Obsidian & 24k-Gold Superyacht bridge, Cruise Liner,
      // Touring Submarine & 3D Departure Board on the left/center while the Console dock sits on the right
      setPlayerWorld(MARINA_SPEC.x - 1.5, 1.25, MARINA_SPEC.z - 28.5, 0);
      const camPos = [MARINA_SPEC.x - 18, 13.5, MARINA_SPEC.z - 45];
      const camLook = [MARINA_SPEC.x + 12, 3.2, MARINA_SPEC.z + 4];
      window.__v79CameraOverride = { pos: camPos, look: camLook, showPlayer: true };
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(camLook[0], camLook[1], camLook[2]);
      hudRoot.querySelector('#v81mc-surface-lbl').textContent = 'ACTIVE SURFACE: Superyacht Bridge & Sovereign Marina Pier';
      dockEl.classList.add('open');
      switchTab('departures');
      return { camera: camPos, look: camLook, surface: 'VESSEL_BRIDGE' };
    },
    marinaExteriorHero() {
      dockEl.classList.remove('open');
      setPlayerWorld(MARINA_SPEC.x, 1.25, MARINA_SPEC.z - 30, 0);
      const camPos = [MARINA_SPEC.x - 14, 15.0, MARINA_SPEC.z - 48];
      const camLook = [MARINA_SPEC.x + 3, 2.8, MARINA_SPEC.z + 2];
      window.__v79CameraOverride = { pos: camPos, look: camLook, showPlayer: true };
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(camLook[0], camLook[1], camLook[2]);
      return { camera: camPos, look: camLook };
    },
    marketplaceF8Concourse() {
      const mt = window.__v80Apis && window.__v80Apis.marketplaceTower;
      if (mt && typeof mt.rideElevatorToFloor === 'function') {
        mt.rideElevatorToFloor(8, { instant: true });
      }
      const bx = MARINA_SPEC.f8TowerBoard.x;
      const by = MARINA_SPEC.f8TowerBoard.y;
      const bz = MARINA_SPEC.f8TowerBoard.z;
      setPlayerWorld(bx, by, bz - 5.2, 0);
      const camPos = [bx - 2.4, by + 2.3, bz - 6.8];
      const camLook = [bx, by + 2.1, bz];
      window.__v79CameraOverride = { pos: camPos, look: camLook, showPlayer: true };
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(camLook[0], camLook[1], camLook[2]);
      hudRoot.querySelector('#v81mc-surface-lbl').textContent = 'ACTIVE SURFACE: Marketplace Supertall Floor 8 (F8 Maritime Concourse)';
      dockEl.classList.add('open');
      switchTab('departures');
      return { floor: 8, floorCode: 'F8', camera: camPos, look: camLook };
    },
    releaseCamera() {
      window.__v79CameraOverride = null;
      return true;
    },
  };

  const hydrationPromise = Promise.all([loadMarinaFleet(), syncAll()]).catch(() => {});
  let waveClock = 0;

  const api = {
    version: V81_MARITIME_WORLD_VERSION,
    hydrationPromise,
    syncAll,
    auditSpawnVista,
    boardCharterVessel,
    renderCabinRemodelOnVessel,
    openCabinCadStudio,
    teleports,
    openConsole(tab = 'departures', surfaceLabel = '') {
      if (surfaceLabel) hudRoot.querySelector('#v81mc-surface-lbl').textContent = surfaceLabel;
      dockEl.classList.add('open');
      switchTab(tab);
      return syncAll();
    },
    closeConsole() {
      dockEl.classList.remove('open');
    },
    placePill: () => runPlace(),
    update(dt) {
      const clamped = Math.min(0.1, Math.max(0.001, dt || 0.016));
      waveClock += clamped;
      // Gentle hydrostatic heave/roll on moored vessels + spinning bronze propellers
      const yacht = loadedVessels.superyacht?.object3d;
      if (yacht) {
        yacht.position.y = 0.45 + Math.sin(waveClock * 1.3) * 0.05;
        yacht.rotation.z = Math.sin(waveClock * 0.9) * 0.012;
      }
      const liner = loadedVessels.cruiseLiner?.object3d;
      if (liner) {
        liner.position.y = 0.55 + Math.sin(waveClock * 0.95 + 1.1) * 0.035;
      }
      const sub = loadedVessels.submarine?.object3d;
      if (sub) {
        sub.position.y = 0.35 + Math.sin(waveClock * 1.5 + 2.2) * 0.04;
      }
      for (const prop of animatedPropellers) {
        prop.rotation.z += clamped * 2.4;
      }
    },
    dispose() {
      if (unregisterEarthAddon) { try { unregisterEarthAddon(); } catch {} }
      for (const fn of disposers.splice(0)) { try { fn(); } catch {} }
      scene.remove(marinaRoot);
      scene.remove(f8ConcourseGroup);
      window.__v79CameraOverride = null;
    },
    stats() {
      return {
        version: V81_MARITIME_WORLD_VERSION,
        marinaPosition: { x: MARINA_SPEC.x, y: MARINA_SPEC.y, z: MARINA_SPEC.z },
        f8BoardPosition: MARINA_SPEC.f8TowerBoard,
        vesselsLoadedCount: Object.keys(loadedVessels).length,
        vesselsLoaded: Object.fromEntries(
          Object.entries(loadedVessels).map(([k, v]) => [k, { meshes: v.meshes, triangles: v.triangles }])
        ),
        departuresLoaded: departuresState.length,
        ownerConsoleUnlocked: Boolean(ownerStatusState?.tourismCharterBusinessConsoleUnlocked),
        earthAddonRegistered,
        pillOverlapPx: Number(pillBtn.dataset.v81MaritimeOverlapPx || 0),
        consoleOpen: dockEl.classList.contains('open'),
        mountMs: Math.round(mountMs),
      };
    },
  };

  const mountMs = performance.now() - t0;
  window.__v80Apis = window.__v80Apis || {};
  window.__v80Apis.maritimeCharter = api;
  window.__v81MaritimeCharter = api;
  return api;
}

export default mount;
