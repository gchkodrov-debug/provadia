#!/usr/bin/env node
// PROVADIA v72.0.0 — Section 11 Deterministic & Live HTTP MCP Verification Gate
// Verifies:
//   1. Module 11.1: Sovereign 6-Platform Official OAuth MCP Command Wall + command_wall_6platform.html
//   2. Module 11.2: Watchdog 3-Strike Auto-Pause & Proactive Coco + EVOLUTION Retention Loop
//   3. Module 11.3: World W19 (529-SKU Affiliate Army) Real-Human Citizen OAuth Auto-Scheduler
//   4. $0.00 Hardware, $0.00/mo Fees, 0 Paid APIs, FOUNDER_LIVE_PUBLISHING_GATE = REHEARSAL,
//      @PROVADIAChronicles immutability protection, anti-double-post SHA-256 lock, and BigInt conservation.
// A PROVADIA Production.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildOfficialOAuthPkceSession,
  computeW19ExactCommission,
  createCommandWallHttpServer,
  createIntegratedSection11Stack,
  FOUNDER_LIVE_PUBLISHING_GATE,
  PLATFORM_IDS,
  SOLE_PRODUCTION_CREDIT,
  W19_TOTAL_SKUS,
} from '../v72_organism/distribution/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function main() {
  const { commandWall, watchdog, w19Scheduler } = createIntegratedSection11Stack(ROOT);

  // 1. Verify constants & 80 Commercials + 247 240-frame Showrooms library
  assert.equal(FOUNDER_LIVE_PUBLISHING_GATE, 'REHEARSAL');
  assert.equal(PLATFORM_IDS.length, 6);
  assert.equal(commandWall.library.counts.diamondCommercials, 80);
  assert.equal(commandWall.library.counts.showroomPreviews247, 247);
  assert.equal(commandWall.library.counts.totalApprovedAssets, 327);

  // 2. Verify all 6 official Developer OAuth 2.0 PKCE S256 challenges ($0.00 fee)
  for (const pid of PLATFORM_IDS) {
    const sess = buildOfficialOAuthPkceSession({
      platform: pid,
      clientId: `provadia-${pid.toLowerCase()}-official`,
      redirectUri: 'https://provadiacoin.com/oauth/callback',
      citizenPassportId: 'CP-0100-VERIFIED',
      deterministicSeed: 'seed72',
    });
    assert.equal(sess.pkceMethod, 'S256');
    assert.equal(sess.officialFreeTier, true);
    assert.equal(sess.monthlyFeeCents, '0');
    assert.ok(sess.authorizationUrl.startsWith('https://'));
  }

  // 3. Protect @PROVADIAChronicles existing live videos from deletion/overwrite
  assert.throws(
    () => commandWall.scheduleApprovedPost({
      platform: 'YOUTUBE',
      assetId: 'COMMERCIAL-01',
      action: 'DELETE_EXISTING_VIDEO',
    }),
    /PROTECTED_CHANNEL_IMMUTABILITY_LOCK/
  );
  assert.throws(
    () => commandWall.scheduleApprovedPost({
      platform: 'YOUTUBE',
      assetId: 'COMMERCIAL-01',
      targetExistingLiveVideo: true,
    }),
    /PROTECTED_CHANNEL_IMMUTABILITY_LOCK/
  );

  // 4. Timezone-aware scheduling & Anti-Double-Post SHA-256 deduplication lock
  const post1 = commandWall.scheduleApprovedPost({
    platform: 'YOUTUBE',
    assetId: 'COMMERCIAL-76',
    caption: 'BIS Agora Cross-Border Wholesale Corridor Preview',
    timeZone: 'America/Chicago',
    fromEpochMs: Date.UTC(2026, 11, 21, 13, 10, 0),
  });
  assert.equal(post1.publishingGate, 'REHEARSAL');
  assert.equal(post1.liveExternalApiCalled, false);
  assert.ok(post1.caption.includes(SOLE_PRODUCTION_CREDIT));
  assert.ok([9, 13, 18, 21].includes(post1.localPrimeHour));

  // Attempting to schedule the identical clip again on the same platform account MUST throw DUPLICATE_CLIP_BLOCKED
  assert.throws(
    () => commandWall.scheduleApprovedPost({
      platform: 'YOUTUBE',
      assetId: 'COMMERCIAL-76',
      caption: 'Duplicate attempt',
      timeZone: 'America/Chicago',
    }),
    /DUPLICATE_CLIP_BLOCKED/
  );

  // Auto-schedule batch across all 6 platforms
  const batch = commandWall.autoScheduleFolderBatch({ timeZone: 'Europe/Sofia', perPlatformCount: 2 });
  assert.equal(batch.scheduledCount, 12);

  // Rehearsal publish & exact BigInt telemetry yield calculation
  commandWall.executeRehearsalPublishTick(post1.scheduleId);
  commandWall.ingestTelemetrySample({
    platform: 'YOUTUBE',
    viewsDelta: 125_000n,
    lastMinuteBucketIdx: 5,
    lastMinuteBucketViews: 410n,
    followersTotal: 84_500n,
    followersGrowth30dDelta: 3_200n,
  });
  const ytSnap = commandWall.getPlatformSnapshot('YOUTUBE');
  assert.equal(ytSnap.views30d, '125000');
  assert.equal(ytSnap.avgViewsPerPostYieldFixed2, '125000.00');
  assert.equal(ytSnap.lastMinuteVelocity, '410');

  // 5. Module 11.2: Watchdog 3-Strike Auto-Pause & Plain-English Fix + Recovery
  const s1 = watchdog.runHourlyOAuthHealthCheck({ platform: 'TIKTOK', ok: false, errorCode: 'OAUTH_TOKEN_EXPIRED_401' });
  assert.equal(s1.paused, false);
  assert.equal(s1.consecutiveFailures, 1);
  const s2 = watchdog.runHourlyOAuthHealthCheck({ platform: 'TIKTOK', ok: false, errorCode: 'OAUTH_TOKEN_EXPIRED_401' });
  assert.equal(s2.paused, false);
  assert.equal(s2.consecutiveFailures, 2);
  const s3 = watchdog.runHourlyOAuthHealthCheck({ platform: 'TIKTOK', ok: false, errorCode: 'OAUTH_TOKEN_EXPIRED_401' });
  assert.equal(s3.paused, true);
  assert.equal(s3.state, 'AUTO_PAUSED_3_STRIKE');
  assert.ok(s3.plainEnglishFix.includes('3-STRIKE AUTO-PAUSE TRIGGERED'));

  // Scheduling onto paused TIKTOK primary account MUST be blocked
  assert.throws(
    () => commandWall.scheduleApprovedPost({ platform: 'TIKTOK', assetId: 'COMMERCIAL-80' }),
    /WATCHDOG_3_STRIKE_AUTO_PAUSED/
  );

  // Healthy check resets strikes to 0/3 and unpauses
  const recovered = watchdog.runHourlyOAuthHealthCheck({ platform: 'TIKTOK', ok: true });
  assert.equal(recovered.paused, false);
  assert.equal(recovered.consecutiveFailures, 0);

  // Proactive Coco + EVOLUTION Retention Hook Ranking & Rehearsal Upgrade Drafting
  watchdog.ingestHourlyVideoRetention({
    assetId: 'COMMERCIAL-80',
    platform: 'YOUTUBE',
    views: 240_000n,
    watchTimeSec: 11_800_000n,
    hookHold3sBps: 9150n,
    avgWatchRetentionBps: 8420n,
    completionBps: 7600n,
    ctrBps: 1120n,
  });
  watchdog.ingestHourlyVideoRetention({
    assetId: 'COMMERCIAL-12',
    platform: 'INSTAGRAM',
    views: 19_400n,
    watchTimeSec: 410_000n,
    hookHold3sBps: 5100n,
    avgWatchRetentionBps: 4600n,
    completionBps: 3800n,
    ctrBps: 390n,
  });
  const cocoCycle = watchdog.runProactiveCocoEvolutionFeedbackCycle({ topK: 2, upgradeBottomK: 1 });
  assert.equal(cocoCycle.ok, true);
  assert.equal(cocoCycle.topPerformingHooks[0].assetId, 'COMMERCIAL-80');
  assert.equal(cocoCycle.proactiveCocoFrame.license, 'Apache-2.0');
  assert.equal(cocoCycle.evolutionStage5Verified, true);
  assert.equal(cocoCycle.rehearsalUpgradeDrafts.length, 1);
  assert.equal(cocoCycle.rehearsalUpgradeDrafts[0].status, 'REHEARSAL_PENDING_FOUNDER_APPROVAL');
  assert.equal(cocoCycle.rehearsalUpgradeDrafts[0].liveAutoPublished, false);

  // 6. Module 11.3: World W19 (529-SKU Affiliate Army) Real-Human Citizen OAuth Auto-Scheduler
  assert.equal(w19Scheduler.catalog529.length, W19_TOTAL_SKUS);

  const c1 = w19Scheduler.connectCitizenOfficialOAuth({
    citizenPassportId: 'CP-7701-AFFILIATE',
    platform: 'INSTAGRAM',
    oauthAccountSubject: 'ig_real_human_sub_9901',
    vanguardTier30Pct: true,
  });
  assert.equal(c1.oneHumanOneAccountVerified, true);

  // Attempting to bind a 2nd account on the same platform for the same citizen MUST fail (phone-farm block)
  assert.throws(
    () => w19Scheduler.connectCitizenOfficialOAuth({
      citizenPassportId: 'CP-7701-AFFILIATE',
      platform: 'INSTAGRAM',
      oauthAccountSubject: 'ig_second_farm_phone_9902',
    }),
    /PHONE_FARM_MULTI_ACCOUNT_BLOCKED/
  );

  // Attempting to share 1 bot OAuth account across 2 citizens MUST fail
  assert.throws(
    () => w19Scheduler.connectCitizenOfficialOAuth({
      citizenPassportId: 'CP-7702-AFFILIATE',
      platform: 'INSTAGRAM',
      oauthAccountSubject: 'ig_real_human_sub_9901',
    }),
    /SHARED_BOT_ACCOUNT_BLOCKED/
  );

  // Schedule stamped W19 affiliate reel onto Command Wall
  const affPost = w19Scheduler.scheduleAffiliatePost({
    citizenPassportId: 'CP-7701-AFFILIATE',
    platform: 'INSTAGRAM',
    skuCode: 'W19-SW-221',
    assetId: 'SHOWROOM-240F-244',
    customHookNote: 'Crown-Jewel FROST Custody 240f Preview',
  });
  assert.equal(affPost.ok, true);
  assert.ok(affPost.stampedReferralCode.includes('W19-SW-221'));

  // Exact BigInt Commission Conservation checks across all 3 W19 tiers + Air-Gap enforcement
  const skuTier1 = w19Scheduler.skuByCode.get('W19-SW-221');
  const skuTier2Sol = w19Scheduler.skuByCode.get('W19-COIN-001');
  const skuTier2Evm = w19Scheduler.skuByCode.get('W19-COIN-002');
  const skuTier3Wa26 = w19Scheduler.skuByCode.get('W19-WA26-001');

  const m1 = computeW19ExactCommission({ sku: skuTier1, grossAmountBigInt: 4_009_900n, vanguardTier30Pct: true });
  assert.equal(m1.conservationExact, true);
  assert.equal(m1.affiliateShare, '1202970'); // Exact 30% of $40,099.00 = $12,029.70 (1,202,970 cents)

  const m2 = computeW19ExactCommission({ sku: skuTier2Sol, grossAmountBigInt: 105_000_000n });
  assert.equal(m2.conservationExact, true);
  assert.equal(m2.affiliateShare, '15750000'); // Exact 15%

  const m3 = computeW19ExactCommission({ sku: skuTier3Wa26, grossAmountBigInt: 1_000_000_000n });
  assert.equal(m3.conservationExact, true);
  assert.equal(m3.sellerShare, '800000000');   // 80%
  assert.equal(m3.affiliateShare, '150000000'); // 15%
  assert.equal(m3.treasuryShare, '50000000');   // 5%

  // Cross-chain Solana File 195 <-> EVM Chain 777111 settlement MUST be blocked
  assert.throws(
    () => computeW19ExactCommission({
      sku: skuTier2Evm,
      grossAmountBigInt: 1000n,
      sourceRealm: 'SOLANA_FILE_195_6DEC',
      targetRealm: 'EVM_CHAIN_777111_18DEC',
    }),
    /DUAL_REALM_AIR_GAP_VIOLATION/
  );

  // Rollup verified affiliate views & conversions onto central 6-Platform Command Wall
  w19Scheduler.recordVerifiedAffiliatePerformance({
    citizenPassportId: 'CP-7701-AFFILIATE',
    platform: 'INSTAGRAM',
    skuCode: 'W19-SW-221',
    verifiedViewsDelta: 58_400n,
    conversionsCount: 2n,
  });
  const wallSnap = commandWall.getCommandWallSnapshot();
  assert.equal(wallSnap.totals.w19AffiliateViews30d, '58400');
  assert.equal(wallSnap.totals.w19AffiliatePosts, '1');
  assert.equal(wallSnap.totals.w19RehearsedConversions, '2');

  // 7. Live HTTP MCP JSON-RPC 2.0 + REST + HTML Server Verification
  const htmlRoot = path.join(ROOT, 'command_wall_6platform.html');
  assert.ok(fs.existsSync(htmlRoot), 'command_wall_6platform.html missing');
  const htmlContent = fs.readFileSync(htmlRoot, 'utf8');
  assert.ok(htmlContent.includes('FOUNDER_LIVE_PUBLISHING_GATE = REHEARSAL'));
  assert.ok(htmlContent.includes('A PROVADIA Production.'));
  assert.equal((htmlContent.match(/<video\b/gi) || []).length, 0, 'Zero boxed <video> tags allowed');

  const srv = createCommandWallHttpServer(commandWall);
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const port = srv.address().port;
  try {
    const healthRes = await fetch(`http://127.0.0.1:${port}/health`);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.gate, 'REHEARSAL');

    const mcpRes = await fetch(`http://127.0.0.1:${port}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 72,
        method: 'tools/call',
        params: { name: 'command_wall.get_snapshot', arguments: {} },
      }),
    });
    const mcpJson = await mcpRes.json();
    assert.equal(mcpJson.result.ok, true);
    assert.equal(mcpJson.result.totals.platformsCount, 6);

    const uiRes = await fetch(`http://127.0.0.1:${port}/command_wall_6platform.html`);
    assert.equal(uiRes.status, 200);
  } finally {
    await new Promise((resolve) => srv.close(resolve));
  }

  console.log(JSON.stringify({
    gate: 'verify_section11_distribution',
    status: 'PASS',
    publishingGate: FOUNDER_LIVE_PUBLISHING_GATE,
    hardwareCostUsd: '0.00',
    monthlyFeeUsd: '0.00',
    paidThirdPartyApis: 0,
    platformsVerified: PLATFORM_IDS,
    approvedAssetsBound: commandWall.library.counts.totalApprovedAssets,
    w19CatalogSkus: w19Scheduler.catalog529.length,
    checks: {
      officialOAuth2PkceS256All6: true,
      provadiaChroniclesImmutabilityLock: true,
      antiDoublePostSha256Lock: true,
      watchdog3StrikeAutoPauseAndRecovery: true,
      proactiveCocoAndEvolutionHookDraftsRehearsal: true,
      w19OneHumanOneAccountSybilFirewall: true,
      w19ThreeTierExactBigIntConservation: true,
      dualRealmAirGapEnforced: true,
      liveHttpMcpAndHtmlWallVerified: true,
    },
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
