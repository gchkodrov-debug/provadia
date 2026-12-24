/**
 * PROVADIA — THE CIVILIZATION OF MANY CITIES (v6.0.0-rc1)
 * Master Geographical Registry, 10 Interconnected Cities, Central Government of PROVADIA,
 * 8-Mode Inter-City Transportation Network, 29 Permanent Canonical Institutions Distribution,
 * Fixed Compass Gates (North=-Z, South=+Z), and Corrected Authoritative Catalogue Economic Engine.
 */

export const MANY_CITIES_RELEASE_ID = 'PROVADIA_MANY_CITIES_v6_0_0_rc1';
export const MANY_CITIES_VERSION = '6.0.0-rc1';

// ── 09. ONE CENTRAL GOVERNMENT OF PROVADIA (No autonomous system may override Founder George) ──
export const PROVADIA_CENTRAL_GOVERNMENT = {
  sovereignAuthority: 'PROVADIA (One Civilization · One Government · One Constitution)',
  founderAndFinalAuthority: 'George, Founder of PROVADIA',
  autonomousOverrideProhibited: true,
  constitutionalRule: 'Every city belongs to PROVADIA, operates under one constitutional framework, one native PROVADIA currency law, one shared citizen identity, one Sovereign Shield, and independent Guardian examination. No AI or autonomous subsystem may override the Founder.',
  branches: [
    { id: 'GOV-01', name: 'Founder Administration', role: 'Supreme strategic, constitutional, financial, siting & release authority (Founder George).', seat: 'CITY_10_SOVEREIGN_CAPITAL' },
    { id: 'GOV-02', name: 'Constitutional & Legal Registry', role: 'Maintains Master Laws, Four Lives rights, Native Currency Law (PCN-0131), and non-destructive archives.', seat: 'CITY_10_SOVEREIGN_CAPITAL', institution: 'W01' },
    { id: 'GOV-03', name: 'Central Intelligence & Engineering (EVOLUTION / MIOS / SOLNIK)', role: 'Shared civilization compute, background workers, policy gate & resident intelligence serving all 10 cities.', seat: 'CITY_06_TITANIA', institution: 'W06 / W15 / W28' },
    { id: 'GOV-04', name: 'Economic & Treasury Oversight', role: 'Authoritative catalogue pricing, PROVADIA-only settlement rules, unapproved rail blocking (eBay blocked).', seat: 'CITY_02_AURELIA', institution: 'W02 / W19 / W20' },
    { id: 'GOV-05', name: 'Sovereign Shield Security & Privacy Directorate', role: 'Citizen identity isolation, consent enforcement, Golden Wall separation & backup integrity.', seat: 'CITY_10_SOVEREIGN_CAPITAL', institution: 'W29' },
    { id: 'GOV-06', name: 'Independent Civilization Guardian', role: 'Independent engineering, artistic, scientific & safety examination; holds independent HOLD/PASS authority.', seat: 'INDEPENDENT_ALL_CITIES', institution: 'W09' },
  ],
};

// ── 10 PROPOSED INTERCONNECTED CITIES OF PROVADIA ──
// Cities 01, 02 & 03 are FULL PLAYABLE 3D STREAMED CITIES in v6.0.0-rc1 with brand-new Blender 5.3.1 architecture!
// Cities 04–10 carry complete masterplan geography, government office, transport routes, institutional mapping & silhouettes for progressive manufacturing.
export const PROVADIA_10_CITIES = [
  {
    cityId: 'CITY_01_ATLANTIS',
    number: '01',
    name: 'ATLANTIS',
    subtitle: 'The Monumental Ocean Fortress & Hydraulic Citadel',
    status: 'PLAYABLE_3D_STREAMED',
    biome: 'Oceanic Ring-Archipelago & Cascading Aqueduct Basin',
    worldCoords: { mapX: 28, mapY: 62, elevationMeters: 18 },
    skyAtmosphere: { dawnBg: '#123044', nightBg: '#061222', fogHex: '#183d52', sunHex: '#ffd89a', accentHex: '#48eeff' },
    aerialSilhouetteIdentity: 'Concentric cyclopean orichalcum sea-fortress with 4 cardinal iris gates, 12 cascading aqueduct waterfalls, turquoise ring-canals, upgraded heroic Landmark spires (Astrolabe Observatory, Helix Archive, Suture Cathedral), and central Living Heart Spire.',
    adminOffice: 'Atlantis Admiralty & Harbor Prefecture (Subordinate to PROVADIA Central Government)',
    primaryInstitutions: ['W01', 'W04', 'W07', 'W09', 'W14', 'W25'],
    celebrations: ['Festival of the Turning Iris', 'Solstice Aqueduct Resonance'],
    gates: [
      // GUARDIAN FIX #04: Exact Right-Handed Three.js Compass Alignment (North = -Z, South = +Z, East = +X, West = -X)
      { id: 'ATL_GATE_NORTH', name: 'North Gate of Solnitsata', compass: 'NORTH', x: 0, z: -120, rotY: 0, targetCityId: 'CITY_03_SOLNITSATA', transportMode: 'HIGH_SPEED_TRAIN' },
      { id: 'ATL_GATE_EAST', name: 'East Gate of Aurelia Harbor', compass: 'EAST', x: 120, z: 0, rotY: -Math.PI / 2, targetCityId: 'CITY_02_AURELIA', transportMode: 'OCEAN_SHIP' },
      { id: 'ATL_GATE_SOUTH', name: 'South Gate of the Sea', compass: 'SOUTH', x: 0, z: 120, rotY: Math.PI, targetCityId: 'CITY_08_ABYSSIA', transportMode: 'UNDERWATER_SUBMERSIBLE' },
      { id: 'ATL_GATE_WEST', name: 'West Gate of the Observatory', compass: 'WEST', x: -120, z: 0, rotY: Math.PI / 2, targetCityId: 'CITY_04_CELESTIA', transportMode: 'FLYING_VESSEL' },
    ],
  },
  {
    cityId: 'CITY_02_AURELIA',
    number: '02',
    name: 'AURELIA',
    subtitle: 'The Golden Capital of Commerce & Illuminated Trading Palaces',
    status: 'PLAYABLE_3D_STREAMED',
    biome: 'Sun-Drenched Golden Harbor Terrace & Stepped Sandstone-Marble Coast',
    worldCoords: { mapX: 62, mapY: 66, elevationMeters: 34 },
    skyAtmosphere: { dawnBg: '#3b2416', nightBg: '#1a1118', fogHex: '#5a3822', sunHex: '#ffcf74', accentHex: '#ffb838' },
    aerialSilhouetteIdentity: 'Stepped golden marble Grand Exchange Ziggurat flanked by Twin Sovereign Mint Obelisk-Towers, radiating amber colonnade bazaars, terracotta-gold merchant palaces, emerald palm courtyards, and sun-lit merchant galleon harbor docks.',
    adminOffice: 'Aurelia Mercantile Chancellery (Subordinate to PROVADIA Economic Oversight)',
    primaryInstitutions: ['W02', 'W13', 'W19', 'W20', 'W22'],
    celebrations: ['Grand Lantern Caravan Market', 'Mint Artisan Symmetry Showcase'],
    gates: [
      { id: 'AUR_GATE_WEST', name: 'West Harbor Quay to Atlantis', compass: 'WEST', x: -95, z: 0, rotY: Math.PI / 2, targetCityId: 'CITY_01_ATLANTIS', transportMode: 'OCEAN_SHIP' },
      { id: 'AUR_GATE_NORTH', name: 'North Caravan Rail to Solnitsata', compass: 'NORTH', x: 0, z: -95, rotY: 0, targetCityId: 'CITY_03_SOLNITSATA', transportMode: 'HIGH_SPEED_TRAIN' },
      { id: 'AUR_GATE_EAST', name: 'East Portal Arch to Capital', compass: 'EAST', x: 95, z: 0, rotY: -Math.PI / 2, targetCityId: 'CITY_10_SOVEREIGN_CAPITAL', transportMode: 'MECHANICAL_PORTAL' },
      { id: 'AUR_GATE_SOUTH', name: 'South Sky-Barge Pier to Celestia', compass: 'SOUTH', x: 0, z: 95, rotY: Math.PI, targetCityId: 'CITY_04_CELESTIA', transportMode: 'FLYING_VESSEL' },
    ],
  },
  {
    cityId: 'CITY_03_SOLNITSATA',
    number: '03',
    name: 'SOLNITSATA',
    subtitle: 'The Ancient Prehistoric Salt-Crystal & Bulgarian Heritage Citadel',
    status: 'PLAYABLE_3D_STREAMED',
    biome: 'Terracotta Balkan Highland Plateau, Crystalline Halite Salt Pans & Fortified Stone Tell',
    worldCoords: { mapX: 45, mapY: 36, elevationMeters: 165 },
    skyAtmosphere: { dawnBg: '#2b3d4f', nightBg: '#101824', fogHex: '#435869', sunHex: '#ffe7be', accentHex: '#f5d28c' },
    aerialSilhouetteIdentity: 'Concentric stone-walled prehistoric Tell fortress crowned by terraced rose-white crystalline halite evaporation basins, beehive earthen salt-kiln domes, stepped Thracian-gold Heritage Pavilion (strictly separating Provadia-Solnitsata ~5600 BCE & separate Varna I ~4600-4350 BCE EVIDENCE from fiction), and subterranean cavern descent.',
    adminOffice: 'Solnitsata Heritage & Archaeological Stewardship Council (Subordinate to PROVADIA)',
    primaryInstitutions: ['W08', 'W11', 'W24'],
    celebrations: ['First Salt Harvest Commemoration (Evidence-Badged)', 'Ancient Kiln Illumination'],
    gates: [
      { id: 'SOL_GATE_SOUTH', name: 'South Aqueduct Viaduct to Atlantis', compass: 'SOUTH', x: 0, z: 92, rotY: Math.PI, targetCityId: 'CITY_01_ATLANTIS', transportMode: 'HIGH_SPEED_TRAIN' },
      { id: 'SOL_GATE_EAST', name: 'East Highland Rail to Aurelia', compass: 'EAST', x: 92, z: 0, rotY: -Math.PI / 2, targetCityId: 'CITY_02_AURELIA', transportMode: 'HIGH_SPEED_TRAIN' },
      { id: 'SOL_GATE_NORTH', name: 'North Secret Archaeological Passage', compass: 'NORTH', x: 0, z: -92, rotY: 0, targetCityId: 'CITY_01_ATLANTIS', transportMode: 'ARCHAEOLOGICAL_PASSAGE' },
      { id: 'SOL_GATE_WEST', name: 'West Forest Causeway to Elysium', compass: 'WEST', x: -92, z: 0, rotY: Math.PI / 2, targetCityId: 'CITY_05_ELYSIUM', transportMode: 'FLOATING_BRIDGE' },
    ],
  },
  {
    cityId: 'CITY_04_CELESTIA',
    number: '04',
    name: 'CELESTIA',
    subtitle: 'The Floating Cloud-Stratum Archipelago & Aerial Observatories',
    status: 'MASTERPLAN_BLUEPRINT_QUEUED',
    biome: 'High-Altitude Cloud Sea & Levitating Basalt-Brass Sky Islands',
    worldCoords: { mapX: 16, mapY: 32, elevationMeters: 2400 },
    skyAtmosphere: { dawnBg: '#274c77', nightBg: '#0b162c', fogHex: '#5e88b8', sunHex: '#fff4d4', accentHex: '#9be7ff' },
    aerialSilhouetteIdentity: 'Multi-tier suspended floating islands tethered by luminous suspension chains, rotating brass astrolabe domes, and cloud-skimmer docks.',
    adminOffice: 'Celestia Aerodrome & Stratum Directorate',
    primaryInstitutions: ['W05', 'W17'],
    celebrations: ['Cloud-Bridge Convergence', 'Zenith Star-Charting'],
    gates: [],
  },
  {
    cityId: 'CITY_05_ELYSIUM',
    number: '05',
    name: 'ELYSIUM',
    subtitle: 'The Sacred Luminous Forest & Living Botanical Sanctuaries',
    status: 'MASTERPLAN_BLUEPRINT_QUEUED',
    biome: 'Emerald Highland Rainforest, Bioluminescent Canopy & Waterfall Valleys',
    worldCoords: { mapX: 22, mapY: 16, elevationMeters: 420 },
    skyAtmosphere: { dawnBg: '#12382c', nightBg: '#071a14', fogHex: '#1f5240', sunHex: '#e6ffba', accentHex: '#58f2a8' },
    aerialSilhouetteIdentity: 'Colossal woven sacred canopy trees framing curved timber-bronze residence pavilions and tiered botanical waterfall terraces.',
    adminOffice: 'Elysium Sanctuary & Civic Stewardship Hall',
    primaryInstitutions: ['W03', 'W18'],
    celebrations: ['Blossom Canopy Awakening', 'Homekeeper Welcome'],
    gates: [],
  },
  {
    cityId: 'CITY_06_TITANIA',
    number: '06',
    name: 'TITANIA',
    subtitle: 'The Mechanical Engineering Metropolis & Intelligent Manufacturing Foundry',
    status: 'MASTERPLAN_BLUEPRINT_QUEUED',
    biome: 'Volcanic Basalt Canyon, Geothermal Forges & Tiered Precision Gantries',
    worldCoords: { mapX: 74, mapY: 30, elevationMeters: 210 },
    skyAtmosphere: { dawnBg: '#22242c', nightBg: '#0e1015', fogHex: '#383b46', sunHex: '#ffb570', accentHex: '#ff8a3d' },
    aerialSilhouetteIdentity: 'Monumental interlocking gantry cranes, rotating foundry rings, articulated precision assembly viaducts, and EVOLUTION engineering spires.',
    adminOffice: 'Titania Industrial & EVOLUTION Engineering Council',
    primaryInstitutions: ['W06', 'W15', 'W23'],
    celebrations: ['Grand Mechanism Calibration Day'],
    gates: [],
  },
  {
    cityId: 'CITY_07_CRYSTALLIS',
    number: '07',
    name: 'CRYSTALLIS',
    subtitle: 'The Quantum Crystal Metropolis of Intelligence & Computing',
    status: 'MASTERPLAN_BLUEPRINT_QUEUED',
    biome: 'Polar Quartz-Mirror Glacier Plateau & Prism Resonance Fields',
    worldCoords: { mapX: 84, mapY: 18, elevationMeters: 540 },
    skyAtmosphere: { dawnBg: '#162844', nightBg: '#070f20', fogHex: '#25436e', sunHex: '#d4f1ff', accentHex: '#78d8ff' },
    aerialSilhouetteIdentity: 'Faceted translucent prism towers refracting aurora bands, harmonic quantum-simulation courts, and crystalline neural lattice bridges.',
    adminOffice: 'Crystallis Knowledge & Compute Prefecture',
    primaryInstitutions: ['W10', 'W21', 'W27', 'W28'],
    celebrations: ['Harmonic Prism Symposium'],
    gates: [],
  },
  {
    cityId: 'CITY_08_ABYSSIA',
    number: '08',
    name: 'ABYSSIA',
    subtitle: 'The Illuminated Deep-Ocean Glass-Dome City & Marine Research Trench',
    status: 'MASTERPLAN_BLUEPRINT_QUEUED',
    biome: 'Deep Abyssal Trench, Hydrothermal Vents & Bioluminescent Coral Reefs',
    worldCoords: { mapX: 36, mapY: 88, elevationMeters: -1200 },
    skyAtmosphere: { dawnBg: '#041a2b', nightBg: '#020c16', fogHex: '#06263d', sunHex: '#46d8ff', accentHex: '#28ffda' },
    aerialSilhouetteIdentity: 'Interconnected ribbed titanium-glass pressure domes anchored to glowing abyssal trenches with submarine transit tubes.',
    adminOffice: 'Abyssia Marine Research & Pressure-Safety Bureau',
    primaryInstitutions: ['W16'],
    celebrations: ['Bioluminescent Current Parade'],
    gates: [],
  },
  {
    cityId: 'CITY_09_COSMOS',
    number: '09',
    name: 'COSMOS',
    subtitle: 'The Orbital Ring-City & Extraterrestrial Interplanetary Station',
    status: 'MASTERPLAN_BLUEPRINT_QUEUED',
    biome: 'Low-Orbit Tethered Ring Habitat & Deep-Space Observatory Docks',
    worldCoords: { mapX: 86, mapY: 78, elevationMeters: 420000 },
    skyAtmosphere: { dawnBg: '#04060d', nightBg: '#020308', fogHex: '#080e1f', sunHex: '#ffffff', accentHex: '#7ca8ff' },
    aerialSilhouetteIdentity: 'Counter-rotating orbital spoked wheel anchored by a glowing tether elevator descending toward the planetary horizon.',
    adminOffice: 'Cosmos Orbital Transit & Astrometrics Command',
    primaryInstitutions: ['W12'],
    celebrations: ['Perihelion Orbital Alignment'],
    gates: [],
  },
  {
    cityId: 'CITY_10_SOVEREIGN_CAPITAL',
    number: '10',
    name: 'THE SOVEREIGN CAPITAL',
    subtitle: 'The Central Governing Seat of PROVADIA & Monumental Living Heart',
    status: 'MASTERPLAN_BLUEPRINT_QUEUED',
    biome: 'Central Continental Crown Plateau Overlooking Ocean, Highlands & River',
    worldCoords: { mapX: 50, mapY: 50, elevationMeters: 310 },
    skyAtmosphere: { dawnBg: '#1c2438', nightBg: '#0a0e1a', fogHex: '#2e3854', sunHex: '#ffe3a3', accentHex: '#f0c975' },
    aerialSilhouetteIdentity: 'Grand radial ceremonial citadel centered on the Monumental Living Heart Rotunda, constitutional colonnades, Vault of Eternity, and Sovereign Shield Bastion.',
    adminOffice: 'PROVADIA Central Government Seat (Founder George Administration)',
    primaryInstitutions: ['W26', 'W29'],
    celebrations: ['PROVADIA Founding Covenant Day'],
    gates: [],
  },
];

// ── 8-MODE INTER-CITY TRANSPORTATION NETWORK ──
export const PROVADIA_TRANSPORT_ROUTES = [
  { routeId: 'TR-01', mode: 'OCEAN_SHIP', vehicleName: 'Orichalcum Sovereign Galleon', fromCityId: 'CITY_01_ATLANTIS', toCityId: 'CITY_02_AURELIA', departureGate: 'ATL_GATE_EAST', arrivalGate: 'AUR_GATE_WEST', durationMs: 2400, playableNow: true, costProvadia: 0 },
  { routeId: 'TR-02', mode: 'OCEAN_SHIP', vehicleName: 'Aurelia Sun-Barge Liner', fromCityId: 'CITY_02_AURELIA', toCityId: 'CITY_01_ATLANTIS', departureGate: 'AUR_GATE_WEST', arrivalGate: 'ATL_GATE_EAST', durationMs: 2400, playableNow: true, costProvadia: 0 },
  { routeId: 'TR-03', mode: 'HIGH_SPEED_TRAIN', vehicleName: 'Solnitsata Aqueduct Mag-Express', fromCityId: 'CITY_01_ATLANTIS', toCityId: 'CITY_03_SOLNITSATA', departureGate: 'ATL_GATE_NORTH', arrivalGate: 'SOL_GATE_SOUTH', durationMs: 2200, playableNow: true, costProvadia: 0 },
  { routeId: 'TR-04', mode: 'HIGH_SPEED_TRAIN', vehicleName: 'Balkan Highland Mag-Express', fromCityId: 'CITY_03_SOLNITSATA', toCityId: 'CITY_01_ATLANTIS', departureGate: 'SOL_GATE_SOUTH', arrivalGate: 'ATL_GATE_NORTH', durationMs: 2200, playableNow: true, costProvadia: 0 },
  { routeId: 'TR-05', mode: 'HIGH_SPEED_TRAIN', vehicleName: 'Golden Caravan Ridge Rail', fromCityId: 'CITY_02_AURELIA', toCityId: 'CITY_03_SOLNITSATA', departureGate: 'AUR_GATE_NORTH', arrivalGate: 'SOL_GATE_EAST', durationMs: 2200, playableNow: true, costProvadia: 0 },
  { routeId: 'TR-06', mode: 'HIGH_SPEED_TRAIN', vehicleName: 'Halite-to-Harbor Express', fromCityId: 'CITY_03_SOLNITSATA', toCityId: 'CITY_02_AURELIA', departureGate: 'SOL_GATE_EAST', arrivalGate: 'AUR_GATE_NORTH', durationMs: 2200, playableNow: true, costProvadia: 0 },
  { routeId: 'TR-07', mode: 'MECHANICAL_PORTAL', vehicleName: 'Living Signature Iris Gate', fromCityId: 'CITY_01_ATLANTIS', toCityId: 'CITY_02_AURELIA', departureGate: 'ATL_GATE_EAST', arrivalGate: 'AUR_GATE_WEST', durationMs: 1400, playableNow: true, costProvadia: 0 },
  { routeId: 'TR-08', mode: 'ARCHAEOLOGICAL_PASSAGE', vehicleName: 'Subterranean Halite Vault Tunnel', fromCityId: 'CITY_03_SOLNITSATA', toCityId: 'CITY_01_ATLANTIS', departureGate: 'SOL_GATE_NORTH', arrivalGate: 'ATL_GATE_NORTH', durationMs: 2600, playableNow: true, costProvadia: 0 },
  { routeId: 'TR-09', mode: 'FLYING_VESSEL', vehicleName: 'Star-Bark Cloud Clipper', fromCityId: 'CITY_01_ATLANTIS', toCityId: 'CITY_04_CELESTIA', departureGate: 'ATL_GATE_WEST', arrivalGate: 'CEL_SKY_DOCK', durationMs: 3000, playableNow: false, costProvadia: 0 },
  { routeId: 'TR-10', mode: 'FLOATING_BRIDGE', vehicleName: 'Canopy Floating Highway', fromCityId: 'CITY_03_SOLNITSATA', toCityId: 'CITY_05_ELYSIUM', departureGate: 'SOL_GATE_WEST', arrivalGate: 'ELY_EAST_BRIDGE', durationMs: 2800, playableNow: false, costProvadia: 0 },
  { routeId: 'TR-11', mode: 'UNDERWATER_SUBMERSIBLE', vehicleName: 'Abyssal Bathysphere Shuttle', fromCityId: 'CITY_01_ATLANTIS', toCityId: 'CITY_08_ABYSSIA', departureGate: 'ATL_GATE_SOUTH', arrivalGate: 'ABY_TRENCH_LOCK', durationMs: 3200, playableNow: false, costProvadia: 0 },
  { routeId: 'TR-12', mode: 'ORBITAL_ELEVATOR', vehicleName: 'Cosmos Tether Ascender', fromCityId: 'CITY_07_CRYSTALLIS', toCityId: 'CITY_09_COSMOS', departureGate: 'CRY_ORBIT_PAD', arrivalGate: 'COS_RING_DOCK', durationMs: 4000, playableNow: false, costProvadia: 0 },
];

// ── 29 PERMANENT CANONICAL INSTITUTIONS DISTRIBUTED ACROSS ALL 10 CITIES (ZERO DELETION / ZERO DUPLICATION) ──
export const INSTITUTION_29_DISTRIBUTION = [
  { code: 'W01', stableId: 'INST_W01_ETERNAL_ARCHIVE', name: 'Eternal Archive', primaryCityId: 'CITY_01_ATLANTIS', silhouetteUpgrade: 'Spiral Double-Helix Bronze Archive Vault' },
  { code: 'W02', stableId: 'INST_W02_LIVING_MINT', name: 'Living Mint', primaryCityId: 'CITY_02_AURELIA', silhouetteUpgrade: 'Twin Golden Coin-Die Obelisk Towers' },
  { code: 'W03', stableId: 'INST_W03_UMBRELLA_GALAXY', name: 'Umbrella Galaxy', primaryCityId: 'CITY_05_ELYSIUM', silhouetteUpgrade: 'Canopy Covenant Rotunda' },
  { code: 'W04', stableId: 'INST_W04_LIVING_AGORA', name: 'Living Agora', primaryCityId: 'CITY_01_ATLANTIS', silhouetteUpgrade: 'Terraced Acoustic Amphitheatre' },
  { code: 'W05', stableId: 'INST_W05_CHAMBER_OF_POSSIBILITIES', name: 'Chamber of Possibilities', primaryCityId: 'CITY_04_CELESTIA', silhouetteUpgrade: 'Floating Bifurcation Orrery' },
  { code: 'W06', stableId: 'INST_W06_SOFTWARE_FACTORY', name: 'Software Factory', primaryCityId: 'CITY_06_TITANIA', silhouetteUpgrade: 'EVOLUTION Precision Gantry Foundry' },
  { code: 'W07', stableId: 'INST_W07_OBSERVATORY_INTELLIGENCE', name: 'Observatory Intelligence', primaryCityId: 'CITY_01_ATLANTIS', silhouetteUpgrade: 'Monumental Lighthouse-Astrolabe Tower' },
  { code: 'W08', stableId: 'INST_W08_TIME_MACHINE', name: 'Time Machine', primaryCityId: 'CITY_03_SOLNITSATA', silhouetteUpgrade: 'Prehistoric Tell & Varna/Solnitsata Chronology Pavilion' },
  { code: 'W09', stableId: 'INST_W09_CHAMBER_OF_TRUST', name: 'Chamber of Trust', primaryCityId: 'CITY_01_ATLANTIS', silhouetteUpgrade: 'Guardian Split-Scale Seal Bastion' },
  { code: 'W10', stableId: 'INST_W10_INTELLIGENCE_UNIVERSE', name: 'Intelligence Universe', primaryCityId: 'CITY_07_CRYSTALLIS', silhouetteUpgrade: 'Refractive Neural Prism Citadel' },
  { code: 'W11', stableId: 'INST_W11_UNDERGROUND_MINE', name: 'Underground Mine', primaryCityId: 'CITY_03_SOLNITSATA', silhouetteUpgrade: 'Halite Salt-Kiln Terraces & Deep Shaft Elevator' },
  { code: 'W12', stableId: 'INST_W12_SPACE_WORLDS', name: 'Space Worlds', primaryCityId: 'CITY_09_COSMOS', silhouetteUpgrade: 'Orbital Ring & Spacecraft Dock' },
  { code: 'W13', stableId: 'INST_W13_SOCIAL_MEDIA_UNIVERSE', name: 'Social Media Universe', primaryCityId: 'CITY_02_AURELIA', silhouetteUpgrade: 'Illuminated Broadcast Spire & Murmuration Hall' },
  { code: 'W14', stableId: 'INST_W14_SOFTWARE_HOSPITAL', name: 'Software Hospital', primaryCityId: 'CITY_01_ATLANTIS', silhouetteUpgrade: 'Twin-Spire Suture Diagnostics Cathedral' },
  { code: 'W15', stableId: 'INST_W15_AI_WORKFORCE', name: 'AI Workforce', primaryCityId: 'CITY_06_TITANIA', silhouetteUpgrade: 'MIOS Orchestration Hall (Muse HQ Siting Reserved)' },
  { code: 'W16', stableId: 'INST_W16_WEB3_SERVICES', name: 'Web3 Services', primaryCityId: 'CITY_08_ABYSSIA', silhouetteUpgrade: 'Deep-Trench Passage Lock Dome' },
  { code: 'W17', stableId: 'INST_W17_IDEA_FOUNDRY', name: 'Idea Foundry', primaryCityId: 'CITY_04_CELESTIA', silhouetteUpgrade: 'Cloud-Suspended Proposal Crucible' },
  { code: 'W18', stableId: 'INST_W18_SOVEREIGN_ESTATES', name: 'Sovereign Estates & Digital City', primaryCityId: 'CITY_05_ELYSIUM', silhouetteUpgrade: 'Dual Free Residence Pavilion (Celestial & Eternal)' },
  { code: 'W19', stableId: 'INST_W19_GLOBAL_MERCHANT_ALLIANCE', name: 'Global Merchant Alliance', primaryCityId: 'CITY_02_AURELIA', silhouetteUpgrade: 'Stepped Golden Grand Exchange Ziggurat' },
  { code: 'W20', stableId: 'INST_W20_WALLET_EXCHANGE_DEFI', name: 'Wallet, Exchange & DeFi Universe', primaryCityId: 'CITY_02_AURELIA', silhouetteUpgrade: 'Golden Divided-Tide Treasury Arch' },
  { code: 'W21', stableId: 'INST_W21_BLOCKCHAIN_NERVOUS_SYSTEM', name: 'Blockchain Nervous System', primaryCityId: 'CITY_07_CRYSTALLIS', silhouetteUpgrade: 'Crystalline Provenance Root-Lattice' },
  { code: 'W22', stableId: 'INST_W22_ETERNAL_GALLERY_NFTS', name: 'Eternal Gallery of NFTs', primaryCityId: 'CITY_02_AURELIA', silhouetteUpgrade: 'Aurelia Hanging Arch Gallery Palace' },
  { code: 'W23', stableId: 'INST_W23_ETERNAL_BUILDERS', name: 'Eternal Builders', primaryCityId: 'CITY_06_TITANIA', silhouetteUpgrade: 'Walking-Bridge Architectural Crane Hall' },
  { code: 'W24', stableId: 'INST_W24_INFINITE_ACADEMY', name: 'Infinite Academy', primaryCityId: 'CITY_03_SOLNITSATA', silhouetteUpgrade: 'Balkan Limestone Stepped Amphitheatre & Heritage Lab' },
  { code: 'W25', stableId: 'INST_W25_ETERNAL_SPELLFORGE', name: 'Eternal Spellforge', primaryCityId: 'CITY_01_ATLANTIS', silhouetteUpgrade: 'Suspended Crystal Orrery & Living Signature Forge' },
  { code: 'W26', stableId: 'INST_W26_VAULT_OF_ETERNITY', name: 'Vault of Eternity', primaryCityId: 'CITY_10_SOVEREIGN_CAPITAL', silhouetteUpgrade: 'Eight-Chamber Living Books Archive' },
  { code: 'W27', stableId: 'INST_W27_CRYSTAL_DOMINION', name: 'Crystal Dominion', primaryCityId: 'CITY_07_CRYSTALLIS', silhouetteUpgrade: 'Precision USD/GLB Geometry Instrument Spire' },
  { code: 'W28', stableId: 'INST_W28_CONSTELLATION_OF_MINDS', name: 'Constellation of Minds', primaryCityId: 'CITY_07_CRYSTALLIS', silhouetteUpgrade: 'Acoustic Listening Harp Policy Sanctuary' },
  { code: 'W29', stableId: 'INST_W29_SOVEREIGN_SHIELD', name: 'Sovereign Shield', primaryCityId: 'CITY_10_SOVEREIGN_CAPITAL', silhouetteUpgrade: 'Constitutional Aegis Bastion' },
];

// ── 10. AUTHORITATIVE PRODUCT CATALOGUE & ECONOMIC ENGINE (ZERO HARDCODED QUOTES, EBAY HARD-BLOCKED) ──
export const AUTHORITATIVE_PRODUCT_CATALOGUE = {
  'PROD-HA-E01-STD': {
    productId: 'PROD-HA-E01-STD',
    title: 'PROVADIA Harmonic Atlas — HA-E01 Bronze Mechanical Sphere (Standalone Scientific Software)',
    lifeType: 'LIFE_1_DIRECT_FIRST_PARTY_SOFTWARE',
    approvedReferenceUsd: 49.00,
    licenseType: 'COMMERCIAL_SINGLE_SEAT_STANDALONE',
    deedEligible: false,
    secondarySaleRequiresProvadia: true,
    qualificationStatus: 'HOLD_PENDING_GUARDIAN_AND_FOUNDER_ACCEPTANCE',
  },
  'PROD-CHRONO-STD': {
    productId: 'PROD-CHRONO-STD',
    title: 'PROVADIA Ancient Gold Chronometer (Life 1 Software)',
    lifeType: 'LIFE_1_DIRECT_FIRST_PARTY_SOFTWARE',
    approvedReferenceUsd: 29.00,
    licenseType: 'COMMERCIAL_SINGLE_SEAT_STANDALONE',
    deedEligible: false,
    secondarySaleRequiresProvadia: true,
    qualificationStatus: 'SIMULATED_CATALOGUE_ONLY',
  },
  'PROD-NFT-GALLERY-01': {
    productId: 'PROD-NFT-GALLERY-01',
    title: 'Aurelia Hanging Arch Collectible Specimen (Life 2 NFT)',
    lifeType: 'LIFE_2_NFT_COLLECTIBLE',
    approvedReferenceUsd: 120.00,
    licenseType: 'NON_COMMERCIAL_DISPLAY_COLLECTIBLE_SEPARATE_FROM_SOFTWARE',
    deedEligible: false,
    secondarySaleRequiresProvadia: true,
    qualificationStatus: 'SIMULATED_NO_MINTING',
  },
  'PROD-ESTATE-DEED-01': {
    productId: 'PROD-ESTATE-DEED-01',
    title: 'Aurelia Harbor Merchant Villa Parcel (Life 3 Virtual Property)',
    lifeType: 'LIFE_3_VIRTUAL_PROPERTY',
    approvedReferenceUsd: 450.00,
    licenseType: 'VIRTUAL_PROPERTY_NO_RENT_NO_INVESTMENT_PROMISE',
    deedEligible: true,
    secondarySaleRequiresProvadia: true,
    qualificationStatus: 'SIMULATED_NO_LIVE_DEED_TRANSFER',
  },
  'PROD-ARTIFACT-ORRERY': {
    productId: 'PROD-ARTIFACT-ORRERY',
    title: 'Solnitsata Halite Table Orrery (Life 4 Interactive Home Artifact)',
    lifeType: 'LIFE_4_INTERACTIVE_ARTIFACT',
    approvedReferenceUsd: 18.00,
    licenseType: 'IN_CITY_INTERACTIVE_HOME_OBJECT',
    deedEligible: false,
    secondarySaleRequiresProvadia: true,
    qualificationStatus: 'SIMULATED_CATALOGUE_ONLY',
  },
};

export function evaluateAuthoritativeQuote({ productId, paymentRail = 'PROVADIA', isMixedCart = false, isSecondaryResale = false, overridePriceUsd = undefined } = {}) {
  // GUARDIAN FIX #10: Reject arbitrary/hardcoded price overrides! Must come strictly from authoritative catalogue.
  if (overridePriceUsd !== undefined && overridePriceUsd !== null) {
    return {
      allowed: false,
      mode: 'SIMULATION_SYNTHETIC_QUOTE_ONLY',
      reasonCode: 'HARDCODED_PRICE_OVERRIDE_FORBIDDEN',
      reason: 'Guardian Economic Correction #10 prohibits hardcoded or caller-supplied prices. Quotes derive strictly from the authoritative product catalogue.',
      liveTransactionExecuted: false,
    };
  }
  const prod = AUTHORITATIVE_PRODUCT_CATALOGUE[productId];
  if (!prod) {
    return {
      allowed: false,
      mode: 'SIMULATION_SYNTHETIC_QUOTE_ONLY',
      reasonCode: 'UNKNOWN_PRODUCT_NOT_IN_AUTHORITATIVE_CATALOGUE',
      reason: `Product "${productId}" is not in the authoritative PROVADIA catalogue.`,
      liveTransactionExecuted: false,
    };
  }

  const rail = String(paymentRail || 'PROVADIA').toUpperCase().trim();

  // GUARDIAN FIX #10: Explicitly BLOCK unapproved payment channels including eBay while qualification remains pending!
  if (rail === 'EBAY') {
    return {
      allowed: false,
      mode: 'SIMULATION_SYNTHETIC_QUOTE_ONLY',
      productId: prod.productId,
      selectedRail: rail,
      reasonCode: 'UNAPPROVED_PAYMENT_CHANNEL_EBAY_BLOCKED',
      reason: 'eBay is blocked while retail channel qualification remains pending. Approved rails for Life 1 direct first-party software are PROVADIA (10% conditional native discount), STRIPE, or PAYPAL (all simulated only).',
      liveTransactionExecuted: false,
    };
  }

  const approvedExternalLife1Rails = ['STRIPE', 'PAYPAL'];
  const allRecognizedApprovedRails = ['PROVADIA', ...approvedExternalLife1Rails];
  if (!allRecognizedApprovedRails.includes(rail)) {
    return {
      allowed: false,
      mode: 'SIMULATION_SYNTHETIC_QUOTE_ONLY',
      productId: prod.productId,
      selectedRail: rail,
      reasonCode: 'UNAPPROVED_PAYMENT_CHANNEL_BLOCKED',
      reason: `Payment rail "${rail}" is not authorized under PROVADIA Native Currency Law.`,
      liveTransactionExecuted: false,
    };
  }

  const eligibleForExternalException = (prod.lifeType === 'LIFE_1_DIRECT_FIRST_PARTY_SOFTWARE') && !isMixedCart && !isSecondaryResale;
  if (rail !== 'PROVADIA' && !eligibleForExternalException) {
    return {
      allowed: false,
      mode: 'SIMULATION_SYNTHETIC_QUOTE_ONLY',
      productId: prod.productId,
      lifeType: prod.lifeType,
      selectedRail: rail,
      reasonCode: 'PROVADIA_CURRENCY_REQUIRED',
      reason: 'Native Currency Law requires PROVADIA exclusively for Life 2/3/4 items, internal services, mixed carts, and all secondary resales.',
      eligibleRails: ['PROVADIA'],
      liveTransactionExecuted: false,
    };
  }

  const discountPct = (eligibleForExternalException && rail === 'PROVADIA') ? 10 : 0;
  const quotedUsdRef = Number((prod.approvedReferenceUsd * (1 - discountPct / 100)).toFixed(2));

  return {
    allowed: true,
    mode: 'SIMULATION_SYNTHETIC_QUOTE_ONLY',
    productId: prod.productId,
    title: prod.title,
    lifeType: prod.lifeType,
    licenseType: prod.licenseType,
    deedEligible: prod.deedEligible,
    selectedRail: rail,
    authoritativeCataloguePriceUsd: prod.approvedReferenceUsd,
    discountPct,
    syntheticQuoteUsdReference: quotedUsdRef,
    eligibleRails: eligibleForExternalException ? ['PROVADIA (10% Conditional Native Discount)', 'STRIPE (Prior Law Approved)', 'PAYPAL (Prior Law Approved)'] : ['PROVADIA'],
    blockedPendingRails: ['EBAY (BLOCKED — Pending Qualification)'],
    commercialRestrictions: 'Simulated only — zero live payment, zero minting, zero deed transfer, zero rent, zero pay-to-win, zero investment promise.',
    liveTransactionExecuted: false,
  };
}
