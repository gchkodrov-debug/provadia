/**
 * PROVADIA — FILE 213: W15 238 SCULPTED AGENT BODIES, WALKING, WORKING & LIVE TALK (v14.2)
 *
 * Brings ALL 238 permanent PROVADIA agents into W15 Agents' City at Atlantis Sunset:
 *   - #001 Solnik MCR-0150 Keeper (canonical sculpted GLB at (0, 2.4, 8.5) before 3-Layer Blue Hologram)
 *   - #002–#007 Six Named Captains (Hermes, OpenClaw, Muse, OpenCode, Codex, Pi Agent) in sculpted Hero Captain armor
 *   - #008–#238 231 Island Specialists across W01–W29 in 8 instanced sculpted body layers (8 draw calls total!)
 *   - 29 Illuminated Island Work Stations (W01–W29) crowned with real File 211 Film-Mined frame_0075.jpg plaques
 *   - 238 Readable Floating Nameplates with smart 4K LOD
 *   - 100% REAL VPS Live Talk Visualization (ZERO fake chatter!):
 *       * Polls GET /api/workforce/agents & GET /api/workforce/exchanges
 *       * Luminous golden-cyan arching light-beam + streaming light packets between conversing pair
 *       * Radiant lit nameplates + glowing floor rings beneath both conversing agents
 *       * Crisp 4K-legible dark-luxury #04070d glassmorphism Chat Bubble carrying ACTUAL VPS Shared Board message
 *       * Up to 12 recent real exchanges rendered as fading translucent golden-cyan history threads
 *
 * Pure ES Module (Browser + Node headless safe; zero bare top-level imports).
 * Exports:
 *   - createW15AgentsEmbodiedV14_2(THREE, mats, opts)
 *   - buildCanonicalRoster238Client()
 *   - WORLD_29_FILM_PACKS_V14_1
 */

export const WORLD_29_FILM_PACKS_V14_1 = Object.freeze({
  W01: { worldName: 'The Eternal Archive', instrument: 'The Unending Leaf', packId: 'eternal_archive_library', colorHex: 0xd9a84e },
  W02: { worldName: 'The Living Mint', instrument: 'The Hollow Die', packId: 'coin_31_layers', colorHex: 0xf0c975 },
  W03: { worldName: 'The Umbrella Galaxy', instrument: 'The Common Vault', packId: 'clockwork_observatory', colorHex: 0x4ca68a },
  W04: { worldName: 'The Living Agora', instrument: 'The Many-Mouthed Stone', packId: 'atlantean_citadel', colorHex: 0x3b8ea5 },
  W05: { worldName: 'Chamber of Possibilities', instrument: 'The Third Threshold', packId: 'three_portals_hall', colorHex: 0x6b7fd7 },
  W06: { worldName: 'The Software Factory', instrument: 'The Mother Seam', packId: 'engineering_factory', colorHex: 0xc9643b },
  W07: { worldName: 'Observatory Intelligence', instrument: 'The Eclipse Well', packId: 'harmonic_atlas_bronze', colorHex: 0xd99b44 },
  W08: { worldName: 'The Time Machine', instrument: 'The Returning Fault', packId: 'antikythera_mechanism', colorHex: 0xb88948 },
  W09: { worldName: 'The Chamber of Trust', instrument: 'The Witness Fracture', packId: 'lycurgus_dichroic_cup', colorHex: 0x3f9e92 },
  W10: { worldName: 'Intelligence Universe', instrument: 'The Hollow Knot', packId: 'glowing_orb_oracle', colorHex: 0x5c7ce6 },
  W11: { worldName: 'The Underground Mine', instrument: 'The Vein Eater', packId: 'subterranean_mine', colorHex: 0xc47b3b },
  W12: { worldName: 'The Space Worlds', instrument: 'The Far Shore', packId: 'saqqara_bird_instrument', colorHex: 0x4f68a8 },
  W13: { worldName: 'Social Media Universe', instrument: 'The Bronze Murmuration', packId: 'worlds_29_come_alive', colorHex: 0xd47d5a },
  W14: { worldName: 'The Software Hospital', instrument: 'The Suture Engine', packId: 'bioenergy_hospital', colorHex: 0x3cb892 },
  W15: { worldName: 'The AI Workforce', instrument: 'The Walking Mandate', packId: 'quantum_ai_core', colorHex: 0x38d8f5 },
  W16: { worldName: 'Web3 Services', instrument: 'The Passage Stone', packId: 'subterranean_mechanism_entry', colorHex: 0x2d7d9a },
  W17: { worldName: 'The Idea Foundry', instrument: 'The Seed of Arguments', packId: 'talos_bronze_automaton', colorHex: 0xc26e44 },
  W18: { worldName: 'Sovereign Estates & Digital City', instrument: 'The Folded Acre', packId: 'ancient_town_4k_walkthrough', colorHex: 0x4d9e6b },
  W19: { worldName: 'Global Merchant Alliance', instrument: 'The Covenant Hem', packId: 'orichalcum_alloy_relic', colorHex: 0xd69b42 },
  W20: { worldName: 'Wallet, Exchange & DeFi Universe', instrument: 'The Divided Tide', packId: 'living_coin_cyan_activation', colorHex: 0xe2b34c },
  W21: { worldName: 'Blockchain Nervous System', instrument: 'The Root of Echoes', packId: 'zhang_heng_seismoscope', colorHex: 0x8668d9 },
  W22: { worldName: 'Eternal Gallery of NFTs', instrument: 'The Portrait in Air', packId: 'spread_coin_founder_cut', colorHex: 0x4da892 },
  W23: { worldName: 'The Eternal Builders', instrument: 'The Bridge That Walks', packId: 'roman_dodecahedron', colorHex: 0xb85e3e },
  W24: { worldName: 'The Infinite Academy', instrument: 'The Twin Rain', packId: 'ancient_living_book', colorHex: 0x628bc4 },
  W25: { worldName: 'The Eternal Spellforge', instrument: 'The Verb Comb', packId: 'ripley_alchemical_scroll', colorHex: 0x7c60c4 },
  W26: { worldName: 'The Vault of Eternity', instrument: 'The Strata Seal', packId: 'ancient_time_vault', colorHex: 0xc29242 },
  W27: { worldName: 'The Crystal Dominion', instrument: 'The Crystal Grammar', packId: 'crystal_dominion', colorHex: 0x9970e6 },
  W28: { worldName: 'Constellation of Minds', instrument: 'The Listening Harp', packId: 'bioenergy_prism_instrument', colorHex: 0x5aa4e0 },
  W29: { worldName: 'The Sovereign Shield', instrument: 'The Unbroken Brow', packId: 'shamir_green_artifact', colorHex: 0x439c73 },
});

const HERO_WORLDS_9 = new Set(['W01', 'W02', 'W04', 'W06', 'W18', 'W20', 'W21', 'W29']);
const EIGHT_AGENT_WORLDS = new Set([
  'W03', 'W05', 'W07', 'W08', 'W09', 'W10', 'W11', 'W12',
  'W13', 'W14', 'W16', 'W17', 'W19', 'W22', 'W23', 'W24',
]);

const ISLAND_ROLES = Object.freeze([
  'Island Architect',
  'Bridge Sentinel',
  'Room Auditor',
  'Ledger Verifier',
  'Archivist',
  'Market & Telemetry Watcher',
  'Relay Critic',
  'Atmosphere & Update Steward',
  'Sanctuary Keeper',
  'Hologram Conduit Steward',
]);

const FIRST_NAMES = Object.freeze([
  'Lyra', 'Cyrus', 'Thalia', 'Darius', 'Nereia', 'Orion', 'Selene', 'Cassian', 'Aria', 'Tarek',
  'Mirella', 'Vesper', 'Kieran', 'Elowen', 'Soren', 'Zara', 'Alaric', 'Isla', 'Ronan', 'Freya',
  'Leander', 'Calista', 'Evander', 'Nyx', 'Gideon', 'Rowan', 'Seraphina', 'Bastian', 'Corinna', 'Lucian',
  'Valeria', 'Zephyr', 'Aurelia', 'Malakai', 'Tamsin', 'Nikolai', 'Sable', 'Torin', 'Opal', 'Dante',
  'Linnea', 'Caelum', 'Veda', 'Stellan', 'Marisol', 'Bram', 'Kallisto', 'Eamon', 'Yara', 'Quentin',
]);

const SURNAMES = Object.freeze([
  'Thalassos', 'Vance', 'Korr', 'Solari', 'Maris', 'Drakon', 'Aethel', 'Nautilus', 'Voss', 'Halite',
  'Pelage', 'Orichal', 'Sovereign', 'Cinder', 'Lumen', 'Meridian', 'Archon', 'Veritas', 'Tideborn', 'Stratos',
  'Pyre', 'Crystallis', 'Elysian', 'Balkan', 'Astrolabe', 'Chronos', 'Aegis', 'Helios', 'Citadel',
]);

const TRADE_CREST_COLORS = Object.freeze([
  0xf5c864, // Orichalcum Gold
  0x48ecff, // Hologram Cyan
  0x52eab8, // Emerald Bio-Energy
  0xff9c48, // Foundry Amber
  0xb48cff, // Crystal Violet
  0xe86458, // Crimson Sentinel
  0x78b4ff, // Observatory Sapphire
  0xf5e2a8, // Archive Ivory
]);

const CAPTAIN_SPECS = Object.freeze([
  { agentNumber: 2, name: 'Hermes', role: 'Chain 777111 & Market Sentinel', worldCode: 'W15', capeHex: 0xf0c975, accentHex: 0xffdf80, pos: [-6.2, 2.4, 15.2], yaw: 0.28 },
  { agentNumber: 3, name: 'OpenClaw', role: 'Solana Read-Only & Security Auditor', worldCode: 'W15', capeHex: 0xc94246, accentHex: 0xff7068, pos: [-10.0, 2.4, 16.8], yaw: 0.45 },
  { agentNumber: 4, name: 'Muse', role: 'Civilization Governor & OAuth Steward', worldCode: 'W15', capeHex: 0xe6b84c, accentHex: 0xffe49e, pos: [-3.2, 2.4, 14.6], yaw: 0.14 },
  { agentNumber: 5, name: 'OpenCode', role: '29-World & 175-Room Integrity Engineer', worldCode: 'W15', capeHex: 0x268da6, accentHex: 0x48ecff, pos: [3.2, 2.4, 14.6], yaw: -0.14 },
  { agentNumber: 6, name: 'Codex', role: 'Contract & Artifact Synthesizer', worldCode: 'W15', capeHex: 0x4266b8, accentHex: 0x7cb0ff, pos: [6.2, 2.4, 15.2], yaw: -0.28 },
  { agentNumber: 7, name: 'Pi Agent', role: 'Cross-Agent Relay Critic & Board Verifier', worldCode: 'W15', capeHex: 0x2b8c6e, accentHex: 0x58eab8, pos: [10.0, 2.4, 16.8], yaw: -0.45 },
]);

function countForWorld(code) {
  if (code === 'W15') return 10;
  if (HERO_WORLDS_9.has(code)) return 9;
  if (EIGHT_AGENT_WORLDS.has(code)) return 8;
  return 7;
}

/**
 * Builds the exact canonical 238-agent numbered roster (#001..#238) matching
 * vps_api_server/provadia_archipelago_232_crew_v13.mjs 1-for-1:
 *   #001 Solnik MCR-0150 Keeper
 *   #002..#007 Six Named Captains (Hermes, OpenClaw, Muse, OpenCode, Codex, Pi Agent)
 *   #008..#010 Three W15 Specialists (Kael Stratos, Nadia Meridian, Orin Lumen)
 *   #011..#238 228 Specialists across W01..W14 and W16..W29
 */
export function buildCanonicalRoster238Client() {
  const roster = [];

  // #001 Solnik Keeper
  roster.push({
    agentNumber: 1,
    agentId: 'AGT-W15-07',
    name: 'Solnik',
    displayName: 'SOLNIK MCR-0150',
    role: 'Truthful Status Reporter (MCR-0150)',
    worldCode: 'W15',
    isSolnik: true,
    isCaptain: false,
    tradeIndex: 0,
    activityState: 'WORKING',
    workStationWorld: 'W15',
    partnerNumber: null,
    lastOutput: 'Standing watch at W15 Hologram Sanctuary',
  });

  // #002..#007 Six Named Captains
  for (let i = 0; i < CAPTAIN_SPECS.length; i += 1) {
    const c = CAPTAIN_SPECS[i];
    roster.push({
      agentNumber: c.agentNumber,
      agentId: `AGT-W15-${String(i + 1).padStart(2, '0')}`,
      name: c.name,
      displayName: c.name,
      role: c.role,
      worldCode: 'W15',
      isSolnik: false,
      isCaptain: true,
      capeHex: c.capeHex,
      accentHex: c.accentHex,
      tradeIndex: (i + 1) % 8,
      activityState: 'WORKING',
      workStationWorld: 'W15',
      partnerNumber: null,
      lastOutput: 'Coordinating 29-island swarm',
    });
  }

  // #008..#010 W15 Specialists
  const w15Specialists = [
    { agentNumber: 8, agentId: 'AGT-W15-08', name: 'Kael Stratos', role: 'W15 Bridge Sentinel' },
    { agentNumber: 9, agentId: 'AGT-W15-09', name: 'Nadia Meridian', role: 'W15 Room & Queue Auditor' },
    { agentNumber: 10, agentId: 'AGT-W15-10', name: 'Orin Lumen', role: 'W15 Hologram Conduit Steward' },
  ];
  for (let i = 0; i < w15Specialists.length; i += 1) {
    const s = w15Specialists[i];
    roster.push({
      agentNumber: s.agentNumber,
      agentId: s.agentId,
      name: s.name,
      displayName: s.name,
      role: s.role,
      worldCode: 'W15',
      isSolnik: false,
      isCaptain: false,
      tradeIndex: (i + 2) % 8,
      activityState: i % 2 === 0 ? 'WORKING' : 'WALKING',
      workStationWorld: 'W15',
      partnerNumber: null,
      lastOutput: 'Monitoring W15 forum conduits',
    });
  }

  // #011..#238 Specialists across W01..W14 and W16..W29
  let num = 11;
  let nameCursor = 0;
  for (let i = 0; i < 29; i += 1) {
    const code = `W${String(i + 1).padStart(2, '0')}`;
    if (code === 'W15') continue;
    const targetCount = countForWorld(code);
    for (let j = 0; j < targetCount; j += 1) {
      const fn = FIRST_NAMES[(nameCursor + j * 3) % FIRST_NAMES.length];
      const sn = SURNAMES[(i + j * 5) % SURNAMES.length];
      nameCursor += 1;
      const role = ISLAND_ROLES[j % ISLAND_ROLES.length];
      roster.push({
        agentNumber: num,
        agentId: `AGT-${code}-${String(j + 1).padStart(2, '0')}`,
        name: `${fn} ${sn}`,
        displayName: `${fn} ${sn}`,
        role: `${code} ${role}`,
        worldCode: code,
        isSolnik: false,
        isCaptain: false,
        tradeIndex: j % 8,
        activityState: j < 3 ? 'WORKING' : 'WALKING',
        workStationWorld: code,
        partnerNumber: null,
        lastOutput: `Standing watch on ${code}`,
      });
      num += 1;
    }
  }

  return roster;
}

// ============================================================================
// SCULPTED HUMANOID GEOMETRY BUILDERS (ZERO CRUDE BOXES OR CYLINDERS!)
// Smooth LatheGeometry & beveled organic Atlantean-cybernetic silhouettes
// used immediately on frame 0 / Node and seamlessly upgraded by Blender 5.3 GLBs!
// ============================================================================

function makeSculptedLathe(THREE, pts, segs = 14) {
  const vecs = pts.map(([r, y]) => new THREE.Vector2(Math.max(0.002, r), y));
  const geo = new THREE.LatheGeometry(vecs, segs);
  geo.computeVertexNormals();
  return geo;
}

function createSculptedFallbackGeometries(THREE) {
  // 1. Tapered Atlantean Robed Torso (flared hem -> cinched waist -> broad sculpted chest -> collar)
  const agentTorso = makeSculptedLathe(THREE, [
    [0.01, -0.44],
    [0.27, -0.42],
    [0.24, -0.22],
    [0.19, -0.04],
    [0.23, 0.14],
    [0.26, 0.30],
    [0.18, 0.40],
    [0.09, 0.44],
    [0.01, 0.45],
  ], 14);

  // 2. Sculpted Crowned Head (chin -> cheekbones -> brow -> Atlantean circlet crown)
  const agentHead = makeSculptedLathe(THREE, [
    [0.01, -0.17],
    [0.09, -0.14],
    [0.15, -0.05],
    [0.17, 0.04],
    [0.16, 0.12],
    [0.19, 0.15], // sculpted circlet rim
    [0.13, 0.21],
    [0.06, 0.25],
    [0.01, 0.26],
  ], 14);

  // 3. Sculpted Tapered Arm (shoulder cap -> bicep -> elbow -> flared cuff -> hand, pivot near shoulder)
  const agentArm = makeSculptedLathe(THREE, [
    [0.01, -0.52],
    [0.055, -0.48],
    [0.075, -0.34],
    [0.062, -0.18],
    [0.082, -0.04],
    [0.075, 0.05],
    [0.01, 0.07],
  ], 10);

  // 4. Sculpted Leg / Greave (boot sole -> ankle -> sculpted calf -> knee -> thigh, pivot near hip)
  const agentLeg = makeSculptedLathe(THREE, [
    [0.01, -0.70],
    [0.085, -0.68],
    [0.065, -0.52],
    [0.082, -0.36],
    [0.078, -0.18],
    [0.095, -0.02],
    [0.01, 0.03],
  ], 10);

  // 5. Sculpted Bronze Shoulder Mantle / Pauldron collar
  const agentPauldron = makeSculptedLathe(THREE, [
    [0.18, -0.09],
    [0.34, -0.04],
    [0.36, 0.03],
    [0.27, 0.09],
    [0.15, 0.11],
  ], 12);

  // 6. Sculpted Trade Crest (floating faceted octagram emblem above shoulders)
  const agentCrest = new THREE.OctahedronGeometry(0.11, 1);

  // 7. Hero Captain Sculpted Armored Torso + Flowing Cape Mantle + Halo Crown
  const captainTorso = makeSculptedLathe(THREE, [
    [0.01, -0.48],
    [0.30, -0.45],
    [0.24, -0.18],
    [0.21, -0.02],
    [0.28, 0.18],
    [0.32, 0.34],
    [0.21, 0.44],
    [0.10, 0.48],
    [0.01, 0.49],
  ], 16);

  const captainHead = makeSculptedLathe(THREE, [
    [0.01, -0.18],
    [0.10, -0.14],
    [0.17, -0.04],
    [0.19, 0.05],
    [0.18, 0.14],
    [0.21, 0.18],
    [0.14, 0.26],
    [0.01, 0.30],
  ], 16);

  // Sculpted flowing half-cape mantle (beveled extruded shield-cloak curve)
  const capeShape = new THREE.Shape();
  capeShape.moveTo(-0.32, 0.40);
  capeShape.quadraticCurveTo(0, 0.46, 0.32, 0.40);
  capeShape.lineTo(0.46, -0.68);
  capeShape.quadraticCurveTo(0, -0.78, -0.46, -0.68);
  capeShape.closePath();
  const captainCape = new THREE.ExtrudeGeometry(capeShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  captainCape.translate(0, 0, -0.26);
  captainCape.computeVertexNormals();

  const captainHalo = new THREE.TorusGeometry(0.32, 0.032, 10, 28);

  return {
    agentTorso,
    agentHead,
    agentArm,
    agentLeg,
    agentPauldron,
    agentCrest,
    captainTorso,
    captainHead,
    captainCape,
    captainHalo,
  };
}

/**
 * Finds a named mesh inside a loaded Blender 5.3 GLTF scene, preserving its exact
 * anatomical (0,0,0) joint pivot, Y-up meter dimensions, and Blender Cycles PBR material(s).
 */
function findNamedGltfMesh(gltfScene, targetName) {
  if (!gltfScene) return null;
  let foundMesh = null;
  const lowerTarget = targetName.toLowerCase();
  gltfScene.traverse((obj) => {
    if (foundMesh) return;
    if (obj && obj.isMesh && obj.geometry) {
      const n = String(obj.name || '').toLowerCase();
      if (n === lowerTarget || n.includes(lowerTarget)) {
        foundMesh = obj;
      }
    }
  });
  return foundMesh;
}

function cloneMaterialWithOptionalTint(mat, tintHex = null, matchMatName = null, THREE = null) {
  if (!mat) return null;
  const cloneOne = (m) => {
    if (!m || typeof m.clone !== 'function') return m;
    const c = m.clone();
    const mName = String(c.name || '').toLowerCase();
    if (tintHex !== null && (!matchMatName || mName.includes(matchMatName.toLowerCase()))) {
      if (c.color && typeof c.color.setHex === 'function') c.color.setHex(tintHex);
    }
    // Sunset Visual Pop: warm bronze/gold rim lift so sculpted bodies, pauldrons & visors shine crisply!
    const isCyanGlow = mName.includes('cyan') || mName.includes('visor') || mName.includes('glow') || mName.includes('crest') || mName.includes('halo');
    if (c.emissive && typeof c.emissive.setHex === 'function') {
      if (isCyanGlow) {
        if ((c.emissiveIntensity || 0) < 1.35) c.emissiveIntensity = 1.45;
      } else {
        const curLum = (c.emissive.r || 0) + (c.emissive.g || 0) + (c.emissive.b || 0);
        if (curLum < 0.05) {
          c.emissive.setHex(mName.includes('gold') || mName.includes('bronze') ? 0x3b2810 : 0x241c14);
        }
        c.emissiveIntensity = Math.max(Number(c.emissiveIntensity) || 0, 0.22);
      }
    }
    if (typeof c.roughness === 'number' && (mName.includes('gold') || mName.includes('bronze') || mName.includes('armor'))) {
      c.roughness = Math.min(c.roughness, 0.32);
    }
    if (THREE && c.color && !isCyanGlow && (c.metalness || 0) < 0.4 && tintHex === null) {
      // Gentle sunset luminance lift on dark sculpted fabrics
      c.color.offsetHSL(0, 0.04, 0.06);
    }
    c.needsUpdate = true;
    return c;
  };
  return Array.isArray(mat) ? mat.map(cloneOne) : cloneOne(mat);
}

// ============================================================================
// 29 ILLUMINATED ISLAND WORK STATIONS (CLEAR OF ALL BUILDINGS & STAIRS!)
// ============================================================================

function build29WorkStationLayout() {
  const coords = [
    // 11 Inner Forum Arc Stations (y = 2.4, cleanly framing central plaza without touching buildings)
    ['W01', -18.5, 2.4, 15.2, 0.52],
    ['W02', -14.2, 2.4, 18.8, 0.25],
    ['W03', -23.0, 2.4, 1.2, 1.38],
    ['W04', -23.0, 2.4, -14.2, 1.48],
    ['W05', -13.5, 2.4, -17.5, 0.42],
    ['W06', 13.5, 2.4, -17.5, -0.42],
    ['W07', 23.0, 2.4, -14.2, -1.48],
    ['W08', 23.0, 2.4, 1.2, -1.38],
    ['W09', 18.5, 2.4, 15.2, -0.52],
    ['W10', 14.2, 2.4, 18.8, -0.25],
    ['W15', 0.0, 2.4, 24.8, Math.PI],

    // 10 Outer Promenade & South Plaza Stations (y = 2.4)
    ['W11', -28.0, 2.4, 18.5, 0.65],
    ['W12', -28.0, 2.4, 25.5, 0.35],
    ['W13', -44.5, 2.4, 8.0, 1.55],
    ['W14', -44.5, 2.4, -8.0, 1.55],
    ['W16', -36.5, 2.4, -18.5, 0.95],
    ['W17', 36.5, 2.4, -18.5, -0.95],
    ['W18', 44.5, 2.4, -8.0, -1.55],
    ['W19', 44.5, 2.4, 8.0, -1.55],
    ['W20', 28.0, 2.4, 18.5, -0.65],
    ['W21', 28.0, 2.4, 25.5, -0.35],

    // 8 Elevated Northern Citadel Terrace Stations (y = 5.4, flanking terrace promenade)
    ['W22', -42.0, 5.4, -29.2, 0.0],
    ['W23', -31.5, 5.4, -29.2, 0.0],
    ['W24', -21.0, 5.4, -29.2, 0.0],
    ['W25', -7.5, 5.4, -29.2, 0.0],
    ['W26', 7.5, 5.4, -29.2, 0.0],
    ['W27', 21.0, 5.4, -29.2, 0.0],
    ['W28', 31.5, 5.4, -29.2, 0.0],
    ['W29', 42.0, 5.4, -29.2, 0.0],
  ];

  return coords.map(([worldCode, x, y, z, rotY]) => {
    const info = WORLD_29_FILM_PACKS_V14_1[worldCode];
    return {
      worldCode,
      worldName: info.worldName,
      instrument: info.instrument,
      packId: info.packId,
      colorHex: info.colorHex,
      x,
      y,
      z,
      rotY,
    };
  });
}

// Clean collision-free walking loops across W15 Forum (y = 2.4) & Northern Citadel Terrace (y = 5.4)
const W15_WALK_LOOPS = Object.freeze([
  { y: 2.4, pts: [[-15.5, 16.5], [15.5, 16.5], [19.5, 4.5], [15.5, -5.0], [-15.5, -5.0], [-19.5, 4.5]] },
  { y: 2.4, pts: [[-24.5, 16.5], [-24.5, -16.5], [-17.5, -19.0], [-17.5, 15.0]] },
  { y: 2.4, pts: [[24.5, 16.5], [24.5, -16.5], [17.5, -19.0], [17.5, 15.0]] },
  { y: 2.4, pts: [[-13.0, 26.2], [13.0, 26.2], [6.5, 36.5], [-6.5, 36.5]] },
  { y: 2.4, pts: [[-41.0, 14.5], [-41.0, -14.5], [-38.0, -14.5], [-38.0, 14.5]] },
  { y: 2.4, pts: [[41.0, 14.5], [41.0, -14.5], [38.0, -14.5], [38.0, 14.5]] },
  { y: 5.4, pts: [[-39.0, -28.0], [39.0, -28.0], [33.0, -33.0], [-33.0, -33.0]] },
]);

function sampleWalkLoop(loop, prog) {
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

// ============================================================================
// CRISP 4K-LEGIBLE CANVAS TEXTURES (NAMEPLATES & GLASSMORPHISM CHAT BUBBLES)
// ============================================================================

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function paintNameplateCanvas(canvas, agent, mode = 'normal') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const isTalking = mode === 'talking';
  const isSolnik = agent.isSolnik;
  const isCaptain = agent.isCaptain;

  const pad = Math.round(h * 0.08);
  const bw = w - pad * 2;
  const bh = h - pad * 2;

  // Dark-luxury #04070d glassmorphism pill
  drawRoundedRectPath(ctx, pad, pad, bw, bh, bh * 0.44);
  const grad = ctx.createLinearGradient(0, pad, w, pad + bh);
  if (isTalking) {
    grad.addColorStop(0, 'rgba(6, 16, 28, 0.96)');
    grad.addColorStop(0.5, 'rgba(14, 28, 42, 0.96)');
    grad.addColorStop(1, 'rgba(26, 20, 8, 0.96)');
  } else if (isSolnik) {
    grad.addColorStop(0, 'rgba(16, 13, 6, 0.95)');
    grad.addColorStop(1, 'rgba(6, 14, 24, 0.94)');
  } else if (isCaptain) {
    grad.addColorStop(0, 'rgba(8, 16, 28, 0.94)');
    grad.addColorStop(1, 'rgba(18, 16, 10, 0.93)');
  } else {
    grad.addColorStop(0, 'rgba(4, 7, 13, 0.88)');
    grad.addColorStop(1, 'rgba(10, 16, 26, 0.86)');
  }
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = isTalking ? Math.max(3, h * 0.055) : (isSolnik || isCaptain ? Math.max(2.5, h * 0.04) : Math.max(1.8, h * 0.03));
  ctx.strokeStyle = isTalking
    ? '#54ecff'
    : isSolnik
      ? '#f7d57a'
      : isCaptain
        ? 'rgba(240, 201, 117, 0.92)'
        : 'rgba(240, 201, 117, 0.56)';
  ctx.stroke();

  if (isTalking) {
    drawRoundedRectPath(ctx, pad + 3, pad + 3, bw - 6, bh - 6, bh * 0.40);
    ctx.lineWidth = Math.max(1.5, h * 0.025);
    ctx.strokeStyle = 'rgba(245, 200, 100, 0.88)';
    ctx.stroke();
  }

  const numTag = `#${String(agent.agentNumber).padStart(3, '0')}`;
  let titleText = `${numTag} ${agent.name} · ${agent.worldCode}`;
  if (isSolnik) {
    titleText = `SOLNIK MCR-0150 · KEEPER · #001`;
  } else if (isCaptain) {
    titleText = `${numTag} ${agent.name.toUpperCase()} · CAPTAIN · W15`;
  }

  const fontSize = Math.round(h * (isSolnik || isCaptain || isTalking ? 0.36 : 0.34));
  ctx.font = `700 ${fontSize}px "Segoe UI", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isTalking ? '#ffffff' : isSolnik ? '#ffe69c' : isCaptain ? '#f7dc94' : '#f2f7ff';
  ctx.fillText(titleText, w * 0.5, h * (isTalking || isSolnik || isCaptain ? 0.44 : 0.50), bw - 22);

  if (isTalking || isSolnik || isCaptain) {
    const subText = isTalking
      ? `LIVE EXCHANGE · ${agent.worldCode} · ${agent.role.slice(0, 26)}`
      : isSolnik
        ? 'CENTRAL HOLOGRAM SANCTUARY KEEPER'
        : agent.role.toUpperCase().slice(0, 36);
    const subSize = Math.round(h * 0.21);
    ctx.font = `600 ${subSize}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = isTalking ? '#54ecff' : 'rgba(210, 232, 248, 0.84)';
    ctx.fillText(subText, w * 0.5, h * 0.74, bw - 24);
  }
}

function wrapCanvasLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i += 1) {
    const test = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(test).width <= maxWidth) {
      cur = test;
    } else {
      if (cur) lines.push(cur);
      cur = words[i];
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  // Append ellipsis cleanly if truncated
  const consumed = lines.join(' ').split(' ').length;
  if (consumed < words.length && lines.length > 0) {
    lines[lines.length - 1] = `${lines[lines.length - 1].replace(/[.,;:\s]+$/, '')}…`;
  }
  return lines;
}

function paintChatBubbleCanvas(canvas, exchange) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const pad = 16;
  const bw = w - pad * 2;
  const bh = h - pad * 2 - 26;

  // Drop glow shadow
  ctx.save();
  ctx.shadowColor = 'rgba(84, 236, 255, 0.35)';
  ctx.shadowBlur = 24;
  drawRoundedRectPath(ctx, pad, pad, bw, bh, 26);
  const bg = ctx.createLinearGradient(pad, pad, pad + bw, pad + bh);
  bg.addColorStop(0, 'rgba(4, 7, 13, 0.95)');
  bg.addColorStop(0.55, 'rgba(7, 14, 25, 0.94)');
  bg.addColorStop(1, 'rgba(14, 15, 22, 0.95)');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();

  // Outer gold-cyan luxury border
  drawRoundedRectPath(ctx, pad, pad, bw, bh, 26);
  const borderGrad = ctx.createLinearGradient(pad, pad, pad + bw, pad);
  borderGrad.addColorStop(0, '#f5c864');
  borderGrad.addColorStop(0.5, '#54ecff');
  borderGrad.addColorStop(1, '#f5c864');
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = borderGrad;
  ctx.stroke();

  // Subtle downward pointer caret at bottom center pointing directly at light-beam apex
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - 22, pad + bh - 1);
  ctx.lineTo(w * 0.5, pad + bh + 22);
  ctx.lineTo(w * 0.5 + 22, pad + bh - 1);
  ctx.closePath();
  ctx.fillStyle = 'rgba(7, 14, 25, 0.95)';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#54ecff';
  ctx.stroke();

  // Header strip
  const fromTag = `#${String(exchange.fromNumber || 0).padStart(3, '0')}`;
  const toTag = `#${String(exchange.toNumber || 0).padStart(3, '0')}`;
  const fromName = exchange.fromName || `Agent ${fromTag}`;
  const toName = exchange.toName || `Agent ${toTag}`;
  const fromWorld = exchange.fromWorld || 'W15';
  const toWorld = exchange.toWorld || 'W15';
  const roadBadge = String(exchange.aiRoad || exchange.road || 'LIVE_VPS').toUpperCase();

  ctx.fillStyle = 'rgba(245, 200, 100, 0.12)';
  drawRoundedRectPath(ctx, pad + 20, pad + 18, bw - 40, 56, 14);
  ctx.fill();

  ctx.font = '800 30px "Segoe UI", system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8da88';
  const headerLine = `${fromTag} ${fromName} [${fromWorld}]  ⇄  ${toTag} ${toName} [${toWorld}]`;
  ctx.fillText(headerLine, pad + 38, pad + 46, bw - 380);

  // Live Road badge on top-right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#54ecff';
  ctx.font = '800 25px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`● ${roadBadge}`, pad + bw - 38, pad + 46);

  // Main ACTUAL VPS Shared Board message body (generous 4K-legible typography!)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#f5f9ff';
  ctx.font = '600 35px "Segoe UI", system-ui, -apple-system, sans-serif';
  const bodyText = String(exchange.message || '').trim();
  const lines = wrapCanvasLines(ctx, bodyText, bw - 76, 4);
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], pad + 38, pad + 96 + i * 48);
  }

  // Footer provenance line
  const modelStr = exchange.aiModel ? String(exchange.aiModel) : 'VPS Live Road';
  const latStr = Number.isFinite(Number(exchange.latencyMs)) ? `${Math.round(Number(exchange.latencyMs))}ms` : 'LIVE';
  ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(182, 218, 240, 0.84)';
  ctx.textAlign = 'left';
  ctx.fillText(`VPS SHARED BOARD · ${modelStr} · ${latStr}`, pad + 38, pad + bh - 44, bw - 320);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#62f0bc';
  ctx.fillText('REAL LIVE EXCHANGE · $0 SPEND', pad + bw - 38, pad + bh - 44);
}

// ============================================================================
// MAIN FACTORY: createW15AgentsEmbodiedV14_2(THREE, mats, opts)
// ============================================================================

export function createW15AgentsEmbodiedV14_2(THREE, mats = {}, opts = {}) {
  const hasDom = typeof window !== 'undefined' && typeof document !== 'undefined';
  const group = new THREE.Group();
  group.name = 'W15_Embodied_238_Agents_System_v14_2';

  const roster = buildCanonicalRoster238Client();
  const agentByNumber = new Map(roster.map((a) => [a.agentNumber, a]));
  const stations = build29WorkStationLayout();
  const stationByWorld = new Map(stations.map((s) => [s.worldCode, s]));

  // Resolve API & Static CDN bases cleanly
  const isProdSite = typeof location !== 'undefined' && /(^|\.)provadiacoin\.com$/i.test(location.hostname);
  const framesBaseUrl = isProdSite
    ? `${String((hasDom && (window.PROVADIA_API_BASE || window.PROVADIA_SITE_CONFIG?.apiBase)) || 'https://api.provadiacoin.com').replace(/\/+$/, '')}/surfer_frames_v14`
    : './surfer_frames_v14';
  const modelsBaseUrl = opts.modelsBaseUrl || './models/w15_agents';

  function resolveApiUrl(pathname) {
    const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
    if (opts.apiBase) {
      return `${String(opts.apiBase).replace(/\/+$/, '')}${cleanPath}`;
    }
    if (hasDom) {
      try {
        const qApi = new URLSearchParams(window.location.search).get('api');
        if (qApi && /^https?:\/\//i.test(qApi)) {
          return `${qApi.replace(/\/+$/, '')}${cleanPath}`;
        }
      } catch (_) { /* ignore */ }
      if (window.PROVADIA_CONNECTION && window.PROVADIA_CONNECTION.apiBase) {
        return `${String(window.PROVADIA_CONNECTION.apiBase).replace(/\/+$/, '')}${cleanPath}`;
      }
      if (isProdSite) {
        return `https://api.provadiacoin.com${cleanPath}`;
      }
    }
    return cleanPath;
  }

  // Shared PBR Materials
  const darkBronzeMat = (mats && mats.darkBronze) || new THREE.MeshStandardMaterial({ color: 0x453726, roughness: 0.34, metalness: 0.80 });
  const goldMat = (mats && mats.orichalcumGold) || new THREE.MeshStandardMaterial({ color: 0xe3b85a, roughness: 0.26, metalness: 0.86, emissive: new THREE.Color(0x281b06), emissiveIntensity: 0.25 });
  const marbleMat = (mats && mats.marbleTrim) || new THREE.MeshStandardMaterial({ color: 0xeae3d4, roughness: 0.56, metalness: 0.08 });
  const stationGlowMat = new THREE.MeshStandardMaterial({
    color: 0x54ecff,
    emissive: new THREE.Color(0x38dcff),
    emissiveIntensity: 1.25,
    roughness: 0.22,
    metalness: 0.20,
  });

  const sculptedGeos = createSculptedFallbackGeometries(THREE);
  const glbLoaded = { solnik: false, captain: false, agentParts: false };

  // ==========================================================================
  // 1. 29 ILLUMINATED ISLAND WORK STATIONS WITH REAL FILE 211 FILM-MINE PLAQUES
  // ==========================================================================
  const stationsGroup = new THREE.Group();
  stationsGroup.name = 'W15_29_Island_Work_Stations_File211';
  group.add(stationsGroup);

  const stationPedestalGeo = new THREE.CylinderGeometry(1.18, 1.38, 1.05, 8);
  const stationConsoleGeo = new THREE.BoxGeometry(2.25, 0.16, 0.92);
  const stationStripGeo = new THREE.BoxGeometry(2.05, 0.06, 0.16);
  const plaqueFrameGeo = new THREE.BoxGeometry(2.64, 1.56, 0.12);
  const plaqueFaceGeo = new THREE.PlaneGeometry(2.40, 1.35); // Exact 16:9

  const stPedestalIM = new THREE.InstancedMesh(stationPedestalGeo, marbleMat, stations.length);
  const stConsoleIM = new THREE.InstancedMesh(stationConsoleGeo, darkBronzeMat, stations.length);
  const stStripIM = new THREE.InstancedMesh(stationStripGeo, stationGlowMat, stations.length);
  const stFrameIM = new THREE.InstancedMesh(plaqueFrameGeo, darkBronzeMat, stations.length);
  stPedestalIM.frustumCulled = false;
  stConsoleIM.frustumCulled = false;
  stStripIM.frustumCulled = false;
  stFrameIM.frustumCulled = false;
  stationsGroup.add(stPedestalIM, stConsoleIM, stStripIM, stFrameIM);

  const isBrowserTex = hasDom && typeof THREE.TextureLoader === 'function';
  const texLoader = isBrowserTex ? new THREE.TextureLoader() : null;
  if (texLoader && typeof texLoader.setCrossOrigin === 'function') {
    texLoader.setCrossOrigin('anonymous');
  }
  const plaqueMatByPack = new Map();
  const plaqueTexStarted = new Set();

  function getOrCreatePlaqueMat(packId) {
    const key = String(packId || 'coin_31_layers').trim();
    let mat = plaqueMatByPack.get(key);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        color: 0x261d14,
        emissive: new THREE.Color(0x16110b),
        emissiveIntensity: 0.28,
        roughness: 0.36,
        metalness: 0.45,
      });
      mat.userData = { packId: key, hasFilmTexture: false };
      plaqueMatByPack.set(key, mat);
    }
    return mat;
  }

  function loadPlaqueTexture(packId) {
    if (!texLoader) return;
    const key = String(packId || '').trim();
    if (!key || plaqueTexStarted.has(key)) return;
    plaqueTexStarted.add(key);
    const mat = getOrCreatePlaqueMat(key);
    const url = `${framesBaseUrl}/${encodeURIComponent(key)}/frame_0075.jpg`;
    try {
      texLoader.load(
        url,
        (tex) => {
          if (!tex) return;
          if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          mat.map = tex;
          mat.color.setHex(0xffffff);
          mat.emissiveMap = tex;
          mat.emissive.setHex(0xfff4df);
          mat.emissiveIntensity = 0.42;
          mat.roughness = 0.38;
          mat.metalness = 0.10;
          mat.userData.hasFilmTexture = true;
          mat.needsUpdate = true;
        },
        undefined,
        () => { /* obsidian-bronze fallback */ }
      );
    } catch (_) { /* Node safe */ }
  }

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  const stationPlaqueMeshes = [];

  for (let i = 0; i < stations.length; i += 1) {
    const st = stations[i];
    const cosR = Math.cos(st.rotY);
    const sinR = Math.sin(st.rotY);

    dummy.position.set(st.x, st.y + 0.52, st.z);
    dummy.rotation.set(0, st.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    stPedestalIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(st.x, st.y + 1.08, st.z);
    dummy.updateMatrix();
    stConsoleIM.setMatrixAt(i, dummy.matrix);

    dummy.position.set(st.x + sinR * 0.36, st.y + 1.18, st.z + cosR * 0.36);
    dummy.updateMatrix();
    stStripIM.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(st.colorHex);
    stStripIM.setColorAt(i, tmpColor);

    const pX = st.x - sinR * 0.35;
    const pY = st.y + 2.28;
    const pZ = st.z - cosR * 0.35;
    dummy.position.set(pX, pY, pZ);
    dummy.rotation.set(-0.08, st.rotY, 0, 'YXZ');
    dummy.updateMatrix();
    stFrameIM.setMatrixAt(i, dummy.matrix);

    const pMat = getOrCreatePlaqueMat(st.packId);
    const face = new THREE.Mesh(plaqueFaceGeo, pMat);
    face.name = `W15_Station_File211_Plaque_${st.worldCode}`;
    face.position.set(pX + sinR * 0.068, pY, pZ + cosR * 0.068);
    face.rotation.set(-0.08, st.rotY, 0, 'YXZ');
    face.userData = { worldCode: st.worldCode, packId: st.packId };
    stationsGroup.add(face);
    stationPlaqueMeshes.push({ station: st, mesh: face });

    if (isBrowserTex) loadPlaqueTexture(st.packId);
  }
  stPedestalIM.instanceMatrix.needsUpdate = true;
  stConsoleIM.instanceMatrix.needsUpdate = true;
  stStripIM.instanceMatrix.needsUpdate = true;
  if (stStripIM.instanceColor) stStripIM.instanceColor.needsUpdate = true;
  stFrameIM.instanceMatrix.needsUpdate = true;

  // ==========================================================================
  // 2. SOLNIK MCR-0150 CENTRAL KEEPER (#001) AT (0, 2.4, 15.6) — IN FRONT OF BLUE HOLOGRAM!
  // ==========================================================================
  const solnikRoot = new THREE.Group();
  solnikRoot.name = 'W15_Solnik_MCR0150_Keeper_001';
  solnikRoot.position.set(0, 2.4, 15.6);
  group.add(solnikRoot);

  // Subtle warm sunset golden key light illuminating Solnik & 6 Captains in front of the Blue Hologram
  const heroSunsetKeyLight = new THREE.PointLight(0xffcf86, 2.8, 22, 1.5);
  heroSunsetKeyLight.position.set(0, 6.2, 20.5);
  group.add(heroSunsetKeyLight);

  // Radiant golden keeper sanctuary floor aura
  const solnikAuraMat = new THREE.MeshBasicMaterial({
    color: 0xf7d26a,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const solnikAuraRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.52, 36), solnikAuraMat);
  solnikAuraRing.rotation.x = -Math.PI * 0.5;
  solnikAuraRing.position.y = 0.18;
  solnikRoot.add(solnikAuraRing);

  const solnikInnerHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.84, 32),
    new THREE.MeshBasicMaterial({ color: 0x54ecff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
  );
  solnikInnerHalo.rotation.x = -Math.PI * 0.5;
  solnikInnerHalo.position.y = 0.20;
  solnikRoot.add(solnikInnerHalo);

  // Sculpted Solnik fallback figure (replaced seamlessly by solnik_mcr0150_keeper.glb in browser)
  const solnikFigure = new THREE.Group();
  solnikFigure.name = 'Solnik_Sculpted_Body';
  solnikRoot.add(solnikFigure);

  const solnikRobeMat = new THREE.MeshStandardMaterial({
    color: 0xd8a848,
    emissive: new THREE.Color(0x3a2608),
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.78,
  });
  const solnikVisorMat = new THREE.MeshStandardMaterial({
    color: 0x62f2ff,
    emissive: new THREE.Color(0x48ecff),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.35,
  });

  const solnikFallback = new THREE.Group();
  const sfTorso = new THREE.Mesh(sculptedGeos.captainTorso, solnikRobeMat);
  sfTorso.position.y = 1.18;
  sfTorso.scale.setScalar(1.16);
  const sfHead = new THREE.Mesh(sculptedGeos.captainHead, goldMat);
  sfHead.position.y = 1.88;
  sfHead.scale.setScalar(1.12);
  const sfHalo = new THREE.Mesh(sculptedGeos.captainHalo, solnikVisorMat);
  sfHalo.position.set(0, 2.02, -0.04);
  sfHalo.rotation.x = 0.22;
  const sfCape = new THREE.Mesh(sculptedGeos.captainCape, darkBronzeMat);
  sfCape.position.set(0, 1.24, 0.04);
  sfCape.scale.setScalar(1.15);
  const sfArmL = new THREE.Mesh(sculptedGeos.agentArm, goldMat);
  sfArmL.position.set(0.38, 1.54, 0);
  sfArmL.scale.setScalar(1.12);
  const sfArmR = new THREE.Mesh(sculptedGeos.agentArm, goldMat);
  sfArmR.position.set(-0.38, 1.54, 0);
  sfArmR.scale.setScalar(1.12);
  const sfLegL = new THREE.Mesh(sculptedGeos.agentLeg, darkBronzeMat);
  sfLegL.position.set(0.15, 0.78, 0);
  sfLegL.scale.setScalar(1.12);
  const sfLegR = new THREE.Mesh(sculptedGeos.agentLeg, darkBronzeMat);
  sfLegR.position.set(-0.15, 0.78, 0);
  sfLegR.scale.setScalar(1.12);
  solnikFallback.add(sfTorso, sfHead, sfHalo, sfCape, sfArmL, sfArmR, sfLegL, sfLegR);
  solnikFigure.add(solnikFallback);

  let solnikGlbModel = null;

  // ==========================================================================
  // 3. 6 NAMED CAPTAINS (#002–#007) IN SCULPTED HERO CAPTAIN ARMOR
  // ==========================================================================
  const captainsGroup = new THREE.Group();
  captainsGroup.name = 'W15_Six_Named_Captains_002_007';
  group.add(captainsGroup);

  const captainRigMap = new Map();
  const captainArmorMat = new THREE.MeshStandardMaterial({
    color: 0x3b3227,
    emissive: new THREE.Color(0x181108),
    emissiveIntensity: 0.28,
    roughness: 0.30,
    metalness: 0.84,
  });

  for (let i = 0; i < CAPTAIN_SPECS.length; i += 1) {
    const spec = CAPTAIN_SPECS[i];
    const cRoot = new THREE.Group();
    cRoot.name = `W15_Captain_${String(spec.agentNumber).padStart(3, '0')}_${spec.name.replace(/\s+/g, '_')}`;
    cRoot.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    cRoot.rotation.y = spec.yaw;

    const capeMat = new THREE.MeshStandardMaterial({
      color: spec.capeHex,
      emissive: new THREE.Color(spec.capeHex),
      emissiveIntensity: 0.16,
      roughness: 0.56,
      metalness: 0.18,
      side: THREE.DoubleSide,
    });
    const haloMat = new THREE.MeshStandardMaterial({
      color: spec.accentHex,
      emissive: new THREE.Color(spec.accentHex),
      emissiveIntensity: 1.15,
      roughness: 0.22,
      metalness: 0.55,
    });

    const torso = new THREE.Mesh(sculptedGeos.captainTorso, captainArmorMat);
    torso.position.y = 1.14;
    const head = new THREE.Mesh(sculptedGeos.captainHead, goldMat);
    head.position.y = 1.78;
    const cape = new THREE.Mesh(sculptedGeos.captainCape, capeMat);
    cape.position.set(0, 1.18, 0.04);
    const halo = new THREE.Mesh(sculptedGeos.captainHalo, haloMat);
    halo.position.set(0, 1.92, -0.02);
    halo.rotation.x = 0.28;
    const armL = new THREE.Mesh(sculptedGeos.agentArm, captainArmorMat);
    armL.position.set(0.34, 1.46, 0);
    const armR = new THREE.Mesh(sculptedGeos.agentArm, captainArmorMat);
    armR.position.set(-0.34, 1.46, 0);
    const legL = new THREE.Mesh(sculptedGeos.agentLeg, darkBronzeMat);
    legL.position.set(0.14, 0.72, 0);
    const legR = new THREE.Mesh(sculptedGeos.agentLeg, darkBronzeMat);
    legR.position.set(-0.14, 0.72, 0);

    const rigGroup = new THREE.Group();
    rigGroup.scale.setScalar(1.06);
    rigGroup.add(torso, head, cape, halo, armL, armR, legL, legR);
    cRoot.add(rigGroup);
    captainsGroup.add(cRoot);

    captainRigMap.set(spec.agentNumber, {
      spec,
      root: cRoot,
      rigGroup,
      torso,
      head,
      cape,
      halo,
      armL,
      armR,
      legL,
      legR,
      homePos: { x: spec.pos[0], y: spec.pos[1], z: spec.pos[2] },
      homeYaw: spec.yaw,
    });
  }

  // ==========================================================================
  // 4. 231 ISLAND SPECIALISTS (#008–#238) — 8 INSTANCED SCULPTED BODY LAYERS!
  // ==========================================================================
  const specialists = roster.filter((a) => !a.isSolnik && !a.isCaptain); // Exact 231!
  const SPEC_COUNT = specialists.length;

  const specTorsoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.24 });
  const specHeadMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.45 });
  const specLimbMat = new THREE.MeshStandardMaterial({ color: 0x343238, roughness: 0.55, metalness: 0.48 });
  const specPauldronMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x1f1506),
    emissiveIntensity: 0.25,
    roughness: 0.28,
    metalness: 0.84,
  });
  const specCrestMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x48ecff),
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.35,
  });

  const specTorsoIM = new THREE.InstancedMesh(sculptedGeos.agentTorso, specTorsoMat, SPEC_COUNT);
  const specHeadIM = new THREE.InstancedMesh(sculptedGeos.agentHead, specHeadMat, SPEC_COUNT);
  const specArmLIM = new THREE.InstancedMesh(sculptedGeos.agentArm, specLimbMat, SPEC_COUNT);
  const specArmRIM = new THREE.InstancedMesh(sculptedGeos.agentArm, specLimbMat, SPEC_COUNT);
  const specLegLIM = new THREE.InstancedMesh(sculptedGeos.agentLeg, specLimbMat, SPEC_COUNT);
  const specLegRIM = new THREE.InstancedMesh(sculptedGeos.agentLeg, specLimbMat, SPEC_COUNT);
  const specPauldronIM = new THREE.InstancedMesh(sculptedGeos.agentPauldron, specPauldronMat, SPEC_COUNT);
  const specCrestIM = new THREE.InstancedMesh(sculptedGeos.agentCrest, specCrestMat, SPEC_COUNT);

  const specIMs = [
    specTorsoIM, specHeadIM, specArmLIM, specArmRIM,
    specLegLIM, specLegRIM, specPauldronIM, specCrestIM,
  ];
  const specGroup = new THREE.Group();
  specGroup.name = 'W15_231_Island_Specialists_Sculpted_Instanced';
  for (let i = 0; i < specIMs.length; i += 1) {
    specIMs[i].frustumCulled = false;
    specIMs[i].castShadow = i < 2;
    specIMs[i].receiveShadow = false;
    specGroup.add(specIMs[i]);
  }
  group.add(specGroup);

  const skinVisorPalette = [0xf0c9a5, 0xd9a77e, 0xc9a068, 0xb8845c, 0xdfb882, 0xe8c79e];
  const pauldronPalette = [0xd9ae52, 0xc29342, 0xb5863a, 0xe0bc6c];

  // Runtime kinematic state for ALL 238 agents
  const agentStates = new Map();

  // Register #001 Solnik state (front-and-center in front of Blue Hologram at z=15.6!)
  agentStates.set(1, {
    agent: agentByNumber.get(1),
    specIndex: -1,
    x: 0,
    y: 2.4,
    z: 15.6,
    yaw: 0,
    homeX: 0,
    homeY: 2.4,
    homeZ: 15.6,
    homeYaw: 0,
    phase: 0,
    overridePos: null,
    overrideYaw: null,
    isTalkingNow: false,
  });

  // Register #002..#007 Captain states
  for (let i = 0; i < CAPTAIN_SPECS.length; i += 1) {
    const spec = CAPTAIN_SPECS[i];
    agentStates.set(spec.agentNumber, {
      agent: agentByNumber.get(spec.agentNumber),
      specIndex: -1,
      x: spec.pos[0],
      y: spec.pos[1],
      z: spec.pos[2],
      yaw: spec.yaw,
      homeX: spec.pos[0],
      homeY: spec.pos[1],
      homeZ: spec.pos[2],
      homeYaw: spec.yaw,
      phase: spec.agentNumber * 0.91,
      overridePos: null,
      overrideYaw: null,
      isTalkingNow: false,
    });
  }

  // Register #008..#238 Specialist states + instance colors
  const stationSlotCount = new Map();
  for (let i = 0; i < SPEC_COUNT; i += 1) {
    const ag = specialists[i];
    const wInfo = WORLD_29_FILM_PACKS_V14_1[ag.worldCode] || WORLD_29_FILM_PACKS_V14_1.W15;
    const st = stationByWorld.get(ag.worldCode) || stations[i % stations.length];

    tmpColor.setHex(wInfo.colorHex);
    specTorsoIM.setColorAt(i, tmpColor);
    tmpColor.setHex(skinVisorPalette[i % skinVisorPalette.length]);
    specHeadIM.setColorAt(i, tmpColor);
    tmpColor.setHex(pauldronPalette[i % pauldronPalette.length]);
    specPauldronIM.setColorAt(i, tmpColor);
    tmpColor.setHex(TRADE_CREST_COLORS[ag.tradeIndex % TRADE_CREST_COLORS.length]);
    specCrestIM.setColorAt(i, tmpColor);

    const slot = stationSlotCount.get(ag.worldCode) || 0;
    stationSlotCount.set(ag.worldCode, slot + 1);

    // Working position: semicircular arc cleanly in front of their island's File-211 Work Station
    const arcAng = st.rotY + ((slot % 5) - 2) * 0.42;
    const arcDist = 2.05 + Math.floor(slot / 5) * 1.15;
    const workX = st.x + Math.sin(arcAng) * arcDist;
    const workZ = st.z + Math.cos(arcAng) * arcDist;
    const workYaw = Math.atan2(st.x - workX, st.z - workZ);

    const loopIdx = st.y > 4.0 ? 6 : (i % 6);
    const loop = W15_WALK_LOOPS[loopIdx];
    const initProg = ((i * 0.06180339) % 1.0);
    const initSample = sampleWalkLoop(loop, initProg);

    const isWorking = ag.activityState === 'WORKING';
    const startX = isWorking ? workX : initSample.x;
    const startY = isWorking ? st.y : loop.y;
    const startZ = isWorking ? workZ : initSample.z;

    agentStates.set(ag.agentNumber, {
      agent: ag,
      specIndex: i,
      x: startX,
      y: startY,
      z: startZ,
      yaw: isWorking ? workYaw : Math.atan2(initSample.dx, initSample.dz),
      workX,
      workY: st.y,
      workZ,
      workYaw,
      loop,
      loopProg: initProg,
      loopSpeed: 0.015 + (i % 7) * 0.0026,
      loopDir: i % 2 === 0 ? 1 : -1,
      phase: i * 0.73,
      overridePos: null,
      overrideYaw: null,
      isTalkingNow: false,
    });
  }
  if (specTorsoIM.instanceColor) specTorsoIM.instanceColor.needsUpdate = true;
  if (specHeadIM.instanceColor) specHeadIM.instanceColor.needsUpdate = true;
  if (specPauldronIM.instanceColor) specPauldronIM.instanceColor.needsUpdate = true;
  if (specCrestIM.instanceColor) specCrestIM.instanceColor.needsUpdate = true;

  // ==========================================================================
  // 5. ASYNC BROWSER GLTF LOADER — HOT-SWAPS BLENDER 5.3 SCULPTED GLBS!
  // ==========================================================================
  if (hasDom) {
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

        const loadGltfSafe = (url) => new Promise((resolve) => {
          loader.load(url, (gltf) => resolve(gltf), undefined, () => resolve(null));
        });

        // A. Load Canonical Solnik MCR-0150 GLB
        loadGltfSafe(`${modelsBaseUrl}/solnik_mcr0150_keeper.glb`).then((gltf) => {
          if (!gltf || !gltf.scene) return;
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const targetH = 2.25;
          const sc = targetH / Math.max(size.y, 1e-4);
          model.scale.setScalar(sc);
          model.position.set(-center.x * sc, -box.min.y * sc + 0.14, -center.z * sc);
          model.traverse((o) => {
            if (o && o.isMesh) {
              o.castShadow = true;
              o.receiveShadow = true;
              if (o.material) {
                o.material = cloneMaterialWithOptionalTint(o.material, null, null, THREE);
              }
            }
          });
          solnikFallback.visible = false;
          solnikGlbModel = model;
          solnikFigure.add(model);
          glbLoaded.solnik = true;
        });

        // B. Load Blender 5.3 Sculpted 231-Agent Body Parts GLB & Hot-Swap InstancedMesh Geometries + PBR Materials!
        //    Preserves exact anatomical restPivotYUp joint origins from meshy_body_manifest.json (1.95m standing height).
        loadGltfSafe(`${modelsBaseUrl}/w15_agent_body_parts.glb`).then((gltf) => {
          if (!gltf || !gltf.scene) return;
          const mTorso = findNamedGltfMesh(gltf.scene, 'Agent_Torso_Robed');
          const mHead = findNamedGltfMesh(gltf.scene, 'Agent_Head_Crowned');
          const mArmL = findNamedGltfMesh(gltf.scene, 'Agent_Arm_L');
          const mArmR = findNamedGltfMesh(gltf.scene, 'Agent_Arm_R');
          const mLegL = findNamedGltfMesh(gltf.scene, 'Agent_Leg_L');
          const mLegR = findNamedGltfMesh(gltf.scene, 'Agent_Leg_R');
          const mPauldron = findNamedGltfMesh(gltf.scene, 'Agent_Pauldron_Mantle');
          const mCrest = findNamedGltfMesh(gltf.scene, 'Agent_Trade_Crest');

          if (mTorso) {
            specTorsoIM.geometry = mTorso.geometry;
            specTorsoIM.material = cloneMaterialWithOptionalTint(mTorso.material, 0xffffff, 'robe', THREE);
          }
          if (mHead) {
            specHeadIM.geometry = mHead.geometry;
            specHeadIM.material = cloneMaterialWithOptionalTint(mHead.material, null, null, THREE);
            specHeadIM.instanceColor = null; // Preserve pure Blender cyan visor & gilded crown PBR!
          }
          if (mArmL) {
            specArmLIM.geometry = mArmL.geometry;
            specArmLIM.material = cloneMaterialWithOptionalTint(mArmL.material, null, null, THREE);
          }
          if (mArmR) {
            specArmRIM.geometry = mArmR.geometry;
            specArmRIM.material = cloneMaterialWithOptionalTint(mArmR.material, null, null, THREE);
          }
          if (mLegL) {
            specLegLIM.geometry = mLegL.geometry;
            specLegLIM.material = cloneMaterialWithOptionalTint(mLegL.material, null, null, THREE);
          }
          if (mLegR) {
            specLegRIM.geometry = mLegR.geometry;
            specLegRIM.material = cloneMaterialWithOptionalTint(mLegR.material, null, null, THREE);
          }
          if (mPauldron) {
            specPauldronIM.geometry = mPauldron.geometry;
            specPauldronIM.material = cloneMaterialWithOptionalTint(mPauldron.material, null, null, THREE);
            specPauldronIM.instanceColor = null; // Preserve pure gilded bronze pauldron PBR!
          }
          if (mCrest) {
            specCrestIM.geometry = mCrest.geometry;
            specCrestIM.material = cloneMaterialWithOptionalTint(mCrest.material, 0xffffff, null, THREE);
          }
          glbLoaded.agentParts = Boolean(mTorso && mHead && mArmL && mLegL);
        });

        // C. Load Blender 5.3 Sculpted Hero Captain GLB & Hot-Swap All 6 Captains at Exact restPivotYUp (2.15m)!
        loadGltfSafe(`${modelsBaseUrl}/w15_captain_hero.glb`).then((gltf) => {
          if (!gltf || !gltf.scene) return;
          const mTorso = findNamedGltfMesh(gltf.scene, 'Captain_Torso_Armored');
          const mHead = findNamedGltfMesh(gltf.scene, 'Captain_Head_Visor');
          const mCape = findNamedGltfMesh(gltf.scene, 'Captain_Cape_Mantle');
          const mHalo = findNamedGltfMesh(gltf.scene, 'Captain_Crown_Halo');
          const mArmL = findNamedGltfMesh(gltf.scene, 'Captain_Arm_L');
          const mArmR = findNamedGltfMesh(gltf.scene, 'Captain_Arm_R');
          const mLegL = findNamedGltfMesh(gltf.scene, 'Captain_Leg_L');
          const mLegR = findNamedGltfMesh(gltf.scene, 'Captain_Leg_R');
          if (!mTorso || !mHead) return;

          for (const rig of captainRigMap.values()) {
            rig.rigGroup.scale.setScalar(1.0); // GLB is already exact heroic 2.15m Y-up!
            if (mTorso) {
              rig.torso.geometry = mTorso.geometry;
              rig.torso.material = cloneMaterialWithOptionalTint(mTorso.material, null, null, THREE);
              rig.torso.position.set(0.0, 0.96, 0.0);
            }
            if (mHead) {
              rig.head.geometry = mHead.geometry;
              rig.head.material = cloneMaterialWithOptionalTint(mHead.material, null, null, THREE);
              rig.head.position.set(0.0, 1.60, 0.0);
            }
            if (mCape) {
              rig.cape.geometry = mCape.geometry;
              rig.cape.material = cloneMaterialWithOptionalTint(mCape.material, rig.spec.capeHex, 'cape', THREE);
              rig.cape.position.set(0.0, 1.50, 0.0);
            }
            if (mHalo) {
              rig.halo.geometry = mHalo.geometry;
              rig.halo.material = cloneMaterialWithOptionalTint(mHalo.material, null, null, THREE);
              rig.halo.position.set(0.0, 1.80, 0.0);
              rig.halo.rotation.set(0, 0, 0);
            }
            if (mArmL) {
              rig.armL.geometry = mArmL.geometry;
              rig.armL.material = cloneMaterialWithOptionalTint(mArmL.material, null, null, THREE);
              rig.armL.position.set(-0.31, 1.48, 0.0);
            }
            if (mArmR) {
              rig.armR.geometry = mArmR.geometry;
              rig.armR.material = cloneMaterialWithOptionalTint(mArmR.material, null, null, THREE);
              rig.armR.position.set(0.31, 1.48, 0.0);
            }
            if (mLegL) {
              rig.legL.geometry = mLegL.geometry;
              rig.legL.material = cloneMaterialWithOptionalTint(mLegL.material, null, null, THREE);
              rig.legL.position.set(-0.118, 0.92, 0.0);
            }
            if (mLegR) {
              rig.legR.geometry = mLegR.geometry;
              rig.legR.material = cloneMaterialWithOptionalTint(mLegR.material, null, null, THREE);
              rig.legR.position.set(0.118, 0.92, 0.0);
            }
          }
          glbLoaded.captain = true;
        });
      } catch (_) {
        // Sculpted LatheGeometry fallback stays active
      }
    })();
  }

  // ==========================================================================
  // 6. 238 READABLE FLOATING NAMEPLATES (SMART 4K LOD + TALKING HIGHLIGHT)
  // ==========================================================================
  const nameplatesGroup = new THREE.Group();
  nameplatesGroup.name = 'W15_238_Agent_Nameplates';
  group.add(nameplatesGroup);

  const nameplateByNumber = new Map();

  for (let i = 0; i < roster.length; i += 1) {
    const ag = roster[i];
    let spriteMat = null;
    let canvasEl = null;
    let tex = null;

    if (hasDom) {
      canvasEl = document.createElement('canvas');
      const isHero = ag.isSolnik || ag.isCaptain;
      canvasEl.width = isHero ? 512 : 320;
      canvasEl.height = isHero ? 120 : 76;
      paintNameplateCanvas(canvasEl, ag, 'normal');
      tex = new THREE.CanvasTexture(canvasEl);
      if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      spriteMat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: isHero ? 0.96 : 0.84,
        depthWrite: false,
      });
    } else {
      spriteMat = new THREE.SpriteMaterial({ color: ag.isSolnik ? 0xf7d57a : 0xd8f6ff, transparent: true, opacity: 0.9 });
    }

    const sprite = new THREE.Sprite(spriteMat);
    sprite.name = `W15_Nameplate_${String(ag.agentNumber).padStart(3, '0')}`;
    const baseW = ag.isSolnik ? 3.55 : ag.isCaptain ? 3.05 : 2.15;
    const baseH = ag.isSolnik ? 0.84 : ag.isCaptain ? 0.72 : 0.51;
    sprite.scale.set(baseW, baseH, 1);
    sprite.userData = {
      agentNumber: ag.agentNumber,
      name: ag.name,
      worldCode: ag.worldCode,
      isSolnik: ag.isSolnik,
      isCaptain: ag.isCaptain,
    };
    nameplatesGroup.add(sprite);

    nameplateByNumber.set(ag.agentNumber, {
      sprite,
      mat: spriteMat,
      canvas: canvasEl,
      tex,
      baseW,
      baseH,
      mode: 'normal',
    });
  }

  function repaintNameplate(agentNumber, forceMode = null) {
    const entry = nameplateByNumber.get(agentNumber);
    const ag = agentByNumber.get(agentNumber);
    if (!entry || !ag) return;
    if (forceMode) entry.mode = forceMode;
    entry.sprite.userData.name = ag.name;
    entry.sprite.userData.worldCode = ag.worldCode;
    if (hasDom && entry.canvas && entry.tex) {
      let resized = false;
      if (entry.mode === 'talking' && entry.canvas.width < 512) {
        entry.canvas.width = 512;
        entry.canvas.height = 120;
        resized = true;
      }
      paintNameplateCanvas(entry.canvas, ag, entry.mode);
      if (resized) {
        const oldTex = entry.tex;
        const nextTex = new THREE.CanvasTexture(entry.canvas);
        if ('colorSpace' in nextTex && THREE.SRGBColorSpace) nextTex.colorSpace = THREE.SRGBColorSpace;
        nextTex.needsUpdate = true;
        entry.tex = nextTex;
        entry.mat.map = nextTex;
        entry.mat.needsUpdate = true;
        if (oldTex && typeof oldTex.dispose === 'function') oldTex.dispose();
      } else {
        entry.tex.needsUpdate = true;
      }
    }
  }

  function setNameplateMode(agentNumber, mode) {
    const entry = nameplateByNumber.get(agentNumber);
    if (!entry) return;
    if (entry.mode === mode && mode !== 'talking') return;
    repaintNameplate(agentNumber, mode);
  }

  // ==========================================================================
  // 7. LIVE TALK VISUALIZATION — LIGHT-BEAM, FLOOR RINGS, HISTORY WEB & BUBBLE
  //    (100% REAL VPS EXCHANGES — ZERO FAKE CHATTER!)
  // ==========================================================================
  const talkGroup = new THREE.Group();
  talkGroup.name = 'W15_Live_Conversation_Beams_And_Bubbles';
  group.add(talkGroup);

  const historyBeamsGroup = new THREE.Group();
  historyBeamsGroup.name = 'W15_Exchange_History_Threads_12';
  talkGroup.add(historyBeamsGroup);

  // Active Featured Conversation Beam (thick radiant golden-cyan core + additive halo + 8 streaming packets + floor rings + Chat Bubble)
  const activeBeamCoreMat = new THREE.MeshBasicMaterial({
    color: 0x7ef8ff,
    transparent: true,
    opacity: 0.98,
    depthWrite: false,
  });
  const activeBeamHaloMat = new THREE.MeshBasicMaterial({
    color: 0xffd262,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  let activeBeamCoreMesh = null;
  let activeBeamHaloMesh = null;
  let activeCurve = null;

  const packetGeo = new THREE.SphereGeometry(0.20, 12, 10);
  const packetGoldMat = new THREE.MeshBasicMaterial({ color: 0xffe896 });
  const packetCyanMat = new THREE.MeshBasicMaterial({ color: 0x6ef6ff });
  const activePackets = [];
  for (let p = 0; p < 8; p += 1) {
    const pk = new THREE.Mesh(packetGeo, p % 2 === 0 ? packetGoldMat : packetCyanMat);
    pk.visible = false;
    talkGroup.add(pk);
    activePackets.push(pk);
  }

  // Radiant pulsing floor rings under BOTH conversing agents
  const floorRingGeo = new THREE.RingGeometry(0.76, 1.32, 36);
  const floorRingFromMat = new THREE.MeshBasicMaterial({ color: 0xf7cf66, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false });
  const floorRingToMat = new THREE.MeshBasicMaterial({ color: 0x62f4ff, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false });
  const floorRingFrom = new THREE.Mesh(floorRingGeo, floorRingFromMat);
  const floorRingTo = new THREE.Mesh(floorRingGeo, floorRingToMat);
  floorRingFrom.rotation.x = -Math.PI * 0.5;
  floorRingTo.rotation.x = -Math.PI * 0.5;
  floorRingFrom.visible = false;
  floorRingTo.visible = false;
  talkGroup.add(floorRingFrom, floorRingTo);

  // Crisp 4K-legible Glassmorphism Chat Bubble Sprite (mounted directly above active beam apex!)
  let chatBubbleCanvas = null;
  let chatBubbleTex = null;
  let chatBubbleMat = null;
  if (hasDom) {
    chatBubbleCanvas = document.createElement('canvas');
    chatBubbleCanvas.width = 1280;
    chatBubbleCanvas.height = 420;
    chatBubbleTex = new THREE.CanvasTexture(chatBubbleCanvas);
    if ('colorSpace' in chatBubbleTex && THREE.SRGBColorSpace) chatBubbleTex.colorSpace = THREE.SRGBColorSpace;
    chatBubbleMat = new THREE.SpriteMaterial({ map: chatBubbleTex, transparent: true, opacity: 0.98, depthWrite: false });
  } else {
    chatBubbleMat = new THREE.SpriteMaterial({ color: 0x54ecff, transparent: true, opacity: 0.98 });
  }
  const chatBubbleSprite = new THREE.Sprite(chatBubbleMat);
  chatBubbleSprite.name = 'W15_Live_VPS_Conversation_Chat_Bubble';
  chatBubbleSprite.scale.set(7.8, 2.56, 1);
  chatBubbleSprite.visible = false;
  chatBubbleSprite.userData = { exchangeId: null, boardMessage: '' };
  talkGroup.add(chatBubbleSprite);

  // Conversation State
  let recentExchanges = [];
  let activeExchange = null;
  let activeFromNum = null;
  let activeToNum = null;
  let lastServerSyncUtc = null;
  let cinematicShowcaseMode = false;
  let activeHistoryThreadCount = 0;

  function clearActiveOverrides() {
    for (const st of agentStates.values()) {
      st.overridePos = null;
      st.overrideYaw = null;
      st.isTalkingNow = false;
      setNameplateMode(st.agent.agentNumber, 'normal');
    }
  }

  function rebuildHistoryThreads() {
    while (historyBeamsGroup.children.length > 0) {
      const ch = historyBeamsGroup.children.pop();
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material) ch.material.dispose();
    }
    activeHistoryThreadCount = 0;
    if (!recentExchanges.length) return;

    const maxHistory = Math.min(12, recentExchanges.length);
    for (let i = 0; i < maxHistory; i += 1) {
      const ex = recentExchanges[i];
      if (!ex || (activeExchange && ex.exchangeId === activeExchange.exchangeId)) continue;
      const sA = agentStates.get(Number(ex.fromNumber));
      const sB = agentStates.get(Number(ex.toNumber));
      if (!sA || !sB) continue;

      const pA = new THREE.Vector3(sA.x, sA.y + 1.45, sA.z);
      const pB = new THREE.Vector3(sB.x, sB.y + 1.45, sB.z);
      const dist = pA.distanceTo(pB);
      if (dist < 0.25) continue;

      const mid = pA.clone().add(pB).multiplyScalar(0.5);
      mid.y += Math.min(8.5, Math.max(2.4, dist * 0.24));
      const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
      const geo = new THREE.TubeGeometry(curve, 24, 0.068, 6, false);
      const fade = Math.max(0.22, 0.62 - i * 0.036);
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf7cf66 : 0x5ef2ff,
        transparent: true,
        opacity: fade,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = `W15_History_Thread_${ex.exchangeId || i}`;
      historyBeamsGroup.add(mesh);
      activeHistoryThreadCount += 1;
    }
  }

  function rebuildActiveBeamGeometry() {
    if (activeBeamCoreMesh) {
      talkGroup.remove(activeBeamCoreMesh);
      if (activeBeamCoreMesh.geometry) activeBeamCoreMesh.geometry.dispose();
      activeBeamCoreMesh = null;
    }
    if (activeBeamHaloMesh) {
      talkGroup.remove(activeBeamHaloMesh);
      if (activeBeamHaloMesh.geometry) activeBeamHaloMesh.geometry.dispose();
      activeBeamHaloMesh = null;
    }
    activeCurve = null;

    if (!activeExchange || !activeFromNum || !activeToNum) {
      floorRingFrom.visible = false;
      floorRingTo.visible = false;
      chatBubbleSprite.visible = false;
      for (let p = 0; p < activePackets.length; p += 1) activePackets[p].visible = false;
      return;
    }

    const sA = agentStates.get(activeFromNum);
    const sB = agentStates.get(activeToNum);
    if (!sA || !sB) return;

    const pA = new THREE.Vector3(sA.x, sA.y + 1.48, sA.z);
    const pB = new THREE.Vector3(sB.x, sB.y + 1.48, sB.z);
    const dist = Math.max(1.2, pA.distanceTo(pB));
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    mid.y += Math.min(3.6, Math.max(1.65, dist * 0.34));

    activeCurve = new THREE.QuadraticBezierCurve3(pA, mid, pB);

    activeBeamCoreMesh = new THREE.Mesh(new THREE.TubeGeometry(activeCurve, 40, 0.13, 10, false), activeBeamCoreMat);
    activeBeamCoreMesh.name = 'W15_Active_Conversation_Beam_Core';
    activeBeamHaloMesh = new THREE.Mesh(new THREE.TubeGeometry(activeCurve, 40, 0.29, 10, false), activeBeamHaloMat);
    activeBeamHaloMesh.name = 'W15_Active_Conversation_Beam_Halo';
    talkGroup.add(activeBeamCoreMesh, activeBeamHaloMesh);

    floorRingFrom.position.set(sA.x, sA.y + 0.14, sA.z);
    floorRingTo.position.set(sB.x, sB.y + 0.14, sB.z);
    floorRingFrom.visible = true;
    floorRingTo.visible = true;

    for (let p = 0; p < activePackets.length; p += 1) activePackets[p].visible = true;

    // Paint & mount crisp Glassmorphism Chat Bubble directly above the beam apex
    const apex = activeCurve.getPoint(0.5);
    chatBubbleSprite.position.set(apex.x, apex.y + 2.05, apex.z);
    chatBubbleSprite.userData = {
      exchangeId: activeExchange.exchangeId || null,
      boardMessage: String(activeExchange.message || ''),
      fromNumber: activeFromNum,
      toNumber: activeToNum,
    };
    if (hasDom && chatBubbleCanvas && chatBubbleTex) {
      paintChatBubbleCanvas(chatBubbleCanvas, activeExchange);
      chatBubbleTex.needsUpdate = true;
    }
    chatBubbleSprite.visible = true;
  }

  function focusExchange(exchangeId = null, stageOnHeroPlaza = true) {
    clearActiveOverrides();

    let target = null;
    if (exchangeId) {
      target = recentExchanges.find((e) => e && e.exchangeId === exchangeId) || null;
    }
    if (!target && recentExchanges.length > 0) {
      target = recentExchanges[0];
    }

    if (!target) {
      activeExchange = null;
      activeFromNum = null;
      activeToNum = null;
      rebuildActiveBeamGeometry();
      rebuildHistoryThreads();
      return { ok: false, reason: 'NO_REAL_EXCHANGES_YET' };
    }

    const fromNum = Number(target.fromNumber) || 25;
    const toNum = Number(target.toNumber) || 200;
    const sA = agentStates.get(fromNum);
    const sB = agentStates.get(toNum);
    if (!sA || !sB) {
      return { ok: false, reason: 'AGENT_NUMBER_OUT_OF_RANGE' };
    }

    // Update live names & worlds on agent metadata if server provided authoritative ones
    if (target.fromName) sA.agent.name = String(target.fromName);
    if (target.fromWorld) sA.agent.worldCode = String(target.fromWorld);
    if (target.toName) sB.agent.name = String(target.toName);
    if (target.toWorld) sB.agent.worldCode = String(target.toWorld);

    activeExchange = target;
    activeFromNum = fromNum;
    activeToNum = toNum;

    // Position the active conversing pair cleanly in open sunlit south-central forum (z=21.6)
    // in front of Solnik (z=15.6) & 6 Captains with zero obstruction!
    if (stageOnHeroPlaza) {
      const fromPos = sA.agent.isSolnik
        ? { x: 0, y: 2.4, z: 15.6 }
        : { x: -3.2, y: 2.4, z: 21.6 };
      const toPos = sB.agent.isSolnik
        ? { x: 0, y: 2.4, z: 15.6 }
        : (sA.agent.isSolnik ? { x: 4.2, y: 2.4, z: 18.8 } : { x: 3.2, y: 2.4, z: 21.6 });

      sA.overridePos = fromPos;
      sB.overridePos = toPos;
      sA.x = fromPos.x;
      sA.y = fromPos.y;
      sA.z = fromPos.z;
      sB.x = toPos.x;
      sB.y = toPos.y;
      sB.z = toPos.z;
    }

    sA.overrideYaw = Math.atan2(sB.x - sA.x, sB.z - sA.z);
    sB.overrideYaw = Math.atan2(sA.x - sB.x, sA.z - sB.z);
    sA.yaw = sA.overrideYaw;
    sB.yaw = sB.overrideYaw;
    sA.isTalkingNow = true;
    sB.isTalkingNow = true;
    // Always force-repaint both lit nameplates so they match the live VPS Chat Bubble 100% verbatim!
    repaintNameplate(fromNum, 'talking');
    repaintNameplate(toNum, 'talking');

    rebuildActiveBeamGeometry();
    rebuildHistoryThreads();

    const midX = (sA.x + sB.x) * 0.5;
    const midY = (sA.y + sB.y) * 0.5 + 2.4;
    const midZ = (sA.z + sB.z) * 0.5;
    const camPosArr = [midX, midY + 2.6, midZ + 11.4];
    const targetArr = [midX, midY + 0.65, midZ];
    return {
      ok: true,
      exchange: target,
      fromPos: { x: sA.x, y: sA.y, z: sA.z },
      toPos: { x: sB.x, y: sB.y, z: sB.z },
      midpoint: { x: midX, y: midY, z: midZ },
      cameraPos: camPosArr,
      targetPos: targetArr,
      recommendedCameraPos: { x: camPosArr[0], y: camPosArr[1], z: camPosArr[2] },
      recommendedTarget: { x: targetArr[0], y: targetArr[1], z: targetArr[2] },
    };
  }

  // ==========================================================================
  // 8. LIVE VPS SYNC & REAL TRIGGER EXCHANGE (ZERO MIMICRY!)
  // ==========================================================================
  function applyServerAgentsSnapshot(agentsList) {
    if (!Array.isArray(agentsList)) return;
    for (let i = 0; i < agentsList.length; i += 1) {
      const rec = agentsList[i];
      const num = Number(rec && (rec.agentNumber ?? rec.number));
      if (!Number.isFinite(num)) continue;
      const st = agentStates.get(num);
      if (!st) continue;
      let labelChanged = false;
      if (rec.name && String(rec.name) !== st.agent.name) {
        st.agent.name = String(rec.name);
        labelChanged = true;
      }
      if (rec.role && String(rec.role) !== st.agent.role) {
        st.agent.role = String(rec.role);
        labelChanged = true;
      }
      const srvWorld = rec.worldCode || rec.homeIsland;
      if (srvWorld && String(srvWorld) !== st.agent.worldCode) {
        st.agent.worldCode = String(srvWorld);
        labelChanged = true;
      }
      if (rec.activityState) st.agent.activityState = String(rec.activityState).toUpperCase();
      if (rec.workStationWorld) st.agent.workStationWorld = String(rec.workStationWorld);
      st.agent.partnerNumber = rec.partnerNumber ? Number(rec.partnerNumber) : null;
      if (rec.lastOutput) st.agent.lastOutput = String(rec.lastOutput);
      // Rebuild nameplate CanvasTexture immediately so EVERY body nameplate matches live VPS verbatim!
      if (labelChanged) {
        repaintNameplate(num);
      }
    }
  }

  function applyServerExchanges(exchangesList, autoFocusLatest = true) {
    if (!Array.isArray(exchangesList)) return;
    const valid = exchangesList.filter((e) => e && typeof e.message === 'string' && e.message.trim().length > 0);
    if (valid.length === 0) return;
    recentExchanges = valid.slice(0, 24);
    // Sync authoritative exchange sender/receiver names & worlds onto agent nameplates too
    for (let i = 0; i < recentExchanges.length; i += 1) {
      const ex = recentExchanges[i];
      const fNum = Number(ex.fromNumber);
      const tNum = Number(ex.toNumber);
      const sA = agentStates.get(fNum);
      if (sA && ((ex.fromName && sA.agent.name !== ex.fromName) || (ex.fromWorld && sA.agent.worldCode !== ex.fromWorld))) {
        if (ex.fromName) sA.agent.name = String(ex.fromName);
        if (ex.fromWorld) sA.agent.worldCode = String(ex.fromWorld);
        repaintNameplate(fNum);
      }
      const sB = agentStates.get(tNum);
      if (sB && ((ex.toName && sB.agent.name !== ex.toName) || (ex.toWorld && sB.agent.worldCode !== ex.toWorld))) {
        if (ex.toName) sB.agent.name = String(ex.toName);
        if (ex.toWorld) sB.agent.worldCode = String(ex.toWorld);
        repaintNameplate(tNum);
      }
    }
    if (autoFocusLatest) {
      const keepId = activeExchange && recentExchanges.some((e) => e.exchangeId === activeExchange.exchangeId)
        ? activeExchange.exchangeId
        : recentExchanges[0].exchangeId;
      focusExchange(keepId, true);
    } else {
      rebuildHistoryThreads();
    }
  }

  async function syncFromServer() {
    if (typeof fetch !== 'function') return getStats();
    try {
      const [agentsRes, exchRes] = await Promise.all([
        fetch(resolveApiUrl('/api/workforce/agents'), { cache: 'no-cache' }).then((r) => (r && r.ok ? r.json() : null)).catch(() => null),
        fetch(resolveApiUrl('/api/workforce/exchanges'), { cache: 'no-cache' }).then((r) => (r && r.ok ? r.json() : null)).catch(() => null),
      ]);

      if (agentsRes && Array.isArray(agentsRes.agents)) {
        applyServerAgentsSnapshot(agentsRes.agents);
      }
      if (exchRes && Array.isArray(exchRes.exchanges)) {
        applyServerExchanges(exchRes.exchanges, true);
      }
      lastServerSyncUtc = new Date().toISOString();
    } catch (_) {
      // Keep running smoothly without crashing if offline
    }
    return getStats();
  }

  async function triggerLiveExchange(fromNum = 25, toNum = 200, topic = '') {
    if (typeof fetch !== 'function') return { ok: false, reason: 'FETCH_UNAVAILABLE' };
    try {
      const res = await fetch(resolveApiUrl('/api/workforce/exchange'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromNumber: Number(fromNum) || 25,
          toNumber: Number(toNum) || 200,
          topic: String(topic || '').trim() || undefined,
        }),
      });
      if (!res || !res.ok) {
        return { ok: false, status: res ? res.status : 0 };
      }
      const data = await res.json();
      const ex = data && (data.exchange || (data.ok && data.message ? data : null));
      if (ex && typeof ex.message === 'string' && ex.message.trim()) {
        recentExchanges = [ex, ...recentExchanges.filter((e) => e.exchangeId !== ex.exchangeId)].slice(0, 24);
        const focus = focusExchange(ex.exchangeId, true);
        lastServerSyncUtc = new Date().toISOString();
        return { ok: true, exchange: ex, focus };
      }
      return { ok: false, data };
    } catch (err) {
      return { ok: false, error: String(err && err.message ? err.message : err) };
    }
  }

  // Kick off initial browser server sync + gentle 14s live refresh loop
  let pollTimer = null;
  if (hasDom && opts.autoSync !== false) {
    setTimeout(() => { syncFromServer(); }, 350);
    pollTimer = setInterval(() => { syncFromServer(); }, 14000);
  }

  // ==========================================================================
  // 9. REAL-TIME ANIMATION LOOP (WALKING, WORKING, TALKING & 4K LOD)
  // ==========================================================================
  const tmpCamPos = new THREE.Vector3();
  const tmpPktPos = new THREE.Vector3();

  function update(dt, elapsedSec, timeOfDay = 'SUNSET', camera = null) {
    const safeDt = Math.min(Math.max(Number(dt) || 0, 0), 0.1);
    const t = typeof elapsedSec === 'number' && Number.isFinite(elapsedSec) ? elapsedSec : 0;
    const tod = String(timeOfDay || 'SUNSET').trim().toUpperCase();
    const dusk = tod === 'NIGHT' ? 1.0 : tod === 'SUNSET' ? 0.80 : tod === 'SUNRISE' ? 0.42 : 0.12;

    stationGlowMat.emissiveIntensity = (0.75 + 0.75 * dusk) * (0.90 + 0.10 * Math.sin(t * 2.4));

    // A. Animate Solnik MCR-0150 Keeper (#001)
    const solSt = agentStates.get(1);
    solnikRoot.position.set(solSt.x, solSt.y, solSt.z);
    solnikRoot.rotation.y = solSt.overrideYaw !== null ? solSt.overrideYaw : Math.sin(t * 0.45) * 0.18;
    const solBreath = Math.sin(t * 1.9) * 0.035;
    solnikFigure.position.y = solBreath;
    if (!solnikGlbModel) {
      sfArmL.rotation.x = -0.22 + Math.sin(t * 1.6) * 0.14;
      sfArmR.rotation.x = -0.34 - Math.sin(t * 1.6 + 0.5) * 0.14;
      sfHalo.rotation.z = t * 0.65;
    }
    solnikAuraRing.rotation.z = t * 0.35;
    solnikInnerHalo.rotation.z = -t * 0.55;
    solnikAuraMat.opacity = 0.56 + 0.20 * Math.sin(t * 2.2);

    // Update Solnik nameplate position
    const solNp = nameplateByNumber.get(1);
    if (solNp) solNp.sprite.position.set(solSt.x, solSt.y + 2.75 + solBreath, solSt.z);

    // B. Animate 6 Named Captains (#002–#007)
    for (const [cNum, rig] of captainRigMap.entries()) {
      const st = agentStates.get(cNum);
      const talking = st.isTalkingNow;
      const phase = st.phase;
      rig.root.position.set(st.x, st.y, st.z);
      rig.root.rotation.y = st.overrideYaw !== null ? st.overrideYaw : (rig.homeYaw + Math.sin(t * 0.55 + phase) * 0.22);

      const gesture = talking ? Math.sin(t * 3.8 + phase) : Math.sin(t * 1.7 + phase) * 0.35;
      rig.rigGroup.position.y = Math.sin(t * 1.8 + phase) * 0.025;
      rig.armL.rotation.x = talking ? (-0.52 + gesture * 0.28) : (-0.18 + gesture * 0.12);
      rig.armR.rotation.x = talking ? (-0.64 - gesture * 0.32) : (-0.28 - gesture * 0.14);
      rig.halo.rotation.z = glbLoaded.captain ? Math.sin(t * 1.1 + phase) * 0.08 : (t * 0.8 + phase);

      const cNp = nameplateByNumber.get(cNum);
      if (cNp) cNp.sprite.position.set(st.x, st.y + 2.52, st.z);
    }

    // C. Animate All 231 Sculpted Island Specialists (#008–#238)
    for (let i = 0; i < SPEC_COUNT; i += 1) {
      const ag = specialists[i];
      const st = agentStates.get(ag.agentNumber);
      const talking = st.isTalkingNow;
      const working = !talking && ag.activityState === 'WORKING';

      let gait = 0;
      let bob = 0;
      let armSwingL = 0;
      let armSwingR = 0;
      let legSwing = 0;

      if (talking) {
        if (st.overridePos) {
          st.x = st.overridePos.x;
          st.y = st.overridePos.y;
          st.z = st.overridePos.z;
        }
        if (st.overrideYaw !== null) st.yaw = st.overrideYaw;
        const gTalk = Math.sin(t * 4.2 + st.phase);
        bob = Math.abs(Math.sin(t * 2.1 + st.phase)) * 0.025;
        armSwingL = -0.48 + gTalk * 0.32;
        armSwingR = -0.62 - gTalk * 0.34;
        legSwing = 0;
      } else if (working) {
        st.x = st.workX;
        st.y = st.workY;
        st.z = st.workZ;
        st.yaw = st.workYaw + Math.sin(t * 0.9 + st.phase) * 0.16;
        const gWork = Math.sin(t * 4.6 + st.phase);
        bob = Math.sin(t * 2.3 + st.phase) * 0.015;
        armSwingL = -0.62 + gWork * 0.18;
        armSwingR = -0.68 - gWork * 0.18;
        legSwing = 0;
      } else {
        st.loopProg = (st.loopProg + st.loopDir * st.loopSpeed * safeDt + 1.0) % 1.0;
        const samp = sampleWalkLoop(st.loop, st.loopProg);
        st.x = samp.x;
        st.y = st.loop.y;
        st.z = samp.z;
        st.yaw = Math.atan2(samp.dx * st.loopDir, samp.dz * st.loopDir);
        gait = Math.sin(t * 5.8 + st.phase);
        bob = Math.abs(gait) * 0.052;
        armSwingL = gait * 0.48;
        armSwingR = -gait * 0.48;
        legSwing = gait * 0.52;
      }

      const baseY = st.y + bob;
      const cosY = Math.cos(st.yaw);
      const sinY = Math.sin(st.yaw);

      // Exact anatomical restPivotYUp offsets when Blender 5.3 GLB is active (feet flat at y=0, 1.95m height)
      const useGlbPivots = glbLoaded.agentParts;
      const torsoY = useGlbPivots ? 0.88 : 1.08;
      const pauldronY = useGlbPivots ? 1.39 : 1.44;
      const headY = useGlbPivots ? 1.48 : 1.70;
      const armY = useGlbPivots ? 1.38 : 1.42;
      const armOffX = useGlbPivots ? 0.265 : 0.28;
      const legY = useGlbPivots ? 0.84 : 0.72;
      const legOffX = useGlbPivots ? 0.105 : 0.12;

      // Torso
      dummy.position.set(st.x, baseY + torsoY, st.z);
      dummy.rotation.set(0, st.yaw, 0, 'YXZ');
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      specTorsoIM.setMatrixAt(i, dummy.matrix);

      // Pauldron Mantle
      dummy.position.set(st.x, baseY + pauldronY, st.z);
      dummy.updateMatrix();
      specPauldronIM.setMatrixAt(i, dummy.matrix);

      // Head
      dummy.position.set(st.x, baseY + headY, st.z);
      dummy.rotation.set(working ? 0.14 : 0, st.yaw, 0, 'YXZ');
      dummy.updateMatrix();
      specHeadIM.setMatrixAt(i, dummy.matrix);

      // Floating Trade Crest crowning agent
      if (useGlbPivots) {
        dummy.position.set(st.x, baseY + 1.92 + Math.sin(t * 2.5 + st.phase) * 0.05, st.z);
      } else {
        dummy.position.set(st.x - cosY * 0.34 - sinY * 0.14, baseY + 1.88 + Math.sin(t * 2.5 + st.phase) * 0.06, st.z + sinY * 0.34 - cosY * 0.14);
      }
      dummy.rotation.set(0, t * 1.4 + st.phase, 0, 'YXZ');
      dummy.updateMatrix();
      specCrestIM.setMatrixAt(i, dummy.matrix);

      // Left (-X local) & Right (+X local) Arms at exact shoulder pivots
      dummy.position.set(st.x - cosY * armOffX, baseY + armY, st.z + sinY * armOffX);
      dummy.rotation.set(armSwingL, st.yaw, 0, 'YXZ');
      dummy.updateMatrix();
      specArmLIM.setMatrixAt(i, dummy.matrix);

      dummy.position.set(st.x + cosY * armOffX, baseY + armY, st.z - sinY * armOffX);
      dummy.rotation.set(armSwingR, st.yaw, 0, 'YXZ');
      dummy.updateMatrix();
      specArmRIM.setMatrixAt(i, dummy.matrix);

      // Left (-X local) & Right (+X local) Legs at exact hip pivots
      dummy.position.set(st.x - cosY * legOffX, baseY + legY, st.z + sinY * legOffX);
      dummy.rotation.set(-legSwing, st.yaw, 0, 'YXZ');
      dummy.updateMatrix();
      specLegLIM.setMatrixAt(i, dummy.matrix);

      dummy.position.set(st.x + cosY * legOffX, baseY + legY, st.z - sinY * legOffX);
      dummy.rotation.set(legSwing, st.yaw, 0, 'YXZ');
      dummy.updateMatrix();
      specLegRIM.setMatrixAt(i, dummy.matrix);

      // Floating Nameplate above each specialist
      const np = nameplateByNumber.get(ag.agentNumber);
      if (np) {
        np.sprite.position.set(st.x, baseY + (talking ? 2.48 : 2.24), st.z);
      }
    }

    for (let i = 0; i < specIMs.length; i += 1) {
      specIMs[i].instanceMatrix.needsUpdate = true;
    }

    // D. Smart 4K Nameplate LOD (always crystal-sharp for Solnik, Captains & Talking Pair!)
    const hasCam = camera && camera.position && Number.isFinite(camera.position.x);
    if (hasCam) tmpCamPos.copy(camera.position);
    for (const [num, np] of nameplateByNumber.entries()) {
      const st = agentStates.get(num);
      const isHero = st.agent.isSolnik || st.agent.isCaptain;
      if (st.isTalkingNow) {
        np.mat.opacity = 1.0;
        np.sprite.scale.set(3.45, 0.82, 1);
      } else if (isHero) {
        np.mat.opacity = 0.96;
        np.sprite.scale.set(np.baseW, np.baseH, 1);
      } else if (hasCam) {
        const d = tmpCamPos.distanceTo(np.sprite.position);
        const maxVisDist = cinematicShowcaseMode ? 28.0 : 38.0;
        const fade = d < 14.0 ? 0.90 : d > maxVisDist ? 0.18 : (0.90 - ((d - 14.0) / (maxVisDist - 14.0)) * 0.72);
        np.mat.opacity = fade;
        const scBoost = d < 12.0 ? 1.12 : 1.0;
        np.sprite.scale.set(np.baseW * scBoost, np.baseH * scBoost, 1);
      }
    }

    // E. Animate Active Conversation Beam Packets, Floor Rings & Bubble Breathing
    if (activeCurve && activeExchange) {
      const pulse = 0.85 + 0.15 * Math.sin(t * 4.5);
      activeBeamCoreMat.opacity = 0.86 + 0.12 * Math.sin(t * 3.2);
      activeBeamHaloMat.opacity = 0.30 + 0.16 * Math.sin(t * 2.8);
      floorRingFrom.scale.setScalar(0.95 + 0.12 * Math.sin(t * 3.4));
      floorRingTo.scale.setScalar(0.95 + 0.12 * Math.cos(t * 3.4));
      floorRingFromMat.opacity = 0.72 * pulse;
      floorRingToMat.opacity = 0.72 * pulse;

      for (let p = 0; p < activePackets.length; p += 1) {
        const u = ((t * 0.42 + p / activePackets.length) % 1.0);
        activeCurve.getPoint(u, tmpPktPos);
        activePackets[p].position.copy(tmpPktPos);
        activePackets[p].scale.setScalar(0.85 + 0.35 * Math.sin(u * Math.PI));
      }

      const apex = activeCurve.getPoint(0.5);
      chatBubbleSprite.position.set(apex.x, apex.y + 2.05 + Math.sin(t * 1.6) * 0.08, apex.z);
    }
  }

  // Run one initial frame so all 238 bodies & nameplates are positioned cleanly at t = 0
  update(0.016, 0.0, 'SUNSET', null);

  // ==========================================================================
  // 10. PUBLIC CONTROLLER API + window.PROVADIA_W15_BODIES
  // ==========================================================================
  function getStats() {
    let working = 0;
    let walking = 0;
    let talking = 0;
    for (const st of agentStates.values()) {
      if (st.isTalkingNow || st.agent.activityState === 'TALKING') talking += 1;
      else if (st.agent.activityState === 'WORKING') working += 1;
      else walking += 1;
    }
    const activeMsg = activeExchange ? String(activeExchange.message || '') : '';
    const bubbleMsg = String(chatBubbleSprite.userData.boardMessage || '');
    return {
      renderedAgentBodies: roster.length,
      totalAgents: roster.length,
      solnikPresent: Boolean(solnikRoot && agentStates.has(1)),
      captainsPresent: CAPTAIN_SPECS.length,
      specialistsCount: SPEC_COUNT,
      workStationsCount: stations.length,
      nameplatesCount: nameplateByNumber.size,
      activeConversationBeams: activeBeamCoreMesh ? 1 : 0,
      historyThreadsCount: activeHistoryThreadCount,
      exchangesCount: recentExchanges.length,
      activeExchangeId: activeExchange ? activeExchange.exchangeId || null : null,
      activeChatBubbleText: bubbleMsg,
      activeExchange: activeExchange || null,
      chatBubbleMatchesBoardMessage: Boolean(activeExchange && activeMsg.length > 0 && bubbleMsg === activeMsg),
      glbLoaded: Object.assign({}, glbLoaded),
      activityCounts: { WORKING: working, WALKING: walking, TALKING: talking },
      lastServerSyncUtc,
      cinematicShowcaseMode,
    };
  }

  function getAgentPosition(num) {
    const st = agentStates.get(Number(num));
    if (!st) return null;
    return {
      agentNumber: st.agent.agentNumber,
      name: st.agent.name,
      worldCode: st.agent.worldCode,
      role: st.agent.role,
      activityState: st.isTalkingNow ? 'TALKING' : st.agent.activityState,
      isSolnik: st.agent.isSolnik,
      isCaptain: st.agent.isCaptain,
      x: st.x,
      y: st.y,
      z: st.z,
      yaw: st.yaw,
    };
  }

  function setCinematicShowcaseMode(enabled) {
    cinematicShowcaseMode = Boolean(enabled);
    return cinematicShowcaseMode;
  }

  function dispose() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  const citizensMeta = roster.map((a) => ({
    id: a.agentId,
    agentNumber: a.agentNumber,
    name: a.name,
    profession: a.role,
    homeZone: a.isSolnik || a.isCaptain ? 'CENTRAL_FORUM' : `${a.worldCode}_STATION`,
    worldCode: a.worldCode,
    isSolnik: a.isSolnik,
    isCaptain: a.isCaptain,
  }));

  const controller = {
    group,
    roster,
    citizensMeta,
    stations,
    solnikRoot,
    captainsGroup,
    nameplatesGroup,
    talkGroup,
    chatBubbleSprite,
    getStats,
    getAgentPosition,
    getExchanges: () => recentExchanges.slice(),
    focusExchange,
    syncFromServer,
    triggerLiveExchange,
    applyServerAgentsSnapshot,
    applyServerExchanges,
    setCinematicShowcaseMode,
    update,
    dispose,
  };

  if (hasDom) {
    window.PROVADIA_W15_BODIES = controller;
  }

  return controller;
}
