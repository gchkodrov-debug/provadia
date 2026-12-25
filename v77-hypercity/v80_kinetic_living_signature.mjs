// /v77-hypercity/v80_kinetic_living_signature.mjs
// PROVADIA v80 — PROVADIA Living Signature · "Secret Second Life" [K] · Sovereign Kinetic Morph [M] · ?present=<projectId>
// Slot module for v80_overhaul_loader.mjs:  mount(ctx) -> { update(dt), dispose(), stats() }
//
// Seven-Stage Horological Awakening: 0 PRESENT -> 1 AWAKEN -> 2 SEPARATE -> 3 REVEAL -> 4 EXPLAIN -> 5 DEMONSTRATE -> 6 REASSEMBLE
// "The Artifact Becomes the Architecture."
//   (a) unfolding buildings / monuments (recovered G-A1-06 MECH-01/02/04/08 GLBs + an existing landmark), golden Horological Crest
//   (b) golden wall seals in WA13 / WA26 / T1 penthouse / orbital suite -> counterweighted hidden sanctum (MECH-05 parts)
//   (c) MECH-06 self-assembling 9-voussoir bridge + MECH-03 gyroscopic floating platform at the Kinetic Lagoon (zero-slip carry)
//   (d) [✨ KINETIC CUTAWAY & WING MORPH] for vehicles / shuttle / orbital ark / SW-336 hull
//   (e) [⚡ SOVEREIGN KINETIC MORPH] for the Model #1 / #2 golden cyborgs, Ivo and the FC-021 companions
//   (f) 3D hyper-objects: counter-clockwise zero-gravity accordion breathing + click-to-separate 7-stage inspection
// Engine: ./v80_kinetic_engine_core.mjs (deterministic 240 Hz fixed step, quintic 6t^5-15t^4+10t^3, exact rest snap,
// single-tick anti-pinch, swept-capsule <= 0.080 m, safe recovery pose, prefers-reduced-motion instant snap).
// A PROVADIA Production.

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as WB from './v80_world_b_walk_drive_ride_core.mjs';
import {
  KINETIC_CORE_VERSION, KineticRig, KineticMechanism, SEVEN_STAGES, FIXED_DT, quintic, clamp01,
  occupies, sweepCapsule, carryOnDeck, resolveSafeRecoveryPose, barrierActive, BARRIER_OPENNESS,
  parsePresentParam, buildPresentLink, PRESENT_PROFILES, breathing, transformError
} from './v80_kinetic_engine_core.mjs';

export const V80_KINETIC_VERSION = '80.0.0-kinetic-living-signature';
const ASSET = '/assets/g_a1_06/';
const MECH_FILES = {
  'MECH-01': 'G-A1-06-MECH-01-Monumental-Portal.glb',
  'MECH-02': 'G-A1-06-MECH-02-Unfolding-Building.glb',
  'MECH-03': 'G-A1-06-MECH-03-Floating-Platform.glb',
  'MECH-04': 'G-A1-06-MECH-04-Rotating-Monument.glb',
  'MECH-05': 'G-A1-06-MECH-05-Hidden-Chamber.glb',
  'MECH-06': 'G-A1-06-MECH-06-Magical-Bridge.glb',
  'MECH-07': 'G-A1-06-MECH-07-Living-Sculpture.glb',
  'MECH-08': 'G-A1-06-MECH-08-Architectural-Transformation.glb'
};
const HULL_URL = '/assets/v80_kinetic/SW336_hull_L60_B11.glb';
// Spawn vista box — nothing of this module is placed inside it.
const SPAWN_BOX = { minX: -180, maxX: 180, minZ: -165, maxZ: 160 };
const LAGOON = { x0: -16, x1: 16, z0: 505, z1: 640, shoreY: 0.6, bridgeZ: 530, platformZ: 556, hullZ: 602 };

export async function mount(ctx) {
  const { THREE, scene, camera, renderer } = ctx;
  const ps = ctx.playerState;
  const v80 = (window.__v80Apis = window.__v80Apis || {});
  const qs = new URLSearchParams(location.search);
  const mobile = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || innerWidth < 760;
  const turbo = !!window.__v79TurboTier || /SwiftShader|llvmpipe|Software/i.test(String(window.__v79GlRenderer || ''));
  const rmQuery = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let reducedMotion = !!rmQuery.matches || qs.get('reducedMotion') === '1';

  const root = new THREE.Group(); root.name = 'V80_KINETIC_LIVING_SIGNATURE'; scene.add(root);
  const loader = new GLTFLoader();
  const disposables = [];
  const listeners = [];
  const on = (target, ev, fn, opt) => { target.addEventListener(ev, fn, opt); listeners.push([target, ev, fn, opt]); };
  const stats = {
    version: V80_KINETIC_VERSION, core: KINETIC_CORE_VERSION, mobile, turbo, reducedMotion,
    assets: {}, mechanisms: 0, byClass: {}, placedInsideSpawnBox: 0, solverCalls: [], errors: [], notes: [],
    fps: { frames: 0, seconds: 0, value: 0 }, pinchAborts: 0, cycles: 0, recovery: null, present: null, chatHook: false
  };
  const note = (s) => { if (!stats.notes.includes(s) && stats.notes.length < 60) stats.notes.push(s); };
  const err = (where, e) => { const m = `${where}: ${String((e && e.message) || e).slice(0, 200)}`; if (stats.errors.length < 40) stats.errors.push(m); console.warn('[v80-kinetic]', m); };

  // ------------------------------------------------------------------ materials (24k gold / sapphire / travertine)
  const envMap = scene.environment || null;
  const M = {
    gold: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.2, emissive: 0x3b2a05, emissiveIntensity: 0.35, envMap }),
    goldBright: new THREE.MeshStandardMaterial({ color: 0xffd76a, metalness: 1, roughness: 0.12, emissive: 0x8a6510, emissiveIntensity: 0.6, envMap }),
    sapphire: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.35, roughness: 0.08, emissive: 0x1238a8, emissiveIntensity: 0.9, envMap }),
    travertine: new THREE.MeshStandardMaterial({ color: 0xe8dcc4, metalness: 0, roughness: 0.62 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x8c5a2b, metalness: 0.9, roughness: 0.35, envMap }),
    obsidian: new THREE.MeshStandardMaterial({ color: 0x0d0f16, metalness: 0.6, roughness: 0.25, envMap }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.28, envMap }),
    water: new THREE.MeshStandardMaterial({ color: 0x0c5a78, metalness: 0.25, roughness: 0.06, transparent: true, opacity: 0.92, envMap }),
    barrier: new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 0.8, roughness: 0.25, emissive: 0xff9d00, emissiveIntensity: 0.9 })
  };
  Object.values(M).forEach((m) => disposables.push(m));
  const geoCache = {};
  const G = (key, mk) => (geoCache[key] = geoCache[key] || (disposables.push(mk()), disposables[disposables.length - 1]));

  // ------------------------------------------------------------------ helpers
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpBox = new THREE.Box3();
  function insideSpawnBox(x, z) { return x >= SPAWN_BOX.minX && x <= SPAWN_BOX.maxX && z >= SPAWN_BOX.minZ && z <= SPAWN_BOX.maxZ; }
  function boxOf(obj, pad = 0) {
    obj.updateWorldMatrix(true, true); tmpBox.setFromObject(obj);
    if (tmpBox.isEmpty()) return null;
    return { minX: tmpBox.min.x - pad, maxX: tmpBox.max.x + pad, minY: tmpBox.min.y - pad, maxY: tmpBox.max.y + pad, minZ: tmpBox.min.z - pad, maxZ: tmpBox.max.z + pad };
  }
  function loadGLB(url) { return new Promise((res, rej) => loader.load(url, res, undefined, rej)); }
  function prettify(name) { return String(name || '').replace(/^V80_|^WA01_|^MECH-\d\d_/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 34); }
  function companions() {
    const out = [];
    const c = ctx.apis?.companionMesh?.current; if (c) { c.getWorldPosition(tmpV); out.push({ x: tmpV.x, y: tmpV.y, z: tmpV.z }); }
    return out;
  }
  function playerPos() { return { x: ps.position.x, y: ps.position.y, z: ps.position.z }; }
  function occupantsIn(box, includeCompanions = true) {
    if (!box) return false;
    const list = [playerPos()]; if (includeCompanions) list.push(...companions());
    return occupies(list[0], [box]) || list.slice(1).some((p) => occupies(p, [box]));
  }
  const apiBase = () => {
    try { const c = WB.getCore(); if (c && typeof c.apiBase === 'string') return c.apiBase; } catch (_) { }
    if (typeof window.__v80ApiBase === 'string') return window.__v80ApiBase;
    const h = location.hostname; return (h === 'provadiacoin.com' || h === 'www.provadiacoin.com' || h.endsWith('.github.io')) ? 'https://api.provadiacoin.com' : '';
  };
  async function runSolver(sku, input) {
    const t0 = performance.now();
    try {
      const r = await fetch(apiBase() + '/api/all-softwares/execute', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sku, input }) });
      const j = await r.json().catch(() => ({}));
      const out = j.deterministicOutput || {};
      const nums = [];
      for (const [k, v] of Object.entries(out)) { if (typeof v === 'number' && isFinite(v) && !/price|usd|latency|ms$/i.test(k)) nums.push([k, v]); if (nums.length >= 3) break; }
      const rec = { sku, input, ok: !!j.ok, httpStatus: r.status, roundTripMs: Math.round(performance.now() - t0), domainAlgorithm: out.domainAlgorithm || out.algorithm || null, numbers: nums };
      if (stats.solverCalls.length < 40) stats.solverCalls.push(rec);
      return rec;
    } catch (e) {
      const rec = { sku, input, ok: false, error: String(e && e.message || e).slice(0, 120), roundTripMs: Math.round(performance.now() - t0) };
      if (stats.solverCalls.length < 40) stats.solverCalls.push(rec);
      return rec;
    }
  }

  // Horological Crest (clickable)
  function makeCrest(scale = 1) {
    const g = new THREE.Group(); g.name = 'V80_HOROLOGICAL_CREST';
    const ring = new THREE.Mesh(G('crestRing', () => new THREE.TorusGeometry(0.9, 0.07, 10, 48)), M.goldBright); g.add(ring);
    const ring2 = new THREE.Mesh(G('crestRing2', () => new THREE.TorusGeometry(0.62, 0.035, 8, 40)), M.gold); g.add(ring2);
    const tick = G('crestTick', () => new THREE.BoxGeometry(0.06, 0.2, 0.05));
    for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(tick, M.goldBright); const a = (i / 12) * Math.PI * 2; t.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0); t.rotation.z = a + Math.PI / 2; g.add(t); }
    const gem = new THREE.Mesh(G('crestGem', () => new THREE.OctahedronGeometry(0.26, 1)), M.sapphire); g.add(gem);
    // invisible hit disc for easy clicking
    const hit = new THREE.Mesh(G('crestHit', () => new THREE.CircleGeometry(1.1, 16)), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
    g.add(hit);
    g.scale.setScalar(scale);
    g.userData.ring2 = ring2; g.userData.gem = gem;
    return g;
  }

  // ------------------------------------------------------------------ registry
  const mechs = [];
  const byId = new Map();
  const clickables = []; // meshes / groups with userData.kineticId
  function registerClickable(obj, id) { obj.traverse((o) => { o.userData.kineticId = id; }); clickables.push(obj); }

  /**
   * def: { id, cls, label, rig, getCenter(out), radius, triggerRadius, envelope(): box|null, includeCompanions,
   *        solver:{sku,input}|fn, calloutParts:[{obj,name}], crest, onOpen(), onClosed(), afterStep(dt, rec), applyEveryFrame, safePose }
   */
  function addMech(def) {
    const rec = { triggerRadius: 40, radius: 8, includeCompanions: true, calloutParts: [], ...def };
    rec.mech = new KineticMechanism({
      id: rec.id, rig: rec.rig || new KineticRig(), reducedMotion,
      closingVolumeOccupied: () => {
        const box = rec.envelope ? rec.envelope() : null;
        const occ = occupantsIn(box, rec.includeCompanions);
        if (occ) { rec.lastPinch = { tick: rec.mech.tick, openness: rec.mech.openness, atMs: Math.round(performance.now()) }; }
        return occ;
      },
      onStage: (s) => onStage(rec, s)
    });
    rec.restWorld = null;
    mechs.push(rec); byId.set(rec.id, rec);
    stats.mechanisms = mechs.length; stats.byClass[rec.cls] = (stats.byClass[rec.cls] || 0) + 1;
    if (rec.crest) registerClickable(rec.crest, rec.id);
    const c = rec.getCenter(new THREE.Vector3());
    if (insideSpawnBox(c.x, c.z) && rec.cls !== 'cyborg' && rec.cls !== 'vehicle') stats.placedInsideSpawnBox++;
    return rec;
  }

  function onStage(rec, s) {
    if (s === 'SEPARATE' && rec.solver && !rec.solverPromise) {
      const sv = typeof rec.solver === 'function' ? rec.solver() : rec.solver;
      if (sv) rec.solverPromise = runSolver(sv.sku, sv.input).then((r) => { rec.solverResult = r; });
    }
    if (s === 'PRESENT' && rec.onClosed) { try { rec.onClosed(); } catch (e) { err('onClosed ' + rec.id, e); } }
    if (activeCallout === rec && s === 'PRESENT') activeCallout = null;
  }

  function openMech(rec) {
    if (rec.mech.t <= 0 && !rec.mech.active) {
      if (rec.onOpen) { try { rec.onOpen(); } catch (e) { err('onOpen ' + rec.id, e); return rec.mech.state(); } }
      rec.restWorld = rec.rig.parts.map((p) => p.obj.getWorldPosition(new THREE.Vector3()));
    }
    activeCallout = rec;
    return rec.mech.open();
  }
  function toggleMech(rec) {
    if (rec.mech.t > 0 && !rec.mech.closing) {
      const r = rec.mech.close();
      if (r.refused) toast('Anti-pinch: the closing volume is occupied — step clear, then press [K] again.');
      return r;
    }
    return openMech(rec);
  }

  // ------------------------------------------------------------------ rig from the authored G-A1-06 clip
  function axisAngleFrom(qRest, qOpen) {
    const d = qRest.clone().invert().multiply(qOpen); if (d.w < 0) { d.x = -d.x; d.y = -d.y; d.z = -d.z; d.w = -d.w; }
    const w = Math.min(1, d.w); const angle = 2 * Math.acos(w); const s = Math.sqrt(Math.max(0, 1 - w * w));
    return s < 1e-9 ? { axis: [0, 1, 0], angle: 0 } : { axis: [d.x / s, d.y / s, d.z / s], angle };
  }
  function rigFromGltf(sceneRoot, clip, { tOpen = 6.5, tMid = 4.5, extraRotate = null } = {}) {
    const rig = new KineticRig(); if (!clip) return rig;
    const nodes = [];
    for (const tr of clip.tracks) {
      const nodeName = THREE.PropertyBinding.parseTrackName(tr.name).nodeName;
      const o = sceneRoot.getObjectByName(nodeName); if (o && !nodes.includes(o)) nodes.push(o);
    }
    const snap = () => new Map(nodes.map((o) => [o, { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }]));
    const rest = snap();
    const mixer = new THREE.AnimationMixer(sceneRoot); const action = mixer.clipAction(clip); action.play();
    mixer.setTime(tMid); const mid = snap();
    mixer.setTime(tOpen); const open = snap();
    action.stop(); mixer.uncacheRoot(sceneRoot);
    nodes.forEach((o) => { const r = rest.get(o); o.position.copy(r.p); o.quaternion.copy(r.q); o.scale.copy(r.s); });
    const n = nodes.length;
    nodes.forEach((o, i) => {
      const r = rest.get(o), op = open.get(o), md = mid.get(o);
      let { axis, angle } = axisAngleFrom(r.q, op.q);
      if (angle < 0.05) { const m = axisAngleFrom(r.q, md.q); if (m.angle > 0.05) { axis = m.axis; angle = Math.PI * 2; } }
      if (extraRotate && extraRotate.test(o.name) && angle < 0.05) { axis = [0, 1, 0]; angle = Math.PI * 2; }
      rig.add({ obj: o, offset: [op.p.x - r.p.x, op.p.y - r.p.y, op.p.z - r.p.z], axis, angle, scale: r.s.x ? op.s.x / r.s.x : 1, window: [0.42 * i / Math.max(1, n), 0.58 + 0.42 * i / Math.max(1, n)], arc: 0 });
    });
    return rig;
  }
  function topMovingParts(rig, k = 5) {
    return rig.parts.map((p) => ({ obj: p.obj, name: prettify(p.obj.name), mag: Math.hypot(...p.offset) + Math.abs(p.angle) * 0.5 })).sort((a, b) => b.mag - a.mag).slice(0, k);
  }
  function normalizeTo(obj, target, mode = 'max') {
    obj.updateWorldMatrix(true, true); tmpBox.setFromObject(obj); const size = tmpBox.getSize(new THREE.Vector3());
    const ref = mode === 'height' ? size.y : mode === 'x' ? size.x : Math.max(size.x, size.z);
    const s = ref > 1e-6 ? target / ref : 1; obj.scale.multiplyScalar(s); obj.updateWorldMatrix(true, true);
    tmpBox.setFromObject(obj); return { scale: s, min: tmpBox.min.clone(), max: tmpBox.max.clone() };
  }

  const gltfCache = {};
  async function getMech(key) {
    if (!gltfCache[key]) gltfCache[key] = loadGLB(ASSET + MECH_FILES[key]).then((g) => { stats.assets[key] = { file: MECH_FILES[key], nodes: countNodes(g.scene), clip: g.animations[0]?.name || null, loaded: true }; return g; });
    return gltfCache[key];
  }
  function countNodes(o) { let n = 0; o.traverse(() => n++); return n; }
  function cloneScene(g) { return g.scene.clone(true); }

  // ==================================================================================== (a) BUILDINGS / MONUMENTS
  const PLACEMENTS = [
    { key: 'MECH-02', id: 'BLD-MECH02-UNFOLDING-PAVILION', label: 'Unfolding Pavilion (MECH-02)', x: -72, z: 214, rotY: 0, size: 26, solver: { sku: '#511', input: { domeRadiusM: 13, columnsCount: 16 } } },
    { key: 'MECH-04', id: 'MON-MECH04-ROTATING-ASTROLABE', label: 'Rotating Astrolabe Monument (MECH-04)', x: 72, z: 214, rotY: 0, size: 16, solver: { sku: '#502', input: { driverTeeth: 24, drivenTeeth: 16 } } },
    { key: 'MECH-08', id: 'BLD-MECH08-ARCHITECTURAL-TRANSFORMATION', label: 'Citadel Transformation (MECH-08)', x: -72, z: 302, rotY: Math.PI / 2, size: 28, solver: { sku: '#935', input: { floors: 3, footprintM2: 616 } } },
    { key: 'MECH-01', id: 'MON-MECH01-MONUMENTAL-PORTAL', label: 'Monumental Portal (MECH-01)', x: 0, z: 178, rotY: 0, size: 14, skipOnMobile: true, solver: { sku: '#934', input: {} } }
  ];
  async function placeBuilding(pl) {
    if (pl.skipOnMobile && mobile) { note(`${pl.key} skipped on mobile budget`); return; }
    const g = await getMech(pl.key);
    const holder = new THREE.Group(); holder.name = 'V80_KINETIC_' + pl.id; holder.position.set(pl.x, 0, pl.z); holder.rotation.y = pl.rotY; root.add(holder);
    const sc = cloneScene(g); holder.add(sc);
    const nb = normalizeTo(sc, pl.size); sc.position.y -= nb.min.y; // sit on ground
    const clip = g.animations[0];
    const rig = rigFromGltf(sc, clip, { extraRotate: /Gear|Ring|Crown|Dial|Halo/ });
    const top = (nb.max.y - nb.min.y);
    const crest = makeCrest(Math.max(1.2, pl.size / 12)); crest.position.set(0, top + 2.2, 0); holder.add(crest);
    holder.updateWorldMatrix(true, true);
    const env = boxOf(sc, 0.3);
    let solverInput = pl.solver;
    if (pl.key === 'MECH-01') solverInput = null; // #934 requires inputs not derivable from this portal; telemetry stays geometric
    addMech({
      id: pl.id, cls: 'building', label: pl.label, rig, crest, holder,
      getCenter: (out) => out.set(pl.x, top * 0.5, pl.z), radius: pl.size * 0.6, triggerRadius: Math.max(45, pl.size * 2),
      envelope: () => env, solver: solverInput, calloutParts: topMovingParts(rig),
      safePose: { x: pl.x, y: 0, z: pl.z - pl.size }
    });
  }

  // existing multi-part landmark: hierarchical part separation of World A's T3 Aurelian Needle (outside the spawn box)
  function setupExistingLandmark() {
    const t3 = scene.getObjectByName('V80_SUPERTALL_T3_AURELIAN_NEEDLE');
    if (!t3) { note('T3 landmark not found (World A architecture absent) — existing-landmark separation skipped'); return false; }
    const center = new THREE.Vector3(); t3.getWorldPosition(center);
    if (insideSpawnBox(center.x, center.z)) return false;
    const crest = makeCrest(2.4); crest.position.copy(center).add(new THREE.Vector3(0, 9, -24)); root.add(crest);
    const rig = new KineticRig();
    const rec = addMech({
      id: 'BLD-T3-AURELIAN-NEEDLE-SECOND-LIFE', cls: 'building', label: 'Aurelian Needle — Secret Second Life', rig, crest,
      getCenter: (out) => out.copy(center).setY(40), radius: 30, triggerRadius: 70,
      envelope: () => ({ minX: center.x - 14, maxX: center.x + 14, minY: -1, maxY: 260, minZ: center.z - 14, maxZ: center.z + 14 }),
      solver: { sku: '#935', input: { floors: 60, footprintM2: 900 } },
      onOpen: () => {
        // rebuild the separation rig from the CURRENT children each cycle (World A may have rebuilt LODs)
        rig.parts.length = 0;
        const kids = t3.children.filter((c) => c.visible && (c.isMesh || c.isGroup));
        t3.updateWorldMatrix(true, true);
        kids.forEach((c, i) => {
          c.getWorldPosition(tmpV); const local = c.position;
          const yRel = clamp01(local.y / 250);
          const dir = new THREE.Vector3(local.x, 0, local.z); if (dir.lengthSq() < 1e-6) dir.set(Math.cos(i * 2.399), 0, Math.sin(i * 2.399)); dir.normalize();
          rig.add({ obj: c, offset: [dir.x * (3 + 9 * yRel), 6 + 22 * yRel, dir.z * (3 + 9 * yRel)], axis: [0, 1, 0], angle: (i % 2 ? 1 : -1) * 0.35 * yRel, window: [0.5 * i / Math.max(1, kids.length), 0.5 + 0.5 * i / Math.max(1, kids.length)] });
        });
        rec.calloutParts = topMovingParts(rig);
        if (rig.parts.length < 2) throw new Error('landmark has fewer than 2 separable parts');
      },
      safePose: { x: center.x, y: 0, z: center.z - 30 }
    });
    return true;
  }

  // ==================================================================================== (b) INTERIOR SANCTUMS
  const SANCTUMS = [
    { id: 'SANCTUM-T1-PENTHOUSE', label: 'T1 Crown Penthouse — Hidden Sanctum', seal: [0, 295, 416.65], rotY: 0, floorY: 292, visit: { x: 0, y: 292, z: 422.5, rotY: Math.PI } },
    { id: 'SANCTUM-WA13-SALON', label: 'WA13 Travertine Salon — Hidden Sanctum', seal: [12.3, 34.6, -242.12], rotY: Math.PI, floorY: 32.01, visit: { x: 12.3, y: 32.01, z: -247.2, rotY: 0 } },
    { id: 'SANCTUM-WA26-SERA-PENTHOUSE', label: 'WA26 Level-180 Crown Penthouse — Hidden Sanctum', seal: [-55, 34.4, -257.62], rotY: Math.PI, floorY: 32, visit: { x: -55, y: 32, z: -262.6, rotY: 0 } }
  ];
  function buildSanctum(def, mech05) {
    const grp = new THREE.Group(); grp.name = 'V80_KINETIC_' + def.id; grp.position.set(def.seal[0], def.floorY, def.seal[2]); grp.rotation.y = def.rotY; (def.parent || root).add(grp);
    const sealH = def.seal[1] - def.floorY;
    const rig = new KineticRig();
    // 1. golden wall seal — cryptex twist +15 deg (AWAKEN window)
    const seal = new THREE.Group(); seal.position.set(0, sealH, 0.05); grp.add(seal);
    const disc = new THREE.Mesh(G('sealDisc', () => new THREE.CylinderGeometry(0.55, 0.55, 0.07, 48)), M.gold); disc.rotation.x = Math.PI / 2; seal.add(disc);
    const sealRing = new THREE.Mesh(G('sealRing', () => new THREE.TorusGeometry(0.47, 0.03, 8, 48)), M.goldBright); sealRing.position.z = 0.04; seal.add(sealRing);
    const sealGem = new THREE.Mesh(G('sealGem', () => new THREE.OctahedronGeometry(0.12, 0)), M.sapphire); sealGem.position.z = 0.08; seal.add(sealGem);
    for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(G('sealTick', () => new THREE.BoxGeometry(0.03, 0.1, 0.02)), M.goldBright); const a = i / 12 * Math.PI * 2; t.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.05); t.rotation.z = a + Math.PI / 2; seal.add(t); }
    rig.add({ obj: seal, axis: [0, 0, 1], angle: THREE.MathUtils.degToRad(15), window: [0, 0.14] });
    // 2. wall panels (flush) part sideways — counterweighted
    const panelGeo = G('panel', () => new THREE.BoxGeometry(1.15, 2.5, 0.06));
    const panels = [-1, 1].map((sgn) => { const p = new THREE.Mesh(panelGeo, M.travertine); p.position.set(sgn * 0.6, 1.3, 0.035); grp.add(p); const trim = new THREE.Mesh(G('trim', () => new THREE.BoxGeometry(0.05, 2.5, 0.07)), M.gold); trim.position.set(-sgn * 0.55, 0, 0.005); p.add(trim); return p; });
    panels.forEach((p, i) => rig.add({ obj: p, offset: [(i ? 1 : -1) * 1.2, 0, 0.02], axis: [0, 1, 0], angle: (i ? -1 : 1) * 0.12, window: [0.12, 0.55] }));
    // 3. bronze counterweights descend as the panels open (MECH-05 Bronze_Balance_Counterweight parts when available)
    const cwSrc = mech05 ? ['Bronze_Balance_Counterweight_Left', 'Bronze_Balance_Counterweight_Right'].map((n) => mech05.scene.getObjectByName(n)) : [];
    [-1, 1].forEach((sgn, i) => {
      let cw;
      if (cwSrc[i]) { cw = cwSrc[i].clone(true); cw.position.set(0, 0, 0); cw.rotation.set(0, 0, 0); cw.scale.set(1, 1, 1); const w = new THREE.Group(); w.add(cw); normalizeTo(w, 0.5, 'height'); cw = w; }
      else cw = new THREE.Mesh(G('cw', () => new THREE.CylinderGeometry(0.12, 0.12, 0.5, 20)), M.bronze);
      cw.position.set(sgn * 1.45, 2.35, 0.1); grp.add(cw);
      const chain = new THREE.Mesh(G('chain', () => new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6)), M.gold); chain.position.set(0, 0.45, 0); cw.add(chain);
      rig.add({ obj: cw, offset: [0, -1.6, 0], window: [0.12, 0.55] });
    });
    // 4. the sanctum alcove unfolds OUT of the wall (apse + arches) — scale from flush (z-thin) to full depth
    const apse = new THREE.Group(); apse.position.set(0, 0, 0.02); grp.add(apse);
    const back = new THREE.Mesh(G('apseBack', () => new THREE.BoxGeometry(2.3, 2.7, 0.05)), M.obsidian); back.position.set(0, 1.35, 0); apse.add(back);
    for (const sgn of [-1, 1]) { const col = new THREE.Mesh(G('apseCol', () => new THREE.CylinderGeometry(0.07, 0.08, 2.6, 16)), M.gold); col.position.set(sgn * 1.15, 1.3, 0.55); apse.add(col); }
    const arch = new THREE.Mesh(G('apseArch', () => new THREE.TorusGeometry(1.15, 0.06, 8, 32, Math.PI)), M.goldBright); arch.position.set(0, 2.6, 0.55); apse.add(arch);
    apse.scale.set(1, 1, 0.001); apse.visible = true; // depth grows 0.001 -> 1 in afterStep (same quintic window)
    // 5. under-floor gears under glass (rise into the glass pit)
    const pit = new THREE.Group(); pit.position.set(0, -0.32, 1.25); grp.add(pit);
    const gears = [];
    [[0, 0, 0.42, 24], [0.62, 0.1, 0.26, 16], [-0.55, -0.2, 0.22, 12]].forEach(([gx, gz, r, teeth], i) => {
      const gear = new THREE.Group(); gear.position.set(gx, 0.02 * i, gz);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 32), M.gold); gear.add(hub); disposables.push(hub.geometry);
      for (let k = 0; k < teeth; k++) { const tooth = new THREE.Mesh(G('tooth', () => new THREE.BoxGeometry(0.05, 0.04, 0.07)), M.goldBright); const a = k / teeth * Math.PI * 2; tooth.position.set(Math.cos(a) * (r + 0.025), 0, Math.sin(a) * (r + 0.025)); tooth.rotation.y = -a; gear.add(tooth); }
      pit.add(gear); gears.push({ gear, ratio: (i === 0 ? 1 : -24 / teeth) });
    });
    const glass = new THREE.Mesh(G('pitGlass', () => new THREE.CylinderGeometry(1.05, 1.05, 0.03, 40)), M.glass); glass.position.set(0, 0.4, 0); pit.add(glass);
    const rim = new THREE.Mesh(G('pitRim', () => new THREE.TorusGeometry(1.06, 0.035, 8, 48)), M.gold); rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.4, 0); pit.add(rim);
    rig.add({ obj: pit, offset: [0, 0.31, 0], window: [0.25, 0.6] });
    // 6. centerpiece unfolds: reliquary pedestal (MECH-05 Sanctum_Reliquary_Pedestal) rises with a mini astrolabe
    const center = new THREE.Group(); center.position.set(0, -1.4, 0.75); grp.add(center);
    const pedSrc = mech05 && mech05.scene.getObjectByName('Sanctum_Reliquary_Pedestal');
    if (pedSrc) { const ped = pedSrc.clone(true); ped.position.set(0, 0, 0); ped.rotation.set(0, 0, 0); ped.scale.set(1, 1, 1); const w = new THREE.Group(); w.add(ped); const nb = normalizeTo(w, 1.0, 'height'); w.position.y = -nb.min.y; center.add(w); }
    else { const ped = new THREE.Mesh(G('ped', () => new THREE.CylinderGeometry(0.22, 0.3, 1.0, 24)), M.travertine); ped.position.y = 0.5; center.add(ped); }
    const astro = new THREE.Group(); astro.position.y = 1.45; center.add(astro);
    const rings = [0.34, 0.27, 0.2].map((r, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 8, 40), i === 1 ? M.goldBright : M.gold); disposables.push(m.geometry); astro.add(m); return m; });
    const orb = new THREE.Mesh(G('orb', () => new THREE.SphereGeometry(0.09, 20, 14)), M.sapphire); astro.add(orb);
    rig.add({ obj: center, offset: [0, 1.4, 0], window: [0.45, 0.85] });
    rings.forEach((rg, i) => rig.add({ obj: rg, axis: i === 0 ? [1, 0, 0] : i === 1 ? [0, 0, 1] : [1, 0, 1], angle: Math.PI / 2, window: [0.7, 1] }));
    // collider/occupancy: the volume in front of the wall that the alcove & pedestal occupy
    grp.updateWorldMatrix(true, true);
    const envLocal = [new THREE.Vector3(-1.5, 0, 0), new THREE.Vector3(1.5, 2.8, 1.9)];
    const env = () => { const a = envLocal[0].clone().applyMatrix4(grp.matrixWorld), b = envLocal[1].clone().applyMatrix4(grp.matrixWorld); return { minX: Math.min(a.x, b.x), maxX: Math.max(a.x, b.x), minY: Math.min(a.y, b.y) - 0.2, maxY: Math.max(a.y, b.y), minZ: Math.min(a.z, b.z), maxZ: Math.max(a.z, b.z) }; };
    const sealWorld = new THREE.Vector3(); seal.getWorldPosition(sealWorld);
    const rec = addMech({
      id: def.id, cls: 'interiorSanctum', label: def.label, rig, crest: seal, holder: grp,
      getCenter: (out) => out.copy(sealWorld), radius: 2, triggerRadius: 9,
      envelope: env, solver: { sku: '#935', input: { floors: 1, footprintM2: 24 } },
      calloutParts: [{ obj: seal, name: 'Cryptex Seal +15°' }, { obj: panels[0], name: 'Counterweighted Wall Leaf' }, { obj: pit, name: 'Under-Floor Gear Train (glass)' }, { obj: center, name: 'Reliquary Centerpiece' }],
      afterStep: (dt, r) => {
        // alcove depth scale (z 0.001 -> 1) follows the same quintic window; gears spin only while open
        const e = quintic((r.mech.progress - 0.3) / 0.4);
        if (r.mech.t > 0) { apse.scale.set(1, 1, 0.001 + 0.999 * e); apse.visible = true; }
        if (r.mech.t > 0) { const ang = r.mech.tick * FIXED_DT * 0.8 * r.mech.openness; gears.forEach((gr) => { gr.gear.rotation.y = ang * gr.ratio; }); }
      },
      onClosed: () => { gears.forEach((gr) => { gr.gear.rotation.y = 0; }); apse.scale.set(1, 1, 0.001); },
      safePose: { x: def.visit.x, y: def.visit.y, z: def.visit.z }, visit: def.visit
    });
    return rec;
  }
  function setupOrbitalSuiteSanctum(mech05) {
    const mirror = scene.getObjectByName('V80_APARTMENT_REFLECTOR_MIRROR');
    if (!mirror || !mirror.parent) { note('orbital apartment mirror not found — orbital suite seal deferred'); return false; }
    const parent = mirror.parent; const p = mirror.position;
    buildSanctum({ id: 'SANCTUM-ORBITAL-ARK-SUITE', label: 'Orbital Ark Suite — Hidden Sanctum', seal: [p.x + 4.2, p.y, p.z + 0.02], rotY: 0, floorY: p.y - 2.0, parent, visit: { x: p.x + 4.2, y: p.y - 2, z: p.z + 4 } }, mech05);
    return true;
  }

  // ==================================================================================== (c) KINETIC LAGOON: bridge + floating platform + SW-336 hull
  const lagoon = { group: null, bridge: null, platform: null, hull: null, deckSamples: null };
  async function setupLagoon() {
    const g = new THREE.Group(); g.name = 'V80_KINETIC_LAGOON'; root.add(g); lagoon.group = g;
    const W = LAGOON.x1 - LAGOON.x0, D = LAGOON.z1 - LAGOON.z0, cz = (LAGOON.z0 + LAGOON.z1) / 2;
    const water = new THREE.Mesh(new THREE.PlaneGeometry(W, D, 1, 1), M.water); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, cz); g.add(water); disposables.push(water.geometry);
    for (const sgn of [-1, 1]) {
      const shore = new THREE.Mesh(new THREE.BoxGeometry(24, LAGOON.shoreY, D + 8), M.travertine); shore.position.set(sgn * (16 + 12), LAGOON.shoreY / 2, cz); g.add(shore); disposables.push(shore.geometry);
      const coping = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, D + 8), M.gold); coping.position.set(sgn * 16.25, LAGOON.shoreY + 0.06, cz); g.add(coping); disposables.push(coping.geometry);
    }
    // ---- MECH-06 self-assembling 9-voussoir bridge (span along x)
    try {
      const gb = await getMech('MECH-06');
      const holder = new THREE.Group(); holder.name = 'V80_KINETIC_MECH06_BRIDGE'; holder.position.set(0, 0, LAGOON.bridgeZ); g.add(holder);
      const sc = cloneScene(gb); holder.add(sc);
      // orient the longest horizontal axis along x, then scale abutment-to-abutment to the lagoon width + landings
      sc.updateWorldMatrix(true, true); tmpBox.setFromObject(sc); const sz = tmpBox.getSize(new THREE.Vector3());
      if (sz.z > sz.x) sc.rotation.y = Math.PI / 2;
      const nb = normalizeTo(sc, W + 9, 'x'); sc.position.y += LAGOON.shoreY - nb.min.y; // abutments on the shore level
      sc.updateWorldMatrix(true, true);
      const clip = gb.animations[0];
      const rig = rigFromGltf(sc, clip);
      const vous = rig.parts.filter((p) => /Voussoir/.test(p.obj.name));
      const gates = rig.parts.filter((p) => /Gate/.test(p.obj.name));
      // Self-assembling inversion of the authored ceremony: authored rest = ASSEMBLED span with gates open.
      // Kinetic PRESENT (openness 0) = voussoirs DISASSEMBLED over the water + safety gates CLOSED; openness 1 =
      // assembled span (authored rest, exact) + gates open. Every part uses e = 1 - quintic(window(u)).
      vous.forEach((p, i) => { const k = i - (vous.length - 1) / 2; p.offset = [k * 0.15, -3.2 - (i % 3) * 0.8, (i % 2 ? 1 : -1) * (2.5 + (i % 4))]; p.axis = [1, 0, 0]; p.angle = (i % 2 ? 1 : -1) * 0.9; p.arc = 1.6; const n = vous.length; p.window = [0.05 + 0.6 * (i / n), 0.4 + 0.6 * (i / n)]; });
      gates.forEach((p) => { p.window = [0.85, 1]; });
      const parts = rig.parts;
      const qa = new THREE.Quaternion(), qd = new THREE.Quaternion(), ax = new THREE.Vector3();
      const bridgeRig = {
        parts, lastOpenness: 0,
        poseAt(p, e) {
          const r = p.asm; const lift = p.arc * Math.sin(Math.PI * e);
          p.obj.position.set(r.p[0] + p.offset[0] * e, r.p[1] + p.offset[1] * e + lift, r.p[2] + p.offset[2] * e);
          qa.set(r.q[0], r.q[1], r.q[2], r.q[3]);
          if (p.angle && e) qa.multiply(qd.setFromAxisAngle(ax.set(p.axis[0], p.axis[1], p.axis[2]).normalize(), p.angle * e));
          p.obj.quaternion.copy(qa); p.obj.scale.set(r.s[0], r.s[1], r.s[2]);
        },
        apply(u) {
          this.lastOpenness = u;
          for (const p of parts) {
            const e = 1 - quintic((u - p.window[0]) / Math.max(1e-9, p.window[1] - p.window[0]));
            if (e === 1) { p.obj.position.set(p.rest.p[0], p.rest.p[1], p.rest.p[2]); p.obj.quaternion.set(p.rest.q[0], p.rest.q[1], p.rest.q[2], p.rest.q[3]); p.obj.scale.set(p.rest.s[0], p.rest.s[1], p.rest.s[2]); }
            else this.poseAt(p, e);
          }
        },
        snapToRest: KineticRig.prototype.snapToRest, maxError: KineticRig.prototype.maxError, recaptureRest() { }
      };
      // asm = authored assembled rest; rest (kinetic PRESENT) = disassembled pose computed once, then reused bit-exactly
      parts.forEach((p) => { p.asm = { p: p.rest.p.slice(), q: p.rest.q.slice(), s: p.rest.s.slice() }; bridgeRig.poseAt(p, 1); p.rest = { p: [p.obj.position.x, p.obj.position.y, p.obj.position.z], q: [p.obj.quaternion.x, p.obj.quaternion.y, p.obj.quaternion.z, p.obj.quaternion.w], s: [p.obj.scale.x, p.obj.scale.y, p.obj.scale.z] }; });
      bridgeRig.snapToRest();
      // solid barriers at both bridge heads until openness >= 0.98
      const barriers = [-1, 1].map((sgn) => { const b = new THREE.Mesh(G('barrier', () => new THREE.BoxGeometry(0.25, 1.1, 3.6)), M.barrier); b.position.set(sgn * 16.4, LAGOON.shoreY + 0.55, LAGOON.bridgeZ); g.add(b); return b; });
      const crest = makeCrest(1.6); crest.position.set(-19, LAGOON.shoreY + 3.4, LAGOON.bridgeZ); crest.rotation.y = Math.PI / 2; g.add(crest);
      const span = { minX: -16.2, maxX: 16.2, minY: -4, maxY: 12, minZ: LAGOON.bridgeZ - 2.2, maxZ: LAGOON.bridgeZ + 2.2 };
      const rec = addMech({
        id: 'BRIDGE-MECH06-NINE-VOUSSOIR', cls: 'bridge', label: 'Self-Assembling 9-Voussoir Bridge (MECH-06)', rig: bridgeRig, crest,
        getCenter: (out) => out.set(0, 2, LAGOON.bridgeZ), radius: 18, triggerRadius: 45, includeCompanions: true,
        envelope: () => span, solver: { sku: 'SW-226', input: { spanM: Math.round(W), loadKnM: 5 } },
        calloutParts: vous.filter((_, i) => i % 2 === 0).slice(0, 4).map((p) => ({ obj: p.obj, name: prettify(p.obj.name) })).concat(gates.slice(0, 1).map((p) => ({ obj: p.obj, name: prettify(p.obj.name) }))),
        afterStep: (dt, r) => {
          const blocked = barrierActive(r.mech.openness);
          barriers.forEach((b) => { b.visible = blocked; });
          lagoonZoneUpdate(blocked);
          if (!blocked && !lagoon.deckSamples) sampleDeck();
          if (blocked) lagoon.deckSamples = null;
        },
        safePose: { x: -22, y: LAGOON.shoreY, z: LAGOON.bridgeZ }
      });
      lagoon.bridge = { rec, holder, sc, span, barriers, vous };
      stats.bridgeVoussoirs = vous.length;
    } catch (e) { err('bridge', e); }

    // ---- MECH-03 gyroscopic floating platform (passenger deck, zero-slip carry)
    try {
      const gp = await getMech('MECH-03');
      const holder = new THREE.Group(); holder.name = 'V80_KINETIC_MECH03_FLOATING_PLATFORM'; holder.position.set(0, 0, LAGOON.platformZ); g.add(holder);
      const sc = cloneScene(gp); holder.add(sc);
      sc.updateWorldMatrix(true, true); tmpBox.setFromObject(sc); const sz = tmpBox.getSize(new THREE.Vector3());
      if (sz.z > sz.x) sc.rotation.y = Math.PI / 2;
      const nb = normalizeTo(sc, W + 6, 'x'); sc.position.y += LAGOON.shoreY - nb.min.y;
      const rig = rigFromGltf(sc, gp.animations[0], { extraRotate: /Gyro|Ring/ });
      const deck = sc.getObjectByName('Floating_Passenger_Mosaic_Deck');
      const crest = makeCrest(1.4); crest.position.set(-19, LAGOON.shoreY + 3.2, LAGOON.platformZ); crest.rotation.y = Math.PI / 2; g.add(crest);
      const deckBoxWorld = () => deck ? boxOf(deck, 0) : null;
      let lastDeck = null;
      const rec = addMech({
        id: 'PLATFORM-MECH03-GYROSCOPIC', cls: 'floatingPlatform', label: 'Gyroscopic Floating Platform (MECH-03)', rig, crest,
        getCenter: (out) => out.set(0, 3, LAGOON.platformZ), radius: 12, triggerRadius: 45,
        // anti-pinch: the volume the deck sweeps through, excluding a passenger riding ON the deck
        envelope: () => { const b = deckBoxWorld(); if (!b) return null; const onDeck = WB.getCore().activeZone?.id === 'v80KineticPlatform' || (Math.abs(ps.position.y - b.maxY) < 0.4 && occupies(playerPos(), [{ ...b, minY: b.maxY - 0.4, maxY: b.maxY + 2 }])); if (onDeck) return null; return { ...b, minY: b.minY - 2.2, maxY: b.maxY + 0.2 }; },
        solver: { sku: 'SW-226', input: { spanM: Math.max(1, Math.min(60, Math.round(deck ? (deckBoxWorld().maxX - deckBoxWorld().minX) : 8))), loadKnM: 4 } },
        calloutParts: topMovingParts(rig),
        afterStep: () => {
          // zero-slip passenger carry for an idle-mode player standing on the deck (World B zone mode uses frame-local coords)
          const b = deckBoxWorld(); if (!b) return;
          if (lastDeck && WB.getCore().mode === 'idle') {
            const d = { dx: b.minX - lastDeck.minX, dy: b.maxY - lastDeck.maxY, dz: b.minZ - lastDeck.minZ };
            if (d.dx || d.dy || d.dz) { const moved = carryOnDeck(playerPos(), lastDeck, d); if (moved.carried) { ps.position.set(moved.x, moved.y, moved.z); stats.carryFrames = (stats.carryFrames || 0) + 1; } }
          }
          lastDeck = b;
        },
        safePose: { x: -22, y: LAGOON.shoreY, z: LAGOON.platformZ }
      });
      lagoon.platform = { rec, holder, sc, deck };
    } catch (e) { err('platform', e); }

    // ---- SW-336 hull (naval cutaway subject) floating in the south basin
    try {
      const gh = await loadGLB(HULL_URL);
      const hull = gh.scene; hull.name = 'V80_KINETIC_SW336_HULL'; hull.rotation.y = Math.PI / 2; hull.position.set(0, -1.2, LAGOON.hullZ);
      const nb = normalizeTo(hull, 28, 'max'); hull.position.y = -nb.min.y * 0 - 1.0; g.add(hull);
      hull.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.metalness = 0.4; o.material.roughness = 0.35; o.material.color = new THREE.Color(0xf1ece0); disposables.push(o.material); } });
      lagoon.hull = hull; stats.assets.SW336_HULL = { file: HULL_URL, loaded: true };
    } catch (e) { err('hull', e); }

    // ---- World B walk zones (key capture + rect barriers); bridge rect only when openness >= 0.98
    try {
      if (!WB.getCore().ready) WB.initCore(ctx);
      const shoreRects = [
        { x0: -40, z0: LAGOON.z0 - 4, x1: -16.3, z1: LAGOON.z1 + 4, y: LAGOON.shoreY },
        { x0: 16.3, z0: LAGOON.z0 - 4, x1: 40, z1: LAGOON.z1 + 4, y: LAGOON.shoreY }
      ];
      const bridgeRect = { x0: -16.3, z0: LAGOON.bridgeZ - 1.4, x1: 16.3, z1: LAGOON.bridgeZ + 1.4, yFn: (x) => deckYAt(x) };
      lagoon.zone = WB.addZone({ id: 'v80KineticLagoon', label: 'KINETIC LAGOON · PROVADIA Living Signature', frame: null, rects: shoreRects.slice(), spawn: { x: -24, z: LAGOON.bridgeZ, yaw: Math.PI / 2 }, cam: 'third', speed: 4.2 });
      lagoon.shoreRects = shoreRects; lagoon.bridgeRect = bridgeRect;
      WB.addInteractable({ id: 'v80KineticLagoonExit', zone: 'v80KineticLagoon', label: 'RETURN TO GRAND BOULEVARD', radius: 4, getWorldPos: (o) => o.set(-36, LAGOON.shoreY, LAGOON.bridgeZ), action: () => WB.releaseControl({ x: 0, y: 0, z: 18 }) });
      WB.addInteractable({ id: 'v80KineticBridgeAwaken', zone: 'v80KineticLagoon', label: '✨ AWAKEN SECRET SECOND LIFE · BRIDGE', radius: 5, getWorldPos: (o) => o.set(-18.5, LAGOON.shoreY, LAGOON.bridgeZ), action: () => lagoon.bridge && toggleMech(lagoon.bridge.rec) });
      if (lagoon.platform && lagoon.platform.deck) {
        const deck = lagoon.platform.deck;
        deck.updateWorldMatrix(true, false);
        const lb = new THREE.Box3().setFromObject(deck); const inv = new THREE.Matrix4().copy(deck.matrixWorld).invert();
        const a = lb.min.clone().applyMatrix4(inv), b = lb.max.clone().applyMatrix4(inv);
        const topLocal = Math.max(a.y, b.y);
        WB.addZone({ id: 'v80KineticPlatform', label: 'GYROSCOPIC FLOATING PLATFORM · zero-slip deck', frame: deck, rects: [{ x0: Math.min(a.x, b.x) + 0.2, z0: Math.min(a.z, b.z) + 0.2, x1: Math.max(a.x, b.x) - 0.2, z1: Math.max(a.z, b.z) - 0.2, y: topLocal }], cam: 'third', speed: 2.4 });
        WB.addInteractable({ id: 'v80KineticBoardPlatform', zone: 'v80KineticLagoon', label: 'BOARD FLOATING PLATFORM', radius: 4.5, getWorldPos: (o) => o.set(-17.5, LAGOON.shoreY, LAGOON.platformZ), enabled: () => !lagoon.platform.rec.mech.active || lagoon.platform.rec.mech.openness < 0.02 || lagoon.platform.rec.mech.openness > 0.98, action: () => WB.enterZone('v80KineticPlatform') });
        WB.addInteractable({ id: 'v80KineticPlatformRide', zone: 'v80KineticPlatform', label: '✨ AWAKEN · RIDE THE PLATFORM', radius: 30, getWorldPos: (o) => deck.getWorldPosition(o), action: () => toggleMech(lagoon.platform.rec) });
        WB.addInteractable({ id: 'v80KineticStepOff', zone: 'v80KineticPlatform', label: 'STEP OFF TO SHORE', radius: 30, getWorldPos: (o) => deck.getWorldPosition(o).add(tmpV2.set(0, 0, 0)), enabled: () => { const m = lagoon.platform.rec.mech; return !m.closing && (m.openness < 0.02 || m.openness > 0.98); }, action: () => WB.enterZone('v80KineticLagoon', { x: lagoon.platform.rec.mech.openness > 0.5 ? 20 : -20, z: LAGOON.platformZ, yaw: Math.PI / 2 }) });
      }
    } catch (e) { err('lagoon zones', e); }
  }
  function lagoonZoneUpdate(blocked) {
    if (!lagoon.zone) return;
    const z = lagoon.zone; const has = z.rects.includes(lagoon.bridgeRect);
    if (!blocked && !has) z.rects.push(lagoon.bridgeRect);
    if (blocked && has) z.rects.splice(z.rects.indexOf(lagoon.bridgeRect), 1);
  }
  const ray = new THREE.Raycaster();
  function sampleDeck() {
    if (!lagoon.bridge) return;
    const samples = []; const targets = []; lagoon.bridge.sc.traverse((o) => { if (o.isMesh) targets.push(o); });
    for (let i = 0; i <= 64; i++) {
      const x = -16.3 + (32.6 * i) / 64;
      ray.set(tmpV.set(x, 40, LAGOON.bridgeZ), tmpV2.set(0, -1, 0)); ray.far = 60;
      const hit = ray.intersectObjects(targets, false)[0];
      samples.push(hit ? hit.point.y : LAGOON.shoreY);
    }
    lagoon.deckSamples = samples; stats.bridgeDeckSamples = { count: samples.length, maxY: +Math.max(...samples).toFixed(3), minY: +Math.min(...samples).toFixed(3) };
  }
  function deckYAt(x) {
    const s = lagoon.deckSamples; if (!s) return LAGOON.shoreY;
    const f = clamp01((x + 16.3) / 32.6) * 64; const i = Math.floor(f), k = f - i;
    return (s[i] ?? LAGOON.shoreY) * (1 - k) + (s[Math.min(64, i + 1)] ?? LAGOON.shoreY) * k;
  }

  // ==================================================================================== (d) KINETIC CUTAWAY & WING MORPH
  const VEHICLE_NAMES = ['V80_DRIVABLE_AURELIAN_GT', 'V80_DRIVABLE_SOVEREIGN_SEDAN', 'V80_DRIVABLE_GP01', 'V80_420KMH_MAGLEV_FIRSTCLASS', 'V80_SOVEREIGN_PASSENGER_SPACE_SHUTTLE', 'PROVADIA_ORBITAL_HABITAT_ARK', 'V80_KINETIC_SW336_HULL'];
  const VEHICLE_SOLVER = {
    V80_DRIVABLE_AURELIAN_GT: { sku: 'SW-231', input: { packKwh: 95, speedKmh: 130 } },
    V80_DRIVABLE_SOVEREIGN_SEDAN: { sku: 'SW-231', input: { packKwh: 82, speedKmh: 110 } },
    V80_DRIVABLE_GP01: { sku: 'SW-231', input: { packKwh: 60, speedKmh: 300 } },
    V80_420KMH_MAGLEV_FIRSTCLASS: { sku: 'SW-231', input: { packKwh: 1000, speedKmh: 400 } },
    V80_SOVEREIGN_PASSENGER_SPACE_SHUTTLE: { sku: 'SW-224', input: { orbit1Km: 400, orbit2Km: 1300 } },
    PROVADIA_ORBITAL_HABITAT_ARK: { sku: 'SW-224', input: { orbit1Km: 1300, orbit2Km: 1300 } },
    V80_KINETIC_SW336_HULL: { sku: 'SW-336', input: { lengthM: 60, beamM: 11 } }
  };
  const vehicleRecs = new Map();
  const WING_RE = /wing|fin|aileron|flap|spoiler|door|canopy|hatch|solar|panel|ramp|gullwing/i;
  function ensureVehicle(name) {
    if (vehicleRecs.has(name)) return vehicleRecs.get(name);
    const obj = scene.getObjectByName(name); if (!obj) return null;
    const rig = new KineticRig();
    const section = { clones: [], planes: [], active: false, axis: 'x', len: 1 };
    let prevClip = null;
    const rec = addMech({
      id: 'CUTAWAY-' + name.replace(/^V80_|^PROVADIA_/, ''), cls: 'vehicle', label: prettify(name) + ' — Kinetic Cutaway & Wing Morph', rig,
      getCenter: (out) => { obj.updateWorldMatrix(true, false); tmpBox.setFromObject(obj); return tmpBox.isEmpty() ? obj.getWorldPosition(out) : tmpBox.getCenter(out); },
      radius: 10, triggerRadius: 30, includeCompanions: false,
      envelope: () => { if (WB.getCore().mode === 'drive' || !rec.restBox) return null; return rec.restBox; },
      solver: VEHICLE_SOLVER[name] || null,
      onOpen: () => {
        rig.parts.length = 0; section.mode = null;
        obj.updateWorldMatrix(true, true);
        const meshes = []; obj.traverse((o) => { if (o.isMesh && o.visible && !o.userData.kineticSection) meshes.push(o); });
        const box = new THREE.Box3().setFromObject(obj); const c = box.getCenter(new THREE.Vector3()); const size = box.getSize(new THREE.Vector3());
        const L = Math.max(size.x, size.y, size.z);
        rec.restBox = { minX: box.min.x - 0.1, maxX: box.max.x + 0.1, minY: box.min.y - 0.1, maxY: box.max.y + 0.1, minZ: box.min.z - 0.1, maxZ: box.max.z + 0.1 };
        if (meshes.length >= 4) {
          section.mode = 'explode';
          meshes.slice(0, mobile ? 24 : 64).forEach((m, i) => {
            const mc = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
            const dirW = mc.sub(c); if (dirW.lengthSq() < 1e-6) dirW.set(0, 1, 0);
            dirW.normalize().multiplyScalar(L * 0.22 + (i % 3) * L * 0.03);
            const parent = m.parent; const a = parent.worldToLocal(m.getWorldPosition(new THREE.Vector3()));
            const b = parent.worldToLocal(m.getWorldPosition(new THREE.Vector3()).add(dirW));
            const wing = WING_RE.test(m.name) || WING_RE.test(parent.name);
            rig.add({ obj: m, offset: [b.x - a.x, b.y - a.y, b.z - a.z], axis: wing ? [0, 0, 1] : [0, 1, 0], angle: wing ? (i % 2 ? 0.6 : -0.6) : 0, window: [0.4 * i / meshes.length, 0.6 + 0.4 * i / meshes.length], arc: wing ? L * 0.05 : 0 });
          });
          rec.calloutParts = topMovingParts(rig);
        } else {
          // merged-mesh vehicle: transverse section cutaway (7 slabs) with local clipping planes; original untouched
          section.mode = 'section';
          const axisIdx = size.x >= size.z ? 'x' : 'z'; section.axis = axisIdx; section.len = axisIdx === 'x' ? size.x : size.z;
          prevClip = renderer.localClippingEnabled; renderer.localClippingEnabled = true;
          const K = 7; const lo = axisIdx === 'x' ? box.min.x : box.min.z;
          for (let k = 0; k < K; k++) {
            const a0 = lo + section.len * k / K, a1 = lo + section.len * (k + 1) / K;
            const n = axisIdx === 'x' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
            const pA = new THREE.Plane(n.clone(), -a0), pB = new THREE.Plane(n.clone().negate(), a1);
            const holder = new THREE.Group(); holder.userData.kineticSection = true; root.add(holder);
            obj.updateWorldMatrix(true, true);
            meshes.forEach((m) => {
              const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((mt) => { const cm = mt.clone(); cm.clippingPlanes = [pA, pB]; cm.clipShadows = true; cm.side = THREE.DoubleSide; disposables.push(cm); return cm; });
              const cl = new THREE.Mesh(m.geometry, Array.isArray(m.material) ? mats : mats[0]); cl.userData.kineticSection = true;
              m.matrixWorld.decompose(cl.position, cl.quaternion, cl.scale); holder.add(cl);
            });
            section.clones.push({ holder, pA, pB, a0, a1, n, k });
            const off = (k - (K - 1) / 2) * section.len * 0.09;
            rig.add({ obj: holder, offset: axisIdx === 'x' ? [off, Math.abs(off) * 0.25, 0] : [0, Math.abs(off) * 0.25, off], window: [0.05 * k, 0.6 + 0.05 * k] });
          }
          meshes.forEach((m) => { m.userData.kineticHidden = m.visible; m.visible = false; });
          section.hidden = meshes;
          rec.calloutParts = section.clones.map((s) => ({ obj: s.holder, name: `Section ${s.k + 1}/${K}` })).filter((_, i) => i % 2 === 0).slice(0, 4);
        }
      },
      afterStep: () => {
        if (section.mode === 'section') {
          // planes follow their slab (world-space planes): constant = -(n · slab offset) shifted
          for (const s of section.clones) { const o = s.holder.position; const d = s.n.x * o.x + s.n.z * o.z; s.pA.constant = -s.a0 - d; s.pB.constant = s.a1 + d; }
        }
      },
      onClosed: () => {
        if (section.mode === 'section') {
          for (const s of section.clones) { root.remove(s.holder); }
          section.clones.length = 0; rig.parts.length = 0;
          (section.hidden || []).forEach((m) => { m.visible = m.userData.kineticHidden !== false; delete m.userData.kineticHidden; });
          section.hidden = null; renderer.localClippingEnabled = !!prevClip;
        }
        section.mode = null;
      }
    });
    rec.vehicleName = name; rec.obj = obj; rec.section = section;
    vehicleRecs.set(name, rec);
    return rec;
  }
  function nearestVehicle(maxD = 140) {
    let best = null, bd = maxD; const from = presentState ? camera.position : ps.position;
    for (const n of VEHICLE_NAMES) { const o = scene.getObjectByName(n); if (!o || !isVisibleChain(o)) continue; o.getWorldPosition(tmpV); const d = tmpV.distanceTo(from); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  function isVisibleChain(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
  function cutaway(name) {
    const n = name || nearestVehicle(); if (!n) { toast('No vehicle within 140 m — visit the Paddock, Starport or Kinetic Lagoon.'); return null; }
    const rec = ensureVehicle(n); if (!rec) return null; return toggleMech(rec);
  }

  // ==================================================================================== (e) SOVEREIGN KINETIC MORPH
  const morphRecs = new Map();
  const MORPH_TARGETS = ['FLAGSHIP-M1-CYBORG', 'FLAGSHIP-M2-CYBORG', 'MODEL-3-CYBORG', 'FLAGSHIP-IVO-V44', 'FC021-AURELIAN-WAYFARER', 'FC021-OBSIDIAN-ARCHIVIST', 'FC021-ASTRAL-NAVIGATOR', 'FC021-SOVEREIGN-ARTISAN'];
  function bodyFor(id) {
    const c0 = v80.characters; const ch = (c0 && c0.actorSlots) ? c0 : (c0 && c0.api && c0.api.actorSlots) ? c0.api : v80.worldA?.characters; if (!ch) return null;
    const slot = (ch.actorSlots || []).find((s) => s.kind === id); if (slot && slot.body) return slot.body;
    const ag = (ch.agents || []).find((a) => a.a && a.a.id === id); if (ag) return ag.body || (ag.attachedSlot && ag.attachedSlot.body) || null;
    return null;
  }
  function buildMorphFx(body) {
    const fx = new THREE.Group(); fx.name = 'V80_HOROLOGICAL_FLIGHT_ASTROLABE_CORE'; fx.visible = false;
    const H = (body.holder.userData.v80Height || 1.85);
    const heart = new THREE.Group(); heart.position.y = H * 0.68; fx.add(heart);
    const gem = new THREE.Mesh(G('heartGem', () => new THREE.IcosahedronGeometry(0.1, 1)), M.sapphire); heart.add(gem);
    const cage1 = new THREE.Mesh(G('cage1', () => new THREE.TorusGeometry(0.16, 0.012, 8, 32)), M.goldBright); heart.add(cage1);
    const cage2 = cage1.clone(); cage2.rotation.y = Math.PI / 2; heart.add(cage2);
    const balance = new THREE.Mesh(G('balance', () => new THREE.TorusGeometry(0.22, 0.008, 6, 32)), M.gold); balance.rotation.x = Math.PI / 2; heart.add(balance);
    const plates = []; const rings = [];
    const R = [0.62, 0.84, 1.06];
    R.forEach((r, ri) => { const ring = new THREE.Group(); ring.position.y = H * 0.68; ring.rotation.set(ri === 0 ? 0 : ri === 1 ? 0.9 : -0.6, 0, ri === 2 ? 0.5 : 0); fx.add(ring); rings.push(ring); });
    const plateGeo = G('plate', () => new THREE.CylinderGeometry(1, 1, 0.09, 12, 1, true, 0, Math.PI / 5.5));
    for (let i = 0; i < 15; i++) {
      const ri = i % 3; const ring = rings[ri];
      const plate = new THREE.Mesh(plateGeo, i % 2 ? M.gold : M.goldBright); plate.scale.set(0.24, 1.6, 0.24);
      // rest = folded against the body surface (inside the silhouette); open = seated on its astrolabe ring
      const a = (i / 15) * Math.PI * 2;
      const restLocal = new THREE.Vector3(Math.cos(a) * 0.16, -H * 0.68 + 0.5 + (i % 5) * 0.22, Math.sin(a) * 0.16);
      plate.position.copy(restLocal); plate.rotation.y = -a;
      ring.add(plate);
      const ringA = (Math.floor(i / 3) / 5) * Math.PI * 2 + ri * 0.4;
      const openLocal = new THREE.Vector3(Math.cos(ringA) * R[ri], 0, Math.sin(ringA) * R[ri]);
      plates.push({ plate, restLocal, openLocal, rotOpen: -ringA - plate.rotation.y, scaleOpen: R[ri] });
    }
    body.holder.add(fx);
    return { fx, heart, rings, plates, balance, H };
  }
  function ensureMorph(id) {
    if (morphRecs.has(id)) {
      const r = morphRecs.get(id); const nb = bodyFor(id);
      if (r.mech.t > 0 || !nb || r.body === nb) return r;
      r.rebind(nb); return r; // body was re-instantiated by the characters lane (LOD / cull): rebind while at rest
    }
    let body = bodyFor(id); if (!body || !body.obj) return null;
    const rig = new KineticRig(); let fxh = null;
    const rec = addMech({
      id: 'MORPH-' + id, cls: 'cyborg', label: (id.startsWith('FLAGSHIP-M1') ? 'Model #1 Golden Cyborg' : id.startsWith('FLAGSHIP-M2') ? 'Model #2 Golden Cyborg' : id.startsWith('FLAGSHIP-IVO') ? 'Ivo' : prettify(id)) + ' — Sovereign Kinetic Morph', rig,
      getCenter: (out) => body.holder.getWorldPosition(out).add(tmpV2.set(0, 1, 0)), radius: 1.5, triggerRadius: 60, includeCompanions: false,
      envelope: () => { const c = body.holder.getWorldPosition(new THREE.Vector3()); return { minX: c.x - 0.75, maxX: c.x + 0.75, minY: c.y - 0.2, maxY: c.y + 2.6, minZ: c.z - 0.75, maxZ: c.z + 0.75 }; },
      solver: { sku: 'IVO-01', input: { velocityMs: 1.4, inclineDeg: 0 } },
      applyEveryFrame: true,
      onOpen: () => {
        rig.parts.length = 0;
        const bones = {}; body.obj.traverse((o) => { if (o.isBone) bones[o.name.replace(/^mixamorig:?/i, '')] = o; });
        const B = (re) => Object.entries(bones).find(([n]) => re.test(n))?.[1];
        const add = (re, axis, angle, w = [0.05, 0.6]) => { const b = B(re); if (b) rig.add({ obj: b, axis, angle, window: w }); };
        // armor folds: limbs curl along quintic arcs toward the tourbillon heart; bone REST pose captured right now
        add(/^LeftUpperArm$|LeftArm$/i, [0, 0, 1], 1.15); add(/^RightUpperArm$|RightArm$/i, [0, 0, 1], -1.15);
        add(/^LeftLowerArm$|LeftForeArm$/i, [0, 1, 0], 1.5, [0.15, 0.7]); add(/^RightLowerArm$|RightForeArm$/i, [0, 1, 0], -1.5, [0.15, 0.7]);
        add(/^LeftUpperLeg$|LeftUpLeg$/i, [1, 0, 0], -1.05, [0.1, 0.65]); add(/^RightUpperLeg$|RightUpLeg$/i, [1, 0, 0], -1.05, [0.1, 0.65]);
        add(/^LeftLowerLeg$|LeftLeg$/i, [1, 0, 0], 1.8, [0.2, 0.75]); add(/^RightLowerLeg$|RightLeg$/i, [1, 0, 0], 1.8, [0.2, 0.75]);
        add(/^Spine$/i, [1, 0, 0], 0.25); add(/^Chest$|Spine2$/i, [1, 0, 0], -0.35); add(/^Head$/i, [1, 0, 0], -0.3, [0.4, 0.9]);
        add(/CoatTail_L/i, [1, 0, 0], -0.9); add(/CoatTail_R/i, [1, 0, 0], -0.9);
        // levitation of the whole body object (inside the holder) — rest captured too
        rig.add({ obj: body.obj, offset: [0, 0.9, 0], axis: [0, 1, 0], angle: Math.PI * 2, window: [0.1, 0.9] });
        if (!fxh) fxh = buildMorphFx(body);
        fxh.fx.visible = true; fxh.fx.position.set(0, 0, 0);
        rig.add({ obj: fxh.fx, offset: [0, 0.9, 0], window: [0.1, 0.9] });
        fxh.plates.forEach((pl, i) => {
          pl.plate.position.copy(pl.restLocal);
          rig.add({ obj: pl.plate, offset: [pl.openLocal.x - pl.restLocal.x, pl.openLocal.y - pl.restLocal.y, pl.openLocal.z - pl.restLocal.z], axis: [0, 1, 0], angle: pl.rotOpen, window: [0.1 + 0.03 * (i % 10), 0.7 + 0.02 * (i % 10)], arc: 0.35 });
        });
        rec.calloutParts = [{ obj: fxh.heart, name: 'Sapphire-Gold Tourbillon Heart' }, { obj: fxh.plates[0].plate, name: 'Armor Plate → Ring I' }, { obj: fxh.plates[4].plate, name: 'Armor Plate → Ring II' }, { obj: fxh.plates[8].plate, name: 'Armor Plate → Ring III' }];
        rec.boneCount = rig.parts.filter((p) => p.obj.isBone).length;
      },
      afterStep: (dt, r) => {
        if (!fxh) return;
        const e = r.mech.openness;
        fxh.fx.visible = r.mech.t > 0;
        const ph = r.mech.tick * FIXED_DT;
        fxh.heart.rotation.y = ph * 2.4; fxh.balance.rotation.z = Math.sin(ph * 6.0) * 1.2 * e;
        fxh.rings.forEach((rg, i) => { rg.rotation.y = (i % 2 ? -1 : 1) * ph * (0.4 + 0.2 * i) * e; });
        fxh.heart.scale.setScalar(0.001 + e);
      },
      onClosed: () => { if (fxh) { fxh.fx.visible = false; fxh.rings.forEach((rg) => { rg.rotation.y = 0; }); } }
    });
    rec.body = body; rec.morphId = id;
    rec.rebind = (nb) => { if (fxh) { fxh.fx.parent && fxh.fx.parent.remove(fxh.fx); fxh = null; } body = nb; rec.body = nb; rig.parts.length = 0; };
    morphRecs.set(id, rec);
    return rec;
  }
  function morph(which = 'near') {
    const ids = which === 'all' ? MORPH_TARGETS : which === 'near' ? MORPH_TARGETS : MORPH_TARGETS.filter((t) => t.toLowerCase().includes(String(which).toLowerCase()));
    const done = []; const missing = [];
    for (const id of ids) {
      const rec = ensureMorph(id); if (!rec) { missing.push(id); continue; }
      if (which === 'near') { const c = rec.getCenter(tmpV); if (c.distanceTo(presentState ? camera.position : ps.position) > 60) continue; }
      done.push({ id, state: toggleMech(rec) });
    }
    stats.lastMorph = { which, toggled: done.map((d) => d.id), missing };
    if (!done.length) toast('No cyborg within 60 m is loaded yet — walk near Model #1 / #2 (spawn boulevard) or Ivo, then press [M].');
    return stats.lastMorph;
  }

  // ==================================================================================== (f) HYPER-OBJECTS
  const hyper = [];
  async function setupHyperObjects() {
    try {
      const g7 = await getMech('MECH-07');
      const holder = new THREE.Group(); holder.name = 'V80_KINETIC_MECH07_LIVING_SCULPTURE'; holder.position.set(72, 0, 302); root.add(holder);
      const floatG = new THREE.Group(); holder.add(floatG);
      const sc = cloneScene(g7); floatG.add(sc); const nb = normalizeTo(sc, 9, 'height'); sc.position.y -= nb.min.y;
      const rig = rigFromGltf(sc, g7.animations[0], { extraRotate: /Halo|Gimbal/ });
      const crest = makeCrest(1.1); crest.position.set(0, (nb.max.y - nb.min.y) + 1.8, 0); holder.add(crest);
      registerClickable(sc, 'HYPER-MECH07-LIVING-SCULPTURE');
      const rec = addMech({ id: 'HYPER-MECH07-LIVING-SCULPTURE', cls: 'hyperObject', label: 'Living Sculpture Hyper-Object (MECH-07)', rig, crest, getCenter: (out) => out.set(72, 4, 302), radius: 6, triggerRadius: 35, envelope: () => boxOf(sc, 0.2), solver: { sku: 'SW-334', input: { targetX: 0.6, targetZ: 0.8 } }, calloutParts: topMovingParts(rig), breathing: { float: floatG, amp: 0.06 } });
      hyper.push(rec);
    } catch (e) { err('MECH-07', e); }
    // procedural 7-part astrolabe hyper-object (Software / CS presentation subject)
    const holder = new THREE.Group(); holder.name = 'V80_KINETIC_ASTROLABE_HYPER_OBJECT'; holder.position.set(40, 3.2, 336); root.add(holder);
    const floatG = new THREE.Group(); holder.add(floatG);
    const rig = new KineticRig(); const parts = [];
    const pieces = [
      ['Base Plinth', new THREE.CylinderGeometry(1.1, 1.3, 0.35, 32), M.obsidian, [0, -1.6, 0], [0, -1.2, 0]],
      ['Degree Ring', new THREE.TorusGeometry(1.25, 0.06, 10, 64), M.gold, [0, 0, 0], [0, 0.4, 0]],
      ['Meridian Ring', new THREE.TorusGeometry(1.0, 0.05, 10, 56), M.goldBright, [0, 0, 0], [1.6, 0.8, 0]],
      ['Ecliptic Ring', new THREE.TorusGeometry(0.8, 0.045, 10, 48), M.gold, [0, 0, 0], [-1.6, 0.8, 0]],
      ['Rete Lattice', new THREE.TorusKnotGeometry(0.42, 0.04, 96, 8, 2, 5), M.goldBright, [0, 0, 0], [0, 1.4, 1.2]],
      ['Sapphire Core', new THREE.IcosahedronGeometry(0.28, 1), M.sapphire, [0, 0, 0], [0, 2.1, 0]],
      ['Crown Alidade', new THREE.BoxGeometry(2.4, 0.06, 0.12), M.gold, [0, 0, 0], [0, -0.6, -1.4]]
    ];
    pieces.forEach(([name, geo, mat, rest, off], i) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(...rest); if (i === 2) m.rotation.y = Math.PI / 2; if (i === 1) m.rotation.x = Math.PI / 2; floatG.add(m); disposables.push(geo); parts.push(m); rig.add({ obj: m, offset: off, axis: [0, 1, 0], angle: (i % 2 ? 1 : -1) * 0.8, window: [i / 14, 0.5 + i / 14], arc: 0.4 }); });
    registerClickable(floatG, 'HYPER-ASTROLABE-7');
    const crest = makeCrest(0.6); crest.position.set(0, 3.4, 0); holder.add(crest);
    const rec = addMech({ id: 'HYPER-ASTROLABE-7', cls: 'hyperObject', label: 'Seven-Part Astrolabe Hyper-Object', rig, crest, getCenter: (out) => out.set(40, 3.2, 336), radius: 3, triggerRadius: 25, envelope: () => boxOf(floatG, 0.1), solver: { sku: 'SW-321', input: { moduleNodes: 17876, parallelWorkers: 8 } }, calloutParts: parts.slice(1, 6).map((p) => ({ obj: p, name: p.name })), breathing: { float: floatG, amp: 0.09 } });
    hyper.push(rec);
  }

  // ==================================================================================== CALLOUT OVERLAY (24k-gold SVG leader lines)
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(SVGNS, 'svg'); svg.id = 'v80KineticCallouts';
  svg.setAttribute('style', 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:38;font-family:ui-sans-serif,system-ui,sans-serif');
  svg.innerHTML = '<defs><linearGradient id="v80k24k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="0.45" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6510"/></linearGradient><filter id="v80kGlow"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g id="v80kLines"></g>';
  document.body.appendChild(svg);
  const linesG = svg.querySelector('#v80kLines');
  let activeCallout = null; let calloutAcc = 0;
  const pv = new THREE.Vector3();
  function drawCallouts() {
    const rec = activeCallout;
    if (!rec || rec.mech.t <= 0 || rec.mech.stageIndex < 2) { if (linesG.childNodes.length) linesG.innerHTML = ''; return; }
    const w = innerWidth, h = innerHeight; let html = '';
    const parts = (rec.calloutParts || []).slice(0, mobile ? 3 : 5);
    const st = rec.mech.state();
    const header = `${st.stageIndex} ${st.stage} · openness ${(st.openness * 100).toFixed(1)}% · tick ${st.tick} @240 Hz`;
    const sv = rec.solverResult;
    const solverLine = sv ? (sv.ok ? `${sv.sku} ${sv.domainAlgorithm ? '· ' + String(sv.domainAlgorithm).slice(0, 38) : ''} ${sv.numbers.map(([k, v]) => `${k}=${Math.abs(v) >= 1000 ? v.toFixed(0) : (+v.toPrecision(4))}`).join(' ').slice(0, 70)} · ${sv.roundTripMs} ms` : `${sv.sku} · solver unavailable (${sv.httpStatus || sv.error || 'offline'})`) : 'solver: awaiting SEPARATE…';
    html += `<rect x="${w - 430}" y="${h * 0.12 - 18}" width="410" height="50" rx="8" fill="rgba(10,8,2,0.72)" stroke="url(#v80k24k)" stroke-width="1.5"/>`;
    html += `<text x="${w - 418}" y="${h * 0.12}" fill="#ffe9a0" font-size="13" font-weight="700">${esc(rec.label)}</text>`;
    html += `<text x="${w - 418}" y="${h * 0.12 + 16}" fill="#f5e6b8" font-size="11">${esc(header)}</text>`;
    html += `<text x="${w - 418}" y="${h * 0.12 + 29}" fill="#9fd0ff" font-size="10.5">${esc(solverLine)}</text>`;
    parts.forEach((p, i) => {
      p.obj.getWorldPosition(pv); const d = pv.clone();
      pv.project(camera); if (pv.z > 1 || pv.z < -1) return;
      const sx = (pv.x * 0.5 + 0.5) * w, sy = (-pv.y * 0.5 + 0.5) * h;
      if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) return;
      const lx = w - 260, ly = h * 0.12 + 60 + i * 46;
      const idx = rec.rig.parts.findIndex((q) => q.obj === p.obj);
      let disp = 0; if (idx >= 0 && rec.restWorld && rec.restWorld[idx]) disp = d.distanceTo(rec.restWorld[idx]);
      const ang = idx >= 0 ? Math.abs(rec.rig.parts[idx].angle) * quintic(rec.mech.progress) * 180 / Math.PI : 0;
      html += `<polyline points="${sx.toFixed(1)},${sy.toFixed(1)} ${(lx - 40).toFixed(1)},${ly.toFixed(1)} ${lx},${ly}" fill="none" stroke="url(#v80k24k)" stroke-width="1.6" filter="url(#v80kGlow)"/>`;
      html += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3.5" fill="#ffd76a"/>`;
      html += `<rect x="${lx}" y="${ly - 14}" width="240" height="34" rx="6" fill="rgba(12,9,2,0.7)" stroke="#d4af37" stroke-width="1"/>`;
      html += `<text x="${lx + 8}" y="${ly}" fill="#ffe9a0" font-size="11.5" font-weight="600">${esc(p.name)}</text>`;
      html += `<text x="${lx + 8}" y="${ly + 13}" fill="#e9dcb4" font-size="10.5">Δ ${disp.toFixed(2)} m · θ ${ang.toFixed(1)}° · ${esc(st.stage)}</text>`;
    });
    linesG.innerHTML = html;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ==================================================================================== HUD
  const hud = document.createElement('div'); hud.id = 'v80KineticHud';
  hud.setAttribute('style', `position:fixed;right:10px;top:${mobile ? 46 : 34}%;z-index:41;display:flex;flex-direction:column;gap:6px;max-width:${mobile ? 210 : 300}px;font:600 12px ui-sans-serif,system-ui,sans-serif`);
  const btnCss = 'cursor:pointer;text-align:left;padding:7px 10px;border-radius:9px;border:1px solid #d4af37;background:linear-gradient(135deg,rgba(24,18,4,.86),rgba(60,44,8,.86));color:#ffe9a0;box-shadow:0 0 10px rgba(212,175,55,.25)';
  hud.innerHTML = `
    <button data-k="toggle" style="${btnCss};text-align:center">✨ PROVADIA Living Signature</button>
    <div data-k="body" style="display:${mobile ? 'none' : 'flex'};flex-direction:column;gap:6px">
      <button data-k="awaken" style="${btnCss}">✨ AWAKEN SECRET SECOND LIFE <b>(K)</b></button>
      <button data-k="morph" style="${btnCss}">⚡ SOVEREIGN KINETIC MORPH <b>(M)</b></button>
      <button data-k="cutaway" style="${btnCss}">✨ KINETIC CUTAWAY &amp; WING MORPH</button>
      <button data-k="present" style="${btnCss}">🎓 PRESENT PROJECT / PORTFOLIO IN 3D ($0)</button>
      <select data-k="visit" style="${btnCss};appearance:auto">
        <option value="">Visit ▸ Secret Second Life…</option>
        <option value="plaza">Plaza monuments (MECH-01/02/04/07/08)</option>
        <option value="SANCTUM-T1-PENTHOUSE">T1 Crown Penthouse sanctum</option>
        <option value="SANCTUM-WA13-SALON">WA13 Salon sanctum</option>
        <option value="SANCTUM-WA26-SERA-PENTHOUSE">WA26 Crown Penthouse sanctum</option>
        <option value="lagoon">Kinetic Lagoon · bridge · platform · SW-336</option>
        <option value="paddock">Paddock vehicles (cutaway)</option>
      </select>
      <div data-k="status" style="color:#f5e6b8;font-weight:500;font-size:11px;background:rgba(10,8,2,.6);padding:5px 8px;border-radius:8px;display:none"></div>
    </div>`;
  document.body.appendChild(hud);
  // v80 Phase F: never sit on the top-right pill column (dock / launchers grow after load) — slot the panel just below
  // the lowest right-edge pill in the upper half, and cap its height above the bottom-right comms pod.
  function placeHud() {
    const vw = innerWidth, vh = innerHeight; let floor = vh * (mobile ? 0.46 : 0.34), ceil = vh - 12;
    let pillBottom = 0;
    for (const el of document.body.children) {
      if (el === hud || el.id === 'v80KineticHud' || el.tagName === 'CANVAS' || el.tagName === 'svg') continue;
      const cs = getComputedStyle(el); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
      for (const n of [el, ...el.children]) {
        const r = n.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.width > vw * 0.6 || r.height > vh * 0.5) continue;
        if (r.right < vw - 330) continue;
        if (r.top < vh * 0.45 && r.bottom > pillBottom && r.top > 40) pillBottom = r.bottom;
        else if (r.top >= vh * 0.45 && r.top < ceil) ceil = r.top;
      }
    }
    const top = Math.max(floor, pillBottom + 8);
    hud.style.top = Math.round(top) + 'px';
    hud.style.maxHeight = Math.max(60, Math.round(ceil - 8 - top)) + 'px';
    hud.style.overflowY = 'auto';
  }
  placeHud(); const placeT1 = setTimeout(placeHud, 1500), placeT2 = setInterval(placeHud, 4000); on(window, 'resize', placeHud);
  const hudBody = hud.querySelector('[data-k=body]'); const hudStatus = hud.querySelector('[data-k=status]');
  let toastTimer = 0;
  function toast(msg) { hudStatus.textContent = msg; hudStatus.style.display = 'block'; hudBody.style.display = 'flex'; toastTimer = 5; }
  hud.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return;
    if (k === 'toggle') hudBody.style.display = hudBody.style.display === 'none' ? 'flex' : 'none';
    if (k === 'awaken') awakenNearest();
    if (k === 'morph') morph('near');
    if (k === 'cutaway') cutaway();
    if (k === 'present') openPresentDialog();
  });
  hud.querySelector('[data-k=visit]').addEventListener('change', (e) => { const v = e.target.value; e.target.value = ''; if (v) visit(v); });

  function visit(where) {
    if (presentState) { toast('Presentation mode is read-only.'); return false; }
    try {
      if (WB.getCore().mode !== 'idle' && where !== 'lagoon') WB.releaseControl();
      if (where === 'plaza') { ps.position.set(-40, 0, 250); ps.rotationY = Math.PI; window.__v79CameraOverride = null; return true; }
      if (where === 'lagoon') { if (!lagoon.zone) { toast('Kinetic Lagoon is still assembling…'); return false; } WB.enterZone('v80KineticLagoon'); return true; }
      if (where === 'paddock') { v80.transit?.goto?.('paddock'); return true; }
      const rec = byId.get(where);
      if (rec && rec.visit) { ps.position.set(rec.visit.x, rec.visit.y, rec.visit.z); ps.rotationY = rec.visit.rotY; window.__v79CameraOverride = null; return true; }
    } catch (e) { err('visit', e); }
    return false;
  }

  function nearestMech(classes = null, from = ps.position) {
    let best = null, bd = Infinity;
    for (const r of mechs) {
      if (classes && !classes.includes(r.cls)) continue;
      const c = r.getCenter(tmpV); const d = c.distanceTo(from) - r.radius;
      if (d < r.triggerRadius && d < bd) { bd = d; best = r; }
    }
    return best;
  }
  function awakenNearest() {
    const rec = nearestMech(['building', 'interiorSanctum', 'bridge', 'floatingPlatform', 'hyperObject', 'vehicle']);
    if (!rec) { toast('No Secret Second Life within range — use Visit ▸ to reach a crest, seal or lagoon.'); return null; }
    const r = toggleMech(rec); toast(`${rec.label}: ${r.refused ? 'held open (anti-pinch)' : (rec.mech.closing ? 'REASSEMBLE' : 'AWAKEN')}`); return r;
  }

  // ------------------------------------------------------------------ input: K / M / crest click / chat command
  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (presentState && /^(g|i|b|enter|delete|backspace|e|q)$/i.test(e.key)) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (e.code === 'KeyK' || e.key === 'k' || e.key === 'K') { if (!presentState) awakenNearest(); }
    else if (e.code === 'KeyM' || e.key === 'm' || e.key === 'M') { if (!presentState) morph('near'); }
  };
  on(window, 'keydown', onKey, true);
  const mouse = new THREE.Vector2(); let downAt = null;
  const onDown = (e) => { downAt = { x: e.clientX, y: e.clientY }; };
  const onUp = (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) { downAt = null; return; } downAt = null;
    if (presentState) return;
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(mouse, camera); ray.far = 400;
    const hit = ray.intersectObjects(clickables, true)[0];
    if (hit) { const id = hit.object.userData.kineticId; const rec = byId.get(id); if (rec) { toggleMech(rec); toast(`${rec.label}: ${rec.mech.closing ? 'REASSEMBLE' : 'AWAKEN'}`); } }
  };
  on(renderer.domElement, 'pointerdown', onDown); on(renderer.domElement, 'pointerup', onUp);
  // chat command hook: /morph [all|m1|m2|ivo|fc021], /awaken, /cutaway, /present <PROFILE[:id]>
  const origChat = window.handleMatrixChatSubmit;
  if (typeof origChat === 'function') {
    window.handleMatrixChatSubmit = function (ev) {
      const input = document.getElementById('mc-input'); const val = (input && input.value || '').trim();
      const m = /^\/(morph|sovereign-kinetic-morph|awaken|cutaway|present)\b\s*(.*)$/i.exec(val);
      if (m) {
        if (ev && ev.preventDefault) ev.preventDefault(); if (input) input.value = '';
        const cmd = m[1].toLowerCase(), arg = m[2].trim();
        if (cmd === 'morph' || cmd === 'sovereign-kinetic-morph') morph(arg ? (/^m1$/i.test(arg) ? 'M1' : /^m2$/i.test(arg) ? 'M2' : arg) : 'near');
        else if (cmd === 'awaken') awakenNearest(); else if (cmd === 'cutaway') cutaway(); else if (cmd === 'present') toast('Link: ' + buildPresentLink(location.origin, arg || 'ARCHITECTURE'));
        return false;
      }
      return origChat.apply(this, arguments);
    };
    stats.chatHook = true;
  }

  // ==================================================================================== PRESENT MODE (?present=<projectId>)
  let presentState = null;
  function presentTargetFor(profileKey) {
    if (profileKey === 'ARCHITECTURE') return byId.get('BLD-MECH02-UNFOLDING-PAVILION') || byId.get('BLD-MECH08-ARCHITECTURAL-TRANSFORMATION');
    const fallback = presentState && presentState.phaseT > 10;
    if (profileKey === 'AEROSPACE') { const r = ensureVehicle('V80_SOVEREIGN_PASSENGER_SPACE_SHUTTLE'); return r || (fallback ? byId.get('PLATFORM-MECH03-GYROSCOPIC') : null); }
    if (profileKey === 'AUTOMOTIVE_RAIL') { const r = ensureVehicle('V80_DRIVABLE_AURELIAN_GT') || ensureVehicle('V80_420KMH_MAGLEV_FIRSTCLASS'); return r || (fallback ? byId.get('BRIDGE-MECH06-NINE-VOUSSOIR') : null); }
    if (profileKey === 'SOFTWARE_CS') return byId.get('HYPER-ASTROLABE-7') || byId.get('HYPER-MECH07-LIVING-SCULPTURE');
    if (profileKey === 'NAVAL_SUBMERSIBLE') return ensureVehicle('V80_KINETIC_SW336_HULL');
    return null;
  }
  function startPresent(p) {
    presentState = { ...p, phase: 'wait', phaseT: 0, orbit: 0, target: null, loops: 0, startedAtMs: Math.round(performance.now()) };
    window.__v80PresentMode = { readOnly: true, projectId: p.projectId, profile: p.profileKey };
    stats.present = { projectId: p.projectId, profile: p.profileKey, readOnly: true, target: null, stagesSeen: [] };
    hudBody.querySelectorAll('[data-k=awaken],[data-k=morph],[data-k=cutaway],[data-k=visit]').forEach((b) => { b.style.display = 'none'; });
    banner.style.display = 'block'; renderBanner();
    if (p.profileKey === 'AEROSPACE') { try { v80.orbital?.loadShuttle?.(); } catch (_) { } }
    if (p.profileKey === 'AUTOMOTIVE_RAIL') { try { v80.transit?.loadAll?.(); } catch (_) { } }
  }
  const banner = document.createElement('div'); banner.id = 'v80PresentBanner';
  banner.setAttribute('style', 'display:none;position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:42;padding:8px 16px;border-radius:12px;border:1px solid #d4af37;background:rgba(10,8,2,.82);color:#ffe9a0;font:600 13px ui-sans-serif,system-ui,sans-serif;text-align:center;max-width:92vw');
  document.body.appendChild(banner);
  function renderBanner() {
    if (!presentState) return;
    const r = presentState.target; const st = r ? r.mech.state() : null;
    banner.innerHTML = `🎓 PRESENTATION MODE · READ-ONLY · ${esc(presentState.profile.label)} · project <b>${esc(presentState.projectId)}</b><br><span style="font-weight:500;font-size:12px">${r ? esc(r.label) + ' · Stage ' + st.stageIndex + ' / 6 · ' + st.stage : 'locating subject…'} · A PROVADIA Production.</span> <a href="${esc(location.pathname)}" style="color:#9fd0ff;margin-left:8px">exit</a>`;
  }
  function updatePresent(dt) {
    const P = presentState; if (!P) return;
    if (!P.target) { P.target = presentTargetFor(P.profileKey); P.phaseT += dt; if (!P.target) { if (P.phaseT > 20 && P.profileKey !== 'ARCHITECTURE') { P.profileKey = 'ARCHITECTURE'; note('present subject unavailable; fell back to ARCHITECTURE'); } renderBanner(); return; } stats.present.target = P.target.id; P.phase = 'open'; P.phaseT = 0; }
    const r = P.target; P.phaseT += dt; P.orbit += dt * 0.12;
    if (P.phase === 'open' && r.mech.t <= 0 && !r.mech.active) openMech(r);
    if (P.phase === 'open' && r.mech.stage === 'DEMONSTRATE') { P.phase = 'hold'; P.phaseT = 0; }
    if (P.phase === 'hold' && P.phaseT > 4) { const res = r.mech.close(); P.phase = res.refused ? 'hold' : 'close'; P.phaseT = 0; }
    if (P.phase === 'close' && r.mech.t <= 0) { P.phase = 'rest'; P.phaseT = 0; P.loops++; }
    if (P.phase === 'rest' && P.phaseT > 2) { P.phase = 'open'; P.phaseT = 0; }
    if (!stats.present.stagesSeen.includes(r.mech.stage)) stats.present.stagesSeen.push(r.mech.stage);
    stats.present.loops = P.loops;
    const c = r.getCenter(new THREE.Vector3()); const R = Math.max(10, r.radius * 2.6);
    const pos = [c.x + Math.cos(P.orbit) * R, c.y + R * 0.38, c.z + Math.sin(P.orbit) * R];
    window.__v79CameraOverride = { pos, look: [c.x, c.y, c.z], showPlayer: false };
    camera.position.set(pos[0], pos[1], pos[2]); camera.lookAt(c);
    activeCallout = r;
    renderBanner();
  }
  function openPresentDialog() {
    const keys = Object.keys(PRESENT_PROFILES);
    const pick = prompt('🎓 PRESENT PROJECT / PORTFOLIO IN 3D ($0)\nProfile (' + keys.join(' / ') + ') optionally followed by :yourProjectId', 'ARCHITECTURE:my-portfolio');
    if (!pick) return null;
    const link = buildPresentLink(location.origin, pick);
    try { navigator.clipboard && navigator.clipboard.writeText(link); } catch (_) { }
    toast('Read-only 3D presentation link (copied): ' + link);
    stats.lastPresentLink = link;
    return link;
  }

  // ==================================================================================== SAFE RECOVERY ON RELOAD
  const POSE_KEY = 'provadia_v80_kinetic_pose';
  function recoveryCheck(reason) {
    const envs = [];
    for (const r of mechs) {
      if (r.cls === 'interiorSanctum' && r.mech.openness < 0.99) { const b = r.envelope(); if (b) envs.push({ rec: r, box: b, kind: 'sealed' }); }
      if (r.cls === 'bridge' && r.mech.openness < 0.99) envs.push({ rec: r, box: r.envelope(), kind: 'abyss' });
    }
    let saved = null; try { saved = JSON.parse(sessionStorage.getItem(POSE_KEY) || 'null'); } catch (_) { saved = null; }
    const results = [];
    for (const pose of [{ src: 'current', p: playerPos() }, saved ? { src: 'saved', p: saved } : null].filter(Boolean)) {
      for (const env of envs) {
        const res = resolveSafeRecoveryPose(pose.p, { openness: env.rec.mech.openness, sealedInterior: env.kind === 'sealed' ? env.box : null, envelopes: env.kind === 'abyss' ? [env.box] : [], safePose: env.rec.safePose || { x: 0, y: 0, z: 18 } });
        if (res.relocated) { results.push({ src: pose.src, mech: env.rec.id, reason: res.reason }); if (pose.src === 'current') { ps.position.set(res.pose.x, res.pose.y, res.pose.z); } }
      }
    }
    stats.recovery = { checkedAt: reason, envelopes: envs.length, relocations: results };
    return stats.recovery;
  }
  let saveAcc = 0;

  // ==================================================================================== BUILD
  const ready = (async () => {
    const t0 = performance.now();
    let mech05 = null;
    try { mech05 = await getMech('MECH-05'); } catch (e) { err('MECH-05', e); }
    const jobs = PLACEMENTS.map((pl) => placeBuilding(pl).catch((e) => err('place ' + pl.key, e)));
    jobs.push(setupLagoon().catch((e) => err('lagoon', e)));
    jobs.push(setupHyperObjects().catch((e) => err('hyper', e)));
    for (const s of SANCTUMS) { try { buildSanctum(s, mech05); } catch (e) { err('sanctum ' + s.id, e); } }
    await Promise.all(jobs);
    // existing landmark + orbital suite are owned by other lanes: retry until present (max ~60 s)
    let tries = 0; const retry = () => {
      tries++;
      if (!byId.has('BLD-T3-AURELIAN-NEEDLE-SECOND-LIFE')) setupExistingLandmark();
      if (!byId.has('SANCTUM-ORBITAL-ARK-SUITE')) setupOrbitalSuiteSanctum(mech05);
      if ((!byId.has('BLD-T3-AURELIAN-NEEDLE-SECOND-LIFE') || !byId.has('SANCTUM-ORBITAL-ARK-SUITE')) && tries < 12) retryTimer = setTimeout(retry, 5000);
    };
    let retryTimer = setTimeout(retry, 300); timers.push(() => clearTimeout(retryTimer));
    recoveryCheck('mount');
    stats.buildMs = Math.round(performance.now() - t0);
    const p = parsePresentParam(location.search); if (p) startPresent(p);
    return true;
  })();
  const timers = [];

  // ==================================================================================== FRAME UPDATE
  const crestSpin = { t: 0 };
  function update(dt) {
    if (!(dt > 0)) dt = 1 / 60; if (dt > 0.25) dt = 0.25;
    stats.fps.frames++; stats.fps.seconds += dt; if (stats.fps.seconds >= 1) { stats.fps.value = +(stats.fps.frames / stats.fps.seconds).toFixed(1); stats.fps.frames = 0; stats.fps.seconds = 0; }
    crestSpin.t += dt;
    const camPos = camera.position;
    for (const r of mechs) {
      const m = r.mech;
      if (m.active || m.t > 0 || m.closing) {
        if (!r.frozen) m.step(dt);
        if (r.applyEveryFrame && m.t > 0) r.rig.apply(m.progress); // keep bones posed even if the mixer re-posed them this frame
        if (r.afterStep) { try { r.afterStep(dt, r); } catch (e) { err('afterStep ' + r.id, e); } }
      } else if (r.afterStep && (r.cls === 'bridge' || r.cls === 'floatingPlatform')) { try { r.afterStep(dt, r); } catch (e) { err('afterStep ' + r.id, e); } }
      // crests: slow spin + awaken glow (only within LOD range)
      if (r.crest && r.cls !== 'interiorSanctum') {
        const c = r.crest.getWorldPosition(tmpV); const d = c.distanceTo(camPos);
        r.crest.visible = d < (mobile ? 220 : 420);
        if (r.crest.visible) { r.crest.rotation.y = crestSpin.t * 0.5; const g2 = r.crest.userData.ring2; if (g2) g2.rotation.z = -crestSpin.t * (0.6 + 2.4 * m.openness); }
      }
      // hyper-object breathing: counter-clockwise zero-gravity float + accordion spread (rest is exact whenever spread = 0)
      if (r.breathing) {
        const c = r.getCenter(tmpV); if (c.distanceTo(camPos) < (mobile ? 90 : 160)) {
          const tick = Math.round(crestSpin.t * 240);
          const b = reducedMotion ? { spread: 0, yawRad: 0 } : breathing(tick);
          r.breathing.float.rotation.y = b.yawRad; r.breathing.float.position.y = reducedMotion ? 0 : Math.sin(crestSpin.t * 0.7) * 0.25;
          if (m.t <= 0 && !m.active) { if (b.spread > 1e-9) r.rig.apply(b.spread * r.breathing.amp); else r.rig.snapToRest(); }
        }
      }
    }
    if (presentState) updatePresent(dt);
    calloutAcc += dt; if (calloutAcc > (mobile ? 0.12 : 0.066)) { calloutAcc = 0; drawCallouts(); }
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) hudStatus.style.display = 'none'; }
    saveAcc += dt; if (saveAcc > 1) { saveAcc = 0; try { sessionStorage.setItem(POSE_KEY, JSON.stringify({ ...playerPos(), t: Date.now() })); } catch (_) { } }
    stats.pinchAborts = mechs.reduce((a, r) => a + r.mech.pinchAborts, 0);
    stats.cycles = mechs.reduce((a, r) => a + r.mech.cycles, 0);
  }

  // reduced-motion live switch
  const onRm = () => { reducedMotion = !!rmQuery.matches; stats.reducedMotion = reducedMotion; mechs.forEach((r) => r.mech.setReducedMotion(reducedMotion)); };
  if (rmQuery.addEventListener) { rmQuery.addEventListener('change', onRm); listeners.push([rmQuery, 'change', onRm]); }

  // ==================================================================================== PROOF / TEST HOOKS
  function worldSnapshot(rec) { return rec.rig.parts.map((p) => { p.obj.updateWorldMatrix(true, false); return p.obj.matrixWorld.clone(); }); }
  /** Run n full open->close cycles synchronously at irregular frame times; returns measured errors (no fabrication). */
  function runCycles(id, n = 25) {
    const rec = byId.get(id) || ensureVehicle(id) || ensureMorph(id); if (!rec) return { id, ok: false, error: 'not found' };
    const dts = [1 / 60, 1 / 144, 1 / 30, 0.0213, 1 / 240, 0.05, 1 / 90];
    let di = 0, maxSep = 0; let before = null; let worstLocal = 0, worstWorld = 0, worstPre = 0, worstAsm = 0; const c0 = rec.mech.cycles;
    const savedRM = rec.mech.reducedMotion; rec.mech.setReducedMotion(false);
    for (let c = 0; c < n; c++) {
      openMech(rec); if (!before) before = worldSnapshot(rec);
      let g = 0; while (rec.mech.openness < 1 && g++ < 20000) { rec.mech.step(dts[di++ % 7]); if (rec.afterStep) rec.afterStep(0, rec); }
      rec.rig.parts.forEach((p) => { maxSep = Math.max(maxSep, transformError(p.obj, p.rest).positionM); if (p.asm) { const ea = transformError(p.obj, p.asm); worstAsm = Math.max(worstAsm, ea.positionM, ea.quaternion, ea.scale); } });
      const res = rec.mech.close(); if (res.refused) { rec.mech.setReducedMotion(savedRM); return { id, ok: false, error: 'anti-pinch refused close (occupied)', cycles: c }; }
      g = 0; while (rec.mech.t > 0 && g++ < 40000) { rec.mech.step(dts[di++ % 7]); if (rec.afterStep) rec.afterStep(0, rec); }
      const e = rec.rig.maxError(); worstLocal = Math.max(worstLocal, e.positionM, e.quaternion, e.scale);
      const pre = rec.mech.lastPreSnapResidual || { positionM: 0, quaternion: 0, scale: 0 }; worstPre = Math.max(worstPre, pre.positionM, pre.quaternion, pre.scale);
      if (rec.rig.parts.length) { const after = worldSnapshot(rec); for (let i = 0; i < Math.min(after.length, before.length); i++) for (let k = 0; k < 16; k++) worstWorld = Math.max(worstWorld, Math.abs(after[i].elements[k] - before[i].elements[k])); }
    }
    rec.mech.setReducedMotion(savedRM);
    return { id, cls: rec.cls, ok: true, parts: rec.rig.parts.length, cycles: rec.mech.cycles - c0, maxSeparationWhileOpenM: +maxSep.toFixed(4), maxLocalErrorAfterSnap: worstLocal, maxPreSnapResidual: worstPre, maxWorldMatrixError: worstWorld, ...(rec.rig.parts.some((p) => p.asm) ? { maxAssembledPoseErrorAtOpenness1: worstAsm } : {}) };
  }
  function scrub(id, tSeconds, { freeze = false } = {}) { const rec = byId.get(id) || ensureVehicle(id) || ensureMorph(id); if (!rec) return null; rec.frozen = !!freeze; if (rec.mech.t <= 0 && !rec.mech.active) openMech(rec); rec.mech.t = Math.max(0, Math.min(rec.mech.timing.explainEndS, tSeconds)); rec.mech.closing = false; rec.mech.active = true; rec.mech._sync(); if (rec.afterStep) rec.afterStep(0, rec); return rec.mech.state(); }
  function settle(id) { const rec = byId.get(id) || vehicleRecs.get(id) || morphRecs.get(id.replace(/^MORPH-/, '')); if (!rec) return null; rec.frozen = false; if (rec.mech.t > 0) { const r = rec.mech.close(); if (r.refused) return r; let g = 0; while (rec.mech.t > 0 && g++ < 40000) rec.mech.step(1 / 30); } return { ...rec.mech.state(), error: rec.rig.maxError() }; }
  function frame(id, { dist = null, height = null, yaw = 0.6 } = {}) {
    const rec = byId.get(id) || ensureVehicle(id) || ensureMorph(id); if (!rec) return null;
    const c = rec.getCenter(new THREE.Vector3()); const R = dist || Math.max(6, rec.radius * 2.4);
    const pos = [c.x + Math.sin(yaw) * R, c.y + (height ?? R * 0.35), c.z + Math.cos(yaw) * R];
    window.__v79CameraOverride = { pos, look: [c.x, c.y, c.z], showPlayer: false }; camera.position.set(...pos); camera.lookAt(c);
    activeCallout = rec; drawCallouts(); return { pos, look: c.toArray() };
  }
  /** Anti-pinch in the live world: put the player inside the closing volume during REASSEMBLE and measure the abort tick. */
  function antiPinchLiveTest(id) {
    const rec = byId.get(id); if (!rec) return { id, ok: false, error: 'not found' };
    const saved = playerPos(); const env = rec.envelope && rec.envelope(); if (!env) return { id, ok: false, error: 'no envelope' };
    rec.mech.setReducedMotion(false);
    openMech(rec); let g = 0; while (rec.mech.openness < 1 && g++ < 20000) rec.mech.step(1 / 60);
    rec.mech.close(); for (let i = 0; i < 120; i++) rec.mech.step(FIXED_DT);
    const tBefore = rec.mech.t, tickAtEntry = rec.mech.tick;
    ps.position.set((env.minX + env.maxX) / 2, env.minY + 0.25, (env.minZ + env.maxZ) / 2);
    rec.mech.step(FIXED_DT);
    const res = { id, tickAtEntry, abortTick: rec.mech.lastPinchTick, abortedWithinTicks: rec.mech.lastPinchTick - tickAtEntry, closingAfter: rec.mech.closing, tBefore, tAfter: rec.mech.t };
    for (let i = 0; i < 240; i++) rec.mech.step(FIXED_DT);
    res.reopened = rec.mech.t > res.tAfter && !rec.mech.closing; res.refusedWhileOccupied = !!rec.mech.close().refused;
    ps.position.set(saved.x, saved.y, saved.z);
    const s = settle(id); res.closedAfterClear = s && s.t === 0; res.errorAfterClose = s && s.error;
    res.ok = res.abortedWithinTicks === 1 && res.closingAfter === false && res.reopened && res.refusedWhileOccupied && res.closedAfterClear;
    return res;
  }
  function reducedMotionLiveTest(id) {
    const rec = byId.get(id); if (!rec) return { id, ok: false };
    const prev = rec.mech.reducedMotion; rec.mech.setReducedMotion(true);
    const t0 = rec.mech.tick; const a = openMech(rec); const b = rec.mech.close(); const e = rec.rig.maxError();
    rec.mech.setReducedMotion(prev);
    return { id, ok: a.openness === 1 && b.openness === 0 && rec.mech.tick === t0 && e.positionM === 0 && e.quaternion === 0, openAfterZeroTicks: a.openness, closedAfterZeroTicks: b.openness, ticksUsed: rec.mech.tick - t0, errorAfterSnap: e };
  }
  function sweptCapsuleLiveTest() {
    const b = lagoon.bridge; if (!b) return { ok: false, error: 'bridge missing' };
    const blocked = barrierActive(b.rec.mech.openness);
    const barrierBox = { minX: -16.55, maxX: -16.25, minY: 0, maxY: 2, minZ: LAGOON.bridgeZ - 1.8, maxZ: LAGOON.bridgeZ + 1.8 };
    const r = sweepCapsule({ x: -22, y: LAGOON.shoreY, z: LAGOON.bridgeZ }, { x: 10, y: LAGOON.shoreY, z: LAGOON.bridgeZ }, blocked ? [barrierBox] : []);
    return { ok: blocked ? r.blocked && r.x < -16.25 : !r.blocked, barrierActive: blocked, openness: b.rec.mech.openness, stoppedAtX: +r.x.toFixed(3), substeps: r.substeps, maxSubstepM: +r.maxSubstepM.toFixed(4) };
  }

  const api = {
    version: V80_KINETIC_VERSION, ready: () => ready, stages: SEVEN_STAGES,
    list: () => mechs.map((r) => ({ id: r.id, cls: r.cls, label: r.label, parts: r.rig.parts.length, ...r.mech.state() })),
    state: (id) => byId.get(id)?.mech.state() || null,
    awaken: (id) => { const r = id ? byId.get(id) : null; return r ? toggleMech(r) : awakenNearest(); },
    open: (id) => { const r = byId.get(id) || ensureVehicle(id) || ensureMorph(id); return r ? openMech(r) : null; },
    close: (id) => { const r = byId.get(id) || vehicleRecs.get(id) || morphRecs.get(id); return r ? r.mech.close() : null; },
    morph, cutaway, visit, ensureVehicle: (n) => ensureVehicle(n)?.id || null, ensureMorph: (n) => ensureMorph(n)?.id || null,
    presentLink: (pid) => buildPresentLink(location.origin, pid), present: (pid) => { const p = parsePresentParam('?present=' + encodeURIComponent(pid)); if (p) startPresent(p); return p; },
    runCycles, scrub, settle, frame, antiPinchLiveTest, reducedMotionLiveTest, sweptCapsuleLiveTest, recoveryCheck,
    releaseCamera: () => { window.__v79CameraOverride = null; activeCallout = null; drawCallouts(); },
    setReducedMotion: (v) => { reducedMotion = !!v; mechs.forEach((r) => r.mech.setReducedMotion(reducedMotion)); stats.reducedMotion = reducedMotion; },
    update, dispose, stats: () => ({ ...stats, diag: diag(), mechanismsList: mechs.map((r) => ({ id: r.id, cls: r.cls, parts: r.rig.parts.length, stage: r.mech.stage, cycles: r.mech.cycles, pinchAborts: r.mech.pinchAborts })) })
  };
  function diag() {
    const c0 = v80.characters; const ch = (c0 && c0.actorSlots) ? c0 : (c0 && c0.api) || v80.worldA?.characters;
    return {
      slots: Object.fromEntries(Object.entries((window.__v80Stats && window.__v80Stats.modules) || {}).map(([k, v]) => [k, v.status])),
      charactersApi: !!ch, actorSlotKinds: ch ? (ch.actorSlots || []).map((s) => `${s.kind}:${s.body ? 'body' : (s.loading ? 'loading' : 'none')}`).slice(0, 12) : null,
      morphTargetsWithBody: MORPH_TARGETS.filter((t) => !!bodyFor(t)), t3Present: !!scene.getObjectByName('V80_SUPERTALL_T3_AURELIAN_NEEDLE')
    };
  }
  function dispose() {
    for (const [t, ev, fn, opt] of listeners) { try { t.removeEventListener(ev, fn, opt); } catch (_) { } }
    timers.forEach((f) => f());
    if (origChat && window.handleMatrixChatSubmit !== origChat) window.handleMatrixChatSubmit = origChat;
    mechs.forEach((r) => { try { if (r.mech.t > 0) { r.rig.snapToRest(); if (r.onClosed) r.onClosed(); } } catch (_) { } });
    try { WB.removeInteractables((i) => String(i.id || '').startsWith('v80Kinetic')); } catch (_) { }
    clearTimeout(placeT1); clearInterval(placeT2);
    scene.remove(root); svg.remove(); hud.remove(); banner.remove();
    disposables.forEach((d) => { try { d.dispose && d.dispose(); } catch (_) { } });
  }
  v80.kinetic = api;
  return api;
}

export default mount;
