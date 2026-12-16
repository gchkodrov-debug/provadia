/**
 * PROVADIA v47.2.0-LIVE — FOUNDER PRICE SCHEDULE v1.0.0 & COIN-FIRST -20% CALCULATOR
 * ===================================================================================
 * Authoritative Source: config/founder_price_schedule.json
 * Schedule Version:     1.0.0-founder-candidate-2026-12-15
 * Authority:            Founder George Chkodrov
 *
 * Pure Browser + Node ESM · Zero external deps · UTF-8 NO-BOM · $0.00 house spend
 * Non-custodial & simulation-fenced: `signAllowed` is ALWAYS `false`.
 */

export const FOUNDER_SCHEDULE_VERSION = '1.0.0-founder-candidate-2026-12-15';
export const GHOST_PMUSD_CONTRACT = '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493';
export const CANONICAL_SOLANA_PROVADIA_MINT = '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump';
export const PROVADIA_COIN_DISCOUNT_PERCENT = 20;

function deepFreeze(obj) {
  if (obj && typeof obj === 'object') {
    Object.freeze(obj);
    for (const val of Object.values(obj)) {
      deepFreeze(val);
    }
  }
  return obj;
}

export const FOUNDER_PRICE_SCHEDULE_V1 = deepFreeze({
  founderScheduleVersion: '1.0.0-founder-candidate-2026-12-15',
  targetFile: 'config/founder_price_schedule.json',
  authority: 'Founder George Chkodrov',
  freeFirstCivilizationLaw: {
    frontDoorTouringAll30Islands: 0,
    all29RpgWorldsAndPassport: 0,
    freeCitizenHomeWa13: 0,
    personal3dPhysicalBodyAiAgentOnLivingGrid: 0,
    paidAiAgentTiersAllowed: false,
    houseExternalTokenSpend: 0,
  },
  railIsolationRules: {
    chain777111Prv: 'ISOLATED_SOVEREIGN_EVM_C01_TO_C22',
    solanaMainnetProvadiaToken2022: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    crossRailBlendingForbidden: true,
    blockGhostPmusdContract: true,
    provadiaCoinPayDiscountPercent: 20,
  },
  top5LivingSoftwareAppsUsd: {
    harmonicAtlas: { usdCard: 39, provadiaCoinUsdEquiv: 31.20, monthlyFee: 0 },
    wonderForgeKids: { usdCard: 49, provadiaCoinUsdEquiv: 39.20, monthlyFee: 0 },
    ivoCyborgDesk: { usdCard: 79, provadiaCoinUsdEquiv: 63.20, monthlyFee: 0 },
    pulseScroll3D: { usdCard: 149, provadiaCoinUsdEquiv: 119.20, monthlyFee: 0 },
    mintAndExaminerWa03: { usdCard: 245, provadiaCoinUsdEquiv: 196.00, monthlyFee: 0 },
  },
  imperialArchipelago30IslandsUsd: {
    collectionA_IA01_to_IA10: { oneTimeDeedUsd: 1490, year1UpkeepUsd: 0 },
    collectionB_IA11_to_IA20: { oneTimeDeedUsd: 3900, year1UpkeepUsd: 0 },
    collectionC_7FairyTaleFlagships: {
      islands: ['IA-21', 'IA-23', 'IA-25', 'IA-26', 'IA-27', 'IA-28', 'IA-29'],
      oneTimeDeedUsd: 8900,
      year1UpkeepUsd: 0,
    },
    showcaseDuo_4KFlagships: {
      islands: ['IA-22', 'IA-24'],
      oneTimeDeedUsd: 19500,
      year1UpkeepUsd: 0,
    },
    founderCrownReserve_IA30_OceanCitadel: {
      reserveUsd: 29500,
      mode: 'FOUNDER_CAPITAL_SHOWCASE_OR_RESERVE_INQUIRY',
    },
  },
  categories2To9Schedule: {
    villasAndSubParcelsUsd: { standardVilla: 99, waterfrontEstate: 249, commercialPavilion: 399 },
    furnitureCatalogUsd: { starterEssential6CatPack: 0, standardItem: 5, premiumBiomePiece: 19, roomBundle: 29, fullBiomeCollection: 89 },
    customCommissioningQuoteBandsUsd: { tier1MaterialMod: 49, tier2Bespoke3dProp: 249, tier3FullCustomInterior: 1250 },
    holographicAdsMonthlyUsd: { formatD_F_SmallWindow: 29, formatE_Interior: 59, formatC_G_BuildingVideoLoop: 149, formatB_HarborBillboard: 299, formatA_MonumentalSkyline: 699 },
    ownerAdAndPavilionRevenueShare: { ownerSourcedOwnerPct: 80, ownerSourcedPlatformPct: 20, platformSourcedOwnerPct: 65, platformSourcedPlatformPct: 35 },
    secondaryResaleEscrowFees: { platformEscrowFeePct: 3.5, collectionCCapPct: 2.5, customCreatorRoyaltyPct: 5.0, cancelOrFailFeePct: 0 },
    personalAiAgentsAndConcierge: { embodied3dPhysicalBodyPersonalAgentFc021: 0, offlineSolnikMindV26: 0, byoKeyMarkup: 0 },
    eventsSpotlightsAndCosmeticsUsd: { weeklyHarborSpotlight: 79, islandFlagAndPassportBranding: 59, cosmeticTransportLivery: 15, ticketedEventPlatformFeePct: 5.0 },
  },
});

export function computeProvadiaCoinEquivUsd(usd) {
  const n = Number(usd);
  if (!Number.isFinite(n) || n < 0) return null;
  if (n === 0) return 0;
  return Number((n * ((100 - PROVADIA_COIN_DISCOUNT_PERCENT) / 100)).toFixed(2));
}

function fmtUsdIntOrDec(val, forceTwoDec = false) {
  const n = Number(val);
  if (!Number.isFinite(n)) return '$0.00';
  const isInt = Number.isInteger(n) && !forceTwoDec;
  return `$${n.toLocaleString('en-US', {
    minimumFractionDigits: isInt ? 0 : 2,
    maximumFractionDigits: isInt ? 0 : 2,
  })}`;
}

export function formatDualPrice(usd, unitSuffix = '') {
  const n = Number(usd);
  if (!Number.isFinite(n) || n < 0) return 'UNAVAILABLE';
  if (n === 0) return `$0.00 FREE${unitSuffix}`;
  const coin = computeProvadiaCoinEquivUsd(n);
  return `${fmtUsdIntOrDec(n)} USD${unitSuffix} · ${fmtUsdIntOrDec(coin, true)} PROVADIA${unitSuffix} (-20%)`;
}

const APP_KEY_MAP = Object.freeze({
  harmonicAtlas: { key: 'harmonicAtlas', layerId: 'layer_1_ha_e01', label: 'HA-E01 / Harmonic Atlas' },
  ha_e01: { key: 'harmonicAtlas', layerId: 'layer_1_ha_e01', label: 'HA-E01 / Harmonic Atlas' },
  layer_1_ha_e01: { key: 'harmonicAtlas', layerId: 'layer_1_ha_e01', label: 'HA-E01 / Harmonic Atlas' },
  wonderForgeKids: { key: 'wonderForgeKids', layerId: 'layer_2_wonderforge', label: 'WonderForge Kids' },
  layer_2_wonderforge: { key: 'wonderForgeKids', layerId: 'layer_2_wonderforge', label: 'WonderForge Kids' },
  ivoCyborgDesk: { key: 'ivoCyborgDesk', layerId: 'layer_3_ivo_desk', label: 'Ivo Cyborg Desk' },
  layer_3_ivo_desk: { key: 'ivoCyborgDesk', layerId: 'layer_3_ivo_desk', label: 'Ivo Cyborg Desk' },
  pulseScroll3D: { key: 'pulseScroll3D', layerId: 'layer_4_pulsescroll', label: 'PulseScroll 3D' },
  layer_4_pulsescroll: { key: 'pulseScroll3D', layerId: 'layer_4_pulsescroll', label: 'PulseScroll 3D' },
  mintAndExaminerWa03: { key: 'mintAndExaminerWa03', layerId: 'layer_5_wa03_mint', label: 'WA03 Living Mint & Examiner' },
  wa03: { key: 'mintAndExaminerWa03', layerId: 'layer_5_wa03_mint', label: 'WA03 Living Mint & Examiner' },
  layer_5_wa03_mint: { key: 'mintAndExaminerWa03', layerId: 'layer_5_wa03_mint', label: 'WA03 Living Mint & Examiner' },
});

export function getTop5AppPricing(appOrLayerKey) {
  const raw = String(appOrLayerKey || '').trim();
  if (raw === 'layer_6_kernel' || raw === 'freeCore') {
    return {
      key: 'layer_6_kernel',
      layerId: 'layer_6_kernel',
      label: 'Layer 6 Kernel (Free-First Core)',
      usdCard: 0,
      provadiaCoinUsdEquiv: 0,
      monthlyFee: 0,
      priceBadge: '$0.00 FREE FOREVER · $0/mo',
    };
  }
  const hit = APP_KEY_MAP[raw];
  if (!hit) return null;
  const spec = FOUNDER_PRICE_SCHEDULE_V1.top5LivingSoftwareAppsUsd[hit.key];
  return {
    ...hit,
    usdCard: spec.usdCard,
    provadiaCoinUsdEquiv: spec.provadiaCoinUsdEquiv,
    monthlyFee: spec.monthlyFee,
    priceBadge: `${fmtUsdIntOrDec(spec.usdCard)} USD · ${fmtUsdIntOrDec(spec.provadiaCoinUsdEquiv, true)} PROVADIA (-20%) · $0/mo`,
  };
}

const COLLECTION_C_7_SET = new Set(FOUNDER_PRICE_SCHEDULE_V1.imperialArchipelago30IslandsUsd.collectionC_7FairyTaleFlagships.islands);
const SHOWCASE_DUO_SET = new Set(FOUNDER_PRICE_SCHEDULE_V1.imperialArchipelago30IslandsUsd.showcaseDuo_4KFlagships.islands);

export function getIslandPricingById(islandId) {
  const id = String(islandId || '').trim().toUpperCase();
  const num = Number.parseInt(id.replace(/^IA-/, ''), 10);
  if (!/^IA-\d{2}$/.test(id) || !Number.isFinite(num) || num < 1 || num > 30) {
    return null;
  }

  if (id === 'IA-30') {
    const reserveUsd = FOUNDER_PRICE_SCHEDULE_V1.imperialArchipelago30IslandsUsd.founderCrownReserve_IA30_OceanCitadel.reserveUsd;
    return {
      islandId: id,
      tierKey: 'founderCrownReserve_IA30_OceanCitadel',
      tierLabel: 'Founder Crown Reserve (IA-30 Ocean Citadel)',
      oneTimeDeedUsd: null,
      reserveUsd,
      provadiaCoinUsdEquiv: null,
      year1UpkeepUsd: 0,
      resaleFeePct: 2.5,
      resaleFeeBps: 250,
      isCrownReserve: true,
      mode: 'FOUNDER_CAPITAL_SHOWCASE_OR_RESERVE_INQUIRY',
      priceDisplay: `$${reserveUsd.toLocaleString('en-US')} USD Reserve · Founder Capital Showcase / Reserve Inquiry`,
    };
  }

  if (SHOWCASE_DUO_SET.has(id)) {
    const usd = FOUNDER_PRICE_SCHEDULE_V1.imperialArchipelago30IslandsUsd.showcaseDuo_4KFlagships.oneTimeDeedUsd;
    const coin = computeProvadiaCoinEquivUsd(usd);
    return {
      islandId: id,
      tierKey: 'showcaseDuo_4KFlagships',
      tierLabel: '4K Showcase Duo Flagship',
      oneTimeDeedUsd: usd,
      reserveUsd: null,
      provadiaCoinUsdEquiv: coin,
      year1UpkeepUsd: 0,
      resaleFeePct: 2.5,
      resaleFeeBps: 250,
      isCrownReserve: false,
      mode: 'ONE_TIME_DEED_CANDIDATE',
      priceDisplay: `${formatDualPrice(usd)} · $0 Yr-1 Upkeep`,
    };
  }

  if (COLLECTION_C_7_SET.has(id)) {
    const usd = FOUNDER_PRICE_SCHEDULE_V1.imperialArchipelago30IslandsUsd.collectionC_7FairyTaleFlagships.oneTimeDeedUsd;
    const coin = computeProvadiaCoinEquivUsd(usd);
    return {
      islandId: id,
      tierKey: 'collectionC_7FairyTaleFlagships',
      tierLabel: 'Collection C Fairy-Tale Flagship',
      oneTimeDeedUsd: usd,
      reserveUsd: null,
      provadiaCoinUsdEquiv: coin,
      year1UpkeepUsd: 0,
      resaleFeePct: 2.5,
      resaleFeeBps: 250,
      isCrownReserve: false,
      mode: 'ONE_TIME_DEED_CANDIDATE',
      priceDisplay: `${formatDualPrice(usd)} · $0 Yr-1 Upkeep`,
    };
  }

  if (num >= 11 && num <= 20) {
    const usd = FOUNDER_PRICE_SCHEDULE_V1.imperialArchipelago30IslandsUsd.collectionB_IA11_to_IA20.oneTimeDeedUsd;
    const coin = computeProvadiaCoinEquivUsd(usd);
    return {
      islandId: id,
      tierKey: 'collectionB_IA11_to_IA20',
      tierLabel: 'Collection B Sanctuary Island (IA-11..IA-20)',
      oneTimeDeedUsd: usd,
      reserveUsd: null,
      provadiaCoinUsdEquiv: coin,
      year1UpkeepUsd: 0,
      resaleFeePct: 3.5,
      resaleFeeBps: 350,
      isCrownReserve: false,
      mode: 'ONE_TIME_DEED_CANDIDATE',
      priceDisplay: `${formatDualPrice(usd)} · $0 Yr-1 Upkeep`,
    };
  }

  const usd = FOUNDER_PRICE_SCHEDULE_V1.imperialArchipelago30IslandsUsd.collectionA_IA01_to_IA10.oneTimeDeedUsd;
  const coin = computeProvadiaCoinEquivUsd(usd);
  return {
    islandId: id,
    tierKey: 'collectionA_IA01_to_IA10',
    tierLabel: 'Collection A Citizen Island (IA-01..IA-10)',
    oneTimeDeedUsd: usd,
    reserveUsd: null,
    provadiaCoinUsdEquiv: coin,
    year1UpkeepUsd: 0,
    resaleFeePct: 3.5,
    resaleFeeBps: 350,
    isCrownReserve: false,
    mode: 'ONE_TIME_DEED_CANDIDATE',
    priceDisplay: `${formatDualPrice(usd)} · $0 Yr-1 Upkeep`,
  };
}

export const STARTER_ESSENTIAL_6_CAT_IDS = Object.freeze([
  'lr_sofa',
  'br_bed',
  'kt_fridge',
  'of_desk',
  'od_bench',
  'pr_pedestal',
]);

export function getFurnitureItemPricing(itemOrId) {
  const item = typeof itemOrId === 'string'
    ? { id: itemOrId, category: itemOrId.startsWith('pr_') ? 'PREMIUM' : 'STANDARD' }
    : (itemOrId || {});
  const sched = FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule.furnitureCatalogUsd;
  const isStarter = STARTER_ESSENTIAL_6_CAT_IDS.includes(item.id);
  const isPremium = String(item.category || '').toUpperCase() === 'PREMIUM';
  const usdCard = isStarter ? sched.starterEssential6CatPack : (isPremium ? sched.premiumBiomePiece : sched.standardItem);
  const provadiaCoinUsdEquiv = computeProvadiaCoinEquivUsd(usdCard);
  return {
    starterPackIncluded: isStarter,
    tier: isStarter ? 'STARTER_6_CAT_PACK_FREE' : (isPremium ? 'PREMIUM_BIOME_PIECE' : 'STANDARD_ITEM'),
    usdCard,
    provadiaCoinUsdEquiv,
    roomBundleUsd: sched.roomBundle,
    roomBundleCoinUsdEquiv: computeProvadiaCoinEquivUsd(sched.roomBundle),
    fullBiomeCollectionUsd: sched.fullBiomeCollection,
    fullBiomeCollectionCoinUsdEquiv: computeProvadiaCoinEquivUsd(sched.fullBiomeCollection),
    priceDisplay: isStarter
      ? `$0.00 FREE (Starter 6-Cat Pack) · Addl: ${formatDualPrice(isPremium ? sched.premiumBiomePiece : sched.standardItem)}`
      : formatDualPrice(usdCard),
  };
}

export function getHoloAdFormatPricing(formatLetter) {
  const fmt = String(formatLetter || '').trim().toUpperCase();
  const ads = FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule.holographicAdsMonthlyUsd;
  let usdMonthly = ads.formatD_F_SmallWindow;
  let tierKey = 'formatD_F_SmallWindow';
  if (fmt === 'A') {
    usdMonthly = ads.formatA_MonumentalSkyline;
    tierKey = 'formatA_MonumentalSkyline';
  } else if (fmt === 'B') {
    usdMonthly = ads.formatB_HarborBillboard;
    tierKey = 'formatB_HarborBillboard';
  } else if (fmt === 'C' || fmt === 'G') {
    usdMonthly = ads.formatC_G_BuildingVideoLoop;
    tierKey = 'formatC_G_BuildingVideoLoop';
  } else if (fmt === 'E') {
    usdMonthly = ads.formatE_Interior;
    tierKey = 'formatE_Interior';
  }
  const provadiaCoinUsdEquiv = computeProvadiaCoinEquivUsd(usdMonthly);
  return {
    format: fmt,
    tierKey,
    usdMonthly,
    provadiaCoinUsdEquiv,
    priceDisplay: formatDualPrice(usdMonthly, '/mo'),
  };
}

export function getResaleEscrowFeeSchedule(islandId, { customCreatorAsset = false, outcome = 'COMPLETE' } = {}) {
  const fees = FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule.secondaryResaleEscrowFees;
  const cleanOutcome = String(outcome || 'COMPLETE').trim().toUpperCase();
  if (cleanOutcome === 'CANCEL' || cleanOutcome === 'FAIL' || cleanOutcome === 'CANCELLED' || cleanOutcome === 'FAILED') {
    return {
      islandId: String(islandId || '').toUpperCase(),
      outcome: cleanOutcome,
      platformFeePct: fees.cancelOrFailFeePct,
      platformFeeBps: 0,
      customCreatorRoyaltyPct: 0,
      totalFeePct: 0,
      isCollectionCCapped: false,
    };
  }
  const cleanId = String(islandId || '').trim().toUpperCase();
  const num = Number.parseInt(cleanId.replace(/^IA-/, ''), 10);
  const isCollectionCTier = Number.isFinite(num) && num >= 21 && num <= 30;
  const platformFeePct = isCollectionCTier ? fees.collectionCCapPct : fees.platformEscrowFeePct;
  const customCreatorRoyaltyPct = customCreatorAsset ? fees.customCreatorRoyaltyPct : 0;
  return {
    islandId: cleanId,
    outcome: cleanOutcome,
    platformFeePct,
    platformFeeBps: Math.round(platformFeePct * 100),
    collectionCCapPct: fees.collectionCCapPct,
    standardEscrowFeePct: fees.platformEscrowFeePct,
    customCreatorRoyaltyPct,
    cancelOrFailFeePct: fees.cancelOrFailFeePct,
    totalFeePct: Number((platformFeePct + customCreatorRoyaltyPct).toFixed(2)),
    isCollectionCCapped: isCollectionCTier,
  };
}

export function getCategories2To9DualDisplay() {
  const c = FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule;
  return {
    villas: [
      { key: 'standardVilla', label: 'Standard Villa / Sub-Parcel', usd: c.villasAndSubParcelsUsd.standardVilla, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.villasAndSubParcelsUsd.standardVilla), display: formatDualPrice(c.villasAndSubParcelsUsd.standardVilla) },
      { key: 'waterfrontEstate', label: 'Waterfront Estate', usd: c.villasAndSubParcelsUsd.waterfrontEstate, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.villasAndSubParcelsUsd.waterfrontEstate), display: formatDualPrice(c.villasAndSubParcelsUsd.waterfrontEstate) },
      { key: 'commercialPavilion', label: 'Commercial Pavilion', usd: c.villasAndSubParcelsUsd.commercialPavilion, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.villasAndSubParcelsUsd.commercialPavilion), display: formatDualPrice(c.villasAndSubParcelsUsd.commercialPavilion) },
    ],
    furniture: [
      { key: 'starterEssential6CatPack', label: 'Starter Essential 6-Cat Pack', usd: c.furnitureCatalogUsd.starterEssential6CatPack, coinUsdEquiv: 0, display: '$0.00 FREE' },
      { key: 'standardItem', label: 'Standard Furniture Item', usd: c.furnitureCatalogUsd.standardItem, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.furnitureCatalogUsd.standardItem), display: formatDualPrice(c.furnitureCatalogUsd.standardItem) },
      { key: 'premiumBiomePiece', label: 'Premium Biome Piece', usd: c.furnitureCatalogUsd.premiumBiomePiece, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.furnitureCatalogUsd.premiumBiomePiece), display: formatDualPrice(c.furnitureCatalogUsd.premiumBiomePiece) },
      { key: 'roomBundle', label: 'Room Bundle', usd: c.furnitureCatalogUsd.roomBundle, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.furnitureCatalogUsd.roomBundle), display: formatDualPrice(c.furnitureCatalogUsd.roomBundle) },
      { key: 'fullBiomeCollection', label: 'Full Biome Collection', usd: c.furnitureCatalogUsd.fullBiomeCollection, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.furnitureCatalogUsd.fullBiomeCollection), display: formatDualPrice(c.furnitureCatalogUsd.fullBiomeCollection) },
    ],
    commissioning: [
      { key: 'tier1MaterialMod', label: 'Tier 1 Material Mod', usd: c.customCommissioningQuoteBandsUsd.tier1MaterialMod, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.customCommissioningQuoteBandsUsd.tier1MaterialMod), display: formatDualPrice(c.customCommissioningQuoteBandsUsd.tier1MaterialMod) },
      { key: 'tier2Bespoke3dProp', label: 'Tier 2 Bespoke 3D Prop', usd: c.customCommissioningQuoteBandsUsd.tier2Bespoke3dProp, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.customCommissioningQuoteBandsUsd.tier2Bespoke3dProp), display: formatDualPrice(c.customCommissioningQuoteBandsUsd.tier2Bespoke3dProp) },
      { key: 'tier3FullCustomInterior', label: 'Tier 3 Full Custom Interior', usd: c.customCommissioningQuoteBandsUsd.tier3FullCustomInterior, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.customCommissioningQuoteBandsUsd.tier3FullCustomInterior), display: formatDualPrice(c.customCommissioningQuoteBandsUsd.tier3FullCustomInterior) },
    ],
    holographicAds: [
      { key: 'formatD_F_SmallWindow', label: 'Format D / F Small Window', usdMonthly: c.holographicAdsMonthlyUsd.formatD_F_SmallWindow, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.holographicAdsMonthlyUsd.formatD_F_SmallWindow), display: formatDualPrice(c.holographicAdsMonthlyUsd.formatD_F_SmallWindow, '/mo') },
      { key: 'formatE_Interior', label: 'Format E Interior Display', usdMonthly: c.holographicAdsMonthlyUsd.formatE_Interior, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.holographicAdsMonthlyUsd.formatE_Interior), display: formatDualPrice(c.holographicAdsMonthlyUsd.formatE_Interior, '/mo') },
      { key: 'formatC_G_BuildingVideoLoop', label: 'Format C / G Building Video Loop', usdMonthly: c.holographicAdsMonthlyUsd.formatC_G_BuildingVideoLoop, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.holographicAdsMonthlyUsd.formatC_G_BuildingVideoLoop), display: formatDualPrice(c.holographicAdsMonthlyUsd.formatC_G_BuildingVideoLoop, '/mo') },
      { key: 'formatB_HarborBillboard', label: 'Format B Harbor Billboard', usdMonthly: c.holographicAdsMonthlyUsd.formatB_HarborBillboard, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.holographicAdsMonthlyUsd.formatB_HarborBillboard), display: formatDualPrice(c.holographicAdsMonthlyUsd.formatB_HarborBillboard, '/mo') },
      { key: 'formatA_MonumentalSkyline', label: 'Format A Monumental Skyline', usdMonthly: c.holographicAdsMonthlyUsd.formatA_MonumentalSkyline, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.holographicAdsMonthlyUsd.formatA_MonumentalSkyline), display: formatDualPrice(c.holographicAdsMonthlyUsd.formatA_MonumentalSkyline, '/mo') },
    ],
    ownerRevenueShare: {
      ...c.ownerAdAndPavilionRevenueShare,
      display: 'Owner-Sourced: 80% Owner / 20% Platform · Platform-Sourced: 65% Owner / 35% Platform',
    },
    secondaryResaleEscrowFees: {
      ...c.secondaryResaleEscrowFees,
      display: '3.5% Standard Escrow · 2.5% Collection C Cap · 5.0% Custom Creator Royalty · 0% Cancel/Fail Fee',
    },
    personalAiAgents: {
      ...c.personalAiAgentsAndConcierge,
      display: '$0.00 FC-021 3D Personal AI Agent · $0.00 Offline Solnik Mind v26 · $0 BYO Key Markup (Paid Tiers Forbidden)',
    },
    eventsSpotlightsAndCosmetics: [
      { key: 'weeklyHarborSpotlight', label: 'Weekly Harbor Spotlight', usd: c.eventsSpotlightsAndCosmeticsUsd.weeklyHarborSpotlight, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.eventsSpotlightsAndCosmeticsUsd.weeklyHarborSpotlight), display: formatDualPrice(c.eventsSpotlightsAndCosmeticsUsd.weeklyHarborSpotlight) },
      { key: 'islandFlagAndPassportBranding', label: 'Island Flag & Passport Branding', usd: c.eventsSpotlightsAndCosmeticsUsd.islandFlagAndPassportBranding, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.eventsSpotlightsAndCosmeticsUsd.islandFlagAndPassportBranding), display: formatDualPrice(c.eventsSpotlightsAndCosmeticsUsd.islandFlagAndPassportBranding) },
      { key: 'cosmeticTransportLivery', label: 'Cosmetic Transport Livery', usd: c.eventsSpotlightsAndCosmeticsUsd.cosmeticTransportLivery, coinUsdEquiv: computeProvadiaCoinEquivUsd(c.eventsSpotlightsAndCosmeticsUsd.cosmeticTransportLivery), display: formatDualPrice(c.eventsSpotlightsAndCosmeticsUsd.cosmeticTransportLivery) },
      { key: 'ticketedEventPlatformFeePct', label: 'Ticketed Event Platform Fee', pct: c.eventsSpotlightsAndCosmeticsUsd.ticketedEventPlatformFeePct, display: '5.0% Platform Fee' },
    ],
  };
}

export function quoteFounderScheduleItem({
  category,
  itemKey,
  rail = 'PROVADIA_COIN',
  blendRails = false,
  contractAddress = '',
  customCreatorAsset = false,
  outcome = 'COMPLETE',
} = {}) {
  const cleanAddr = String(contractAddress || '').trim().toLowerCase();
  if (cleanAddr && (cleanAddr === GHOST_PMUSD_CONTRACT || /pmusd/i.test(cleanAddr))) {
    return {
      ok: false,
      statusCode: 400,
      code: 'GHOST_PMUSD_BLOCKED',
      message: 'Historical ghost PMUSD contract is permanently blocked under railIsolationRules.',
      signAllowed: false,
    };
  }
  const cleanRail = String(rail || 'PROVADIA_COIN').trim().toUpperCase();
  if (blendRails === true || cleanRail.includes('BLEND') || (cleanRail.includes('777111') && cleanRail.includes('SOLANA'))) {
    return {
      ok: false,
      statusCode: 400,
      code: 'CROSS_RAIL_BLENDING_FORBIDDEN',
      message: 'Chain 777111 PRV and Solana Mainnet PROVADIA must stay strictly isolated.',
      signAllowed: false,
    };
  }

  const cat = String(category || '').trim();
  const key = String(itemKey || '').trim();

  if (cat === 'personalAiAgentsAndConcierge' || /paid.*agent/i.test(cat) || /paid.*agent/i.test(key)) {
    if (key && !Object.prototype.hasOwnProperty.call(FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule.personalAiAgentsAndConcierge, key)) {
      return {
        ok: false,
        statusCode: 400,
        code: 'PAID_AI_AGENT_TIERS_FORBIDDEN',
        message: 'Paid AI agent tiers are forbidden under freeFirstCivilizationLaw ($0.00 forever).',
        paidAiAgentTiersAllowed: false,
        signAllowed: false,
      };
    }
    return {
      ok: true,
      statusCode: 200,
      category: 'personalAiAgentsAndConcierge',
      itemKey: key || 'embodied3dPhysicalBodyPersonalAgentFc021',
      usd: 0,
      provadiaCoinUsdEquiv: 0,
      discountPercent: PROVADIA_COIN_DISCOUNT_PERCENT,
      display: '$0.00 FREE FOREVER',
      paidAiAgentTiersAllowed: false,
      signAllowed: false,
    };
  }

  if (cat === 'top5LivingSoftwareAppsUsd' || cat === 'top5Apps') {
    const app = getTop5AppPricing(key);
    if (!app) return { ok: false, statusCode: 404, code: 'UNKNOWN_TOP5_APP', itemKey: key, signAllowed: false };
    return {
      ok: true,
      statusCode: 200,
      category: 'top5LivingSoftwareAppsUsd',
      itemKey: app.key,
      usd: app.usdCard,
      provadiaCoinUsdEquiv: app.provadiaCoinUsdEquiv,
      monthlyFee: 0,
      discountPercent: PROVADIA_COIN_DISCOUNT_PERCENT,
      display: app.priceBadge,
      signAllowed: false,
    };
  }

  if (cat === 'imperialArchipelago30IslandsUsd' || cat === 'islands') {
    const isl = getIslandPricingById(key);
    if (!isl) return { ok: false, statusCode: 404, code: 'UNKNOWN_ISLAND_ID', itemKey: key, signAllowed: false };
    return {
      ok: true,
      statusCode: 200,
      category: 'imperialArchipelago30IslandsUsd',
      itemKey: isl.islandId,
      tierKey: isl.tierKey,
      usd: isl.isCrownReserve ? isl.reserveUsd : isl.oneTimeDeedUsd,
      reserveUsd: isl.reserveUsd,
      provadiaCoinUsdEquiv: isl.provadiaCoinUsdEquiv,
      year1UpkeepUsd: isl.year1UpkeepUsd,
      resaleFeePct: isl.resaleFeePct,
      resaleFeeBps: isl.resaleFeeBps,
      mode: isl.mode,
      isCrownReserve: isl.isCrownReserve,
      discountPercent: isl.isCrownReserve ? 0 : PROVADIA_COIN_DISCOUNT_PERCENT,
      display: isl.priceDisplay,
      signAllowed: false,
    };
  }

  if (cat === 'secondaryResaleEscrowFees') {
    const fee = getResaleEscrowFeeSchedule(key || 'IA-01', { customCreatorAsset, outcome });
    return {
      ok: true,
      statusCode: 200,
      category: 'secondaryResaleEscrowFees',
      itemKey: fee.islandId,
      ...fee,
      signAllowed: false,
    };
  }

  if (cat === 'holographicAdsMonthlyUsd') {
    const ads = FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule.holographicAdsMonthlyUsd;
    if (Object.prototype.hasOwnProperty.call(ads, key)) {
      const usd = ads[key];
      return {
        ok: true,
        statusCode: 200,
        category: cat,
        itemKey: key,
        usdMonthly: usd,
        provadiaCoinUsdEquiv: computeProvadiaCoinEquivUsd(usd),
        discountPercent: PROVADIA_COIN_DISCOUNT_PERCENT,
        display: formatDualPrice(usd, '/mo'),
        signAllowed: false,
      };
    }
    const fmt = getHoloAdFormatPricing(key);
    return {
      ok: true,
      statusCode: 200,
      category: cat,
      itemKey: key,
      ...fmt,
      discountPercent: PROVADIA_COIN_DISCOUNT_PERCENT,
      signAllowed: false,
    };
  }

  const catObj = FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule[cat];
  if (catObj && Object.prototype.hasOwnProperty.call(catObj, key)) {
    const val = catObj[key];
    if (typeof val === 'number') {
      const isPct = /Pct$/i.test(key);
      return {
        ok: true,
        statusCode: 200,
        category: cat,
        itemKey: key,
        usd: isPct ? null : val,
        pct: isPct ? val : null,
        provadiaCoinUsdEquiv: isPct ? null : computeProvadiaCoinEquivUsd(val),
        discountPercent: isPct ? 0 : PROVADIA_COIN_DISCOUNT_PERCENT,
        display: isPct ? `${val}%` : formatDualPrice(val),
        signAllowed: false,
      };
    }
  }

  return {
    ok: false,
    statusCode: 404,
    code: 'UNKNOWN_SCHEDULE_ITEM',
    category: cat,
    itemKey: key,
    signAllowed: false,
  };
}
