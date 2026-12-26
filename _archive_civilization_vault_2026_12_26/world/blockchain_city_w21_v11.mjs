/**
 * PROVADIA v11.0 — Town 21: Blockchain Nervous System Capital (File 180)
 * Pure Browser ESM — Takes (THREE, mats, holoScreens)
 *
 * Includes all 10 anatomical districts + Bridge Quarter + PROVADIA Wallet HQ:
 *  1. Spine Citadel (central cathedral spire with 4 animated data-pulse rings)
 *  2. Senses Oracle Tower (bronze-and-crystal observatory with dual astrolabe rings)
 *  3. Memory Archive Vault (domed classical repository with clerestory arches)
 *  4. Hands Exchange & Escrow Plaza (trading palace with awnings & escrow pavilions)
 *  5. Identity Plaza (stepped marble amphitheater & citizen-seal obelisk)
 *  6. Property Deed Hall (terracotta-roofed Atlantean manor with flower balconies)
 *  7. Immune Security Chamber Bastion (octagonal fortified citadel + rotating shield ring)
 *  8. Bridge Quarter: EVM Chain Spire (West) & Solana Companion Bridge Arch (East)
 *  9. Voice/Mind Council Rotunda (12-column copper-domed assembly hall)
 * 10. Service Desk Pavilion & PROVADIA Wallet HQ
 * Plus 30 articulated walking citizens, luminous neural conduits, orbiting data packets,
 * coastal terraced backdrop, and giant 3D Holographic Screens showing live EVM state.
 */

function createPrng(seed) {
  let s = seed >>> 0;
  return function rand() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createTiledBox(THREE, w, h, d, tileSize = 2.6) {
  const geom = new THREE.BoxGeometry(w, h, d);
  const uv = geom.attributes.uv;
  const scales = [
    [d / tileSize, h / tileSize],
    [d / tileSize, h / tileSize],
    [w / tileSize, d / tileSize],
    [w / tileSize, d / tileSize],
    [w / tileSize, h / tileSize],
    [w / tileSize, h / tileSize],
  ];
  for (let face = 0; face < 6; face++) {
    const [su, sv] = scales[face];
    for (let v = 0; v < 4; v++) {
      const idx = face * 4 + v;
      uv.setXY(idx, uv.getX(idx) * su, uv.getY(idx) * sv);
    }
  }
  uv.needsUpdate = true;
  return geom;
}

function mergeGeometries(THREE, geometries) {
  let totalVerts = 0;
  const prepared = [];
  for (const raw of geometries) {
    const g = raw.index ? raw.toNonIndexed() : raw;
    if (!g.attributes.position) continue;
    if (!g.attributes.normal) g.computeVertexNormals();
    const count = g.attributes.position.count;
    if (count === 0) continue;
    prepared.push(g);
    totalVerts += count;
  }
  if (totalVerts === 0) return null;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  let offset = 0;
  for (const g of prepared) {
    const posAttr = g.attributes.position;
    const normAttr = g.attributes.normal;
    const uvAttr = g.attributes.uv;
    const count = posAttr.count;
    positions.set(posAttr.array, offset * 3);
    normals.set(normAttr.array, offset * 3);
    if (uvAttr) {
      uvs.set(uvAttr.array, offset * 2);
    }
    offset += count;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingSphere();
  return merged;
}

function ensureMaterials(THREE, mats) {
  const m = mats || {};
  const mk = (hex, rough = 0.82, metal = 0.05, opts = {}) =>
    new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal, ...opts });

  return {
    cobble: m.cobble || mk(0x7d776e, 0.78, 0.06),
    ashlarStone: m.ashlarStone || mk(0xc9bfab, 0.82, 0.05),
    marbleTrim: m.marbleTrim || mk(0xe8e2d4, 0.62, 0.06),
    warmPlaster: m.warmPlaster || mk(0xe8dac0, 0.86, 0.02),
    terracottaPlaster: m.terracottaPlaster || mk(0xcf7d54, 0.85, 0.02),
    tealPlaster: m.tealPlaster || mk(0x76a4a6, 0.84, 0.03),
    ochrePlaster: m.ochrePlaster || mk(0xdfb26b, 0.84, 0.02),
    slateRoof: m.slateRoof || mk(0x3a485a, 0.72, 0.12, { side: THREE.DoubleSide }),
    terracottaRoof: m.terracottaRoof || mk(0xb85636, 0.76, 0.05, { side: THREE.DoubleSide }),
    agedTimber: m.agedTimber || mk(0x583c26, 0.84, 0.04),
    orichalcumGold: m.orichalcumGold || mk(0xd8ad52, 0.28, 0.82),
    darkBronze: m.darkBronze || mk(0x4a4036, 0.36, 0.74),
    copperDome: m.copperDome || mk(0x4b9384, 0.38, 0.62),
    awningCrimson: m.awningCrimson || mk(0xa82b2e, 0.88, 0.02, { side: THREE.DoubleSide }),
    awningTeal: m.awningTeal || mk(0x1f6e78, 0.88, 0.02, { side: THREE.DoubleSide }),
    awningAmber: m.awningAmber || mk(0xcc8020, 0.88, 0.02, { side: THREE.DoubleSide }),
    foliage: m.foliage || mk(0x356434, 0.86, 0.02),
    flowerWarm: m.flowerWarm || mk(0xe8643a, 0.8, 0.02),
    flowerViolet: m.flowerViolet || mk(0x9464dc, 0.8, 0.02),
    cliffRock: m.cliffRock || mk(0x5c5852, 0.9, 0.04),
    windowDayGlass: m.windowDayGlass || mk(0x223a52, 0.18, 0.25),
    obsidianPlinth: mk(0x1d2636, 0.42, 0.35),
    cyanPulse: mk(0x3ce8ff, 0.22, 0.15, { emissive: new THREE.Color(0x28d6f5), emissiveIntensity: 1.5 }),
    goldPulse: mk(0xffd068, 0.22, 0.25, { emissive: new THREE.Color(0xffb83c), emissiveIntensity: 1.4 }),
    solanaTeal: mk(0x2ce8b5, 0.24, 0.2, { emissive: new THREE.Color(0x14d4a2), emissiveIntensity: 1.35 }),
    evmViolet: mk(0xa47cff, 0.24, 0.2, { emissive: new THREE.Color(0x8856ff), emissiveIntensity: 1.35 }),
  };
}

function createBatcher(THREE, palette, namePrefix) {
  const buckets = new Map();
  const mat4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const eul = new THREE.Euler();
  const scl = new THREE.Vector3();

  function addGeom(matKey, geom, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    pos.set(x, y, z);
    eul.set(rx, ry, rz, 'YXZ');
    quat.setFromEuler(eul);
    scl.set(sx, sy, sz);
    mat4.compose(pos, quat, scl);
    geom.applyMatrix4(mat4);
    if (!buckets.has(matKey)) buckets.set(matKey, []);
    buckets.get(matKey).push(geom);
  }

  function addBox(matKey, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, tile = 2.6) {
    addGeom(matKey, createTiledBox(THREE, w, h, d, tile), x, y, z, rx, ry, rz);
  }

  function addCyl(matKey, rt, rb, h, segs, x, y, z, rx = 0, ry = 0, rz = 0) {
    addGeom(matKey, new THREE.CylinderGeometry(rt, rb, h, segs), x, y, z, rx, ry, rz);
  }

  function addCone(matKey, r, h, segs, x, y, z, rx = 0, ry = 0, rz = 0) {
    addGeom(matKey, new THREE.ConeGeometry(r, h, segs), x, y, z, rx, ry, rz);
  }

  function addSphere(matKey, r, ws, hs, x, y, z, sx = 1, sy = 1, sz = 1) {
    addGeom(matKey, new THREE.SphereGeometry(r, ws, hs), x, y, z, 0, 0, 0, sx, sy, sz);
  }

  function flushTo(parent) {
    for (const [matKey, list] of buckets.entries()) {
      const merged = mergeGeometries(THREE, list);
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, palette[matKey] || palette.ashlarStone);
      mesh.name = `${namePrefix}_${matKey}`;
      mesh.castShadow = matKey !== 'cobble' && matKey !== 'cliffRock';
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
  }

  return { addGeom, addBox, addCyl, addCone, addSphere, flushTo };
}

function mountHoloScreen(THREE, parent, palette, holoScreens, opts, screensOut) {
  const { x = 0, y = 7, z = 0, ry = 0, width = 9.0, height = 5.0, kind = 'EVM_EXPLORER', title = 'PROVADIA LIVE CHAIN' } = opts;

  if (holoScreens && typeof holoScreens.createScreen === 'function') {
    const created = holoScreens.createScreen({
      kind,
      title,
      worldCode: 'W21',
      width,
      height,
      position: { x, y, z },
      rotationY: ry,
    });
    if (created) {
      const obj = created.isObject3D ? created : (created.group || created.mesh || created.root);
      if (obj && obj.isObject3D) {
        if (obj.position.lengthSq() < 0.001) {
          obj.position.set(x, y, z);
          obj.rotation.y = ry;
        }
        parent.add(obj);
      }
      screensOut.push(created);
      return created;
    }
  }

  // Crisp fallback framed 3D holographic billboard if holoScreens is omitted
  const holder = new THREE.Group();
  holder.name = `HoloScreenFallback_${kind}`;
  holder.position.set(x, y, z);
  holder.rotation.y = ry;

  const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.55, height + 0.55, 0.28), palette.darkBronze);
  holder.add(frame);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.28, height + 0.28, 0.32), palette.orichalcumGold);
  holder.add(bezel);

  let screenMat;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 288;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#091728';
    ctx.fillRect(0, 0, 512, 288);
    ctx.strokeStyle = '#3de8ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 268);
    ctx.fillStyle = '#ffd478';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(title, 28, 56);
    ctx.fillStyle = '#7deeff';
    ctx.font = '20px monospace';
    ctx.fillText('TEST NETWORK · AWAITING LIVE NODE', 28, 128);
    ctx.fillStyle = '#b4cde0';
    ctx.fillText('W21 BLOCKCHAIN NERVOUS SYSTEM', 28, 178);
    const tex = new THREE.CanvasTexture(canvas);
    screenMat = new THREE.MeshBasicMaterial({ map: tex });
  } else {
    screenMat = new THREE.MeshBasicMaterial({ color: 0x10324a });
  }
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), screenMat);
  panel.position.z = 0.18;
  holder.add(panel);
  parent.add(holder);

  const rec = { group: holder, kind, title };
  screensOut.push(rec);
  return rec;
}

/**
 * Builds Town 21: Blockchain Nervous System Capital (File 180)
 * @param {typeof import('three')} THREE
 * @param {Record<string, any>} mats
 * @param {any} holoScreens
 */
export function buildBlockchainCityW21(THREE, mats, holoScreens) {
  const group = new THREE.Group();
  group.name = 'PROVADIA_Town_W21_BlockchainNervousSystem';

  const palette = ensureMaterials(THREE, mats);
  const batch = createBatcher(THREE, palette, 'W21_Arch');
  const rand = createPrng(21180);

  const buildingsMeta = [];
  const citizensMeta = [];
  const screens = [];
  const windowMeshes = [];
  const lanternBulbs = [];
  const animatedRings = [];
  const dataPackets = [];

  const BASE_Y = 2.4;

  // =========================================================================
  // 1. GRAND CITADEL TERRACE, NEURAL CONDUIT PLAZAS & COASTAL BAY BACKDROP
  // =========================================================================

  // Main polygonal stone capital terrace (124m x 96m at y = 2.4, seawalls down to -1.5)
  batch.addBox('cobble', 124.0, 0.38, 96.0, 0, BASE_Y - 0.19, 0, 0, 0, 0, 3.2);
  batch.addBox('ashlarStone', 123.6, 3.8, 95.6, 0, 0.3, 0, 0, 0, 0, 3.8);
  // Perimeter marble quay coping
  batch.addBox('marbleTrim', 124.6, 0.3, 0.85, 0, BASE_Y + 0.08, 47.7, 0, 0, 0, 2.6);
  batch.addBox('marbleTrim', 124.6, 0.3, 0.85, 0, BASE_Y + 0.08, -47.7, 0, 0, 0, 2.6);
  batch.addBox('marbleTrim', 0.85, 0.3, 96.2, -61.7, BASE_Y + 0.08, 0, 0, 0, 0, 2.6);
  batch.addBox('marbleTrim', 0.85, 0.3, 96.2, 61.7, BASE_Y + 0.08, 0, 0, 0, 0, 2.6);

  // Elevated central obsidian-and-marble neural dais under Spine Citadel
  batch.addCyl('obsidianPlinth', 16.2, 17.5, 0.9, 12, 0, BASE_Y + 0.45, 0);
  batch.addCyl('marbleTrim', 14.8, 15.2, 0.25, 12, 0, BASE_Y + 1.0, 0);

  // Glowing Neural Conduit Arteries radiating from Spine Citadel (0,0) to all 10 districts!
  const conduitTargets = [
    [-26, -24], [26, -24], [-28, 16], [28, 16],
    [-44, -4], [44, -4], [-48, 28], [48, 28],
    [0, -38], [-12, 34], [12, 34],
  ];
  for (const [tx, tz] of conduitTargets) {
    const len = Math.hypot(tx, tz);
    const yaw = Math.atan2(tx, tz);
    batch.addBox('cyanPulse', 0.48, 0.08, len, tx * 0.5, BASE_Y + 0.06, tz * 0.5, 0, yaw, 0, 2.0);
    batch.addBox('orichalcumGold', 0.78, 0.05, len, tx * 0.5, BASE_Y + 0.03, tz * 0.5, 0, yaw, 0, 2.0);

    // Animated light packet traveling along each neural conduit
    const pktMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), palette.goldPulse);
    pktMesh.position.set(0, BASE_Y + 0.45, 0);
    group.add(pktMesh);
    dataPackets.push({ mesh: pktMesh, tx, tz, phase: rand() * Math.PI * 2, speed: 0.22 + rand() * 0.18 });
  }

  // Coastal terraced cliffs & Mediterranean cypress ridges behind the Northern edge (no bare slab!)
  const backHills = [
    [-68, 10, -68, 24, 15, 18], [-24, 14, -74, 28, 20, 20],
    [24, 14, -74, 28, 20, 20], [68, 10, -68, 24, 15, 18],
    [-78, 6, -34, 16, 10, 18], [78, 6, -34, 16, 10, 18],
  ];
  for (const [hx, hy, hz, sx, sy, sz] of backHills) {
    batch.addSphere('cliffRock', 1.0, 9, 6, hx, hy, hz, sx, sy, sz);
    batch.addSphere('foliage', 1.0, 8, 5, hx, hy + sy * 0.62, hz, sx * 0.84, sy * 0.38, sz * 0.82);
  }

  // Helper to add a warm glowing mullioned window cluster for each landmark building
  const winColorPalette = [0xffbe5c, 0xffa846, 0xffd078, 0xffb252, 0xffe096];
  function registerBuildingWindows(id, geoms, threshold) {
    if (!geoms.length) return;
    const merged = mergeGeometries(THREE, geoms);
    if (!merged) return;
    const wMat = palette.windowDayGlass.clone();
    const warmHex = winColorPalette[windowMeshes.length % winColorPalette.length];
    wMat.emissive = new THREE.Color(warmHex);
    wMat.emissiveIntensity = 0.85;
    const mesh = new THREE.Mesh(merged, wMat);
    mesh.name = `W21_Windows_${id}`;
    group.add(mesh);
    windowMeshes.push({ mesh, material: wMat, triggerThreshold: threshold, warmColorHex: warmHex });
  }

  // Helper to build a classical domed or pitched civic landmark pavilion
  function addDistrictLandmark(spec) {
    const {
      id, name, district, x, z, w, d, h,
      wallMat = 'warmPlaster', baseMat = 'ashlarStone', roofMat = 'slateRoof',
      style = 'domed', // 'domed' | 'pitched' | 'octagonal' | 'rotunda' | 'pavilion'
      awningMat = null,
      columns = 6,
      threshold = 0.3,
    } = spec;

    buildingsMeta.push({ id, name, category: 'blockchain_district', districtZone: district, floors: Math.max(2, Math.round(h / 3.2)), pos: { x, y: BASE_Y, z } });

    const y0 = BASE_Y;
    const winGeoms = [];

    // Stepped stone foundation plinth
    batch.addBox(baseMat, w + 1.4, 0.9, d + 1.4, x, y0 + 0.45, z, 0, 0, 0, 2.6);
    batch.addBox('marbleTrim', w + 1.8, 0.2, d + 1.8, x, y0 + 0.92, z, 0, 0, 0, 2.4);

    if (style === 'rotunda' || style === 'octagonal') {
      const r = Math.min(w, d) * 0.48;
      const sides = style === 'rotunda' ? 12 : 8;
      batch.addCyl(wallMat, r, r + 0.3, h, sides, x, y0 + 1.0 + h * 0.5, z);
      batch.addCyl('marbleTrim', r + 0.5, r + 0.35, 0.35, sides, x, y0 + 1.0 + h + 0.12, z);
      // Perimeter colonnade columns
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const cx = x + Math.cos(a) * (r + 1.05);
        const cz = z + Math.sin(a) * (r + 1.05);
        batch.addCyl('marbleTrim', 0.28, 0.34, h * 0.92, 8, cx, y0 + 1.0 + h * 0.46, cz);
        batch.addBox('orichalcumGold', 0.72, 0.2, 0.72, cx, y0 + 1.0 + h * 0.94, cz, 0, 0, 0, 1.4);
        // Illuminated tall arched clerestory windows between columns
        const wa = a + Math.PI / sides;
        const wg = new THREE.BoxGeometry(1.15, h * 0.52, 0.08);
        wg.rotateY(-wa + Math.PI * 0.5);
        wg.translate(x + Math.cos(wa) * (r + 0.16), y0 + 1.0 + h * 0.52, z + Math.sin(wa) * (r + 0.16));
        winGeoms.push(wg);
      }
      if (style === 'rotunda') {
        batch.addSphere('copperDome', r * 0.94, 14, 9, x, y0 + 1.15 + h, z, 1, 0.82, 1);
        batch.addCone('orichalcumGold', 0.32, 2.8, 8, x, y0 + 1.15 + h + r * 0.85 + 1.1, z);
      } else {
        // Fortified octagonal crenelated bastion crown
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          batch.addBox('darkBronze', 1.5, 1.1, 0.8, x + Math.cos(a) * (r - 0.2), y0 + 1.5 + h, z + Math.sin(a) * (r - 0.2), 0, -a + Math.PI * 0.5, 0, 1.8);
        }
        batch.addCyl('copperDome', r * 0.55, r * 0.72, 2.2, 8, x, y0 + 2.1 + h, z);
      }
    } else if (style === 'pavilion') {
      // Open-air welcoming colonnaded pavilion
      batch.addBox('marbleTrim', w, 0.35, d, x, y0 + 1.0 + h, z, 0, 0, 0, 2.4);
      batch.addBox(awningMat || 'awningTeal', w + 0.8, 0.18, d + 0.8, x, y0 + 1.25 + h, z, 0, 0, 0, 2.0);
      batch.addBox('orichalcumGold', w * 0.65, 0.32, d * 0.65, x, y0 + 1.5 + h, z, 0, 0, 0, 2.0);
      for (const sx of [-w * 0.44, 0, w * 0.44]) {
        for (const sz of [-d * 0.42, d * 0.42]) {
          batch.addCyl('marbleTrim', 0.24, 0.28, h, 8, x + sx, y0 + 1.0 + h * 0.5, z + sz);
        }
      }
      // Interior illuminated kiosk desk
      batch.addBox('agedTimber', w * 0.48, 1.05, 1.35, x, y0 + 1.48, z, 0, 0, 0, 1.6);
      const wg = new THREE.BoxGeometry(w * 0.42, 0.62, 0.1);
      wg.translate(x, y0 + 2.45, z);
      winGeoms.push(wg);
    } else {
      // Multi-story articulated civic hall (domed or pitched)
      const gH = Math.min(3.8, h * 0.46);
      const uH = h - gH;
      batch.addBox(baseMat, w, gH, d, x, y0 + 1.0 + gH * 0.5, z, 0, 0, 0, 2.6);
      batch.addBox('marbleTrim', w + 0.45, 0.24, d + 0.45, x, y0 + 1.0 + gH, z, 0, 0, 0, 2.2);
      batch.addBox(wallMat, w + 0.2, uH, d + 0.2, x, y0 + 1.12 + gH + uH * 0.5, z, 0, 0, 0, 2.8);
      batch.addBox('marbleTrim', w + 0.65, 0.3, d + 0.65, x, y0 + 1.12 + h, z, 0, 0, 0, 2.2);

      // Front colonnade portico columns
      for (let i = 0; i < columns; i++) {
        const cx = x - w * 0.42 + (columns > 1 ? (i / (columns - 1)) * (w * 0.84) : 0);
        batch.addCyl('marbleTrim', 0.24, 0.28, gH, 8, cx, y0 + 1.0 + gH * 0.5, z + d * 0.5 + 0.95);
      }
      batch.addBox('marbleTrim', w + 0.4, 0.3, 1.5, x, y0 + 1.0 + gH, z + d * 0.5 + 0.75, 0, 0, 0, 2.2);

      // Striped shop/exchange awning & flower boxes
      if (awningMat) {
        batch.addBox(awningMat, w * 0.86, 0.1, 1.9, x, y0 + 1.0 + gH - 0.55, z + d * 0.5 + 1.4, 0.3, 0, 0, 1.8);
      }

      // Recessed mullioned windows on front, back & sides
      const cols = Math.max(3, Math.floor(w / 2.8));
      for (let c = 0; c < cols; c++) {
        const wx = x - w * 0.34 + (c / (cols - 1)) * (w * 0.68);
        const wy = y0 + 1.12 + gH + uH * 0.52;
        batch.addBox('agedTimber', 1.28, 1.72, 0.16, wx, wy, z + d * 0.5 + 0.12, 0, 0, 0, 1.4);
        batch.addBox('flowerWarm', 1.24, 0.28, 0.36, wx, wy - 1.02, z + d * 0.5 + 0.26, 0, 0, 0, 1.1);
        const gf = new THREE.BoxGeometry(1.06, 1.48, 0.08);
        gf.translate(wx, wy, z + d * 0.5 + 0.22);
        winGeoms.push(gf);
        const gb = new THREE.BoxGeometry(1.06, 1.48, 0.08);
        gb.translate(wx, wy, z - d * 0.5 - 0.22);
        winGeoms.push(gb);
      }
      for (const side of [-1, 1]) {
        for (const dz of [-d * 0.24, d * 0.24]) {
          const gs = new THREE.BoxGeometry(0.08, 1.48, 1.06);
          gs.translate(x + side * (w * 0.5 + 0.2), y0 + 1.12 + gH + uH * 0.52, z + dz);
          winGeoms.push(gs);
        }
      }

      if (style === 'domed') {
        const roofBase = y0 + 1.25 + h;
        batch.addBox(roofMat, w + 0.9, 1.2, d + 0.9, x, roofBase + 0.5, z, 0, 0, 0, 2.2);
        const dr = Math.min(w, d) * 0.36;
        batch.addCyl('marbleTrim', dr * 1.02, dr * 1.08, 1.4, 10, x, roofBase + 1.65, z);
        batch.addSphere('copperDome', dr, 12, 8, x, roofBase + 2.3, z, 1, 0.9, 1);
        batch.addCone('orichalcumGold', 0.22, 2.1, 8, x, roofBase + 2.3 + dr + 0.85, z);
      } else {
        // Pitched terracotta/slate roof with golden ridge beam
        const roofBase = y0 + 1.22 + h;
        const rH = Math.min(3.4, d * 0.36);
        const halfD = d * 0.5 + 0.65;
        const slLen = Math.hypot(halfD, rH) + 0.2;
        const pitch = Math.atan2(rH, halfD);
        batch.addBox(roofMat, w + 1.2, 0.2, slLen, x, roofBase + rH * 0.5, z + halfD * 0.5, pitch, 0, 0, 2.2);
        batch.addBox(roofMat, w + 1.2, 0.2, slLen, x, roofBase + rH * 0.5, z - halfD * 0.5, -pitch, 0, 0, 2.2);
        batch.addBox('orichalcumGold', w + 1.35, 0.26, 0.28, x, roofBase + rH + 0.08, z, 0, 0, 0, 1.8);
      }
    }

    registerBuildingWindows(id, winGeoms, threshold);
  }

  // =========================================================================
  // 2. ALL 10 ANATOMICAL DISTRICTS + BRIDGE QUARTER + PROVADIA WALLET HQ
  // =========================================================================

  // 1. SPINE CITADEL (0, 0) — Monumental 28m Central Spire with 4 Animated Data-Pulse Rings
  buildingsMeta.push({ id: 'w21-spine-citadel', name: 'Spine Citadel', category: 'capital_landmark', districtZone: 'Spine Core', floors: 6, pos: { x: 0, y: BASE_Y, z: 0 } });
  batch.addCyl('ashlarStone', 8.2, 9.6, 5.2, 8, 0, BASE_Y + 3.6, 0);
  batch.addCyl('marbleTrim', 8.6, 8.6, 0.45, 8, 0, BASE_Y + 6.3, 0);
  batch.addCyl('warmPlaster', 5.6, 7.2, 9.2, 8, 0, BASE_Y + 11.0, 0);
  batch.addCyl('marbleTrim', 6.0, 6.0, 0.42, 8, 0, BASE_Y + 15.8, 0);
  batch.addCyl('obsidianPlinth', 3.4, 4.8, 7.2, 8, 0, BASE_Y + 19.6, 0);
  batch.addSphere('copperDome', 3.4, 12, 8, 0, BASE_Y + 23.4, 0, 1, 0.95, 1);
  batch.addCone('orichalcumGold', 0.62, 5.2, 8, 0, BASE_Y + 28.4, 0);
  // 8 Grand Spine Citadel colonnade columns
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    batch.addCyl('marbleTrim', 0.42, 0.48, 5.2, 8, Math.cos(a) * 10.6, BASE_Y + 3.6, Math.sin(a) * 10.6);
    batch.addBox('orichalcumGold', 1.0, 0.28, 1.0, Math.cos(a) * 10.6, BASE_Y + 6.3, Math.sin(a) * 10.6, 0, 0, 0, 1.4);
  }
  // Spine windows
  const spineWins = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    for (const [wy, rad, wh] of [[BASE_Y + 10.8, 6.45, 3.6], [BASE_Y + 19.2, 4.15, 2.8]]) {
      const wg = new THREE.BoxGeometry(1.1, wh, 0.12);
      wg.rotateY(-a + Math.PI * 0.5);
      wg.translate(Math.cos(a) * rad, wy, Math.sin(a) * rad);
      spineWins.push(wg);
    }
  }
  registerBuildingWindows('spine-citadel', spineWins, 0.08);

  // 4 Animated Data-Pulse Rings orbiting the Spine Citadel!
  for (const [ry, rad, tube, tiltX, speed, matKey] of [
    [BASE_Y + 8.5, 9.8, 0.18, 0.14, 0.45, 'cyanPulse'],
    [BASE_Y + 13.8, 8.2, 0.16, -0.18, -0.58, 'goldPulse'],
    [BASE_Y + 18.8, 6.4, 0.15, 0.22, 0.72, 'cyanPulse'],
    [BASE_Y + 24.5, 4.6, 0.14, -0.12, -0.9, 'orichalcumGold'],
  ]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, tube, 8, 36), palette[matKey]);
    ring.position.set(0, ry, 0);
    ring.rotation.x = Math.PI * 0.5 + tiltX;
    group.add(ring);
    animatedRings.push({ mesh: ring, baseTiltX: Math.PI * 0.5 + tiltX, speed, axis: 'z' });
  }

  // 2. SENSES ORACLE TOWER (-26, -24) — Slender Bronze-and-Crystal Observatory + Dual Astrolabe Rings
  buildingsMeta.push({ id: 'w21-senses-oracle', name: 'Senses Oracle Tower', category: 'blockchain_district', districtZone: 'Senses Oracle', floors: 5, pos: { x: -26, y: BASE_Y, z: -24 } });
  batch.addCyl('ashlarStone', 4.6, 5.4, 4.2, 8, -26, BASE_Y + 2.1, -24);
  batch.addCyl('tealPlaster', 3.1, 4.2, 11.4, 8, -26, BASE_Y + 9.9, -24);
  batch.addCyl('marbleTrim', 4.1, 3.3, 0.85, 8, -26, BASE_Y + 16.0, -24);
  batch.addSphere('cyanPulse', 1.45, 10, 8, -26, BASE_Y + 18.6, -24);
  const oracleRingA = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.12, 8, 28), palette.orichalcumGold);
  oracleRingA.position.set(-26, BASE_Y + 18.6, -24);
  group.add(oracleRingA);
  animatedRings.push({ mesh: oracleRingA, baseTiltX: 0.45, speed: 0.75, axis: 'y' });
  const oracleRingB = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.1, 8, 24), palette.cyanPulse);
  oracleRingB.position.set(-26, BASE_Y + 18.6, -24);
  group.add(oracleRingB);
  animatedRings.push({ mesh: oracleRingB, baseTiltX: -0.65, speed: -1.05, axis: 'x' });

  // 3. MEMORY ARCHIVE VAULT (+26, -24)
  addDistrictLandmark({
    id: 'w21-memory-archive', name: 'Memory Archive Vault', district: 'Memory Archive',
    x: 26, z: -24, w: 13.5, d: 11.0, h: 9.2,
    wallMat: 'warmPlaster', roofMat: 'slateRoof', style: 'domed', columns: 6, threshold: 0.18,
  });

  // 4. HANDS EXCHANGE & ESCROW PLAZA (-28, +16)
  addDistrictLandmark({
    id: 'w21-hands-exchange', name: 'Hands Exchange & Escrow Plaza', district: 'Hands Exchange',
    x: -28, z: 16, w: 14.2, d: 10.2, h: 8.4,
    wallMat: 'ochrePlaster', roofMat: 'terracottaRoof', style: 'pitched', awningMat: 'awningCrimson', columns: 6, threshold: 0.26,
  });

  // 5. IDENTITY PLAZA (+28, +16)
  addDistrictLandmark({
    id: 'w21-identity-plaza', name: 'Identity Plaza', district: 'Identity Registry',
    x: 28, z: 16, w: 12.6, d: 12.6, h: 7.4,
    wallMat: 'tealPlaster', roofMat: 'slateRoof', style: 'rotunda', threshold: 0.34,
  });

  // 6. PROPERTY DEED HALL (-44, -4)
  addDistrictLandmark({
    id: 'w21-property-deed-hall', name: 'Property Deed Hall', district: 'Property Deeds',
    x: -44, z: -4, w: 11.8, d: 10.6, h: 8.6,
    wallMat: 'terracottaPlaster', roofMat: 'terracottaRoof', style: 'pitched', awningMat: 'awningAmber', columns: 5, threshold: 0.44,
  });

  // 7. IMMUNE SECURITY CHAMBER BASTION (+44, -4) + Rotating Orichalcum Shield Ring
  addDistrictLandmark({
    id: 'w21-immune-security', name: 'Immune Security Chamber Bastion', district: 'Immune Security',
    x: 44, z: -4, w: 13.0, d: 13.0, h: 9.6,
    wallMat: 'ashlarStone', roofMat: 'slateRoof', style: 'octagonal', threshold: 0.52,
  });
  const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.16, 8, 32), palette.goldPulse);
  shieldRing.position.set(44, BASE_Y + 12.2, -4);
  shieldRing.rotation.x = Math.PI * 0.5;
  group.add(shieldRing);
  animatedRings.push({ mesh: shieldRing, baseTiltX: Math.PI * 0.5, speed: -0.55, axis: 'z' });

  // 8A. BRIDGE QUARTER WEST: EVM CHAIN SPIRE (-48, +28)
  buildingsMeta.push({ id: 'w21-evm-chain-spire', name: 'Bridge Quarter: EVM Chain Spire', category: 'bridge_quarter', districtZone: 'Bridge Quarter West', floors: 5, pos: { x: -48, y: BASE_Y, z: 28 } });
  batch.addBox('obsidianPlinth', 8.4, 2.6, 8.4, -48, BASE_Y + 1.3, 28, 0, Math.PI * 0.25, 0, 2.4);
  batch.addCyl('obsidianPlinth', 2.4, 3.8, 15.6, 6, -48, BASE_Y + 10.2, 28);
  batch.addCone('evmViolet', 2.4, 5.2, 6, -48, BASE_Y + 20.6, 28);
  const evmRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.16, 8, 24), palette.evmViolet);
  evmRing.position.set(-48, BASE_Y + 14.5, 28);
  evmRing.rotation.x = Math.PI * 0.5;
  group.add(evmRing);
  animatedRings.push({ mesh: evmRing, baseTiltX: Math.PI * 0.5 + 0.2, speed: 0.85, axis: 'z' });

  // 8B. BRIDGE QUARTER EAST: SOLANA COMPANION BRIDGE ARCH (+48, +28)
  buildingsMeta.push({ id: 'w21-solana-bridge-arch', name: 'Bridge Quarter: Solana Companion Bridge Arch', category: 'bridge_quarter', districtZone: 'Bridge Quarter East', floors: 3, pos: { x: 48, y: BASE_Y, z: 28 } });
  for (const sz of [-4.8, 4.8]) {
    batch.addBox('ashlarStone', 3.6, 12.6, 3.2, 48, BASE_Y + 6.3, 28 + sz, 0, 0, 0, 2.6);
    batch.addBox('solanaTeal', 3.8, 0.4, 3.4, 48, BASE_Y + 12.8, 28 + sz, 0, 0, 0, 2.0);
    batch.addCone('orichalcumGold', 0.85, 2.4, 4, 48, BASE_Y + 14.2, 28 + sz, 0, Math.PI * 0.25, 0);
  }
  batch.addBox('marbleTrim', 3.4, 2.4, 13.2, 48, BASE_Y + 11.4, 28, 0, 0, 0, 2.4);
  batch.addBox('solanaTeal', 3.7, 0.45, 11.2, 48, BASE_Y + 10.1, 28, 0, 0, 0, 2.0);
  const solRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 8, 28), palette.solanaTeal);
  solRing.position.set(48, BASE_Y + 6.8, 28);
  solRing.rotation.y = Math.PI * 0.5;
  group.add(solRing);
  animatedRings.push({ mesh: solRing, baseTiltX: 0, speed: 0.72, axis: 'x' });

  // 9. VOICE / MIND COUNCIL ROTUNDA (0, -38)
  addDistrictLandmark({
    id: 'w21-voice-mind-rotunda', name: 'Voice & Mind Council Rotunda', district: 'Voice/Mind Council',
    x: 0, z: -38, w: 14.8, d: 14.8, h: 8.8,
    wallMat: 'warmPlaster', roofMat: 'copperDome', style: 'rotunda', threshold: 0.64,
  });

  // 10. SERVICE DESK PAVILION (-12, +34) & PROVADIA WALLET HQ (+12, +34)
  addDistrictLandmark({
    id: 'w21-service-desk', name: 'Service Desk Pavilion', district: 'Citizen Services',
    x: -12, z: 34, w: 10.6, d: 7.8, h: 4.8,
    style: 'pavilion', awningMat: 'awningTeal', threshold: 0.74,
  });
  addDistrictLandmark({
    id: 'w21-wallet-hq', name: 'PROVADIA Wallet HQ', district: 'Wallet Treasury',
    x: 12, z: 34, w: 11.6, d: 8.6, h: 7.8,
    wallMat: 'ochrePlaster', roofMat: 'slateRoof', style: 'domed', awningMat: 'awningAmber', columns: 5, threshold: 0.84,
  });

  // =========================================================================
  // 3. GIANT 3D HOLOGRAPHIC SCREENS (REAL LIVE EVM & WORKFORCE DATA)
  // =========================================================================

  // Primary Spine Plaza Monumental Live EVM Explorer Screen
  mountHoloScreen(THREE, group, palette, holoScreens, {
    kind: 'BLOCKCHAIN', title: 'W21 LIVE EVM BLOCKS · TXS · CONTRACT OWNER',
    x: 0, y: BASE_Y + 6.2, z: 18.5, ry: 0, width: 11.5, height: 6.2,
  }, screens);
  batch.addCyl('darkBronze', 0.28, 0.36, 3.2, 8, -4.6, BASE_Y + 1.6, 18.5);
  batch.addCyl('darkBronze', 0.28, 0.36, 3.2, 8, 4.6, BASE_Y + 1.6, 18.5);

  // Hands Exchange & Escrow Screen
  mountHoloScreen(THREE, group, palette, holoScreens, {
    kind: 'ESCROW', title: 'HANDS EXCHANGE · ESCROW & PAYMENT LAW',
    x: -28, y: BASE_Y + 4.8, z: 25.2, ry: 0.28, width: 8.2, height: 4.6,
  }, screens);

  // Identity, Property Deeds & Immune Security Screen
  mountHoloScreen(THREE, group, palette, holoScreens, {
    kind: 'DEED', title: 'DEEDS · IDENTITY · IMMUNE SECURITY CHAMBERS',
    x: 28, y: BASE_Y + 4.8, z: 25.2, ry: -0.28, width: 8.2, height: 4.6,
  }, screens);

  // Voice/Mind Council & Dual-Chain Bridge Screen
  mountHoloScreen(THREE, group, palette, holoScreens, {
    kind: 'BRIDGE', title: 'EVM <-> SOLANA COMPANION BRIDGE STATUS',
    x: 0, y: BASE_Y + 5.2, z: -24.5, ry: 0, width: 8.6, height: 4.8,
  }, screens);

  // =========================================================================
  // 4. STREET LANTERNS, CYPRESS GARDENS & 30 ARTICULATED WALKING CITIZENS
  // =========================================================================

  const bulbBaseMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cc, emissive: new THREE.Color(0xffb84e), emissiveIntensity: 0.9, roughness: 0.25,
  });
  const lanternCoords = [
    [-14, 14], [14, 14], [-14, -14], [14, -14],
    [-34, 4], [34, 4], [-34, 28], [34, 28],
    [-20, 36], [20, 36], [-20, -34], [20, -34],
    [-54, 12], [54, 12], [-54, -18], [54, -18],
  ];
  for (const [lx, lz] of lanternCoords) {
    batch.addCyl('darkBronze', 0.08, 0.14, 3.6, 6, lx, BASE_Y + 1.8, lz);
    batch.addCone('darkBronze', 0.34, 0.34, 6, lx, BASE_Y + 4.2, lz);
    const bMat = bulbBaseMat.clone();
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.48, 6), bMat);
    bulb.position.set(lx, BASE_Y + 3.85, lz);
    group.add(bulb);
    lanternBulbs.push(bMat);
  }

  // Cypress & Mediterranean Garden Planters framing the avenues
  const gardenCoords = [
    [-18, 22], [18, 22], [-18, -18], [18, -18],
    [-38, -20], [38, -20], [-38, 36], [38, 36],
    [-54, -34], [54, -34], [-8, 42], [8, 42],
  ];
  for (const [gx, gz] of gardenCoords) {
    batch.addBox('ashlarStone', 1.6, 0.55, 1.6, gx, BASE_Y + 0.28, gz, 0, 0, 0, 1.5);
    batch.addCyl('agedTimber', 0.18, 0.24, 1.4, 6, gx, BASE_Y + 1.1, gz);
    batch.addCone('foliage', 0.95, 3.9, 7, gx, BASE_Y + 3.4, gz);
    batch.addSphere('flowerWarm', 0.55, 6, 5, gx + 0.65, BASE_Y + 0.85, gz + 0.55);
  }

  // 30 Articulated Walking Citizens circulating across all 10 districts!
  const citizenRoles = [
    'Validator Steward', 'Oracle Scribe', 'Escrow Clerk', 'Deed Registrar', 'Security Warden',
    'Bridge Engineer', 'Wallet Guide', 'Council Envoy', 'Archive Keeper', 'Civic Merchant',
  ];
  const tunicColors = [0x26486e, 0x2a7478, 0x8a343b, 0xc28a34, 0x5d4478, 0x3b6e4c, 0x9c5234];
  const citizenActors = [];

  for (let i = 0; i < 30; i++) {
    const role = citizenRoles[i % citizenRoles.length];
    const cid = `W21_CIT_${String(i + 1).padStart(2, '0')}`;
    const cname = `${role} ${String.fromCharCode(65 + (i % 26))}${i > 25 ? '2' : ''}`;
    const ringRadius = 15.5 + (i % 4) * 9.5;
    const baseAngle = (i / 30) * Math.PI * 2;
    const speed = (i % 2 === 0 ? 1 : -1) * (0.045 + (i % 5) * 0.012);

    const npc = new THREE.Group();
    const tunicMat = new THREE.MeshStandardMaterial({ color: tunicColors[i % tunicColors.length], roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xdfb28b : 0xc6936c, roughness: 0.68 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x332418, roughness: 0.85 });

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.68, 6), bootMat);
    leftLeg.position.set(-0.1, 0.34, 0);
    npc.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.68, 6), bootMat);
    rightLeg.position.set(0.1, 0.34, 0);
    npc.add(rightLeg);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.78, 7), tunicMat);
    torso.position.set(0, 1.02, 0);
    npc.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), skinMat);
    head.position.set(0, 1.56, 0);
    npc.add(head);

    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.48, 6), tunicMat);
    leftArm.position.set(-0.25, 1.12, 0);
    npc.add(leftArm);
    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.48, 6), tunicMat);
    rightArm.position.set(0.25, 1.12, 0);
    npc.add(rightArm);

    const handLanternMat = new THREE.MeshStandardMaterial({
      color: 0xffefc2, emissive: new THREE.Color(0xffb648), emissiveIntensity: 0.0, roughness: 0.3,
    });
    const handLantern = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), handLanternMat);
    handLantern.position.set(0.26, 0.92, 0.16);
    npc.add(handLantern);

    const startX = Math.cos(baseAngle) * ringRadius;
    const startZ = Math.sin(baseAngle) * ringRadius * 0.78;
    npc.position.set(startX, BASE_Y, startZ);
    group.add(npc);

    citizensMeta.push({ id: cid, name: cname, profession: role, homeZone: 'W21_BLOCKCHAIN_CAPITAL' });
    citizenActors.push({
      npc, leftLeg, rightLeg, leftArm, rightArm, handLanternMat,
      ringRadius, baseAngle, speed, phase: i * 0.75,
    });
  }

  batch.flushTo(group);

  // =========================================================================
  // 5. LIVE ANIMATION LOOP: RINGS, NEURAL PACKETS, 30 CITIZENS & TIME-OF-DAY
  // =========================================================================

  function update(dt, t, timeOfDay = 'SUNSET') {
    const mode = String(timeOfDay || 'SUNSET').toUpperCase();
    const duskFactor = mode === 'NIGHT' ? 1.0 : mode === 'SUNSET' ? 0.8 : mode === 'SUNRISE' ? 0.45 : 0.0;

    // Rotate Spine Citadel, Oracle, Security Shield & Bridge data-pulse rings
    for (const r of animatedRings) {
      if (r.axis === 'z') r.mesh.rotation.z = t * r.speed;
      else if (r.axis === 'y') r.mesh.rotation.y = t * r.speed;
      else r.mesh.rotation.x = t * r.speed;
    }

    // Pulse & glide data packets along neural ground conduits
    for (const p of dataPackets) {
      const u = (t * p.speed + p.phase) % 1.0;
      p.mesh.position.set(p.tx * u, BASE_Y + 0.42 + Math.sin(t * 4.0 + p.phase) * 0.12, p.tz * u);
      p.mesh.rotation.y = t * 2.2;
    }

    // Staggered warm window ignition & street lantern brightness
    for (let i = 0; i < windowMeshes.length; i++) {
      const w = windowMeshes[i];
      const on = duskFactor > w.triggerThreshold;
      const flicker = 0.94 + Math.sin(t * 2.3 + i * 1.7) * 0.06;
      w.material.emissiveIntensity = on ? (0.78 + duskFactor * 0.34) * flicker : 0.0;
    }
    const lanternPower = mode === 'NIGHT' ? 2.2 : mode === 'SUNSET' ? 1.55 : mode === 'SUNRISE' ? 0.7 : 0.05;
    for (const bm of lanternBulbs) {
      bm.emissiveIntensity = lanternPower;
    }

    // Move all 30 articulated walking citizens with realistic gait & night lanterns
    const handGlow = mode === 'NIGHT' ? 2.1 : mode === 'SUNSET' ? 1.3 : 0.0;
    for (const c of citizenActors) {
      const ang = c.baseAngle + t * c.speed;
      const nx = Math.cos(ang) * c.ringRadius;
      const nz = Math.sin(ang) * c.ringRadius * 0.78;
      const dx = -Math.sin(ang) * c.speed;
      const dz = Math.cos(ang) * c.speed * 0.78;
      c.npc.position.set(nx, BASE_Y, nz);
      c.npc.rotation.y = Math.atan2(dx, dz);

      const swing = Math.sin(t * 5.2 + c.phase) * 0.42;
      c.leftLeg.rotation.x = swing;
      c.rightLeg.rotation.x = -swing;
      c.leftArm.rotation.x = -swing * 0.75;
      c.rightArm.rotation.x = handGlow > 0.1 ? -0.55 : swing * 0.75;
      c.handLanternMat.emissiveIntensity = handGlow;
    }
  }

  return {
    group,
    buildingsMeta,
    citizensMeta,
    screens,
    update,
  };
}
