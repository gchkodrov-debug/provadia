// /v77-hypercity/v80_rigged_characters_286.mjs
// PROVADIA v80.0 — WORLD A · 286 embodied agents on REAL rigged SkinnedMesh bodies.
//  • Hides every primitive Sphere/Cylinder/Capsule stick-figure mannequin at runtime (index.html procedural
//    fallback rigs, the 398-vertex non-rigged ATLANTIS_ARTICULATED_CITIZEN, v79 capsule co-walk peers) and
//    puts a rigged body in its place (index.html / v79 files untouched — runtime scene-graph swap only).
//  • Bodies: the_arch/assets/models/ivo_cyborg_master_v44.glb (23 bones, 16 morphs, 6 clips) for Model #1 /
//    Model #2 / Ivo golden cyborgs (brushed-gold / obsidian material variants); models/personal_agents_v47
//    FC-021 *_lod0/_lod1.glb (20 bones, 10 clips, 6 morphs) for companions and as the base for envoys, LWIN
//    governors and W15 agents (attire varied by role); models/w15_agents/solnik_mcr0150_keeper.glb for Solnik
//    with the canonical 2,400-particle stardust system (living_solnik/js/solnik_stardust_material_v41.mjs).
//  • Placement: config/v80_286_embodied_agents_placement.min.json (derived 1:1 from the roster lane's
//    config/v80_286_embodied_agents_roster.json; falls back to the full roster).
//  • SkeletonUtils.clone (shared geometry), AnimationMixer idle/walk/gesture, head-bone look-at toward the camera,
//    morph-target blinks, 2-tier LOD + distance culling + nearest-N draw-call guard.
// A PROVADIA Production.

import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const V80_CHAR_VERSION = '80.0.0-world-a-rigged-characters-286';
const IVO = '/the_arch/assets/models/ivo_cyborg_master_v44.glb';
const SOLNIK = '/models/w15_agents/solnik_mcr0150_keeper.glb';
const CAPTAIN = '/models/w15_agents/w15_captain_hero.glb';
const FC = ['aurelian_wayfarer', 'obsidian_archivist', 'astral_navigator', 'sovereign_artisan'];
const fcUrl = (n, lod) => `/models/personal_agents_v47/${n}_lod${lod}.glb`;

function hash32(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

export async function mount(ctx) {
  const { THREE, scene, camera } = ctx;
  const pbr = ctx.v80 && ctx.v80.pbr;
  if (!pbr) throw new Error('v80 pbr library not mounted');
  const turbo = pbr.turbo;
  const P = pbr.materials;
  const t0 = performance.now();
  const loader = new GLTFLoader();
  const templates = new Map();
  const glbStats = {};
  const notes = [];
  function loadTemplate(url) {
    if (templates.has(url)) return templates.get(url);
    const p = new Promise((resolve, reject) => loader.load(url, (g) => {
      let verts = 0, bones = 0, morphs = 0, meshes = 0;
      g.scene.traverse((o) => {
        if (o.isMesh) { meshes++; verts += o.geometry.attributes.position.count; if (o.morphTargetInfluences) morphs = Math.max(morphs, o.morphTargetInfluences.length); }
        if (o.isSkinnedMesh) bones = Math.max(bones, o.skeleton.bones.length);
      });
      glbStats[url] = { url, loaded: true, meshes, vertexCountRuntime: verts, boneCount: bones, morphTargets: morphs, clips: g.animations.map((c) => c.name) };
      resolve(g);
    }, undefined, (e) => { glbStats[url] = { url, loaded: false, error: String(e && e.message || e) }; reject(e); }));
    templates.set(url, p);
    return p;
  }

  /* ---------------- attire palettes (variants of the 12 PBR presets) ---------------- */
  const matCache = new Map();
  function mv(key, base, over) {
    if (matCache.has(key)) return matCache.get(key);
    const m = pbr.variant(base, over || {});
    m.name = 'V80_attire_' + key;
    matCache.set(key, m);
    return m;
  }
  const glow = (hex) => mv('glow_' + hex, 'lacquer', { color: new THREE.Color(hex), emissive: new THREE.Color(hex), emissiveIntensity: 1.6, roughness: 0.25, clearcoat: 0.6 });
  const PALETTES = {
    GOLD_SOVEREIGN: () => ({ Primary: P.brushedGold, Secondary: P.titaniumObsidianHull, Accent: P.polishedGold, Core: glow(0x7dd3fc) }),
    OBSIDIAN_SOVEREIGN: () => ({ Primary: P.titaniumObsidianHull, Secondary: P.obsidianMarble, Accent: P.polishedGold, Core: glow(0x34d399) }),
    GOVERNOR: () => ({ Primary: P.polishedGold, Secondary: mv('gov_robe', 'lacquer', { color: new THREE.Color(0x14181f), roughness: 0.42 }), Accent: P.brushedGold, Core: glow(0xffd27a) }),
    ARCHITECT: () => ({ Primary: P.brushedTitanium, Secondary: mv('arch_navy', 'lacquer', { color: new THREE.Color(0x1b2a44), roughness: 0.5 }), Accent: P.brushedGold, Core: glow(0x7dd3fc) }),
    SENTINEL: () => ({ Primary: P.titaniumObsidianHull, Secondary: P.brushedTitanium, Accent: P.polishedGold, Core: glow(0x60a5fa) }),
    AUDITOR: () => ({ Primary: mv('aud_walnut', 'walnut', {}), Secondary: P.titaniumObsidianHull, Accent: P.brushedGold, Core: glow(0xfbbf24) }),
    VERIFIER: () => ({ Primary: mv('ver_ivory', 'lacquer', { color: new THREE.Color(0xe9e1d0), roughness: 0.55 }), Secondary: P.titaniumObsidianHull, Accent: P.polishedGold, Core: glow(0x34d399) }),
    ARCHIVIST: () => ({ Primary: mv('archv_oxblood', 'lacquer', {}), Secondary: P.walnut, Accent: P.brushedGold, Core: glow(0xfca5a5) }),
    WATCHER: () => ({ Primary: mv('watch_sapphire', 'lacquer', { color: new THREE.Color(0x173a7a), roughness: 0.35 }), Secondary: P.brushedTitanium, Accent: P.polishedGold, Core: glow(0x38bdf8) }),
    CRITIC: () => ({ Primary: mv('crit_crimson', 'lacquer', { color: new THREE.Color(0x7a1020), roughness: 0.4 }), Secondary: P.titaniumObsidianHull, Accent: P.brushedGold, Core: glow(0xf87171) }),
    STEWARD: () => ({ Primary: mv('stew_sage', 'lacquer', { color: new THREE.Color(0x4d6b52), roughness: 0.5 }), Secondary: P.brushedTitanium, Accent: P.polishedGold, Core: glow(0xa7f3d0) }),
    KEEPER: () => ({ Primary: P.carvedSandstone, Secondary: P.walnut, Accent: P.polishedGold, Core: glow(0xffd978) }),
    ENVOY_IVORY_GOLD: () => ({ Primary: mv('env_ivory', 'lacquer', { color: new THREE.Color(0xf2ece0), roughness: 0.6, clearcoat: 0.3 }), Secondary: P.polishedGold, Accent: P.brushedGold, Core: glow(0xffe4a8) }),
    ENVOY_CORAL: () => ({ Primary: mv('env_coral', 'lacquer', { color: new THREE.Color(0xd8644a) }), Secondary: P.walnut, Accent: P.polishedGold, Core: glow(0xffb38a) }),
    ENVOY_SOLAR: () => ({ Primary: P.polishedGold, Secondary: mv('env_white', 'lacquer', { color: new THREE.Color(0xf4f1ea), roughness: 0.5 }), Accent: P.brushedGold, Core: glow(0xfff1a8) }),
    ENVOY_EMERALD: () => ({ Primary: mv('env_emerald', 'lacquer', { color: new THREE.Color(0x0f5a3c), roughness: 0.3 }), Secondary: P.brushedGold, Accent: P.polishedGold, Core: glow(0x34d399) }),
    ENVOY_DICHROIC: () => ({ Primary: mv('env_dichroic', 'brushedTitanium', { color: new THREE.Color(0x9fb4ff), iridescence: turbo ? 0 : 1, iridescenceIOR: 1.6 }), Secondary: P.titaniumObsidianHull, Accent: P.polishedGold, Core: glow(0xc4b5fd) }),
    ENVOY_FROST: () => ({ Primary: mv('env_frost', 'brushedTitanium', { color: new THREE.Color(0xe6eef6) }), Secondary: mv('env_ice', 'lacquer', { color: new THREE.Color(0x9ec9e8), roughness: 0.2 }), Accent: P.brushedTitanium, Core: glow(0x93c5fd) }),
    ENVOY_ABYSS: () => ({ Primary: mv('env_abyss', 'lacquer', { color: new THREE.Color(0x0b3b45), roughness: 0.3 }), Secondary: P.titaniumObsidianHull, Accent: P.brushedTitanium, Core: glow(0x2dd4bf) }),
    ENVOY_COSMIC: () => ({ Primary: P.obsidianMarble, Secondary: P.titaniumObsidianHull, Accent: P.polishedGold, Core: glow(0xa78bfa) }),
    ENVOY_PHOENIX: () => ({ Primary: mv('env_phoenix', 'lacquer', { color: new THREE.Color(0xb3261e), roughness: 0.32 }), Secondary: P.polishedGold, Accent: P.brushedGold, Core: glow(0xfb923c) })
  };
  const ROLE_RULES = [[/architect/i, 'ARCHITECT'], [/sentinel|security|auditor of solana/i, 'SENTINEL'], [/auditor/i, 'AUDITOR'], [/verifier|ledger/i, 'VERIFIER'], [/archiv/i, 'ARCHIVIST'], [/watch|telemetry|market/i, 'WATCHER'], [/critic|relay/i, 'CRITIC'], [/steward|atmosphere/i, 'STEWARD'], [/keeper|sanctuary/i, 'KEEPER']];
  const ENVOY_PALETTE = { 'ENVOY-SKIN-02': 'ENVOY_CORAL', 'ENVOY-SKIN-04': 'ENVOY_SOLAR', 'ENVOY-SKIN-05': 'ENVOY_EMERALD', 'ENVOY-SKIN-06': 'ENVOY_DICHROIC', 'ENVOY-SKIN-07': 'ENVOY_FROST', 'ENVOY-SKIN-08': 'ENVOY_ABYSS', 'ENVOY-SKIN-09': 'ENVOY_COSMIC', 'ENVOY-SKIN-10': 'ENVOY_PHOENIX' };

  function applyFcPalette(root, paletteKey) {
    const pal = (PALETTES[paletteKey] || PALETTES.ARCHITECT)();
    root.traverse((o) => {
      if (!o.isMesh) return;
      const n = (o.material && o.material.name) || '';
      const slot = /Primary/.test(n) ? 'Primary' : /Secondary/.test(n) ? 'Secondary' : /Accent/.test(n) ? 'Accent' : /Core/.test(n) ? 'Core' : 'Primary';
      o.material = pal[slot];
      o.castShadow = !turbo; o.receiveShadow = false;
    });
  }
  function envOnOriginals(root) {
    root.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => { if ('envMap' in m && !m.envMap) { m.envMap = pbr.envMap; m.envMapIntensity = 0.9; m.needsUpdate = true; } });
      o.castShadow = !turbo;
    });
  }
  // Ivo variants: keep skin / face / hair / eyes / glow; restyle armour + cloth
  function applyIvoVariant(root, variant) {
    if (variant === 'ORIGINAL') { envOnOriginals(root); return; }
    const map = variant === 'GOLD'
      ? { GlazedPorcelain: P.brushedGold, BrushedTitanium: P.polishedGold, MidnightNavyCloth: mv('ivo_gold_cloth', 'lacquer', { color: new THREE.Color(0x2a2116), roughness: 0.55 }), Cowl: P.brushedGold, AgedBrass: P.polishedGold, BootLeather: P.titaniumObsidianHull, AlienScales: P.brushedGold }
      : { GlazedPorcelain: P.titaniumObsidianHull, BrushedTitanium: P.brushedGold, MidnightNavyCloth: mv('ivo_obs_cloth', 'lacquer', { color: new THREE.Color(0x0c0f14), roughness: 0.5 }), Cowl: P.obsidianMarble, AgedBrass: P.polishedGold, BootLeather: P.titaniumObsidianHull, AlienScales: P.titaniumObsidianHull };
    root.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const n = o.material.name || '';
      const key = Object.keys(map).find((k) => n.includes(k));
      if (key) o.material = map[key];
      else if ('envMap' in o.material && !o.material.envMap) { o.material = o.material.clone(); o.material.envMap = pbr.envMap; o.material.envMapIntensity = 0.8; }
      o.castShadow = !turbo;
    });
  }

  /* captain crown halo (real mesh from w15_captain_hero.glb) attached to the Head bone */
  let haloTemplate = null;
  loadTemplate(CAPTAIN).then((g) => { const h = g.scene.getObjectByName('Captain_Crown_Halo'); if (h) { haloTemplate = h; } }).catch(() => notes.push('captain halo glb not loaded'));

  /* ---------------- body factory ---------------- */
  const tmpBox = new THREE.Box3();
  function normalise(obj, targetH) {
    obj.updateMatrixWorld(true);
    tmpBox.setFromObject(obj);
    const h = tmpBox.max.y - tmpBox.min.y;
    if (h > 0.05 && Number.isFinite(h)) {
      obj.scale.multiplyScalar(targetH / h);
      obj.updateMatrixWorld(true);
      tmpBox.setFromObject(obj);
      obj.position.y -= tmpBox.min.y;
    }
  }
  function pickClip(clips, names) { for (const n of names) { const c = clips.find((k) => k.name === n); if (c) return c; } return null; }
  const fcClipsPromise = loadTemplate(fcUrl('aurelian_wayfarer', 1)).then((g) => g.animations).catch(() => []);
  const rotOnly = (clip) => { const c = clip.clone(); c.tracks = c.tracks.filter((t) => !t.name.endsWith('.position') && !t.name.endsWith('.scale')); return c; };

  async function makeBody(kind, opts) {
    // kind: 'IVO' | 'FC' | 'SOLNIK'
    let url, clipsSrc;
    if (kind === 'IVO') url = IVO;
    else if (kind === 'SOLNIK') url = SOLNIK;
    else url = fcUrl(opts.archetype, opts.lod);
    const g = await loadTemplate(url);
    const obj = SkeletonUtils.clone(g.scene);
    obj.name = 'V80_BODY_' + kind + '_' + (opts.id || '');
    obj.userData.v80Body = true;
    if (kind === 'IVO') applyIvoVariant(obj, opts.variant || 'ORIGINAL');
    else if (kind === 'FC') { if (opts.palette === 'ORIGINAL') envOnOriginals(obj); else applyFcPalette(obj, opts.palette); }
    normalise(obj, opts.height || 1.8);
    const holder = new THREE.Group();
    holder.add(obj);
    const mixer = new THREE.AnimationMixer(obj);
    const clips = kind === 'SOLNIK' ? (await fcClipsPromise).map(rotOnly) : g.animations;
    const idle = kind === 'IVO' ? pickClip(clips, ['idle_breathe']) : pickClip(clips, ['MOT-01_IDLE_BREATHING_CALM']);
    const walk = kind === 'IVO' ? pickClip(clips, ['street_walk_cycle']) : pickClip(clips, ['MOT-02_LOCO_WALK_CYCLE']);
    const gestures = (kind === 'IVO' ? ['lantern_ignite_gesture', 'gesture_cancel_return'] : ['MOT-06_GESTURE_EXPLAIN_OPEN', 'MOT-07_ATTENTIVE_LISTEN_NOD', 'MOT-04_GREET_DIGNIFIED_WAVE']).map((n) => pickClip(clips, [n])).filter(Boolean);
    const actions = { idle: idle && mixer.clipAction(idle), walk: walk && mixer.clipAction(walk), gestures: gestures.map((c) => { const a = mixer.clipAction(c); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false; return a; }) };
    if (actions.idle) { actions.idle.play(); actions.idle.time = (hash32(opts.id || 'x') % 1000) / 1000 * idle.duration; }
    let head = null, blink = [];
    obj.traverse((o) => {
      if (o.isBone && o.name === 'Head') head = o;
      if (o.isMesh && o.morphTargetDictionary) {
        const d = o.morphTargetDictionary;
        ['expr_Blink', 'blink_L', 'blink_R'].forEach((k) => { if (k in d) blink.push({ mesh: o, idx: d[k] }); });
      }
    });
    if (opts.halo && haloTemplate && head) {
      const halo = haloTemplate.clone();
      halo.traverse((o) => { if (o.isMesh) o.material = P.polishedGold; });
      // captain halo is authored in metres around a ~2.2 m figure; place it behind/above the head bone
      const s = 1 / (obj.scale.x || 1);
      halo.scale.setScalar(0.85 * s);
      halo.position.set(0, -1.75 * s, -0.04 * s);
      head.add(halo);
    }
    let stardust = null;
    if (kind === 'SOLNIK') {
      try {
        const mod = await import('/living_solnik/js/solnik_stardust_material_v41.mjs');
        stardust = mod.applyCanonicalSolnikStardustV41(THREE, obj, { energyColor: '#ffd978' });
      } catch (e) { notes.push('Solnik stardust failed: ' + e.message); }
    }
    return { holder, obj, mixer, actions, head, blink, stardust, kind, url, lod: opts.lod ?? 0, current: actions.idle, nextBlink: 1 + (hash32((opts.id || '') + 'b') % 400) / 100, blinkT: -1, nextGesture: 6 + (hash32((opts.id || '') + 'g') % 1200) / 100 };
  }

  /* ---------------- per-frame body animation ---------------- */
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
  function crossTo(b, a) { if (!a || b.current === a) return; a.reset().fadeIn(0.25).play(); if (b.current) b.current.fadeOut(0.25); b.current = a; }
  function animateBody(b, dt, speed, nearCam) {
    if (speed > 0.3 && b.actions.walk) { crossTo(b, b.actions.walk); b.actions.walk.timeScale = THREE.MathUtils.clamp(speed / 1.4, 0.6, 1.6); }
    else if (b.current === b.actions.walk || !b.current) crossTo(b, b.actions.idle);
    // occasional gesture when the camera is near and the agent is standing
    b.nextGesture -= dt;
    if (b.nextGesture <= 0 && speed < 0.2 && nearCam && b.actions.gestures.length && b.current === b.actions.idle) {
      const g = b.actions.gestures[Math.floor((b.nextGesture * -1000 + b.obj.id) % b.actions.gestures.length)];
      g.reset().fadeIn(0.3).play();
      b.actions.idle.fadeOut(0.3);
      b.current = g;
      b.nextGesture = 12 + (b.obj.id % 9);
      const done = (e) => { if (e.action === g) { b.mixer.removeEventListener('finished', done); crossTo(b, b.actions.idle); } };
      b.mixer.addEventListener('finished', done);
    } else if (b.nextGesture <= 0) b.nextGesture = 4;
    b.mixer.update(dt);
    // look-at: head yaw/pitch toward the camera (after the mixer pose)
    if (b.head && nearCam) {
      b.head.getWorldPosition(tmpV);
      let lc = camera;
      if (split) { let best = Infinity; split.forEach((p) => { const d = p.cam.position.distanceTo(tmpV); if (d < best) { best = d; lc = p.cam; } }); }
      tmpV2.copy(lc.position).sub(tmpV);
      const rootYaw = b.holder.parent ? new THREE.Euler().setFromQuaternion(b.holder.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y : 0;
      let yaw = Math.atan2(tmpV2.x, tmpV2.z) - rootYaw;
      yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      const pitch = Math.atan2(-tmpV2.y, Math.hypot(tmpV2.x, tmpV2.z));
      b.lookW = Math.min(1, (b.lookW || 0) + dt * 2);
      const w = Math.abs(yaw) < 1.3 ? b.lookW : 0;
      b.head.rotateY(THREE.MathUtils.clamp(yaw, -1.0, 1.0) * 0.8 * w);
      b.head.rotateX(THREE.MathUtils.clamp(pitch, -0.45, 0.35) * 0.6 * w);
    } else b.lookW = 0;
    // blink (morph targets)
    if (b.blink.length) {
      b.nextBlink -= dt;
      if (b.nextBlink <= 0 && b.blinkT < 0) b.blinkT = 0;
      if (b.blinkT >= 0) {
        b.blinkT += dt;
        const v = b.blinkT < 0.07 ? b.blinkT / 0.07 : b.blinkT < 0.16 ? 1 - (b.blinkT - 0.07) / 0.09 : 0;
        b.blink.forEach((k) => { k.mesh.morphTargetInfluences[k.idx] = v; });
        if (b.blinkT > 0.16) { b.blinkT = -1; b.nextBlink = 2.6 + ((b.obj.id * 7919) % 300) / 100; }
      }
    }
    if (b.stardust) b.stardust.update(dt);
  }

  /* ---------------- roster placement ---------------- */
  let roster = [];
  let rosterSource = null;
  try {
    const r = await fetch('/config/v80_286_embodied_agents_placement.min.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(); roster = j.agents || []; rosterSource = { file: 'config/v80_286_embodied_agents_placement.min.json', derivedFrom: j.derivedFrom, sourceSha256: j.sourceSha256, count: j.count };
  } catch (e) {
    try {
      const r = await fetch('/config/v80_286_embodied_agents_roster.json');
      const j = await r.json();
      roster = (j.agents || []).map((a) => ({ id: a.agentId, name: a.name, cohort: a.cohort, tier: a.tier, role: a.role, glb: a.body?.glb || a.body?.lod0Glb || null, station: a.station ? { worldId: a.station.districtId, x: a.station.x, y: a.station.y, z: a.station.z, facing: a.station.facingRad } : null }));
      rosterSource = { file: 'config/v80_286_embodied_agents_roster.json', count: roster.length };
    } catch (e2) { notes.push('roster unavailable: ' + e2.message); }
  }

  function planFor(a, idx) {
    // Deterministic body plan per roster entry
    if (a.id === 'FLAGSHIP-M1-CYBORG') return { kind: 'IVO', variant: 'GOLD', height: 1.86, attachTo: 'M1' };
    if (a.id === 'FLAGSHIP-M2-CYBORG') return { kind: 'IVO', variant: 'OBSIDIAN', height: 1.86, attachTo: 'M2' };
    if (a.id === 'FLAGSHIP-IVO-V44' || a.id === 'ENVOY-SKIN-03') return { kind: 'IVO', variant: 'ORIGINAL', height: 1.84 };
    if (a.id === 'W15-001' || a.id === 'ENVOY-SKIN-01') return { kind: 'SOLNIK', height: 1.28 };
    if (a.id === 'FLAGSHIP-SERA-VANE') return { kind: 'FC', archetype: 'aurelian_wayfarer', palette: 'ENVOY_IVORY_GOLD', height: 1.74, lod0: true };
    if (a.cohort === 'FC021_COMPANION_4') {
      const arch = FC.find((n) => (a.glb || '').includes(n)) || FC[idx % 4];
      return { kind: 'FC', archetype: arch, palette: 'ORIGINAL', height: 1.82, lod0: true };
    }
    if (a.cohort === 'LWIN_GOVERNOR_30') return { kind: 'FC', archetype: FC[(idx + 1) % 4], palette: 'GOVERNOR', height: 1.88, halo: true };
    if (a.cohort === 'FOUNDING_ENVOY_10_V65_6_PACKAGE_H') return { kind: 'FC', archetype: FC[idx % 4], palette: ENVOY_PALETTE[a.id] || 'ENVOY_IVORY_GOLD', height: 1.76 };
    const rule = ROLE_RULES.find(([re]) => re.test(a.role || ''));
    return { kind: 'FC', archetype: FC[hash32(a.id) % 4], palette: rule ? rule[1] : 'ARCHITECT', height: 1.72 + (hash32(a.id + 'h') % 14) / 100, halo: a.tier === 'CAPTAIN' };
  }

  const agentsRoot = new THREE.Group();
  agentsRoot.name = 'V80_EMBODIED_AGENTS_286';
  scene.add(agentsRoot);
  const plinthGeo = new THREE.CylinderGeometry(0.62, 0.7, 0.08, 28);
  const plinthRing = new THREE.TorusGeometry(0.64, 0.025, 6, 40);
  const agents = roster.filter((a) => a.station).map((a, i) => {
    const plan = planFor(a, i);
    const g = new THREE.Group();
    g.name = 'V80_AGENT_' + a.id;
    g.position.set(a.station.x, a.station.y, a.station.z);
    g.rotation.y = a.station.facing || 0;
    g.visible = false;
    if (!plan.attachTo) {
      const pl = new THREE.Mesh(plinthGeo, P.obsidianMarble); pl.position.y = 0.04; g.add(pl);
      const ring = new THREE.Mesh(plinthRing, P.polishedGold); ring.rotation.x = Math.PI / 2; ring.position.y = 0.085; g.add(ring);
    }
    agentsRoot.add(g);
    return { a, plan, group: g, body: null, loading: false, dist: Infinity, lastPos: new THREE.Vector3(a.station.x, a.station.y, a.station.z) };
  });
  const byId = new Map(agents.map((x) => [x.a.id, x]));

  /* =====================================================================
     Index.html / v79 primitive mannequin replacement (runtime scene-graph swap)
     ===================================================================== */
  const replaced = [];
  const before = { counted: false, proceduralFallbackRigs: 0, atlantisNonRiggedCitizens: 0, capsulePeers: 0, flatRiggedIndexBodies: 0 };
  function isProceduralRig(o) {
    // index.html createSculptedCyborgFallback(): Group → hips Group(y=0.96) → spheres/cylinders
    if (!o.isGroup || o.children.length !== 1) return false;
    const hips = o.children[0];
    if (!hips.isGroup || Math.abs(hips.position.y - 0.96) > 0.05) return false;
    let sph = 0, cyl = 0, other = 0;
    o.traverse((m) => { if (!m.isMesh) return; const t = m.geometry.type; if (t === 'SphereGeometry') sph++; else if (t === 'CylinderGeometry' || t === 'CapsuleGeometry') cyl++; else if (!/Torus|Circle/.test(t)) other++; });
    return sph >= 6 && cyl >= 6 && other === 0;
  }
  const isAtlantis = (o) => o.children.some((n) => n.name === 'ATLANTIS_ARTICULATED_CITIZEN_Root');
  // A GLTF scene clone made by index.html createCharacterActor(): its direct child is the asset root node
  // ('<asset>_Root', e.g. aurelian_wayfarer_lod1_Root / ATLANTIS_ARTICULATED_CITIZEN_Root).
  const isIndexRiggedClone = (o) => !o.userData.v80Body && o.children.some((n) => /_Root$/.test(n.name || ''));
  function bodyChildren(root) {
    return root.children.filter((c) => !c.userData.v80Body && !c.userData.isModelBrainTrigger && (isProceduralRig(c) || isAtlantis(c) || isIndexRiggedClone(c)));
  }
  function isActorRoot(o) {
    if (!o.isGroup || o.userData.v80ActorChecked === 'no') return false;
    return bodyChildren(o).length > 0 || o.userData.v80Actor;
  }
  function paletteFromIndexColor(root) {
    // read index.html's chosen armour colour from its flat material (if any) to keep department colours
    let hex = null;
    root.traverse((m) => { if (!hex && m.isMesh && m.material && m.material.color && !m.userData.v80Body) hex = m.material.color.getHex(); });
    if (hex === null) return 'ARCHITECT';
    const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl);
    if (hsl.s < 0.15) return hsl.l > 0.6 ? 'VERIFIER' : 'SENTINEL';
    if (hsl.h < 0.06 || hsl.h > 0.95) return 'CRITIC';
    if (hsl.h < 0.11) return hsl.l < 0.45 ? 'AUDITOR' : 'ENVOY_CORAL';
    if (hsl.h < 0.17) return 'GOLD_SOVEREIGN';
    if (hsl.h < 0.45) return 'STEWARD';
    if (hsl.h < 0.55) return 'ENVOY_ABYSS';
    return 'WATCHER';
  }
  const actorSlots = [];
  function hijackAdd(root) {
    if (root.userData.v80AddHijacked) return;
    root.userData.v80AddHijacked = true;
    const orig = root.add.bind(root);
    root.add = (...objs) => { const r = orig(...objs); objs.forEach((c) => { if (!c.userData.v80Body && !c.userData.isModelBrainTrigger && (isProceduralRig(c) || isAtlantis(c) || isIndexRiggedClone(c))) c.visible = false; }); return r; };
  }
  function scanIndexActors() {
    const roots = [];
    const visit = (o) => {
      if (o === agentsRoot) return;
      if (o.isGroup && !o.userData.v80Actor && isActorRoot(o)) { roots.push(o); return; }
      for (const c of o.children) visit(c);
    };
    visit(scene);
    // v79 multiplayer capsule peers (Group with a single CapsuleGeometry mesh)
    scene.traverse((o) => {
      if (o.isGroup && !o.userData.v80Actor && o.children.length === 1 && o.children[0].isMesh && o.children[0].geometry.type === 'CapsuleGeometry' && o.children[0].geometry.parameters.radius < 0.4 && o.children[0].geometry.parameters.height > 0.7) roots.push(o);
    });
    roots.forEach((root) => {
      const kids = bodyChildren(root);
      const capsule = root.children.length === 1 && root.children[0].isMesh && root.children[0].geometry.type === 'CapsuleGeometry';
      if (!before.counted) {
        kids.forEach((k) => { if (isProceduralRig(k)) before.proceduralFallbackRigs++; else if (isAtlantis(k)) before.atlantisNonRiggedCitizens++; else before.flatRiggedIndexBodies++; });
        if (capsule) before.capsulePeers++;
      }
      const brain = root.children.find((c) => c.userData && c.userData.isModelBrainTrigger);
      const isPlayer = ctx.playerActor && root === ctx.playerActor.root;
      let plan;
      if (brain && brain.userData.brainKey === 'M1') plan = { kind: 'IVO', variant: 'GOLD', height: 1.86, rosterId: 'FLAGSHIP-M1-CYBORG' };
      else if (brain && brain.userData.brainKey === 'M2') plan = { kind: 'IVO', variant: 'OBSIDIAN', height: 1.86, rosterId: 'FLAGSHIP-M2-CYBORG' };
      else if (isPlayer) plan = { kind: 'FC', archetype: 'aurelian_wayfarer', palette: 'GOLD_SOVEREIGN', height: 1.82, lod0: true, player: true };
      else if (capsule) plan = { kind: 'FC', archetype: FC[hash32(root.uuid) % 4], palette: root.children[0].material.color.getHex() === 0x00e5ff ? 'ENVOY_ABYSS' : 'GOLD_SOVEREIGN', height: 1.78 };
      else plan = { kind: 'FC', archetype: FC[hash32(root.uuid) % 4], palette: paletteFromIndexColor(root), height: 1.76 };
      root.userData.v80Actor = true;
      kids.forEach((k) => { k.visible = false; });
      if (capsule) root.children[0].visible = false;
      hijackAdd(root);
      const slot = { root, plan, body: null, loading: false, lastPos: root.position.clone(), speed: 0, kind: capsule ? 'v79-capsule-peer' : (isPlayer ? 'player' : (plan.rosterId || 'index-actor')) };
      actorSlots.push(slot);
      if (plan.rosterId && byId.has(plan.rosterId)) byId.get(plan.rosterId).attachedSlot = slot;
    });
    before.counted = true;
  }

  async function ensureSlotBody(slot) {
    if (slot.body || slot.loading) return;
    slot.loading = true;
    try {
      const b = await makeBody(slot.plan.kind, { ...slot.plan, id: slot.kind + slot.root.id, lod: turbo ? 1 : (slot.plan.lod0 ? 0 : 1) });
      b.holder.userData.v80Body = true;
      slot.root.add(b.holder);
      slot.body = b;
      replaced.push({ kind: slot.kind, body: slot.plan.kind, url: b.url });
    } catch (e) { notes.push('slot body failed: ' + e.message); }
    slot.loading = false;
  }

  async function ensureAgentBody(ag, lod) {
    if (ag.loading) return;
    if (ag.body && ag.body.lod === lod) return;
    ag.loading = true;
    try {
      const b = await makeBody(ag.plan.kind, { ...ag.plan, id: ag.a.id, lod });
      if (ag.body) { ag.group.remove(ag.body.holder); ag.body.mixer.stopAllAction(); if (ag.body.stardust) ag.body.stardust.dispose(); }
      b.holder.userData.v80Body = true;
      ag.group.add(b.holder);
      ag.body = b;
    } catch (e) { notes.push(`agent ${ag.a.id} body failed: ${e.message}`); ag.failed = true; }
    ag.loading = false;
  }

  /* ---------------- nameplates (nearest few) ---------------- */
  const labelLayer = document.createElement('div');
  labelLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40';
  document.body.appendChild(labelLayer);
  const labels = [];
  for (let i = 0; i < 8; i++) {
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;transform:translate(-50%,-100%);display:none;padding:3px 9px;border-radius:8px;background:rgba(6,9,16,0.78);border:1px solid rgba(245,200,91,0.7);color:#fde68a;font:700 11px Inter,system-ui,sans-serif;white-space:nowrap;text-align:center';
    labelLayer.appendChild(el); labels.push(el);
  }
  const projV = new THREE.Vector3();

  /* ---------------- culling + LOD + draw-call guard ---------------- */
  const CULL = turbo ? 60 : 110;
  const MAX_VISIBLE = turbo ? 22 : 64;
  const LOD0_IN = 13, LOD0_OUT = 18;
  let visibleCount = 0, drawBodies = 0, selAcc = 1, scanAcc = 0, scanCount = 0;
  const camPos = new THREE.Vector3();
  function select() {
    camera.getWorldPosition(camPos);
    for (const ag of agents) {
      const s = ag.a.station;
      ag.dist = Math.hypot(s.x - camPos.x, s.y - camPos.y, s.z - camPos.z);
      if (split) split.forEach((p) => { ag.dist = Math.min(ag.dist, p.cam.position.distanceTo(tmpV.set(s.x, s.y, s.z))); });
    }
    const sorted = agents.filter((ag) => !ag.plan.attachTo && !ag.failed).sort((x, y) => x.dist - y.dist);
    let n = 0;
    for (const ag of sorted) {
      const want = ag.dist < CULL && n < MAX_VISIBLE;
      if (want) {
        n++;
        const lod = turbo ? 1 : (ag.body && ag.body.lod === 0 ? (ag.dist < LOD0_OUT ? 0 : 1) : (ag.dist < LOD0_IN || ag.plan.lod0 && ag.dist < 30 ? 0 : 1));
        ensureAgentBody(ag, ag.plan.kind === 'FC' ? lod : 0);
      }
      ag.group.visible = want && Boolean(ag.body);
    }
    visibleCount = n;
  }

  let tAcc = 0;
  let split = null;
  scanIndexActors();
  const api = {
    version: V80_CHAR_VERSION,
    agents,
    actorSlots,
    update(dt) {
      tAcc += dt; selAcc += dt; scanAcc += dt;
      if (scanAcc > (scanCount < 30 ? 0.5 : 3)) { scanAcc = 0; scanCount++; scanIndexActors(); }
      for (const slot of actorSlots) {
        if (!slot.body) { ensureSlotBody(slot); continue; }
        const p = slot.root.position;
        const sp = dt > 0 ? Math.hypot(p.x - slot.lastPos.x, p.z - slot.lastPos.z) / dt : 0;
        slot.speed = slot.speed * 0.8 + Math.min(sp, 12) * 0.2;
        slot.lastPos.copy(p);
        slot.root.getWorldPosition(tmpV);
        const d = camera.position.distanceTo(tmpV);
        if (d < (turbo ? 70 : 140) && slot.root.visible) animateBody(slot.body, dt, slot.speed, d < 9 && !slot.plan.player);
      }
      if (selAcc > 0.25) { selAcc = 0; select(); }
      drawBodies = 0;
      const near = [];
      for (const ag of agents) {
        if (!ag.group.visible || !ag.body) continue;
        drawBodies++;
        animateBody(ag.body, dt, 0, ag.dist < 9);
        if (ag.dist < 14) near.push(ag);
      }
      near.sort((x, y) => x.dist - y.dist);
      labels.forEach((el, i) => {
        const ag = split ? null : near[i];
        if (!ag) { el.style.display = 'none'; return; }
        ag.group.getWorldPosition(projV); projV.y += (ag.plan.height || 1.8) + 0.35;
        projV.project(camera);
        if (projV.z > 1) { el.style.display = 'none'; return; }
        el.style.display = 'block';
        el.style.left = ((projV.x * 0.5 + 0.5) * window.innerWidth) + 'px';
        el.style.top = ((-projV.y * 0.5 + 0.5) * window.innerHeight) + 'px';
        el.innerHTML = `${ag.a.name}<br><span style="color:#94a3b8;font-weight:500;font-size:10px">${String(ag.a.role || ag.a.cohort).slice(0, 52)}</span>`;
      });
    },
    countPrimitiveHumanoidsVisible,
    _select: () => select(),
    refresh() { selAcc = 0; select(); return { visible: agents.filter((a) => a.group.visible).length, instantiated: agents.filter((a) => a.body).length, loading: agents.filter((a) => a.loading).length + actorSlots.filter((s) => s.loading).length }; },
    // Debug/proof helper: genuine multi-camera render of the live scene (N side-by-side portrait cameras),
    // each camera framed on a roster agent's station. splitPortrait(null) restores the normal render.
    splitPortrait(ids, opts = {}) {
      const renderer = ctx.renderer;
      if (!ids) { if (renderer.__v80OrigRender) { renderer.render = renderer.__v80OrigRender; delete renderer.__v80OrigRender; } renderer.setScissorTest(false); split = null; return { ok: true, restored: true }; }
      const cams = ids.map((id) => {
        const ag = byId.get(id); if (!ag) return null;
        const s = ag.a.station; const f = s.facing || 0; const d = opts.dist ?? 2.0;
        const c = new THREE.PerspectiveCamera(opts.fov ?? 34, 1, 0.05, 400);
        c.position.set(s.x + Math.sin(f) * d, s.y + (opts.height ?? 1.62), s.z + Math.cos(f) * d);
        c.lookAt(s.x, s.y + (opts.lookY ?? 1.38), s.z);
        return { id, name: ag.a.name, cam: c, station: s };
      }).filter(Boolean);
      split = cams;
      // make sure those agents are selected regardless of the main camera position
      cams.forEach((c) => { const ag = byId.get(c.id); ensureAgentBody(ag, turbo ? 1 : 0); });
      if (!renderer.__v80OrigRender) {
        const orig = renderer.render.bind(renderer);
        renderer.__v80OrigRender = renderer.render;
        renderer.render = (sc, cam) => {
          if (!split || !split.length || renderer.getRenderTarget() !== null || cam !== camera) return orig(sc, cam);
          const size = renderer.getSize(new THREE.Vector2());
          const w = Math.floor(size.x / split.length), h = size.y;
          renderer.setScissorTest(true);
          split.forEach((p, i) => {
            p.cam.aspect = w / h; p.cam.updateProjectionMatrix();
            renderer.setViewport(i * w, 0, w, h); renderer.setScissor(i * w, 0, w, h);
            orig(sc, p.cam);
          });
          renderer.setViewport(0, 0, size.x, size.y); renderer.setScissor(0, 0, size.x, size.y);
          renderer.setScissorTest(false);
        };
      }
      return { ok: true, panels: cams.map((c) => ({ id: c.id, name: c.name, camera: c.cam.position.toArray().map((v) => +v.toFixed(2)) })) };
    },
    focus(agentId, opts = {}) {
      const ag = byId.get(agentId);
      if (!ag) return { ok: false, error: 'unknown agent ' + agentId };
      const s = ag.a.station; const f = s.facing || 0;
      const dist = opts.dist ?? 2.6, hgt = opts.height ?? 1.62, side = opts.side ?? 0.0;
      const px = s.x + Math.sin(f) * dist + Math.cos(f) * side, pz = s.z + Math.cos(f) * dist - Math.sin(f) * side;
      window.__v79CameraOverride = { pos: [px, s.y + hgt, pz], look: [s.x + (opts.lookDx || 0), s.y + (opts.lookY ?? 1.45), s.z + (opts.lookDz || 0)], showPlayer: false };
      camera.position.set(px, s.y + hgt, pz);
      selAcc = 1;
      return { ok: true, agent: ag.a.name, station: s };
    },
    dispose() { scene.remove(agentsRoot); labelLayer.remove(); },
    stats() {
      const kinds = {};
      agents.forEach((ag) => { const k = ag.plan.kind + (ag.plan.kind === 'FC' ? ':' + ag.plan.palette : ag.plan.kind === 'IVO' ? ':' + ag.plan.variant : ''); kinds[k] = (kinds[k] || 0) + 1; });
      return {
        version: V80_CHAR_VERSION,
        rosterSource,
        rosterAgentsPlaced: agents.length,
        rosterAgentsAttachedToIndexActors: agents.filter((a) => a.plan.attachTo).map((a) => a.a.id + '→' + a.plan.attachTo + (a.attachedSlot ? ' (attached)' : ' (pending)')),
        bodyPlanCounts: kinds,
        bodiesInstantiated: agents.filter((a) => a.body).length + actorSlots.filter((s) => s.body).length,
        visibleRosterBodies: drawBodies,
        selectedWithinCull: visibleCount,
        cullDistanceM: CULL, maxVisible: MAX_VISIBLE, lod0Switch: [LOD0_IN, LOD0_OUT], tier: turbo ? 'TURBO' : 'HIGH',
        indexActorsReplaced: actorSlots.map((s) => ({ kind: s.kind, body: s.plan.kind, palette: s.plan.palette || s.plan.variant, ready: Boolean(s.body) })),
        primitiveBefore: before,
        primitiveHumanoidsVisibleNow: countPrimitiveHumanoidsVisible(),
        solnikStardust: (() => { const out = []; [...agents.map((a) => a.body), ...actorSlots.map((s) => s.body)].forEach((b) => { if (b && b.stardust) out.push(b.stardust.getTelemetry()); }); return out; })(),
        glbs: glbStats,
        mountMs: Math.round(mountMs),
        notes
      };
    }
  };
  function visibleChain(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
  function countPrimitiveHumanoidsVisible() {
    const found = { proceduralRigs: 0, atlantisCitizens: 0, capsulePeers: 0, list: [] };
    scene.traverse((o) => {
      if (!o.isGroup && !o.isObject3D) return;
      if (isProceduralRig(o) && visibleChain(o)) { found.proceduralRigs++; found.list.push('procedural@' + o.parent?.position.toArray().map((v) => v.toFixed(1)).join(',')); }
      else if (o.name === 'ATLANTIS_ARTICULATED_CITIZEN_Root' && visibleChain(o)) { found.atlantisCitizens++; found.list.push('atlantis@' + o.parent?.parent?.position.toArray().map((v) => v.toFixed(1)).join(',')); }
      else if (o.isMesh && o.geometry.type === 'CapsuleGeometry' && o.parent && o.parent.children.length === 1 && o.geometry.parameters.radius < 0.4 && o.geometry.parameters.height > 0.7 && visibleChain(o)) { found.capsulePeers++; }
    });
    found.total = found.proceduralRigs + found.atlantisCitizens + found.capsulePeers;
    return found;
  }
  const mountMs = performance.now() - t0;
  if (ctx.v80) ctx.v80.worldA = Object.assign(ctx.v80.worldA || {}, { characters: api });
  return api;
}

export default mount;
