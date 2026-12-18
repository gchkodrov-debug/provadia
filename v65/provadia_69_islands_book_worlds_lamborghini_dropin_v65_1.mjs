/**
 * PROVADIA v65.1.0 — Additive Lamborghini Visual & Book-Magic Drop-In Engine
 * Covers all 30 Archipelago Sky-Islands (IA-01..IA-30) and all 39 Living Book,
 * Fairy-Tale, Ancient History & High-Fantasy Worlds (EXP-01..10, SLAV-01..16,
 * HIST-01..08, FANT-01..05) = 69 Realms Total (completing 108 Total Cities & Worlds).
 *
 * NON-DESTRUCTIVE ADDITIVE MODULE:
 * - Zero edits to any of the 17 frozen files in BLUEPRINT_LOCK.json (1ux20SZLyxetRxiEyukpCA8--SpF7aDbf).
 * - Public UI Identity Law: "Citizen Passport" only (0 personal names).
 * - Cinema Production Law: "A PROVADIA Production." only.
 * - License: Sovereign Commercial-Safe First-Party MIT-Compatible Module ($0.00/mo cloud burn).
 */

export const PRODUCTION_SIGNATURE = "A PROVADIA Production.";
export const IDENTITY_BADGE = "Citizen Passport";
export const LAMBORGHINI_BOOK_WORLDS_VERSION = "65.1.0";
export const TOTAL_CIVILIZATION_WORLDS = 108;
export const UPGRADED_ISLAND_AND_BOOK_REALMS = 69;

export const FROZEN_17_BLUEPRINT_PATHS = Object.freeze([
  "world/celestial-citadel-orbit-v53.mjs",
  "world/celestial_shaders_g_a1_03_v53.mjs",
  "shaders/v53/01_sky_atmosphere_hillaire.glsl",
  "shaders/v53/02_atmospheric_perspective_aerial.glsl",
  "shaders/v53/04_volumetric_mist_froxel_godrays.glsl",
  "shaders/v53/06_magical_illumination_aether.glsl",
  "config/celestial_orbit_real_estate_v53.json",
  "world/waterfront_architecture.mjs",
  "world/waterfront_atmosphere_water.mjs",
  "world/waterfront_citizens_transit.mjs",
  "world/waterfront_materials_pbr.mjs",
  "world/one_land_archipelago_v13.mjs",
  "world/one_land_atmosphere_v13.mjs",
  "world/aurelia_golden_capital_v10.mjs",
  "world/solnitsata_birthplace_v10.mjs",
  "world/ai_city_w15_v11.mjs",
  "world/blockchain_city_w21_v11.mjs"
]);

export function assertBlueprintLockUntouched(targetPath = "") {
  const norm = String(targetPath || "").replace(/^\/+/, "");
  if (FROZEN_17_BLUEPRINT_PATHS.includes(norm)) {
    throw new Error(`[BLUEPRINT_LOCK_VIOLATION] Refusing to mutate frozen v53/v13 file: ${norm}`);
  }
  return true;
}

export const SIX_2K_LIVING_BOOK_PLATES_V65_1 = Object.freeze([
  {
    "plate_key": "book_plate_01",
    "filename": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "title": "Emerald Crystal & Coral Kingdoms",
    "resolution": "2560x1440",
    "aspect_ratio": "16:9",
    "bytes": 896964,
    "sha256": "aa7091fbd4d43b2bde20441cba6619d48103a4302434dcc974a330327db5d804",
    "people_or_faces_count": 0,
    "aesthetic": "Obsidian #050505 / 24k-Gold Horological Astrolabe / Cinematic Living-Book Panorama"
  },
  {
    "plate_key": "book_plate_02",
    "filename": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "title": "Frostheim Aurora & Cloudspire Citadel",
    "resolution": "2560x1440",
    "aspect_ratio": "16:9",
    "bytes": 957924,
    "sha256": "fb1452486abe4a210519a9ed44a394ec2bcadccfb61ff758d16afd5353845776",
    "people_or_faces_count": 0,
    "aesthetic": "Obsidian #050505 / 24k-Gold Horological Astrolabe / Cinematic Living-Book Panorama"
  },
  {
    "plate_key": "book_plate_03",
    "filename": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "title": "Arabian Moon & Varna Gold Lagoon",
    "resolution": "2560x1440",
    "aspect_ratio": "16:9",
    "bytes": 973921,
    "sha256": "07f5aded3ea0361a8f376d8a9207068baf177c0cc75fb397495cb8d3a64f5ea5",
    "people_or_faces_count": 0,
    "aesthetic": "Obsidian #050505 / 24k-Gold Horological Astrolabe / Cinematic Living-Book Panorama"
  },
  {
    "plate_key": "book_plate_04",
    "filename": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "title": "Vasilisa Firebird & Golden Birch Palace",
    "resolution": "2560x1440",
    "aspect_ratio": "16:9",
    "bytes": 948980,
    "sha256": "e0e2cb7b1e8f8b7f50d905abad5ec37254fc08d5e335e346abda27ce57c6daf8",
    "people_or_faces_count": 0,
    "aesthetic": "Obsidian #050505 / 24k-Gold Horological Astrolabe / Cinematic Living-Book Panorama"
  },
  {
    "plate_key": "book_plate_05",
    "filename": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "title": "Ancient Bulgarian Tsarevets & Golden Temple",
    "resolution": "2560x1440",
    "aspect_ratio": "16:9",
    "bytes": 983395,
    "sha256": "5ab4f921dfb08b5f7317d3c7760664b5693e969712a25a96aa91bd79670e9548",
    "people_or_faces_count": 0,
    "aesthetic": "Obsidian #050505 / 24k-Gold Horological Astrolabe / Cinematic Living-Book Panorama"
  },
  {
    "plate_key": "book_plate_06",
    "filename": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "title": "Dragon-Peak & Star-Ring High-Fantasy Citadel",
    "resolution": "2560x1440",
    "aspect_ratio": "16:9",
    "bytes": 968516,
    "sha256": "d2ba284ff9ffea58de63ee8f2c0d2e1278447852294f1f1399b145e652dff2a7",
    "people_or_faces_count": 0,
    "aesthetic": "Obsidian #050505 / 24k-Gold Horological Astrolabe / Cinematic Living-Book Panorama"
  }
]);

export const VAULT_MANDALA_ARCHETYPES_V65_1 = Object.freeze({
  "arch_01_scroll_501": {
    "label": "Sovereign Golden Scroll Codex",
    "drive_id": "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
    "frames": 16
  },
  "arch_02_separating_coin_31layer": {
    "label": "31-Layer Separating Horological Coin",
    "drive_id": "1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg",
    "frames": 16
  },
  "arch_03_clockwork_observatory": {
    "label": "Celestial Clockwork Astrolabe",
    "drive_id": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "frames": 16
  },
  "arch_04_lycurgus_alchemy_cup": {
    "label": "Lycurgus Dichroic Chalice Sanctuary",
    "drive_id": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "frames": 16
  },
  "arch_05_roman_dodecahedron_vault": {
    "label": "Roman Dodecahedron Star-Vault",
    "drive_id": "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
    "frames": 16
  },
  "arch_06_shamir_emerald_shield": {
    "label": "Shamir Emerald Crystal Aegis",
    "drive_id": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "frames": 16
  },
  "arch_07_living_mint_cathedral": {
    "label": "Living Mint Golden Cathedral",
    "drive_id": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "frames": 16
  },
  "arch_08_aurelia_golden_eye": {
    "label": "Aurelia Golden Iris & Horizon Seal",
    "drive_id": "1GjL_G7gcLY6eFkHSkGLVq2w1YtM7DQd4",
    "frames": 16
  },
  "arch_09_living_book_tome": {
    "label": "Levitating Living Book Tome (MOV_3933)",
    "drive_id": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "frames": 24
  }
});

export const REALMS_69_ATLAS_V65_1 = Object.freeze({
  "IA-01": {
    "slot": 1,
    "civNo": 40,
    "title": "Solnitsata Dawn Lagoon",
    "family": "IA",
    "lore": "6,500-Year Salt-Crystal Cradle & Golden Brine Causeway Embarkation",
    "bridge": "W01 Sovereign Origin & Provadia-Solnitsata",
    "quests": 12,
    "mechanic": "Evaporate sacred halite prisms to unlock the First Mint Gate",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_02_separating_coin_31layer",
    "vaultDriveId": "1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg",
    "videoLoop": "mandala_portals",
    "particles": "golden_lagoon_motes",
    "accent": "#38E8FF",
    "gold": "#F5C85B",
    "altitudeM": 12
  },
  "IA-02": {
    "slot": 2,
    "civNo": 41,
    "title": "Varna Gold Causeway",
    "family": "IA",
    "lore": "4,600 BC First-Gold Royal Viaduct & Scepter Lantern Promenade",
    "bridge": "W03 Living Mint & HIST-03 Varna Necropolis",
    "quests": 12,
    "mechanic": "Align 24k solar scepters along the marble viaduct to light the harbor",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_07_living_mint_cathedral",
    "vaultDriveId": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "videoLoop": "living_mint",
    "particles": "golden_lagoon_motes",
    "accent": "#FFD166",
    "gold": "#F5C85B",
    "altitudeM": 24
  },
  "IA-03": {
    "slot": 3,
    "civNo": 42,
    "title": "Whispering Halite Shoals",
    "family": "IA",
    "lore": "Singing Salt-Pillar Tidal Flats & Acoustic Resonance Grottos",
    "bridge": "W07 Harmonic Conservatory & Solnitsata",
    "quests": 10,
    "mechanic": "Tune 108 Hz tidal salt-flutes across three moonlit sandbars",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_04_lycurgus_alchemy_cup",
    "vaultDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "videoLoop": "orchestra_harmonic",
    "particles": "golden_lagoon_motes",
    "accent": "#7CE8FF",
    "gold": "#F5C85B",
    "altitudeM": 18
  },
  "IA-04": {
    "slot": 4,
    "civNo": 43,
    "title": "Swallow's Reed Estuary",
    "family": "IA",
    "lore": "Bioluminescent Lotus Channels & Carved Marble Ferry Arches",
    "bridge": "W13 Free Homes Waterfront & One Land",
    "quests": 10,
    "mechanic": "Guide gilded reed-skiffs through seven lantern lock-gates",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_06_shamir_emerald_shield",
    "vaultDriveId": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "videoLoop": "crystal_dominion",
    "particles": "emerald_waterfall",
    "accent": "#42F5B3",
    "gold": "#F5C85B",
    "altitudeM": 22
  },
  "IA-05": {
    "slot": 5,
    "civNo": 44,
    "title": "Amber Lantern Atoll",
    "family": "IA",
    "lore": "Floating Baltic-Black-Sea Amber Pagodas & Starlit Lagoon Bridges",
    "bridge": "W18 Maritime Exchange & IA-25",
    "quests": 10,
    "mechanic": "Ignite 36 suspended amber beacons before the equinox tide",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_08_aurelia_golden_eye",
    "vaultDriveId": "1GjL_G7gcLY6eFkHSkGLVq2w1YtM7DQd4",
    "videoLoop": "mandala_portals",
    "particles": "golden_lagoon_motes",
    "accent": "#FFB347",
    "gold": "#F5C85B",
    "altitudeM": 35
  },
  "IA-06": {
    "slot": 6,
    "civNo": 45,
    "title": "Porcelain Gear Reef",
    "family": "IA",
    "lore": "Submerged Horological Escapement Arches & Pearl Waterwheels",
    "bridge": "W04 Horology Citadel & Clockwork Observatory",
    "quests": 10,
    "mechanic": "Synchronize tidal tourbillon wheels with lunar perigee",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_03_clockwork_observatory",
    "vaultDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "videoLoop": "clockwork_obs",
    "particles": "emerald_waterfall",
    "accent": "#5CE1E6",
    "gold": "#F5C85B",
    "altitudeM": 42
  },
  "IA-07": {
    "slot": 7,
    "civNo": 46,
    "title": "Mother-of-Pearl Sounding Cay",
    "family": "IA",
    "lore": "Iridescent Nacre Shells & 432 Hz Acoustic Horizon Domes",
    "bridge": "W07 Harmonic Atlas HA-E01 Sanctuary",
    "quests": 10,
    "mechanic": "Capture harmonic overtones inside the giant nacre rotunda",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_04_lycurgus_alchemy_cup",
    "vaultDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "videoLoop": "orchestra_harmonic",
    "particles": "emerald_waterfall",
    "accent": "#9BF6FF",
    "gold": "#F5C85B",
    "altitudeM": 48
  },
  "IA-08": {
    "slot": 8,
    "civNo": 47,
    "title": "Ochre Kiln Peninsula",
    "family": "IA",
    "lore": "Chalcolithic Gold-Leaf Ceramic Terraces & Sacred Hearth Towers",
    "bridge": "W25 Idea Foundry & Ancient Thrace",
    "quests": 10,
    "mechanic": "Glaze royal geometric vessels in solar-concentrator kilns",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_01_scroll_501",
    "vaultDriveId": "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
    "videoLoop": "living_mint",
    "particles": "golden_lagoon_motes",
    "accent": "#FFA64D",
    "gold": "#F5C85B",
    "altitudeM": 55
  },
  "IA-09": {
    "slot": 9,
    "civNo": 48,
    "title": "Star-Brine Mirror Lagoon",
    "family": "IA",
    "lore": "Zero-Ripple Celestial Salt Flats Reflecting Twin Astrolabe Rings",
    "bridge": "W03 Astrolabe Dome & v53 Orbit Lift 01",
    "quests": 10,
    "mechanic": "Chart zenith constellations mirrored on glass-still brine",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_03_clockwork_observatory",
    "vaultDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "videoLoop": "clockwork_obs",
    "particles": "golden_lagoon_motes",
    "accent": "#64DFDF",
    "gold": "#F5C85B",
    "altitudeM": 64
  },
  "IA-10": {
    "slot": 10,
    "civNo": 49,
    "title": "Red-Thread Harbor",
    "family": "IA",
    "lore": "Martenitsa Crimson-and-Ivory Sail Docks & Spring Renewal Quays",
    "bridge": "W13 Citizen Harbor & HIST-03 Bulgaria",
    "quests": 10,
    "mechanic": "Weave sovereign harbor pennants opening the vernal strait",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_02_separating_coin_31layer",
    "vaultDriveId": "1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg",
    "videoLoop": "mandala_portals",
    "particles": "golden_lagoon_motes",
    "accent": "#FF758F",
    "gold": "#F5C85B",
    "altitudeM": 72
  },
  "IA-11": {
    "slot": 11,
    "civNo": 50,
    "title": "Sapphire Astrolabe Key",
    "family": "IA",
    "lore": "Twin Brass Armillary Lighthouses & Deep-Azure Coral Trench",
    "bridge": "W04 Navigation Guild & IA-30 Ocean Citadel",
    "quests": 10,
    "mechanic": "Lock the meridian sextant beam onto the orbital elevator",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_03_clockwork_observatory",
    "vaultDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "videoLoop": "clockwork_obs",
    "particles": "golden_lagoon_motes",
    "accent": "#4EA8DE",
    "gold": "#F5C85B",
    "altitudeM": 88
  },
  "IA-12": {
    "slot": 12,
    "civNo": 51,
    "title": "Carved Limestone Arch",
    "family": "IA",
    "lore": "Soaring Sea-Stack Colonnades & Hanging Cypress Monasteries",
    "bridge": "HIST-02 Plovdiv Hills & Madara Cliffs",
    "quests": 10,
    "mechanic": "Traverse the 140-meter sea-arch causeway under golden mist",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_05_roman_dodecahedron_vault",
    "vaultDriveId": "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
    "videoLoop": "zenith_cylinder",
    "particles": "tsarevets_torch_gold",
    "accent": "#F3C677",
    "gold": "#F5C85B",
    "altitudeM": 110
  },
  "IA-13": {
    "slot": 13,
    "civNo": 52,
    "title": "Golden Viaduct Sanctuary",
    "family": "IA",
    "lore": "Three-Tiered Aqueduct Cascades & Marble Treasury Rotundas",
    "bridge": "W21 Blockchain Citadel & Aurelia Capital",
    "quests": 10,
    "mechanic": "Route mountain spring water across three gilded aqueduct tiers",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_07_living_mint_cathedral",
    "vaultDriveId": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "videoLoop": "living_mint",
    "particles": "frost_aurora_snow",
    "accent": "#FFD166",
    "gold": "#F5C85B",
    "altitudeM": 135
  },
  "IA-14": {
    "slot": 14,
    "civNo": 53,
    "title": "Turquoise Cascade Atoll",
    "family": "IA",
    "lore": "Ringed Waterfall Lagoon & Suspended Glass Botanical Bridges",
    "bridge": "W09 Healing Gardens & IA-21",
    "quests": 10,
    "mechanic": "Harvest mist-orchids along the seven tiered lagoon falls",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_06_shamir_emerald_shield",
    "vaultDriveId": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "videoLoop": "crystal_dominion",
    "particles": "emerald_waterfall",
    "accent": "#2EC4B6",
    "gold": "#F5C85B",
    "altitudeM": 150
  },
  "IA-15": {
    "slot": 15,
    "civNo": 54,
    "title": "Cymatic Coral Amphitheater",
    "family": "IA",
    "lore": "Living Reef Concert Bowl Sculpted by Standing Acoustic Waves",
    "bridge": "W07 Symphony Hall & IA-22 Coral Kingdom",
    "quests": 10,
    "mechanic": "Conduct standing-wave water mandalas inside the reef bowl",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_04_lycurgus_alchemy_cup",
    "vaultDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "videoLoop": "orchestra_harmonic",
    "particles": "emerald_waterfall",
    "accent": "#38F2C2",
    "gold": "#F5C85B",
    "altitudeM": 165
  },
  "IA-16": {
    "slot": 16,
    "civNo": 55,
    "title": "Sunlit Salt-Crystal Terrace",
    "family": "IA",
    "lore": "Stepped White-Quartz Travertine Pools & Golden Sundial Obelisks",
    "bridge": "IA-01 Solnitsata & W01 Birthplace",
    "quests": 10,
    "mechanic": "Calibrate the noon obelisk shadow across twelve crystal pools",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_08_aurelia_golden_eye",
    "vaultDriveId": "1GjL_G7gcLY6eFkHSkGLVq2w1YtM7DQd4",
    "videoLoop": "crystal_dominion",
    "particles": "emerald_waterfall",
    "accent": "#80FFDB",
    "gold": "#F5C85B",
    "altitudeM": 180
  },
  "IA-17": {
    "slot": 17,
    "civNo": 56,
    "title": "Orichalcum Lighthouse Isle",
    "family": "IA",
    "lore": " Spiral Bronze-Gold Pharos Beacon & Fresnel Prism Observatory",
    "bridge": "HIST-04 Alexandria Pharos & W18",
    "quests": 10,
    "mechanic": "Focus the seven-lens Fresnel beam across 40 nautical miles",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_08_aurelia_golden_eye",
    "vaultDriveId": "1GjL_G7gcLY6eFkHSkGLVq2w1YtM7DQd4",
    "videoLoop": "zenith_cylinder",
    "particles": "dragon_star_sparks",
    "accent": "#FFB703",
    "gold": "#F5C85B",
    "altitudeM": 210
  },
  "IA-18": {
    "slot": 18,
    "civNo": 57,
    "title": "Mist-Veiled Waterfall Spire",
    "family": "IA",
    "lore": "Floating Basalt Sky-Pillar & Plunging 300-Meter Cloud Cataracts",
    "bridge": "IA-24 Cloudspire & v53 Lift 02",
    "quests": 10,
    "mechanic": "Ascend the spiral cliffside stairs behind the thunderous veil",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_03_clockwork_observatory",
    "vaultDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "videoLoop": "zenith_cylinder",
    "particles": "frost_aurora_snow",
    "accent": "#72EFDD",
    "gold": "#F5C85B",
    "altitudeM": 260
  },
  "IA-19": {
    "slot": 19,
    "civNo": 58,
    "title": "Harmonic Bell Harbor",
    "family": "IA",
    "lore": "Carillon Bronze Towers Chiming Planetary Intervals at Dusk",
    "bridge": "W07 Harmonic Observatory & Golden Rus",
    "quests": 10,
    "mechanic": "Ring the five planetary bronze bells in golden-ratio cadence",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_07_living_mint_cathedral",
    "vaultDriveId": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "firebird_embers",
    "accent": "#F9C74F",
    "gold": "#F5C85B",
    "altitudeM": 290
  },
  "IA-20": {
    "slot": 20,
    "civNo": 59,
    "title": "Twilight Aurora Cay",
    "family": "IA",
    "lore": "Northern-Southern Sky-Curtain Confluence & Obsidian Mirror Pier",
    "bridge": "IA-23 Frostheim & v53 Lift 03",
    "quests": 10,
    "mechanic": "Anchor the sky-gondola cable beneath emerald aurora ribbons",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_05_roman_dodecahedron_vault",
    "vaultDriveId": "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
    "videoLoop": "mandala_portals",
    "particles": "frost_aurora_snow",
    "accent": "#6FFFE9",
    "gold": "#F5C85B",
    "altitudeM": 340
  },
  "IA-21": {
    "slot": 21,
    "civNo": 60,
    "title": "Emerald Crystal City",
    "family": "IA",
    "lore": "Flagship Kingdom of Soaring Emerald Quartz Spires & Poppy-Gold Brick Causeway",
    "bridge": "IA-22 Coral Kingdom & W16 Living Books",
    "quests": 16,
    "mechanic": "Walk the golden-brick causeway to awaken the Shamir Emerald Citadel",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_06_shamir_emerald_shield",
    "vaultDriveId": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "videoLoop": "crystal_dominion",
    "particles": "emerald_waterfall",
    "accent": "#2EEEAF",
    "gold": "#F5C85B",
    "altitudeM": 420
  },
  "IA-22": {
    "slot": 22,
    "civNo": 61,
    "title": "Coral Kingdom",
    "family": "IA",
    "lore": "Flagship Bioluminescent Pearl Palaces, Sunbeam Reef Arches & Nacre Domes",
    "bridge": "IA-21 Emerald Crystal City & IA-30",
    "quests": 16,
    "mechanic": "Open the tidal pearl rotunda linking land causeways to ocean halls",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_04_lycurgus_alchemy_cup",
    "vaultDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "videoLoop": "crystal_dominion",
    "particles": "emerald_waterfall",
    "accent": "#48CAE4",
    "gold": "#F5C85B",
    "altitudeM": 420
  },
  "IA-23": {
    "slot": 23,
    "civNo": 62,
    "title": "Frostheim",
    "family": "IA",
    "lore": "Flagship Borealis Ice-Crystal Cathedral, Aurora Curtains & Glacial Bridges",
    "bridge": "IA-24 Cloudspire & SLAV-07 Morozko",
    "quests": 16,
    "mechanic": "Channel emerald borealis beams into the Frostheim ice-prism spire",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_03_clockwork_observatory",
    "vaultDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "videoLoop": "clockwork_obs",
    "particles": "frost_aurora_snow",
    "accent": "#72EFDD",
    "gold": "#F5C85B",
    "altitudeM": 540
  },
  "IA-24": {
    "slot": 24,
    "civNo": 63,
    "title": "Cloudspire",
    "family": "IA",
    "lore": "Flagship Sky-borne Golden Aqueduct Citadel Above Sea of Cumulus Clouds",
    "bridge": "IA-23 Frostheim & v53 Celestial Orbit",
    "quests": 16,
    "mechanic": "Cross the multi-tiered sky-viaducts to the Cloudspire aerial dock",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_08_aurelia_golden_eye",
    "vaultDriveId": "1GjL_G7gcLY6eFkHSkGLVq2w1YtM7DQd4",
    "videoLoop": "zenith_cylinder",
    "particles": "frost_aurora_snow",
    "accent": "#FFE082",
    "gold": "#F5C85B",
    "altitudeM": 780
  },
  "IA-25": {
    "slot": 25,
    "civNo": 64,
    "title": "Arabian Moon",
    "family": "IA",
    "lore": "Flagship Crescent-Astrolabe Oasis Citadel, Lantern Bridges & Sapphire Minarets",
    "bridge": "EXP-09 Thousand Nights & IA-01",
    "quests": 16,
    "mechanic": "Align the giant golden crescent astrolabe over the oasis waterfall",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "mandala_portals",
    "particles": "golden_lagoon_motes",
    "accent": "#4CC9F0",
    "gold": "#F5C85B",
    "altitudeM": 480
  },
  "IA-26": {
    "slot": 26,
    "civNo": 65,
    "title": "Sugarhaven",
    "family": "IA",
    "lore": "Flagship Pastel Porcelain-Crystal Confectionery Spires & Carillon Gardens",
    "bridge": "W16 Children's Living Wonder-Books",
    "quests": 14,
    "mechanic": "Restore the clockwork music-box carousel inside Sugarhaven Plaza",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "frost_aurora_snow",
    "accent": "#FFAFCC",
    "gold": "#F5C85B",
    "altitudeM": 460
  },
  "IA-27": {
    "slot": 27,
    "civNo": 66,
    "title": "Crownfall",
    "family": "IA",
    "lore": "Flagship Cliffside Royal Fortress Above Thundering Twin Gorge Cataracts",
    "bridge": "HIST-03 Tsarevets & FANT-01",
    "quests": 14,
    "mechanic": "Raise the sovereign floodgates powering the royal horological forge",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_07_living_mint_cathedral",
    "vaultDriveId": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "videoLoop": "living_mint",
    "particles": "tsarevets_torch_gold",
    "accent": "#F8C652",
    "gold": "#F5C85B",
    "altitudeM": 520
  },
  "IA-28": {
    "slot": 28,
    "civNo": 67,
    "title": "Elvaria",
    "family": "IA",
    "lore": "Flagship Ancient World-Tree Canopy Sanctuary & Starlight Blossom Bridges",
    "bridge": "FANT-01 Alfheim & SLAV-13",
    "quests": 14,
    "mechanic": "Illuminate the living silver-bough walkways across Elvaria Lagoon",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "crystal_dominion",
    "particles": "emerald_waterfall",
    "accent": "#52B788",
    "gold": "#F5C85B",
    "altitudeM": 510
  },
  "IA-29": {
    "slot": 29,
    "civNo": 68,
    "title": "Golden Rus — Kitezh Mirror-Lake",
    "family": "IA",
    "lore": "Flagship Onion-Dome Timber-and-Marble Island Kremlin Reflected in Glass Lake",
    "bridge": "SLAV-01 Vasilisa & SLAV-03 Mirror-Lake",
    "quests": 16,
    "mechanic": "Sound the Kitezh mirror-lake carillon to reveal the sunken star-bridge",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "firebird_embers",
    "accent": "#FFB703",
    "gold": "#F5C85B",
    "altitudeM": 490
  },
  "IA-30": {
    "slot": 30,
    "civNo": 69,
    "title": "Ocean Citadel — Zenith Horizon Sanctuary",
    "family": "IA",
    "lore": "Flagship Pelagic Sea-Wall Bastion & Multiverse Mandala Portal Harbour",
    "bridge": "v53 Sky-Gondola Lift 06 & All 29 Islands",
    "quests": 18,
    "mechanic": "Open the 30th Archipelago zenith portal into the 39 Living Book Worlds",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_05_roman_dodecahedron_vault",
    "vaultDriveId": "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
    "videoLoop": "zenith_cylinder",
    "particles": "dragon_star_sparks",
    "accent": "#00E5FF",
    "gold": "#F5C85B",
    "altitudeM": 620
  },
  "EXP-01": {
    "slot": 31,
    "civNo": 70,
    "title": "Red-Mesa Portal Ranch (1.6 GHz Sky-Triangle Valley)",
    "family": "EXP",
    "lore": "High-Desert Sandstone Canyons, 1.6 GHz Acoustic Wormhole Triangle & Observatory",
    "bridge": "W15 AI Telemetry & v53 Horizon Rift",
    "quests": 64,
    "mechanic": "Triangulate the 1.6 GHz sky-portal resonance across three canyon mesas",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_05_roman_dodecahedron_vault",
    "vaultDriveId": "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
    "videoLoop": "mandala_portals",
    "particles": "dragon_star_sparks",
    "accent": "#FF8C42",
    "gold": "#F5C85B",
    "altitudeM": 1450
  },
  "EXP-02": {
    "slot": 32,
    "civNo": 71,
    "title": "Mahone Money-Pit Treasure Island (1795 Flood-Tunnel Shafts)",
    "family": "EXP",
    "lore": "Oak-Timbered Cipher Shafts, Coconut-Fiber Box Drains & Templar Astrolabe Vault",
    "bridge": "W21 Vault Cryptography & IA-11",
    "quests": 64,
    "mechanic": "Solve the stone triangle cipher to seal the five tidal flood-tunnels",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_02_separating_coin_31layer",
    "vaultDriveId": "1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg",
    "videoLoop": "living_mint",
    "particles": "golden_lagoon_motes",
    "accent": "#4FD1C5",
    "gold": "#F5C85B",
    "altitudeM": 85
  },
  "EXP-03": {
    "slot": 33,
    "civNo": 72,
    "title": "The Sovereign Relic Expeditions (4-Continent Temple Sanctuary)",
    "family": "EXP",
    "lore": "Vine-Clad Pyramid Mechanisms, Rolling Counterweight Halls & Sun-Disk Sanctuaries",
    "bridge": "W16 Archaeology Wing & HIST-07",
    "quests": 64,
    "mechanic": "Balance four continental sun-disks to unlock the golden archive bridge",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_01_scroll_501",
    "vaultDriveId": "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
    "videoLoop": "living_mint",
    "particles": "tsarevets_torch_gold",
    "accent": "#F6BD60",
    "gold": "#F5C85B",
    "altitudeM": 640
  },
  "EXP-04": {
    "slot": 34,
    "civNo": 73,
    "title": "Uncharted Colony: The Stranded Ark-Saucer",
    "family": "EXP",
    "lore": "Orbital Ring-Ship Resting Above Mist Canyons & Crystalline Terraform Gardens",
    "bridge": "W15 Sovereign Robotics & v53 Orbit",
    "quests": 64,
    "mechanic": "Re-energize the Ark-Saucer's three horological fusion gyroscopes",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_03_clockwork_observatory",
    "vaultDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "videoLoop": "zenith_cylinder",
    "particles": "dragon_star_sparks",
    "accent": "#00E5FF",
    "gold": "#F5C85B",
    "altitudeM": 1850
  },
  "EXP-05": {
    "slot": 35,
    "civNo": 74,
    "title": "Eclipse Bio-Station & Thermal-Hunt Jungle Moon",
    "family": "EXP",
    "lore": "Bioluminescent Canopy Walkways, Obsidian Ziggurats & Infrared Spectrum Lenses",
    "bridge": "W09 Bio-Optics & IA-28 Elvaria",
    "quests": 64,
    "mechanic": "Switch multi-spectral visor harmonics to navigate the eclipse canopy",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_06_shamir_emerald_shield",
    "vaultDriveId": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "videoLoop": "crystal_dominion",
    "particles": "emerald_waterfall",
    "accent": "#38F2C2",
    "gold": "#F5C85B",
    "altitudeM": 920
  },
  "EXP-06": {
    "slot": 36,
    "civNo": 75,
    "title": "Chrono-Highway: Four Eras of Clocktower Square",
    "family": "EXP",
    "lore": "1885 Steam Era, 1955 Art-Deco, 2026 Sovereign Present & 2115 Skyway Plaza",
    "bridge": "W04 Master Horology & v55 Time-Dial",
    "quests": 64,
    "mechanic": "Shift the four-era clocktower escapement to bridge broken timelines",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_03_clockwork_observatory",
    "vaultDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "videoLoop": "clockwork_obs",
    "particles": "tsarevets_torch_gold",
    "accent": "#FFD166",
    "gold": "#F5C85B",
    "altitudeM": 410
  },
  "EXP-07": {
    "slot": 37,
    "civNo": 76,
    "title": "Titan-Forge Prime: Living Mecha-Vehicle Planet",
    "family": "EXP",
    "lore": "articulated Brass-and-Obsidian Planetary Gear Highways & Transforming Bridges",
    "bridge": "W25 Engineering Foundry & Ivo v44",
    "quests": 64,
    "mechanic": "Reconfigure modular sky-cruiser turbines into an orbital viaduct",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_02_separating_coin_31layer",
    "vaultDriveId": "1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg",
    "videoLoop": "zenith_cylinder",
    "particles": "dragon_star_sparks",
    "accent": "#48BFE3",
    "gold": "#F5C85B",
    "altitudeM": 2200
  },
  "EXP-08": {
    "slot": 38,
    "civNo": 77,
    "title": "Pleistocene Glacier Kingdom",
    "family": "EXP",
    "lore": " towering Blue-Ice Arches, Aurora Caverns & Geothermal Mammoth Oasis",
    "bridge": "IA-23 Frostheim & W09 Ecology",
    "quests": 64,
    "mechanic": "Open geothermal warm-springs corridors across the continental ice shelf",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_04_lycurgus_alchemy_cup",
    "vaultDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "videoLoop": "crystal_dominion",
    "particles": "frost_aurora_snow",
    "accent": "#80FFDB",
    "gold": "#F5C85B",
    "altitudeM": 730
  },
  "EXP-09": {
    "slot": 39,
    "civNo": 78,
    "title": "Thousand Nights: Citadel of the Brass Lamp & Flying Carpet Skies",
    "family": "EXP",
    "lore": "Starlit Sapphire Domes, Astrolabe Courtyards & Wind-Woven Silk Sky-Lanes",
    "bridge": "IA-25 Arabian Moon & W16 Folio",
    "quests": 64,
    "mechanic": "Read the brass astrolabe lamp inscriptions to chart the night-wind route",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "mandala_portals",
    "particles": "golden_lagoon_motes",
    "accent": "#4CC9F0",
    "gold": "#F5C85B",
    "altitudeM": 860
  },
  "EXP-10": {
    "slot": 40,
    "civNo": 79,
    "title": "Persepolis Hourglass Palace (Chrono-Sand Parkour Citadel)",
    "family": "EXP",
    "lore": "Soaring Lapis-and-Gold Bull Capitals, Gravity-Reversing Sandfalls & Terrace Gardens",
    "bridge": "W04 Chrono-Vault & HIST-07",
    "quests": 64,
    "mechanic": "Reverse the twin 40-meter golden sandfalls to rewind collapsing arches",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_01_scroll_501",
    "vaultDriveId": "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
    "videoLoop": "clockwork_obs",
    "particles": "golden_lagoon_motes",
    "accent": "#FFB703",
    "gold": "#F5C85B",
    "altitudeM": 690
  },
  "SLAV-01": {
    "slot": 41,
    "civNo": 80,
    "title": "Vasilisa the Beautiful — Golden Birch Palace & Forest of Three Horsemen",
    "family": "SLAV",
    "lore": "Dawn White, Noon Red & Midnight Obsidian Sky-Phases Over Golden Birch Kremlin",
    "bridge": "W16 Grand Living Book & IA-29 Kitezh",
    "quests": 70,
    "mechanic": "Kindle the blessed lantern through Dawn, Sun, and Starlight birch gates",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "firebird_embers",
    "accent": "#FFB703",
    "gold": "#F5C85B",
    "altitudeM": 500
  },
  "SLAV-02": {
    "slot": 42,
    "civNo": 81,
    "title": "Tsarevich Ivan, The Firebird & Golden-Apple Conservatory",
    "family": "SLAV",
    "lore": "Radiant 24k Flame-Feather Sky-Dome & Rejuvenating Golden-Apple Glass Orangerie",
    "bridge": "SLAV-01 Vasilisa & W07 Symphony",
    "quests": 68,
    "mechanic": "Catch a falling 24k Firebird plume to illuminate the royal conservatory",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "firebird_embers",
    "accent": "#FF9F1C",
    "gold": "#F5C85B",
    "altitudeM": 530
  },
  "SLAV-03": {
    "slot": 43,
    "civNo": 82,
    "title": "The Two Ivans — Twin Heroes Crossroads & Mirror-Lake",
    "family": "SLAV",
    "lore": "Three-Way Inscribed Waystone & Symmetrical Twin-Castle Reflection Lagoon",
    "bridge": "IA-29 Kitezh Mirror-Lake",
    "quests": 64,
    "mechanic": "Decipher the three carved fate-paths at the golden crossroads obelisk",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "mandala_portals",
    "particles": "firebird_embers",
    "accent": "#F9C74F",
    "gold": "#F5C85B",
    "altitudeM": 480
  },
  "SLAV-04": {
    "slot": 44,
    "civNo": 83,
    "title": "Finist the Bright Falcon — Crystal Feather Sky-Keep",
    "family": "SLAV",
    "lore": "High-Cloud Falconry Eyrie, Diamond Window-Casements & Silver-Bell Spires",
    "bridge": "IA-24 Cloudspire & SLAV-01",
    "quests": 64,
    "mechanic": "Place the luminous falcon feather upon the eastern crystal casement",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "zenith_cylinder",
    "particles": "frost_aurora_snow",
    "accent": "#90E0EF",
    "gold": "#F5C85B",
    "altitudeM": 940
  },
  "SLAV-05": {
    "slot": 45,
    "civNo": 84,
    "title": "Sister Alyonushka & Brother Ivanushka — Crystal Spring Tsardom",
    "family": "SLAV",
    "lore": "Pure Living-Water Marble Springs, Wildflower Meadows & Amber Terem Towers",
    "bridge": "W09 Living Waters & IA-21",
    "quests": 64,
    "mechanic": "Purify the seven meadow springs with golden honeycomb dew",
    "plate": "BOOK_WORLD_PLATE_01_EMERALD_CRYSTAL_AND_CORAL_KINGDOMS_2K.jpg",
    "plateKey": "book_plate_01",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "crystal_dominion",
    "particles": "emerald_waterfall",
    "accent": "#52B788",
    "gold": "#F5C85B",
    "altitudeM": 410
  },
  "SLAV-06": {
    "slot": 46,
    "civNo": 85,
    "title": "Whirlwind Steed Sivka-Burka — Starlight Silver-Birch Tower",
    "family": "SLAV",
    "lore": "Twelve-Story Log-and-Gold Terem Spire & Comet-Sparks Sky Arena",
    "bridge": "SLAV-01 & v53 Sky-Vault",
    "quests": 64,
    "mechanic": "Leap across twelve starlight rings to reach the highest golden window",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "mandala_portals",
    "particles": "firebird_embers",
    "accent": "#FFD166",
    "gold": "#F5C85B",
    "altitudeM": 610
  },
  "SLAV-07": {
    "slot": 47,
    "civNo": 86,
    "title": "Father Frost Morozko — Crystal Pine Winter Kingdom",
    "family": "SLAV",
    "lore": "Diamond-Rime Taiga Cathedrals, Aurora Borealis Canopies & Silver Sleigh Roads",
    "bridge": "IA-23 Frostheim & EXP-08",
    "quests": 68,
    "mechanic": "Weave frost-lace tapestries inside Morozko's sapphire ice-hall",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "crystal_dominion",
    "particles": "frost_aurora_snow",
    "accent": "#72EFDD",
    "gold": "#F5C85B",
    "altitudeM": 670
  },
  "SLAV-08": {
    "slot": 48,
    "civNo": 87,
    "title": "Invisible Island Palace — Golden Spindle Clockwork Tower",
    "family": "SLAV",
    "lore": "Mist-Cloaked Buyan Island Citadel Revealed by Golden Thread Horology",
    "bridge": "W04 Clockwork Guild & IA-18",
    "quests": 64,
    "mechanic": "Spin golden-ratio light threads to materialize the invisible causeway",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_03_clockwork_observatory",
    "vaultDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "videoLoop": "clockwork_obs",
    "particles": "firebird_embers",
    "accent": "#F8C652",
    "gold": "#F5C85B",
    "altitudeM": 560
  },
  "SLAV-09": {
    "slot": 49,
    "civNo": 88,
    "title": "The Wild Geese-Swans — Amber Orchard & Marble Bridge",
    "family": "SLAV",
    "lore": "Milk-White River Marble Arches, Honey-Amber Apple Trees & Hearth Sanctuary",
    "bridge": "SLAV-02 Conservatory & IA-05",
    "quests": 64,
    "mechanic": "Aid the orchard, river, and hearth to open the safe return viaduct",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "firebird_embers",
    "accent": "#FFAA5A",
    "gold": "#F5C85B",
    "altitudeM": 440
  },
  "SLAV-10": {
    "slot": 50,
    "civNo": 89,
    "title": "The Silver Saucer & Crimson Apple — 360° Scrying Rotunda",
    "family": "SLAV",
    "lore": "Panoramic Observatory Where a Rolling Ruby Apple Projects All 108 Worlds",
    "bridge": "W15 Omniscient Atlas & v53 Portals",
    "quests": 68,
    "mechanic": "Roll the crimson crystal orb to open any of the 69 realm portals live",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_08_aurelia_golden_eye",
    "vaultDriveId": "1GjL_G7gcLY6eFkHSkGLVq2w1YtM7DQd4",
    "videoLoop": "mandala_portals",
    "particles": "firebird_embers",
    "accent": "#FF6B6B",
    "gold": "#F5C85B",
    "altitudeM": 720
  },
  "SLAV-11": {
    "slot": 51,
    "civNo": 90,
    "title": "At the Pike's Command — Emerald Malachite Winter Hall",
    "family": "SLAV",
    "lore": "Carved Ural Malachite Columns, Self-Gliding Golden Carriages & Ice-Well Plaza",
    "bridge": "IA-21 Emerald City & IA-23 Frostheim",
    "quests": 64,
    "mechanic": "Command the self-propelled horological sleigh across the malachite court",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_06_shamir_emerald_shield",
    "vaultDriveId": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "videoLoop": "crystal_dominion",
    "particles": "frost_aurora_snow",
    "accent": "#2EC4B6",
    "gold": "#F5C85B",
    "altitudeM": 510
  },
  "SLAV-12": {
    "slot": 52,
    "civNo": 91,
    "title": "The Frog Princess (Vasilisa the Wise) — Star-Carpet Astronomer Palace",
    "family": "SLAV",
    "lore": "Night-Loom Celestial Tapestry Dome, Swan-Lake Fountain & Starlight Ballroom",
    "bridge": "SLAV-01 & W03 Celestial Dome",
    "quests": 70,
    "mechanic": "Weave the entire northern sky map onto the royal star-carpet loom",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "firebird_embers",
    "accent": "#64DFDF",
    "gold": "#F5C85B",
    "altitudeM": 590
  },
  "SLAV-13": {
    "slot": 53,
    "civNo": 92,
    "title": "Tiny Havroshechka — Singing Silver-Leaf Golden-Apple Haven",
    "family": "SLAV",
    "lore": "Chimming Silver-Leaf Orchard Whose Branches Play 432 Hz Lullabies in the Wind",
    "bridge": "IA-28 Elvaria & W07 Harmonic",
    "quests": 64,
    "mechanic": "Graft the singing silver bough inside the sunlit palace courtyard",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "firebird_embers",
    "accent": "#FFD166",
    "gold": "#F5C85B",
    "altitudeM": 450
  },
  "SLAV-14": {
    "slot": 54,
    "civNo": 93,
    "title": "Warrior Queen Marya Morevna — Fire-Steed Conservatory",
    "family": "SLAV",
    "lore": "Obsidian-and-Gold Steppe Citadel, Solar Forges & Silver-Bridled Sky-Chargers",
    "bridge": "IA-27 Crownfall & FANT-01",
    "quests": 68,
    "mechanic": "Temper the sovereign sun-shield inside Marya Morevna's mountain bastion",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_07_living_mint_cathedral",
    "vaultDriveId": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "videoLoop": "living_mint",
    "particles": "tsarevets_torch_gold",
    "accent": "#FF9F1C",
    "gold": "#F5C85B",
    "altitudeM": 680
  },
  "SLAV-15": {
    "slot": 55,
    "civNo": 94,
    "title": "Youngest Ivan, Great in Wisdom — Enchanted Gusli Golden Manor",
    "family": "SLAV",
    "lore": "Self-Playing 36-String Golden Gusli Rotunda & Floating Crystal Banquet Bridges",
    "bridge": "W07 HA-E01 Harmonic Atlas",
    "quests": 64,
    "mechanic": "Pluck the golden gusli chord that aligns all twelve palace bridges",
    "plate": "BOOK_WORLD_PLATE_04_VASILISA_FIREBIRD_AND_GOLDEN_BIRCH_PALACE_2K.jpg",
    "plateKey": "book_plate_04",
    "archetype": "arch_04_lycurgus_alchemy_cup",
    "vaultDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "videoLoop": "orchestra_harmonic",
    "particles": "firebird_embers",
    "accent": "#F5C85B",
    "gold": "#F5C85B",
    "altitudeM": 520
  },
  "SLAV-16": {
    "slot": 56,
    "civNo": 95,
    "title": "The Seven Simeons — Master Artisans Celestial Ship Basilica",
    "family": "SLAV",
    "lore": "Star-Reaching Iron Pillar, Sky-Sailing Gilded Galleon & Seven Guild Workshops",
    "bridge": "W25 Idea Foundry & v53 Orbit",
    "quests": 68,
    "mechanic": "Unite seven master-artisan crafts to launch the gilded sky-galleon",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "zenith_cylinder",
    "particles": "dragon_star_sparks",
    "accent": "#4CC9F0",
    "gold": "#F5C85B",
    "altitudeM": 1120
  },
  "HIST-01": {
    "slot": 57,
    "civNo": 96,
    "title": "Mount Song Shaolin Monastery & 36-Chamber Golden Courtyard",
    "family": "HIST",
    "lore": "Mist-Wreathed Pagoda Peaks, Ginkgo-Gold Courtyards, Bronze Bell & Bamboo Waterfalls",
    "bridge": "W09 Mind-Body Mastery & IA-18",
    "quests": 68,
    "mechanic": "Master equilibrium across the 36 water-bowl and bronze-bell chambers",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_01_scroll_501",
    "vaultDriveId": "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
    "videoLoop": "orchestra_harmonic",
    "particles": "tsarevets_torch_gold",
    "accent": "#F6BD60",
    "gold": "#F5C85B",
    "altitudeM": 1500
  },
  "HIST-02": {
    "slot": 58,
    "civNo": 97,
    "title": "8,000-Year Plovdiv (Nebet Tepe, Eumolpias & Philippopolis Marble Theatre)",
    "family": "HIST",
    "lore": "Europe's Oldest Living City: Seven Syenite Hills, Thracian Megaliths & Marble Tiers",
    "bridge": "HIST-03 Bulgaria & W07 Amphitheater",
    "quests": 72,
    "mechanic": "Illuminate the two-tiered Philippopolis marble stage overlooking Rhodope dusk",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_07_living_mint_cathedral",
    "vaultDriveId": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "videoLoop": "orchestra_harmonic",
    "particles": "tsarevets_torch_gold",
    "accent": "#FFD166",
    "gold": "#F5C85B",
    "altitudeM": 280
  },
  "HIST-03": {
    "slot": 59,
    "civNo": 98,
    "title": "Bulgaria Cradle of Gold, Salt & Royal Heritage (Varna, Solnitsata, Tsarevets & Madara)",
    "family": "HIST",
    "lore": "Varna ~4,600 BC First Gold, Provadia-Solnitsata ~5,500 BC, Tsarevets Royal Fortress & Madara Cliff",
    "bridge": "W01 Sovereign Origin, IA-01 & IA-02",
    "quests": 88,
    "mechanic": "Unite the Varna Gold Scepter, Solnitsata Salt Crown & Tsarevets Royal Seal",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_02_separating_coin_31layer",
    "vaultDriveId": "1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg",
    "videoLoop": "living_mint",
    "particles": "tsarevets_torch_gold",
    "accent": "#F5C85B",
    "gold": "#F5C85B",
    "altitudeM": 380
  },
  "HIST-04": {
    "slot": 60,
    "civNo": 99,
    "title": "Ancient Alexandria — Great Library & Pharos Lighthouse Sanctuary",
    "family": "HIST",
    "lore": "Seven-Hundred-Thousand Scroll Rotunda, Antikythera Planetarium & Harbor Beacon",
    "bridge": "W16 Library City & Product #501-X",
    "quests": 68,
    "mechanic": "Align the Pharos mirror-flame with the Great Library's celestial globe",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_01_scroll_501",
    "vaultDriveId": "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
    "videoLoop": "clockwork_obs",
    "particles": "tsarevets_torch_gold",
    "accent": "#48CAE4",
    "gold": "#F5C85B",
    "altitudeM": 120
  },
  "HIST-05": {
    "slot": 61,
    "civNo": 100,
    "title": "Classical Greece — Acropolis Parthenon, Delphi & Rhodes Harbor",
    "family": "HIST",
    "lore": "Pentelic Marble Pediments Trimmed in 24k Gold, Castalian Spring & Harbor Astrolabe",
    "bridge": "W16 Philosophy Academy & HIST-02",
    "quests": 64,
    "mechanic": "Trace the golden-ratio Doric colonnade from Delphi to the Acropolis crest",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_05_roman_dodecahedron_vault",
    "vaultDriveId": "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
    "videoLoop": "orchestra_harmonic",
    "particles": "tsarevets_torch_gold",
    "accent": "#90E0EF",
    "gold": "#F5C85B",
    "altitudeM": 240
  },
  "HIST-06": {
    "slot": 62,
    "civNo": 101,
    "title": "Constantinople / Historic Istanbul — Golden Mosaic Dome & Basilica Cistern",
    "family": "HIST",
    "lore": "Pendentive Gold-Tessera Sunbeams, 336 Submerged Marble Columns & Bosphorus Lanterns",
    "bridge": "W03 Treasury Dome & IA-25",
    "quests": 68,
    "mechanic": "Reflect 40 upper-dome sunbeams down into the mirrored Basilica Cistern",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_07_living_mint_cathedral",
    "vaultDriveId": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "videoLoop": "living_mint",
    "particles": "golden_lagoon_motes",
    "accent": "#FFB703",
    "gold": "#F5C85B",
    "altitudeM": 160
  },
  "HIST-07": {
    "slot": 63,
    "civNo": 102,
    "title": "Ancient Giza Pyramids & Pharaonic Golden Temple Valley (~2,600 BC)",
    "family": "HIST",
    "lore": "White Tura Limestone Casing, Electrum Benben Capstones & Orion Star-Shaft Causeway",
    "bridge": "W03 Eternal Vault & EXP-03",
    "quests": 68,
    "mechanic": "Align the three Orion star-shafts with the electrum pyramidion at midnight",
    "plate": "BOOK_WORLD_PLATE_03_ARABIAN_MOON_AND_VARNA_GOLD_LAGOON_2K.jpg",
    "plateKey": "book_plate_03",
    "archetype": "arch_08_aurelia_golden_eye",
    "vaultDriveId": "1GjL_G7gcLY6eFkHSkGLVq2w1YtM7DQd4",
    "videoLoop": "mandala_portals",
    "particles": "golden_lagoon_motes",
    "accent": "#FFD166",
    "gold": "#F5C85B",
    "altitudeM": 220
  },
  "HIST-08": {
    "slot": 64,
    "civNo": 103,
    "title": "Carpathia: Cliffside Castle of Count Dracula & Borgo Pass Keep (1897 Public Domain)",
    "family": "HIST",
    "lore": "Moonlit Carpathian Crags, Gothic Torchlit Battlements, Pipe-Organ Hall & Clockwork Drawbridge",
    "bridge": "FANT-03 Crimson Eclipse & HIST-03",
    "quests": 64,
    "mechanic": "Unlock the 1897 Borgo Pass astrological library inside the cliffside keep",
    "plate": "BOOK_WORLD_PLATE_05_ANCIENT_BULGARIAN_TSAREVETS_AND_GOLDEN_TEMPLE_2K.jpg",
    "plateKey": "book_plate_05",
    "archetype": "arch_09_living_book_tome",
    "vaultDriveId": "1u9OeW1jHiaKXrx7upuPd8yjm9aAXUVk0",
    "videoLoop": "clockwork_obs",
    "particles": "tsarevets_torch_gold",
    "accent": "#FF758F",
    "gold": "#F5C85B",
    "altitudeM": 1180
  },
  "FANT-01": {
    "slot": 65,
    "civNo": 104,
    "title": "The Sovereign Star-Ring of Ember-Peak (Alfheim Waterfall Citadel & Mount Muspel Forge)",
    "family": "FANT",
    "lore": "0% Trademark Original Mythic Epic: Silver Waterfall Valleys & Orbital Ring Crucible",
    "bridge": "IA-28 Elvaria & IA-30 Ocean Citadel",
    "quests": 76,
    "mechanic": "Recast the Sovereign Star-Ring in harmonic 24k stellar fire atop Ember-Peak",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_05_roman_dodecahedron_vault",
    "vaultDriveId": "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
    "videoLoop": "zenith_cylinder",
    "particles": "dragon_star_sparks",
    "accent": "#00E5FF",
    "gold": "#F5C85B",
    "altitudeM": 2400
  },
  "FANT-02": {
    "slot": 66,
    "civNo": 105,
    "title": "Green-Burrow Halfling Hills & Fafnir's Dragon-Peak Golden Hoard",
    "family": "FANT",
    "lore": "Round-Door Meadow Gardens Leading to Cavernous Subterranean 24k-Gold Vault Pillars",
    "bridge": "W03 Living Mint & FANT-01",
    "quests": 72,
    "mechanic": "Solve the Dwarven horological lock guarding Dragon-Peak's golden treasury",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_07_living_mint_cathedral",
    "vaultDriveId": "1tTBV9_pl5VXOeptkYiXV1A_uaB7YVHk0",
    "videoLoop": "living_mint",
    "particles": "dragon_star_sparks",
    "accent": "#FFB703",
    "gold": "#F5C85B",
    "altitudeM": 1750
  },
  "FANT-03": {
    "slot": 67,
    "civNo": 106,
    "title": "Crimson Eclipse: Moonlit Obsidian Gothic Vampire Cathedral Metropolis",
    "family": "FANT",
    "lore": "Soaring Flying-Buttress Obsidian Spires, Ruby Stained-Glass Rose Windows & Bell Bridges",
    "bridge": "HIST-08 Carpathia & W04 Nocturne",
    "quests": 64,
    "mechanic": "Rotate the ruby rose-window prism to bathe the obsidian causeway in eclipse gold",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_04_lycurgus_alchemy_cup",
    "vaultDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "videoLoop": "mandala_portals",
    "particles": "dragon_star_sparks",
    "accent": "#FF5D8F",
    "gold": "#F5C85B",
    "altitudeM": 1320
  },
  "FANT-04": {
    "slot": 68,
    "civNo": 107,
    "title": "Silver-Moon Howl: Lycanthrope Silver-Pine Aurora Fortress",
    "family": "FANT",
    "lore": "Full-Moon Borealis Timber-and-Granite Watchtowers & Runic Silver-Birch Ridges",
    "bridge": "IA-23 Frostheim & SLAV-07",
    "quests": 64,
    "mechanic": "Align the lunar meridian rune-stones across three snow-crowned pine ridges",
    "plate": "BOOK_WORLD_PLATE_02_FROSTHEIM_AURORA_AND_CLOUDSPIRE_CITADEL_2K.jpg",
    "plateKey": "book_plate_02",
    "archetype": "arch_08_aurelia_golden_eye",
    "vaultDriveId": "1GjL_G7gcLY6eFkHSkGLVq2w1YtM7DQd4",
    "videoLoop": "clockwork_obs",
    "particles": "frost_aurora_snow",
    "accent": "#72EFDD",
    "gold": "#F5C85B",
    "altitudeM": 1480
  },
  "FANT-05": {
    "slot": 69,
    "civNo": 108,
    "title": "Quarantine Dawn: Sovereign Bastion & 108 Hz Bio-Harmonic Survival Citadel",
    "family": "FANT",
    "lore": "Fortified Hydroponic Sky-Walls, Solar Beacon Rings & 108 Hz Acoustic Sanctuary Dome",
    "bridge": "W09 Bio-Shield & W25 Bastion",
    "quests": 64,
    "mechanic": "Activate the 108 Hz perimeter cymatic dome restoring dawn across the valley",
    "plate": "BOOK_WORLD_PLATE_06_DRAGON_PEAK_AND_STAR_RING_HIGH_FANTASY_CITADEL_2K.jpg",
    "plateKey": "book_plate_06",
    "archetype": "arch_06_shamir_emerald_shield",
    "vaultDriveId": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "videoLoop": "zenith_cylinder",
    "particles": "dragon_star_sparks",
    "accent": "#38F2C2",
    "gold": "#F5C85B",
    "altitudeM": 980
  }
});

/**
 * Installs the additive 60fps Living Sky-Dome, #050505-feathered Mandala Vault-Video Portal,
 * atmospheric particle waterfall/ember/snow emitter, and walkable 3D obsidian-gold causeway
 * into any Three.js scene without mutating frozen background modules.
 */
export function installProvadia69IslandsAndBookWorldsEngine(THREE, scene, camera, renderer, options = {}) {
  if (!THREE || !scene) {
    throw new Error("installProvadia69IslandsAndBookWorldsEngine requires THREE and an active scene.");
  }
  const assetBaseUrl = (options.assetBaseUrl || "/assets/v65_1_book_worlds").replace(/\/+$/, "");
  let activeRealmId = options.initialRealmId && REALMS_69_ATLAS_V65_1[options.initialRealmId]
    ? options.initialRealmId
    : "IA-21";
  let bridgeRealmId = null;
  let walkDistanceM = 0;

  const rootGroup = new THREE.Group();
  rootGroup.name = "provadia_v65_1_69_islands_book_worlds_additive_root";
  scene.add(rootGroup);

  const texLoader = new THREE.TextureLoader();
  const pmremGen = renderer && THREE.PMREMGenerator ? new THREE.PMREMGenerator(renderer) : null;

  const uniforms = {
    uSkyPrimary: { value: null },
    uSkyBridge: { value: null },
    uBridgeMix: { value: 0.0 },
    uTime: { value: 0.0 },
    uAccentColor: { value: new THREE.Color("#2EEEAF") },
    uGoldColor: { value: new THREE.Color("#F5C85B") },
    uObsidianFloor: { value: new THREE.Color("#050505") }
  };

  const domeGeo = new THREE.SphereGeometry(1850, 64, 40);
  const domeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D uSkyPrimary;
      uniform sampler2D uSkyBridge;
      uniform float uBridgeMix;
      uniform float uTime;
      uniform vec3 uAccentColor;
      uniform vec3 uGoldColor;
      uniform vec3 uObsidianFloor;
      varying vec2 vUv;
      varying vec3 vWorldDir;
      void main() {
        vec2 uvA = vec2(fract(vUv.x + uTime * 0.0035), clamp(vUv.y, 0.01, 0.99));
        vec4 colA = texture2D(uSkyPrimary, uvA);
        vec4 colB = texture2D(uSkyBridge, uvA);
        float splitMask = smoothstep(0.42, 0.58, vUv.x) * uBridgeMix;
        vec3 sky = mix(colA.rgb, colB.rgb, splitMask);
        float horizonGlow = exp(-abs(vWorldDir.y) * 7.5);
        sky += mix(uAccentColor, uGoldColor, 0.55) * horizonGlow * 0.16;
        float nadirMask = smoothstep(-0.02, -0.38, vWorldDir.y);
        sky = mix(sky, uObsidianFloor, nadirMask);
        gl_FragColor = vec4(sky, 1.0);
      }
    `
  });
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.name = "provadia_v65_1_living_book_skydome";
  rootGroup.add(domeMesh);

  // 24k-Gold Horological Astrolabe Rings
  const ringGroup = new THREE.Group();
  ringGroup.position.set(0, 220, 0);
  [380, 520, 680].forEach((radius, idx) => {
    const rGeo = new THREE.TorusGeometry(radius, 1.35, 12, 128);
    const rMat = new THREE.MeshBasicMaterial({
      color: idx === 1 ? 0x38e8ff : 0xf5c85b,
      transparent: true,
      opacity: 0.34 - idx * 0.06
    });
    const mesh = new THREE.Mesh(rGeo, rMat);
    mesh.rotation.x = Math.PI * (0.42 + idx * 0.08);
    mesh.rotation.y = idx * 0.55;
    ringGroup.add(mesh);
  });
  rootGroup.add(ringGroup);

  // Walkable 3D Obsidian & 24k-Gold Inlay Causeway
  const causewayGroup = new THREE.Group();
  const deckGeo = new THREE.BoxGeometry(10.5, 0.45, 220);
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 0.18,
    metalness: 0.82
  });
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.position.set(0, -1.6, -95);
  causewayGroup.add(deckMesh);

  const railGeo = new THREE.BoxGeometry(0.18, 0.24, 220);
  const railMat = new THREE.MeshBasicMaterial({ color: 0xf5c85b });
  [-5.1, 5.1].forEach((xPos) => {
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.position.set(xPos, -1.28, -95);
    causewayGroup.add(rail);
  });
  rootGroup.add(causewayGroup);

  // 420 Floating Embers / Snow / Waterfall Mist Particles
  const PARTICLE_COUNT = 420;
  const pPositions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPositions[i * 3] = (Math.sin(i * 12.9898) * 0.5) * 90;
    pPositions[i * 3 + 1] = (i % 60) * 1.1;
    pPositions[i * 3 + 2] = -((i * 3.7) % 180);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xf5c85b,
    size: 0.85,
    transparent: true,
    opacity: 0.82
  });
  const particlePoints = new THREE.Points(pGeo, pMat);
  rootGroup.add(particlePoints);

  function selectRealm(realmId) {
    const entry = REALMS_69_ATLAS_V65_1[realmId] || REALMS_69_ATLAS_V65_1["IA-21"];
    activeRealmId = realmId in REALMS_69_ATLAS_V65_1 ? realmId : "IA-21";
    uniforms.uAccentColor.value.set(entry.accent);
    uniforms.uGoldColor.value.set(entry.gold);
    pMat.color.set(entry.particles === "frost_aurora_snow" ? entry.accent : entry.gold);
    const url = `${assetBaseUrl}/plates/${entry.plate}`;
    texLoader.load(url, (tex) => {
      tex.mapping = THREE.EquirectangularReflectionMapping;
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      uniforms.uSkyPrimary.value = tex;
      if (pmremGen) {
        scene.environment = pmremGen.fromEquirectangular(tex).texture;
      }
    });
    return entry;
  }

  function setDualBridge(primaryId, secondaryId = null) {
    selectRealm(primaryId);
    if (!secondaryId || !REALMS_69_ATLAS_V65_1[secondaryId]) {
      bridgeRealmId = null;
      uniforms.uBridgeMix.value = 0.0;
      return null;
    }
    bridgeRealmId = secondaryId;
    const sec = REALMS_69_ATLAS_V65_1[secondaryId];
    texLoader.load(`${assetBaseUrl}/plates/${sec.plate}`, (tex) => {
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      uniforms.uSkyBridge.value = tex;
      uniforms.uBridgeMix.value = 1.0;
    });
    return sec;
  }

  function walkStep(deltaMeters = 1.0, yawDeltaRad = 0.0) {
    walkDistanceM = Math.max(0, Math.min(108, walkDistanceM + deltaMeters));
    if (camera) {
      camera.position.z = -walkDistanceM * 1.35;
      camera.rotation.y += yawDeltaRad;
    }
    return walkDistanceM;
  }

  function tick(dt = 0.016) {
    uniforms.uTime.value += dt;
    if (camera) domeMesh.position.copy(camera.position);
    ringGroup.children.forEach((r, idx) => {
      r.rotation.z += dt * (0.05 + idx * 0.025) * (idx % 2 === 0 ? 1 : -1);
    });
    const arr = pGeo.attributes.position.array;
    const entry = REALMS_69_ATLAS_V65_1[activeRealmId];
    const dir = entry && (entry.particles === "frost_aurora_snow" || entry.particles === "emerald_waterfall") ? -1 : 1;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      arr[i * 3 + 1] += dir * dt * (4.2 + (i % 5) * 0.8);
      if (arr[i * 3 + 1] > 68) arr[i * 3 + 1] = -1.0;
      if (arr[i * 3 + 1] < -1.0) arr[i * 3 + 1] = 68;
    }
    pGeo.attributes.position.needsUpdate = true;
  }

  selectRealm(activeRealmId);

  return {
    version: LAMBORGHINI_BOOK_WORLDS_VERSION,
    signature: PRODUCTION_SIGNATURE,
    identityBadge: IDENTITY_BADGE,
    totalRealms: UPGRADED_ISLAND_AND_BOOK_REALMS,
    totalCivilizationWorlds: TOTAL_CIVILIZATION_WORLDS,
    getActiveRealmId: () => activeRealmId,
    getBridgeRealmId: () => bridgeRealmId,
    getWalkDistanceM: () => walkDistanceM,
    rootGroup,
    selectRealm,
    setDualBridge,
    walkStep,
    tick,
    dispose() {
      scene.remove(rootGroup);
      domeGeo.dispose();
      domeMat.dispose();
      deckGeo.dispose();
      deckMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      if (pmremGen) pmremGen.dispose();
    }
  };
}
