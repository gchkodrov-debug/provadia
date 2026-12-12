/**
 * PROVADIA Order 05 — Atlantis Waterfront District v8
 * Lead City Architecture, Harbor Infrastructure, Landmarks & Walkable Guildhall Interior
 *
 * Shared Coordinate System:
 * - Water surface: y = 0.0 (harbor basin z = +12..+110; Grand Canal x = -9..+9, z = -58..+16)
 * - Lower Cobblestone Quays: y = 2.4 (West Bank x = -62..-9, East Bank x = +9..+62, z = -46..+18)
 * - East Timber Pier: x = +14..+26, z = +18..+42, y = 2.0 (Ferry docks east side x = +28, z = +34)
 * - Two Curved Arched Bridges: z = +4 & z = -24, x = -11..+11, y(x) = 2.4 + 3.0 * cos((x/11)*PI/2)
 * - Upper Terraced Hillside & Hanging Gardens: y = 7.4 (x = -66..+66, z = -78..-46)
 * - Cliff Wall & 3 Recessed Waterfall Niches: z = -76, x = -28, 0, +28
 * - West Atlantis Sea-Gate Arch: (-58, 2.4, -10), rotating iris 'Pivot_SeaGate_Iris'
 * - Harbor Lighthouse Spire: (-52, 2.4, +28), 24m octagonal tower, rotating 'Pivot_Lighthouse_Beacon'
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

/**
 * Scales BoxGeometry UVs per face in world meters so stone, cobble, timber, and plaster
 * never stretch regardless of box proportions.
 */
function createTiledBox(THREE, w, h, d, tileSize = 2.5) {
  const geom = new THREE.BoxGeometry(w, h, d);
  const uv = geom.attributes.uv;
  const scales = [
    [d / tileSize, h / tileSize], // +X
    [d / tileSize, h / tileSize], // -X
    [w / tileSize, d / tileSize], // +Y
    [w / tileSize, d / tileSize], // -Y
    [w / tileSize, h / tileSize], // +Z
    [w / tileSize, h / tileSize], // -Z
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

/**
 * Creates a triangular prism gable wall (flat vertical triangle extruded along depth d).
 * Local origin at bottom center (x in [-w/2, +w/2], y in [0, h], z in [-d/2, +d/2]).
 */
function createGableTriangle(THREE, w, h, d, tileSize = 2.6) {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const positions = [
    // Front (+Z)
    -hw, 0, hd,  hw, 0, hd,  0, h, hd,
    // Back (-Z)
     hw, 0, -hd, -hw, 0, -hd, 0, h, -hd,
    // Left slope
    -hw, 0, -hd, -hw, 0, hd, 0, h, hd,
    -hw, 0, -hd,  0, h, hd,  0, h, -hd,
    // Right slope
     hw, 0, hd,  hw, 0, -hd, 0, h, -hd,
     hw, 0, hd,  0, h, -hd,  0, h, hd,
  ];
  const uvs = [
    0, 0, w / tileSize, 0, (w * 0.5) / tileSize, h / tileSize,
    0, 0, w / tileSize, 0, (w * 0.5) / tileSize, h / tileSize,
    0, 0, d / tileSize, 0, d / tileSize, h / tileSize,
    0, 0, d / tileSize, h / tileSize, 0, h / tileSize,
    0, 0, d / tileSize, 0, d / tileSize, h / tileSize,
    0, 0, d / tileSize, h / tileSize, 0, h / tileSize,
  ];
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a 4-sided Mediterranean hipped roof geometry with crisp meter-scaled UVs.
 * Bottom spans [-w/2..+w/2] x [-d/2..+d/2] at y = 0; top ridge spans [-rw/2..+rw/2] x [-rd/2..+rd/2] at y = h.
 */
function createHippedRoof(THREE, w, d, h, ridgeW, ridgeD, tileSize = 2.2) {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const hrw = ridgeW * 0.5;
  const hrd = ridgeD * 0.5;

  const pos = [];
  const uvs = [];
  const pushQuad = (a, b, c, e, uw, vh) => {
    pos.push(...a, ...b, ...c, ...a, ...c, ...e);
    uvs.push(0, 0, uw / tileSize, 0, uw / tileSize, vh / tileSize, 0, 0, uw / tileSize, vh / tileSize, 0, vh / tileSize);
  };

  const slopeZ = Math.hypot(hd - hrd, h);
  const slopeX = Math.hypot(hw - hrw, h);

  // Front (+Z)
  pushQuad([-hw, 0, hd], [hw, 0, hd], [hrw, h, hrd], [-hrw, h, hrd], w, slopeZ);
  // Back (-Z)
  pushQuad([hw, 0, -hd], [-hw, 0, -hd], [-hrw, h, -hrd], [hrw, h, -hrd], w, slopeZ);
  // Right (+X)
  pushQuad([hw, 0, hd], [hw, 0, -hd], [hrw, h, -hrd], [hrw, h, hrd], d, slopeX);
  // Left (-X)
  pushQuad([-hw, 0, -hd], [-hw, 0, hd], [-hrw, h, hrd], [-hrw, h, -hrd], d, slopeX);
  // Top ridge cap (if non-zero area)
  if (ridgeW > 0.02 && ridgeD > 0.02) {
    pushQuad([-hrw, h, hrd], [hrw, h, hrd], [hrw, h, -hrd], [-hrw, h, -hrd], ridgeW, ridgeD);
  }
  // Soffit underside
  pushQuad([-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd], w, d);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Merges an array of BufferGeometries into a single clean non-indexed BufferGeometry.
 */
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
    } else {
      for (let i = 0; i < count; i++) {
        uvs[(offset + i) * 2] = 0;
        uvs[(offset + i) * 2 + 1] = 0;
      }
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

/**
 * Lightweight material-bucketed geometry batcher for fast WebGL2 / SwiftShader rendering.
 */
function createZoneBatcher(THREE, mats, zoneName) {
  const buckets = new Map();
  const tmpMatrix = new THREE.Matrix4();
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler();
  const tmpScale = new THREE.Vector3();

  function addGeom(matKey, geom, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    tmpPos.set(x, y, z);
    tmpEuler.set(rx, ry, rz, 'YXZ');
    tmpQuat.setFromEuler(tmpEuler);
    tmpScale.set(sx, sy, sz);
    tmpMatrix.compose(tmpPos, tmpQuat, tmpScale);
    geom.applyMatrix4(tmpMatrix);
    if (!buckets.has(matKey)) buckets.set(matKey, []);
    buckets.get(matKey).push(geom);
  }

  function addBox(matKey, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, tileSize = 2.5) {
    addGeom(matKey, createTiledBox(THREE, w, h, d, tileSize), x, y, z, rx, ry, rz);
  }

  function addCyl(matKey, rTop, rBot, h, segs, x, y, z, rx = 0, ry = 0, rz = 0) {
    const geom = new THREE.CylinderGeometry(rTop, rBot, h, segs);
    addGeom(matKey, geom, x, y, z, rx, ry, rz);
  }

  function addCone(matKey, r, h, segs, x, y, z, rx = 0, ry = 0, rz = 0) {
    const geom = new THREE.ConeGeometry(r, h, segs);
    addGeom(matKey, geom, x, y, z, rx, ry, rz);
  }

  function addSphere(matKey, r, wSeg, hSeg, x, y, z, sx = 1, sy = 1, sz = 1) {
    const geom = new THREE.SphereGeometry(r, wSeg, hSeg);
    addGeom(matKey, geom, x, y, z, 0, 0, 0, sx, sy, sz);
  }

  function flushTo(parentGroup) {
    const group = new THREE.Group();
    group.name = `Zone_${zoneName}`;
    for (const [matKey, list] of buckets.entries()) {
      const merged = mergeGeometries(THREE, list);
      if (!merged) continue;
      const mat = mats[matKey] || mats.ashlarStone;
      const mesh = new THREE.Mesh(merged, mat);
      mesh.name = `${zoneName}_${matKey}`;
      mesh.castShadow = matKey !== 'cobble' && matKey !== 'cliffRock';
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    parentGroup.add(group);
    return group;
  }

  return { addGeom, addBox, addCyl, addCone, addSphere, flushTo };
}

/**
 * Computes exact bridge deck height matching living-world citizens' bridge formula.
 */
function bridgeDeckY(x) {
  const clamped = Math.max(-11, Math.min(11, x));
  return 2.4 + 3.0 * Math.cos((clamped / 11) * Math.PI * 0.5);
}

/**
 * Builds the entire PROVADIA Atlantis Waterfront District v8.
 * @param {typeof import('three')} THREE
 * @param {Record<string, any>} mats
 */
export function buildWaterfrontDistrict(THREE, mats) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'AtlantisWaterfrontDistrict';

  const infra = createZoneBatcher(THREE, mats, 'HarborInfrastructure');
  const westZone = createZoneBatcher(THREE, mats, 'WestQuayBuildings');
  const eastZone = createZoneBatcher(THREE, mats, 'EastQuayBuildings');
  const upperZone = createZoneBatcher(THREE, mats, 'UpperTerraceAndGardens');

  const windowEntries = [];
  const lanternEntries = [];
  const bannerEntries = [];
  const chimneyEntries = [];
  const buildingsMeta = [];

  const rand = createPrng(50508);

  const WARM_WINDOW_COLORS = [
    0xffb85c, // warm hearth amber
    0xffa442, // rich honey orange
    0xffcb78, // candlelight gold
    0xff9838, // tavern ember glow
    0xffd992, // warm parchment lamp
    0xffae52, // cozy sunset amber
  ];

  // =========================================================================
  // 1. HARBOR INFRASTRUCTURE: QUAYS, SEAWALLS, PIER, BRIDGES, STAIRS, CLIFFS
  // =========================================================================

  // --- Lower Cobblestone Quays (y = 2.4, seawalls dropping to y = -1.5) ---
  // West Bank: x = -62..-9 (width 53), z = -46..+18 (depth 64), center (-35.5, z=-14)
  infra.addBox('cobble', 53.0, 0.36, 64.0, -35.5, 2.22, -14.0, 0, 0, 0, 3.2);
  infra.addBox('ashlarStone', 52.8, 3.6, 63.8, -35.5, 0.24, -14.0, 0, 0, 0, 3.4);

  // West Quay stone seawall coping lip along Canal (x = -9.2) and Harbor (z = +17.8)
  infra.addBox('marbleTrim', 0.65, 0.28, 64.4, -9.25, 2.44, -14.0, 0, 0, 0, 2.6);
  infra.addBox('marbleTrim', 53.4, 0.28, 0.65, -35.5, 2.44, 17.75, 0, 0, 0, 2.6);

  // East Bank: x = +9..+62 (width 53), z = -46..+18 (depth 64), center (+35.5, z=-14)
  infra.addBox('cobble', 53.0, 0.36, 64.0, 35.5, 2.22, -14.0, 0, 0, 0, 3.2);
  infra.addBox('ashlarStone', 52.8, 3.6, 63.8, 35.5, 0.24, -14.0, 0, 0, 0, 3.4);

  // East Quay stone seawall coping lip along Canal (x = +9.2) and Harbor (z = +17.8)
  infra.addBox('marbleTrim', 0.65, 0.28, 64.4, 9.25, 2.44, -14.0, 0, 0, 0, 2.6);
  infra.addBox('marbleTrim', 53.4, 0.28, 0.65, 35.5, 2.44, 17.75, 0, 0, 0, 2.6);

  // Carved seawall buttress ribs & timber canal fenders
  for (let z = -42; z <= 15; z += 9.5) {
    infra.addBox('ashlarStone', 0.6, 3.9, 1.3, -9.05, 0.45, z, 0, 0, 0, 2.5);
    infra.addBox('ashlarStone', 0.6, 3.9, 1.3, 9.05, 0.45, z, 0, 0, 0, 2.5);
    infra.addBox('agedTimber', 0.22, 3.2, 0.26, -8.72, 0.7, z, 0, 0, 0, 2.0);
    infra.addBox('agedTimber', 0.22, 3.2, 0.26, 8.72, 0.7, z, 0, 0, 0, 2.0);
  }
  for (let x = -56; x <= -12; x += 8.5) {
    infra.addBox('ashlarStone', 1.3, 3.9, 0.6, x, 0.45, 18.0, 0, 0, 0, 2.5);
  }
  for (let x = 12; x <= 58; x += 8.5) {
    if (x >= 13 && x <= 27) continue; // Keep pier junction clean
    infra.addBox('ashlarStone', 1.3, 3.9, 0.6, x, 0.45, 18.0, 0, 0, 0, 2.5);
  }

  // --- East Timber Pier (x = +14..+26, z = +18..+42, deck top y = 2.0) ---
  // Note: Atlantis Harbor Ferry docks at x = +28, z = +34, so keep x > +26.2 completely clear!
  infra.addBox('plankedPier', 12.0, 0.3, 24.2, 20.0, 1.85, 30.1, 0, 0, 0, 2.6);
  // Side deck curbs
  infra.addBox('agedTimber', 0.35, 0.28, 24.4, 14.15, 2.08, 30.1, 0, 0, 0, 2.4);
  infra.addBox('agedTimber', 0.35, 0.28, 24.4, 25.85, 2.08, 30.1, 0, 0, 0, 2.4);
  infra.addBox('agedTimber', 12.2, 0.28, 0.35, 20.0, 2.08, 42.1, 0, 0, 0, 2.4);
  // Steps descending from East Quay (y = 2.4 at z = 18) onto East Pier (y = 2.0 at z = 19.2)
  infra.addBox('ashlarStone', 9.0, 0.24, 0.7, 20.0, 2.28, 18.25, 0, 0, 0, 2.4);
  infra.addBox('ashlarStone', 9.0, 0.22, 0.7, 20.0, 2.09, 18.9, 0, 0, 0, 2.4);

  // Heavy pier timber pilings + cross bracing extending into harbor floor (y = -2.2)
  for (let pz = 20.0; pz <= 41.5; pz += 4.2) {
    for (const px of [14.4, 18.2, 21.8, 25.6]) {
      infra.addCyl('agedTimber', 0.28, 0.32, 4.4, 8, px, 0.0, pz);
      if (px === 14.4 || px === 25.6) {
        // Rising mooring bollard piling heads above deck
        infra.addCyl('agedTimber', 0.26, 0.28, 0.82, 8, px, 2.38, pz);
        infra.addCyl('darkBronze', 0.29, 0.29, 0.1, 8, px, 2.78, pz);
      }
    }
    // Transverse tie beam beneath pier
    infra.addBox('agedTimber', 11.8, 0.32, 0.34, 20.0, 1.54, pz, 0, 0, 0, 2.4);
  }
  // Ferry boarding timber gangplank landing pad on East side of pier (at z = 34)
  infra.addBox('orichalcumGold', 0.22, 0.08, 5.2, 25.95, 2.05, 34.0, 0, 0, 0, 1.5);
  infra.addBox('agedTimber', 0.32, 1.15, 0.32, 25.65, 2.55, 31.2, 0, 0, 0, 1.5);
  infra.addBox('agedTimber', 0.32, 1.15, 0.32, 25.65, 2.55, 36.8, 0, 0, 0, 1.5);

  // --- Two Curved Arched Stone-Bronze Bridges spanning Grand Canal (z = +4 and z = -24) ---
  function buildArchedBridge(centerZ) {
    const segs = 22;
    const spanStart = -11.0;
    const spanEnd = 11.0;
    const dx = (spanEnd - spanStart) / segs;
    const bridgeW = 4.6;

    for (let i = 0; i < segs; i++) {
      const x0 = spanStart + i * dx;
      const x1 = x0 + dx;
      const xm = (x0 + x1) * 0.5;
      const y0 = bridgeDeckY(x0);
      const y1 = bridgeDeckY(x1);
      const ym = (y0 + y1) * 0.5;
      const slope = Math.atan2(y1 - y0, dx);
      const segLen = Math.hypot(dx, y1 - y0) + 0.06;

      // Cobblestone bridge deck (exact height match for citizens)
      infra.addBox('cobble', segLen, 0.32, bridgeW, xm, ym - 0.16, centerZ, 0, 0, slope, 2.2);
      // Stone arch rib under deck
      infra.addBox('ashlarStone', segLen, 0.42, bridgeW + 0.28, xm, ym - 0.48, centerZ, 0, 0, slope, 2.4);
      // Carved stone voussoir outer arch ring trim
      infra.addBox('marbleTrim', segLen, 0.22, 0.24, xm, ym - 0.56, centerZ + bridgeW * 0.5 + 0.12, 0, 0, slope, 2.0);
      infra.addBox('marbleTrim', segLen, 0.22, 0.24, xm, ym - 0.56, centerZ - bridgeW * 0.5 - 0.12, 0, 0, slope, 2.0);

      // Curved stone-and-bronze parapets along both sides
      for (const side of [-1, 1]) {
        const pz = centerZ + side * (bridgeW * 0.5 - 0.14);
        infra.addBox('ashlarStone', segLen, 0.34, 0.28, xm, ym + 0.17, pz, 0, 0, slope, 2.0);
        infra.addBox('darkBronze', segLen, 0.12, 0.18, xm, ym + 0.98, pz, 0, 0, slope, 1.5);
        // Baluster posts every second segment
        if (i % 2 === 0) {
          infra.addCyl('marbleTrim', 0.08, 0.1, 0.66, 6, xm, ym + 0.64, pz);
        }
      }
    }

    // Bridge quay abutments (kept strictly outside canal channel x = -9..+9)
    for (const sideX of [-10.4, 10.4]) {
      infra.addBox('ashlarStone', 2.4, 3.6, bridgeW + 1.0, sideX, 0.8, centerZ, 0, 0, 0, 2.6);
      // Corner stone newel piers at bridge entrances
      for (const sz of [-1, 1]) {
        const nz = centerZ + sz * (bridgeW * 0.5 + 0.15);
        infra.addBox('ashlarStone', 0.85, 1.35, 0.85, sideX, 3.05, nz, 0, 0, 0, 1.8);
        infra.addBox('orichalcumGold', 0.95, 0.18, 0.95, sideX, 3.78, nz, 0, 0, 0, 1.5);
      }
    }

    // Orichalcum keystone crest at the bridge crown (x = 0)
    const peakY = bridgeDeckY(0);
    for (const sz of [-1, 1]) {
      const kz = centerZ + sz * (bridgeW * 0.5 + 0.14);
      infra.addBox('orichalcumGold', 0.85, 0.85, 0.22, 0, peakY - 0.45, kz, 0, 0, Math.PI * 0.25, 1.2);
    }
  }

  buildArchedBridge(4.0);
  buildArchedBridge(-24.0);

  // --- Upper Terraced Hillside & Hanging Gardens (y = 7.4, x = -66..+66, z = -78..-46) ---
  // Back continuous terrace deck (z = -78..-57.5, width 132)
  infra.addBox('cobble', 132.0, 0.4, 21.0, 0, 7.2, -67.8, 0, 0, 0, 3.4);
  infra.addBox('ashlarStone', 132.0, 7.6, 20.6, 0, 3.2, -67.9, 0, 0, 0, 3.6);

  // West Upper Terrace wing (x = -66..-9, z = -58..-46)
  infra.addBox('cobble', 57.0, 0.4, 12.2, -37.5, 7.2, -52.0, 0, 0, 0, 3.2);
  infra.addBox('ashlarStone', 57.0, 6.2, 11.8, -37.5, 3.9, -52.1, 0, 0, 0, 3.6);

  // East Upper Terrace wing (x = +9..+66, z = -58..-46)
  infra.addBox('cobble', 57.0, 0.4, 12.2, 37.5, 7.2, -52.0, 0, 0, 0, 3.2);
  infra.addBox('ashlarStone', 57.0, 6.2, 11.8, 37.5, 3.9, -52.1, 0, 0, 0, 3.6);

  // Central vaulted overlook span bridging the Grand Canal head (x = -9..+9, z = -58..-48)
  // Leaves a tall vaulted canal arch (y = 0..5.2) underneath so water flows cleanly out of z = -58!
  infra.addBox('cobble', 18.6, 0.4, 10.2, 0, 7.2, -53.0, 0, 0, 0, 3.0);
  infra.addBox('ashlarStone', 18.6, 1.35, 10.0, 0, 6.32, -53.0, 0, 0, 0, 3.0);
  // Twin canal-head stone arch piers at x = ±8.2
  infra.addBox('ashlarStone', 2.2, 6.8, 10.4, -8.3, 2.5, -53.0, 0, 0, 0, 2.8);
  infra.addBox('ashlarStone', 2.2, 6.8, 10.4, 8.3, 2.5, -53.0, 0, 0, 0, 2.8);
  // Decorative golden arch ribs framing the canal grotto mouth at z = -47.9
  for (let a = 0; a < 9; a++) {
    const theta = (a / 8) * Math.PI;
    const ax = Math.cos(theta) * 6.8;
    const ay = 1.6 + Math.sin(theta) * 4.2;
    infra.addBox('marbleTrim', 1.6, 0.55, 0.65, ax, ay, -48.0, 0, 0, theta - Math.PI * 0.5, 2.0);
  }

  // Ornate Marble Balustrade lining the entire Upper Terrace front overlook edge (z = -46.2)
  // Leaving openings for West & East Grand Stairways (x = -22..-15 and x = +15..+22)
  const terraceBalustradeSpans = [
    [-64, -22.5, -46.3],
    [-14.5, -9.2, -46.3],
    [-9.2, 9.2, -48.1],
    [9.2, 14.5, -46.3],
    [22.5, 64, -46.3],
  ];
  for (const [xStart, xEnd, bz] of terraceBalustradeSpans) {
    const len = xEnd - xStart;
    const cx = (xStart + xEnd) * 0.5;
    infra.addBox('marbleTrim', len, 0.24, 0.42, cx, 7.52, bz, 0, 0, 0, 2.4);
    infra.addBox('marbleTrim', len, 0.16, 0.44, cx, 8.36, bz, 0, 0, 0, 2.4);
    for (let px = xStart + 0.6; px <= xEnd - 0.5; px += 1.6) {
      infra.addCyl('marbleTrim', 0.08, 0.1, 0.68, 6, px, 7.96, bz);
    }
  }

  // Carved stone retaining wall pilasters along z = -46.1 (giving depth to the hillside terrace wall)
  for (let rx = -62; rx <= 62; rx += 7.5) {
    if ((rx > -23 && rx < -14) || (rx > 14 && rx < 23) || Math.abs(rx) < 9.8) continue;
    infra.addBox('ashlarStone', 1.2, 5.2, 0.85, rx, 4.9, -46.1, 0, 0, 0, 2.4);
    infra.addBox('marbleTrim', 1.45, 0.28, 1.0, rx, 7.35, -46.1, 0, 0, 0, 2.0);
  }

  // --- West & East Grand Stone Stairways (y = 2.4 at z = -39.5 up to y = 7.4 at z = -46.5) ---
  function buildGrandStairway(centerX) {
    const steps = 16;
    const width = 6.2;
    const zStart = -39.2;
    const zEnd = -46.6;
    const dz = (zEnd - zStart) / steps;
    const dy = (7.4 - 2.4) / steps;

    for (let i = 0; i < steps; i++) {
      const yTop = 2.4 + (i + 1) * dy;
      const sz = zStart + (i + 0.5) * dz;
      const h = yTop - 2.2;
      infra.addBox('ashlarStone', width, h, Math.abs(dz) + 0.08, centerX, 2.2 + h * 0.5, sz, 0, 0, 0, 2.4);
      infra.addBox('marbleTrim', width + 0.12, 0.08, 0.18, centerX, yTop - 0.02, sz + Math.abs(dz) * 0.45, 0, 0, 0, 2.0);
    }
    // Sloped flanking stair cheek walls & handrails
    const slopeAng = Math.atan2(5.0, Math.abs(zEnd - zStart));
    const railLen = Math.hypot(5.0, Math.abs(zEnd - zStart));
    for (const side of [-1, 1]) {
      const wx = centerX + side * (width * 0.5 + 0.35);
      infra.addBox('ashlarStone', 0.68, 1.1, railLen, wx, 5.15, (zStart + zEnd) * 0.5, slopeAng, 0, 0, 2.2);
      infra.addBox('marbleTrim', 0.78, 0.16, railLen + 0.2, wx, 5.76, (zStart + zEnd) * 0.5, slopeAng, 0, 0, 2.2);
      // Lower & upper newel posts
      infra.addBox('ashlarStone', 0.9, 1.65, 0.9, wx, 3.2, zStart + 0.3, 0, 0, 0, 1.8);
      infra.addBox('orichalcumGold', 1.0, 0.18, 1.0, wx, 4.08, zStart + 0.3, 0, 0, 0, 1.4);
      infra.addBox('ashlarStone', 0.9, 1.45, 0.9, wx, 8.1, zEnd - 0.2, 0, 0, 0, 1.8);
    }
  }

  buildGrandStairway(-18.5);
  buildGrandStairway(18.5);

  // --- Carved Cliff Wall at z = -76 with 3 Recessed Waterfall Niches (x = -28, 0, +28) ---
  // Back solid cliff mass behind niches (z = -84..-79.2, y = 7.0..21.5)
  infra.addBox('cliffRock', 140.0, 15.5, 5.2, 0, 14.5, -81.8, 0, 0, 0, 5.0);
  // Top aqueduct crown ridge running full length above waterfalls (y = 18.6..21.2, z = -79.2..-75.6)
  infra.addBox('ashlarStone', 136.0, 2.6, 3.8, 0, 19.9, -77.5, 0, 0, 0, 3.8);
  infra.addBox('marbleTrim', 136.5, 0.45, 4.2, 0, 21.35, -77.5, 0, 0, 0, 3.2);

  // Front cliff piers BETWEEN the 3 waterfall niches (leaving 8.4m wide recessed niches at x = -28, 0, +28)
  const cliffWallSegments = [
    [-68, -32.2],
    [-23.8, -4.2],
    [4.2, 23.8],
    [32.2, 68],
  ];
  for (const [cx0, cx1] of cliffWallSegments) {
    const w = cx1 - cx0;
    const mid = (cx0 + cx1) * 0.5;
    infra.addBox('cliffRock', w, 12.2, 3.6, mid, 13.0, -77.6, 0, 0, 0, 4.6);
    // Carved Atlantean relief pilasters along the cliff face
    for (let px = cx0 + 2.5; px <= cx1 - 2.0; px += 7.0) {
      infra.addBox('ashlarStone', 1.4, 11.4, 0.9, px, 13.1, -75.6, 0, 0, 0, 2.8);
    }
  }

  // Ornate Aqueduct Arch Framing & Splash Basins for all 3 Waterfall Niches (x = -28, 0, +28)
  for (const wx of [-28, 0, 28]) {
    // Flanking carved stone aqueduct columns
    infra.addBox('ashlarStone', 1.5, 11.6, 2.8, wx - 4.3, 13.0, -76.8, 0, 0, 0, 2.6);
    infra.addBox('ashlarStone', 1.5, 11.6, 2.8, wx + 4.3, 13.0, -76.8, 0, 0, 0, 2.6);
    // Aqueduct spout lip at y = 18.0 (atmosphere waterfall plunges from y = 18.0 at z = -75!)
    infra.addBox('marbleTrim', 5.8, 0.65, 2.2, wx, 17.9, -76.1, 0, 0, 0, 2.2);
    infra.addBox('orichalcumGold', 6.2, 0.25, 0.35, wx, 18.35, -75.1, 0, 0, 0, 1.8);
    // Semicircular aqueduct arch crown
    for (let s = 0; s < 7; s++) {
      const ang = (s / 6) * Math.PI;
      const ax = wx + Math.cos(ang) * 3.8;
      const ay = 16.5 + Math.sin(ang) * 2.2;
      infra.addBox('marbleTrim', 1.35, 0.55, 1.2, ax, ay, -75.6, 0, 0, ang - Math.PI * 0.5, 2.0);
    }
    // Carved octagonal splash pool rim at y = 7.4..8.15 right below the waterfall
    infra.addBox('ashlarStone', 9.2, 0.75, 0.65, wx, 7.75, -70.8, 0, 0, 0, 2.2);
    infra.addBox('ashlarStone', 0.65, 0.75, 5.4, wx - 4.3, 7.75, -73.4, 0, 0, 0, 2.2);
    infra.addBox('ashlarStone', 0.65, 0.75, 5.4, wx + 4.3, 7.75, -73.4, 0, 0, 0, 2.2);
    infra.addBox('marbleTrim', 9.5, 0.18, 0.82, wx, 8.2, -70.8, 0, 0, 0, 2.0);
  }

  // --- Sculpted Stepped Coastal Hills & Flanking Cliff Wings (z = -78..-118) ---
  // Anchors the harbor district organically inside a natural Atlantean coastal bay!
  const hillBackTerraces = [
    // [x, y, z, rx, ry, rz, matKey] — broad stepped limestone ridges & lush coastal hill domes
    [-76, 11.5, -88, 22, 13.5, 16, 'cliffRock'],
    [-46, 15.5, -94, 24, 18.5, 18, 'cliffRock'],
    [-12, 18.0, -98, 28, 22.0, 20, 'cliffRock'],
    [24, 16.5, -96, 26, 20.0, 19, 'cliffRock'],
    [58, 14.0, -90, 24, 16.5, 17, 'cliffRock'],
    [84, 9.5, -84, 19, 11.5, 16, 'cliffRock'],
    // Deeper far ridge peaks (z = -104..-118) framing the bay skyline
    [-58, 19.0, -108, 26, 22.5, 18, 'cliffRock'],
    [-18, 22.0, -112, 30, 26.0, 20, 'cliffRock'],
    [26, 20.5, -110, 28, 24.0, 19, 'cliffRock'],
    [68, 16.0, -104, 24, 19.0, 18, 'cliffRock'],
  ];
  for (const [hx, hy, hz, sx, sy, sz, mk] of hillBackTerraces) {
    infra.addSphere(mk, 1.0, 9, 6, hx, hy, hz, sx, sy, sz);
    // Green Mediterranean terraced hillside foliage crown capping each limestone hill
    upperZone.addSphere('foliage', 1.0, 8, 5, hx, hy + sy * 0.62, hz - 1.5, sx * 0.88, sy * 0.42, sz * 0.84);
  }

  // Stepped stone hillside retaining terraces along the northern headland crest (z = -84..-96)
  infra.addBox('cliffRock', 156.0, 16.0, 18.0, 0, 8.2, -91.0, 0, 0, 0, 6.0);
  infra.addBox('ashlarStone', 124.0, 2.2, 6.0, 0, 22.2, -84.5, 0, 0, 0, 4.0);
  infra.addBox('foliage', 122.0, 1.4, 5.4, 0, 23.6, -84.5, 0, 0, 0, 3.2);

  // Flanking East Coastal Bluff Wing curving down to the bay (x = +64..+98, z = -78..-12)
  // Stays strictly east of East Quay (x <= +62) and well clear of the Ferry lane!
  const eastFlankCrags = [
    [76, 8.5, -66, 15, 11.0, 16],
    [82, 5.8, -48, 14, 8.5, 15],
    [77, 4.2, -30, 12, 6.4, 13],
    [73, 2.2, -14, 10, 4.2, 11],
    [69, 0.8, 2, 7.5, 2.4, 8.5],
  ];
  for (const [cx, cy, cz, sx, sy, sz] of eastFlankCrags) {
    infra.addSphere('cliffRock', 1.0, 8, 5, cx, cy, cz, sx, sy, sz);
    if (sy > 5.0) {
      upperZone.addSphere('foliage', 1.0, 7, 5, cx + 1.0, cy + sy * 0.64, cz, sx * 0.8, sy * 0.36, sz * 0.8);
    }
  }

  // Flanking Northwest Coastal Bluff Wing (x = -100..-64, z = -78..-24)
  // Stays strictly north of West Sea-Gate Causeway (z = -15..-5) and clear of Lighthouse!
  const westFlankCrags = [
    [-77, 9.2, -66, 15, 12.0, 16],
    [-82, 6.4, -48, 14, 9.0, 15],
    [-78, 3.8, -32, 11, 6.0, 11],
    [-72, 1.4, -22, 8.0, 3.2, 7.0],
  ];
  for (const [cx, cy, cz, sx, sy, sz] of westFlankCrags) {
    infra.addSphere('cliffRock', 1.0, 8, 5, cx, cy, cz, sx, sy, sz);
    if (sy > 5.0) {
      upperZone.addSphere('foliage', 1.0, 7, 5, cx - 1.0, cy + sy * 0.64, cz, sx * 0.8, sy * 0.36, sz * 0.8);
    }
  }

  // Hillside Cypress & Flowering Mediterranean Groves crowning the aqueduct ridge & coastal bluffs
  const ridgeGroves = [
    [-54, 21.8, -83.5, 1.35], [-42, 22.0, -85.0, 1.25], [-18, 22.2, -84.0, 1.4],
    [-8, 22.0, -85.5, 1.2], [10, 22.2, -84.0, 1.35], [20, 22.0, -85.5, 1.25],
    [40, 22.0, -84.5, 1.3], [54, 21.8, -83.5, 1.4],
    [-72, 16.5, -66.0, 1.3], [-75, 12.0, -48.0, 1.15],
    [72, 15.5, -66.0, 1.3], [76, 11.2, -48.0, 1.15], [72, 8.2, -30.0, 1.05],
  ];
  for (const [gx, gy, gz, sc] of ridgeGroves) {
    upperZone.addCyl('agedTimber', 0.22 * sc, 0.3 * sc, 1.6 * sc, 6, gx, gy + 0.8 * sc, gz);
    upperZone.addCone('foliage', 1.15 * sc, 4.6 * sc, 7, gx, gy + 3.4 * sc, gz);
    upperZone.addCone('foliage', 0.85 * sc, 3.6 * sc, 7, gx, gy + 5.6 * sc, gz);
  }

  // =========================================================================
  // 2. MONUMENTAL LANDMARKS: WEST SEA-GATE ARCH & HARBOR LIGHTHOUSE SPIRE
  // =========================================================================

  // --- West Atlantis Sea-Gate Causeway Arch at (x = -58, y = 2.4, z = -10) facing East/West ---
  const gateX = -58.0;
  const gateZ = -10.0;

  // Causeway extension west toward 01 ATLANTIS (x = -76..-62, z = -15..-5)
  infra.addBox('cobble', 14.5, 0.36, 10.4, -69.0, 2.22, gateZ, 0, 0, 0, 3.0);
  infra.addBox('ashlarStone', 14.2, 3.6, 10.0, -69.0, 0.24, gateZ, 0, 0, 0, 3.4);
  infra.addBox('marbleTrim', 14.4, 0.75, 0.45, -69.0, 2.75, gateZ - 4.9, 0, 0, 0, 2.4);
  infra.addBox('marbleTrim', 14.4, 0.75, 0.45, -69.0, 2.75, gateZ + 4.9, 0, 0, 0, 2.4);

  // Twin monumental stone pylons flanking the Sea-Gate portal
  for (const sz of [-1, 1]) {
    const pz = gateZ + sz * 5.2;
    infra.addBox('ashlarStone', 4.6, 1.4, 3.6, gateX, 3.05, pz, 0, 0, 0, 2.6);
    infra.addBox('ashlarStone', 3.8, 11.4, 2.9, gateX, 9.4, pz, 0, 0, 0, 2.8);
    infra.addBox('marbleTrim', 4.2, 0.45, 3.3, gateX, 15.2, pz, 0, 0, 0, 2.2);
    infra.addBox('orichalcumGold', 3.2, 0.32, 2.4, gateX, 15.58, pz, 0, 0, 0, 1.8);
    // Bronze-and-gold Atlantean obelisk finials crowning the pylons
    infra.addCone('orichalcumGold', 0.75, 2.2, 4, gateX, 16.8, pz, 0, Math.PI * 0.25, 0);
    // Recessed bronze vertical inlay strips facing East & West
    infra.addBox('darkBronze', 4.02, 8.2, 0.55, gateX, 9.2, pz, 0, 0, 0, 2.0);
    infra.addBox('orichalcumGold', 4.1, 0.26, 2.2, gateX, 6.4, pz, 0, 0, 0, 1.6);
    infra.addBox('orichalcumGold', 4.1, 0.26, 2.2, gateX, 12.0, pz, 0, 0, 0, 1.6);
  }
  // Grand spanning arch entablature & stepped Atlantean pediment above iris
  infra.addBox('ashlarStone', 3.9, 2.8, 13.6, gateX, 13.7, gateZ, 0, 0, 0, 2.8);
  infra.addBox('marbleTrim', 4.4, 0.52, 14.4, gateX, 15.32, gateZ, 0, 0, 0, 2.4);
  infra.addBox('orichalcumGold', 4.2, 0.35, 11.2, gateX, 12.22, gateZ, 0, 0, 0, 2.0);
  // Central stepped crest pediment
  infra.addBox('ashlarStone', 3.0, 1.4, 6.2, gateX, 16.2, gateZ, 0, 0, 0, 2.2);
  infra.addBox('orichalcumGold', 1.6, 1.6, 1.6, gateX, 17.6, gateZ, Math.PI * 0.25, 0, 0, 1.4);

  // Rotating Orichalcum Iris Ring ('Pivot_SeaGate_Iris') facing East/West
  const seaGateIrisGroup = new THREE.Group();
  seaGateIrisGroup.name = 'Pivot_SeaGate_Iris';
  seaGateIrisGroup.position.set(gateX, 8.2, gateZ);

  const irisGoldParts = [];
  const irisBronzeParts = [];
  const tmpM = new THREE.Matrix4();

  // Outer torus ring oriented in YZ plane (normal along X axis!)
  const outerRing = new THREE.TorusGeometry(3.85, 0.28, 10, 32);
  outerRing.rotateY(Math.PI * 0.5);
  irisGoldParts.push(outerRing);

  const innerRing = new THREE.TorusGeometry(3.15, 0.16, 8, 28);
  innerRing.rotateY(Math.PI * 0.5);
  irisBronzeParts.push(innerRing);

  // 12 overlapping sculpted Atlantean iris blades + compass studs
  for (let b = 0; b < 12; b++) {
    const ang = (b / 12) * Math.PI * 2;
    const blade = createTiledBox(THREE, 0.16, 1.35, 0.72, 1.2);
    tmpM.makeRotationX(ang + 0.42);
    const ry = Math.sin(ang) * 3.35;
    const rz = Math.cos(ang) * 3.35;
    blade.applyMatrix4(tmpM);
    blade.translate(b % 2 === 0 ? 0.08 : -0.08, ry, rz);
    irisGoldParts.push(blade);

    const stud = new THREE.CylinderGeometry(0.14, 0.14, 0.44, 8);
    stud.rotateZ(Math.PI * 0.5);
    stud.translate(0, Math.sin(ang) * 3.85, Math.cos(ang) * 3.85);
    irisBronzeParts.push(stud);
  }

  const irisGoldGeom = mergeGeometries(THREE, irisGoldParts);
  const irisBronzeGeom = mergeGeometries(THREE, irisBronzeParts);
  if (irisGoldGeom) {
    const m = new THREE.Mesh(irisGoldGeom, mats.orichalcumGold);
    m.name = 'SeaGate_Iris_Gold';
    seaGateIrisGroup.add(m);
  }
  if (irisBronzeGeom) {
    const m = new THREE.Mesh(irisBronzeGeom, mats.darkBronze);
    m.name = 'SeaGate_Iris_Bronze';
    seaGateIrisGroup.add(m);
  }
  rootGroup.add(seaGateIrisGroup);

  // --- Harbor Lighthouse Spire on Rocky Headland at (x = -52, y = 2.4, z = +28) ---
  const lhX = -52.0;
  const lhZ = 28.0;

  // Sculpted rocky headland & stepped circular stone sea-bastion
  infra.addCyl('cliffRock', 8.6, 11.4, 4.6, 10, lhX, 0.1, lhZ);
  infra.addCyl('ashlarStone', 7.4, 8.2, 1.2, 10, lhX, 2.0, lhZ);
  infra.addCyl('cobble', 7.2, 7.2, 0.24, 10, lhX, 2.52, lhZ);
  // Natural coastal boulders ringing the headland waterline
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const dist = 8.4 + (i % 3) * 1.1;
    infra.addSphere('cliffRock', 1.8 + (i % 2) * 0.7, 7, 5, lhX + Math.cos(a) * dist, 0.25, lhZ + Math.sin(a) * dist, 1.3, 0.75, 1.1);
  }
  // Stone causeway connecting West Quay (z = +18) to the Lighthouse Headland (z = +24)
  infra.addBox('cobble', 5.2, 0.36, 9.0, lhX, 2.24, 20.8, 0, 0, 0, 2.6);
  infra.addBox('ashlarStone', 5.0, 3.6, 8.8, lhX, 0.28, 20.8, 0, 0, 0, 2.8);
  infra.addBox('marbleTrim', 0.42, 0.75, 7.6, lhX - 2.35, 2.75, 20.6, 0, 0, 0, 2.0);
  infra.addBox('marbleTrim', 0.42, 0.75, 7.6, lhX + 2.35, 2.75, 20.6, 0, 0, 0, 2.0);

  // 24m Tall Octagonal Masonry Lighthouse Tower (y = 2.4 to y = 26.4+, finial 29.8)
  infra.addCyl('ashlarStone', 3.9, 4.4, 2.6, 8, lhX, 3.7, lhZ); // heavy plinth base
  infra.addCyl('ashlarStone', 2.45, 3.75, 17.2, 8, lhX, 13.6, lhZ); // tapered octagonal shaft
  // Decorative sandstone & bronze horizontal masonry belt rings
  for (const [ry, rr] of [
    [5.0, 4.05],
    [10.2, 3.48],
    [15.6, 3.04],
    [20.8, 2.62],
  ]) {
    infra.addCyl('marbleTrim', rr, rr + 0.08, 0.42, 8, lhX, ry, lhZ);
    infra.addCyl('darkBronze', rr + 0.04, rr + 0.04, 0.12, 8, lhX, ry + 0.24, lhZ);
  }
  // Keeper's arched oak door at base facing East/South-East toward harbor
  infra.addBox('marbleTrim', 1.75, 2.65, 0.6, lhX + 3.85, 3.8, lhZ, 0, Math.PI * 0.5, 0, 1.8);
  infra.addBox('warmWoodDoor', 1.25, 2.35, 0.25, lhX + 4.05, 3.65, lhZ, 0, Math.PI * 0.5, 0, 1.5);

  // Corbeled octagonal watch gallery deck at y = 22.15
  infra.addCyl('ashlarStone', 3.45, 2.55, 0.85, 8, lhX, 21.95, lhZ);
  infra.addCyl('marbleTrim', 3.58, 3.45, 0.28, 8, lhX, 22.5, lhZ);
  // Gallery bronze safety railing & posts
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const a1 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
    const r = 3.22;
    const px = lhX + Math.cos(a0) * r;
    const pz = lhZ + Math.sin(a0) * r;
    infra.addCyl('darkBronze', 0.06, 0.07, 1.05, 6, px, 23.1, pz);
    const mx = lhX + (Math.cos(a0) + Math.cos(a1)) * 0.5 * r;
    const mz = lhZ + (Math.sin(a0) + Math.sin(a1)) * 0.5 * r;
    const segLen = Math.hypot(Math.cos(a1) - Math.cos(a0), Math.sin(a1) - Math.sin(a0)) * r;
    const segYaw = -Math.atan2(Math.sin(a1) - Math.sin(a0), Math.cos(a1) - Math.cos(a0));
    infra.addBox('darkBronze', segLen, 0.09, 0.09, mx, 23.58, mz, 0, segYaw, 0, 1.0);
    infra.addBox('darkBronze', segLen, 0.06, 0.06, mx, 23.08, mz, 0, segYaw, 0, 1.0);
  }

  // Glass Lantern Room (y = 22.6..26.2, centered around y = 24.5 for atmosphere's beam!)
  infra.addCyl('darkBronze', 2.25, 2.35, 0.65, 8, lhX, 22.92, lhZ); // low lantern parapet
  infra.addCyl('beaconGlass', 2.1, 2.1, 3.0, 8, lhX, 24.65, lhZ); // translucent octagonal glass cage
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    infra.addCyl('darkBronze', 0.09, 0.09, 3.15, 6, lhX + Math.cos(a) * 2.16, 24.68, lhZ + Math.sin(a) * 2.16);
  }
  // Verdigris Copper Dome Cupola & Orichalcum Spire Finial
  infra.addCyl('darkBronze', 2.45, 2.25, 0.35, 8, lhX, 26.25, lhZ);
  infra.addSphere('copperDome', 2.22, 10, 7, lhX, 26.35, lhZ, 1.0, 0.92, 1.0);
  infra.addCyl('orichalcumGold', 0.32, 0.55, 0.5, 8, lhX, 28.35, lhZ);
  infra.addCone('orichalcumGold', 0.18, 1.6, 8, lhX, 29.35, lhZ);

  // Lighthouse tower slit windows registered in windowEntries so tower glows softly at night
  const lhWinGeoms = [];
  for (const [wy, ang] of [
    [7.8, 0.4],
    [12.8, 1.2],
    [17.8, -0.35],
    [12.8, -2.0],
  ]) {
    const r = 3.55 - (wy - 5.0) * 0.065;
    const wg = new THREE.BoxGeometry(0.55, 1.35, 0.14);
    wg.rotateY(-ang + Math.PI * 0.5);
    wg.translate(lhX + Math.cos(ang) * r, wy, lhZ + Math.sin(ang) * r);
    lhWinGeoms.push(wg);
  }
  const lhWinMat = mats.windowDayGlass.clone();
  const lhWinMesh = new THREE.Mesh(mergeGeometries(THREE, lhWinGeoms), lhWinMat);
  lhWinMesh.name = 'Windows_HarborLighthouse';
  rootGroup.add(lhWinMesh);
  windowEntries.push({
    mesh: lhWinMesh,
    material: lhWinMat,
    triggerThreshold: 0.06,
    warmColorHex: 0xffd27a,
  });

  // Rotating Lighthouse Beacon Housing ('Pivot_Lighthouse_Beacon') at (-52, 24.5, +28)
  const beaconGroup = new THREE.Group();
  beaconGroup.name = 'Pivot_Lighthouse_Beacon';
  beaconGroup.position.set(lhX, 24.5, lhZ);

  const beaconLampMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: new THREE.Color(0xffcf6e),
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.1,
  });
  const lampCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 1), beaconLampMat);
  lampCore.name = 'Lighthouse_Beacon_Core';
  beaconGroup.add(lampCore);

  const lensRingParts = [];
  const lensA = new THREE.TorusGeometry(0.95, 0.12, 8, 20);
  lensA.translate(0, 0, 0.72);
  lensRingParts.push(lensA);
  const lensB = new THREE.TorusGeometry(0.95, 0.12, 8, 20);
  lensB.translate(0, 0, -0.72);
  lensRingParts.push(lensB);
  const frameRing = new THREE.TorusGeometry(1.1, 0.08, 8, 20);
  frameRing.rotateX(Math.PI * 0.5);
  lensRingParts.push(frameRing);
  const beaconFrameMesh = new THREE.Mesh(mergeGeometries(THREE, lensRingParts), mats.orichalcumGold);
  beaconFrameMesh.name = 'Lighthouse_Beacon_Fresnel';
  beaconGroup.add(beaconFrameMesh);
  rootGroup.add(beaconGroup);

  // =========================================================================
  // 3. PROCEDURAL CRAFTED BUILDING BUILDER (MULTI-STORY, ZERO FLAT BOXES)
  // =========================================================================

  /**
   * Builds a rich, lived-in multi-story Atlantean waterfront building with:
   * - Carved ashlar stone plinth foundation
   * - Articulated ground floor + jettied upper stories with stringcourses & corner quoins/timbers
   * - True pitched gable OR Mediterranean hipped roof with deep eaves + dormers
   * - Recessed mullioned windows (1 merged mesh + 1 cloned material per house for progressive ignition!)
   * - Flanking shutters, sills, overhanging balconies with overflowing flower boxes
   * - Striped fabric shop awnings, arched timber doorways with stone steps
   * - Masonry chimneys registered into chimneyEntries
   */
  function addCraftedBuilding(zoneBatch, spec) {
    const {
      id,
      name,
      category,
      districtZone,
      x,
      baseY,
      z,
      w,
      d,
      floors,
      yaw = 0,
      groundMat = 'ashlarStone',
      upperMat = 'warmPlaster',
      roofMat = 'terracottaRoof',
      roofStyle = 'gable', // 'gable' | 'hipped' | 'guildhall' | 'conservatory'
      awningMat = null,
      shutterMat = 'agedTimber',
      flowerMat = 'flowerWarm',
      hasBalcony = true,
      hasChimney = false,
      hasDormer = false,
      hasTimberFraming = true,
      isTavern = false,
      hasAstrolabe = false,
      hasBellCupola = false,
      triggerThreshold = 0.5,
      warmColorHex = 0xffb85c,
    } = spec;

    buildingsMeta.push({
      id,
      name,
      category,
      districtZone,
      floors,
      pos: { x, y: baseY, z },
    });

    // Helper: convert building-local coordinates (lx, ly, lz) + local rotation to world transform
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const toWorld = (lx, ly, lz) => [
      x + lx * cosY + lz * sinY,
      baseY + ly,
      z - lx * sinY + lz * cosY,
    ];

    const bBox = (matKey, bw, bh, bd, lx, ly, lz, rx = 0, ry = 0, rz = 0, tile = 2.4) => {
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      zoneBatch.addBox(matKey, bw, bh, bd, wx, wy, wz, rx, yaw + ry, rz, tile);
    };
    const bCyl = (matKey, rt, rb, bh, segs, lx, ly, lz, rx = 0, ry = 0, rz = 0) => {
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      zoneBatch.addCyl(matKey, rt, rb, bh, segs, wx, wy, wz, rx, yaw + ry, rz);
    };
    const bCone = (matKey, r, bh, segs, lx, ly, lz) => {
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      zoneBatch.addCone(matKey, r, bh, segs, wx, wy, wz, 0, yaw, 0);
    };
    const bSphere = (matKey, r, ws, hs, lx, ly, lz, sx = 1, sy = 1, sz = 1) => {
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      zoneBatch.addSphere(matKey, r, ws, hs, wx, wy, wz, sx, sy, sz);
    };
    const bGeom = (matKey, geom, lx, ly, lz, rx = 0, ry = 0, rz = 0) => {
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      zoneBatch.addGeom(matKey, geom, wx, wy, wz, rx, yaw + ry, rz);
    };

    const houseWinGeoms = [];
    const addWindowPane = (ww, wh, lx, ly, lz, localYaw) => {
      const g = new THREE.BoxGeometry(ww, wh, 0.06);
      g.rotateY(yaw + localYaw);
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      g.translate(wx, wy, wz);
      houseWinGeoms.push(g);
    };

    // --- A. Carved Stone Plinth Foundation (sinks 0.1m below baseY to eliminate float/Z-fight) ---
    const plinthH = 0.72;
    bBox('ashlarStone', w + 0.36, plinthH + 0.12, d + 0.36, 0, (plinthH - 0.12) * 0.5, 0, 0, 0, 0, 2.4);
    bBox('marbleTrim', w + 0.44, 0.14, d + 0.44, 0, plinthH + 0.02, 0, 0, 0, 0, 2.2);

    // --- B. Ground Floor & Upper Stories ---
    const groundH = roofStyle === 'guildhall' ? 3.8 : 3.15;
    const upperFloorH = roofStyle === 'guildhall' ? 3.2 : 2.85;
    const gCenterY = plinthH + groundH * 0.5;

    // Ground floor masonry/plaster core
    bBox(groundMat, w, groundH, d, 0, gCenterY, 0, 0, 0, 0, 2.6);

    // Corner carved stone quoins on ground floor
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        bBox('marbleTrim', 0.34, groundH + 0.06, 0.34, sx * (w * 0.5 - 0.08), gCenterY, sz * (d * 0.5 - 0.08), 0, 0, 0, 1.8);
      }
    }

    // Stringcourse / Timber Jetty Ledge between ground & upper floors
    const jetty = hasTimberFraming && roofStyle !== 'guildhall' ? 0.22 : 0.0;
    const upperW = w + jetty * 2;
    const upperD = d + jetty * 2;
    const yGroundTop = plinthH + groundH;
    bBox(hasTimberFraming ? 'agedTimber' : 'marbleTrim', upperW + 0.2, 0.24, upperD + 0.2, 0, yGroundTop + 0.08, 0, 0, 0, 0, 2.4);

    // Timber jetty corbel brackets under overhang
    if (jetty > 0.05) {
      const corbelCount = Math.max(3, Math.floor(w / 2.2));
      for (let c = 0; c < corbelCount; c++) {
        const cx = -w * 0.42 + (c / (corbelCount - 1)) * (w * 0.84);
        bBox('agedTimber', 0.22, 0.42, 0.36, cx, yGroundTop - 0.16, d * 0.5 + 0.08, 0.32, 0, 0, 1.4);
        bBox('agedTimber', 0.22, 0.42, 0.36, cx, yGroundTop - 0.16, -d * 0.5 - 0.08, -0.32, 0, 0, 1.4);
      }
    }

    // Upper floors stack
    const upperStories = Math.max(1, floors - 1);
    const upperTotalH = upperStories * upperFloorH;
    const yUpperStart = yGroundTop + 0.18;
    const yRoofBase = yUpperStart + upperTotalH;

    bBox(upperMat, upperW, upperTotalH, upperD, 0, yUpperStart + upperTotalH * 0.5, 0, 0, 0, 0, 2.8);

    // Horizontal story belt trims & half-timber vertical corner/bay posts
    for (let f = 1; f < upperStories; f++) {
      const fy = yUpperStart + f * upperFloorH;
      bBox(hasTimberFraming ? 'agedTimber' : 'marbleTrim', upperW + 0.16, 0.18, upperD + 0.16, 0, fy, 0, 0, 0, 0, 2.2);
    }
    // Eaves cornice molding right under roofline
    bBox('marbleTrim', upperW + 0.36, 0.26, upperD + 0.36, 0, yRoofBase - 0.06, 0, 0, 0, 0, 2.4);

    if (hasTimberFraming) {
      // Vertical corner posts & intermediate bay posts on front/back
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          bBox('agedTimber', 0.24, upperTotalH, 0.24, sx * (upperW * 0.5 - 0.05), yUpperStart + upperTotalH * 0.5, sz * (upperD * 0.5 - 0.05), 0, 0, 0, 2.0);
        }
      }
      // Subtle diagonal corner timber braces on top story
      const topMidY = yRoofBase - upperFloorH * 0.5;
      for (const sz of [-1, 1]) {
        const tz = sz * (upperD * 0.5 + 0.03);
        bBox('agedTimber', 0.15, 1.35, 0.1, -upperW * 0.5 + 0.65, topMidY, tz, 0, 0, -0.58, 1.4);
        bBox('agedTimber', 0.15, 1.35, 0.1, upperW * 0.5 - 0.65, topMidY, tz, 0, 0, 0.58, 1.4);
      }
    }

    // --- C. Arched Doorway & Stone Entrance Steps (on Front +Z face) ---
    const doorW = roofStyle === 'guildhall' ? 2.4 : 1.35;
    const doorH = roofStyle === 'guildhall' ? 2.85 : 2.25;
    const doorX = roofStyle === 'guildhall' ? 0 : (w > 8.5 ? -w * 0.22 : 0);
    const frontZ = d * 0.5;

    bBox('marbleTrim', doorW + 0.42, doorH + 0.28, 0.26, doorX, plinthH + doorH * 0.5 + 0.05, frontZ + 0.05, 0, 0, 0, 1.8);
    bBox('warmWoodDoor', doorW, doorH, 0.14, doorX, plinthH + doorH * 0.5, frontZ + 0.12, 0, 0, 0, 1.6);
    bBox('orichalcumGold', doorW + 0.55, 0.16, 0.34, doorX, plinthH + doorH + 0.22, frontZ + 0.1, 0, 0, 0, 1.5);
    // Stone entry steps descending from doorway plinth to cobblestone quay
    bBox('ashlarStone', doorW + 0.8, 0.42, 0.65, doorX, 0.24, frontZ + 0.45, 0, 0, 0, 2.0);
    bBox('ashlarStone', doorW + 1.15, 0.22, 0.45, doorX, 0.11, frontZ + 0.92, 0, 0, 0, 2.0);

    // --- D. Harbor Guildhall Special Colonnade & Verdigris Copper Dome Cupola ---
    if (roofStyle === 'guildhall') {
      // Grand 5-bay marble colonnade portico projecting +2.2m forward along +Z
      const portZ = frontZ + 2.05;
      bBox('ashlarStone', w + 0.6, plinthH + 0.1, 2.5, 0, plinthH * 0.5, frontZ + 1.25, 0, 0, 0, 2.4);
      bBox('marbleTrim', w + 0.7, 0.38, 2.6, 0, yGroundTop + 0.15, frontZ + 1.25, 0, 0, 0, 2.4);
      const colCount = 6;
      for (let i = 0; i < colCount; i++) {
        const cx = -w * 0.46 + (i / (colCount - 1)) * (w * 0.92);
        bCyl('marbleTrim', 0.26, 0.32, groundH - 0.15, 10, cx, gCenterY, portZ);
        bBox('marbleTrim', 0.78, 0.24, 0.78, cx, plinthH + 0.14, portZ, 0, 0, 0, 1.4);
        bBox('orichalcumGold', 0.72, 0.2, 0.72, cx, yGroundTop - 0.08, portZ, 0, 0, 0, 1.2);
      }
      // Second-floor grand balcony balustrade on top of the portico!
      bBox('marbleTrim', w + 0.4, 0.18, 0.28, 0, yGroundTop + 1.2, portZ + 0.1, 0, 0, 0, 2.0);
      for (let bx = -w * 0.48; bx <= w * 0.48; bx += 0.95) {
        bCyl('orichalcumGold', 0.05, 0.06, 0.82, 6, bx, yGroundTop + 0.72, portZ + 0.1);
      }
      // Grand entrance stairs spanning center of portico
      bBox('marbleTrim', 4.6, 0.45, 0.85, 0, 0.24, portZ + 0.68, 0, 0, 0, 2.2);
      bBox('marbleTrim', 5.2, 0.22, 0.65, 0, 0.11, portZ + 1.35, 0, 0, 0, 2.2);
    }

    // --- E. Recessed Mullioned Windows, Sills, Lintels & Shutters on ALL 4 Facades ---
    const addFramedWindow = (lx, ly, lz, localYaw, winW = 1.05, winH = 1.48, withShutters = true, withFlowerBox = false) => {
      const cosL = Math.cos(localYaw);
      const sinL = Math.sin(localYaw);
      // Outward normal in building-local coords is (sinL, 0, cosL)
      const ox = sinL;
      const oz = cosL;

      // Recessed timber/stone surround casing
      bBox('agedTimber', winW + 0.22, winH + 0.22, 0.16, lx + ox * 0.04, ly, lz + oz * 0.04, 0, localYaw, 0, 1.6);
      // Protruding carved stone sill & lintel
      bBox('marbleTrim', winW + 0.38, 0.14, 0.28, lx + ox * 0.11, ly - winH * 0.5 - 0.08, lz + oz * 0.11, 0, localYaw, 0, 1.6);
      bBox('marbleTrim', winW + 0.34, 0.16, 0.24, lx + ox * 0.09, ly + winH * 0.5 + 0.1, lz + oz * 0.09, 0, localYaw, 0, 1.6);

      // Actual reflective mullioned glass pane (sits cleanly proud at +0.095m — zero Z-fighting!)
      addWindowPane(winW, winH, lx + ox * 0.095, ly, lz + oz * 0.095, localYaw);

      // Flanking timber shutters
      if (withShutters) {
        const sOff = winW * 0.5 + 0.26;
        // Tangent right vector is (cosL, 0, -sinL)
        bBox(shutterMat, 0.34, winH + 0.04, 0.08, lx + ox * 0.09 + cosL * sOff, ly, lz + oz * 0.09 - sinL * sOff, 0, localYaw, 0, 1.5);
        bBox(shutterMat, 0.34, winH + 0.04, 0.08, lx + ox * 0.09 - cosL * sOff, ly, lz + oz * 0.09 + sinL * sOff, 0, localYaw, 0, 1.5);
      }

      // Overflowing wooden flower box beneath windowsill
      if (withFlowerBox) {
        const fby = ly - winH * 0.5 - 0.22;
        bBox('agedTimber', winW + 0.18, 0.24, 0.32, lx + ox * 0.22, fby, lz + oz * 0.22, 0, localYaw, 0, 1.4);
        bBox(flowerMat, winW + 0.24, 0.26, 0.36, lx + ox * 0.24, fby + 0.18, lz + oz * 0.24, 0, localYaw, 0, 1.2);
      }
    };

    // Ground floor windows (Front +Z avoiding doorway, plus Back & Sides)
    const frontCols = Math.max(2, Math.min(4, Math.floor(w / 2.6)));
    for (let i = 0; i < frontCols; i++) {
      const wx = -w * 0.34 + (frontCols > 1 ? (i / (frontCols - 1)) * (w * 0.68) : 0);
      if (Math.abs(wx - doorX) < doorW * 0.72) continue;
      addFramedWindow(wx, plinthH + groundH * 0.54, frontZ, 0, 1.12, 1.52, false, !awningMat);
    }

    // Upper floor windows on Front (+Z), Back (-Z), Right (+X), Left (-X)
    const sideCols = Math.max(2, Math.min(3, Math.floor(d / 3.0)));
    for (let f = 0; f < upperStories; f++) {
      const fy = yUpperStart + (f + 0.52) * upperFloorH;
      const isBottomUpper = f === 0;
      for (let i = 0; i < frontCols; i++) {
        const wx = -upperW * 0.34 + (frontCols > 1 ? (i / (frontCols - 1)) * (upperW * 0.68) : 0);
        addFramedWindow(wx, fy, upperD * 0.5, 0, 1.02, 1.45, true, !hasBalcony || !isBottomUpper);
        // Back (-Z) windows
        if (i === 0 || i === frontCols - 1) {
          addFramedWindow(wx, fy, -upperD * 0.5, Math.PI, 0.96, 1.38, true, false);
        }
      }
      // Side walls (+X and -X)
      for (let j = 0; j < sideCols; j++) {
        const wz = -upperD * 0.3 + (sideCols > 1 ? (j / (sideCols - 1)) * (upperD * 0.6) : 0);
        addFramedWindow(upperW * 0.5, fy, wz, Math.PI * 0.5, 0.95, 1.36, true, f === 0 && j === 0);
        addFramedWindow(-upperW * 0.5, fy, wz, -Math.PI * 0.5, 0.95, 1.36, true, false);
      }
    }

    // --- F. Overhanging Wooden/Bronze Balcony with Overflowing Flower Boxes ---
    if (hasBalcony && roofStyle !== 'guildhall') {
      const balW = Math.min(upperW * 0.68, 4.4);
      const balD = 1.15;
      const balY = yUpperStart + 0.08;
      const balZ = upperD * 0.5 + balD * 0.5;
      // Deck slab & timber support corbels
      bBox('agedTimber', balW, 0.16, balD, 0, balY, balZ, 0, 0, 0, 1.8);
      for (const bx of [-balW * 0.38, 0, balW * 0.38]) {
        bBox('agedTimber', 0.16, 0.62, 0.24, bx, balY - 0.32, upperD * 0.5 + 0.35, 0.55, 0, 0, 1.2);
      }
      // Dark bronze / iron balcony railing
      bBox('darkIron', balW + 0.08, 0.09, 0.09, 0, balY + 0.96, balZ + balD * 0.45, 0, 0, 0, 1.2);
      bBox('darkIron', 0.09, 0.09, balD, -balW * 0.5, balY + 0.96, balZ, 0, 0, 0, 1.2);
      bBox('darkIron', 0.09, 0.09, balD, balW * 0.5, balY + 0.96, balZ, 0, 0, 0, 1.2);
      const posts = Math.max(4, Math.floor(balW / 0.55));
      for (let p = 0; p <= posts; p++) {
        const px = -balW * 0.48 + (p / posts) * (balW * 0.96);
        bBox('darkIron', 0.06, 0.88, 0.06, px, balY + 0.5, balZ + balD * 0.45, 0, 0, 0, 1.0);
      }
      // Lush hanging flower box along the front balcony rail!
      bBox('agedTimber', balW * 0.72, 0.26, 0.34, 0, balY + 0.88, balZ + balD * 0.56, 0, 0, 0, 1.4);
      bBox(flowerMat, balW * 0.76, 0.34, 0.42, 0, balY + 1.12, balZ + balD * 0.58, 0, 0, 0, 1.1);
      bBox('foliage', balW * 0.55, 0.26, 0.26, 0, balY + 0.72, balZ + balD * 0.66, 0, 0, 0, 1.1);
    }

    // --- G. Striped Fabric Shop Awning ---
    if (awningMat) {
      const awnW = Math.min(w * 0.86, 6.2);
      const awnD = 1.85;
      const awnY = plinthH + groundH - 0.42;
      const awnZ = frontZ + awnD * 0.48;
      // Sloped striped canopy
      bBox(awningMat, awnW, 0.09, awnD, 0, awnY, awnZ, 0.34, 0, 0, 1.8);
      // Hanging scalloped front valance
      bBox(awningMat, awnW, 0.32, 0.07, 0, awnY - 0.42, frontZ + awnD * 0.92, 0, 0, 0, 1.8);
      // Bronze diagonal strut poles
      for (const sx of [-awnW * 0.44, awnW * 0.44]) {
        bCyl('darkBronze', 0.04, 0.04, 1.45, 6, sx, awnY - 0.45, frontZ + 0.65, -0.82, 0, 0);
      }
    }

    // --- H. Pitched Roof (Gable, Hipped, Guildhall Dome, or Conservatory) + Dormers ---
    const eave = 0.58;
    const roofW = upperW + eave * 2;
    const roofD = upperD + eave * 2;
    const roofPeakH = roofStyle === 'hipped' ? Math.min(3.4, d * 0.36) : Math.min(4.2, d * 0.46);

    if (roofStyle === 'gable') {
      // Triangular plaster gable end walls (+X and -X or +Z and -Z depending on aspect)
      const gableGeom = createGableTriangle(THREE, upperD, roofPeakH, upperW, 2.6);
      bGeom(upperMat, gableGeom, 0, yRoofBase, 0, 0, Math.PI * 0.5, 0);

      // Two sloped pitched roof planes with generous eaves overhang
      const halfSpan = roofD * 0.5;
      const slopeLen = Math.hypot(halfSpan, roofPeakH) + 0.25;
      const slopePitch = Math.atan2(roofPeakH, halfSpan);
      const midY = yRoofBase + roofPeakH * 0.5;
      const midZ = halfSpan * 0.5;

      bBox(roofMat, roofW, 0.18, slopeLen, 0, midY, midZ, slopePitch, 0, 0, 2.2);
      bBox(roofMat, roofW, 0.18, slopeLen, 0, midY, -midZ, -slopePitch, 0, 0, 2.2);

      // Ridge timber cap beam & brushed orichalcum end finials
      bBox('agedTimber', roofW + 0.18, 0.26, 0.28, 0, yRoofBase + roofPeakH + 0.08, 0, 0, 0, 0, 2.0);
      bCone('orichalcumGold', 0.14, 0.72, 6, -roofW * 0.5 + 0.1, yRoofBase + roofPeakH + 0.45, 0);
      bCone('orichalcumGold', 0.14, 0.72, 6, roofW * 0.5 - 0.1, yRoofBase + roofPeakH + 0.45, 0);

      // Decorative gable timber vergeboards along both ends
      for (const sx of [-1, 1]) {
        const gx = sx * (roofW * 0.5 - 0.06);
        bBox('agedTimber', 0.16, 0.22, slopeLen, gx, midY - 0.05, midZ, slopePitch, 0, 0, 1.8);
        bBox('agedTimber', 0.16, 0.22, slopeLen, gx, midY - 0.05, -midZ, -slopePitch, 0, 0, 1.8);
      }
    } else if (roofStyle === 'hipped' || roofStyle === 'guildhall' || roofStyle === 'conservatory') {
      const ridgeW = Math.max(1.2, roofW - roofD * 0.65);
      const ridgeD = Math.max(0.4, roofD * 0.18);
      const hipGeom = createHippedRoof(THREE, roofW, roofD, roofPeakH, ridgeW, ridgeD, 2.2);
      bGeom(roofMat, hipGeom, 0, yRoofBase, 0, 0, 0, 0);
      bBox('orichalcumGold', ridgeW + 0.2, 0.18, 0.24, 0, yRoofBase + roofPeakH + 0.06, 0, 0, 0, 0, 1.8);
    }

    // Harbor Guildhall Octagonal Copper Dome-Cupola crowning the hipped slate roof!
    if (roofStyle === 'guildhall') {
      const cupBaseY = yRoofBase + roofPeakH;
      bCyl('marbleTrim', 2.45, 2.65, 1.8, 8, 0, cupBaseY + 0.85, 0);
      // Cupola ring windows (added to Guildhall window mesh!)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addWindowPane(0.72, 1.12, Math.sin(a) * 2.52, cupBaseY + 0.9, Math.cos(a) * 2.52, a);
      }
      bCyl('orichalcumGold', 2.62, 2.55, 0.25, 8, 0, cupBaseY + 1.82, 0);
      bSphere('copperDome', 2.45, 12, 8, 0, cupBaseY + 1.9, 0, 1.0, 0.96, 1.0);
      bCyl('orichalcumGold', 0.28, 0.5, 0.55, 8, 0, cupBaseY + 4.35, 0);
      bCone('orichalcumGold', 0.16, 1.8, 8, 0, cupBaseY + 5.45, 0);
    }

    // Conservatory glass-and-copper crest pavilion on Upper Terrace
    if (roofStyle === 'conservatory') {
      const cupBaseY = yRoofBase + roofPeakH;
      bCyl('marbleTrim', 1.65, 1.8, 1.1, 8, 0, cupBaseY + 0.5, 0);
      bSphere('copperDome', 1.65, 10, 7, 0, cupBaseY + 1.05, 0, 1.0, 0.85, 1.0);
      bCone('orichalcumGold', 0.14, 1.1, 6, 0, cupBaseY + 2.95, 0);
    }

    // Cartographer's rooftop bronze astrolabe turret
    if (hasAstrolabe) {
      const ay = yRoofBase + roofPeakH + 1.15;
      bCyl('darkBronze', 0.45, 0.6, 1.1, 8, 0, yRoofBase + roofPeakH + 0.4, 0);
      const ring1 = new THREE.TorusGeometry(0.95, 0.08, 6, 20);
      bGeom('orichalcumGold', ring1, 0, ay + 0.55, 0, 0.35, 0.4, 0);
      const ring2 = new THREE.TorusGeometry(0.75, 0.07, 6, 18);
      bGeom('orichalcumGold', ring2, 0, ay + 0.55, 0, -0.5, 1.1, 0.4);
      bSphere('orichalcumGold', 0.24, 8, 6, 0, ay + 0.55, 0);
    }

    // East Overlook Manor bronze bell-cupola
    if (hasBellCupola) {
      const by = yRoofBase + roofPeakH;
      for (const sx of [-0.72, 0.72]) {
        for (const sz of [-0.72, 0.72]) {
          bCyl('marbleTrim', 0.12, 0.14, 1.65, 6, sx, by + 0.8, sz);
        }
      }
      bCone('copperDome', 1.38, 1.35, 4, 0, by + 2.25, 0);
      bCyl('orichalcumGold', 0.22, 0.44, 0.62, 8, 0, by + 0.92, 0); // hanging bronze bell!
    }

    // Dormer Window(s) projecting from the front roof slope!
    if (hasDormer && roofStyle !== 'guildhall') {
      const dormPositions = w >= 8.2 ? [-w * 0.22, w * 0.22] : [0];
      for (const dx of dormPositions) {
        const dy = yRoofBase + roofPeakH * 0.46;
        const dz = upperD * 0.28;
        bBox(upperMat, 1.55, 1.35, 1.55, dx, dy, dz, 0, 0, 0, 2.0);
        // Pitched mini gable cap on dormer
        const dRoof = createHippedRoof(THREE, 1.9, 1.9, 0.72, 0.15, 1.2, 1.6);
        bGeom(roofMat, dRoof, dx, dy + 0.66, dz, 0, 0, 0);
        // Dormer window glass
        addFramedWindow(dx, dy - 0.05, dz + 0.78, 0, 0.84, 0.92, false, false);
      }
    }

    // --- I. Masonry Chimney Stack + Clay Flue Pots (registered in chimneyEntries!) ---
    if (hasChimney) {
      const cx = (w * 0.3) * (rand() > 0.5 ? 1 : -1);
      const cz = -upperD * 0.18;
      const chimBaseY = yRoofBase + roofPeakH * 0.35;
      const chimTopY = yRoofBase + roofPeakH + 1.35;
      const chimH = chimTopY - chimBaseY;

      bBox('chimneyBrick', 0.95, chimH, 0.95, cx, chimBaseY + chimH * 0.5, cz, 0, 0, 0, 1.6);
      bBox('marbleTrim', 1.15, 0.22, 1.15, cx, chimTopY + 0.05, cz, 0, 0, 0, 1.6);
      bCyl('terracottaRoof', 0.16, 0.2, 0.52, 8, cx - 0.22, chimTopY + 0.38, cz);
      bCyl('terracottaRoof', 0.16, 0.2, 0.52, 8, cx + 0.22, chimTopY + 0.38, cz);

      const [wcx, wcy, wcz] = toWorld(cx, chimTopY + 0.68, cz);
      chimneyEntries.push({ pos: { x: wcx, y: wcy, z: wcz } });
    }

    // --- J. Tavern Outdoor Patio Deck & Tables ("The Lantern & Tide") ---
    if (isTavern) {
      // Wooden patio extending on the East (+X in local if facing East) — here Tavern faces East (yaw = +PI/2)
      const patZ = frontZ + 2.35;
      bBox('plankedPier', w * 0.94, 0.22, 4.2, 0, 0.12, patZ, 0, 0, 0, 2.2);
      // Warm crimson pergola/awning extending over the patio
      bBox('awningCrimson', w * 0.9, 0.08, 3.6, 0, 3.15, patZ - 0.15, 0.16, 0, 0, 2.0);
      for (const px of [-w * 0.42, 0, w * 0.42]) {
        bCyl('agedTimber', 0.1, 0.12, 2.9, 6, px, 1.55, patZ + 1.55);
      }
      // 3 rustic oak tavern patio tables + benches/stools
      for (const tx of [-w * 0.3, 0, w * 0.3]) {
        bCyl('agedTimber', 0.68, 0.68, 0.1, 10, tx, 0.96, patZ + 0.15);
        bCyl('agedTimber', 0.12, 0.24, 0.78, 8, tx, 0.54, patZ + 0.15);
        for (const sa of [0, Math.PI * 0.65, Math.PI * 1.35]) {
          bCyl('agedTimber', 0.22, 0.24, 0.48, 8, tx + Math.cos(sa) * 0.98, 0.46, patZ + 0.15 + Math.sin(sa) * 0.98);
        }
      }
      // Hanging wrought-iron tavern signboard bracket
      bBox('darkIron', 0.08, 0.08, 1.4, w * 0.38, 3.7, frontZ + 0.7, 0, 0, 0, 1.0);
      bBox('orichalcumGold', 0.1, 0.72, 0.92, w * 0.38, 3.22, frontZ + 0.95, 0, 0, 0, 1.2);
    }

    // --- K. Merge All Windows for This House Into 1 Mesh + 1 Per-House Cloned Material ---
    if (houseWinGeoms.length > 0) {
      const mergedWinGeom = mergeGeometries(THREE, houseWinGeoms);
      if (mergedWinGeom) {
        const winMat = mats.windowDayGlass.clone();
        const winMesh = new THREE.Mesh(mergedWinGeom, winMat);
        winMesh.name = `Windows_${id}`;
        rootGroup.add(winMesh);
        windowEntries.push({
          mesh: winMesh,
          material: winMat,
          triggerThreshold,
          warmColorHex,
        });
      }
    }
  }

  // =========================================================================
  // 4. POPULATE ALL 26 NAMED INHABITED BUILDINGS ACROSS ALL 3 ZONES
  // =========================================================================

  // Pre-compute deterministic staggered ignition thresholds across 0.08..0.95
  const rawThresholds = [];
  for (let i = 0; i < 26; i++) {
    rawThresholds.push(0.08 + (i / 25) * 0.87);
  }
  // Fisher-Yates shuffle deterministically so houses ignite organically across the skyline
  for (let i = rawThresholds.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [rawThresholds[i], rawThresholds[j]] = [rawThresholds[j], rawThresholds[i]];
  }

  const buildingSpecs = [
    // --- WEST QUAY (10 Buildings, baseY = 2.4) ---
    {
      zone: westZone,
      id: 'harbor-guildhall',
      name: 'Harbor Guildhall',
      category: 'civic',
      districtZone: 'West Quay',
      x: -26.5, baseY: 2.4, z: 1.5, w: 12.0, d: 8.5, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'warmPlaster', roofMat: 'slateRoof', roofStyle: 'guildhall',
      shutterMat: 'darkBronze', flowerMat: 'flowerWarm', hasBalcony: false, hasChimney: true, hasDormer: false, hasTimberFraming: false,
    },
    {
      zone: westZone,
      id: 'lantern-and-tide-tavern',
      name: 'The Lantern & Tide Tavern',
      category: 'tavern',
      districtZone: 'West Quay',
      x: -25.5, baseY: 2.4, z: -19.0, w: 8.6, d: 9.2, floors: 3, yaw: Math.PI * 0.5,
      groundMat: 'ashlarStone', upperMat: 'ochrePlaster', roofMat: 'terracottaRoof', roofStyle: 'gable',
      awningMat: null, shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: true, hasDormer: true, isTavern: true,
    },
    {
      zone: westZone,
      id: 'cartographers-loft',
      name: "Cartographer's Loft",
      category: 'guild',
      districtZone: 'West Quay',
      x: -41.0, baseY: 2.4, z: 2.2, w: 8.4, d: 7.8, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'tealPlaster', roofMat: 'slateRoof', roofStyle: 'hipped',
      awningMat: 'awningTeal', shutterMat: 'agedTimber', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: true, hasDormer: true, hasAstrolabe: true,
    },
    {
      zone: westZone,
      id: 'clockwork-chandlery',
      name: 'Clockwork Chandlery',
      category: 'shop',
      districtZone: 'West Quay',
      x: -51.5, baseY: 2.4, z: 2.4, w: 7.8, d: 7.4, floors: 2, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'terracottaPlaster', roofMat: 'terracottaRoof', roofStyle: 'gable',
      awningMat: 'awningAmber', shutterMat: 'darkBronze', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: false, hasDormer: true,
    },
    {
      zone: westZone,
      id: 'merchant-apothecary',
      name: 'Merchant Apothecary',
      category: 'shop',
      districtZone: 'West Quay',
      x: -39.0, baseY: 2.4, z: -19.0, w: 8.0, d: 7.4, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'warmPlaster', roofMat: 'slateRoof', roofStyle: 'gable',
      awningMat: 'awningTeal', shutterMat: 'tealPlaster', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: true, hasDormer: true,
    },
    {
      zone: westZone,
      id: 'bakers-hearth',
      name: "Baker's Hearth",
      category: 'shop',
      districtZone: 'West Quay',
      x: -49.5, baseY: 2.4, z: -19.0, w: 8.0, d: 7.4, floors: 2, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'terracottaPlaster', roofMat: 'terracottaRoof', roofStyle: 'gable',
      awningMat: 'awningAmber', shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: false, hasChimney: true, hasDormer: true,
    },
    {
      zone: westZone,
      id: 'tidewatch-rowhouse',
      name: 'Tidewatch Rowhouse',
      category: 'residential',
      districtZone: 'West Quay',
      x: -29.0, baseY: 2.4, z: -33.2, w: 7.4, d: 7.8, floors: 3, yaw: Math.PI * 0.5,
      groundMat: 'ashlarStone', upperMat: 'rosePlaster', roofMat: 'slateRoof', roofStyle: 'gable',
      shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: true, hasDormer: true,
    },
    {
      zone: westZone,
      id: 'seafarers-gable-house',
      name: "Seafarer's Gable House",
      category: 'residential',
      districtZone: 'West Quay',
      x: -38.0, baseY: 2.4, z: -33.4, w: 7.6, d: 7.6, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'tealPlaster', roofMat: 'terracottaRoof', roofStyle: 'gable',
      shutterMat: 'agedTimber', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: true, hasDormer: false,
    },
    {
      zone: westZone,
      id: 'amber-eaves-residence',
      name: 'Amber-Eaves Residence',
      category: 'residential',
      districtZone: 'West Quay',
      x: -47.5, baseY: 2.4, z: -33.4, w: 8.0, d: 7.6, floors: 2, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'ochrePlaster', roofMat: 'terracottaRoof', roofStyle: 'hipped',
      shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: false, hasDormer: true,
    },
    {
      zone: westZone,
      id: 'west-quay-customs-house',
      name: 'West Quay Customs House',
      category: 'civic',
      districtZone: 'West Quay',
      x: -56.8, baseY: 2.4, z: -32.2, w: 7.0, d: 8.2, floors: 3, yaw: Math.PI * 0.5,
      groundMat: 'ashlarStone', upperMat: 'warmPlaster', roofMat: 'slateRoof', roofStyle: 'hipped',
      awningMat: 'awningCrimson', shutterMat: 'darkBronze', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: false, hasDormer: true,
    },

    // --- EAST QUAY (10 Buildings, baseY = 2.4) ---
    {
      zone: eastZone,
      id: 'shipwrights-shed',
      name: "Shipwright's Shed",
      category: 'craft',
      districtZone: 'East Quay',
      x: 24.0, baseY: 2.4, z: 3.4, w: 9.8, d: 7.4, floors: 2, yaw: 0,
      groundMat: 'agedTimber', upperMat: 'agedTimber', roofMat: 'slateRoof', roofStyle: 'gable',
      awningMat: 'awningTeal', shutterMat: 'darkBronze', flowerMat: 'flowerWarm', hasBalcony: false, hasChimney: true, hasDormer: true,
    },
    {
      zone: eastZone,
      id: 'salt-and-spice-emporium',
      name: 'Salt & Spice Emporium',
      category: 'shop',
      districtZone: 'East Quay',
      x: 36.8, baseY: 2.4, z: 2.6, w: 9.4, d: 8.2, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'ochrePlaster', roofMat: 'terracottaRoof', roofStyle: 'hipped',
      awningMat: 'awningCrimson', shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: true, hasDormer: true,
    },
    {
      zone: eastZone,
      id: 'glassblowers-workshop',
      name: "Glassblower's Workshop",
      category: 'craft',
      districtZone: 'East Quay',
      x: 49.2, baseY: 2.4, z: 2.6, w: 8.8, d: 7.8, floors: 2, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'terracottaPlaster', roofMat: 'terracottaRoof', roofStyle: 'gable',
      awningMat: 'awningAmber', shutterMat: 'darkBronze', flowerMat: 'flowerWarm', hasBalcony: false, hasChimney: true, hasDormer: true,
    },
    {
      zone: eastZone,
      id: 'anchor-and-loom-townhouse',
      name: 'Anchor & Loom Townhouse',
      category: 'residential',
      districtZone: 'East Quay',
      x: 56.8, baseY: 2.4, z: -18.5, w: 7.2, d: 8.0, floors: 3, yaw: -Math.PI * 0.5,
      groundMat: 'ashlarStone', upperMat: 'warmPlaster', roofMat: 'slateRoof', roofStyle: 'gable',
      shutterMat: 'agedTimber', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: false, hasDormer: true,
    },
    {
      zone: eastZone,
      id: 'coral-arch-merchant-house',
      name: 'Coral-Arch Merchant House',
      category: 'shop',
      districtZone: 'East Quay',
      x: 24.5, baseY: 2.4, z: -18.5, w: 8.2, d: 7.8, floors: 3, yaw: -Math.PI * 0.5,
      groundMat: 'ashlarStone', upperMat: 'rosePlaster', roofMat: 'terracottaRoof', roofStyle: 'gable',
      awningMat: 'awningTeal', shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: true, hasDormer: true,
    },
    {
      zone: eastZone,
      id: 'sunstone-weavers-house',
      name: "Sunstone Weaver's House",
      category: 'residential',
      districtZone: 'East Quay',
      x: 34.5, baseY: 2.4, z: -18.5, w: 8.0, d: 7.8, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'warmPlaster', roofMat: 'terracottaRoof', roofStyle: 'gable',
      shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: false, hasDormer: true,
    },
    {
      zone: eastZone,
      id: 'azure-shutter-townhouse',
      name: 'Azure-Shutter Townhouse',
      category: 'residential',
      districtZone: 'East Quay',
      x: 44.8, baseY: 2.4, z: -18.5, w: 8.4, d: 7.8, floors: 4, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'tealPlaster', roofMat: 'slateRoof', roofStyle: 'gable',
      awningMat: 'awningAmber', shutterMat: 'agedTimber', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: true, hasDormer: true,
    },
    {
      zone: eastZone,
      id: 'tidebell-cottage',
      name: 'Tidebell Cottage',
      category: 'residential',
      districtZone: 'East Quay',
      x: 29.0, baseY: 2.4, z: -33.2, w: 7.4, d: 7.8, floors: 2, yaw: -Math.PI * 0.5,
      groundMat: 'ashlarStone', upperMat: 'ochrePlaster', roofMat: 'terracottaRoof', roofStyle: 'hipped',
      shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: true, hasDormer: false,
    },
    {
      zone: eastZone,
      id: 'driftwood-terrace-house',
      name: 'Driftwood Terrace House',
      category: 'residential',
      districtZone: 'East Quay',
      x: 38.5, baseY: 2.4, z: -33.4, w: 8.0, d: 7.6, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'warmPlaster', roofMat: 'slateRoof', roofStyle: 'gable',
      shutterMat: 'tealPlaster', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: false, hasDormer: true,
    },
    {
      zone: eastZone,
      id: 'ochre-lantern-residence',
      name: 'Ochre-Lantern Residence',
      category: 'residential',
      districtZone: 'East Quay',
      x: 49.0, baseY: 2.4, z: -33.4, w: 8.4, d: 7.6, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'terracottaPlaster', roofMat: 'terracottaRoof', roofStyle: 'gable',
      awningMat: 'awningCrimson', shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: true, hasDormer: true,
    },

    // --- UPPER TERRACE & HANGING GARDENS (6 Stately Villas & Pavilions, baseY = 7.4) ---
    {
      zone: upperZone,
      id: 'cliffside-laurel-villa',
      name: 'Cliffside Laurel Villa',
      category: 'residential',
      districtZone: 'Upper Terrace',
      x: -46.0, baseY: 7.4, z: -66.2, w: 9.4, d: 7.8, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'warmPlaster', roofMat: 'terracottaRoof', roofStyle: 'hipped',
      shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: true, hasDormer: false, hasTimberFraming: false,
    },
    {
      zone: upperZone,
      id: 'scholars-aqueduct-house',
      name: "Scholars' Aqueduct House",
      category: 'guild',
      districtZone: 'Upper Terrace',
      x: -14.5, baseY: 7.4, z: -66.4, w: 8.6, d: 7.4, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'tealPlaster', roofMat: 'slateRoof', roofStyle: 'hipped',
      shutterMat: 'darkBronze', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: true, hasDormer: true, hasTimberFraming: false,
    },
    {
      zone: upperZone,
      id: 'hanging-gardens-conservatory',
      name: 'Hanging Gardens Conservatory',
      category: 'civic',
      districtZone: 'Upper Terrace',
      x: 14.5, baseY: 7.4, z: -66.4, w: 8.6, d: 7.4, floors: 2, yaw: 0,
      groundMat: 'marbleTrim', upperMat: 'warmPlaster', roofMat: 'slateRoof', roofStyle: 'conservatory',
      shutterMat: 'darkBronze', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: false, hasDormer: false, hasTimberFraming: false,
    },
    {
      zone: upperZone,
      id: 'suncrest-cliff-villa',
      name: 'Suncrest Cliff Villa',
      category: 'residential',
      districtZone: 'Upper Terrace',
      x: 46.0, baseY: 7.4, z: -66.2, w: 9.4, d: 7.8, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'ochrePlaster', roofMat: 'terracottaRoof', roofStyle: 'hipped',
      shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: true, hasDormer: false, hasTimberFraming: false,
    },
    {
      zone: upperZone,
      id: 'seagate-overlook-manor',
      name: 'Sea-Gate Overlook Manor',
      category: 'residential',
      districtZone: 'Upper Terrace',
      x: -58.5, baseY: 7.4, z: -53.8, w: 8.2, d: 8.2, floors: 3, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'rosePlaster', roofMat: 'slateRoof', roofStyle: 'gable',
      shutterMat: 'agedTimber', flowerMat: 'flowerWarm', hasBalcony: true, hasChimney: false, hasDormer: true,
    },
    {
      zone: upperZone,
      id: 'harborview-bell-manor',
      name: 'Harborview Bell Manor',
      category: 'residential',
      districtZone: 'Upper Terrace',
      x: 58.5, baseY: 7.4, z: -53.8, w: 8.2, d: 8.2, floors: 4, yaw: 0,
      groundMat: 'ashlarStone', upperMat: 'warmPlaster', roofMat: 'terracottaRoof', roofStyle: 'hipped',
      shutterMat: 'darkBronze', flowerMat: 'flowerViolet', hasBalcony: true, hasChimney: false, hasDormer: true, hasBellCupola: true,
    },
  ];

  buildingSpecs.forEach((spec, idx) => {
    addCraftedBuilding(spec.zone, {
      ...spec,
      triggerThreshold: Number(rawThresholds[idx].toFixed(3)),
      warmColorHex: WARM_WINDOW_COLORS[idx % WARM_WINDOW_COLORS.length],
    });
  });

  // =========================================================================
  // 5. HARBOR TIMBER CRANE, MARKET STALLS, CRATES, BOLLARDS, BENCHES & GARDENS
  // =========================================================================

  // --- Harbor Timber Crane at East Pier Shoulder (x = +15.6, y = 2.0, z = +21.5) ---
  const crX = 15.6;
  const crY = 2.0;
  const crZ = 21.5;
  eastZone.addBox('ashlarStone', 2.2, 0.7, 2.2, crX, crY + 0.35, crZ, 0, 0, 0, 1.8);
  eastZone.addCyl('agedTimber', 0.24, 0.32, 7.6, 8, crX, crY + 4.2, crZ);
  // Diagonal support struts
  for (const [sx, sz] of [[-0.65, 0], [0.65, 0], [0, -0.65], [0, 0.65]]) {
    eastZone.addBox('agedTimber', 0.18, 2.8, 0.18, crX + sx, crY + 1.8, crZ + sz, sz * 0.45, 0, -sx * 0.45, 1.4);
  }
  // Angled jib boom reaching out over the water/pier
  eastZone.addBox('agedTimber', 0.26, 0.3, 7.4, crX + 0.4, crY + 8.4, crZ + 2.6, -0.42, 0.14, 0, 2.0);
  // Bronze winch gear & hoist pulley + hanging rope & cargo crate
  eastZone.addCyl('darkBronze', 0.62, 0.62, 0.22, 12, crX + 0.42, crY + 2.4, crZ + 0.15, 0, 0, Math.PI * 0.5);
  eastZone.addCyl('agedTimber', 0.04, 0.04, 4.4, 6, crX + 0.88, crY + 7.4, crZ + 5.75);
  eastZone.addBox('agedTimber', 1.25, 1.1, 1.25, crX + 0.88, crY + 4.85, crZ + 5.75, 0, 0.3, 0, 1.4);
  eastZone.addBox('darkBronze', 1.3, 0.12, 1.3, crX + 0.88, crY + 5.2, crZ + 5.75, 0, 0.3, 0, 1.2);

  // --- Open-Air Striped Market Stalls, Cargo Crates & Spice Barrels ---
  function addMarketStall(batch, sx, sy, sz, yaw, awningKey) {
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const pt = (lx, ly, lz) => [sx + lx * cos + lz * sin, sy + ly, sz - lx * sin + lz * cos];
    const mBox = (mk, bw, bh, bd, lx, ly, lz, rx = 0) => {
      const [wx, wy, wz] = pt(lx, ly, lz);
      batch.addBox(mk, bw, bh, bd, wx, wy, wz, rx, yaw, 0, 1.6);
    };
    // Wooden counter & 4 corner posts
    mBox('agedTimber', 3.4, 0.92, 1.5, 0, 0.46, 0);
    for (const px of [-1.55, 1.55]) {
      for (const pz of [-0.65, 0.65]) {
        mBox('agedTimber', 0.14, 2.55, 0.14, px, 1.28, pz);
      }
    }
    // Sloped striped canopy
    mBox(awningKey, 3.7, 0.08, 2.2, 0, 2.65, 0.08, 0.22);
    // Goods displayed on counter: colorful spice bowls, crates & warm produce
    mBox('flowerWarm', 0.72, 0.28, 0.56, -0.95, 1.04, 0.15);
    mBox('flowerViolet', 0.68, 0.26, 0.54, 0.0, 1.03, 0.15);
    mBox('ochrePlaster', 0.76, 0.3, 0.56, 0.95, 1.05, 0.15);
    // Flanking barrels & crates beside stall
    const [bx, by, bz] = pt(2.15, 0.48, 0.1);
    batch.addCyl('agedTimber', 0.34, 0.38, 0.96, 8, bx, by, bz);
    batch.addCyl('darkBronze', 0.37, 0.37, 0.08, 8, bx, by + 0.25, bz);
    mBox('agedTimber', 0.78, 0.72, 0.78, -2.18, 0.36, -0.1);
  }

  // West Quay Market Stalls (outside Guildhall & along Sea-Gate Avenue)
  addMarketStall(westZone, -35.5, 2.4, 10.2, 0, 'awningCrimson');
  addMarketStall(westZone, -45.5, 2.4, 10.2, 0, 'awningAmber');
  addMarketStall(westZone, -14.2, 2.4, -4.5, Math.PI * 0.5, 'awningTeal');
  addMarketStall(westZone, -34.0, 2.4, -14.0, 0, 'awningAmber');

  // East Quay Market Stalls (outside Salt & Spice Emporium & East Market Avenue)
  addMarketStall(eastZone, 33.5, 2.4, 10.2, 0, 'awningCrimson');
  addMarketStall(eastZone, 43.5, 2.4, 10.2, 0, 'awningTeal');
  addMarketStall(eastZone, 14.2, 2.4, -6.5, -Math.PI * 0.5, 'awningAmber');
  addMarketStall(eastZone, 14.2, 2.4, -16.5, -Math.PI * 0.5, 'awningCrimson');

  // Harbor Cargo Crate & Barrel Clusters along Quay & Pier
  const cargoClusters = [
    [eastZone, 16.5, 2.0, 27.5],
    [eastZone, 16.2, 2.0, 35.5],
    [eastZone, 28.5, 2.4, 14.2],
    [westZone, -18.5, 2.4, 14.5],
    [westZone, -47.0, 2.4, 14.5],
  ];
  for (const [zb, cx, cy, cz] of cargoClusters) {
    zb.addBox('agedTimber', 0.95, 0.85, 0.95, cx, cy + 0.42, cz, 0, 0.25, 0, 1.4);
    zb.addBox('agedTimber', 0.75, 0.68, 0.75, cx + 0.15, cy + 1.18, cz - 0.08, 0, -0.35, 0, 1.4);
    zb.addCyl('agedTimber', 0.34, 0.38, 0.94, 8, cx + 1.05, cy + 0.47, cz + 0.25);
    zb.addCyl('darkBronze', 0.37, 0.37, 0.07, 8, cx + 1.05, cy + 0.72, cz + 0.25);
    zb.addCyl('agedTimber', 0.32, 0.36, 0.88, 8, cx - 0.95, cy + 0.44, cz + 0.35);
  }

  // --- Stone & Timber Mooring Bollards along Canal & Harbor Edges ---
  const bollardCoords = [
    [-10.1, 2.4, 15.5], [-10.1, 2.4, -3.5], [-10.1, 2.4, -14.5], [-10.1, 2.4, -34.5],
    [10.1, 2.4, 15.5], [10.1, 2.4, -3.5], [10.1, 2.4, -14.5], [10.1, 2.4, -34.5],
    [-22.0, 2.4, 16.8], [-34.0, 2.4, 16.8], [-46.0, 2.4, 16.8],
    [32.0, 2.4, 16.8], [44.0, 2.4, 16.8], [54.0, 2.4, 16.8],
  ];
  for (const [bx, by, bz] of bollardCoords) {
    upperZone.addCyl('darkBronze', 0.24, 0.3, 0.68, 8, bx, by + 0.34, bz);
    upperZone.addCyl('orichalcumGold', 0.32, 0.26, 0.14, 8, bx, by + 0.72, bz);
  }

  // --- Waterfront & Garden Benches ---
  function addBench(bx, by, bz, yaw) {
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    upperZone.addBox('agedTimber', 2.1, 0.12, 0.56, bx, by + 0.48, bz, 0, yaw, 0, 1.5);
    upperZone.addBox('agedTimber', 2.1, 0.46, 0.1, bx - sin * 0.24, by + 0.76, bz - cos * 0.24, -0.15, yaw, 0, 1.5);
    upperZone.addBox('ashlarStone', 0.24, 0.46, 0.52, bx - cos * 0.76, by + 0.23, bz + sin * 0.76, 0, yaw, 0, 1.2);
    upperZone.addBox('ashlarStone', 0.24, 0.46, 0.52, bx + cos * 0.76, by + 0.23, bz - sin * 0.76, 0, yaw, 0, 1.2);
  }

  const benchPlacements = [
    [-22.0, 2.4, 13.5, 0], [-30.0, 2.4, 13.5, 0], [38.0, 2.4, 14.0, 0], [48.0, 2.4, 14.0, 0],
    [-12.2, 2.4, 10.5, Math.PI * 0.5], [12.2, 2.4, 10.5, -Math.PI * 0.5],
    [-34.0, 7.4, -49.5, 0], [-6.0, 7.4, -50.2, 0], [6.0, 7.4, -50.2, 0], [34.0, 7.4, -49.5, 0],
  ];
  for (const [bx, by, bz, yaw] of benchPlacements) {
    addBench(bx, by, bz, yaw);
  }

  // --- Mediterranean Cypress Trees, Coastal Olive Trees & Hanging Garden Planters ---
  function addCypressTree(tx, ty, tz, scale = 1.0) {
    upperZone.addBox('ashlarStone', 1.35 * scale, 0.55, 1.35 * scale, tx, ty + 0.26, tz, 0, 0, 0, 1.5);
    upperZone.addCyl('agedTimber', 0.16 * scale, 0.22 * scale, 1.4 * scale, 6, tx, ty + 0.95 * scale, tz);
    upperZone.addCone('foliage', 0.92 * scale, 3.8 * scale, 7, tx, ty + 3.2 * scale, tz);
    upperZone.addCone('foliage', 0.72 * scale, 3.2 * scale, 7, tx, ty + 4.9 * scale, tz);
  }

  function addOliveTree(tx, ty, tz, scale = 1.0, blossomMat = null) {
    upperZone.addCyl('ashlarStone', 1.15 * scale, 1.25 * scale, 0.52, 8, tx, ty + 0.25, tz);
    upperZone.addCyl('agedTimber', 0.2 * scale, 0.3 * scale, 2.2 * scale, 7, tx, ty + 1.35 * scale, tz);
    upperZone.addSphere('foliage', 1.55 * scale, 8, 6, tx, ty + 3.05 * scale, tz, 1.15, 0.78, 1.1);
    upperZone.addSphere('foliage', 1.15 * scale, 7, 5, tx + 0.85 * scale, ty + 2.75 * scale, tz + 0.45 * scale, 1.0, 0.75, 1.0);
    upperZone.addSphere(blossomMat || 'foliage', 1.05 * scale, 7, 5, tx - 0.75 * scale, ty + 3.25 * scale, tz - 0.4 * scale, 1.0, 0.8, 1.0);
  }

  // Upper Terrace Hanging Gardens Cypresses & Flowering Olive Trees
  const cypressCoords = [
    [-36.5, 7.4, -67.5, 1.15], [-21.5, 7.4, -67.5, 1.05], [-7.2, 7.4, -67.5, 1.1],
    [7.2, 7.4, -67.5, 1.1], [21.5, 7.4, -67.5, 1.05], [36.5, 7.4, -67.5, 1.15],
    [-53.5, 7.4, -62.0, 1.2], [53.5, 7.4, -62.0, 1.2],
    [-25.5, 7.4, -48.5, 0.92], [25.5, 7.4, -48.5, 0.92],
    [-56.0, 2.4, -22.5, 1.0], [56.0, 2.4, -4.5, 1.0],
  ];
  for (const [tx, ty, tz, sc] of cypressCoords) {
    addCypressTree(tx, ty, tz, sc);
  }

  const oliveCoords = [
    [-39.0, 7.4, -52.5, 1.05, 'flowerWarm'], [-28.0, 7.4, -58.5, 1.0, 'flowerViolet'],
    [28.0, 7.4, -58.5, 1.0, 'flowerWarm'], [39.0, 7.4, -52.5, 1.05, 'flowerViolet'],
    [-19.5, 2.4, 9.8, 0.95, 'flowerWarm'], [30.5, 2.4, -8.8, 0.92, 'flowerViolet'],
    [-44.5, 2.4, -9.8, 0.88, 'flowerWarm'], [54.5, 2.4, 9.8, 0.95, 'flowerViolet'],
  ];
  for (const [tx, ty, tz, sc, fl] of oliveCoords) {
    addOliveTree(tx, ty, tz, sc, fl);
  }

  // Hanging Bougainvillea & Wisteria Vine Garlands cascading over the Upper Terrace Retaining Wall!
  for (let vx = -60; vx <= 60; vx += 8.0) {
    if ((vx > -23 && vx < -14) || (vx > 14 && vx < 23)) continue;
    const vz = Math.abs(vx) < 9.5 ? -47.8 : -46.0;
    const fMat = Math.abs(Math.round(vx / 8)) % 2 === 0 ? 'flowerWarm' : 'flowerViolet';
    upperZone.addBox('foliage', 3.4, 0.65, 0.72, vx, 7.35, vz + 0.25, 0, 0, 0, 1.4);
    upperZone.addBox(fMat, 2.8, 1.35, 0.45, vx, 6.45, vz + 0.42, 0, 0, 0, 1.2);
    upperZone.addBox('foliage', 1.6, 1.4, 0.35, vx + 0.9, 5.75, vz + 0.38, 0, 0, 0, 1.2);
  }

  // =========================================================================
  // 6. 36 ORNATE IRON-BRONZE STREET, QUAY, BRIDGE, PIER & TERRACE LANTERNS
  // =========================================================================

  const baseLanternBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cc,
    emissive: new THREE.Color(0xffb44c),
    emissiveIntensity: 0.15,
    roughness: 0.25,
    metalness: 0.05,
  });

  function addStreetLantern(lx, ly, lz, tall = true) {
    const h = tall ? 3.55 : 2.25;
    // Molded dark-bronze post + stepped plinth + curved lantern bracket + copper cap (batched!)
    upperZone.addBox('ashlarStone', 0.44, 0.38, 0.44, lx, ly + 0.19, lz, 0, 0, 0, 1.0);
    upperZone.addCyl('darkBronze', 0.075, 0.13, h, 6, lx, ly + 0.38 + h * 0.5, lz);
    const topY = ly + 0.38 + h;
    upperZone.addCyl('orichalcumGold', 0.22, 0.12, 0.16, 6, lx, topY + 0.05, lz);
    // Lantern roof pagoda cap & finial
    upperZone.addCone('darkBronze', 0.34, 0.32, 6, lx, topY + 0.78, lz);
    upperZone.addCyl('orichalcumGold', 0.03, 0.06, 0.22, 6, lx, topY + 1.0, lz);

    // Individual emissive glass bulb mesh for atmosphere ignition!
    const bulbMat = baseLanternBulbMat.clone();
    const bulbMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.48, 6), bulbMat);
    const bulbY = topY + 0.38;
    bulbMesh.position.set(lx, bulbY, lz);
    bulbMesh.name = `LanternBulb_${lanternEntries.length + 1}`;
    rootGroup.add(bulbMesh);

    lanternEntries.push({
      bulbMesh,
      material: bulbMat,
      pos: { x: lx, y: bulbY, z: lz },
    });
  }

  // West Canal Promenade lanterns (6)
  for (const z of [16.0, 9.5, -2.5, -13.5, -31.0, -42.0]) {
    addStreetLantern(-10.8, 2.4, z, true);
  }
  // East Canal Promenade lanterns (6)
  for (const z of [16.0, 9.5, -2.5, -13.5, -31.0, -42.0]) {
    addStreetLantern(10.8, 2.4, z, true);
  }
  // South Harbor Esplanade & Guildhall / Sea-Gate lanterns (6)
  addStreetLantern(-22.5, 2.4, 15.8, true);
  addStreetLantern(-34.5, 2.4, 15.8, true);
  addStreetLantern(-47.5, 2.4, 15.8, true);
  addStreetLantern(-52.0, 2.4, -5.2, true);
  addStreetLantern(34.5, 2.4, 15.8, true);
  addStreetLantern(49.5, 2.4, 15.8, true);

  // Two Arched Bridges lanterns (4 per bridge = 8, mounted at exact arch deck height!)
  for (const bz of [4.0, -24.0]) {
    for (const bx of [-5.2, 5.2]) {
      const by = bridgeDeckY(bx) + 0.85;
      addStreetLantern(bx, by, bz + 2.18, false);
      addStreetLantern(bx, by, bz - 2.18, false);
    }
  }

  // East Timber Pier lanterns (4)
  addStreetLantern(14.6, 2.0, 25.0, true);
  addStreetLantern(25.4, 2.0, 25.0, true);
  addStreetLantern(14.6, 2.0, 39.5, true);
  addStreetLantern(25.4, 2.0, 39.5, true);

  // Upper Terrace Promenade & Stairway Head lanterns (6)
  addStreetLantern(-40.0, 7.4, -48.0, true);
  addStreetLantern(-18.5, 7.4, -48.0, true);
  addStreetLantern(-6.5, 7.4, -49.2, true);
  addStreetLantern(6.5, 7.4, -49.2, true);
  addStreetLantern(18.5, 7.4, -48.0, true);
  addStreetLantern(40.0, 7.4, -48.0, true);

  // =========================================================================
  // 7. 20 SWAYING HARBOR BANNERS & SHOP PENNANTS (bannerEntries)
  // =========================================================================

  function addSwayingBanner(bx, by, bz, yaw, matKey, height = 2.6, width = 0.72) {
    // Tall bronze banner pole + crossbar (batched into upperZone)
    const poleH = height + 3.2;
    upperZone.addCyl('darkBronze', 0.06, 0.09, poleH, 6, bx, by + poleH * 0.5, bz);
    upperZone.addCone('orichalcumGold', 0.14, 0.42, 6, bx, by + poleH + 0.2, bz);

    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const barY = by + poleH - 0.35;
    upperZone.addBox('orichalcumGold', width + 0.25, 0.08, 0.08, bx + cos * (width * 0.5 + 0.1), barY, bz - sin * (width * 0.5 + 0.1), 0, yaw, 0, 1.0);

    // Tapered swallowtail banner mesh pivoted at its top bar so rotation.z sways naturally!
    const shape = new THREE.PlaneGeometry(width, height, 1, 2);
    shape.translate(0, -height * 0.5, 0);
    const mesh = new THREE.Mesh(shape, mats[matKey] || mats.awningCrimson);
    mesh.position.set(bx + cos * (width * 0.5 + 0.1), barY - 0.04, bz - sin * (width * 0.5 + 0.1));
    mesh.rotation.y = yaw;
    const baseRotZ = (rand() - 0.5) * 0.06;
    mesh.rotation.z = baseRotZ;
    mesh.name = `HarborBanner_${bannerEntries.length + 1}`;
    rootGroup.add(mesh);

    bannerEntries.push({
      mesh,
      baseRotZ,
      phase: rand() * Math.PI * 2,
    });
  }

  const bannerSpecs = [
    // Flanking Harbor Guildhall
    [-33.2, 2.4, 7.6, 0, 'awningCrimson'],
    [-19.8, 2.4, 7.6, 0, 'awningCrimson'],
    // Flanking Sea-Gate Arch
    [-55.2, 2.4, -4.5, Math.PI * 0.5, 'awningTeal'],
    [-55.2, 2.4, -15.5, Math.PI * 0.5, 'awningTeal'],
    // Bridge Entrance Standards
    [-11.8, 2.4, 7.2, 0, 'awningAmber'],
    [11.8, 2.4, 7.2, Math.PI, 'awningAmber'],
    [-11.8, 2.4, -20.8, 0, 'awningTeal'],
    [11.8, 2.4, -20.8, Math.PI, 'awningTeal'],
    // East Pier Ferry Terminal Entrance & Tip
    [14.5, 2.0, 19.8, 0, 'awningTeal'],
    [25.5, 2.0, 19.8, Math.PI, 'awningTeal'],
    [14.5, 2.0, 41.2, 0, 'awningAmber'],
    [25.5, 2.0, 41.2, Math.PI, 'awningCrimson'],
    // Tavern & Market Pennants
    [-19.2, 2.4, -15.2, 0, 'awningAmber'],
    [-19.2, 2.4, -23.0, 0, 'awningCrimson'],
    [31.5, 2.4, 8.2, 0, 'awningCrimson'],
    [42.0, 2.4, 8.2, 0, 'awningAmber'],
    // Upper Terrace Overlook Standards
    [-23.5, 7.4, -46.8, 0, 'awningTeal'],
    [-9.5, 7.4, -48.6, 0, 'awningCrimson'],
    [9.5, 7.4, -48.6, 0, 'awningCrimson'],
    [23.5, 7.4, -46.8, 0, 'awningTeal'],
  ];
  for (const [bx, by, bz, yaw, mk] of bannerSpecs) {
    addSwayingBanner(bx, by, bz, yaw, mk);
  }

  // Flush all 4 batched architectural zones to rootGroup
  infra.flushTo(rootGroup);
  westZone.flushTo(rootGroup);
  eastZone.flushTo(rootGroup);
  upperZone.flushTo(rootGroup);

  return {
    rootGroup,
    windowEntries,
    lanternEntries,
    bannerEntries,
    chimneyEntries,
    buildingsMeta,
    buildWalkableGuildhallInterior,
  };
}

/**
 * Builds the richly furnished, walkable Harbor Guildhall Interior.
 * Centered at local origin (0, 0, 0), spanning 24m x 18m x 8.5m.
 *
 * @param {typeof import('three')} THREE
 * @param {Record<string, any>} mats
 * @returns {{ group: any, aabbBounds: {minX: number, maxX: number, minZ: number, maxZ: number}, fireplaceLight: any, elevatorPlatform: any }}
 */
export function buildWalkableGuildhallInterior(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'HarborGuildhall_WalkableInterior';

  const batch = createZoneBatcher(THREE, mats, 'GuildhallInterior');

  const hallW = 24.0;
  const hallD = 18.0;
  const wallH = 7.6;
  const ridgeH = 10.6;

  // Dedicated warm low-metalness interior brass & woven carpet materials
  // (avoids dark specular artifacts in scenes without an environment cubemap)
  const warmBrassMat = new THREE.MeshStandardMaterial({
    color: 0xd9b35a,
    roughness: 0.36,
    metalness: 0.32,
    emissive: new THREE.Color(0x2a1d06),
    emissiveIntensity: 0.35,
  });
  const velvetCarpetMat = new THREE.MeshStandardMaterial({
    color: 0x872029,
    roughness: 0.92,
    metalness: 0.02,
  });
  const warmOakCeilingMat = new THREE.MeshStandardMaterial({
    color: 0x8d6745,
    roughness: 0.8,
    metalness: 0.04,
  });

  // --- Floor, Smooth Woven Crimson Carpet & Recessed Brass-and-Marble Compass Medallion ---
  batch.addBox('hearthStone', hallW, 0.3, hallD, 0, -0.15, 0, 0, 0, 0, 2.6);

  // Smooth woven crimson runner carpet with crisp golden border rails (zero stripe banding)
  const carpetMesh = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.036, 13.6), velvetCarpetMat);
  carpetMesh.position.set(0, 0.018, 0.6);
  carpetMesh.receiveShadow = true;
  group.add(carpetMesh);
  for (const sx of [-2.34, 2.34]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 13.7), warmBrassMat);
    trim.position.set(sx, 0.02, 0.6);
    group.add(trim);
  }

  // Recessed Brass-and-Marble Compass Rose Medallion at (0, 0.026, 1.5)
  const compassGroup = new THREE.Group();
  compassGroup.name = 'Guildhall_CompassMedallion';
  compassGroup.position.set(0, 0.036, 1.5);
  const outerBezel = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.78, 0.028, 24), warmBrassMat);
  compassGroup.add(outerBezel);
  const marbleDial = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.032, 24), mats.marbleTrim);
  compassGroup.add(marbleDial);
  const innerBrassRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.038, 6, 24), warmBrassMat);
  innerBrassRing.rotation.x = Math.PI * 0.5;
  innerBrassRing.position.y = 0.02;
  compassGroup.add(innerBrassRing);
  // 8 crisp brass compass rose needles (cardinal + intercardinal)
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const isCardinal = i % 2 === 0;
    const len = isCardinal ? 1.42 : 0.96;
    const wid = isCardinal ? 0.16 : 0.1;
    const ray = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.024, len), warmBrassMat);
    ray.position.set(Math.sin(ang) * (len * 0.44), 0.022, Math.cos(ang) * (len * 0.44));
    ray.rotation.y = ang;
    compassGroup.add(ray);
  }
  const centerBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.045, 12), warmBrassMat);
  centerBoss.position.y = 0.022;
  compassGroup.add(centerBoss);
  group.add(compassGroup);

  // --- Carved Ashlar Perimeter Walls + Triangular Vault Gables ---
  batch.addBox('ashlarStone', hallW, wallH, 0.6, 0, wallH * 0.5, -hallD * 0.5, 0, 0, 0, 2.8); // North
  batch.addBox('ashlarStone', hallW, wallH, 0.6, 0, wallH * 0.5, hallD * 0.5, 0, 0, 0, 2.8); // South
  batch.addBox('ashlarStone', 0.6, wallH, hallD, -hallW * 0.5, wallH * 0.5, 0, 0, 0, 0, 2.8); // West
  batch.addBox('ashlarStone', 0.6, wallH, hallD, hallW * 0.5, wallH * 0.5, 0, 0, 0, 0, 2.8); // East

  // North & South warm plaster gable triangles closing the vaulted timber roof cleanly
  const gableVaultH = ridgeH - wallH;
  batch.addGeom('warmPlaster', createGableTriangle(THREE, hallW, gableVaultH, 0.55, 2.6), 0, wallH, -hallD * 0.5 + 0.05);
  batch.addGeom('warmPlaster', createGableTriangle(THREE, hallW, gableVaultH, 0.55, 2.6), 0, wallH, hallD * 0.5 - 0.05);

  // --- Lit Vaulted Warm-Plaster & Oak-Timber Rafter Ceiling (Eliminates Black Void!) ---
  const vaultHalfSpan = hallW * 0.5 + 0.3;
  const vaultSlopeLen = Math.hypot(vaultHalfSpan, gableVaultH) + 0.3;
  const vaultPitch = Math.atan2(gableVaultH, vaultHalfSpan);
  const vaultMidY = wallH + gableVaultH * 0.5;

  // Warm cream plaster ceiling vault panels (catch chandelier & uplight cleanly!)
  batch.addBox('warmPlaster', vaultSlopeLen, 0.24, hallD + 0.4, -vaultHalfSpan * 0.5, vaultMidY + 0.14, 0, 0, 0, vaultPitch, 2.8);
  batch.addBox('warmPlaster', vaultSlopeLen, 0.24, hallD + 0.4, vaultHalfSpan * 0.5, vaultMidY + 0.14, 0, 0, 0, -vaultPitch, 2.8);

  // Exposed Lit Oak-Timber Roof Trusses, Rafters, King-Posts & Ridge Beam
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, hallD - 0.4), warmOakCeilingMat);
  ridgeBeam.position.set(0, ridgeH - 0.24, 0);
  group.add(ridgeBeam);

  for (let bz = -6.2; bz <= 6.2; bz += 3.1) {
    // Horizontal collar tie-beam
    const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(hallW - 1.0, 0.36, 0.34), warmOakCeilingMat);
    tieBeam.position.set(0, wallH - 0.15, bz);
    group.add(tieBeam);
    // Sloped left & right oak roof rafters hugging the warm plaster vault
    const leftRafter = new THREE.Mesh(new THREE.BoxGeometry(vaultSlopeLen - 0.4, 0.34, 0.3), warmOakCeilingMat);
    leftRafter.position.set(-vaultHalfSpan * 0.5, vaultMidY - 0.08, bz);
    leftRafter.rotation.z = vaultPitch;
    group.add(leftRafter);
    const rightRafter = new THREE.Mesh(new THREE.BoxGeometry(vaultSlopeLen - 0.4, 0.34, 0.3), warmOakCeilingMat);
    rightRafter.position.set(vaultHalfSpan * 0.5, vaultMidY - 0.08, bz);
    rightRafter.rotation.z = -vaultPitch;
    group.add(rightRafter);
    // Vertical king-post & angled knee braces
    const kingPost = new THREE.Mesh(new THREE.BoxGeometry(0.26, gableVaultH - 0.3, 0.26), warmOakCeilingMat);
    kingPost.position.set(0, wallH + (gableVaultH - 0.3) * 0.5, bz);
    group.add(kingPost);
  }

  // --- Grand Hanging Bronze-and-Brass Chandelier + Warm Vault Lighting ---
  const chandY = 5.45;
  const chandZ = -0.35;
  const chandGroup = new THREE.Group();
  chandGroup.name = 'Guildhall_Chandelier';
  chandGroup.position.set(0, chandY, chandZ);

  // Suspension chain from ridge beam down to chandelier hub
  const chainMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, ridgeH - chandY - 0.2, 8), warmBrassMat);
  chainMesh.position.y = (ridgeH - chandY) * 0.5;
  chandGroup.add(chainMesh);

  // Double ornate brass wheel rings & radial spokes
  const outerWheel = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.085, 8, 24), warmBrassMat);
  outerWheel.rotation.x = Math.PI * 0.5;
  chandGroup.add(outerWheel);
  const innerWheel = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.065, 8, 18), warmBrassMat);
  innerWheel.rotation.x = Math.PI * 0.5;
  innerWheel.position.y = 0.42;
  chandGroup.add(innerWheel);
  const hubFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), warmBrassMat);
  hubFinial.position.y = -0.18;
  chandGroup.add(hubFinial);

  const chandCandleMat = new THREE.MeshStandardMaterial({
    color: 0xfff4d2,
    emissive: new THREE.Color(0xffce72),
    emissiveIntensity: 2.3,
    roughness: 0.25,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 2.15), warmBrassMat);
    spoke.position.set(Math.sin(a) * 1.07, 0.0, Math.cos(a) * 1.07);
    spoke.rotation.y = a;
    chandGroup.add(spoke);
    // Warm glowing glass lantern globes perched around outer wheel
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.14, 8), warmBrassMat);
    cup.position.set(Math.sin(a) * 2.15, 0.1, Math.cos(a) * 2.15);
    chandGroup.add(cup);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), chandCandleMat);
    globe.scale.set(1.0, 1.35, 1.0);
    globe.position.set(Math.sin(a) * 2.15, 0.34, Math.cos(a) * 2.15);
    chandGroup.add(globe);
  }
  group.add(chandGroup);

  // Fluted marble colonnade columns
  for (const cx of [-6.8, 6.8]) {
    for (const cz of [-5.8, -1.8, 2.2, 6.2]) {
      batch.addCyl('marbleTrim', 0.34, 0.4, wallH - 0.45, 10, cx, (wallH - 0.45) * 0.5, cz);
      batch.addBox('marbleTrim', 1.0, 0.32, 1.0, cx, 0.16, cz, 0, 0, 0, 1.2);
      batch.addBox('marbleTrim', 0.96, 0.24, 0.96, cx, wallH - 0.42, cz, 0, 0, 0, 1.2);
    }
  }

  // --- Wooden Mezzanine Gallery Balcony on the East Wing (y = 4.2) ---
  batch.addBox('plankedPier', 5.2, 0.28, 12.0, 9.1, 4.1, 0.8, 0, 0, 0, 2.4);
  batch.addBox('agedTimber', 0.16, 0.95, 12.0, 6.6, 4.7, 0.8, 0, 0, 0, 1.8);

  // --- Grand Carved Stone Fireplace with Recessed Firebox & Layered Multi-Cone Flame ---
  // Left & right carved stone jambs framing a genuine deep recessed firebox (x = -1.25..+1.25)
  batch.addBox('ashlarStone', 1.55, 3.8, 1.65, -2.02, 1.9, -8.05, 0, 0, 0, 2.2);
  batch.addBox('ashlarStone', 1.55, 3.8, 1.65, 2.02, 1.9, -8.05, 0, 0, 0, 2.2);
  // Carved stone lintel & hearth apron above/below firebox opening
  batch.addBox('ashlarStone', 2.6, 1.35, 1.65, 0, 3.12, -8.05, 0, 0, 0, 2.2);
  batch.addBox('marbleTrim', 5.8, 0.22, 2.1, 0, 0.11, -7.85, 0, 0, 0, 2.0);
  // Dark recessed firebox back masonry
  batch.addBox('cliffRock', 2.6, 2.45, 0.35, 0, 1.25, -8.68, 0, 0, 0, 1.8);
  // Brick chimney breast rising cleanly into the vaulted roof
  batch.addBox('chimneyBrick', 3.6, 6.2, 1.25, 0, 6.9, -8.22, 0, 0, 0, 2.0);
  batch.addBox('plankedPier', 6.1, 0.36, 1.9, 0, 3.88, -7.92, 0, 0, 0, 2.0); // Warm oak mantelpiece

  // Bright Marble-and-Brass Atlantean Guild Crest mounted above mantelpiece
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0, 5.45, -7.56);
  const crestPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.06, 0.12, 16), mats.marbleTrim);
  crestPlate.rotation.x = Math.PI * 0.5;
  crestGroup.add(crestPlate);
  const crestRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.08, 8, 20), warmBrassMat);
  crestRing.position.z = 0.06;
  crestGroup.add(crestRing);
  const crestStarA = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.48, 0.09), warmBrassMat);
  crestStarA.position.z = 0.08;
  crestGroup.add(crestStarA);
  const crestStarB = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 0.09), warmBrassMat);
  crestStarB.position.z = 0.08;
  crestGroup.add(crestStarB);
  group.add(crestGroup);

  // Iron hearth grate + crossed oak firewood logs
  batch.addBox('darkIron', 2.1, 0.16, 0.85, 0, 0.24, -7.92, 0, 0, 0, 1.2);
  batch.addCyl('agedTimber', 0.11, 0.12, 1.45, 7, 0.0, 0.42, -7.92, 0.12, 0.25, Math.PI * 0.46);
  batch.addCyl('agedTimber', 0.1, 0.11, 1.35, 7, 0.05, 0.46, -7.86, -0.15, -0.32, Math.PI * 0.54);

  // Layered Multi-Cone Glowing Hearth Flame (Red-Orange Outer + Amber Mid + Bright Core)
  const fireGroup = new THREE.Group();
  fireGroup.name = 'Guildhall_FireplaceFlame';
  fireGroup.position.set(0, 0.36, -7.92);

  const emberBedMat = new THREE.MeshStandardMaterial({
    color: 0xd93808,
    emissive: new THREE.Color(0xff4408),
    emissiveIntensity: 1.9,
    roughness: 0.65,
  });
  const flameOuterMat = new THREE.MeshStandardMaterial({
    color: 0xff4c12,
    emissive: new THREE.Color(0xff3b08),
    emissiveIntensity: 1.85,
    roughness: 0.35,
    transparent: true,
    opacity: 0.9,
  });
  const flameMidMat = new THREE.MeshStandardMaterial({
    color: 0xff9e1c,
    emissive: new THREE.Color(0xff8c12),
    emissiveIntensity: 2.35,
    roughness: 0.25,
    transparent: true,
    opacity: 0.94,
  });
  const flameCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfff6c4,
    emissive: new THREE.Color(0xffe484),
    emissiveIntensity: 3.0,
    roughness: 0.2,
  });

  // Glowing ember mound
  const emberBed = new THREE.Mesh(new THREE.SphereGeometry(0.68, 8, 5), emberBedMat);
  emberBed.scale.set(1.45, 0.34, 0.72);
  emberBed.position.y = 0.08;
  fireGroup.add(emberBed);

  // Outer red-orange flame tongues
  for (const [fx, fz, rad, fh, rz] of [
    [-0.36, 0.04, 0.32, 1.05, 0.14],
    [0.02, -0.04, 0.42, 1.38, -0.05],
    [0.38, 0.05, 0.3, 0.98, -0.16],
  ]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(rad, fh, 7), flameOuterMat);
    c.position.set(fx, fh * 0.48 + 0.06, fz);
    c.rotation.z = rz;
    fireGroup.add(c);
  }
  // Mid golden-amber flame cones
  for (const [fx, fz, rad, fh, rz] of [
    [-0.18, 0.06, 0.25, 0.86, 0.09],
    [0.18, 0.03, 0.26, 0.96, -0.08],
  ]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(rad, fh, 7), flameMidMat);
    c.position.set(fx, fh * 0.45 + 0.08, fz);
    c.rotation.z = rz;
    fireGroup.add(c);
  }
  // Incandescent bright yellow-white heart core
  const coreCone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 7), flameCoreMat);
  coreCone.position.set(0.0, 0.36, 0.08);
  fireGroup.add(coreCone);
  group.add(fireGroup);

  // Warm Interior Lighting Rig (Fireplace + Chandelier + Vault Uplight + Bright Hemisphere)
  const fireplaceLight = new THREE.PointLight(0xff8a34, 3.8, 22, 1.35);
  fireplaceLight.position.set(0, 1.75, -6.75);
  fireplaceLight.name = 'Guildhall_FireplaceLight';
  group.add(fireplaceLight);

  const chandelierLight = new THREE.PointLight(0xffd28a, 3.6, 30, 1.15);
  chandelierLight.position.set(0, 5.7, -0.35);
  chandelierLight.name = 'Guildhall_ChandelierLight';
  group.add(chandelierLight);

  const vaultFillLight = new THREE.PointLight(0xffe2b0, 2.4, 28, 1.1);
  vaultFillLight.position.set(0, 7.8, 2.4);
  vaultFillLight.name = 'Guildhall_VaultLight';
  group.add(vaultFillLight);

  const interiorAmbient = new THREE.HemisphereLight(0xfff1d8, 0x9c7e5b, 1.15);
  group.add(interiorAmbient);

  // --- Tall Warm Mullioned Clerestory Windows on West & East Walls ---
  const intWinMat = mats.windowDayGlass.clone();
  intWinMat.emissive = new THREE.Color(0xffc970);
  intWinMat.emissiveIntensity = 0.85;
  const intWinGeoms = [];
  for (const wz of [-4.5, 0, 4.5]) {
    for (const side of [-1, 1]) {
      const g = new THREE.BoxGeometry(0.12, 3.2, 1.8);
      g.translate(side * (hallW * 0.5 - 0.34), 4.4, wz);
      intWinGeoms.push(g);
      batch.addBox('marbleTrim', 0.24, 3.5, 2.15, side * (hallW * 0.5 - 0.32), 4.4, wz, 0, 0, 0, 1.8);
    }
  }
  const intWinMesh = new THREE.Mesh(mergeGeometries(THREE, intWinGeoms), intWinMat);
  intWinMesh.name = 'Guildhall_InteriorWindows';
  group.add(intWinMesh);

  // --- Oak Council Table, Bookshelves, Banners & Maritime Globe ---
  batch.addBox('plankedPier', 2.4, 0.16, 6.4, -1.6, 0.96, -1.2, 0, 0, 0, 2.0);
  batch.addBox('agedTimber', 1.8, 0.88, 0.28, -1.6, 0.44, -3.4, 0, 0, 0, 1.5);
  batch.addBox('agedTimber', 1.8, 0.88, 0.28, -1.6, 0.44, 1.0, 0, 0, 0, 1.5);
  batch.addBox('warmPlaster', 1.5, 0.04, 2.2, -1.6, 1.06, -1.2, 0, 0.1, 0, 1.4); // Harbor nautical chart!

  // West wall Guild archive bookshelves
  for (const sz of [-5.2, -1.2, 2.8]) {
    batch.addBox('agedTimber', 0.85, 3.2, 2.8, -11.15, 1.6, sz, 0, 0, 0, 1.8);
    batch.addBox('awningCrimson', 0.2, 2.6, 0.9, -11.45, 5.2, sz, 0, 0, 0, 1.4);
  }
  // Brass maritime globe stand near entrance
  batch.addCyl('agedTimber', 0.22, 0.45, 1.05, 8, -4.6, 0.52, 4.8);
  batch.addSphere('tealPlaster', 0.56, 10, 8, -4.6, 1.52, 4.8);
  const globeRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 6, 18), warmBrassMat);
  globeRing.position.set(-4.6, 1.52, 4.8);
  globeRing.rotation.set(0.3, 0.5, 0.4);
  group.add(globeRing);

  // Grand Southern Entry Double Doors
  batch.addBox('marbleTrim', 3.4, 4.2, 0.32, 0, 2.1, hallD * 0.5 - 0.3, 0, 0, 0, 2.0);
  batch.addBox('warmWoodDoor', 2.8, 3.8, 0.18, 0, 1.9, hallD * 0.5 - 0.32, 0, 0, 0, 1.8);

  // --- 3 Sculpted Articulated Guildhall Residents (Harbor Master, Chartmaker, Archivist) ---
  function addInteriorResident(spec) {
    const npc = new THREE.Group();
    npc.name = `GuildhallResident_${spec.role}`;
    npc.position.set(spec.x, 0, spec.z);
    npc.rotation.y = spec.yaw;

    const coatMat = new THREE.MeshStandardMaterial({ color: spec.coatHex, roughness: 0.78, metalness: 0.04 });
    const cloakMat = new THREE.MeshStandardMaterial({ color: spec.accentHex, roughness: 0.72, metalness: 0.08 });
    const skinMat = new THREE.MeshStandardMaterial({ color: spec.skinHex, roughness: 0.65, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({ color: spec.hairHex, roughness: 0.8, metalness: 0.04 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x352418, roughness: 0.85, metalness: 0.05 });

    // Articulated boots & legs
    for (const lx of [-0.11, 0.11]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.72, 7), bootMat);
      leg.position.set(lx, 0.36, 0);
      npc.add(leg);
    }
    // Coat / robe lower skirt & fitted torso
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.56, 8), coatMat);
    skirt.position.set(0, 0.78, 0);
    npc.add(skirt);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.19, 0.54, 8), coatMat);
    torso.position.set(0, 1.22, 0);
    npc.add(torso);
    // Shoulder mantle / sash accent
    const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.2, 8), cloakMat);
    mantle.position.set(0, 1.4, 0);
    npc.add(mantle);
    // Head & hair / cap
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 8), skinMat);
    head.position.set(0, 1.66, 0);
    npc.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairCap.position.set(0, 1.68, -0.01);
    npc.add(hairCap);
    // Articulated left & right arms (posed naturally toward map/ledger)
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.52, 7), coatMat);
    leftArm.position.set(-0.27, 1.24, 0.1);
    leftArm.rotation.set(-0.48, 0, 0.18);
    npc.add(leftArm);
    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.52, 7), coatMat);
    rightArm.position.set(0.27, 1.24, 0.14);
    rightArm.rotation.set(spec.rightArmPitch ?? -0.68, 0, -0.15);
    npc.add(rightArm);

    // Signature handheld prop
    if (spec.prop === 'spyglass') {
      const spy = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.42, 8), warmBrassMat);
      spy.position.set(0.25, 1.18, 0.42);
      spy.rotation.x = Math.PI * 0.35;
      npc.add(spy);
    } else if (spec.prop === 'scroll') {
      const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.44, 8), mats.warmPlaster);
      scroll.position.set(0.18, 1.14, 0.38);
      scroll.rotation.z = Math.PI * 0.42;
      npc.add(scroll);
    } else if (spec.prop === 'ledger') {
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.24), velvetCarpetMat);
      book.position.set(0.0, 1.16, 0.34);
      book.rotation.x = 0.28;
      npc.add(book);
    }

    group.add(npc);
  }

  // 1. Harbor Master — inspecting the harbor chart on the East side of the council table
  addInteriorResident({
    role: 'HarborMaster',
    x: 0.15,
    z: -1.55,
    yaw: -Math.PI * 0.52,
    coatHex: 0x203b5e,
    accentHex: 0xd8ae4e,
    skinHex: 0xdfb28b,
    hairHex: 0xc9ccd2,
    rightArmPitch: -0.78,
    prop: 'spyglass',
  });
  // 2. Chartmaker — conferring across the council table over nautical maps
  addInteriorResident({
    role: 'Chartmaker',
    x: -3.25,
    z: -0.85,
    yaw: Math.PI * 0.48,
    coatHex: 0x2a6e75,
    accentHex: 0xe6c88a,
    skinHex: 0xd6a47c,
    hairHex: 0x5c3622,
    rightArmPitch: -0.62,
    prop: 'scroll',
  });
  // 3. Guild Archivist — tending the harbor ledger near the globe & shelves
  addInteriorResident({
    role: 'Archivist',
    x: -4.15,
    z: 2.85,
    yaw: 0.65,
    coatHex: 0x7c3138,
    accentHex: 0xd4a14c,
    skinHex: 0xe2b895,
    hairHex: 0x3b2c26,
    rightArmPitch: -0.58,
    prop: 'ledger',
  });

  // --- Atlantean Orichalcum Elevator Shaft & Working Platform (elevatorPlatform) ---
  const elevX = 8.4;
  const elevZ = -6.2;
  // Vertical bronze guide rails extending from floor (y = 0) up to mezzanine (y = 4.2+)
  for (const [rx, rz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) {
    batch.addCyl('darkBronze', 0.09, 0.09, 7.2, 8, elevX + rx, 3.6, elevZ + rz);
  }

  const elevatorPlatform = new THREE.Group();
  elevatorPlatform.name = 'Guildhall_ElevatorPlatform';
  elevatorPlatform.position.set(elevX, 0.14, elevZ);

  const platDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.62, 0.22, 8), warmBrassMat);
  elevatorPlatform.add(platDeck);
  const platInlay = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.24, 8), mats.marbleTrim);
  elevatorPlatform.add(platInlay);
  const railRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 8, 16), warmBrassMat);
  railRing.rotation.x = Math.PI * 0.5;
  railRing.position.y = 0.96;
  elevatorPlatform.add(railRing);
  for (let p = 0; p < 4; p++) {
    const ang = (p / 4) * Math.PI * 2 + Math.PI * 0.25;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.96, 6), warmBrassMat);
    post.position.set(Math.cos(ang) * 1.4, 0.48, Math.sin(ang) * 1.4);
    elevatorPlatform.add(post);
  }
  group.add(elevatorPlatform);

  batch.flushTo(group);

  return {
    group,
    aabbBounds: {
      minX: -10.6,
      maxX: 10.6,
      minZ: -7.6,
      maxZ: 7.6,
    },
    fireplaceLight,
    elevatorPlatform,
  };
}
