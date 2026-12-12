/**
 * PROVADIA v11.0 — All 29 Canonical Civilization Towns (Files 178 / 183)
 * Pure Browser ESM — Takes (THREE, mats, holoScreens, worldCode)
 *
 * Exports:
 *  - TOWNS_29_MANIFEST (all 29 exact canonical names W01..W29, civilization styles,
 *    named Mayors, crewRoles, and hasEmptyProductShelves: true for W06/W19/W22)
 *  - buildTownSceneV11(THREE, mats, holoScreens, worldCode)
 *      -> { group, townMeta, buildingsMeta, citizensMeta, screens, update(dt, t, timeOfDay) }
 */

const RAW_TOWNS_29_MANIFEST = [
  {
    worldCode: 'W01', number: 1, canonicalName: 'The Eternal Archive', portraitMotif: 'The Unending Leaf',
    cityRegion: 'Atlantis', civilizationStyle: 'ATLANTIS_WATERFALLS',
    landmarkName: 'Helix Archive Waterfall Rotunda', mayorName: 'Mayor Lyra Thalassos',
    crewRoles: ['Chief Archivist', 'Manifest Scribe', 'Aqueduct Steward'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe6d8be, secondary: 0x72a2a4, roof: 0x3b6e6c, accent: 0xd8ad52, glow: 0x5ee8ff, foliage: 0x2f6332 },
  },
  {
    worldCode: 'W02', number: 2, canonicalName: 'Living Mint', portraitMotif: 'The Hollow Die',
    cityRegion: 'Aurelia', civilizationStyle: 'ARABIAN_NIGHTS',
    landmarkName: 'Golden Dome Sovereign Mint Palace', mayorName: 'Mayor Tariq Al-Zahr',
    crewRoles: ['Master Metallurgist', 'Lantern Warden', 'Caravan Assayist'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe8c78c, secondary: 0xc97b4c, roof: 0xd9a844, accent: 0x2a7882, glow: 0xffc65c, foliage: 0x3c6e34 },
  },
  {
    worldCode: 'W03', number: 3, canonicalName: 'Umbrella Galaxy', portraitMotif: 'The Common Vault',
    cityRegion: 'Elysium', civilizationStyle: 'ELYSIUM_LUMINOUS_FOREST',
    landmarkName: 'Great Canopy Welcome Sanctuary', mayorName: 'Mayor Sylva Verdant',
    crewRoles: ['Homekeeper Guide', 'Canopy Gardener', 'Family Envoy'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xc9b48e, secondary: 0x4b7d52, roof: 0x2e6448, accent: 0xe6b85c, glow: 0x6ef5b0, foliage: 0x285c2d },
  },
  {
    worldCode: 'W04', number: 4, canonicalName: 'Living Agora', portraitMotif: 'The Many-Mouthed Stone',
    cityRegion: 'Atlantis', civilizationStyle: 'ATLANTIS_WATERFALLS',
    landmarkName: 'Terraced Marble Forum & Cascade', mayorName: 'Mayor Nikos Korinthos',
    crewRoles: ['Forum Moderator', 'Market Herald', 'Harbor Clerk'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe8dbc4, secondary: 0xd4845a, roof: 0xb65536, accent: 0xd8ad52, glow: 0xffbf66, foliage: 0x346434 },
  },
  {
    worldCode: 'W05', number: 5, canonicalName: 'Chamber of Possibilities', portraitMotif: 'The Third Threshold',
    cityRegion: 'Celestia', civilizationStyle: 'CELESTIA_FLOATING_ISLANDS',
    landmarkName: 'Suspended Cloud-Stratum Astrolabe', mayorName: 'Mayor Aria Stratos',
    crewRoles: ['Scenario Cartographer', 'Sky-Dock Pilot', 'Tether Engineer'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe4e8f2, secondary: 0x6f96c4, roof: 0x3d5c8a, accent: 0xe2b85e, glow: 0x8ae6ff, foliage: 0x3c765c },
  },
  {
    worldCode: 'W06', number: 6, canonicalName: 'Software Factory', portraitMotif: 'The Mother Seam',
    cityRegion: 'Titania', civilizationStyle: 'TITANIA_BRASS_FOUNDRY',
    landmarkName: 'House Software Foundry & Empty Display Hall', mayorName: 'Mayor Vulcan Ferrum',
    crewRoles: ['Build Foreman', 'Shelf Curator (Empty Until House Launch)', 'QA Inspector'],
    hasEmptyProductShelves: true,
    palette: { primary: 0xb59c84, secondary: 0x564c46, roof: 0x3c434d, accent: 0xd99e42, glow: 0xff9b42, foliage: 0x45633a },
  },
  {
    worldCode: 'W07', number: 7, canonicalName: 'Observatory Intelligence', portraitMotif: 'The Eclipse Well',
    cityRegion: 'Atlantis', civilizationStyle: 'ATLANTIS_WATERFALLS',
    landmarkName: 'Harmonic Eclipse Dome Observatory', mayorName: 'Mayor Helena Selenos',
    crewRoles: ['Harmonic Astronomer', 'FFT Analyst', 'Lens Optician'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xdfd8c8, secondary: 0x4f7e8e, roof: 0x355c6e, accent: 0xd9b056, glow: 0x76e0ff, foliage: 0x2d5e34 },
  },
  {
    worldCode: 'W08', number: 8, canonicalName: 'Time Machine', portraitMotif: 'The Returning Fault',
    cityRegion: 'Solnitsata', civilizationStyle: 'SOLNITSATA_HALITE',
    landmarkName: 'Solnitsata Halite Chronology Tell (~5600 BCE)', mayorName: 'Mayor Kaloyan Provadiev',
    crewRoles: ['Prehistoric Archaeologist', 'Chronology Curator', 'Kiln Historian'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xdcc5a4, secondary: 0xc27c5c, roof: 0xa6583b, accent: 0xf2dfd4, glow: 0xffd28c, foliage: 0x496b38 },
  },
  {
    worldCode: 'W09', number: 9, canonicalName: 'Chamber of Trust', portraitMotif: 'The Witness Fracture',
    cityRegion: 'Atlantis', civilizationStyle: 'SOVEREIGN_CITADEL',
    landmarkName: 'Guardian Scales Marble Basilica', mayorName: 'Mayor Justina Veritas',
    crewRoles: ['Receipt Verifier', 'Independent Examiner', 'Audit Clerk'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xece6d8, secondary: 0x5c728a, roof: 0x3a4d64, accent: 0xdcb252, glow: 0xffd67a, foliage: 0x326236 },
  },
  {
    worldCode: 'W10', number: 10, canonicalName: 'Intelligence Universe', portraitMotif: 'The Hollow Knot',
    cityRegion: 'Crystallis', civilizationStyle: 'CRYSTALLIS_PRISMS',
    landmarkName: 'Polar Quartz Resonance Spire', mayorName: 'Mayor Evelyn Prism',
    crewRoles: ['Compute Benchmarker', 'Lattice Architect', 'Prism Tuner'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xd4e6f5, secondary: 0x5b8ec4, roof: 0x2e5888, accent: 0x8ce6ff, glow: 0x62e2ff, foliage: 0x366e64 },
  },
  {
    worldCode: 'W11', number: 11, canonicalName: 'Underground Mine', portraitMotif: 'The Vein Eater',
    cityRegion: 'Solnitsata', civilizationStyle: 'SOLNITSATA_HALITE',
    landmarkName: 'Crystalline Halite Vein Amphitheater', mayorName: 'Mayor Boyan Kamenov',
    crewRoles: ['Salt Geologist', 'Cavern Guide', 'Kiln Engineer'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xcfb99e, secondary: 0x8f6b58, roof: 0x7d4c3a, accent: 0xf5e2d8, glow: 0xffb878, foliage: 0x4b683b },
  },
  {
    worldCode: 'W12', number: 12, canonicalName: 'Space Worlds', portraitMotif: 'The Far Shore',
    cityRegion: 'Cosmos', civilizationStyle: 'CELESTIA_FLOATING_ISLANDS',
    landmarkName: 'Orbital Star-Port Ring & Launch Spire', mayorName: 'Mayor Orion Navis',
    crewRoles: ['Transit Dispatcher', 'Orbital Navigator', 'Dock Steward'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xdce4f0, secondary: 0x455f88, roof: 0x243a5e, accent: 0xe6be64, glow: 0x72d8ff, foliage: 0x346b5c },
  },
  {
    worldCode: 'W13', number: 13, canonicalName: 'Social Media Universe', portraitMotif: 'The Bronze Murmuration',
    cityRegion: 'Aurelia', civilizationStyle: 'ARABIAN_NIGHTS',
    landmarkName: 'Lantern Caravanserai & Echo Amphitheater', mayorName: 'Mayor Yasmin Al-Noor',
    crewRoles: ['Storyteller Herald', 'Lantern Curator', 'Town Crier'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xebd0a2, secondary: 0xb85842, roof: 0xd99e3e, accent: 0x2b7e84, glow: 0xffba54, foliage: 0x3b6c34 },
  },
  {
    worldCode: 'W14', number: 14, canonicalName: 'Software Hospital', portraitMotif: 'The Suture Engine',
    cityRegion: 'Atlantis', civilizationStyle: 'ANCIENT_ASIAN_PAGODA',
    landmarkName: 'Five-Tier Jade Healing Pagoda & Koi Pool', mayorName: 'Mayor Mei-Lin Shen',
    crewRoles: ['Diagnostics Healer', 'Code Surgeon', 'Sanctuary Steward'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xeee2cc, secondary: 0xa6322e, roof: 0x2c6e60, accent: 0xdcb04c, glow: 0xffc86b, foliage: 0x3b7644 },
  },
  {
    worldCode: 'W15', number: 15, canonicalName: 'AI Workforce', portraitMotif: 'The Walking Mandate',
    cityRegion: 'Titania', civilizationStyle: 'TITANIA_BRASS_FOUNDRY',
    landmarkName: 'Governor Muse Command Tower & Agent Docks', mayorName: 'Mayor Atlas Machina',
    crewRoles: ['Workforce Coordinator', 'Drone Dispatcher', 'Relay Critic'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xd0c0aa, secondary: 0x46586e, roof: 0x35465c, accent: 0xe0b254, glow: 0x5ee0ff, foliage: 0x38663e },
  },
  {
    worldCode: 'W16', number: 16, canonicalName: 'Web3 Services', portraitMotif: 'The Passage Stone',
    cityRegion: 'Abyssia', civilizationStyle: 'CRYSTALLIS_PRISMS',
    landmarkName: 'Bioluminescent Coral-Glass Protocol Dome', mayorName: 'Mayor Nerissa Deep',
    crewRoles: ['Protocol Architect', 'Custody Auditor', 'Harbor Liaison'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xc2dce6, secondary: 0x2c6b7a, roof: 0x1e4f5c, accent: 0xdcb25c, glow: 0x3cf0d8, foliage: 0x286e5c },
  },
  {
    worldCode: 'W17', number: 17, canonicalName: 'Idea Foundry', portraitMotif: 'The Seed of Arguments',
    cityRegion: 'Celestia', civilizationStyle: 'CELESTIA_FLOATING_ISLANDS',
    landmarkName: 'Windmill Sky-Terrace & Inventors Hall', mayorName: 'Mayor Leonardo Ventus',
    crewRoles: ['Proposal Steward', 'Prototype Artisan', 'Civic Debater'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe8e0cf, secondary: 0x809eb8, roof: 0xb6623e, accent: 0xdca84c, glow: 0xffd078, foliage: 0x3f7546 },
  },
  {
    worldCode: 'W18', number: 18, canonicalName: 'Sovereign Estates & Digital City', portraitMotif: 'The Folded Acre',
    cityRegion: 'Elysium', civilizationStyle: 'ELYSIUM_LUMINOUS_FOREST',
    landmarkName: 'Celestial Residence & Eternal Sanctuary Grove', mayorName: 'Mayor Rowan Hearth',
    crewRoles: ['Estate Welcomer', 'Garden Architect', 'Homestead Clerk'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe4d4b8, secondary: 0x628c5c, roof: 0x386944, accent: 0xdcb056, glow: 0x8ef2a8, foliage: 0x2e6632 },
  },
  {
    worldCode: 'W19', number: 19, canonicalName: 'Global Merchant Alliance', portraitMotif: 'The Covenant Hem',
    cityRegion: 'Aurelia', civilizationStyle: 'ARABIAN_NIGHTS',
    landmarkName: 'Grand Caravan Bazaar & Free Door Arch', mayorName: 'Mayor Samir Al-Qadir',
    crewRoles: ['Free-Door Registrar', 'Bazaar Master', 'Shelf Steward (Empty Until Launch)'],
    hasEmptyProductShelves: true,
    palette: { primary: 0xebd2a4, secondary: 0xc97044, roof: 0xdca642, accent: 0xa82b2e, glow: 0xffbe54, foliage: 0x3a6c34 },
  },
  {
    worldCode: 'W20', number: 20, canonicalName: 'Wallet, Exchange & DeFi Universe', portraitMotif: 'The Divided Tide',
    cityRegion: 'Aurelia', civilizationStyle: 'EGYPTIAN_PYRAMIDS',
    landmarkName: 'Golden Pyramid Treasury & Mint Obelisks', mayorName: 'Mayor Amun-Ra Khepri',
    crewRoles: ['Payment Law Auditor', 'Treasury Keeper', 'Quote Verifier'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe6c88e, secondary: 0xc49454, roof: 0xdcb24e, accent: 0x2a6c7a, glow: 0xffcf64, foliage: 0x426e32 },
  },
  {
    worldCode: 'W21', number: 21, canonicalName: 'Blockchain Nervous System', portraitMotif: 'The Root of Echoes',
    cityRegion: 'Crystallis', civilizationStyle: 'CRYSTALLIS_PRISMS',
    landmarkName: 'Spine Citadel & Dual-Chain Bridge Plaza', mayorName: 'Mayor Cypher Solon',
    crewRoles: ['Chain Validator', 'Oracle Scribe', 'Bridge Guardian'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xdfe4ec, secondary: 0x3c5c7c, roof: 0x284462, accent: 0xdcb252, glow: 0x42e4ff, foliage: 0x306444 },
  },
  {
    worldCode: 'W22', number: 22, canonicalName: 'Eternal Gallery of NFTs', portraitMotif: 'The Portrait in Air',
    cityRegion: 'Aurelia', civilizationStyle: 'ANCIENT_ASIAN_PAGODA',
    landmarkName: 'Crimson-and-Jade Pagoda Sculpture Gallery', mayorName: 'Mayor Kenji Takeda',
    crewRoles: ['Four-Lives Curator', 'Garden Keeper', 'Empty Showcase Steward'],
    hasEmptyProductShelves: true,
    palette: { primary: 0xf0e2ca, secondary: 0xb03630, roof: 0x2d6c5e, accent: 0xe0b450, glow: 0xffcf78, foliage: 0x3d7642 },
  },
  {
    worldCode: 'W23', number: 23, canonicalName: 'The Eternal Builders', portraitMotif: 'The Bridge That Walks',
    cityRegion: 'Titania', civilizationStyle: 'TITANIA_BRASS_FOUNDRY',
    landmarkName: 'Grand Masonry Viaduct & Timber Gantry Yard', mayorName: 'Mayor Marcus Vitruvius',
    crewRoles: ['Master Mason', 'GLB Inspector', 'Crane Foreman'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xd4c2a8, secondary: 0x8a5838, roof: 0x465464, accent: 0xd9a848, glow: 0xffb454, foliage: 0x3a6434 },
  },
  {
    worldCode: 'W24', number: 24, canonicalName: 'The Infinite Academy', portraitMotif: 'The Twin Rain',
    cityRegion: 'Solnitsata', civilizationStyle: 'EGYPTIAN_PYRAMIDS',
    landmarkName: 'Great Pyramid Skylight Library & Olive Court', mayorName: 'Mayor Hypatia Alexandros',
    crewRoles: ['Dean of Professions', 'Scroll Librarian', 'Field Scholar'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe8d0a4, secondary: 0xbe8e58, roof: 0xd4a44a, accent: 0x366e7a, glow: 0xffd67a, foliage: 0x446e36 },
  },
  {
    worldCode: 'W25', number: 25, canonicalName: 'The Eternal Spellforge', portraitMotif: 'The Verb Comb',
    cityRegion: 'Atlantis', civilizationStyle: 'ATLANTIS_WATERFALLS',
    landmarkName: 'Kinetic Clockwork Waterfall Rotunda', mayorName: 'Mayor Zephyr Kinetos',
    crewRoles: ['Kinematics Artisan', 'Harmonic Smith', 'Waterwheel Keeper'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe4d8c4, secondary: 0x5c8c9c, roof: 0x38586e, accent: 0xe0b452, glow: 0x6ae4ff, foliage: 0x326438 },
  },
  {
    worldCode: 'W26', number: 26, canonicalName: 'The Vault of Eternity', portraitMotif: 'The Strata Seal',
    cityRegion: 'Sovereign Capital', civilizationStyle: 'EGYPTIAN_PYRAMIDS',
    landmarkName: 'Eight-Chamber Stepped Sandstone Pyramid Vault', mayorName: 'Mayor Imhotep Custos',
    crewRoles: ['Vault Archivist', 'Fixture Verifier', 'Seal Keeper'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xe0c492, secondary: 0xb0844e, roof: 0xd8a846, accent: 0x3d5c78, glow: 0xffcc62, foliage: 0x426834 },
  },
  {
    worldCode: 'W27', number: 27, canonicalName: 'Crystal Dominion', portraitMotif: 'The Crystal Grammar',
    cityRegion: 'Crystallis', civilizationStyle: 'CRYSTALLIS_PRISMS',
    landmarkName: 'Faceted Diamond-Quartz OpenUSD Cathedral', mayorName: 'Mayor Claire Facet',
    crewRoles: ['Geometry Architect', 'USD Parity Steward', 'Prism Refiner'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xdbeaf8, secondary: 0x6a9ad0, roof: 0x36649c, accent: 0x9ceeff, glow: 0x76e8ff, foliage: 0x326e68 },
  },
  {
    worldCode: 'W28', number: 28, canonicalName: 'Constellation of Minds', portraitMotif: 'The Listening Harp',
    cityRegion: 'Crystallis', civilizationStyle: 'ANCIENT_ASIAN_PAGODA',
    landmarkName: 'Cloud-Peak Star Pagoda & Policy Zen Bridge', mayorName: 'Mayor Sora Hoshino',
    crewRoles: ['Policy Router Sage', 'Star Cartographer', 'Bridge Keeper'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xede4d4, secondary: 0x8e3a42, roof: 0x2d586e, accent: 0xe4ba58, glow: 0x86dcff, foliage: 0x346e48 },
  },
  {
    worldCode: 'W29', number: 29, canonicalName: 'The Sovereign Shield', portraitMotif: 'The Unbroken Brow',
    cityRegion: 'Sovereign Capital', civilizationStyle: 'SOVEREIGN_CITADEL',
    landmarkName: 'Imperial Golden-Dome Constitutional Fortress', mayorName: 'Mayor Aurelius Custos',
    crewRoles: ['Privacy Guardian', 'Consent Auditor', 'Shield Commander'],
    hasEmptyProductShelves: false,
    palette: { primary: 0xede6d6, secondary: 0x4d5e74, roof: 0x2e3f54, accent: 0xe2b64e, glow: 0xffd270, foliage: 0x316236 },
  },
];

export const TOWNS_29_MANIFEST = Object.freeze(
  RAW_TOWNS_29_MANIFEST.map((t) => Object.freeze({ ...t, name: t.canonicalName }))
);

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
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    const count = p.count;
    positions.set(p.array, offset * 3);
    normals.set(n.array, offset * 3);
    if (u) uvs.set(u.array, offset * 2);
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

function createTownMaterials(THREE, mats, townMeta) {
  const m = mats || {};
  const p = townMeta.palette;
  const mk = (hex, rough = 0.82, metal = 0.05, opts = {}) =>
    new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal, ...opts });

  // Clone/tint base PBR materials where available so textures stay crisp while every town has its authentic civilization palette!
  const tintOrMake = (baseMat, hex, rough = 0.82, metal = 0.05, extra = {}) => {
    if (baseMat && typeof baseMat.clone === 'function') {
      const c = baseMat.clone();
      c.color.setHex(hex);
      if (extra.side) c.side = extra.side;
      return c;
    }
    return mk(hex, rough, metal, extra);
  };

  return {
    cobble: m.cobble || mk(0x827b70, 0.78, 0.05),
    ashlarStone: m.ashlarStone || mk(0xc9bfaa, 0.82, 0.04),
    marbleTrim: m.marbleTrim || mk(0xeae3d4, 0.62, 0.06),
    agedTimber: m.agedTimber || mk(0x5a3e28, 0.84, 0.04),
    orichalcumGold: m.orichalcumGold || mk(0xd9ae52, 0.28, 0.82),
    darkBronze: m.darkBronze || mk(0x4a4036, 0.36, 0.72),
    copperDome: m.copperDome || mk(0x4b9384, 0.38, 0.62),
    cliffRock: m.cliffRock || mk(0x5e5a54, 0.9, 0.04),
    awningCrimson: m.awningCrimson || mk(0xa82b2e, 0.88, 0.02, { side: THREE.DoubleSide }),
    awningTeal: m.awningTeal || mk(0x1f6e78, 0.88, 0.02, { side: THREE.DoubleSide }),
    awningAmber: m.awningAmber || mk(0xcc8020, 0.88, 0.02, { side: THREE.DoubleSide }),
    flowerWarm: m.flowerWarm || mk(0xe8643a, 0.8, 0.02),
    flowerViolet: m.flowerViolet || mk(0x9464dc, 0.8, 0.02),
    windowDayGlass: m.windowDayGlass || mk(0x223a52, 0.18, 0.25),
    // Civilization-tuned tinted PBR materials
    primaryWall: tintOrMake(m.warmPlaster, p.primary, 0.86, 0.02),
    secondaryWall: tintOrMake(m.terracottaPlaster, p.secondary, 0.85, 0.03),
    civRoof: tintOrMake(m.terracottaRoof, p.roof, 0.74, 0.08, { side: THREE.DoubleSide }),
    civAccent: mk(p.accent, 0.34, 0.62),
    civFoliage: tintOrMake(m.foliage, p.foliage, 0.86, 0.02),
    civGlow: mk(p.glow, 0.2, 0.15, { emissive: new THREE.Color(p.glow), emissiveIntensity: 1.45 }),
    crystalMat: mk(p.glow, 0.16, 0.18, {
      transparent: true, opacity: 0.78, emissive: new THREE.Color(p.glow), emissiveIntensity: 0.45,
    }),
    waterfallMat: mk(0x88ecff, 0.15, 0.05, {
      transparent: true, opacity: 0.72, emissive: new THREE.Color(0x4ed4f5), emissiveIntensity: 0.55, side: THREE.DoubleSide,
    }),
    shelfGlass: mk(0xd8f0ff, 0.12, 0.1, { transparent: true, opacity: 0.34, side: THREE.DoubleSide }),
  };
}

function createBatcher(THREE, palette, prefix) {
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
      mesh.name = `${prefix}_${matKey}`;
      mesh.castShadow = matKey !== 'cobble' && matKey !== 'cliffRock';
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
  }
  return { addGeom, addBox, addCyl, addCone, addSphere, flushTo };
}

function mountTownHoloScreen(THREE, parent, palette, holoScreens, townMeta, x, y, z, ry, screensOut) {
  const title = `${townMeta.worldCode} · ${townMeta.canonicalName.toUpperCase()}`;
  const width = 9.2;
  const height = 5.0;

  if (holoScreens && typeof holoScreens.createScreen === 'function') {
    const created = holoScreens.createScreen({
      kind: 'TOWN',
      worldCode: townMeta.worldCode,
      townName: townMeta.canonicalName,
      title,
      subtitle: `${townMeta.cityRegion} · ${townMeta.mayorName}`,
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

  // Fallback framed holographic billboard
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  holder.rotation.y = ry;
  holder.add(new THREE.Mesh(new THREE.BoxGeometry(width + 0.48, height + 0.48, 0.24), palette.darkBronze));
  holder.add(new THREE.Mesh(new THREE.BoxGeometry(width + 0.22, height + 0.22, 0.28), palette.orichalcumGold));
  let mat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 280;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#091828';
    ctx.fillRect(0, 0, 512, 280);
    ctx.strokeStyle = '#ffd068';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 260);
    ctx.fillStyle = '#ffd478';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(title.slice(0, 34), 24, 56);
    ctx.fillStyle = '#7ceeff';
    ctx.font = '18px monospace';
    ctx.fillText(`MAYOR: ${townMeta.mayorName}`, 24, 106);
    ctx.fillText('LOCAL CHAIN FACILITY · AWAITING LIVE NODE', 24, 152);
    ctx.fillStyle = '#c8d8e6';
    ctx.fillText(`MOTIF: ${townMeta.portraitMotif}`, 24, 200);
    mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
  } else {
    mat = new THREE.MeshBasicMaterial({ color: 0x0e2c44 });
  }
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  plane.position.z = 0.16;
  holder.add(plane);
  parent.add(holder);
  const rec = { group: holder, worldCode: townMeta.worldCode, title };
  screensOut.push(rec);
  return rec;
}

/**
 * Creates a crisp CanvasTexture placard reading "EMPTY — RESERVED FOR HOUSE PRODUCTS"
 * for W06 Software Factory (and W19/W22) per File 183.
 */
function createEmptyShelfPlacard(THREE, width = 5.4, height = 1.1) {
  let mat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 104;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#182436';
    ctx.fillRect(0, 0, 512, 104);
    ctx.strokeStyle = '#e0b450';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 500, 92);
    ctx.fillStyle = '#ffd87a';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY — RESERVED FOR HOUSE PRODUCTS', 256, 46);
    ctx.fillStyle = '#9fd8ee';
    ctx.font = '15px monospace';
    ctx.fillText('FILE 183 LAW · PRISTINE SHELVES AWAITING HOUSE LAUNCH', 256, 76);
    mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
  } else {
    mat = new THREE.MeshBasicMaterial({ color: 0x182436 });
  }
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
}

/**
 * Builds a rich, distinct, Atlantis-bar 3D town scene for ANY of the 29 PROVADIA worlds (W01..W29).
 * @param {typeof import('three')} THREE
 * @param {Record<string, any>} mats
 * @param {any} holoScreens
 * @param {string} worldCode
 */
export function buildTownSceneV11(THREE, mats, holoScreens, worldCode = 'W01') {
  const normalizedCode = String(worldCode || 'W01').trim().toUpperCase();
  const townMeta = TOWNS_29_MANIFEST.find((t) => t.worldCode === normalizedCode) || TOWNS_29_MANIFEST[0];

  const group = new THREE.Group();
  group.name = `PROVADIA_Town_${townMeta.worldCode}_${townMeta.civilizationStyle}`;

  const palette = createTownMaterials(THREE, mats, townMeta);
  const batch = createBatcher(THREE, palette, townMeta.worldCode);
  const rand = createPrng(11000 + townMeta.number * 313);

  const buildingsMeta = [];
  const citizensMeta = [];
  const screens = [];
  const windowEntries = [];
  const lanternBulbs = [];
  const animatedParts = []; // { mesh, kind, baseY, speed, radius, phase }

  const BASE_Y = 2.4;
  const style = townMeta.civilizationStyle;

  // =========================================================================
  // 1. CIVILIZATION TERRAIN, PLAZA TERRACES & SURROUNDING NATURAL BACKDROP
  // =========================================================================

  // Main town stone/sandstone terrace deck (106m x 88m)
  batch.addBox('cobble', 106.0, 0.38, 88.0, 0, BASE_Y - 0.19, 0, 0, 0, 0, 3.2);
  batch.addBox('ashlarStone', 105.6, 3.8, 87.6, 0, 0.3, 0, 0, 0, 0, 3.8);
  batch.addBox('marbleTrim', 106.5, 0.28, 0.8, 0, BASE_Y + 0.08, 43.7, 0, 0, 0, 2.6);
  batch.addBox('marbleTrim', 106.5, 0.28, 0.8, 0, BASE_Y + 0.08, -43.7, 0, 0, 0, 2.6);

  // Surrounding terraced coastal hills / dunes / mountains behind North edge (no bare slab!)
  const backdropMat = style === 'EGYPTIAN_PYRAMIDS' || style === 'ARABIAN_NIGHTS' ? 'primaryWall' : 'cliffRock';
  const backRidges = [
    [-58, 9, -62, 22, 14, 16], [-18, 13, -68, 26, 19, 18],
    [22, 12, -66, 25, 18, 18], [60, 8, -60, 22, 13, 16],
    [-68, 5, -26, 15, 9, 16], [68, 5, -26, 15, 9, 16],
  ];
  for (const [hx, hy, hz, sx, sy, sz] of backRidges) {
    batch.addSphere(backdropMat, 1.0, 8, 5, hx, hy, hz, sx, sy, sz);
    if (style !== 'EGYPTIAN_PYRAMIDS') {
      batch.addSphere('civFoliage', 1.0, 7, 5, hx, hy + sy * 0.62, hz, sx * 0.82, sy * 0.36, sz * 0.8);
    }
  }

  // Shared per-building window helper
  const winColors = [0xffbe5c, 0xffaa44, 0xffd27a, 0xffb452, 0xffe096];
  function registerWindows(id, geoms, threshold) {
    if (!geoms.length) return;
    const merged = mergeGeometries(THREE, geoms);
    if (!merged) return;
    const wMat = palette.windowDayGlass.clone();
    const hex = winColors[windowEntries.length % winColors.length];
    wMat.emissive = new THREE.Color(hex);
    wMat.emissiveIntensity = 0.85;
    const mesh = new THREE.Mesh(merged, wMat);
    mesh.name = `${townMeta.worldCode}_Win_${id}`;
    group.add(mesh);
    windowEntries.push({ mesh, material: wMat, triggerThreshold: threshold, warmColorHex: hex });
  }

  // =========================================================================
  // 2. CIVILIZATION-SPECIFIC HERO CENTERPIECE LANDMARK AT (0, BASE_Y, -4)
  // =========================================================================

  const hx = 0;
  const hz = -6;
  buildingsMeta.push({
    id: `${townMeta.worldCode}-hero-landmark`,
    name: townMeta.landmarkName,
    category: 'civilization_landmark',
    districtZone: townMeta.cityRegion,
    floors: 4,
    pos: { x: hx, y: BASE_Y, z: hz },
  });

  if (style === 'ARABIAN_NIGHTS') {
    // Grand Arabian Palace with bulbous Golden Onion Dome + 4 Crescent Minarets!
    batch.addBox('primaryWall', 18, 6.2, 15, hx, BASE_Y + 3.1, hz, 0, 0, 0, 2.8);
    batch.addBox('marbleTrim', 18.8, 0.4, 15.8, hx, BASE_Y + 6.3, hz, 0, 0, 0, 2.4);
    batch.addCyl('primaryWall', 5.8, 6.2, 2.4, 12, hx, BASE_Y + 7.6, hz);
    batch.addSphere('orichalcumGold', 5.8, 14, 10, hx, BASE_Y + 10.6, hz, 1.0, 1.15, 1.0);
    batch.addCone('orichalcumGold', 1.4, 3.8, 10, hx, BASE_Y + 17.6, hz);
    // 4 Flanking Slender Minarets with lantern balconies
    for (const [mx, mz] of [[-11, -9], [11, -9], [-11, 7], [11, 7]]) {
      batch.addCyl('primaryWall', 1.05, 1.35, 16.5, 10, hx + mx, BASE_Y + 8.25, hz + mz);
      batch.addCyl('marbleTrim', 1.65, 1.4, 0.5, 10, hx + mx, BASE_Y + 14.5, hz + mz);
      batch.addSphere('orichalcumGold', 1.1, 10, 8, hx + mx, BASE_Y + 17.2, hz + mz, 1, 1.25, 1);
      batch.addCone('orichalcumGold', 0.25, 1.6, 8, hx + mx, BASE_Y + 19.2, hz + mz);
    }
    // Pointed Bazaar Arches & Striped Spice Canopies
    batch.addBox('awningCrimson', 14, 0.12, 2.8, hx, BASE_Y + 3.8, hz + 8.8, 0.26, 0, 0, 1.8);
    const wg = [];
    for (const wx of [-5.5, -2.0, 2.0, 5.5]) {
      const g = new THREE.BoxGeometry(1.3, 2.2, 0.1);
      g.translate(hx + wx, BASE_Y + 4.4, hz + 7.58);
      wg.push(g);
    }
    registerWindows('hero', wg, 0.1);
  } else if (style === 'ANCIENT_ASIAN_PAGODA') {
    // 5-Tier Curved-Eave Jade-and-Crimson Pagoda + Arched Red Bridge over Reflection Pool!
    batch.addBox('ashlarStone', 16, 1.2, 16, hx, BASE_Y + 0.6, hz, 0, 0, 0, 2.6);
    const wg = [];
    let py = BASE_Y + 1.2;
    for (let tier = 0; tier < 5; tier++) {
      const tw = 11.4 - tier * 1.65;
      const th = 3.2 - tier * 0.22;
      batch.addBox('secondaryWall', tw, th, tw, hx, py + th * 0.5, hz, 0, 0, 0, 2.4);
      // Curved sweeping pagoda roof eaves (two stacked tapered pyramid-cones for flared eave silhouette!)
      batch.addCone('civRoof', tw * 0.94, 1.35, 4, hx, py + th + 0.55, hz, 0, Math.PI * 0.25, 0);
      batch.addCone('orichalcumGold', tw * 0.98, 0.22, 4, hx, py + th + 0.05, hz, 0, Math.PI * 0.25, 0);
      if (tier < 4) {
        const g = new THREE.BoxGeometry(tw * 0.45, th * 0.55, 0.1);
        g.translate(hx, py + th * 0.5, hz + tw * 0.5 + 0.08);
        wg.push(g);
      }
      py += th + 0.85;
    }
    batch.addCone('orichalcumGold', 0.35, 3.6, 8, hx, py + 1.6, hz);
    // Arched crimson lacquer garden bridge in front of pagoda
    for (let i = -5; i <= 5; i++) {
      const bx = i * 1.1;
      const by = BASE_Y + 0.2 + Math.cos((i / 5) * Math.PI * 0.5) * 1.6;
      batch.addBox('secondaryWall', 1.2, 0.26, 3.4, bx, by, hz + 13.5, 0, 0, 0, 1.8);
    }
    registerWindows('hero', wg, 0.1);
  } else if (style === 'EGYPTIAN_PYRAMIDS') {
    // Great Golden Limestone Pyramid + Gilded Capstone + Flanking Carved Obelisks!
    batch.addCone('primaryWall', 15.5, 19.5, 4, hx, BASE_Y + 9.75, hz, 0, Math.PI * 0.25, 0);
    batch.addCone('orichalcumGold', 3.4, 4.3, 4, hx, BASE_Y + 18.2, hz, 0, Math.PI * 0.25, 0);
    // Hypostyle Temple Entrance Portico at Pyramid Base
    batch.addBox('secondaryWall', 12.5, 5.2, 5.5, hx, BASE_Y + 2.6, hz + 10.5, 0, 0, 0, 2.6);
    for (const cx of [-4.8, -2.4, 2.4, 4.8]) {
      batch.addCyl('primaryWall', 0.42, 0.52, 5.2, 10, hx + cx, BASE_Y + 2.6, hz + 13.8);
    }
    // Twin Towering Obelisks flanking the sacred avenue
    for (const ox of [-14.5, 14.5]) {
      batch.addBox('secondaryWall', 3.2, 1.6, 3.2, hx + ox, BASE_Y + 0.8, hz + 15.0, 0, 0, 0, 2.0);
      batch.addCyl('primaryWall', 0.85, 1.35, 16.5, 4, hx + ox, BASE_Y + 9.8, hz + 15.0, 0, Math.PI * 0.25, 0);
      batch.addCone('orichalcumGold', 1.2, 2.2, 4, hx + ox, BASE_Y + 19.1, hz + 15.0, 0, Math.PI * 0.25, 0);
    }
    const wg = [new THREE.BoxGeometry(2.6, 3.4, 0.12)];
    wg[0].translate(hx, BASE_Y + 2.2, hz + 13.3);
    registerWindows('hero', wg, 0.1);
  } else if (style === 'SOLNITSATA_HALITE') {
    // Prehistoric Concentric Stone Tell + Rose-White Faceted Halite Crystal Spires + Beehive Salt Kilns!
    batch.addCyl('ashlarStone', 14.5, 16.2, 2.4, 12, hx, BASE_Y + 1.2, hz);
    batch.addCyl('secondaryWall', 10.5, 12.0, 2.2, 12, hx, BASE_Y + 3.4, hz);
    // Dramatic Giant Halite Crystal Cluster crowning the Tell
    for (const [cx, cz, r, h, rx, rz] of [
      [0, 0, 2.4, 13.5, 0.08, -0.06],
      [-3.2, 1.8, 1.7, 9.6, 0.22, 0.18],
      [3.4, -1.2, 1.8, 10.4, -0.18, -0.2],
      [-1.8, -3.0, 1.4, 7.8, -0.25, 0.12],
      [2.2, 2.8, 1.5, 8.2, 0.16, -0.22],
    ]) {
      batch.addCyl('crystalMat', r * 0.88, r, h, 6, hx + cx, BASE_Y + 4.2 + h * 0.45, hz + cz, rx, 0, rz);
      batch.addCone('crystalMat', r * 0.88, 2.2, 6, hx + cx, BASE_Y + 4.2 + h * 0.92, hz + cz, rx, 0, rz);
    }
    // 4 Prehistoric Beehive Salt-Kiln Domes ringing the Tell
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      batch.addSphere('civRoof', 3.4, 10, 7, hx + Math.cos(a) * 16.5, BASE_Y + 0.5, hz + Math.sin(a) * 16.5, 1, 1.2, 1);
    }
  } else if (style === 'CELESTIA_FLOATING_ISLANDS') {
    // Levitating Basalt-and-Marble Sky Island tethered by Brass Chains + Rotating Astrolabe!
    const skyGroup = new THREE.Group();
    skyGroup.position.set(hx, BASE_Y + 13.5, hz);
    const islandTop = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 8.2, 2.4, 10), palette.marbleTrim);
    skyGroup.add(islandTop);
    const islandCore = new THREE.Mesh(new THREE.ConeGeometry(8.2, 9.5, 8), palette.cliffRock);
    islandCore.rotation.x = Math.PI;
    islandCore.position.y = -5.8;
    skyGroup.add(islandCore);
    const templeDome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 8), palette.copperDome);
    templeDome.position.y = 4.6;
    skyGroup.add(templeDome);
    const astroRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.2, 8, 28), palette.orichalcumGold);
    astroRing.position.y = 5.4;
    skyGroup.add(astroRing);
    group.add(skyGroup);
    animatedParts.push({ mesh: skyGroup, kind: 'float', baseY: BASE_Y + 13.5, speed: 0.75, phase: 0 });
    animatedParts.push({ mesh: astroRing, kind: 'spinY', speed: 0.55 });
    // 4 Luminous Brass Tether Chains anchoring the sky island to marble pylons below
    for (const [tx, tz] of [[-12, -10], [12, -10], [-12, 10], [12, 10]]) {
      batch.addBox('marbleTrim', 2.4, 2.2, 2.4, hx + tx, BASE_Y + 1.1, hz + tz, 0, 0, 0, 1.8);
      batch.addCyl('orichalcumGold', 0.14, 0.14, 13.5, 6, hx + tx * 0.75, BASE_Y + 7.2, hz + tz * 0.75, tz * 0.025, 0, -tx * 0.025);
    }
  } else if (style === 'ELYSIUM_LUMINOUS_FOREST') {
    // Colossal Sacred Canopy Tree + Curved Timber-Bronze Treehouse Sanctuary + Glowing Blossom Pods!
    batch.addCyl('agedTimber', 2.6, 4.4, 13.5, 10, hx, BASE_Y + 6.75, hz);
    batch.addSphere('civFoliage', 10.5, 10, 7, hx, BASE_Y + 15.8, hz, 1.25, 0.65, 1.2);
    batch.addSphere('civFoliage', 7.4, 8, 6, hx - 6.8, BASE_Y + 13.2, hz + 3.2, 1.1, 0.62, 1.1);
    batch.addSphere('civFoliage', 7.4, 8, 6, hx + 6.8, BASE_Y + 13.2, hz - 2.8, 1.1, 0.62, 1.1);
    // Elevated curved Sanctuary Pavilion nestled in the boughs
    batch.addCyl('agedTimber', 6.4, 5.8, 0.6, 10, hx, BASE_Y + 7.2, hz);
    batch.addCyl('primaryWall', 5.2, 5.2, 3.6, 10, hx, BASE_Y + 9.2, hz);
    batch.addCone('civRoof', 6.8, 3.4, 10, hx, BASE_Y + 12.6, hz);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      batch.addSphere('civGlow', 0.55, 6, 5, hx + Math.cos(a) * 8.2, BASE_Y + 11.4, hz + Math.sin(a) * 8.2);
    }
  } else if (style === 'TITANIA_BRASS_FOUNDRY') {
    // Monumental Volcanic Brass Foundry Arch + Rotating Precision Gear Rings + Gantry Crane!
    batch.addBox('ashlarStone', 18, 9.5, 13, hx, BASE_Y + 4.75, hz, 0, 0, 0, 2.8);
    batch.addBox('civRoof', 19.2, 1.6, 14.2, hx, BASE_Y + 10.2, hz, 0, 0, 0, 2.4);
    // Twin foundry furnace stacks
    for (const sx of [-7.5, 7.5]) {
      batch.addCyl('darkBronze', 1.4, 1.9, 17.5, 8, hx + sx, BASE_Y + 8.75, hz - 3.5);
      batch.addCyl('civGlow', 1.15, 1.15, 0.6, 8, hx + sx, BASE_Y + 17.6, hz - 3.5);
    }
    // Giant Rotating Orichalcum Precision Gear Ring crowning the foundry
    const gearRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.36, 8, 24), palette.orichalcumGold);
    gearRing.position.set(hx, BASE_Y + 14.5, hz + 2.5);
    group.add(gearRing);
    animatedParts.push({ mesh: gearRing, kind: 'spinZ', speed: 0.45 });
    const wg = [];
    for (const wx of [-5.2, -1.8, 1.8, 5.2]) {
      const g = new THREE.BoxGeometry(1.6, 3.2, 0.12);
      g.translate(hx + wx, BASE_Y + 5.2, hz + 6.58);
      wg.push(g);
    }
    registerWindows('hero', wg, 0.1);
  } else if (style === 'CRYSTALLIS_PRISMS') {
    // Soaring Faceted Diamond-Quartz Cathedral Spires & Aurora Crystal Bridges!
    batch.addCyl('marbleTrim', 12.2, 13.5, 1.8, 8, hx, BASE_Y + 0.9, hz);
    for (const [px, pz, rad, ph] of [
      [0, 0, 3.6, 21.5], [-6.2, 2.4, 2.2, 14.5], [6.2, 2.4, 2.2, 14.5],
      [-4.2, -5.2, 2.0, 12.5], [4.2, -5.2, 2.0, 12.5],
    ]) {
      batch.addCyl('crystalMat', rad * 0.6, rad, ph, 6, hx + px, BASE_Y + 1.8 + ph * 0.5, hz + pz);
      batch.addCone('crystalMat', rad * 0.6, 4.2, 6, hx + px, BASE_Y + 1.8 + ph + 2.0, hz + pz);
    }
    const prismRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.18, 6, 6), palette.civGlow);
    prismRing.position.set(hx, BASE_Y + 13.0, hz);
    prismRing.rotation.x = Math.PI * 0.5;
    group.add(prismRing);
    animatedParts.push({ mesh: prismRing, kind: 'spinZ', speed: 0.4 });
  } else if (style === 'SOVEREIGN_CITADEL') {
    // Imperial Marble Basilica with 12 Fluted Columns & Grand Golden Sovereign Dome!
    batch.addCyl('ashlarStone', 12.2, 13.4, 1.8, 12, hx, BASE_Y + 0.9, hz);
    batch.addCyl('primaryWall', 9.2, 9.6, 9.2, 12, hx, BASE_Y + 6.4, hz);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      batch.addCyl('marbleTrim', 0.36, 0.42, 9.2, 8, hx + Math.cos(a) * 10.8, BASE_Y + 6.4, hz + Math.sin(a) * 10.8);
    }
    batch.addSphere('orichalcumGold', 8.8, 14, 10, hx, BASE_Y + 11.4, hz, 1, 0.85, 1);
    batch.addCone('orichalcumGold', 0.5, 4.2, 8, hx, BASE_Y + 20.6, hz);
  } else {
    // ATLANTIS_WATERFALLS (Default / W01 / W04 / W07 / W25): Copper-Domed Marble Rotunda + Cascading Cliff Waterfall!
    batch.addCyl('ashlarStone', 11.5, 12.6, 2.2, 10, hx, BASE_Y + 1.1, hz);
    batch.addCyl('primaryWall', 8.8, 9.2, 8.6, 10, hx, BASE_Y + 6.5, hz);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      batch.addCyl('marbleTrim', 0.34, 0.4, 8.6, 8, hx + Math.cos(a) * 10.4, BASE_Y + 6.5, hz + Math.sin(a) * 10.4);
    }
    batch.addSphere('copperDome', 8.6, 14, 10, hx, BASE_Y + 11.2, hz, 1, 0.88, 1);
    batch.addCone('orichalcumGold', 0.42, 3.6, 8, hx, BASE_Y + 20.2, hz);
    // Cascading Aqueduct Waterfall Ribbon plunging behind the plaza!
    const wfMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 16.5), palette.waterfallMat);
    wfMesh.position.set(0, BASE_Y + 8.5, -42.2);
    group.add(wfMesh);
    animatedParts.push({ mesh: wfMesh, kind: 'pulseOpacity', speed: 2.2 });
    const wg = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const g = new THREE.BoxGeometry(1.15, 3.4, 0.12);
      g.rotateY(-a + Math.PI * 0.5);
      g.translate(hx + Math.cos(a) * 9.15, BASE_Y + 6.4, hz + Math.sin(a) * 9.15);
      wg.push(g);
    }
    registerWindows('hero', wg, 0.1);
  }

  // =========================================================================
  // 3. SURROUNDING CRAFTED TOWN DISTRICT (8 MULTI-STORY HOUSES + SHOPS)
  // =========================================================================

  const townHouseSpots = [
    [-34, -22, 9.2, 8.0, 3, 0], [-20, -26, 8.6, 7.6, 3, 0],
    [20, -26, 8.6, 7.6, 3, 0], [34, -22, 9.2, 8.0, 3, 0],
    [-36, 4, 8.8, 8.2, 2, Math.PI * 0.5], [36, 4, 8.8, 8.2, 2, -Math.PI * 0.5],
    [-32, 24, 9.0, 7.8, 3, 0], [32, 24, 9.0, 7.8, 3, 0],
  ];
  const awnings = ['awningCrimson', 'awningTeal', 'awningAmber'];

  townHouseSpots.forEach(([bx, bz, bw, bd, floors, yaw], idx) => {
    const h = 2.8 + floors * 2.55;
    buildingsMeta.push({
      id: `${townMeta.worldCode}-house-${idx + 1}`,
      name: `${townMeta.canonicalName} Quarter ${idx + 1}`,
      category: idx % 2 === 0 ? 'shop' : 'residential',
      districtZone: townMeta.cityRegion,
      floors,
      pos: { x: bx, y: BASE_Y, z: bz },
    });

    const wallKey = idx % 2 === 0 ? 'primaryWall' : 'secondaryWall';
    batch.addBox('ashlarStone', bw + 0.5, 0.8, bd + 0.5, bx, BASE_Y + 0.4, bz, 0, yaw, 0, 2.4);
    batch.addBox(wallKey, bw, h, bd, bx, BASE_Y + 0.8 + h * 0.5, bz, 0, yaw, 0, 2.8);
    batch.addBox('marbleTrim', bw + 0.45, 0.24, bd + 0.45, bx, BASE_Y + 0.8 + h, bz, 0, yaw, 0, 2.2);

    // Civilization-matched roof silhouette on every townhouse!
    const roofY = BASE_Y + 0.92 + h;
    if (style === 'ARABIAN_NIGHTS') {
      batch.addSphere('civRoof', Math.min(bw, bd) * 0.36, 10, 7, bx, roofY + 1.2, bz, 1, 1.05, 1);
      batch.addBox('marbleTrim', bw + 0.2, 0.75, bd + 0.2, bx, roofY + 0.35, bz, 0, yaw, 0, 2.0);
    } else if (style === 'ANCIENT_ASIAN_PAGODA') {
      batch.addCone('civRoof', Math.max(bw, bd) * 0.76, 2.4, 4, bx, roofY + 1.15, bz, 0, yaw + Math.PI * 0.25, 0);
    } else if (style === 'EGYPTIAN_PYRAMIDS') {
      batch.addBox('marbleTrim', bw + 0.6, 0.5, bd + 0.6, bx, roofY + 0.25, bz, 0, yaw, 0, 2.2);
      batch.addCone('orichalcumGold', 1.4, 1.6, 4, bx, roofY + 1.3, bz, 0, yaw + Math.PI * 0.25, 0);
    } else {
      batch.addCone('civRoof', Math.max(bw, bd) * 0.74, 3.1, 4, bx, roofY + 1.5, bz, 0, yaw + Math.PI * 0.25, 0);
    }

    // Striped shop awning + flower boxes + glowing mullioned windows
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const frontOff = bd * 0.5 + 0.95;
    batch.addBox(awnings[idx % 3], bw * 0.82, 0.09, 1.7, bx + sinY * frontOff, BASE_Y + 3.2, bz + cosY * frontOff, 0.28, yaw, 0, 1.8);

    const wg = [];
    for (let f = 0; f < floors; f++) {
      const wy = BASE_Y + 2.2 + f * 2.5;
      for (const ox of [-bw * 0.26, bw * 0.26]) {
        const wx = bx + ox * cosY + (bd * 0.5 + 0.14) * sinY;
        const wz = bz - ox * sinY + (bd * 0.5 + 0.14) * cosY;
        const g = new THREE.BoxGeometry(1.05, 1.35, 0.08);
        g.rotateY(yaw);
        g.translate(wx, wy, wz);
        wg.push(g);
      }
    }
    registerWindows(`house-${idx + 1}`, wg, 0.14 + (idx / 8) * 0.76);
  });

  // =========================================================================
  // 4. GOVERNOR MUSE'S OFFICE PAVILION + LOCAL CHAIN FACILITY + HOLO SCREEN
  // =========================================================================

  // Governor Muse's Office Pavilion at (-16, BASE_Y, +24)
  const museX = -16;
  const museZ = 24;
  buildingsMeta.push({
    id: `${townMeta.worldCode}-governor-muse-office`,
    name: `Governor Muse's Office (${townMeta.worldCode})`,
    category: 'governance',
    districtZone: 'Civic Plaza',
    floors: 2,
    pos: { x: museX, y: BASE_Y, z: museZ },
  });
  batch.addCyl('marbleTrim', 5.2, 5.8, 0.85, 8, museX, BASE_Y + 0.42, museZ);
  batch.addCyl('primaryWall', 3.9, 4.1, 4.6, 8, museX, BASE_Y + 3.15, museZ);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    batch.addCyl('marbleTrim', 0.2, 0.24, 4.6, 6, museX + Math.cos(a) * 4.85, BASE_Y + 3.15, museZ + Math.sin(a) * 4.85);
  }
  batch.addSphere('orichalcumGold', 3.9, 12, 8, museX, BASE_Y + 5.75, museZ, 1, 0.82, 1);
  batch.addCone('orichalcumGold', 0.22, 1.8, 6, museX, BASE_Y + 9.6, museZ);
  batch.addBox('awningCrimson', 1.1, 2.6, 0.08, museX + 5.2, BASE_Y + 3.6, museZ + 2.8, 0, 0, 0, 1.2);

  // Local Chain Facility Building & Giant Live 3D Holographic Screen at (+16, BASE_Y, +24)
  const chainX = 16;
  const chainZ = 24;
  buildingsMeta.push({
    id: `${townMeta.worldCode}-chain-facility`,
    name: `${townMeta.canonicalName} Chain Facility`,
    category: 'blockchain_node',
    districtZone: 'Civic Plaza',
    floors: 2,
    pos: { x: chainX, y: BASE_Y, z: chainZ },
  });
  batch.addBox('ashlarStone', 10.6, 0.8, 7.6, chainX, BASE_Y + 0.4, chainZ, 0, 0, 0, 2.4);
  batch.addBox('secondaryWall', 9.6, 4.4, 6.6, chainX, BASE_Y + 3.0, chainZ, 0, 0, 0, 2.4);
  batch.addBox('marbleTrim', 10.2, 0.3, 7.2, chainX, BASE_Y + 5.3, chainZ, 0, 0, 0, 2.2);
  batch.addBox('civGlow', 9.0, 0.22, 6.2, chainX, BASE_Y + 5.56, chainZ, 0, 0, 0, 2.0);
  // Mount live 3D Holographic Screen right atop/front of the Local Chain Facility!
  mountTownHoloScreen(THREE, group, palette, holoScreens, townMeta, chainX, BASE_Y + 8.6, chainZ + 2.2, -0.22, screens);

  // =========================================================================
  // 5. FILE 183 COMPLIANCE: PRISTINE EMPTY PRODUCT SHELVES FOR W06 / W19 / W22
  // =========================================================================

  if (townMeta.hasEmptyProductShelves) {
    const shX = 0;
    const shZ = 20;
    buildingsMeta.push({
      id: `${townMeta.worldCode}-empty-product-shelves`,
      name: 'House Product Display Pavilion (EMPTY — Reserved per File 183)',
      category: 'empty_showcase',
      districtZone: 'Showcase Plaza',
      floors: 1,
      pos: { x: shX, y: BASE_Y, z: shZ },
    });
    // Clean glass-and-orichalcum open display pavilion with 3 visibly EMPTY tiered shelves!
    batch.addBox('marbleTrim', 9.2, 0.42, 4.8, shX, BASE_Y + 0.21, shZ, 0, 0, 0, 2.0);
    batch.addBox('marbleTrim', 9.4, 0.32, 5.0, shX, BASE_Y + 4.4, shZ, 0, 0, 0, 2.0);
    for (const sx of [-4.2, 4.2]) {
      for (const sz of [-2.0, 2.0]) {
        batch.addCyl('orichalcumGold', 0.14, 0.16, 4.1, 8, shX + sx, BASE_Y + 2.25, shZ + sz);
      }
    }
    // 3 pristine empty display shelves (deliberately ZERO products on them!)
    for (const sy of [1.1, 2.05, 3.0]) {
      batch.addBox('shelfGlass', 7.4, 0.08, 1.4, shX, BASE_Y + sy, shZ, 0, 0, 0, 1.5);
      batch.addBox('orichalcumGold', 7.55, 0.06, 0.08, shX, BASE_Y + sy, shZ + 0.72, 0, 0, 0, 1.5);
    }
    const placard = createEmptyShelfPlacard(THREE, 6.2, 1.25);
    placard.position.set(shX, BASE_Y + 5.25, shZ + 2.42);
    group.add(placard);
  }

  // =========================================================================
  // 6. STREET LANTERNS, TREES, 16 ARTICULATED CITIZENS & MOVING VESSELS
  // =========================================================================

  const bulbBase = new THREE.MeshStandardMaterial({
    color: 0xfff0cc, emissive: new THREE.Color(0xffb84e), emissiveIntensity: 0.9, roughness: 0.25,
  });
  for (const [lx, lz] of [
    [-12, 12], [12, 12], [-12, -16], [12, -16],
    [-26, 16], [26, 16], [-26, -12], [26, -12],
    [-8, 34], [8, 34], [-42, 14], [42, 14],
  ]) {
    batch.addCyl('darkBronze', 0.07, 0.12, 3.4, 6, lx, BASE_Y + 1.7, lz);
    batch.addCone('darkBronze', 0.3, 0.3, 6, lx, BASE_Y + 3.9, lz);
    const bm = bulbBase.clone();
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.42, 6), bm);
    bulb.position.set(lx, BASE_Y + 3.58, lz);
    group.add(bulb);
    lanternBulbs.push(bm);
  }

  // Sculpted Mediterranean / Civilization Trees lining the avenues
  for (const [tx, tz] of [[-24, 8], [24, 8], [-24, -18], [24, -18], [-42, -10], [42, -10]]) {
    batch.addCyl('agedTimber', 0.18, 0.26, 2.2, 6, tx, BASE_Y + 1.1, tz);
    if (style === 'ARABIAN_NIGHTS' || style === 'EGYPTIAN_PYRAMIDS') {
      // Palm tree crown
      batch.addCyl('agedTimber', 0.14, 0.24, 3.6, 6, tx, BASE_Y + 2.8, tz);
      batch.addSphere('civFoliage', 1.7, 7, 5, tx, BASE_Y + 4.8, tz, 1.35, 0.45, 1.35);
    } else {
      batch.addCone('civFoliage', 1.05, 4.2, 7, tx, BASE_Y + 3.8, tz);
    }
  }

  // 16 Articulated Citizens (Named Mayor at Plaza + 15 Walking Townsfolk)
  const citizenActors = [];
  const cloakPalette = [townMeta.palette.secondary, townMeta.palette.accent, 0x2a5c78, 0x8e3a3e, 0x3b6e4c];
  for (let i = 0; i < 16; i++) {
    const isMayor = i === 0;
    const role = isMayor ? 'Town Mayor' : townMeta.crewRoles[(i - 1) % townMeta.crewRoles.length];
    const name = isMayor ? townMeta.mayorName : `${role} ${String.fromCharCode(65 + (i % 26))}`;
    const npc = new THREE.Group();
    const cMat = new THREE.MeshStandardMaterial({ color: cloakPalette[i % cloakPalette.length], roughness: 0.78 });
    const sMat = new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xdfb28b : 0xc6936c, roughness: 0.68 });
    const bMat = new THREE.MeshStandardMaterial({ color: 0x322317, roughness: 0.85 });

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.68, 6), bMat);
    leftLeg.position.set(-0.1, 0.34, 0);
    npc.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.68, 6), bMat);
    rightLeg.position.set(0.1, 0.34, 0);
    npc.add(rightLeg);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.78, 7), cMat);
    torso.position.set(0, 1.02, 0);
    npc.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), sMat);
    head.position.set(0, 1.56, 0);
    npc.add(head);
    if (isMayor) {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.12, 8), palette.orichalcumGold);
      crown.position.set(0, 1.72, 0);
      npc.add(crown);
    }
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.48, 6), cMat);
    leftArm.position.set(-0.25, 1.12, 0);
    npc.add(leftArm);
    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.48, 6), cMat);
    rightArm.position.set(0.25, 1.12, 0);
    npc.add(rightArm);
    const handLanternMat = new THREE.MeshStandardMaterial({
      color: 0xffefc2, emissive: new THREE.Color(0xffb648), emissiveIntensity: 0.0, roughness: 0.3,
    });
    const handLantern = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 5), handLanternMat);
    handLantern.position.set(0.26, 0.92, 0.16);
    npc.add(handLantern);

    const orbitR = isMayor ? 0 : 14.0 + (i % 3) * 7.5;
    const baseAng = (i / 15) * Math.PI * 2;
    npc.position.set(isMayor ? -5.5 : Math.cos(baseAng) * orbitR, BASE_Y, isMayor ? 14.5 : Math.sin(baseAng) * orbitR * 0.75);
    group.add(npc);

    citizensMeta.push({ id: `${townMeta.worldCode}_CIT_${String(i + 1).padStart(2, '0')}`, name, profession: role, homeZone: townMeta.worldCode });
    citizenActors.push({
      npc, leftLeg, rightLeg, leftArm, rightArm, handLanternMat,
      isMayor, orbitR, baseAng, speed: (i % 2 === 0 ? 1 : -1) * (0.045 + (i % 4) * 0.012), phase: i * 0.9,
    });
  }

  // 2 Animated Civilization Vessels / Vehicles (Harbor Skiffs OR Sky-Airships!)
  const isAirVessel = style === 'CELESTIA_FLOATING_ISLANDS' || style === 'CRYSTALLIS_PRISMS' || style === 'TITANIA_BRASS_FOUNDRY';
  for (let v = 0; v < 2; v++) {
    const vessel = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 6.2), palette.agedTimber);
    vessel.add(hull);
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 3.2), v === 0 ? palette.awningCrimson : palette.awningTeal);
    sail.position.set(0, 2.3, 0);
    vessel.add(sail);
    if (isAirVessel) {
      const balloon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 7), palette.orichalcumGold);
      balloon.scale.set(1.0, 0.85, 1.85);
      balloon.position.set(0, 5.2, 0);
      vessel.add(balloon);
    }
    const vGlow = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 5), palette.civGlow);
    vGlow.position.set(0, 1.0, 3.2);
    vessel.add(vGlow);
    group.add(vessel);
    animatedParts.push({
      mesh: vessel,
      kind: 'vessel',
      baseY: isAirVessel ? BASE_Y + 14.5 + v * 3.5 : 0.35,
      radiusX: isAirVessel ? 34 + v * 10 : 48 + v * 12,
      radiusZ: isAirVessel ? 24 + v * 8 : 16 + v * 8,
      centerZ: isAirVessel ? 0 : 54,
      speed: (v === 0 ? 1 : -1) * 0.08,
      phase: v * Math.PI,
    });
  }

  batch.flushTo(group);

  // =========================================================================
  // 7. LIVE ANIMATION LOOP
  // =========================================================================

  function update(dt, t, timeOfDay = 'SUNSET') {
    const mode = String(timeOfDay || 'SUNSET').toUpperCase();
    const dusk = mode === 'NIGHT' ? 1.0 : mode === 'SUNSET' ? 0.8 : mode === 'SUNRISE' ? 0.45 : 0.0;

    for (let i = 0; i < windowEntries.length; i++) {
      const w = windowEntries[i];
      const on = dusk > w.triggerThreshold;
      const flick = 0.94 + Math.sin(t * 2.1 + i * 1.4) * 0.06;
      w.material.emissiveIntensity = on ? (0.76 + dusk * 0.34) * flick : 0.0;
    }
    const lPower = mode === 'NIGHT' ? 2.1 : mode === 'SUNSET' ? 1.5 : mode === 'SUNRISE' ? 0.65 : 0.05;
    for (const bm of lanternBulbs) bm.emissiveIntensity = lPower;

    for (const a of animatedParts) {
      if (a.kind === 'float') {
        a.mesh.position.y = a.baseY + Math.sin(t * a.speed + a.phase) * 0.85;
      } else if (a.kind === 'spinY') {
        a.mesh.rotation.y = t * a.speed;
      } else if (a.kind === 'spinZ') {
        a.mesh.rotation.z = t * a.speed;
      } else if (a.kind === 'pulseOpacity') {
        a.mesh.material.opacity = 0.62 + Math.sin(t * a.speed) * 0.14;
      } else if (a.kind === 'vessel') {
        const ang = t * a.speed + a.phase;
        const vx = Math.cos(ang) * a.radiusX;
        const vz = a.centerZ + Math.sin(ang) * a.radiusZ;
        const dx = -Math.sin(ang) * a.radiusX * a.speed;
        const dz = Math.cos(ang) * a.radiusZ * a.speed;
        a.mesh.position.set(vx, a.baseY + Math.sin(t * 1.6 + a.phase) * 0.25, vz);
        a.mesh.rotation.y = Math.atan2(dx, dz);
      }
    }

    const handGlow = mode === 'NIGHT' ? 2.1 : mode === 'SUNSET' ? 1.25 : 0.0;
    for (const c of citizenActors) {
      if (c.isMayor) {
        c.npc.rotation.y = Math.sin(t * 0.5) * 0.35;
        c.rightArm.rotation.x = -0.35 + Math.sin(t * 1.8) * 0.12;
        c.handLanternMat.emissiveIntensity = handGlow;
        continue;
      }
      const ang = c.baseAng + t * c.speed;
      const nx = Math.cos(ang) * c.orbitR;
      const nz = Math.sin(ang) * c.orbitR * 0.75;
      const dx = -Math.sin(ang) * c.speed;
      const dz = Math.cos(ang) * c.speed * 0.75;
      c.npc.position.set(nx, BASE_Y, nz);
      c.npc.rotation.y = Math.atan2(dx, dz);
      const sw = Math.sin(t * 5.0 + c.phase) * 0.4;
      c.leftLeg.rotation.x = sw;
      c.rightLeg.rotation.x = -sw;
      c.leftArm.rotation.x = -sw * 0.75;
      c.rightArm.rotation.x = handGlow > 0.1 ? -0.55 : sw * 0.75;
      c.handLanternMat.emissiveIntensity = handGlow;
    }
  }

  return {
    group,
    townMeta,
    buildingsMeta,
    citizensMeta,
    screens,
    update,
  };
}
