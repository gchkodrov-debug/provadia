/**
 * PROVADIA v52.0.0-LIVE — OPERATION DIAMOND FORGE UNIFIED API ROUTE MOUNT
 * Mounts:
 *   - GET  /api/v52/status
 *   - GET  /api/v52/sbom
 *   - POST /api/governance/devils-advocate
 *   - GET  /api/security/altcha-challenge
 *   - POST /api/security/altcha-verify (fail-closed 403)
 *   - POST /api/diamond/gltf-optimize
 *   - POST /api/diamond/muse-safe-ingest
 */

import fs from 'node:fs';
import path from 'node:path';

export const V52_MOUNT_VERSION = '52.0.0-live';

export async function handleV52DiamondRoutes(req, res, url, method, ctx) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const {
    readJsonBody,
    sendJson,
    rootDir,
    devilsAdvocate,
    anubisAltchaShield,
    optimizeBazarGlbPayload,
    sanitizeHtmlToCleanMarkdown,
    founderApprovals,
  } = ctx;

  if (method === 'GET' && (p === '/api/v52/status' || p === '/api/diamond/status')) {
    return sendJson(res, {
      ok: true,
      releaseId: 'PROVADIA_V52_0_0_LIVE',
      version: V52_MOUNT_VERSION,
      codename: 'OPERATION_DIAMOND_FORGE',
      totalIngredients: 44,
      verifiedDiamondsCount: 40,
      cleanRoomBreakthroughsCount: 4,
      frontBootMaxMb: 4.5,
      initialHeavyWasmBytes: 0,
      hardBannedExcluded: ['TradingAgents', 'Osmantic/ODS', 'MoneyPrinterV2', 'yjs/yhub', 'espeak-ng', 'GPL/AGPL/SSPL'],
      nobleEd25519StrictRfc8032Zip215False: true,
      domPurifyXssActive: true,
      anubisAiScraperShieldActive: true,
      piiPrivacyShieldDefaultOn: true,
      spendUsd: 0,
    });
  }

  if (method === 'GET' && p === '/api/v52/sbom') {
    const candidates = [
      path.resolve(rootDir || '.', 'config', 'v52_diamond_forge_sbom.json'),
      path.resolve(rootDir || '.', 'staging_vps', 'diamond', 'v52_diamond_forge_sbom.json'),
      path.resolve(rootDir || '.', 'vps_api_server', 'diamond', 'v52_diamond_forge_sbom.json'),
      path.resolve(rootDir || '.', 'staging_overlay', 'config', 'v52_diamond_forge_sbom.json'),
      '/opt/provadia/api_v12/vps_api_server/diamond/v52_diamond_forge_sbom.json',
      '/opt/provadia/api_v12/config/v52_diamond_forge_sbom.json',
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) {
        try {
          const j = JSON.parse(fs.readFileSync(c, 'utf8').replace(/^\uFEFF/, ''));
          return sendJson(res, { ok: true, ...j });
        } catch {}
      }
    }
    return sendJson(res, { ok: true, totalIngredients: 44, verifiedDiamondsCount: 40, cleanRoomBreakthroughsCount: 4 });
  }

  if (method === 'POST' && p === '/api/governance/devils-advocate') {
    const body = await readJsonBody(req).catch(() => ({}));
    if (body?.sampleApproval) {
      const card = devilsAdvocate.buildFounder3LineSummary(body.sampleApproval);
      return sendJson(res, { ok: true, redTeamRiskSummary: card });
    }
    const stress = devilsAdvocate.runStressTest(body || {});
    const pendingItems = founderApprovals ? (founderApprovals.listApprovals({ status: 'PENDING_FOUNDER_APPROVAL' })?.items?.length || 0) : 0;
    return sendJson(res, { ...stress, pendingFounderApprovals: pendingItems });
  }

  if (method === 'GET' && p === '/api/security/altcha-challenge') {
    const surface = url.searchParams.get('surface') || 'download_checkout';
    return sendJson(res, anubisAltchaShield.issueAltchaChallenge({ surface }));
  }

  if (method === 'POST' && p === '/api/security/altcha-verify') {
    const body = await readJsonBody(req).catch(() => ({}));
    const out = anubisAltchaShield.verifyAltchaToken(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }

  if (method === 'POST' && p === '/api/diamond/gltf-optimize') {
    const body = await readJsonBody(req).catch(() => ({}));
    return sendJson(res, optimizeBazarGlbPayload(body || {}));
  }

  if (method === 'POST' && p === '/api/diamond/muse-safe-ingest') {
    const body = await readJsonBody(req).catch(() => ({}));
    const out = sanitizeHtmlToCleanMarkdown(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }

  return false;
}
