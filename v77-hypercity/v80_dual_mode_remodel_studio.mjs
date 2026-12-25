// PROVADIA v80.0 — Section 5 / 4.6 · UNIVERSAL DUAL-MODE AI + MANUAL 3D REMODEL / CAD STUDIO.
// export mount(ctx) → { update(dt), dispose(), stats() }   (slot 'remodel' of v80_overhaul_loader.mjs)
// export mountRemodelLauncher(opts)                          (My Home / Student Forge / Merchant / Harbor dashboards)
// export openRemodelStudio(opts)                             (programmatic open)
//
// Mode B (MANUAL): THREE.TransformControls gizmo W/E/R · numeric inputs (1 unit = 1.000 m) · snap 0.05/0.25 m ·
//   FLOOR snap · WALL surface-normal snap · architectural + vehicle part palette (Lathe-profile Doric/Ionic/Corinthian/
//   Futuristic columns, arches, domes, stairs, MECH-05 kinetic door, SW-336 hull, wing/fuselage/hypercar/orbital ring)
//   · 12 PBR presets (window.__v80Apis.pbr) + Kelvin light · .glb import (≤50k tris, ≤8 MB, no scripts) / export
//   (GLTFExporter r187) · 50-step undo/redo.
// Mode A (AI AGENT): plain-English commands → deterministic ops (v80_remodel_core.parseRemodelCommand); optional local
//   Model #1 rewrite for unparsed text (short timeout, never required). Every AI edit lands in the SAME history as an
//   undoable diff.
// Persistence: /api/citizen/cloud-state/remodel/* on :4578 (citizen_cloud_state.sqlite) — RFC 8785 canonical delta +
//   SHA-256 + Ed25519, USEE-001 parcel envelope enforced server-side, moderation gate on public titles,
//   PUBLIC SHOWCASE vs PRIVATE INTERIOR, shared-world chunk polling so other citizens see published remodels.
// A PROVADIA Production.

import * as THREE from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as core from './v80_remodel_core.mjs';

export const V80_REMODEL_STUDIO_VERSION = '80.0.0-dual-mode-remodel-studio';
const API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname === 'www.provadiacoin.com' || location.hostname.endsWith('.github.io') || window.__v80RemodelForceLiveApi))
  ? 'https://api.provadiacoin.com' : (window.__v80RemodelApiBase || 'https://api.provadiacoin.com');
const R = '/api/citizen/cloud-state/remodel/';
const LAUNCH_LABEL = '🛠️ REMODEL / 3D CAD STUDIO (AI + MANUAL)';
const POLL_MS = 12000;

const S = {
  stats: { version: V80_REMODEL_STUDIO_VERSION, opened: 0, aiCommands: 0, aiOps: 0, manualEdits: 0, saves: 0, saveErrors: 0, lastSave: null, lastError: null, sharedRemodelsRendered: 0, pollCount: 0, glbExports: 0, lastExportBytes: 0, glbImports: 0, launchers: [], triMismatch: [], modelAssistCalls: 0 },
  world: null, studio: null, sharedGroup: null, sharedById: new Map(), pollTimer: null, pollSince: 0, observer: null,
};

/* ------------------------------------------------------------------ identity + api */
function passportId() {
  try {
    const raw = sessionStorage.getItem('provadia_citizen_passport');
    if (raw) { try { const j = JSON.parse(raw); if (j && j.id) return `CITIZEN-${String(j.id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40)}`; } catch { return `CITIZEN-${raw.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40)}`; } }
    let id = sessionStorage.getItem('provadia_v80_passport_id') || localStorage.getItem('provadia_v80_remodel_passport');
    if (!id) { const b = new Uint8Array(6); crypto.getRandomValues(b); id = 'CITIZEN-' + Array.from(b, (x) => x.toString(36).padStart(2, '0')).join('').toUpperCase().slice(0, 10); }
    localStorage.setItem('provadia_v80_remodel_passport', id);
    if (!sessionStorage.getItem('provadia_v80_passport_id')) sessionStorage.setItem('provadia_v80_passport_id', id);
    return id;
  } catch { return 'CITIZEN-ANONYMOUS'; }
}
const KEYS_LS = 'provadia_v80_remodel_owner_keys';
const keyStore = {
  get(pp, parcelId) { try { return (JSON.parse(localStorage.getItem(KEYS_LS) || '{}'))[pp + '|' + parcelId] || ''; } catch { return ''; } },
  set(pp, parcelId, k) { try { const m = JSON.parse(localStorage.getItem(KEYS_LS) || '{}'); m[pp + '|' + parcelId] = k; localStorage.setItem(KEYS_LS, JSON.stringify(m)); } catch { /* private mode */ } },
};
async function api(path, { method = 'GET', body = null, parcelId = null, timeoutMs = 15000 } = {}) {
  const pp = passportId();
  const headers = { 'Content-Type': 'application/json', 'X-Citizen-Passport': pp };
  const k = parcelId ? keyStore.get(pp, parcelId) : '';
  if (k) headers['X-Remodel-Owner-Key'] = k;
  const sess = (() => { try { return sessionStorage.getItem('provadia_shield_session') || ''; } catch { return ''; } })();
  if (sess) headers['X-Provadia-Session'] = sess;
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const r = await fetch(API_BASE + path, { method, headers, body: body == null ? undefined : JSON.stringify(body), signal: ac.signal });
    const j = await r.json().catch(() => ({ ok: false, errorCode: 'NON_JSON_RESPONSE' }));
    return { status: r.status, body: j };
  } catch (e) { return { status: 0, body: { ok: false, errorCode: 'API_UNREACHABLE', message: String(e && e.message || e) } }; }
  finally { clearTimeout(tm); }
}

/* ------------------------------------------------------------------ geometry builders (tri counts == core.PARTS) */
const fallbackMats = new Map();
function fallbackMaterial(name) {
  if (fallbackMats.has(name)) return fallbackMats.get(name);
  const P = { polishedGold: [0xffc356, 1, 0.14], brushedGold: [0xe8b64c, 1, 0.34], calacattaMarble: [0xf3efe8, 0, 0.2], obsidianMarble: [0x15151a, 0, 0.16], travertine: [0xd9c9a8, 0, 0.62], carvedSandstone: [0xe7c497, 0, 0.7], titaniumObsidianHull: [0x1c1f26, 0.92, 0.32], sapphireGlass: [0x7ec8ff, 0.1, 0.05], lacquer: [0x8b0f1e, 0.2, 0.18], wetMosaic: [0x2b6f86, 0.1, 0.25], walnut: [0x5a3a22, 0, 0.55], brushedTitanium: [0x9aa0a8, 1, 0.38] }[name] || [0xcccccc, 0, 0.5];
  const m = new THREE.MeshStandardMaterial({ color: P[0], metalness: P[1], roughness: P[2], transparent: name === 'sapphireGlass', opacity: name === 'sapphireGlass' ? 0.45 : 1 });
  m.name = 'V80_REMODEL_' + name; fallbackMats.set(name, m); return m;
}
function makeMaterialResolver(mode, env) {
  const cache = new Map();
  return (name) => {
    name = name || 'travertine';
    if (cache.has(name)) return cache.get(name);
    const pbr = window.__v80Apis && window.__v80Apis.pbr;
    let m = null;
    try { const src = pbr && pbr.get && pbr.get(name); if (src) { m = mode === 'world' ? src : src.clone(); if (mode !== 'world') m.envMap = env || null; } } catch { m = null; }
    if (!m) m = fallbackMaterial(name);
    cache.set(name, m); return m;
  };
}
const box = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
function buildPart(p, matOf, assets) {
  const g = new THREE.Group();
  const mat = matOf(p.mat || core.PARTS[p.part].mat);
  const gold = matOf('polishedGold'), ti = matOf('brushedTitanium');
  switch (p.part) {
    case 'wall': g.add(box(4, 3, 0.2, 0, 1.5, 0, mat)); break;
    case 'window_mullion':
      g.add(box(2, 0.1, 0.15, 0, 0.05, 0, ti), box(2, 0.1, 0.15, 0, 1.95, 0, ti), box(0.1, 1.8, 0.15, -0.95, 1, 0, ti), box(0.1, 1.8, 0.15, 0.95, 1, 0, ti));
      g.add(box(0.06, 1.8, 0.08, 0, 1, 0, ti), box(1.8, 0.06, 0.08, 0, 1, 0, ti), box(1.8, 1.8, 0.02, 0, 1, 0, mat)); break;
    case 'balcony': g.add(box(4, 0.2, 1.6, 0, 0.1, 0, mat), box(4, 0.08, 0.08, 0, 1.06, 0.76, gold), box(0.08, 0.9, 1.6, -1.96, 0.65, 0, gold), box(0.08, 0.9, 1.6, 1.96, 0.65, 0, gold)); break;
    case 'stair_spiral': {
      for (let i = 0; i < 16; i++) { const s = box(1.3, 0.08, 0.4, 0.8, 0.12 + i * 0.19, 0, mat); const piv = new THREE.Group(); piv.rotation.y = i * (Math.PI / 8); piv.add(s); g.add(piv); }
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 16), gold); c.position.y = 1.6; g.add(c); break;
    }
    case 'stair_grand': for (let i = 0; i < 14; i++) g.add(box(3, 0.2 * (i + 1), 0.4, 0, 0.1 * (i + 1), 2.6 - 0.4 * i, mat)); break;
    case 'dome_skylight': g.add(new THREE.Mesh(new THREE.SphereGeometry(2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat)); break;
    case 'arch': { const t = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.2, 8, 16, Math.PI), mat); t.position.y = 3; g.add(t, box(0.4, 3, 0.4, -1.5, 1.5, 0, mat), box(0.4, 3, 0.4, 1.5, 1.5, 0, mat)); break; }
    case 'column_doric': case 'column_ionic': case 'column_corinthian': case 'column_futuristic': {
      const prof = core.COLUMN_PROFILES[p.part.slice(7)];
      g.add(new THREE.Mesh(new THREE.LatheGeometry(prof.pts.map(([r, y]) => new THREE.Vector2(r, y)), prof.segments), mat)); break;
    }
    case 'door_kinetic': { g.add(box(2, 0.2, 0.3, 0, 2.3, 0, mat)); const l = box(0.95, 2.2, 0.12, -0.48, 1.1, 0, mat), r = box(0.95, 2.2, 0.12, 0.48, 1.1, 0, mat); l.userData.kineticPanel = -1; r.userData.kineticPanel = 1; g.add(l, r); g.userData.kinetic = true; break; }
    case 'floor_glass_gears': {
      g.add(box(4, 0.08, 4, 0, 0.64, 0, mat));
      [[-1, -0.9], [1, -0.2], [-0.2, 1.1]].forEach(([x, z], i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 24), gold); c.position.set(x, 0.3, z); c.userData.gearSpin = i % 2 ? -1 : 1; g.add(c); });
      break;
    }
    case 'terrace': g.add(box(6, 0.25, 3, 0, 0.125, 0, mat), box(6, 1, 0.06, 0, 0.75, 1.47, matOf('sapphireGlass')), box(0.06, 1, 3, -2.97, 0.75, 0, gold), box(0.06, 1, 3, 2.97, 0.75, 0, gold)); break;
    case 'hull_section': { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 8, 24), mat); c.rotation.x = Math.PI / 2; c.position.y = 1.5; g.add(c); break; }
    case 'wing': g.add(box(12, 0.3, 2, 0, 0.15, 0, mat)); break;
    case 'fuselage': {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 9, 20), mat); c.rotation.x = Math.PI / 2; c.position.y = 1.2;
      const n1 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.5, 20), mat); n1.rotation.x = Math.PI / 2; n1.position.set(0, 1.2, 5.75);
      const n2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.5, 20), mat); n2.rotation.x = -Math.PI / 2; n2.position.set(0, 1.2, -5.75);
      g.add(c, n1, n2); break;
    }
    case 'car_panel': g.add(box(2, 0.6, 4.5, 0, 0.3, 0, mat)); break;
    case 'orbital_ring': { const t = new THREE.Mesh(new THREE.TorusGeometry(8, 0.8, 12, 64), mat); t.rotation.x = Math.PI / 2; t.position.y = 0.8; g.add(t); break; }
    case 'glb_import': {
      const a = p.asset && assets && assets.get(p.asset.sha256);
      if (a && a.scene) g.add(a.scene.clone(true));
      else { const ph = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xf5c85b, wireframe: true })); const mn = p.asset ? p.asset.min : [-0.5, 0, -0.5], mx = p.asset ? p.asset.max : [0.5, 1, 0.5]; ph.scale.set(mx[0] - mn[0] || 1, mx[1] - mn[1] || 1, mx[2] - mn[2] || 1); ph.position.set((mx[0] + mn[0]) / 2, (mx[1] + mn[1]) / 2, (mx[2] + mn[2]) / 2); ph.userData.placeholder = true; g.add(ph); }
      break;
    }
    default: break;
  }
  g.position.fromArray(p.pos); g.rotation.set(p.rot[0], p.rot[1], p.rot[2]); g.scale.fromArray(p.scl);
  g.userData.partId = p.id; g.userData.part = p.part; g.name = 'V80_REMODEL_' + p.id;
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.partId = p.id; } });
  return g;
}
function countTris(obj) { let n = 0; obj.traverse((o) => { if (o.isMesh && o.geometry && !o.userData.placeholder) { const gg = o.geometry; n += gg.index ? gg.index.count / 3 : gg.attributes.position.count / 3; } }); return n; }
function kelvinToRgb(k) { // Tanner Helland approximation
  const t = k / 100; let r, g, b;
  if (t <= 66) { r = 255; g = 99.4708025861 * Math.log(t) - 161.1195681661; b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307; }
  else { r = 329.698727446 * Math.pow(t - 60, -0.1332047592); g = 288.1221695283 * Math.pow(t - 60, -0.0755148492); b = 255; }
  const c = (x) => Math.max(0, Math.min(255, x)) / 255; return new THREE.Color(c(r), c(g), c(b));
}

/* ------------------------------------------------------------------ CSS */
const CSS = `
.v80r-launch{font:800 12px/1.1 Inter,system-ui,sans-serif;letter-spacing:.04em;color:#fff4d6;background:linear-gradient(135deg,rgba(20,14,4,.94),rgba(48,34,8,.94));border:1px solid #f5c85b;border-radius:999px;padding:9px 14px;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45),inset 0 0 12px rgba(245,200,91,.18);white-space:nowrap;max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis}
.v80r-launch:hover{filter:brightness(1.15)}
.v80r-launch.v80r-float{position:fixed;z-index:2147482000}
@media (max-width:600px){.v80r-launch.v80r-float{white-space:normal;max-width:200px;font-size:10.5px;padding:7px 10px;text-align:left;line-height:1.25}}
.v80r-launch.v80r-inline{display:inline-block;margin:6px 6px 0 0;font-size:11px;padding:7px 11px}
#v80r-studio{position:fixed;inset:0;z-index:2147483000;display:grid;grid-template-columns:230px 1fr 270px;grid-template-rows:auto 1fr auto;gap:6px;padding:6px;background:rgba(4,6,10,.96);font:12px/1.35 Inter,system-ui,sans-serif;color:#e8eef7;box-sizing:border-box}
#v80r-studio *{box-sizing:border-box}
#v80r-studio .v80r-top{grid-column:1/4;display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-width:0}
#v80r-studio .v80r-left,#v80r-studio .v80r-right{overflow:auto;min-height:0;background:rgba(12,16,24,.9);border:1px solid rgba(245,200,91,.25);border-radius:10px;padding:8px}
#v80r-studio .v80r-view{position:relative;min-height:0;min-width:0;border:1px solid rgba(126,238,255,.25);border-radius:10px;overflow:hidden;background:#070a10}
#v80r-studio .v80r-view canvas{display:block;width:100%;height:100%;touch-action:none}
#v80r-studio .v80r-bottom{grid-column:1/4;display:flex;gap:6px;align-items:stretch;min-width:0}
#v80r-studio h4{margin:6px 0 4px;font-size:10px;letter-spacing:.14em;color:#f5c85b}
#v80r-studio button,#v80r-studio select,#v80r-studio input,#v80r-studio textarea{font:inherit;color:#e8eef7;background:#121a26;border:1px solid rgba(255,255,255,.18);border-radius:7px;padding:5px 8px}
#v80r-studio button{cursor:pointer;font-weight:700}
#v80r-studio input[type=checkbox]{padding:0;width:14px;height:14px;margin:0 4px 0 0;vertical-align:middle}
#v80r-studio button.on{background:#3a2c08;border-color:#f5c85b;color:#fff1c9}
#v80r-studio button.gold{border-color:#f5c85b;color:#ffe7a6}
#v80r-studio button.em{border-color:#34d399;color:#bff7df}
#v80r-studio .v80r-pal{display:grid;grid-template-columns:1fr 1fr;gap:4px}
#v80r-studio .v80r-pal button{font-size:10.5px;padding:5px 4px;text-align:left;white-space:normal}
#v80r-studio .v80r-mats{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
#v80r-studio .v80r-mats button{height:30px;padding:0;font-size:8.5px;font-weight:700;text-shadow:0 1px 2px #000;overflow:hidden}
#v80r-studio .v80r-num{display:grid;grid-template-columns:34px 1fr 1fr 1fr;gap:3px;align-items:center;margin-bottom:3px}
#v80r-studio .v80r-num input{width:100%;padding:3px 4px}
#v80r-studio .v80r-log{font:11px/1.35 ui-monospace,Menlo,monospace;white-space:pre-wrap;max-height:150px;overflow:auto;background:#05080d;border-radius:7px;padding:6px;border:1px solid rgba(255,255,255,.08)}
#v80r-studio .v80r-ai{flex:1;display:flex;gap:6px;min-width:0}
#v80r-studio .v80r-ai textarea{flex:1;min-width:0;height:52px;resize:none}
#v80r-studio .v80r-badge{font-size:10px;padding:3px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.2)}
#v80r-studio .v80r-hud{position:absolute;left:8px;top:8px;font:11px ui-monospace,monospace;background:rgba(0,0,0,.55);padding:4px 7px;border-radius:6px;pointer-events:none;max-width:calc(100% - 16px)}
#v80r-studio .v80r-ok{color:#7df9c6}#v80r-studio .v80r-bad{color:#ff8a8a}
@media (max-width:760px){
  #v80r-studio{display:flex;flex-direction:column;overflow-y:auto;gap:5px;padding:5px}
  #v80r-studio>*{flex:none;min-height:auto}
  #v80r-studio .v80r-top,#v80r-studio .v80r-bottom{grid-column:1}
  #v80r-studio .v80r-top{order:0}
  #v80r-studio .v80r-view{order:1;height:40vh;min-height:220px}
  #v80r-studio .v80r-bottom{order:2;flex-direction:column}
  #v80r-studio .v80r-left{order:3;overflow:visible}
  #v80r-studio .v80r-right{order:4;overflow:visible}
  #v80r-studio .v80r-pal{grid-template-columns:1fr 1fr 1fr}
  #v80r-studio .v80r-mats{grid-template-columns:repeat(6,1fr)}
  #v80r-studio .v80r-ai textarea{height:46px}
}`;
function ensureCss() { if (document.getElementById('v80r-css')) return; const s = document.createElement('style'); s.id = 'v80r-css'; s.textContent = CSS; document.head.appendChild(s); }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ------------------------------------------------------------------ the studio */
async function openStudio(opts = {}) {
  ensureCss();
  if (S.studio) { S.studio.root.style.display = ''; S.studio.resize(); return S.studio.api; }
  S.stats.opened++;
  const parcels = core.listStaticParcels();
  const st = {
    parcelId: opts.parcelId || (new URLSearchParams(location.search).get('parcel')) || 'USEE-PLOT-R1C1',
    host: opts.host || 'LIVING_MATRIX', mode: opts.mode === 'AI' ? 'AI' : 'MANUAL', state: null, saved: null, history: new core.RemodelHistory(),
    selected: null, snap: 0.25, floorSnap: true, wallSnap: true, visibility: 'PRIVATE_INTERIOR', assets: new Map(), log: [], claimed: false,
  };
  const prevPause = window.__v79PauseRaf;
  if (S.world) window.__v79PauseRaf = true; // pause the city while the studio owns the GPU (restored on close)

  const root = document.createElement('div');
  root.id = 'v80r-studio'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Remodel / 3D CAD Studio');
  const PART_KEYS = Object.keys(core.PARTS).filter((k) => k !== 'glb_import');
  root.innerHTML = `
  <div class="v80r-top">
    <b style="color:#f5c85b;letter-spacing:.08em;font-size:12px">🛠️ REMODEL / 3D CAD STUDIO</b>
    <button type="button" data-a="mode-MANUAL">MODE B · MANUAL</button><button type="button" data-a="mode-AI">MODE A · AI AGENT</button>
    <select data-a="parcel" aria-label="Parcel">${parcels.map((p) => `<option value="${esc(p.parcelId)}">${esc(p.title)}</option>`).join('')}</select>
    <button type="button" data-a="undo" title="Ctrl+Z">↶ UNDO</button><button type="button" data-a="redo" title="Ctrl+Y">↷ REDO</button>
    <select data-a="vis" aria-label="Visibility"><option value="PRIVATE_INTERIOR">🔒 PRIVATE INTERIOR</option><option value="PUBLIC_SHOWCASE">🌐 PUBLIC SHOWCASE</option></select>
    <input data-a="title" maxlength="120" placeholder="Showcase title" style="width:170px" aria-label="Showcase title">
    <button type="button" class="em" data-a="save">💾 SAVE + SIGN</button>
    <button type="button" data-a="export">⬇ EXPORT .GLB</button>
    <label style="display:inline-flex"><input type="file" accept=".glb,model/gltf-binary" data-a="import" style="display:none"><span class="v80r-badge" style="cursor:pointer;padding:6px 9px" role="button" tabindex="0">⬆ IMPORT .GLB</span></label>
    <span class="v80r-badge" data-a="env">USEE-001 …</span>
    <button type="button" data-a="close" style="margin-left:auto">✕ CLOSE</button>
  </div>
  <div class="v80r-left">
    <h4>ARCHITECTURAL PALETTE (G1-01)</h4><div class="v80r-pal">${PART_KEYS.filter((k) => core.PARTS[k].cat === 'ARCH').map((k) => `<button type="button" data-add="${k}">${esc(core.PARTS[k].label)}</button>`).join('')}</div>
    <h4>SHIP · AIRCRAFT · CAR · ORBITAL (#336/#222/#231)</h4><div class="v80r-pal">${PART_KEYS.filter((k) => core.PARTS[k].cat === 'VEHICLE').map((k) => `<button type="button" data-add="${k}">${esc(core.PARTS[k].label)}</button>`).join('')}<button type="button" data-a="sw336">SW-336 NURBS hull .glb</button></div>
  </div>
  <div class="v80r-view"><canvas aria-label="3D remodel viewport"></canvas><div class="v80r-hud" data-a="hud"></div></div>
  <div class="v80r-right">
    <h4>GIZMO</h4>
    <div style="display:flex;gap:4px;flex-wrap:wrap"><button type="button" data-g="translate">W MOVE</button><button type="button" data-g="rotate">E ROTATE</button><button type="button" data-g="scale">R SCALE</button><button type="button" data-a="del">⌫ DELETE</button></div>
    <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px"><select data-a="snap" aria-label="Snap"><option value="0.05">snap 0.05 m</option><option value="0.25" selected>snap 0.25 m</option><option value="0">snap off</option></select>
    <button type="button" data-a="floor">FLOOR SNAP</button><button type="button" data-a="wall">WALL SNAP</button></div>
    <h4>SELECTED PART · 1 unit = 1.000 m</h4>
    <div data-a="sel" style="font-size:11px;color:#9fb3c8;margin-bottom:4px">none — click a part</div>
    <div class="v80r-num"><span>pos</span><input data-n="pos0" type="number" step="0.001"><input data-n="pos1" type="number" step="0.001"><input data-n="pos2" type="number" step="0.001"></div>
    <div class="v80r-num"><span>rot°</span><input data-n="rot0" type="number" step="0.1"><input data-n="rot1" type="number" step="0.1"><input data-n="rot2" type="number" step="0.1"></div>
    <div class="v80r-num"><span>scl</span><input data-n="scl0" type="number" step="0.001"><input data-n="scl1" type="number" step="0.001"><input data-n="scl2" type="number" step="0.001"></div>
    <h4>12 PBR MATERIALS</h4><div class="v80r-mats">${core.MATERIALS_12.map((m) => `<button type="button" data-mat="${m}" title="${m}" style="background:#${fallbackMaterial(m).color.getHexString()}">${m.replace(/([A-Z])/g, ' $1').slice(0, 14)}</button>`).join('')}</div>
    <h4>INTERIOR LIGHT · <span data-a="kv">4000 K</span></h4><input type="range" min="1800" max="12000" step="100" value="4000" data-a="kelvin" style="width:100%" aria-label="Kelvin">
    <h4>SHARED HISTORY (MANUAL + AI)</h4><div class="v80r-log" data-a="hist"></div>
  </div>
  <div class="v80r-bottom">
    <div class="v80r-ai"><textarea data-a="cmd" placeholder="Mode A — tell your AI agent: e.g. “add 4 corinthian columns marble, a sunken glass floor over golden gears and an ocean-view terrace”"></textarea>
    <div style="display:flex;flex-direction:column;gap:4px"><button type="button" class="gold" data-a="run">▶ AI BUILD</button><label style="font-size:10px"><input type="checkbox" data-a="assist"> local model assist</label></div></div>
    <div class="v80r-log" data-a="log" style="flex:1;min-width:0;max-height:64px"></div>
  </div>`;
  document.body.appendChild(root);
  const $ = (sel) => root.querySelector(sel);
  const logEl = $('[data-a=log]');
  const say = (msg, cls = '') => { st.log.push(msg); if (st.log.length > 40) st.log.shift(); logEl.innerHTML = st.log.slice(-6).map((l) => `<div class="${cls}">${esc(l)}</div>`).join(''); logEl.scrollTop = 1e6; };

  // ---- renderer / scene
  const canvas = $('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0e16);
  const pmrem = new THREE.PMREMGenerator(renderer); const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04); scene.environment = envRT.texture;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 2000);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 0.6); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(12, 22, 14); scene.add(key);
  const matOf = makeMaterialResolver('studio', envRT.texture);
  const envGroup = new THREE.Group(); scene.add(envGroup);
  const edit = new THREE.Group(); edit.name = 'V80_REMODEL_EDIT_GROUP'; scene.add(edit);
  const orbit = new OrbitControls(camera, canvas); orbit.enableDamping = true;
  const gizmo = new TransformControls(camera, canvas); gizmo.setSize(0.9);
  const gizmoHelper = gizmo.getHelper(); scene.add(gizmoHelper);
  gizmo.setTranslationSnap(0.25); gizmo.setRotationSnap(THREE.MathUtils.degToRad(15)); gizmo.setScaleSnap(0.05);
  gizmo.addEventListener('dragging-changed', (e) => { orbit.enabled = !e.value; if (!e.value) commitGizmo(); });

  const spec = () => core.getParcelSpec(st.parcelId);
  function buildEnvelope() {
    envGroup.clear();
    const p = spec(); if (!p) return;
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(p.halfW * 2, p.halfD * 2), new THREE.MeshStandardMaterial({ color: 0x1a2230, roughness: 0.9 }));
    lot.rotation.x = -Math.PI / 2; lot.position.y = -0.005; lot.name = 'V80_REMODEL_LOT'; envGroup.add(lot);
    const grid = new THREE.GridHelper(Math.max(p.halfW, p.halfD) * 2, Math.round(Math.max(p.halfW, p.halfD) * 2), 0x2f4a66, 0x1b2838); envGroup.add(grid);
    const rect = (hw, hd, y, color) => { const pts = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [-hw, -hd]].map(([x, z]) => new THREE.Vector3(x, y, z)); return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color })); };
    envGroup.add(rect(p.halfW, p.halfD, 0.01, 0xff5a5a)); // lot line (0 overhang)
    if (p.setbackM > 0) envGroup.add(rect(p.halfW - p.setbackM, p.halfD - p.setbackM, 0.015, 0xf5c85b)); // setback
    const cap = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry((p.halfW - p.setbackM) * 2, p.maxHeightM, (p.halfD - p.setbackM) * 2)), new THREE.LineBasicMaterial({ color: 0x7eeeff, transparent: true, opacity: 0.25 }));
    cap.position.y = p.maxHeightM / 2; envGroup.add(cap);
    const r = Math.max(p.halfW, p.halfD, p.maxHeightM * 0.6);
    camera.position.set(r * 1.25, r * 0.95, r * 1.45); orbit.target.set(0, Math.min(p.maxHeightM, 6) * 0.35, 0); orbit.update();
  }

  function syncMeshes() {
    const keep = new Map(); edit.children.slice().forEach((c) => keep.set(c.userData.partId, c));
    edit.clear();
    let mism = 0;
    for (const p of st.state.parts) {
      const g = buildPart(p, matOf, st.assets);
      edit.add(g);
      if (p.part !== 'glb_import') { const real = countTris(g); if (real !== core.PARTS[p.part].tris) { mism++; if (!S.stats.triMismatch.includes(p.part)) S.stats.triMismatch.push(p.part + ':' + real + '!=' + core.PARTS[p.part].tris); } }
    }
    const sel = st.selected && edit.children.find((c) => c.userData.partId === st.selected);
    if (sel) gizmo.attach(sel); else { gizmo.detach(); st.selected = null; }
    const k = st.state.kelvin; key.color.copy(kelvinToRgb(k)); hemi.color.copy(kelvinToRgb(k));
    $('[data-a=kelvin]').value = String(k); $('[data-a=kv]').textContent = k + ' K';
    refreshPanels();
  }
  function refreshPanels() {
    const env = core.validateEnvelope(st.state, spec());
    const eb = $('[data-a=env]');
    eb.className = 'v80r-badge ' + (env.ok ? 'v80r-ok' : 'v80r-bad');
    eb.textContent = env.ok ? `USEE-001 ✓ · ${env.triangles.toLocaleString()} / 50,000 tris · top ${env.maxY} m` : `USEE-001 ✗ ${env.violations[0].code} (+${env.violations.length - 1}) · ${env.triangles.toLocaleString()} tris`;
    $('[data-a=hist]').textContent = st.history.list().slice(-14).map((h, i) => `${h.source === 'AI' ? '🤖' : '✋'} ${h.label} · ${h.ops} op`).join('\n') || '—';
    $('[data-a=undo]').disabled = !st.history.canUndo; $('[data-a=redo]').disabled = !st.history.canRedo;
    root.querySelectorAll('[data-a^=mode-]').forEach((b) => b.classList.toggle('on', b.dataset.a === 'mode-' + st.mode));
    root.querySelectorAll('[data-g]').forEach((b) => b.classList.toggle('on', b.dataset.g === gizmo.getMode()));
    $('[data-a=floor]').classList.toggle('on', st.floorSnap); $('[data-a=wall]').classList.toggle('on', st.wallSnap);
    const p = st.state.parts.find((x) => x.id === st.selected);
    $('[data-a=sel]').textContent = p ? `${p.id} · ${core.PARTS[p.part].label} · ${p.mat || '—'}` : 'none — click a part';
    for (let i = 0; i < 3; i++) {
      $(`[data-n=pos${i}]`).value = p ? p.pos[i].toFixed(3) : ''; $(`[data-n=rot${i}]`).value = p ? THREE.MathUtils.radToDeg(p.rot[i]).toFixed(1) : ''; $(`[data-n=scl${i}]`).value = p ? p.scl[i].toFixed(3) : '';
    }
    const dirty = st.saved && core.canonicalize(st.saved) !== core.canonicalize(st.state);
    $('[data-a=hud]').textContent = `${st.parcelId} · ${st.state.parts.length} parts · ${dirty ? 'UNSAVED' : 'saved'} · ${st.visibility === 'PUBLIC_SHOWCASE' ? '🌐 public' : '🔒 private'} · ${st.mode === 'AI' ? 'MODE A · AI' : 'MODE B · MANUAL'}`;
  }

  // One entry point for every edit (manual or AI) → shared 50-step history.
  function commit(ops, label, source) {
    const before = st.state;
    const r = core.applyOps(before, ops);
    if (r.errors.length) { say('✗ ' + label + ': ' + r.errors.map((e) => e.code).join(', '), 'v80r-bad'); return null; }
    if (core.canonicalize(r.state) === core.canonicalize(before)) return null;
    st.state = r.state;
    const entry = st.history.push(label, source, before, r.state);
    if (source === 'AI') { S.stats.aiOps += entry.diff.length; } else S.stats.manualEdits++;
    syncMeshes();
    return entry;
  }

  // ---- manual tools
  function snapFloorAndWall(p) {
    const out = { pos: p.pos.slice(), rot: p.rot.slice() };
    const def = core.PARTS[p.part];
    if (st.wallSnap && def.wallMount) {
      let best = null;
      for (const w of st.state.parts.filter((x) => x.part === 'wall' && x.id !== p.id)) {
        const yaw = w.rot[1]; const nx = Math.sin(yaw), nz = Math.cos(yaw); // wall local +Z normal in world
        const dx = p.pos[0] - w.pos[0], dz = p.pos[2] - w.pos[2];
        const along = dx * Math.cos(yaw) - dz * Math.sin(yaw); const off = dx * nx + dz * nz;
        const halfLen = 2 * w.scl[0];
        if (Math.abs(along) > halfLen + 0.5) continue;
        const d = Math.abs(off); if (!best || d < best.d) best = { w, d, side: off >= 0 ? 1 : -1, along: Math.max(-halfLen, Math.min(halfLen, along)), yaw, nx, nz };
      }
      if (best && best.d < 3) {
        const depth = Math.max(-def.min[2], def.max[2]) * p.scl[2] + 0.1 * best.w.scl[2];
        out.pos[0] = best.w.pos[0] + best.along * Math.cos(best.yaw) + best.side * best.nx * depth;
        out.pos[2] = best.w.pos[2] - best.along * Math.sin(best.yaw) + best.side * best.nz * depth;
        out.rot = [0, best.yaw + (best.side < 0 ? Math.PI : 0), 0];
        out.wallSnapped = best.w.id;
      }
    }
    if (st.floorSnap) { const bb = core.partAabb({ ...p, pos: out.pos, rot: out.rot }); if (!(def.wallMount && out.wallSnapped && p.part !== 'door_kinetic')) out.pos[1] = core.normalizePart({ ...p, pos: [out.pos[0], out.pos[1] - bb.min[1], out.pos[2]] }).pos[1]; }
    return out;
  }
  function commitGizmo() {
    const obj = gizmo.object; if (!obj) return;
    const id = obj.userData.partId; const cur = st.state.parts.find((x) => x.id === id); if (!cur) return;
    let p = core.normalizePart({ ...cur, pos: obj.position.toArray(), rot: [obj.rotation.x, obj.rotation.y, obj.rotation.z], scl: obj.scale.toArray() });
    const sn = snapFloorAndWall(p);
    commit([{ op: 'set', id, pos: sn.pos, rot: sn.rot, scl: p.scl }], `${gizmo.getMode()} ${id}${sn.wallSnapped ? ' ⟂ wall ' + sn.wallSnapped : ''}`, 'MANUAL');
  }
  function addPart(part) {
    const p = spec(); const n = st.state.nextId;
    const pos = (core.parseRemodelCommand('add 1 ' + core.PARTS[part].label.toLowerCase(), st.state, p).resultState.parts.slice(-1)[0] || {}).pos;
    const id = `p${n}`;
    let draft = core.normalizePart({ id, part, pos: pos || [0, 0, 0], rot: [0, 0, 0], scl: [1, 1, 1], mat: core.PARTS[part].mat });
    const sn = snapFloorAndWall(draft);
    const e = commit([{ op: 'add', ...draft, pos: sn.pos, rot: sn.rot }], `add ${core.PARTS[part].label}`, 'MANUAL');
    if (e) { st.selected = id; syncMeshes(); }
  }

  // ---- AI mode
  async function runAi(text) {
    S.stats.aiCommands++;
    const p = spec();
    let r = core.parseRemodelCommand(text, st.state, p);
    let assisted = null;
    if (r.unparsed.length && $('[data-a=assist]').checked) {
      S.stats.modelAssistCalls++;
      say('… asking local Model #1 to rephrase: ' + r.unparsed.join(' | '));
      const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 9000);
      try {
        const resp = await fetch(API_BASE + '/api/models/m1/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ac.signal, body: JSON.stringify({ prompt: `Rewrite as short build commands using only: walls, windows, balcony, spiral stair, grand stair, skylight dome, arch, doric/ionic/corinthian/futuristic columns, hidden door, glass floor over gears, terrace, hull, wing, fuselage, car panel, orbital ring; materials: marble, obsidian, gold, glass, walnut, titanium, travertine, sandstone, lacquer, mosaic. Request: ${r.unparsed.join('; ')}`, maxTokens: 48, target: 'm1' }) });
        const j = await resp.json(); assisted = String(j.reply || j.text || j.answer || j.response || (j.m1 && (j.m1.reply || j.m1.text)) || '').slice(0, 300);
      } catch (e) { assisted = null; say('model assist unavailable (' + (e.name === 'AbortError' ? 'timeout 9 s' : 'offline') + ') — deterministic parser only'); }
      finally { clearTimeout(tm); }
      if (assisted) { const r2 = core.parseRemodelCommand(text.replace(/[^,.;]*$/, '') + ', ' + assisted, st.state, p); if (r2.ops.length > r.ops.length) r = r2; }
    }
    if (!r.ops.length) { say('🤖 no buildable instruction found' + (r.unparsed.length ? ': ' + r.unparsed.join(' | ') : ''), 'v80r-bad'); return null; }
    const e = commit(r.ops, '🤖 ' + text.slice(0, 48), 'AI');
    if (e) {
      const diffTxt = e.diff.map((o) => (o.op === 'add' ? `+ ${o.id} ${o.part} ${o.mat || ''} @${o.pos.join(',')}` : o.op === 'remove' ? `− ${o.id}` : o.op === 'light' ? `~ light ${o.kelvin} K` : `~ ${o.id} ${o.mat || ''}`)).join('\n');
      say(`🤖 AI diff (${e.diff.length} ops, undoable): ` + r.clauses.map((c) => c.rule).join(' · '));
      $('[data-a=hist]').textContent += '\n— last AI diff —\n' + diffTxt;
    }
    return { ops: r.ops, clauses: r.clauses, unparsed: r.unparsed, assisted };
  }

  // ---- persistence
  async function loadParcel(parcelId) {
    st.parcelId = parcelId; st.selected = null; st.history = new core.RemodelHistory();
    $('[data-a=parcel]').value = parcelId;
    st.state = core.emptyState(parcelId); st.saved = core.emptyState(parcelId);
    buildEnvelope(); syncMeshes();
    const pp = passportId();
    if (!keyStore.get(pp, parcelId)) {
      const c = await api(R + 'claim', { method: 'POST', body: { parcelId }, parcelId });
      if (c.status === 200 && c.body.ownerKey) keyStore.set(pp, parcelId, c.body.ownerKey);
      if (c.status !== 200 && c.body.errorCode !== 'OWNER_KEY_ALREADY_ISSUED') { say(`claim ${parcelId}: ${c.body.errorCode || c.status} — editing locally (save disabled until owned)`, 'v80r-bad'); st.claimed = false; return; }
    }
    const m = await api(R + 'mine?parcelId=' + encodeURIComponent(parcelId), { parcelId });
    if (m.status === 200 && m.body.state) {
      st.state = m.body.state; st.saved = JSON.parse(JSON.stringify(m.body.state)); st.claimed = true;
      if (m.body.remodel) { st.visibility = m.body.remodel.visibility; $('[data-a=vis]').value = st.visibility; $('[data-a=title]').value = m.body.remodel.title || ''; }
      await hydrateAssets(st.state);
      syncMeshes(); say(`✓ ${parcelId} loaded · ${st.state.parts.length} parts · state ${m.body.stateSha256.slice(0, 12)}…`, 'v80r-ok');
    } else { say(`${parcelId}: ${m.body.errorCode || 'load failed'} (${m.status})`, 'v80r-bad'); }
  }
  async function hydrateAssets(state) {
    for (const p of state.parts.filter((x) => x.part === 'glb_import' && x.asset && !st.assets.has(x.asset.sha256))) {
      try { const r = await fetch(API_BASE + R + 'asset/' + p.asset.sha256); if (r.ok) await registerGlb(new Uint8Array(await r.arrayBuffer()), p.asset.name, false); } catch { /* placeholder stays */ }
    }
  }
  async function save() {
    const p = spec(); const env = core.validateEnvelope(st.state, p);
    if (!env.ok) { say('✗ not saved — USEE-001: ' + env.violations.map((v) => v.code).join(', '), 'v80r-bad'); return { ok: false, local: env }; }
    const { delta, deltaHash } = await core.buildDelta(st.saved, st.state);
    const glbAssets = {};
    for (const part of st.state.parts.filter((x) => x.part === 'glb_import')) { const a = st.assets.get(part.asset.sha256); if (a && a.b64 && a.b64.length < 900000) glbAssets[part.asset.sha256] = a.b64; }
    const r = await api(R + 'save', { method: 'POST', parcelId: st.parcelId, body: { parcelId: st.parcelId, delta, visibility: st.visibility, title: $('[data-a=title]').value, glbAssets } });
    if (r.status === 200) {
      st.saved = JSON.parse(JSON.stringify(st.state)); S.stats.saves++; S.stats.lastSave = { parcelId: st.parcelId, deltaId: r.body.deltaId, deltaSha256: r.body.deltaSha256, stateSha256: r.body.stateSha256, visibility: r.body.visibility, sigHexPrefix: r.body.signature.sigHex.slice(0, 16) };
      say(`✓ saved & signed · delta ${r.body.deltaSha256.slice(0, 12)}… · Ed25519 ${r.body.signature.sigHex.slice(0, 12)}… · ${r.body.visibility}${r.body.broadcast ? ' · ' + r.body.broadcast.mode : ''}`, 'v80r-ok');
      if (S.world) pollShared(true);
    } else {
      S.stats.saveErrors++; S.stats.lastError = r.body.errorCode || String(r.status);
      say(`✗ save ${r.status}: ${r.body.errorCode || ''} ${r.body.rule || ''} ${(r.body.violations || []).map((v) => v.code).join(',')}`, 'v80r-bad');
      if (r.status === 409 && r.body.serverState) { st.saved = r.body.serverState; say('server state differs — your edits will be re-based on the next save'); }
    }
    refreshPanels();
    return { ok: r.status === 200, status: r.status, body: r.body, localDeltaSha256: deltaHash };
  }

  // ---- glb import / export
  async function registerGlb(u8, name, addToScene = true) {
    const v = core.validateGlb(u8);
    if (!v.ok) { say('✗ .glb rejected: ' + v.errors.join(', '), 'v80r-bad'); return null; }
    const sha = await core.sha256Hex(u8);
    const gltf = await new GLTFLoader().parseAsync(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), '');
    gltf.scene.traverse((o) => { if (o.isMesh) o.userData.fromGlb = true; });
    let b64 = ''; if (u8.byteLength < 700000) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); b64 = btoa(s); }
    st.assets.set(sha, { scene: gltf.scene, b64, tris: v.triangles, bytes: u8.byteLength });
    S.stats.glbImports++;
    if (!addToScene) return { sha, v };
    const id = `p${st.state.nextId}`;
    const asset = { sha256: sha, tris: v.triangles, min: v.min, max: v.max, name: String(name || 'import.glb').slice(0, 80) };
    const rot = /SW336/i.test(name || '') ? [0, Math.PI / 2, 0] : [0, 0, 0];
    const draft = core.normalizePart({ id, part: 'glb_import', pos: [0, 0, 0], rot, scl: [1, 1, 1], mat: null, asset });
    const bb = core.partAabb(draft); draft.pos = [core.normalizePart({ ...draft, pos: [-(bb.min[0] + bb.max[0]) / 2, -bb.min[1], -(bb.min[2] + bb.max[2]) / 2] }).pos].flat();
    const e = commit([{ op: 'add', ...draft }], `import ${asset.name} (${v.triangles} tris)`, 'MANUAL');
    if (e) { st.selected = id; syncMeshes(); say(`✓ .glb accepted · ${v.triangles} tris · ${(u8.byteLength / 1024).toFixed(1)} KB${b64 ? '' : ' · >700 KB stays local (not broadcast)'}`, 'v80r-ok'); }
    return { sha, v };
  }
  async function loadSw336Hull() {
    say('… SW-336 NURBS hull forge (:4575)');
    try {
      const r = await fetch(API_BASE + '/api/all-softwares/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ skuId: 'SW-336', input: { lengthM: 20, beamM: 5, includeGlb: 1 } }) });
      const j = await r.json(); const g = j && j.deterministicOutput && j.deterministicOutput.pillar1_hullForm && j.deterministicOutput.pillar1_hullForm.glb;
      if (!g || !g.base64) throw new Error(j.errorCode || 'no glb');
      const bin = atob(g.base64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return await registerGlb(u8, g.fileName || 'SW336_hull.glb');
    } catch (e) { say('SW-336 hull unavailable: ' + (e.message || e), 'v80r-bad'); return null; }
  }
  async function exportGlb(download = true) {
    const exporter = new GLTFExporter();
    const clone = edit.clone(true);
    // Clean portfolio .glb: bake each PBR preset to a plain metal/rough material (the city's procedural DataTexture
    // maps are GPU-side and not drawable by the exporter); geometry + transforms + names are exported 1:1.
    const baked = new Map();
    clone.traverse((o) => { if (!o.isMesh || o.userData.fromGlb) return; const m = o.material; if (!baked.has(m)) baked.set(m, new THREE.MeshStandardMaterial({ name: m.name || 'V80_REMODEL', color: m.color ? m.color.clone() : new THREE.Color(0xcccccc), metalness: m.metalness ?? 0, roughness: m.roughness ?? 0.5, transparent: Boolean(m.transparent || (m.transmission > 0)), opacity: m.transmission > 0 ? 0.45 : (m.opacity ?? 1) })); o.material = baked.get(m); });
    const buf = await exporter.parseAsync(clone, { binary: true, onlyVisible: true });
    S.stats.glbExports++; S.stats.lastExportBytes = buf.byteLength;
    const v = core.validateGlb(new Uint8Array(buf));
    if (download) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' })); a.download = `provadia_remodel_${st.parcelId}.glb`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    say(`⬇ exported .glb · ${(buf.byteLength / 1024).toFixed(1)} KB · ${v.triangles} tris · re-validated ${v.ok ? '✓' : '✗ ' + v.errors.join(',')}`, v.ok ? 'v80r-ok' : 'v80r-bad');
    return { bytes: buf.byteLength, triangles: v.triangles, valid: v.ok };
  }

  // ---- events
  root.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button,[data-add],[data-mat],[data-g]'); if (!b) return;
    if (b.dataset.add) return addPart(b.dataset.add);
    if (b.dataset.mat) { if (!st.selected) return say('select a part first, then pick a material'); return commit([{ op: 'set', id: st.selected, mat: b.dataset.mat }], `material ${st.selected} → ${b.dataset.mat}`, 'MANUAL'); }
    if (b.dataset.g) { gizmo.setMode(b.dataset.g); return refreshPanels(); }
    const a = b.dataset.a;
    if (a === 'close') return close();
    if (a === 'undo') { const s = st.history.undo(); if (s) { st.state = s; syncMeshes(); } return; }
    if (a === 'redo') { const s = st.history.redo(); if (s) { st.state = s; syncMeshes(); } return; }
    if (a === 'mode-AI' || a === 'mode-MANUAL') { st.mode = a.slice(5); refreshPanels(); if (st.mode === 'AI') $('[data-a=cmd]').focus(); return; }
    if (a === 'save') return save();
    if (a === 'export') return exportGlb(true);
    if (a === 'sw336') return loadSw336Hull();
    if (a === 'del') { if (st.selected) { const id = st.selected; st.selected = null; commit([{ op: 'remove', id }], `delete ${id}`, 'MANUAL'); } return; }
    if (a === 'floor') { st.floorSnap = !st.floorSnap; return refreshPanels(); }
    if (a === 'wall') { st.wallSnap = !st.wallSnap; return refreshPanels(); }
    if (a === 'run') { const t = $('[data-a=cmd]').value.trim(); if (t) { st.mode = 'AI'; await runAi(t); } }
  });
  $('[data-a=parcel]').addEventListener('change', (e) => loadParcel(e.target.value));
  $('[data-a=vis]').addEventListener('change', (e) => { st.visibility = e.target.value; refreshPanels(); });
  $('[data-a=snap]').addEventListener('change', (e) => { st.snap = Number(e.target.value); gizmo.setTranslationSnap(st.snap || null); });
  $('[data-a=kelvin]').addEventListener('change', (e) => commit([{ op: 'light', kelvin: Number(e.target.value) }], `light ${e.target.value} K`, 'MANUAL'));
  $('[data-a=kelvin]').addEventListener('input', (e) => { $('[data-a=kv]').textContent = e.target.value + ' K'; });
  $('[data-a=import]').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    if (f.size > core.MAX_GLB_BYTES) return say('✗ .glb rejected: > 8 MB', 'v80r-bad');
    await registerGlb(new Uint8Array(await f.arrayBuffer()), f.name);
  });
  root.querySelector('label span[role=button]').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') $('[data-a=import]').click(); });
  root.querySelectorAll('[data-n]').forEach((inp) => inp.addEventListener('change', () => {
    const p = st.state.parts.find((x) => x.id === st.selected); if (!p) return;
    const k = inp.dataset.n.slice(0, 3), i = Number(inp.dataset.n[3]); const v = Number(inp.value); if (!Number.isFinite(v)) return;
    const arr = p[k].slice(); arr[i] = k === 'rot' ? THREE.MathUtils.degToRad(v) : v;
    commit([{ op: 'set', id: p.id, [k]: arr }], `numeric ${k}${'xyz'[i]} ${p.id} = ${v}`, 'MANUAL');
  }));
  $('[data-a=cmd]').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('[data-a=run]').click(); } });
  const onKey = (e) => {
    if (root.style.display === 'none' || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
    const k = e.key.toLowerCase();
    if (k === 'w') gizmo.setMode('translate'); else if (k === 'e') gizmo.setMode('rotate'); else if (k === 'r') gizmo.setMode('scale');
    else if ((e.ctrlKey || e.metaKey) && k === 'z') $('[data-a=undo]').click(); else if ((e.ctrlKey || e.metaKey) && k === 'y') $('[data-a=redo]').click();
    else if (k === 'delete' || k === 'backspace') $('[data-a=del]').click(); else if (k === 'escape') close(); else return;
    e.stopPropagation(); refreshPanels();
  };
  window.addEventListener('keydown', onKey, true);
  // click-select (ignore drags)
  const ray = new THREE.Raycaster(); let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4 || gizmo.dragging) return;
    const rc = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1), camera);
    const hit = ray.intersectObjects(edit.children, true)[0];
    st.selected = hit ? hit.object.userData.partId : null;
    if (hit) { const g = edit.children.find((c) => c.userData.partId === st.selected); if (g && g.userData.kinetic) g.userData.open = !g.userData.open; }
    syncMeshes();
  });

  function resize() { const r = canvas.parentElement.getBoundingClientRect(); const w = Math.max(50, r.width), h = Math.max(50, r.height); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement);
  let raf = 0, last = performance.now();
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (root.style.display === 'none') return;
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    edit.traverse((o) => {
      if (o.userData.gearSpin) o.rotation.y += dt * 0.6 * o.userData.gearSpin;
      if (o.userData.kineticPanel) { const g = o.parent; const target = (g && g.userData.open ? 0.95 : 0.48) * o.userData.kineticPanel; o.position.x += (target - o.position.x) * Math.min(1, dt * 3); }
    });
    orbit.update(); renderer.render(scene, camera);
  }
  function close() {
    root.style.display = 'none'; gizmo.detach();
    if (S.world) window.__v79PauseRaf = prevPause;
  }
  function destroy() {
    cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey, true);
    gizmo.dispose(); orbit.dispose(); envRT.dispose(); pmrem.dispose(); renderer.dispose(); root.remove(); S.studio = null;
    if (S.world) window.__v79PauseRaf = prevPause;
  }

  const apiObj = {
    get state() { return st.state; }, get savedState() { return st.saved; }, get parcelId() { return st.parcelId; }, history: () => st.history.list(),
    addPart, runAi, save, exportGlb, loadSw336Hull, loadParcel, close, destroy,
    undo: () => $('[data-a=undo]').click(), redo: () => $('[data-a=redo]').click(),
    setMode: (m) => { st.mode = m === 'AI' ? 'AI' : 'MANUAL'; refreshPanels(); }, setGizmo: (m) => { gizmo.setMode(m); refreshPanels(); },
    select: (id) => { st.selected = id; syncMeshes(); }, setVisibility: (v) => { st.visibility = v; $('[data-a=vis]').value = v; refreshPanels(); },
    setTitle: (t) => { $('[data-a=title]').value = t; }, setCommand: (t) => { $('[data-a=cmd]').value = t; },
    gizmoAttached: () => Boolean(gizmo.object), sceneTriangles: () => countTris(edit), envelope: () => core.validateEnvelope(st.state, spec()),
    moveSelectedBy: (dx, dy, dz) => { const o = gizmo.object; if (!o) return false; o.position.x += dx; o.position.y += dy; o.position.z += dz; commitGizmo(); return true; },
  };
  S.studio = { root, api: apiObj, resize, st };
  root.style.display = '';
  resize(); raf = requestAnimationFrame(loop);
  await loadParcel(st.parcelId);
  if (opts.mode) apiObj.setMode(opts.mode);
  window.__v80RemodelStudio = apiObj;
  return apiObj;
}
export const openRemodelStudio = openStudio;

/* ------------------------------------------------------------------ launchers on every dashboard */
// 0 px² placement: the floating launcher scans candidate slots and takes the first one that intersects NO visible
// fixed/absolute/sticky HUD element and NO visible interactive control (full-screen layers such as the WebGL canvas
// or a sign-in gate overlay are ignored). Re-checked on resize and every 4 s because HUD cards minimise / drawers open.
function occupiedRects(self) {
  const vw = innerWidth, vh = innerHeight, out = [];
  const consider = (e) => {
    if (e === self || self.contains(e) || e.contains(self) || e.closest('#v80r-studio,#labels-layer,#hotspot-layer')) return; // world-projected 3D labels move every frame
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.width * r.height > 0.5 * vw * vh) return;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) return;
    out.push(r);
  };
  for (const e of document.body.querySelectorAll('*')) { const pos = getComputedStyle(e).position; if (pos === 'fixed' || pos === 'sticky' || pos === 'absolute') consider(e); }
  document.querySelectorAll('button,a,input,select,textarea,[role=button],canvas').forEach(consider);
  // Cards that live statically INSIDE a full-screen fixed HUD layer (e.g. a crown HUD at inset:0) are HUD too.
  const boxy = (cs) => (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0;
  for (const L of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(L); if (cs.position !== 'fixed' || L.tagName === 'CANVAS' || L.closest('#labels-layer,#hotspot-layer,#v80r-studio')) continue;
    const r = L.getBoundingClientRect(); if (r.width * r.height <= 0.5 * vw * vh) continue;
    for (const e of L.querySelectorAll('*')) { const c2 = getComputedStyle(e); if (boxy(c2)) consider(e); }
  }
  return out;
}
function overlapArea(a, rects) { let t = 0; for (const r of rects) { const ix = Math.min(a.right, r.right) - Math.max(a.left, r.left), iy = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top); if (ix > 0 && iy > 0) t += ix * iy; } return t; }
function paintedOver(b, x, y, w, h) {
  const prev = [b.style.left, b.style.top, b.style.right, b.style.bottom];
  Object.assign(b.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
  let hit = false;
  for (let i = 1; i <= 5 && !hit; i++) for (let j = 1; j <= 3 && !hit; j++) { const t = document.elementFromPoint(x + (w * i) / 6, y + (h * j) / 4); if (t && t !== b && !b.contains(t) && !t.closest('#labels-layer,#hotspot-layer')) hit = true; }
  [b.style.left, b.style.top, b.style.right, b.style.bottom] = prev;
  return hit;
}
function placeLauncher(b) {
  if (!b.isConnected || b.dataset.v80Pinned === '1') return null;
  const rects = occupiedRects(b); const w = b.offsetWidth, h = b.offsetHeight, vw = innerWidth, vh = innerHeight, m = 8;
  const cur = b.getBoundingClientRect();
  if (b.dataset.v80Placed === '1' && overlapArea(cur, rects) === 0 && cur.right <= vw && cur.bottom <= vh && !paintedOver(b, cur.left, cur.top, w, h)) return { x: cur.left, y: cur.top, overlap: 0, kept: true };
  const xs = [...new Set([12, vw - w - 12, Math.round((vw - w) / 2), Math.round(vw * 0.25 - w / 2), Math.round(vw * 0.75 - w / 2), ...Array.from({ length: 12 }, (_, i) => Math.round(12 + (i * (vw - w - 24)) / 11))])].filter((x) => x >= 4 && x + w <= vw - 4);
  let best = null;
  for (const x of xs) for (let y = 60; y <= vh - h - m; y += 6) {
    const a = { left: x - 2, top: y - 2, right: x + w + 2, bottom: y + h + 2 }; let ov = overlapArea(a, rects);
    if (ov === 0 && paintedOver(b, x, y, w, h)) ov = 0.5; // something with a higher z-index paints here
    if (!best || ov < best.overlap) best = { x, y, overlap: ov };
    if (ov === 0) break;
  }
  // No zero-overlap slot (e.g. a full-screen modal/wardrobe is open): yield — hide until a slot frees up (re-checked every 4 s).
  b.style.visibility = best && best.overlap > 0 ? 'hidden' : '';
  if (best && best.overlap > 0) { b.dataset.v80Placed = '0'; b.dataset.v80Yielded = '1'; } else delete b.dataset.v80Yielded;
  if (best) { Object.assign(b.style, { left: best.x + 'px', top: best.y + 'px', right: 'auto', bottom: 'auto' }); b.dataset.v80Placed = '1'; b.dataset.v80OverlapPx = String(Math.round(best.overlap)); }
  return best;
}
function autoPlace(b) {
  const run = () => { try { placeLauncher(b); } catch { /* layout not ready */ } };
  requestAnimationFrame(run); setTimeout(run, 1500); setTimeout(run, 5000);
  const iv = setInterval(() => { if (!b.isConnected) return clearInterval(iv); run(); }, 4000);
  addEventListener('resize', () => { b.dataset.v80Placed = '0'; run(); });
}

function makeLauncher({ parcelId = null, host = 'DASHBOARD', inline = false, style = null, mode = null } = {}) {
  ensureCss();
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'v80r-launch ' + (inline ? 'v80r-inline' : 'v80r-float'); b.textContent = LAUNCH_LABEL;
  b.dataset.v80RemodelLaunch = host; b.setAttribute('aria-label', 'Open Remodel / 3D CAD Studio (AI + Manual)');
  if (style) { Object.assign(b.style, style); b.dataset.v80Pinned = '1'; } else if (!inline) autoPlace(b);
  b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openStudio({ parcelId, host, mode }); });
  S.stats.launchers.push(host);
  return b;
}
// Standalone dashboards (my_home.html, SW-336 harbor dock, …): one call, no duplicates.
export function mountRemodelLauncher({ parcelId = null, host = 'DASHBOARD', container = null, style = null, inline = false } = {}) {
  const exists = document.querySelector(`[data-v80-remodel-launch="${host}"]`);
  if (exists) return exists;
  const b = makeLauncher({ parcelId, host, inline: inline || Boolean(container), style });
  (container || document.body).appendChild(b);
  return b;
}
function injectIntoWorldDashboards() {
  const tryInject = () => {
    // Student Forge (.EDU) drawer — v78_marketplace_and_forge_hud.mjs re-renders its innerHTML on every open.
    const forgeClose = document.getElementById('btnCloseForge');
    if (forgeClose && !forgeClose.parentElement.parentElement.querySelector('[data-v80-remodel-launch="STUDENT_FORGE"]')) {
      const host = forgeClose.parentElement.parentElement; const row = document.createElement('div'); row.style.margin = '0 0 8px';
      row.appendChild(makeLauncher({ parcelId: 'USEE-PLOT-R1C1', host: 'STUDENT_FORGE', inline: true })); host.insertBefore(row, forgeClose.parentElement.nextSibling);
    }
    // Merchant storefront / real-estate tab — v80_unified_commerce_ui.mjs (Tab B action row).
    const claim = document.getElementById('v80c-claim-wa13');
    if (claim && !claim.parentElement.querySelector('[data-v80-remodel-launch="MERCHANT_STOREFRONT"]')) claim.parentElement.appendChild(makeLauncher({ parcelId: 'WA13-FREE-HOME-01', host: 'MERCHANT_STOREFRONT', inline: true }));
  };
  tryInject();
  S.observer = new MutationObserver(() => tryInject());
  S.observer.observe(document.body, { childList: true, subtree: true });
}

/* ------------------------------------------------------------------ shared world: published remodels near the player */
async function pollShared(force = false) {
  if (!S.world || !S.sharedGroup) return;
  const pos = (S.world.playerState && S.world.playerState.position) || { x: 0, z: 0 };
  const since = force ? 0 : S.pollSince;
  const r = await api(`${R}nearby?x=${Math.round(pos.x)}&z=${Math.round(pos.z)}&r=3&since=${since}`, { timeoutMs: 8000 });
  S.stats.pollCount++;
  if (r.status !== 200 || !r.body.ok) return;
  S.pollSince = r.body.maxSeq || S.pollSince;
  for (const w of r.body.withdrawn || []) { const g = S.sharedById.get(w.parcelId); if (g) { S.sharedGroup.remove(g); S.sharedById.delete(w.parcelId); } }
  for (const m of r.body.remodels || []) renderShared(m);
  S.stats.sharedRemodelsRendered = S.sharedById.size;
}
function renderShared(m) {
  const old = S.sharedById.get(m.parcelId); if (old) S.sharedGroup.remove(old);
  const matOf = makeMaterialResolver('world', null);
  const g = new THREE.Group(); g.name = 'V80_SHARED_REMODEL_' + m.parcelId; g.userData = { deltaId: m.deltaId, stateSha256: m.stateSha256, title: m.title };
  if (m.origin) g.position.fromArray(m.origin);
  for (const p of m.state.parts) g.add(buildPart(p, matOf, null));
  const light = new THREE.PointLight(kelvinToRgb(m.state.kelvin || 4000), 6, 30, 2); light.position.set(0, 6, 0); g.add(light);
  S.sharedGroup.add(g); S.sharedById.set(m.parcelId, g);
}
function buildPlotOutlines(scene) {
  const grp = new THREE.Group(); grp.name = 'V80_REMODEL_STUDIO_PLOTS_USEE001';
  const mat = new THREE.LineBasicMaterial({ color: 0xf5c85b, transparent: true, opacity: 0.55 });
  for (const p of core.listStaticParcels().filter((x) => x.kind === 'STUDIO_PLOT')) {
    const pts = [[-p.halfW, -p.halfD], [p.halfW, -p.halfD], [p.halfW, p.halfD], [-p.halfW, p.halfD], [-p.halfW, -p.halfD]].map(([x, z]) => new THREE.Vector3(p.origin[0] + x, 0.06, p.origin[2] + z));
    grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  }
  scene.add(grp); return grp;
}

/* ------------------------------------------------------------------ loader slot */
export async function mount(ctx = {}) {
  S.world = { scene: ctx.scene, camera: ctx.camera, renderer: ctx.renderer, playerState: ctx.playerState };
  ensureCss();
  // Living Matrix dashboard launcher: bottom-left above the mobile thumb zone; position verified for 0 px overlap.
  const isMobile = Math.min(window.innerWidth, window.innerHeight) < 600;
  const lb = makeLauncher({ host: 'LIVING_MATRIX', style: window.__v80RemodelLauncherStyle || null });
  if (isMobile) Object.assign(lb.style, { fontSize: '10.5px', padding: '7px 10px' });
  document.body.appendChild(lb);
  injectIntoWorldDashboards();
  let plots = null;
  if (ctx.scene) {
    S.sharedGroup = new THREE.Group(); S.sharedGroup.name = 'V80_SHARED_WORLD_REMODELS'; ctx.scene.add(S.sharedGroup);
    plots = buildPlotOutlines(ctx.scene);
    pollShared(true);
    S.pollTimer = setInterval(() => pollShared(false), POLL_MS);
    const tour = new URLSearchParams(location.search).get('tour');
    if (tour && /^RMD-/.test(tour)) api(R + 'tour?id=' + encodeURIComponent(tour)).then((r) => { if (r.status === 200) renderShared({ ...r.body.remodel, origin: r.body.remodel.origin || [ctx.playerState ? ctx.playerState.position.x : 0, 0, ctx.playerState ? ctx.playerState.position.z - 12 : 0] }); });
  }
  const apiOut = {
    open: openStudio, mountLauncher: mountRemodelLauncher, pollShared, sharedRemodels: () => [...S.sharedById.values()].map((g) => ({ name: g.name, ...g.userData })),
    focusParcel(parcelId, { hold = false } = {}) { // used by the second-client proof: put the citizen at the street edge looking at the parcel
      const p = core.getParcelSpec(parcelId); if (!p || !p.origin || !ctx.playerState) return false;
      ctx.playerState.position.set ? ctx.playerState.position.set(p.origin[0], p.origin[1] + 1.7, p.origin[2] + p.halfD + 14) : Object.assign(ctx.playerState.position, { x: p.origin[0], y: p.origin[1] + 1.7, z: p.origin[2] + p.halfD + 14 });
      if (ctx.camera) { ctx.camera.position.set(p.origin[0] + 10, p.origin[1] + 12, p.origin[2] + p.halfD + 26); ctx.camera.lookAt(p.origin[0], p.origin[1] + 3, p.origin[2]); }
      pollShared(true);
      if (hold && ctx.renderer && ctx.scene && ctx.camera) { // freeze the city loop and hold this inspection camera
        S.focusPrevPause = window.__v79PauseRaf; window.__v79PauseRaf = true; cancelAnimationFrame(S.focusRaf);
        const cam = ctx.camera.clone(); const tick = () => { S.focusRaf = requestAnimationFrame(tick); ctx.renderer.render(ctx.scene, cam); }; tick();
      }
      return true;
    },
    releaseFocus() { cancelAnimationFrame(S.focusRaf); S.focusRaf = 0; window.__v79PauseRaf = S.focusPrevPause; },
    update(dt) { if (S.sharedGroup) S.sharedGroup.traverse((o) => { if (o.userData.gearSpin) o.rotation.y += dt * 0.6 * o.userData.gearSpin; }); },
    dispose() {
      clearInterval(S.pollTimer); if (S.observer) S.observer.disconnect();
      if (S.sharedGroup && ctx.scene) ctx.scene.remove(S.sharedGroup); if (plots && ctx.scene) ctx.scene.remove(plots);
      document.querySelectorAll('[data-v80-remodel-launch]').forEach((b) => b.remove()); if (S.studio) S.studio.api.destroy();
    },
    placeLauncher: () => [...document.querySelectorAll('.v80r-float')].map((b) => placeLauncher(b)),
    stats: () => ({ ...S.stats, launchers: [...new Set(S.stats.launchers)], studioOpen: Boolean(S.studio && S.studio.root.style.display !== 'none'), apiBase: API_BASE, coreVersion: core.REMODEL_CORE_VERSION }),
  };
  window.__v80Remodel = apiOut;
  return apiOut;
}
export default mount;
