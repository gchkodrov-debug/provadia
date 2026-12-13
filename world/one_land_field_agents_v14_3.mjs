/**
 * PROVADIA v15.0 (Amended File 218) — ONE LAND 6 FIELD PILOT AGENTS
 *
 * Pure Browser + Node-safe Three.js ESM module.
 * Stations the 6 canonical Field Pilot Agents across the Opening Quest Arc
 * (W01 The Eternal Archive, W02 The Living Mint, W08 The Time Machine) inside
 * each island's guaranteed-clear central plaza ring (r = 7.4m..9.2m, zero overlap
 * with existing houses, bridges, central monuments, or floating medallions):
 *   - W01: #008 Lyra Thalassos (W01_ARCHIVE_ROTUNDA_STEPS), #011 Kieran Meridian (W01_INDEX_ALCOVE_GATE)
 *   - W02: #017 Tarek Vance (W02_MINT_BRIDGEHEAD),          #025 Caelum Sovereign (W02_HOLLOW_DIE_SANCTUARY)
 *   - W08: #066 Seraphina Nautilus (W08_ANTIKYTHERA_DIAL_PLAZA), #069 Soren Sovereign (W08_RETURNING_FAULT_BRIDGE)
 *
 * Performance & Craft Discipline:
 *   - 2-Tier Distance LOD (< 35m LOD0 articulated Blender 5.3 GLB / sculpted fallback;
 *     35m..145m single-mesh LOD1 sculpted silhouette; > 145m culled).
 *   - <= 12 extra draw calls active at any camera position (shared InstancedMeshes +
 *     proximity-culled nameplates visible only within < 26m).
 *   - Dynamically syncs canonical metadata from ./lib/pilot_interactive_agents.json
 *     in browser while carrying exact 1-for-1 canonical fallback for offline/Node runs.
 *   - Exposes window.PROVADIA_FIELD_AGENTS_V14_3, getNearestFieldAgent(x, z, maxDist),
 *     getAgentSpatialState(num), triggerAgentReturnToStation(num), setSanctuaryMuteMode(bool),
 *     pickAgentFromRaycaster(raycaster), and getStats().
 */

const CANONICAL_FIELD_PILOTS = Object.freeze([
  {
    agentNumber: 8,
    numberTag: '#008',
    agentId: 'AGT-W01-01',
    name: 'Lyra Thalassos',
    role: 'W01 Island Architect',
    tradeCrest: 'ARCHITECT_COMPASS',
    homeIsland: 'W01',
    stationWorld: 'W01',
    anchorId: 'W01_ARCHIVE_ROTUNDA_STEPS',
    filmPackId: 'eternal_archive_library',
    filmId: 'FILM-010',
    toolId: 'W01_ARCHIVE_MEMORY',
    robeHex: 0x1d4e68,
    accentHex: 0x6ce8ff,
    mode: 'STATION_WORK',
    plazaRadius: 8.2,
    angleRad: 0.48,
    patrolSweepRad: 0.0,
    hasConsole: true,
  },
  {
    agentNumber: 11,
    numberTag: '#011',
    agentId: 'AGT-W01-04',
    name: 'Kieran Meridian',
    role: 'W01 Ledger Verifier',
    tradeCrest: 'LEDGER_SEAL',
    homeIsland: 'W01',
    stationWorld: 'W01',
    anchorId: 'W01_INDEX_ALCOVE_GATE',
    filmPackId: 'eternal_archive_library',
    filmId: 'FILM-010',
    toolId: 'W01_ARCHIVE_MEMORY',
    robeHex: 0x264458,
    accentHex: 0x90e4ff,
    mode: 'PATROL_ARC',
    plazaRadius: 8.9,
    angleRad: 2.95,
    patrolSweepRad: 0.52,
    hasConsole: false,
  },
  {
    agentNumber: 17,
    numberTag: '#017',
    agentId: 'AGT-W02-01',
    name: 'Tarek Vance',
    role: 'W02 Island Architect',
    tradeCrest: 'ARCHITECT_COMPASS',
    homeIsland: 'W02',
    stationWorld: 'W02',
    anchorId: 'W02_MINT_BRIDGEHEAD',
    filmPackId: 'coin_31_layers',
    filmId: 'FILM-001',
    toolId: 'W02_MINT_ECONOMICS',
    robeHex: 0x5c3e18,
    accentHex: 0xffd068,
    mode: 'STATION_WORK',
    plazaRadius: 8.6,
    angleRad: -2.28,
    patrolSweepRad: 0.0,
    hasConsole: true,
  },
  {
    agentNumber: 25,
    numberTag: '#025',
    agentId: 'AGT-W02-09',
    name: 'Caelum Sovereign',
    role: 'W02 Sanctuary Keeper',
    tradeCrest: 'ARCHITECT_COMPASS',
    homeIsland: 'W02',
    stationWorld: 'W02',
    anchorId: 'W02_HOLLOW_DIE_SANCTUARY',
    filmPackId: 'coin_31_layers',
    filmId: 'FILM-001',
    toolId: 'W02_MINT_ECONOMICS',
    robeHex: 0x42301a,
    accentHex: 0xffc44d,
    mode: 'PATROL_ARC',
    plazaRadius: 7.8,
    angleRad: 1.05,
    patrolSweepRad: 0.46,
    hasConsole: false,
  },
  {
    agentNumber: 66,
    numberTag: '#066',
    agentId: 'AGT-W07-07',
    name: 'Seraphina Nautilus',
    role: 'W07 Relay Critic (Field Duty on W08 Time Machine)',
    tradeCrest: 'RELAY_PRISM',
    homeIsland: 'W07',
    stationWorld: 'W08',
    anchorId: 'W08_ANTIKYTHERA_DIAL_PLAZA',
    filmPackId: 'antikythera_mechanism',
    filmId: 'FILM-023',
    toolId: 'W08_CHRONOLOGY_NOTARY',
    robeHex: 0x26345c,
    accentHex: 0x70e8ff,
    mode: 'STATION_WORK',
    plazaRadius: 7.6,
    angleRad: 0.72,
    patrolSweepRad: 0.0,
    hasConsole: true,
  },
  {
    agentNumber: 69,
    numberTag: '#069',
    agentId: 'AGT-W08-02',
    name: 'Soren Sovereign',
    role: 'W08 Bridge Sentinel',
    tradeCrest: 'BRIDGE_ARCH',
    homeIsland: 'W08',
    stationWorld: 'W08',
    anchorId: 'W08_RETURNING_FAULT_BRIDGE',
    filmPackId: 'antikythera_mechanism',
    filmId: 'FILM-023',
    toolId: 'W08_CHRONOLOGY_NOTARY',
    robeHex: 0x3b382c,
    accentHex: 0xe8be62,
    mode: 'PATROL_ARC',
    plazaRadius: 8.1,
    angleRad: -1.92,
    patrolSweepRad: 0.44,
    hasConsole: false,
  },
]);

const DEFAULT_ISLAND_CENTERS = Object.freeze({
  W01: { x: -112, y: 8.6, z: 26, deckY: 8.6, radius: 27 },
  W02: { x: 78, y: 5.2, z: 82, deckY: 5.2, radius: 26 },
  W08: { x: 41.17, y: 10.5, z: 193.67, deckY: 10.5, radius: 22 },
});

const LOD0_MAX_DIST = 35.0;
const LOD1_MAX_DIST = 148.0;
const NAMEPLATE_MAX_DIST = 26.0;

function makeSculptedLathe(THREE, pts, segs = 12) {
  const vecs = pts.map(([r, y]) => new THREE.Vector2(Math.max(0.002, r), y));
  const geo = new THREE.LatheGeometry(vecs, segs);
  geo.computeVertexNormals();
  return geo;
}

function createFieldBodyGeometries(THREE) {
  // Exact 1.95m Atlantean humanoid proportions matching w15_agent_body_parts.glb
  const torso = makeSculptedLathe(THREE, [
    [0.01, -0.44],
    [0.27, -0.42],
    [0.24, -0.22],
    [0.19, -0.04],
    [0.23, 0.14],
    [0.26, 0.30],
    [0.18, 0.40],
    [0.09, 0.44],
    [0.01, 0.45],
  ], 12);

  const pauldron = new THREE.TorusGeometry(0.24, 0.068, 7, 14, Math.PI * 1.6);
  pauldron.rotateX(Math.PI * 0.5);
  pauldron.rotateZ(Math.PI * 0.2);

  const head = makeSculptedLathe(THREE, [
    [0.01, -0.15],
    [0.09, -0.13],
    [0.15, -0.04],
    [0.16, 0.05],
    [0.14, 0.13],
    [0.09, 0.18],
    [0.01, 0.195],
  ], 12);

  const arm = makeSculptedLathe(THREE, [
    [0.01, -0.56],
    [0.048, -0.54],
    [0.058, -0.32],
    [0.072, -0.12],
    [0.088, 0.0],
    [0.055, 0.045],
    [0.01, 0.05],
  ], 8);

  const leg = makeSculptedLathe(THREE, [
    [0.01, -0.78],
    [0.066, -0.76],
    [0.068, -0.48],
    [0.088, -0.20],
    [0.102, 0.0],
    [0.06, 0.03],
    [0.01, 0.035],
  ], 8);

  const crest = new THREE.OctahedronGeometry(0.095, 0);

  // Single-mesh ultra-lightweight LOD1 sculpted silhouette (feet at y = 0, height 1.92m -> 1 draw call!)
  const lod1FullBody = makeSculptedLathe(THREE, [
    [0.01, 0.0],
    [0.25, 0.03],
    [0.27, 0.45],
    [0.20, 0.92],
    [0.28, 1.34],
    [0.16, 1.46],
    [0.14, 1.56],
    [0.16, 1.72],
    [0.10, 1.88],
    [0.01, 1.93],
  ], 10);

  // Single-mesh sculpted Field Work Console pedestal + lectern lip (feet at y = 0 -> 1 draw call!)
  const fieldConsole = makeSculptedLathe(THREE, [
    [0.01, 0.0],
    [0.44, 0.04],
    [0.36, 0.16],
    [0.22, 0.34],
    [0.19, 0.88],
    [0.42, 1.06],
    [0.46, 1.18],
    [0.34, 1.24],
    [0.01, 1.25],
  ], 10);

  return { torso, pauldron, head, arm, leg, crest, lod1FullBody, fieldConsole };
}

function makeFieldNameplateTexture(THREE, agent) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, 512, 128);
  const accentCss = '#' + ((agent.accentHex >>> 0) || 0x6ce8ff).toString(16).padStart(6, '0');

  // Deep obsidian-glass pill card with gilded rim
  ctx.fillStyle = 'rgba(10, 18, 30, 0.88)';
  ctx.beginPath();
  ctx.roundRect(10, 12, 492, 104, 18);
  ctx.fill();

  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 12, 492, 104, 18);
  ctx.stroke();

  // Top line: #025 Caelum Sovereign · W02
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff5d8';
  ctx.font = 'bold 29px Georgia, serif';
  const topLine = `${agent.numberTag} ${agent.name} · ${agent.stationWorld}`;
  ctx.fillText(topLine.slice(0, 34), 256, 48);

  // Bottom line: Role + Press F hint
  ctx.fillStyle = accentCss;
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  const shortRole = String(agent.role || 'Field Specialist').replace(/\s*\([^)]*\)/g, '').slice(0, 34);
  ctx.fillText(`${shortRole}  •  [F] Speak`, 256, 88);

  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates the 6 One Land Field Pilot Agents stationed across W01, W02, and W08.
 */
export function createOneLandFieldAgentsV14_3(THREE, mats, islands = [], opts = {}) {
  const m = mats && typeof mats === 'object' ? mats : {};
  const group = new THREE.Group();
  group.name = 'PROVADIA_OneLand_Field_Agents_v14_3';

  const islandByCode = new Map();
  if (Array.isArray(islands)) {
    for (let i = 0; i < islands.length; i += 1) {
      const isl = islands[i];
      const code = String(isl?.worldCode || isl?.id || '').toUpperCase();
      if (code) islandByCode.set(code, isl);
    }
  }

  const geos = createFieldBodyGeometries(THREE);

  // Shared materials (cloned / white-base where per-instance tinted)
  const robeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.46,
    metalness: 0.28,
  });
  const pauldronMat = m.orichalcumGold && typeof m.orichalcumGold.clone === 'function'
    ? m.orichalcumGold.clone()
    : new THREE.MeshStandardMaterial({ color: 0xe6be60, roughness: 0.28, metalness: 0.78 });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xe2ecfa,
    emissive: new THREE.Color(0x28b8e8),
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.55,
  });
  const limbMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.52,
    metalness: 0.34,
  });
  const crestMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x4ae8ff),
    emissiveIntensity: 0.85,
    roughness: 0.22,
    metalness: 0.65,
  });
  const lod1Mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x183850),
    emissiveIntensity: 0.35,
    roughness: 0.44,
    metalness: 0.38,
  });
  const consoleMat = m.darkBronze && typeof m.darkBronze.clone === 'function'
    ? (() => {
      const c = m.darkBronze.clone();
      c.emissive = new THREE.Color(0x1d4d68);
      c.emissiveIntensity = 0.48;
      return c;
    })()
    : new THREE.MeshStandardMaterial({
      color: 0x5c4a32,
      emissive: new THREE.Color(0x1e5c78),
      emissiveIntensity: 0.48,
      roughness: 0.36,
      metalness: 0.72,
    });

  // Build live agent state records anchored cleanly inside W01, W02, W08 central plazas
  const agents = [];
  const consolePositions = [];

  for (let i = 0; i < CANONICAL_FIELD_PILOTS.length; i += 1) {
    const cfg = CANONICAL_FIELD_PILOTS[i];
    const isl = islandByCode.get(cfg.stationWorld) || DEFAULT_ISLAND_CENTERS[cfg.stationWorld];
    const cx = Number(isl?.pos?.x ?? isl?.x ?? 0);
    const cz = Number(isl?.pos?.z ?? isl?.z ?? 0);
    const deckY = Number(isl?.deckY ?? isl?.pos?.y ?? 5.0);
    const maxSafeR = Math.max(6.8, Math.min(cfg.plazaRadius, (Number(isl?.radius ?? 24) * 0.42)));

    const hx = cx + Math.cos(cfg.angleRad) * maxSafeR;
    const hz = cz + Math.sin(cfg.angleRad) * maxSafeR;
    // Face inward toward the island's Living Monument / arriving player plaza
    const homeYaw = Math.atan2(cx - hx, cz - hz);

    let consolePos = null;
    if (cfg.hasConsole) {
      const conR = maxSafeR - 1.15;
      consolePos = {
        x: cx + Math.cos(cfg.angleRad) * conR,
        y: deckY,
        z: cz + Math.sin(cfg.angleRad) * conR,
        yaw: homeYaw,
      };
      consolePositions.push(consolePos);
    }

    agents.push({
      slotIndex: i,
      agentNumber: cfg.agentNumber,
      numberTag: cfg.numberTag,
      agentId: cfg.agentId,
      name: cfg.name,
      role: cfg.role,
      tradeCrest: cfg.tradeCrest,
      homeIsland: cfg.homeIsland,
      stationWorld: cfg.stationWorld,
      anchorId: cfg.anchorId,
      filmPackId: cfg.filmPackId,
      filmId: cfg.filmId,
      toolId: cfg.toolId,
      robeHex: cfg.robeHex,
      accentHex: cfg.accentHex,
      mode: cfg.mode,
      spatialState: cfg.mode, // 'STATION_WORK' | 'PATROL_ARC' | 'RETURNING_TO_STATION'
      islandCenter: { x: cx, y: deckY, z: cz },
      plazaRadius: maxSafeR,
      baseAngleRad: cfg.angleRad,
      patrolSweepRad: cfg.patrolSweepRad,
      homePos: { x: hx, y: deckY, z: hz },
      consolePos,
      x: hx,
      y: deckY,
      z: hz,
      yaw: homeYaw,
      walkPhase: i * 1.15,
      returning: false,
      returnStartPos: null,
      returnProgress: 0,
      lodTier: 1, // 0 = LOD0, 1 = LOD1, 2 = culled
      nameplateSprite: null,
      hitProxy: null,
    });
  }

  const count = agents.length;

  // --- LOD0 Articulated InstancedMeshes (8 meshes, visible ONLY when at least 1 field agent is < 35m!) ---
  const lod0Group = new THREE.Group();
  lod0Group.name = 'FieldAgents_LOD0_Articulated';
  const torsoIM = new THREE.InstancedMesh(geos.torso, robeMat, count);
  const pauldronIM = new THREE.InstancedMesh(geos.pauldron, pauldronMat, count);
  const headIM = new THREE.InstancedMesh(geos.head, headMat, count);
  const armLIM = new THREE.InstancedMesh(geos.arm, limbMat, count);
  const armRIM = new THREE.InstancedMesh(geos.arm, limbMat, count);
  const legLIM = new THREE.InstancedMesh(geos.leg, limbMat, count);
  const legRIM = new THREE.InstancedMesh(geos.leg, limbMat, count);
  const crestIM = new THREE.InstancedMesh(geos.crest, crestMat, count);

  const lod0IMs = [torsoIM, pauldronIM, headIM, armLIM, armRIM, legLIM, legRIM, crestIM];
  for (let i = 0; i < lod0IMs.length; i += 1) {
    lod0IMs[i].frustumCulled = false;
    lod0IMs[i].castShadow = false;
    lod0IMs[i].receiveShadow = false;
    lod0Group.add(lod0IMs[i]);
  }
  torsoIM.castShadow = true;
  headIM.castShadow = true;
  group.add(lod0Group);

  // --- LOD1 Lightweight Single-Mesh InstancedMesh (1 draw call for 35m..148m distant field agents!) ---
  const lod1IM = new THREE.InstancedMesh(geos.lod1FullBody, lod1Mat, count);
  lod1IM.name = 'FieldAgents_LOD1_Silhouette';
  lod1IM.frustumCulled = false;
  lod1IM.castShadow = false;
  lod1IM.receiveShadow = false;
  group.add(lod1IM);

  // --- Shared Field Work Consoles (1 draw call total for W01, W02, W08 consoles!) ---
  const consoleIM = new THREE.InstancedMesh(geos.fieldConsole, consoleMat, Math.max(1, consolePositions.length));
  consoleIM.name = 'FieldAgents_WorkConsoles';
  consoleIM.frustumCulled = false;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < consolePositions.length; i += 1) {
    const cp = consolePositions[i];
    dummy.position.set(cp.x, cp.y, cp.z);
    dummy.rotation.set(0, cp.yaw, 0);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    consoleIM.setMatrixAt(i, dummy.matrix);
  }
  consoleIM.instanceMatrix.needsUpdate = true;
  if (consolePositions.length === 0) consoleIM.visible = false;
  group.add(consoleIM);

  // --- Per-Agent Colors, Proximity-Culled Nameplates, & Invisible Click-to-Talk Raycast Proxies ---
  const tmpColor = new THREE.Color();
  const nameplateGroup = new THREE.Group();
  nameplateGroup.name = 'FieldAgents_Nameplates';
  group.add(nameplateGroup);

  const hitProxyGroup = new THREE.Group();
  hitProxyGroup.name = 'FieldAgents_RaycastProxies';
  const hitProxyGeo = new THREE.CylinderGeometry(0.52, 0.52, 2.05, 8);
  const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitProxies = [];
  group.add(hitProxyGroup);

  for (let i = 0; i < agents.length; i += 1) {
    const ag = agents[i];
    tmpColor.setHex(ag.robeHex);
    torsoIM.setColorAt(i, tmpColor);
    lod1IM.setColorAt(i, tmpColor);

    tmpColor.setHex(ag.robeHex).multiplyScalar(0.84);
    armLIM.setColorAt(i, tmpColor);
    armRIM.setColorAt(i, tmpColor);
    legLIM.setColorAt(i, tmpColor);
    legRIM.setColorAt(i, tmpColor);

    tmpColor.setHex(ag.accentHex);
    crestIM.setColorAt(i, tmpColor);

    const npTex = makeFieldNameplateTexture(THREE, ag);
    const npMat = new THREE.SpriteMaterial({
      map: npTex || null,
      color: npTex ? 0xffffff : ag.accentHex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const npSprite = new THREE.Sprite(npMat);
    npSprite.scale.set(2.55, 0.64, 1);
    npSprite.position.set(ag.x, ag.y + 2.48, ag.z);
    npSprite.visible = false;
    npSprite.userData = { agentNumber: ag.agentNumber, worldCode: ag.stationWorld };
    nameplateGroup.add(npSprite);
    ag.nameplateSprite = npSprite;

    const proxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
    proxy.position.set(ag.x, ag.y + 1.02, ag.z);
    proxy.userData = {
      agentNumber: ag.agentNumber,
      name: ag.name,
      worldCode: ag.stationWorld,
      role: ag.role,
    };
    hitProxyGroup.add(proxy);
    hitProxies.push(proxy);
    ag.hitProxy = proxy;
  }

  for (const im of [torsoIM, armLIM, armRIM, legLIM, legRIM, crestIM, lod1IM]) {
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }

  // --- Browser-Only Asynchronous Blender 5.3 GLB Upgrade (`assets/models/w15_agent_body_parts.glb`) ---
  let glbBodyUpgraded = false;
  let glbPivots = {
    torso: [0, 0.90, 0],
    pauldron: [0, 1.38, 0],
    head: [0, 1.56, 0],
    armL: [-0.28, 1.36, 0],
    armR: [0.28, 1.36, 0],
    legL: [-0.11, 0.78, 0],
    legR: [0.11, 0.78, 0],
    crest: [0, 1.94, 0],
  };

  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

  if (isBrowser && opts.enableGlbUpgrade !== false) {
    const glbUrl = opts.bodyGlbUrl || './models/w15_agents/w15_agent_body_parts.glb';
    (async () => {
      try {
        let GLTFLoaderCtor = opts.GLTFLoader || null;
        if (!GLTFLoaderCtor) {
          try {
            const mod = await import('three/addons/loaders/GLTFLoader.js');
            GLTFLoaderCtor = mod && mod.GLTFLoader;
          } catch (_) {
            try {
              const mod2 = await import('../vendor/three/examples/jsm/loaders/GLTFLoader.js');
              GLTFLoaderCtor = mod2 && mod2.GLTFLoader;
            } catch (_) {
              GLTFLoaderCtor = null;
            }
          }
        }
        if (!GLTFLoaderCtor) return;
        const loader = new GLTFLoaderCtor();
        if (typeof loader.setCrossOrigin === 'function') loader.setCrossOrigin('anonymous');
        const llMgr = window.PROVADIA_LIGHT_LAYER_V22 || null;
        if (llMgr && llMgr.currentTier === 'FEATHER' && document.body && document.body.classList.contains('on-landing')) {
          // On FEATHER front door, keep initial load ultra-light (<= 2 MB); procedural silhouettes stay active until entering city!
          return;
        }
        if (llMgr && typeof llMgr.configureTieredGltfLoader === 'function') {
          await llMgr.configureTieredGltfLoader(loader, null);
        }
        loader.load(
          glbUrl,
          (gltf) => {
            if (!gltf || !gltf.scene) return;
            const byName = {};
            gltf.scene.traverse((obj) => {
              if (obj && obj.isMesh && obj.name) {
                byName[obj.name] = obj;
              }
            });
            const mapping = [
              ['Agent_Torso_Robed', torsoIM, 'torso', [0, 0.88, 0], true],
              ['Agent_Pauldron_Mantle', pauldronIM, 'pauldron', [0, 1.39, 0], false],
              ['Agent_Head_Crowned', headIM, 'head', [0, 1.48, 0], false],
              ['Agent_Arm_L', armLIM, 'armL', [-0.265, 1.38, 0], true],
              ['Agent_Arm_R', armRIM, 'armR', [0.265, 1.38, 0], true],
              ['Agent_Leg_L', legLIM, 'legL', [-0.105, 0.84, 0], true],
              ['Agent_Leg_R', legRIM, 'legR', [0.105, 0.84, 0], true],
              ['Agent_Trade_Crest', crestIM, 'crest', [0, 1.92, 0], true],
            ];
            let swapped = 0;
            for (const [meshName, im, key, pivot, keepTint] of mapping) {
              const src = byName[meshName];
              if (!src || !src.geometry) continue;
              im.geometry = src.geometry;
              if (!keepTint && src.material) {
                im.material = Array.isArray(src.material) ? src.material[0] : src.material;
                im.instanceColor = null;
              }
              glbPivots[key] = pivot;
              swapped += 1;
            }
            if (swapped >= 6) {
              glbBodyUpgraded = true;
            }
          },
          undefined,
          () => { /* keep sculpted LatheGeometry fallback cleanly */ },
        );
      } catch (_) {
        /* keep sculpted LatheGeometry fallback cleanly */
      }
    })();
  }

  // --- Browser-Only Live Sync of ./lib/pilot_interactive_agents.json ---
  if (isBrowser && typeof fetch === 'function' && opts.loadPilotJson !== false) {
    const jsonUrl = opts.pilotJsonUrl || './lib/pilot_interactive_agents.json';
    fetch(jsonUrl)
      .then((res) => (res && res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.pilotAgents)) return;
        for (let i = 0; i < data.pilotAgents.length; i += 1) {
          const rec = data.pilotAgents[i];
          const ag = agents.find((a) => a.agentNumber === Number(rec.agentNumber));
          if (!ag) continue;
          if (rec.name) ag.name = String(rec.name);
          if (rec.role) ag.role = String(rec.role);
          if (rec.anchorId) ag.anchorId = String(rec.anchorId);
          if (rec.filmPackId) ag.filmPackId = String(rec.filmPackId);
          if (rec.filmId) ag.filmId = String(rec.filmId);
          if (rec.toolId) ag.toolId = String(rec.toolId);
          if (ag.hitProxy) {
            ag.hitProxy.userData.name = ag.name;
            ag.hitProxy.userData.role = ag.role;
          }
          const refreshed = makeFieldNameplateTexture(THREE, ag);
          if (refreshed && ag.nameplateSprite && ag.nameplateSprite.material) {
            if (ag.nameplateSprite.material.map) ag.nameplateSprite.material.map.dispose();
            ag.nameplateSprite.material.map = refreshed;
            ag.nameplateSprite.material.needsUpdate = true;
          }
        }
      })
      .catch(() => { /* canonical built-in fallback already active */ });
  }

  // --- Runtime Animation, Distance-LOD, Return-to-Station & Sanctuary Mute ---
  let sanctuaryMuted = false;
  let lod0ActiveCount = 0;
  let lod1ActiveCount = 0;
  let visibleNameplatesCount = 0;
  let elapsedTime = 0;

  const zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  const partMat4 = new THREE.Matrix4();
  const rootMat4 = new THREE.Matrix4();
  const qRoot = new THREE.Quaternion();
  const qPart = new THREE.Quaternion();
  const eulRoot = new THREE.Euler(0, 0, 0, 'YXZ');
  const eulPart = new THREE.Euler(0, 0, 0, 'XYZ');
  const vPos = new THREE.Vector3();
  const vOne = new THREE.Vector3(1, 1, 1);

  function setArticulatedPart(im, index, rx, ry, rz, px, py, pz, pitchX, rollZ) {
    eulPart.set(pitchX, 0, rollZ, 'XYZ');
    qPart.setFromEuler(eulPart);
    vPos.set(px, py, pz);
    partMat4.compose(vPos, qPart, vOne);
    partMat4.premultiply(rootMat4);
    im.setMatrixAt(index, partMat4);
  }

  function update(dt, t, camera = null) {
    const safeDt = typeof dt === 'number' && Number.isFinite(dt) ? Math.min(0.1, Math.max(0, dt)) : 0.016;
    elapsedTime = typeof t === 'number' && Number.isFinite(t) ? t : (elapsedTime + safeDt);

    const hasCam = Boolean(camera && camera.position && Number.isFinite(camera.position.x));
    const camX = hasCam ? camera.position.x : null;
    const camZ = hasCam ? camera.position.z : null;

    lod0ActiveCount = 0;
    lod1ActiveCount = 0;
    visibleNameplatesCount = 0;

    for (let i = 0; i < agents.length; i += 1) {
      const ag = agents[i];

      // 1. Position & locomotion update (smooth return-to-station OR gentle inner-plaza patrol OR station work)
      let isWalking = false;
      if (ag.returning) {
        ag.returnProgress = Math.min(1, ag.returnProgress + safeDt * 0.45);
        const p = ag.returnProgress;
        const smoothP = p * p * (3 - 2 * p);
        const sx = ag.returnStartPos ? ag.returnStartPos.x : ag.x;
        const sz = ag.returnStartPos ? ag.returnStartPos.z : ag.z;
        const nx = sx + (ag.homePos.x - sx) * smoothP;
        const nz = sz + (ag.homePos.z - sz) * smoothP;
        const dx = nx - ag.x;
        const dz = nz - ag.z;
        if (Math.hypot(dx, dz) > 0.002) {
          ag.yaw = Math.atan2(dx, dz);
        }
        ag.x = nx;
        ag.z = nz;
        ag.y = ag.homePos.y;
        isWalking = true;
        if (ag.returnProgress >= 1) {
          ag.returning = false;
          ag.returnStartPos = null;
          ag.spatialState = ag.mode;
        }
      } else if (ag.mode === 'PATROL_ARC' && ag.patrolSweepRad > 0.01) {
        const angVel = 0.24;
        const phase = elapsedTime * angVel + ag.slotIndex * 1.7;
        const ang = ag.baseAngleRad + Math.sin(phase) * ag.patrolSweepRad;
        const nx = ag.islandCenter.x + Math.cos(ang) * ag.plazaRadius;
        const nz = ag.islandCenter.z + Math.sin(ang) * ag.plazaRadius;
        const dx = nx - ag.x;
        const dz = nz - ag.z;
        const step = Math.hypot(dx, dz);
        if (step > 0.0005) {
          ag.yaw = Math.atan2(dx, dz);
          isWalking = true;
        }
        ag.x = nx;
        ag.z = nz;
        ag.y = ag.homePos.y;
        ag.spatialState = 'PATROL_ARC';
      } else {
        ag.x = ag.homePos.x;
        ag.y = ag.homePos.y;
        ag.z = ag.homePos.z;
        ag.yaw = Math.atan2(ag.islandCenter.x - ag.x, ag.islandCenter.z - ag.z) + Math.sin(elapsedTime * 0.4 + i) * 0.14;
        ag.spatialState = 'STATION_WORK';
      }

      if (ag.hitProxy) {
        ag.hitProxy.position.set(ag.x, ag.y + 1.02, ag.z);
      }

      // 2. Distance-LOD selection (< 35m LOD0 articulated, 35m..148m LOD1 silhouette, > 148m culled)
      const camDist = hasCam ? Math.hypot(ag.x - camX, ag.z - camZ) : 18.0;
      const tier = camDist < LOD0_MAX_DIST ? 0 : (camDist < LOD1_MAX_DIST ? 1 : 2);
      ag.lodTier = tier;

      if (tier === 0) {
        lod0ActiveCount += 1;
        const stride = isWalking ? Math.sin(elapsedTime * 4.4 + ag.walkPhase) : 0;
        const workGesture = !isWalking ? Math.sin(elapsedTime * 2.3 + ag.walkPhase) * 0.22 : 0;
        const bobY = isWalking ? Math.abs(stride) * 0.045 : Math.sin(elapsedTime * 1.6 + i) * 0.014;

        eulRoot.set(0, ag.yaw, 0, 'YXZ');
        qRoot.setFromEuler(eulRoot);
        vPos.set(ag.x, ag.y + bobY, ag.z);
        rootMat4.compose(vPos, qRoot, vOne);

        const p = glbPivots;
        setArticulatedPart(torsoIM, i, ag.x, ag.y, ag.z, p.torso[0], p.torso[1], p.torso[2], 0, 0);
        setArticulatedPart(pauldronIM, i, ag.x, ag.y, ag.z, p.pauldron[0], p.pauldron[1], p.pauldron[2], 0, 0);
        setArticulatedPart(headIM, i, ag.x, ag.y, ag.z, p.head[0], p.head[1], p.head[2], Math.sin(elapsedTime * 0.9 + i) * 0.05, 0);
        setArticulatedPart(armLIM, i, ag.x, ag.y, ag.z, p.armL[0], p.armL[1], p.armL[2], isWalking ? stride * 0.48 : (-0.36 + workGesture), 0.06);
        setArticulatedPart(armRIM, i, ag.x, ag.y, ag.z, p.armR[0], p.armR[1], p.armR[2], isWalking ? -stride * 0.48 : (-0.36 - workGesture), -0.06);
        setArticulatedPart(legLIM, i, ag.x, ag.y, ag.z, p.legL[0], p.legL[1], p.legL[2], isWalking ? -stride * 0.42 : 0, 0);
        setArticulatedPart(legRIM, i, ag.x, ag.y, ag.z, p.legR[0], p.legR[1], p.legR[2], isWalking ? stride * 0.42 : 0, 0);
        setArticulatedPart(crestIM, i, ag.x, ag.y, ag.z, p.crest[0], p.crest[1] + Math.sin(elapsedTime * 2.8 + i) * 0.035, p.crest[2], 0, elapsedTime * 0.9);

        lod1IM.setMatrixAt(i, zeroMatrix);
      } else if (tier === 1) {
        lod1ActiveCount += 1;
        for (let k = 0; k < lod0IMs.length; k += 1) {
          lod0IMs[k].setMatrixAt(i, zeroMatrix);
        }
        dummy.position.set(ag.x, ag.y, ag.z);
        dummy.rotation.set(0, ag.yaw, 0);
        dummy.scale.setScalar(1.0);
        dummy.updateMatrix();
        lod1IM.setMatrixAt(i, dummy.matrix);
      } else {
        for (let k = 0; k < lod0IMs.length; k += 1) {
          lod0IMs[k].setMatrixAt(i, zeroMatrix);
        }
        lod1IM.setMatrixAt(i, zeroMatrix);
      }

      // 3. Proximity-culled nameplate (< 26m AND not muted inside puzzle sanctuary)
      if (ag.nameplateSprite) {
        const showNp = !sanctuaryMuted && hasCam && camDist < NAMEPLATE_MAX_DIST;
        ag.nameplateSprite.visible = showNp;
        if (showNp) {
          ag.nameplateSprite.position.set(ag.x, ag.y + 2.48 + Math.sin(elapsedTime * 1.9 + i) * 0.04, ag.z);
          visibleNameplatesCount += 1;
        }
      }
    }

    lod0Group.visible = lod0ActiveCount > 0;
    lod1IM.visible = lod1ActiveCount > 0;

    if (lod0ActiveCount > 0) {
      for (let k = 0; k < lod0IMs.length; k += 1) {
        lod0IMs[k].instanceMatrix.needsUpdate = true;
      }
    }
    if (lod1ActiveCount > 0) {
      lod1IM.instanceMatrix.needsUpdate = true;
    }
  }

  // Initial pose at t = 0
  update(0, 0, null);

  function getNearestFieldAgent(x, z, maxDist = 6.5) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    let best = null;
    let bestDist = Number.isFinite(maxDist) ? maxDist : 6.5;
    for (let i = 0; i < agents.length; i += 1) {
      const ag = agents[i];
      const d = Math.hypot(x - ag.x, z - ag.z);
      if (d < bestDist) {
        bestDist = d;
        best = ag;
      }
    }
    if (!best) return null;
    return {
      agentNumber: best.agentNumber,
      numberTag: best.numberTag,
      agentId: best.agentId,
      name: best.name,
      role: best.role,
      homeIsland: best.homeIsland,
      stationWorld: best.stationWorld,
      anchorId: best.anchorId,
      filmPackId: best.filmPackId,
      filmId: best.filmId,
      toolId: best.toolId,
      dist: Number(bestDist.toFixed(2)),
      position: { x: best.x, y: best.y, z: best.z },
      spatialState: best.spatialState,
    };
  }

  function getAgentSpatialState(agentNumber) {
    const num = Number(agentNumber);
    const ag = agents.find((a) => a.agentNumber === num);
    if (!ag) return null;
    return {
      agentNumber: ag.agentNumber,
      numberTag: ag.numberTag,
      name: ag.name,
      role: ag.role,
      stationWorld: ag.stationWorld,
      homeIsland: ag.homeIsland,
      anchorId: ag.anchorId,
      spatialState: ag.spatialState,
      position: { x: Number(ag.x.toFixed(2)), y: Number(ag.y.toFixed(2)), z: Number(ag.z.toFixed(2)) },
      homePosition: { x: Number(ag.homePos.x.toFixed(2)), y: Number(ag.homePos.y.toFixed(2)), z: Number(ag.homePos.z.toFixed(2)) },
      returning: ag.returning,
      returningProgress: Number(ag.returnProgress.toFixed(3)),
      lodTier: ag.lodTier,
      sanctuaryMuted,
    };
  }

  function triggerAgentReturnToStation(agentNumber) {
    const num = Number(agentNumber);
    const ag = agents.find((a) => a.agentNumber === num);
    if (!ag) return false;
    ag.returning = true;
    ag.returnProgress = 0;
    ag.returnStartPos = { x: ag.x, y: ag.y, z: ag.z };
    ag.spatialState = 'RETURNING_TO_STATION';
    return true;
  }

  function setSanctuaryMuteMode(muted) {
    sanctuaryMuted = Boolean(muted);
    if (sanctuaryMuted) {
      visibleNameplatesCount = 0;
      for (let i = 0; i < agents.length; i += 1) {
        if (agents[i].nameplateSprite) agents[i].nameplateSprite.visible = false;
      }
    }
    return sanctuaryMuted;
  }

  function pickAgentFromRaycaster(raycaster) {
    if (!raycaster || typeof raycaster.intersectObjects !== 'function') return null;
    const hits = raycaster.intersectObjects(hitProxies, false);
    if (!hits || hits.length === 0) return null;
    const first = hits[0];
    const ud = first.object && first.object.userData ? first.object.userData : null;
    if (!ud || !Number.isFinite(ud.agentNumber)) return null;
    return {
      agentNumber: ud.agentNumber,
      name: ud.name,
      worldCode: ud.worldCode,
      role: ud.role,
      distance: Number((first.distance || 0).toFixed(2)),
    };
  }

  function getStats() {
    const extraDrawCallsEstimate =
      (lod0ActiveCount > 0 ? 8 : 0) +
      (lod1ActiveCount > 0 ? 1 : 0) +
      (consolePositions.length > 0 ? 1 : 0) +
      visibleNameplatesCount;
    return {
      fieldPilotAgentsCount: agents.length,
      worldsCovered: ['W01', 'W02', 'W08'],
      agentNumbers: agents.map((a) => a.agentNumber),
      lod0ActiveCount,
      lod1ActiveCount,
      visibleNameplatesCount,
      extraDrawCallsEstimate,
      glbBodyUpgraded,
      sanctuaryMuted,
    };
  }

  const api = {
    group,
    agents,
    update,
    getNearestFieldAgent,
    getAgentSpatialState,
    triggerAgentReturnToStation,
    setSanctuaryMuteMode,
    setSanctuaryMute: setSanctuaryMuteMode,
    isSanctuaryMuted: () => sanctuaryMuted,
    pickAgentFromRaycaster,
    getStats,
  };

  if (isBrowser) {
    window.PROVADIA_FIELD_AGENTS_V14_3 = api;
  }

  return api;
}

export default {
  createOneLandFieldAgentsV14_3,
};
