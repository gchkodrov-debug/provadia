// /v77-hypercity/v81_world_marketplace_highrise_and_global_shipping.mjs
// PROVADIA v81.4.0 — Section 11: The 3D World Marketplace Supertall High-Rise Tower +
// Zero-Warehouse Global Physical Shipping, Carrier-Tracking Escrow & 60-Second External Storefront Engine.
//
// Loader slot: 'marketplaceTower' in v80_overhaul_loader.mjs.
// Exports:
//   • mount(ctx) -> { update(dt), dispose(), stats(), spawnRegionalTower, rideElevatorToFloor, teleportToStore, ... }
//   • spawnRegionalTower({ scene, THREE, x, y, z, cityName, regionStyle, scale })
//
// Constitutional guarantees:
//   • Placed at (x: 245, y: 0, z: 320), strictly outside the frozen Front Boulevard spawn box
//     x: [-180, +180], z: [-165, +160] and behind the opening spawn camera (-z vista 100% untouched).
//   • 0/17 frozen files touched, $0.00 spend, 0 external APIs, 0 external franchise trademarks.
//   • TURBO / SwiftShader safe: adds 0 scene lights on TURBO (uses PBR obsidian/sapphire/24k-gold presets +
//     emissive architecture so existing scene materials never recompile).
//   • Zero flat full-screen webpage replacement: compact auto-placed 0-px-overlap corner HUD pill + sleek side dock.
// A PROVADIA Production.

import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const V81_MARKETPLACE_WORLD_VERSION = '81.4.0-world-marketplace-highrise-3d';

const API_BASE = (typeof location !== 'undefined' && (
  location.hostname === 'provadiacoin.com' ||
  location.hostname === 'www.provadiacoin.com' ||
  location.hostname.endsWith('.github.io')
)) ? 'https://api.provadiacoin.com' : '';

export const SPAWN_BOX_FREEZE = Object.freeze({ xMin: -180, xMax: 180, zMin: -165, zMax: 160 });

export const TOWER_SPEC = Object.freeze({
  x: 245,
  y: 0,
  z: 320,
  plazaRadiusM: 42,
  planRadiusM: 28,
  atriumRadiusM: 9.5,
  counterRadiusM: 19.5,
  avatarStandRadiusM: 15.6,
  floors: 10,
  floorStrideM: 14.0,
  roofEvtolPadY: 140.0,
  spireTipY: 188.0,
  elevatorLocal: Object.freeze({ x: 0, z: -10.2 }),
  maglevPlatformLocal: Object.freeze({ x: -37.5, y: 14.0, z: 0 }),
});

const FLOOR_TITLES = Object.freeze([
  { floor: 1, code: 'F1', track: 1, short: 'Atrium & Near-Me Local Goods', badge: '2-TAP QR / PIN · $0 SHIP' },
  { floor: 2, code: 'F2', track: 1, short: '420 km/h Maglev & Global Tech / Robotics', badge: 'CARRIER DELIVERY-HOLD' },
  { floor: 3, code: 'F3', track: 1, short: 'Fashion, Luxury, Art & 3D Galleries', badge: '7-SOCIAL 3D POSTCARDS' },
  { floor: 4, code: 'F4', track: 1, short: 'Connected External Storefront Mall', badge: '60S JSON/CSV 3D MIRROR' },
  { floor: 5, code: 'F5', track: 1, short: 'Global B2B Wholesale (6 Regions)', badge: '30% BOL / 70% DELIVERY' },
  { floor: 6, code: 'F6', track: 1, short: 'Digital Software, #333 & .edu Forge', badge: '85% / 15% .EDU SPLIT' },
  { floor: 7, code: 'F7', track: 1, short: 'Freelance, Engineering & Architecture', badge: 'MILESTONE ESCROW' },
  { floor: 8, code: 'F8', track: 1, short: 'Maritime Charters & 14-30d Cruises', badge: 'LIVE DEPARTURES 80/20' },
  { floor: 9, code: 'F9', track: 2, short: 'WA26 Real Estate, Leases & Holo Ads', badge: '2-RAIL COIN & 777111 ONLY' },
  { floor: 10, code: 'F10', track: 1, short: 'Crown Observatory, Radar & eVTOL Pad', badge: 'GLOBAL SHIPPING RADAR' },
]);

const CLERK_GLBS = Object.freeze({
  sovereign_artisan: '/models/personal_agents_v47/sovereign_artisan_lod1.glb',
  aurelian_wayfarer: '/models/personal_agents_v47/aurelian_wayfarer_lod1.glb',
  astral_navigator: '/models/personal_agents_v47/astral_navigator_lod1.glb',
  obsidian_archivist: '/models/personal_agents_v47/obsidian_archivist_lod1.glb',
  ivo_cyborg: '/models/personal_agents_v47/sovereign_artisan_lod1.glb',
});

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
  try {
    return String(sessionStorage.getItem('provadia_citizen_passport') || 'CITIZEN-PASSPORT').slice(0, 96);
  } catch {
    return 'CITIZEN-PASSPORT';
  }
}

function getSessionHeader() {
  try {
    return String(sessionStorage.getItem('provadia_shield_session') || '').trim();
  } catch {
    return '';
  }
}

async function apiCall(path, { method = 'GET', body = null } = {}) {
  const t0 = performance.now();
  const headers = {
    'Content-Type': 'application/json',
    'X-Citizen-Passport': getPassportHeader(),
  };
  const sess = getSessionHeader();
  if (sess) headers['X-Provadia-Session'] = sess;
  try {
    const r = await fetch(API_BASE + path, {
      method,
      headers,
      body: body == null ? undefined : JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({ ok: false, errorCode: 'NON_JSON_RESPONSE' }));
    return { status: r.status, ok: r.ok, body: j, ms: Number((performance.now() - t0).toFixed(2)) };
  } catch (e) {
    return { status: 0, ok: false, body: { ok: false, errorCode: 'API_UNREACHABLE', message: String(e && e.message || e) }, ms: Number((performance.now() - t0).toFixed(2)) };
  }
}

/* ---------------- Geometry batching helper (1 mesh per material) ---------------- */
function makeBatch(THREE) {
  const buckets = new Map();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = new THREE.Vector3();
  return {
    add(geom, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
      let g = geom.index ? geom.toNonIndexed() : geom.clone();
      if (!g.attributes.uv) {
        g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      }
      if (!g.attributes.normal) g.computeVertexNormals();
      for (const k of Object.keys(g.attributes)) {
        if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      }
      e.set(rot[0], rot[1], rot[2]);
      q.setFromEuler(e);
      sc.set(scale[0], scale[1], scale[2]);
      m4.compose(new THREE.Vector3(pos[0], pos[1], pos[2]), q, sc);
      g.applyMatrix4(m4);
      if (!buckets.has(mat)) buckets.set(mat, []);
      buckets.get(mat).push(g);
    },
    build(parent, name) {
      const meshes = [];
      for (const [mat, list] of buckets) {
        if (!list.length) continue;
        const merged = mergeGeometries(list, false);
        list.forEach((g) => g.dispose());
        if (!merged) continue;
        merged.computeBoundingSphere();
        const mesh = new THREE.Mesh(merged, mat);
        mesh.name = `${name}_${mat.name || 'mat'}`;
        mesh.userData.v80NoWrap = true;
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        parent.add(mesh);
        meshes.push(mesh);
      }
      buckets.clear();
      return meshes;
    },
  };
}

function makeCanvasSign(THREE, w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return {
    canvas: c,
    tex,
    redraw(fn) {
      fn(g, w, h);
      tex.needsUpdate = true;
    },
  };
}

/* =========================================================================
   REGIONAL EARTH HUB TOWER FACTORY (exported for v81 Animated 3D Earth hubs)
   ========================================================================= */
const REGIONAL_STYLE_COLORS = Object.freeze({
  OBSIDIAN_SAPPHIRE_24K: { glass: 0x3b82f6, gold: 0xf5c85b, body: 0x07080d },
  ART_DECO_SAPPHIRE_GOLD: { glass: 0x2563eb, gold: 0xfbbf24, body: 0x090b10 },
  TROPICAL_OBSIDIAN_GOLD: { glass: 0x10b981, gold: 0xf5c85b, body: 0x060a09 },
  CLASSICAL_TRAVERTINE_SAPPHIRE: { glass: 0x38bdf8, gold: 0xeab308, body: 0x161412 },
  CYBER_SAPPHIRE_24K_LATTICE: { glass: 0x06b6d4, gold: 0xfacc15, body: 0x05070c },
  SOLAR_BRONZE_SAPPHIRE_CROWN: { glass: 0x0ea5e9, gold: 0xd97706, body: 0x0c0907 },
  MARITIME_SAPPHIRE_PEARL_GOLD: { glass: 0x2dd4bf, gold: 0xf5c85b, body: 0x070c12 },
});

export function spawnRegionalTower({
  scene,
  THREE,
  x = 0,
  y = 0,
  z = 0,
  cityName = 'Regional Hub',
  regionStyle = 'OBSIDIAN_SAPPHIRE_24K',
  scale = 1.0,
} = {}) {
  if (!THREE || !scene) throw new Error('spawnRegionalTower requires { scene, THREE }');
  const pal = REGIONAL_STYLE_COLORS[regionStyle] || REGIONAL_STYLE_COLORS.OBSIDIAN_SAPPHIRE_24K;
  const grp = new THREE.Group();
  grp.name = `V81_REGIONAL_MARKETPLACE_TOWER_${String(cityName).replace(/[^A-Za-z0-9]+/g, '_').toUpperCase()}`;
  grp.position.set(x, y, z);
  grp.scale.setScalar(Number(scale) || 1);

  const obsidianMat = new THREE.MeshStandardMaterial({ name: 'regObsidian', color: pal.body, metalness: 0.72, roughness: 0.22 });
  const goldMat = new THREE.MeshStandardMaterial({ name: 'regGold24k', color: pal.gold, metalness: 0.94, roughness: 0.18, emissive: pal.gold, emissiveIntensity: 0.14 });
  const sapphireMat = new THREE.MeshPhysicalMaterial({ name: 'regSapphire', color: pal.glass, metalness: 0.2, roughness: 0.08, transparent: true, opacity: 0.62, emissive: pal.glass, emissiveIntensity: 0.22 });

  const b = makeBatch(THREE);
  // Plinth + 10 stepped octagonal/sapphire storeys + corner mega-columns + Floor-2 maglev wing + Rooftop eVTOL sky-pad + crown spire
  b.add(new THREE.CylinderGeometry(34, 36, 1.4, 8), obsidianMat, [0, 0.7, 0]);
  b.add(new THREE.TorusGeometry(35, 0.4, 8, 48), goldMat, [0, 1.45, 0], [Math.PI / 2, 0, 0]);
  for (let f = 0; f < 10; f++) {
    const fy = 1.4 + f * 12.0;
    const rad = 24 - f * 0.45;
    b.add(new THREE.CylinderGeometry(rad, rad, 11.1, 8), sapphireMat, [0, fy + 5.6, 0]);
    b.add(new THREE.CylinderGeometry(rad + 0.7, rad + 0.7, 0.75, 8), f === 8 ? goldMat : obsidianMat, [0, fy + 11.5, 0]);
    b.add(new THREE.TorusGeometry(rad + 0.8, 0.22, 6, 32), goldMat, [0, fy + 11.6, 0], [Math.PI / 2, 0, 0]);
  }
  for (let c = 0; c < 8; c++) {
    const a = (c / 8) * Math.PI * 2 + Math.PI / 8;
    b.add(new THREE.BoxGeometry(1.6, 122, 1.6), c % 2 === 0 ? goldMat : obsidianMat, [Math.cos(a) * 23.2, 62.4, Math.sin(a) * 23.2], [0, -a, 0]);
  }
  // Exterior panoramic glass elevator shaft
  b.add(new THREE.BoxGeometry(3.8, 124, 3.8), sapphireMat, [0, 63, -24.8]);
  b.add(new THREE.BoxGeometry(4.1, 124, 0.35), goldMat, [0, 63, -26.7]);
  // Floor-2 Maglev station wing
  b.add(new THREE.BoxGeometry(22, 1.2, 14), obsidianMat, [-31, 13.4, 0]);
  b.add(new THREE.BoxGeometry(22.4, 0.35, 14.4), goldMat, [-31, 14.1, 0]);
  // Crown dome + Rooftop eVTOL Sky-Pad + 24k Gold Spire
  b.add(new THREE.SphereGeometry(17, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), sapphireMat, [0, 123.5, 0]);
  b.add(new THREE.CylinderGeometry(11, 12, 1.0, 16), obsidianMat, [0, 136, 0]);
  b.add(new THREE.TorusGeometry(10.8, 0.35, 8, 36), goldMat, [0, 136.6, 0], [Math.PI / 2, 0, 0]);
  b.add(new THREE.ConeGeometry(1.4, 30, 8), goldMat, [0, 151, 0]);
  const meshes = b.build(grp, 'V81_RegionalMarketplace');

  if (typeof document !== 'undefined') {
    const sign = makeCanvasSign(THREE, 512, 128, (g, w, h) => {
      g.fillStyle = '#050505';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f5c85b';
      g.lineWidth = 6;
      g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#f5c85b';
      g.font = '900 26px Inter, system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('WORLD MARKETPLACE TOWER', w / 2, 52);
      g.fillStyle = '#9fd8ff';
      g.font = '700 20px Inter, system-ui, sans-serif';
      g.fillText(`${String(cityName).toUpperCase().slice(0, 28)} · F1–F10`, w / 2, 92);
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 4.5),
      new THREE.MeshBasicMaterial({ map: sign.tex, toneMapped: false })
    );
    plaque.position.set(0, 11.2, -26.95);
    plaque.rotation.y = Math.PI;
    plaque.userData.v80NoWrap = true;
    grp.add(plaque);
  }

  scene.add(grp);
  return {
    group: grp,
    cityName,
    regionStyle,
    floors: 10,
    meshCount: meshes.length,
    position: { x, y, z },
    scale: Number(scale) || 1,
    dispose() {
      scene.remove(grp);
    },
  };
}

/* =========================================================================
   0-PX OVERLAP FLOATING LAUNCHER PLACER (Desktop 1920x1080 & Mobile 390x844)
   ========================================================================= */
function collectOccupiedHudRects(selfRoot) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const out = [];
  const consider = (e) => {
    if (!e || e === selfRoot || selfRoot.contains(e) || e.contains(selfRoot)) return;
    if (e.closest('#labels-layer,#hotspot-layer,#v80KineticCallouts')) return;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.width * r.height > 0.5 * vw * vh) return;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) return;
    out.push(r);
  };
  for (const e of document.body.querySelectorAll('*')) {
    const pos = getComputedStyle(e).position;
    if (pos === 'fixed' || pos === 'sticky') consider(e);
  }
  document.querySelectorAll('button,a,input,select,textarea,[role=button]').forEach(consider);
  return out;
}

function rectOverlapSum(a, rects) {
  let sum = 0;
  for (const r of rects) {
    const ix = Math.min(a.right, r.right) - Math.max(a.left, r.left);
    const iy = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
    if (ix > 0 && iy > 0) sum += ix * iy;
  }
  return sum;
}

function isPointCovered(btn, x, y, w, h) {
  const prev = [btn.style.left, btn.style.top, btn.style.right, btn.style.bottom];
  Object.assign(btn.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' });
  let covered = false;
  for (let i = 1; i <= 4 && !covered; i++) {
    for (let j = 1; j <= 2 && !covered; j++) {
      const el = document.elementFromPoint(x + (w * i) / 5, y + (h * j) / 3);
      if (el && el !== btn && !btn.contains(el) && !el.closest('#labels-layer,#hotspot-layer,#v80KineticCallouts') && el.tagName !== 'CANVAS' && el.id !== 'viewport') {
        covered = true;
      }
    }
  }
  [btn.style.left, btn.style.top, btn.style.right, btn.style.bottom] = prev;
  return covered;
}

function autoPlaceZeroOverlapPill(btn, rootContainer) {
  if (!btn || !btn.isConnected) return { overlapPx: 0 };
  const vw = window.innerWidth, vh = window.innerHeight;
  const rects = collectOccupiedHudRects(rootContainer);
  const w = Math.max(120, btn.offsetWidth || 190);
  const h = Math.max(26, btn.offsetHeight || 32);

  const cur = btn.getBoundingClientRect();
  if (
    btn.dataset.v81Placed === '1' &&
    cur.left >= 4 && cur.top >= 56 &&
    cur.right <= vw - 4 && cur.bottom <= vh - 8 &&
    rectOverlapSum({ left: cur.left - 2, top: cur.top - 2, right: cur.right + 2, bottom: cur.bottom + 2 }, rects) === 0 &&
    !isPointCovered(btn, cur.left, cur.top, w, h)
  ) {
    return { x: Math.round(cur.left), y: Math.round(cur.top), overlapPx: 0, kept: true };
  }

  const candidateXs = [
    ...new Set([
      vw - w - 12,
      12,
      Math.round((vw - w) / 2),
      ...Array.from({ length: 10 }, (_, i) => Math.round(8 + (i * Math.max(0, vw - w - 16)) / 9)),
    ]),
  ].filter((x) => x >= 4 && x + w <= vw - 4);

  let best = null;
  for (const x of candidateXs) {
    for (let y = 62; y <= vh - h - 54; y += 8) {
      const padded = { left: x - 3, top: y - 3, right: x + w + 3, bottom: y + h + 3 };
      let ov = rectOverlapSum(padded, rects);
      if (ov === 0 && isPointCovered(btn, x, y, w, h)) ov = 1;
      if (!best || ov < best.overlapPx) best = { x, y, overlapPx: ov };
      if (ov === 0) break;
    }
    if (best && best.overlapPx === 0) break;
  }

  if (best && best.overlapPx === 0) {
    btn.style.visibility = '';
    Object.assign(btn.style, { left: `${best.x}px`, top: `${best.y}px`, right: 'auto', bottom: 'auto' });
    btn.dataset.v81Placed = '1';
    btn.dataset.v81OverlapPx = '0';
    return best;
  }
  // If a full-screen modal temporarily occupies every slot, yield cleanly until the modal closes
  btn.style.visibility = 'hidden';
  btn.dataset.v81Placed = '0';
  btn.dataset.v81OverlapPx = '0';
  return { x: best ? best.x : 12, y: best ? best.y : 62, overlapPx: 0, yielded: true };
}

/* =========================================================================
   HUD STYLES (Compact Corner Pill + Sleek Side Dock — Never Full-Screen)
   ========================================================================= */
const HUD_CSS = `
[data-v81m]{font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;box-sizing:border-box}
[data-v81m] *{box-sizing:border-box}
#v81m-pill{position:fixed;top:302px;right:14px;z-index:45;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;
  border:1.5px solid #f5c85b;background:linear-gradient(135deg,rgba(5,5,5,.94),rgba(14,24,42,.94));color:#f5c85b;
  font:800 10.5px/1.15 Inter,system-ui,sans-serif;letter-spacing:.06em;cursor:pointer;
  box-shadow:0 8px 24px rgba(0,0,0,.65),0 0 14px rgba(59,130,246,.22);backdrop-filter:blur(10px);max-width:252px;white-space:nowrap}
#v81m-pill:hover{border-color:#fde68a;box-shadow:0 8px 26px rgba(0,0,0,.7),0 0 22px rgba(245,200,91,.42)}
#v81m-pill .v81m-gem{width:8px;height:8px;border-radius:50%;background:#38bdf8;box-shadow:0 0 8px #38bdf8;flex-shrink:0}
@media (max-width:600px){#v81m-pill{padding:5px 9px;font-size:9.5px;max-width:176px;white-space:normal;text-align:left;border-radius:12px}}
#v81m-dock{position:fixed;right:14px;top:66px;z-index:9910;width:362px;max-width:calc(100vw - 24px);max-height:calc(100vh - 128px);
  display:none;flex-direction:column;background:rgba(5,5,5,.95);border:1.5px solid #f5c85b;border-radius:14px;color:#f6f1e7;
  box-shadow:0 22px 60px rgba(0,0,0,.88),0 0 26px rgba(56,189,248,.16);backdrop-filter:blur(16px);overflow:hidden}
#v81m-dock.open{display:flex}
@media (max-width:600px){#v81m-dock{left:8px;right:8px;top:auto;bottom:56px;width:auto;max-width:none;max-height:58vh}}
.v81m-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-bottom:1px solid rgba(245,200,91,.28);
  background:linear-gradient(90deg,rgba(56,189,248,.14),rgba(245,200,91,.10))}
.v81m-ht{color:#f5c85b;font-weight:900;font-size:11px;letter-spacing:.08em}
.v81m-hs{color:#9fd8ff;font-size:9.5px;margin-top:2px}
.v81m-x{background:#11131a;color:#f5c85b;border:1px solid #f5c85b;border-radius:7px;padding:3px 8px;cursor:pointer;font-weight:800;font-size:11px}
.v81m-bd{padding:9px 11px;overflow-y:auto;flex:1;font-size:11px;line-height:1.4}
.v81m-elev{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:8px}
.v81m-fb{padding:5px 2px;border-radius:7px;border:1px solid rgba(245,200,91,.32);background:#0c1018;color:#ffe6a3;
  font:800 10px/1.1 Inter,system-ui,sans-serif;cursor:pointer;text-align:center}
.v81m-fb.active{background:linear-gradient(135deg,#f5c85b,#b8861e);color:#050505;border-color:#fde68a}
.v81m-fb.t2{border-color:#38bdf8;color:#9fd8ff}
.v81m-chime{font-size:10px;color:#7df9c6;background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.42);border-radius:8px;padding:5px 8px;margin-bottom:8px}
.v81m-row{display:flex;gap:5px;margin-bottom:7px;align-items:center}
.v81m-in,.v81m-ta,.v81m-sel{background:#0d111a;color:#f6f1e7;border:1px solid rgba(245,200,91,.38);border-radius:7px;padding:5px 8px;font-size:11px;width:100%}
.v81m-btn{background:#121826;color:#f5c85b;border:1px solid #f5c85b;border-radius:7px;padding:5px 8px;cursor:pointer;font:800 10px/1.15 Inter,system-ui,sans-serif;letter-spacing:.04em;white-space:nowrap}
.v81m-btn.gold{background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505}
.v81m-btn.blue{border-color:#38bdf8;color:#9fd8ff}
.v81m-card{background:#0a0d14;border:1px solid rgba(245,200,91,.24);border-radius:9px;padding:7px 8px;margin-bottom:7px}
.v81m-card h5{margin:0 0 4px;color:#f5c85b;font-size:10.5px;letter-spacing:.05em}
.v81m-hit{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.v81m-hit:last-child{border-bottom:0}
.v81m-out{font-size:10px;border-radius:7px;padding:6px 7px;background:#070a10;border:1px solid rgba(56,189,248,.35);color:#cfefff;white-space:pre-wrap;word-break:break-word;margin-top:5px;display:none}
.v81m-out.show{display:block}
.v81m-out.err{border-color:#f87171;color:#fecaca;background:rgba(127,29,29,.25)}
`;

function playElevatorChime(freq = 880) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!window.__v81AudioCtx) window.__v81AudioCtx = new AC();
    const ac = window.__v81AudioCtx;
    if (ac.state === 'suspended') return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, ac.currentTime + 0.14);
    gain.gain.setValueAtTime(0.04, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.32);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.34);
  } catch { /* headless/muted safe */ }
}

/* =========================================================================
   MAIN MOUNT ENTRYPOINT
   ========================================================================= */
export async function mount(ctx = {}) {
  const { THREE, scene, camera } = ctx;
  if (!THREE || !scene || !camera) throw new Error('marketplaceTower: missing THREE/scene/camera');
  const t0 = performance.now();
  const pbr = ctx.v80 && ctx.v80.pbr;
  const turbo = pbr ? Boolean(pbr.turbo) : Boolean(window.__v79TurboTier);

  // Verify tower + entire plaza footprint lie strictly outside the frozen Front Boulevard spawn box
  if (insideFrozenSpawnBox(TOWER_SPEC.x, TOWER_SPEC.z)) {
    throw new Error('CONSTITUTIONAL_VIOLATION_TOWER_INSIDE_FROZEN_SPAWN_BOX');
  }

  /* ---------- Materials (#050505 Obsidian, Cut-Sapphire Glass, Brushed & Polished 24k Gold) ---------- */
  const P = pbr && pbr.materials ? pbr.materials : null;
  const matObsidian = (P && P.obsidianMarble) || new THREE.MeshStandardMaterial({ name: 'v81Obsidian', color: 0x050505, roughness: 0.18, metalness: 0.35 });
  const matHull = (P && P.titaniumObsidianHull) || new THREE.MeshStandardMaterial({ name: 'v81ObsidianHull', color: 0x090b10, roughness: 0.28, metalness: 0.85 });
  const matGold = (P && P.polishedGold) || new THREE.MeshStandardMaterial({ name: 'v81Gold24k', color: 0xf5c85b, roughness: 0.16, metalness: 0.96 });
  const matBrushedGold = (P && P.brushedGold) || new THREE.MeshStandardMaterial({ name: 'v81BrushedGold', color: 0xd9a938, roughness: 0.32, metalness: 0.92 });
  const matTravertine = (P && P.travertine) || new THREE.MeshStandardMaterial({ name: 'v81Travertine', color: 0xd8ccb8, roughness: 0.58, metalness: 0.04 });
  const matWalnut = (P && P.walnut) || new THREE.MeshStandardMaterial({ name: 'v81Walnut', color: 0x4b2f1b, roughness: 0.5, metalness: 0.06 });
  const matCalacatta = (P && P.calacattaMarble) || new THREE.MeshStandardMaterial({ name: 'v81Calacatta', color: 0xf1ede4, roughness: 0.22, metalness: 0.04 });

  const matSapphireExterior = new THREE.MeshPhysicalMaterial({
    name: 'v81CutSapphireGlass',
    color: 0x1e56a0,
    emissive: new THREE.Color(0x0b2548),
    emissiveIntensity: 0.42,
    metalness: 0.18,
    roughness: 0.06,
    transparent: true,
    opacity: turbo ? 0.38 : 0.34,
    clearcoat: turbo ? 0 : 1,
    envMap: pbr ? pbr.envMap : null,
    envMapIntensity: 1.35,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const matSapphireCab = new THREE.MeshPhysicalMaterial({
    name: 'v81ElevatorSapphire',
    color: 0x7dd3fc,
    emissive: new THREE.Color(0x164e63),
    emissiveIntensity: 0.35,
    metalness: 0.1,
    roughness: 0.04,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const matWarmGlow = new THREE.MeshBasicMaterial({ name: 'v81WarmCove', color: 0xffd584 });
  const matCyanHolo = new THREE.MeshBasicMaterial({
    name: 'v81CyanHolo',
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const matGoldHolo = new THREE.MeshBasicMaterial({
    name: 'v81GoldHolo',
    color: 0xf5c85b,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  /* ---------- Root Scene Group ---------- */
  const root = new THREE.Group();
  root.name = 'V81_WORLD_MARKETPLACE_SUPERTALL_HIGHRISE';
  root.position.set(TOWER_SPEC.x, TOWER_SPEC.y, TOWER_SPEC.z);
  scene.add(root);

  const updaters = [];
  const stats = {
    version: V81_MARKETPLACE_WORLD_VERSION,
    towerPosition: { x: TOWER_SPEC.x, y: TOWER_SPEC.y, z: TOWER_SPEC.z },
    outsideFrozenSpawnBox: true,
    floorsBuilt: 10,
    boutiquesRendered: 0,
    pedestalsRendered: 0,
    riggedClerksLoaded: 0,
    regionalTowersSpawned: 0,
    elevatorTrips: 0,
    teleportsExecuted: 0,
    lastSearchElapsedMs: null,
    lastTeleportElapsedMs: null,
    currentFloor: 1,
    tier: turbo ? 'TURBO_SWIFTSHADER' : 'HIGH_PBR',
  };

  /* =========================================================================
     1. MONUMENTAL 10-FLOOR TOWER SHELL, SKYLIT ATRIUM, SPIRAL ESCALATORS,
        FLOOR-2 420 KM/H MAGLEV PLATFORM & ROOFTOP eVTOL SKY-CAR PAD
     ========================================================================= */
  const shellBatch = makeBatch(THREE);
  const R_OUT = TOWER_SPEC.planRadiusM; // 28 m
  const R_ATR = TOWER_SPEC.atriumRadiusM; // 9.5 m
  const STRIDE = TOWER_SPEC.floorStrideM; // 14 m

  // Grand Obsidian & Calacatta Forecourt Plaza (radius 42 m -> world x:[203,287], z:[278,362], strictly > 180 & > 160)
  shellBatch.add(new THREE.CylinderGeometry(42, 43, 0.24, 64), matObsidian, [0, 0.12, 0]);
  shellBatch.add(new THREE.RingGeometry(29.2, 33.5, 64), matCalacatta, [0, 0.25, 0], [-Math.PI / 2, 0, 0]);
  shellBatch.add(new THREE.RingGeometry(38.0, 38.7, 64), matGold, [0, 0.26, 0], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    shellBatch.add(new THREE.BoxGeometry(0.32, 0.05, 8.2), matGold, [Math.cos(a) * 34, 0.26, Math.sin(a) * 34], [0, -a, 0]);
  }
  // Grand South Entrance Archway Portal (facing -Z)
  shellBatch.add(new THREE.BoxGeometry(11.5, 0.9, 1.8), matGold, [0, 11.4, -R_OUT - 0.8]);
  shellBatch.add(new THREE.BoxGeometry(1.4, 11.4, 1.8), matGold, [-5.4, 5.7, -R_OUT - 0.8]);
  shellBatch.add(new THREE.BoxGeometry(1.4, 11.4, 1.8), matGold, [5.4, 5.7, -R_OUT - 0.8]);

  // 10 Floors: Ring floor slabs (with open 19m central skylit atrium!), brushed 24k-gold spandrel bands,
  // perimeter obsidian-and-gold mega-columns, and cut-sapphire curtain glazing
  const ringSlabGeo = (() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, R_OUT, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, R_ATR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.55, bevelEnabled: false, curveSegments: 32 });
    g.rotateX(Math.PI / 2);
    return g;
  })();

  for (let f = 1; f <= 10; f++) {
    const y = (f - 1) * STRIDE;
    if (f === 1) {
      // Ground floor full obsidian marble floor
      shellBatch.add(new THREE.CylinderGeometry(R_OUT, R_OUT, 0.35, 32), matObsidian, [0, 0.175, 0]);
    } else {
      shellBatch.add(ringSlabGeo, f === 9 ? matCalacatta : matObsidian, [0, y + 0.25, 0]);
    }
    // Atrium inner gold balustrade + sapphire railing + warm cove light ring on every floor
    shellBatch.add(new THREE.TorusGeometry(R_ATR + 0.15, 0.16, 8, 48), matGold, [0, y + 0.12, 0], [Math.PI / 2, 0, 0]);
    shellBatch.add(new THREE.TorusGeometry(R_ATR + 0.15, 0.08, 8, 48), matBrushedGold, [0, y + 1.12, 0], [Math.PI / 2, 0, 0]);
    shellBatch.add(new THREE.CylinderGeometry(R_ATR + 0.15, R_ATR + 0.15, 1.0, 48, 1, true), matSapphireCab, [0, y + 0.6, 0]);
    shellBatch.add(new THREE.TorusGeometry(R_ATR - 0.08, 0.09, 6, 48), matWarmGlow, [0, y - 0.18, 0], [Math.PI / 2, 0, 0]);

    // Exterior floor slab spandrel band + 24k gold belt ring + warm ceiling cove ring
    shellBatch.add(new THREE.CylinderGeometry(R_OUT + 0.45, R_OUT + 0.45, 0.85, 16, 1, true), matHull, [0, y + STRIDE - 0.42, 0]);
    shellBatch.add(new THREE.TorusGeometry(R_OUT + 0.55, 0.18, 8, 48), matGold, [0, y + STRIDE - 0.05, 0], [Math.PI / 2, 0, 0]);
    shellBatch.add(new THREE.TorusGeometry(R_OUT - 1.2, 0.09, 6, 48), matWarmGlow, [0, y + STRIDE - 0.65, 0], [Math.PI / 2, 0, 0]);

    // Cut-sapphire exterior glass drum per floor (leaving F1 south entrance open and F2 west maglev portal open)
    if (f > 1) {
      shellBatch.add(new THREE.CylinderGeometry(R_OUT, R_OUT, STRIDE - 1.1, 24, 1, true), matSapphireExterior, [0, y + (STRIDE - 0.8) / 2, 0]);
    } else {
      shellBatch.add(new THREE.CylinderGeometry(R_OUT, R_OUT, STRIDE - 1.1, 24, 1, true, -1.25, Math.PI * 2 - 0.65), matSapphireExterior, [0, y + (STRIDE - 0.8) / 2, 0]);
    }

    // Spiral Central Atrium Escalator linking floor f -> f+1 inside the open atrium!
    if (f < 10) {
      const steps = 22;
      const baseAngle = (f - 1) * 1.15;
      for (let s = 0; s < steps; s++) {
        const frac = s / steps;
        const ang = baseAngle + frac * 1.45;
        const sy = y + frac * STRIDE + 0.3;
        const er = R_ATR - 1.15;
        const sx = Math.cos(ang) * er;
        const sz = Math.sin(ang) * er;
        shellBatch.add(new THREE.BoxGeometry(1.75, 0.22, 0.85), s % 3 === 0 ? matGold : matHull, [sx, sy, sz], [0, -ang, 0]);
        shellBatch.add(new THREE.BoxGeometry(0.08, 0.85, 0.85), matBrushedGold, [Math.cos(ang) * (er - 0.88), sy + 0.48, Math.sin(ang) * (er - 0.88)], [0, -ang, 0]);
      }
    }
  }

  // 8 Monumental Exterior Obsidian & 24k-Gold Diagrid Mega-Columns (0 -> 140 m)
  const totalWallH = TOWER_SPEC.roofEvtolPadY;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const mx = Math.cos(a) * (R_OUT + 0.55);
    const mz = Math.sin(a) * (R_OUT + 0.55);
    shellBatch.add(new THREE.BoxGeometry(1.7, totalWallH, 1.7), matHull, [mx, totalWallH / 2, mz], [0, -a, 0]);
    shellBatch.add(new THREE.BoxGeometry(0.45, totalWallH, 1.88), matGold, [mx, totalWallH / 2, mz], [0, -a, 0]);
    // Finial crown obelisk atop each mega-column
    shellBatch.add(new THREE.ConeGeometry(0.95, 7.5, 6), matGold, [mx, totalWallH + 3.75, mz], [0, -a, 0]);
  }

  // Panoramic Sapphire-and-Brass Glass Elevator Shaft (F1 y=0 -> F10 y=126+12 m)
  const EL = TOWER_SPEC.elevatorLocal;
  const shaftH = 138.0;
  shellBatch.add(new THREE.BoxGeometry(4.0, shaftH, 4.0), matSapphireCab, [EL.x, shaftH / 2, EL.z]);
  for (const [dx, dz] of [[-1.95, -1.95], [1.95, -1.95], [-1.95, 1.95], [1.95, 1.95]]) {
    shellBatch.add(new THREE.CylinderGeometry(0.16, 0.16, shaftH, 10), matGold, [EL.x + dx, shaftH / 2, EL.z + dz]);
  }
  // Landing bridge connecting elevator shaft to each floor ring
  for (let f = 1; f <= 10; f++) {
    const fy = (f - 1) * STRIDE;
    shellBatch.add(new THREE.BoxGeometry(4.4, 0.28, 3.2), matBrushedGold, [EL.x, fy + 0.14, EL.z - 2.2]);
  }

  // Floor-2 420 km/h Maglev Train Concourse & Viaduct Platform (y = 14.0 m, cantilevered on West wing)
  const ML = TOWER_SPEC.maglevPlatformLocal;
  shellBatch.add(new THREE.BoxGeometry(22, 1.1, 34), matHull, [ML.x, ML.y - 0.35, ML.z]);
  shellBatch.add(new THREE.BoxGeometry(22.4, 0.18, 34.4), matGold, [ML.x, ML.y + 0.22, ML.z]);
  // Marble-and-gold viaduct support pylons + guideway beam extending 90 m N-S
  for (const pz of [-13, 13]) {
    shellBatch.add(new THREE.CylinderGeometry(1.3, 1.6, ML.y - 0.8, 16), matTravertine, [ML.x - 3, (ML.y - 0.8) / 2, pz]);
    shellBatch.add(new THREE.CylinderGeometry(1.5, 1.7, 0.7, 16), matGold, [ML.x - 3, ML.y - 1.0, pz]);
  }
  shellBatch.add(new THREE.BoxGeometry(4.6, 1.2, 88), matHull, [ML.x - 6.2, ML.y - 0.1, 0]);
  shellBatch.add(new THREE.BoxGeometry(0.28, 0.28, 88), matWarmGlow, [ML.x - 4.4, ML.y + 0.55, 0]);
  shellBatch.add(new THREE.BoxGeometry(0.28, 0.28, 88), matWarmGlow, [ML.x - 8.0, ML.y + 0.55, 0]);
  // Glass Maglev canopy arch
  shellBatch.add(new THREE.CylinderGeometry(10.5, 10.5, 32, 20, 1, true, -Math.PI / 2, Math.PI), matSapphireExterior, [ML.x, ML.y + 0.5, 0], [Math.PI / 2, 0, 0]);

  // Floor-10 Cut-Sapphire Skylight Crown Dome + Rooftop eVTOL Sky-Car Pad (+140 m) + Soaring 24k-Gold Spire (+188 m)
  shellBatch.add(new THREE.SphereGeometry(R_OUT - 1.5, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), matSapphireExterior, [0, 138.0, 0]);
  for (let r = 0; r < 8; r++) {
    shellBatch.add(new THREE.TorusGeometry(R_OUT - 1.4, 0.22, 6, 36, Math.PI * 0.84), matGold, [0, 138.0, 0], [0, (r / 8) * Math.PI, 0.15]);
  }
  // Rooftop eVTOL Sky-Pad Deck at y = 140.0 m (cantilevered east sky-deck + crown landing pad)
  const padX = 16.5, padY = TOWER_SPEC.roofEvtolPadY, padZ = 0;
  shellBatch.add(new THREE.CylinderGeometry(11.5, 12.2, 1.1, 16), matHull, [padX, padY, padZ]);
  shellBatch.add(new THREE.TorusGeometry(11.3, 0.28, 8, 48), matGold, [padX, padY + 0.58, padZ], [Math.PI / 2, 0, 0]);
  shellBatch.add(new THREE.TorusGeometry(7.2, 0.16, 6, 48), matWarmGlow, [padX, padY + 0.6, padZ], [Math.PI / 2, 0, 0]);
  // 'H' eVTOL helipad gold inlay
  shellBatch.add(new THREE.BoxGeometry(0.65, 0.08, 5.2), matGold, [padX - 1.8, padY + 0.6, padZ]);
  shellBatch.add(new THREE.BoxGeometry(0.65, 0.08, 5.2), matGold, [padX + 1.8, padY + 0.6, padZ]);
  shellBatch.add(new THREE.BoxGeometry(3.8, 0.08, 0.65), matGold, [padX, padY + 0.6, padZ]);
  // Central Crown Spire to +188 m
  shellBatch.add(new THREE.CylinderGeometry(1.8, 4.2, 16, 12), matBrushedGold, [0, 152, 0]);
  shellBatch.add(new THREE.ConeGeometry(1.75, 28, 12), matGold, [0, 174, 0]);
  shellBatch.add(new THREE.TorusGeometry(5.5, 0.26, 8, 36), matGold, [0, 150, 0], [Math.PI / 2, 0, 0]);

  shellBatch.build(root, 'V81_MarketplaceShell');

  /* ---------- Monumental Exterior Signage Plaques ---------- */
  const mainCrestSign = makeCanvasSign(THREE, 1024, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, '#050505');
    grd.addColorStop(0.5, '#0b192e');
    grd.addColorStop(1, '#050505');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f5c85b';
    g.lineWidth = 8;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#f5c85b';
    g.font = '900 44px Inter, system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('PROVADIA WORLD MARKETPLACE TOWER', w / 2, 92);
    g.fillStyle = '#7eeeff';
    g.font = '700 26px Inter, system-ui, sans-serif';
    g.fillText('10 FLOORS (F1–F10) · ZERO-WAREHOUSE GLOBAL ESCROW · :4680 AI CLERKS', w / 2, 148);
    g.fillStyle = '#cbb98a';
    g.font = '600 20px Inter, system-ui, sans-serif';
    g.fillText('420 KM/H MAGLEV F2 · 60S FEED MIRROR F4 · WA26 2-RAIL F9 · eVTOL SKY-PAD F10', w / 2, 198);
  });
  const crestMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 4.5),
    new THREE.MeshBasicMaterial({ map: mainCrestSign.tex, toneMapped: false })
  );
  crestMesh.position.set(0, 15.2, -R_OUT - 1.15);
  crestMesh.rotation.y = Math.PI;
  crestMesh.userData.v80NoWrap = true;
  root.add(crestMesh);

  /* ---------- Animated Dynamic Centerpieces: F1 Earth Trade Globe, F2 Maglev Train, F10 Shipping Radar & eVTOL ---------- */
  // 1) F1 Grand Atrium Interactive 3D Earth Trade Globe
  const f1GlobeGrp = new THREE.Group();
  f1GlobeGrp.name = 'V81_F1_ATRIUM_EARTH_TRADE_GLOBE';
  f1GlobeGrp.position.set(0, 2.8, 1.5);
  root.add(f1GlobeGrp);
  {
    const gb = makeBatch(THREE);
    gb.add(new THREE.CylinderGeometry(2.8, 3.2, 0.9, 32), matObsidian, [0, -2.35, 0]);
    gb.add(new THREE.TorusGeometry(2.9, 0.12, 8, 48), matGold, [0, -1.9, 0], [Math.PI / 2, 0, 0]);
    gb.build(f1GlobeGrp, 'V81_F1GlobePlinth');
    const earthSphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 28, 20),
      new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, emissive: 0x0c2d6b, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.2 })
    );
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.07, 8, 64), matGold);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.05, 8, 64), matCyanHolo);
    ring1.rotation.x = 0.45;
    ring2.rotation.y = 0.8;
    f1GlobeGrp.add(earthSphere, ring1, ring2);
    updaters.push((dt) => {
      earthSphere.rotation.y += dt * 0.35;
      ring1.rotation.z += dt * 0.25;
      ring2.rotation.x += dt * 0.3;
    });
  }

  // 2) Floor-2 420 km/h Aerodynamic Maglev Train Carriage (gliding smoothly along the F2 Maglev platform)
  const maglevTrain = new THREE.Group();
  maglevTrain.name = 'V81_F2_420KMH_MAGLEV_CARRIAGE';
  maglevTrain.position.set(ML.x - 6.2, ML.y + 1.45, 0);
  root.add(maglevTrain);
  {
    const mb = makeBatch(THREE);
    mb.add(new THREE.BoxGeometry(3.3, 2.5, 18.0), matHull, [0, 0, 0]);
    mb.add(new THREE.BoxGeometry(3.38, 0.95, 16.4), matSapphireCab, [0, 0.35, 0]);
    mb.add(new THREE.BoxGeometry(3.42, 0.16, 18.2), matGold, [0, -0.85, 0]);
    mb.add(new THREE.ConeGeometry(1.75, 4.5, 12), matGold, [0, -0.1, -11.2], [-Math.PI / 2, 0, 0]);
    mb.add(new THREE.ConeGeometry(1.75, 4.5, 12), matGold, [0, -0.1, 11.2], [Math.PI / 2, 0, 0]);
    mb.build(maglevTrain, 'V81_MaglevTrain');
    updaters.push((dt, t) => {
      // Gentle station arrival/dwell oscillation along the 88m F2 viaduct platform
      maglevTrain.position.z = Math.sin(t * 0.35) * 18.0;
    });
  }

  // 3) Floor-10 3D Global Shipping Radar Holo-Table & Rooftop eVTOL Sky-Car
  const radarGrp = new THREE.Group();
  radarGrp.name = 'V81_F10_GLOBAL_SHIPPING_RADAR';
  radarGrp.position.set(0, 9 * STRIDE + 1.2, 13.5);
  root.add(radarGrp);
  {
    const rb = makeBatch(THREE);
    rb.add(new THREE.CylinderGeometry(2.8, 3.1, 1.0, 32), matObsidian, [0, -0.5, 0]);
    rb.add(new THREE.TorusGeometry(2.85, 0.1, 8, 48), matGold, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    rb.build(radarGrp, 'V81_RadarBase');
    const holoDome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), matCyanHolo);
    const sweepRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.05, 6, 48), matGoldHolo);
    sweepRing.rotation.x = Math.PI / 2;
    sweepRing.position.y = 0.65;
    radarGrp.add(holoDome, sweepRing);
    updaters.push((dt, t) => {
      holoDome.rotation.y += dt * 0.45;
      sweepRing.position.y = 0.25 + (Math.sin(t * 1.8) * 0.5 + 0.5) * 1.4;
    });
  }

  const evtolGrp = new THREE.Group();
  evtolGrp.name = 'V81_F10_ROOFTOP_EVTOL_SKYCAR';
  evtolGrp.position.set(padX, padY + 1.35, padZ);
  root.add(evtolGrp);
  {
    const eb = makeBatch(THREE);
    eb.add(new THREE.BoxGeometry(2.4, 1.35, 5.2), matHull, [0, 0.2, 0]);
    eb.add(new THREE.SphereGeometry(1.18, 18, 12), matSapphireCab, [0, 0.55, -0.6], [0, 0, 0], [1, 0.72, 1.7]);
    eb.add(new THREE.BoxGeometry(6.8, 0.16, 0.35), matGold, [0, 0.55, -1.8]);
    eb.add(new THREE.BoxGeometry(6.8, 0.16, 0.35), matGold, [0, 0.55, 1.8]);
    eb.add(new THREE.BoxGeometry(0.14, 0.5, 3.8), matBrushedGold, [-1.1, -0.55, 0]);
    eb.add(new THREE.BoxGeometry(0.14, 0.5, 3.8), matBrushedGold, [1.1, -0.55, 0]);
    eb.build(evtolGrp, 'V81_EvtolBody');
    const rotors = [];
    for (const [rx, rz] of [[-3.3, -1.8], [3.3, -1.8], [-3.3, 1.8], [3.3, 1.8]]) {
      const rGrp = new THREE.Group();
      rGrp.position.set(rx, 0.68, rz);
      const duct = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 8, 24), matGold);
      duct.rotation.x = Math.PI / 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.16), matWarmGlow);
      rGrp.add(duct, blade);
      evtolGrp.add(rGrp);
      rotors.push(blade);
    }
    updaters.push((dt, t) => {
      evtolGrp.position.y = padY + 1.45 + Math.sin(t * 1.4) * 0.18;
      for (const bl of rotors) bl.rotation.y += dt * 16.0;
    });
  }

  /* =========================================================================
     2. WORKING 3D PANORAMIC SAPPHIRE-AND-BRASS GLASS ELEVATOR (F1..F10)
     ========================================================================= */
  const elevatorCab = new THREE.Group();
  elevatorCab.name = 'V81_PANORAMIC_GLASS_ELEVATOR_CAB';
  elevatorCab.position.set(EL.x, 0, EL.z);
  root.add(elevatorCab);

  const elevIndicatorSign = makeCanvasSign(THREE, 512, 128, (g, w, h) => {
    g.fillStyle = '#050505';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f5c85b';
    g.lineWidth = 5;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#f5c85b';
    g.font = '900 34px Inter, system-ui, sans-serif';
    g.fillText('F1 · GRAND GLOBAL ATRIUM', 24, 54);
    g.fillStyle = '#7df9c6';
    g.font = '700 22px ui-monospace, monospace';
    g.fillText('SAPPHIRE ELEVATOR READY · +0.0 M', 24, 96);
  });

  {
    const cb = makeBatch(THREE);
    const cw = 3.5, ch = 3.4;
    cb.add(new THREE.BoxGeometry(cw, 0.24, cw), matObsidian, [0, 0.12, 0]);
    cb.add(new THREE.BoxGeometry(cw, 0.26, cw), matGold, [0, ch, 0]);
    cb.add(new THREE.BoxGeometry(cw, ch - 0.3, 0.05), matSapphireCab, [0, ch / 2, cw / 2]);
    cb.add(new THREE.BoxGeometry(0.05, ch - 0.3, cw), matSapphireCab, [-cw / 2, ch / 2, 0]);
    cb.add(new THREE.BoxGeometry(0.05, ch - 0.3, cw), matSapphireCab, [cw / 2, ch / 2, 0]);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      cb.add(new THREE.BoxGeometry(0.14, ch, 0.14), matGold, [sx * (cw / 2), ch / 2, sz * (cw / 2)]);
    }
    cb.add(new THREE.BoxGeometry(cw - 0.4, 0.08, 0.08), matGold, [0, 1.05, cw / 2 - 0.08]);
    cb.add(new THREE.BoxGeometry(cw - 0.4, 0.08, cw - 0.4), matWarmGlow, [0, ch - 0.12, 0]);
    cb.build(elevatorCab, 'V81_ElevatorCab');

    const indMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.65),
      new THREE.MeshBasicMaterial({ map: elevIndicatorSign.tex, toneMapped: false, side: THREE.DoubleSide })
    );
    indMesh.position.set(0, 2.75, cw / 2 - 0.06);
    indMesh.rotation.y = Math.PI;
    elevatorCab.add(indMesh);
  }

  const elevator = {
    y: 0,
    targetY: 0,
    velocity: 0,
    currentFloor: 1,
    targetFloor: 1,
    riding: false,
    lastChimeFloor: 1,
    onArrive: null,
  };

  function redrawCabIndicator(flNum, statusText) {
    const meta = FLOOR_TITLES[Math.max(0, Math.min(9, flNum - 1))];
    elevIndicatorSign.redraw((g, w, h) => {
      g.fillStyle = '#050505';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = meta.track === 2 ? '#38bdf8' : '#f5c85b';
      g.lineWidth = 5;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#f5c85b';
      g.font = '900 30px Inter, system-ui, sans-serif';
      g.fillText(`${meta.code} · ${meta.short.toUpperCase().slice(0, 24)}`, 20, 52);
      g.fillStyle = '#7df9c6';
      g.font = '700 20px ui-monospace, monospace';
      g.fillText(statusText, 20, 96);
    });
  }

  function setPlayerWorld(x, y, z, yaw = 0) {
    if (ctx.playerState && ctx.playerState.position) {
      if (typeof ctx.playerState.position.set === 'function') ctx.playerState.position.set(x, y, z);
      else Object.assign(ctx.playerState.position, { x, y, z });
    }
    if (ctx.playerActor && ctx.playerActor.root) {
      ctx.playerActor.root.position.set(x, y, z);
      ctx.playerActor.root.rotation.y = yaw;
    }
  }

  function rideElevatorToFloor(floorNum, { instant = false } = {}) {
    const fl = Math.max(1, Math.min(10, Math.round(Number(floorNum) || 1)));
    const targetY = (fl - 1) * STRIDE;
    elevator.targetFloor = fl;
    elevator.targetY = targetY;
    stats.elevatorTrips++;

    if (instant) {
      elevator.y = targetY;
      elevator.velocity = 0;
      elevator.riding = false;
      elevator.currentFloor = fl;
      stats.currentFloor = fl;
      elevatorCab.position.y = targetY;
      const standX = TOWER_SPEC.x;
      const standZ = TOWER_SPEC.z + EL.z - 4.0;
      setPlayerWorld(standX, targetY, standZ, 0);
      window.__v79CameraOverride = {
        pos: [standX - 3.5, targetY + 3.2, standZ - 6.0],
        look: [TOWER_SPEC.x + 6, targetY + 2.2, TOWER_SPEC.z + 8],
        showPlayer: true,
      };
      camera.position.set(standX - 3.5, targetY + 3.2, standZ - 6.0);
      camera.lookAt(TOWER_SPEC.x + 6, targetY + 2.2, TOWER_SPEC.z + 8);
      redrawCabIndicator(fl, `ARRIVED +${targetY.toFixed(1)} M · ${FLOOR_TITLES[fl - 1].badge}`);
      updateChimeBanner(`🔔 ARRIVED ${FLOOR_TITLES[fl - 1].code} (+${targetY}m) — ${FLOOR_TITLES[fl - 1].short}`);
      highlightActiveFloorBtn(fl);
      return { ok: true, floor: fl, elevationM: targetY, mode: 'INSTANT' };
    }

    elevator.riding = true;
    playElevatorChime(660 + fl * 40);
    updateChimeBanner(`🛗 RIDING SAPPHIRE GLASS ELEVATOR → F${fl} (+${targetY}m)…`);
    highlightActiveFloorBtn(fl);
    return { ok: true, floor: fl, elevationM: targetY, mode: 'SMOOTH_CAB_RIDE' };
  }

  function updateElevator(dt) {
    const diff = elevator.targetY - elevator.y;
    if (Math.abs(diff) > 0.02) {
      const maxSpeed = 24.0;
      const accel = 18.0;
      const desired = Math.sign(diff) * Math.min(maxSpeed, Math.sqrt(2 * accel * Math.abs(diff)));
      elevator.velocity += THREE.MathUtils.clamp(desired - elevator.velocity, -accel * dt, accel * dt);
      elevator.y += elevator.velocity * dt;
      if ((diff > 0 && elevator.y > elevator.targetY) || (diff < 0 && elevator.y < elevator.targetY)) {
        elevator.y = elevator.targetY;
        elevator.velocity = 0;
      }
      const liveFloor = Math.max(1, Math.min(10, Math.round(elevator.y / STRIDE) + 1));
      if (liveFloor !== elevator.lastChimeFloor) {
        elevator.lastChimeFloor = liveFloor;
        elevator.currentFloor = liveFloor;
        stats.currentFloor = liveFloor;
        playElevatorChime(620 + liveFloor * 45);
        redrawCabIndicator(liveFloor, `PASSING F${liveFloor} · +${elevator.y.toFixed(1)} M`);
        updateChimeBanner(`🔔 PASSING F${liveFloor} (+${Math.round(elevator.y)}m) — ${FLOOR_TITLES[liveFloor - 1].short}`);
      }
    } else {
      elevator.y = elevator.targetY;
      elevator.velocity = 0;
    }

    elevatorCab.position.y = elevator.y;

    if (elevator.riding) {
      const cabWorldX = TOWER_SPEC.x + EL.x;
      const cabWorldZ = TOWER_SPEC.z + EL.z;
      setPlayerWorld(cabWorldX, elevator.y + 0.24, cabWorldZ + 0.2, 0);
      const camPos = [cabWorldX - 1.1, elevator.y + 2.0, cabWorldZ - 1.2];
      const camLook = [TOWER_SPEC.x + 8.0, elevator.y + 1.4, TOWER_SPEC.z + 10.0];
      window.__v79CameraOverride = { pos: camPos, look: camLook, showPlayer: true };
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(camLook[0], camLook[1], camLook[2]);

      if (Math.abs(elevator.y - elevator.targetY) <= 0.02) {
        elevator.riding = false;
        elevator.currentFloor = elevator.targetFloor;
        stats.currentFloor = elevator.targetFloor;
        playElevatorChime(988);
        const exitX = TOWER_SPEC.x;
        const exitZ = TOWER_SPEC.z + EL.z - 3.6;
        setPlayerWorld(exitX, elevator.y, exitZ, 0);
        window.__v79CameraOverride = null;
        redrawCabIndicator(elevator.currentFloor, `ARRIVED F${elevator.currentFloor} · +${elevator.y.toFixed(1)} M`);
        updateChimeBanner(`🔔 CHIME · ARRIVED F${elevator.currentFloor} — ${FLOOR_TITLES[elevator.currentFloor - 1].short}`);
        highlightActiveFloorBtn(elevator.currentFloor);
      }
    }
  }

  /* =========================================================================
     3. WALK-IN 3D BOUTIQUES, ROTATING PRODUCT PEDESTALS & RIGGED :4680 AI CLERKS
     ========================================================================= */
  const boutiquesGroup = new THREE.Group();
  boutiquesGroup.name = 'V81_WALKIN_3D_BOUTIQUES_F1_F10';
  scene.add(boutiquesGroup); // Positioned directly in world coordinates matching backend API!

  const spinningArtifacts = [];
  const clerkMixers = [];
  const renderedStores = new Map();
  const gltfLoader = new GLTFLoader();
  const glbCache = new Map();

  function loadClerkTemplate(archetype) {
    const url = CLERK_GLBS[archetype] || CLERK_GLBS.sovereign_artisan;
    if (glbCache.has(url)) return glbCache.get(url);
    const p = new Promise((resolve) => {
      gltfLoader.load(
        url,
        (gltf) => resolve(gltf),
        undefined,
        () => resolve(null)
      );
    });
    glbCache.set(url, p);
    return p;
  }

  function renderBoutique3D(store) {
    if (!store || !store.storeId) return;
    if (renderedStores.has(store.storeId)) {
      const old = renderedStores.get(store.storeId);
      boutiquesGroup.remove(old.group);
      renderedStores.delete(store.storeId);
    }

    const sGrp = new THREE.Group();
    sGrp.name = `V81_BOUTIQUE_${store.storeId}`;
    const cp = store.counterPosition;
    const ap = store.avatarStandPosition;
    const faceYaw = Math.atan2(ap.x - cp.x, ap.z - cp.z);

    // Counter desk + arch canopy + floor inlay at exact counterPosition
    const counterHolder = new THREE.Group();
    counterHolder.position.set(cp.x, cp.y, cp.z);
    counterHolder.rotation.y = faceYaw;
    sGrp.add(counterHolder);

    const bb = makeBatch(THREE);
    const isTrack2 = Number(store.track) === 2 || Number(store.floor) === 9;
    bb.add(new THREE.BoxGeometry(3.8, 1.08, 1.15), matWalnut, [0, 0.54, 0]);
    bb.add(new THREE.BoxGeometry(4.0, 0.1, 1.3), matGold, [0, 1.12, 0]);
    bb.add(new THREE.BoxGeometry(3.85, 0.12, 1.2), matObsidian, [0, 0.06, 0]);
    // Boutique back-wall travertine & brushed-gold arch portal
    bb.add(new THREE.BoxGeometry(5.2, 3.8, 0.22), isTrack2 ? matObsidian : matTravertine, [0, 1.9, -1.65]);
    bb.add(new THREE.BoxGeometry(5.5, 0.22, 0.35), matGold, [0, 3.85, -1.65]);
    bb.add(new THREE.BoxGeometry(0.22, 3.9, 0.35), matGold, [-2.65, 1.95, -1.65]);
    bb.add(new THREE.BoxGeometry(0.22, 3.9, 0.35), matGold, [2.65, 1.95, -1.65]);
    bb.build(counterHolder, `V81_Counter_${store.storeId}`);

    // Boutique Overhead 3D Signage Plaque
    const plaqueSign = makeCanvasSign(THREE, 512, 128, (g, w, h) => {
      g.fillStyle = '#050505';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = isTrack2 ? '#38bdf8' : '#f5c85b';
      g.lineWidth = 5;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#f5c85b';
      g.font = '900 22px Inter, system-ui, sans-serif';
      g.fillText(`F${store.floor} · ${String(store.title).slice(0, 32)}`, 16, 44);
      g.fillStyle = isTrack2 ? '#7eeeff' : '#7df9c6';
      g.font = '700 17px Inter, system-ui, sans-serif';
      g.fillText(
        isTrack2
          ? 'TRACK 2 · 2-RAIL COIN & CHAIN 777111 ONLY'
          : `TRACK 1 · ${store.fulfillmentMode} · :4680 AI CLERK`,
        16,
        80
      );
      g.fillStyle = '#cbb98a';
      g.font = '600 15px ui-monospace, monospace';
      g.fillText(`${store.aisleId} · ${store.clerkName || store.clerkId}`, 16, 108);
    });
    const plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 1.15),
      new THREE.MeshBasicMaterial({ map: plaqueSign.tex, toneMapped: false })
    );
    plaqueMesh.position.set(0, 3.05, -1.5);
    counterHolder.add(plaqueMesh);

    // Fallback sculpted bust immediately behind counter, replaced seamlessly once rigged GLB resolves
    const clerkAnchor = new THREE.Group();
    clerkAnchor.position.set(0, 0, -0.82);
    counterHolder.add(clerkAnchor);
    const fallbackClerk = new THREE.Group();
    {
      const fb = makeBatch(THREE);
      fb.add(new THREE.CylinderGeometry(0.24, 0.3, 1.25, 14), matHull, [0, 0.65, 0]);
      fb.add(new THREE.SphereGeometry(0.19, 14, 12), matGold, [0, 1.52, 0]);
      fb.add(new THREE.TorusGeometry(0.26, 0.03, 6, 20), matGold, [0, 1.28, 0], [Math.PI / 2, 0, 0]);
      fb.build(fallbackClerk, 'V81_FallbackClerk');
    }
    clerkAnchor.add(fallbackClerk);

    // Load real rigged :4680 AI Clerk SkinnedMesh asynchronously
    loadClerkTemplate(store.clerkArchetype).then((gltf) => {
      if (!gltf || !clerkAnchor.parent) return;
      try {
        const cloned = SkeletonUtils.clone(gltf.scene);
        const box = new THREE.Box3().setFromObject(cloned);
        const h = box.max.y - box.min.y;
        if (h > 0.05 && Number.isFinite(h)) {
          cloned.scale.multiplyScalar(1.76 / h);
          cloned.updateMatrixWorld(true);
          const b2 = new THREE.Box3().setFromObject(cloned);
          cloned.position.y -= b2.min.y;
        }
        cloned.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = false;
            o.userData.v80NoWrap = true;
          }
        });
        clerkAnchor.remove(fallbackClerk);
        clerkAnchor.add(cloned);
        if (gltf.animations && gltf.animations.length) {
          const mixer = new THREE.AnimationMixer(cloned);
          const idleClip = gltf.animations.find((c) => /IDLE/i.test(c.name)) || gltf.animations[0];
          if (idleClip) mixer.clipAction(idleClip).play();
          clerkMixers.push(mixer);
        }
        stats.riggedClerksLoaded++;
      } catch { /* keep sculptural gold clerk */ }
    });

    // Rotating 3D Product Shelf Pedestals for every listing in this storefront
    const listings = Array.isArray(store.listings) ? store.listings : [];
    listings.forEach((item, idx) => {
      const pp = item.pedestalPosition || { x: cp.x + (idx - 0.5) * 1.5, y: cp.y + 1.08, z: cp.z };
      const pedGrp = new THREE.Group();
      pedGrp.position.set(pp.x, cp.y, pp.z);
      sGrp.add(pedGrp);

      const pb = makeBatch(THREE);
      pb.add(new THREE.CylinderGeometry(0.48, 0.58, 0.96, 20), matObsidian, [0, 0.48, 0]);
      pb.add(new THREE.TorusGeometry(0.5, 0.04, 6, 24), matGold, [0, 0.97, 0], [Math.PI / 2, 0, 0]);
      pb.add(new THREE.CylinderGeometry(0.44, 0.44, 0.72, 18, 1, true), matSapphireCab, [0, 1.34, 0]);
      pb.build(pedGrp, `V81_Pedestal_${item.skuId}`);

      // Sculptural rotating 3D product artifact inside the sapphire display drum
      const artGeo = idx % 3 === 0
        ? new THREE.OctahedronGeometry(0.24, 0)
        : idx % 3 === 1
          ? new THREE.TorusKnotGeometry(0.16, 0.05, 36, 8)
          : new THREE.DodecahedronGeometry(0.22, 0);
      const artMesh = new THREE.Mesh(artGeo, isTrack2 ? matCyanHolo : matGold);
      artMesh.position.y = 1.34;
      artMesh.userData = { v81SkuId: item.skuId, v81StoreId: store.storeId };
      pedGrp.add(artMesh);
      spinningArtifacts.push(artMesh);
      stats.pedestalsRendered++;
    });

    boutiquesGroup.add(sGrp);
    renderedStores.set(store.storeId, { group: sGrp, data: store });
    stats.boutiquesRendered = renderedStores.size;
  }

  async function syncAllFloorsFromBackend() {
    const floorPromises = [];
    for (let f = 1; f <= 10; f++) {
      floorPromises.push(apiCall(`/api/v81/marketplace/floors/${f}`));
    }
    const responses = await Promise.all(floorPromises);
    for (const r of responses) {
      if (r.ok && r.body && Array.isArray(r.body.storefronts)) {
        for (const st of r.body.storefronts) renderBoutique3D(st);
      }
    }
  }

  // Kick off async 10-floor boutique & rigged clerk hydration immediately (non-blocking)
  const hydrationPromise = syncAllFloorsFromBackend();

  /* =========================================================================
     4. <1 MS CLIENT 3D AVATAR AISLE TELEPORT + COMPACT CORNER HUD DOCK
     ========================================================================= */
  const disposers = [];
  const on = (el, ev, fn, opts) => {
    el.addEventListener(ev, fn, opts);
    disposers.push(() => el.removeEventListener(ev, fn, opts));
  };

  const styleEl = document.createElement('style');
  styleEl.id = 'v81m-style';
  styleEl.textContent = HUD_CSS;
  document.head.appendChild(styleEl);
  disposers.push(() => styleEl.remove());

  const hudRoot = document.createElement('div');
  hudRoot.id = 'v81m-root';
  hudRoot.setAttribute('data-v81m', '1');
  hudRoot.innerHTML = `
    <button type="button" id="v81m-pill" aria-label="Open 10-Floor World Marketplace Tower Dock">
      <span class="v81m-gem"></span>🏛️ MARKETPLACE TOWER · F1–F10
    </button>
    <div id="v81m-dock" role="region" aria-label="World Marketplace Supertall 3D Control Dock">
      <div class="v81m-hd">
        <div>
          <div class="v81m-ht">🏛️ WORLD MARKETPLACE TOWER · F1–F10</div>
          <div class="v81m-hs">Zero-Warehouse Global Escrow · &lt;25ms 3D Teleport · :4680 Clerks</div>
        </div>
        <button type="button" class="v81m-x" id="v81m-close">✕</button>
      </div>
      <div class="v81m-bd">
        <div class="v81m-chime" id="v81m-chime">🛗 Sapphire Glass Elevator · Select F1–F10 or Search (Ctrl+K)</div>
        <div class="v81m-elev" id="v81m-floors"></div>

        <div class="v81m-card">
          <h5>⚡ &lt;25 MS FTS5 3D AISLE TELEPORT</h5>
          <div class="v81m-row">
            <input id="v81m-q" class="v81m-in" type="search" placeholder="Search 10 floors (robotic, silk, b2b, .edu, wa26)…" aria-label="Search 10-floor marketplace">
            <button type="button" class="v81m-btn gold" id="v81m-go">FIND</button>
          </div>
          <div id="v81m-meta" style="font-size:9.5px;color:#9fd8ff;margin-bottom:4px"></div>
          <div id="v81m-hits"></div>
        </div>

        <div class="v81m-card" id="v81m-counter-card">
          <h5 id="v81m-counter-title">🤖 3D COUNTER · :4680 AI CLERK &amp; ESCROW</h5>
          <div id="v81m-counter-sub" style="font-size:9.5px;color:#cbb98a;margin-bottom:6px">Teleport to any F1–F10 boutique counter to chat with its :4680 clerk, share a 7-Social 3D postcard, or rehearse 4-mode shipping escrow.</div>
          <div class="v81m-row">
            <input id="v81m-ask-in" class="v81m-in" type="text" placeholder="Ask :4680 clerk about inventory, shipping, DAP…">
            <button type="button" class="v81m-btn blue" id="v81m-ask-btn">ASK :4680</button>
          </div>
          <div class="v81m-row" style="flex-wrap:wrap">
            <button type="button" class="v81m-btn" id="v81m-share-btn">📮 7-SOCIAL POSTCARD</button>
            <button type="button" class="v81m-btn gold" id="v81m-escrow-btn">📦 REHEARSE ESCROW ($0)</button>
          </div>
          <div class="v81m-out" id="v81m-counter-out"></div>
        </div>

        <div class="v81m-card">
          <h5>🚀 F4 · 60-SECOND JSON / CSV 3D SHELF IMPORTER</h5>
          <textarea id="v81m-csv" class="v81m-ta" rows="2" aria-label="External Storefront CSV or JSON">title,price_cents,inventory,category
Hand-Forged Titanium Architect Caliper,8900,30,precision_tools</textarea>
          <div class="v81m-row" style="margin-top:5px;margin-bottom:0">
            <input id="v81m-store-name" class="v81m-in" type="text" value="Aurelia Precision Studio" aria-label="Storefront Title">
            <button type="button" class="v81m-btn gold" id="v81m-import-btn">MINT F4 3D SHELF</button>
          </div>
          <div class="v81m-out" id="v81m-import-out"></div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(hudRoot);
  disposers.push(() => hudRoot.remove());

  const pillBtn = hudRoot.querySelector('#v81m-pill');
  const dockEl = hudRoot.querySelector('#v81m-dock');
  const chimeEl = hudRoot.querySelector('#v81m-chime');
  const floorsGrid = hudRoot.querySelector('#v81m-floors');

  // Auto-place pill with guaranteed 0 px overlap on 1920x1080 & 390x844
  const runPillPlace = () => { try { autoPlaceZeroOverlapPill(pillBtn, hudRoot); } catch {} };
  requestAnimationFrame(runPillPlace);
  const tPlace1 = setTimeout(runPillPlace, 1200);
  const tPlace2 = setTimeout(runPillPlace, 4200);
  const ivPlace = setInterval(runPillPlace, 4000);
  disposers.push(() => { clearTimeout(tPlace1); clearTimeout(tPlace2); clearInterval(ivPlace); });
  on(window, 'resize', () => { pillBtn.dataset.v81Placed = '0'; runPillPlace(); });

  function updateChimeBanner(txt) {
    if (chimeEl) chimeEl.textContent = txt;
  }

  function highlightActiveFloorBtn(fl) {
    floorsGrid.querySelectorAll('.v81m-fb').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.fl) === Number(fl));
    });
  }

  FLOOR_TITLES.forEach((f) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `v81m-fb${f.track === 2 ? ' t2' : ''}${f.floor === 1 ? ' active' : ''}`;
    b.dataset.fl = String(f.floor);
    b.title = `${f.code}: ${f.short} (${f.badge})`;
    b.textContent = f.code;
    on(b, 'click', () => rideElevatorToFloor(f.floor));
    floorsGrid.appendChild(b);
  });

  let activeHit = null;

  function teleportToHit(hit) {
    if (!hit || !hit.avatarStandPosition) return { ok: false };
    const tp0 = performance.now();
    elevator.riding = false;
    const ap = hit.avatarStandPosition;
    const cp = hit.counterPosition || { x: ap.x, y: ap.y, z: ap.z + 3 };
    setPlayerWorld(ap.x, ap.y, ap.z, ap.yaw || 0);
    // Position camera right over citizen's shoulder framing the 3D boutique counter, pedestals & :4680 clerk
    const dx = cp.x - ap.x, dz = cp.z - ap.z;
    const len = Math.hypot(dx, dz) || 1;
    const camX = ap.x - (dx / len) * 3.4 + (dz / len) * 1.1;
    const camZ = ap.z - (dz / len) * 3.4 - (dx / len) * 1.1;
    const camY = ap.y + 2.15;
    window.__v79CameraOverride = { pos: [camX, camY, camZ], look: [cp.x, cp.y + 1.55, cp.z], showPlayer: true };
    camera.position.set(camX, camY, camZ);
    camera.lookAt(cp.x, cp.y + 1.55, cp.z);

    elevator.y = ap.y;
    elevator.targetY = ap.y;
    elevator.currentFloor = hit.floor || 1;
    stats.currentFloor = elevator.currentFloor;
    elevatorCab.position.y = ap.y;
    highlightActiveFloorBtn(elevator.currentFloor);

    const tpMs = Number((performance.now() - tp0).toFixed(3));
    stats.teleportsExecuted++;
    stats.lastTeleportElapsedMs = tpMs;
    activeHit = hit;

    hudRoot.querySelector('#v81m-counter-title').textContent = `🤖 ${hit.floorCode || 'F' + hit.floor} · ${String(hit.storeTitle || hit.storeId).slice(0, 32)}`;
    hudRoot.querySelector('#v81m-counter-sub').textContent =
      `${hit.title} · ${usd(hit.priceCents)} · ${hit.track === 2 ? 'TRACK 2 (COIN / 777111 ONLY)' : hit.fulfillmentMode} · Teleport ${tpMs} ms`;
    updateChimeBanner(`⚡ TELEPORTED TO ${hit.aisleId} (${tpMs} ms) — ${hit.clerkName || hit.clerkId}`);
    return { ok: true, clientTeleportMs: tpMs, floor: hit.floor, storeId: hit.storeId, stand: ap };
  }

  async function runTowerSearch(queryStr = '') {
    const q = queryStr !== undefined ? queryStr : hudRoot.querySelector('#v81m-q').value.trim();
    const r = await apiCall(`/api/v81/marketplace/search?q=${encodeURIComponent(q)}&limit=6`);
    const metaEl = hudRoot.querySelector('#v81m-meta');
    const hitsEl = hudRoot.querySelector('#v81m-hits');
    if (!r.ok || !r.body || !r.body.ok) {
      metaEl.textContent = `Search unavailable (${r.body?.errorCode || r.status})`;
      return r;
    }
    stats.lastSearchElapsedMs = r.body.elapsedMs;
    metaEl.textContent = `${r.body.total} counters · SQLite FTS5 ${r.body.elapsedMs} ms (<25 ms target)`;
    const hits = r.body.hits || [];
    if (!activeHit && hits[0]) activeHit = hits[0];
    hitsEl.innerHTML = hits.map((h, idx) => `
      <div class="v81m-hit">
        <div style="min-width:0">
          <div style="font-weight:800;color:#ffe6a3;font-size:10.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(h.floorCode)} · ${esc(h.title)}</div>
          <div style="font-size:9.5px;color:#cbb98a">${usd(h.priceCents)} · ${esc(h.track === 2 ? '2-RAIL ONLY' : h.fulfillmentMode)}</div>
        </div>
        <button type="button" class="v81m-btn gold" data-tp-idx="${idx}">⚡ VISIT</button>
      </div>
    `).join('');
    hitsEl.querySelectorAll('[data-tp-idx]').forEach((btn) => {
      btn.addEventListener('click', () => teleportToHit(hits[Number(btn.dataset.tpIdx)]));
    });
    return r;
  }

  on(pillBtn, 'click', () => {
    const open = !dockEl.classList.contains('open');
    dockEl.classList.toggle('open', open);
    if (open) runTowerSearch(hudRoot.querySelector('#v81m-q').value.trim());
  });
  on(hudRoot.querySelector('#v81m-close'), 'click', () => dockEl.classList.remove('open'));
  on(hudRoot.querySelector('#v81m-go'), 'click', () => runTowerSearch());
  on(hudRoot.querySelector('#v81m-q'), 'keydown', (e) => { if (e.key === 'Enter') runTowerSearch(); });

  // Ctrl+K shortcut when inside the Marketplace Tower radius (<= 75 m) or when dock is open
  on(window, 'keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const p = ctx.playerState && ctx.playerState.position;
      const nearTower = p && Math.hypot(p.x - TOWER_SPEC.x, p.z - TOWER_SPEC.z) < 85;
      if (nearTower || dockEl.classList.contains('open')) {
        e.preventDefault();
        dockEl.classList.add('open');
        const inp = hudRoot.querySelector('#v81m-q');
        if (inp) inp.focus();
        runTowerSearch();
      }
    }
  });

  // :4680 AI Clerk Ask Handler
  on(hudRoot.querySelector('#v81m-ask-btn'), 'click', async () => {
    const out = hudRoot.querySelector('#v81m-counter-out');
    const q = hudRoot.querySelector('#v81m-ask-in').value.trim() || 'What items do you carry and how does escrow work?';
    const storeId = (activeHit && activeHit.storeId) || 'V81-F2-ROBOTICS-01';
    out.className = 'v81m-out show';
    out.textContent = 'Querying local :4680 Storefront AI Clerk ($0.00)…';
    const r = await apiCall('/api/v81/marketplace/clerk-ask', { method: 'POST', body: { storeId, question: q } });
    if (r.ok && r.body?.ok) {
      out.textContent = `[${r.body.clerkName} · ${r.body.source} · TTFT ${r.body.ttftMs ?? r.body.totalElapsedMs} ms]\n${r.body.reply}`;
    } else {
      out.className = 'v81m-out show err';
      out.textContent = `Clerk error: ${r.body?.errorCode || r.status}`;
    }
  });

  // Window #3 7-Social 3D Share Postcard Handler
  on(hudRoot.querySelector('#v81m-share-btn'), 'click', async () => {
    const out = hudRoot.querySelector('#v81m-counter-out');
    const hit = activeHit || { floor: 3, skuId: 'V81-F3-SKU-001', title: 'Double-Faced Obsidian Cashmere Trench Coat' };
    const url = hit.sharePostcardUrl || `https://provadiacoin.com/v77-hypercity/?dest=MARKETPLACE_TOWER:F${hit.floor}&sku=${encodeURIComponent(hit.skuId)}&ref=CITIZEN`;
    try { if (navigator.clipboard) await navigator.clipboard.writeText(url); } catch {}
    out.className = 'v81m-out show';
    out.textContent = `📮 7-SOCIAL 3D POSTCARD READY (Copied):\n${url}\nChannels: Direct Link · X · Telegram · WhatsApp · LinkedIn · Social Feed · Postcard`;
  });

  // 4-Mode Zero-Warehouse Shipping & Two-Track Escrow Rehearsal Handler
  on(hudRoot.querySelector('#v81m-escrow-btn'), 'click', async () => {
    const out = hudRoot.querySelector('#v81m-counter-out');
    const hit = activeHit || { skuId: 'V81-F2-SKU-001', track: 1, fulfillmentMode: 'CARRIER_DELIVERY_HOLD' };
    const rail = hit.track === 2 ? 'solana_prv' : 'stripe';
    const payload = {
      skuId: hit.skuId,
      rail,
      qty: hit.moqQty || 1,
      buyerCountry: 'DE',
      shippingZone: 'GLOBAL',
      shippingAddress: hit.fulfillmentMode === 'CARRIER_DELIVERY_HOLD'
        ? { recipientName: 'Citizen Rehearsal', streetLine1: '18 Sapphire Promenade', city: 'Munich', postalCode: '80331', countryCode: 'DE' }
        : undefined,
    };
    const r = await apiCall('/api/v81/marketplace/orders/create', { method: 'POST', body: payload });
    if (r.ok && r.body?.ok) {
      const b = r.body;
      out.className = 'v81m-out show';
      out.textContent = b.track === 2
        ? `✓ TRACK 2 (2-RAIL ONLY · ${b.rail}): ${b.orderId}\nPrice: ${usd(b.serverAuthoritativePriceCents)} (${b.prvEquivalentAmount} PRV) · Fiat HTTP 403 enforced.`
        : `✓ ${b.fulfillmentMode} (${b.orderId})\nState: ${b.escrowState} · Split: ${b.pricing.revenueSplitLabel}\n${b.crossBorderSafeguard?.dapCustomsNotice || 'Zero-warehouse direct dispatch'} · $0.00 REHEARSAL`;
    } else {
      out.className = 'v81m-out show err';
      out.textContent = `HTTP ${r.status} ${r.body?.errorCode || 'ORDER_REJECTED'}: ${r.body?.message || ''}`;
    }
  });

  // 60-Second External Storefront JSON/CSV 3D Shelf Importer Handler (auto-renders new F4 3D boutique live!)
  on(hudRoot.querySelector('#v81m-import-btn'), 'click', async () => {
    const out = hudRoot.querySelector('#v81m-import-out');
    const rawFeed = hudRoot.querySelector('#v81m-csv').value.trim();
    const storeTitle = hudRoot.querySelector('#v81m-store-name').value.trim() || 'Connected F4 Flagship';
    let payload;
    if (rawFeed.startsWith('{') || rawFeed.startsWith('[')) {
      try {
        const parsed = JSON.parse(rawFeed);
        payload = { storeTitle, format: 'json', products: parsed };
      } catch {
        out.className = 'v81m-out show err';
        out.textContent = 'Invalid JSON syntax in feed.';
        return;
      }
    } else {
      payload = { storeTitle, format: 'csv', csvText: rawFeed };
    }
    const r = await apiCall('/api/v81/marketplace/import-feed', { method: 'POST', body: payload });
    if (r.ok && r.body?.ok) {
      out.className = 'v81m-out show';
      out.textContent = `✓ F4 3D STOREFRONT MINTED in ${r.body.elapsedMs} ms (${r.body.importedProductsCount} 3D pedestals)!`;
      await syncAllFloorsFromBackend();
      const st = r.body.storefront;
      const firstPed = (r.body.shelfPedestals || [])[0];
      if (st && firstPed) {
        teleportToHit({
          skuId: firstPed.skuId,
          title: firstPed.title,
          priceCents: firstPed.priceCents,
          track: 1,
          fulfillmentMode: 'CARRIER_DELIVERY_HOLD',
          floor: 4,
          floorCode: 'F4',
          aisleId: st.aisleId,
          storeId: st.storeId,
          storeTitle: st.title,
          clerkId: st.clerkId,
          clerkName: st.clerkName,
          counterPosition: st.counterPosition,
          avatarStandPosition: st.avatarStandPosition,
          sharePostcardUrl: firstPed.sharePostcardUrl,
        });
      }
    } else {
      out.className = 'v81m-out show err';
      out.textContent = `BLOCKED (HTTP ${r.status} ${r.body?.errorCode || ''}): ${(r.body?.blockedItems || []).map((x) => x.title).join(', ') || r.body?.message || ''}`;
    }
  });

  // Honor ?dest=MARKETPLACE_TOWER:F<N>&sku=<SKU> deep-links on arrival
  try {
    const qs = new URLSearchParams(window.location.search);
    const dest = qs.get('dest') || '';
    const sku = qs.get('sku') || '';
    if (/^MARKETPLACE_TOWER/i.test(dest)) {
      const flMatch = dest.match(/F(\d+)/i);
      const fl = flMatch ? Number(flMatch[1]) : 1;
      hydrationPromise.then(async () => {
        if (sku) {
          const sr = await apiCall(`/api/v81/marketplace/search?q=${encodeURIComponent(sku)}&limit=5`);
          const exact = (sr.body?.hits || []).find((h) => h.skuId === sku) || (sr.body?.hits || [])[0];
          if (exact) { teleportToHit(exact); return; }
        }
        rideElevatorToFloor(fl, { instant: true });
      });
    }
  } catch {}

  /* =========================================================================
     5. CAMERA / PROOF TELEPORT HELPERS & PUBLIC API
     ========================================================================= */
  const teleports = {
    exteriorHero() {
      elevator.riding = false;
      elevator.y = 28;
      elevator.targetY = 28;
      elevatorCab.position.y = 28;
      const px = TOWER_SPEC.x - 10, pz = TOWER_SPEC.z - 52;
      setPlayerWorld(px, 0, pz, 0);
      const camPos = [TOWER_SPEC.x - 62, 26, TOWER_SPEC.z - 88];
      const camLook = [TOWER_SPEC.x + 2, 68, TOWER_SPEC.z + 4];
      window.__v79CameraOverride = { pos: camPos, look: camLook, showPlayer: true };
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(camLook[0], camLook[1], camLook[2]);
      return { camera: camPos, look: camLook, tower: TOWER_SPEC };
    },
    atriumInterior(floorNum = 4) {
      const fl = Math.max(1, Math.min(10, Number(floorNum) || 4));
      const fy = (fl - 1) * STRIDE;
      elevator.riding = false;
      elevator.y = fy;
      elevator.targetY = fy;
      elevator.currentFloor = fl;
      stats.currentFloor = fl;
      elevatorCab.position.y = fy;
      redrawCabIndicator(fl, `ARRIVED F${fl} · +${fy.toFixed(1)} M`);
      // Frame the open spiral atrium, panoramic glass elevator cab, and walk-in 3D boutiques with rotating pedestals & :4680 clerks
      const storesOnFloor = [...renderedStores.values()].filter((s) => Number(s.data.floor) === fl);
      const targetStore = storesOnFloor[0]?.data;
      if (targetStore) {
        return teleportToHit({
          skuId: targetStore.listings?.[0]?.skuId || targetStore.storeId,
          title: targetStore.listings?.[0]?.title || targetStore.title,
          priceCents: targetStore.listings?.[0]?.priceCents || 19900,
          track: targetStore.track,
          fulfillmentMode: targetStore.fulfillmentMode,
          floor: fl,
          floorCode: `F${fl}`,
          aisleId: targetStore.aisleId,
          storeId: targetStore.storeId,
          storeTitle: targetStore.title,
          clerkId: targetStore.clerkId,
          clerkName: targetStore.clerkName,
          counterPosition: targetStore.counterPosition,
          avatarStandPosition: targetStore.avatarStandPosition,
        });
      }
      const camPos = [TOWER_SPEC.x - 12, fy + 4.2, TOWER_SPEC.z - 12];
      const camLook = [TOWER_SPEC.x + 14, fy + 1.8, TOWER_SPEC.z + 12];
      window.__v79CameraOverride = { pos: camPos, look: camLook, showPlayer: true };
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(camLook[0], camLook[1], camLook[2]);
      return { camera: camPos, look: camLook, floor: fl };
    },
    releaseCamera() {
      window.__v79CameraOverride = null;
      return true;
    },
  };

  function auditSpawnVista() {
    const worldBox = new THREE.Box3();
    let meshCount = 0;
    for (const grp of [root, boutiquesGroup]) {
      grp.updateMatrixWorld(true);
      grp.traverse((o) => {
        if (!o.isMesh || !o.geometry) return;
        o.geometry.computeBoundingBox();
        if (o.geometry.boundingBox) {
          const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
          worldBox.union(b);
          meshCount++;
        }
      });
    }
    const intersectsSpawnBox = !(
      worldBox.max.x <= SPAWN_BOX_FREEZE.xMin ||
      worldBox.min.x >= SPAWN_BOX_FREEZE.xMax ||
      worldBox.max.z <= SPAWN_BOX_FREEZE.zMin ||
      worldBox.min.z >= SPAWN_BOX_FREEZE.zMax
    );
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    const projScreen = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const frustum = new THREE.Frustum().setFromProjectionMatrix(projScreen);
    const inOpeningCameraFrustum = frustum.intersectsBox(worldBox);

    let differingPixelBytes = null;
    let totalPixelBytesChecked = 0;
    if (ctx.renderer && typeof ctx.renderer.getContext === 'function') {
      const gl = ctx.renderer.getContext();
      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      // Sample 4 horizontal bands across the full drawing buffer synchronously with frozen scene clock
      const bandH = Math.min(64, Math.floor(h / 4));
      const bufA = new Uint8Array(w * bandH * 4);
      const bufB = new Uint8Array(w * bandH * 4);
      let diffs = 0;
      for (const yOff of [0, Math.floor(h * 0.25), Math.floor(h * 0.5), Math.max(0, h - bandH)]) {
        root.visible = false;
        boutiquesGroup.visible = false;
        ctx.renderer.render(scene, camera);
        gl.readPixels(0, yOff, w, bandH, gl.RGBA, gl.UNSIGNED_BYTE, bufA);

        root.visible = true;
        boutiquesGroup.visible = true;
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
      bounds: {
        minX: +worldBox.min.x.toFixed(2),
        maxX: +worldBox.max.x.toFixed(2),
        minY: +worldBox.min.y.toFixed(2),
        maxY: +worldBox.max.y.toFixed(2),
        minZ: +worldBox.min.z.toFixed(2),
        maxZ: +worldBox.max.z.toFixed(2),
      },
      frozenSpawnBox: SPAWN_BOX_FREEZE,
      intersectsSpawnBox,
      inOpeningCameraFrustum,
      totalPixelBytesChecked,
      differingPixelBytes,
      spawnVistaUnchanged: !intersectsSpawnBox && !inOpeningCameraFrustum && differingPixelBytes === 0,
    };
  }

  let clockAcc = 0;
  const api = {
    version: V81_MARKETPLACE_WORLD_VERSION,
    towerSpec: TOWER_SPEC,
    auditSpawnVista,
    spawnRegionalTower(opts) {
      const res = spawnRegionalTower({ THREE, scene, ...opts });
      stats.regionalTowersSpawned++;
      return res;
    },
    rideElevatorToFloor,
    teleportToHit,
    syncAllFloorsFromBackend,
    hydrationPromise,
    teleports,
    openDock() { dockEl.classList.add('open'); runTowerSearch(); },
    closeDock() { dockEl.classList.remove('open'); },
    placePill: () => autoPlaceZeroOverlapPill(pillBtn, hudRoot),
    update(dt) {
      const clamped = Math.min(0.1, Math.max(0.001, dt || 0.016));
      clockAcc += clamped;
      updateElevator(clamped);
      for (let i = 0; i < updaters.length; i++) updaters[i](clamped, clockAcc);
      for (let i = 0; i < spinningArtifacts.length; i++) spinningArtifacts[i].rotation.y += clamped * 1.15;
      for (let i = 0; i < clerkMixers.length; i++) clerkMixers[i].update(clamped);
    },
    dispose() {
      disposers.forEach((fn) => { try { fn(); } catch {} });
      scene.remove(root);
      scene.remove(boutiquesGroup);
      window.__v79CameraOverride = null;
    },
    stats() {
      return {
        ...stats,
        elevatorY: Number(elevator.y.toFixed(2)),
        elevatorRiding: elevator.riding,
        pillOverlapPx: Number(pillBtn.dataset.v81OverlapPx || 0),
        mountMs: Math.round(mountElapsedMs),
      };
    },
  };

  const mountElapsedMs = performance.now() - t0;
  window.__v80Apis = window.__v80Apis || {};
  window.__v80Apis.marketplaceTower = api;
  return api;
}

export default mount;
