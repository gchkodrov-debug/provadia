/**
 * PROVADIA v51.0.0-LIVE — UNIFIED OPERATION APEX SINGULARITY ROUTE MOUNT
 * =========================================================================
 * Mounts all 7 Singularity Pillars onto provadia_civilization_api_server_v12.mjs:
 *   - GET  /api/v51/status
 *   - POST /api/bazar/compile, GET /api/bazar/listings, POST /api/bazar/publish,
 *          POST /api/bazar/checkout, POST /api/bazar/photo-to-3d
 *   - GET/POST /api/multiplayer/assign, /api/multiplayer/voice-safety, /api/multiplayer/watch-party,
 *              /api/multiplayer/awake-citizens, /api/multiplayer/talk, /api/multiplayer/status
 *   - GET  /api/ota/latest-manifest.json, POST /api/ota/verify-delta
 *   - GET/POST /api/autonomy/pc-worker-queue, /pc-worker-pull, /pc-worker-complete, /pc-worker-status
 *   - GET/POST /api/arena/status, /api/arena/pair, /api/arena/vote, /api/arena/schema-validate
 *   - GET/POST /api/clues/vaults, /api/clues/verify
 *   - GET/POST /api/deeds/issue, /api/deeds/verify, /api/deeds/transfer-device, /api/deeds/revoke,
 *              /api/deeds/revoked_deeds.bloom, /api/checkout/stripe-tax-preview
 */

export const V51_MOUNT_VERSION = '51.0.0-live';

export async function handleV51SingularityRoutes(req, res, url, method, ctx) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const {
    readJsonBody,
    sendJson,
    citizenBazar,
    presenceShards,
    otaService,
    pcWorkerTunnel,
    arenaBt,
    clueVaults,
    licenseDeeds,
  } = ctx;

  if (method === 'GET' && (p === '/api/v51/status' || p === '/api/singularity/status')) {
    return sendJson(res, {
      ok: true,
      releaseId: 'PROVADIA_V51_0_0_LIVE',
      version: V51_MOUNT_VERSION,
      pillarsActive: 7,
      creatorBazarSplit: '70/30',
      shardMaxCitizens: 32,
      alwaysAwakeAiCitizens: 238,
      otaSignedEd25519: true,
      zeroPortPcTunnelHomeIpExposed: false,
      webXrProjectorReady: true,
      arenaDailyPairCap: 150,
      clueVaultsIterations: 210000,
      maxOfflineDevicesPerDeed: 3,
      stripeAutomaticTaxReady: true,
      houseCloudAiSpendUsd: 0,
    });
  }

  // ── PILLAR 1: Citizen World Forge & 70/30 Coin/Contract-Only Bazar ──
  if (method === 'POST' && p === '/api/bazar/compile') {
    const body = await readJsonBody(req);
    return sendJson(res, citizenBazar.compileWorldForgePrompt(body || {}));
  }
  if (method === 'GET' && p === '/api/bazar/listings') {
    const worldTag = url.searchParams.get('worldTag') || '';
    return sendJson(res, citizenBazar.listListings({ worldTag }));
  }
  if (method === 'POST' && p === '/api/bazar/publish') {
    const body = await readJsonBody(req);
    const out = citizenBazar.publishListing(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && p === '/api/bazar/checkout') {
    const body = await readJsonBody(req);
    const out = citizenBazar.evaluateBazarCheckout(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && p === '/api/bazar/photo-to-3d') {
    const body = await readJsonBody(req);
    return sendJson(res, citizenBazar.queuePhotoTo3dProp(body || {}));
  }

  // ── PILLAR 2: 32-Citizen Shards, Watch-Party, 238 Awake Citizens & Solid-Snake Firewall ──
  if (method === 'GET' && p === '/api/multiplayer/status') {
    return sendJson(res, presenceShards.getStatus());
  }
  if (method === 'POST' && p === '/api/multiplayer/assign') {
    const body = await readJsonBody(req);
    return sendJson(res, presenceShards.assignCitizen(body || {}));
  }
  if (method === 'POST' && p === '/api/multiplayer/voice-safety') {
    const body = await readJsonBody(req);
    const out = presenceShards.configureVoiceSafety(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'GET' && p === '/api/multiplayer/watch-party') {
    const shardId = url.searchParams.get('shardId') || 'W06-SHARD-01';
    return sendJson(res, { ok: true, ...presenceShards.getWatchPartyState(shardId) });
  }
  if (method === 'POST' && p === '/api/multiplayer/watch-party') {
    const body = await readJsonBody(req);
    return sendJson(res, presenceShards.updateWatchParty(body || {}));
  }
  if (method === 'GET' && p === '/api/multiplayer/awake-citizens') {
    const wc = url.searchParams.get('world') || 'W15';
    return sendJson(res, presenceShards.getAwakeCitizensAndStele(wc));
  }
  if (method === 'POST' && p === '/api/multiplayer/talk') {
    const body = await readJsonBody(req);
    const out = presenceShards.talkToAwakeAgent(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }

  // ── PILLAR 3: 5-Door Ed25519 OTA Manifest & Zero-Port Private-PC Tunnel ──
  if (method === 'GET' && p === '/api/ota/latest-manifest.json') {
    const door = url.searchParams.get('door') || 'all';
    return sendJson(res, otaService.getLatestManifest({ door }));
  }
  if (method === 'POST' && p === '/api/ota/verify-delta') {
    const body = await readJsonBody(req);
    const out = otaService.verifySignedManifest(body || {});
    return sendJson(res, out, out.ok ? 200 : 400);
  }
  if (method === 'GET' && p === '/api/autonomy/pc-worker-status') {
    return sendJson(res, pcWorkerTunnel.getStatus());
  }
  if (method === 'POST' && p === '/api/autonomy/pc-worker-queue') {
    const body = await readJsonBody(req);
    return sendJson(res, { ok: true, job: pcWorkerTunnel.enqueueJob(body || {}) });
  }
  if (method === 'POST' && p === '/api/autonomy/pc-worker-pull') {
    const body = await readJsonBody(req);
    const raw = JSON.stringify(body || {});
    const out = pcWorkerTunnel.pullJobs(req.headers || {}, body || {}, raw);
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && p === '/api/autonomy/pc-worker-complete') {
    const body = await readJsonBody(req);
    const raw = JSON.stringify(body || {});
    const out = pcWorkerTunnel.completeJob(req.headers || {}, body || {}, raw);
    return sendJson(res, out, out.statusCode || 200);
  }

  // ── PILLAR 5: File 318 Blind A/B Bradley-Terry Arena & SGLang Schema Guard ──
  if (method === 'GET' && p === '/api/arena/status') {
    return sendJson(res, arenaBt.getLeaderboards());
  }
  if (method === 'POST' && p === '/api/arena/pair') {
    const body = await readJsonBody(req).catch(() => ({}));
    const out = arenaBt.createBlindPair(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && p === '/api/arena/vote') {
    const body = await readJsonBody(req);
    const out = arenaBt.submitBlindVote(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && p === '/api/arena/schema-validate') {
    const body = await readJsonBody(req);
    const out = arenaBt.validateSglangSchema(body?.payload ?? body, body?.schemaName || 'agent_response');
    return sendJson(res, out, out.ok ? 200 : 400);
  }

  // ── PILLAR 6: Cryptographic Movie-to-World Clue Vaults ──
  if (method === 'GET' && p === '/api/clues/vaults') {
    return sendJson(res, clueVaults.listPublicVaults());
  }
  if (method === 'POST' && p === '/api/clues/verify') {
    const body = await readJsonBody(req);
    const out = clueVaults.verifyAndUnlock(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }

  // ── PILLAR 7: Global Tax & Ed25519 3-Device Offline Sovereign Deeds + Revocation Bloom ──
  if (method === 'POST' && p === '/api/checkout/stripe-tax-preview') {
    const body = await readJsonBody(req);
    return sendJson(res, licenseDeeds.buildStripeTaxSessionPreview(body || {}));
  }
  if (method === 'POST' && p === '/api/deeds/issue') {
    const body = await readJsonBody(req);
    return sendJson(res, licenseDeeds.issueDeed(body || {}));
  }
  if (method === 'POST' && p === '/api/deeds/verify') {
    const body = await readJsonBody(req);
    const out = licenseDeeds.verifyDeedOfflineOrOnline(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && p === '/api/deeds/transfer-device') {
    const body = await readJsonBody(req);
    const out = licenseDeeds.transferDeviceSlot(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && p === '/api/deeds/revoke') {
    const body = await readJsonBody(req);
    const out = licenseDeeds.revokeDeed(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'GET' && p === '/api/deeds/revoked_deeds.bloom') {
    return sendJson(res, licenseDeeds.getSignedBloomFilter());
  }

  return false;
}
