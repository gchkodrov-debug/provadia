// /v77-hypercity/v80_architecture_facades_highrises_and_interiors.mjs
// PROVADIA v80.0 — WORLD A · Architecture: v65.2 2K facade wraps on bare box buildings (runtime material
// wrap only — 0/17 frozen files touched), extruded cornices / pilasters / arched frames, the Sapphire
// Supertall Plaza (3 signature walk-in high-rises, refractive glass elevator in a glass shaft with gold rails,
// RectAreaLight cove lighting, lobby console wired to the REAL flagship high-rise solvers SW-228 and
// BUNDLE-SUITE-ARCH-500 via POST /api/all-softwares/execute), a Regime-B 2-rail WA26 deed drawer stub that
// opens the EXISTING v79 checkout (window.openProvadiaCheckout), and interiors with real THREE.Reflector
// mirrors framed in brushed gold (obsidian floors, travertine walls, fluted columns, coffered gold ceilings,
// glass hologram pedestals, interiors-v65 plates).
// Placement law: every new landmark lies OUTSIDE the Section 12 spawn box x∈[-180,180], z∈[-165,160] or
// behind the opening camera (plaza z ≥ 186 is behind the spawn camera, which looks toward −z).
// Canon: 13 districts · 206 realms · 1,041 floors.  A PROVADIA Production.

import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V80_ARCH_VERSION = '80.0.0-world-a-architecture';
const CANON = { districts: 13, realms: 206, floors: 1041, floorsLabel: '1,041' };
const SPAWN_BOX = { xMin: -180, xMax: 180, zMin: -165, zMax: 160 };
const API_BASE = (location.hostname === 'provadiacoin.com' || location.hostname === 'www.provadiacoin.com' || location.hostname.endsWith('.github.io')
  || location.hostname === '127.0.0.1' || location.hostname === 'localhost') && location.port !== '4575'
  ? 'https://api.provadiacoin.com' : '';
const FACADE_BASE = '/facades-v65';
const INTERIOR_BASE = '/interiors-v65';

const PLAZA = { x: 0, z: 360 };
const T1 = { x: 0, z: 410, w: 40, h: 320, lobbyH: 12, terraceY: 180, upperW: 34, pentY: 292, pentH: 8 };
const SHAFT = { x: 13, z: 387.4, w: 4.4 };
const WA13_SALON = { x: 15.5, y: 32, z: -247, w: 11, d: 10, h: 4.6 };
const SERA_PENT = { x: -50, y: 32, z: -264, w: 16, d: 13, h: 5.2 };

function insideSpawnBox(x, z) { return x > SPAWN_BOX.xMin && x < SPAWN_BOX.xMax && z > SPAWN_BOX.zMin && z < SPAWN_BOX.zMax; }

/* ---------------- geometry batching (one draw call per material) ---------------- */
function makeBatch(THREE) {
  const buckets = new Map();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = new THREE.Vector3();
  return {
    add(geom, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
      let g = geom.index ? geom.toNonIndexed() : geom.clone();
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      if (!g.attributes.normal) g.computeVertexNormals();
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      e.set(rot[0], rot[1], rot[2]);
      q.setFromEuler(e);
      sc.set(scale[0], scale[1], scale[2]);
      m4.compose(new THREE.Vector3(pos[0], pos[1], pos[2]), q, sc);
      g.applyMatrix4(m4);
      if (!buckets.has(mat)) buckets.set(mat, []);
      buckets.get(mat).push(g);
      geom !== g && geom.dispose && geom.userData && geom.userData.__tmp && geom.dispose();
    },
    build(parent, name, { castShadow = false, receiveShadow = true } = {}) {
      const meshes = [];
      for (const [mat, list] of buckets) {
        const merged = mergeGeometries(list, false);
        list.forEach((g) => g.dispose());
        if (!merged) continue;
        merged.computeBoundingSphere();
        const mesh = new THREE.Mesh(merged, mat);
        mesh.name = name + '_' + (mat.name || 'mat');
        mesh.castShadow = castShadow; mesh.receiveShadow = receiveShadow;
        mesh.userData.v80NoWrap = true;
        parent.add(mesh);
        meshes.push(mesh);
      }
      buckets.clear();
      return meshes;
    }
  };
}

/* Fluted column cross-section (20 flutes) extruded along +Y */
function flutedColumnGeometry(THREE, radius, height, flutes = 20) {
  const shape = new THREE.Shape();
  const steps = flutes * 8;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const f = (i % 8) / 8;
    const r = radius * (1 - 0.06 * Math.sin(f * Math.PI));
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, steps: 1, curveSegments: 4 });
  g.rotateX(-Math.PI / 2);
  return g;
}
function columnBaseGeometry(THREE, r) {
  const pts = [[0, 0], [r * 1.45, 0], [r * 1.45, r * 0.22], [r * 1.25, r * 0.3], [r * 1.32, r * 0.42], [r * 1.12, r * 0.55], [r * 1.05, r * 0.62], [0, r * 0.62]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 28);
}
/* Classical cornice profile extruded along X (length L) */
function corniceGeometry(THREE, L, s = 1) {
  const sh = new THREE.Shape();
  const p = [[0, 0], [0.35, 0], [0.35, 0.15], [0.55, 0.22], [0.6, 0.4], [0.9, 0.55], [1.0, 0.75], [1.05, 0.95], [0, 0.95]];
  sh.moveTo(p[0][0] * s, p[0][1] * s);
  for (let i = 1; i < p.length; i++) sh.lineTo(p[i][0] * s, p[i][1] * s);
  const g = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false });
  g.rotateY(-Math.PI / 2);
  g.translate(L / 2, 0, 0);
  return g; // profile projects toward +Z, runs along X
}
/* Arched frame (round-headed arch ring) in XY plane, extruded in Z */
function archFrameGeometry(THREE, w, h, t = 0.35, depth = 0.35) {
  const r = w / 2;
  const outer = new THREE.Shape();
  outer.moveTo(-r - t, 0); outer.lineTo(-r - t, h - r); outer.absarc(0, h - r, r + t, Math.PI, 0, true); outer.lineTo(r + t, 0); outer.lineTo(r, 0);
  outer.lineTo(r, h - r); outer.absarc(0, h - r, r, 0, Math.PI, false); outer.lineTo(-r, 0); outer.lineTo(-r - t, 0);
  return new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: 18 });
}

/* Canvas text panel helper */
function canvasPanel(THREE, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { canvas: c, ctx: g, tex: t, redraw(fn) { fn(g, w, h); t.needsUpdate = true; } };
}

export async function mount(ctx) {
  const { THREE, scene, camera, renderer } = ctx;
  const pbr = ctx.v80 && ctx.v80.pbr;
  if (!pbr) throw new Error('v80 pbr library not mounted');
  const turbo = pbr.turbo;
  const t0 = performance.now();
  const P = pbr.materials;
  const root = new THREE.Group();
  root.name = 'V80_WORLD_A_ARCHITECTURE';
  scene.add(root);
  const stats = { facadeWrapped: [], wrappedOutsideSpawn: 0, wrapSkippedInsideSpawn: 0, reflectors: [], rectAreaLights: 0, towers: [], interiors: [], solverCalls: [], notes: [] };
  const updaters = [];
  const reflectors = [];

  /* ---------- extra materials (variants of the 12 presets) ---------- */
  const curtainTex = (() => {
    const S = turbo ? 128 : 256;
    const data = new Uint8Array(S * S * 4), emis = new Uint8Array(S * S * 4);
    let seed = 1234567;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const bays = 4, floors = 2;
    const lit = []; for (let i = 0; i < bays * floors; i++) lit.push(rnd() < 0.28 ? 0.55 + rnd() * 0.45 : 0);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S;
      const bu = (u * bays) % 1, fv = (v * floors) % 1;
      const mull = bu < 0.035 || bu > 0.965;
      const slab = fv < 0.07;
      const trans = Math.abs(fv - 0.72) < 0.012;
      const i = (y * S + x) * 4;
      if (slab) { data[i] = 40; data[i + 1] = 36; data[i + 2] = 34; }
      else if (mull || trans) { data[i] = 196; data[i + 1] = 156; data[i + 2] = 82; }
      else { const g = 0.75 + 0.25 * v; data[i] = 46 * g; data[i + 1] = 88 * g; data[i + 2] = 150 * g; }
      data[i + 3] = 255;
      const li = lit[Math.floor(u * bays) + Math.floor(v * floors) * bays];
      if (li && !slab && !mull && !trans) { data[i] = 150; data[i + 1] = 112; data[i + 2] = 70; }
      const e = (!slab && !mull && !trans && li) ? li : 0;
      emis[i] = 255 * e; emis[i + 1] = 196 * e; emis[i + 2] = 120 * e; emis[i + 3] = 255;
    }
    const mk = (arr, srgb) => { const t = new THREE.DataTexture(arr, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
    return { map: mk(data, true), emissive: mk(emis, true) };
  })();
  const curtainMat = new THREE.MeshPhysicalMaterial({
    name: 'V80_sapphireCurtainWall', map: curtainTex.map, emissiveMap: curtainTex.emissive, emissive: new THREE.Color(0xffb25a), emissiveIntensity: 0.45,
    metalness: 0.55, roughness: 0.07, clearcoat: turbo ? 0 : 1, clearcoatRoughness: 0.02, envMap: pbr.envMap, envMapIntensity: turbo ? 1.5 : 1.25
  });
  pbr.applyAtmosphere(curtainMat);
  const bareBlockMat = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8, metalness: 0.05 });
  const emissiveWarm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.78, 0.48), toneMapped: true });
  const holoMat = new THREE.MeshBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const holoGoldMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

  /* ---------- Reflector factory (real THREE.Reflector, gold frame) ---------- */
  function addMirror(parent, w, h, pos, rotY, label) {
    const R = pbr.Reflector;
    const frameG = makeBatch(THREE);
    const ft = 0.16;
    frameG.add(new THREE.BoxGeometry(w + ft * 2, ft, 0.12), P.brushedGold, [0, h / 2 + ft / 2, 0]);
    frameG.add(new THREE.BoxGeometry(w + ft * 2, ft, 0.12), P.brushedGold, [0, -h / 2 - ft / 2, 0]);
    frameG.add(new THREE.BoxGeometry(ft, h, 0.12), P.brushedGold, [-w / 2 - ft / 2, 0, 0]);
    frameG.add(new THREE.BoxGeometry(ft, h, 0.12), P.brushedGold, [w / 2 + ft / 2, 0, 0]);
    frameG.add(new THREE.TorusGeometry(0.22, 0.05, 8, 24), P.polishedGold, [0, h / 2 + 0.38, 0.02]);
    const holder = new THREE.Group();
    holder.position.set(pos[0], pos[1], pos[2]);
    holder.rotation.y = rotY;
    holder.name = 'V80_REFLECTOR_MIRROR_' + label;
    parent.add(holder);
    frameG.build(holder, 'V80_MirrorFrame_' + label);
    if (!R) {
      const fallback = new THREE.Mesh(new THREE.PlaneGeometry(w, h), P.polishedGold);
      holder.add(fallback);
      stats.notes.push('Reflector unavailable for ' + label);
      return null;
    }
    const pr = turbo ? 0.35 : Math.min(window.devicePixelRatio || 1, 1.5);
    const resW = Math.round((turbo ? 384 : 1024) * pr), resH = Math.round(resW * h / w);
    const mirror = new R(new THREE.PlaneGeometry(w, h), { clipBias: 0.003, textureWidth: resW, textureHeight: resH, color: 0xd9dde2 });
    mirror.position.z = 0.065;
    mirror.name = 'V80_Reflector_' + label;
    mirror.userData.v80NoWrap = true;
    holder.add(mirror);
    const entry = { label, mirror, holder, w, h, res: [resW, resH], worldPos: new THREE.Vector3() };
    reflectors.push(entry);
    stats.reflectors.push({ label, size: [w, h], resolution: [resW, resH] });
    return mirror;
  }

  /* ---------- RectAreaLight cove ---------- */
  const lightCardMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.72, 0.42), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  function addCove(parent, w, h, intensity, pos, lookAt) {
    if (turbo) {
      // SwiftShader tier: adding ANY light recompiles every lit material already in the scene (hundreds of
      // CPU shader compiles), so the cove is faked with an additive warm light-pool card instead.
      const card = new THREE.Mesh(new THREE.PlaneGeometry(w, Math.max(h * 3.2, 2.4)), lightCardMat);
      card.position.set(pos[0], pos[1] - 0.25, pos[2]); card.lookAt(lookAt[0], lookAt[1], lookAt[2]);
      card.userData.v80NoWrap = true; parent.add(card);
      stats.coveCardsTurbo = (stats.coveCardsTurbo || 0) + 1;
      return card;
    }
    if (!pbr.rectAreaReady) {
      const pl = new THREE.PointLight(0xffc98a, intensity * 4, 18, 2);
      pl.position.set(pos[0], pos[1], pos[2]); parent.add(pl); return pl;
    }
    const l = new THREE.RectAreaLight(0xffc98a, intensity, w, h);
    l.position.set(pos[0], pos[1], pos[2]);
    l.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    parent.add(l);
    stats.rectAreaLights++;
    return l;
  }

  /* =====================================================================
     1. SAPPHIRE SUPERTALL PLAZA + GRAND AVENUE (behind the spawn camera)
     ===================================================================== */
  const plaza = new THREE.Group();
  plaza.name = 'V80_SAPPHIRE_SUPERTALL_PLAZA';
  root.add(plaza);
  const groundB = makeBatch(THREE);
  const marbleGround = pbr.variant('calacattaMarble', {}, [24, 34]);
  const mosaicStrip = pbr.variant('wetMosaic', {}, [3, 28]);
  const obsInlay = pbr.variant('obsidianMarble', {}, [8, 8]);
  groundB.add(new THREE.PlaneGeometry(200, 290), marbleGround, [0, 0.015, 320], [-Math.PI / 2, 0, 0]);
  groundB.add(new THREE.PlaneGeometry(12, 112), mosaicStrip, [0, 0.03, 243], [-Math.PI / 2, 0, 0]);
  groundB.add(new THREE.RingGeometry(16, 19, 64), obsInlay, [PLAZA.x, 0.035, PLAZA.z], [-Math.PI / 2, 0, 0]);
  groundB.add(new THREE.RingGeometry(26, 26.6, 96), P.polishedGold, [PLAZA.x, 0.04, PLAZA.z], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    groundB.add(new THREE.PlaneGeometry(0.35, 7), P.polishedGold, [PLAZA.x + Math.cos(a) * 22.6, 0.045, PLAZA.z + Math.sin(a) * 22.6], [-Math.PI / 2, 0, -a + Math.PI / 2]);
  }
  // Avenue curbs + gold rails
  [-6.2, 6.2].forEach((x) => groundB.add(new THREE.BoxGeometry(0.4, 0.18, 112), P.brushedGold, [x, 0.09, 243]));
  groundB.build(plaza, 'V80_PlazaGround', { receiveShadow: true });

  // Fountain: wet-mosaic basin (lathe) + armillary gold sculpture
  const fountain = new THREE.Group();
  fountain.position.set(PLAZA.x, 0, PLAZA.z);
  plaza.add(fountain);
  const fB = makeBatch(THREE);
  fB.add(new THREE.LatheGeometry([[0, 0], [14, 0], [14.2, 0.9], [13.4, 1.05], [13.2, 0.4], [0, 0.4]].map(([x, y]) => new THREE.Vector2(x, y)), 64), pbr.variant('wetMosaic', {}, [6, 1]));
  fB.add(new THREE.CircleGeometry(13.2, 64), pbr.variant('sapphireGlass', turbo ? {} : { transmission: 0.6, roughness: 0.02 }), [0, 0.75, 0], [-Math.PI / 2, 0, 0]);
  fB.add(new THREE.CylinderGeometry(1.4, 2.2, 3.2, 32), P.obsidianMarble, [0, 1.6, 0]);
  fB.build(fountain, 'V80_FountainBasin');
  const armillary = new THREE.Group();
  armillary.position.y = 7.4;
  fountain.add(armillary);
  [5.2, 4.3, 3.4].forEach((r, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.16, 12, 96), i === 1 ? P.polishedGold : P.brushedGold);
    ring.rotation.set(i * 0.7, i * 0.9, 0.3 * i);
    armillary.add(ring);
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 24), P.polishedGold);
  armillary.add(orb);
  updaters.push((dt) => { armillary.rotation.y += dt * 0.22; armillary.children[0].rotation.z += dt * 0.15; });

  // Avenue: 8 bare mid-rise blocks (wrapped below by the same facade-wrap detector)
  const avenueBlocks = [];
  const blockCfg = [];
  for (let i = 0; i < 4; i++) {
    const z = 200 + i * 26 + 12;
    blockCfg.push({ x: -30, z, w: 22, d: 24, h: 30 + (i % 2) * 12 + i * 3 }, { x: 30, z: z + 4, w: 22, d: 24, h: 36 + ((i + 1) % 2) * 10 + i * 2 });
  }
  blockCfg.forEach((b, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), bareBlockMat(0xd9ccb2));
    m.position.set(b.x, b.h / 2, b.z);
    m.name = 'V80_AVENUE_BLOCK_' + String(i + 1).padStart(2, '0');
    m.castShadow = false; m.receiveShadow = true;
    plaza.add(m);
    avenueBlocks.push(m);
  });

  /* ---------- TOWER 1 — SAPPHIRE CROWN (SW-228 defaults: 40 m plan, H/B 8 → 320 m, 82 storeys) ---------- */
  const t1 = new THREE.Group();
  t1.name = 'V80_SUPERTALL_T1_SAPPHIRE_CROWN';
  t1.position.set(T1.x, 0, T1.z);
  plaza.add(t1);
  function curtainBox(w, h, d) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    // per-face world-scale UVs: 6 m per texture tile horizontally, 7.8 m (2 floors) vertically
    for (let f = 0; f < 6; f++) {
      const sx = (f < 2) ? d : w; const sy = (f === 2 || f === 3) ? d : h;
      for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * sx / 6, uv.getY(i) * sy / 7.8); }
    }
    uv.needsUpdate = true;
    return g;
  }
  const t1B = makeBatch(THREE);
  const lobbyGlass = pbr.variant('sapphireGlass', turbo ? { opacity: 0.22 } : { transmission: 0.95, thickness: 0.3, roughness: 0.02 });
  // Curtain-wall body (12 → 180) and setback (180 → 292), crown (300 → 320)
  t1B.add(curtainBox(T1.w, T1.terraceY - T1.lobbyH, T1.w), curtainMat, [0, T1.lobbyH + (T1.terraceY - T1.lobbyH) / 2, 0]);
  t1B.add(curtainBox(T1.upperW, T1.pentY - T1.terraceY, T1.upperW), curtainMat, [0, T1.terraceY + (T1.pentY - T1.terraceY) / 2, 0]);
  t1B.add(curtainBox(T1.upperW - 4, 12, T1.upperW - 4), curtainMat, [0, T1.pentY + T1.pentH + 6, 0]);
  // Slab edges (gold) at lobby roof, terrace, penthouse floor/roof
  [[T1.lobbyH, T1.w + 0.6], [T1.terraceY, T1.w + 1.2], [T1.pentY, T1.upperW + 0.6], [T1.pentY + T1.pentH, T1.upperW + 1.4]].forEach(([y, w]) => {
    t1B.add(new THREE.BoxGeometry(w, 0.7, w), P.polishedGold, [0, y, 0]);
  });
  // Gold exoskeleton diagrid on all faces
  function diagrid(w, y0, y1, module) {
    const half = w / 2 + 0.45;
    for (let y = y0; y < y1 - 0.1; y += module) {
      const hh = Math.min(module, y1 - y);
      const len = Math.hypot(w / 2, hh);
      const ang = Math.atan2(hh, w / 2);
      for (let face = 0; face < 4; face++) {
        const ry = face * Math.PI / 2;
        const cx = Math.sin(ry) * half, cz = Math.cos(ry) * half;
        const ax = Math.cos(ry), az = -Math.sin(ry); // along-face axis
        for (const s of [-1, 1]) {
          for (const side of [-1, 1]) {
            const ox = ax * side * w / 4, oz = az * side * w / 4;
            t1B.add(new THREE.BoxGeometry(len, 0.55, 0.55), P.brushedGold, [cx + ox, y + hh / 2, cz + oz], [0, ry, s * side * ang]);
          }
        }
        t1B.add(new THREE.BoxGeometry(w + 0.9, 0.5, 0.5), P.brushedGold, [cx, y + hh, cz], [0, ry, 0]);
      }
    }
    // corner mega-columns
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t1B.add(new THREE.BoxGeometry(1.1, y1 - y0, 1.1), P.polishedGold, [sx * half, (y0 + y1) / 2, sz * half]);
  }
  diagrid(T1.w, T1.lobbyH, T1.terraceY, 24);
  diagrid(T1.upperW, T1.terraceY, T1.pentY, 22.4);
  // Crown lattice + spire
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    t1B.add(new THREE.BoxGeometry(0.45, 16, 0.45), P.polishedGold, [Math.cos(a) * 16, T1.pentY + T1.pentH + 8, Math.sin(a) * 16], [0, -a, 0.12]);
  }
  t1B.add(new THREE.TorusGeometry(16.5, 0.4, 8, 64), P.polishedGold, [0, T1.pentY + T1.pentH + 15.5, 0], [Math.PI / 2, 0, 0]);
  t1B.add(new THREE.ConeGeometry(1.2, 28, 12), P.polishedGold, [0, T1.h + 4, 0]);
  // Sky terrace (180 m): balustrade + planters on the 3 m setback ring
  const terraceY = T1.terraceY + 0.35;
  const foliageMat = new THREE.MeshStandardMaterial({ name: 'V80_foliage', color: 0x5d7a46, roughness: 0.8 });
  for (let face = 0; face < 4; face++) {
    const ry = face * Math.PI / 2, off = T1.w / 2 + 0.2;
    t1B.add(new THREE.BoxGeometry(T1.w, 0.12, 0.12), P.polishedGold, [Math.sin(ry) * off, terraceY + 1.1, Math.cos(ry) * off], [0, ry, 0]);
    t1B.add(new THREE.BoxGeometry(T1.w, 1.05, 0.04), lobbyGlass, [Math.sin(ry) * off, terraceY + 0.55, Math.cos(ry) * off], [0, ry, 0]);
    for (let k = -2; k <= 2; k++) {
      const px = Math.sin(ry) * (off - 1.6) + Math.cos(ry) * k * 7, pz = Math.cos(ry) * (off - 1.6) - Math.sin(ry) * k * 7;
      t1B.add(new THREE.BoxGeometry(1.6, 0.8, 1.6), P.travertine, [px, terraceY + 0.4, pz]);
      t1B.add(new THREE.IcosahedronGeometry(0.95, 1), foliageMat, [px, terraceY + 1.6, pz], [0, k, 0], [1, 0.8, 1]);
    }
  }
  t1B.build(t1, 'V80_T1');

  /* ---- T1 walk-in lobby (0 → 12 m): obsidian floor, travertine walls, fluted columns, coffered gold ceiling ---- */
  const lobby = new THREE.Group();
  lobby.name = 'V80_T1_LOBBY_INTERIOR';
  t1.add(lobby);
  const lB = makeBatch(THREE);
  const hw = T1.w / 2;
  lB.add(new THREE.PlaneGeometry(T1.w - 1, T1.w - 1), pbr.variant('obsidianMarble', {}, [5, 5]), [0, 0.05, 0], [-Math.PI / 2, 0, 0]);
  lB.add(new THREE.RingGeometry(6, 6.4, 72), P.polishedGold, [0, 0.07, 0], [-Math.PI / 2, 0, 0]);
  const travWall = pbr.variant('travertine', {}, [6, 2]);
  lB.add(new THREE.BoxGeometry(T1.w - 1, T1.lobbyH, 0.6), travWall, [0, T1.lobbyH / 2, hw - 0.3]);
  lB.add(new THREE.BoxGeometry(0.6, T1.lobbyH, T1.w - 1), travWall, [-hw + 0.3, T1.lobbyH / 2, 0]);
  lB.add(new THREE.BoxGeometry(0.6, T1.lobbyH, T1.w - 1), travWall, [hw - 0.3, T1.lobbyH / 2, 0]);
  // Front sapphire glazing with gold mullions, 8 m entrance gap centred
  for (let x = -hw + 2; x <= hw - 2; x += 4) {
    if (Math.abs(x) < 4.5) continue;
    lB.add(new THREE.BoxGeometry(3.9, T1.lobbyH - 0.4, 0.06), lobbyGlass, [x, T1.lobbyH / 2, -hw + 0.2]);
  }
  for (let x = -hw; x <= hw; x += 4) lB.add(new THREE.BoxGeometry(0.22, T1.lobbyH, 0.3), P.brushedGold, [x, T1.lobbyH / 2, -hw + 0.2]);
  lB.add(new THREE.BoxGeometry(T1.w, 0.4, 0.4), P.brushedGold, [0, T1.lobbyH - 0.2, -hw + 0.2]);
  lB.add(archFrameGeometry(THREE, 8.6, 10.5, 0.5, 0.5), P.polishedGold, [0, 0, -hw - 0.1]);
  // Coffered gold ceiling
  lB.add(new THREE.PlaneGeometry(T1.w - 1, T1.w - 1), P.brushedGold, [0, T1.lobbyH - 0.05, 0], [Math.PI / 2, 0, 0]);
  for (let k = -hw + 4; k <= hw - 4; k += 4) {
    lB.add(new THREE.BoxGeometry(T1.w - 1, 0.7, 0.35), P.polishedGold, [0, T1.lobbyH - 0.4, k]);
    lB.add(new THREE.BoxGeometry(0.35, 0.7, T1.w - 1), P.polishedGold, [k, T1.lobbyH - 0.4, 0]);
  }
  for (let i = -hw + 6; i <= hw - 6; i += 8) for (let j = -hw + 6; j <= hw - 6; j += 8) lB.add(new THREE.CircleGeometry(0.9, 24), emissiveWarm, [i, T1.lobbyH - 0.12, j], [Math.PI / 2, 0, 0]);
  // Cove strips
  [[0, hw - 1.2, 0], [0, -hw + 1.2, 0]].forEach(([x, z]) => lB.add(new THREE.BoxGeometry(T1.w - 3, 0.12, 0.6), emissiveWarm, [x, T1.lobbyH - 1.1, z]));
  // Fluted travertine columns with gold lathe bases/capitals
  const colG = flutedColumnGeometry(THREE, 0.62, T1.lobbyH - 1.8);
  const baseG = columnBaseGeometry(THREE, 0.62);
  for (const cx of [-12, -6, 6, 12]) for (const cz of [-8, 8]) {
    lB.add(colG, P.travertine, [cx, 0.85, cz]);
    lB.add(baseG, P.polishedGold, [cx, 0, cz]);
    lB.add(baseG, P.polishedGold, [cx, T1.lobbyH - 0.35, cz], [Math.PI, 0, 0]);
  }
  // Glass hologram pedestals (obsidian plinth + sapphire drum)
  const pedPos = [[-9, 0], [9, 0], [-9, 14], [9, 14]];
  pedPos.forEach(([x, z]) => {
    lB.add(new THREE.CylinderGeometry(1.1, 1.3, 1.0, 32), P.obsidianMarble, [x, 0.5, z]);
    lB.add(new THREE.TorusGeometry(1.15, 0.06, 8, 48), P.polishedGold, [x, 1.0, z], [Math.PI / 2, 0, 0]);
    lB.add(new THREE.CylinderGeometry(0.95, 0.95, 1.8, 32, 1, true), lobbyGlass, [x, 1.95, z]);
  });
  // Lobby console desk (walnut + gold) facing the entrance
  lB.add(new THREE.BoxGeometry(6.2, 1.05, 1.6), P.walnut, [0, 0.53, 6]);
  lB.add(new THREE.BoxGeometry(6.4, 0.08, 1.8), P.polishedGold, [0, 1.09, 6]);
  lB.build(lobby, 'V80_T1Lobby');
  // Holograms (animated, additive): mini towers on pedestals
  const holos = [];
  pedPos.forEach(([x, z], i) => {
    const h = new THREE.Group(); h.position.set(x, 1.3, z);
    const towerMini = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.6 + (i % 2) * 0.5, 0.42), holoMat);
    towerMini.position.y = 0.8 + (i % 2) * 0.25;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.02, 6, 48), holoGoldMat); ring.rotation.x = Math.PI / 2;
    h.add(towerMini, ring); lobby.add(h); holos.push(h);
  });
  updaters.push((dt, t) => holos.forEach((h, i) => { h.rotation.y += dt * (0.5 + i * 0.1); h.children[1].position.y = 0.2 + ((t * 0.4 + i * 0.25) % 1) * 1.6; }));
  // Console screen (live solver output)
  const screen = canvasPanel(THREE, 1024, 512, (g, w, h) => drawConsole(g, w, h, null));
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({ map: screen.tex, toneMapped: false }));
  screenMesh.position.set(0, 2.55, 6.55); screenMesh.rotation.y = Math.PI; // faces entrance (−z)
  screenMesh.name = 'V80_HIGHRISE_CONSOLE_SCREEN';
  screenMesh.userData.v80Clickable = 'highriseConsole';
  lobby.add(screenMesh);
  const consoleFrame = new THREE.Mesh(new THREE.BoxGeometry(4.9, 2.6, 0.12), P.brushedGold);
  consoleFrame.position.set(0, 2.55, 6.66); lobby.add(consoleFrame);
  // Warm RectAreaLight coves (lobby)
  addCove(lobby, T1.w - 6, 1.2, 4.5, [0, T1.lobbyH - 1.3, -12], [0, 0, -12]);
  addCove(lobby, T1.w - 6, 1.2, 4.5, [0, T1.lobbyH - 1.3, 12], [0, 0, 12]);

  function drawConsole(g, w, h, res) {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#0a0f1c'); grd.addColorStop(1, '#05070c');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f5c85b'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#f5c85b'; g.font = '700 34px Inter, system-ui, sans-serif';
    g.fillText('BUILT BY PROVADIA HIGH-RISE', 40, 70);
    g.fillText('ARCHITECTURE MEGA-SUITE', 40, 112);
    g.fillStyle = '#9fd8ff'; g.font = '500 22px ui-monospace, monospace';
    if (!res) {
      g.fillText('SW-228 SUPERTALL WIND/SEISMIC + SUITE-ARCH-500', 40, 170);
      g.fillText('TAP / CLICK  ▶  RUN THE REAL SOLVERS ($0.00)', 40, 210);
      g.fillStyle = '#cbd5e1';
      g.fillText(`${CANON.districts} districts · ${CANON.realms} realms · ${CANON.floorsLabel} floors`, 40, 260);
    } else if (res.error) {
      g.fillStyle = '#fca5a5'; g.fillText('SOLVER UNREACHABLE: ' + String(res.error).slice(0, 48), 40, 180);
    } else {
      const a = res.sw228 || {}, b = res.bundle || {};
      const lines = [
        `SW-228  tower ${a.towerHeightM} m · ${a.storeys} storeys · T1 ${a.fundamentalPeriodS} s`,
        `        wind base shear ${a.windBaseShearMn} MN · M ${a.windOverturningMomentGnm} GN·m`,
        `        seismic base shear ${a.seismicBaseShearMn} MN`,
        `ARCH-500 GFA ${b.grossFloorAreaM2} m² · pop ${b.occupantPopulation}`,
        `        gravity ${b.ultimateGravityLoadMn} MN (ULS) · raft ${b.raftAreaM2} m²`,
        `latency ${a.measuredLatencyMs} ms / ${b.measuredLatencyMs} ms · ${new Date(res.at).toISOString().slice(11, 19)}Z`
      ];
      lines.forEach((ln, i) => g.fillText(ln, 40, 168 + i * 44));
    }
    g.fillStyle = '#64748b'; g.font = '500 16px Inter, sans-serif'; g.fillText('A PROVADIA Production.', w - 230, h - 26);
  }

  /* ---- Glass elevator: refractive sapphire shaft + gold rails + glass cab with warm light ---- */
  const shaftH = T1.pentY + 10;
  const shaft = new THREE.Group();
  shaft.name = 'V80_T1_GLASS_ELEVATOR_SHAFT';
  shaft.position.set(SHAFT.x, 0, SHAFT.z - T1.z + 0); // local to t1
  t1.add(shaft);
  const sB = makeBatch(THREE);
  const shaftGlass = pbr.variant('sapphireGlass', turbo ? { opacity: 0.18 } : { transmission: 0.96, thickness: 0.12, roughness: 0.015, attenuationDistance: 8 });
  const sw = SHAFT.w;
  // three glazed faces (+ back against tower)
  sB.add(new THREE.BoxGeometry(sw, shaftH, 0.05), shaftGlass, [0, shaftH / 2, -sw / 2]);
  sB.add(new THREE.BoxGeometry(0.05, shaftH, sw), shaftGlass, [-sw / 2, shaftH / 2, 0]);
  sB.add(new THREE.BoxGeometry(0.05, shaftH, sw), shaftGlass, [sw / 2, shaftH / 2, 0]);
  sB.add(new THREE.BoxGeometry(sw, shaftH - T1.terraceY, 0.05), shaftGlass, [0, T1.terraceY + (shaftH - T1.terraceY) / 2, sw / 2]);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sB.add(new THREE.CylinderGeometry(0.2, 0.2, shaftH, 12), P.polishedGold, [x * sw / 2, shaftH / 2, z * sw / 2]);
  [-0.8, 0.8].forEach((x) => sB.add(new THREE.BoxGeometry(0.1, shaftH, 0.1), P.brushedGold, [x, shaftH / 2, -sw / 2 - 0.05]));
  for (let y = 0; y <= shaftH; y += 7.8) sB.add(new THREE.BoxGeometry(sw + 0.2, 0.16, sw + 0.2), P.brushedGold, [0, y, 0]);
  sB.add(archFrameGeometry(THREE, 2.6, 3.6, 0.22, 0.25), P.polishedGold, [0, 0, -sw / 2 - 0.15]);
  sB.build(shaft, 'V80_Shaft');
  const cab = new THREE.Group();
  cab.name = 'V80_T1_GLASS_ELEVATOR_CAB';
  shaft.add(cab);
  const cB = makeBatch(THREE);
  const cw = 3.4;
  cB.add(new THREE.BoxGeometry(cw, 0.22, cw), P.obsidianMarble, [0, 0.11, 0]);
  cB.add(new THREE.BoxGeometry(cw, 0.26, cw), P.polishedGold, [0, 3.45, 0]);
  cB.add(new THREE.BoxGeometry(cw, 3.2, 0.04), shaftGlass, [0, 1.8, cw / 2]);
  cB.add(new THREE.BoxGeometry(0.04, 3.2, cw), shaftGlass, [-cw / 2, 1.8, 0]);
  cB.add(new THREE.BoxGeometry(0.04, 3.2, cw), shaftGlass, [cw / 2, 1.8, 0]);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cB.add(new THREE.BoxGeometry(0.12, 3.2, 0.12), P.brushedGold, [x * cw / 2, 1.8, z * cw / 2]);
  cB.add(new THREE.BoxGeometry(cw, 0.06, 0.06), P.polishedGold, [0, 1.05, cw / 2 - 0.05]);
  cB.add(new THREE.BoxGeometry(cw - 0.3, 0.05, 0.3), emissiveWarm, [0, 3.3, 0]);
  cB.add(new THREE.BoxGeometry(cw - 0.2, 0.08, cw - 0.2), emissiveWarm, [0, 3.36, 0]);
  cB.add(new THREE.BoxGeometry(0.06, 3.0, cw - 0.4), emissiveWarm, [0, 1.8, cw / 2 - 0.08]);
  cB.add(new THREE.BoxGeometry(cw - 0.5, 0.06, 0.06), emissiveWarm, [0, 0.3, -cw / 2 + 0.05]);
  cB.build(cab, 'V80_Cab');
  if (!turbo) { const cabLight = new THREE.PointLight(0xffc98a, 22, 9, 2); cabLight.position.set(0, 3.0, 0); cab.add(cabLight); stats.pointLights = (stats.pointLights || 0) + 1; }
  const elevator = { y: 0, target: 0, v: 0, stops: { LOBBY: 0, SKY_TERRACE: T1.terraceY + 0.35, PENTHOUSE: T1.pentY + 0.35 }, riding: false, stopName: 'LOBBY' };
  cab.position.y = 0;

  /* ---- Penthouse (292 m): Reflector mirror, obsidian floor, travertine core, coffered gold, fluted columns ---- */
  const pent = new THREE.Group();
  pent.name = 'V80_T1_PENTHOUSE_INTERIOR';
  pent.position.set(0, T1.pentY, 0);
  t1.add(pent);
  const pB = makeBatch(THREE);
  const uw = T1.upperW, uh = uw / 2;
  pB.add(new THREE.BoxGeometry(uw, 0.5, uw), P.titaniumObsidianHull, [0, -0.25, 0]);
  pB.add(new THREE.PlaneGeometry(uw - 0.6, uw - 0.6), pbr.variant('obsidianMarble', {}, [4, 4]), [0, 0.02, 0], [-Math.PI / 2, 0, 0]);
  pB.add(new THREE.RingGeometry(4.2, 4.5, 64), P.polishedGold, [0, 0.04, -3], [-Math.PI / 2, 0, 0]);
  // Glazed perimeter (sapphire) with gold mullions; opening on south face at the elevator bridge
  const pentGlass = pbr.variant('sapphireGlass', turbo ? { opacity: 0.16 } : { transmission: 0.97, thickness: 0.2, roughness: 0.01, attenuationDistance: 12 });
  for (let face = 0; face < 4; face++) {
    const ry = face * Math.PI / 2;
    for (let k = -uh + 1.5; k <= uh - 1.5; k += 3) {
      const px = Math.sin(ry) * (uh - 0.1) + Math.cos(ry) * k, pz = Math.cos(ry) * (uh - 0.1) - Math.sin(ry) * k;
      const isDoor = face === 2 && Math.abs(px - SHAFT.x) < 2.6; // south face (−z) at x≈13 (elevator bridge)
      if (!isDoor) pB.add(new THREE.BoxGeometry(2.9, T1.pentH - 0.4, 0.05), pentGlass, [px, T1.pentH / 2, pz], [0, ry, 0]);
      pB.add(new THREE.BoxGeometry(0.14, T1.pentH, 0.22), P.brushedGold, [Math.sin(ry) * (uh - 0.1) + Math.cos(ry) * (k - 1.5), T1.pentH / 2, Math.cos(ry) * (uh - 0.1) - Math.sin(ry) * (k - 1.5)], [0, ry, 0]);
    }
  }
  // Travertine core wall (holds the mirror) + side partitions
  pB.add(new THREE.BoxGeometry(14, T1.pentH, 1.2), pbr.variant('travertine', { color: new THREE.Color(0.86, 0.84, 0.8) }, [3, 2]), [0, T1.pentH / 2, 6]);
  pB.add(new THREE.BoxGeometry(14.4, 0.3, 1.4), P.polishedGold, [0, T1.pentH - 0.15, 6]);
  pB.add(new THREE.BoxGeometry(14.4, 0.25, 1.4), P.polishedGold, [0, 0.12, 6]);
  // Coffered gold ceiling
  pB.add(new THREE.PlaneGeometry(uw - 0.4, uw - 0.4), pbr.variant('travertine', { color: new THREE.Color(0.95, 0.92, 0.86), emissive: new THREE.Color(0x2e2618), emissiveIntensity: 1 }, [5, 5]), [0, T1.pentH - 0.02, 0], [Math.PI / 2, 0, 0]);
  for (let k = -uh + 3.4; k <= uh - 3.4; k += 3.4) {
    pB.add(new THREE.BoxGeometry(uw - 0.6, 0.45, 0.3), P.polishedGold, [0, T1.pentH - 0.26, k]);
    pB.add(new THREE.BoxGeometry(0.3, 0.45, uw - 0.6), P.polishedGold, [k, T1.pentH - 0.26, 0]);
  }
  pB.add(new THREE.TorusGeometry(2.6, 0.12, 10, 64), P.polishedGold, [0, T1.pentH - 0.9, -3], [Math.PI / 2, 0, 0]);
  pB.add(new THREE.TorusGeometry(1.7, 0.09, 10, 64), P.polishedGold, [0, T1.pentH - 1.15, -3], [Math.PI / 2, 0, 0]);
  pB.add(new THREE.CircleGeometry(2.45, 48), emissiveWarm, [0, T1.pentH - 0.05, -3], [Math.PI / 2, 0, 0]);
  // Fluted columns
  const pcol = flutedColumnGeometry(THREE, 0.42, T1.pentH - 1.2);
  const pbase = columnBaseGeometry(THREE, 0.42);
  for (const [x, z] of [[-8, -8], [8, -8], [-8, 2], [8, 2], [-13, -3], [13, -3]]) {
    pB.add(pcol, P.calacattaMarble, [x, 0.55, z]);
    pB.add(pbase, P.polishedGold, [x, 0, z]);
    pB.add(pbase, P.polishedGold, [x, T1.pentH - 0.3, z], [Math.PI, 0, 0]);
  }
  // Furniture: lacquer + walnut sofa group, obsidian/gold tables, hologram pedestals
  pB.add(new THREE.BoxGeometry(5.4, 0.5, 1.4), pbr.variant('lacquer', { color: new THREE.Color(0xe9e2d3), roughness: 0.6 }), [0, 0.45, -8.4]);
  pB.add(new THREE.BoxGeometry(5.4, 0.9, 0.35), pbr.variant('lacquer', { color: new THREE.Color(0xe9e2d3), roughness: 0.6 }), [0, 0.95, -9.0]);
  pB.add(new THREE.BoxGeometry(5.6, 0.12, 1.6), P.polishedGold, [0, 0.16, -8.4]);
  pB.add(new THREE.BoxGeometry(3.0, 0.45, 1.4), P.obsidianMarble, [0, 0.42, -5.4]);
  pB.add(new THREE.BoxGeometry(3.1, 0.06, 1.5), P.polishedGold, [0, 0.66, -5.4]);
  pB.add(new THREE.BoxGeometry(2.4, 0.9, 1.0), P.walnut, [-9.5, 0.45, 4.2]);
  for (const x of [-4.5, 4.5]) {
    pB.add(new THREE.CylinderGeometry(0.7, 0.85, 1.0, 28), P.obsidianMarble, [x, 0.5, 3.4]);
    pB.add(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 28, 1, true), pentGlass, [x, 1.6, 3.4]);
  }
  // Elevator bridge (penthouse → shaft): glass floor + gold rails
  const bridgeLen = (T1.z - SHAFT.z) - uh;
  pB.add(new THREE.BoxGeometry(3.2, 0.12, bridgeLen + 0.6), shaftGlass, [SHAFT.x, 0.0, -uh - bridgeLen / 2]);
  [-1.6, 1.6].forEach((dx) => pB.add(new THREE.BoxGeometry(0.08, 0.08, bridgeLen + 0.6), P.polishedGold, [SHAFT.x + dx, 1.05, -uh - bridgeLen / 2]));
  pB.build(pent, 'V80_Penthouse');
  addMirror(pent, 5.6, 3.4, [0, 3.0, 5.38], Math.PI, 'T1_PENTHOUSE');
  addCove(pent, 12, 0.8, 5.5, [0, T1.pentH - 0.6, 4.6], [0, 0, -4]);
  // framed interiors-v65 plate (Crown Penthouse master sanctuary) on the west partition
  const pentPlate = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.7), new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 0.5 }));
  pentPlate.position.set(-uh + 0.6, 3.2, -3); pentPlate.rotation.y = Math.PI / 2; pent.add(pentPlate);
  const pentPlateFrame = new THREE.Mesh(new THREE.BoxGeometry(5.1, 3.0, 0.1), P.brushedGold);
  pentPlateFrame.position.set(-uh + 0.52, 3.2, -3); pentPlateFrame.rotation.y = Math.PI / 2; pent.add(pentPlateFrame);
  // Penthouse floor-level warm fill (point light; one per interior)
  if (!turbo) { const pentFill = new THREE.PointLight(0xffd7a0, 40, 24, 2); pentFill.position.set(0, T1.pentH - 1.6, -3); pent.add(pentFill); stats.pointLights = (stats.pointLights || 0) + 1; }
  stats.towers.push({ id: 'T1_SAPPHIRE_CROWN', planWidthM: T1.w, heightM: T1.h, storeysBySolverDefaults: 82, solverInputs: { spanM: 40, loadKnM: 18.5, slenderness: 8 }, lobby: true, glassElevator: true, skyTerraceY: T1.terraceY, penthouseY: T1.pentY });

  /* ---------- TOWER 2 — OBSIDIAN HELIX (32 m plan, 256 m, twisting slabs) ---------- */
  const t2 = new THREE.Group(); t2.name = 'V80_SUPERTALL_T2_OBSIDIAN_HELIX'; t2.position.set(-64, 0, 398); plaza.add(t2);
  const t2B = makeBatch(THREE);
  const segs = 32, segH = 8, t2w = 32;
  for (let i = 0; i < segs; i++) {
    const rot = i * THREE.MathUtils.degToRad(1.6);
    const sc = 1 - i * 0.006;
    t2B.add(curtainBox(t2w * sc, segH - 0.7, t2w * sc), i < 2 ? pbr.variant('sapphireGlass', turbo ? {} : { transmission: 0.9 }) : curtainMat, [0, i * segH + segH / 2, 0], [0, rot, 0]);
    t2B.add(new THREE.BoxGeometry(t2w * sc + 0.8, 0.7, t2w * sc + 0.8), i % 4 === 0 ? P.polishedGold : P.titaniumObsidianHull, [0, (i + 1) * segH - 0.35, 0], [0, rot, 0]);
  }
  t2B.add(new THREE.ConeGeometry(4, 22, 8), P.titaniumObsidianHull, [0, segs * segH + 11, 0]);
  t2B.add(new THREE.TorusGeometry(10, 0.35, 8, 48), P.polishedGold, [0, segs * segH + 1.5, 0], [Math.PI / 2, 0, 0]);
  t2B.build(t2, 'V80_T2');
  stats.towers.push({ id: 'T2_OBSIDIAN_HELIX', planWidthM: t2w, heightM: segs * segH, solverInputs: { spanM: 32, loadKnM: 18.5, slenderness: 8 } });

  /* ---------- TOWER 3 — AURELIAN NEEDLE (Ø28 m, 252 m, fluted gold fins) ---------- */
  const t3 = new THREE.Group(); t3.name = 'V80_SUPERTALL_T3_AURELIAN_NEEDLE'; t3.position.set(64, 0, 398); plaza.add(t3);
  const t3B = makeBatch(THREE);
  const cylG = new THREE.CylinderGeometry(12.5, 14, 236, 48, 1, true);
  { const uv = cylG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (Math.PI * 2 * 13.5) / 6, uv.getY(i) * 236 / 7.8); }
  t3B.add(cylG, curtainMat, [0, 118 + 8, 0]);
  t3B.add(new THREE.CylinderGeometry(14.6, 15.2, 8, 48), P.carvedSandstone, [0, 4, 0]);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    t3B.add(new THREE.BoxGeometry(0.5, 236, 1.4), P.brushedGold, [Math.cos(a) * 13.6, 126, Math.sin(a) * 13.6], [0, -a, 0]);
  }
  for (let y = 24; y < 240; y += 24) t3B.add(new THREE.TorusGeometry(13.9 - y * 0.006, 0.3, 8, 64), P.polishedGold, [0, y, 0], [Math.PI / 2, 0, 0]);
  t3B.add(new THREE.ConeGeometry(12.5, 18, 48, 1, true), P.polishedGold, [0, 244 + 9 - 1, 0]);
  t3B.build(t3, 'V80_T3');
  stats.towers.push({ id: 'T3_AURELIAN_NEEDLE', diameterM: 28, heightM: 252, solverInputs: { spanM: 28, loadKnM: 27.75, slenderness: 9 } });

  /* =====================================================================
     2. FACADE WRAPS (v65.2 2K plates) on bare boxy buildings found in the scene graph
     ===================================================================== */
  let wrapMeta = [];
  let assignments = [];
  try {
    const mod = await import('/facades-v65/provadia_v65_2_square_building_video_facade_wrapper.mjs');
    wrapMeta = mod.BESPOKE_2K_FACADE_WRAPS || [];
    assignments = mod.BUILT_V54_BUILDING_ASSIGNMENTS_120 || [];
  } catch (e) { stats.notes.push('facade wrapper module import failed: ' + e.message); }
  if (!wrapMeta.length) wrapMeta = [1, 2, 3, 4, 5, 6].map((n) => ({ wrapId: 'WRAP-0' + n, filename: ['FACADE_WRAP_01_AURELIA_MARBLE_COLONNADE_AND_24K_CLOCKWORK.jpg', 'FACADE_WRAP_02_ATLANTIS_SAPPHIRE_WATERFALL_ARCADE.jpg', 'FACADE_WRAP_03_SOLNITSATA_VARNA_GOLD_CITADEL_STONE.jpg', 'FACADE_WRAP_04_ORBITAL_SAPPHIRE_GLASS_AND_ASTROLABE_TOWER.jpg', 'FACADE_WRAP_05_WORLD_PAVILION_LIVING_VIDEO_MURAL_WALL.jpg', 'FACADE_WRAP_06_ISLAND_TOWNHOUSE_TERRACOTTA_GOLD_PALAZZO.jpg'][n - 1], pbrMaterial: { roughness: 0.5, metalness: 0.2, bumpScale: 0.04, emissiveHex: '#ffb84d', emissiveIntensity: 0.3 } }));
  const tl = new THREE.TextureLoader();
  const wrapTexCache = new Map();
  function wrapTexture(meta) {
    if (wrapTexCache.has(meta.wrapId)) return wrapTexCache.get(meta.wrapId);
    const entry = { tex: null, mats: [] };
    wrapTexCache.set(meta.wrapId, entry);
    tl.load(`${FACADE_BASE}/${meta.filename}`, (img) => {
      // Crop the plate's top roof band (~8.5 %) so it tiles vertically as storey stacks; a 3D cornice caps it.
      const src = img.image;
      const c = document.createElement('canvas');
      const W = turbo ? 1024 : 2048; const H = Math.round(W * (src.height * 0.915) / src.width);
      c.width = W; c.height = H;
      c.getContext('2d').drawImage(src, 0, src.height * 0.085, src.width, src.height * 0.915, 0, 0, W, H);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
      entry.tex = t;
      entry.mats.forEach((m) => { m.map = t; m.emissiveMap = t; m.needsUpdate = true; });
      img.dispose();
    }, undefined, () => stats.notes.push('facade plate failed: ' + meta.filename));
    return entry;
  }
  function plateUvGeometry(geom, w, h, d) {
    const g = geom.clone();
    const uv = g.attributes.uv;
    const plateW = 26, plateH = 26 * (1440 * 0.915) / 2560; // metres per plate tile
    for (let f = 0; f < 6; f++) {
      const sx = (f < 2) ? d : w; const sy = (f === 2 || f === 3) ? d : h;
      for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * sx / plateW, uv.getY(i) * sy / plateH); }
    }
    uv.needsUpdate = true;
    return g;
  }
  const ornamentBatch = makeBatch(THREE);
  let ornamentCount = 0;
  function addOrnaments(mesh, w, h, d) {
    // world-space transform of the box
    mesh.updateWorldMatrix(true, false);
    const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3();
    mesh.matrixWorld.decompose(pos, quat, scl);
    const rotY = new THREE.Euler().setFromQuaternion(quat, 'YXZ').y;
    const W = w * scl.x, H = h * scl.y, D = d * scl.z;
    const top = pos.y + H / 2, bottom = pos.y - H / 2;
    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    const toWorld = (lx, lz) => [pos.x + lx * cosR + lz * sinR, pos.z - lx * sinR + lz * cosR];
    // Cornice on all 4 sides (classical profile, brushed gold over sandstone)
    const faces = [[0, D / 2, 0, W], [0, -D / 2, Math.PI, W], [W / 2, 0, Math.PI / 2, D], [-W / 2, 0, -Math.PI / 2, D]];
    faces.forEach(([lx, lz, fr, len]) => {
      const [wx, wz] = toWorld(lx, lz);
      ornamentBatch.add(corniceGeometry(THREE, len + 1.2, 1.25), P.carvedSandstone, [wx, top - 1.0, wz], [0, rotY + fr, 0]);
      ornamentBatch.add(new THREE.BoxGeometry(len + 1.6, 0.28, 0.5), P.brushedGold, [wx, top + 0.2, wz], [0, rotY + fr, 0]);
      // string course at ground-floor height
      ornamentBatch.add(new THREE.BoxGeometry(len + 0.4, 0.45, 0.35), P.carvedSandstone, [wx, bottom + 5.4, wz], [0, rotY + fr, 0]);
    });
    // Corner pilasters (fluted, gold capitals)
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const [wx, wz] = toWorld(cx * (W / 2 + 0.1), cz * (D / 2 + 0.1));
      ornamentBatch.add(new THREE.BoxGeometry(1.0, H - 1.2, 1.0), P.carvedSandstone, [wx, bottom + (H - 1.2) / 2, wz], [0, rotY, 0]);
      ornamentBatch.add(new THREE.BoxGeometry(1.3, 0.5, 1.3), P.brushedGold, [wx, top - 1.25, wz], [0, rotY, 0]);
    }
    // Arched ground-floor frames on the two long faces
    const longFaces = W >= D ? [[0, D / 2 + 0.05, 0, W], [0, -D / 2 - 0.05, Math.PI, W]] : [[W / 2 + 0.05, 0, Math.PI / 2, D], [-W / 2 - 0.05, 0, -Math.PI / 2, D]];
    longFaces.forEach(([lx, lz, fr, len]) => {
      const n = Math.max(2, Math.floor(len / 6.5));
      for (let i = 0; i < n; i++) {
        const along = -len / 2 + (i + 0.5) * (len / n);
        const ax = lx + Math.cos(fr) * along, az = lz - Math.sin(fr) * along;
        const [wx, wz] = toWorld(ax, az);
        ornamentBatch.add(archFrameGeometry(THREE, 3.2, 4.6, 0.32, 0.3), P.polishedGold, [wx, bottom, wz], [0, rotY + fr, 0]);
        ornamentBatch.add(new THREE.PlaneGeometry(3.2, 3.0), emissiveWarm, [wx + Math.sin(rotY + fr) * 0.03, bottom + 1.5, wz + Math.cos(rotY + fr) * 0.03], [0, rotY + fr, 0]);
      }
    });
    ornamentCount++;
  }
  function wrapBareBoxes(includeSpawnBox = false) {
    const cands = [];
    scene.traverse((o) => {
      if (!o.isMesh || o.userData.v80Wrapped || o.userData.v80NoWrap || o.userData.provadiaV652Wrapped) return;
      const g = o.geometry;
      if (!g || g.type !== 'BoxGeometry' || !g.parameters) return;
      const m = o.material;
      if (!m || Array.isArray(m) || m.map || m.transparent || m.isMeshBasicMaterial || (m.transmission || 0) > 0 || m.isShaderMaterial) return;
      const s = new THREE.Vector3(); o.getWorldScale(s);
      const w = g.parameters.width * s.x, h = g.parameters.height * s.y, d = g.parameters.depth * s.z;
      if (h < 6 || w < 4 || d < 4 || h > 400) return;
      const p = new THREE.Vector3(); o.getWorldPosition(p);
      if (insideSpawnBox(p.x, p.z) && !includeSpawnBox) { stats.wrapSkippedInsideSpawn++; return; }
      cands.push({ o, w, h, d, p });
    });
    cands.sort((a, b) => (a.p.x - b.p.x) || (a.p.z - b.p.z));
    cands.forEach((c, i) => {
      // building-id attachment from the MUSE map (120 entries), plate rotated across all 6 wraps for street variety
      const asg = assignments.length ? assignments[(i * 7) % assignments.length] : null;
      const meta = wrapMeta[i % wrapMeta.length];
      const entry = wrapTexture(meta);
      const pm = meta.pbrMaterial || {};
      const mat = new THREE.MeshStandardMaterial({
        name: 'V80_FacadeWrap_' + meta.wrapId, map: entry.tex, emissiveMap: entry.tex,
        emissive: new THREE.Color(pm.emissiveHex || '#ffb84d'), emissiveIntensity: (pm.emissiveIntensity || 0.3) * 0.32,
        roughness: pm.roughness ?? 0.5, metalness: Math.min(0.35, pm.metalness ?? 0.2), envMap: pbr.envMap, envMapIntensity: 0.6
      });
      pbr.applyAtmosphere(mat);
      entry.mats.push(mat);
      const roof = P.titaniumObsidianHull;
      const original = { material: c.o.material, geometry: c.o.geometry };
      c.o.geometry = plateUvGeometry(c.o.geometry, c.w / (c.o.scale.x || 1), c.h / (c.o.scale.y || 1), c.d / (c.o.scale.z || 1));
      c.o.material = [mat, mat, roof, roof, mat, mat];
      c.o.userData.v80Wrapped = { wrapId: meta.wrapId, buildingId: asg ? (asg.id || asg.buildingId) : null, original };
      addOrnaments(c.o, c.o.geometry.parameters.width, c.o.geometry.parameters.height, c.o.geometry.parameters.depth);
      stats.facadeWrapped.push({ name: c.o.name || '(unnamed)', wrapId: meta.wrapId, sizeM: [+c.w.toFixed(1), +c.h.toFixed(1), +c.d.toFixed(1)], at: [+c.p.x.toFixed(1), +c.p.z.toFixed(1)], builtByV80: c.o.name.startsWith('V80_') });
      stats.wrappedOutsideSpawn++;
    });
    const orn = new THREE.Group(); orn.name = 'V80_FACADE_ORNAMENTS'; root.add(orn);
    ornamentBatch.build(orn, 'V80_FacadeOrnaments');
  }
  wrapBareBoxes(false);

  /* =====================================================================
     3. INTERIORS — WA13 free home salon (INTERIOR_01 look), WA26 Level-180 Crown Penthouse (Sera Vane),
        v79 WA13 alcove upgrade, Reflector swap for v79 hyper-object mirrors.
     ===================================================================== */
  const interiorPlates = {};
  function plateMaterial(file) {
    if (interiorPlates[file]) return interiorPlates[file];
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.0, emissive: 0xffffff, emissiveIntensity: 0.18 });
    tl.load(`${INTERIOR_BASE}/${file}`, (t) => { t.colorSpace = THREE.SRGBColorSpace; m.map = t; m.emissiveMap = t; m.needsUpdate = true; });
    interiorPlates[file] = m;
    return m;
  }
  pentPlate.material = plateMaterial('INTERIOR_04_CROWN_PENTHOUSE_MASTER_SANCTUARY_AND_OBSERVATORY.jpg');

  function buildSalonRoom(cfg, id, opts) {
    const g = new THREE.Group(); g.name = id; g.position.set(cfg.x, cfg.y, cfg.z); if (cfg.rotY) g.rotation.y = cfg.rotY; root.add(g);
    const b = makeBatch(THREE);
    const W = cfg.w, D = cfg.d, H = cfg.h;
    const floorMat = pbr.variant(opts.floor || 'calacattaMarble', {}, [W / 3, D / 3]);
    b.add(new THREE.BoxGeometry(W + 0.4, 0.3, D + 0.4), P.titaniumObsidianHull, [0, -0.15, 0]);
    b.add(new THREE.PlaneGeometry(W, D), floorMat, [0, 0.01, 0], [-Math.PI / 2, 0, 0]);
    b.add(new THREE.RingGeometry(2.3, 2.45, 64), P.polishedGold, [0, 0.03, 0.4], [-Math.PI / 2, 0, 0]);
    const tw = pbr.variant('travertine', { color: new THREE.Color(0.86, 0.84, 0.8) }, [W / 4, H / 4]);
    // back (+z) wall, side walls; front (−z) has 3 arched openings between columns
    b.add(new THREE.BoxGeometry(W, H, 0.3), tw, [0, H / 2, D / 2]);
    b.add(new THREE.BoxGeometry(0.3, H, D), tw, [-W / 2, H / 2, 0]);
    b.add(new THREE.BoxGeometry(0.3, H, D), tw, [W / 2, H / 2, 0]);
    // front wall with arches
    const fr = -D / 2;
    b.add(new THREE.BoxGeometry(W, H - 3.6, 0.3), tw, [0, 3.6 + (H - 3.6) / 2, fr]);
    [-W / 2 + 0.9, -1.9, 1.9, W / 2 - 0.9].forEach((x) => b.add(new THREE.BoxGeometry(1.0, 3.6, 0.3), tw, [x, 1.8, fr]));
    [-3.6, 0, 3.6].forEach((x) => b.add(archFrameGeometry(THREE, 2.4, 3.6, 0.14, 0.34), P.polishedGold, [x, 0, fr - 0.02]));
    // skirting + crown moulding gold
    [[0, D / 2 - 0.16, W, 0], [-W / 2 + 0.16, 0, D, Math.PI / 2], [W / 2 - 0.16, 0, D, Math.PI / 2]].forEach(([x, z, L, r]) => {
      b.add(new THREE.BoxGeometry(L, 0.14, 0.06), P.polishedGold, [x, 0.12, z], [0, r, 0]);
      b.add(new THREE.BoxGeometry(L, 0.22, 0.12), P.polishedGold, [x, H - 0.12, z], [0, r, 0]);
    });
    // coffered gold ceiling with central gold ring chandelier
    b.add(new THREE.PlaneGeometry(W, D), pbr.variant('travertine', { color: new THREE.Color(0.95, 0.92, 0.86), emissive: new THREE.Color(0x2e2618), emissiveIntensity: 1 }, [W / 3, D / 3]), [0, H, 0], [Math.PI / 2, 0, 0]);
    for (let x = -W / 2 + W / 4; x < W / 2 - 0.1; x += W / 4) b.add(new THREE.BoxGeometry(0.22, 0.3, D), P.polishedGold, [x, H - 0.15, 0]);
    for (let z = -D / 2 + D / 4; z < D / 2 - 0.1; z += D / 4) b.add(new THREE.BoxGeometry(W, 0.3, 0.22), P.polishedGold, [0, H - 0.15, z]);
    b.add(new THREE.CircleGeometry(1.35, 48), emissiveWarm, [0, H - 0.03, 0.4], [Math.PI / 2, 0, 0]);
    b.add(new THREE.TorusGeometry(1.45, 0.08, 10, 64), P.polishedGold, [0, H - 0.5, 0.4], [Math.PI / 2, 0, 0]);
    b.add(new THREE.TorusGeometry(0.9, 0.06, 10, 48), P.polishedGold, [0, H - 0.75, 0.4], [Math.PI / 2, 0, 0]);
    // fluted columns flanking arches
    const cg = flutedColumnGeometry(THREE, 0.24, H - 0.7), bg = columnBaseGeometry(THREE, 0.24);
    [-1.9, 1.9].forEach((x) => { b.add(cg, P.travertine, [x, 0.3, fr + 0.45]); b.add(bg, P.polishedGold, [x, 0, fr + 0.45]); b.add(bg, P.polishedGold, [x, H - 0.4, fr + 0.45], [Math.PI, 0, 0]); });
    // furniture: ivory lacquer sofa, obsidian+gold tables, desk
    const ivory = pbr.variant('lacquer', { color: new THREE.Color(0xf1ebe0), roughness: 0.7, clearcoat: 0.2 });
    b.add(new THREE.BoxGeometry(0.9, 0.45, 4.2), ivory, [-W / 2 + 0.9, 0.3, 0.6]);
    b.add(new THREE.BoxGeometry(0.3, 0.75, 4.2), ivory, [-W / 2 + 0.45, 0.6, 0.6]);
    b.add(new THREE.BoxGeometry(1.0, 0.08, 4.3), P.polishedGold, [-W / 2 + 0.9, 0.06, 0.6]);
    b.add(new THREE.BoxGeometry(1.3, 0.4, 2.0), P.obsidianMarble, [-W / 2 + 2.6, 0.2, 0.6]);
    b.add(new THREE.BoxGeometry(1.36, 0.05, 2.06), P.polishedGold, [-W / 2 + 2.6, 0.42, 0.6]);
    b.add(new THREE.BoxGeometry(1.2, 0.8, 2.6), P.obsidianMarble, [W / 2 - 1.6, 0.4, 0.2]);
    b.add(new THREE.BoxGeometry(1.4, 0.06, 2.9), P.polishedGold, [W / 2 - 1.6, 0.83, 0.2]);
    // window backdrop plates behind the arches (interiors-v65 view)
    const viewMat = plateMaterial(opts.viewPlate || 'INTERIOR_05_W01_W29_WALK_IN_WORLD_ROOM_GALLERY_SUITE.jpg');
    b.build(g, id + '_Shell');
    const view = new THREE.Mesh(new THREE.PlaneGeometry(W + 4, 6), viewMat); view.position.set(0, 2.4, fr - 2.4); g.add(view);
    // framed art plates on side walls
    (opts.artPlates || []).forEach((file, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const art = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.46), plateMaterial(file));
      art.position.set(side * (W / 2 - 0.18), 2.3, -1.4); art.rotation.y = -side * Math.PI / 2; g.add(art);
      const fr2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.62, 0.05), P.brushedGold);
      fr2.position.set(side * (W / 2 - 0.15), 2.3, -1.4); fr2.rotation.y = -side * Math.PI / 2; g.add(fr2);
    });
    // Reflector mirror on the back wall
    addMirror(g, opts.mirrorW || 2.4, opts.mirrorH || 2.6, [opts.mirrorX ?? 2.2, 1.85, D / 2 - 0.17], Math.PI, id);
    // glass hologram pedestal
    const ped = new THREE.Group(); ped.position.set(-1.4, 0, D / 2 - 1.4); g.add(ped);
    const pb = makeBatch(THREE);
    pb.add(new THREE.CylinderGeometry(0.42, 0.5, 0.9, 28), P.obsidianMarble, [0, 0.45, 0]);
    pb.add(new THREE.CylinderGeometry(0.38, 0.38, 0.7, 28, 1, true), pbr.variant('sapphireGlass', turbo ? {} : { transmission: 0.9 }), [0, 1.25, 0]);
    pb.build(ped, id + '_Pedestal');
    const holo = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), holoGoldMat); holo.position.y = 1.25; ped.add(holo);
    updaters.push((dt) => { holo.rotation.y += dt * 1.2; });
    addCove(g, W - 1.2, 0.5, 3.2, [0, H - 0.35, D / 2 - 0.6], [0, 0, -1]);
    if (!turbo) { const fill = new THREE.PointLight(0xffd9a8, 18, Math.max(W, D) * 1.4, 2); fill.position.set(0, H - 1.0, 0); g.add(fill); stats.pointLights = (stats.pointLights || 0) + 1; }
    stats.interiors.push({ id, center: [cfg.x, cfg.y, cfg.z], sizeM: [W, D, H], floor: opts.floor || 'calacattaMarble', walls: 'travertine', ceiling: 'coffered polishedGold', columns: 'fluted', mirror: 'THREE.Reflector', plates: [opts.viewPlate, ...(opts.artPlates || [])].filter(Boolean) });
    return g;
  }
  const wa13 = buildSalonRoom(WA13_SALON, 'V80_WA13_FREE_HOME_01_TRAVERTINE_GOLD_SALON', {
    floor: 'calacattaMarble', viewPlate: 'INTERIOR_02_CITY_TOWNHOUSE_TWO_STORY_MARBLE_ATRIUM.jpg',
    artPlates: ['INTERIOR_01_FREE_CITIZEN_HOME_TRAVERTINE_GOLD_SALON.jpg', 'INTERIOR_06_PRIVATE_NFT_TOOL_AND_HOUSE_DESIGN_WORKBENCH_STUDY.jpg'], mirrorX: 2.4
  });
  const sera = buildSalonRoom({ ...SERA_PENT, rotY: 0 }, 'V80_WA26_LEVEL180_CROWN_PENTHOUSE_SERA_VANE', {
    floor: 'obsidianMarble', viewPlate: 'INTERIOR_03_ORBITAL_3850M_SKY_APARTMENT_SAPPHIRE_LOUNGE.jpg',
    artPlates: ['INTERIOR_04_CROWN_PENTHOUSE_MASTER_SANCTUARY_AND_OBSERVATORY.jpg', 'INTERIOR_05_W01_W29_WALK_IN_WORLD_ROOM_GALLERY_SUITE.jpg'], mirrorW: 3.2, mirrorH: 2.8, mirrorX: 3.4
  });
  // Terrace slab under the floating Level-180 penthouse so it reads as part of the D01 crown, not a floating box
  {
    const tb = makeBatch(THREE);
    tb.add(new THREE.CylinderGeometry(12.5, 11.5, 1.2, 48), P.titaniumObsidianHull, [0, -0.6, -2]);
    tb.add(new THREE.TorusGeometry(12.4, 0.1, 8, 64), P.polishedGold, [0, 1.05, -2], [Math.PI / 2, 0, 0]);
    tb.build(sera, 'V80_SeraTerrace');
  }

  // v79 WA13 alcove (created lazily by index.html) + v79 hyper-object mirrors → upgrades
  const upgraded = new WeakSet();
  let mirrorSwaps = 0;
  function upgradeV79Interiors() {
    const alcove = scene.getObjectByName('WA13_INTERIOR_GALLERY_ALCOVE');
    if (alcove && !upgraded.has(alcove)) {
      upgraded.add(alcove);
      alcove.children.forEach((c) => {
        if (!c.isMesh) return;
        const gp = c.geometry.parameters || {};
        if (gp.height > 4 && gp.width > 4) c.material = pbr.variant('travertine', {}, [3, 1.4]);
        else if (gp.height > 4) c.material = pbr.variant('travertine', {}, [2, 1.4]);
        else if (gp.width > 9 && gp.depth > 6) c.material = pbr.variant('obsidianMarble', {}, [3, 2]);
        else c.material = P.polishedGold;
      });
      addMirror(alcove, 3.0, 2.6, [0, 1.9, -3.03], 0, 'V79_WA13_ALCOVE');
      const ab = makeBatch(THREE);
      const cg = flutedColumnGeometry(THREE, 0.22, 3.7), bg = columnBaseGeometry(THREE, 0.22);
      [-4.3, 4.3].forEach((x) => { ab.add(cg, P.travertine, [x, 0.3, -2.6]); ab.add(bg, P.polishedGold, [x, 0, -2.6]); ab.add(bg, P.polishedGold, [x, 4.25, -2.6], [Math.PI, 0, 0]); });
      ab.add(new THREE.PlaneGeometry(10, 7.2), P.brushedGold, [0, 4.4, 0.2], [Math.PI / 2, 0, 0]);
      for (let x = -3.75; x <= 3.75; x += 2.5) ab.add(new THREE.BoxGeometry(0.18, 0.25, 7.2), P.polishedGold, [x, 4.28, 0.2]);
      ab.build(alcove, 'V80_AlcoveUpgrade');
      stats.interiors.push({ id: 'V79_WA13_INTERIOR_GALLERY_ALCOVE (upgraded)', mirror: 'THREE.Reflector' });
    }
    const placed = scene.getObjectByName('V79_CITIZEN_PLACED_HYPER_OBJECTS');
    if (placed && pbr.Reflector) {
      placed.traverse((o) => {
        if (!o.isMesh || upgraded.has(o)) return;
        if (o.geometry && o.geometry.type === 'CircleGeometry' && o.material && o.material.metalness >= 0.99) {
          upgraded.add(o);
          const r = o.geometry.parameters.radius || 0.79;
          const res = turbo ? 256 : 512;
          const refl = new pbr.Reflector(new THREE.CircleGeometry(r, 48), { clipBias: 0.003, textureWidth: res, textureHeight: res, color: 0xd9dde2 });
          refl.position.copy(o.position); refl.rotation.copy(o.rotation); refl.position.z += 0.005;
          o.parent.add(refl);
          o.visible = false;
          o.parent.children.forEach((s) => { if (s.isMesh && s.geometry && s.geometry.type === 'TorusGeometry') s.material = P.brushedGold; });
          reflectors.push({ label: 'V79_HYPER_OBJECT_MIRROR_' + (++mirrorSwaps), mirror: refl, holder: o.parent, w: r * 2, h: r * 2, res: [res, res], worldPos: new THREE.Vector3() });
          stats.reflectors.push({ label: 'V79_HYPER_OBJECT_MIRROR_' + mirrorSwaps, size: [r * 2, r * 2], resolution: [res, res], replaced: 'flat metal CircleGeometry mirror' });
        }
      });
    }
  }
  upgradeV79Interiors();

  /* =====================================================================
     4. HIGH-RISE CONSOLE → REAL SOLVERS + REGIME-B WA26 DEED DRAWER STUB
     ===================================================================== */
  let lastSolver = null;
  async function runHighRiseSolvers() {
    const call = async (sku, input) => {
      const t = performance.now();
      const r = await fetch(API_BASE + '/api/all-softwares/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sku, input }) });
      const j = await r.json();
      const rec = { sku, input, httpStatus: r.status, ok: Boolean(j && j.ok), roundTripMs: +(performance.now() - t).toFixed(1), at: new Date().toISOString() };
      stats.solverCalls.push(rec);
      if (!j || !j.ok) throw new Error(sku + ' → HTTP ' + r.status + ' ' + (j && (j.errorCode || j.error) || ''));
      return j.deterministicOutput;
    };
    try {
      const [sw228, bundle] = await Promise.all([
        call('SW-228', { spanM: 40, loadKnM: 18.5, slenderness: 8 }),
        call('BUNDLE-SUITE-ARCH-500', { workloadUnits: 1600, scaleMultiplier: 82, storeyHeightM: 3.9 })
      ]);
      lastSolver = { sw228, bundle, at: Date.now() };
    } catch (e) {
      lastSolver = { error: e.message, at: Date.now() };
    }
    screen.redraw((g, w, h) => drawConsole(g, w, h, lastSolver));
    renderDrawer();
    return lastSolver;
  }
  let drawer = null;
  function renderDrawer() {
    if (!drawer) return;
    const body = drawer.querySelector('[data-v80-body]');
    if (!lastSolver) { body.innerHTML = '<div style="color:#9fb3c8">Running SW-228 + BUNDLE-SUITE-ARCH-500 on the live hot-bus…</div>'; return; }
    if (lastSolver.error) { body.innerHTML = `<div style="color:#fca5a5">Solver unreachable: ${String(lastSolver.error).replace(/[<>]/g, '')}</div>`; return; }
    const a = lastSolver.sw228, b = lastSolver.bundle;
    const row = (k, v, u = '') => `<tr><td style="color:#94a3b8;padding:2px 8px 2px 0">${k}</td><td style="color:#f8fafc;font-family:ui-monospace,monospace">${v}${u ? ' ' + u : ''}</td></tr>`;
    body.innerHTML = `
      <div style="color:#f5c85b;font-weight:800;margin:4px 0">SW-228 · ${a.domainAlgorithm}</div>
      <table>${row('Tower height', a.towerHeightM, 'm')}${row('Storeys', a.storeys)}${row('Total weight', a.totalWeightMn, 'MN')}${row('Fundamental period', a.fundamentalPeriodS, 's')}${row('Wind base shear', a.windBaseShearMn, 'MN')}${row('Wind overturning', a.windOverturningMomentGnm, 'GN·m')}${row('Seismic base shear', a.seismicBaseShearMn, 'MN')}${row('Measured latency', a.measuredLatencyMs, 'ms')}</table>
      <div style="color:#f5c85b;font-weight:800;margin:8px 0 4px">BUNDLE-SUITE-ARCH-500 · ${b.domainAlgorithm}</div>
      <table>${row('Building height', b.buildingHeightM, 'm')}${row('Gross floor area', b.grossFloorAreaM2, 'm²')}${row('Occupants', b.occupantPopulation)}${row('ULS gravity', b.ultimateGravityLoadMn, 'MN')}${row('Raft area', b.raftAreaM2, 'm²')}${row('Measured latency', b.measuredLatencyMs, 'ms')}</table>
      <div style="color:#64748b;font-size:11px;margin-top:6px">Tower T1 as built: 40 m plan × 320 m (SW-228 defaults). Inputs sent: SW-228 {spanM:40, loadKnM:18.5, slenderness:8}; ARCH-500 {workloadUnits:1600, scaleMultiplier:82}. ${CANON.districts} districts · ${CANON.realms} realms · ${CANON.floorsLabel} floors.</div>`;
  }
  function openDrawer() {
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'v80HighRiseDrawer';
      drawer.style.cssText = 'position:fixed;right:18px;top:120px;z-index:9930;width:380px;max-width:92vw;max-height:72vh;overflow:auto;background:rgba(6,9,16,0.95);border:1.5px solid #f5c85b;border-radius:14px;padding:14px;color:#f6f1e7;font:12px/1.45 Inter,system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,0.8)';
      drawer.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center"><strong style="color:#f5c85b;font-size:13px">BUILT BY PROVADIA HIGH-RISE ARCHITECTURE MEGA-SUITE</strong>
        <button data-v80-close style="background:#172136;color:#f6f1e7;border:1px solid #f5c85b;border-radius:7px;padding:2px 9px;cursor:pointer">✕</button></div>
        <div data-v80-body style="margin-top:8px"></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
          <button data-v80-rerun style="flex:1;background:#1d2a44;color:#9fd8ff;border:1px solid #38bdf8;border-radius:8px;padding:6px;cursor:pointer;font-weight:700">RE-RUN SOLVERS ($0.00)</button>
          <button data-v80-ride style="flex:1;background:#2a2412;color:#fde68a;border:1px solid #f5c85b;border-radius:8px;padding:6px;cursor:pointer;font-weight:700">RIDE GLASS ELEVATOR</button>
          <button data-v80-deed style="flex:1 1 100%;background:#0f2a1f;color:#a7f3d0;border:1px solid #10b981;border-radius:8px;padding:6px;cursor:pointer;font-weight:700">WA26 PENTHOUSE DEED · REGIME B (PROVADIA COIN / CHAIN 777111 ONLY)</button>
        </div>`;
      document.body.appendChild(drawer);
      drawer.querySelector('[data-v80-close]').onclick = () => { drawer.style.display = 'none'; };
      drawer.querySelector('[data-v80-rerun]').onclick = () => { lastSolver = null; renderDrawer(); runHighRiseSolvers(); };
      drawer.querySelector('[data-v80-ride]').onclick = () => rideElevator('PENTHOUSE');
      drawer.querySelector('[data-v80-deed]').onclick = () => openWa26DeedDrawer();
    }
    drawer.style.display = 'block';
    renderDrawer();
    if (!lastSolver || lastSolver.error) runHighRiseSolvers();
  }
  function openWa26DeedDrawer() {
    // Stub only: commerce is unified by a later lane. Opens the EXISTING v79 checkout, which classifies
    // WA26-* SKUs as REGIME_B_CRYPTO_ONLY (2 rails). Server-side price lookup; no client price is sent.
    if (typeof window.openProvadiaCheckout === 'function') {
      window.openProvadiaCheckout({ skuId: 'WA26-V80-T1-SAPPHIRE-CROWN-PENTHOUSE-L82', itemType: 'WA26_REAL_ESTATE', title: 'WA26 Deed — Sapphire Crown Penthouse (T1, +292 m)' });
      return { opened: 'v79 openProvadiaCheckout', regime: 'REGIME_B_CRYPTO_ONLY' };
    }
    return { opened: false, reason: 'v79 checkout not mounted' };
  }

  /* Prompt pill near the console / elevator door */
  const pill = document.createElement('button');
  pill.id = 'v80HighRisePill';
  pill.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:9920;display:none;background:rgba(10,12,20,0.92);color:#f5c85b;border:1.5px solid #f5c85b;border-radius:999px;padding:8px 16px;font:800 12px Inter,system-ui,sans-serif;cursor:pointer;letter-spacing:0.04em';
  document.body.appendChild(pill);
  let pillAction = null;
  pill.onclick = () => { if (pillAction) pillAction(); };

  // Click on the console screen mesh
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  renderer.domElement.addEventListener('pointerdown', (ev) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(screenMesh, false)[0];
    if (hit && hit.distance < 30) openDrawer();
  });

  /* =====================================================================
     5. WALK-IN LOCOMOTION inside v80 zones (index.html clamps WASD to the boulevard; we restore + move)
     ===================================================================== */
  const keys = {};
  const kd = (e) => { const k = e.key.toLowerCase(); if (/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright)$/.test(k) && !(e.target && /input|textarea/i.test(e.target.tagName))) keys[k] = e.type === 'keydown'; };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', kd);
  const tW = (x, z) => [T1.x + x, T1.z + z];
  // Priority order matters: interiors before the plaza that surrounds them.
  const zones = [
    { id: 'T1_LOBBY', y: 0, rects: [[T1.x - 19.2, T1.x + 19.2, 390.6, 429.4], [T1.x - 4.2, T1.x + 4.2, 389.4, 391]], blockers: [[-3.3, 3.3, T1.z + 5.0, T1.z + 7.0], ...pedPos.map(([x, z]) => [T1.x + x - 1.4, T1.x + x + 1.4, T1.z + z - 1.4, T1.z + z + 1.4]), ...[-12, -6, 6, 12].flatMap((cx) => [-8, 8].map((cz) => [cx - 0.9, cx + 0.9, T1.z + cz - 0.9, T1.z + cz + 0.9]))] },
    { id: 'PLAZA', y: 0, rects: [[-98, 98, 182, 462]], blockers: [[-41.5, -18.5, 188, 304], [18.5, 41.5, 192, 308], [-80.5, -47.5, 381.5, 414.5], [48.5, 79.5, 382.5, 413.5], [PLAZA.x - 14.3, PLAZA.x + 14.3, PLAZA.z - 14.3, PLAZA.z + 14.3], [T1.x - 20.3, T1.x + 20.3, 389.6, 430.4], [SHAFT.x - 2.3, SHAFT.x + 2.3, SHAFT.z - 2.3, SHAFT.z + 2.3]] },
    { id: 'SKY_TERRACE', y: T1.terraceY + 0.35, rects: [[T1.x - 19.6, T1.x + 19.6, T1.z - 19.6, T1.z - 17.2], [T1.x - 19.6, T1.x + 19.6, T1.z + 17.2, T1.z + 19.6], [T1.x - 19.6, T1.x - 17.2, T1.z - 19.6, T1.z + 19.6], [T1.x + 17.2, T1.x + 19.6, T1.z - 19.6, T1.z + 19.6], [SHAFT.x - 1.5, SHAFT.x + 1.5, SHAFT.z - 1.5, T1.z - 17]], blockers: [] },
    { id: 'T1_PENTHOUSE', y: T1.pentY, rects: [[T1.x - 16.4, T1.x + 16.4, T1.z - 16.4, T1.z + 16.4], [SHAFT.x - 1.5, SHAFT.x + 1.5, SHAFT.z - 1.4, T1.z - 16]], blockers: [[-7.1, 7.1, T1.z + 5.3, T1.z + 6.7], [-2.8, 2.8, T1.z - 9.3, T1.z - 7.6]] },
    { id: 'WA13_SALON', y: WA13_SALON.y, rects: [[WA13_SALON.x - 5.2, WA13_SALON.x + 5.2, WA13_SALON.z - 4.8, WA13_SALON.z + 4.7]], blockers: [] },
    { id: 'WA26_L180_PENTHOUSE', y: SERA_PENT.y, rects: [[SERA_PENT.x - 7.7, SERA_PENT.x + 7.7, SERA_PENT.z - 6.2, SERA_PENT.z + 6.2], [SERA_PENT.x - 9, SERA_PENT.x + 9, SERA_PENT.z - 13, SERA_PENT.z - 6.2]], blockers: [] }
  ];
  const inRect = (r, x, z) => x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3];
  function zoneAt(x, y, z) {
    for (const zn of zones) {
      if (Math.abs(y - zn.y) > 1.5) continue;
      if (zn.rects.some((r) => inRect(r, x, z))) return zn;
    }
    return null;
  }
  function walkable(zn, x, z) {
    const at = zoneAt(x, zn.y, z); // crossing between zones of the same level (plaza ↔ lobby) is allowed
    if (!at) return false;
    return !at.blockers.some((b) => inRect(b, x, z));
  }
  const lastPos = new THREE.Vector3(NaN, NaN, NaN);
  let lastZone = null;
  const camDir = new THREE.Vector3();
  function locomotion(dt) {
    const pos = ctx.playerState && ctx.playerState.position;
    if (!pos || elevator.riding) return;
    const zPrev = Number.isFinite(lastPos.x) ? zoneAt(lastPos.x, lastPos.y, lastPos.z) : null;
    let zn = zoneAt(pos.x, pos.y, pos.z);
    if (!zn && zPrev) {
      // index.html clamps WASD to the boulevard (|x|≤34, |z|≤52); if THAT clamp yanked us out of a v80 zone
      // this frame, restore. Real teleports (transit, deep links) land elsewhere and are left alone.
      const jumped = Math.hypot(pos.x - lastPos.x, pos.z - lastPos.z) > 3;
      const clampSig = Math.abs(Math.abs(pos.z) - 52) < 1e-6 || Math.abs(Math.abs(pos.x) - 34) < 1e-6;
      const anyKey = keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || keys.arrowleft || keys.arrowright;
      if (jumped && clampSig && anyKey) { pos.copy(lastPos); zn = zPrev; }
    }
    if (zn) {
      const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
      const s = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
      if (f || s) {
        camera.getWorldDirection(camDir); camDir.y = 0; camDir.normalize();
        const rx = -camDir.z, rz = camDir.x;
        let vx = camDir.x * f + rx * s, vz = camDir.z * f + rz * s;
        const l = Math.hypot(vx, vz) || 1; vx /= l; vz /= l;
        const sp = 5.4 * dt;
        const nx = pos.x + vx * sp, nz = pos.z + vz * sp;
        if (walkable(zn, nx, pos.z)) pos.x = nx;
        if (walkable(zn, pos.x, nz)) pos.z = nz;
        pos.y = (zoneAt(pos.x, zn.y, pos.z) || zn).y;
        if (ctx.playerActor && ctx.playerActor.root) ctx.playerActor.root.rotation.y = Math.atan2(vx, vz);
      }
    }
    lastZone = zn ? zn.id : null;
    lastPos.copy(pos);
  }

  /* ---------- elevator ride ---------- */
  const shaftWorld = new THREE.Vector3();
  function rideElevator(stopName = 'PENTHOUSE') {
    if (!(stopName in elevator.stops)) return { ok: false, error: 'unknown stop' };
    elevator.target = elevator.stops[stopName];
    elevator.stopName = stopName;
    elevator.riding = true;
    shaft.getWorldPosition(shaftWorld);
    return { ok: true, stop: stopName, targetY: elevator.target };
  }
  function updateElevator(dt) {
    const pos = ctx.playerState && ctx.playerState.position;
    const d = elevator.target - elevator.y;
    if (Math.abs(d) > 0.01) {
      const maxV = 18, acc = 4.5;
      const want = Math.sign(d) * Math.min(maxV, Math.sqrt(2 * acc * Math.abs(d)));
      elevator.v += THREE.MathUtils.clamp(want - elevator.v, -acc * dt, acc * dt);
      elevator.y += elevator.v * dt;
      if ((d > 0 && elevator.y > elevator.target) || (d < 0 && elevator.y < elevator.target)) { elevator.y = elevator.target; elevator.v = 0; }
    } else { elevator.y = elevator.target; elevator.v = 0; }
    cab.position.y = elevator.y;
    if (elevator.riding && pos) {
      shaft.getWorldPosition(shaftWorld);
      pos.set(shaftWorld.x, elevator.y + 0.22, shaftWorld.z + 0.3);
      lastPos.copy(pos);
      window.__v79CameraOverride = { pos: [shaftWorld.x - 0.9, elevator.y + 1.9, shaftWorld.z + 1.1], look: [shaftWorld.x - 6, elevator.y + 0.6, shaftWorld.z - 30], showPlayer: true };
      if (elevator.y === elevator.target) {
        elevator.riding = false;
        window.__v79CameraOverride = null;
        // step out onto the floor of the stop
        if (elevator.stopName === 'LOBBY') pos.set(shaftWorld.x, 0, shaftWorld.z - 3.4);
        else pos.set(shaftWorld.x, elevator.target - 0.35, shaftWorld.z + 4.2);
        lastPos.copy(pos);
      }
    }
  }

  /* ---------- proximity pill ---------- */
  const tmpV = new THREE.Vector3();
  function updatePill() {
    const pos = ctx.playerState && ctx.playerState.position;
    if (!pos) return;
    screenMesh.getWorldPosition(tmpV);
    const dConsole = Math.hypot(pos.x - tmpV.x, pos.z - tmpV.z) + Math.abs(pos.y - 0) * 2;
    shaft.getWorldPosition(shaftWorld);
    const dShaft = Math.hypot(pos.x - shaftWorld.x, pos.z - shaftWorld.z);
    let label = null;
    if (!elevator.riding && dConsole < 7 && pos.y < 2) { label = '▶ BUILT BY PROVADIA HIGH-RISE ARCHITECTURE MEGA-SUITE — RUN REAL SOLVERS'; pillAction = openDrawer; }
    else if (!elevator.riding && dShaft < 4.5) {
      const atY = pos.y;
      const next = atY < 5 ? 'PENTHOUSE' : (atY > T1.pentY - 5 ? 'LOBBY' : 'PENTHOUSE');
      label = `▶ RIDE SAPPHIRE GLASS ELEVATOR → ${next === 'PENTHOUSE' ? 'PENTHOUSE +292 m' : 'LOBBY'}`;
      pillAction = () => { elevator.y = Math.abs(atY - elevator.y) < 3 ? elevator.y : (atY < 5 ? 0 : atY); rideElevator(next); };
    }
    if (label) { pill.textContent = label; pill.style.display = 'block'; } else { pill.style.display = 'none'; pillAction = null; }
  }

  /* ---------- reflector distance gating (draw-call + fill-rate guard) ---------- */
  function updateReflectors() {
    for (const r of reflectors) {
      r.mirror.getWorldPosition(r.worldPos);
      const d = camera.position.distanceTo(r.worldPos);
      r.mirror.visible = d < (turbo ? 22 : 40);
    }
  }

  /* =====================================================================
     6. DEBUG / PROOF TELEPORTS (window.__v80Apis.worldA)
     ===================================================================== */
  function setPlayer(x, y, z, rotY) {
    const pos = ctx.playerState && ctx.playerState.position;
    if (pos) { pos.set(x, y, z); lastPos.copy(pos); }
    if (ctx.playerActor && ctx.playerActor.root && typeof rotY === 'number') ctx.playerActor.root.rotation.y = rotY;
  }
  function cam(pos, look, showPlayer = true) {
    window.__v79CameraOverride = { pos, look, showPlayer };
    camera.position.set(pos[0], pos[1], pos[2]); camera.lookAt(look[0], look[1], look[2]);
    return { camera: pos, look };
  }
  const teleports = {
    boulevard() { setPlayer(-3, 0, 214, Math.PI); return cam([7.5, 3.2, 196], [-6, 12, 268]); },
    avenueGoldenHour() { setPlayer(2, 0, 205, 0); return cam([-8.5, 2.4, 193], [10, 20, 300], true); },
    supertallExterior() { elevator.y = 44; elevator.target = 44; cab.position.y = 44; setPlayer(9, 0, 376, Math.PI); return cam([36, 5.5, 292], [5, 80, 392], true); },
    lobby() { setPlayer(0, 0, 392.5, 0); return cam([-6.5, 2.6, 391.2], [2.5, 3.2, 414], true); },
    penthouse() { setPlayer(-6.5, T1.pentY, T1.z - 13, 0); elevator.y = T1.pentY + 0.35; elevator.target = elevator.y; return cam([-5.2, T1.pentY + 1.75, T1.z - 10.5], [1.6, T1.pentY + 2.5, T1.z + 6.0], false); },
    wa13Salon() { setPlayer(WA13_SALON.x - 3.6, WA13_SALON.y, WA13_SALON.z - 7.5, 0); return cam([WA13_SALON.x - 3.6, WA13_SALON.y + 1.6, WA13_SALON.z - 4.3], [WA13_SALON.x + 1.6, WA13_SALON.y + 1.7, WA13_SALON.z + 4.6], false); },
    seraPenthouse() { setPlayer(SERA_PENT.x, SERA_PENT.y, SERA_PENT.z - 4, 0); return cam([SERA_PENT.x - 2.5, SERA_PENT.y + 1.7, SERA_PENT.z - 5.5], [SERA_PENT.x + 1, SERA_PENT.y + 1.5, SERA_PENT.z + 6], false); },
    release() { window.__v79CameraOverride = null; return true; }
  };

  /* =====================================================================
     frame update
     ===================================================================== */
  let tAcc = 0, scanAcc = 0;
  const api = {
    version: V80_ARCH_VERSION,
    teleports,
    runHighRiseSolvers,
    openHighRiseDrawer: openDrawer,
    openWa26DeedDrawer,
    rideElevator,
    elevator,
    reflectors,
    zones: zones.map((z) => z.id),
    currentZone: () => lastZone,
    canon: CANON,
    update(dt) {
      tAcc += dt; scanAcc += dt;
      locomotion(dt);
      updateElevator(dt);
      for (const u of updaters) u(dt, tAcc);
      updateReflectors();
      updatePill();
      if (scanAcc > 1.0) { scanAcc = 0; upgradeV79Interiors(); }
    },
    dispose() {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', kd);
      pill.remove(); if (drawer) drawer.remove();
      scene.remove(root);
    },
    stats() {
      return {
        version: V80_ARCH_VERSION,
        canon: CANON,
        facadeWrapsApplied: stats.facadeWrapped.length,
        facadeWrapsOnPreExistingSceneBoxes: stats.facadeWrapped.filter((f) => !f.builtByV80).length,
        facadeWrapsOnV80AvenueBoxes: stats.facadeWrapped.filter((f) => f.builtByV80).length,
        wrapSkippedInsideSpawnBox: stats.wrapSkippedInsideSpawn,
        ornamentedBuildings: ornamentCount,
        facadeWraps: stats.facadeWrapped,
        towers: stats.towers,
        interiors: stats.interiors,
        reflectorCount: reflectors.length,
        reflectors: stats.reflectors,
        rectAreaLights: stats.rectAreaLights,
        pointLights: stats.pointLights || 0,
        coveCardsTurbo: stats.coveCardsTurbo || 0,
        tier: turbo ? 'TURBO_SWIFTSHADER (no added lights; emissive + light cards)' : 'HIGH (RectAreaLight coves + point fills)',
        solverCalls: stats.solverCalls,
        lastSolver,
        currentZone: lastZone,
        elevator: { y: +elevator.y.toFixed(2), target: elevator.target, riding: elevator.riding },
        mountMs: Math.round(mountMs),
        notes: stats.notes
      };
    }
  };
  const mountMs = performance.now() - t0;
  if (ctx.v80) ctx.v80.worldA = Object.assign(ctx.v80.worldA || {}, { architecture: api, teleports });
  return api;
}

export default mount;
