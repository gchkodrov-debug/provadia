/**
 * PROVADIA v57.0.0 §5 — WA26 TWO-ZONE HARBOR SHOWCASE & FC-021 3D AI AGENT VISITOR SHOPPING PROTOCOL
 * ===================================================================================================
 * - Zone 1 (Public Harbor Showcase Pier & Balcony Ad Beacon — ON by default for owners) broadcasts
 *   StorefrontCatalog ULDC feeds + AM-06 promo capsules to W04, W13, and CP-10 Lens 06.
 * - Zone 2 (Private Residence Villa / Citadel Chambers — Locked by default via Ed25519 Owner Deed).
 * - Citizens' 4 Free FC-021 3D AI Agents cross bridges, query open StorefrontCatalog ULDC capsules,
 *   return a verified 3-option comparison, and hand off strictly to human-confirmed checkout
 *   (0 autonomous spending ever).
 */

import { livingSynapseBus, verifyUniversalLivingDataCapsule } from './living_synapse_bus.mjs';

export const WA26_SAMPLE_HARBORS = Object.freeze([
  {
    parcelId: 'WA26-HARBOR-IA21',
    islandName: 'IA-21 Emerald Crystal Harbor Showcase',
    zone1PublicShowcaseOpen: true,
    zone2PrivateResidenceLocked: true,
    items: [
      { id: 'KIT_FANTASY_SHOP_01', title: 'Emerald Fantasy Guild Shop Kit (3D + Audio)', category: 'shop_kit', usdEquiv: 79, regime: 'A_SOFTWARE', route: '/suites/?suite=spatial&blade=SP-09' },
      { id: 'AM06_PROMO_STEM_01', title: '110Hz Hypogeum Storefront Intro Stinger', category: 'audio_promo', usdEquiv: 29, regime: 'A_SOFTWARE', route: '/islands/am06_hypogeum.html' },
    ],
  },
  {
    parcelId: 'WA26-HARBOR-IA24',
    islandName: 'IA-24 Golden Clockwork Villa Pier',
    zone1PublicShowcaseOpen: true,
    zone2PrivateResidenceLocked: true,
    items: [
      { id: 'OJK_CONTRACTOR_PDF', title: 'OneJobKits Contractor Tax & Job-Costing PDF', category: 'tax_tool', usdEquiv: 29, regime: 'A_SOFTWARE', route: '/suites/' },
      { id: 'VILLA_SKY_DEED_24B', title: 'IA-24 Waterfront Balcony Villa Deed (Coin/777111)', category: 'real_estate', usdEquiv: 249, regime: 'B_SOVEREIGN_ASSET', route: '/walkin_estates/' },
    ],
  },
  {
    parcelId: 'WA26-HARBOR-CP04',
    islandName: 'CP-04 Venus Aerostat Pavilion Harbor',
    zone1PublicShowcaseOpen: true,
    zone2PrivateResidenceLocked: true,
    items: [
      { id: 'CLOUD_SHADER_PRESET_04', title: 'MANI + SACW-v2 Sunset Ocean Shader Preset Pack', category: 'shop_kit', usdEquiv: 49, regime: 'A_SOFTWARE', route: '/planets/cp04_venus.html' },
      { id: 'TAX_LEDGER_W3_01', title: 'W3-01 Offline Multi-Chain Crypto Tax & 1099-DA', category: 'tax_tool', usdEquiv: 49, regime: 'A_SOFTWARE', route: '/suites/?suite=web3&blade=W3-01' },
    ],
  },
]);

export function toggleWa26PrivacyZone(harborState, zone1Open, zone2Locked = true) {
  return {
    ...harborState,
    zone1PublicShowcaseOpen: Boolean(zone1Open),
    zone2PrivateResidenceLocked: Boolean(zone2Locked),
    ed25519ZoneGuard: zone2Locked ? 'PRIVATE_OWNER_OR_INVITED_ONLY' : 'OWNER_SESSION_UNLOCKED',
  };
}

export async function dispatchFc021VisitorScout({
  queryText = '3D fantasy shop kits or tax tools under $99',
  maxBudgetUsd = 99,
  agentId = 'FC-021-SOLNIK-SCOUT-01',
} = {}) {
  const q = String(queryText || '').toLowerCase();
  const candidates = [];

  for (const h of WA26_SAMPLE_HARBORS) {
    if (!h.zone1PublicShowcaseOpen) continue;
    const emitted = await livingSynapseBus.emitCapsule({
      capsuleType: 'StorefrontCatalog',
      sourceNode: h.parcelId,
      targetNode: 'W04',
      typedPayload: { islandName: h.islandName, items: h.items, zone1PublicShowcaseOpen: true },
    });
    const ver = await verifyUniversalLivingDataCapsule(emitted.capsule);
    for (const it of h.items) {
      if (it.usdEquiv > maxBudgetUsd) continue;
      const tokens = q.split(/\s+/).filter((t) => t.length > 2);
      const hay = `${it.title} ${it.category} ${h.islandName}`.toLowerCase();
      const hits = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      candidates.push({
        ...it,
        sourceHarbor: h.parcelId,
        islandName: h.islandName,
        uldcCapsuleId: emitted.capsule.capsuleId,
        uldcVerified: ver.valid,
        relevanceScore: hits + (it.usdEquiv <= 79 ? 1 : 0),
        requiresHumanCheckoutConfirmation: true,
        autonomousSpendingAllowed: false,
      });
    }
  }

  const top3 = candidates.sort((a, b) => b.relevanceScore - a.relevanceScore || a.usdEquiv - b.usdEquiv).slice(0, 3);
  return {
    ok: top3.length > 0,
    agentId,
    queryText,
    maxBudgetUsd,
    autonomousSpendingExecuted: false,
    requiresHumanCheckoutConfirmation: true,
    verified3OptionComparison: top3,
  };
}
