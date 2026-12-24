/**
 * PROVADIA v47.1.0-LIVE — CLEAN-ROOM RUFLO v3.36 & LIVING GRID VPS ROUTE MOUNT
 * ============================================================================
 * Pure Node.js 22 ESM · Zero external npm/npx deps · Zero paid SDKs · $0.00 spend
 * openrouterSyncCalls === 0 · Zero UTF-8 BOM · Zero hardcoded user paths · Zero secrets
 *
 * Mounts Upgrades A-D into provadia_civilization_api_server_v12.mjs:
 *   - GET  /api/v47/status
 *   - POST /api/v47/ruflo/inspect                (Upgrade A: MemPoison & PlanFlip Firewall)
 *   - POST /api/v47/living-grid/verify-placement (Upgrade B: verifyScenePlacement)
 *   - POST /api/v47/living-grid/meta-gate        (Upgrade B: Meta-Gate 100 >= 95/100)
 *   - POST /api/v47/living-grid/build            (Upgrade A + B + C: Verified Build)
 *   - POST /api/v47/living-grid/undo             (Upgrade B + C: Undo + Read-Back Verify)
 *   - GET  /api/v47/living-grid/state            (Upgrade C: Player-Isolated Grid State)
 *   - GET/POST /api/v47/continuity/civic-238     (Upgrade C: Shared Civic 238 Ledger)
 *   - GET/POST /api/v47/continuity/player-vault  (Upgrade C: Tenant-Isolated Player Vault)
 *   - POST /api/v47/founder-cockpit/pair/challenge (Upgrade D: Ed25519 QR Challenge)
 *   - POST /api/v47/founder-cockpit/pair/complete  (Upgrade D: Ed25519 QR Complete)
 *   - GET  /api/v47/founder-cockpit/status         (Upgrade D: Signed Founder Telemetry)
 *   - POST /api/v47/founder-cockpit/action         (Upgrade D: Signed Founder Action)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const V47_ROUTES_VERSION = '47.1.0-live';
export const SAFE_PLAYER_ID_RE = /^[a-zA-Z0-9_-]{3,64}$/;
export const VALID_VAULT_SCOPES = new Set(['my_homes', 'rpg_players', 'living_grid']);
export const GHOST_PMUSD_CONTRACT = '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493';

let cachedSchedule = undefined;

function loadFounderPriceScheduleSync() {
  if (cachedSchedule !== undefined) return cachedSchedule;
  const candidates = [
    path.resolve(__dirname, 'founder_price_schedule.json'),
    path.resolve(__dirname, '..', 'config', 'founder_price_schedule.json'),
  ];
  for (const fp of candidates) {
    if (fs.existsSync(fp)) {
      try {
        cachedSchedule = JSON.parse(fs.readFileSync(fp, 'utf8').replace(/^\uFEFF/, ''));
        return cachedSchedule;
      } catch (err) {
        console.error(`[v47_routes] Failed parsing schedule ${fp}:`, err.message);
      }
    }
  }
  cachedSchedule = null;
  return null;
}

function coinEquiv20(usd) {
  const n = Number(usd);
  if (!Number.isFinite(n) || n < 0) return null;
  return n === 0 ? 0 : Number((n * 0.80).toFixed(2));
}

function computeScheduleCoinSummary(sched) {
  if (!sched) return null;
  const islands = sched.imperialArchipelago30IslandsUsd || {};
  const c2 = sched.categories2To9Schedule || {};
  return {
    discountPercent: sched.railIsolationRules?.provadiaCoinPayDiscountPercent ?? 20,
    top5LivingSoftwareApps: sched.top5LivingSoftwareAppsUsd || {},
    islands: {
      collectionA_IA01_to_IA10: {
        oneTimeDeedUsd: islands.collectionA_IA01_to_IA10?.oneTimeDeedUsd ?? 1490,
        provadiaCoinUsdEquiv: coinEquiv20(islands.collectionA_IA01_to_IA10?.oneTimeDeedUsd ?? 1490),
        year1UpkeepUsd: 0,
      },
      collectionB_IA11_to_IA20: {
        oneTimeDeedUsd: islands.collectionB_IA11_to_IA20?.oneTimeDeedUsd ?? 3900,
        provadiaCoinUsdEquiv: coinEquiv20(islands.collectionB_IA11_to_IA20?.oneTimeDeedUsd ?? 3900),
        year1UpkeepUsd: 0,
      },
      collectionC_7FairyTaleFlagships: {
        islands: islands.collectionC_7FairyTaleFlagships?.islands || [],
        oneTimeDeedUsd: islands.collectionC_7FairyTaleFlagships?.oneTimeDeedUsd ?? 8900,
        provadiaCoinUsdEquiv: coinEquiv20(islands.collectionC_7FairyTaleFlagships?.oneTimeDeedUsd ?? 8900),
        year1UpkeepUsd: 0,
      },
      showcaseDuo_4KFlagships: {
        islands: islands.showcaseDuo_4KFlagships?.islands || [],
        oneTimeDeedUsd: islands.showcaseDuo_4KFlagships?.oneTimeDeedUsd ?? 19500,
        provadiaCoinUsdEquiv: coinEquiv20(islands.showcaseDuo_4KFlagships?.oneTimeDeedUsd ?? 19500),
        year1UpkeepUsd: 0,
      },
      founderCrownReserve_IA30_OceanCitadel: islands.founderCrownReserve_IA30_OceanCitadel || null,
    },
    villasCoinEquivUsd: Object.fromEntries(
      Object.entries(c2.villasAndSubParcelsUsd || {}).map(([k, v]) => [k, { usd: v, provadiaCoinUsdEquiv: coinEquiv20(v) }])
    ),
    furnitureCoinEquivUsd: Object.fromEntries(
      Object.entries(c2.furnitureCatalogUsd || {}).map(([k, v]) => [k, { usd: v, provadiaCoinUsdEquiv: coinEquiv20(v) }])
    ),
    commissioningCoinEquivUsd: Object.fromEntries(
      Object.entries(c2.customCommissioningQuoteBandsUsd || {}).map(([k, v]) => [k, { usd: v, provadiaCoinUsdEquiv: coinEquiv20(v) }])
    ),
    holographicAdsMonthlyCoinEquivUsd: Object.fromEntries(
      Object.entries(c2.holographicAdsMonthlyUsd || {}).map(([k, v]) => [k, { usdMonthly: v, provadiaCoinUsdEquiv: coinEquiv20(v) }])
    ),
    eventsCosmeticsCoinEquivUsd: {
      weeklyHarborSpotlight: { usd: c2.eventsSpotlightsAndCosmeticsUsd?.weeklyHarborSpotlight ?? 79, provadiaCoinUsdEquiv: coinEquiv20(c2.eventsSpotlightsAndCosmeticsUsd?.weeklyHarborSpotlight ?? 79) },
      islandFlagAndPassportBranding: { usd: c2.eventsSpotlightsAndCosmeticsUsd?.islandFlagAndPassportBranding ?? 59, provadiaCoinUsdEquiv: coinEquiv20(c2.eventsSpotlightsAndCosmeticsUsd?.islandFlagAndPassportBranding ?? 59) },
      cosmeticTransportLivery: { usd: c2.eventsSpotlightsAndCosmeticsUsd?.cosmeticTransportLivery ?? 15, provadiaCoinUsdEquiv: coinEquiv20(c2.eventsSpotlightsAndCosmeticsUsd?.cosmeticTransportLivery ?? 15) },
      ticketedEventPlatformFeePct: c2.eventsSpotlightsAndCosmeticsUsd?.ticketedEventPlatformFeePct ?? 5.0,
    },
  };
}

function resolveScheduleQuoteVps(sched, body = {}) {
  const cleanAddr = String(body.contractAddress || '').trim().toLowerCase();
  if (cleanAddr && (cleanAddr === GHOST_PMUSD_CONTRACT || /pmusd/i.test(cleanAddr))) {
    return {
      ok: false,
      statusCode: 400,
      code: 'GHOST_PMUSD_BLOCKED',
      message: 'Historical ghost PMUSD contract is permanently blocked under railIsolationRules.',
      signAllowed: false,
    };
  }
  const cleanRail = String(body.rail || 'PROVADIA_COIN').trim().toUpperCase();
  if (body.blendRails === true || cleanRail.includes('BLEND') || (cleanRail.includes('777111') && cleanRail.includes('SOLANA'))) {
    return {
      ok: false,
      statusCode: 400,
      code: 'CROSS_RAIL_BLENDING_FORBIDDEN',
      message: 'Chain 777111 PRV and Solana Mainnet PROVADIA must stay strictly isolated.',
      signAllowed: false,
    };
  }

  const cat = String(body.category || '').trim();
  const key = String(body.itemKey || '').trim();

  if (cat === 'personalAiAgentsAndConcierge' || /paid.*agent/i.test(cat) || /paid.*agent/i.test(key)) {
    const allowed = sched.categories2To9Schedule?.personalAiAgentsAndConcierge || {};
    if (key && !Object.prototype.hasOwnProperty.call(allowed, key)) {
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
      discountPercent: 20,
      paidAiAgentTiersAllowed: false,
      signAllowed: false,
    };
  }

  if (cat === 'top5LivingSoftwareAppsUsd' || cat === 'top5Apps') {
    const hit = sched.top5LivingSoftwareAppsUsd?.[key];
    if (!hit) return { ok: false, statusCode: 404, code: 'UNKNOWN_TOP5_APP', itemKey: key, signAllowed: false };
    return {
      ok: true,
      statusCode: 200,
      category: 'top5LivingSoftwareAppsUsd',
      itemKey: key,
      usd: hit.usdCard,
      provadiaCoinUsdEquiv: hit.provadiaCoinUsdEquiv,
      monthlyFee: hit.monthlyFee,
      discountPercent: 20,
      signAllowed: false,
    };
  }

  if (cat === 'imperialArchipelago30IslandsUsd' || cat === 'islands') {
    const id = key.toUpperCase();
    const num = Number.parseInt(id.replace(/^IA-/, ''), 10);
    if (!/^IA-\d{2}$/.test(id) || !Number.isFinite(num) || num < 1 || num > 30) {
      return { ok: false, statusCode: 404, code: 'UNKNOWN_ISLAND_ID', itemKey: key, signAllowed: false };
    }
    const islands = sched.imperialArchipelago30IslandsUsd || {};
    if (id === 'IA-30') {
      const cr = islands.founderCrownReserve_IA30_OceanCitadel;
      return {
        ok: true,
        statusCode: 200,
        category: 'imperialArchipelago30IslandsUsd',
        itemKey: id,
        tierKey: 'founderCrownReserve_IA30_OceanCitadel',
        reserveUsd: cr.reserveUsd,
        usd: cr.reserveUsd,
        provadiaCoinUsdEquiv: null,
        year1UpkeepUsd: 0,
        resaleFeePct: 2.5,
        mode: cr.mode,
        isCrownReserve: true,
        signAllowed: false,
      };
    }
    let tierKey = 'collectionA_IA01_to_IA10';
    let deed = islands.collectionA_IA01_to_IA10?.oneTimeDeedUsd ?? 1490;
    let resaleFeePct = 3.5;
    if ((islands.showcaseDuo_4KFlagships?.islands || []).includes(id)) {
      tierKey = 'showcaseDuo_4KFlagships';
      deed = islands.showcaseDuo_4KFlagships.oneTimeDeedUsd;
      resaleFeePct = 2.5;
    } else if ((islands.collectionC_7FairyTaleFlagships?.islands || []).includes(id)) {
      tierKey = 'collectionC_7FairyTaleFlagships';
      deed = islands.collectionC_7FairyTaleFlagships.oneTimeDeedUsd;
      resaleFeePct = 2.5;
    } else if (num >= 11 && num <= 20) {
      tierKey = 'collectionB_IA11_to_IA20';
      deed = islands.collectionB_IA11_to_IA20.oneTimeDeedUsd;
      resaleFeePct = 3.5;
    }
    return {
      ok: true,
      statusCode: 200,
      category: 'imperialArchipelago30IslandsUsd',
      itemKey: id,
      tierKey,
      usd: deed,
      provadiaCoinUsdEquiv: coinEquiv20(deed),
      year1UpkeepUsd: 0,
      resaleFeePct,
      mode: 'ONE_TIME_DEED_CANDIDATE',
      isCrownReserve: false,
      discountPercent: 20,
      signAllowed: false,
    };
  }

  if (cat === 'secondaryResaleEscrowFees') {
    const fees = sched.categories2To9Schedule?.secondaryResaleEscrowFees || {};
    const outcome = String(body.outcome || 'COMPLETE').trim().toUpperCase();
    if (outcome === 'CANCEL' || outcome === 'FAIL') {
      return {
        ok: true,
        statusCode: 200,
        category: cat,
        itemKey: key || 'IA-01',
        outcome,
        platformFeePct: fees.cancelOrFailFeePct ?? 0,
        platformFeeBps: 0,
        customCreatorRoyaltyPct: 0,
        signAllowed: false,
      };
    }
    const cleanId = key.toUpperCase();
    const num = Number.parseInt(cleanId.replace(/^IA-/, ''), 10);
    const isColC = Number.isFinite(num) && num >= 21 && num <= 30;
    const platformFeePct = isColC ? (fees.collectionCCapPct ?? 2.5) : (fees.platformEscrowFeePct ?? 3.5);
    const customCreatorRoyaltyPct = body.customCreatorAsset ? (fees.customCreatorRoyaltyPct ?? 5.0) : 0;
    return {
      ok: true,
      statusCode: 200,
      category: cat,
      itemKey: cleanId || 'IA-01',
      outcome,
      platformFeePct,
      platformFeeBps: Math.round(platformFeePct * 100),
      isCollectionCCapped: isColC,
      customCreatorRoyaltyPct,
      cancelOrFailFeePct: fees.cancelOrFailFeePct ?? 0,
      signAllowed: false,
    };
  }

  const c2Obj = sched.categories2To9Schedule?.[cat];
  if (c2Obj && Object.prototype.hasOwnProperty.call(c2Obj, key)) {
    const val = c2Obj[key];
    if (typeof val === 'number') {
      const isPct = /Pct$/i.test(key);
      return {
        ok: true,
        statusCode: 200,
        category: cat,
        itemKey: key,
        usd: isPct ? null : val,
        pct: isPct ? val : null,
        provadiaCoinUsdEquiv: isPct ? null : coinEquiv20(val),
        discountPercent: isPct ? 0 : 20,
        signAllowed: false,
      };
    }
  }

  return { ok: false, statusCode: 404, code: 'UNKNOWN_SCHEDULE_ITEM', category: cat, itemKey: key, signAllowed: false };
}

let cachedEngineMod = undefined;
let cachedEngineInstance = null;
let cachedEngineStateDir = null;

export function resetV47RoutesCacheForTests() {
  if (cachedEngineInstance && typeof cachedEngineInstance.close === 'function') {
    try {
      cachedEngineInstance.close();
    } catch (_) {
      // ignore close errors during test teardown
    }
  }
  cachedEngineMod = undefined;
  cachedEngineInstance = null;
  cachedEngineStateDir = null;
}

async function loadV47EngineModule() {
  if (cachedEngineMod !== undefined) return cachedEngineMod;
  const candidates = [
    './provadia_v47_living_grid_and_ruflo.mjs',
    './provadia_v47_ruflo_engine.mjs',
  ];
  for (const rel of candidates) {
    const full = path.resolve(__dirname, rel);
    if (fs.existsSync(full)) {
      try {
        cachedEngineMod = await import(pathToFileURL(full).href);
        return cachedEngineMod;
      } catch (err) {
        console.error(`[v47_routes] Failed importing ${rel}:`, err.message);
      }
    }
  }
  cachedEngineMod = null;
  return null;
}

async function resolveV47Engine(deps = {}) {
  if (deps.v47Engine) return deps.v47Engine;
  const targetStateDir = deps.stateDir || path.resolve(__dirname, '..', 'state_v12');
  if (cachedEngineInstance && cachedEngineStateDir === targetStateDir) {
    return cachedEngineInstance;
  }
  const mod = await loadV47EngineModule();
  if (!mod) return null;
  const factory = mod.createV47LivingGridAndRufloEngine || mod.createV47Engine || mod.default;
  if (typeof factory !== 'function') return null;
  cachedEngineInstance = factory({
    stateDir: targetStateDir,
    dataDir: path.join(targetStateDir, 'data_v47'),
    rootDir: deps.rootDir || path.resolve(__dirname, '..'),
    founderPublicKeyPem: deps.founderPublicKeyPem,
    env: deps.env || process.env,
  });
  cachedEngineStateDir = targetStateDir;
  return cachedEngineInstance;
}

function normalizeHeader(headers, name) {
  if (!headers || typeof headers !== 'object') return '';
  const val = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(val)) return String(val[0] || '').trim();
  return val == null ? '' : String(val).trim();
}

/**
 * Resolves and strictly validates the server-verified tenant `safePlayerId`.
 * Rejects path traversal, illegal characters, or cross-tenant header/payload spoofing
 * (Player A !== Player B).
 */
export function extractVerifiedPlayerId(req, url, body = null, deps = {}) {
  const fromResolver = typeof deps.resolveVerifiedPlayerId === 'function'
    ? String(deps.resolveVerifiedPlayerId(req, url, body) || '').trim()
    : '';
  const fromReqSession = String(req?.verifiedPlayerId || '').trim();
  const fromHeader = normalizeHeader(req?.headers, 'x-provadia-player-id');
  const fromQuery = String(url?.searchParams?.get('playerId') || url?.searchParams?.get('citizenId') || '').trim();
  const fromBody = body && typeof body === 'object'
    ? String(body.playerId || body.citizenId || '').trim()
    : '';

  const authoritative = fromResolver || fromReqSession || fromHeader;
  const requested = fromBody || fromQuery;

  // Cross-tenant impersonation check: if an authenticated/header playerId exists and
  // the request attempts to read/write a different playerId, fail closed with 403!
  if (authoritative && requested && authoritative !== requested) {
    return {
      ok: false,
      status: 403,
      code: 'TENANT_ISOLATION_VIOLATION',
      message: 'Cross-tenant playerId access denied (Player A !== Player B).',
    };
  }

  const candidate = authoritative || requested;
  if (!candidate) {
    return {
      ok: false,
      status: 400,
      code: 'PLAYER_ID_REQUIRED',
      message: 'A server-verified playerId is required.',
    };
  }

  if (
    candidate.includes('..') ||
    candidate.includes('/') ||
    candidate.includes('\\') ||
    candidate.includes('\0') ||
    !SAFE_PLAYER_ID_RE.test(candidate)
  ) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_SAFE_PLAYER_ID',
      message: 'playerId must match ^[a-zA-Z0-9_-]{3,64}$ with zero path characters.',
    };
  }

  return {
    ok: true,
    playerId: candidate,
    safePlayerId: candidate,
    verifiedSource: authoritative ? 'SERVER_OR_HEADER' : 'REQUEST_SCOPED',
  };
}

function defaultSendJson(res, payload, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function defaultReadJsonBody(req) {
  if (req && req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > 512 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

async function safeReadBody(req, readJsonBody, sendJson, res) {
  try {
    const body = await readJsonBody(req);
    return { ok: true, body: body && typeof body === 'object' ? body : {} };
  } catch (err) {
    const code = err?.message === 'PAYLOAD_TOO_LARGE' ? 'PAYLOAD_TOO_LARGE' : 'INVALID_JSON_BODY';
    const status = code === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
    sendJson(res, { ok: false, code, error: err?.message || code, spendUsd: 0 }, status);
    return { ok: false, body: null };
  }
}

function isFirewallBlocked(verdict) {
  return Boolean(verdict && (verdict.blocked === true || verdict.allowed === false));
}

/**
 * Unified v47.1.0-LIVE route dispatcher.
 * Returns `false` for all non-`/api/v47/*` paths so downstream v12-v45 handlers
 * continue operating with zero interference.
 */
export async function handleV47TotalDeploymentRoutes(req, res, url, method, deps = {}) {
  const pathname = (url?.pathname || (req?.url || '/').split('?')[0]).replace(/\/+$/, '') || '/';
  if (pathname !== '/api/v47' && !pathname.startsWith('/api/v47/')) {
    return false;
  }

  const normalizedMethod = String(method || req?.method || 'GET').toUpperCase();
  const sendJson = typeof deps.sendJson === 'function' ? deps.sendJson : defaultSendJson;
  const readJsonBody = typeof deps.readJsonBody === 'function' ? deps.readJsonBody : defaultReadJsonBody;
  const engine = await resolveV47Engine(deps);

  // ── 0. STATUS & HEALTH (GET /api/v47/status) ────────────────────────────
  if (normalizedMethod === 'GET' && pathname === '/api/v47/status') {
    const engineStatus = engine && typeof engine.getStatus === 'function' ? engine.getStatus() : null;
    const sched = loadFounderPriceScheduleSync();
    sendJson(res, {
      ok: true,
      version: V47_ROUTES_VERSION,
      founderScheduleVersion: sched?.founderScheduleVersion || null,
      priceScheduleReady: Boolean(sched),
      rufloCleanRoom: true,
      paidSdksUsed: 0,
      openrouterSyncCalls: 0,
      playerAgentFeeUsd: 0,
      spendUsd: 0,
      engineLoaded: Boolean(engine),
      upgrades: [
        'A_MEMPOISON_PLANFLIP_FIREWALL',
        'B_METAGATE_100_PLACEMENT_UNDO',
        'C_TENANT_SQLITE_WAL_CONTINUITY',
        'D_FOUNDER_ED25519_QR_COCKPIT',
        'FOUNDER_PRICE_SCHEDULE_V1',
      ],
      engineStatus,
      checkedAtUtc: new Date().toISOString(),
    }, 200);
    return true;
  }

  // ── PRICE SCHEDULE (GET /api/v47/price-schedule) ─────────────────────────
  if (normalizedMethod === 'GET' && pathname === '/api/v47/price-schedule') {
    const sched = loadFounderPriceScheduleSync();
    if (!sched) {
      sendJson(res, {
        ok: false,
        version: V47_ROUTES_VERSION,
        code: 'FOUNDER_PRICE_SCHEDULE_NOT_FOUND',
        spendUsd: 0,
        openrouterSyncCalls: 0,
        signAllowed: false,
      }, 503);
      return true;
    }
    sendJson(res, {
      ok: true,
      version: V47_ROUTES_VERSION,
      founderScheduleVersion: sched.founderScheduleVersion,
      schedule: sched,
      computedCoinEquivalents: computeScheduleCoinSummary(sched),
      openrouterSyncCalls: 0,
      playerAgentFeeUsd: 0,
      spendUsd: 0,
      signAllowed: false,
    }, 200);
    return true;
  }

  // ── PRICE SCHEDULE QUOTE (POST /api/v47/price-schedule/quote) ────────────
  if (normalizedMethod === 'POST' && pathname === '/api/v47/price-schedule/quote') {
    const sched = loadFounderPriceScheduleSync();
    if (!sched) {
      sendJson(res, { ok: false, version: V47_ROUTES_VERSION, code: 'FOUNDER_PRICE_SCHEDULE_NOT_FOUND', signAllowed: false }, 503);
      return true;
    }
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;
    const quote = resolveScheduleQuoteVps(sched, parsed.body);
    sendJson(res, {
      version: V47_ROUTES_VERSION,
      founderScheduleVersion: sched.founderScheduleVersion,
      openrouterSyncCalls: 0,
      playerAgentFeeUsd: 0,
      spendUsd: 0,
      ...quote,
      signAllowed: false,
    }, quote.statusCode || (quote.ok ? 200 : 400));
    return true;
  }

  if (!engine) {
    sendJson(res, {
      ok: false,
      version: V47_ROUTES_VERSION,
      code: 'V47_RUFLO_ENGINE_PENDING',
      message: 'provadia_v47_living_grid_and_ruflo.mjs is not yet staged on VPS.',
      spendUsd: 0,
    }, 503);
    return true;
  }

  // ── UPGRADE A: MemPoison & PlanFlip Firewall (POST /api/v47/ruflo/inspect) ─
  if (normalizedMethod === 'POST' && pathname === '/api/v47/ruflo/inspect') {
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;
    const verdict = engine.inspectMemPoisonAndPlanFlip(parsed.body, {
      pathname,
      method: normalizedMethod,
      playerId: normalizeHeader(req?.headers, 'x-provadia-player-id') || null,
    });
    const blocked = isFirewallBlocked(verdict);
    sendJson(res, {
      ok: !blocked,
      blocked,
      version: V47_ROUTES_VERSION,
      spendUsd: 0,
      openrouterSyncCalls: 0,
      ...verdict,
    }, blocked ? 422 : 200);
    return true;
  }

  // ── UPGRADE B: verifyScenePlacement (POST /api/v47/living-grid/verify-placement) ─
  if (normalizedMethod === 'POST' && pathname === '/api/v47/living-grid/verify-placement') {
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;
    const fw = engine.inspectMemPoisonAndPlanFlip(parsed.body, { pathname, method: normalizedMethod });
    if (isFirewallBlocked(fw)) {
      sendJson(res, { ok: false, blocked: true, version: V47_ROUTES_VERSION, spendUsd: 0, ...fw }, 422);
      return true;
    }
    const placementInput = parsed.body.placement || parsed.body;
    const result = engine.verifyScenePlacement(placementInput, parsed.body.sceneBounds);
    sendJson(res, {
      ok: Boolean(result?.ok),
      version: V47_ROUTES_VERSION,
      spendUsd: 0,
      ...result,
    }, result?.ok ? 200 : 422);
    return true;
  }

  // ── UPGRADE B: Meta-Gate 100 Scorer (POST /api/v47/living-grid/meta-gate) ─
  if (normalizedMethod === 'POST' && pathname === '/api/v47/living-grid/meta-gate') {
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;
    const fw = engine.inspectMemPoisonAndPlanFlip(parsed.body, { pathname, method: normalizedMethod });
    if (isFirewallBlocked(fw)) {
      sendJson(res, { ok: false, blocked: true, version: V47_ROUTES_VERSION, spendUsd: 0, ...fw }, 422);
      return true;
    }
    const scoreResult = engine.evaluateMetaGate100(parsed.body);
    sendJson(res, {
      ok: Boolean(scoreResult?.passed),
      version: V47_ROUTES_VERSION,
      spendUsd: 0,
      ...scoreResult,
    }, scoreResult?.passed ? 200 : 422);
    return true;
  }

  // ── UPGRADE A+B+C: Living Grid Build (POST /api/v47/living-grid/build) ──
  if (normalizedMethod === 'POST' && pathname === '/api/v47/living-grid/build') {
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;

    const tenant = extractVerifiedPlayerId(req, url, parsed.body, deps);
    if (!tenant.ok) {
      sendJson(res, { ok: false, version: V47_ROUTES_VERSION, spendUsd: 0, ...tenant }, tenant.status);
      return true;
    }

    const fw = engine.inspectMemPoisonAndPlanFlip(parsed.body, {
      pathname,
      method: normalizedMethod,
      playerId: tenant.safePlayerId,
    });
    if (isFirewallBlocked(fw)) {
      sendJson(res, {
        ok: false,
        blocked: true,
        version: V47_ROUTES_VERSION,
        playerId: tenant.safePlayerId,
        spendUsd: 0,
        ...fw,
      }, 422);
      return true;
    }

    const buildRes = engine.buildLivingGridAsset(tenant.safePlayerId, parsed.body);
    const status = buildRes?.statusCode || (buildRes?.ok ? 200 : 422);
    sendJson(res, {
      version: V47_ROUTES_VERSION,
      spendUsd: 0,
      openrouterSyncCalls: 0,
      ...buildRes,
    }, status);
    return true;
  }

  // ── UPGRADE B+C: Living Grid Undo + Read-Back (POST /api/v47/living-grid/undo) ─
  if (normalizedMethod === 'POST' && pathname === '/api/v47/living-grid/undo') {
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;

    const tenant = extractVerifiedPlayerId(req, url, parsed.body, deps);
    if (!tenant.ok) {
      sendJson(res, { ok: false, version: V47_ROUTES_VERSION, spendUsd: 0, ...tenant }, tenant.status);
      return true;
    }

    const buildId = String(parsed.body.buildId || parsed.body.undoToken || '').trim();
    const undoRes = engine.undoLivingGridBuild(tenant.safePlayerId, buildId);
    const status = undoRes?.statusCode || (undoRes?.ok ? 200 : 404);
    sendJson(res, {
      version: V47_ROUTES_VERSION,
      spendUsd: 0,
      ...undoRes,
    }, status);
    return true;
  }

  // ── UPGRADE C: Living Grid Player State (GET /api/v47/living-grid/state) ─
  if (normalizedMethod === 'GET' && pathname === '/api/v47/living-grid/state') {
    const tenant = extractVerifiedPlayerId(req, url, null, deps);
    if (!tenant.ok) {
      sendJson(res, { ok: false, version: V47_ROUTES_VERSION, spendUsd: 0, ...tenant }, tenant.status);
      return true;
    }
    const gridState = typeof engine.getLivingGridState === 'function'
      ? engine.getLivingGridState(tenant.safePlayerId)
      : engine.readPlayerVault(tenant.safePlayerId, 'living_grid');
    sendJson(res, {
      ok: true,
      version: V47_ROUTES_VERSION,
      playerId: tenant.safePlayerId,
      scope: 'living_grid',
      spendUsd: 0,
      ...gridState,
    }, 200);
    return true;
  }

  // ── UPGRADE C: Civic 238 Ledger (GET/POST /api/v47/continuity/civic-238) ─
  if (pathname === '/api/v47/continuity/civic-238') {
    if (normalizedMethod === 'GET') {
      const worldId = String(url?.searchParams?.get('worldId') || '').trim().toUpperCase() || null;
      const limit = Number(url?.searchParams?.get('limit') || 50);
      const out = engine.readCivic238Ledger({ worldId, limit });
      sendJson(res, { ok: true, version: V47_ROUTES_VERSION, spendUsd: 0, ...out }, 200);
      return true;
    }
    if (normalizedMethod === 'POST') {
      const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
      if (!parsed.ok) return true;
      const fw = engine.inspectMemPoisonAndPlanFlip(parsed.body, { pathname, method: normalizedMethod });
      if (isFirewallBlocked(fw)) {
        sendJson(res, { ok: false, blocked: true, version: V47_ROUTES_VERSION, spendUsd: 0, ...fw }, 422);
        return true;
      }
      const out = engine.appendCivic238Entry(parsed.body);
      sendJson(res, { version: V47_ROUTES_VERSION, spendUsd: 0, ...out }, out?.statusCode || (out?.ok ? 200 : 400));
      return true;
    }
    sendJson(res, { ok: false, code: 'METHOD_NOT_ALLOWED' }, 405);
    return true;
  }

  // ── UPGRADE C: Player Personal Vault (GET/POST /api/v47/continuity/player-vault) ─
  if (pathname === '/api/v47/continuity/player-vault') {
    if (normalizedMethod === 'GET') {
      const tenant = extractVerifiedPlayerId(req, url, null, deps);
      if (!tenant.ok) {
        sendJson(res, { ok: false, version: V47_ROUTES_VERSION, spendUsd: 0, ...tenant }, tenant.status);
        return true;
      }
      const scope = String(url?.searchParams?.get('scope') || 'rpg_players').trim();
      if (!VALID_VAULT_SCOPES.has(scope)) {
        sendJson(res, {
          ok: false,
          code: 'INVALID_VAULT_SCOPE',
          validScopes: Array.from(VALID_VAULT_SCOPES),
        }, 400);
        return true;
      }
      const out = engine.readPlayerVault(tenant.safePlayerId, scope);
      sendJson(res, { ok: true, version: V47_ROUTES_VERSION, spendUsd: 0, ...out }, 200);
      return true;
    }
    if (normalizedMethod === 'POST') {
      const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
      if (!parsed.ok) return true;
      const tenant = extractVerifiedPlayerId(req, url, parsed.body, deps);
      if (!tenant.ok) {
        sendJson(res, { ok: false, version: V47_ROUTES_VERSION, spendUsd: 0, ...tenant }, tenant.status);
        return true;
      }
      const scope = String(parsed.body.scope || 'rpg_players').trim();
      if (!VALID_VAULT_SCOPES.has(scope)) {
        sendJson(res, {
          ok: false,
          code: 'INVALID_VAULT_SCOPE',
          validScopes: Array.from(VALID_VAULT_SCOPES),
        }, 400);
        return true;
      }
      const fw = engine.inspectMemPoisonAndPlanFlip(parsed.body, {
        pathname,
        method: normalizedMethod,
        playerId: tenant.safePlayerId,
      });
      if (isFirewallBlocked(fw)) {
        sendJson(res, { ok: false, blocked: true, version: V47_ROUTES_VERSION, spendUsd: 0, ...fw }, 422);
        return true;
      }
      const out = engine.writePlayerVault(tenant.safePlayerId, scope, parsed.body.data ?? parsed.body.payload ?? parsed.body);
      sendJson(res, { version: V47_ROUTES_VERSION, spendUsd: 0, ...out }, out?.statusCode || (out?.ok ? 200 : 400));
      return true;
    }
    sendJson(res, { ok: false, code: 'METHOD_NOT_ALLOWED' }, 405);
    return true;
  }

  // ── UPGRADE D: Founder-Only QR-Paired Ed25519 Mission-Control Cockpit ───
  if (pathname === '/api/v47/founder-cockpit/pair/challenge' && normalizedMethod === 'POST') {
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;
    const challenge = engine.createFounderPairingChallenge(parsed.body);
    sendJson(res, { version: V47_ROUTES_VERSION, spendUsd: 0, ...challenge }, challenge?.statusCode || (challenge?.ok ? 200 : 400));
    return true;
  }

  if (pathname === '/api/v47/founder-cockpit/pair/complete' && normalizedMethod === 'POST') {
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;
    const result = engine.completeFounderPairing(parsed.body);
    sendJson(res, { version: V47_ROUTES_VERSION, spendUsd: 0, ...result }, result?.statusCode || (result?.ok ? 200 : 401));
    return true;
  }

  if (pathname === '/api/v47/founder-cockpit/status' && normalizedMethod === 'GET') {
    const auth = engine.verifyFounderRequest(req?.headers || {}, '');
    if (!auth?.ok) {
      sendJson(res, {
        ok: false,
        version: V47_ROUTES_VERSION,
        code: auth?.code || 'FOUNDER_ED25519_AUTH_REQUIRED',
        message: auth?.message || 'Valid QR-paired Ed25519 Founder signature required.',
        spendUsd: 0,
      }, auth?.statusCode || 401);
      return true;
    }
    const statusOut = engine.getFounderCockpitStatus(auth);
    sendJson(res, { ok: true, version: V47_ROUTES_VERSION, spendUsd: 0, ...statusOut }, 200);
    return true;
  }

  if (pathname === '/api/v47/founder-cockpit/action' && normalizedMethod === 'POST') {
    const parsed = await safeReadBody(req, readJsonBody, sendJson, res);
    if (!parsed.ok) return true;
    const canonicalPayload = JSON.stringify(parsed.body);
    const auth = engine.verifyFounderRequest(req?.headers || {}, canonicalPayload);
    if (!auth?.ok) {
      sendJson(res, {
        ok: false,
        version: V47_ROUTES_VERSION,
        code: auth?.code || 'FOUNDER_ED25519_AUTH_REQUIRED',
        message: auth?.message || 'Valid QR-paired Ed25519 Founder signature required.',
        spendUsd: 0,
      }, auth?.statusCode || 401);
      return true;
    }
    const fw = engine.inspectMemPoisonAndPlanFlip(parsed.body, {
      pathname,
      method: normalizedMethod,
      founderDeviceId: auth.deviceId,
    });
    if (isFirewallBlocked(fw)) {
      sendJson(res, { ok: false, blocked: true, version: V47_ROUTES_VERSION, spendUsd: 0, ...fw }, 422);
      return true;
    }
    const actionOut = engine.executeFounderCockpitAction(auth, parsed.body);
    sendJson(res, { version: V47_ROUTES_VERSION, spendUsd: 0, ...actionOut }, actionOut?.statusCode || (actionOut?.ok ? 200 : 400));
    return true;
  }

  sendJson(res, {
    ok: false,
    version: V47_ROUTES_VERSION,
    code: 'V47_ROUTE_NOT_FOUND',
    pathname,
    method: normalizedMethod,
    spendUsd: 0,
  }, 404);
  return true;
}

export const handleV47Routes = handleV47TotalDeploymentRoutes;
export default handleV47TotalDeploymentRoutes;
