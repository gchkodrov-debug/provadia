/**
 * PROVADIA v65.0.0 — Universal 4K Animated Video + Living Sky-Dome World Beautifier Drop-In
 * Replaces bare flat-shaded Three.js 3D cubicles across /, celestial-citadel-orbit-v53.mjs,
 * /w15_agents.html, /w21_blockchain_world.html, /my_home.html, W01-W29 (175 rooms), IA-01..30,
 * AM-01..06, v58/v62 Royal Castles & Vasilisa Realms (39), and CP-01..11 / W-AET-01 (156 Realms).
 *
 * Identity Law: Citizen Passport only (0 personal names).
 * Credits Law: "A PROVADIA Production."
 */

export const PRODUCTION_SIGNATURE = "A PROVADIA Production.";
export const IDENTITY_BADGE = "Citizen Passport";
export const SKYDOME_SCHEMA_VERSION = "65.0.0";

export const ALTITUDE_STOPS_METERS = Object.freeze([
  { meters: 0, label: "0m Waterfront Embarkation", preset: "IA-01" },
  { meters: 180, label: "180m Island Marble Promenade", preset: "W18" },
  { meters: 450, label: "450m Upper Orbit Conservatory", preset: "W07" },
  { meters: 4000, label: "4,000m Folded Multiverse Zenith", preset: "V53-LIFT-06" }
]);

export const REALM_4K_SKY_ATLAS_V65 = Object.freeze({
  "V53-LIFT-01": {
    "n": "Sky-Gondola Lift 01 \u2014 Waterfront Embarkation Plaza (0m -> 180m)",
    "f": "v53 Elevating Celestial Citadel (6 Sky-Gondola Lifts, 94 Orbital Units, 25 Mandala Portals)",
    "r": "/celestial-citadel-orbit-v53.mjs",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 180m"
  },
  "V53-LIFT-02": {
    "n": "Sky-Gondola Lift 02 \u2014 Lower Marble Island Promenade (180m -> 320m)",
    "f": "v53 Elevating Celestial Citadel (6 Sky-Gondola Lifts, 94 Orbital Units, 25 Mandala Portals)",
    "r": "/celestial-citadel-orbit-v53.mjs",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 320m"
  },
  "V53-LIFT-03": {
    "n": "Sky-Gondola Lift 03 \u2014 Upper Orbit Astrolabe Ring (320m -> 450m)",
    "f": "v53 Elevating Celestial Citadel (6 Sky-Gondola Lifts, 94 Orbital Units, 25 Mandala Portals)",
    "r": "/celestial-citadel-orbit-v53.mjs",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "320m -> 450m"
  },
  "V53-LIFT-04": {
    "n": "Sky-Gondola Lift 04 \u2014 Horizon Rift 25-Mandala Portal Gallery (450m -> 1,400m)",
    "f": "v53 Elevating Celestial Citadel (6 Sky-Gondola Lifts, 94 Orbital Units, 25 Mandala Portals)",
    "r": "/celestial-citadel-orbit-v53.mjs",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_three_portals.mp4",
    "a": "450m -> 1,400m"
  },
  "V53-LIFT-05": {
    "n": "Sky-Gondola Lift 05 \u2014 Chain 777111 94-Orbital-Unit Crown (1,400m -> 2,800m)",
    "f": "v53 Elevating Celestial Citadel (6 Sky-Gondola Lifts, 94 Orbital Units, 25 Mandala Portals)",
    "r": "/celestial-citadel-orbit-v53.mjs",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "1,400m -> 2,800m"
  },
  "V53-LIFT-06": {
    "n": "Sky-Gondola Lift 06 \u2014 Folded Doctor Strange Multiverse Zenith (2,800m -> 4,000m)",
    "f": "v53 Elevating Celestial Citadel (6 Sky-Gondola Lifts, 94 Orbital Units, 25 Mandala Portals)",
    "r": "/celestial-citadel-orbit-v53.mjs",
    "p": "v53_doctor_strange_skydome_4k.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "2,800m -> 4,000m"
  },
  "CITY-01": {
    "n": "01 ATLANTIS \u2014 Waterfront Primary Civilization Home",
    "f": "3 Live Playable Cities",
    "r": "/?city=atlantis",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "0m -> 180m"
  },
  "CITY-02": {
    "n": "02 AURELIA \u2014 Golden Capital of Commerce & Eye of Eternity",
    "f": "3 Live Playable Cities",
    "r": "/?city=aurelia",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w13_aurelia_golden_city_4k.mp4",
    "a": "180m -> 450m"
  },
  "CITY-03": {
    "n": "03 SOLNITSATA \u2014 5,600 BC Balkan Salt Tell & 4,600 BC Varna Gold Citadel",
    "f": "3 Live Playable Cities",
    "r": "/?city=solnitsata",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "mint_forge_flow_clean.mp4",
    "a": "0m -> 240m"
  },
  "CITY-04": {
    "n": "04 CELESTIA \u2014 Upper Cloud Cathedral Metropolis",
    "f": "7 Sovereign Cities",
    "r": "/worlds/cities/celestia",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "1,200m -> 4,000m"
  },
  "CITY-05": {
    "n": "05 ELYSIUM \u2014 Harmonic Marble Gardens & Waterfall Sanctuary",
    "f": "7 Sovereign Cities",
    "r": "/worlds/cities/elysium",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "250m -> 900m"
  },
  "CITY-06": {
    "n": "06 TITANIA \u2014 Brass Clockwork Foundry & Sky-Viaduct City",
    "f": "7 Sovereign Cities",
    "r": "/worlds/cities/titania",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "300m -> 1,100m"
  },
  "CITY-07": {
    "n": "07 CRYSTALLIS \u2014 Prismatic Emerald & Quartz Vault Spire City",
    "f": "7 Sovereign Cities",
    "r": "/worlds/cities/crystallis",
    "p": "emerald_crystal_dominion_base.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "120m -> 680m"
  },
  "CITY-08": {
    "n": "08 ABYSSIA \u2014 Bioluminescent Deep-Lagoon Pearl Dome City",
    "f": "7 Sovereign Cities",
    "r": "/worlds/cities/abyssia",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "-120m -> 40m"
  },
  "CITY-09": {
    "n": "09 COSMOS \u2014 Orbital Starlight Astrolabe Ring Capital",
    "f": "7 Sovereign Cities",
    "r": "/worlds/cities/cosmos",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "2,000m -> 4,000m"
  },
  "CITY-10": {
    "n": "10 THE SOVEREIGN CAPITAL \u2014 Imperial Crown & Folded Golden Zenith",
    "f": "7 Sovereign Cities",
    "r": "/worlds/cities/sovereign-capital",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "3,200m -> 4,000m"
  },
  "W01": {
    "n": "W01 \u2014 Eternal Archive & Grand Library",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w01",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_grand_library.mp4",
    "a": "180m -> 450m"
  },
  "W02": {
    "n": "W02 \u2014 31-Layer Living Mint Cathedral (WA03)",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w02_living_mint",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "mint_forge_flow_clean.mp4",
    "a": "180m -> 450m"
  },
  "W03": {
    "n": "W03 \u2014 Clockwork Celestial Observatory",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w03",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "180m -> 450m"
  },
  "W04": {
    "n": "W04 \u2014 Living Agora (PROVADIA NEXUS)",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w04",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 450m"
  },
  "W05": {
    "n": "W05 \u2014 Chamber of Possibilities (Knock)",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w05",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 450m"
  },
  "W06": {
    "n": "W06 \u2014 Software Factory & Cinema Watch-Parties",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w06",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "180m -> 450m"
  },
  "W07": {
    "n": "W07 \u2014 Grand Golden Symphony Orchestra & Harmonic Conservatory",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w07_harmonic_atlas",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "180m -> 450m"
  },
  "W08": {
    "n": "W08 \u2014 Antikythera Mechanical Time Machine",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w08",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "180m -> 450m"
  },
  "W09": {
    "n": "W09 \u2014 Chamber of Trust (Guardian Citadel)",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w09",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 450m"
  },
  "W10": {
    "n": "W10 \u2014 Sovereign Treasury & Varna Gold Reserve",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w10",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "mint_forge_flow_clean.mp4",
    "a": "180m -> 450m"
  },
  "W11": {
    "n": "W11 \u2014 Subterranean Crystal Vaults & Geode Sanctuary",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w11",
    "p": "emerald_crystal_dominion_base.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "180m -> 450m"
  },
  "W12": {
    "n": "W12 \u2014 Maritime Harbor & Golden Astrolabe Docks",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w12",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "180m -> 450m"
  },
  "W13": {
    "n": "W13 \u2014 Aurelia Social Media Universe & Eye of Eternity",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w13_aurelia",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w13_aurelia_golden_city_4k.mp4",
    "a": "180m -> 450m"
  },
  "W14": {
    "n": "W14 \u2014 The Living Heart Sanctuary",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w14",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "180m -> 450m"
  },
  "W15": {
    "n": "W15 \u2014 238 Embodied AI Agents Workforce & Chronicle Stele",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/w15_agents.html",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "180m -> 450m"
  },
  "W16": {
    "n": "W16 \u2014 Artisan Guildhall & Weta Craft Atelier",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w16",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "180m -> 450m"
  },
  "W17": {
    "n": "W17 \u2014 Diplomatic Envoy Rotunda & Treaty Hall",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w17",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 450m"
  },
  "W18": {
    "n": "W18 \u2014 Sovereign Estates, Royal Castles & Free Citizen Homes (WA13)",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/my_home.html",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 450m"
  },
  "W19": {
    "n": "W19 \u2014 Single-Level Affiliate Commerce Promenade",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w19",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "180m -> 450m"
  },
  "W20": {
    "n": "W20 \u2014 Sovereign Wallet & Non-Custodial DEX Rotunda",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w20",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "mint_forge_flow_clean.mp4",
    "a": "180m -> 450m"
  },
  "W21": {
    "n": "W21 \u2014 Chain 777111 Blockchain Nervous System",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/w21_blockchain_world.html",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "180m -> 450m"
  },
  "W22": {
    "n": "W22 \u2014 Chronicles Grand Amphitheater & Screening Palace",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w22",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 450m"
  },
  "W23": {
    "n": "W23 \u2014 wellness & Harmonic Resonance Baths",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w23",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "180m -> 450m"
  },
  "W24": {
    "n": "W24 \u2014 OneJobKits Sister House Pavilion",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w24",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "180m -> 450m"
  },
  "W25": {
    "n": "W25 \u2014 Idea Foundry (70/30 Creator Forge)",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w25",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "mint_forge_flow_clean.mp4",
    "a": "180m -> 450m"
  },
  "W26": {
    "n": "W26 \u2014 Ownership-Only Property Authority (Sera Vane)",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w26",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "180m -> 450m"
  },
  "W27": {
    "n": "W27 \u2014 Crystal Dominion & Emerald Spire Sanctuary",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w27",
    "p": "emerald_crystal_dominion_base.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "180m -> 450m"
  },
  "W28": {
    "n": "W28 \u2014 Astral Navigation Bridge & Sky-Harbor",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w28",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "180m -> 450m"
  },
  "W29": {
    "n": "W29 \u2014 The Sovereign Shield Zenith Citadel",
    "f": "29 Canonical Walk-In Worlds (175 Walk-In Rooms)",
    "r": "/worlds/w29",
    "p": "v53_doctor_strange_skydome_4k.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "180m -> 450m"
  },
  "WA30": {
    "n": "WA30 \u2014 Sovereign Judicial & Civic Accord Basilica",
    "f": "37 Wonders Extended Institutions (WA30-WA37)",
    "r": "/wonders/wa30",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "450m -> 2,400m"
  },
  "WA31": {
    "n": "WA31 \u2014 Eternal Builders Monumental Colonnade",
    "f": "37 Wonders Extended Institutions (WA30-WA37)",
    "r": "/wonders/wa31",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "450m -> 2,400m"
  },
  "WA32": {
    "n": "WA32 \u2014 Infinite Academy & Scholar Amphitheater",
    "f": "37 Wonders Extended Institutions (WA30-WA37)",
    "r": "/wonders/wa32",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_grand_library.mp4",
    "a": "450m -> 2,400m"
  },
  "WA33": {
    "n": "WA33 \u2014 Eternal Spellforge (Open-Source Code Cathedral)",
    "f": "37 Wonders Extended Institutions (WA30-WA37)",
    "r": "/wonders/wa33",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "450m -> 2,400m"
  },
  "WA34": {
    "n": "WA34 \u2014 Vault of Eternity (8-Chamber Knowledge Rotunda)",
    "f": "37 Wonders Extended Institutions (WA30-WA37)",
    "r": "/wonders/wa34",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_grand_library.mp4",
    "a": "450m -> 2,400m"
  },
  "WA35": {
    "n": "WA35 \u2014 Prismatic Crystal Dominion Tower",
    "f": "37 Wonders Extended Institutions (WA30-WA37)",
    "r": "/wonders/wa35",
    "p": "emerald_crystal_dominion_base.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "450m -> 2,400m"
  },
  "WA36": {
    "n": "WA36 \u2014 Celestial Orchard Sky-Garden",
    "f": "37 Wonders Extended Institutions (WA30-WA37)",
    "r": "/wonders/wa36",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "450m -> 2,400m"
  },
  "WA37-SHIELD": {
    "n": "37th Wonder \u2014 The Sovereign Shield Overworld Canopy",
    "f": "37 Wonders Extended Institutions (WA30-WA37)",
    "r": "/wonders/wa37-shield",
    "p": "v53_doctor_strange_skydome_4k.jpg",
    "v": "flow_three_portals.mp4",
    "a": "450m -> 2,400m"
  },
  "IA-01": {
    "n": "IA-01 \u2014 Solnitsata Dawn Lagoon",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-01",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-02": {
    "n": "IA-02 \u2014 Varna Gold Causeway",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-02",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-03": {
    "n": "IA-03 \u2014 Whispering Halite Shoals",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-03",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-04": {
    "n": "IA-04 \u2014 Swallow's Reed Estuary",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-04",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-05": {
    "n": "IA-05 \u2014 Amber Lantern Atoll",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-05",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-06": {
    "n": "IA-06 \u2014 Porcelain Gear Reef",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-06",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-07": {
    "n": "IA-07 \u2014 Mother-of-Pearl Sounding Cay",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-07",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-08": {
    "n": "IA-08 \u2014 Ochre Kiln Peninsula",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-08",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-09": {
    "n": "IA-09 \u2014 Star-Brine Mirror Lagoon",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-09",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-10": {
    "n": "IA-10 \u2014 Red-Thread Harbor",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-10",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-11": {
    "n": "IA-11 \u2014 Sapphire Astrolabe Key",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-11",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-12": {
    "n": "IA-12 \u2014 Carved Limestone Arch",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-12",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-13": {
    "n": "IA-13 \u2014 Golden Viaduct Sanctuary",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-13",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-14": {
    "n": "IA-14 \u2014 Turquoise Cascade Atoll",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-14",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-15": {
    "n": "IA-15 \u2014 Cymatic Coral Amphitheater",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-15",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-16": {
    "n": "IA-16 \u2014 Sunlit Salt-Crystal Terrace",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-16",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-17": {
    "n": "IA-17 \u2014 Orichalcum Lighthouse Isle",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-17",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-18": {
    "n": "IA-18 \u2014 Mist-Veiled Waterfall Spire",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-18",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-19": {
    "n": "IA-19 \u2014 Harmonic Bell Harbor",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-19",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-20": {
    "n": "IA-20 \u2014 Twilight Aurora Cay",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-20",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-21": {
    "n": "IA-21 \u2014 Emerald Crystal City (v41 Flagship)",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-21",
    "p": "emerald_crystal_dominion_base.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "0m -> 450m"
  },
  "IA-22": {
    "n": "IA-22 \u2014 Coral Kingdom Palace",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-22",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-23": {
    "n": "IA-23 \u2014 Frostheim Glacial Citadel",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-23",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-24": {
    "n": "IA-24 \u2014 Cloudspire Floating Keep",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-24",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-25": {
    "n": "IA-25 \u2014 Arabian Moon Oasis Citadel",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-25",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-26": {
    "n": "IA-26 \u2014 Sovereign Pearl Harbor",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-26",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-27": {
    "n": "IA-27 \u2014 Starlight Navigators Atoll",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-27",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-28": {
    "n": "IA-28 \u2014 Golden Gondola Quay",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-28",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-29": {
    "n": "IA-29 \u2014 Celestial Causeway Isle",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-29",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "IA-30": {
    "n": "IA-30 \u2014 Zenith Horizon Sanctuary",
    "f": "30 Imperial Archipelago Sky-Islands (IA-01..IA-30)",
    "r": "/archipelago/ia-30",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 450m"
  },
  "AM-01": {
    "n": "AM-01 \u2014 Antikythera Prime Gear Island",
    "f": "6 Ancient Machine-Islands & Grand Golden Symphony Orchestra (AM-01..06)",
    "r": "/machine-islands/am-01",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "180m -> 650m"
  },
  "AM-02": {
    "n": "AM-02 \u2014 Zhang Heng Golden Seismoscope Sanctuary",
    "f": "6 Ancient Machine-Islands & Grand Golden Symphony Orchestra (AM-01..06)",
    "r": "/machine-islands/am-02",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "180m -> 650m"
  },
  "AM-03": {
    "n": "AM-03 \u2014 Talos Bronze Guardian Causeway",
    "f": "6 Ancient Machine-Islands & Grand Golden Symphony Orchestra (AM-01..06)",
    "r": "/machine-islands/am-03",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "mint_forge_flow_clean.mp4",
    "a": "180m -> 650m"
  },
  "AM-04": {
    "n": "AM-04 \u2014 Orichalcum Resonance Astrolabe Isle",
    "f": "6 Ancient Machine-Islands & Grand Golden Symphony Orchestra (AM-01..06)",
    "r": "/machine-islands/am-04",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "180m -> 650m"
  },
  "AM-05": {
    "n": "AM-05 \u2014 Celestial Armillary Clockwork Observatory",
    "f": "6 Ancient Machine-Islands & Grand Golden Symphony Orchestra (AM-01..06)",
    "r": "/machine-islands/am-05",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "180m -> 650m"
  },
  "AM-06": {
    "n": "AM-06 / W07 \u2014 Grand Golden Symphony Orchestra & Pipe-Organ Conservatory",
    "f": "6 Ancient Machine-Islands & Grand Golden Symphony Orchestra (AM-01..06)",
    "r": "/machine-islands/am-06",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "180m -> 650m"
  },
  "EXP-01": {
    "n": "EXP-01 \u2014 Royal Waterfall Citadel Prime",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-01",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-02": {
    "n": "EXP-02 \u2014 Golden Viaduct Cliff Palace",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-02",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-03": {
    "n": "EXP-03 \u2014 Emerald Canyon Keep",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-03",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-04": {
    "n": "EXP-04 \u2014 Cloud-Giant Sky Citadel",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-04",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-05": {
    "n": "EXP-05 \u2014 Sunstone Harbour Fortress",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-05",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-06": {
    "n": "EXP-06 \u2014 Starlight Observatory Castle",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-06",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-07": {
    "n": "EXP-07 \u2014 Crystal Fjord Bastion",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-07",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-08": {
    "n": "EXP-08 \u2014 Ivory Colonnade Acropolis",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-08",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-09": {
    "n": "EXP-09 \u2014 Sapphire Cascade Sanctuary",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-09",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "EXP-10": {
    "n": "EXP-10 \u2014 Zenith Crown Fortress",
    "f": "v58/v62 Royal Castles & Adventure Citadels (39 Realms)",
    "r": "/realms/exp-10",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "220m -> 1,200m"
  },
  "SLAV-01": {
    "n": "SLAV-01 \u2014 Vasilisa Radiant Golden Palace",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-01",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-02": {
    "n": "SLAV-02 \u2014 Firebird Amber Conservatory",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-02",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-03": {
    "n": "SLAV-03 \u2014 Kitezh Mirror-Lake Cathedral",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-03",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-04": {
    "n": "SLAV-04 \u2014 Finist Falcon Sky-Keep",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-04",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-05": {
    "n": "SLAV-05 \u2014 Crystal Mountain Tsardom",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-05",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-06": {
    "n": "SLAV-06 \u2014 Silver Birch Starlight Citadel",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-06",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-07": {
    "n": "SLAV-07 \u2014 Balkan Dawn Rose Pavilion",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-07",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-08": {
    "n": "SLAV-08 \u2014 Golden Spindle Clockwork Tower",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-08",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-09": {
    "n": "SLAV-09 \u2014 Sun-Chariot Marble Bridge",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-09",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-10": {
    "n": "SLAV-10 \u2014 Swan-Lake Turquoise Rotunda",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-10",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-11": {
    "n": "SLAV-11 \u2014 Emerald Malachite Hall",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-11",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-12": {
    "n": "SLAV-12 \u2014 Star-Veil Astronomer Palace",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-12",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-13": {
    "n": "SLAV-13 \u2014 Pearl River Tsarevna Haven",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-13",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-14": {
    "n": "SLAV-14 \u2014 Phoenix Feather Conservatory",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-14",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-15": {
    "n": "SLAV-15 \u2014 beloved Hearth Golden Manor",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-15",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "SLAV-16": {
    "n": "SLAV-16 \u2014 Crown of Dawn Basilica",
    "f": "v58/v62 Vasilisa Fairy-Tale Palaces (39 Realms)",
    "r": "/realms/slav-16",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "180m -> 800m"
  },
  "HIST-01": {
    "n": "HIST-01 \u2014 Ancient Serdica Imperial Rotunda & Thermal Colonnade",
    "f": "v58/v62 Bulgarian Serdica / Heraclea Sintica & Living Ancient History (39 Realms)",
    "r": "/realms/hist-01",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "120m -> 750m"
  },
  "HIST-02": {
    "n": "HIST-02 \u2014 Heraclea Sintica Marble Forum & Acropolis",
    "f": "v58/v62 Bulgarian Serdica / Heraclea Sintica & Living Ancient History (39 Realms)",
    "r": "/realms/hist-02",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "120m -> 750m"
  },
  "HIST-03": {
    "n": "HIST-03 \u2014 Varna Chalcolithic 4,600 BC Gold Sanctuary",
    "f": "v58/v62 Bulgarian Serdica / Heraclea Sintica & Living Ancient History (39 Realms)",
    "r": "/realms/hist-03",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "120m -> 750m"
  },
  "HIST-04": {
    "n": "HIST-04 \u2014 Provadia-Solnitsata Sacred Salt Citadel",
    "f": "v58/v62 Bulgarian Serdica / Heraclea Sintica & Living Ancient History (39 Realms)",
    "r": "/realms/hist-04",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "120m -> 750m"
  },
  "HIST-05": {
    "n": "HIST-05 \u2014 Tsarevets Royal Hilltop Fortress",
    "f": "v58/v62 Bulgarian Serdica / Heraclea Sintica & Living Ancient History (39 Realms)",
    "r": "/realms/hist-05",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "120m -> 750m"
  },
  "HIST-06": {
    "n": "HIST-06 \u2014 Pliska Great Golden Basilica",
    "f": "v58/v62 Bulgarian Serdica / Heraclea Sintica & Living Ancient History (39 Realms)",
    "r": "/realms/hist-06",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "120m -> 750m"
  },
  "HIST-07": {
    "n": "HIST-07 \u2014 Shaolin Mountain Mist Courtyard",
    "f": "v58/v62 Bulgarian Serdica / Heraclea Sintica & Living Ancient History (39 Realms)",
    "r": "/realms/hist-07",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "120m -> 750m"
  },
  "HIST-08": {
    "n": "HIST-08 \u2014 Carpathian Cliffside Stone Keep",
    "f": "v58/v62 Bulgarian Serdica / Heraclea Sintica & Living Ancient History (39 Realms)",
    "r": "/realms/hist-08",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "120m -> 750m"
  },
  "FANT-01": {
    "n": "FANT-01 \u2014 Fellowship Golden Ring Sanctuary",
    "f": "v58/v62 High-Fantasy & Ring Citadels (39 Realms)",
    "r": "/realms/fant-01",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "450m -> 2,200m"
  },
  "FANT-02": {
    "n": "FANT-02 \u2014 Dragon-Peak Cloud Observatory",
    "f": "v58/v62 High-Fantasy & Ring Citadels (39 Realms)",
    "r": "/realms/fant-02",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "450m -> 2,200m"
  },
  "FANT-03": {
    "n": "FANT-03 \u2014 Moonlit Obsidian Gothic Spire",
    "f": "v58/v62 High-Fantasy & Ring Citadels (39 Realms)",
    "r": "/realms/fant-03",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "450m -> 2,200m"
  },
  "FANT-04": {
    "n": "FANT-04 \u2014 Silver Pine Aurora Keep",
    "f": "v58/v62 High-Fantasy & Ring Citadels (39 Realms)",
    "r": "/realms/fant-04",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "450m -> 2,200m"
  },
  "FANT-05": {
    "n": "FANT-05 \u2014 Sovereign Dawn Bastion",
    "f": "v58/v62 High-Fantasy & Ring Citadels (39 Realms)",
    "r": "/realms/fant-05",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "450m -> 2,200m"
  },
  "CP-01": {
    "n": "CP-01 \u2014 Kryptara Crystalline Sovereign Planet",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-01",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-02": {
    "n": "CP-02 \u2014 Terraformed Golden Mars Citadel",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-02",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-03": {
    "n": "CP-03 \u2014 Europa Sub-Glacial Bioluminescent Ocean Dome",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-03",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-04": {
    "n": "CP-04 \u2014 Titan Amber Methane-Sea Sky-Harbor",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-04",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-05": {
    "n": "CP-05 \u2014 Kepler-452b Emerald Archipelago World",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-05",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-06": {
    "n": "CP-06 \u2014 Vega Harmonic Ring-World",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-06",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-07": {
    "n": "CP-07 \u2014 Sirius Binary Starlight Observatory",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-07",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-08": {
    "n": "CP-08 \u2014 Pleiades Sapphire Nebula Station",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-08",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-09": {
    "n": "CP-09 \u2014 Orion Astrolabe Dyson Promenade",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-09",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-10": {
    "n": "CP-10 \u2014 Walk-In 6-Lens Live Deep Space Telescope Observatory ($0 Citizen Access)",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-10",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "CP-11": {
    "n": "CP-11 \u2014 Heliopause Sovereign Beacon",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/cp-11",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "W-AET-01": {
    "n": "W-AET-01 \u2014 Blue-Hologram Aeternum Sovereign Command Dome",
    "f": "CP-01..11 Celestial Planets, CP-10 Space Telescope & W-AET-01 Aeternum Dome",
    "r": "/cosmos/w-aet-01",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "4,000m -> Deep Orbit"
  },
  "SR-01": {
    "n": "WA03 Stage-5 Resonance Strike Cathedral Chamber",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-01",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "mint_forge_flow_clean.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-02": {
    "n": "W13 Eye of Eternity 7-Card Hologram Podium (cx=2107, y=852)",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-02",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "w13_aurelia_golden_city_4k.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-03": {
    "n": "W07 6-Leaf Bronze Observatory & Inverted Ocean Sky Hall",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-03",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-04": {
    "n": "W15 Chronicle Stele (-11.8, 2.4, 24.4) 238-Agent Shift Plaza",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-04",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-05": {
    "n": "WA13 Citizen Home #1 \u2014 Atlantis Lagoon Villa",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-05",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-06": {
    "n": "WA13 Citizen Home #2 \u2014 Royal Cliff Waterfall Sanctuary",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-06",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-07": {
    "n": "FC-021 4-Companion Sky-HUD Promenade",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-07",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_civilization_cylinder.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-08": {
    "n": "Ivo v44 Hexagonal Salt-Stepping-Stone Causeway",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-08",
    "p": "WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-09": {
    "n": "Movie #1 & Movie #2 Grand Premiere Screening Rotunda",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-09",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_three_portals.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-10": {
    "n": "Horizon Rift 1,024-Video Shared-Decoder Portal Nexus",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-10",
    "p": "v53_doctor_strange_skydome_4k.jpg",
    "v": "flow_three_portals.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-11": {
    "n": "Product #501-X Sovereign Codex Walk-In Command Hall",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-11",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "w03_clockwork_observatory.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-12": {
    "n": "HA-E01 Station-14 Waterfall Cymatic Mastering Stage",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-12",
    "p": "WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg",
    "v": "flow_antikythera_golden.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-13": {
    "n": "Solnitsata 4,600 BC Golden Scepter Treasury",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-13",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "mint_forge_flow_clean.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-14": {
    "n": "Heraclea Sintica Sunset Colonnade Overlook",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-14",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_grand_library.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-15": {
    "n": "Serdica Sacred Thermal Dome & Marble Atrium",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-15",
    "p": "WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg",
    "v": "flow_three_portals.mp4",
    "a": "0m -> 4,000m"
  },
  "SR-16": {
    "n": "Chain 777111 22-Contract Validator Citadel",
    "f": "Monumental Walk-In Flagship Showrooms & Sub-Realms",
    "r": "/showrooms/sr-16",
    "p": "WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg",
    "v": "flow_emerald_crystal_shamir.mp4",
    "a": "0m -> 4,000m"
  }
});

const SKYDOME_VERTEX_GLSL = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldDir;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKYDOME_FRAGMENT_GLSL = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vWorldDir;

  uniform sampler2D uSkyPlateLower;
  uniform sampler2D uSkyPlateZenith;
  uniform sampler2D uVaultVideoTex;
  uniform float uHasVideo;
  uniform float uAltitudeNorm;   // 0.0 (0m) -> 1.0 (4,000m)
  uniform float uTime;
  uniform float uGodRayIntensity;
  uniform float uWaterfallShimmer;

  void main() {
    vec2 uv = vec2(fract(vUv.x + uTime * 0.0035), clamp(vUv.y, 0.001, 0.999));
    vec4 lowCol = texture2D(uSkyPlateLower, uv);
    vec4 zenCol = texture2D(uSkyPlateZenith, uv);
    vec3 col = mix(lowCol.rgb, zenCol.rgb, smoothstep(0.0, 1.0, uAltitudeNorm));

    // Blend live shared-decoder 4K Vault Video across the Horizon Rift band
    if (uHasVideo > 0.5) {
      float riftBand = exp(-pow((uv.y - 0.52) * 4.4, 2.0));
      vec2 vUvMap = vec2(fract(uv.x * 2.0 - uTime * 0.008), clamp((uv.y - 0.28) * 1.9, 0.0, 1.0));
      vec3 vidCol = texture2D(uVaultVideoTex, vUvMap).rgb;
      col = mix(col, 1.0 - (1.0 - col) * (1.0 - vidCol * 0.85), riftBand * 0.52);
    }

    // Layer 2A: Animated volumetric 24k-gold god-rays
    float rayWave = sin(uv.x * 28.0 - uv.y * 9.0 + uTime * 0.55) * 0.5 + 0.5;
    float rays = pow(rayWave, 4.0) * smoothstep(0.15, 0.92, uv.y) * uGodRayIntensity;
    col += vec3(1.0, 0.84, 0.48) * rays * 0.22;

    // Layer 2B: Turquoise waterfall & cymatic horizon shimmer
    float cascade = sin(uv.x * 90.0) * sin(uv.y * 65.0 + uTime * 4.2);
    float waterMask = smoothstep(0.52, 0.18, uv.y) * uWaterfallShimmer;
    col += vec3(0.22, 0.86, 0.92) * max(0.0, cascade) * waterMask * 0.12;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function installProvadia4KWorldSkydome(THREE, renderer, scene, camera, options = {}) {
  const assetBaseUrl = (options.assetBaseUrl || "/assets/worlds_4k_v65").replace(/\/$/, "");
  const initialRealmId = options.realmId && REALM_4K_SKY_ATLAS_V65[options.realmId] ? options.realmId : "V53-LIFT-06";
  let currentAltitudeM = typeof options.altitudeMeters === "number" ? options.altitudeMeters : 450;

  const texLoader = new THREE.TextureLoader();
  const pmremGenerator = renderer ? new THREE.PMREMGenerator(renderer) : null;
  if (pmremGenerator) pmremGenerator.compileEquirectangularShader();

  // Shared single HTML5 Video decoder (respects v53 1-shared-decoder law)
  const sharedVideo = document.createElement("video");
  sharedVideo.crossOrigin = "anonymous";
  sharedVideo.loop = true;
  sharedVideo.muted = true;
  sharedVideo.playsInline = true;
  const videoTexture = new THREE.VideoTexture(sharedVideo);
  videoTexture.colorSpace = THREE.SRGBColorSpace || undefined;

  const uniforms = {
    uSkyPlateLower: { value: new THREE.Texture() },
    uSkyPlateZenith: { value: new THREE.Texture() },
    uVaultVideoTex: { value: videoTexture },
    uHasVideo: { value: 0.0 },
    uAltitudeNorm: { value: Math.min(1, Math.max(0, currentAltitudeM / 4000)) },
    uTime: { value: 0.0 },
    uGodRayIntensity: { value: 1.0 },
    uWaterfallShimmer: { value: 0.85 }
  };

  // Layer 1: Giant 4K Inverted Sky-Dome Sphere replacing bare 3D cubicle walls
  const domeGeo = new THREE.SphereGeometry(options.radius || 3800, 64, 40);
  const domeMat = new THREE.ShaderMaterial({
    vertexShader: SKYDOME_VERTEX_GLSL,
    fragmentShader: SKYDOME_FRAGMENT_GLSL,
    uniforms,
    side: THREE.BackSide,
    depthWrite: false
  });
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.name = "PROVADIA_V65_4K_ANIMATED_SKYDOME";
  domeMesh.renderOrder = -1000;
  scene.add(domeMesh);

  // Layer 2: Rotating 24k-Gold Astrolabe Sky-Rings overhead
  const ringGroup = new THREE.Group();
  ringGroup.name = "PROVADIA_V65_24K_ASTROLABE_RINGS";
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c562,
    metalness: 0.92,
    roughness: 0.18,
    emissive: 0x4a3208,
    emissiveIntensity: 0.45
  });
  [420, 560, 710].forEach((radius, idx) => {
    const torus = new THREE.Mesh(new THREE.TorusGeometry(radius, 2.2 - idx * 0.35, 16, 128), goldMat);
    torus.rotation.x = Math.PI * 0.44 + idx * 0.19;
    torus.rotation.y = idx * 0.35;
    ringGroup.add(torus);
  });
  ringGroup.position.y = 260;
  scene.add(ringGroup);

  // Automatically retire/hide legacy flat-shaded cubicle wrapper walls if tagged
  let cubiclesRetired = 0;
  scene.traverse((obj) => {
    if (obj.isMesh && obj !== domeMesh) {
      const nm = (obj.name || "").toLowerCase();
      if (nm.includes("cubicle") || nm.includes("room_box_wall") || nm.includes("placeholder_skybox")) {
        obj.visible = false;
        cubiclesRetired++;
      }
    }
  });

  function applyPbrEnvironment(tex) {
    tex.mapping = THREE.EquirectangularReflectionMapping;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    if (pmremGenerator) {
      const envRT = pmremGenerator.fromEquirectangular(tex);
      scene.environment = envRT.texture;
    }
  }

  function switchRealmBackdrop(realmId) {
    const entry = REALM_4K_SKY_ATLAS_V65[realmId] || REALM_4K_SKY_ATLAS_V65["V53-LIFT-06"];
    const plateUrl = `${assetBaseUrl}/plates/${entry.p}`;
    const zenithUrl = `${assetBaseUrl}/plates/WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg`;

    texLoader.load(plateUrl, (tex) => {
      uniforms.uSkyPlateLower.value = tex;
      applyPbrEnvironment(tex);
    });
    texLoader.load(zenithUrl, (zTex) => {
      uniforms.uSkyPlateZenith.value = zTex;
    });

    if (entry.v && options.enableVideo !== false) {
      sharedVideo.src = `${assetBaseUrl}/videos/${entry.v}`;
      sharedVideo.play().then(() => {
        uniforms.uHasVideo.value = 1.0;
      }).catch(() => {
        uniforms.uHasVideo.value = 0.0;
      });
    }
    return entry;
  }

  function setSkyGondolaAltitude(altitudeMeters) {
    currentAltitudeM = Math.max(0, Math.min(4000, Number(altitudeMeters) || 0));
    uniforms.uAltitudeNorm.value = Math.pow(currentAltitudeM / 4000, 0.78);
    ringGroup.position.y = 260 - uniforms.uAltitudeNorm.value * 95;
    return currentAltitudeM;
  }

  function tick(deltaSeconds = 0.016) {
    uniforms.uTime.value += deltaSeconds;
    if (camera) {
      domeMesh.position.copy(camera.position);
    }
    ringGroup.children.forEach((ring, i) => {
      ring.rotation.z += deltaSeconds * (0.045 + i * 0.022) * (i % 2 === 0 ? 1 : -1);
    });
  }

  switchRealmBackdrop(initialRealmId);
  setSkyGondolaAltitude(currentAltitudeM);

  return {
    version: SKYDOME_SCHEMA_VERSION,
    signature: PRODUCTION_SIGNATURE,
    identityMode: IDENTITY_BADGE,
    cubiclesRetired,
    domeMesh,
    ringGroup,
    sharedVideo,
    switchRealmBackdrop,
    setSkyGondolaAltitude,
    tick,
    dispose() {
      sharedVideo.pause();
      domeGeo.dispose();
      domeMat.dispose();
      if (pmremGenerator) pmremGenerator.dispose();
    }
  };
}
