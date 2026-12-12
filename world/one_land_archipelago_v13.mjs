/**
 * PROVADIA v13.0 (File 203) — ONE LAND: 29-WORLD AVATAR ARCHIPELAGO + WALKABLE BRIDGES + ENDLESS HORIZON
 *
 * Pure Browser + Node-safe Three.js ESM module.
 * - All 29 Canonical Worlds (W01–W29) + Main City Atlantis + Aurelia Isle + Solnitsata Isle
 *   exist simultaneously in ONE continuous, sunlit Avatar-scale sky-and-ocean archipelago.
 * - 48+ physical walkable arched ocean & Avatar sky-bridges connect every single island so
 *   all 29/29 worlds are 100% reachable on foot from Main City Atlantis (verified via BFS).
 * - Built with THREE.InstancedMesh for repeated houses, roofs, glowing windows, trees, rocks,
 *   lanterns, and 42 distant endless-horizon Avatar spires (<140 extra draw calls total!).
 *
 * Exports:
 *   - ONE_LAND_ISLANDS_29
 *   - ONE_LAND_BRIDGES
 *   - getWalkSurface(x, z)
 *   - getNearestIsland(x, z)
 *   - getBridgeByEndpoints(a, b)
 *   - getWalkRoute(nodeIds)
 *   - verifyOneLandConnectivity()
 *   - buildOneLandArchipelagoV13(THREE, mats, opts)
 */

import { createW15LiveBlueHologramBoard } from './w15_live_blue_hologram_v12_2.mjs';
import { createOneLandFieldAgentsV14_3 } from './one_land_field_agents_v14_3.mjs';

function createPrng(seed) {
  let s = seed >>> 0;
  return function rand() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. CANONICAL 32-NODE ARCHIPELAGO TOPOLOGY (MAIN CITY + ALL 29 WORLDS + 2 CITIES)
// ============================================================================

function polarPos(radius, deg, y) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: Number((Math.cos(rad) * radius).toFixed(2)),
    y: Number(y.toFixed(2)),
    z: Number((Math.sin(rad) * radius).toFixed(2)),
  };
}

const RAW_ISLANDS = [
  // Center Anchor: Existing Atlantis Waterfront District
  {
    id: 'MAIN_CITY_ATLANTIS', worldCode: null, num: 0, isMainCity: true,
    name: 'Atlantis Waterfront (Main City)', instrument: 'The Living Heart',
    ring: 'CENTER', theme: 'ATLANTIS_CAPITAL',
    pos: { x: 0, y: 2.4, z: 0 }, deckY: 2.4, radius: 54, floating: false, hasWaterfall: true,
    colorHex: 0xe8dac0, roofHex: 0x3b6e6c, glowHex: 0x54ecff, houseCount: 0,
  },

  // --- INNER HERO RING (6 Islands — Unobstructed South-East Harbor Launch Corridor, ZERO Atlantis clipping!) ---
  {
    id: 'W02', worldCode: 'W02', num: 2,
    name: 'The Living Mint', instrument: 'The Hollow Die',
    ring: 'INNER', theme: 'ARABIAN_GOLD_MINT',
    pos: { x: 78, y: 5.2, z: 82 }, deckY: 5.2, radius: 26, floating: false, hasWaterfall: true,
    colorHex: 0xecd098, roofHex: 0xd9a844, glowHex: 0xffd068, houseCount: 22,
  },
  {
    id: 'W15', worldCode: 'W15', num: 15,
    name: 'The AI Workforce', instrument: 'The Walking Mandate',
    ring: 'INNER', theme: 'AI_HOLOGRAM_CITADEL',
    pos: { x: 124, y: 9.2, z: 22 }, deckY: 9.2, radius: 30, floating: true, hasWaterfall: true,
    colorHex: 0xd8e0ec, roofHex: 0x2c4e74, glowHex: 0x38e4ff, houseCount: 24,
  },
  {
    id: 'W21', worldCode: 'W21', num: 21,
    name: 'Blockchain Nervous System', instrument: 'The Root of Echoes',
    ring: 'INNER', theme: 'SPINE_CITADEL',
    pos: { x: 86, y: 6.0, z: -68 }, deckY: 6.0, radius: 26, floating: false, hasWaterfall: true,
    colorHex: 0xe2e4ec, roofHex: 0x2d4868, glowHex: 0x4aeaff, houseCount: 22,
  },
  {
    id: 'W04', worldCode: 'W04', num: 4,
    name: 'The Living Agora', instrument: 'The Many-Mouthed Stone',
    ring: 'INNER', theme: 'MEDITERRANEAN_MARKET',
    pos: { x: -48, y: 4.6, z: 98 }, deckY: 4.6, radius: 25, floating: false, hasWaterfall: false,
    colorHex: 0xe8d4b4, roofHex: 0xc25836, glowHex: 0xffbf66, houseCount: 22,
  },
  {
    id: 'W01', worldCode: 'W01', num: 1,
    name: 'The Eternal Archive', instrument: 'The Unending Leaf',
    ring: 'INNER', theme: 'ARCHIVE_ROTUNDA',
    pos: { x: -112, y: 8.6, z: 26 }, deckY: 8.6, radius: 27, floating: true, hasWaterfall: true,
    colorHex: 0xe8dfc8, roofHex: 0x3e7872, glowHex: 0x54ecff, houseCount: 22,
  },
  {
    id: 'W18', worldCode: 'W18', num: 18,
    name: 'Sovereign Estates & Digital City', instrument: 'The Folded Acre',
    ring: 'INNER', theme: 'HANGING_GARDEN_VILLAS',
    pos: { x: -88, y: 6.8, z: -66 }, deckY: 6.8, radius: 26, floating: true, hasWaterfall: true,
    colorHex: 0xeadcc2, roofHex: 0x427248, glowHex: 0x8ef2a8, houseCount: 24,
  },

  // --- MIDDLE AVATAR RING (12 Floating/Terraced Islands at r = 178..218m, y = 9..21m) ---
  {
    id: 'W03', worldCode: 'W03', num: 3, name: 'The Umbrella Galaxy', instrument: 'The Common Vault',
    ring: 'MIDDLE', theme: 'ELYSIUM_CANOPY', pos: polarPos(186, -45, 11.5), deckY: 11.5, radius: 22,
    floating: true, hasWaterfall: true, colorHex: 0xd9c8a4, roofHex: 0x2f6a46, glowHex: 0x6ef5b0, houseCount: 20,
  },
  {
    id: 'W05', worldCode: 'W05', num: 5, name: 'Chamber of Possibilities', instrument: 'The Third Threshold',
    ring: 'MIDDLE', theme: 'CELESTIA_ASTROLABE', pos: polarPos(202, -15, 17.5), deckY: 17.5, radius: 22,
    floating: true, hasWaterfall: true, colorHex: 0xe4eaf4, roofHex: 0x3d5c8a, glowHex: 0xdce8f5, houseCount: 20,
  },
  {
    id: 'W06', worldCode: 'W06', num: 6, name: 'The Software Factory', instrument: 'The Mother Seam',
    ring: 'MIDDLE', theme: 'TITANIA_FOUNDRY', pos: polarPos(192, 18, 13.0), deckY: 13.0, radius: 23,
    floating: true, hasWaterfall: true, colorHex: 0xcbb69e, roofHex: 0x384654, glowHex: 0x24f0ff, houseCount: 22,
  },
  {
    id: 'W07', worldCode: 'W07', num: 7, name: 'Observatory Intelligence', instrument: 'The Eclipse Well',
    ring: 'MIDDLE', theme: 'OBSERVATORY_DOME', pos: polarPos(188, 48, 15.0), deckY: 15.0, radius: 22,
    floating: true, hasWaterfall: true, colorHex: 0xe0d8c8, roofHex: 0x355c72, glowHex: 0x8ab4ff, houseCount: 20,
  },
  {
    id: 'W08', worldCode: 'W08', num: 8, name: 'The Time Machine', instrument: 'The Returning Fault',
    ring: 'MIDDLE', theme: 'SOLNITSATA_TELL', pos: polarPos(198, 78, 10.5), deckY: 10.5, radius: 22,
    floating: false, hasWaterfall: false, colorHex: 0xdfc6a4, roofHex: 0xb05b3b, glowHex: 0xf5b96b, houseCount: 20,
  },
  {
    id: 'W09', worldCode: 'W09', num: 9, name: 'The Chamber of Trust', instrument: 'The Witness Fracture',
    ring: 'MIDDLE', theme: 'MARBLE_BASILICA', pos: polarPos(186, 108, 12.5), deckY: 12.5, radius: 22,
    floating: true, hasWaterfall: true, colorHex: 0xeee6d8, roofHex: 0x3b586e, glowHex: 0x85f2c8, houseCount: 20,
  },
  {
    id: 'W10', worldCode: 'W10', num: 10, name: 'Intelligence Universe', instrument: 'The Hollow Knot',
    ring: 'MIDDLE', theme: 'CRYSTAL_PRISM', pos: polarPos(204, 138, 18.5), deckY: 18.5, radius: 22,
    floating: true, hasWaterfall: true, colorHex: 0xd6e6f4, roofHex: 0x2f5a8c, glowHex: 0x7be0ff, houseCount: 20,
  },
  {
    id: 'W11', worldCode: 'W11', num: 11, name: 'The Underground Mine', instrument: 'The Vein Eater',
    ring: 'MIDDLE', theme: 'HALITE_CRYSTAL', pos: polarPos(190, 168, 9.5), deckY: 9.5, radius: 22,
    floating: false, hasWaterfall: true, colorHex: 0xd2ba9c, roofHex: 0x844e3a, glowHex: 0xe8a858, houseCount: 18,
  },
  {
    id: 'W12', worldCode: 'W12', num: 12, name: 'The Space Worlds', instrument: 'The Far Shore',
    ring: 'MIDDLE', theme: 'ORBITAL_STARPORT', pos: polarPos(214, 198, 21.0), deckY: 21.0, radius: 23,
    floating: true, hasWaterfall: true, colorHex: 0xdce4f2, roofHex: 0x263d64, glowHex: 0x9ab8ff, houseCount: 20,
  },
  {
    id: 'W13', worldCode: 'W13', num: 13, name: 'Social Media Universe', instrument: 'The Bronze Murmuration',
    ring: 'MIDDLE', theme: 'ARABIAN_LANTERNS', pos: polarPos(192, 228, 11.0), deckY: 11.0, radius: 22,
    floating: true, hasWaterfall: false, colorHex: 0xedd2a4, roofHex: 0xd4943e, glowHex: 0xffae66, houseCount: 20,
  },
  {
    id: 'W14', worldCode: 'W14', num: 14, name: 'The Software Hospital', instrument: 'The Suture Engine',
    ring: 'MIDDLE', theme: 'JADE_PAGODA', pos: polarPos(198, 258, 14.0), deckY: 14.0, radius: 22,
    floating: true, hasWaterfall: true, colorHex: 0xf0e4cc, roofHex: 0x2c7060, glowHex: 0x5ceab8, houseCount: 20,
  },
  {
    id: 'W16', worldCode: 'W16', num: 16, name: 'Web3 Services', instrument: 'The Passage Stone',
    ring: 'MIDDLE', theme: 'CORAL_PROTOCOL_DOME', pos: polarPos(188, 288, 12.0), deckY: 12.0, radius: 22,
    floating: true, hasWaterfall: true, colorHex: 0xc8e0e8, roofHex: 0x205a68, glowHex: 0x4de1e8, houseCount: 20,
  },

  // --- OUTER ARCHIPELAGO RING (11 World Islands + Aurelia + Solnitsata at r = 278..328m, y = 12..31m) ---
  {
    id: 'W17', worldCode: 'W17', num: 17, name: 'The Idea Foundry', instrument: 'The Seed of Arguments',
    ring: 'OUTER', theme: 'SKY_WINDMILLS', pos: polarPos(292, -62, 22.0), deckY: 22.0, radius: 20,
    floating: true, hasWaterfall: true, colorHex: 0xe8e0ce, roofHex: 0xb8643e, glowHex: 0xffd466, houseCount: 16,
  },
  {
    id: 'W19', worldCode: 'W19', num: 19, name: 'Global Merchant Alliance', instrument: 'The Covenant Hem',
    ring: 'OUTER', theme: 'GRAND_CARAVAN_BAZAAR', pos: polarPos(282, -34, 14.0), deckY: 14.0, radius: 21,
    floating: true, hasWaterfall: true, colorHex: 0xebd2a4, roofHex: 0xdca442, glowHex: 0xe8b35a, houseCount: 18,
  },
  {
    id: 'W20', worldCode: 'W20', num: 20, name: 'Wallet, Exchange & DeFi Universe', instrument: 'The Divided Tide',
    ring: 'OUTER', theme: 'GOLDEN_PYRAMID', pos: polarPos(296, -6, 18.0), deckY: 18.0, radius: 22,
    floating: true, hasWaterfall: true, colorHex: 0xe8ca8e, roofHex: 0xdcb24e, glowHex: 0xffd06b, houseCount: 18,
  },
  {
    id: 'W22', worldCode: 'W22', num: 22, name: 'Eternal Gallery of NFTs', instrument: 'The Portrait in Air',
    ring: 'OUTER', theme: 'PAGODA_GALLERY', pos: polarPos(288, 22, 16.5), deckY: 16.5, radius: 21,
    floating: true, hasWaterfall: true, colorHex: 0xf0e2ca, roofHex: 0x2f6e60, glowHex: 0xe8788a, houseCount: 18,
  },
  {
    id: 'W23', worldCode: 'W23', num: 23, name: 'The Eternal Builders', instrument: 'The Bridge That Walks',
    ring: 'OUTER', theme: 'VIADUCT_YARD', pos: polarPos(304, 50, 20.0), deckY: 20.0, radius: 21,
    floating: true, hasWaterfall: true, colorHex: 0xd6c4a8, roofHex: 0x465464, glowHex: 0xd8aa64, houseCount: 18,
  },
  {
    id: 'W24', worldCode: 'W24', num: 24, name: 'The Infinite Academy', instrument: 'The Twin Rain',
    ring: 'OUTER', theme: 'ACADEMY_PYRAMID', pos: polarPos(286, 78, 15.5), deckY: 15.5, radius: 21,
    floating: true, hasWaterfall: true, colorHex: 0xe8d0a6, roofHex: 0x366e7a, glowHex: 0x98d6ff, houseCount: 18,
  },
  {
    id: 'AURELIA_ISLE', worldCode: null, num: 30, name: 'Aurelia — Golden Commerce City', instrument: 'Golden Exchange',
    ring: 'OUTER', theme: 'AURELIA_CAPITAL', pos: polarPos(312, 106, 13.0), deckY: 13.0, radius: 24,
    floating: false, hasWaterfall: true, colorHex: 0xefd092, roofHex: 0xd99e3a, glowHex: 0xffc854, houseCount: 22,
  },
  {
    id: 'W25', worldCode: 'W25', num: 25, name: 'The Eternal Spellforge', instrument: 'The Verb Comb',
    ring: 'OUTER', theme: 'CLOCKWORK_FALLS', pos: polarPos(294, 134, 24.0), deckY: 24.0, radius: 21,
    floating: true, hasWaterfall: true, colorHex: 0xe4d8c4, roofHex: 0x465678, glowHex: 0xb594ff, houseCount: 16,
  },
  {
    id: 'W26', worldCode: 'W26', num: 26, name: 'The Vault of Eternity', instrument: 'The Strata Seal',
    ring: 'OUTER', theme: 'STEPPED_VAULT_PYRAMID', pos: polarPos(288, 162, 17.0), deckY: 17.0, radius: 21,
    floating: true, hasWaterfall: false, colorHex: 0xe0c492, roofHex: 0xd4a246, glowHex: 0xc89b52, houseCount: 16,
  },
  {
    id: 'SOLNITSATA_ISLE', worldCode: null, num: 31, name: 'Solnitsata — Prehistoric Salt Citadel', instrument: 'Halite Tell (~5600 BCE)',
    ring: 'OUTER', theme: 'SOLNITSATA_CAPITAL', pos: polarPos(308, 190, 14.5), deckY: 14.5, radius: 24,
    floating: false, hasWaterfall: true, colorHex: 0xdcc2a0, roofHex: 0xa45438, glowHex: 0xf5d6a4, houseCount: 20,
  },
  {
    id: 'W27', worldCode: 'W27', num: 27, name: 'The Crystal Dominion', instrument: 'The Crystal Grammar',
    ring: 'OUTER', theme: 'DIAMOND_PRISM_SPIRE', pos: polarPos(318, 218, 28.5), deckY: 28.5, radius: 21,
    floating: true, hasWaterfall: true, colorHex: 0xdbeaf8, roofHex: 0x3668a0, glowHex: 0x8ff4ff, houseCount: 16,
  },
  {
    id: 'W28', worldCode: 'W28', num: 28, name: 'Constellation of Minds', instrument: 'The Listening Harp',
    ring: 'OUTER', theme: 'CLOUD_STAR_PAGODA', pos: polarPos(324, 246, 30.5), deckY: 30.5, radius: 21,
    floating: true, hasWaterfall: true, colorHex: 0xede4d4, roofHex: 0x2d586e, glowHex: 0xa8c8ff, houseCount: 16,
  },
  {
    id: 'W29', worldCode: 'W29', num: 29, name: 'The Sovereign Shield', instrument: 'The Unbroken Brow',
    ring: 'OUTER', theme: 'SOVEREIGN_FORTRESS', pos: polarPos(296, 274, 24.5), deckY: 24.5, radius: 23,
    floating: true, hasWaterfall: true, colorHex: 0xefe8d8, roofHex: 0x2e4058, glowHex: 0xf0c975, houseCount: 18,
  },
];

// Enrich every island with exact sanctuary archway & scenic panorama overlook coordinates
export const ONE_LAND_ISLANDS_29 = Object.freeze(
  RAW_ISLANDS.map((isl) => {
    const dirLen = Math.hypot(isl.pos.x, isl.pos.z) || 1;
    const ux = isl.pos.x / dirLen;
    const uz = isl.pos.z / dirLen;
    const overlookR = Math.max(8, isl.radius - 6.5);
    const overlookPos = isl.isMainCity
      ? { x: 18, y: isl.deckY, z: 32 }
      : isl.id === 'W15'
        ? { x: Number((isl.pos.x + 20.5).toFixed(2)), y: isl.deckY, z: Number((isl.pos.z + 11.5).toFixed(2)) }
        : {
          x: Number((isl.pos.x + ux * overlookR).toFixed(2)),
          y: isl.deckY,
          z: Number((isl.pos.z + uz * overlookR).toFixed(2)),
        };
    const sanctuaryPos = {
      x: Number((isl.pos.x - ux * Math.min(6, isl.radius * 0.25)).toFixed(2)),
      y: isl.deckY,
      z: Number((isl.pos.z - uz * Math.min(6, isl.radius * 0.25)).toFixed(2)),
    };
    return Object.freeze({
      ...isl,
      pos: Object.freeze({ ...isl.pos }),
      overlookPos: Object.freeze(overlookPos),
      sanctuaryPos: Object.freeze(sanctuaryPos),
    });
  })
);

const ISLAND_BY_ID = new Map(ONE_LAND_ISLANDS_29.map((isl) => [isl.id, isl]));

// ============================================================================
// 2. EXPLICIT WALKABLE 3D BRIDGE NETWORK (100% CONNECTED ACROSS ALL 29 WORLDS!)
// ============================================================================

const BRIDGE_PAIRS = [
  // 6 Grand Bridges departing from CLEAR outer Atlantis quays & South-East Harbor (ZERO townhouse clipping!)
  { id: 'BR_MAIN_W02', from: 'MAIN_CITY_ATLANTIS', to: 'W02', width: 7.6, archHeight: 5.8, style: 'GRAND_OCEAN', customStart: { x: 26, y: 2.4, z: 36 } },
  { id: 'BR_MAIN_W15', from: 'MAIN_CITY_ATLANTIS', to: 'W15', width: 7.2, archHeight: 6.4, style: 'GRAND_OCEAN', customStart: { x: 52, y: 2.4, z: 24 } },
  { id: 'BR_MAIN_W21', from: 'MAIN_CITY_ATLANTIS', to: 'W21', width: 7.2, archHeight: 5.8, style: 'GRAND_OCEAN', customStart: { x: 56, y: 2.4, z: -26 } },
  { id: 'BR_MAIN_W04', from: 'MAIN_CITY_ATLANTIS', to: 'W04', width: 7.2, archHeight: 5.0, style: 'GRAND_OCEAN', customStart: { x: -24, y: 2.4, z: 36 } },
  { id: 'BR_MAIN_W01', from: 'MAIN_CITY_ATLANTIS', to: 'W01', width: 7.2, archHeight: 6.4, style: 'GRAND_OCEAN', customStart: { x: -58, y: 2.4, z: 22 } },
  { id: 'BR_MAIN_W18', from: 'MAIN_CITY_ATLANTIS', to: 'W18', width: 7.2, archHeight: 5.8, style: 'GRAND_OCEAN', customStart: { x: -58, y: 2.4, z: -26 } },

  // Inner Hero Ring Bridges — including iconic Avatar Sky-Arch Bridge #2 (W02 -> W15, archHeight 10.0m)!
  { id: 'BR_W02_W15', from: 'W02', to: 'W15', width: 7.4, archHeight: 10.0, style: 'SKY_ARCH' },
  { id: 'BR_W15_W21', from: 'W15', to: 'W21', width: 6.8, archHeight: 7.8, style: 'SKY_ARCH' },
  { id: 'BR_W02_W04', from: 'W02', to: 'W04', width: 6.8, archHeight: 8.2, style: 'SKY_ARCH' },
  { id: 'BR_W01_W04', from: 'W01', to: 'W04', width: 6.8, archHeight: 7.2, style: 'SKY_ARCH' },
  { id: 'BR_W18_W01', from: 'W18', to: 'W01', width: 6.8, archHeight: 7.2, style: 'SKY_ARCH' },

  // Radial Sky-Bridges: Inner Ring -> All 12 Middle Avatar Ring Islands (cleanest nearest-sector pairings!)
  { id: 'BR_W21_W03', from: 'W21', to: 'W03', width: 6.8, archHeight: 8.2, style: 'SKY_ARCH' },
  { id: 'BR_W21_W16', from: 'W21', to: 'W16', width: 6.8, archHeight: 8.5, style: 'SKY_ARCH' },
  { id: 'BR_W15_W05', from: 'W15', to: 'W05', width: 6.8, archHeight: 9.0, style: 'SKY_ARCH' },
  { id: 'BR_W15_W06', from: 'W15', to: 'W06', width: 6.8, archHeight: 7.8, style: 'SKY_ARCH' },
  { id: 'BR_W02_W07', from: 'W02', to: 'W07', width: 6.8, archHeight: 8.4, style: 'SKY_ARCH' },
  { id: 'BR_W02_W08', from: 'W02', to: 'W08', width: 6.8, archHeight: 7.6, style: 'SKY_ARCH' },
  { id: 'BR_W04_W09', from: 'W04', to: 'W09', width: 6.8, archHeight: 8.0, style: 'SKY_ARCH' },
  { id: 'BR_W04_W10', from: 'W04', to: 'W10', width: 6.8, archHeight: 9.2, style: 'SKY_ARCH' },
  { id: 'BR_W01_W11', from: 'W01', to: 'W11', width: 6.8, archHeight: 7.2, style: 'SKY_ARCH' },
  { id: 'BR_W01_W12', from: 'W01', to: 'W12', width: 6.8, archHeight: 9.8, style: 'SKY_ARCH' },
  { id: 'BR_W18_W13', from: 'W18', to: 'W13', width: 6.8, archHeight: 7.6, style: 'SKY_ARCH' },
  { id: 'BR_W18_W14', from: 'W18', to: 'W14', width: 6.8, archHeight: 8.4, style: 'SKY_ARCH' },

  // Middle Ring Scenic Sky-Bridge Loop (connecting neighbors all around the 360° archipelago)
  { id: 'BR_W03_W05', from: 'W03', to: 'W05', width: 6.6, archHeight: 7.2, style: 'RING_BRIDGE' },
  { id: 'BR_W05_W06', from: 'W05', to: 'W06', width: 6.6, archHeight: 7.0, style: 'RING_BRIDGE' },
  { id: 'BR_W06_W07', from: 'W06', to: 'W07', width: 6.6, archHeight: 6.8, style: 'RING_BRIDGE' },
  { id: 'BR_W07_W08', from: 'W07', to: 'W08', width: 6.6, archHeight: 7.2, style: 'RING_BRIDGE' },
  { id: 'BR_W08_W09', from: 'W08', to: 'W09', width: 6.6, archHeight: 6.8, style: 'RING_BRIDGE' },
  { id: 'BR_W09_W10', from: 'W09', to: 'W10', width: 6.6, archHeight: 7.4, style: 'RING_BRIDGE' },
  { id: 'BR_W10_W11', from: 'W10', to: 'W11', width: 6.6, archHeight: 7.8, style: 'RING_BRIDGE' },
  { id: 'BR_W11_W12', from: 'W11', to: 'W12', width: 6.6, archHeight: 8.2, style: 'RING_BRIDGE' },
  { id: 'BR_W12_W13', from: 'W12', to: 'W13', width: 6.6, archHeight: 8.0, style: 'RING_BRIDGE' },
  { id: 'BR_W13_W14', from: 'W13', to: 'W14', width: 6.6, archHeight: 7.2, style: 'RING_BRIDGE' },
  { id: 'BR_W14_W16', from: 'W14', to: 'W16', width: 6.6, archHeight: 7.0, style: 'RING_BRIDGE' },
  { id: 'BR_W16_W03', from: 'W16', to: 'W03', width: 6.6, archHeight: 7.0, style: 'RING_BRIDGE' },

  // Radial Sky-Bridges: Middle Ring -> All 13 Outer Archipelago Islands (W17..W29 + Aurelia + Solnitsata)
  { id: 'BR_W16_W17', from: 'W16', to: 'W17', width: 6.6, archHeight: 9.0, style: 'SKY_ARCH' },
  { id: 'BR_W03_W19', from: 'W03', to: 'W19', width: 6.6, archHeight: 8.2, style: 'SKY_ARCH' },
  { id: 'BR_W05_W20', from: 'W05', to: 'W20', width: 6.6, archHeight: 8.6, style: 'SKY_ARCH' },
  { id: 'BR_W06_W22', from: 'W06', to: 'W22', width: 6.6, archHeight: 8.4, style: 'SKY_ARCH' },
  { id: 'BR_W07_W23', from: 'W07', to: 'W23', width: 6.6, archHeight: 8.8, style: 'SKY_ARCH' },
  { id: 'BR_W08_W24', from: 'W08', to: 'W24', width: 6.6, archHeight: 8.2, style: 'SKY_ARCH' },
  { id: 'BR_W09_AURELIA', from: 'W09', to: 'AURELIA_ISLE', width: 6.8, archHeight: 8.6, style: 'SKY_ARCH' },
  { id: 'BR_W10_W25', from: 'W10', to: 'W25', width: 6.6, archHeight: 9.2, style: 'SKY_ARCH' },
  { id: 'BR_W11_W26', from: 'W11', to: 'W26', width: 6.6, archHeight: 8.6, style: 'SKY_ARCH' },
  { id: 'BR_W12_SOLNITSATA', from: 'W12', to: 'SOLNITSATA_ISLE', width: 6.8, archHeight: 8.8, style: 'SKY_ARCH' },
  { id: 'BR_W13_W27', from: 'W13', to: 'W27', width: 6.6, archHeight: 10.5, style: 'SKY_ARCH' },
  { id: 'BR_W14_W28', from: 'W14', to: 'W28', width: 6.6, archHeight: 10.2, style: 'SKY_ARCH' },
  { id: 'BR_W16_W29', from: 'W16', to: 'W29', width: 6.6, archHeight: 9.6, style: 'SKY_ARCH' },
];

function computeBridgeGeometryRecord(spec) {
  const a = ISLAND_BY_ID.get(spec.from);
  const b = ISLAND_BY_ID.get(spec.to);
  if (!a || !b) throw new Error(`Invalid bridge endpoints: ${spec.from} -> ${spec.to}`);

  let sx;
  let sy;
  let sz;
  if (spec.customStart) {
    sx = spec.customStart.x;
    sy = spec.customStart.y;
    sz = spec.customStart.z;
  } else {
    const dx0 = b.pos.x - a.pos.x;
    const dz0 = b.pos.z - a.pos.z;
    const d0 = Math.hypot(dx0, dz0) || 1;
    const offA = Math.max(4, a.radius - 2.6);
    sx = a.pos.x + (dx0 / d0) * offA;
    sy = a.deckY;
    sz = a.pos.z + (dz0 / d0) * offA;
  }

  const dx1 = b.pos.x - sx;
  const dz1 = b.pos.z - sz;
  const d1 = Math.hypot(dx1, dz1) || 1;
  const offB = Math.max(4, b.radius - 2.6);
  const ex = b.pos.x - (dx1 / d1) * offB;
  const ey = b.deckY;
  const ez = b.pos.z - (dz1 / d1) * offB;

  const spanX = ex - sx;
  const spanZ = ez - sz;
  const length = Math.hypot(spanX, spanZ);

  return Object.freeze({
    id: spec.id,
    from: spec.from,
    to: spec.to,
    width: spec.width,
    archHeight: spec.archHeight,
    style: spec.style,
    hasLanterns: true,
    length: Number(length.toFixed(2)),
    start: Object.freeze({ x: Number(sx.toFixed(2)), y: Number(sy.toFixed(2)), z: Number(sz.toFixed(2)) }),
    end: Object.freeze({ x: Number(ex.toFixed(2)), y: Number(ey.toFixed(2)), z: Number(ez.toFixed(2)) }),
    dirX: spanX / (length || 1),
    dirZ: spanZ / (length || 1),
  });
}

export const ONE_LAND_BRIDGES = Object.freeze(BRIDGE_PAIRS.map(computeBridgeGeometryRecord));

// ============================================================================
// 3. EXACT WALK SURFACE, BRIDGE ARCH MATH, GRAPH BFS & ROUTE INTERPOLATOR
// ============================================================================

export function sampleBridgePoint(bridge, t) {
  const u = Math.max(0, Math.min(1, t));
  const x = bridge.start.x + (bridge.end.x - bridge.start.x) * u;
  const z = bridge.start.z + (bridge.end.z - bridge.start.z) * u;
  const y = bridge.start.y * (1 - u) + bridge.end.y * u + bridge.archHeight * 4 * u * (1 - u);
  return { x, y, z };
}

export function getBridgeByEndpoints(a, b) {
  const kA = String(a || '').toUpperCase();
  const kB = String(b || '').toUpperCase();
  for (let i = 0; i < ONE_LAND_BRIDGES.length; i++) {
    const br = ONE_LAND_BRIDGES[i];
    if ((br.from === kA && br.to === kB) || (br.from === kB && br.to === kA)) {
      return br;
    }
  }
  return null;
}

export function getNearestIsland(x, z) {
  let best = ONE_LAND_ISLANDS_29[0];
  let bestDist = Infinity;
  for (let i = 0; i < ONE_LAND_ISLANDS_29.length; i++) {
    const isl = ONE_LAND_ISLANDS_29[i];
    const d = Math.hypot(x - isl.pos.x, z - isl.pos.z) - isl.radius;
    if (d < bestDist) {
      bestDist = d;
      best = isl;
    }
  }
  return best;
}

/**
 * Exact smooth walkable elevation query across Main City, all 48+ arched bridges, and all 31 islands.
 * Also returns safe railing-clamp coordinates (clampX, clampZ) so the walker never falls into the ocean.
 */
export function getWalkSurface(x, z) {
  const px = Number(x) || 0;
  const pz = Number(z) || 0;

  let bestBridge = null;
  let bestBridgePerp = Infinity;
  let bestBridgeU = 0;

  // 1. Check all bridges first (exact parabolic arch deck)
  for (let i = 0; i < ONE_LAND_BRIDGES.length; i++) {
    const b = ONE_LAND_BRIDGES[i];
    const vx = px - b.start.x;
    const vz = pz - b.start.z;
    const proj = vx * b.dirX + vz * b.dirZ;
    const u = proj / (b.length || 1);
    if (u < -0.04 || u > 1.04) continue;
    const perp = Math.abs(-vx * b.dirZ + vz * b.dirX);
    if (perp <= b.width * 0.52 && perp < bestBridgePerp) {
      bestBridge = b;
      bestBridgePerp = perp;
      bestBridgeU = Math.max(0, Math.min(1, u));
    }
  }

  // 2. Check islands & Main City Atlantis
  let inIsland = null;
  for (let i = 0; i < ONE_LAND_ISLANDS_29.length; i++) {
    const isl = ONE_LAND_ISLANDS_29[i];
    if (isl.isMainCity) {
      if (Math.abs(px) <= 62.0 && pz >= -52.0 && pz <= 46.0) {
        inIsland = isl;
        break;
      }
    } else {
      const dist = Math.hypot(px - isl.pos.x, pz - isl.pos.z);
      if (dist <= isl.radius - 0.8) {
        inIsland = isl;
        break;
      }
    }
  }

  if (bestBridge) {
    const bp = sampleBridgePoint(bestBridge, bestBridgeU);
    const y = inIsland ? Math.max(inIsland.deckY, bp.y) : bp.y;
    const zoneType = inIsland && (bestBridgeU < 0.06 || bestBridgeU > 0.94)
      ? (inIsland.isMainCity ? 'MAIN_CITY' : 'ISLAND')
      : 'BRIDGE';
    return {
      walkable: true,
      y,
      zoneType,
      zoneId: zoneType === 'BRIDGE' ? bestBridge.id : inIsland.id,
      worldCode: zoneType === 'BRIDGE' ? null : inIsland.worldCode,
      worldName: zoneType === 'BRIDGE' ? `Bridge ${bestBridge.from} ↔ ${bestBridge.to}` : inIsland.name,
      bridgeId: bestBridge.id,
      bridgeU: bestBridgeU,
      distFromCenterline: bestBridgePerp,
      maxHalfWidth: bestBridge.width * 0.46,
      clampX: px,
      clampZ: pz,
    };
  }

  if (inIsland) {
    return {
      walkable: true,
      y: inIsland.deckY,
      zoneType: inIsland.isMainCity ? 'MAIN_CITY' : 'ISLAND',
      zoneId: inIsland.id,
      worldCode: inIsland.worldCode,
      worldName: inIsland.name,
      bridgeId: null,
      bridgeU: 0,
      distFromCenterline: 0,
      maxHalfWidth: inIsland.radius,
      clampX: px,
      clampZ: pz,
    };
  }

  // 3. Outside walkable bounds: compute closest safe point along nearest bridge railing or island rim
  let clampX = 0;
  let clampZ = 0;
  let clampY = 2.4;
  let minEdgeDist = Infinity;

  for (let i = 0; i < ONE_LAND_BRIDGES.length; i++) {
    const b = ONE_LAND_BRIDGES[i];
    const vx = px - b.start.x;
    const vz = pz - b.start.z;
    const u = Math.max(0, Math.min(1, (vx * b.dirX + vz * b.dirZ) / (b.length || 1)));
    const cx = b.start.x + (b.end.x - b.start.x) * u;
    const cz = b.start.z + (b.end.z - b.start.z) * u;
    const dx = px - cx;
    const dz = pz - cz;
    const dist = Math.hypot(dx, dz);
    const edgeD = Math.max(0, dist - b.width * 0.44);
    if (edgeD < minEdgeDist) {
      minEdgeDist = edgeD;
      const scale = dist > 1e-4 ? Math.min(dist, b.width * 0.44) / dist : 0;
      clampX = cx + dx * scale;
      clampZ = cz + dz * scale;
      clampY = sampleBridgePoint(b, u).y;
    }
  }

  for (let i = 0; i < ONE_LAND_ISLANDS_29.length; i++) {
    const isl = ONE_LAND_ISLANDS_29[i];
    if (isl.isMainCity) {
      const cx = Math.max(-61.0, Math.min(61.0, px));
      const cz = Math.max(-51.0, Math.min(45.0, pz));
      const edgeD = Math.hypot(px - cx, pz - cz);
      if (edgeD < minEdgeDist) {
        minEdgeDist = edgeD;
        clampX = cx;
        clampZ = cz;
        clampY = isl.deckY;
      }
    } else {
      const dx = px - isl.pos.x;
      const dz = pz - isl.pos.z;
      const dist = Math.hypot(dx, dz) || 1;
      const safeR = isl.radius - 1.4;
      const edgeD = Math.max(0, dist - safeR);
      if (edgeD < minEdgeDist) {
        minEdgeDist = edgeD;
        clampX = isl.pos.x + (dx / dist) * safeR;
        clampZ = isl.pos.z + (dz / dist) * safeR;
        clampY = isl.deckY;
      }
    }
  }

  return {
    walkable: false,
    y: clampY,
    zoneType: 'WATER',
    zoneId: 'OCEAN',
    worldCode: null,
    worldName: 'Provadia Ocean',
    bridgeId: null,
    bridgeU: 0,
    distFromCenterline: minEdgeDist,
    maxHalfWidth: 0,
    clampX,
    clampZ,
  };
}

/**
 * Verifies via Breadth-First Search that ALL 29/29 worlds (+ Aurelia & Solnitsata)
 * are 100% reachable on foot from MAIN_CITY_ATLANTIS across ONE_LAND_BRIDGES.
 */
export function verifyOneLandConnectivity() {
  const adj = new Map();
  for (const isl of ONE_LAND_ISLANDS_29) adj.set(isl.id, []);
  for (const br of ONE_LAND_BRIDGES) {
    if (adj.has(br.from) && adj.has(br.to)) {
      adj.get(br.from).push(br.to);
      adj.get(br.to).push(br.from);
    }
  }
  const visited = new Set(['MAIN_CITY_ATLANTIS']);
  const queue = ['MAIN_CITY_ATLANTIS'];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const next of adj.get(cur) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  const worlds29 = ONE_LAND_ISLANDS_29.filter((i) => i.worldCode);
  const missingWorlds = worlds29.filter((w) => !visited.has(w.id)).map((w) => w.id);
  return {
    ok: missingWorlds.length === 0 && visited.size === ONE_LAND_ISLANDS_29.length,
    totalNodes: ONE_LAND_ISLANDS_29.length,
    reachableNodes: visited.size,
    worlds29Count: worlds29.length,
    reachableWorlds29: worlds29.length - missingWorlds.length,
    missingWorlds,
    bridgesCount: ONE_LAND_BRIDGES.length,
  };
}

function findShortestNodePath(fromId, toId) {
  if (fromId === toId) return [fromId];
  const adj = new Map();
  for (const isl of ONE_LAND_ISLANDS_29) adj.set(isl.id, []);
  for (const br of ONE_LAND_BRIDGES) {
    adj.get(br.from)?.push(br.to);
    adj.get(br.to)?.push(br.from);
  }
  const prev = new Map([[fromId, null]]);
  const q = [fromId];
  while (q.length > 0) {
    const cur = q.shift();
    if (cur === toId) break;
    for (const nxt of adj.get(cur) || []) {
      if (!prev.has(nxt)) {
        prev.set(nxt, cur);
        q.push(nxt);
      }
    }
  }
  if (!prev.has(toId)) return [fromId, toId];
  const path = [];
  let p = toId;
  while (p !== null) {
    path.push(p);
    p = prev.get(p);
  }
  return path.reverse();
}

/**
 * Generates a dense, silky-smooth on-foot walk route across any sequence of islands/bridges
 * (e.g. ['MAIN_CITY_ATLANTIS', 'W02', 'W15'] for the continuous 2-bridge 4K walk film!).
 */
export function getWalkRoute(nodeIds = ['MAIN_CITY_ATLANTIS', 'W02', 'W15']) {
  const input = Array.isArray(nodeIds) && nodeIds.length > 0
    ? nodeIds.map((id) => String(id).toUpperCase())
    : ['MAIN_CITY_ATLANTIS', 'W02', 'W15'];

  // Expand via BFS if any pair isn't directly bridged
  const expanded = [input[0]];
  for (let i = 0; i < input.length - 1; i++) {
    const leg = findShortestNodePath(input[i], input[i + 1]);
    for (let j = 1; j < leg.length; j++) expanded.push(leg[j]);
  }

  const rawPoints = [];
  const pushLinear = (p0, p1, steps, zoneInfo) => {
    for (let s = 0; s < steps; s++) {
      const f = s / steps;
      rawPoints.push({
        x: p0.x + (p1.x - p0.x) * f,
        y: p0.y + (p1.y - p0.y) * f,
        z: p0.z + (p1.z - p0.z) * f,
        ...zoneInfo,
      });
    }
  };

  for (let i = 0; i < expanded.length - 1; i++) {
    const fromNode = ISLAND_BY_ID.get(expanded[i]);
    const toNode = ISLAND_BY_ID.get(expanded[i + 1]);
    const br = getBridgeByEndpoints(expanded[i], expanded[i + 1]);
    if (!fromNode || !toNode || !br) continue;

    const forward = br.from === fromNode.id;
    const bStart = forward ? br.start : br.end;
    const bEnd = forward ? br.end : br.start;

    // 1. Walk across starting plaza/promenade to bridgehead
    if (i === 0) {
      const origin = fromNode.isMainCity
        ? { x: 18, y: fromNode.deckY, z: 32 }
        : { x: fromNode.pos.x, y: fromNode.deckY, z: fromNode.pos.z };
      const approachSteps = Math.max(14, Math.round(Math.hypot(bStart.x - origin.x, bStart.z - origin.z) / 1.1));
      pushLinear(origin, bStart, approachSteps, {
        zoneType: fromNode.isMainCity ? 'MAIN_CITY' : 'ISLAND',
        zoneId: fromNode.id,
        worldCode: fromNode.worldCode,
        worldName: fromNode.name,
      });
    } else if (rawPoints.length > 0) {
      // Smooth curved arc across the clear intermediate island plaza (avoiding central monument collision!)
      const prevPt = rawPoints[rawPoints.length - 1];
      const mx = (prevPt.x + bStart.x) * 0.5 - fromNode.pos.x;
      const mz = (prevPt.z + bStart.z) * 0.5 - fromNode.pos.z;
      const mLen = Math.hypot(mx, mz);
      const safeR = Math.max(9.5, Math.min(fromNode.radius * 0.45, 11.5));
      let ctrlX;
      let ctrlZ;
      if (mLen > 2.5) {
        ctrlX = fromNode.pos.x + (mx / mLen) * safeR;
        ctrlZ = fromNode.pos.z + (mz / mLen) * safeR;
      } else {
        const dx = bStart.x - prevPt.x;
        const dz = bStart.z - prevPt.z;
        const dl = Math.hypot(dx, dz) || 1;
        ctrlX = fromNode.pos.x + (-dz / dl) * safeR;
        ctrlZ = fromNode.pos.z + (dx / dl) * safeR;
      }
      const midCtrl = { x: ctrlX, y: fromNode.deckY, z: ctrlZ };
      const arcSteps = Math.max(22, Math.round((fromNode.radius * 1.5) / 1.1));
      for (let s = 1; s <= arcSteps; s++) {
        const t = s / arcSteps;
        const omt = 1 - t;
        rawPoints.push({
          x: omt * omt * prevPt.x + 2 * omt * t * midCtrl.x + t * t * bStart.x,
          y: fromNode.deckY,
          z: omt * omt * prevPt.z + 2 * omt * t * midCtrl.z + t * t * bStart.z,
          zoneType: fromNode.isMainCity ? 'MAIN_CITY' : 'ISLAND',
          zoneId: fromNode.id,
          worldCode: fromNode.worldCode,
          worldName: fromNode.name,
        });
      }
    }

    // 2. Walk physically along the parabolic arched bridge deck (fine spacing for silky camera motion)
    const brSteps = Math.max(56, Math.round(br.length / 0.55));
    for (let s = 0; s <= brSteps; s++) {
      const localU = s / brSteps;
      const sampleU = forward ? localU : 1 - localU;
      const pt = sampleBridgePoint(br, sampleU);
      rawPoints.push({
        x: pt.x,
        y: pt.y,
        z: pt.z,
        zoneType: 'BRIDGE',
        zoneId: br.id,
        worldCode: null,
        worldName: `Bridge ${br.from} ↔ ${br.to}`,
      });
    }

    // 3. Final arrival onto destination island open plaza (facing W15 Blue Hologram!) & cliffside overlook!
    if (i === expanded.length - 2) {
      const plazaPt = toNode.id === 'W15'
        ? { x: Number((toNode.pos.x - 4.5).toFixed(2)), y: toNode.deckY, z: Number((toNode.pos.z + 5.8).toFixed(2)) }
        : {
          x: toNode.pos.x + (bEnd.x - toNode.pos.x) * 0.28,
          y: toNode.deckY,
          z: toNode.pos.z + (bEnd.z - toNode.pos.z) * 0.28,
        };
      const endPt = toNode.overlookPos;
      pushLinear(bEnd, plazaPt, 16, {
        zoneType: toNode.isMainCity ? 'MAIN_CITY' : 'ISLAND',
        zoneId: toNode.id,
        worldCode: toNode.worldCode,
        worldName: toNode.name,
      });
      pushLinear(plazaPt, endPt, 18, {
        zoneType: toNode.isMainCity ? 'MAIN_CITY' : 'ISLAND',
        zoneId: toNode.id,
        worldCode: toNode.worldCode,
        worldName: toNode.name,
      });
      rawPoints.push({
        x: endPt.x,
        y: endPt.y,
        z: endPt.z,
        zoneType: toNode.isMainCity ? 'MAIN_CITY' : 'ISLAND',
        zoneId: toNode.id,
        worldCode: toNode.worldCode,
        worldName: toNode.name,
      });
    }
  }

  // Compute cumulative distance, normalized progress u, and smooth lookAhead target per waypoint
  let totalDist = 0;
  for (let i = 0; i < rawPoints.length; i++) {
    if (i > 0) {
      totalDist += Math.hypot(
        rawPoints[i].x - rawPoints[i - 1].x,
        rawPoints[i].y - rawPoints[i - 1].y,
        rawPoints[i].z - rawPoints[i - 1].z
      );
    }
    rawPoints[i].distAlongRoute = Number(totalDist.toFixed(2));
  }
  const invTotal = totalDist > 1e-4 ? 1 / totalDist : 1;
  for (let i = 0; i < rawPoints.length; i++) {
    rawPoints[i].u = Number((rawPoints[i].distAlongRoute * invTotal).toFixed(5));
    const ahead = rawPoints[Math.min(rawPoints.length - 1, i + 4)];
    rawPoints[i].lookAhead = { x: ahead.x, y: ahead.y + 1.85, z: ahead.z };
  }

  return rawPoints;
}

// ============================================================================
// 4. 3D AVATAR ARCHIPELAGO BUILDER (INSTANCEDMESH FOR <140 EXTRA DRAW CALLS!)
// ============================================================================

function createArrivalPlaqueMaterial(THREE, title, subtitle, accentHex) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return new THREE.MeshStandardMaterial({ color: 0x241c12, emissive: new THREE.Color(accentHex), emissiveIntensity: 0.3 });
  }
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141a28';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#e5be62';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 118);
  const css = '#' + (accentHex >>> 0).toString(16).padStart(6, '0');
  ctx.strokeStyle = css;
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 484, 100);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8e0a4';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(String(title).slice(0, 28), 256, 48);
  ctx.fillStyle = css;
  ctx.font = 'bold 18px monospace';
  ctx.fillText(String(subtitle).slice(0, 38), 256, 90);
  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.25, emissive: new THREE.Color(0x1f1810), emissiveIntensity: 0.45 });
}

/**
 * Builds the complete One Land 29-Island Avatar Archipelago, 48+ Walkable Bridges,
 * ~640+ instanced houses/villas, lush trees, glowing lanterns, and 42 Endless Horizon Spires.
 */
export function buildOneLandArchipelagoV13(THREE, mats, opts = {}) {
  const m = mats && typeof mats === 'object' ? mats : {};
  const rand = createPrng(20313);

  const group = new THREE.Group();
  group.name = 'PROVADIA_OneLand_Archipelago_v13';

  const islandGroups = new Map();
  const bridgeGroups = new Map();
  const animatedSpinners = [];
  const floatingSubRocks = [];
  let w15BlueHologram = null;

  // Shared high-craft PBR materials (preserving procedural maps + bumpMaps from waterfront_materials_pbr!)
  const stoneMat = m.ashlarStone || m.stone || new THREE.MeshStandardMaterial({ color: 0xc5bba6, roughness: 0.84, metalness: 0.05 });
  const marbleMat = m.marbleTrim || new THREE.MeshStandardMaterial({ color: 0xece5d6, roughness: 0.62, metalness: 0.06 });
  const cliffMat = m.cliffRock || new THREE.MeshStandardMaterial({ color: 0x5d5a52, roughness: 0.92, metalness: 0.04 });
  const turfMat = new THREE.MeshStandardMaterial({ color: 0x3f7d42, roughness: 0.88, metalness: 0.02 });
  const foliageMat = m.foliage || new THREE.MeshStandardMaterial({ color: 0x2e6632, roughness: 0.86, metalness: 0.02 });
  const bronzeMat = m.darkBronze || new THREE.MeshStandardMaterial({ color: 0x52422d, roughness: 0.36, metalness: 0.68 });
  const goldMat = m.orichalcumGold || new THREE.MeshStandardMaterial({ color: 0xdfb458, roughness: 0.28, metalness: 0.78 });
  const copperMat = m.copperDome || new THREE.MeshStandardMaterial({ color: 0x4b9688, roughness: 0.38, metalness: 0.62 });
  const deckMat = m.cobble || new THREE.MeshStandardMaterial({ color: 0x8f8576, roughness: 0.78, metalness: 0.05 });
  const timberMat = m.agedTimber || new THREE.MeshStandardMaterial({ color: 0x60432b, roughness: 0.84, metalness: 0.04 });

  // Cloned procedural PBR materials with white base color so InstancedMesh.setColorAt tints REAL textures!
  const basePlaster = m.warmPlaster || m.plaster || null;
  const houseWallMat = basePlaster && typeof basePlaster.clone === 'function'
    ? (() => { const c = basePlaster.clone(); c.color.setHex(0xffffff); return c; })()
    : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, metalness: 0.03 });

  const baseRoof = m.terracottaRoof || m.slateRoof || m.roofSlate || null;
  const houseRoofMat = baseRoof && typeof baseRoof.clone === 'function'
    ? (() => { const c = baseRoof.clone(); c.color.setHex(0xffffff); return c; })()
    : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.76, metalness: 0.08 });

  const baseWin = m.windowDayGlass || m.windowGlass || null;
  const windowGlowMat = baseWin && typeof baseWin.clone === 'function'
    ? (() => {
      const c = baseWin.clone();
      c.emissive = new THREE.Color(0xffbe58);
      c.emissiveIntensity = 0.45;
      return c;
    })()
    : new THREE.MeshStandardMaterial({
      color: 0x284056,
      emissive: new THREE.Color(0xffbe58),
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.2,
    });

  const lanternBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: new THREE.Color(0xffb84c),
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const leyCoreMat = new THREE.MeshStandardMaterial({
    color: 0x58f0ff,
    emissive: new THREE.Color(0x36dcff),
    emissiveIntensity: 1.55,
    roughness: 0.2,
  });
  const surferCyanMat = new THREE.MeshStandardMaterial({
    color: 0x56f0ff,
    emissive: new THREE.Color(0x28dcff),
    emissiveIntensity: 1.65,
    roughness: 0.18,
    metalness: 0.25,
  });
  const surferBronzeMat = new THREE.MeshStandardMaterial({
    color: 0xc99c4a,
    emissive: new THREE.Color(0x261806),
    emissiveIntensity: 0.35,
    roughness: 0.32,
    metalness: 0.78,
  });
  const horizonRockMat = new THREE.MeshStandardMaterial({ color: 0x4c6272, roughness: 0.92, metalness: 0.04 });
  const horizonCapMat = new THREE.MeshStandardMaterial({ color: 0x376d54, roughness: 0.88, metalness: 0.02 });
  const horizonFallMat = new THREE.MeshBasicMaterial({
    color: 0x9cf0ff, transparent: true, opacity: 0.46, side: THREE.DoubleSide, depthWrite: false,
  });

  // Collect instance transforms across all 31 satellite islands + 48 bridges + 42 horizon spires!
  const islandPlazaT = [];
  const islandTurfT = [];
  const islandCurbT = [];
  const islandRootT = [];
  const islandBedrockT = [];
  const islandSubRockT = [];
  const archPillarT = [];
  const archLintelT = [];
  const housePlinthT = [];
  const houseWallT = [];
  const houseCorniceT = [];
  const houseRoofT = [];
  const houseWinT = [];
  const treeTrunkT = [];
  const treeCrownT = [];
  const lanternPostT = [];
  const lanternBulbT = [];
  const bridgeDeckT = [];
  const bridgeRailT = [];
  const bridgeRibT = [];
  const horizonSpireT = [];
  const horizonCapT = [];
  const horizonFallT = [];

  // File 208 AI Surfer Living Instrument descriptors (1 per satellite island = 31 animated monuments in 4 draw calls!)
  const surferMonuments = [];

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  // =========================================================================
  // A. SCULPT ALL 31 ISLANDS (29 WORLDS + AURELIA + SOLNITSATA) + LANDMARKS
  // =========================================================================

  const villaWallPalette = [0xf2e4cc, 0xe8bc76, 0xdc8c62, 0x8db9ba, 0xe8b6a4, 0xf4ead6];
  const villaRoofPalette = [0xc25e3c, 0x41566c, 0xd8983c, 0x347868, 0xa85038];

  // Map bridge arrival points & angles per island so houses/trees NEVER block 10m-wide bridgehead avenues!
  const bridgeEndsByIsland = new Map();
  for (const br of ONE_LAND_BRIDGES) {
    const a = ISLAND_BY_ID.get(br.from);
    const b = ISLAND_BY_ID.get(br.to);
    if (a && !a.isMainCity) {
      if (!bridgeEndsByIsland.has(a.id)) bridgeEndsByIsland.set(a.id, []);
      bridgeEndsByIsland.get(a.id).push({
        bridgeId: br.id,
        x: br.start.x,
        z: br.start.z,
        ang: Math.atan2(br.start.z - a.pos.z, br.start.x - a.pos.x),
      });
    }
    if (b && !b.isMainCity) {
      if (!bridgeEndsByIsland.has(b.id)) bridgeEndsByIsland.set(b.id, []);
      bridgeEndsByIsland.get(b.id).push({
        bridgeId: br.id,
        x: br.end.x,
        z: br.end.z,
        ang: Math.atan2(br.end.z - b.pos.z, br.end.x - b.pos.x),
      });
    }
  }

  function pointToSegmentDist2D(px, pz, ax, az, bx, bz) {
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
    const t = Math.max(0, Math.min(1.12, ((px - ax) * abx + (pz - az) * abz) / lenSq));
    return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
  }

  function isPositionClearForIsland(isl, wx, wz, bEnds, avenueHalfWidth, overlookClearR) {
    for (let i = 0; i < bEnds.length; i++) {
      const be = bEnds[i];
      if (pointToSegmentDist2D(wx, wz, isl.pos.x, isl.pos.z, be.x, be.z) < avenueHalfWidth) {
        return false;
      }
    }
    if (Math.hypot(wx - isl.overlookPos.x, wz - isl.overlookPos.z) < overlookClearR) {
      return false;
    }
    if (isl.id === 'W15') {
      const lx = wx - isl.pos.x;
      const lz = wz - isl.pos.z;
      // Keep W15's central Hologram Plaza, Sky-Arch Bridge #2 sightline & cliffside overlook 100% open!
      if (Math.hypot(lx - 5.5, lz + 7.2) < 13.5) return false;
      if (pointToSegmentDist2D(lx, lz, -16.7, 21.7, 5.5, -7.2) < 9.5) return false;
      if (pointToSegmentDist2D(lx, lz, -4.5, 5.8, 20.5, 11.5) < 9.5) return false;
    }
    return true;
  }

  for (let idx = 0; idx < ONE_LAND_ISLANDS_29.length; idx++) {
    const isl = ONE_LAND_ISLANDS_29[idx];
    if (isl.isMainCity) {
      const mainAnchor = new THREE.Group();
      mainAnchor.name = 'OneLand_Island_MAIN_CITY_ATLANTIS';
      islandGroups.set(isl.id, mainAnchor);
      group.add(mainAnchor);
      continue;
    }

    const iGroup = new THREE.Group();
    iGroup.name = `OneLand_Island_${isl.id}`;
    iGroup.position.set(isl.pos.x, 0, isl.pos.z);

    const R = isl.radius;
    const Y = isl.deckY;

    // 1. Sculpted Organic Terraced Terrain (Instanced for ultra-low draw calls!)
    islandPlazaT.push({ x: isl.pos.x, y: Y - 0.7, z: isl.pos.z, sx: R * 0.98, sy: 1.4, sz: R * 0.98 });
    islandTurfT.push({ x: isl.pos.x, y: Y - 1.15, z: isl.pos.z, sx: R * 1.06, sy: 0.85, sz: R * 1.06 });
    islandCurbT.push({ x: isl.pos.x, y: Y + 0.08, z: isl.pos.z, sx: R * 0.96, sy: R * 0.96, sz: 1.0, rx: Math.PI * 0.5 });

    if (isl.floating) {
      const rootH = Math.max(12, Y * 1.45 + R * 0.65);
      islandRootT.push({ x: isl.pos.x, y: Y - 1.5 - rootH * 0.5, z: isl.pos.z, sx: R * 1.04, sy: rootH, sz: R * 1.04, flip: true });

      const leyCore = new THREE.Mesh(new THREE.OctahedronGeometry(R * 0.22, 1), leyCoreMat);
      leyCore.position.y = Y - 1.8 - rootH * 0.82;
      iGroup.add(leyCore);
      animatedSpinners.push({ mesh: leyCore, speed: 0.75 + (idx % 5) * 0.15 });

      for (let b = 0; b < 2; b++) {
        const ang = idx * 1.3 + b * Math.PI;
        const subR = R * 1.24;
        const sc = 2.6 + b * 1.2;
        islandSubRockT.push({ x: isl.pos.x + Math.cos(ang) * subR, y: Y - 4.5 - b * 3.5, z: isl.pos.z + Math.sin(ang) * subR, sx: sc, sy: sc * 0.85, sz: sc });
      }
    } else {
      const baseH = Y + 4.5;
      islandBedrockT.push({ x: isl.pos.x, y: Y - 1.4 - baseH * 0.5, z: isl.pos.z, sx: R * 1.12, sy: baseH, sz: R * 1.12 });
    }

    // 2. Signature Civic Monument + File 208 AI Surfer Living Instrument (per island!)
    const accentMat = new THREE.MeshStandardMaterial({
      color: isl.glowHex, emissive: new THREE.Color(isl.glowHex), emissiveIntensity: 1.35, roughness: 0.22,
    });

    if (isl.id === 'W15') {
      // File 208: UNOBSTRUCTED Monumental 3-Layer AI Surfer Live Blue Hologram Board on W15's open plaza!
      // NO blocking central black spire! Faces dead-on down Sky-Arch Bridge #2 (W02 (78,82) -> W15 (124,22)).
      const w02Ref = ISLAND_BY_ID.get('W02');
      const faceToW02Yaw = w02Ref
        ? Math.atan2(w02Ref.pos.x - isl.pos.x, w02Ref.pos.z - isl.pos.z)
        : Math.atan2(-46, 60);

      w15BlueHologram = createW15LiveBlueHologramBoard(THREE, {
        name: 'W15_OneLand_Island_Live_Blue_Hologram',
        mode: 'island_w15',
        width: 11.4,
        height: 6.4,
        pedestal: true,
        pedestalHeight: 1.45,
        position: [5.5, Y + 0.05, -7.2],
        rotationY: faceToW02Yaw,
        subtitle: '238 AGENTS · 29 ISLANDS · HERMES · OPENCLAW · MUSE · OPENCODE · CODEX · PI AGENT · SOLNIK',
        withLight: true,
      });
      iGroup.add(w15BlueHologram.group);

      // Register W15's floating overhead AI Surfer Living Instrument Crown high above the Hologram (ZERO obstruction!)
      surferMonuments.push({
        id: isl.id,
        x: isl.pos.x + 5.5,
        baseY: Y + 12.6,
        z: isl.pos.z - 7.2,
        scale: 1.25,
        phase: 0.0,
        glowHex: isl.glowHex,
      });
    } else if (/PYRAMID/.test(isl.theme)) {
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(6.4, 11.5, 4), stoneMat);
      pyr.rotation.y = Math.PI * 0.25;
      pyr.position.y = Y + 5.8;
      iGroup.add(pyr);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.0, 4), goldMat);
      cap.rotation.y = Math.PI * 0.25;
      cap.position.y = Y + 11.8;
      iGroup.add(cap);
      surferMonuments.push({
        id: isl.id, x: isl.pos.x, baseY: Y + 13.8, z: isl.pos.z, scale: 0.92, phase: idx * 0.85, glowHex: isl.glowHex,
      });
    } else if (/PAGODA/.test(isl.theme)) {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 4.3, 8.8, 4), stoneMat);
      body.rotation.y = Math.PI * 0.25;
      body.position.y = Y + 4.4;
      iGroup.add(body);
      const eaves = new THREE.Mesh(new THREE.ConeGeometry(5.2, 3.2, 4), copperMat);
      eaves.rotation.y = Math.PI * 0.25;
      eaves.position.y = Y + 10.2;
      iGroup.add(eaves);
      surferMonuments.push({
        id: isl.id, x: isl.pos.x, baseY: Y + 12.6, z: isl.pos.z, scale: 0.92, phase: idx * 0.85, glowHex: isl.glowHex,
      });
    } else if (/CRYSTAL|PRISM|HALITE/.test(isl.theme)) {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(2.8, 12.8, 6), accentMat);
      crystal.position.y = Y + 6.5;
      iGroup.add(crystal);
      surferMonuments.push({
        id: isl.id, x: isl.pos.x, baseY: Y + 11.8, z: isl.pos.z, scale: 0.95, phase: idx * 0.85, glowHex: isl.glowHex,
      });
    } else {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.3, 5.8, 10), stoneMat);
      drum.position.y = Y + 3.0;
      iGroup.add(drum);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(3.8, 10, 7),
        isl.id === 'W02' || isl.id === 'AURELIA_ISLE' || isl.id === 'W29' ? goldMat : copperMat
      );
      dome.position.y = Y + 6.0;
      iGroup.add(dome);
      surferMonuments.push({
        id: isl.id,
        x: isl.pos.x,
        baseY: Y + (isl.id === 'W02' ? 10.8 : 10.2),
        z: isl.pos.z,
        scale: isl.ring === 'INNER' ? 1.15 : 0.9,
        phase: isl.id === 'W02' ? 2.5 : idx * 0.85,
        glowHex: isl.glowHex,
      });
    }

    // 3. Engraved Arrival Archway at the island's hero bridgehead (pillars/lintels instanced!)
    const bEnds = bridgeEndsByIsland.get(isl.id) || [{ bridgeId: '', x: isl.pos.x + R, z: isl.pos.z, ang: 0 }];
    let primaryBridgeEnd = bEnds[0];
    if (isl.id === 'W15') {
      primaryBridgeEnd = bEnds.find((b) => b.bridgeId === 'BR_W02_W15') || bEnds[0];
    } else if (isl.id === 'W02') {
      primaryBridgeEnd = bEnds.find((b) => b.bridgeId === 'BR_MAIN_W02') || bEnds[0];
    }
    const primaryAng = primaryBridgeEnd.ang;
    const archR = R - 3.2;
    const archX = isl.pos.x + Math.cos(primaryAng) * archR;
    const archZ = isl.pos.z + Math.sin(primaryAng) * archR;
    const archYaw = -primaryAng + Math.PI * 0.5;
    const cY = Math.cos(archYaw);
    const sY = Math.sin(archYaw);
    for (const px of [-3.6, 3.6]) {
      archPillarT.push({ x: archX + px * cY, y: Y + 3.6, z: archZ - px * sY, sx: 0.95, sy: 7.2, sz: 0.95, ry: archYaw });
    }
    archLintelT.push({ x: archX, y: Y + 7.3, z: archZ, sx: 8.6, sy: 1.4, sz: 1.08, ry: archYaw });
    if (isl.ring === 'INNER') {
      const plaqueMat = createArrivalPlaqueMaterial(THREE, isl.worldCode ? `${isl.worldCode} · ${isl.name}` : isl.name, isl.instrument, isl.glowHex);
      const plaqueF = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.25), plaqueMat);
      plaqueF.position.set(Math.cos(primaryAng) * archR + sY * 0.6, Y + 7.3, Math.sin(primaryAng) * archR + cY * 0.6);
      plaqueF.rotation.y = archYaw;
      iGroup.add(plaqueF);
    }

    // 4. Populate Sculpted PBR Houses (Ashlar Plinth + Coastal Plaster + Marble Cornice + Pitched Roof + Mullioned Windows!)
    //    Strictly keeps r < 12.5m central plaza FREE + 10m-wide bridgehead avenues FREE + overlooks FREE!
    const hCount = Math.round((isl.houseCount || 18) * 1.55);
    const minHouseR = isl.id === 'W15' ? Math.max(21.2, R * 0.71) : Math.max(13.8, R * 0.65);
    const maxHouseR = R * 0.85;

    for (let h = 0; h < hCount; h++) {
      const ang = (h / hCount) * Math.PI * 2 + (idx * 0.27);
      const ringFrac = h % 3 === 0 ? 0.0 : h % 3 === 1 ? 0.52 : 1.0;
      const dist = minHouseR + (maxHouseR - minHouseR) * ringFrac;
      const wx = isl.pos.x + Math.cos(ang) * dist;
      const wz = isl.pos.z + Math.sin(ang) * dist;

      if (!isPositionClearForIsland(isl, wx, wz, bEnds, 6.4, isl.id === 'W15' ? 11.5 : 9.2)) continue;

      const bw = 2.9 + (h % 3) * 0.82;
      const bd = 2.6 + ((h + 1) % 3) * 0.72;
      const bh = 3.5 + (h % 4) * 1.35;
      const plinthH = 0.75;
      const yaw = -ang + Math.PI * 0.5;

      const wCol = h % 3 === 0 ? isl.colorHex : villaWallPalette[(idx + h) % villaWallPalette.length];
      const rCol = h % 2 === 0 ? isl.roofHex : villaRoofPalette[(idx + h) % villaRoofPalette.length];

      // Carved stone foundation plinth
      housePlinthT.push({ x: wx, y: Y + plinthH * 0.5, z: wz, sx: bw + 0.32, sy: plinthH, sz: bd + 0.32, ry: yaw });
      // Multi-story textured plaster walls
      houseWallT.push({ x: wx, y: Y + plinthH + bh * 0.5, z: wz, sx: bw, sy: bh, sz: bd, ry: yaw, color: wCol });
      // Overhanging carved marble eaves cornice
      houseCorniceT.push({ x: wx, y: Y + plinthH + bh + 0.14, z: wz, sx: bw + 0.42, sy: 0.28, sz: bd + 0.42, ry: yaw });
      // Pitched tiled/slate roof
      houseRoofT.push({ x: wx, y: Y + plinthH + bh + 1.42, z: wz, sx: bw * 0.86, sy: 2.35, sz: bd * 0.86, ry: yaw + Math.PI * 0.25, color: rCol });
      // Recessed mullioned window facade facing the open central plaza
      houseWinT.push({
        x: wx - Math.cos(ang) * (bd * 0.51),
        y: Y + plinthH + bh * 0.56,
        z: wz - Math.sin(ang) * (bd * 0.51),
        sx: bw * 0.58, sy: bh * 0.38, sz: 0.14, ry: yaw,
      });

      if (h % 2 === 0) {
        const tang = ang + 0.14;
        const tr = R * 0.90;
        const tx = isl.pos.x + Math.cos(tang) * tr;
        const tz = isl.pos.z + Math.sin(tang) * tr;
        if (isPositionClearForIsland(isl, tx, tz, bEnds, 5.6, isl.id === 'W15' ? 10.5 : 8.2)) {
          const tsc = 0.85 + (h % 3) * 0.25;
          treeTrunkT.push({ x: tx, y: Y + 1.1 * tsc, z: tz, sx: tsc, sy: tsc, sz: tsc });
          treeCrownT.push({ x: tx, y: Y + 3.4 * tsc, z: tz, sx: tsc, sy: tsc * 1.25, sz: tsc });
        }
      }
    }

    islandGroups.set(isl.id, iGroup);
    group.add(iGroup);
  }

  // =========================================================================
  // B. BUILD ALL 48 PHYSICAL WALKABLE ARCHED BRIDGES (EXACT deckY(t) MATCH!)
  // =========================================================================

  for (let bi = 0; bi < ONE_LAND_BRIDGES.length; bi++) {
    const br = ONE_LAND_BRIDGES[bi];
    const bGroup = new THREE.Group();
    bGroup.name = `OneLand_Bridge_${br.id}`;
    bridgeGroups.set(br.id, bGroup);
    group.add(bGroup);

    const segs = Math.max(12, Math.min(28, Math.round(br.length / 4.2)));
    const bridgeYaw = Math.atan2(br.dirX, br.dirZ);
    const perpX = -br.dirZ;
    const perpZ = br.dirX;

    for (let s = 0; s < segs; s++) {
      const u0 = s / segs;
      const u1 = (s + 1) / segs;
      const um = (u0 + u1) * 0.5;
      const p0 = sampleBridgePoint(br, u0);
      const p1 = sampleBridgePoint(br, u1);
      const pm = sampleBridgePoint(br, um);

      const horiz = Math.hypot(p1.x - p0.x, p1.z - p0.z);
      const dy = p1.y - p0.y;
      const segLen = Math.hypot(horiz, dy) + 0.18;
      const pitch = -Math.atan2(dy, horiz);

      // Walkable cobblestone bridge deck slab
      bridgeDeckT.push({ x: pm.x, y: pm.y - 0.22, z: pm.z, sx: br.width, sy: 0.44, sz: segLen, rx: pitch, ry: bridgeYaw });
      // Sculpted bronze arch under-rib
      bridgeRibT.push({ x: pm.x, y: pm.y - 0.68, z: pm.z, sx: br.width + 0.45, sy: 0.52, sz: segLen, rx: pitch, ry: bridgeYaw });

      // Ornate golden-bronze side railings on both sides of the bridge
      for (const side of [-1, 1]) {
        const off = side * (br.width * 0.5 - 0.18);
        bridgeRailT.push({
          x: pm.x + perpX * off,
          y: pm.y + 0.58,
          z: pm.z + perpZ * off,
          sx: 0.26, sy: 1.05, sz: segLen, rx: pitch, ry: bridgeYaw,
        });
      }

      // Warm glowing street lanterns spaced smoothly along the bridge railings!
      if (s === 1 || s === Math.floor(segs * 0.5) || s === segs - 2) {
        for (const side of [-1, 1]) {
          const off = side * (br.width * 0.5 - 0.16);
          const lx = pm.x + perpX * off;
          const lz = pm.z + perpZ * off;
          lanternPostT.push({ x: lx, y: pm.y + 2.1, z: lz });
          lanternBulbT.push({ x: lx, y: pm.y + 3.45, z: lz });
        }
      }
    }
  }

  // =========================================================================
  // C. 42 ENDLESS HORIZON AVATAR SILHOUETTES (r = 440m..880m, 360° VASTNESS!)
  // =========================================================================

  const HORIZON_COUNT = 42;
  for (let h = 0; h < HORIZON_COUNT; h++) {
    const ang = (h / HORIZON_COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const dist = 450 + (h % 4) * 112 + rand() * 48;
    const hx = Math.cos(ang) * dist;
    const hz = Math.sin(ang) * dist;
    const spireR = 24 + (h % 5) * 11;
    const spireH = 52 + (h % 6) * 24;
    const isFloating = h % 3 !== 0;
    const baseY = isFloating ? 26 + (h % 5) * 14 : spireH * 0.42;

    horizonSpireT.push({ x: hx, y: baseY, z: hz, sx: spireR, sy: spireH, sz: spireR * (0.85 + rand() * 0.35), flip: isFloating });
    horizonCapT.push({ x: hx, y: isFloating ? baseY + spireH * 0.52 : baseY + spireH * 0.48, z: hz, sx: spireR * 1.12, sy: 8 + (h % 3) * 4, sz: spireR * 1.05 });
    if (isFloating && h % 2 === 0) {
      horizonFallT.push({ x: hx - Math.cos(ang) * (spireR * 0.65), y: baseY * 0.55, z: hz - Math.sin(ang) * (spireR * 0.65), sx: 8.5, sy: baseY + spireH * 0.45, ry: -ang + Math.PI * 0.5 });
    }
  }

  // =========================================================================
  // D. FLUSH ALL INSTANCED MESHES (ULTRA-FAST WEBGL2 / SWIFTSHADER <200 DRAW CALLS!)
  // =========================================================================

  function buildInstanced(name, geom, mat, list, castShadow = false) {
    if (!list.length) return null;
    const im = new THREE.InstancedMesh(geom, mat, list.length);
    im.name = name;
    im.castShadow = castShadow;
    im.receiveShadow = true;
    im.frustumCulled = false;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(it.rx || (it.flip ? Math.PI : 0), it.ry || 0, it.rz || 0, 'YXZ');
      dummy.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      if (it.color !== undefined) {
        tmpColor.setHex(it.color);
        im.setColorAt(i, tmpColor);
      }
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    group.add(im);
    return im;
  }

  buildInstanced('OneLand_Islands_Plazas', new THREE.CylinderGeometry(1, 1.04, 1, 12), deckMat, islandPlazaT, false);
  buildInstanced('OneLand_Islands_Turf', new THREE.CylinderGeometry(1, 1.03, 1, 12), turfMat, islandTurfT, false);
  buildInstanced('OneLand_Islands_Curbs', new THREE.TorusGeometry(1, 0.015, 6, 24), marbleMat, islandCurbT, false);
  buildInstanced('OneLand_Islands_FloatingRoots', new THREE.ConeGeometry(1, 1, 9), cliffMat, islandRootT, false);
  buildInstanced('OneLand_Islands_Bedrock', new THREE.CylinderGeometry(1, 1.25, 1, 10), cliffMat, islandBedrockT, false);
  buildInstanced('OneLand_Islands_SubRocks', new THREE.DodecahedronGeometry(1, 0), cliffMat, islandSubRockT, false);
  buildInstanced('OneLand_Archways_Pillars', new THREE.BoxGeometry(1, 1, 1), bronzeMat, archPillarT, true);
  buildInstanced('OneLand_Archways_Lintels', new THREE.BoxGeometry(1, 1, 1), goldMat, archLintelT, true);

  buildInstanced('OneLand_Houses_Plinths', new THREE.BoxGeometry(1, 1, 1), stoneMat, housePlinthT, false);
  buildInstanced('OneLand_Houses_Walls', new THREE.BoxGeometry(1, 1, 1), houseWallMat, houseWallT, true);
  buildInstanced('OneLand_Houses_Cornices', new THREE.BoxGeometry(1, 1, 1), marbleMat, houseCorniceT, false);
  buildInstanced('OneLand_Houses_Roofs', new THREE.ConeGeometry(1, 1, 4), houseRoofMat, houseRoofT, true);
  buildInstanced('OneLand_Houses_Windows', new THREE.BoxGeometry(1, 1, 1), windowGlowMat, houseWinT, false);
  buildInstanced('OneLand_Trees_Trunks', new THREE.CylinderGeometry(0.18, 0.28, 2.2, 6), timberMat, treeTrunkT, false);
  buildInstanced('OneLand_Trees_Crowns', new THREE.ConeGeometry(1.15, 3.8, 7), foliageMat, treeCrownT, false);

  buildInstanced('OneLand_Bridges_Decks', new THREE.BoxGeometry(1, 1, 1), deckMat, bridgeDeckT, true);
  buildInstanced('OneLand_Bridges_Ribs', new THREE.BoxGeometry(1, 1, 1), bronzeMat, bridgeRibT, false);
  buildInstanced('OneLand_Bridges_Rails', new THREE.BoxGeometry(1, 1, 1), goldMat, bridgeRailT, false);
  buildInstanced('OneLand_Bridges_LanternPosts', new THREE.CylinderGeometry(0.08, 0.12, 2.6, 6), bronzeMat, lanternPostT, false);
  buildInstanced('OneLand_Bridges_LanternBulbs', new THREE.SphereGeometry(0.24, 6, 5), lanternBulbMat, lanternBulbT, false);

  buildInstanced('OneLand_Horizon_Spires', new THREE.ConeGeometry(1, 1, 7), horizonRockMat, horizonSpireT, false);
  buildInstanced('OneLand_Horizon_Caps', new THREE.CylinderGeometry(0.95, 1.05, 1, 8), horizonCapMat, horizonCapT, false);
  buildInstanced('OneLand_Horizon_Waterfalls', new THREE.PlaneGeometry(1, 1), horizonFallMat, horizonFallT, false);

  // =========================================================================
  // E. FILE 208 AI SURFER LIVING INSTRUMENTS ON ALL 31 ISLANDS (4 DRAW CALLS!)
  //    Continuous choreography: PRESENT -> SEPARATE -> EXPLAIN -> REASSEMBLE
  // =========================================================================

  const surferCount = surferMonuments.length;
  const surferOuterRingsIM = new THREE.InstancedMesh(new THREE.TorusGeometry(3.4, 0.16, 8, 28), surferBronzeMat, surferCount);
  surferOuterRingsIM.name = 'OneLand_Surfer_OuterRings';
  surferOuterRingsIM.frustumCulled = false;

  const surferInnerRingsIM = new THREE.InstancedMesh(new THREE.TorusGeometry(2.3, 0.13, 8, 24), surferCyanMat, surferCount);
  surferInnerRingsIM.name = 'OneLand_Surfer_InnerRings';
  surferInnerRingsIM.frustumCulled = false;

  const surferPetalsIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.24, 2.2), surferBronzeMat, surferCount * 4);
  surferPetalsIM.name = 'OneLand_Surfer_Petals';
  surferPetalsIM.frustumCulled = false;

  const surferCoresIM = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1.15, 1), surferCyanMat, surferCount);
  surferCoresIM.name = 'OneLand_Surfer_Cores';
  surferCoresIM.frustumCulled = false;

  for (let i = 0; i < surferCount; i++) {
    tmpColor.setHex(surferMonuments[i].glowHex || 0x48ecff);
    surferCoresIM.setColorAt(i, tmpColor);
    surferInnerRingsIM.setColorAt(i, tmpColor);
  }
  if (surferCoresIM.instanceColor) surferCoresIM.instanceColor.needsUpdate = true;
  if (surferInnerRingsIM.instanceColor) surferInnerRingsIM.instanceColor.needsUpdate = true;

  group.add(surferOuterRingsIM, surferInnerRingsIM, surferPetalsIM, surferCoresIM);

  function smoothstep01(a, b, x) {
    const t = Math.max(0, Math.min(1, (x - a) / Math.max(1e-5, b - a)));
    return t * t * (3 - 2 * t);
  }

  function updateSurferInstruments(time) {
    const SURFER_PERIOD = 16.0;
    for (let i = 0; i < surferCount; i++) {
      const sm = surferMonuments[i];
      const cyc = (time + sm.phase) % SURFER_PERIOD;
      // PRESENT (0..3.5s) -> SEPARATE (3.5..7.2s) -> EXPLAIN (7.2..12.2s) -> REASSEMBLE (12.2..16s)
      const sep = smoothstep01(3.5, 6.8, cyc) * (1.0 - smoothstep01(12.2, 15.4, cyc));
      const explain = smoothstep01(7.2, 8.6, cyc) * (1.0 - smoothstep01(11.2, 12.2, cyc));
      const sc = sm.scale;

      // 1. Outer Bronze Gyroscope Ring lifts slightly & counter-rotates
      dummy.position.set(sm.x, sm.baseY + sep * 0.9 * sc, sm.z);
      dummy.rotation.set(Math.PI * 0.5 + sep * 0.42, time * (0.45 + sep * 0.55) + sm.phase, explain * 0.35, 'YXZ');
      dummy.scale.setScalar(sc * (1.0 + sep * 0.14));
      dummy.updateMatrix();
      surferOuterRingsIM.setMatrixAt(i, dummy.matrix);

      // 2. Inner Glowing Cyan Energy Ring lifts HIGHER, tilts & spins opposite direction!
      dummy.position.set(sm.x, sm.baseY + (0.6 + sep * 2.15) * sc, sm.z);
      dummy.rotation.set(Math.PI * 0.5 - sep * 0.65, -time * (0.75 + sep * 0.95) + sm.phase, -explain * 0.45, 'YXZ');
      dummy.scale.setScalar(sc * (1.0 + sep * 0.22));
      dummy.updateMatrix();
      surferInnerRingsIM.setMatrixAt(i, dummy.matrix);

      // 3. Central Pulsing Cyan Core rises & breathes with Living Instrument telemetry
      const pulse = 1.0 + 0.14 * Math.sin(time * 2.8 + sm.phase) + sep * 0.28;
      dummy.position.set(sm.x, sm.baseY + (0.3 + sep * 1.45) * sc, sm.z);
      dummy.rotation.set(time * 0.5, time * (0.9 + sep * 0.8), 0, 'YXZ');
      dummy.scale.setScalar(sc * pulse);
      dummy.updateMatrix();
      surferCoresIM.setMatrixAt(i, dummy.matrix);

      // 4. Four Articulated Bronze-and-Cyan Petals fan radially outward, tilt, orbit, and reassemble!
      for (let p = 0; p < 4; p++) {
        const pAng = (p / 4) * Math.PI * 2 + time * (0.32 + sep * 0.45) + sm.phase * 0.5;
        const pRad = (2.15 + sep * 2.35) * sc;
        const pY = sm.baseY + (0.2 + sep * (1.1 + (p % 2) * 0.65)) * sc;
        dummy.position.set(sm.x + Math.cos(pAng) * pRad, pY, sm.z + Math.sin(pAng) * pRad);
        dummy.rotation.set(sep * 0.48 + explain * 0.22 * Math.sin(time * 2.0 + p), -pAng + Math.PI * 0.5, 0, 'YXZ');
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        surferPetalsIM.setMatrixAt(i * 4 + p, dummy.matrix);
      }
    }
    surferOuterRingsIM.instanceMatrix.needsUpdate = true;
    surferInnerRingsIM.instanceMatrix.needsUpdate = true;
    surferCoresIM.instanceMatrix.needsUpdate = true;
    surferPetalsIM.instanceMatrix.needsUpdate = true;
  }

  // Initialize Surfer Instruments at t = 0 so initial static frame is already crisp!
  updateSurferInstruments(0);

  // =========================================================================
  // F. FILE 211 FILM-MINED LIVING MEDALLIONS ON ALL 29 CANONICAL ISLANDS (W01-W29)
  //    Museum-grade dark-bronze beveled frame (1 shared instanced geo) +
  //    16:9 Founder film keyframe plane (1 shared geo) lazily textured from
  //    ./surfer_frames_v14/<packId>/frame_0075.jpg, synced dynamically with
  //    ./surfer_frames_v14/surfer_packs_manifest.json (Node-safe fallback).
  // =========================================================================

  const WORLD_DEFAULT_PACK_V14 = {
    W01: 'eternal_archive_library',
    W02: 'coin_31_layers',
    W03: 'clockwork_observatory',
    W04: 'atlantean_citadel',
    W05: 'three_portals_hall',
    W06: 'engineering_factory',
    W07: 'harmonic_atlas_bronze',
    W08: 'antikythera_mechanism',
    W09: 'lycurgus_dichroic_cup',
    W10: 'glowing_orb_oracle',
    W11: 'subterranean_mine',
    W12: 'saqqara_bird_instrument',
    W13: 'worlds_29_come_alive',
    W14: 'bioenergy_hospital',
    W15: 'quantum_ai_core',
    W16: 'subterranean_mechanism_entry',
    W17: 'talos_bronze_automaton',
    W18: 'ancient_town_4k_walkthrough',
    W19: 'orichalcum_alloy_relic',
    W20: 'living_coin_cyan_activation',
    W21: 'zhang_heng_seismoscope',
    W22: 'spread_coin_founder_cut',
    W23: 'roman_dodecahedron',
    W24: 'ancient_living_book',
    W25: 'ripley_alchemical_scroll',
    W26: 'ancient_time_vault',
    W27: 'crystal_dominion',
    W28: 'bioenergy_prism_instrument',
    W29: 'shamir_green_artifact',
  };

  const canonicalWorldMonuments = surferMonuments.filter((sm) => /^W\d{2}$/.test(sm.id));
  const medallionCount = canonicalWorldMonuments.length;

  const filmMedallionsGroup = new THREE.Group();
  filmMedallionsGroup.name = 'OneLand_FilmMined_Living_Medallions_29';

  // 1 shared dark-bronze beveled frame geometry + 1 subtle orichalcum bevel trim (2 instanced draw calls total!)
  const medallionFrameGeo = new THREE.BoxGeometry(4.06, 2.44, 0.20);
  const medallionTrimGeo = new THREE.BoxGeometry(4.22, 2.60, 0.08);
  const medallionFaceGeo = new THREE.PlaneGeometry(3.68, 2.07); // Exact 16:9 matching 960x540 frame_0075.jpg

  const medallionDarkBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c1a,
    emissive: new THREE.Color(0x160e05),
    emissiveIntensity: 0.26,
    roughness: 0.30,
    metalness: 0.84,
  });

  const medallionFramesIM = new THREE.InstancedMesh(medallionFrameGeo, medallionDarkBronzeMat, Math.max(1, medallionCount));
  medallionFramesIM.name = 'OneLand_FilmMedallion_DarkBronzeFrames';
  medallionFramesIM.frustumCulled = false;

  const medallionTrimsIM = new THREE.InstancedMesh(medallionTrimGeo, surferBronzeMat, Math.max(1, medallionCount));
  medallionTrimsIM.name = 'OneLand_FilmMedallion_BronzeBevelTrims';
  medallionTrimsIM.frustumCulled = false;

  if (medallionCount > 0) {
    filmMedallionsGroup.add(medallionFramesIM, medallionTrimsIM);
  }

  // Per-pack shared material & lazy Texture cache (1 Texture + 1 Material per unique packId)
  const medallionMatByPack = new Map();
  const medallionTextureStarted = new Set();
  const isBrowserTextureEnv =
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    typeof THREE.TextureLoader === 'function';
  const medallionTextureLoader = isBrowserTextureEnv ? new THREE.TextureLoader() : null;

  function getOrCreateMedallionPackMat(packId) {
    const key = String(packId || 'coin_31_layers').trim() || 'coin_31_layers';
    let mat = medallionMatByPack.get(key);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        color: 0x261d14, // Clean obsidian-dark-bronze fallback until JPG loads (or in Node)
        emissive: new THREE.Color(0x14100b),
        emissiveIntensity: 0.24,
        roughness: 0.36,
        metalness: 0.56,
      });
      mat.userData = { packId: key, hasFilmTexture: false };
      medallionMatByPack.set(key, mat);
    }
    return mat;
  }

  const isProdSiteForFrames = typeof location !== 'undefined' && /(^|\.)provadiacoin\.com$/i.test(location.hostname);
  const medallionFramesBase = isProdSiteForFrames
    ? `${String((typeof window !== 'undefined' && (window.PROVADIA_API_BASE || window.PROVADIA_SITE_CONFIG?.apiBase)) || 'https://api.provadiacoin.com').replace(/\/+$/, '')}/surfer_frames_v14`
    : './surfer_frames_v14';
  if (medallionTextureLoader && typeof medallionTextureLoader.setCrossOrigin === 'function') {
    medallionTextureLoader.setCrossOrigin('anonymous');
  }

  function triggerLazyPackTexture(packId) {
    if (!medallionTextureLoader) return;
    const key = String(packId || '').trim();
    if (!key || medallionTextureStarted.has(key)) return;
    medallionTextureStarted.add(key);

    const mat = getOrCreateMedallionPackMat(key);
    const frameUrl = `${medallionFramesBase}/${encodeURIComponent(key)}/frame_0075.jpg`;
    try {
      medallionTextureLoader.load(
        frameUrl,
        (tex) => {
          if (!tex) return;
          if ('colorSpace' in tex && THREE.SRGBColorSpace) {
            tex.colorSpace = THREE.SRGBColorSpace;
          }
          if (typeof tex.anisotropy === 'number') {
            tex.anisotropy = 4;
          }
          mat.map = tex;
          mat.color.setHex(0xffffff);
          mat.roughness = 0.40;
          mat.metalness = 0.12;
          mat.emissiveMap = tex;
          mat.emissive.setHex(0xfff4e0);
          mat.emissiveIntensity = 0.30;
          mat.userData.hasFilmTexture = true;
          mat.needsUpdate = true;
        },
        undefined,
        () => {
          // Silent obsidian-bronze fallback if offline or pack not yet extracted
        }
      );
    } catch (_) {
      // Node / headless safe no-op
    }
  }

  const filmMedallionItems = [];
  for (let i = 0; i < medallionCount; i++) {
    const sm = canonicalWorldMonuments[i];
    const defaultPackId = WORLD_DEFAULT_PACK_V14[sm.id] || 'coin_31_layers';
    const initialMat = getOrCreateMedallionPackMat(defaultPackId);

    const pivot = new THREE.Group();
    pivot.name = `OneLand_FilmMedallion_${sm.id}`;
    const islRef = ISLAND_BY_ID.get(sm.id);
    const defaultInstrumentName = (islRef && islRef.instrument) ? islRef.instrument : '';
    pivot.userData = {
      worldCode: sm.id,
      packId: defaultPackId,
      minedInstrument: defaultInstrumentName,
      frameUrl: `${medallionFramesBase}/${encodeURIComponent(defaultPackId)}/frame_0075.jpg`,
    };

    const frontFace = new THREE.Mesh(medallionFaceGeo, initialMat);
    frontFace.position.z = 0.114;
    frontFace.name = `OneLand_FilmMedallion_Front_${sm.id}`;

    const backFace = new THREE.Mesh(medallionFaceGeo, initialMat);
    backFace.position.z = -0.114;
    backFace.rotation.y = Math.PI;
    backFace.name = `OneLand_FilmMedallion_Back_${sm.id}`;

    pivot.add(frontFace, backFace);
    filmMedallionsGroup.add(pivot);

    filmMedallionItems.push({
      index: i,
      worldCode: sm.id,
      packId: defaultPackId,
      x: sm.x,
      baseHoverY: sm.baseY + 4.45 * sm.scale,
      z: sm.z,
      scale: sm.scale,
      phase: sm.phase,
      pivot,
      frontFace,
      backFace,
    });
  }

  group.add(filmMedallionsGroup);

  // Browser-only lazy manifest sync: dynamically resolves expanded packIds from surfer_packs_manifest.json
  // BEFORE loading textures so newly expanded Founder film packs are picked up automatically with zero waste!
  if (isBrowserTextureEnv) {
    const applyResolvedWorldPacks = (manifestData) => {
      const resolvedByWorld = {};
      const resolvedInstByWorld = {};
      if (manifestData && typeof manifestData === 'object') {
        if (manifestData.worlds && typeof manifestData.worlds === 'object' && !Array.isArray(manifestData.worlds)) {
          for (const [wc, rec] of Object.entries(manifestData.worlds)) {
            const key = String(wc).toUpperCase();
            if (rec && typeof rec.packId === 'string' && rec.packId.trim()) {
              resolvedByWorld[key] = rec.packId.trim();
            }
            const mInst = rec && (rec.minedInstrument || rec.instrumentName || rec.packTitle);
            if (typeof mInst === 'string' && mInst.trim()) {
              resolvedInstByWorld[key] = mInst.trim();
            }
          }
        }
        if (Array.isArray(manifestData.worldList)) {
          for (const rec of manifestData.worldList) {
            if (!rec || !rec.worldCode) continue;
            const key = String(rec.worldCode).toUpperCase();
            if (typeof rec.packId === 'string' && rec.packId.trim()) {
              resolvedByWorld[key] = rec.packId.trim();
            }
            const mInst = rec.minedInstrument || rec.instrumentName || rec.packTitle;
            if (typeof mInst === 'string' && mInst.trim()) {
              resolvedInstByWorld[key] = mInst.trim();
            }
          }
        }
      }

      for (let i = 0; i < filmMedallionItems.length; i++) {
        const item = filmMedallionItems[i];
        const nextPackId = resolvedByWorld[item.worldCode] || item.packId;
        if (resolvedInstByWorld[item.worldCode]) {
          item.pivot.userData.minedInstrument = resolvedInstByWorld[item.worldCode];
        }
        if (nextPackId !== item.packId) {
          item.packId = nextPackId;
          const nextMat = getOrCreateMedallionPackMat(nextPackId);
          item.frontFace.material = nextMat;
          item.backFace.material = nextMat;
          item.pivot.userData.packId = nextPackId;
          item.pivot.userData.frameUrl = `${medallionFramesBase}/${encodeURIComponent(nextPackId)}/frame_0075.jpg`;
        }
        triggerLazyPackTexture(item.packId);
      }
    };

    if (typeof fetch === 'function') {
      fetch(`${medallionFramesBase}/surfer_packs_manifest.json`)
        .then((res) => (res && res.ok ? res.json() : null))
        .then((data) => applyResolvedWorldPacks(data))
        .catch(() => applyResolvedWorldPacks(null));
    } else {
      applyResolvedWorldPacks(null);
    }
  }

  function updateFilmMedallions(time, duskAmount) {
    if (medallionCount === 0) return;
    const emissiveBoost = 0.28 + (typeof duskAmount === 'number' ? duskAmount : 0.08) * 0.34;
    for (const mat of medallionMatByPack.values()) {
      if (mat.userData && mat.userData.hasFilmTexture) {
        mat.emissiveIntensity = emissiveBoost;
      }
    }
    for (let i = 0; i < filmMedallionItems.length; i++) {
      const item = filmMedallionItems[i];
      const hoverY = item.baseHoverY + Math.sin(time * 0.85 + item.phase) * 0.24;
      const yaw = -time * 0.20 + item.phase;
      const sc = item.scale;

      item.pivot.position.set(item.x, hoverY, item.z);
      item.pivot.rotation.set(0, yaw, 0, 'YXZ');
      item.pivot.scale.setScalar(sc);

      dummy.position.set(item.x, hoverY, item.z);
      dummy.rotation.set(0, yaw, 0, 'YXZ');
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      medallionFramesIM.setMatrixAt(i, dummy.matrix);
      medallionTrimsIM.setMatrixAt(i, dummy.matrix);
    }
    medallionFramesIM.instanceMatrix.needsUpdate = true;
    medallionTrimsIM.instanceMatrix.needsUpdate = true;
  }

  // Initialize Film-Mined Living Medallions at t = 0 so initial static frame is crisp!
  updateFilmMedallions(0, 0.08);

  // ============================================================================
  // 8. AMENDED FILE 218 (v15.0) — 6 FIELD PILOT AGENTS ON W01, W02 & W08 PLAZAS
  // Additive mount inside guaranteed-clear central plaza rings (<= 12 extra DCs).
  // ============================================================================
  const fieldAgents = createOneLandFieldAgentsV14_3(THREE, m, ONE_LAND_ISLANDS_29, opts);
  group.add(fieldAgents.group);

  function update(dt, t, timeOfDay = 'DAYLIGHT', camera = null) {
    const time = typeof t === 'number' && Number.isFinite(t) ? t : 0;
    const tod = String(timeOfDay || 'DAYLIGHT').trim().toUpperCase();
    const dusk = tod === 'NIGHT' ? 1.0 : tod === 'SUNSET' ? 0.78 : tod === 'SUNRISE' ? 0.42 : 0.08;

    windowGlowMat.emissiveIntensity = 0.15 + dusk * 1.05;
    lanternBulbMat.emissiveIntensity = tod === 'DAYLIGHT' ? 0.35 : 1.1 + dusk * 1.25;
    leyCoreMat.emissiveIntensity = 1.35 + 0.35 * Math.sin(time * 2.2);
    surferCyanMat.emissiveIntensity = 1.45 + 0.45 * Math.sin(time * 2.6);

    updateSurferInstruments(time);
    updateFilmMedallions(time, dusk);

    if (fieldAgents && typeof fieldAgents.update === 'function') {
      fieldAgents.update(dt, time, camera);
    }

    for (let i = 0; i < animatedSpinners.length; i++) {
      const sp = animatedSpinners[i];
      sp.mesh.rotation.y = time * sp.speed;
    }
    for (let i = 0; i < floatingSubRocks.length; i++) {
      const fr = floatingSubRocks[i];
      fr.mesh.position.y = fr.baseY + Math.sin(time * 0.9 + fr.phase) * 0.65;
    }
    if (w15BlueHologram && typeof w15BlueHologram.update === 'function') {
      w15BlueHologram.update(dt, time);
    }
  }

  return {
    group,
    islands: ONE_LAND_ISLANDS_29,
    bridges: ONE_LAND_BRIDGES,
    islandGroups,
    bridgeGroups,
    w15BlueHologram,
    filmMedallionsGroup,
    fieldAgents,
    stats: {
      totalIslands: ONE_LAND_ISLANDS_29.length,
      worlds29Count: 29,
      bridgesCount: ONE_LAND_BRIDGES.length,
      housesCount: houseWallT.length,
      treesCount: treeCrownT.length,
      lanternsCount: lanternBulbT.length,
      horizonSpiresCount: horizonSpireT.length,
      surferInstrumentsCount: surferCount,
      filmMinedMedallionsCount: medallionCount,
      fieldPilotAgentsCount: fieldAgents ? fieldAgents.agents.length : 0,
    },
    getWalkSurface,
    getNearestIsland,
    getBridgeByEndpoints,
    getWalkRoute,
    verifyConnectivity: verifyOneLandConnectivity,
    update,
  };
}
