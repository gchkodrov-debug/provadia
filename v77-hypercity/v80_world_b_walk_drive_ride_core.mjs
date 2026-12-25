// /v77-hypercity/v80_world_b_walk_drive_ride_core.mjs
// PROVADIA v80 — World B shared core: unified Walk / Drive / Ride controller (E key + HUD button),
// first-person & chase cameras via window.__v79CameraOverride, walk zones in moving frames (bus/maglev/shuttle),
// GLB cache (first-party assets/vehicles_glb), live flagship-solver client (POST /api/all-softwares/execute),
// Regime-B 2-rail deed preview (PROVADIA Coin / Chain 777111 only — 0 fiat rails), procedural PBR textures.
// Imported by v80_vehicles_transit_and_drive_controller.mjs and v80_starport_shuttle_and_orbital_city.mjs
// (ES-module singleton). Peaceful civilian content only. A PROVADIA Production.

let THREE = null;
const core = {
  ready: false, ctx: null, mode: 'idle', zones: new Map(), interactables: [], activeZone: null,
  local: null, yaw: 0, pitch: -0.05, camMode: 'first', keys: {}, frame: -1, drag: null,
  drive: null, ride: null, cinematic: null, hud: null, prompt: null, nearest: null, listeners: [],
  telemetryPanels: {}, glbCache: new Map(), turbo: false, solverLog: [], deedButtons: [], errors: [],
  onFrame: new Set(), lastDt: 0.016, apiBase: ''
};
export function getCore() { return core; }

export function initCore(ctx) {
  if (core.ready) return core;
  THREE = ctx.THREE;
  core.ctx = ctx;
  core.local = new THREE.Vector3();
  core.turbo = !!(window.__v79TurboTier || /SwiftShader|llvmpipe|Software/i.test(String(window.__v79GlRenderer || '')));
  const h = location.hostname;
  core.apiBase = typeof window.__v80ApiBase === 'string' ? window.__v80ApiBase
    : (h === 'provadiacoin.com' || h === 'www.provadiacoin.com' || h.endsWith('.github.io')) ? 'https://api.provadiacoin.com' : '';
  installInput();
  buildHud();
  core.ready = true;
  return core;
}

// ------------------------------------------------------------------ input
const MOVE_KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift', 'e', 'c', 'f', 'q', 'r']);
function isActive() { return core.mode !== 'idle'; }
function installInput() {
  const onDown = (e) => {
    if (!isActive()) return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    const k = e.key.toLowerCase();
    if (!MOVE_KEYS.has(k)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (core.keys[k]) return;
    core.keys[k] = true;
    if (k === 'e') activateNearest();
    if (k === 'c') toggleCamera();
  };
  const onUp = (e) => { const k = e.key.toLowerCase(); if (core.keys[k]) { core.keys[k] = false; if (isActive() && MOVE_KEYS.has(k)) e.stopImmediatePropagation(); } };
  window.addEventListener('keydown', onDown, true);
  window.addEventListener('keyup', onUp, true);
  core.listeners.push(['keydown', onDown, true], ['keyup', onUp, true]);
  // mobile arrows (index's window.holdKey) — capture while World B owns control
  const origHold = window.holdKey;
  core.origHold = origHold;
  window.holdKey = function (k, state) {
    if (isActive()) { core.keys[String(k).toLowerCase()] = !!state; return; }
    return typeof origHold === 'function' ? origHold(k, state) : undefined;
  };
  const el = core.ctx.renderer.domElement;
  const pd = (e) => { if (!isActive()) return; core.drag = { x: e.clientX, y: e.clientY }; };
  const pm = (e) => {
    if (!isActive() || !core.drag) return;
    const dx = e.clientX - core.drag.x, dy = e.clientY - core.drag.y; core.drag = { x: e.clientX, y: e.clientY };
    if (core.drive) { core.drive.orbitYaw = (core.drive.orbitYaw || 0) - dx * 0.006; core.drive.orbitPitch = Math.max(-0.2, Math.min(0.9, (core.drive.orbitPitch || 0.18) + dy * 0.004)); return; }
    core.yaw -= dx * 0.0042; core.pitch = Math.max(-1.25, Math.min(1.2, core.pitch - dy * 0.0035));
  };
  const pu = () => { core.drag = null; };
  el.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu);
  core.listeners.push(['pointermove', pm, false], ['pointerup', pu, false]);
  core.domListeners = [[el, 'pointerdown', pd]];
}
export function disposeCore() {
  for (const [ev, fn, cap] of core.listeners) window.removeEventListener(ev, fn, cap);
  for (const [el, ev, fn] of core.domListeners || []) el.removeEventListener(ev, fn);
  if (core.origHold) window.holdKey = core.origHold;
  if (core.hud) core.hud.remove();
  releaseControl();
  core.ready = false;
}
function clearIndexKeys() { if (typeof core.origHold === 'function') for (const k of ['w', 'a', 's', 'd']) try { core.origHold(k, false); } catch (_) { } }

// ------------------------------------------------------------------ zones & interactables
// zone: { id, frame:Object3D|null, rects:[{x0,z0,x1,z1,y}], label, cam:'first'|'third', eye:1.62, speed:3.4, onEnter, onExit }
export function addZone(z) { core.zones.set(z.id, { eye: 1.62, speed: 3.6, cam: 'first', ...z }); return z; }
export function addInteractable(it) { core.interactables.push({ radius: 3, enabled: () => true, ...it }); return it; }
export function removeInteractables(pred) { core.interactables = core.interactables.filter((i) => !pred(i)); }

export function enterZone(id, spawn = null) {
  const z = core.zones.get(id); if (!z) return false;
  if (core.activeZone && core.activeZone !== z && core.activeZone.onExit) try { core.activeZone.onExit(); } catch (_) { }
  core.drive = null; core.ride = null; core.cinematic = null;
  core.activeZone = z; core.mode = 'walk';
  const s = spawn || z.spawn || { x: ((z.rects[0].x0 ?? 0) + (z.rects[0].x1 ?? 0)) / 2, z: ((z.rects[0].z0 ?? 0) + (z.rects[0].z1 ?? 0)) / 2, yaw: 0 };
  core.local.set(s.x, rectY(z, s.x, s.z), s.z);
  if (typeof s.yaw === 'number') core.yaw = s.yaw;
  core.pitch = typeof s.pitch === 'number' ? s.pitch : -0.05;
  clearIndexKeys();
  if (z.onEnter) try { z.onEnter(); } catch (_) { }
  syncPlayer();
  setHudMode();
  return true;
}
function rectAt(z, x, zz) { for (const r of z.rects) { if (r.r1 !== undefined) { const d = Math.hypot(x - (r.cx || 0), zz - (r.cz || 0)); if (d >= r.r0 && d <= r.r1) return r; continue; } if (x >= r.x0 && x <= r.x1 && zz >= r.z0 && zz <= r.z1) return r; } return null; }
function rectY(z, x, zz) { const r = rectAt(z, x, zz); if (!r) return core.local ? core.local.y : 0; return typeof r.yFn === 'function' ? r.yFn(x, zz) : (r.y || 0); }

export function releaseControl(pos) {
  if (core.activeZone && core.activeZone.onExit) try { core.activeZone.onExit(); } catch (_) { }
  core.mode = 'idle'; core.activeZone = null; core.drive = null; core.ride = null; core.cinematic = null;
  window.__v79CameraOverride = null;
  for (const k of Object.keys(core.keys)) core.keys[k] = false;
  if (pos && core.ctx?.playerState) core.ctx.playerState.position.set(pos.x, pos.y || 0, pos.z);
  if (core.ctx?.playerActor?.root) core.ctx.playerActor.root.visible = true;
  setHudMode();
}

// world position of the player (eye = +zone.eye)
const _v = () => new THREE.Vector3();
export function playerWorld(out = _v()) {
  const z = core.activeZone; out.copy(core.local);
  if (z && z.frame) { z.frame.updateWorldMatrix(true, false); out.applyMatrix4(z.frame.matrixWorld); }
  return out;
}
function frameYaw(z) {
  if (!z || !z.frame) return 0;
  const q = new THREE.Quaternion(); z.frame.getWorldQuaternion(q);
  const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); return Math.atan2(f.x, f.z);
}
function syncPlayer() {
  const ps = core.ctx.playerState; if (!ps) return;
  const p = playerWorld(); ps.position.set(p.x, p.y, p.z);
  if (core.ctx.playerActor?.root) core.ctx.playerActor.root.rotation.y = core.yaw + frameYaw(core.activeZone);
}

// ------------------------------------------------------------------ camera
export function setCinematic(pos, look, opts = {}) {
  core.cinematic = { pos: pos.slice ? pos.slice() : [pos.x, pos.y, pos.z], look: look.slice ? look.slice() : [look.x, look.y, look.z], showPlayer: !!opts.showPlayer };
  if (core.mode === 'idle') core.mode = 'cinematic';
  applyOverride(core.cinematic.pos, core.cinematic.look, core.cinematic.showPlayer);
}
export function clearCinematic() { core.cinematic = null; if (core.mode === 'cinematic') releaseControl(); }
function applyOverride(pos, look, showPlayer) {
  window.__v79CameraOverride = { pos, look, showPlayer: !!showPlayer };
  const cam = core.ctx.camera; cam.position.set(pos[0], pos[1], pos[2]); cam.lookAt(look[0], look[1], look[2]);
}
function toggleCamera() {
  if (core.drive) { core.drive.cam = core.drive.cam === 'cockpit' ? 'chase' : 'cockpit'; setHudMode(); return; }
  core.camMode = core.camMode === 'first' ? 'third' : 'first'; setHudMode();
}

// ------------------------------------------------------------------ frame tick (runs once per frame)
export function tick(dt) {
  const f = core.ctx?.renderer?.info?.render?.frame ?? Math.round(performance.now() / 8);
  if (f === core.frame) return; core.frame = f; core.lastDt = dt;
  for (const fn of core.onFrame) try { fn(dt); } catch (err) { if (core.errors.length < 5) core.errors.push(String(err)); }
  if (core.mode === 'idle') { updatePrompt(null); return; }
  if (core.cinematic && core.mode === 'cinematic') { applyOverride(core.cinematic.pos, core.cinematic.look, core.cinematic.showPlayer); updatePrompt(null); return; }
  clearIndexKeys();
  if (core.drive) { driveFrame(dt); }
  else if (core.ride) { rideFrame(dt); }
  else if (core.activeZone) { walkFrame(dt); }
  if (core.cinematic) applyOverride(core.cinematic.pos, core.cinematic.look, core.cinematic.showPlayer);
  findNearest();
}
function walkFrame(dt) {
  const z = core.activeZone; const k = core.keys;
  const fwd = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0);
  const side = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  if (k.q) core.yaw += dt * 1.8; if (k.r) core.yaw -= dt * 1.8;
  if (fwd || side) {
    const sp = z.speed * (k.shift ? 2.0 : 1) * dt;
    const fx = Math.sin(core.yaw), fz = Math.cos(core.yaw), rx = -Math.cos(core.yaw), rz = Math.sin(core.yaw);
    let dx = fx * fwd + rx * side, dz = fz * fwd + rz * side; const l = Math.hypot(dx, dz) || 1; dx = dx / l * sp; dz = dz / l * sp;
    const inside = !!rectAt(z, core.local.x, core.local.z);
    const ok = (x, zz) => !inside || !!rectAt(z, x, zz);
    if (ok(core.local.x + dx, core.local.z + dz)) { core.local.x += dx; core.local.z += dz; }
    else if (ok(core.local.x + dx, core.local.z)) core.local.x += dx;
    else if (ok(core.local.x, core.local.z + dz)) core.local.z += dz;
    core.local.y = rectY(z, core.local.x, core.local.z);
  }
  syncPlayer();
  const eyeL = new THREE.Vector3(core.local.x, core.local.y + z.eye, core.local.z);
  const yawW = core.yaw + frameYaw(z);
  const dir = new THREE.Vector3(Math.sin(yawW) * Math.cos(core.pitch), Math.sin(core.pitch), Math.cos(yawW) * Math.cos(core.pitch));
  const eye = eyeL.clone(); if (z.frame) eye.applyMatrix4(z.frame.matrixWorld);
  if (core.camMode === 'third' && !z.noThird) {
    const back = eye.clone().addScaledVector(dir, -3.2).add(new THREE.Vector3(0, 0.5, 0));
    applyOverride(back.toArray(), eye.clone().addScaledVector(dir, 2).toArray(), true);
  } else {
    applyOverride(eye.toArray(), eye.clone().add(dir).toArray(), false);
  }
}
// drive: core.drive = { vehicle:{update(dt,input)->void, cameraTargets()->{cockpit:{pos,look}, chase:{pos,look}}, canExit()}, cam }
export function startDrive(vehicle, opts = {}) {
  if (core.activeZone && core.activeZone.onExit) try { core.activeZone.onExit(); } catch (_) { }
  core.activeZone = null; core.ride = null; core.cinematic = null;
  core.drive = { vehicle, cam: opts.cam || 'chase', orbitYaw: 0, orbitPitch: 0.18 };
  core.mode = 'drive'; clearIndexKeys(); setHudMode();
}
function driveFrame(dt) {
  const k = core.keys; const v = core.drive.vehicle;
  const input = {
    throttle: k.w || k.arrowup ? 1 : 0, brake: k.s || k.arrowdown ? 1 : 0,
    steer: (k.a || k.arrowleft ? 1 : 0) - (k.d || k.arrowright ? 1 : 0), handbrake: !!k[' ']
  };
  v.update(dt, input);
  const t = v.cameraTargets(core.drive);
  const c = core.drive.cam === 'cockpit' ? t.cockpit : t.chase;
  applyOverride(c.pos, c.look, core.drive.cam !== 'cockpit');
  if (core.ctx.playerState && t.seatWorld) core.ctx.playerState.position.set(t.seatWorld[0], t.seatWorld[1], t.seatWorld[2]);
  updateDriveHud(v);
}
export function endDrive() { const v = core.drive?.vehicle; core.drive = null; if (v && v.onExit) v.onExit(); }
// ride: core.ride = { frame:Object3D, seatLocal:Vector3, yawLocal, label, onStand, hud() }
export function startRide(r) {
  if (core.activeZone && core.activeZone.onExit && r.keepZone !== true) try { core.activeZone.onExit(); } catch (_) { }
  core.drive = null; core.cinematic = null; core.ride = { ...r }; core.mode = 'ride';
  core.yaw = 0; core.pitch = -0.08; clearIndexKeys(); setHudMode();
}
function rideFrame() {
  const r = core.ride; r.frame.updateWorldMatrix(true, false);
  const eye = r.seatLocal.clone().add(new THREE.Vector3(0, r.eye ?? 1.15, 0)).applyMatrix4(r.frame.matrixWorld);
  const yawW = (r.yawLocal || 0) + core.yaw + frameYaw({ frame: r.frame });
  const dir = new THREE.Vector3(Math.sin(yawW) * Math.cos(core.pitch), Math.sin(core.pitch), Math.cos(yawW) * Math.cos(core.pitch));
  if (core.ctx.playerState) core.ctx.playerState.position.set(eye.x, eye.y - 1.15, eye.z);
  if (r.camFn) { const c = r.camFn(eye, dir); applyOverride(c.pos, c.look, !!c.showPlayer); }
  else applyOverride(eye.toArray(), eye.clone().add(dir).toArray(), false);
  if (r.hud) updateRideHud(r.hud());
}

// ------------------------------------------------------------------ interaction prompt
function findNearest() {
  const p = playerWorld(new THREE.Vector3());
  if (core.drive) { const v = core.drive.vehicle; core.nearest = v.canExit && v.canExit() ? { label: 'EXIT VEHICLE', action: () => v.exit() } : null; updatePrompt(core.nearest); return; }
  if (core.ride) { core.nearest = core.ride.standLabel ? { label: core.ride.standLabel, action: () => core.ride.onStand() } : null; if (core.ride.extraAction) core.nearest = core.ride.extraAction() || core.nearest; updatePrompt(core.nearest); return; }
  let best = null, bd = Infinity; const tmp = new THREE.Vector3();
  for (const it of core.interactables) {
    if (it.zone && (!core.activeZone || core.activeZone.id !== it.zone)) continue;
    if (!it.enabled()) continue;
    it.getWorldPos(tmp); const d = tmp.distanceTo(p);
    if (d < it.radius && d < bd) { bd = d; best = it; }
  }
  core.nearest = best; updatePrompt(best);
}
export function activateNearest() { const n = core.nearest; if (n && typeof n.action === 'function') { try { n.action(); } catch (err) { console.warn('[v80-worldB] action', err && err.message); } } }

// ------------------------------------------------------------------ HUD
const GOLD = '#f5c85b';
function buildHud() {
  if (document.getElementById('v80-worldb-hud')) { core.hud = document.getElementById('v80-worldb-hud'); return; }
  const hud = document.createElement('div');
  hud.id = 'v80-worldb-hud';
  hud.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:60;font:12px/1.35 Inter,system-ui,sans-serif;color:#f6f1e7;';
  hud.innerHTML = `
  <button id="v80b-ebtn" type="button" style="display:none;position:fixed;left:50%;bottom:92px;transform:translateX(-50%);pointer-events:auto;background:linear-gradient(135deg,#f5c85b,#c9972b);color:#07090f;border:0;border-radius:22px;padding:9px 18px;font-weight:800;letter-spacing:.04em;box-shadow:0 10px 28px rgba(0,0,0,.55);cursor:pointer;max-width:86vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></button>
  <div id="v80b-mode" style="display:none;position:fixed;left:12px;bottom:14px;pointer-events:auto;background:rgba(6,10,18,.86);border:1px solid rgba(245,200,91,.5);border-radius:12px;padding:7px 10px;max-width:min(380px,calc(100vw - 24px));backdrop-filter:blur(12px)">
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
      <b id="v80b-mode-label" style="color:${GOLD};letter-spacing:.05em">WORLD B</b>
      <button data-v80b="cam" type="button" style="background:#0d1424;color:#00e5ff;border:1px solid #00e5ff;border-radius:7px;padding:3px 7px;font-size:11px;cursor:pointer">CAM (C)</button>
      <button data-v80b="deed" type="button" style="display:none;background:#1e1607;color:${GOLD};border:1px solid ${GOLD};border-radius:7px;padding:3px 7px;font-size:11px;cursor:pointer">DEED · COIN / 777111</button>
      <button data-v80b="skip" type="button" style="display:none;background:#0d1424;color:#a7f3d0;border:1px solid #10b981;border-radius:7px;padding:3px 7px;font-size:11px;cursor:pointer">NEXT STOP</button>
      <button data-v80b="home" type="button" style="background:#172136;color:#f6f1e7;border:1px solid rgba(245,200,91,.45);border-radius:7px;padding:3px 7px;font-size:11px;cursor:pointer">BOULEVARD</button>
    </div>
    <div id="v80b-help" style="color:#cbd5e1;font-size:10.5px;margin-top:4px"></div>
  </div>
  <div id="v80b-telemetry" style="display:none;position:fixed;right:12px;bottom:14px;pointer-events:auto;width:min(300px,calc(100vw - 24px));background:rgba(5,9,16,.88);border:1px solid rgba(0,229,255,.45);border-radius:12px;padding:8px 10px;font:11px/1.4 ui-monospace,Menlo,monospace;color:#bfefff;backdrop-filter:blur(12px)"></div>`;
  document.body.appendChild(hud);
  core.hud = hud;
  core.prompt = hud.querySelector('#v80b-ebtn');
  core.prompt.onclick = () => activateNearest();
  hud.querySelector('[data-v80b="cam"]').onclick = () => toggleCamera();
  hud.querySelector('[data-v80b="home"]').onclick = () => { if (typeof core.onHome === 'function') core.onHome(); else releaseControl({ x: 0, y: 0, z: 18 }); };
  hud.querySelector('[data-v80b="deed"]').onclick = () => { if (core.deedContext) openRegimeBDeed(core.deedContext); };
  hud.querySelector('[data-v80b="skip"]').onclick = () => { if (typeof core.onSkip === 'function') core.onSkip(); };
}
function updatePrompt(n) {
  if (!core.prompt) return;
  if (!n) { core.prompt.style.display = 'none'; return; }
  core.prompt.style.display = 'block';
  const txt = `E · ${n.label}`; if (core.prompt.textContent !== txt) core.prompt.textContent = txt;
}
export function setHudMode() {
  if (!core.hud) return;
  const m = core.hud.querySelector('#v80b-mode'); const lab = core.hud.querySelector('#v80b-mode-label'); const help = core.hud.querySelector('#v80b-help');
  const active = core.mode !== 'idle' && core.mode !== 'cinematic';
  m.style.display = active ? 'block' : 'none';
  if (!active) { core.hud.querySelector('#v80b-telemetry').style.display = 'none'; return; }
  const zoneLabel = core.activeZone?.label || '';
  if (core.drive) { lab.textContent = `DRIVE · ${core.drive.vehicle.label || ''} · ${core.drive.cam === 'cockpit' ? 'COCKPIT' : '360° CHASE'}`; help.textContent = 'W/S throttle·brake · A/D steer · SPACE handbrake · drag = orbit camera · C cockpit/chase · E exit (stopped)'; }
  else if (core.ride) { lab.textContent = `RIDE · ${core.ride.label || ''}`; help.textContent = 'Drag to look around · E stand up / exit'; }
  else { lab.textContent = `WALK · ${zoneLabel}`; help.textContent = `WASD walk · SHIFT run · drag look · C ${core.camMode === 'first' ? '3rd-person' : '1st-person'} · E interact`; }
  const deedBtn = core.hud.querySelector('[data-v80b="deed"]'); deedBtn.style.display = core.deedContext ? 'inline-block' : 'none';
  const skip = core.hud.querySelector('[data-v80b="skip"]'); skip.style.display = core.skipLabel ? 'inline-block' : 'none'; if (core.skipLabel) skip.textContent = core.skipLabel;
}
export function setDeedContext(d) { core.deedContext = d; setHudMode(); }
export function setSkip(label, fn) { core.skipLabel = label; core.onSkip = fn; setHudMode(); }
export function setTelemetry(html) {
  if (!core.hud) return; const t = core.hud.querySelector('#v80b-telemetry');
  if (!html) { t.style.display = 'none'; return; }
  t.style.display = 'block'; if (t.__last !== html) { t.innerHTML = html; t.__last = html; }
}
function updateDriveHud(v) { if (v.hud) setTelemetry(v.hud()); }
function updateRideHud(html) { setTelemetry(html); }

// ------------------------------------------------------------------ GLB cache
let gltfLoaderPromise = null;
export async function loadGLB(url) {
  if (core.glbCache.has(url)) return core.glbCache.get(url);
  const p = (async () => {
    if (!gltfLoaderPromise) gltfLoaderPromise = import('three/addons/loaders/GLTFLoader.js').then((m) => new m.GLTFLoader());
    const loader = await gltfLoaderPromise;
    const gl = await loader.loadAsync(url);
    tuneMaterials(gl.scene);
    return gl;
  })();
  core.glbCache.set(url, p);
  return p;
}
let envTex = null;
export function getEnvMap() {
  if (envTex) return envTex;
  const sceneEnv = core.ctx.scene.environment; if (sceneEnv) { envTex = sceneEnv; return envTex; }
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 128); grd.addColorStop(0, '#2a5a8f'); grd.addColorStop(0.45, '#a9c8e2'); grd.addColorStop(0.52, '#fff0c4'); grd.addColorStop(0.62, '#b89a6a'); grd.addColorStop(1, '#2d2318');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 128);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(core.ctx.renderer); envTex = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose();
  return envTex;
}
function tuneMaterials(root) {
  const env = getEnvMap();
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m || m.__v80tuned) continue; m.__v80tuned = true;
      if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, 0.32); m.depthWrite = false; }
      if (m.transparent) { m.depthWrite = false; }
      if (!m.envMap) { m.envMap = env; m.envMapIntensity = core.turbo ? 0.9 : 1.0; }
      if (core.turbo && m.clearcoat) { m.clearcoat = Math.min(m.clearcoat, 0.6); }
      m.needsUpdate = true;
    }
  });
}
export function cloneGLB(gl) { const c = gl.scene.clone(true); return c; }
export function vehicleExtras(root) { let pv = null; root.traverse((o) => { if (!pv && o.userData && o.userData.provadiaVehicle) pv = o.userData.provadiaVehicle; }); return pv || {}; }
export function findNodes(root, re) { const out = []; root.traverse((o) => { if (re.test(o.name)) out.push(o); }); return out; }

// ------------------------------------------------------------------ live flagship solver client (real API, cached per input)
const solverCache = new Map(); const solverInflight = new Map();
export async function runSolver(sku, input) {
  const key = sku + JSON.stringify(input);
  if (solverCache.has(key)) return solverCache.get(key);
  if (solverInflight.has(key)) return solverInflight.get(key);
  const t0 = performance.now();
  const p = fetch(core.apiBase + '/api/all-softwares/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sku, input }) })
    .then((r) => r.json().then((j) => ({ status: r.status, j })))
    .then(({ status, j }) => {
      const out = j && j.deterministicOutput ? j.deterministicOutput : null;
      const rec = { sku, input, ok: !!(out && out.ok), httpStatus: status, roundTripMs: Math.round(performance.now() - t0), output: out, error: out ? null : (j && (j.errorCode || j.error)) || 'no deterministicOutput' };
      core.solverLog.push({ sku, ok: rec.ok, httpStatus: status, roundTripMs: rec.roundTripMs, domainAlgorithm: out?.domainAlgorithm || null, atMs: Math.round(performance.now()) });
      if (core.solverLog.length > 60) core.solverLog.shift();
      solverCache.set(key, rec); solverInflight.delete(key); return rec;
    })
    .catch((err) => { solverInflight.delete(key); const rec = { sku, input, ok: false, error: String(err && err.message || err) }; core.solverLog.push({ sku, ok: false, error: rec.error }); return rec; });
  solverInflight.set(key, p);
  return p;
}
export const fmt = (x, d = 1) => (typeof x === 'number' && isFinite(x) ? x.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }) : '—');

// ------------------------------------------------------------------ Regime-B 2-rail deed preview (PROVADIA Coin / Chain 777111 only)
const FIAT_RAILS = ['STRIPE_LIVE', 'PAYPAL_LIVE'];
// serverItemType: Track-2 asset type enforced server-side by :4578 REGIME_B_TYPES (vehicle / vessel / aircraft / shuttle_berth / naval_asset)
export function openRegimeBDeed({ skuId, title, assetType, serverItemType = null }) {
  const rec = { skuId, title, assetType, serverItemType, regime: 'REGIME_B_CRYPTO_ONLY', rails: ['SOLANA_PROVADIA_COIN', 'CHAIN_777111'], openedAtMs: Math.round(performance.now()), via: null, fiatButtonsRendered: null };
  if (typeof window.openProvadiaCheckout === 'function') {
    try { window.openProvadiaCheckout({ skuId, title, itemType: serverItemType || assetType, itemCategory: serverItemType || assetType, assetType, regime: 'REGIME_B_CRYPTO_ONLY' }); } catch (_) { }
    const modal = document.getElementById('v79-live-4rail-checkout-modal');
    if (modal) {
      // v79 classifier does not yet know vehicle/orbital asset types — enforce Regime B here (0 fiat rails).
      let removed = 0;
      modal.querySelectorAll('.v79-rail-btn').forEach((b) => { if (FIAT_RAILS.includes(b.getAttribute('data-rail'))) { b.remove(); removed++; } });
      if (removed && !modal.querySelector('[data-v80-regime-b]')) {
        const note = document.createElement('div'); note.setAttribute('data-v80-regime-b', '1');
        note.style.cssText = 'grid-column:1/-1;background:#1e1607;border:1px solid rgba(245,200,91,0.5);color:#fde68a;padding:8px 10px;border-radius:9px;font-size:11.5px;margin-bottom:8px;';
        note.innerHTML = `<b>Regime B Sovereign Asset Law:</b> ${escapeHtml(assetType)} deeds settle only on Solana PROVADIA Coin or Sovereign Chain 777111 (0 fiat rails).`;
        const grid = modal.querySelector('.v79-rail-btn')?.parentElement; if (grid) grid.prepend(note);
      }
      rec.via = 'v79-checkout-ui'; rec.fiatButtonsRemovedByRegimeBGuard = removed;
      rec.fiatButtonsRendered = modal.querySelectorAll('.v79-rail-btn[data-rail="STRIPE_LIVE"],.v79-rail-btn[data-rail="PAYPAL_LIVE"]').length;
      rec.cryptoButtonsRendered = modal.querySelectorAll('.v79-rail-btn[data-rail="SOLANA_PROVADIA_COIN"],.v79-rail-btn[data-rail="CHAIN_777111"]').length;
    }
  }
  if (!rec.via) { renderFallbackDeed(rec); }
  core.deedButtons.push(rec);
  return rec;
}
function escapeHtml(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function renderFallbackDeed(rec) {
  let m = document.getElementById('v80-regime-b-deed-modal');
  if (!m) { m = document.createElement('div'); m.id = 'v80-regime-b-deed-modal'; document.body.appendChild(m); }
  m.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9940;width:460px;max-width:94vw;background:rgba(6,10,18,.98);border:1.5px solid #f5c85b;border-radius:16px;padding:16px;color:#f6f1e7;font:12.5px/1.45 Inter,system-ui,sans-serif;box-shadow:0 28px 72px rgba(0,0,0,.9)';
  m.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#f5c85b">REGIME B DEED PREVIEW · 2 RAILS</b><button type="button" id="v80-deed-x" style="background:#172136;color:#f6f1e7;border:1px solid #f5c85b;border-radius:7px;padding:3px 9px;cursor:pointer">X</button></div>
  <div style="font-family:monospace;color:#94a3b8;font-size:10.5px;margin-top:6px">SKU ${escapeHtml(rec.skuId)} · ${escapeHtml(rec.assetType)} · REGIME_B_CRYPTO_ONLY</div>
  <div style="font-size:14px;font-weight:800;margin:4px 0 10px">${escapeHtml(rec.title)}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
   <button type="button" class="v80-rail" data-rail="SOLANA_PROVADIA_COIN" style="background:linear-gradient(135deg,#0d2b24,#115e59);color:#a7f3d0;border:1px solid #14b8a6;border-radius:10px;padding:10px;font-weight:800">SOLANA PROVADIA COIN</button>
   <button type="button" class="v80-rail" data-rail="CHAIN_777111" style="background:linear-gradient(135deg,#2a2008,#47350b);color:#fde68a;border:1px solid #f5c85b;border-radius:10px;padding:10px;font-weight:800">SOVEREIGN CHAIN 777111</button>
  </div><div style="margin-top:8px;color:#fde68a;font-size:11px">0 fiat rails (Regime B). Preview only — checkout is armed by the unified commerce lane; prices are always server-side.</div>`;
  m.querySelector('#v80-deed-x').onclick = () => m.remove();
  rec.via = 'v80-fallback-2rail'; rec.fiatButtonsRendered = 0; rec.cryptoButtonsRendered = 2;
}

// ------------------------------------------------------------------ procedural textures (canvas; deterministic hash — visual only)
export function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function fbm(x, y, o = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; } return s; }
const texCache = new Map();
export function canvasTexture(key, size, draw, { srgb = true, repeat = [1, 1], aniso = 4 } = {}) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  draw(g, size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = core.turbo ? 1 : aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t); return t;
}
// height-field -> normal map canvas
export function normalTextureFromHeight(key, size, hfn, strength = 2) {
  return canvasTexture(key, size, (g, s) => {
    const h = new Float32Array(s * s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) h[y * s + x] = hfn(x / s, y / s);
    const img = g.createImageData(s, s); const at = (x, y) => h[((y + s) % s) * s + ((x + s) % s)];
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength; const l = Math.hypot(dx, dy, 1);
      const o = (y * s + x) * 4; img.data[o] = (-dx / l * 0.5 + 0.5) * 255; img.data[o + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, { srgb: false });
}
// shared PBR materials (World A library used when present)
const matCache = new Map();
export function mat(name) {
  if (matCache.has(name)) return matCache.get(name);
  const lib = core.ctx.v80?.pbr || window.__v80Apis?.pbr;
  const map = { gold: 'polishedGold', brushedGold: 'brushedGold', marble: 'calacattaMarble', obsidian: 'obsidianMarble', travertine: 'travertine', walnut: 'walnut', titanium: 'brushedTitanium' };
  let m = null;
  try { if (lib && typeof lib.get === 'function' && map[name]) m = lib.get(map[name]); } catch (_) { m = null; }
  if (!m) m = makeOwnMaterial(name);
  if (m && !m.envMap && (m.metalness > 0.3 || name === 'glass')) { m.envMap = getEnvMap(); }
  matCache.set(name, m); return m;
}
function makeOwnMaterial(name) {
  const env = getEnvMap();
  switch (name) {
    case 'gold': return new THREE.MeshStandardMaterial({ color: 0xf2c46a, metalness: 1, roughness: 0.22, envMap: env });
    case 'brushedGold': return new THREE.MeshStandardMaterial({ color: 0xe0b25c, metalness: 1, roughness: 0.38, envMap: env });
    case 'marble': return new THREE.MeshStandardMaterial({ map: marbleTex('calacatta', '#f3efe7', '#8f8577'), roughness: 0.28, metalness: 0.02, envMap: env, envMapIntensity: 0.6 });
    case 'obsidian': return new THREE.MeshStandardMaterial({ map: marbleTex('obsidian', '#101116', '#b08d48'), roughness: 0.2, metalness: 0.1, envMap: env, envMapIntensity: 0.9 });
    case 'travertine': return new THREE.MeshStandardMaterial({ map: marbleTex('travertine', '#d8c9ac', '#a8946f'), roughness: 0.55 });
    case 'walnut': return new THREE.MeshStandardMaterial({ color: 0x4a2a14, roughness: 0.35, metalness: 0.05 });
    case 'titanium': return new THREE.MeshStandardMaterial({ color: 0x9da2a8, metalness: 0.9, roughness: 0.3, envMap: env });
    case 'glass': return new THREE.MeshPhysicalMaterial({ color: 0xcfefff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.2, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.5, envMap: env, side: THREE.DoubleSide, depthWrite: false });
    default: return new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.5 });
  }
}
export function marbleTex(key, base, vein) {
  return canvasTexture('marble:' + key, 256, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    const img = g.getImageData(0, 0, s, s); const vc = hexRgb(vein); const bc = hexRgb(base);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const n = fbm(x / 45, y / 45, 4); const vv = Math.abs(Math.sin((x / s) * 6 + n * 9 + (y / s) * 3));
      const t = Math.pow(1 - vv, 14) * 0.9 + vnoise(x / 10, y / 10) * 0.08;
      const o = (y * s + x) * 4; for (let c = 0; c < 3; c++) img.data[o + c] = bc[c] + (vc[c] - bc[c]) * Math.min(1, t);
    }
    g.putImageData(img, 0, 0);
  }, { repeat: [1, 1] });
}
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
