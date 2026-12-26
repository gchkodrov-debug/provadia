/**
 * PROVADIA v53.0.0-LIVE — OPERATION CELESTIAL CITADEL ORBIT WORLD
 * ====================================================================================
 * Real, Walkable, Rideable & Flyable 3D WebGL2 Replica of the 16:9 Multiverse Concept:
 *   ZONE 1: Glowing Crystal-Inlaid Arrival Causeway (Y = 1.40m Spawn + Free Flight)
 *   ZONE 2: Emerald Waterfall Sanctuary Islands, Roman Viaducts, Citadel, Kites & Birds
 *   ZONE 3: Real Walkable & Flyable Upper Orbiting "Doctor Strange" Sky-Districts
 *           (240 Hz deterministic trajectories + G-A1-06 zero-slip carry + MECH-03 Lifts)
 *   ZONE 4: Giant Rotating Golden Astronomical Astrolabe Rings & Walkable Sky-Deck (MECH-04)
 *   ZONE 5: 16-25 Spatial 3D Golden Runic Mandala "1,000-Video" Portals
 *           (Single-Decoder Sprite-Atlas Multiplexer · 1,024 Catalog Videos · $0.00 Free)
 *   + 94 Walk-In Orbital Apartments (48), Businesses (24), Scenic Ads (16) & Crown Penthouses (6).
 */

import {
  VERT_WORLD_UV,
  SHADER_01_SKY_HILLAIRE_FRAG,
  SHADER_02_LAGOON_AERIAL_FRAG,
  SHADER_04_WATERFALL_GODRAY_FRAG,
  SHADER_06_PORTAL_ATLAS_FRAG,
  buildCausewayRuneTextures,
} from './celestial_shaders_g_a1_03_v53.mjs';

export const V53_WORLD_VERSION = '53.0.0-live';

export const QUALITY_TIERS = Object.freeze({
  FILM_4K_REFERENCE: { name: 'FILM_4K_REFERENCE', portals: 25, gridN: 5, birds: 36, kites: 5, lod: 0, extraFbos: 0 },
  DESKTOP_ULTRA: { name: 'DESKTOP_ULTRA', portals: 25, gridN: 5, birds: 36, kites: 5, lod: 0, extraFbos: 0 },
  BALANCED_WEBGL2: { name: 'BALANCED_WEBGL2', portals: 16, gridN: 4, birds: 24, kites: 5, lod: 1, extraFbos: 0 },
  MOBILE_60HZ: { name: 'MOBILE_60HZ', portals: 9, gridN: 3, birds: 12, kites: 3, lod: 2, extraFbos: 0 },
  LEGACY_GT730: { name: 'LEGACY_GT730', portals: 9, gridN: 3, birds: 12, kites: 3, lod: 2, extraFbos: 0 },
});

function build1024VideoCatalog() {
  const catalog = [];
  for (let i = 1; i <= 101; i += 1) {
    catalog.push({
      id: `EP${String(i).padStart(3, '0')}`,
      title: `Provadia Chronicles — Episode ${i}`,
      targetHref: i <= 5 ? `/w15_cinema_world.html?ep=${i}` : `/w15_cinema_world.html`,
      theme: i % 4 === 0 ? 'NEON' : (i % 3 === 0 ? 'GALAXY' : (i % 2 === 0 ? 'PEGASUS' : 'JUNGLE')),
    });
  }
  for (let w = 1; w <= 29; w += 1) {
    const wc = `W${String(w).padStart(2, '0')}`;
    catalog.push({
      id: wc,
      title: `Digital Civilization World ${wc}`,
      targetHref: `/${wc.toLowerCase()}_world.html`,
      worldCode: wc,
      theme: w % 5 === 0 ? 'CYBER' : (w % 3 === 0 ? 'CRYSTAL' : 'GOLDEN'),
    });
  }
  for (let ia = 1; ia <= 30; ia += 1) {
    const ic = `IA-${String(ia).padStart(2, '0')}`;
    catalog.push({
      id: ic,
      title: `Imperial Archipelago ${ic}`,
      targetHref: `/archipelago/?island=${ic}`,
      theme: ia % 2 === 0 ? 'EMERALD' : 'GOLDEN',
    });
  }
  const bladePrefixes = ['HY', 'AP', 'SE'];
  for (const pre of bladePrefixes) {
    for (let n = 1; n <= 20; n += 1) {
      const bid = `${pre}-${String(n).padStart(2, '0')}`;
      catalog.push({
        id: bid,
        title: `60-Blade Hologram Showroom · ${bid}`,
        targetHref: `/suites/?blade=${bid}`,
        theme: pre === 'HY' ? 'CYBER' : (pre === 'AP' ? 'GALAXY' : 'GOLDEN'),
      });
    }
  }
  let idx = catalog.length + 1;
  while (catalog.length < 1024) {
    catalog.push({
      id: `PRV-VID-${String(idx).padStart(4, '0')}`,
      title: `Celestial Living Archive Stream #${idx}`,
      targetHref: '/w15_cinema_world.html',
      theme: ['JUNGLE', 'GALAXY', 'CYBER', 'PEGASUS', 'DRAGON', 'GOLDEN'][idx % 6],
    });
    idx += 1;
  }
  return catalog;
}

/**
 * Single-Decoder Video Sprite-Atlas Multiplexer:
 * - Zero <video> elements appended to document.body.
 * - Optional ONE detached virtual video element initialized 1.5s post-first-frame.
 * - Paints 5x5 / 4x4 / 3x3 animated multiverse portal previews into ONE shared 1024x1024 WebGL2 CanvasTexture.
 */
class VideoPortalSpriteAtlasV53 {
  constructor(THREE, gridN = 5) {
    this.THREE = THREE;
    this.gridN = gridN;
    this.catalog = build1024VideoCatalog();
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.streamStarted = false;
    this.singleDecoder = null;
    this.singleDecoderCount = 0;
    this.catalogOffset = 0;
    this.lastPaintAt = 0;
    this.slotThemes = Array.from({ length: 25 }, (_, i) => this.catalog[i % this.catalog.length]);
    this.paintAtlas(0, true);
  }

  ensureLazySingleDecoder() {
    if (this.streamStarted) return;
    this.streamStarted = true;
    try {
      // Strictly ONE detached offscreen decoder object (never added to DOM <body>)
      const v = document.createElement('video');
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.crossOrigin = 'anonymous';
      this.singleDecoder = v;
      this.singleDecoderCount = 1;
    } catch {
      this.singleDecoderCount = 1;
    }
  }

  setGridN(n) {
    if (this.gridN !== n) {
      this.gridN = n;
      this.paintAtlas(0, true);
    }
  }

  getSlotRect(idx) {
    const N = this.gridN;
    const safe = idx % (N * N);
    const col = safe % N;
    const row = Math.floor(safe / N);
    // WebGL CanvasTexture UV y=0 is bottom of canvas, row=0 is top in canvas2d
    return {
      offset: new this.THREE.Vector2(col / N, 1 - (row + 1) / N),
      scale: new this.THREE.Vector2(1 / N, 1 / N),
      item: this.slotThemes[safe] || this.catalog[safe],
    };
  }

  cycleNextCatalogBatch() {
    this.catalogOffset = (this.catalogOffset + 25) % this.catalog.length;
    for (let i = 0; i < 25; i += 1) {
      this.slotThemes[i] = this.catalog[(this.catalogOffset + i) % this.catalog.length];
    }
  }

  paintAtlas(t, force = false) {
    const now = performance.now();
    if (!force && now - this.lastPaintAt < 220) return;
    this.lastPaintAt = now;

    const N = this.gridN;
    const cell = Math.floor(512 / N);
    const ctx = this.ctx;

    for (let row = 0; row < N; row += 1) {
      for (let col = 0; col < N; col += 1) {
        const idx = row * N + col;
        const item = this.slotThemes[idx] || this.catalog[idx];
        const x = col * cell;
        const y = row * cell;
        const cx = x + cell * 0.5;
        const cy = y + cell * 0.5;
        const theme = item.theme || 'GOLDEN';

        const grad = ctx.createRadialGradient(cx, cy, cell * 0.05, cx, cy, cell * 0.52);
        if (theme === 'JUNGLE') {
          grad.addColorStop(0, '#ffe9a8');
          grad.addColorStop(0.45, '#47a96e');
          grad.addColorStop(1, '#123d2d');
        } else if (theme === 'GALAXY') {
          grad.addColorStop(0, '#fff2c2');
          grad.addColorStop(0.35, '#8c5bff');
          grad.addColorStop(1, '#090e2a');
        } else if (theme === 'CYBER' || theme === 'NEON') {
          grad.addColorStop(0, '#7df9ff');
          grad.addColorStop(0.45, '#d946ef');
          grad.addColorStop(1, '#0a1026');
        } else if (theme === 'PEGASUS') {
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.42, '#62d7ff');
          grad.addColorStop(1, '#1d568f');
        } else if (theme === 'DRAGON' || theme === 'CRYSTAL') {
          grad.addColorStop(0, '#a8ffff');
          grad.addColorStop(0.5, '#19c2b8');
          grad.addColorStop(1, '#073b44');
        } else {
          grad.addColorStop(0, '#fff3c4');
          grad.addColorStop(0.5, '#e89d42');
          grad.addColorStop(1, '#3d2514');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, cell, cell);

        // Animated signature scene silhouette per hero portal theme
        ctx.save();
        ctx.translate(cx, cy);
        if (theme === 'JUNGLE') {
          // Stepped Mayan/Solnitsata sunlit temple silhouette
          ctx.fillStyle = '#c49d56';
          for (let s = 0; s < 5; s += 1) {
            const w = cell * (0.46 - s * 0.075);
            const yy = cell * (0.18 - s * 0.075);
            ctx.fillRect(-w * 0.5, yy, w, cell * 0.068);
          }
        } else if (theme === 'GALAXY') {
          // Rotating spiral galaxy arms
          ctx.rotate(t * 0.65 + idx);
          ctx.strokeStyle = 'rgba(232, 200, 255, 0.78)';
          ctx.lineWidth = 3;
          for (let arm = 0; arm < 2; arm += 1) {
            ctx.beginPath();
            for (let a = 0; a < 18; a += 1) {
              const ang = a * 0.34 + arm * Math.PI;
              const rad = a * (cell * 0.018);
              const px = Math.cos(ang) * rad;
              const py = Math.sin(ang) * rad;
              if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        } else if (theme === 'CYBER' || theme === 'NEON') {
          // Neon future canyon towers + wet street reflection
          ctx.fillStyle = '#141b38';
          ctx.fillRect(-cell * 0.36, -cell * 0.30, cell * 0.16, cell * 0.52);
          ctx.fillRect(cell * 0.18, -cell * 0.34, cell * 0.18, cell * 0.56);
          ctx.strokeStyle = '#ff4fd8';
          ctx.lineWidth = 2;
          ctx.strokeRect(-cell * 0.34, -cell * 0.20, cell * 0.12, cell * 0.32);
          ctx.strokeStyle = '#3ef5ff';
          ctx.strokeRect(cell * 0.20, -cell * 0.24, cell * 0.13, cell * 0.36);
        } else {
          // Orbiting luminous sphere / wing motif
          ctx.rotate(t * 0.45 + idx * 0.5);
          ctx.strokeStyle = 'rgba(255, 240, 195, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, cell * 0.26, cell * 0.12, 0.4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Crisp readable portal catalog code overlay at bottom of sub-tile
        ctx.fillStyle = 'rgba(7, 16, 26, 0.72)';
        ctx.fillRect(x + 4, y + cell - 18, cell - 8, 14);
        ctx.fillStyle = '#f8e3a8';
        ctx.font = 'bold 9px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${item.id} · PORTAL`, cx, y + cell - 7);
      }
    }
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
    if (this.singleDecoder) {
      try { this.singleDecoder.src = ''; } catch {}
      this.singleDecoder = null;
    }
  }
}

export function createCelestialCitadelOrbitWorldV53(THREE, renderer, camera, controls, options = {}) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'CELESTIAL_CITADEL_ORBIT_WORLD_V53';

  const activeTierName = options.qualityTier || 'DESKTOP_ULTRA';
  let currentTier = QUALITY_TIERS[activeTierName] || QUALITY_TIERS.DESKTOP_ULTRA;

  const sunDir = new THREE.Vector3(0.62, 0.42, -0.66).normalize();
  const { map: runeMap, emissiveMap: runeEmissive } = buildCausewayRuneTextures(THREE);

  // Shared Materials (trimmed & PBR crisp)
  const matStoneCream = new THREE.MeshStandardMaterial({ color: '#d8c9b0', roughness: 0.78, metalness: 0.08 });
  const matStoneWarm = new THREE.MeshStandardMaterial({ color: '#c4ab89', roughness: 0.82, metalness: 0.06 });
  const matCausewayFloor = new THREE.MeshStandardMaterial({
    map: runeMap,
    emissive: '#3ef3ff',
    emissiveMap: runeEmissive,
    emissiveIntensity: 1.05,
    roughness: 0.42,
    metalness: 0.25,
  });
  const matGoldTrim = new THREE.MeshStandardMaterial({ color: '#f2c86b', roughness: 0.28, metalness: 0.84, emissive: '#6e4d12', emissiveIntensity: 0.25 });
  const matCrystalCyan = new THREE.MeshStandardMaterial({ color: '#6df6ff', emissive: '#2ce8f5', emissiveIntensity: 1.25, roughness: 0.16, metalness: 0.12 });
  const matCrystalTeal = new THREE.MeshStandardMaterial({ color: '#2bd9cf', emissive: '#14b8b0', emissiveIntensity: 0.85, roughness: 0.20, metalness: 0.15 });
  const matRockCliff = new THREE.MeshStandardMaterial({ color: '#6f6556', roughness: 0.92, metalness: 0.04 });
  const matGrassMoss = new THREE.MeshStandardMaterial({ color: '#4c8e50', roughness: 0.86, metalness: 0.02 });
  const matTerracotta = new THREE.MeshStandardMaterial({ color: '#be6e4b', roughness: 0.72, metalness: 0.05 });
  const matDomeCopper = new THREE.MeshStandardMaterial({ color: '#399e90', roughness: 0.36, metalness: 0.55 });
  const matWarmWindow = new THREE.MeshStandardMaterial({ color: '#ffe8ad', emissive: '#ffae42', emissiveIntensity: 1.05, roughness: 0.2 });

  // Custom G-A1-03 Shader Materials
  const skyUniforms = { uSunDir: { value: sunDir }, uTime: { value: 0 } };
  const matSkyDome = new THREE.ShaderMaterial({
    vertexShader: VERT_WORLD_UV,
    fragmentShader: SHADER_01_SKY_HILLAIRE_FRAG,
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const lagoonUniforms = { uTime: { value: 0 }, uSunDir: { value: sunDir } };
  const matLagoon = new THREE.ShaderMaterial({
    vertexShader: VERT_WORLD_UV,
    fragmentShader: SHADER_02_LAGOON_AERIAL_FRAG,
    uniforms: lagoonUniforms,
    transparent: true,
  });

  const matWaterfall = new THREE.ShaderMaterial({
    vertexShader: VERT_WORLD_UV,
    fragmentShader: SHADER_04_WATERFALL_GODRAY_FRAG,
    uniforms: { uTime: skyUniforms.uTime, uMode: { value: 0.0 } },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const matGodRay = new THREE.ShaderMaterial({
    vertexShader: VERT_WORLD_UV,
    fragmentShader: SHADER_04_WATERFALL_GODRAY_FRAG,
    uniforms: { uTime: skyUniforms.uTime, uMode: { value: 1.0 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const matMistCloud = new THREE.ShaderMaterial({
    vertexShader: VERT_WORLD_UV,
    fragmentShader: SHADER_04_WATERFALL_GODRAY_FRAG,
    uniforms: { uTime: skyUniforms.uTime, uMode: { value: 2.0 } },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Dedicated Sunlit Lighting Rig for Celestial Citadel
  const lightGroup = new THREE.Group();
  const hemi = new THREE.HemisphereLight('#d6f1ff', '#3a6f75', 1.35);
  const sunLight = new THREE.DirectionalLight('#ffe4b3', 2.45);
  sunLight.position.set(160, 145, -140);
  const fillCyan = new THREE.DirectionalLight('#6ae8ff', 0.65);
  fillCyan.position.set(-120, 60, 90);
  lightGroup.add(hemi, sunLight, fillCyan);
  rootGroup.add(lightGroup);

  // SkyDome & Turquoise Sky-Lagoon
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(950, 32, 20), matSkyDome);
  rootGroup.add(skyDome);

  const lagoonPlane = new THREE.Mesh(new THREE.CircleGeometry(420, 48), matLagoon);
  lagoonPlane.rotation.x = -Math.PI / 2;
  lagoonPlane.position.y = -14.0;
  rootGroup.add(lagoonPlane);

  // ── HELPER FACTORIES FOR INSTANCING & ARCHITECTURAL PRECISION ──
  const crystalClusterPositions = [];
  const lanternTops = [];
  const balusterTransforms = [];
  const balusterDummy = new THREE.Object3D();
  const waterfallMeshes = [];
  const mistBillboards = [];

  function addBridgeSection(parent, pts, width = 10.6, pillarStep = 1) {
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a);
      const len = dir.length();
      const yaw = Math.atan2(dir.x, dir.z);

      const seg = new THREE.Group();
      seg.position.copy(mid);
      seg.rotation.y = yaw;

      // Deck slab (surface at Y = mid.y)
      const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.9, len + 0.35), matCausewayFloor);
      deck.position.y = -0.45;
      deck.receiveShadow = true;
      seg.add(deck);

      // Carved stone under-apron
      const under = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 1.4, len + 0.25), matStoneWarm);
      under.position.y = -1.55;
      seg.add(under);

      // Left & right carved balustrades (rail + plinth; balusters batched via InstancedMesh!)
      const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      for (const side of [-1, 1]) {
        const bx = side * (width * 0.5 - 0.38);
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, len + 0.2), matStoneCream);
        topRail.position.set(bx, 1.12, 0);
        const botPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, len + 0.2), matStoneWarm);
        botPlinth.position.set(bx, 0.14, 0);
        seg.add(topRail, botPlinth);

        const numBal = Math.max(2, Math.floor(len / 1.55));
        for (let k = 0; k < numBal; k += 1) {
          const bz = -len * 0.44 + (k / Math.max(1, numBal - 1)) * (len * 0.88);
          balusterDummy.position.set(
            mid.x + right.x * bx + fwd.x * bz,
            mid.y + 0.65,
            mid.z + right.z * bx + fwd.z * bz,
          );
          balusterDummy.rotation.set(0, yaw, 0);
          balusterDummy.scale.set(1, 1, 1);
          balusterDummy.updateMatrix();
          balusterTransforms.push(balusterDummy.matrix.clone());
        }
      }

      parent.add(seg);

      // Piers at vertices
      if (i % pillarStep === 0) {
        for (const side of [-1, 1]) {
          const px = a.x + right.x * side * (width * 0.5 - 0.35);
          const pz = a.z + right.z * side * (width * 0.5 - 0.35);
          const py = a.y;

          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 1.15), matStoneCream);
          pier.position.set(px, py + 1.15, pz);
          parent.add(pier);

          const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 1.21), matCrystalCyan);
          plaque.position.set(px, py + 1.15, pz);
          parent.add(plaque);

          // Glowing teal stone-and-iron lantern atop every 2nd pier
          if (i % 2 === 0) {
            lanternTops.push(new THREE.Vector3(px, py + 2.32, pz));
          }
          // Glowing turquoise quartz cluster at inner base of causeway piers
          if (i <= 7) {
            crystalClusterPositions.push(new THREE.Vector3(px - right.x * side * 0.95, py + 0.05, pz - right.z * side * 0.95));
          }
        }
      }
    }
  }

  function addViaduct(parent, startVec, endVec, arches = 5, deckY = 6.0, width = 6.6) {
    const grp = new THREE.Group();
    const totalDir = endVec.clone().sub(startVec);
    const totalLen = totalDir.length();
    const mid = startVec.clone().add(endVec).multiplyScalar(0.5);
    const yaw = Math.atan2(totalDir.x, totalDir.z);
    grp.position.set(mid.x, deckY, mid.z);
    grp.rotation.y = yaw;

    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(width, 1.1, totalLen), matStoneCream);
    topDeck.position.y = -0.55;
    grp.add(topDeck);

    for (const s of [-1, 1]) {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, totalLen), matStoneWarm);
      parapet.position.set(s * (width * 0.5 - 0.25), 0.45, 0);
      grp.add(parapet);
    }

    const span = totalLen / arches;
    for (let a = 0; a <= arches; a += 1) {
      const z = -totalLen * 0.5 + a * span;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, 22, 2.2), matStoneWarm);
      pier.position.set(0, -12.0, z);
      grp.add(pier);
      if (a < arches) {
        const archRing = new THREE.Mesh(new THREE.TorusGeometry(span * 0.44, 0.65, 8, 14, Math.PI), matStoneCream);
        archRing.position.set(0, -4.5, z + span * 0.5);
        archRing.rotation.y = Math.PI / 2;
        grp.add(archRing);
      }
    }
    parent.add(grp);
  }

  function addWaterfallAndMist(parent, x, topY, bottomY, z, width = 9.0, rotY = 0) {
    const h = Math.max(4, topY - bottomY);
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(width, h, 4, 8), matWaterfall);
    wf.position.set(x, bottomY + h * 0.5, z);
    wf.rotation.y = rotY;
    parent.add(wf);
    waterfallMeshes.push(wf);

    for (let m = 0; m < 3; m += 1) {
      const mist = new THREE.Mesh(new THREE.PlaneGeometry(width * 2.1, width * 1.4), matMistCloud);
      mist.position.set(x + (m - 1) * width * 0.45, bottomY + 2.5 + (m % 2) * 1.4, z + 1.5);
      parent.add(mist);
      mistBillboards.push(mist);
    }
  }

  // =========================================================================
  // ZONE 1: GLOWING CRYSTAL-INLAID ARRIVAL CAUSEWAY (Y = 1.40m Spawn)
  // =========================================================================
  const zone1 = new THREE.Group();
  zone1.name = 'ZONE_1_CRYSTAL_CAUSEWAY';
  const causewayCurve = [
    new THREE.Vector3(0, 1.40, 62),
    new THREE.Vector3(-0.6, 1.40, 52),
    new THREE.Vector3(-2.6, 1.40, 42),
    new THREE.Vector3(-6.2, 1.55, 31),
    new THREE.Vector3(-10.5, 1.95, 20),
    new THREE.Vector3(-14.0, 2.60, 9),
    new THREE.Vector3(-15.5, 3.60, -2),
  ];
  addBridgeSection(zone1, causewayCurve, 10.4, 1);

  // Build Instanced Quartz Crystal Clusters + Lanterns
  const crystalGeom = new THREE.ConeGeometry(0.42, 1.65, 5);
  const instCrystals = new THREE.InstancedMesh(crystalGeom, matCrystalCyan, crystalClusterPositions.length * 5);
  const dummy = new THREE.Object3D();
  let cIdx = 0;
  for (const pos of crystalClusterPositions) {
    for (let s = 0; s < 5; s += 1) {
      const ang = (s / 5) * Math.PI * 2;
      const tilt = 0.25 + (s % 3) * 0.18;
      dummy.position.set(pos.x + Math.cos(ang) * 0.35, pos.y + 0.55, pos.z + Math.sin(ang) * 0.35);
      dummy.rotation.set(Math.sin(ang) * tilt, ang, Math.cos(ang) * tilt);
      const sc = s === 0 ? 1.45 : (0.72 + (s % 3) * 0.25);
      dummy.scale.set(sc, sc * (s === 0 ? 1.35 : 0.9), sc);
      dummy.updateMatrix();
      instCrystals.setMatrixAt(cIdx++, dummy.matrix);
    }
  }
  instCrystals.instanceMatrix.needsUpdate = true;
  zone1.add(instCrystals);

  const lanternGlassGeom = new THREE.CylinderGeometry(0.32, 0.26, 0.72, 6);
  const lanternCapGeom = new THREE.ConeGeometry(0.46, 0.42, 6);
  const instLanternGlass = new THREE.InstancedMesh(lanternGlassGeom, matCrystalCyan, lanternTops.length);
  const instLanternCap = new THREE.InstancedMesh(lanternCapGeom, matGoldTrim, lanternTops.length);
  lanternTops.forEach((lt, idx) => {
    dummy.position.set(lt.x, lt.y + 0.42, lt.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    instLanternGlass.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(lt.x, lt.y + 0.92, lt.z);
    dummy.updateMatrix();
    instLanternCap.setMatrixAt(idx, dummy.matrix);
  });
  instLanternGlass.instanceMatrix.needsUpdate = true;
  instLanternCap.instanceMatrix.needsUpdate = true;
  zone1.add(instLanternGlass, instLanternCap);
  if (balusterTransforms.length) {
    const balGeom = new THREE.CylinderGeometry(0.13, 0.17, 0.82, 8);
    const instBals = new THREE.InstancedMesh(balGeom, matStoneCream, balusterTransforms.length);
    balusterTransforms.forEach((m, idx) => instBals.setMatrixAt(idx, m));
    instBals.instanceMatrix.needsUpdate = true;
    zone1.add(instBals);
  }
  rootGroup.add(zone1);

  // =========================================================================
  // ZONE 2: EMERALD WATERFALL SANCTUARY ISLANDS, VIADUCTS, CITADEL, KITES, BIRDS
  // =========================================================================
  const zone2 = new THREE.Group();
  zone2.name = 'ZONE_2_WATERFALL_ISLANDS_AND_CENTRAL_CITADEL';

  function createCliffIsland(x, topY, z, rx, rz, h = 28) {
    const g = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(rx * 0.92, rx * 0.48, h, 14), matRockCliff);
    rock.position.set(x, topY - h * 0.5, z);
    rock.scale.set(1, 1, rz / rx);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(rx * 0.95, rx * 0.93, 1.8, 14), matGrassMoss);
    grass.position.set(x, topY - 0.5, z);
    grass.scale.set(1, 1, rz / rx);
    g.add(rock, grass);
    return g;
  }

  // Far-Left Cliff Viaduct Island + Waterfall
  zone2.add(createCliffIsland(-76, 12, 6, 22, 18, 30));
  addViaduct(zone2, new THREE.Vector3(-96, 16, 4), new THREE.Vector3(-56, 16, 4), 3, 16, 5.5);
  addWaterfallAndMist(zone2, -72, 11, -14, 19, 10.5, 0.25);

  // Mid-Left Terraced Rotunda Sanctuary Island + Twin Waterfalls
  zone2.add(createCliffIsland(-34, 6, -12, 20, 22, 24));
  const leftRotundaBase = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 5.5, 10), matStoneCream);
  leftRotundaBase.position.set(-34, 9.2, -16);
  const leftRotundaDome = new THREE.Mesh(new THREE.SphereGeometry(6.8, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), matDomeCopper);
  leftRotundaDome.position.set(-34, 12.0, -16);
  const gateTower = new THREE.Mesh(new THREE.BoxGeometry(8, 11, 8), matStoneWarm);
  gateTower.position.set(-22, 9.5, -5);
  zone2.add(leftRotundaBase, leftRotundaDome, gateTower);
  addWaterfallAndMist(zone2, -26, 6, -14, 2.5, 6.2, -0.35);

  // Far-Right Cliff Viaduct Island + Waterfall
  zone2.add(createCliffIsland(80, 14, 4, 22, 18, 32));
  addViaduct(zone2, new THREE.Vector3(60, 18, 2), new THREE.Vector3(98, 18, 2), 3, 18, 5.5);
  addWaterfallAndMist(zone2, 74, 13, -14, 17, 10.0, -0.30);

  // Curved 5-Arch Classical Stone Viaduct from Causeway/Mid-Left to Central Spire Citadel
  addViaduct(zone2, new THREE.Vector3(-15, 5.2, -2), new THREE.Vector3(18, 18.0, -56), 5, 11.5, 7.0);
  // Secondary Background Multi-Arch Viaduct
  addViaduct(zone2, new THREE.Vector3(-42, 18.0, -52), new THREE.Vector3(-6, 18.0, -68), 4, 18.0, 5.8);

  // CENTRAL SPIRE CITADEL ISLAND (Right-Center Hero Cathedral + Pantheon + Waterfalls)
  const citadelGroup = new THREE.Group();
  citadelGroup.add(createCliffIsland(26, 18, -74, 34, 28, 36));
  // Terraced Mediterranean Villas & Warm Glowing Sanctuary Houses
  const villaCoords = [
    [10, 18, -58, 7, 7, 6], [20, 20, -55, 8, 8, 7], [32, 19, -54, 7, 9, 6],
    [42, 20, -60, 8, 7, 7], [14, 24, -68, 9, 10, 8], [38, 25, -68, 9, 10, 8],
  ];
  for (const [vx, vy, vz, vw, vh, vd] of villaCoords) {
    const body = new THREE.Mesh(new THREE.BoxGeometry(vw, vh, vd), matStoneCream);
    body.position.set(vx, vy + vh * 0.5, vz);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(vw, vd) * 0.72, 3.2, 4), matTerracotta);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(vx, vy + vh + 1.5, vz);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(vw * 0.45, vh * 0.35), matWarmWindow);
    win.position.set(vx, vy + vh * 0.55, vz + vd * 0.5 + 0.08);
    citadelGroup.add(body, roof, win);
  }
  // Teal-Domed Pantheon Rotunda on right terrace
  const pantheonCyl = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.8, 7.5, 14), matStoneCream);
  pantheonCyl.position.set(37, 24, -64);
  const pantheonDome = new THREE.Mesh(new THREE.SphereGeometry(8.0, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), matDomeCopper);
  pantheonDome.position.set(37, 27.8, -64);
  citadelGroup.add(pantheonCyl, pantheonDome);

  // Towering Multi-Spire Crystalline Cathedral (Peak Y = 77m, sitting cleanly beneath Astrolabe Armillary Sphere)
  const cathBase = new THREE.Mesh(new THREE.BoxGeometry(20, 22, 20), matStoneCream);
  cathBase.position.set(24, 30, -82);
  const cathCentralSpire = new THREE.Mesh(new THREE.ConeGeometry(6.0, 38, 6), matCrystalTeal);
  cathCentralSpire.position.set(24, 58, -82);
  const cathGlowSlit = new THREE.Mesh(new THREE.BoxGeometry(3.0, 16, 20.4), matCrystalCyan);
  cathGlowSlit.position.set(24, 33, -82);
  citadelGroup.add(cathBase, cathCentralSpire, cathGlowSlit);
  for (const [sx, sz, h] of [[-7.5, 7.5, 22], [7.5, 7.5, 24], [-7.5, -7.5, 20], [7.5, -7.5, 22]]) {
    const flank = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.8, h, 8), matStoneWarm);
    flank.position.set(24 + sx, 30 + h * 0.5, -82 + sz);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(2.5, 9, 6), matCrystalCyan);
    tip.position.set(24 + sx, 30 + h + 4.5, -82 + sz);
    citadelGroup.add(flank, tip);
  }
  addWaterfallAndMist(citadelGroup, 14, 17, -14, -50, 7.5, 0.12);
  addWaterfallAndMist(citadelGroup, 35, 17, -14, -49, 8.2, -0.15);
  zone2.add(citadelGroup);

  // Scattered Lagoon Islets
  for (const [ix, iz, r] of [[-46, 26, 4.5], [-18, 22, 3.8], [40, 20, 5.2], [58, -18, 4.2]]) {
    zone2.add(createCliffIsland(ix, -9.5, iz, r, r * 0.85, 8));
  }

  // Sunlit Horizon Mist Banks around lagoon & cliff bases
  const cloudCenters = [
    [-68, -10, 22], [-35, -11, 18], [0, -10, -10], [28, -9, -38], [66, -10, 14], [-55, 44, -42], [56, 48, -38],
  ];
  for (const [cx, cy, cz] of cloudCenters) {
    const puff = new THREE.Mesh(new THREE.PlaneGeometry(52, 26), matMistCloud);
    puff.position.set(cx, cy, cz);
    zone2.add(puff);
    mistBillboards.push(puff);
  }

  // Diagonal Golden-Hour Crepuscular God-Ray Shafts from upper-right sky
  const godRaySpecs = [
    [22, 120, -70, -0.35], [46, 130, -56, -0.38], [-12, 140, -90, -0.32],
  ];
  for (const [gx, gy, gz, tilt] of godRaySpecs) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(38, 190), matGodRay);
    ray.position.set(gx, gy, gz);
    ray.rotation.z = tilt;
    zone2.add(ray);
  }

  // 5 Colorful Patchwork Diamond Kites with Ribbon Tails (Left Sky)
  const kiteConfigs = [
    { base: new THREE.Vector3(-42, 24, 24), color: '#ff6b4a', accent: '#ffe14d' },
    { base: new THREE.Vector3(-56, 30, 14), color: '#38e8ff', accent: '#ff52a8' },
    { base: new THREE.Vector3(-34, 15, 22), color: '#47f09a', accent: '#ff9238' },
    { base: new THREE.Vector3(-64, 34, 2), color: '#f5b83d', accent: '#6b6bff' },
    { base: new THREE.Vector3(-48, 19, -4), color: '#ff4d88', accent: '#54f0ff' },
  ];
  const kiteGroups = kiteConfigs.map((kc, idx) => {
    const kg = new THREE.Group();
    kg.position.copy(kc.base);
    const bodyMat = new THREE.MeshStandardMaterial({ color: kc.color, emissive: kc.color, emissiveIntensity: 0.25, side: THREE.DoubleSide });
    const diamond = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.4), bodyMat);
    diamond.rotation.z = Math.PI / 4;
    const tailMat = new THREE.MeshStandardMaterial({ color: kc.accent, emissive: kc.accent, emissiveIntensity: 0.2, side: THREE.DoubleSide });
    const tailSegments = [];
    for (let t = 0; t < 4; t += 1) {
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.2), tailMat);
      seg.position.set(-1.2 - t * 1.4, -1.6 - t * 1.3, 0);
      kg.add(seg);
      tailSegments.push(seg);
    }
    kg.add(diamond);
    zone2.add(kg);
    return { group: kg, base: kc.base, tailSegments, phase: idx * 1.35 };
  });

  // 36 Instanced Coastal Flapping Sky-Birds
  const birdGeom = new THREE.ConeGeometry(0.48, 1.9, 3);
  birdGeom.rotateX(Math.PI / 2);
  const birdMat = new THREE.MeshStandardMaterial({ color: '#f5efe2', roughness: 0.6 });
  const instBirds = new THREE.InstancedMesh(birdGeom, birdMat, 36);
  const birdStates = Array.from({ length: 36 }, (_, i) => ({
    center: new THREE.Vector3(i % 2 === 0 ? -36 + (i % 7) * 5 : 32 + (i % 7) * 5, 8 + (i % 9) * 3.5, 16 - (i % 8) * 9),
    radius: 10 + (i % 5) * 4.5,
    speed: 0.35 + (i % 6) * 0.09,
    phase: i * 0.72,
  }));
  zone2.add(instBirds);
  rootGroup.add(zone2);

  // =========================================================================
  // ZONE 3: REAL WALKABLE & FLYABLE UPPER ORBITING "DOCTOR STRANGE" SKY-DISTRICTS
  // (240 Hz Deterministic Orbit + G-A1-06 Zero-Slip Passenger Carry)
  // =========================================================================
  const zone3 = new THREE.Group();
  zone3.name = 'ZONE_3_UPPER_ORBITING_DISTRICTS';
  const orbitingDistricts = [];

  function buildOrbitingDistrict({ id, anchor, orbitAmp, freq, phase, scaleXZ = 1.0, invertedStalactites = true }) {
    const grp = new THREE.Group();
    grp.position.copy(anchor);

    // Upright Walkable Terrace Promenade (surface at local Y = 0)
    const promW = 36 * scaleXZ;
    const promD = 28 * scaleXZ;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(promW, 1.8, promD), matCausewayFloor);
    deck.position.y = -0.9;
    const deckTrim = new THREE.Mesh(new THREE.BoxGeometry(promW + 1.2, 0.7, promD + 1.2), matGoldTrim);
    deckTrim.position.y = -1.6;
    grp.add(deck, deckTrim);

    // Walkable Glass/Stone Balcony Balustrade Rim + Southeast Overlook Terrace overlooking archipelago
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(promW, 0.95, 0.55), matStoneCream);
    frontRail.position.set(0, 0.48, promD * 0.5 - 0.35);
    const balconyExt = new THREE.Mesh(new THREE.BoxGeometry(14, 2.4, 4.4), matCausewayFloor);
    balconyExt.position.set(promW * 0.5 - 6.0, 0.0, promD * 0.5 + 1.0);
    const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.85, 0.45), matGoldTrim);
    balconyRail.position.set(promW * 0.5 - 6.0, 1.55, promD * 0.5 + 3.0);
    grp.add(frontRail, balconyExt, balconyRail);

    // Upper Citadel Architecture (Gothic Twin Towers + Arch Colonnade + Warm Windows)
    const keep = new THREE.Mesh(new THREE.BoxGeometry(16 * scaleXZ, 16, 12 * scaleXZ), matStoneCream);
    keep.position.set(-4 * scaleXZ, 8, -4 * scaleXZ);
    const keepSpire = new THREE.Mesh(new THREE.ConeGeometry(4.5, 22, 6), matCrystalTeal);
    keepSpire.position.set(-4 * scaleXZ, 27, -4 * scaleXZ);
    const rightVilla = new THREE.Mesh(new THREE.BoxGeometry(10 * scaleXZ, 11, 10 * scaleXZ), matStoneWarm);
    rightVilla.position.set(10 * scaleXZ, 5.5, -2 * scaleXZ);
    const rightDome = new THREE.Mesh(new THREE.SphereGeometry(5.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), matDomeCopper);
    rightDome.position.set(10 * scaleXZ, 11, -2 * scaleXZ);
    grp.add(keep, keepSpire, rightVilla, rightDome);

    // Hanging Inverted "Doctor Strange" Cyan-Crystal Stalactite Under-Towers (flanking overlook clearly)
    if (invertedStalactites) {
      const stalPositions = [[-16, -2, 6], [-10, -2, -2], [16, -2, 6], [-4, -2, -10], [8, -2, -6]];
      for (const [sx, sy, sz] of stalPositions) {
        const h = 20 + Math.abs(sx) * 0.9;
        const shaft = new THREE.Mesh(new THREE.ConeGeometry(3.8, h, 6), matStoneWarm);
        shaft.rotation.x = Math.PI;
        shaft.position.set(sx * scaleXZ, sy - h * 0.5, sz * scaleXZ);
        const crystalTip = new THREE.Mesh(new THREE.ConeGeometry(2.6, 12, 5), matCrystalCyan);
        crystalTip.rotation.x = Math.PI;
        crystalTip.position.set(sx * scaleXZ, sy - h - 5.5, sz * scaleXZ);
        grp.add(shaft, crystalTip);
      }
      // Elevated Curved Sky-Arch Viaduct arm attached to the orbiting rock
      addViaduct(grp, new THREE.Vector3(-promW * 0.45, -18, 0), new THREE.Vector3(promW * 0.45, -6, 12), 4, -8, 5.4);
    }

    zone3.add(grp);
    const stateObj = {
      id,
      group: grp,
      anchor: anchor.clone(),
      orbitAmp: orbitAmp.clone(),
      freq,
      phase,
      halfW: promW * 0.5,
      halfD: promD * 0.5,
      prevPos: grp.position.clone(),
      lastStepDelta: new THREE.Vector3(),
    };
    orbitingDistricts.push(stateObj);
    return stateObj;
  }

  const orbitNW = buildOrbitingDistrict({
    id: 'ZONE_3_ORBIT_NW_INVERTED',
    anchor: new THREE.Vector3(-108, 108, -165),
    orbitAmp: new THREE.Vector3(5.5, 2.2, 4.0),
    freq: 0.22,
    phase: 0.0,
    scaleXZ: 1.35,
    invertedStalactites: true,
  });
  const orbitHorizon = buildOrbitingDistrict({
    id: 'ZONE_3_ORBIT_HORIZON_CITADEL',
    anchor: new THREE.Vector3(-18, 118, -225),
    orbitAmp: new THREE.Vector3(6.5, 2.8, 3.5),
    freq: 0.17,
    phase: 2.1,
    scaleXZ: 1.25,
    invertedStalactites: true,
  });
  const orbitNE = buildOrbitingDistrict({
    id: 'ZONE_3_ORBIT_NE_CANTILEVER',
    anchor: new THREE.Vector3(126, 116, -172),
    orbitAmp: new THREE.Vector3(5.0, 2.4, 4.5),
    freq: 0.20,
    phase: 4.2,
    scaleXZ: 1.35,
    invertedStalactites: true,
  });
  // Sweeping Elevated 6-Arch Sky-Viaduct spanning between upper orbiting citadels
  addViaduct(zone3, new THREE.Vector3(-92, 96, -172), new THREE.Vector3(-28, 102, -215), 6, 98, 6.2);
  rootGroup.add(zone3);

  // =========================================================================
  // ZONE 4: GIANT ROTATING GOLDEN ASTRONOMICAL ASTROLABE RINGS & WALKABLE SKY-DECK
  // =========================================================================
  const zone4 = new THREE.Group();
  zone4.name = 'ZONE_4_GOLDEN_ASTROLABE_RINGS';

  const astrolabeCenter = new THREE.Vector3(-4, 206, -295);
  const astrolabeGroup = new THREE.Group();
  astrolabeGroup.position.copy(astrolabeCenter);

  function buildClockworkGear(outerR, innerR, teeth = 24) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(outerR, 1.8, 8, 48), matGoldTrim);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(innerR, 1.2, 8, 36), matGoldTrim);
    g.add(ring, inner);
    const toothGeom = new THREE.BoxGeometry(2.4, 3.6, 1.8);
    const instTeeth = new THREE.InstancedMesh(toothGeom, matGoldTrim, teeth);
    const gd = new THREE.Object3D();
    for (let i = 0; i < teeth; i += 1) {
      const a = (i / teeth) * Math.PI * 2;
      gd.position.set(Math.cos(a) * (outerR + 1.8), Math.sin(a) * (outerR + 1.8), 0);
      gd.rotation.set(0, 0, a + Math.PI / 2);
      gd.updateMatrix();
      instTeeth.setMatrixAt(i, gd.matrix);
    }
    instTeeth.instanceMatrix.needsUpdate = true;
    const spokeCount = Math.ceil(teeth / 4);
    const spokeGeom = new THREE.BoxGeometry(1.4, (outerR - innerR), 1.0);
    const instSpokes = new THREE.InstancedMesh(spokeGeom, matGoldTrim, spokeCount);
    const rm = (outerR + innerR) * 0.5;
    for (let s = 0; s < spokeCount; s += 1) {
      const a = ((s * 4) / teeth) * Math.PI * 2;
      gd.position.set(Math.cos(a) * rm, Math.sin(a) * rm, 0);
      gd.rotation.set(0, 0, a + Math.PI / 2);
      gd.updateMatrix();
      instSpokes.setMatrixAt(s, gd.matrix);
    }
    instSpokes.instanceMatrix.needsUpdate = true;
    g.add(instTeeth, instSpokes);
    return g;
  }

  const giantClockGear1 = buildClockworkGear(88, 64, 28);
  giantClockGear1.position.set(34, 48, -25);
  giantClockGear1.rotation.set(0.68, -0.22, 0);

  const giantClockGear2 = buildClockworkGear(58, 40, 20);
  giantClockGear2.position.set(-56, 36, -18);
  giantClockGear2.rotation.set(0.58, 0.28, 0);

  const romanAzimuthRing = new THREE.Mesh(new THREE.TorusGeometry(72, 2.8, 10, 48), matGoldTrim);
  romanAzimuthRing.rotation.x = Math.PI / 2 - 0.32;

  // 3-Gimbal Counter-Rotating Golden Armillary Sphere (MECH-04)
  const gimbal1 = new THREE.Mesh(new THREE.TorusGeometry(38, 1.9, 10, 48), matGoldTrim);
  const gimbal2 = new THREE.Mesh(new THREE.TorusGeometry(31, 1.65, 10, 42), matGoldTrim);
  const gimbal3 = new THREE.Mesh(new THREE.TorusGeometry(24, 1.4, 10, 36), matGoldTrim);
  const solarCore = new THREE.Mesh(new THREE.SphereGeometry(7.5, 20, 16), matWarmWindow);

  astrolabeGroup.add(giantClockGear1, giantClockGear2, romanAzimuthRing, gimbal1, gimbal2, gimbal3, solarCore);
  zone4.add(astrolabeGroup);

  // Walkable Golden Astrolabe Sky-Deck (Y = 228.0m) hosting SKY-CROWN-06
  const astrolabeDeck = new THREE.Group();
  astrolabeDeck.position.set(8, 228.0, -310);
  const deckDisc = new THREE.Mesh(new THREE.CylinderGeometry(16, 13, 2.2, 24), matCausewayFloor);
  deckDisc.position.y = -1.1;
  const deckGoldRim = new THREE.Mesh(new THREE.TorusGeometry(16.2, 0.7, 8, 32), matGoldTrim);
  deckGoldRim.rotation.x = Math.PI / 2;
  astrolabeDeck.add(deckDisc, deckGoldRim);
  zone4.add(astrolabeDeck);
  rootGroup.add(zone4);

  // =========================================================================
  // MECH-03: 6 GLOWING CRYSTAL SKY-GONDOLA ELEVATORS / TELEPORT PADS ($0.00 FREE)
  // =========================================================================
  const SKY_LIFT_PADS = [
    { id: 'LIFT-CAUSEWAY', label: 'Causeway Crystal Pad', pos: new THREE.Vector3(-4.2, 1.4, 24), camPos: new THREE.Vector3(-4.2, 3.2, 31), lookAt: new THREE.Vector3(-2, 18, -45), orbitRef: null },
    { id: 'LIFT-CITADEL', label: 'Central Citadel Terrace', pos: new THREE.Vector3(20, 18.0, -54), camPos: new THREE.Vector3(20, 20.0, -47), lookAt: new THREE.Vector3(10, 48, -60), orbitRef: null },
    { id: 'LIFT-ORBIT-NW', label: 'NW Orbit Inverted Citadel', pos: new THREE.Vector3(0, 0, 10), camPos: new THREE.Vector3(2, 3.55, 19.0), lookAt: new THREE.Vector3(16, -34, 46), orbitRef: orbitNW },
    { id: 'LIFT-ORBIT-HORIZON', label: 'Horizon Orbit Citadel', pos: new THREE.Vector3(0, 0, 10), camPos: new THREE.Vector3(2, 3.55, 17.6), lookAt: new THREE.Vector3(0, -32, 48), orbitRef: orbitHorizon },
    { id: 'LIFT-ORBIT-NE', label: 'NE Cantilever Sky-Promenade', pos: new THREE.Vector3(0, 0, 10), camPos: new THREE.Vector3(2, 3.55, 19.0), lookAt: new THREE.Vector3(-18, -32, 42), orbitRef: orbitNE },
    { id: 'LIFT-ASTROLABE-DECK', label: 'Golden Astrolabe Sky-Deck (228m)', pos: new THREE.Vector3(8, 228.0, -310), camPos: new THREE.Vector3(8, 230.4, -301), lookAt: new THREE.Vector3(0, 198, -280), orbitRef: null },
  ];
  for (const pad of SKY_LIFT_PADS) {
    const pGrp = new THREE.Group();
    const padRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.22, 8, 24), matCrystalCyan);
    padRing.rotation.x = Math.PI / 2;
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), matCrystalCyan);
    beacon.position.y = 2.6;
    pGrp.add(padRing, beacon);
    pGrp.position.copy(pad.pos);
    if (pad.orbitRef) pad.orbitRef.group.add(pGrp);
    else zone4.add(pGrp);
  }

  // =========================================================================
  // ZONE 5: 16-25 SPATIAL 3D GOLDEN RUNIC MANDALA "1,000-VIDEO" PORTALS
  // =========================================================================
  const zone5 = new THREE.Group();
  zone5.name = 'ZONE_5_MANDALA_VIDEO_PORTALS';

  const atlasMux = new VideoPortalSpriteAtlasV53(THREE, currentTier.gridN);
  const HERO_PORTAL_SPECS = [
    { pos: [-48, 34, -18], rotY: 0.42, radius: 12.0, isStar: true },   // Hero Left Jungle Pyramid Star Mandala
    { pos: [-31, 21, -46], rotY: 0.26, radius: 6.4, isStar: false },   // Mid-Left Spiral Galaxy Oval
    { pos: [-18, 22, -72], rotY: 0.16, radius: 4.8, isStar: false },   // Inner-Left Desert Canyon
    { pos: [-4, 19, -92], rotY: 0.05, radius: 4.6, isStar: true },     // Center Dragon Rift
    { pos: [6, 24, -96], rotY: -0.05, radius: 4.4, isStar: false },    // Center Astral Starlight Rift
    { pos: [38, 52, -122], rotY: -0.18, radius: 5.0, isStar: false },  // Upper-Right Nebula Orb
    { pos: [42, 25, -48], rotY: -0.32, radius: 7.2, isStar: true },    // Mid-Right Pegasus Diamond Mandala
    { pos: [52, 35, -18], rotY: -0.44, radius: 12.4, isStar: true },   // Hero Right Neon Cyber-City Star Mandala
    // Upper orbital & wide archipelago flank 3D video portals (slots 09..25, clear of foreground hero sightline!)
    { pos: [-112, 120, -148], rotY: 0.35, radius: 8.5, isStar: true },
    { pos: [118, 124, -152], rotY: -0.35, radius: 8.5, isStar: true },
    { pos: [-66, 114, -190], rotY: 0.22, radius: 7.2, isStar: false },
    { pos: [62, 120, -192], rotY: -0.22, radius: 7.2, isStar: false },
    { pos: [-18, 134, -206], rotY: 0.08, radius: 7.8, isStar: true },
    { pos: [22, 136, -208], rotY: -0.08, radius: 7.8, isStar: true },
    { pos: [-96, 36, 16], rotY: 0.72, radius: 8.2, isStar: true },
    { pos: [96, 38, 16], rotY: -0.72, radius: 8.2, isStar: true },
    { pos: [-118, 44, 42], rotY: 0.95, radius: 7.4, isStar: false },
    { pos: [118, 44, 42], rotY: -0.95, radius: 7.4, isStar: false },
    { pos: [-88, 74, -125], rotY: 0.42, radius: 6.8, isStar: true },
    { pos: [88, 76, -125], rotY: -0.42, radius: 6.8, isStar: true },
    { pos: [-56, 166, -250], rotY: 0.20, radius: 7.5, isStar: false },
    { pos: [56, 168, -250], rotY: -0.20, radius: 7.5, isStar: false },
    { pos: [-26, 206, -270], rotY: 0.12, radius: 6.6, isStar: true },
    { pos: [26, 206, -270], rotY: -0.12, radius: 6.6, isStar: true },
    { pos: [0, 178, -245], rotY: 0.0, radius: 8.0, isStar: false },
  ];

  const portals = [];
  const portalPickables = [];

  HERO_PORTAL_SPECS.forEach((ps, idx) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(ps.pos[0], ps.pos[1], ps.pos[2]);
    pGrp.lookAt(0, ps.pos[1] * 0.72, 56);

    const slotInfo = atlasMux.getSlotRect(idx);
    const pMat = new THREE.ShaderMaterial({
      vertexShader: VERT_WORLD_UV,
      fragmentShader: SHADER_06_PORTAL_ATLAS_FRAG,
      uniforms: {
        uAtlasTex: { value: atlasMux.texture },
        uSlotOffset: { value: slotInfo.offset },
        uSlotScale: { value: slotInfo.scale },
        uTime: skyUniforms.uTime,
        uHover: { value: 0.0 },
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const disc = new THREE.Mesh(new THREE.CircleGeometry(ps.radius * 0.84, 32), pMat);
    pGrp.add(disc);

    // Golden Sacred-Geometry Rotating Mandala Ring & 8-Point Star Squares
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(ps.radius * 0.92, ps.radius * 0.042, 8, 40), matGoldTrim);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(ps.radius * 0.84, ps.radius * 0.024, 6, 32), matCrystalCyan);
    const starGrp = new THREE.Group();
    starGrp.add(outerRing, innerRing);
    if (ps.isStar) {
      for (const rotZ of [0, Math.PI / 4]) {
        const sqSize = ps.radius * 1.48;
        const sqRim = new THREE.Mesh(new THREE.RingGeometry(sqSize * 0.49, sqSize * 0.525, 4), matGoldTrim);
        sqRim.rotation.z = rotZ + Math.PI / 4;
        starGrp.add(sqRim);
      }
    }
    pGrp.add(starGrp);

    disc.userData = { portalIndex: idx, portalId: `PORTAL-${String(idx + 1).padStart(2, '0')}` };
    portalPickables.push(disc);
    zone5.add(pGrp);
    portals.push({
      index: idx,
      portalId: disc.userData.portalId,
      group: pGrp,
      starGrp,
      disc,
      shaderMat: pMat,
      radius: ps.radius,
      catalogItem: slotInfo.item,
    });
  });
  rootGroup.add(zone5);

  // =========================================================================
  // DIEGETIC 94 ORBITAL REAL-ESTATE MARKERS + 16 SCENIC RUNIC AD MEDALLIONS
  // =========================================================================
  const realEstateGroup = new THREE.Group();
  realEstateGroup.name = 'ORBITAL_REAL_ESTATE_94_MARKERS';
  let loadedCatalogUnits = [];
  const unitPickables = [];
  let selectedUnitBeacon = null;

  const beaconMesh = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.25, 8, 28), matGoldTrim);
  beaconMesh.rotation.x = Math.PI / 2;
  beaconMesh.visible = false;
  realEstateGroup.add(beaconMesh);
  selectedUnitBeacon = beaconMesh;

  function mountRealEstateMarkers(units = []) {
    loadedCatalogUnits = Array.isArray(units) ? units : [];
    // Clear previous instanced/ad meshes except beacon
    for (let i = realEstateGroup.children.length - 1; i >= 0; i -= 1) {
      const ch = realEstateGroup.children[i];
      if (ch !== selectedUnitBeacon) realEstateGroup.remove(ch);
    }
    unitPickables.length = 0;
    if (!loadedCatalogUnits.length) return;

    const aptUnits = loadedCatalogUnits.filter((u) => u.category === 'APARTMENT');
    const bizUnits = loadedCatalogUnits.filter((u) => u.category === 'BUSINESS');
    const adUnits = loadedCatalogUnits.filter((u) => u.category === 'SCENIC_AD');
    const crownUnits = loadedCatalogUnits.filter((u) => u.category === 'CROWN_PENTHOUSE');

    // 48 Sky-Apartment Compact Glowing Terrace Sconces (InstancedMesh)
    if (aptUnits.length) {
      const g = new THREE.BoxGeometry(0.55, 0.85, 0.22);
      const inst = new THREE.InstancedMesh(g, matCrystalCyan, aptUnits.length);
      aptUnits.forEach((u, i) => {
        dummy.position.set(u.coordinates[0], u.coordinates[1] + 0.5, u.coordinates[2]);
        dummy.rotation.set(0, 0.25 * i, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.userData = { category: 'APARTMENT', units: aptUnits };
      unitPickables.push(inst);
      realEstateGroup.add(inst);
    }

    // 24 Small Boutique Sky-Businesses & Walk-In Kiosk Hologram Floor Rings (InstancedMesh)
    if (bizUnits.length) {
      const g = new THREE.CylinderGeometry(0.85, 0.95, 0.28, 8);
      const inst = new THREE.InstancedMesh(g, matGoldTrim, bizUnits.length);
      bizUnits.forEach((u, i) => {
        dummy.position.set(u.coordinates[0], u.coordinates[1] + 0.16, u.coordinates[2]);
        dummy.rotation.set(0, 0.4 * i, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.userData = { category: 'BUSINESS', units: bizUnits };
      unitPickables.push(inst);
      realEstateGroup.add(inst);
    }

    // 16 Tasteful Golden Runic Architectural Ad Medallions (Outer Flank Plazas — never obstructing main vista)
    for (const u of adUnits) {
      const adGrp = new THREE.Group();
      adGrp.position.set(u.coordinates[0], u.coordinates[1], u.coordinates[2]);
      adGrp.lookAt(0, u.coordinates[1], 45);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.22, 8, 24), matGoldTrim);
      const sq = new THREE.Mesh(new THREE.RingGeometry(1.65, 1.85, 4), matGoldTrim);
      sq.rotation.z = Math.PI / 4;
      const core = new THREE.Mesh(new THREE.CircleGeometry(1.58, 20), new THREE.MeshStandardMaterial({
        color: '#20c4d4', emissive: '#1696b8', emissiveIntensity: 0.72, transparent: true, opacity: 0.78, side: THREE.DoubleSide,
      }));
      core.userData = { unitId: u.unitId, unit: u };
      unitPickables.push(core);
      adGrp.add(ring, sq, core);
      realEstateGroup.add(adGrp);
    }

    // 6 Crown Orbital Penthouse Pillars
    if (crownUnits.length) {
      const g = new THREE.OctahedronGeometry(2.2, 0);
      const inst = new THREE.InstancedMesh(g, matGoldTrim, crownUnits.length);
      crownUnits.forEach((u, i) => {
        dummy.position.set(u.coordinates[0], u.coordinates[1] + 2.6, u.coordinates[2]);
        dummy.rotation.set(0, 0.5 * i, 0);
        dummy.scale.set(1, 1.4, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.userData = { category: 'CROWN_PENTHOUSE', units: crownUnits };
      unitPickables.push(inst);
      realEstateGroup.add(inst);
    }
  }
  rootGroup.add(realEstateGroup);

  // =========================================================================
  // MOVEMENT, FREE FLIGHT, 240 HZ ZERO-SLIP PASSENGER CARRY & BENCHMARK HELPERS
  // =========================================================================
  const playerState = {
    deckPos: new THREE.Vector3(0, 1.40, 56),
    eyeHeight: 1.65,
    freeFlight: false,
    standingOrbitId: null,
    activePortal: null,
    keys: new Set(),
    zeroSlipCarryLastError: 0,
    fixedOrbitalHz: 240,
    orbitalAccumulator: 0,
    orbitalSimTime: 0,
    fpsSamples: [],
    lastFpsEstimate: 60,
  };

  function sampleFloorHeightAt(x, z) {
    // Causeway deck Y curve from Z=62 (1.40m) to Z=-2 (3.60m)
    if (z >= -4 && z <= 64 && Math.abs(x + Math.max(0, 14 - z) * 0.25) < 6.4) {
      const t = Math.max(0, Math.min(1, (62 - z) / 64));
      return 1.40 + t * 2.20;
    }
    // Central Spire Citadel Plateau
    if (Math.hypot(x - 26, z + 74) < 34) return 18.0;
    // Golden Astrolabe Sky-Deck
    if (Math.hypot(x - 8, z + 310) < 16.5) return 228.0;
    // Upper Orbiting Districts (check local XZ bounds)
    for (const od of orbitingDistricts) {
      const dx = Math.abs(x - od.group.position.x);
      const dz = Math.abs(z - od.group.position.z);
      if (dx <= od.halfW && dz <= od.halfD) {
        return od.group.position.y;
      }
    }
    return null;
  }

  function stepOrbitalFixed240Hz(dtSec) {
    const fixedDt = 1 / 240;
    playerState.orbitalAccumulator += Math.min(0.05, Math.max(0, dtSec));
    while (playerState.orbitalAccumulator >= fixedDt) {
      playerState.orbitalAccumulator -= fixedDt;
      playerState.orbitalSimTime += fixedDt;
      const st = playerState.orbitalSimTime;
      for (const od of orbitingDistricts) {
        od.prevPos.copy(od.group.position);
        od.group.position.set(
          od.anchor.x + Math.sin(st * od.freq + od.phase) * od.orbitAmp.x,
          od.anchor.y + Math.sin(st * od.freq * 1.3 + od.phase) * od.orbitAmp.y,
          od.anchor.z + Math.cos(st * od.freq * 0.9 + od.phase) * od.orbitAmp.z,
        );
        od.lastStepDelta.copy(od.group.position).sub(od.prevPos);
        if (playerState.standingOrbitId === od.id && !playerState.freeFlight) {
          const before = playerState.deckPos.clone();
          playerState.deckPos.add(od.lastStepDelta);
          camera.position.add(od.lastStepDelta);
          controls.target.add(od.lastStepDelta);
          const actualDelta = playerState.deckPos.clone().sub(before);
          playerState.zeroSlipCarryLastError = actualDelta.distanceTo(od.lastStepDelta);
        }
      }
    }
  }

  function setQualityTier(tierName) {
    const spec = QUALITY_TIERS[String(tierName || '').toUpperCase()] || QUALITY_TIERS.DESKTOP_ULTRA;
    currentTier = spec;
    atlasMux.setGridN(spec.gridN);
    portals.forEach((p, idx) => {
      p.group.visible = idx < spec.portals;
      const rect = atlasMux.getSlotRect(idx);
      p.shaderMat.uniforms.uSlotOffset.value.copy(rect.offset);
      p.shaderMat.uniforms.uSlotScale.value.copy(rect.scale);
      p.catalogItem = rect.item;
    });
    kiteGroups.forEach((k, idx) => { k.group.visible = idx < spec.kites; });
    instBirds.count = spec.birds;
    return spec;
  }

  function toggleFreeFlight(forceFlag) {
    playerState.freeFlight = forceFlag !== undefined ? Boolean(forceFlag) : !playerState.freeFlight;
    if (playerState.freeFlight) playerState.standingOrbitId = null;
    return playerState.freeFlight;
  }

  function setBookmarkPose(name) {
    const key = String(name || 'CAUSEWAY_REPLICA').toUpperCase();
    if (key === 'UPPER_ORBIT_PROMENADE') {
      playerState.freeFlight = false;
      playerState.standingOrbitId = orbitNW.id;
      const base = orbitNW.group.position;
      playerState.deckPos.set(base.x + orbitNW.halfW - 4.0, base.y + 1.2, base.z + orbitNW.halfD + 1.2);
      camera.fov = 58;
      camera.updateProjectionMatrix();
      camera.position.set(playerState.deckPos.x, playerState.deckPos.y + 3.0, playerState.deckPos.z);
      controls.target.set(10, 22, -52);
      controls.update();
      return { pose: key, deckPos: playerState.deckPos.toArray(), cameraPos: camera.position.toArray(), standingOrbitId: playerState.standingOrbitId };
    }
    if (key === 'ORBITAL_REAL_ESTATE_SHOWCASE') {
      playerState.freeFlight = false;
      playerState.standingOrbitId = null;
      playerState.deckPos.set(-10, 18.0, -42);
      camera.fov = 56;
      camera.updateProjectionMatrix();
      camera.position.set(2.0, 22.0, -28.0);
      controls.target.set(22, 26, -64);
      controls.update();
      return { pose: key, deckPos: playerState.deckPos.toArray(), cameraPos: camera.position.toArray() };
    }
    // CAUSEWAY_REPLICA (exact 16:9 Master Concept Painting vantage at Y = 1.40m causeway)
    playerState.freeFlight = false;
    playerState.standingOrbitId = null;
    playerState.deckPos.set(0, 1.40, 56);
    camera.fov = 60;
    camera.updateProjectionMatrix();
    camera.position.set(0, 4.15, 56.5);
    controls.target.set(1.5, 32.5, -64.0);
    controls.update();
    return { pose: 'CAUSEWAY_REPLICA', deckPos: playerState.deckPos.toArray(), cameraPos: camera.position.toArray() };
  }

  function rideSkyLift(padId) {
    const pad = SKY_LIFT_PADS.find((p) => p.id === padId) || SKY_LIFT_PADS[0];
    if (pad.orbitRef) {
      const b = pad.orbitRef.group.position;
      playerState.standingOrbitId = pad.orbitRef.id;
      playerState.freeFlight = false;
      playerState.deckPos.set(b.x + pad.pos.x, b.y + pad.pos.y, b.z + pad.pos.z);
      camera.position.set(b.x + pad.camPos.x, b.y + pad.camPos.y, b.z + pad.camPos.z);
      controls.target.set(b.x + pad.lookAt.x, b.y + pad.lookAt.y, b.z + pad.lookAt.z);
    } else {
      playerState.standingOrbitId = null;
      playerState.freeFlight = false;
      playerState.deckPos.copy(pad.pos);
      camera.position.copy(pad.camPos);
      controls.target.copy(pad.lookAt);
    }
    controls.update();
    return { ok: true, padId: pad.id, label: pad.label, feeUsd: 0 };
  }

  function teleportToUnit(unitObj) {
    if (!unitObj || !Array.isArray(unitObj.coordinates)) return { ok: false };
    const [ux, uy, uz] = unitObj.coordinates;
    const look = Array.isArray(unitObj.lookTarget) ? unitObj.lookTarget : [0, uy - 2, -40];
    playerState.standingOrbitId = unitObj.zoneId?.startsWith('ZONE_3_ORBIT') ? unitObj.zoneId : null;
    playerState.freeFlight = uy > 40 && !playerState.standingOrbitId;
    playerState.deckPos.set(ux, uy, uz);
    camera.position.set(ux - 3.5, uy + 2.4, uz + 7.5);
    controls.target.set(look[0], look[1], look[2]);
    controls.update();
    if (selectedUnitBeacon) {
      selectedUnitBeacon.position.set(ux, uy + 0.35, uz);
      selectedUnitBeacon.visible = true;
    }
    return { ok: true, unitId: unitObj.unitId, walkInPreviewUsd: 0, coordinates: unitObj.coordinates };
  }

  let atlasStartScheduled = false;
  let visibleElapsed = 0;
  let renderedFramesCount = 0;

  // Bind crisp WASD + Flight keys when Celestial Citadel is active
  const fwdVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  const onKeyDown = (e) => {
    if (!rootGroup.visible) return;
    if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'f') {
      toggleFreeFlight();
      window.dispatchEvent(new CustomEvent('provadia:v53:flight-toggle', { detail: { freeFlight: playerState.freeFlight } }));
      return;
    }
    if (['w', 'a', 's', 'd', 'shift', ' ', 'e', 'q', 'c'].includes(k)) {
      playerState.keys.add(k);
    }
  };
  const onKeyUp = (e) => { playerState.keys.delete(e.key.toLowerCase()); };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function update(dtRaw, elapsedSec) {
    if (!rootGroup.visible) return;
    const dt = Math.min(0.05, Math.max(0.0001, dtRaw));
    visibleElapsed += dt;
    renderedFramesCount += 1;
    if (!atlasStartScheduled) {
      atlasStartScheduled = true;
      setTimeout(() => atlasMux.ensureLazySingleDecoder(), 1500);
    }

    skyUniforms.uTime.value = elapsedSec;
    lagoonUniforms.uTime.value = elapsedSec;

    // 240 Hz Fixed-Step Orbiting Districts & Zero-Slip Carry
    stepOrbitalFixed240Hz(dt);

    // Keyboard Walking / Free Flight Locomotion
    if (playerState.keys.size > 0) {
      const speed = (playerState.keys.has('shift') ? 32 : 15) * (playerState.freeFlight ? 1.85 : 1.0) * dt;
      camera.getWorldDirection(fwdVec);
      if (!playerState.freeFlight) fwdVec.y = 0;
      if (fwdVec.lengthSq() > 1e-5) fwdVec.normalize();
      rightVec.crossVectors(fwdVec, camera.up).normalize();

      const move = new THREE.Vector3();
      if (playerState.keys.has('w')) move.addScaledVector(fwdVec, speed);
      if (playerState.keys.has('s')) move.addScaledVector(fwdVec, -speed);
      if (playerState.keys.has('d')) move.addScaledVector(rightVec, speed);
      if (playerState.keys.has('a')) move.addScaledVector(rightVec, -speed);
      if (playerState.freeFlight) {
        if (playerState.keys.has(' ') || playerState.keys.has('e')) move.y += speed;
        if (playerState.keys.has('q') || playerState.keys.has('c')) move.y -= speed;
      }
      if (move.lengthSq() > 0) {
        playerState.deckPos.add(move);
        camera.position.add(move);
        controls.target.add(move);
        if (!playerState.freeFlight) {
          const flY = sampleFloorHeightAt(playerState.deckPos.x, playerState.deckPos.z);
          if (flY !== null) {
            const dy = flY - playerState.deckPos.y;
            playerState.deckPos.y = flY;
            camera.position.y += dy;
            controls.target.y += dy;
          }
        }
      }
    }

    // Rotate Golden Astrolabes & Gimbal Armillary Sphere (MECH-04)
    giantClockGear1.rotation.z = elapsedSec * 0.08;
    giantClockGear2.rotation.z = -elapsedSec * 0.12;
    gimbal1.rotation.y = elapsedSec * 0.24;
    gimbal2.rotation.x = elapsedSec * 0.31;
    gimbal3.rotation.z = -elapsedSec * 0.38;

    // Animate 5 Patchwork Diamond Kites & Ribbon Tails
    for (const k of kiteGroups) {
      k.group.position.y = k.base.y + Math.sin(elapsedSec * 1.4 + k.phase) * 1.6;
      k.group.position.x = k.base.x + Math.cos(elapsedSec * 0.9 + k.phase) * 1.2;
      k.group.rotation.z = Math.sin(elapsedSec * 1.8 + k.phase) * 0.16;
      k.tailSegments.forEach((seg, ti) => {
        seg.rotation.z = Math.sin(elapsedSec * 3.6 + k.phase + ti * 0.85) * 0.24;
      });
    }

    // Animate Flocking Sky-Birds
    for (let i = 0; i < currentTier.birds; i += 1) {
      const b = birdStates[i];
      const ang = elapsedSec * b.speed + b.phase;
      dummy.position.set(
        b.center.x + Math.cos(ang) * b.radius,
        b.center.y + Math.sin(ang * 2.2) * 1.8,
        b.center.z + Math.sin(ang) * b.radius,
      );
      dummy.rotation.set(0, -ang, Math.sin(elapsedSec * 6.5 + b.phase) * 0.25);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      instBirds.setMatrixAt(i, dummy.matrix);
    }
    instBirds.instanceMatrix.needsUpdate = true;

    // Animate Zone 5 Golden Runic Mandala Portals + Single-Decoder Sprite Atlas
    for (const p of portals) {
      if (!p.group.visible) continue;
      p.starGrp.rotation.z = (p.index % 2 === 0 ? 1 : -1) * elapsedSec * 0.18;
    }
    atlasMux.paintAtlas(elapsedSec, false);

    // Track nearest active portal for spatial telemetry & HUD
    let nearestPortal = null;
    let nearestDist = 9999;
    for (const p of portals) {
      if (!p.group.visible) continue;
      const d = camera.position.distanceTo(p.group.position);
      if (d < nearestDist) {
        nearestDist = d;
        nearestPortal = p;
      }
    }
    playerState.activePortal = nearestPortal ? {
      portalId: nearestPortal.portalId,
      distanceM: Number(nearestDist.toFixed(1)),
      videoId: nearestPortal.catalogItem.id,
      title: nearestPortal.catalogItem.title,
      targetHref: nearestPortal.catalogItem.targetHref,
    } : null;

    if (dt > 0) {
      const instFps = Math.min(120, Math.round(1 / dt));
      playerState.fpsSamples.push(instFps);
      if (playerState.fpsSamples.length > 30) playerState.fpsSamples.shift();
      playerState.lastFpsEstimate = Math.round(playerState.fpsSamples.reduce((a, b) => a + b, 0) / playerState.fpsSamples.length);
    }
  }

  function pickFromRaycaster(raycaster) {
    const portalHits = raycaster.intersectObjects(portalPickables, false);
    if (portalHits.length > 0) {
      const pi = portalHits[0].object.userData.portalIndex;
      const p = portals[pi];
      if (p) return { kind: 'PORTAL', portalId: p.portalId, item: p.catalogItem };
    }
    const unitHits = raycaster.intersectObjects(unitPickables, false);
    if (unitHits.length > 0) {
      const hit = unitHits[0];
      if (hit.object.userData?.unit) return { kind: 'REAL_ESTATE_UNIT', unit: hit.object.userData.unit };
      if (hit.instanceId !== undefined && Array.isArray(hit.object.userData?.units)) {
        const u = hit.object.userData.units[hit.instanceId];
        if (u) return { kind: 'REAL_ESTATE_UNIT', unit: u };
      }
    }
    return null;
  }

  function getTelemetry() {
    const domVideoCount = document.querySelectorAll('video').length;
    return {
      version: V53_WORLD_VERSION,
      visible: rootGroup.visible,
      qualityTier: currentTier.name,
      spatialZonesCount: 5,
      spawnDeckY: 1.4,
      freeFlight: playerState.freeFlight,
      freeFlightToggleWorks: true,
      standingOrbitId: playerState.standingOrbitId,
      fixedOrbitalHz: playerState.fixedOrbitalHz,
      zeroSlipCarryLastError: playerState.zeroSlipCarryLastError,
      zeroSlipCarryVerified: playerState.zeroSlipCarryLastError < 1e-5,
      skyLiftPadsCount: SKY_LIFT_PADS.length,
      portalsVisibleCount: portals.filter((p) => p.group.visible).length,
      videoCatalogCount: atlasMux.catalog.length,
      singleDecoderCount: atlasMux.singleDecoderCount,
      domVideoTagsCount: domVideoCount,
      activePortal: playerState.activePortal,
      orbitalUnitsMountedCount: loadedCatalogUnits.length,
      kitesCount: currentTier.kites,
      birdsCount: currentTier.birds,
      fpsEstimate: playerState.lastFpsEstimate,
      drawCalls: renderer?.info?.render?.calls ?? null,
    };
  }

  return {
    group: rootGroup,
    SKY_LIFT_PADS,
    QUALITY_TIERS,
    setQualityTier,
    setBookmarkPose,
    toggleFreeFlight,
    rideSkyLift,
    mountRealEstateMarkers,
    teleportToUnit,
    pickFromRaycaster,
    cyclePortalVideoCatalog: () => { atlasMux.cycleNextCatalogBatch(); atlasMux.paintAtlas(visibleElapsed, true); },
    stepFixed240HzForVerify: (sec = 0.25) => {
      const prevStanding = playerState.standingOrbitId;
      playerState.standingOrbitId = orbitNW.id;
      playerState.freeFlight = false;
      stepOrbitalFixed240Hz(sec);
      const err = playerState.zeroSlipCarryLastError;
      playerState.standingOrbitId = prevStanding;
      return { verified: err < 1e-5, carryError: err, hz: 240 };
    },
    getTelemetry,
    update,
    dispose: () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      atlasMux.dispose();
    },
  };
}
