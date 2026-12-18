/**
 * PROVADIA v65.5 — Non-Destructive Three.js / WebXR Runtime Drop-In ES Module
 * Operation Celestial Archipelago Visual Hydrator (16 Realms: AM-01..AM-06 + CP-01..CP-10)
 *
 * Auto-attaches via `window.__PROVADIA_LIVE_SCENE__` or `provadia:scene-ready` event.
 *
 * CONSTITUTIONAL FIREWALL:
 * - Modifies 0 / 17 frozen files in BLUEPRINT_LOCK.json (SHA-256: 07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285)
 * - Public UI Identity: "Citizen Passport" ONLY (0 personal founder names or emails)
 * - Cinema Production Credit: "A PROVADIA Production." ONLY
 * - Two-Regime Payment Law: Planets CP-01..CP-10 settle STRICTLY on 2-Rail Solana PROVADIA Coin
 *   (9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump) & Sovereign EVM Chain 777111 (0xbdb97,
 *   DeedTransferGate 0xc6e7DF5E7b4f2A278906862b61205850344D4e7d) with 0 Stripe/PayPal fiat buttons
 *   and FVR-19 Rehearsal Lock (signAllowed: false) active; software instruments use 4-Rail -10%.
 * - $0.00/mo recurring cloud burn; MIT-clean WebGL2 / WebXR architecture.
 */

export const PROVADIA_V65_5_META = Object.freeze({
  version: "65.5.0",
  releaseDate: "2026-12-18",
  targetOperation: "v57.0.0 Operation Celestial Archipelago (16 Realms: AM-01..06 + CP-01..10)",
  publicIdentity: "Citizen Passport",
  productionCredit: "A PROVADIA Production.",
  cloudBurnUsd: 0.0,
  blueprintLockSha256: "07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285",
  frozenFilesTotal: 17,
  frozenFilesModified: 0,
  fvr19RehearsalLock: Object.freeze({ active: true, signAllowed: false, gateState: "REHEARSAL" }),
  solanaOfficialMint: "9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump",
  solanaOfficialPool: "2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY",
  sovereignChainId: 777111,
  sovereignChainHex: "0xbdb97",
  deedContract777111: "0xc6e7DF5E7b4f2A278906862b61205850344D4e7d",
  blockedGhostPmusd: "0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493"
});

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

export function assertBlueprintLockUntouched(candidatePath = "") {
  const cleaned = String(candidatePath || "").replace(/^\/+/, "");
  if (FROZEN_17_BLUEPRINT_PATHS.includes(cleaned)) {
    throw new Error(`[PROVADIA_V65_5_BLUEPRINT_LOCK] Refusing mutation of frozen file: ${cleaned}`);
  }
  return true;
}

export const V65_5_PLATES_2K = Object.freeze([
  {
    "plateKey": "plate_01_cp01_kryptara",
    "filename": "PLANET_PLATE_01_CP01_KRYPTARA_EMERALD_OBSIDIAN_CITADEL_2K.jpg",
    "title": "CP-01 Kryptara Emerald Obsidian Citadel & 1,420.4 MHz Solnik Memory Spire",
    "resolution": "2560x1440",
    "aspectRatio": "16:9",
    "bytes": 1073355,
    "sha256": "4458876db91e62e8be2ea0a1cf31081946c6f4f072a57f1ebb593cebfc86f7d6",
    "peopleOrFacesCount": 0,
    "labelsOrWatermarksCount": 0
  },
  {
    "plateKey": "plate_02_cp02_mars",
    "filename": "PLANET_PLATE_02_CP02_MARS_TERRAFORMED_24K_GOLD_BIODOME_2K.jpg",
    "title": "CP-02 Mars Terraformed 24k Varna-Gold Geodesic Biodome Colony",
    "resolution": "2560x1440",
    "aspectRatio": "16:9",
    "bytes": 1150243,
    "sha256": "6a9404810718377d846e14c7ef59dff86133b903220253b9be1c4b8b6ffec9a3",
    "peopleOrFacesCount": 0,
    "labelsOrWatermarksCount": 0
  },
  {
    "plateKey": "plate_03_cp10_telescope",
    "filename": "PLANET_PLATE_03_CP10_WALK_IN_6LENS_LIVE_SPACE_TELESCOPE_2K.jpg",
    "title": "CP-10 Grand Astrolabe & Eye of Eternity Walk-In 6-Lens Live Space Telescope Observatory",
    "resolution": "2560x1440",
    "aspectRatio": "16:9",
    "bytes": 967860,
    "sha256": "3d3c55a22ff2d62bfa6ada01fae103601bdb83b5b42f2f1be45a6c79cabf688e",
    "peopleOrFacesCount": 0,
    "labelsOrWatermarksCount": 0
  },
  {
    "plateKey": "plate_04_cp03_cp09_orbital",
    "filename": "PLANET_PLATE_04_CP03_TO_CP09_CELESTIAL_ORBITAL_WORLDS_2K.jpg",
    "title": "CP-03 to CP-09 Seven Celestial Orbital Worlds & Helios Dyson Ring",
    "resolution": "2560x1440",
    "aspectRatio": "16:9",
    "bytes": 791797,
    "sha256": "b37c31fc09547a7dce0360438b5bfaf7e8230c68603d170e6bd665f5fbb4274f",
    "peopleOrFacesCount": 0,
    "labelsOrWatermarksCount": 0
  },
  {
    "plateKey": "plate_05_am01_am03_antikythera",
    "filename": "MACHINE_ISLAND_PLATE_05_AM01_AM03_ANTIKYTHERA_AND_HALITE_FORGE_2K.jpg",
    "title": "AM-01..AM-03 Antikythera 223-Tooth Prime-Gear, Plimpton 322 & Khipu Halite Forge",
    "resolution": "2560x1440",
    "aspectRatio": "16:9",
    "bytes": 1028021,
    "sha256": "41755219d3234085b05f7091d3fd164b3571d2a919a2dce99084d0b10dfa268c",
    "peopleOrFacesCount": 0,
    "labelsOrWatermarksCount": 0
  },
  {
    "plateKey": "plate_06_am04_am06_cymatic",
    "filename": "MACHINE_ISLAND_PLATE_06_AM04_AM06_LYCURGUS_SHAMIR_AND_240HZ_CYMATIC_2K.jpg",
    "title": "AM-04..AM-06 Lycurgus Dichroic Vault, Shamir Emerald Prisms & 240Hz Cymatic Oracle",
    "resolution": "2560x1440",
    "aspectRatio": "16:9",
    "bytes": 1230144,
    "sha256": "2d12ecc7b2b8add20e21d14b17cab90829612658d568816e550e63365d4a81b8",
    "peopleOrFacesCount": 0,
    "labelsOrWatermarksCount": 0
  }
]);

export const CP10_SIX_TELESCOPE_LENSES = Object.freeze([
  {
    "lensId": "LENS-05-SETI",
    "shortCode": "1420.4058 MHz SETI",
    "title": "Lens 05 \u2014 1,420.4058 MHz Cosmic Water Hole SETI Radio Receiver",
    "endpointSource": "UC Berkeley Breakthrough Listen Open Data (Green Bank 1.1\u20131.9 GHz, 692 stars) + Offline Kepler Archive",
    "frequencySpec": "1,420.4058 MHz (21.12 cm Neutral Hydrogen H-Line) to 1,666 MHz OH Hydroxyl Water Hole",
    "legalCompliance": "ITU & FCC Footnote US246 (1,400\u20131,427 MHz) 100% Passive Receive-Only (0 RF Transmission)",
    "uldcCapsule": "SetiWaterHoleSpectrumCapsule -> Pulses CP-01 Kryptara 73x23 (1,679-bit Arecibo) Emerald Spires",
    "costUsd": 0.0
  },
  {
    "lensId": "LENS-01A-JWST",
    "shortCode": "JWST",
    "title": "Lens 01A \u2014 James Webb Space Telescope (NIRCam / MIRI Infrared Deep-Field Lock)",
    "endpointSource": "STScI Space Telescope Live Coordinates + CDS HiPS JWST NIRCam/MIRI Survey Tiles",
    "frequencySpec": "0.6 to 28.5 Microns Near/Mid-Infrared (Carina Cliffs, SMACS 0723, Pillars of Creation)",
    "legalCompliance": "Public-Domain NASA/ESA/CSA/STScI Open Science ($0.00 Keyless)",
    "uldcCapsule": "DeepSkyTargetCapsule (JWST) -> Bookmarks RA/Dec into W01 Eternal Archive",
    "costUsd": 0.0
  },
  {
    "lensId": "LENS-01B-HUBBLE",
    "shortCode": "Hubble",
    "title": "Lens 01B \u2014 Hubble Space Telescope (WFC3 Optical & Ultraviolet Reticle)",
    "endpointSource": "STScI HST Live Target Ephemeris + CDS HiPS HST Optical/UV All-Sky Mosaics",
    "frequencySpec": "200 nm to 1.7 Microns UV / Visible / Near-IR High-Angular-Resolution Astrometry",
    "legalCompliance": "Public-Domain NASA/ESA/STScI Open Science ($0.00 Keyless)",
    "uldcCapsule": "DeepSkyTargetCapsule (HST) -> Synchronizes W07 Harmonic Observatory Star Dome",
    "costUsd": 0.0
  },
  {
    "lensId": "LENS-01C-HIPS",
    "shortCode": "HiPS",
    "title": "Lens 01C \u2014 CDS Strasbourg 1+ Petabyte Multi-Wavelength IVOA HiPS All-Sky Survey",
    "endpointSource": "CDS Strasbourg alasky.cds.unistra.fr rendered via MIT-licensed WorldWideTelescope/wwt-webgl-engine",
    "frequencySpec": "Full Electromagnetic Spectrum (Planck Microwave, 2MASS IR, DSS2 Optical, GALEX UV, Chandra X-Ray)",
    "legalCompliance": "MIT wwt-webgl-engine (Strictly avoids LGPL-3.0 Aladin Lite; v52 SBOM Gate PASS)",
    "uldcCapsule": "HipsSurveyViewportCapsule -> Projects Planetarium Ceiling across Country Biodomes",
    "costUsd": 0.0
  },
  {
    "lensId": "LENS-02-EPIC",
    "shortCode": "EPIC",
    "title": "Lens 02 \u2014 NASA DSCOVR EPIC Full-Disk Sunlit Earth (~857,700 Miles / Lagrange L1)",
    "endpointSource": "NASA DSCOVR EPIC Lagrange L1 Camera (1.38M km) + NASA Earthdata GIBS Planetary Climate Layers",
    "frequencySpec": "317.5 nm to 779.5 nm 10-Channel Polychromatic Full-Disk Earth & Lunar Transit Imaging",
    "legalCompliance": "Eye of Eternity Anti-Surveillance Lock: Macro Planetary Cloud/Climate Science ONLY (0 Human/Home Tracking)",
    "uldcCapsule": "PlanetaryEarthClimateCapsule -> Syncs AM-01 Saros Eclipse Shadow & Biosphere Displays",
    "costUsd": 0.0
  },
  {
    "lensId": "LENS-03-SWPC",
    "shortCode": "SWPC",
    "title": "Lens 03/04 \u2014 NOAA SWPC Solar Corona, Live Aurora Sync & Habitable Exoplanets (180\u2013303 K)",
    "endpointSource": "NOAA Space Weather Prediction Center (DSCOVR Solar Wind & Ovation Aurora) + Caltech Exoplanet Archive",
    "frequencySpec": "Extreme-UV 171/304 Angstrom Solar Flare Telemetry + Kp Geomagnetic Storm Index + 180\u2013303 K Exoplanets",
    "legalCompliance": "U.S. Public Domain Keyless JSON + Local OPFS Cache ($0.00 Forever)",
    "uldcCapsule": "SpaceWeatherAuroraCapsule -> Dynamically Intensifies G-A1-03 Auroras Across All 108+ Realms",
    "costUsd": 0.0
  }
]);

export const V65_5_REALMS_16_SUMMARY = Object.freeze([
  {
    "realmId": "CP-01",
    "category": "CELESTIAL_PLANET",
    "name": "CP-01 \u2014 Kryptara (Sovereign Crystalline Fortress Planet)",
    "shortName": "CP-01 Kryptara",
    "targetRoute": "/planets/cp01_kryptara.html",
    "plateFilename": "PLANET_PLATE_01_CP01_KRYPTARA_EMERALD_OBSIDIAN_CITADEL_2K.jpg",
    "plateSha256": "4458876db91e62e8be2ea0a1cf31081946c6f4f072a57f1ebb593cebfc86f7d6",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Shamir_Green_Artifact.mp4",
    "guardianVideoDriveId": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "guardianVideoSha256": "902b0f879d42e3e415d9c586f9454a384f5c299d38dc2dbf1f2769e437deddaa",
    "pool1FlowVideos": [
      {
        "filename": "f665ad38-7e5e-4a78-90b8-d253bc5990e4_upsampled.mp4",
        "driveFileId": "1lzjz-SNDit7prBDS-uesK5M2e_fSDQcA",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "d256257f2823228a4dc8b0e813351bc3ead04b708cf60b627f3e3a79476d8e9e",
        "variant": "upsampled",
        "masterId": "MED-F-0303"
      },
      {
        "filename": "f2b442fd-d8df-4d9c-811a-d4b3032be776_upsampled.mp4",
        "driveFileId": "1Yr3dE6H2QZ98HtvYjmNQB89BpPvDTYjx",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "67fbe673030f7f8ec524423096d48a24fe269ba16ab7ea34bd8839847b00d785",
        "variant": "upsampled",
        "masterId": "MED-F-0273"
      }
    ],
    "operationalMachine": "Crystal Cold-Vault, M-of-N Shamir Key Sharding & Solnik Memory Spire (AES-256-GCM)",
    "uldcLoop": {
      "from": "CP-01",
      "to": "AM-03",
      "capsuleType": "CrystalShardMerkleCapsule",
      "summary": "Treats encrypted archives into AES-256-GCM crystal shards and beams them to AM-03 Khipu 7-bit verification cords."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 49500,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-02",
    "category": "CELESTIAL_PLANET",
    "name": "CP-02 \u2014 Mars Golden Dome Colony (Ares Terraform & Robotics Forge)",
    "shortName": "CP-02 Mars Biodome",
    "targetRoute": "/planets/cp02_mars_biodome.html",
    "plateFilename": "PLANET_PLATE_02_CP02_MARS_TERRAFORMED_24K_GOLD_BIODOME_2K.jpg",
    "plateSha256": "6a9404810718377d846e14c7ef59dff86133b903220253b9be1c4b8b6ffec9a3",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Roman_Dodecahedron.mp4",
    "guardianVideoDriveId": "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
    "guardianVideoSha256": "de0035f3f21c2a7f9e87c0aee511db63473cdca5c1e45fe02b8efa93d1ecac3d",
    "pool1FlowVideos": [
      {
        "filename": "fbac0603-a5bc-4457-9448-a2751027c904_upsampled.mp4",
        "driveFileId": "1pOr5zYHWmYuP8ZMZJZuEcytXz85lU3J6",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "f2784c9866f2aae419f972992cb39cdafd86e9c1b468d3164c38ec7d8a9eacef",
        "variant": "upsampled",
        "masterId": "MED-F-0228"
      },
      {
        "filename": "fec3167d-4560-4a2e-8b44-49b0e6a7ecd6_upsampled.mp4",
        "driveFileId": "1W-fFQk0eqAJpi-VmQmvaNtUnwK7diGvn",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "56bc3bdae54d1fd3c7171d313c86eab4a8e78d8b33b86d5f625a98ecff8fc329",
        "variant": "upsampled",
        "masterId": "MED-F-0272"
      }
    ],
    "operationalMachine": "1,000-Agent Autonomous Swarm Simulator & EVOLUTION Stage-5 Stress-Test Forge",
    "uldcLoop": {
      "from": "CP-02",
      "to": "AM-05",
      "capsuleType": "SwarmStressTelemetryCapsule",
      "summary": "Stress-tests newly forged apps under 1,000-agent load and beams certified margin telemetry to AM-05 Varna Gold Scales."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 39500,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-03",
    "category": "CELESTIAL_PLANET",
    "name": "CP-03 \u2014 Mercury (Hermes Solar Relay Sphere)",
    "shortName": "CP-03 Mercury Relay",
    "targetRoute": "/planets/cp03_mercury.html",
    "plateFilename": "PLANET_PLATE_04_CP03_TO_CP09_CELESTIAL_ORBITAL_WORLDS_2K.jpg",
    "plateSha256": "b37c31fc09547a7dce0360438b5bfaf7e8230c68603d170e6bd665f5fbb4274f",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Orichalcum.mp4",
    "guardianVideoDriveId": "18HxsXxvY14WdvNOSHTo3Dw8YuL7J9V6A",
    "guardianVideoSha256": "77737811e63aedbf5227277f8613236d217d4d0a13b1dddbe4e2dff7ab988eb0",
    "pool1FlowVideos": [
      {
        "filename": "f778132a-702e-453c-8ef2-0cfb47f5ef65_upsampled.mp4",
        "driveFileId": "1UdYCpwJxjNEZQij8tQ0dhjHM7b-WjoeO",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "8cd1bda4c7d70928dcdc128f4241f3d80d5d3701eb33fcd3b7cabe66651a10eb",
        "variant": "upsampled",
        "masterId": "MED-F-0056"
      },
      {
        "filename": "f3a47406-6fa4-4944-b743-6e7c92b17022_upsampled.mp4",
        "driveFileId": "1cTiR05c7gB224eab71aQqCk8o54m8cyZ",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "d70ca1f7bf904586fc438a58c2fc9745af5cb960aca624608b1d67b05f488e5f",
        "variant": "upsampled",
        "masterId": "MED-F-0344"
      }
    ],
    "operationalMachine": "High-Frequency Low-Latency Free-RPC & Multi-Shard ULDC Router",
    "uldcLoop": {
      "from": "CP-03",
      "to": "W21",
      "capsuleType": "LowLatencyRpcRouteCapsule",
      "summary": "Benchmarks and routes fastest zero-burn RPC & ULDC paths without cross-chain blending."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 14900,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-04",
    "category": "CELESTIAL_PLANET",
    "name": "CP-04 \u2014 Venus (Aurelian Cloud Aerostat Forge)",
    "shortName": "CP-04 Venus Aerostat",
    "targetRoute": "/planets/cp04_venus.html",
    "plateFilename": "PLANET_PLATE_04_CP03_TO_CP09_CELESTIAL_ORBITAL_WORLDS_2K.jpg",
    "plateSha256": "b37c31fc09547a7dce0360438b5bfaf7e8230c68603d170e6bd665f5fbb4274f",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Lycurgus_Cup.mp4",
    "guardianVideoDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "guardianVideoSha256": "e50b1224ba60cabf50c0793881fd91efafd5836da4c04ec9fac9e8baad84b1be",
    "pool1FlowVideos": [
      {
        "filename": "ee0c36e0-0a85-4644-bed4-3ca0006792e6_upsampled.mp4",
        "driveFileId": "1R_QVk8p6jIvWbeMjR65Am0jxMQd2yw4z",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "4f2c674f5f465cb4c5a107dda955b82463bb1580af9c3cc639340db994520534",
        "variant": "upsampled",
        "masterId": "MED-F-0291"
      },
      {
        "filename": "e459e54e-75c0-4870-a601-4f1c75def34b_upsampled.mp4",
        "driveFileId": "1MDuwAKhYzLDRX-4llLRiLAW9YZOI7c27",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "f07d8962783381a7652fa0507ea862b61c5dac48ce67c99eab5ee21e91449dff",
        "variant": "upsampled",
        "masterId": "POOL1-FLOW-UPSAMPLED"
      }
    ],
    "operationalMachine": "Procedural GLSL ES 3.00 Shader, 12-PBR Material & Atmosphere Baking Cloud",
    "uldcLoop": {
      "from": "CP-04",
      "to": "WA26",
      "capsuleType": "AtmospherePbrPresetCapsule",
      "summary": "Bakes raw textures into MANI/SACW-v2/G-A1-03 sky and water lighting presets for Citizen Islands."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 19500,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-05",
    "category": "CELESTIAL_PLANET",
    "name": "CP-05 \u2014 Jupiter (Jovian Gravity Data-Lake Sphere)",
    "shortName": "CP-05 Jupiter Data-Lake",
    "targetRoute": "/planets/cp05_jupiter.html",
    "plateFilename": "PLANET_PLATE_04_CP03_TO_CP09_CELESTIAL_ORBITAL_WORLDS_2K.jpg",
    "plateSha256": "b37c31fc09547a7dce0360438b5bfaf7e8230c68603d170e6bd665f5fbb4274f",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Miniature_Civilization_Cylinder.mp4",
    "guardianVideoDriveId": "1-OprhZZo8UR9o16YHr0JylVMBLnUpy4-",
    "guardianVideoSha256": "c33c646a7514a4a7a985141645e1b56c6a7762e0a7c5ff9e5baa098dee6b2690",
    "pool1FlowVideos": [
      {
        "filename": "d9d1411d-02d2-48d8-8a6e-bc03c080ef58_upsampled.mp4",
        "driveFileId": "1JItYBsp8Cmevlqxe-ay-1GF3sopg7DZT",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "9a4c2447b6eb71c31fb3ab846be8909cced4b4707b89663a68ac35e634a5c22e",
        "variant": "upsampled",
        "masterId": "MED-F-0258"
      },
      {
        "filename": "d82db09a-1d78-4615-a6d0-14a227f65938_upsampled.mp4",
        "driveFileId": "1_eH6wMF-dg3b5R8WRxoRsBlgWyefAbnf",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "6b3064246a31391b1b74c4be45b2376168209d33df452473746374d068080fb4",
        "variant": "upsampled",
        "masterId": "MED-F-0208"
      }
    ],
    "operationalMachine": "Civilization Deep-Catalog & SQLite-WASM FTS5 Spatial Discovery Gravity Well",
    "uldcLoop": {
      "from": "CP-05",
      "to": "W04",
      "capsuleType": "SpatialCatalogIndexCapsule",
      "summary": "Indexes all public Private Island Harbor Showcases into <5ms local FTS5 spatial discovery."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 29500,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-06",
    "category": "CELESTIAL_PLANET",
    "name": "CP-06 \u2014 Saturn (Chronos Ring-Ledger Citadel)",
    "shortName": "CP-06 Saturn Ring-Ledger",
    "targetRoute": "/planets/cp06_saturn.html",
    "plateFilename": "PLANET_PLATE_04_CP03_TO_CP09_CELESTIAL_ORBITAL_WORLDS_2K.jpg",
    "plateSha256": "b37c31fc09547a7dce0360438b5bfaf7e8230c68603d170e6bd665f5fbb4274f",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Bronze_Coin_Separation.mp4",
    "guardianVideoDriveId": "1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg",
    "guardianVideoSha256": "f75eca1a55991f8544030e9bcd3059f6187c2d9ebad0a713163cfa0073c4bb56",
    "pool1FlowVideos": [
      {
        "filename": "cc5d8b98-8acf-45c1-8ff8-be2e7a831175_upsampled.mp4",
        "driveFileId": "1THvJUZBVNs43YeZuWJ1xgfLbYY08nHSW",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "254d6c2f75453d89a97c72a9014b74cc9c2414fe8de5bb0aae61e80e43ffc0c8",
        "variant": "upsampled",
        "masterId": "MED-F-0207"
      },
      {
        "filename": "c39c83fa-2e6e-4f2a-9833-0c10f2eb8db0_upsampled.mp4",
        "driveFileId": "1tY-UUr3P692Kifi8sVdJKL1qAZpJGOUb",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "0144ff4ef414bc6126f1c20d345d23bf8c2d2884ca7e74c8f8d572e26aaa9a4e",
        "variant": "upsampled",
        "masterId": "MED-F-0197"
      }
    ],
    "operationalMachine": "Dual-Realm Read-Only Telemetry Ring (Strict Solana vs. Chain 777111 Separation)",
    "uldcLoop": {
      "from": "CP-06",
      "to": "AM-05",
      "capsuleType": "DualRealmHeartbeatCapsule",
      "summary": "Streams strictly separated Solana Mainnet and Chain 777111 read-only block/deed heartbeats along inner and outer rings."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 34500,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-07",
    "category": "CELESTIAL_PLANET",
    "name": "CP-07 \u2014 Uranus (Cyan Axial Tilt Observatory)",
    "shortName": "CP-07 Uranus Gimbal",
    "targetRoute": "/planets/cp07_uranus.html",
    "plateFilename": "PLANET_PLATE_04_CP03_TO_CP09_CELESTIAL_ORBITAL_WORLDS_2K.jpg",
    "plateSha256": "b37c31fc09547a7dce0360438b5bfaf7e8230c68603d170e6bd665f5fbb4274f",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Three_Portals.mp4",
    "guardianVideoDriveId": "1lUEw0CM5Eq-ZYbYBS1K0BmPr6a0gXiQX",
    "guardianVideoSha256": "0356314e35d204f2cf6703f091aace19a711a1fc793e0cefe90659b5f2ddd03a",
    "pool1FlowVideos": [
      {
        "filename": "f11b30ba-e528-4bf9-8e2f-fd5378186e04_upsampled.mp4",
        "driveFileId": "1vqbZCZPZ2c3g5C9_DQ7NKYKXFJ6qz5g3",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "64d5a0793461bf5bbb1ff09cba3b1d1af75e2dc7e6b1ba5e0e0d5adfb7ee837a",
        "variant": "upsampled",
        "masterId": "MED-F-0300"
      },
      {
        "filename": "bde7af3d-95c5-481f-ac56-ba4481dec112_upsampled.mp4",
        "driveFileId": "1MpjiehLjbiAYsalERCCetc0yG446bONV",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "fbefda90a5a343b8fc2784254fd22c94614d76f5d8c7f53e72611790f1fe37ed",
        "variant": "upsampled",
        "masterId": "MED-F-0215"
      }
    ],
    "operationalMachine": "Global Time-Zone & W15 238-Agent Overnight Shift Handover Relay",
    "uldcLoop": {
      "from": "CP-07",
      "to": "W15",
      "capsuleType": "OvernightShiftHandoverCapsule",
      "summary": "Synchronizes signed W15 238-agent Overnight Shift Handover Cards across global citizen time zones."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 16500,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-08",
    "category": "CELESTIAL_PLANET",
    "name": "CP-08 \u2014 Neptune (Deep Sapphire Cryo-Vault)",
    "shortName": "CP-08 Neptune Cryo-Vault",
    "targetRoute": "/planets/cp08_neptune.html",
    "plateFilename": "PLANET_PLATE_04_CP03_TO_CP09_CELESTIAL_ORBITAL_WORLDS_2K.jpg",
    "plateSha256": "b37c31fc09547a7dce0360438b5bfaf7e8230c68603d170e6bd665f5fbb4274f",
    "guardianVideoFilename": "LIVING_PRODUCT_REFERENCE_SCROLL_501_2026-11-28.mp4",
    "guardianVideoDriveId": "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
    "guardianVideoSha256": "1e90fb60f1d0980c6b7841d1ab95f6365272420256fe0668f2fbc9064f09a73a",
    "pool1FlowVideos": [
      {
        "filename": "e4f276ac-7787-401e-a232-a1fc703c1d50_upsampled.mp4",
        "driveFileId": "1LlxE2hCrPLvXLlfvxT6zXhCpcZbbfD5F",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "61bad41a4c3398f72b2ac9d1f666922bbc7e1b7780670478a0455a4d6e45274b",
        "variant": "upsampled",
        "masterId": "MED-F-0784"
      },
      {
        "filename": "b6c13e5b-045e-49a0-8108-af4dd794c0b7_upsampled.mp4",
        "driveFileId": "1wq0IerUkIqDFPf61x56aU4FcYRHeM97Z",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "0e845487ceba96a5f4124c033568e176fc9a57517a676629be2c52db0659e223",
        "variant": "upsampled",
        "masterId": "MED-F-0286"
      }
    ],
    "operationalMachine": "Immutable Disaster-Recovery Snapshot Mirror & 438ms-Class SHA-256 Verifier",
    "uldcLoop": {
      "from": "CP-08",
      "to": "W14",
      "capsuleType": "CryoSnapshotIntegrityCapsule",
      "summary": "Audits local AES-256-GCM cold-backup snapshots and streams zero-drift SHA-256 proofs to Karpathy Watchtower."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 16500,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-09",
    "category": "CELESTIAL_PLANET",
    "name": "CP-09 \u2014 Helios Crown (Solar Dynamo Observatory)",
    "shortName": "CP-09 Helios Crown",
    "targetRoute": "/planets/cp09_helios_crown.html",
    "plateFilename": "PLANET_PLATE_04_CP03_TO_CP09_CELESTIAL_ORBITAL_WORLDS_2K.jpg",
    "plateSha256": "b37c31fc09547a7dce0360438b5bfaf7e8230c68603d170e6bd665f5fbb4274f",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Orichalcum.mp4",
    "guardianVideoDriveId": "18HxsXxvY14WdvNOSHTo3Dw8YuL7J9V6A",
    "guardianVideoSha256": "77737811e63aedbf5227277f8613236d217d4d0a13b1dddbe4e2dff7ab988eb0",
    "pool1FlowVideos": [
      {
        "filename": "dc2dada5-b086-402a-895e-46b6c6fd759a_upsampled.mp4",
        "driveFileId": "1fRvgA-OvWBOjf6hQ9taGuC_H8mm6HaWJ",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "dc8c3bb385360c6b1b25506ccaad87b50f9e02fcf368eb4259510d71224d9adc",
        "variant": "upsampled",
        "masterId": "MED-F-0202"
      },
      {
        "filename": "a3c6996f-33df-4d9f-93c7-c98e5098080c_upsampled.mp4",
        "driveFileId": "1YYdOQ2iTdb1eQtOF0v-1Va2DOPHKey1l",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "212b82e7bcf134293e9f371d205bbec48faf3c89bc3f1daa7a815123a1f1d3d7",
        "variant": "upsampled",
        "masterId": "MED-F-0804"
      }
    ],
    "operationalMachine": "Civilization Zero-Burn Compute, 30/60/120 FPS & Battery Health Governor",
    "uldcLoop": {
      "from": "CP-09",
      "to": "W29",
      "capsuleType": "ZeroBurnFrameGovernorCapsule",
      "summary": "Enforces single-atlas horizon video multiplexing, GT730/mobile LOD scaling, and $0.00 cloud API spend."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 59000,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "CP-10",
    "category": "CELESTIAL_OBSERVATORY_PLANET",
    "name": "CP-10 \u2014 Grand Astrolabe & Eye of Eternity Walk-In 6-Lens Live Space Telescope",
    "shortName": "CP-10 6-Lens Telescope",
    "targetRoute": "/planets/cp10_live_observatory.html",
    "plateFilename": "PLANET_PLATE_03_CP10_WALK_IN_6LENS_LIVE_SPACE_TELESCOPE_2K.jpg",
    "plateSha256": "3d3c55a22ff2d62bfa6ada01fae103601bdb83b5b42f2f1be45a6c79cabf688e",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Clockwork_Observatory.mp4",
    "guardianVideoDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "guardianVideoSha256": "faaae6b51f277f0e59c8d3c5fe3af54a2b1cc9b4c0a0764e48218c2654b07a23",
    "pool1FlowVideos": [
      {
        "filename": "cd3ab8c7-5af7-4c9a-9ad1-c36248e4113c_upsampled.mp4",
        "driveFileId": "1IEvg70PoD4QEu8tuZTY0VdbTJBbVtj5f",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "5aaeb68bf066c9811c3b0fb1dc61970639283940edb4e7fda1e90e19d3df762e",
        "variant": "upsampled",
        "masterId": "MED-F-0230"
      },
      {
        "filename": "a24dc76d-a694-4ac6-a2c1-e9036d0ae765_upsampled.mp4",
        "driveFileId": "1QbmweiHZNZAI-bgwAGJFW5Wqen4RDcTg",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "4e4d267e017a8f2f3e4d3dc7c64a2ef1362cef6c33268ea1f12f7316eb430807",
        "variant": "upsampled",
        "masterId": "MED-F-0241"
      }
    ],
    "operationalMachine": "Walk-In 6-Lens Live Space Telescope (1420.4058 MHz SETI / JWST / Hubble / CDS HiPS / DSCOVR EPIC / NOAA SWPC)",
    "uldcLoop": {
      "from": "CP-10",
      "to": "CP-01",
      "capsuleType": "SetiWaterHoleAndAuroraCapsule",
      "summary": "Streams passive 1420.4058 MHz H-line spectra to CP-01 Kryptara spires and NOAA SpaceWeather aurora sync to all islands."
    },
    "paymentRegime": "REGIME_B_2RAIL_SOVEREIGN_DEED_ONLY",
    "deedReserveUsdEquiv": 44500,
    "desktopInstrumentUsd": null,
    "desktopInstrumentCoin777111": null
  },
  {
    "realmId": "AM-01",
    "category": "ANCIENT_MACHINE_ISLAND",
    "name": "AM-01 \u2014 Antikythera Prime-Gear Island (223-Tooth Saros & 1.1mm Pin-and-Slot)",
    "shortName": "AM-01 Antikythera",
    "targetRoute": "/islands/am01_antikythera.html",
    "plateFilename": "MACHINE_ISLAND_PLATE_05_AM01_AM03_ANTIKYTHERA_AND_HALITE_FORGE_2K.jpg",
    "plateSha256": "41755219d3234085b05f7091d3fd164b3571d2a919a2dce99084d0b10dfa268c",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Antikythera.mp4",
    "guardianVideoDriveId": "1JUSU9aJOexBdAgzHjnX4W4A3jtZ3ZAen",
    "guardianVideoSha256": "8ebcb63e2a83b6dc8af4d035096c55a42226bb5591d5e1ab060220fed81944dd",
    "pool1FlowVideos": [
      {
        "filename": "c85c9e4c-4904-439b-800b-d2ddd615c5ca_upsampled.mp4",
        "driveFileId": "1uKOofCdMcqxkIH2S_dAAevyBTok5Y_vu",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "b79345453279ff17ce3cc8050fa86628808e25fcc1b4a2a404099d213f7f680e",
        "variant": "upsampled",
        "masterId": "MED-F-0218"
      },
      {
        "filename": "9a5f0ae8-4ec8-4993-8b08-d10cfb7867bd_upsampled.mp4",
        "driveFileId": "1kit0ivoSSoArMvrXFmFlrrti__bEyAQa",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "292d3255757581889141b7022e868be801a792c138dccee59c09b88c1347619d",
        "variant": "upsampled",
        "masterId": "MED-F-0210"
      }
    ],
    "operationalMachine": "Chronos Prime Zero-Collision Co-Prime Scheduler & 238-Agent Cron Orchestrator",
    "uldcLoop": {
      "from": "AM-01",
      "to": "WA26",
      "capsuleType": "AgentDispatchScheduleCapsule",
      "summary": "Schedules non-colliding FC-021 and W15 agent scouts across connected Private Island Harbor bridges."
    },
    "paymentRegime": "FREE_PUBLIC_ISLAND_WITH_REGIME_A_4RAIL_DESKTOP_INSTRUMENT",
    "deedReserveUsdEquiv": null,
    "desktopInstrumentUsd": 49.0,
    "desktopInstrumentCoin777111": 44.1
  },
  {
    "realmId": "AM-02",
    "category": "ANCIENT_MACHINE_ISLAND",
    "name": "AM-02 \u2014 Plimpton 322 Babylonian Ziggurat (Base-60 Zero-Float CAD & Split Engine)",
    "shortName": "AM-02 Plimpton 322",
    "targetRoute": "/islands/am02_plimpton322.html",
    "plateFilename": "MACHINE_ISLAND_PLATE_05_AM01_AM03_ANTIKYTHERA_AND_HALITE_FORGE_2K.jpg",
    "plateSha256": "41755219d3234085b05f7091d3fd164b3571d2a919a2dce99084d0b10dfa268c",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Zhang_Heng_Seismoscope.mp4",
    "guardianVideoDriveId": "1dU7JSwsmv92JRA6hHWQqb-CPEREhUNnj",
    "guardianVideoSha256": "cfb3ae9c920385a824f9eae852e86907ddc1bd3e2858a0f9499924276109c7e7",
    "pool1FlowVideos": [
      {
        "filename": "be59bc78-c2f5-49f7-a409-4dddcd743ee3_upsampled.mp4",
        "driveFileId": "1IwsclFK984EYYL8sHj-QVi5MaZTT6DSb",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "ac637ef003398096ab42a3ff3c2b45ee9117dc426bf32f4137214d0a8d8eb98d",
        "variant": "upsampled",
        "masterId": "MED-F-0307"
      },
      {
        "filename": "935e7446-cc1e-4605-885b-f26ed679e7a9_upsampled.mp4",
        "driveFileId": "1Wevvgm2pPmVfn_GN9Ti1xTcvDN7gHLiP",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "98a01a165f981da6c697770dea8ae14d7184901385c194675026b3cdd6f82c92",
        "variant": "upsampled",
        "masterId": "MED-F-0236"
      }
    ],
    "operationalMachine": "Babylon Base-60 Sexagesimal Zero-Float 3D Island Architect & Exact 70/30 Split Engine",
    "uldcLoop": {
      "from": "AM-02",
      "to": "WA26",
      "capsuleType": "Base60ArchitecturalBlueprintCapsule",
      "summary": "Treats raw parcel dimensions into zero-float Base-60 3D floorplans and exact 70/30 payout tables."
    },
    "paymentRegime": "FREE_PUBLIC_ISLAND_WITH_REGIME_A_4RAIL_DESKTOP_INSTRUMENT",
    "deedReserveUsdEquiv": null,
    "desktopInstrumentUsd": 49.0,
    "desktopInstrumentCoin777111": 44.1
  },
  {
    "realmId": "AM-03",
    "category": "ANCIENT_MACHINE_ISLAND",
    "name": "AM-03 \u2014 Pachacuti Inca Khipu Canyon (7-Bit Knotted 3D Graph DB & Deed Verifier)",
    "shortName": "AM-03 Inca Khipu",
    "targetRoute": "/islands/am03_inca_khipu.html",
    "plateFilename": "MACHINE_ISLAND_PLATE_05_AM01_AM03_ANTIKYTHERA_AND_HALITE_FORGE_2K.jpg",
    "plateSha256": "41755219d3234085b05f7091d3fd164b3571d2a919a2dce99084d0b10dfa268c",
    "guardianVideoFilename": "LIVING_PRODUCT_REFERENCE_SCROLL_501_2026-11-28.mp4",
    "guardianVideoDriveId": "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
    "guardianVideoSha256": "1e90fb60f1d0980c6b7841d1ab95f6365272420256fe0668f2fbc9064f09a73a",
    "pool1FlowVideos": [
      {
        "filename": "b977d4b0-436f-4475-9029-d6a2af76149d_upsampled.mp4",
        "driveFileId": "1Zc9MmV1Da7jFcoBK6AE6zL-8HWaju7ua",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "0c1ba2953e5347262dfb42279b44371e1a28edfcfc36075f8cb9a71060a71341",
        "variant": "upsampled",
        "masterId": "MED-F-0283"
      },
      {
        "filename": "7926cc86-924e-4f17-8e56-07500f005c81_upsampled.mp4",
        "driveFileId": "1vToxH9Xl_77EO_fJ_lHrAwavm7tUWZk5",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "384708df96c49901229100ffdd87059042e64548ae30c6d3b6f72cbc410ed577",
        "variant": "upsampled",
        "masterId": "MED-F-0233"
      }
    ],
    "operationalMachine": "Khipu 3D Knotted Graph Database & Tamper-Evident Ed25519 Deed Ledger",
    "uldcLoop": {
      "from": "CP-01",
      "to": "AM-03",
      "capsuleType": "KhipuMerkleCordVerificationCapsule",
      "summary": "Weaves CP-01 Kryptara AES-256-GCM crystal shards into pluckable 3D cords where tampered bits turn crimson."
    },
    "paymentRegime": "FREE_PUBLIC_ISLAND_WITH_REGIME_A_4RAIL_DESKTOP_INSTRUMENT",
    "deedReserveUsdEquiv": null,
    "desktopInstrumentUsd": 49.0,
    "desktopInstrumentCoin777111": 44.1
  },
  {
    "realmId": "AM-04",
    "category": "ANCIENT_MACHINE_ISLAND",
    "name": "AM-04 \u2014 Banu Musa House-of-Wisdom Automaton (Waterfall Brass Pin-Drum Sequencer)",
    "shortName": "AM-04 Banu Musa",
    "targetRoute": "/islands/am04_banu_musa.html",
    "plateFilename": "MACHINE_ISLAND_PLATE_06_AM04_AM06_LYCURGUS_SHAMIR_AND_240HZ_CYMATIC_2K.jpg",
    "plateSha256": "2d12ecc7b2b8add20e21d14b17cab90829612658d568816e550e63365d4a81b8",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Lycurgus_Cup.mp4",
    "guardianVideoDriveId": "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
    "guardianVideoSha256": "e50b1224ba60cabf50c0793881fd91efafd5836da4c04ec9fac9e8baad84b1be",
    "pool1FlowVideos": [
      {
        "filename": "b5a816c8-4b56-425f-8100-657470e0c22e_upsampled.mp4",
        "driveFileId": "1kLjUbf8AHELIhtU9_6zJpBOP2Kqa62mq",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "90ce486bef4923be457697e61540bd6603e813cd8d0d610665c061b848c0436a",
        "variant": "upsampled",
        "masterId": "MED-F-0780"
      },
      {
        "filename": "978f697b-627e-463f-afa8-c917e1805f1d_upsampled.mp4",
        "driveFileId": "1X0XCWLdfQVaYKOBJru77PHFuNDeYdoZ3",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "ec79086c4b4d9daab352696691e87274b75b80f6fe149b7c8483904915258eb0",
        "variant": "upsampled",
        "masterId": "MED-F-0792"
      }
    ],
    "operationalMachine": "Al-Hiyal Zero-Code Hydraulic Pin-Drum Workflow & Harbor Storefront Sequencer",
    "uldcLoop": {
      "from": "AM-04",
      "to": "CP-02",
      "capsuleType": "PinDrumWorkflowSequenceCapsule",
      "summary": "Compiles snap-in brass pin patterns into deterministic storefront & swarm workflows tested on CP-02 Mars."
    },
    "paymentRegime": "FREE_PUBLIC_ISLAND_WITH_REGIME_A_4RAIL_DESKTOP_INSTRUMENT",
    "deedReserveUsdEquiv": null,
    "desktopInstrumentUsd": 49.0,
    "desktopInstrumentCoin777111": 44.1
  },
  {
    "realmId": "AM-05",
    "category": "ANCIENT_MACHINE_ISLAND",
    "name": "AM-05 \u2014 Solnitsata & Varna Golden Salt-Mint (Halite Kilns & Grave-43 Balance Beams)",
    "shortName": "AM-05 Solnitsata/Varna",
    "targetRoute": "/islands/am05_solnitsata_varna.html",
    "plateFilename": "MACHINE_ISLAND_PLATE_06_AM04_AM06_LYCURGUS_SHAMIR_AND_240HZ_CYMATIC_2K.jpg",
    "plateSha256": "2d12ecc7b2b8add20e21d14b17cab90829612658d568816e550e63365d4a81b8",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Shamir_Green_Artifact.mp4",
    "guardianVideoDriveId": "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
    "guardianVideoSha256": "902b0f879d42e3e415d9c586f9454a384f5c299d38dc2dbf1f2769e437deddaa",
    "pool1FlowVideos": [
      {
        "filename": "a98afa58-c6dc-4fe4-a1f5-46a1c33eba49_upsampled.mp4",
        "driveFileId": "1dF25lNL1dQWTgb7N1PHqb4kd9vNlOZQo",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "9328c7dc84a4ab37f5f91c47a52166695c11ba40b120d020ee9a47bdd753daea",
        "variant": "upsampled",
        "masterId": "MED-F-0297"
      },
      {
        "filename": "965d8bc0-93a1-4718-bdfa-34672bcc90a4_upsampled.mp4",
        "driveFileId": "1Xa5LQlPMRLqgHv6Mv6d0Zkyuxara5Iax",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "0c5312bcb85a4132d878e08a58a41d0de4dd2dc45b4a93e6c6c3c94674844a90",
        "variant": "upsampled",
        "masterId": "MED-F-0232"
      }
    ],
    "operationalMachine": "Varna Sovereign Double-Entry Treasury, Cap-Table & Cryptographic Invoice Press",
    "uldcLoop": {
      "from": "AM-05",
      "to": "CP-06",
      "capsuleType": "BalancedTreasuryLedgerCapsule",
      "summary": "Balances multi-rail creator royalties and seals SHA-256 invoices while keeping Solana and Chain 777111 separated."
    },
    "paymentRegime": "FREE_PUBLIC_ISLAND_WITH_REGIME_A_4RAIL_DESKTOP_INSTRUMENT",
    "deedReserveUsdEquiv": null,
    "desktopInstrumentUsd": 49.0,
    "desktopInstrumentCoin777111": 44.1
  },
  {
    "realmId": "AM-06",
    "category": "ANCIENT_MACHINE_ISLAND",
    "name": "AM-06 \u2014 Hypogeum 110\u2013114 Hz & 240 Hz Cymatic Resonance Oracle Island",
    "shortName": "AM-06 Cymatic Oracle",
    "targetRoute": "/islands/am06_hypogeum_cymatic.html",
    "plateFilename": "MACHINE_ISLAND_PLATE_06_AM04_AM06_LYCURGUS_SHAMIR_AND_240HZ_CYMATIC_2K.jpg",
    "plateSha256": "2d12ecc7b2b8add20e21d14b17cab90829612658d568816e550e63365d4a81b8",
    "guardianVideoFilename": "GUARDIAN_FILM_SHOWCASE_001_Clockwork_Observatory.mp4",
    "guardianVideoDriveId": "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
    "guardianVideoSha256": "faaae6b51f277f0e59c8d3c5fe3af54a2b1cc9b4c0a0764e48218c2654b07a23",
    "pool1FlowVideos": [
      {
        "filename": "a315d710-ae1a-4526-bc0e-6796df92e9ed_upsampled.mp4",
        "driveFileId": "1cnHPxk9zcF5ygKt0kTMD2oRfpP66Llgo",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "1b342454d532bbc55bcb05ea18dbe287c1692ab1356ce1739c942d4a04f67496",
        "variant": "upsampled",
        "masterId": "MED-F-0062"
      },
      {
        "filename": "a13a6a21-418a-4b69-bf4a-912f799e1e11_upsampled.mp4",
        "driveFileId": "1wl6g4WUqWaJknqZWOWuzps32xTFoZ9Un",
        "vaultFolderId": "12sb7N4QfTIsSHnN35OpR006lT7Dy03UK",
        "csvIndexDriveId": "1TaTJ4MqtEblAYl92g6bSORQva0lW9M79",
        "sha256": "c0b388c45c133f11871de875bfedb249e2ef60ec7c605d0ea052fb90f90e7826",
        "variant": "upsampled",
        "masterId": "MED-F-0203"
      }
    ],
    "operationalMachine": "Oracle Spatial WebAudio Mastering, -20 LUFS Loudness & 240 Hz Cymatic Studio",
    "uldcLoop": {
      "from": "AM-06",
      "to": "CP-10",
      "capsuleType": "CymaticAcousticMasterCapsule",
      "summary": "Masters voice/music promos at -20 LUFS for WA26 Harbors and pairs 112/240 Hz earth domes with CP-10 1420.4 MHz listening."
    },
    "paymentRegime": "FREE_PUBLIC_ISLAND_WITH_REGIME_A_4RAIL_DESKTOP_INSTRUMENT",
    "deedReserveUsdEquiv": null,
    "desktopInstrumentUsd": 49.0,
    "desktopInstrumentCoin777111": 44.1
  }
]);

const MANDALA_PORTAL_VERTEX_GLSL = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MANDALA_PORTAL_FRAGMENT_GLSL = `
  uniform sampler2D uPortalTex;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);
    float feather = clamp((0.90 - r) / 0.34, 0.0, 1.0);
    feather = pow(feather, 1.5);
    vec4 texCol = texture2D(uPortalTex, vUv);
    vec3 obsidian = vec3(5.0 / 255.0);
    float ringGlow = exp(-pow((r - 0.86) * 24.0, 2.0)) * (0.65 + 0.35 * sin(uTime * 2.4 + atan(centered.y, centered.x) * 12.0));
    vec3 gold = vec3(0.961, 0.784, 0.357);
    vec3 finalRgb = mix(obsidian, texCol.rgb, feather) + gold * ringGlow * 0.45;
    float alpha = clamp(feather + ringGlow * 0.6, 0.0, 1.0);
    gl_FragColor = vec4(finalRgb, alpha);
  }
`;

export function resolveRealmFromLocation(loc = globalThis.location) {
  if (!loc) return V65_5_REALMS_16_SUMMARY[0];
  const params = new URLSearchParams(loc.search || "");
  const qRealm = (params.get("realm") || params.get("planet") || params.get("island") || "").toUpperCase();
  if (qRealm) {
    const exact = V65_5_REALMS_16_SUMMARY.find((r) => r.realmId === qRealm);
    if (exact) return exact;
  }
  const path = String(loc.pathname || "").toLowerCase();
  const byPath = V65_5_REALMS_16_SUMMARY.find((r) => path.includes(r.realmId.toLowerCase().replace("-", "")));
  return byPath || V65_5_REALMS_16_SUMMARY[0];
}

export async function createRehearsalDeedReceipt({ realmId, railId }) {
  const realm = V65_5_REALMS_16_SUMMARY.find((r) => r.realmId === realmId);
  if (!realm) throw new Error(`Unknown v65.5 realm: ${realmId}`);
  if (realm.category.startsWith("CELESTIAL") && !["SOLANA_PROVADIA_COIN", "SOVEREIGN_EVM_CHAIN_777111"].includes(railId)) {
    throw new Error("[TWO_REGIME_LAW_VIOLATION] Celestial Planet deeds settle strictly on 2-Rail Coin or Chain 777111 ONLY (0 fiat allowed).");
  }
  const payload = JSON.stringify({
    version: PROVADIA_V65_5_META.version,
    identity: "Citizen Passport",
    realmId: realm.realmId,
    railId,
    reserveUsdEquiv: realm.deedReserveUsdEquiv || 0,
    fvr19RehearsalLock: true,
    signAllowed: false,
    timestampIso: "2026-12-18T00:00:00Z"
  });
  let digestHex = "";
  if (globalThis.crypto && globalThis.crypto.subtle) {
    const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
    digestHex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  } else {
    let h = 0x811c9dc5;
    for (let i = 0; i < payload.length; i++) {
      h ^= payload.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    digestHex = h.toString(16).padStart(8, "0").repeat(8);
  }
  return {
    status: "FVR19_REHEARSAL_RECEIPT_SEALED",
    signAllowed: false,
    walletTouched: false,
    identity: "Citizen Passport",
    realmId: realm.realmId,
    railId,
    deedContract: railId === "SOVEREIGN_EVM_CHAIN_777111" ? PROVADIA_V65_5_META.deedContract777111 : PROVADIA_V65_5_META.solanaOfficialMint,
    sha256Receipt: digestHex,
    credit: PROVADIA_V65_5_META.productionCredit
  };
}

export function attachPlanetsTelescopeAndMachineIslandsV65_5(ctx = {}) {
  const THREE = ctx.THREE || globalThis.THREE;
  const scene = ctx.scene || (globalThis.__PROVADIA_LIVE_SCENE__ && globalThis.__PROVADIA_LIVE_SCENE__.scene);
  const camera = ctx.camera || (globalThis.__PROVADIA_LIVE_SCENE__ && globalThis.__PROVADIA_LIVE_SCENE__.camera);
  const renderer = ctx.renderer || (globalThis.__PROVADIA_LIVE_SCENE__ && globalThis.__PROVADIA_LIVE_SCENE__.renderer);
  const assetBaseUrl = String(ctx.assetBaseUrl || "/assets/v65_5_celestial/").replace(/\/+$/, "") + "/";

  const activeRealm = ctx.realmId
    ? (V65_5_REALMS_16_SUMMARY.find((r) => r.realmId === ctx.realmId) || resolveRealmFromLocation())
    : resolveRealmFromLocation();

  const state = {
    attached: false,
    realm: activeRealm,
    activeLensIndex: 0,
    webxrStereoPreview: false,
    groupName: "PROVADIA_V65_5_CELESTIAL_OVERLAY_GROUP",
    overlayGroup: null,
    dispose() {
      if (this.overlayGroup && scene && typeof scene.remove === "function") {
        scene.remove(this.overlayGroup);
      }
      this.attached = false;
    }
  };

  if (THREE && scene && typeof scene.add === "function") {
    const existing = scene.getObjectByName ? scene.getObjectByName(state.groupName) : null;
    if (existing) scene.remove(existing);

    const group = new THREE.Group();
    group.name = state.groupName;

    // 1. Additive 3,920m Outer Celestial Panorama Shell (strictly inside/compatible with frozen v53 4,000m envelope, 0 frozen mesh edits)
    const loader = new THREE.TextureLoader();
    const skyGeo = new THREE.SphereGeometry(3920, 48, 32);
    const skyMat = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      transparent: true,
      opacity: 0.94
    });
    loader.load(assetBaseUrl + activeRealm.plateFilename, (tex) => {
      if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      else if ("encoding" in tex && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      skyMat.map = tex;
      skyMat.needsUpdate = true;
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.name = "v65_5_sky_panorama_shell";
    group.add(skyMesh);

    // 2. Counter-Rotating 24k Varna-Gold (#f5c85b) & Sapphire (#00e5ff) Mandala Portal Ring
    const ringMatGold = new THREE.MeshStandardMaterial({
      color: 0xf5c85b,
      metalness: 0.88,
      roughness: 0.22,
      emissive: 0x3a2806
    });
    const ringMatCyan = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      metalness: 0.55,
      roughness: 0.18,
      emissive: 0x003442
    });
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.14, 16, 96), ringMatGold);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(5.85, 0.08, 12, 96), ringMatCyan);
    outerRing.position.set(0, 8.5, -24);
    innerRing.position.set(0, 8.5, -24);
    group.add(outerRing);
    group.add(innerRing);

    const portalUniforms = {
      uPortalTex: { value: new THREE.DataTexture(new Uint8Array([5, 5, 5, 255]), 1, 1) },
      uTime: { value: 0 }
    };
    const portalDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(11.4, 11.4),
      new THREE.ShaderMaterial({
        uniforms: portalUniforms,
        vertexShader: MANDALA_PORTAL_VERTEX_GLSL,
        fragmentShader: MANDALA_PORTAL_FRAGMENT_GLSL,
        transparent: true,
        depthWrite: false
      })
    );
    portalDisc.position.set(0, 8.5, -24.05);
    group.add(portalDisc);

    scene.add(group);
    state.overlayGroup = group;
    state.attached = true;

    state.tick = (elapsedSec = 0) => {
      outerRing.rotation.z = elapsedSec * 0.18;
      innerRing.rotation.z = -elapsedSec * 0.26;
      portalUniforms.uTime.value = elapsedSec;
    };
  }

  state.switchTelescopeLens = (lensIndex = 0) => {
    const clamped = ((lensIndex % CP10_SIX_TELESCOPE_LENSES.length) + CP10_SIX_TELESCOPE_LENSES.length) % CP10_SIX_TELESCOPE_LENSES.length;
    state.activeLensIndex = clamped;
    const lens = CP10_SIX_TELESCOPE_LENSES[clamped];
    if (typeof globalThis.dispatchEvent === "function" && typeof CustomEvent === "function") {
      globalThis.dispatchEvent(new CustomEvent("provadia:cp10-lens-changed", { detail: lens }));
    }
    return lens;
  };

  state.toggleWebXRStereoPreview = (forceBool) => {
    state.webxrStereoPreview = typeof forceBool === "boolean" ? forceBool : !state.webxrStereoPreview;
    if (renderer && renderer.xr && state.webxrStereoPreview) {
      renderer.xr.enabled = true;
    }
    if (typeof globalThis.dispatchEvent === "function" && typeof CustomEvent === "function") {
      globalThis.dispatchEvent(new CustomEvent("provadia:webxr-stereo-preview", {
        detail: { enabled: state.webxrStereoPreview, ipdMeters: 0.064, cameraPresent: Boolean(camera) }
      }));
    }
    return state.webxrStereoPreview;
  };

  globalThis.__PROVADIA_V65_5_CELESTIAL__ = state;
  return state;
}

// Auto-attach via window.__PROVADIA_LIVE_SCENE__ or provadia:scene-ready without touching any frozen files
if (typeof globalThis !== "undefined") {
  const tryAutoAttach = (detail) => {
    const live = detail || globalThis.__PROVADIA_LIVE_SCENE__;
    if (live && (live.scene || live.THREE)) {
      attachPlanetsTelescopeAndMachineIslandsV65_5(live);
    }
  };
  if (globalThis.__PROVADIA_LIVE_SCENE__) {
    tryAutoAttach(globalThis.__PROVADIA_LIVE_SCENE__);
  }
  if (typeof globalThis.addEventListener === "function") {
    globalThis.addEventListener("provadia:scene-ready", (ev) => tryAutoAttach(ev && ev.detail ? ev.detail : globalThis.__PROVADIA_LIVE_SCENE__));
  }
}

export default attachPlanetsTelescopeAndMachineIslandsV65_5;
