/**
 * PROVADIA v48.0.0-LIVE — 25 CERTIFIED LIVING SOFTWARES, HERO APPS & 10 ONEJOBKITS LIVING PDFS
 * ============================================================================================
 * Zero UTF-8 BOM · Zero secrets · Zero external deps · $0.00 spend
 * Retires legacy #503-#650 static commodity templates.
 * Coin-First & 22-Contracts Discount: -20% OFF (`price * 0.80`) per Founder Price Schedule v1.0.0.
 */

export const CATALOG_V48_VERSION = '58.0.0-live';
export const COIN_CONTRACT_DISCOUNT_PCT = 10;
export const COIN_CONTRACT_MULTIPLIER = 0.90;
export const WA03_MINT_DISCOUNT_PCT = 20;
export const FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL';

export function computeDiscountedUsd(usd, id = '') {
  const n = Number(usd);
  if (!Number.isFinite(n) || n <= 0) return 0;
  const isWa03 = /living_mint_packager|wa03/i.test(String(id || ''));
  const mult = isWa03 ? 0.80 : COIN_CONTRACT_MULTIPLIER;
  return Number((n * mult).toFixed(2));
}

/**
 * Legacy #503-#650 static commodity templates are permanently retired in v48.0.0.
 */
export function isRetiredCommodityId(rawId) {
  const s = String(rawId || '').trim();
  const m = /^#?(\d{3,4})$/.exec(s);
  if (!m) return false;
  const num = Number.parseInt(m[1], 10);
  return num >= 503 && num <= 650;
}

function makeItem(spec) {
  const isWa03 = /living_mint_packager|wa03/i.test(String(spec.id || spec.code || ''));
  const discPct = isWa03 ? WA03_MINT_DISCOUNT_PCT : COIN_CONTRACT_DISCOUNT_PCT;
  const coinUsd = computeDiscountedUsd(spec.usd, spec.id || spec.code);
  return Object.freeze({
    ...spec,
    title: spec.title || spec.name,
    usdPrice: Number(spec.usdPrice ?? spec.usd ?? 0),
    legacyTag: spec.legacyTag || spec.code || '',
    category: spec.category || spec.tier || 'FLAGSHIP',
    world: (Array.isArray(spec.worlds) && spec.worlds[0]) || 'W01',
    launchPath: spec.launchPath || spec.href || '/',
    itemCategory: 'software',
    coinContractDiscountPct: discPct,
    coinUsdEquiv: coinUsd,
    contractUsdEquiv: coinUsd,
    checkoutRails: Object.freeze(['stripe', 'paypal', 'provadia_coin', 'chain_777111_contracts']),
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
  });
}

export const HERO_ENTRY_APPS_V48 = Object.freeze([
  makeItem({
    id: 'ha_e01_v2',
    code: 'HA-E01 v2.0',
    layerNumber: 1,
    rank: 1,
    tier: 'HERO_ENTRY',
    name: 'Harmonic Atlas v2.0',
    subtitle: '17-Station Scientific Instrument + Live WebAudio Mic/WAV FFT & 3D Waterfall',
    usd: 39,
    studioUsd: 249,
    studioCoinUsdEquiv: 199.2,
    monthlyFee: 0,
    worlds: ['W01', 'W25'],
    href: '/ha_e01/',
    skinId: 'skin_01',
    surferPack: 'eternal_archive_library',
    accent: '#22d3ee',
    exportKind: 'wav-fft-spectrum',
  }),
  makeItem({
    id: 'sovereign_business_os_501',
    code: '#501 v2.0',
    layerNumber: 2,
    rank: 2,
    tier: 'HERO_ENTRY',
    name: 'Sovereign Business & Reseller OS',
    subtitle: 'Merged #501+#502+#595+#598 Encrypted Local IndexedDB/SQLite Suite',
    usd: 79,
    monthlyFee: 0,
    worlds: ['W06'],
    href: '/apps/sovereign_business_os_v48.html',
    skinId: 'skin_06',
    surferPack: 'software_factory_foundry',
    accent: '#38bdf8',
    exportKind: 'encrypted-vault-sql',
  }),
  makeItem({
    id: 'wonderforge_kids_3d',
    code: 'WFG-3D',
    layerNumber: 3,
    rank: 3,
    tier: 'HERO_ENTRY',
    name: 'WonderForge Kids 3D',
    subtitle: 'Safe Interactive 3D Creative & STEAM Learning Foundry',
    usd: 49,
    monthlyFee: 0,
    worlds: ['W24'],
    href: '/w24_infinite_academy_world.html',
    skinId: 'skin_20',
    surferPack: 'infinite_academy_scrolls',
    accent: '#4ade80',
    exportKind: 'steam-lesson-pack',
  }),
  makeItem({
    id: 'pulsescroll_3d',
    code: 'PLS-3D',
    layerNumber: 4,
    rank: 4,
    tier: 'HERO_ENTRY',
    name: 'PulseScroll 3D',
    subtitle: 'Volumetric Social Observatory, Living Chronicles & Spatial Timeline',
    usd: 149,
    monthlyFee: 0,
    worlds: ['W01', 'W13'],
    href: '/w13_social_universe.html',
    skinId: 'skin_13',
    surferPack: 'social_media_universe',
    accent: '#818cf8',
    exportKind: 'chronicle-storyboard',
  }),
  makeItem({
    id: 'living_mint_packager',
    code: 'WA03-MINT',
    layerNumber: 5,
    rank: 5,
    tier: 'HERO_ENTRY',
    name: 'The Living Mint Packager',
    subtitle: '7-Station Balancier Forging Engine & Deterministic Seal Packager',
    usd: 245,
    monthlyFee: 0,
    worlds: ['W02'],
    href: '/mint/',
    skinId: 'skin_02',
    surferPack: 'living_mint_press',
    accent: '#f0c975',
    exportKind: 'mint-seal-bundle',
  }),
  makeItem({
    id: 'ivo_cyborg_desk',
    code: 'IVO-DESK',
    layerNumber: 6,
    rank: 6,
    tier: 'HERO_COMPANION',
    name: 'Ivo Cyborg Desk',
    subtitle: 'Playable AI Cyborg · The Threshold Arch & Local Character Rig',
    usd: 79,
    monthlyFee: 0,
    worlds: ['W15', 'IA-30'],
    href: '/the_arch/',
    skinId: 'skin_15',
    surferPack: 'ai_workforce_agents',
    accent: '#60a5fa',
    exportKind: 'ivo-rig-pose',
  }),
]);

export const HIGH_TICKET_FLAGSHIPS_20 = Object.freeze([
  makeItem({ id: 'flagship_924', code: '#924', tier: 'FLAGSHIP', name: 'Learning Studio', usd: 1290, worlds: ['W24'], href: '/w24_infinite_academy_world.html', skinId: 'skin_20', surferPack: 'infinite_academy_scrolls', accent: '#38bdf8', subtitle: 'Curriculum Builder & Offline SCORM/3D Assessment Engine' }),
  makeItem({ id: 'flagship_925', code: '#925', tier: 'FLAGSHIP', name: 'Product Demo Studio', usd: 1490, worlds: ['W17'], href: '/w17_idea_foundry_world.html', skinId: 'skin_17', surferPack: 'idea_foundry_seed', accent: '#f0c975', subtitle: 'Interactive 7-Stage Product Awakening & Camera Choreography Suite' }),
  makeItem({ id: 'flagship_926', code: '#926', tier: 'FLAGSHIP', name: 'Agency Architect', usd: 2400, worlds: ['W06'], href: '/w06_software_factory_world.html', skinId: 'skin_06', surferPack: 'software_factory_foundry', accent: '#22d3ee', subtitle: 'Multi-Client Software Architecture, Deliverable Packager & QA Suite' }),
  makeItem({ id: 'flagship_927', code: '#927', tier: 'FLAGSHIP', name: 'Release Examiner Pro', usd: 1950, worlds: ['W06'], href: '/badge_verifier.html', skinId: 'skin_09', surferPack: 'chamber_of_trust_witness', accent: '#34d399', subtitle: 'Zero-Trust SHA-256 Gate, BOM/Syntax/CSP Verifier & Sign-Off Examiner' }),
  makeItem({ id: 'flagship_928', code: '#928', tier: 'FLAGSHIP', name: 'Property Studio', usd: 2800, worlds: ['W18'], href: '/w18_sovereign_estates_world.html', skinId: 'skin_18', surferPack: 'sovereign_estates_city', accent: '#f59e0b', subtitle: '3D Architectural Lot Planner, Collision Validator & Interior Layout Kit' }),
  makeItem({ id: 'flagship_929', code: '#929', tier: 'FLAGSHIP', name: 'Exhibition Architect', usd: 1850, worlds: ['W11'], href: '/w11_underground_mine_world.html', skinId: 'skin_11', surferPack: 'underground_mine_crystal', accent: '#2dd4bf', subtitle: 'Spatial Gallery, Volumetric Spotlight & Holo-Plaque Staging System' }),
  makeItem({ id: 'flagship_930', code: '#930', tier: 'FLAGSHIP', name: '3D Asset Optimizer', usd: 1190, worlds: ['W23'], href: '/w23_eternal_builders_world.html', skinId: 'skin_21', surferPack: 'eternal_builders_guild', accent: '#60a5fa', subtitle: 'GLB Mesh Quantizer, Light-Layer LOD Generator & Texture Budget Auditor' }),
  makeItem({ id: 'flagship_931', code: '#931', tier: 'FLAGSHIP', name: 'Live Broadcast Switcher', usd: 3200, worlds: ['W12'], href: '/w12_space_worlds_world.html', skinId: 'skin_12', surferPack: 'space_worlds_orbital', accent: '#a78bfa', subtitle: 'Multi-Camera WebGL2 Stage Switcher & Muted Loop Stream Orchestrator' }),
  makeItem({ id: 'flagship_932', code: '#932', tier: 'FLAGSHIP', name: 'Safety Simulator', usd: 3500, worlds: ['W27'], href: '/w27_crystal_dominion_world.html', skinId: 'skin_19', surferPack: 'crystal_dominion_prism', accent: '#38bdf8', subtitle: 'Deterministic Industrial Hazard, Clearance & Evacuation Physics Sandbox' }),
  makeItem({ id: 'flagship_933', code: '#933', tier: 'FLAGSHIP', name: 'VRM Character Rigger', usd: 1790, worlds: ['W25'], href: '/w25_eternal_spellforge_world.html', skinId: 'skin_16', surferPack: 'eternal_spellforge_magic', accent: '#c084fc', subtitle: '20-Bone VRM-1.0 Kinematic Solver & GL04 Idle/Walk Motion Calibrator' }),
  makeItem({ id: 'flagship_934', code: '#934', tier: 'FLAGSHIP', name: 'World Cartographer', usd: 2200, worlds: ['W23'], href: '/living_map.html', skinId: 'skin_07', surferPack: 'eternal_builders_guild', accent: '#4ade80', subtitle: 'Archipelago Terrain Contour, Harbor Navigation & Bridge Mesh Mapper' }),
  makeItem({ id: 'flagship_935', code: '#935', tier: 'FLAGSHIP', name: 'Procedural City Studio', usd: 4200, worlds: ['W05'], href: '/w05_chamber_of_possibilities_world.html', skinId: 'skin_05', surferPack: 'chamber_of_possibilities', accent: '#facc15', subtitle: 'Rule-Driven Zoning, Colonnade Grammar & Instanced Waterfront Generator' }),
  makeItem({ id: 'flagship_936', code: '#936', tier: 'FLAGSHIP', name: 'Gaussian Splat Workbench', usd: 2900, worlds: ['W25'], href: '/w25_eternal_spellforge_world.html', skinId: 'skin_14', surferPack: 'eternal_spellforge_magic', accent: '#f472b6', subtitle: 'Volumetric Point/Splat Inspection, Bounding Crop & Feather Tier Exporter' }),
  makeItem({ id: 'flagship_937', code: '#937', tier: 'FLAGSHIP', name: 'Digital Twin CAD Suite', usd: 5400, worlds: ['W27'], href: '/w27_crystal_dominion_world.html', skinId: 'skin_22', surferPack: 'crystal_dominion_prism', accent: '#22d3ee', subtitle: 'OpenUSD-to-GLB Precision Measurement, Tolerance & Assembly Inspector' }),
  makeItem({ id: 'flagship_938', code: '#938', tier: 'FLAGSHIP', name: 'Projection Designer', usd: 2600, worlds: ['W15'], href: '/w15_cinema_world.html', skinId: 'skin_15', surferPack: 'ai_workforce_agents', accent: '#fb923c', subtitle: 'Architectural Projection Mapping & 7-Format Holographic Surface Designer' }),
  makeItem({ id: 'flagship_939', code: '#939', tier: 'FLAGSHIP', name: 'Founder Command Center', usd: 6500, worlds: ['W10'], href: '/founder-cockpit.html', skinId: 'skin_10', surferPack: 'intelligence_universe', accent: '#f0c975', subtitle: 'Ed25519 QR-Paired Telemetry Console, Mesh Health & Circuit Breaker Hub' }),
  makeItem({ id: 'flagship_940', code: '#940', tier: 'FLAGSHIP', name: 'Blockchain Evidence Observatory', usd: 4900, worlds: ['W21'], href: '/w21_blockchain_world.html', skinId: 'skin_23', surferPack: 'blockchain_nervous_system', accent: '#4cf0b4', subtitle: 'Live 22-Contract + Solana Coin 23-Skin Read-Only Telemetry Observatory' }),
  makeItem({ id: 'flagship_941', code: '#941', tier: 'FLAGSHIP', name: 'Virtual Production Stage', usd: 7500, worlds: ['W12'], href: '/w12_space_worlds_world.html', skinId: 'skin_08', surferPack: 'space_worlds_orbital', accent: '#818cf8', subtitle: '24fps 4K Pre-Viz Dolly Stage, LED Wall Lighting & Shot Take Logger' }),
  makeItem({ id: 'flagship_942', code: '#942', tier: 'FLAGSHIP', name: 'Spatial Research Lab', usd: 999, worlds: ['W07'], href: '/w07_observatory_intelligence_world.html', skinId: 'skin_07', surferPack: 'observatory_intelligence', accent: '#38bdf8', subtitle: 'Local Dataset Notebook, FFT Probe & Hypothesis Comparison Workbench' }),
  makeItem({ id: 'plat_cyb_01', code: 'PLAT-CYB-01', tier: 'FLAGSHIP', name: 'Aegis Seal of Provenance', usd: 4800, worlds: ['W29'], href: '/w29_sovereign_shield_world.html', skinId: 'skin_19', surferPack: 'sovereign_shield_bastion', accent: '#54ecff', subtitle: 'Cryptographic Ed25519 + SHA-256 Chain 777111 Release Notarization Shield' }),
]);

export const CERTIFIED_LIVING_SOFTWARES_25 = Object.freeze([
  ...HERO_ENTRY_APPS_V48.slice(0, 5),
  ...HIGH_TICKET_FLAGSHIPS_20,
]);

export const ONEJOBKITS_10_LIVING_PDFS = Object.freeze([
  makeItem({
    id: 'ojk_01_prop_firm',
    code: 'OJK-PDF-01',
    tier: 'ONEJOBKITS_PDF',
    name: 'Prop-Firm Drawdown Guardian',
    usd: 29,
    worlds: ['W01'],
    skinId: 'skin_04',
    surferPack: 'eternal_archive_library',
    accent: '#22d3ee',
    subtitle: 'Daily max-loss, trailing drawdown buffer & safe lot-size shield PDF',
    inputs: [
      { key: 'balance', label: 'Account Balance ($)', def: 100000 },
      { key: 'maxDrawdownPct', label: 'Max Trailing Drawdown (%)', def: 5 },
      { key: 'riskPerTradePct', label: 'Risk Per Trade (%)', def: 0.5 },
    ],
  }),
  makeItem({
    id: 'ojk_02_contractor_cost',
    code: 'OJK-PDF-02',
    tier: 'ONEJOBKITS_PDF',
    name: '1-Job Contractor Cost Calculator',
    usd: 29,
    worlds: ['W01'],
    skinId: 'skin_06',
    surferPack: 'eternal_archive_library',
    accent: '#f0c975',
    subtitle: 'Labor burden, materials markup, overhead & net profit guard PDF',
    inputs: [
      { key: 'hours', label: 'Labor Hours', def: 16 },
      { key: 'hourlyRate', label: 'Loaded Rate ($/hr)', def: 85 },
      { key: 'materials', label: 'Materials ($)', def: 640 },
    ],
  }),
  makeItem({
    id: 'ojk_03_cost_per_mile',
    code: 'OJK-PDF-03',
    tier: 'ONEJOBKITS_PDF',
    name: 'True Cost Per Mile',
    usd: 24,
    worlds: ['W01'],
    skinId: 'skin_12',
    surferPack: 'eternal_archive_library',
    accent: '#38bdf8',
    subtitle: 'Fuel, maintenance, insurance, lease & deadhead break-even CPM PDF',
    inputs: [
      { key: 'miles', label: 'Monthly Miles', def: 10000 },
      { key: 'fixedMonthly', label: 'Fixed Costs ($/mo)', def: 4200 },
      { key: 'fuelPerMile', label: 'Fuel + Maint ($/mi)', def: 0.78 },
    ],
  }),
  makeItem({
    id: 'ojk_04_sba_sde',
    code: 'OJK-PDF-04',
    tier: 'ONEJOBKITS_PDF',
    name: 'SBA Buyer SDE Calculator',
    usd: 39,
    worlds: ['W01'],
    skinId: 'skin_02',
    surferPack: 'eternal_archive_library',
    accent: '#4ade80',
    subtitle: 'Seller Discretionary Earnings, DSCR coverage & 7(a) debt service PDF',
    inputs: [
      { key: 'netIncome', label: 'Net Income ($)', def: 210000 },
      { key: 'addBacks', label: 'Verified Add-Backs ($)', def: 145000 },
      { key: 'annualDebt', label: 'Annual SBA Debt ($)', def: 225000 },
    ],
  }),
  makeItem({
    id: 'ojk_05_budget_debt',
    code: 'OJK-PDF-05',
    tier: 'ONEJOBKITS_PDF',
    name: 'Personal Budget & Debt Cockpit',
    usd: 19,
    worlds: ['W01'],
    skinId: 'skin_03',
    surferPack: 'eternal_archive_library',
    accent: '#a78bfa',
    subtitle: '50/30/20 allocation, avalanche vs snowball payoff horizon PDF',
    inputs: [
      { key: 'netMonthly', label: 'Monthly Net Income ($)', def: 6500 },
      { key: 'essentials', label: 'Essentials ($)', def: 3100 },
      { key: 'debtExtra', label: 'Extra Debt Payment ($)', def: 450 },
    ],
  }),
  makeItem({
    id: 'ojk_06_caregiver_vault',
    code: 'OJK-PDF-06',
    tier: 'ONEJOBKITS_PDF',
    name: 'Aging-Parent Caregiver Vault',
    usd: 29,
    worlds: ['W01'],
    skinId: 'skin_14',
    surferPack: 'eternal_archive_library',
    accent: '#f472b6',
    subtitle: 'Medications, shift hours, monthly care burn & runway planner PDF',
    inputs: [
      { key: 'weeklyHours', label: 'Weekly Care Hours', def: 35 },
      { key: 'careRate', label: 'Hourly Care Cost ($)', def: 32 },
      { key: 'monthlyAid', label: 'Monthly Stipend/Offset ($)', def: 1200 },
    ],
  }),
  makeItem({
    id: 'ojk_07_executor_vault',
    code: 'OJK-PDF-07',
    tier: 'ONEJOBKITS_PDF',
    name: 'Legacy Executor Vault',
    usd: 34,
    worlds: ['W01'],
    skinId: 'skin_18',
    surferPack: 'eternal_archive_library',
    accent: '#fbbf24',
    subtitle: 'Asset inventory arithmetic, creditor holdback & distribution ledger PDF',
    inputs: [
      { key: 'grossEstate', label: 'Gross Estate ($)', def: 480000 },
      { key: 'liabilities', label: 'Verified Debts ($)', def: 42000 },
      { key: 'heirsCount', label: 'Beneficiaries Count', def: 3 },
    ],
  }),
  makeItem({
    id: 'ojk_08_ai_fleet_guide',
    code: 'OJK-PDF-08',
    tier: 'ONEJOBKITS_PDF',
    name: 'AI Agent Fleet Kill/Keep Guide',
    usd: 29,
    worlds: ['W01'],
    skinId: 'skin_15',
    surferPack: 'eternal_archive_library',
    accent: '#54ecff',
    subtitle: 'Agent ROI score, token burn audit & keep/kill threshold sheet PDF',
    inputs: [
      { key: 'hoursSavedMo', label: 'Hours Saved / Month', def: 28 },
      { key: 'hourlyValue', label: 'Time Value ($/hr)', def: 75 },
      { key: 'monthlySpend', label: 'Agent SaaS Cost ($/mo)', def: 120 },
    ],
  }),
  makeItem({
    id: 'ojk_09_eu_ai_act',
    code: 'OJK-PDF-09',
    tier: 'ONEJOBKITS_PDF',
    name: 'EU AI Act Checker',
    usd: 39,
    worlds: ['W01'],
    skinId: 'skin_19',
    surferPack: 'eternal_archive_library',
    accent: '#60a5fa',
    subtitle: 'Risk-tier scoring (Prohibited/High/Limited/Minimal) & Annex checklist PDF',
    inputs: [
      { key: 'biometricFlag', label: 'Biometric / Critical (0 or 1)', def: 0 },
      { key: 'transparencyControls', label: 'Controls Ready (0-10)', def: 8 },
      { key: 'systemsCount', label: 'Systems Audited', def: 4 },
    ],
  }),
  makeItem({
    id: 'ojk_10_store_dna',
    code: 'OJK-PDF-10',
    tier: 'ONEJOBKITS_PDF',
    name: 'Store DNA 10-Point Auditor',
    usd: 29,
    worlds: ['W01'],
    skinId: 'skin_11',
    surferPack: 'eternal_archive_library',
    accent: '#34d399',
    subtitle: 'Conversion friction, LTV/CAC ratio & margin audit scorecard PDF',
    inputs: [
      { key: 'aov', label: 'Average Order Value ($)', def: 68 },
      { key: 'cac', label: 'Customer Acq Cost ($)', def: 18 },
      { key: 'marginPct', label: 'Gross Margin (%)', def: 62 },
    ],
  }),
]);

export function getWorldHologramStoreConfig(worldCode) {
  const code = String(worldCode || 'W01').trim().toUpperCase();
  const matchingSoftware = [
    ...CERTIFIED_LIVING_SOFTWARES_25,
    HERO_ENTRY_APPS_V48[5], // Ivo Cyborg Desk
  ].filter((item) => item.worlds.includes(code));

  const pdfItems = code === 'W01' ? ONEJOBKITS_10_LIVING_PDFS : [];

  const WORLD_ROLES = {
    W01: 'Eternal Archive · Living Scrolls & 10 OneJobKits Instrument PDFs',
    W02: 'Living Mint Forge · Balancier Packager & Chain 777111 Token Press',
    W03: 'Umbrella Galaxy · Free Family Sanctuary & DePIN Relay Matrix',
    W04: 'Living Agora · Moderated Commerce Hall & PROVADIA-Only Exchange',
    W05: 'Chamber of Possibilities · Procedural City Studio (#935)',
    W06: 'Software Factory · #501 v2.0 Business OS, #926 Agency & #927 Examiner',
    W07: 'Observatory Intelligence · Spatial Research Lab (#942)',
    W08: 'Time Machine · Verified Archaeological Chronology & History Proofs',
    W09: 'Chamber of Trust · Guardian SHA-256 Receipt & Escrow Notary',
    W10: 'Intelligence Universe · Founder Command Center (#939)',
    W11: 'Underground Mine · Exhibition Architect (#929) & Halite Twin',
    W12: 'Space Worlds · Live Broadcast Switcher (#931) & Virtual Production Stage (#941)',
    W13: 'Social Media Universe · PulseScroll 3D & 7 Living Social Holograms',
    W14: 'Software Hospital · Diagnostics, Privacy Shield & Telemetry',
    W15: 'AI City & Workforce · Projection Designer (#938), Ivo Desk & 238 Bodies',
    W16: 'Web3 Services · Non-Custodial Contract Audit & City Service Desk',
    W17: 'Idea Foundry · Product Demo Studio (#925) & Creator Proposals',
    W18: 'Sovereign Estates · Property Studio (#928) & Free Citizen Sanctuaries',
    W19: 'Global Merchant Alliance · Single-Level 10%-30% Affiliate Commerce',
    W20: 'Wallet & Exchange · Dual-Rail Non-Custodial Settlement Terminal',
    W21: 'Blockchain Nervous System · #940 Observatory + 23 Living Contract Skins',
    W22: 'Eternal Gallery · Four Lives Collectible Exhibition (Coin-Only)',
    W23: 'Eternal Builders · 3D Asset Optimizer (#930) & World Cartographer (#934)',
    W24: 'Infinite Academy · WonderForge Kids 3D & Learning Studio (#924)',
    W25: 'Eternal Spellforge · HA-E01 v2.0, VRM Rigger (#933) & Gaussian Splat (#936)',
    W26: 'Vault of Eternity · Multi-Chamber Versioned Integrity Vault',
    W27: 'Crystal Dominion · Safety Simulator (#932) & Digital Twin CAD (#937)',
    W28: 'Constellation of Minds · Offline-First Multi-Agent Policy Router',
    W29: 'Sovereign Shield · PLAT-CYB-01 Aegis Seal of Provenance ($4,800)',
  };

  return {
    worldCode: code,
    storeTitle: WORLD_ROLES[code] || `Living Hologram Storefront (${code})`,
    purpose: WORLD_ROLES[code] || `Living Hologram Storefront (${code})`,
    featuredSoftwares: matchingSoftware.length ? matchingSoftware : [CERTIFIED_LIVING_SOFTWARES_25[0]],
    softwareItems: matchingSoftware,
    pdfItems,
    totalSoftwareCount: matchingSoftware.length + pdfItems.length,
    isCityAssetWorld: ['W04', 'W16', 'W18', 'W22'].includes(code),
    cityHologramSlot: {
      id: `holo_slot_${code.toLowerCase()}`,
      title: `${code} City Hologram Ad Slot`,
      usdRef: 45,
    },
  };
}

export function findSoftwareOrPdfById(itemId) {
  const clean = String(itemId || '').trim();
  return (
    HERO_ENTRY_APPS_V48.find((x) => x.id === clean || x.code === clean) ||
    HIGH_TICKET_FLAGSHIPS_20.find((x) => x.id === clean || x.code === clean) ||
    ONEJOBKITS_10_LIVING_PDFS.find((x) => x.id === clean || x.code === clean) ||
    null
  );
}
