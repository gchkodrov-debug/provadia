/**
 * PROVADIA Civilization v11.0 — Town 15: AI Workforce City (W15, File 177)
 *
 * Exports:
 *   buildAiCityW15(THREE, mats, holoScreens)
 *     -> { group, buildingsMeta, citizensMeta, screens, update(dt, t, timeOfDay) }
 *
 * Landmarks & Architecture (Atlantis Sunset Craftsmanship Bar):
 *   - Grounded Octagonal Acropolis Forum (y = 2.4) + Elevated Northern Citadel Terrace (y = 5.4)
 *     + Sculpted Coastal Limestone Cliffs & Mediterranean Cypress Gardens
 *   - Governor Muse's Central Command Hall (colonnaded marble rotunda + copper dome + hero Task Board)
 *   - Antigravity Master Builder Citadel Spire (twin rotating orichalcum astrolabe rings)
 *   - 7 Named Swarm Specialist Towers (architect, atmosphere, living-world, infra-server,
 *     services-049, workshop-049, visual-examiner)
 *   - 6 Illuminated House Framework Pavilions (OpenClaw, Hermes, Claude Code, OpenCode, Codex, Pi Agent)
 *   - 3 Live 3D Holographic Task & Chain Screens via holoScreens.createScreen(...)
 *   - 10 Animated Courier Drones carrying glowing task packets along curved flight lanes
 *   - 28 Walking Articulated Engineer Avatars (InstancedMesh, smooth limb swing, glowing datapads at dusk/night)
 */

import { createW15LiveBlueHologramBoard } from './w15_live_blue_hologram_v12_2.mjs';

function makeFallbackMats(THREE, mats) {
  const m = mats && typeof mats === 'object' ? mats : {};
  const std = (color, roughness = 0.82, metalness = 0.06) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  return {
    cobble: m.cobble || std(0x7c766d, 0.80, 0.05),
    ashlarStone: m.ashlarStone || std(0xc9bfa9, 0.84, 0.04),
    marbleTrim: m.marbleTrim || std(0xeae3d4, 0.58, 0.08),
    warmPlaster: m.warmPlaster || std(0xe8dac0, 0.86, 0.02),
    terracottaPlaster: m.terracottaPlaster || std(0xd08056, 0.86, 0.02),
    tealPlaster: m.tealPlaster || std(0x6da1a5, 0.85, 0.03),
    ochrePlaster: m.ochrePlaster || std(0xdfb268, 0.85, 0.02),
    rosePlaster: m.rosePlaster || std(0xd79f8e, 0.86, 0.02),
    slateRoof: m.slateRoof || std(0x3a485b, 0.72, 0.14),
    terracottaRoof: m.terracottaRoof || std(0xb85636, 0.78, 0.05),
    agedTimber: m.agedTimber || std(0x573b27, 0.84, 0.04),
    plankedPier: m.plankedPier || std(0x755d44, 0.85, 0.03),
    orichalcumGold: m.orichalcumGold || std(0xdab054, 0.26, 0.85),
    darkBronze: m.darkBronze || std(0x4a4035, 0.35, 0.78),
    copperDome: m.copperDome || std(0x4b9485, 0.36, 0.66),
    darkIron: m.darkIron || std(0x282d34, 0.42, 0.74),
    chimneyBrick: m.chimneyBrick || std(0x8e4c3b, 0.88, 0.02),
    cliffRock: m.cliffRock || std(0x5f5c56, 0.92, 0.04),
    awningCrimson: m.awningCrimson || std(0xa82a2e, 0.88, 0.02),
    awningTeal: m.awningTeal || std(0x1f6e78, 0.88, 0.02),
    awningAmber: m.awningAmber || std(0xcc8020, 0.88, 0.02),
    foliage: m.foliage || std(0x316232, 0.88, 0.02),
    flowerWarm: m.flowerWarm || std(0xe5683a, 0.82, 0.02),
    flowerViolet: m.flowerViolet || std(0x9060d6, 0.82, 0.02),
    windowDayGlass: m.windowDayGlass || std(0x233b52, 0.18, 0.25),
  };
}

function createWindowMullionMask(THREE) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = '#000000';
  const fw = 9;
  const mw = 6;
  ctx.fillRect(0, 0, s, fw);
  ctx.fillRect(0, s - fw, s, fw);
  ctx.fillRect(0, 0, fw, s);
  ctx.fillRect(s - fw, 0, fw, s);
  ctx.fillRect((s - mw) * 0.5, 0, mw, s);
  ctx.fillRect(0, (s - mw) * 0.5, s, mw);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function buildAiCityW15(THREE, mats, holoScreens) {
  const M = makeFallbackMats(THREE, mats);
  const group = new THREE.Group();
  group.name = 'PROVADIA_Town_W15_AI_Workforce_City';

  function addMesh(parent, geom, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, castShadow = true, receiveShadow = true) {
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    parent.add(mesh);
    return mesh;
  }

  const buildingsMeta = [];
  const screens = [];
  const windowMaterials = [];
  const lanternBulbMats = [];
  const rotatingRings = [];
  const mullionMask = createWindowMullionMask(THREE);

  const makeWindowMat = (threshold, warmHex = 0xe8942c) => {
    const mat = M.windowDayGlass.clone
      ? M.windowDayGlass.clone()
      : new THREE.MeshStandardMaterial({ color: 0x243b52, roughness: 0.18, metalness: 0.25 });
    mat.emissive = new THREE.Color(0x000000);
    mat.emissiveIntensity = 0.0;
    if (mullionMask) {
      mat.emissiveMap = mullionMask;
    }
    windowMaterials.push({ mat, threshold, warmColor: new THREE.Color(warmHex), phase: windowMaterials.length * 1.63 });
    return mat;
  };

  // Luminous data-conduit material inlaid along the Acropolis forum floor
  const conduitMat = new THREE.MeshStandardMaterial({
    color: 0x227f94,
    emissive: new THREE.Color(0x38e4ff),
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.3,
  });

  // ==========================================================================
  // 1. GROUNDED ACROPOLIS FORUM, UPPER CITADEL TERRACE & COASTAL CLIFF BACKDROP
  // ==========================================================================
  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'W15_Acropolis_Terrain';
  group.add(terrainGroup);

  // Main Lower Acropolis Cobblestone Island (y = 2.4 top, seawall down to -1.6)
  addMesh(terrainGroup, new THREE.BoxGeometry(108, 4.0, 78), M.cobble, 0, 0.4, -9, 0, 0, 0, false, true);
  // Carved limestone seawall coping border
  addMesh(terrainGroup, new THREE.BoxGeometry(110, 0.55, 80), M.ashlarStone, 0, 2.25, -9, 0, 0, 0, false, true);
  // Central Forum Marble Octagonal Medallion
  addMesh(terrainGroup, new THREE.CylinderGeometry(14.5, 15.2, 0.24, 8), M.marbleTrim, 0, 2.52, 6, 0, Math.PI / 8, 0, false, true);
  addMesh(terrainGroup, new THREE.RingGeometry(11.6, 12.2, 32), conduitMat, 0, 2.66, 6, -Math.PI * 0.5, 0, 0, false, false);
  // Glowing radial data conduits linking Governor Muse's Hall to all pavilions
  const conduitSpokes = [
    [0, 2.56, 6, 64, 0.45, 0],
    [0, 2.56, -8, 66, 0.45, 0],
    [0, 2.56, 4, 0.45, 42, 0],
    [-20, 2.56, 6, 0.45, 28, 0],
    [20, 2.56, 6, 0.45, 28, 0],
  ];
  for (let i = 0; i < conduitSpokes.length; i++) {
    const [cx, cy, cz, cw, cd] = conduitSpokes[i];
    addMesh(terrainGroup, new THREE.BoxGeometry(cw, 0.08, cd), conduitMat, cx, cy, cz, 0, 0, 0, false, false);
  }

  // Southern Landing Pier & Harbor Steps (z = +30..+44)
  addMesh(terrainGroup, new THREE.BoxGeometry(18, 2.6, 14), M.plankedPier, 0, 0.9, 36.5, 0, 0, 0, true, true);
  addMesh(terrainGroup, new THREE.BoxGeometry(14, 0.45, 2.2), M.marbleTrim, 0, 2.35, 30.2, 0, 0, 0, false, true);
  // Pier mooring pilings
  for (const px of [-8.2, -4.0, 4.0, 8.2]) {
    addMesh(terrainGroup, new THREE.CylinderGeometry(0.32, 0.36, 4.6, 8), M.agedTimber, px, 1.0, 43.0, 0, 0, 0, true, true);
  }

  // Elevated Northern Citadel Terrace (y = 5.4 top, z = -54..-26)
  addMesh(terrainGroup, new THREE.BoxGeometry(102, 5.2, 28), M.ashlarStone, 0, 2.8, -40, 0, 0, 0, true, true);
  addMesh(terrainGroup, new THREE.BoxGeometry(103, 0.42, 29), M.marbleTrim, 0, 5.32, -40, 0, 0, 0, false, true);

  // Twin Grand Marble Stairways connecting Lower Forum (y = 2.4) to Citadel Terrace (y = 5.4)
  for (const sx of [-16, 16]) {
    for (let st = 0; st < 6; st++) {
      addMesh(
        terrainGroup,
        new THREE.BoxGeometry(7.2, 0.52, 1.1),
        M.marbleTrim,
        sx,
        2.65 + st * 0.5,
        -22.4 - st * 0.72,
        0,
        0,
        0,
        true,
        true
      );
    }
    // Stair bronze balustrades
    addMesh(terrainGroup, new THREE.BoxGeometry(0.45, 1.8, 5.2), M.ashlarStone, sx - 3.7, 4.2, -24.5);
    addMesh(terrainGroup, new THREE.BoxGeometry(0.45, 1.8, 5.2), M.ashlarStone, sx + 3.7, 4.2, -24.5);
  }

  // Sculpted Coastal Limestone Cliffs & Cypress Ridges behind North Terrace (no bare slab!)
  const cliffSpecs = [
    [-46, 8.5, -62, 26, 20, 20],
    [-22, 11.5, -66, 28, 26, 22],
    [0, 14.0, -70, 32, 31, 24],
    [22, 11.5, -66, 28, 26, 22],
    [46, 8.5, -62, 26, 20, 20],
    [-58, 5.5, -42, 18, 14, 24],
    [58, 5.5, -42, 18, 14, 24],
  ];
  for (let i = 0; i < cliffSpecs.length; i++) {
    const [cx, cy, cz, cw, ch, cd] = cliffSpecs[i];
    addMesh(terrainGroup, new THREE.BoxGeometry(cw, ch, cd), M.cliffRock, cx, cy, cz, 0, (i % 3 - 1) * 0.12, 0, true, true);
    // Lush Mediterranean greenery crowning each coastal ridge
    addMesh(terrainGroup, new THREE.DodecahedronGeometry(cw * 0.30, 1), M.foliage, cx, cy + ch * 0.52, cz + 1.5, 0, i * 0.7, 0, true, true);
  }

  // Southwest Overlook Headland for the Visual Examiner Spire
  addMesh(terrainGroup, new THREE.CylinderGeometry(9.5, 12.2, 4.4, 10), M.cliffRock, -42, 0.3, 20, 0, 0, 0, true, true);
  addMesh(terrainGroup, new THREE.CylinderGeometry(8.6, 9.2, 0.45, 10), M.marbleTrim, -42, 2.45, 20, 0, 0, 0, false, true);

  // Sculpted Garden Planters, Cypresses & Flower Beds around Forum
  const treePositions = [
    [-44, 2.4, -18], [-44, 2.4, 2], [-14, 2.4, 14], [14, 2.4, 14],
    [44, 2.4, -18], [44, 2.4, 2], [-44, 5.4, -44], [44, 5.4, -44],
    [-20, 5.4, -48], [20, 5.4, -48], [-12, 2.4, 26], [12, 2.4, 26],
  ];
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.30, 2.4, 7);
  const cypressGeo = new THREE.ConeGeometry(1.35, 5.6, 8);
  const planterGeo = new THREE.BoxGeometry(2.6, 0.75, 2.6);
  for (let i = 0; i < treePositions.length; i++) {
    const [tx, ty, tz] = treePositions[i];
    addMesh(terrainGroup, planterGeo, M.ashlarStone, tx, ty + 0.38, tz);
    addMesh(terrainGroup, trunkGeo, M.agedTimber, tx, ty + 1.5, tz);
    addMesh(terrainGroup, cypressGeo, M.foliage, tx, ty + 4.4, tz);
    const flowerMat = i % 2 === 0 ? M.flowerWarm : M.flowerViolet;
    addMesh(terrainGroup, new THREE.BoxGeometry(2.2, 0.38, 2.2), flowerMat, tx, ty + 0.85, tz);
  }

  // ==========================================================================
  // 2. GOVERNOR MUSE'S CENTRAL COMMAND HALL (0, 2.4, -10)
  // ==========================================================================
  const museHall = new THREE.Group();
  museHall.name = 'W15_Governor_Muse_Command_Hall';
  museHall.position.set(0, 2.4, -10);
  group.add(museHall);

  const museWinMat = makeWindowMat(0.12, 0xf2a638);
  // Stepped marble stylobate plinth
  addMesh(museHall, new THREE.CylinderGeometry(11.6, 12.6, 1.4, 12), M.ashlarStone, 0, 0.7, 0);
  addMesh(museHall, new THREE.CylinderGeometry(11.0, 11.4, 0.4, 12), M.marbleTrim, 0, 1.55, 0);
  // Main Rotunda Core
  addMesh(museHall, new THREE.CylinderGeometry(8.6, 8.9, 8.2, 16), M.warmPlaster, 0, 5.8, 0);
  // Illuminated upper drum & arched mullioned clerestory ring
  addMesh(museHall, new THREE.CylinderGeometry(7.2, 7.6, 2.4, 16), M.marbleTrim, 0, 10.9, 0);
  addMesh(museHall, new THREE.CylinderGeometry(7.35, 7.35, 1.45, 16), museWinMat, 0, 10.9, 0, 0, 0, 0, false, false);
  // 12 Classical Perimeter Colonnade Pillars
  const colGeo = new THREE.CylinderGeometry(0.42, 0.48, 7.8, 10);
  for (let c = 0; c < 12; c++) {
    const ang = (c / 12) * Math.PI * 2;
    const cx = Math.cos(ang) * 10.1;
    const cz = Math.sin(ang) * 10.1;
    addMesh(museHall, colGeo, M.marbleTrim, cx, 5.6, cz);
    addMesh(museHall, new THREE.BoxGeometry(1.15, 0.36, 1.15), M.orichalcumGold, cx, 9.6, cz);
  }
  // Ornate Entablature Ring
  addMesh(museHall, new THREE.CylinderGeometry(10.8, 10.8, 0.85, 16), M.marbleTrim, 0, 10.0, 0);
  addMesh(museHall, new THREE.TorusGeometry(10.75, 0.22, 8, 32), M.orichalcumGold, 0, 10.45, 0, Math.PI * 0.5, 0, 0);
  // Ribbed Copper Dome + Golden Lantern Cupola
  addMesh(museHall, new THREE.SphereGeometry(7.4, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), M.copperDome, 0, 11.9, 0);
  addMesh(museHall, new THREE.CylinderGeometry(1.85, 2.1, 2.4, 10), M.orichalcumGold, 0, 19.6, 0);
  addMesh(museHall, new THREE.CylinderGeometry(1.5, 1.5, 1.6, 10), museWinMat, 0, 19.6, 0, 0, 0, 0, false, false);
  addMesh(museHall, new THREE.ConeGeometry(2.1, 2.2, 10), M.orichalcumGold, 0, 21.8, 0);

  // Grand South Portico & Ceremonial Entrance Stairs
  addMesh(museHall, new THREE.BoxGeometry(8.8, 1.4, 4.4), M.marbleTrim, 0, 0.7, 10.8);
  addMesh(museHall, new THREE.BoxGeometry(8.2, 0.7, 2.4), M.marbleTrim, 0, 0.35, 13.8);
  addMesh(museHall, new THREE.BoxGeometry(3.4, 5.2, 0.4), M.agedTimber, 0, 4.3, 8.85);
  addMesh(museHall, new THREE.BoxGeometry(3.8, 5.5, 0.24), M.orichalcumGold, 0, 4.35, 8.72);
  // Portico Mullioned Windows flanking entrance
  addMesh(museHall, new THREE.BoxGeometry(1.8, 3.2, 0.25), museWinMat, -4.6, 5.2, 7.6, 0, -0.45, 0, false, false);
  addMesh(museHall, new THREE.BoxGeometry(1.8, 3.2, 0.25), museWinMat, 4.6, 5.2, 7.6, 0, 0.45, 0, false, false);

  buildingsMeta.push({
    id: 'w15-governor-muse-hall',
    name: "Governor Muse's Central Command Hall",
    category: 'COMMAND_CAPITOL',
    districtZone: 'CENTRAL_FORUM',
    floors: 3,
    pos: { x: 0, y: 2.4, z: -10 },
  });

  // ==========================================================================
  // 3. ANTIGRAVITY MASTER BUILDER SPIRE + 7 SWARM SPECIALIST TOWERS
  // ==========================================================================
  // Antigravity Master Builder Citadel Spire (center northern apex)
  const masterSpire = new THREE.Group();
  masterSpire.name = 'W15_Antigravity_Master_Builder_Spire';
  masterSpire.position.set(0, 5.4, -45);
  group.add(masterSpire);

  const spireWinMat = makeWindowMat(0.18, 0xf0a034);
  addMesh(masterSpire, new THREE.CylinderGeometry(5.6, 6.4, 3.4, 8), M.ashlarStone, 0, 1.7, 0);
  addMesh(masterSpire, new THREE.CylinderGeometry(4.2, 4.9, 14.5, 8), M.warmPlaster, 0, 10.6, 0);
  addMesh(masterSpire, new THREE.CylinderGeometry(4.45, 4.45, 1.8, 8), spireWinMat, 0, 13.5, 0, 0, 0, 0, false, false);
  addMesh(masterSpire, new THREE.CylinderGeometry(4.45, 4.45, 1.8, 8), spireWinMat, 0, 8.2, 0, 0, 0, 0, false, false);
  addMesh(masterSpire, new THREE.CylinderGeometry(4.8, 4.6, 1.0, 8), M.orichalcumGold, 0, 18.2, 0);
  addMesh(masterSpire, new THREE.ConeGeometry(4.6, 7.2, 8), M.copperDome, 0, 22.3, 0);

  // Twin counter-rotating orichalcum astrolabe rings crowning the Master Builder Spire
  const astroRing1 = addMesh(masterSpire, new THREE.TorusGeometry(4.2, 0.22, 10, 32), M.orichalcumGold, 0, 23.5, 0, 0.4, 0, 0, false, false);
  const astroRing2 = addMesh(masterSpire, new THREE.TorusGeometry(3.1, 0.18, 10, 28), M.orichalcumGold, 0, 23.5, 0, -0.5, 0.6, 0, false, false);
  const astroCore = addMesh(masterSpire, new THREE.OctahedronGeometry(1.1, 0), conduitMat, 0, 23.5, 0, 0, 0, 0, false, false);
  rotatingRings.push(
    { mesh: astroRing1, speedY: 0.55, speedX: 0.22 },
    { mesh: astroRing2, speedY: -0.78, speedX: -0.30 },
    { mesh: astroCore, speedY: 1.15, speedX: 0.0 }
  );

  buildingsMeta.push({
    id: 'w15-antigravity-master-builder',
    name: 'Antigravity Master Builder Citadel',
    category: 'MASTER_BUILDER',
    districtZone: 'CITADEL_TERRACE',
    floors: 5,
    pos: { x: 0, y: 5.4, z: -45 },
  });

  // 7 Named Swarm Specialist Towers
  const swarmTowers = [
    { id: 'w15-tower-architect', seat: 'architect', name: 'Architect Specialist Tower', x: -36, y: 5.4, z: -34, h: 14.5, wall: M.warmPlaster, roof: M.terracottaRoof, accent: M.orichalcumGold, thresh: 0.22 },
    { id: 'w15-tower-atmosphere', seat: 'atmosphere', name: 'Atmosphere Observatory Tower', x: -24, y: 5.4, z: -40, h: 15.8, wall: M.tealPlaster, roof: M.copperDome, accent: M.orichalcumGold, thresh: 0.28 },
    { id: 'w15-tower-living-world', seat: 'living-world', name: 'Living-World Society Tower', x: -12, y: 5.4, z: -43, h: 16.2, wall: M.rosePlaster, roof: M.terracottaRoof, accent: M.darkBronze, thresh: 0.35 },
    { id: 'w15-tower-infra-server', seat: 'infra-server', name: 'Infra-Server Conduit Tower', x: 12, y: 5.4, z: -43, h: 16.2, wall: M.ashlarStone, roof: M.slateRoof, accent: M.orichalcumGold, thresh: 0.42 },
    { id: 'w15-tower-services-049', seat: 'services-049', name: 'Services-049 Exchange Tower', x: 24, y: 5.4, z: -40, h: 15.8, wall: M.ochrePlaster, roof: M.copperDome, accent: M.orichalcumGold, thresh: 0.50 },
    { id: 'w15-tower-workshop-049', seat: 'workshop-049', name: 'Workshop-049 Engineering Forge', x: 36, y: 5.4, z: -34, h: 14.5, wall: M.chimneyBrick, roof: M.slateRoof, accent: M.darkBronze, thresh: 0.58 },
    { id: 'w15-tower-visual-examiner', seat: 'visual-examiner', name: 'Visual-Examiner Lens Spire', x: -42, y: 2.4, z: 20, h: 18.5, wall: M.ashlarStone, roof: M.copperDome, accent: M.orichalcumGold, thresh: 0.16, isLensSpire: true },
  ];

  for (let i = 0; i < swarmTowers.length; i++) {
    const tw = swarmTowers[i];
    const tGroup = new THREE.Group();
    tGroup.name = `Swarm_Tower_${tw.seat}`;
    tGroup.position.set(tw.x, tw.y, tw.z);
    group.add(tGroup);

    const wMat = makeWindowMat(tw.thresh, i % 2 === 0 ? 0xea962e : 0xf2ac40);
    // Stone base plinth
    addMesh(tGroup, new THREE.CylinderGeometry(3.2, 3.6, 2.4, 8), M.ashlarStone, 0, 1.2, 0);
    // Octagonal tower shaft
    addMesh(tGroup, new THREE.CylinderGeometry(2.55, 2.95, tw.h, 8), tw.wall, 0, 2.4 + tw.h * 0.5, 0);
    // Two tiers of glowing mullioned windows
    addMesh(tGroup, new THREE.CylinderGeometry(2.74, 2.74, 1.55, 8), wMat, 0, 2.4 + tw.h * 0.42, 0, 0, 0, 0, false, false);
    addMesh(tGroup, new THREE.CylinderGeometry(2.65, 2.65, 1.55, 8), wMat, 0, 2.4 + tw.h * 0.78, 0, 0, 0, 0, false, false);
    // Cornice balcony + Roof Spire
    const topY = 2.4 + tw.h;
    addMesh(tGroup, new THREE.CylinderGeometry(3.25, 2.9, 0.75, 8), M.marbleTrim, 0, topY + 0.35, 0);
    addMesh(tGroup, new THREE.ConeGeometry(3.05, 4.6, 8), tw.roof, 0, topY + 3.0, 0);
    addMesh(tGroup, new THREE.SphereGeometry(0.48, 10, 8), tw.accent, 0, topY + 5.45, 0);

    if (tw.isLensSpire) {
      // Sweeping golden inspection ring & crystal prism on the Examiner Spire
      const lensRing = addMesh(tGroup, new THREE.TorusGeometry(3.5, 0.16, 8, 28), M.orichalcumGold, 0, topY + 1.2, 0, 0.25, 0, 0, false, false);
      addMesh(tGroup, new THREE.OctahedronGeometry(0.95, 0), conduitMat, 0, topY + 6.4, 0, 0, 0, 0, false, false);
      rotatingRings.push({ mesh: lensRing, speedY: 0.72, speedX: 0.0 });
    }

    buildingsMeta.push({
      id: tw.id,
      name: tw.name,
      category: 'SWARM_SPECIALIST_TOWER',
      seat: tw.seat,
      districtZone: tw.isLensSpire ? 'EXAMINER_HEADLAND' : 'CITADEL_TERRACE',
      floors: 4,
      pos: { x: tw.x, y: tw.y, z: tw.z },
    });
  }

  // ==========================================================================
  // 4. 6 ILLUMINATED HOUSE FRAMEWORK PAVILIONS
  // ==========================================================================
  const frameworkPavilions = [
    { id: 'w15-pavilion-openclaw', name: 'OpenClaw Pavilion', x: -32, z: 8, rotY: Math.PI * 0.5, wall: M.terracottaPlaster, roof: M.terracottaRoof, awning: M.awningCrimson, style: 'GABLE', thresh: 0.20 },
    { id: 'w15-pavilion-hermes', name: 'Hermes Pavilion', x: -34, z: -8, rotY: Math.PI * 0.5, wall: M.ochrePlaster, roof: M.slateRoof, awning: M.awningAmber, style: 'COLONNADE', thresh: 0.34 },
    { id: 'w15-pavilion-claude-code', name: 'Claude Code Pavilion', x: -24, z: -20, rotY: 0.58, wall: M.warmPlaster, roof: M.copperDome, awning: M.awningAmber, style: 'DOME', thresh: 0.44 },
    { id: 'w15-pavilion-opencode', name: 'OpenCode Pavilion', x: 32, z: 8, rotY: -Math.PI * 0.5, wall: M.tealPlaster, roof: M.slateRoof, awning: M.awningTeal, style: 'GABLE', thresh: 0.52 },
    { id: 'w15-pavilion-codex', name: 'Codex Pavilion', x: 34, z: -8, rotY: -Math.PI * 0.5, wall: M.ashlarStone, roof: M.terracottaRoof, awning: M.awningCrimson, style: 'SCRIPTORIUM', thresh: 0.66 },
    { id: 'w15-pavilion-pi-agent', name: 'Pi Agent Pavilion', x: 24, z: -20, rotY: -0.58, wall: M.rosePlaster, roof: M.copperDome, awning: M.awningTeal, style: 'PI_ROTUNDA', thresh: 0.78 },
  ];

  for (let i = 0; i < frameworkPavilions.length; i++) {
    const pv = frameworkPavilions[i];
    const pGroup = new THREE.Group();
    pGroup.name = `Framework_Pavilion_${pv.name.replace(/\s+/g, '_')}`;
    pGroup.position.set(pv.x, 2.4, pv.z);
    pGroup.rotation.y = pv.rotY;
    group.add(pGroup);

    const wMat = makeWindowMat(pv.thresh, i % 2 === 0 ? 0xec9830 : 0xf2aa42);

    if (pv.style === 'PI_ROTUNDA' || pv.style === 'DOME') {
      // Sculpted Domed Studio / Pi Rotunda
      addMesh(pGroup, new THREE.CylinderGeometry(5.8, 6.2, 1.1, 12), M.ashlarStone, 0, 0.55, 0);
      addMesh(pGroup, new THREE.CylinderGeometry(5.0, 5.2, 6.4, 12), pv.wall, 0, 4.3, 0);
      addMesh(pGroup, new THREE.CylinderGeometry(5.16, 5.16, 1.85, 12), wMat, 0, 4.8, 0, 0, 0, 0, false, false);
      addMesh(pGroup, new THREE.CylinderGeometry(5.55, 5.3, 0.55, 12), M.marbleTrim, 0, 7.65, 0);
      addMesh(pGroup, new THREE.SphereGeometry(5.1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), pv.roof, 0, 7.85, 0);
      // Portico entrance
      addMesh(pGroup, new THREE.BoxGeometry(3.6, 3.8, 1.8), M.marbleTrim, 0, 3.0, 5.1);
      addMesh(pGroup, new THREE.BoxGeometry(2.1, 3.0, 0.3), M.agedTimber, 0, 2.6, 6.02);
      addMesh(pGroup, new THREE.BoxGeometry(4.2, 0.32, 2.1), pv.awning, 0, 5.05, 5.6, 0.22, 0, 0);
      if (pv.style === 'PI_ROTUNDA') {
        const piRing = addMesh(pGroup, new THREE.TorusGeometry(3.2, 0.16, 8, 28), M.orichalcumGold, 0, 12.6, 0, 0.45, 0, 0, false, false);
        rotatingRings.push({ mesh: piRing, speedY: 0.85, speedX: 0.18 });
      }
    } else {
      // Multi-story Mediterranean-Atlantean Guild Workshop Pavilion
      addMesh(pGroup, new THREE.BoxGeometry(11.6, 1.4, 9.2), M.ashlarStone, 0, 0.7, 0);
      addMesh(pGroup, new THREE.BoxGeometry(10.8, 6.8, 8.4), pv.wall, 0, 4.8, 0);
      // Timber cornice & orichalcum trim
      addMesh(pGroup, new THREE.BoxGeometry(11.4, 0.45, 9.0), M.marbleTrim, 0, 8.35, 0);
      // Pitched Hip/Pyramid Roof
      addMesh(pGroup, new THREE.ConeGeometry(7.9, 3.8, 4), pv.roof, 0, 10.45, 0, 0, Math.PI * 0.25, 0);
      addMesh(pGroup, new THREE.BoxGeometry(4.8, 0.35, 0.45), M.orichalcumGold, 0, 12.3, 0);

      // Front colonnade porch + striped fabric awning + warm timber double door
      for (const px of [-3.6, -1.8, 1.8, 3.6]) {
        addMesh(pGroup, new THREE.CylinderGeometry(0.24, 0.28, 3.8, 8), M.marbleTrim, px, 3.3, 4.85);
      }
      addMesh(pGroup, new THREE.BoxGeometry(8.4, 0.28, 2.2), pv.awning, 0, 5.2, 5.1, 0.24, 0, 0);
      addMesh(pGroup, new THREE.BoxGeometry(2.2, 3.2, 0.28), M.agedTimber, 0, 3.0, 4.24);
      addMesh(pGroup, new THREE.BoxGeometry(2.5, 3.45, 0.18), M.orichalcumGold, 0, 3.05, 4.16);

      // 2-story mullioned windows across front & sides
      for (const wx of [-3.4, 0, 3.4]) {
        addMesh(pGroup, new THREE.BoxGeometry(1.65, 2.1, 0.16), wMat, wx, 6.6, 4.24, 0, 0, 0, false, false);
        if (wx !== 0) {
          addMesh(pGroup, new THREE.BoxGeometry(1.55, 2.0, 0.16), wMat, wx, 3.3, 4.24, 0, 0, 0, false, false);
        }
      }
      for (const side of [-1, 1]) {
        for (const wz of [-2.0, 2.0]) {
          addMesh(pGroup, new THREE.BoxGeometry(0.16, 2.0, 1.55), wMat, side * 5.44, 6.5, wz, 0, 0, 0, false, false);
          addMesh(pGroup, new THREE.BoxGeometry(0.16, 1.9, 1.50), wMat, side * 5.44, 3.4, wz, 0, 0, 0, false, false);
        }
      }

      if (pv.style === 'SCRIPTORIUM') {
        // Twin flanking archive obelisks for Codex Pavilion
        for (const ox of [-6.4, 6.4]) {
          addMesh(pGroup, new THREE.BoxGeometry(0.95, 5.2, 0.95), M.ashlarStone, ox, 2.6, 4.6);
          addMesh(pGroup, new THREE.ConeGeometry(0.68, 1.3, 4), M.orichalcumGold, ox, 5.85, 4.6, 0, Math.PI * 0.25, 0);
        }
      }
    }

    buildingsMeta.push({
      id: pv.id,
      name: pv.name,
      category: 'HOUSE_FRAMEWORK_PAVILION',
      districtZone: pv.x < 0 ? 'WEST_FORUM' : 'EAST_FORUM',
      floors: 2,
      pos: { x: pv.x, y: 2.4, z: pv.z },
    });
  }

  // ==========================================================================
  // 5. 22 ORNATE BRONZE FORUM LANTERNS
  // ==========================================================================
  const lanternCoords = [
    [-10, 2.4, 24], [10, 2.4, 24], [-10, 2.4, 14], [10, 2.4, 14],
    [-10, 2.4, 4], [10, 2.4, 4], [-22, 2.4, 14], [22, 2.4, 14],
    [-22, 2.4, 2], [22, 2.4, 2], [-22, 2.4, -12], [22, 2.4, -12],
    [-14, 2.4, -18], [14, 2.4, -18], [-28, 5.4, -30], [28, 5.4, -30],
    [-14, 5.4, -32], [14, 5.4, -32], [-6, 2.4, 34], [6, 2.4, 34],
    [-34, 2.4, 20], [34, 2.4, 20],
  ];
  const postGeo = new THREE.CylinderGeometry(0.09, 0.14, 3.6, 7);
  const capGeo = new THREE.ConeGeometry(0.34, 0.38, 6);
  const bulbGeo = new THREE.SphereGeometry(0.24, 8, 8);
  const sharedBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: new THREE.Color(0xff9c34),
    emissiveIntensity: 0.0,
    roughness: 0.25,
    metalness: 0.1,
  });
  lanternBulbMats.push(sharedBulbMat);

  for (let i = 0; i < lanternCoords.length; i++) {
    const [lx, ly, lz] = lanternCoords[i];
    addMesh(terrainGroup, postGeo, M.darkBronze, lx, ly + 1.8, lz, 0, 0, 0, true, false);
    addMesh(terrainGroup, bulbGeo, sharedBulbMat, lx, ly + 3.72, lz, 0, 0, 0, false, false);
    addMesh(terrainGroup, capGeo, M.orichalcumGold, lx, ly + 4.02, lz, 0, 0, 0, false, false);
  }

  // ==========================================================================
  // 6. 3 LIVE 3D HOLOGRAPHIC TASK & CHAIN SCREENS
  // ==========================================================================
  if (holoScreens && typeof holoScreens.createScreen === 'function') {
    const sHero = holoScreens.createScreen({
      id: 'W15_Hero_Workforce_Board',
      kind: 'WORKFORCE',
      title: 'W15 AI WORKFORCE · GOVERNOR MUSE COMMAND',
      subtitle: '43 STANDING SEATS · REAL SERVER CYCLES · RELAY LAW',
      worldCode: 'W15',
      townName: 'AI Workforce City',
      width: 12.6,
      height: 7.0,
      position: [0, 14.8, 0.8],
      rotationY: 0,
      accentHex: '#f5c864',
    });
    group.add(sHero);
    screens.push(sHero);

    const sWest = holoScreens.createScreen({
      id: 'W15_Free_Model_Router_Board',
      kind: 'WORKFORCE',
      title: 'W15 4-ROAD FREE MODEL ROUTER',
      subtitle: 'OPENROUTER :FREE · NVIDIA BUILD · OLLAMA · HF ($0 PAID)',
      worldCode: 'W15',
      townName: 'AI Workforce City',
      width: 8.8,
      height: 4.9,
      position: [-18, 6.2, 22],
      rotationY: 0.30,
      pedestal: true,
      pedestalHeight: 1.4,
      accentHex: '#f5c864',
    });
    group.add(sWest);
    screens.push(sWest);

    const sEast = holoScreens.createScreen({
      id: 'W15_Chain_Facility_Board',
      kind: 'BLOCKCHAIN',
      title: 'W15 LOCAL CHAIN FACILITY · LIVE EVM',
      subtitle: 'PROVADIA TESTNET TELEMETRY · ZERO INVENTED NUMBERS',
      worldCode: 'W15',
      townName: 'AI Workforce City',
      width: 8.8,
      height: 4.9,
      position: [18, 6.2, 22],
      rotationY: -0.30,
      pedestal: true,
      pedestalHeight: 1.4,
      accentHex: '#48eeff',
    });
    group.add(sEast);
    screens.push(sEast);
  }

  // ==========================================================================
  // 6B. MONUMENTAL LIVE VOLUMETRIC BLUE HOLOGRAM BOARD (FILE 200 PART 5)
  // ==========================================================================
  const liveBlueHologram = createW15LiveBlueHologramBoard(THREE, {
    name: 'W15_Plaza_Live_Blue_Hologram_Board',
    width: 13.4,
    height: 7.54,
    pedestal: true,
    pedestalHeight: 1.45,
    position: [0, 2.62, 13.5],
    rotationY: 0,
    subtitle: 'HERMES · OPENCLAW · MUSE · OPENCODE · CODEX · PI AGENT · SOLNIK',
    withLight: true,
  });
  group.add(liveBlueHologram.group);
  screens.push(liveBlueHologram.group);
  buildingsMeta.push({
    id: 'w15-live-blue-hologram',
    name: 'W15 Live Autonomous Workforce Blue Hologram Board',
    category: 'LIVE_WORKFORCE_HOLOGRAM',
    districtZone: 'CENTRAL_FORUM',
    floors: 1,
    pos: { x: 0, y: 2.62, z: 13.5 },
  });

  // ==========================================================================
  // 7. 10 ANIMATED COURIER DRONES CARRYING TASK PACKETS
  // ==========================================================================
  const droneGroup = new THREE.Group();
  droneGroup.name = 'W15_Courier_Drones';
  group.add(droneGroup);

  const droneRoutes = [
    { from: [0, 13.5, -6], to: [-30, 11.5, 8], color: 0x48eeff, speed: 0.24 },
    { from: [0, 14.2, -6], to: [-32, 11.8, -8], color: 0xf5c864, speed: 0.21 },
    { from: [0, 13.8, -8], to: [-22, 12.2, -18], color: 0x56f5aa, speed: 0.26 },
    { from: [0, 13.5, -6], to: [30, 11.5, 8], color: 0x48eeff, speed: 0.23 },
    { from: [0, 14.2, -6], to: [32, 11.8, -8], color: 0xf5c864, speed: 0.20 },
    { from: [0, 13.8, -8], to: [22, 12.2, -18], color: 0x56f5aa, speed: 0.25 },
    { from: [0, 17.5, -14], to: [0, 21.5, -42], color: 0xffc864, speed: 0.19 },
    { from: [-24, 17.5, -38], to: [24, 17.5, -38], color: 0x48eeff, speed: 0.16 },
    { from: [-36, 17.0, -32], to: [-40, 18.0, 18], color: 0x56f5aa, speed: 0.17 },
    { from: [36, 17.0, -32], to: [18, 10.5, 20], color: 0xffb855, speed: 0.18 },
  ];

  const droneBodyGeo = new THREE.OctahedronGeometry(0.55, 1);
  const droneRingGeo = new THREE.TorusGeometry(0.92, 0.08, 6, 18);
  const packetGeo = new THREE.BoxGeometry(0.46, 0.46, 0.46);
  const drones = [];

  for (let i = 0; i < droneRoutes.length; i++) {
    const rt = droneRoutes[i];
    const dObj = new THREE.Group();
    dObj.name = `Courier_Drone_${i + 1}`;
    const body = new THREE.Mesh(droneBodyGeo, M.darkBronze);
    body.scale.set(1.2, 0.65, 1.35);
    dObj.add(body);

    const ring = new THREE.Mesh(droneRingGeo, M.orichalcumGold);
    ring.rotation.x = Math.PI * 0.5;
    dObj.add(ring);

    const pktMat = new THREE.MeshBasicMaterial({ color: rt.color });
    const packet = new THREE.Mesh(packetGeo, pktMat);
    packet.position.y = -0.68;
    dObj.add(packet);

    droneGroup.add(dObj);
    drones.push({
      obj: dObj,
      ring,
      packet,
      from: new THREE.Vector3(rt.from[0], rt.from[1], rt.from[2]),
      to: new THREE.Vector3(rt.to[0], rt.to[1], rt.to[2]),
      speed: rt.speed,
      phase: i * 0.67,
      arcH: 3.4 + (i % 3) * 1.4,
    });
  }

  // ==========================================================================
  // 8. 28 WALKING ARTICULATED ENGINEER AVATARS (InstancedMesh — Low Draw Calls)
  // ==========================================================================
  const ENGINEER_COUNT = 28;
  const engineerRoster = [
    ['Lyra Vance', 'Governor Muse Aide', 'CENTRAL_FORUM'],
    ['Tarek Solis', 'OpenClaw Systems Engineer', 'WEST_FORUM'],
    ['Nadia Chen', 'OpenClaw Tooling Architect', 'WEST_FORUM'],
    ['Dorian Vale', 'Hermes Dispatch Engineer', 'WEST_FORUM'],
    ['Sera Lind', 'Hermes Protocol Runner', 'WEST_FORUM'],
    ['Marcus Okafor', 'Claude Code Reasoning Lead', 'WEST_FORUM'],
    ['Elena Rostova', 'Claude Code Critic Auditor', 'WEST_FORUM'],
    ['Kieran Patel', 'OpenCode Maintainer', 'EAST_FORUM'],
    ['Mei-Ling Zhou', 'OpenCode API Steward', 'EAST_FORUM'],
    ['Julian Croft', 'Codex Compiler Engineer', 'EAST_FORUM'],
    ['Amara Diallo', 'Codex Archive Keeper', 'EAST_FORUM'],
    ['Henrik Falk', 'Pi Agent Telemetry Specialist', 'EAST_FORUM'],
    ['Chloe Bennett', 'Pi Agent Sensor Builder', 'EAST_FORUM'],
    ['Soren Kald', 'Master Builder Aide', 'CITADEL_TERRACE'],
    ['Anya Petrova', 'Architect Tower Drafter', 'CITADEL_TERRACE'],
    ['Caleb Brooks', 'Atmosphere Shader Engineer', 'CITADEL_TERRACE'],
    ['Priya Nair', 'Living-World AI Choreographer', 'CITADEL_TERRACE'],
    ['Owen Mercer', 'Infra-Server Node Operator', 'CITADEL_TERRACE'],
    ['Zara Al-Mansoor', 'Services-049 Integrator', 'CITADEL_TERRACE'],
    ['Devon Reyes', 'Workshop-049 SBOM Verifier', 'CITADEL_TERRACE'],
    ['Iris Thorne', 'Visual Examiner Lens Analyst', 'EXAMINER_HEADLAND'],
    ['Gideon Hart', 'Free-Model Router Steward', 'CENTRAL_FORUM'],
    ['Farah Haddad', 'Relay Law Compliance Officer', 'CENTRAL_FORUM'],
    ['Leo Takahashi', 'Keccak-256 Digest Auditor', 'CENTRAL_FORUM'],
    ['Camille Laurent', 'Drone Fleet Coordinator', 'CENTRAL_FORUM'],
    ['Mateo Silva', 'Harbor Ferry Liaison', 'SOUTH_PIER'],
    ['Noor Al-Sabah', 'Chain Facility Clerk', 'EAST_FORUM'],
    ['Rowan Finch', 'Forum Lantern Keeper', 'WEST_FORUM'],
  ];

  // Clean walking paths across lower forum (y = 2.4) & upper citadel terrace (y = 5.4)
  const walkLoops = [
    // Central forum ring around medallion (y = 2.4)
    { y: 2.4, pts: [[-14, 16], [14, 16], [18, 4], [14, -4], [-14, -4], [-18, 4]] },
    // West pavilion promenade (y = 2.4)
    { y: 2.4, pts: [[-22, 16], [-22, -16], [-16, -18], [-16, 14]] },
    // East pavilion promenade (y = 2.4)
    { y: 2.4, pts: [[22, 16], [22, -16], [16, -18], [16, 14]] },
    // South pier & screen walkway (y = 2.4)
    { y: 2.4, pts: [[-14, 24], [14, 24], [5, 36], [-5, 36]] },
    // Upper citadel terrace promenade (y = 5.4)
    { y: 5.4, pts: [[-34, -29], [34, -29], [28, -34], [-28, -34]] },
  ];

  const robePalette = [0x245a78, 0xa84232, 0x2f6d5c, 0x8e6b2a, 0x5c3e78, 0x3a527a, 0x9c563a];
  const skinPalette = [0xf0c9a5, 0xd9a77e, 0xb57d56, 0x8a5a3c, 0xe8bc96];

  const torsoIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.30, 0.78, 8), new THREE.MeshStandardMaterial({ roughness: 0.78 }), ENGINEER_COUNT);
  const headIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.21, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.72 }), ENGINEER_COUNT);
  const armGeo = new THREE.BoxGeometry(0.13, 0.56, 0.13);
  const legGeo = new THREE.BoxGeometry(0.15, 0.66, 0.15);
  const limbMat = new THREE.MeshStandardMaterial({ color: 0x343a44, roughness: 0.82 });
  const armLIM = new THREE.InstancedMesh(armGeo, limbMat, ENGINEER_COUNT);
  const armRIM = new THREE.InstancedMesh(armGeo, limbMat, ENGINEER_COUNT);
  const legLIM = new THREE.InstancedMesh(legGeo, limbMat, ENGINEER_COUNT);
  const legRIM = new THREE.InstancedMesh(legGeo, limbMat, ENGINEER_COUNT);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x62eaff,
    emissive: new THREE.Color(0x48eeff),
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  const padIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.18, 0.05), padMat, ENGINEER_COUNT);

  const imList = [torsoIM, headIM, armLIM, armRIM, legLIM, legRIM, padIM];
  for (let i = 0; i < imList.length; i++) {
    imList[i].castShadow = i < 2;
    imList[i].receiveShadow = false;
    imList[i].frustumCulled = false;
    group.add(imList[i]);
  }

  const citizensMeta = [];
  const engineerStates = [];
  const tmpC = new THREE.Color();

  for (let i = 0; i < ENGINEER_COUNT; i++) {
    const [name, role, zone] = engineerRoster[i];
    const loopIdx = zone === 'CITADEL_TERRACE' ? 4 : zone === 'SOUTH_PIER' ? 3 : i % 4;
    const loop = walkLoops[loopIdx];
    const progress = (i * 0.173) % 1.0;
    const speed = 0.022 + (i % 5) * 0.0045;

    tmpC.setHex(robePalette[i % robePalette.length]);
    torsoIM.setColorAt(i, tmpC);
    tmpC.setHex(skinPalette[i % skinPalette.length]);
    headIM.setColorAt(i, tmpC);

    engineerStates.push({
      loop,
      progress,
      speed,
      dir: i % 2 === 0 ? 1 : -1,
      phase: i * 1.41,
      x: 0,
      y: loop.y,
      z: 0,
      yaw: 0,
    });

    citizensMeta.push({
      id: `w15-eng-${String(i + 1).padStart(2, '0')}`,
      name,
      profession: role,
      homeZone: zone,
      worldCode: 'W15',
    });
  }
  if (torsoIM.instanceColor) torsoIM.instanceColor.needsUpdate = true;
  if (headIM.instanceColor) headIM.instanceColor.needsUpdate = true;

  // Scratch transform helpers for zero-allocation update()
  const dummy = new THREE.Object3D();
  const dronePos = new THREE.Vector3();
  const droneNext = new THREE.Vector3();

  function sampleLoop(loop, prog) {
    const pts = loop.pts;
    const n = pts.length;
    const scaled = (((prog % 1) + 1) % 1) * n;
    const idx = Math.floor(scaled) % n;
    const nextIdx = (idx + 1) % n;
    const frac = scaled - Math.floor(scaled);
    const a = pts[idx];
    const b = pts[nextIdx];
    return {
      x: a[0] + (b[0] - a[0]) * frac,
      z: a[1] + (b[1] - a[1]) * frac,
      dx: b[0] - a[0],
      dz: b[1] - a[1],
    };
  }

  function update(dt, t, timeOfDay) {
    const safeDt = Math.min(Math.max(Number(dt) || 0, 0), 0.1);
    const elapsed = typeof t === 'number' && Number.isFinite(t) ? t : 0;
    const tod = String(timeOfDay || 'SUNSET').trim().toUpperCase();

    const duskFactor = tod === 'NIGHT' ? 1.0 : tod === 'SUNSET' ? 0.78 : tod === 'SUNRISE' ? 0.42 : 0.0;

    // 1. Clamped warm amber-honey window ignition (never blown out to flat white!)
    for (let i = 0; i < windowMaterials.length; i++) {
      const w = windowMaterials[i];
      if (duskFactor <= 0.01) {
        w.mat.emissive.setHex(0x000000);
        w.mat.emissiveIntensity = 0.0;
      } else {
        const lit = duskFactor >= w.threshold - 0.10 ? 1.0 : 0.25;
        const flicker = 0.92 + 0.08 * Math.sin(elapsed * 2.8 + w.phase);
        w.mat.emissive.copy(w.warmColor);
        w.mat.emissiveIntensity = Math.min(1.12, lit * (0.68 + 0.36 * duskFactor) * flicker);
      }
    }

    // 2. Street lanterns, data conduits & engineer datapads
    const lanternGlow = tod === 'NIGHT' ? 2.2 : tod === 'SUNSET' ? 1.7 : tod === 'SUNRISE' ? 0.75 : 0.0;
    for (let i = 0; i < lanternBulbMats.length; i++) {
      lanternBulbMats[i].emissiveIntensity = lanternGlow;
    }
    conduitMat.emissiveIntensity = (0.45 + 0.65 * duskFactor) * (0.88 + 0.12 * Math.sin(elapsed * 2.2));
    padMat.emissiveIntensity = 0.35 + 1.15 * duskFactor;

    // 3. Rotating astrolabe, Pi-rotunda & Examiner lens rings
    for (let i = 0; i < rotatingRings.length; i++) {
      const rr = rotatingRings[i];
      rr.mesh.rotation.y += safeDt * rr.speedY;
      if (rr.speedX) rr.mesh.rotation.x += safeDt * rr.speedX;
    }

    // 4. Animate 10 Courier Drones along smooth elevated parabolic task corridors
    for (let i = 0; i < drones.length; i++) {
      const dr = drones[i];
      const raw = (elapsed * dr.speed + dr.phase) % 2.0;
      const u = raw <= 1.0 ? raw : 2.0 - raw;
      const uNext = Math.min(1.0, Math.max(0.0, raw <= 1.0 ? u + 0.02 : u - 0.02));

      dronePos.lerpVectors(dr.from, dr.to, u);
      dronePos.y += Math.sin(u * Math.PI) * dr.arcH + Math.sin(elapsed * 3.0 + dr.phase) * 0.28;

      droneNext.lerpVectors(dr.from, dr.to, uNext);
      droneNext.y += Math.sin(uNext * Math.PI) * dr.arcH;

      dr.obj.position.copy(dronePos);
      dr.obj.lookAt(droneNext);
      dr.ring.rotation.z = elapsed * 4.5 + dr.phase;
      dr.packet.rotation.y = elapsed * 2.2 + dr.phase;
    }

    // 5. Animate 28 Walking Articulated Engineer Avatars
    for (let i = 0; i < ENGINEER_COUNT; i++) {
      const st = engineerStates[i];
      st.progress = (st.progress + st.dir * st.speed * safeDt + 1.0) % 1.0;
      const sample = sampleLoop(st.loop, st.progress);
      st.x = sample.x;
      st.z = sample.z;
      const dx = sample.dx * st.dir;
      const dz = sample.dz * st.dir;
      st.yaw = Math.atan2(dx, dz);

      const gait = Math.sin(elapsed * 6.2 + st.phase);
      const bob = Math.abs(gait) * 0.05;
      const baseY = st.y + bob;
      const cosY = Math.cos(st.yaw);
      const sinY = Math.sin(st.yaw);

      // Torso
      dummy.position.set(st.x, baseY + 1.02, st.z);
      dummy.rotation.set(0, st.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      torsoIM.setMatrixAt(i, dummy.matrix);

      // Head
      dummy.position.set(st.x, baseY + 1.62, st.z);
      dummy.updateMatrix();
      headIM.setMatrixAt(i, dummy.matrix);

      // Left & Right Arms
      dummy.position.set(st.x + cosY * 0.30, baseY + 1.04, st.z - sinY * 0.30);
      dummy.rotation.set(gait * 0.45, st.yaw, 0);
      dummy.updateMatrix();
      armLIM.setMatrixAt(i, dummy.matrix);

      // Right arm holds glowing datapad forward slightly
      dummy.position.set(st.x - cosY * 0.30, baseY + 1.06, st.z + sinY * 0.30);
      dummy.rotation.set(-0.55 - gait * 0.15, st.yaw, 0);
      dummy.updateMatrix();
      armRIM.setMatrixAt(i, dummy.matrix);

      // Glowing handheld datapad
      dummy.position.set(st.x - cosY * 0.26 + sinY * 0.34, baseY + 1.05, st.z + sinY * 0.26 + cosY * 0.34);
      dummy.rotation.set(-0.45, st.yaw, 0);
      dummy.updateMatrix();
      padIM.setMatrixAt(i, dummy.matrix);

      // Left & Right Legs
      dummy.position.set(st.x + cosY * 0.13, baseY + 0.36, st.z - sinY * 0.13);
      dummy.rotation.set(-gait * 0.55, st.yaw, 0);
      dummy.updateMatrix();
      legLIM.setMatrixAt(i, dummy.matrix);

      dummy.position.set(st.x - cosY * 0.13, baseY + 0.36, st.z + sinY * 0.13);
      dummy.rotation.set(gait * 0.55, st.yaw, 0);
      dummy.updateMatrix();
      legRIM.setMatrixAt(i, dummy.matrix);
    }

    for (let i = 0; i < imList.length; i++) {
      imList[i].instanceMatrix.needsUpdate = true;
    }

    // 6. Animate monumental Live Blue Hologram Board (scanline, emitter beams & rising cyan particles)
    if (liveBlueHologram && typeof liveBlueHologram.update === 'function') {
      liveBlueHologram.update(safeDt, elapsed);
    }
  }

  // Run one initial layout frame so all 28 engineers & 10 drones are positioned before frame 1
  update(0.016, 0.0, 'SUNSET');

  return {
    group,
    buildingsMeta,
    citizensMeta,
    screens,
    liveBlueHologram,
    update,
  };
}
