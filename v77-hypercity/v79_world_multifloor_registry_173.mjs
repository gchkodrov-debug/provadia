// /v77-hypercity/v79_world_multifloor_registry_173.mjs
// PROVADIA v79.0.0-LIVE — Complete 13-District, 206 Multi-Floor Realms Procedural Registry (1,041 Walkable Floors B2..F5)
// Enforces Section 12 Front-of-House Spawn Exclusion Offset (D01_METROPOLIS at {x: 0, y: 0, z: -240}),
// Section 16 Macro-District 13 BLOCKCHAIN WALL STREET ({x: 260, y: 0, z: -240}),
// Section 22 LIVE Open Purchasing (checkoutMode: 'LIVE', signAllowed: true),
// and Section 32.1 Recovered Landmarks (#137 Aeternum, WF-01 WonderForge, AM-01..07, CP-01..11, Museum F3 7-Stage Horology).
// A PROVADIA Production. | Citizen Passport | 100% Free & Unlocked World Entry & 495 Softwares ($0.00)

export const V79_MACRO_DISTRICTS_12 = [
  {
    districtId: 'D01_METROPOLIS',
    stationIndex: 0,
    stationName: '01. Fifth-Element Grand Boulevard & 29-World Citadel',
    worldCenter: { x: 0, y: 0, z: -240 }, // Section 12 Mandatory Offset cleanly beyond Grand Archway!
    skydomePlate: 'WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg',
    vaultVideo: 'flow_civilization_cylinder.mp4',
    floors: [
      { id: 'B1', y: -12.0, label: 'B1 (-12m) Shamir Crystal Vaults, 47-Brick Golden Wall & Mint Forges', props: ['shamir_vault', 'golden_wall_47_bricks', 'mint_press', 'hyperloop_tube'] },
      { id: 'F1', y: 0.0,   label: 'F1 (0m) Sunlit Calacatta Boulevard & Auto-Opening Storefronts', props: ['auto_doors_95deg', 'chronicle_stele', 'sidewalk_cyborgs'] },
      { id: 'F2', y: 10.0,  label: 'F2 (+10m) Central Maglev Terminal & Dual-Brain 495-Software Hologram', props: ['maglev_platform', 'dual_brain_495_hologram', 'skybridge_hub'] },
      { id: 'F3', y: 20.0,  label: 'F3 (+20m) W01 Library, W06 EVOLUTION Factory & W15 238-Agent Ops', props: ['evolution_stage5_forge', 'aurelia_7card_podium', 'chain777111_desk'] },
      { id: 'F4', y: 32.0,  label: 'F4 (+32m / Level-180) WA13 Free Homes & WA26 Crown Sky-Penthouse', props: ['penthouse_living', 'folded_crystal_portal_547', 'sera_vane_envoy'] },
      { id: 'F5', y: 44.0,  label: 'F5 (+44m) Rooftop eVTOL Sky-Car Pad, v53 Gondola & Sovereign Shield Rotunda', props: ['evtol_skypad', 'v53_orbital_gondola', 'sovereign_shield_6chamber'] }
    ]
  },
  {
    districtId: 'D02_SHAOLIN_GREAT_WALL',
    stationIndex: 1,
    stationName: '02. Mount Song Shaolin 5-Story Pagoda & 8,851.8 km Great Wall',
    worldCenter: { x: 480, y: 0, z: -260 },
    skydomePlate: 'WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg',
    vaultVideo: 'flow_grand_library.mp4',
    sacredAdFreeInterior: true,
    floors: [
      { id: 'F1', y: 0.0,  label: 'F1 (0m) Red Shanmen Gate, 1,500-Yr Ginkgo & Thousand-Buddha Hall', props: ['stone_lions', 'ginkgo_25m', 'stamping_48_depressions'] },
      { id: 'F2', y: 8.5,  label: 'F2 (+8.5m) 36-Chamber Wooden Dummy & Plum-Blossom Pole Deck', props: ['wooden_dummies_18', 'plum_blossom_poles', 'maglev_mountain_exit'] },
      { id: 'F3', y: 17.0, label: 'F3 (+17m) Zen Sutra Scroll Library & 240-Stupa Pagoda Overlook', props: ['living_book_mov3933', 'calligraphy_table', 'talim_veranda'] },
      { id: 'F4', y: 25.5, label: 'F4 (+25.5m) 4-Ton Bronze Bell & 108 Hz Cymatic Drum Belfry', props: ['bronze_cymatic_bell_108hz', 'ceremonial_drum'] },
      { id: 'F5', y: 34.0, label: 'F5 (+34m) Cloud-Peak Pavilion & GW-01 Great Wall Battlement Bridge', props: ['great_wall_battlement', 'dynasty_240frame_dial', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D03_WORLD_MUSEUMS',
    stationIndex: 2,
    stationName: '03. Grand World Museum Rotunda & Varna 4,600 BC First-Gold Vault',
    worldCenter: { x: 840, y: 0, z: 0 },
    skydomePlate: 'WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg',
    vaultVideo: 'flow_grand_library.mp4',
    floors: [
      { id: 'B1', y: -10.0, label: 'B1 (-10m) Varna 4,600 BC Oldest-Worked-Gold Grave-43 Treasury', props: ['varna_golden_scepter', 'bull_gold_plaques', 'sha256_provenance_scanner'] },
      { id: 'F1', y: 0.0,   label: 'F1 (0m) Carrara Marble Rotunda, Megafauna & CC0 Classical Colossi', props: ['mammoth_skeleton_cc0', 'armor_man_horse_cc0', 'amenhotep_colossus'] },
      { id: 'F2', y: 10.0,  label: 'F2 (+10m) 436+ CC0 Fine-Art Sculpture Mezzanine & Maglev Bridge', props: ['cma_436_sculptures', 'strata_of_proof_634', 'maglev_platform'] },
      { id: 'F3', y: 20.0,  label: 'F3 (+20m) 7-Stage Separating Antikythera & Zhang Heng Horology Wing', props: ['antikythera_223_gear_7stage', 'zhang_heng_seismoscope', 'forge3d_scanner'] },
      { id: 'F4', y: 30.0,  label: 'F4 (+30m) Smithsonian CC0 Apollo Hangar & Sculpture Sky-Terrace', props: ['apollo11_capsule_cc0', 'marble_sky_garden'] },
      { id: 'F5', y: 38.0,  label: 'F5 (+38m) Museum Oculus Crown & eVTOL Sky-Car Pad', props: ['glass_oculus_walkway', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D04_SYMPHONY_CINEMA_THEATER',
    stationIndex: 3,
    stationName: '04. W07 Golden Symphony Conservatory, Opera & 4K Cinema Theater',
    worldCenter: { x: 840, y: 0, z: 420 },
    skydomePlate: 'WORLD_PLATE_01_GRAND_GOLDEN_ORCHESTRA_CONSERVATORY.jpg',
    vaultVideo: 'flow_antikythera_golden.mp4',
    floors: [
      { id: 'B1', y: -8.0, label: 'B1 (-8m) Backstage Green Room & Working Hydraulic Stage Lift', props: ['hydraulic_stage_elevator', 'orchestra_pit'] },
      { id: 'F1', y: 0.0,  label: 'F1 (0m) 1,200-Seat Velvet Auditorium, 4K Chronicles & 80 Diamond Commercials', props: ['pipe_organ_arches', 'chronicles_4k_screen', 'diamond_commercials_80', 'hrtf_spatial_stage'] },
      { id: 'F2', y: 9.5,  label: 'F2 (+9.5m) Royal Horseshoe Opera Boxes & Maglev Chandelier Foyer', props: ['royal_balcony_boxes', 'cymatic_ribbons', 'maglev_platform'] },
      { id: 'F3', y: 19.0, label: 'F3 (+19m) HA-E01 v12.0 17-Station Acoustic Mastering & Watch-Party Suites', props: ['hae01_17station_console', 'private_screening_suites'] },
      { id: 'F4', y: 28.5, label: 'F4 (+28.5m) Rooftop Plovdiv White-Marble Roman Starlight Amphitheater', props: ['plovdiv_marble_scaenae', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D05_PLANETARIUM_TELESCOPE_CP10',
    stationIndex: 4,
    stationName: '05. CP-10 Multi-Floor Planetarium, 6-Lens Space Telescope & #137 Aeternum Dome',
    worldCenter: { x: 420, y: 0, z: 680 },
    skydomePlate: 'WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg',
    vaultVideo: 'w03_clockwork_observatory.mp4',
    floors: [
      { id: 'F1', y: 0.0,  label: 'F1 (0m) Bennu LiDAR Meteorite Hall & #137 Aeternum 4-Ring Sapphire Rotunda', props: ['bennu_5cm_lidar', 'aeternum_137_4ring_sapphire'] },
      { id: 'F2', y: 12.0, label: 'F2 (+12m) Live DSCOVR Earth, NOAA Aurora & 1420.4058 MHz SETI Deck', props: ['dscovr_earth_globe', 'noaa_aurora_sync', 'seti_1420mhz_waterfall', 'maglev_platform'] },
      { id: 'F3', y: 24.0, label: 'F3 (+24m) 28m 360-Deg MIT Planetarium Dome & 36-Screen Satellite Showroom', props: ['wwt_hips_1pb_dome', 'eye_of_eternity_36_screens', 'exoplanet_habitable_filter'] },
      { id: 'F4', y: 38.0, label: 'F4 (+38m) Revolving 24k-Brass 6-Lens Giant Refractor Telescope Bridge', props: ['revolving_6lens_telescope_turret', 'jwst_hubble_live_lock'] },
      { id: 'F5', y: 52.0, label: 'F5 (+52m) ORBIT-01 Walk-In Discovery Space Shuttle & CP-01..10 Planet Dock', props: ['ov103_shuttle_cockpit', 'planet_shuttle_launcher'] }
    ]
  },
  {
    districtId: 'D06_GRAND_PRIX_3D_STADIUM',
    stationIndex: 5,
    stationName: '06. GP-01 31-Degree Grand Prix Racing Circuit & 5-Tier 3D Stadium',
    worldCenter: { x: -420, y: 0, z: 680 },
    skydomePlate: 'WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg',
    vaultVideo: 'flow_three_portals.mp4',
    floors: [
      { id: 'B1', y: -9.0, label: 'B1 (-9m) Underwater Race-Tunnel Glass Viewer & Stadium Hypogeum Lift', props: ['subsea_chicane_window', 'colosseum_hypogeum_lift'] },
      { id: 'F1', y: 0.0,  label: 'F1 (0m) Drivable Hypercar Pit Garages, 31-Deg Track & 3D Stadium Pitch', props: ['drivable_hypercars_12', 'banked_31deg_oval_spline', 'stadium_emerald_pitch'] },
      { id: 'F2', y: 11.0, label: 'F2 (+11m) 50,000-Seat Bowl Concourse, Trophy Hall & Maglev Station', props: ['lower_bowl_portals', 'hall_of_champions', 'maglev_platform'] },
      { id: 'F3', y: 22.0, label: 'F3 (+22m) Cantilevered Glass VIP Skyboxes & Paddock Owners Club', props: ['cantilevered_vip_skyboxes', 'turn1_balcony_lounge'] },
      { id: 'F4', y: 33.0, label: 'F4 (+33m) Race Control 0.001s Telemetry Spire & Broadcast Deck', props: ['race_telemetry_wall', 'drone_camera_director'] },
      { id: 'F5', y: 44.0, label: 'F5 (+44m) Stadium Rim Glass Skywalk & Twin eVTOL Sky-Car Pads', props: ['rim_halo_skywalk', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D07_BIODOME_SUBSEA_AQUARIUM',
    stationIndex: 6,
    stationName: '07. Zero-Cage Rainforest Biodomes, -35m Coral Aquarium & -240m Submarine',
    worldCenter: { x: -840, y: 0, z: 420 },
    skydomePlate: 'WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg',
    vaultVideo: 'flow_emerald_crystal_shamir.mp4',
    floors: [
      { id: 'B2', y: -48.0, label: 'B2 (-240m Scale) Glass-Dome Submarine Dock, 65 Shipwrecks & Trident Palace', props: ['walk_in_submarine_abyss01', 'noaa_65_shipwrecks', 'poseidon_trident_colonnade'] },
      { id: 'B1', y: -18.0, label: 'B1 (-35m Scale) 360-Degree Acrylic Bioluminescent Coral-Reef Glass Tunnel', props: ['acrylic_360_coral_tunnel', 'manta_kelp_caustics'] },
      { id: 'F1', y: 0.0,   label: 'F1 (0m) Turquoise Waterfall Lagoon Plaza & Amphibious Tube Elevator', props: ['lagoon_waterfalls', 'amphibious_glass_elevator'] },
      { id: 'F2', y: 10.0,  label: 'F2 (+10m) Marine Sanctuary Holodeck & Coastal Maglev Pier', props: ['sanctuary_stream_guard', 'maglev_platform'] },
      { id: 'F3', y: 22.0,  label: 'F3 (+22m) Geodesic Rainforest Treetop Canopy Skywalk & Sky-Pad', props: ['canopy_suspension_bridge', 'botanical_orchid_dome', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D08_CASTLES_BULGARIA_HERITAGE',
    stationIndex: 7,
    stationName: '08. Royal Waterfall Castles & Homeland Bulgaria (Solnitsata, Plovdiv, Ovech)',
    worldCenter: { x: -840, y: 0, z: 0 },
    skydomePlate: 'WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg',
    vaultVideo: 'mint_forge_flow_clean.mp4',
    floors: [
      { id: 'B1', y: -12.0, label: 'B1 (-12m) Torchlit Basilica Cistern (336 Columns) & Solnitsata Salt Vault', props: ['basilica_336_columns', 'scanpyramids_void_am07'] },
      { id: 'F1', y: 0.0,   label: 'F1 (0m) Drawbridge Waterfall Courtyard, Solnitsata Citadel & Heraclea', props: ['solnitsata_ovech_citadel', 'heraclea_statue_hercules', 'plovdiv_nebet_tepe'] },
      { id: 'F2', y: 11.0,  label: 'F2 (+11m) Great Royal Throne Hall, Tapestry Gallery & Maglev Viaduct', props: ['royal_throne_hall', 'alexandria_scroll_mezzanine', 'maglev_platform'] },
      { id: 'F3', y: 22.0,  label: 'F3 (+22m) Free WA13 Home #2, 3-Mode Dollhouse/Walk-In Villa & Library', props: ['matterport_3mode_villa', 'folded_crystal_portal_547'] },
      { id: 'F4', y: 34.0,  label: 'F4 (+34m) Stone Turret Ramparts, Pharos Mirror Flame & eVTOL Pad', props: ['turret_battlements', 'pharos_mirror_beacon', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D09_ARCHIPELAGO_MACHINE_ISLANDS',
    stationIndex: 8,
    stationName: '09. 30 Imperial Lagoon Sky-Islands (IA-01..30) & 7 Ancient Machine-Islands',
    worldCenter: { x: -840, y: 0, z: -420 },
    skydomePlate: 'WORLD_PLATE_03_ARCHIPELAGO_TURQUOISE_LAGOON_ISLANDS.jpg',
    vaultVideo: 'flow_antikythera_golden.mp4',
    floors: [
      { id: 'F1', y: 0.0,  label: 'F1 (0m) Zone-1 Public Harbor Pier, Electric Catamarans & WA26 Deed Sign', props: ['sea01_electric_catamaran', 'wa26_cadastral_sign'] },
      { id: 'F2', y: 14.0, label: 'F2 (+14m) Working Monumental Machine Plaza (AM-01..06 Antikythera/Babylon/Khipu)', props: ['am01_saros_ring', 'am02_base60_ziggurat', 'am03_khipu_cords', 'am04_banu_musa', 'am05_varna_scales', 'am06_cymatic_dome', 'maglev_platform'] },
      { id: 'F3', y: 28.0, label: 'F3 (+28m) Emerald Crystal Island Villa & Owner Harbor Quest Platen', props: ['ia21_emerald_villa', 'harbor_quest_author_524'] },
      { id: 'F4', y: 42.0, label: 'F4 (+42m) Living Synapse ULDC Light-Beam Spire & eVTOL Sky-Pad', props: ['uldc_leyline_emitter', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D10_ENTERPRISE_EMBASSY_ROW',
    stationIndex: 9,
    stationName: '10. 20 Multi-Floor Enterprise Embassy Skyscrapers (EE-01..20)',
    worldCenter: { x: -420, y: 0, z: -520 },
    skydomePlate: 'WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg',
    vaultVideo: 'w13_aurelia_golden_city_4k.mp4',
    floors: [
      { id: 'F1', y: 0.0,  label: 'F1 (0m) Brand-Shield Marble Reception Atrium & Exterior Glass Lifts', props: ['anti_counterfeit_shield_desk', 'twin_exterior_elevators'] },
      { id: 'F2', y: 12.0, label: 'F2 (+12m) 240-Frame Exploding Product Turntable Showroom & Maglev Walk', props: ['surfer_240_turntable', 'maglev_platform'] },
      { id: 'F3', y: 24.0, label: 'F3 (+24m) 3,000-Seat Launch Amphitheater & Crystal Runway Pavilion', props: ['ee01_launch_stage', 'ee04_crystal_catwalk'] },
      { id: 'F4', y: 36.0, label: 'F4 (+36m) Executive Deal Suite & 1,086-Video Custom Software Quote Studio', props: ['quote_studio_1086', 'muse_sera_1tap_concierge'] },
      { id: 'F5', y: 48.0, label: 'F5 (+48m) Executive Sky-Garden & Dual eVTOL Helipad', props: ['sky_garden_terrace', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D11_177_COUNTRY_3D_EARTH',
    stationIndex: 10,
    stationName: '11. 177-Country 3D Cultural Earth Twin-Cities & 250+ PLATEAU Cities',
    worldCenter: { x: 0, y: 0, z: -520 },
    skydomePlate: 'WORLD_PLATE_02_ROYAL_WATERFALL_CASTLES_AND_CITADELS.jpg',
    vaultVideo: 'flow_three_portals.mp4',
    floors: [
      { id: 'F1', y: 0.0,  label: 'F1 (0m) Cultural 3D Street Promenade, Panoramax Dolly & 24/7 Regional Agora', props: ['overture_plateau_3d_streets', 'regional_24x7_bazaar'] },
      { id: 'F2', y: 10.0, label: 'F2 (+10m) International Maglev Central Terminal & World Heritage Gallery', props: ['international_portal_ring', 'maglev_platform'] },
      { id: 'F3', y: 20.0, label: 'F3 (+20m) Zero-Cost 3-Mode Real-Estate Tour Studio & Rooftop Sky-Pad', props: ['sp20_tour_builder', 'evtol_skypad'] }
    ]
  },
  {
    districtId: 'D12_MULTIVERSE_39_RPG_REALMS',
    stationIndex: 11,
    stationName: '12. 39 Multiverse RPG Realms (Vasilisa, Chrono-Square, Persepolis & WF-01 WonderForge)',
    worldCenter: { x: 420, y: 0, z: -520 },
    skydomePlate: 'v53_doctor_strange_skydome_4k.jpg',
    vaultVideo: 'flow_emerald_crystal_shamir.mp4',
    floors: [
      { id: 'B1', y: -16.0, label: 'B1 (-16m) Jewel-Orchard Lamp Cavern, Money-Pit Shafts & 108 Hz Bio-Lab', props: ['exp09_lamp_cavern', 'fant05_ivo_antidote_lab'] },
      { id: 'F1', y: 0.0,   label: 'F1 (0m) Vasilisa Birch Forest, 4-Era Clocktower Square & Halfling Burrows', props: ['slav01_rotating_hut', 'exp06_chrono_coupe', 'fant02_hearth_burrow'] },
      { id: 'F2', y: 12.0,  label: 'F2 (+12m) Sivka-Burka 3-Story Log Tower, Persepolis Terraces & Maglev', props: ['slav06_golden_ring_tower', 'exp10_sand_rewind_3s', 'maglev_platform'] },
      { id: 'F3', y: 24.0,  label: 'F3 (+24m) WF-01 WonderForge Kids 3D STEM Academy & Alfheim Waterfall Spire', props: ['wf01_wonderforge_stem_studio', 'fant01_alfheim_spires', 'fant03_eclipse_nave'] },
      { id: 'F4', y: 36.0,  label: 'F4 (+36m) Flying Carpet Sky-Dock, Seven Simeons Spire & eVTOL Pad', props: ['flying_carpet_dock', 'slav16_lookout_spire', 'evtol_skypad'] }
    ]
  }
];

export const D13_BLOCKCHAIN_WALL_STREET_DISTRICT = {
  districtId: 'D13_BLOCKCHAIN_WALL_STREET',
  stationIndex: 12,
  stationName: '13. Blockchain Wall Street — 22-Contract Exchange, WA03 Living Mint & Web3 Tower',
  worldCenter: { x: 260, y: 0, z: -240 },
  skydomePlate: 'WORLD_PLATE_04_ELEVATING_SKY_GONDOLA_ZENITH_MULTIVERSE.jpg',
  vaultVideo: 'mint_forge_flow_clean.mp4',
  floors: [
    { id: 'B1', y: -12.0, label: 'B1 (-12m) Air-Gapped Cold-Storage QR Vault & 3-of-5 Shamir Cryptex', props: ['cold_qr_signer', 'shamir_3of5_cryptex'] },
    { id: 'F1', y: 0.0,   label: 'F1 (0m) 31-Layer Living Coin Rotunda, 22 Contract Pillars & 47-Brick Golden Wall', props: ['living_coin_31layer', 'contracts_22_pillars', 'golden_wall_47_daybook'] },
    { id: 'F2', y: 10.0,  label: 'F2 (+10m) Financial Maglev Station, Dual-Realm Wallet & Pre-Tx eth_call Shield', props: ['maglev_platform', 'pre_tx_eth_call_chamber'] },
    { id: 'F3', y: 20.0,  label: 'F3 (+20m) W3-01..20 & SW-195 Free Web3 Analytics, Tax & Solidity Studio', props: ['w3_20in1_free_studio', 'sw195_rwa_clearing'] },
    { id: 'F4', y: 32.0,  label: 'F4 (+32m) WA26 Deed Clearinghouse, Marketplace Escrow & 1/1 Living Coin NFT', props: ['c18_deed_clearinghouse', 'living_coin_1of1_nft'] },
    { id: 'F5', y: 44.0,  label: 'F5 (+44m) Sovereign Monetary Crown Hologram & Financial eVTOL Helipad', props: ['monetary_crown_hologram', 'evtol_skypad'] }
  ]
};

export const V79_MACRO_DISTRICTS_13 = [...V79_MACRO_DISTRICTS_12, D13_BLOCKCHAIN_WALL_STREET_DISTRICT];

export function buildComplete173WorldMultiFloorManifest() {
  const realms = [];
  const pushFamily = (prefix, count, districtId, titleFn) => {
    const district = V79_MACRO_DISTRICTS_13.find((d) => d.districtId === districtId) || V79_MACRO_DISTRICTS_13[0];
    for (let i = 1; i <= count; i++) {
      const code = `${prefix}-${String(i).padStart(2, '0')}`;
      const angle = ((i - 1) / Math.max(count, 1)) * Math.PI * 2;
      const radius = 58 + (i % 3) * 26;
      // Ensure every generated realm coordinate stays outside Section 12 Spawn Promenade Exclusion Zone (x: [-180,180], z: [-165,160])
      let rx = Math.round(district.worldCenter.x + Math.cos(angle) * radius);
      let rz = Math.round(district.worldCenter.z + Math.sin(angle) * radius);
      if (Math.abs(rx) < 185 && rz > -170 && rz < 165) {
        rz = -215 - (i % 5) * 12;
      }
      realms.push({
        realmId: code,
        title: titleFn(i, code),
        districtId,
        freeUnlocked: true,
        entryPriceUsd: 0,
        checkoutMode: 'LIVE',
        signAllowed: true,
        position: { x: rx, y: 0, z: rz },
        floors: district.floors,
        skydomePlate: district.skydomePlate,
        vaultVideo: district.vaultVideo
      });
    }
  };

  pushFamily('CITY', 10, 'D01_METROPOLIS', (i, c) => `${c} Sovereign Multi-Floor Metropolis`);
  pushFamily('W', 29, 'D01_METROPOLIS', (i, c) => `${c} Canonical Multi-Floor Walk-In Wonder Citadel`);
  pushFamily('WA', 8, 'D01_METROPOLIS', (i) => `WA${29 + i} Extended Sovereign Institutional Basilica`);
  pushFamily('V53-LIFT', 6, 'D01_METROPOLIS', (i, c) => `${c} Orbital Sky-Gondola Citadel Tower`);
  pushFamily('SHAOLIN-GW', 2, 'D02_SHAOLIN_GREAT_WALL', (i) => i === 1 ? 'HIST-01 Mount Song Shaolin 5-Story Pagoda Sanctuary' : 'GW-01 8,851.8 km Walkable 3D Great Wall & Silk-Road Cities');
  pushFamily('MUSEUM', 4, 'D03_WORLD_MUSEUMS', (i, c) => `${c} 5-Floor World CC0 Masterpiece, 7-Stage Horology & 4,600 BC Gold Museum`);
  pushFamily('THEATER', 4, 'D04_SYMPHONY_CINEMA_THEATER', (i, c) => `${c} Multi-Floor Golden Symphony, Plovdiv Roman & 4K Cinema Palace`);
  pushFamily('CP', 11, 'D05_PLANETARIUM_TELESCOPE_CP10', (i, c) => i === 10 ? 'CP-10 Multi-Floor Planetarium & 6-Lens 1420.4058 MHz Space Telescope' : `${c} Operational Celestial Planet & Shuttle Dock`);
  pushFamily('WP', 7, 'D05_PLANETARIUM_TELESCOPE_CP10', (i, c) => `${c} Seven Wonders Dual-Era Archaeological Planet`);
  pushFamily('AET-ORBIT', 2, 'D05_PLANETARIUM_TELESCOPE_CP10', (i) => i === 1 ? '#137 W-AET-01 Aeternum 4-Ring Sapphire Blue-Hologram Rotunda' : 'ORBIT-01 Walk-In Discovery Space Shuttle Starport');
  pushFamily('ARENA', 3, 'D06_GRAND_PRIX_3D_STADIUM', (i) => i === 1 ? 'GP-01 31-Degree Banked Grand Prix Superspeedway & Pit Tower' : i === 2 ? 'STADIUM-01 5-Tier 3D Olympic & Colosseum Arena' : 'HIST-02 Plovdiv 30,000-Seat Marble Stadium');
  pushFamily('AQUA-BIO', 8, 'D07_BIODOME_SUBSEA_AQUARIUM', (i) => i === 1 ? 'ABYSS-01 -240m Submarine & Sunken Poseidon Trident Kingdom' : `SANCTUARY-0${i - 1} Rainforest Biodome & -35m Coral Glass-Tunnel Aquarium`);
  pushFamily('CASTLE-BG', 14, 'D08_CASTLES_BULGARIA_HERITAGE', (i) => i <= 6 ? `CASTLE-0${i} 5-Floor Royal Turquoise Waterfall Castle` : `HIST-0${i - 6} Homeland Bulgaria & Ancient Heritage Citadel`);
  pushFamily('IA', 30, 'D09_ARCHIPELAGO_MACHINE_ISLANDS', (i, c) => `${c} 4-Floor Imperial Turquoise Lagoon Sky-Island`);
  pushFamily('AM', 7, 'D09_ARCHIPELAGO_MACHINE_ISLANDS', (i, c) => `${c} 4-Floor Working Ancient Machine-Island`);
  pushFamily('EE', 20, 'D10_ENTERPRISE_EMBASSY_ROW', (i, c) => `${c} 5-Floor Enterprise Flagship Embassy Skyscraper`);
  pushFamily('EARTH-HUB', 7, 'D11_177_COUNTRY_3D_EARTH', (i) => `CONTINENT-0${i} 177-Country 3D Cultural Twin-City & Regional Agora`);
  pushFamily('EXP', 10, 'D12_MULTIVERSE_39_RPG_REALMS', (i, c) => `${c} Multi-Floor Sovereign Adventure RPG Citadel`);
  pushFamily('SLAV', 16, 'D12_MULTIVERSE_39_RPG_REALMS', (i, c) => `${c} Vasilisa Prekrasna Multi-Floor Fairy-Tale Palace`);
  pushFamily('FANT', 6, 'D12_MULTIVERSE_39_RPG_REALMS', (i, c) => i === 6 ? 'WF-01 WonderForge Kids 3D Creative & STEM Multi-Floor Academy' : `${c} High-Fantasy Ring, Dragon-Peak & Survival Tower`);
  pushFamily('WALLST', 2, 'D13_BLOCKCHAIN_WALL_STREET', (i) => i === 1 ? 'D13-EXCHANGE 5-Floor Blockchain Wall Street & 22-Contract Rotunda' : 'WA03-CATHEDRAL 31-Layer Living Coin Mint & 47-Brick Golden Wall');

  return {
    version: '79.0.0-LIVE',
    credit: 'A PROVADIA Production.',
    identity: 'Citizen Passport',
    support: '@ProvadiaSupportBot',
    checkoutMode: 'LIVE',
    signAllowed: true,
    allWorldsFreeAndUnlocked: true,
    all495SoftwaresFreeAndUnlocked: true,
    totalMacroDistricts: V79_MACRO_DISTRICTS_13.length,
    totalMultiFloorRealms: realms.length,
    totalSanctuariesIncluded: 108,
    totalWalkableFloorLevels: realms.reduce((acc, r) => acc + r.floors.length, 0),
    districts: V79_MACRO_DISTRICTS_13,
    realms
  };
}
