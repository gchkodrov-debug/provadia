import crypto from 'node:crypto';

/**
 * PROVADIA EVOLUTION — CANONICAL 29-WORLD CAPABILITY REGISTER,
 * SERVICE-SPECIFICATION CROSSWALK & ONE DESIGN — FOUR LIVES (PCN-0122)
 *
 * Grounded verbatim in recovered Founder source records (zero invented world names or prices):
 *  - Founder Doc 115 (`115_THE_COIN_OF_29_LAYERS_THE_NEW_DESIGN_2026-12-07.md`)
 *  - Founder Doc 114 (`114_THE_30_WORLDS_FINAL_RING_2026-12-07.md`)
 *  - Commercial Services & Economic Restudy (`PROVADIA_SERVICE_ECONOMY_RESTUDY_2026-12-07.txt`)
 *  - Master of Masters V3 (`PROVADIA_MASTER_OF_MASTERS_V3_ADDITIVE_FREE_FIRST_38_WORLD_EDITION_2026-12-05.md`)
 *  - Solnik Complete Report (`138_SOLNIK_COMPLETE_REPORT_FOR_CHATGPT_2026-12-07.md`)
 */

export const REGISTER_VERSION = '29-WORLDS-DOC115-v1.0.0';

export const CANONICAL_29_WORLDS = Object.freeze([
  { ringIndex: 1, worldId: 'W01_THE_ETERNAL_ARCHIVE', waCode: 'WA02+WA06', name: 'The Eternal Archive', mergedFrom: ['WA02 Grand Library', 'WA06 Eternal Archive', 'WA23 Living Scrolls inside'], primaryFunction: 'Canonical library, product exhibition archive, Living Scrolls & provenance vault', evolutionDepartments: [1, 2, 3, 4, 11, 16, 18, 20], securityZone: 'PUBLIC_ARCHIVE_READ_VERIFIED', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 2, worldId: 'W02_LIVING_MINT', waCode: 'WA03', name: 'Living Mint', mergedFrom: [], primaryFunction: 'Eligible token-project design, synthetic SPL metadata preparation, founder books & delivery rehearsal (mainnet OFF)', evolutionDepartments: [1, 3, 18, 24], securityZone: 'SYNTHETIC_MINT_NO_LIVE_SIGNING', status: 'SYNTHETIC_STAGING_ONLY' },
  { ringIndex: 3, worldId: 'W03_UMBRELLA_GALAXY', waCode: 'WA05', name: 'Umbrella Galaxy', mergedFrom: [], primaryFunction: 'Independent token-project registry, coin websites, project profiles & transparency records (Umbrella V2: no tithe historically)', evolutionDepartments: [11, 16, 24], securityZone: 'INDEPENDENT_PROJECT_REGISTRY', status: 'SYNTHETIC_STAGING_ONLY' },
  { ringIndex: 4, worldId: 'W04_LIVING_AGORA', waCode: 'WA07', name: 'Living Agora', mergedFrom: [], primaryFunction: 'Civic public square, community assembly, open marketplace promenade & Solnik announcements', evolutionDepartments: [17, 21, 23], securityZone: 'PUBLIC_CIVIC_COMMONS', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 5, worldId: 'W05_CHAMBER_OF_POSSIBILITIES', waCode: 'WA08', name: 'Chamber of Possibilities', mergedFrom: [], primaryFunction: 'Interactive exploration, bespoke commission discovery & conceptual prototyping', evolutionDepartments: [1, 5, 16, 20, 22], securityZone: 'PUBLIC_ADVISORY_SANDBOX', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 6, worldId: 'W06_SOFTWARE_FACTORY', waCode: 'WA09', name: 'Software Factory', mergedFrom: [], primaryFunction: 'Commercial custom software, interactive 3D websites, client instruments & reusable engineering tooling', evolutionDepartments: [1, 2, 3, 4, 9, 18, 22, 24], securityZone: 'MANUFACTURING_BUILD_SANDBOX', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 7, worldId: 'W07_OBSERVATORY_INTELLIGENCE', waCode: 'WA10', name: 'Observatory Intelligence', mergedFrom: [], primaryFunction: 'Scientific computation (SymPy+Pint), verified read-only chain telemetry observation & market/tech intelligence', evolutionDepartments: [6, 11, 16, 18, 20, 25], securityZone: 'READ_ONLY_VERIFIED_TELEMETRY', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 8, worldId: 'W08_TIME_MACHINE', waCode: 'WA11', name: 'Time Machine', mergedFrom: [], primaryFunction: 'Historical version archives, checkpoint playback, reversible assembly timelines & audit replay', evolutionDepartments: [3, 9, 17, 18], securityZone: 'IMMUTABLE_HISTORY_READ', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 9, worldId: 'W09_CHAMBER_OF_TRUST', waCode: 'WA12', name: 'Chamber of Trust', mergedFrom: [], primaryFunction: 'Independent automated runtime examination (Playwright), verification reports & SHA-256 delivery provenance', evolutionDepartments: [9, 14, 19, 20, 22], securityZone: 'INDEPENDENT_EXAMINATION_GATE', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 10, worldId: 'W10_INTELLIGENCE_UNIVERSE', waCode: 'WA15', name: 'Intelligence Universe', mergedFrom: [], primaryFunction: 'Local CPU open-weight inference (`llama.cpp` MIT) & supplementary free-first SovereignLocal4683 advisory routing', evolutionDepartments: [5, 10, 22, 23], securityZone: 'ADVISORY_ONLY_ZERO_SPEND', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 11, worldId: 'W11_UNDERGROUND_MINE', waCode: 'WA16', name: 'Underground Mine', mergedFrom: [], primaryFunction: 'Raw material/data extraction, document parsing, corpus indexing & foundational resource discovery', evolutionDepartments: [7, 11], securityZone: 'LOCAL_DATA_INGESTION', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 12, worldId: 'W12_SPACE_WORLDS', waCode: 'WA17', name: 'Space Worlds', mergedFrom: [], primaryFunction: 'Celestial spatial environments, ancient-alien orbital interfaces & multi-world vistas', evolutionDepartments: [15, 16, 20, 21], securityZone: 'SPATIAL_GRAPHICS_RUNTIME', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 13, worldId: 'W13_SOCIAL_MEDIA_UNIVERSE', waCode: 'WA18', name: 'Social Media Universe', mergedFrom: [], primaryFunction: 'Optional multilingual UGC marketing production, captions, presenter studio & community foundations', evolutionDepartments: [7, 8, 13], securityZone: 'OPTIONAL_MARKETING_STUDIO', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 14, worldId: 'W14_SOFTWARE_HOSPITAL', waCode: 'WA19', name: 'Software Hospital', mergedFrom: [], primaryFunction: 'Defensive software quality auditing, static security scanning, defect repair & recovery', evolutionDepartments: [14, 19, 24], securityZone: 'DEFENSIVE_REPAIR_ONLY', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 15, worldId: 'W15_AI_WORKFORCE', waCode: 'WA20', name: 'AI Workforce', mergedFrom: [], primaryFunction: 'Bounded human-reviewed PROVADIA AI Army & MIOS local manufacturing workers with DAG scheduling', evolutionDepartments: [9, 10, 22], securityZone: 'BOUNDED_WORKER_LEASE_ISOLATION', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 16, worldId: 'W16_WEB3_SERVICES', waCode: 'WA21', name: 'Web3 Services', mergedFrom: [], primaryFunction: 'FVR-24 / CIV-053 5-pillar sequence: Sentinel, Token Factory, Coin Website Studio, Merchant Commerce, AI dApp/Smart Contract Studio (synthetic staging)', evolutionDepartments: [24, 25], securityZone: 'SYNTHETIC_WEB3_NO_MAINNET', status: 'SYNTHETIC_STAGING_ONLY' },
  { ringIndex: 17, worldId: 'W17_IDEA_FOUNDRY', waCode: 'WA25', name: 'Idea Foundry', mergedFrom: [], primaryFunction: 'Product opportunity discovery, research synthesis & creative invention incubation (never deeded)', evolutionDepartments: [11, 22], securityZone: 'PUBLIC_IDEA_COMMONS', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 18, worldId: 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY', waCode: 'WA26', name: 'Sovereign Estates and Digital City', mergedFrom: ['WA13 Personal Residences inside WA26'], primaryFunction: 'Walkable procedural city, two free personal-home choices, ownership-only estates (no rent) & persistent spaces', evolutionDepartments: [17, 21, 24], securityZone: 'OWNERSHIP_ONLY_NO_RENT', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 19, worldId: 'W19_GLOBAL_MERCHANT_ALLIANCE', waCode: 'WA27', name: 'Global Merchant Alliance', mergedFrom: [], primaryFunction: 'Legitimate physical-to-digital merchant catalogue, 80/20 NET receipts separation & independent business commerce (synthetic)', evolutionDepartments: [24], securityZone: 'SYNTHETIC_COMMERCE_CLOSED', status: 'SYNTHETIC_STAGING_ONLY' },
  { ringIndex: 20, worldId: 'W20_WALLET_EXCHANGE_AND_DEFI_UNIVERSE', waCode: 'WA28', name: 'Wallet, Exchange and DeFi Universe', mergedFrom: [], primaryFunction: 'Non-custodial wallet boundary, Solana read-only analytics & DeFi research (zero custody/signing/mainnet)', evolutionDepartments: [19, 25], securityZone: 'NON_CUSTODIAL_MAINNET_OFF', status: 'RESEARCH_AND_SYNTHETIC_ONLY' },
  { ringIndex: 21, worldId: 'W21_BLOCKCHAIN_NERVOUS_SYSTEM', waCode: 'WA29', name: 'Blockchain Nervous System', mergedFrom: [], primaryFunction: 'Verified read-only Solana chain observation, freshness/uncertainty scoring & civilization event transport (not an independent chain)', evolutionDepartments: [25], securityZone: 'READ_ONLY_VERIFIED_EVENTS', status: 'SYNTHETIC_STAGING_ONLY' },
  { ringIndex: 22, worldId: 'W22_ETERNAL_GALLERY_OF_NFTS', waCode: 'WA30', name: 'Eternal Gallery of NFTs', mergedFrom: [], primaryFunction: 'Original NFT artwork preparation, SHA-256 provenance, One Design Four Lives Edition #2 & 3D exhibition', evolutionDepartments: [1, 16, 24], securityZone: 'SYNTHETIC_PROVENANCE_NO_MINT', status: 'SYNTHETIC_STAGING_ONLY' },
  { ringIndex: 23, worldId: 'W23_THE_ETERNAL_BUILDERS', waCode: 'WA31', name: 'The Eternal Builders', mergedFrom: [], primaryFunction: 'Architectural component libraries, procedural structures, reversible construction & civic engineering', evolutionDepartments: [17, 21], securityZone: 'ARCHITECTURE_FACTORY', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 24, worldId: 'W24_THE_INFINITE_ACADEMY', waCode: 'WA32', name: 'The Infinite Academy', mergedFrom: [], primaryFunction: 'Educational scientific instruments, interactive 3D cutaways/explanations & blockchain education simulations', evolutionDepartments: [6, 18, 20, 25], securityZone: 'EDUCATIONAL_SIMULATION', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 25, worldId: 'W25_THE_ETERNAL_SPELLFORGE', waCode: 'WA33', name: 'The Eternal Spellforge', mergedFrom: [], primaryFunction: 'Ancient-alien spatial shaders, GLSL holograms, motion choreography, 3D character rigging & artistic elevation', evolutionDepartments: [3, 12, 13, 15, 16], securityZone: 'CREATIVE_SHADER_FORGE', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 26, worldId: 'W26_THE_VAULT_OF_ETERNITY', waCode: 'WA34', name: 'The Vault of Eternity', mergedFrom: [], primaryFunction: 'Post-quantum signed encrypted backups, immutable checkpoints, disaster recovery & historical evidence preservation', evolutionDepartments: [9, 19], securityZone: 'IMMUTABLE_BACKUP_VAULT', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 27, worldId: 'W27_CRYSTAL_DOMINION', waCode: 'WA35', name: 'Crystal Dominion', mergedFrom: [], primaryFunction: 'Photorealistic materials, luminous crystalline/metallic PBR surfaces, optical refraction & precision inspection', evolutionDepartments: [2, 16, 20], securityZone: 'MATERIAL_PRECISION_LAB', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 28, worldId: 'W28_CONSTELLATION_OF_MINDS', waCode: 'WA37', name: 'Constellation of Minds', mergedFrom: [], primaryFunction: 'Multi-agent human-governed research collaboration, knowledge graphs & contradiction detection', evolutionDepartments: [9, 11, 22], securityZone: 'HUMAN_GOVERNED_RESEARCH', status: 'ACTIVE_MANUFACTURING_READY' },
  { ringIndex: 29, worldId: 'W29_THE_SOVEREIGN_SHIELD', waCode: 'WA38', name: 'The Sovereign Shield', mergedFrom: [], primaryFunction: 'Independent civilization security authority: auth, 2FA/passkeys, RBAC, isolation, NIST FIPS 203/204/205 PQC & defensive monitoring', evolutionDepartments: [19, 23, 25], securityZone: 'INDEPENDENT_SECURITY_AUTHORITY', status: 'ACTIVE_DEFENSIVE_LOCK' },
]);

export const SUPERSEDED_AND_MERGED_WORLD_MAP = Object.freeze([
  { historicalCode: 'WA01', historicalName: 'The Kingdom', currentDisposition: 'Whole realm & landing gate (not a separate ring layer)' },
  { historicalCode: 'WA04', historicalName: 'Coin Civilization Pulse', currentDisposition: 'Merged inside the Coin with WA14 Living Heart' },
  { historicalCode: 'WA13', historicalName: 'My PROVADIA and Genesis', currentDisposition: 'Personal residences (2 free choices) live inside World 18 (WA26 Sovereign Estates & Digital City)' },
  { historicalCode: 'WA14', historicalName: 'Living Heart', currentDisposition: 'Inside the Coin — verified system event heartbeat (never claims biological consciousness)' },
  { historicalCode: 'WA22', historicalName: "Captain's Outpost", currentDisposition: 'Cut by Founder 2026-12-07 13:14 CT (Doc 115) — Solnik (MCR-0150) performs this role; historical 30 retained as history' },
  { historicalCode: 'WA23', historicalName: 'Library of Living Scrolls', currentDisposition: 'Lives inside World 1 (WA02+WA06 The Eternal Archive)' },
  { historicalCode: 'WA24', historicalName: 'OneJobKits Sister House', currentDisposition: 'Separate sister business under Two Houses separation (untouched, not a ring world)' },
  { historicalCode: 'WA36', historicalName: 'Celestial Orchard', currentDisposition: 'Conditional reservation dropped; never founded' },
]);

// Historical Registered Commercial Services recovered from `PROVADIA_SERVICE_ECONOMY_RESTUDY_2026-12-07.txt`
// (Explicitly preserving historical catalogue count conflict 35/36 & Mint price conflict $245/$196 vs $50!)
export const REGISTERED_COMMERCIAL_SERVICES = Object.freeze([
  { serviceId: 'SVC-01', name: 'Mint', worldId: 'W02_LIVING_MINT', priceAuthority: 'UNRECONCILED_CONFLICT_PRESERVED ($245/$196 vs $50 historical records — do not quote live)', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-02', name: 'Keeper Extended Audience', worldId: 'W13_SOCIAL_MEDIA_UNIVERSE', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-03', name: 'Recovery Desk', worldId: 'W14_SOFTWARE_HOSPITAL', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-04', name: 'Launch Completion', worldId: 'W02_LIVING_MINT', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-05', name: 'Project Book', worldId: 'W01_THE_ETERNAL_ARCHIVE', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-06', name: 'Founder Website', worldId: 'W06_SOFTWARE_FACTORY', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-07', name: 'Launch Identity Bundle', worldId: 'W25_THE_ETERNAL_SPELLFORGE', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-08', name: 'Object Film', worldId: 'W13_SOCIAL_MEDIA_UNIVERSE', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-09', name: 'Community Foundations', worldId: 'W04_LIVING_AGORA', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-10', name: 'NFT Art Preparation', worldId: 'W22_ETERNAL_GALLERY_OF_NFTS', priceAuthority: 'REQUIRES_FOUNDER_COMMERCIAL_RECONCILIATION', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
  { serviceId: 'SVC-11', name: 'Custom Build Made to Your Spec', worldId: 'W06_SOFTWARE_FACTORY', priceAuthority: 'SCOPED_QUOTE_DRAFT_ONLY_NO_LIVE_CHECKOUT', launchStatus: 'SYNTHETIC_STAGING_ONLY' },
]);

export const HISTORICAL_CONFLICTS_PRESERVED = Object.freeze({
  sectionCCatalogueCount: '35 vs 36 pages conflict preserved verbatim from PROVADIA_SERVICE_ECONOMY_RESTUDY_2026-12-07.txt',
  mintHistoricalPricing: '$245/$196 differs from earlier $50 service record — no live price quoted until Founder commercial reconciliation',
  worldCountHistory: '38 -> 30 (Doc 114) -> 29 active worlds (Doc 115, WA22 cut because Solnik performs Captain Outpost role)',
  umbrellaV2Rule: 'Coin Galaxy Umbrella V2: no tithe historically; project independence preserved; no claim of active commercial launch',
});

// Exact Canonical World IDs list (29 worlds)
export const CANONICAL_29_WORLD_IDS = Object.freeze(CANONICAL_29_WORLDS.map((w) => w.worldId));

// Legacy alias lookup so prior callers using earlier WA-numbered slugs resolve cleanly to the Doc-115 canonical 29 worlds
const LEGACY_WORLD_ALIASES = Object.freeze({
  W01_ETERNAL_ARCHIVE: 'W01_THE_ETERNAL_ARCHIVE',
  W09_SOFTWARE_FACTORY: 'W06_SOFTWARE_FACTORY',
  W10_OBSERVATORY_INTELLIGENCE: 'W07_OBSERVATORY_INTELLIGENCE',
  W12_CHAMBER_OF_TRUST: 'W09_CHAMBER_OF_TRUST',
  W13_PERSONAL_HOMES: 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY',
  W21_GRAND_EXCHANGE: 'W19_GLOBAL_MERCHANT_ALLIANCE',
  W26_SOVEREIGN_ESTATES: 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY',
  W27_RESEARCH_INSTITUTE: 'W07_OBSERVATORY_INTELLIGENCE',
  W28_WALLET_BOUNDARY: 'W20_WALLET_EXCHANGE_AND_DEFI_UNIVERSE',
  W03_SOLNIK_SANCTUM: 'W04_LIVING_AGORA',
});

export function resolveCanonicalWorld(worldIdOrCode) {
  const key = String(worldIdOrCode || '').trim();
  const mapped = LEGACY_WORLD_ALIASES[key] || key;
  return CANONICAL_29_WORLDS.find((w) => w.worldId === mapped || w.waCode === mapped) || null;
}

/**
 * ONE DESIGN — FOUR LIVES (Founder Addendum PCN-0122)
 * Produces four strictly separate eligible edition records from one verified original design,
 * each with distinct editionId, rights, license, provenance SHA-256, and entitlement state.
 * Zero speculative investment promises; preserves WA26 ownership-only & 2 free personal homes.
 */
export function generateOneDesignFourLivesEditions({
  designId,
  designTitle,
  creatorId,
  sourceArtifactSha256,
  mode = 'SYNTHETIC_ENTITLEMENT_STAGING',
}) {
  const baseHash = crypto.createHash('sha256').update(`${designId}|${sourceArtifactSha256}`).digest('hex').slice(0, 12);
  const createdAtIso = new Date().toISOString();
  const editions = [
    {
      lifeNumber: 1,
      lifeClass: 'FUNCTIONAL_SOFTWARE',
      editionId: `OD4L-SW-${baseHash}`,
      designId,
      designTitle,
      creatorId,
      worldId: 'W06_SOFTWARE_FACTORY',
      rightsScope: 'Executable offline software & interactive 3D instrument license (non-speculative utility)',
      licenseType: 'PROVADIA_COMMERCIAL_SOFTWARE_LICENSE_CANDIDATE',
      nativeCurrencyException: 'DIRECT_SOFTWARE_RETAIL_EXCEPTION_PERMITTED_PER_PCN_0131',
      provenanceSha256: crypto.createHash('sha256').update(`${sourceArtifactSha256}|LIFE1_SW`).digest('hex'),
      entitlementStatus: mode,
      speculativePromiseProhibited: true,
      createdAtIso,
    },
    {
      lifeNumber: 2,
      lifeClass: 'COLLECTIBLE_NFT',
      editionId: `OD4L-NFT-${baseHash}`,
      designId,
      designTitle,
      creatorId,
      worldId: 'W22_ETERNAL_GALLERY_OF_NFTS',
      rightsScope: 'Digital art collectible provenance record only — separate from software copyright & real estate deed',
      licenseType: 'PROVADIA_COLLECTIBLE_PROVENANCE_NON_EQUITY',
      nativeCurrencyRule: 'PROVADIA_INTERNAL_ONLY_PER_PCN_0131_MAINNET_OFF',
      provenanceSha256: crypto.createHash('sha256').update(`${sourceArtifactSha256}|LIFE2_NFT`).digest('hex'),
      entitlementStatus: mode,
      speculativePromiseProhibited: true,
      createdAtIso,
    },
    {
      lifeNumber: 3,
      lifeClass: 'ELIGIBLE_VIRTUAL_REAL_ESTATE',
      editionId: `OD4L-RE-${baseHash}`,
      designId,
      designTitle,
      creatorId,
      worldId: 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY',
      rightsScope: 'Ownership-only eligible architectural estate/structure (WA26 rules: zero rental, zero speculation, 2 free personal homes always preserved)',
      licenseType: 'WA26_OWNERSHIP_ONLY_ESTATE_CANDIDATE',
      nativeCurrencyRule: 'PROVADIA_INTERNAL_ONLY_PER_PCN_0131_PURCHASING_CLOSED',
      provenanceSha256: crypto.createHash('sha256').update(`${sourceArtifactSha256}|LIFE3_RE`).digest('hex'),
      entitlementStatus: mode,
      speculativePromiseProhibited: true,
      createdAtIso,
    },
    {
      lifeNumber: 4,
      lifeClass: 'PERSONAL_INTERACTIVE_ARTIFACT',
      editionId: `OD4L-ART-${baseHash}`,
      designId,
      designTitle,
      creatorId,
      worldId: 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY',
      rightsScope: 'Placeable interactive 3D artifact inside personal residence or gallery space',
      licenseType: 'PROVADIA_PERSONAL_ARTIFACT_DISPLAY_RIGHT',
      nativeCurrencyRule: 'PROVADIA_INTERNAL_ONLY_OR_INCLUDED_WITH_FREE_HOME',
      provenanceSha256: crypto.createHash('sha256').update(`${sourceArtifactSha256}|LIFE4_ART`).digest('hex'),
      entitlementStatus: mode,
      speculativePromiseProhibited: true,
      createdAtIso,
    },
  ];
  return {
    schemaVersion: '1.0.0',
    pcnLaw: 'PCN-0122 (One Design — Four Lives)',
    designId,
    designTitle,
    sourceArtifactSha256,
    distinctEditionCount: editions.length,
    allIdsDistinct: new Set(editions.map((e) => e.editionId)).size === 4,
    allProvenanceDistinct: new Set(editions.map((e) => e.provenanceSha256)).size === 4,
    editions,
  };
}
