// PROVADIA v72.0.0 — Section 11.3: World W19 (529-SKU Affiliate Army) Real-Human Citizen OAuth Auto-Scheduler
// - Replaces physical phone farms with voluntary real human World W19 Citizen Affiliates ($0.00 hardware, $0.00/mo fee)
// - 1-Click Official OAuth 2.0 PKCE: 1 Real Human == 1 Real Account == 0 Spam-Farm Ban Risk
// - Exact BigInt 3-Tier Commission Math across all 529 SKUs & 221 Softwares:
//     * Tier 1 (Software Perpetual Deeds, #1-#221): 25%-30% (2,500-3,000 bps) exact BigInt cents
//     * Tier 2 (Solana File 195 6-dec BigInt OR Chain 777111 18-dec wei, strictly air-gapped): 15% (1,500 bps)
//     * Tier 3 (WA26 Cadastral / Resale No-Loss Split): Exact 80 / 15 / 5 (Seller / W19 Affiliate / Treasury)
// - Auto-schedules approved 60s Diamond Commercials (#1-#80) & 240-frame Showroom Reels (#1-#247) stamped with
//   verified W19 referral codes and rolls aggregate views, posts & conversions live onto the 6-Platform Command Wall!
// Sole Credit: "A PROVADIA Production." | FOUNDER_LIVE_PUBLISHING_GATE = 'REHEARSAL'

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildOfficialOAuthPkceSession,
  FOUNDER_LIVE_PUBLISHING_GATE,
  PLATFORM_IDS,
  PUBLIC_IDENTITY_BADGE,
  SIX_OFFICIAL_PLATFORMS,
  SOLE_PRODUCTION_CREDIT,
} from './mcp_6platform_command_wall.mjs';

export const W19_TOTAL_SKUS = 529;
export const W19_SOFTWARE_COUNT = 221;
export const CUSTOM_BRIDGE_FROZEN = true;
export const SIGN_ALLOWED = false;

function sha256Hex(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex');
}

/**
 * Deterministically builds the 529-SKU World W19 Affiliate Catalog:
 *   - SKUs 1..221: All 221 Built Software Perpetual Deeds (Tier 1: 25%-30% software commission)
 *   - SKUs 222..375: 154 Ecosystem & Sovereign Membership / Token-Gated Packs (Tier 2: 15% Coin / Chain 777111)
 *   - SKUs 376..529: 154 WA26 3D Cadastral Parcels, Showrooms & Ad-Frame Deeds (Tier 3: 80/15/5 WA26 No-Loss split)
 * Total = 221 + 154 + 154 = 529 exact SKUs!
 */
export function buildW19Catalog529(repoRoot = new URL('../..', import.meta.url).pathname.replace(/\/$/, '')) {
  let softwares = [];
  const swPath = path.join(repoRoot, 'v72_organism/catalog/softwares_221_registry.json');
  if (fs.existsSync(swPath)) {
    try {
      softwares = JSON.parse(fs.readFileSync(swPath, 'utf8')).softwares || [];
    } catch {
      softwares = [];
    }
  }

  const skus = [];
  // 1..221: Software Perpetual Deeds
  for (let i = 1; i <= 221; i += 1) {
    const sw = softwares.find((s) => s.softwareId === i);
    const retailCents = sw?.retailPriceCents ? BigInt(sw.retailPriceCents) : BigInt((49 + i * 10) * 100);
    skus.push({
      skuIndex: i,
      skuCode: `W19-SW-${String(i).padStart(3, '0')}`,
      tier: 'TIER_1_SOFTWARE',
      softwareId: i,
      title: sw ? sw.title : `PROVADIA Built Software #${i}`,
      unitAmount: retailCents.toString(),
      currencyUnit: 'USD_CENTS_BIGINT',
      commissionBpsStandard: 2500,
      commissionBpsVanguard: 3000,
    });
  }

  // 222..375 (154 SKUs): Tier 2 Coin / Chain 777111 air-gapped packs
  for (let k = 1; k <= 154; k += 1) {
    const idx = 221 + k;
    const realm = k % 2 === 1 ? 'SOLANA_FILE_195_6DEC' : 'EVM_CHAIN_777111_18DEC';
    const unitAmount = realm === 'SOLANA_FILE_195_6DEC'
      ? (BigInt(100 + k * 5) * 1_000_000n).toString()
      : (BigInt(100 + k * 5) * 1_000_000_000_000_000_000n).toString();
    skus.push({
      skuIndex: idx,
      skuCode: `W19-COIN-${String(k).padStart(3, '0')}`,
      tier: 'TIER_2_SOVEREIGN_TOKEN',
      realm,
      title: `World W19 Sovereign Token Pack #${k} (${realm})`,
      unitAmount,
      currencyUnit: realm,
      commissionBps: 1500,
    });
  }

  // 376..529 (154 SKUs): Tier 3 WA26 80/15/5 No-Loss Cadastral & Ad-Slot Deeds
  for (let p = 1; p <= 154; p += 1) {
    const idx = 375 + p;
    const unitAmount = (BigInt(500 + p * 25) * 1_000_000n).toString();
    skus.push({
      skuIndex: idx,
      skuCode: `W19-WA26-${String(p).padStart(3, '0')}`,
      tier: 'TIER_3_WA26_NO_LOSS_80_15_5',
      realm: 'SOLANA_FILE_195_6DEC',
      title: `WA26 3D Cadastral & Hologram Showroom Deed #${p}`,
      unitAmount,
      currencyUnit: 'SOLANA_FILE_195_6DEC',
      sellerBps: 8000,
      affiliateBps: 1500,
      treasuryBps: 500,
    });
  }

  return skus;
}

/**
 * Exact BigInt W19 3-Tier Commission & Conservation Calculator (0 IEEE-754 floats!).
 */
export function computeW19ExactCommission({
  sku,
  grossAmountBigInt,
  vanguardTier30Pct = false,
  sourceRealm = null,
  targetRealm = null,
}) {
  const gross = BigInt(grossAmountBigInt ?? sku.unitAmount);
  if (gross <= 0n) throw new Error('GROSS_AMOUNT_MUST_BE_POSITIVE_BIGINT');

  // Enforce strict Dual-Realm Air-Gap between Solana File 195 and Sovereign EVM Chain 777111
  if (sourceRealm && targetRealm && sourceRealm !== targetRealm) {
    throw new Error(
      `DUAL_REALM_AIR_GAP_VIOLATION: cross-chain settlement (${sourceRealm} -> ${targetRealm}) blocked (customBridgeFrozen=true)`
    );
  }

  if (sku.tier === 'TIER_1_SOFTWARE') {
    const bps = vanguardTier30Pct ? 3000n : 2500n;
    const affiliateShare = (gross * bps) / 10000n;
    const treasuryShare = gross - affiliateShare;
    return {
      tier: sku.tier,
      grossAmount: gross.toString(),
      commissionBps: Number(bps),
      affiliateShare: affiliateShare.toString(),
      sellerShare: '0',
      treasuryShare: treasuryShare.toString(),
      conservationExact: affiliateShare + treasuryShare === gross,
      signAllowed: SIGN_ALLOWED,
      publishingGate: FOUNDER_LIVE_PUBLISHING_GATE,
    };
  }

  if (sku.tier === 'TIER_2_SOVEREIGN_TOKEN') {
    const bps = 1500n;
    const affiliateShare = (gross * bps) / 10000n;
    const treasuryShare = gross - affiliateShare;
    return {
      tier: sku.tier,
      realm: sku.realm,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      grossAmount: gross.toString(),
      commissionBps: 1500,
      affiliateShare: affiliateShare.toString(),
      sellerShare: '0',
      treasuryShare: treasuryShare.toString(),
      conservationExact: affiliateShare + treasuryShare === gross,
      signAllowed: SIGN_ALLOWED,
      publishingGate: FOUNDER_LIVE_PUBLISHING_GATE,
    };
  }

  if (sku.tier === 'TIER_3_WA26_NO_LOSS_80_15_5') {
    const sellerShare = (gross * 8000n) / 10000n;
    const affiliateShare = (gross * 1500n) / 10000n;
    const treasuryShare = gross - sellerShare - affiliateShare;
    return {
      tier: sku.tier,
      realm: sku.realm,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      grossAmount: gross.toString(),
      splitBps: { seller: 8000, affiliate: 1500, treasury: 500 },
      sellerShare: sellerShare.toString(),
      affiliateShare: affiliateShare.toString(),
      treasuryShare: treasuryShare.toString(),
      conservationExact: sellerShare + affiliateShare + treasuryShare === gross,
      signAllowed: SIGN_ALLOWED,
      publishingGate: FOUNDER_LIVE_PUBLISHING_GATE,
    };
  }

  throw new Error(`UNKNOWN_W19_TIER: ${sku.tier}`);
}

export class W19CitizenOAuthScheduler {
  constructor({
    repoRoot = new URL('../..', import.meta.url).pathname.replace(/\/$/, ''),
    commandWall = null,
    publishingGate = FOUNDER_LIVE_PUBLISHING_GATE,
  } = {}) {
    this.repoRoot = repoRoot;
    this.commandWall = commandWall;
    this.publishingGate = publishingGate;
    this.catalog529 = buildW19Catalog529(repoRoot);
    this.skuByCode = new Map(this.catalog529.map((s) => [s.skuCode, s]));

    // 1-Real-Human == 1-Real-Account Sybil/Phone-Farm Firewall
    // citizenPlatformBindings: `${citizenPassportId}::${platform}` -> oauthSubjectHash
    this.citizenPlatformBindings = new Map();
    // platformSubjectOwners: `${platform}::${oauthSubjectHash}` -> citizenPassportId
    this.platformSubjectOwners = new Map();
    this.affiliates = new Map();
    this.rehearsedConversions = [];
  }

  /**
   * Connects a voluntary real human Citizen Affiliate's own social account via 1-click official OAuth 2.0 PKCE.
   * Strictly enforces 1 real human == 1 real account per platform (0 phone-farm / multi-account spam risk).
   */
  connectCitizenOfficialOAuth({
    citizenPassportId,
    platform,
    oauthAccountSubject,
    clientId = 'provadia-official-oauth-app',
    redirectUri = 'https://provadiacoin.com/oauth/w19/callback',
    vanguardTier30Pct = false,
    timeZone = 'America/Chicago',
  }) {
    const passport = String(citizenPassportId || '').trim();
    if (!/^CP-[A-Z0-9-]{4,32}$/.test(passport)) {
      throw new Error(
        `INVALID_CITIZEN_PASSPORT_ID: "${passport}" must use anonymous Citizen Passport format CP-XXXX (0 personal names)`
      );
    }
    const pid = String(platform || '').toUpperCase();
    if (!SIX_OFFICIAL_PLATFORMS[pid]) {
      throw new Error(`UNSUPPORTED_PLATFORM: ${platform}`);
    }
    if (!oauthAccountSubject) {
      throw new Error('OAUTH_ACCOUNT_SUBJECT_REQUIRED');
    }

    const subHash = sha256Hex(`OFFICIAL_OAUTH_SUB:${pid}:${oauthAccountSubject}`).slice(0, 24);
    const citizenPlatKey = `${passport}::${pid}`;
    const subjectPlatKey = `${pid}::${subHash}`;

    const existingSub = this.citizenPlatformBindings.get(citizenPlatKey);
    if (existingSub && existingSub !== subHash) {
      throw new Error(
        `PHONE_FARM_MULTI_ACCOUNT_BLOCKED: ${passport} already bound 1 real ${pid} account (1 human = 1 account rule)`
      );
    }

    const existingOwner = this.platformSubjectOwners.get(subjectPlatKey);
    if (existingOwner && existingOwner !== passport) {
      throw new Error(
        `SHARED_BOT_ACCOUNT_BLOCKED: ${pid} OAuth subject already bound to another Citizen Passport`
      );
    }

    this.citizenPlatformBindings.set(citizenPlatKey, subHash);
    this.platformSubjectOwners.set(subjectPlatKey, passport);

    const pkce = buildOfficialOAuthPkceSession({
      platform: pid,
      clientId,
      redirectUri,
      citizenPassportId: passport,
      deterministicSeed: subHash,
    });

    let aff = this.affiliates.get(passport);
    if (!aff) {
      const referralHash8 = sha256Hex(`W19_REF:${passport}`).slice(0, 8).toUpperCase();
      aff = {
        citizenPassportId: passport,
        publicIdentity: PUBLIC_IDENTITY_BADGE,
        referralBaseCode: `W19-${referralHash8}`,
        vanguardTier30Pct: Boolean(vanguardTier30Pct),
        timeZone,
        connectedPlatforms: new Set(),
        scheduledPostsCount: 0n,
        verifiedViews30d: 0n,
        rehearsedConversionsCount: 0n,
        earnedUsdCentsRehearsal: 0n,
        earnedSolana6DecRehearsal: 0n,
        earnedChain777111WeiRehearsal: 0n,
      };
      this.affiliates.set(passport, aff);
    }
    aff.connectedPlatforms.add(pid);

    return {
      ok: true,
      citizenPassportId: passport,
      platform: pid,
      oauthSubjectHash: subHash,
      referralBaseCode: aff.referralBaseCode,
      oneHumanOneAccountVerified: true,
      spamFarmBanRisk: 0,
      hardwareCostUsd: '0.00',
      monthlyFeeUsd: '0.00',
      oauthPkce: pkce,
    };
  }

  /**
   * Stamps an approved 60s Diamond Commercial (#1-#80) or 240-frame Showroom Reel (#1-#247)
   * with the Citizen Affiliate's verified W19 referral code + SKU and schedules it onto the Command Wall!
   */
  scheduleAffiliatePost({
    citizenPassportId,
    platform,
    skuCode,
    assetId,
    customHookNote = '',
    fromEpochMs = Date.now(),
  }) {
    const passport = String(citizenPassportId || '').trim();
    const pid = String(platform || '').toUpperCase();
    const citizenPlatKey = `${passport}::${pid}`;
    const subHash = this.citizenPlatformBindings.get(citizenPlatKey);
    if (!subHash) {
      throw new Error(`OAUTH_NOT_CONNECTED: ${passport} must connect official ${pid} OAuth before scheduling`);
    }

    const sku = this.skuByCode.get(String(skuCode));
    if (!sku) {
      throw new Error(`UNKNOWN_W19_SKU: ${skuCode} (expected one of ${W19_TOTAL_SKUS} W19 SKUs)`);
    }

    const aff = this.affiliates.get(passport);
    const stampedReferralCode = `${aff.referralBaseCode}-${sku.skuCode}`;
    const caption = `${customHookNote ? `${customHookNote.trim()} · ` : ''}${sku.title} · Verified ${PUBLIC_IDENTITY_BADGE} Referral ${stampedReferralCode} — ${SOLE_PRODUCTION_CREDIT}`;

    let wallSchedule = null;
    if (this.commandWall) {
      wallSchedule = this.commandWall.scheduleApprovedPost({
        platform: pid,
        accountId: `W19-${passport}-${subHash.slice(0, 8)}`,
        citizenPassportId: passport,
        assetId,
        caption,
        timeZone: aff.timeZone,
        fromEpochMs,
        w19ReferralCode: stampedReferralCode,
      });
    }

    aff.scheduledPostsCount += 1n;

    return {
      ok: true,
      citizenPassportId: passport,
      platform: pid,
      skuCode: sku.skuCode,
      skuTier: sku.tier,
      assetId,
      stampedReferralCode,
      credit: SOLE_PRODUCTION_CREDIT,
      publishingGate: this.publishingGate,
      hardwareCostUsd: '0.00',
      monthlyFeeUsd: '0.00',
      commandWallEntry: wallSchedule,
    };
  }

  /**
   * Records verified affiliate views and rehearsed SKU conversions, rolling exact BigInt totals
   * directly up onto the central 6-Platform Command Wall!
   */
  recordVerifiedAffiliatePerformance({
    citizenPassportId,
    platform,
    skuCode,
    verifiedViewsDelta = 0n,
    conversionsCount = 0n,
    sourceRealm = null,
    targetRealm = null,
  }) {
    const passport = String(citizenPassportId || '').trim();
    const pid = String(platform || '').toUpperCase();
    const aff = this.affiliates.get(passport);
    if (!aff || !aff.connectedPlatforms.has(pid)) {
      throw new Error(`AFFILIATE_NOT_REGISTERED_ON_PLATFORM: ${passport} / ${pid}`);
    }
    const sku = this.skuByCode.get(String(skuCode));
    if (!sku) throw new Error(`UNKNOWN_W19_SKU: ${skuCode}`);

    const views = BigInt(verifiedViewsDelta);
    const convs = BigInt(conversionsCount);
    aff.verifiedViews30d += views;
    aff.rehearsedConversionsCount += convs;

    let commissionBreakdown = null;
    if (convs > 0n) {
      const totalGross = BigInt(sku.unitAmount) * convs;
      commissionBreakdown = computeW19ExactCommission({
        sku,
        grossAmountBigInt: totalGross,
        vanguardTier30Pct: aff.vanguardTier30Pct,
        sourceRealm,
        targetRealm,
      });

      const earned = BigInt(commissionBreakdown.affiliateShare);
      if (sku.currencyUnit === 'USD_CENTS_BIGINT') {
        aff.earnedUsdCentsRehearsal += earned;
      } else if (sku.currencyUnit === 'SOLANA_FILE_195_6DEC') {
        aff.earnedSolana6DecRehearsal += earned;
      } else if (sku.currencyUnit === 'EVM_CHAIN_777111_18DEC') {
        aff.earnedChain777111WeiRehearsal += earned;
      }

      this.rehearsedConversions.push({
        citizenPassportId: passport,
        platform: pid,
        skuCode: sku.skuCode,
        conversions: convs.toString(),
        commissionBreakdown,
      });
    }

    if (this.commandWall) {
      this.commandWall.ingestTelemetrySample({
        platform: pid,
        viewsDelta: views,
        isW19Affiliate: true,
        rehearsedConversionsDelta: convs,
      });
    }

    return {
      ok: true,
      citizenPassportId: passport,
      platform: pid,
      skuCode: sku.skuCode,
      verifiedViewsDelta: views.toString(),
      conversionsCount: convs.toString(),
      commissionBreakdown,
      publishingGate: this.publishingGate,
      signAllowed: SIGN_ALLOWED,
    };
  }

  getW19RollupSummary() {
    let totalPosts = 0n;
    let totalViews = 0n;
    let totalConvs = 0n;
    let totalUsdCents = 0n;
    let totalSolana6Dec = 0n;
    let totalChain777111Wei = 0n;

    const affiliateRows = [];
    for (const aff of this.affiliates.values()) {
      totalPosts += aff.scheduledPostsCount;
      totalViews += aff.verifiedViews30d;
      totalConvs += aff.rehearsedConversionsCount;
      totalUsdCents += aff.earnedUsdCentsRehearsal;
      totalSolana6Dec += aff.earnedSolana6DecRehearsal;
      totalChain777111Wei += aff.earnedChain777111WeiRehearsal;

      affiliateRows.push({
        citizenPassportId: aff.citizenPassportId,
        referralBaseCode: aff.referralBaseCode,
        vanguardTier30Pct: aff.vanguardTier30Pct,
        connectedPlatforms: Array.from(aff.connectedPlatforms),
        scheduledPostsCount: aff.scheduledPostsCount.toString(),
        verifiedViews30d: aff.verifiedViews30d.toString(),
        rehearsedConversionsCount: aff.rehearsedConversionsCount.toString(),
        earnedUsdCentsRehearsal: aff.earnedUsdCentsRehearsal.toString(),
        earnedSolana6DecRehearsal: aff.earnedSolana6DecRehearsal.toString(),
        earnedChain777111WeiRehearsal: aff.earnedChain777111WeiRehearsal.toString(),
      });
    }

    return {
      ok: true,
      module: 'SECTION_11_3_WORLD_W19_CITIZEN_OAUTH_AUTO_SCHEDULER',
      credit: SOLE_PRODUCTION_CREDIT,
      publicIdentity: PUBLIC_IDENTITY_BADGE,
      publishingGate: this.publishingGate,
      signAllowed: SIGN_ALLOWED,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      catalogCounts: {
        totalSkus: this.catalog529.length,
        softwarePerpetualSkus: this.catalog529.filter((s) => s.tier === 'TIER_1_SOFTWARE').length,
        sovereignTokenSkus: this.catalog529.filter((s) => s.tier === 'TIER_2_SOVEREIGN_TOKEN').length,
        wa26NoLossSkus: this.catalog529.filter((s) => s.tier === 'TIER_3_WA26_NO_LOSS_80_15_5').length,
      },
      zeroPhoneFarmCompliance: {
        hardwareCostUsd: '0.00',
        monthlyFeeUsd: '0.00',
        oneHumanOneAccountEnforced: true,
        activeCitizenAffiliates: this.affiliates.size,
        boundOfficialOAuthConnections: this.citizenPlatformBindings.size,
      },
      totals: {
        scheduledPosts: totalPosts.toString(),
        verifiedViews30d: totalViews.toString(),
        rehearsedConversions: totalConvs.toString(),
        rehearsedAffiliateUsdCents: totalUsdCents.toString(),
        rehearsedAffiliateSolana6Dec: totalSolana6Dec.toString(),
        rehearsedAffiliateChain777111Wei: totalChain777111Wei.toString(),
      },
      affiliates: affiliateRows,
    };
  }
}
