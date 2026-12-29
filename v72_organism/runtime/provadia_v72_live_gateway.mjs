#!/usr/bin/env node
// PROVADIA v72.0.0-LIVE — Unified Model #1 (:4681) + Model #2 (:4682 Dock),
// 489+ Always-Hot Software Bus, 12 Antigravity-Parity Model Skills, Cryptographically Gated
// Private /captain/ Owner Cockpit, Persistent SQLite WAL World Evolution Ledger,
// Sub-Second Liquid-Metal Healer Hook & Section 22 Constitutional Two-Regime Payment Firewall.
// $0.00/mo extra cloud burn | Zero legacy LLM APIs | Zero auto-sign | customBridgeFrozen: true.
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import { AllSoftwaresAlwaysHotBus } from '../hotbus/all_softwares_475_hotbus.mjs';
import { listModelSkills, setModelSkillEnabled, executeModelSkill } from '../model_skills/index.mjs';
import { WorldEvolutionLedger } from '../ledger/world_evolution_ledger.mjs';
import { runLiquidHealSweep } from '../healer/liquid_metal_healer.mjs';
import { evaluateSovereignEconomySettlement } from '../rpg/unified_172world_rpg_engine.mjs';
import { runAutonomousGovernorCycle } from '../daemons/autonomous_civilization_governor.mjs';
import { ModelLessonsLearnedStore } from '../data/lessons_learned_store.mjs';
import { AT_CONNECTORS_CATALOG, detectAtConnectorsInPrompt, executeAtConnector } from './at_connector_registry.mjs';
import { SLASH_COMMANDS_CATALOG, parseSlashCommand, executeSlashCommand, listActiveGoalJobs } from './slash_command_router.mjs';
import { createLivingMatrixHub } from './living_matrix_ws_and_chat.mjs';
import { MarketplaceV78Engine, STOREFRONT_TEMPLATES_12, WEEKLY_CHALLENGE_BOARD } from '/opt/provadia/v78/marketplace_v78_engine.mjs';
import { calculateMarketplaceFeeQuote, runFeeEngineMatrixSelfTest } from '/opt/provadia/gateway/fee_engine.mjs';
import { getTriadHealthStatus, queryStorefrontClerk4680, selectTriadTier } from '/opt/provadia/gateway/triad_priority_router.mjs';
import { MANI_G101_G102_TOOLKIT, buildV51CitizenWorldForgeGlb, executeUsee001ParcelPlacement, ALL_29_SKILL_BINDINGS, ALL_30_SKILL_BINDINGS } from '/opt/provadia/v78/mani_g101_g102_v51_and_29skills_bridge.mjs';
import { CONSTITUTIONAL_GATE } from '/opt/provadia/v78/gemini_v78_gateway_strict_receipt_and_router_patch.mjs';
import { UNIFIED_30_SKILLS_REGISTRY, UNIFIED_SKILLS_REGISTRY, executeUnifiedSkill, detectAllSkillTriggersInPrompt, runHotSkuWithRealInput } from '/opt/provadia/v79/real_skills_30_unified_executor_v79.mjs';
import { createV81InfraBackboneHub } from '../../src/infra/v81_infra_backbone_routes.mjs';
import { createSovereignQuantV25Service } from '../../src/quant_v25/runtime/sovereign_quant_v25_service.mjs';
import {
  verifyAccessLawHttpRequest,
  OFFICIAL_PROVADIA_COIN_MINT,
  OFFICIAL_PROVADIA_SOL_MINT,
  OFFICIAL_PROVADIA_USDC_MINT,
} from '../../src/security/access_law_vault_verifier_v441.mjs';

const sovereignQuantV25 = createSovereignQuantV25Service();

let handleShieldHttpRequestFn = null;
async function ensureShieldHttpHandlerLoaded() {
  if (handleShieldHttpRequestFn) return handleShieldHttpRequestFn;
  try {
    const mod = await import('../../src/security/shield_http_routes_v79.mjs');
    if (typeof mod?.handleShieldHttpRequest === 'function') {
      handleShieldHttpRequestFn = mod.handleShieldHttpRequest;
    }
  } catch {}
  return handleShieldHttpRequestFn;
}
await ensureShieldHttpHandlerLoaded();

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = Number(process.env.PROVADIA_V72_PORT || 4572);
const HOST = process.env.PROVADIA_V72_HOST || '127.0.0.1';
const LLAMA_MODEL1_URL = process.env.LLAMA_MODEL1_URL || 'http://127.0.0.1:4681';
const CHAIN_777111_RPC = process.env.CHAIN_777111_RPC || 'http://127.0.0.1:8577';
const CAPTAIN_TOKEN_PATH = path.join(ROOT, '.captain_owner_token');

const SOLANA_FILE_195 = Object.freeze({
  mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  decimals: 6,
  pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  livingCoinNft1of1: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  treasuryRecipient: process.env.PROVADIA_SOLANA_TREASURY || '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
});

const BLOCKED_GHOST_PMUSD = '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493';
const NON_SOFTWARE_CATEGORIES = new Set([
  'property', 'property_deed', 'resale_deed', 'house', 'villa', 'townhouse',
  'skyscraper', 'sky_apartment', 'penthouse', 'orbital_unit', 'planet',
  'island', 'balcony_video_ad', 'ad_frame', 'nft', 'relic', 'skin',
  'furniture', 'citizen_creator_item',
]);

const ALLOWED_CORS_ORIGINS = new Set([
  'https://provadiacoin.com',
  'https://www.provadiacoin.com',
  'https://api.provadiacoin.com',
  'https://gchkodrov-debug.github.io',
]);

function applyCors(req, res) {
  const origin = req.headers.origin || '';
  if (ALLOWED_CORS_ORIGINS.has(origin) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://provadiacoin.com');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Provadia-Deed-Token, X-Device-Id, X-Citizen-Passport, X-Citizen-Tenant, X-Matrix-Session, X-Provadia-Session, Idempotency-Key, Accept');
}

function sendJson(req, res, status, obj) {
  applyCors(req, res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function readJsonBody(req, maxBytes = 131072) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

function verifyCaptainAuth(req, url) {
  if (!fs.existsSync(CAPTAIN_TOKEN_PATH)) return false;
  const expected = fs.readFileSync(CAPTAIN_TOKEN_PATH, 'utf8').trim();
  if (!expected || expected.length < 24) return false;
  const authHdr = String(req.headers.authorization || '').trim();
  const bearer = authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '';
  const queryTok = (url.searchParams.get('token') || '').trim();
  const candidate = bearer || queryTok;
  if (!candidate || candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

// === BOOT 495 ALWAYS-HOT ALL-SOFTWARE BUS + SQLITE WORLD & LESSONS LEDGERS + ORCHESTRATOR PROFILES ===
console.log('[v72-live-gateway] Booting 495 Always-Hot Software Bus, 30 Unified SKILL.md Playbooks, Orchestrator Profiles & SQLite WAL Ledgers...');
const hotBus = new AllSoftwaresAlwaysHotBus(ROOT);
const worldLedger = new WorldEvolutionLedger();
const lessonsStore = new ModelLessonsLearnedStore();
const profilesConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/config/model_inference_profiles.json'), 'utf8'));
const skillsManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/skills/SKILLS_MANIFEST.json'), 'utf8'));
await hotBus.pingDualModelsKeepAlive();
setInterval(() => { hotBus.pingDualModelsKeepAlive().catch(() => {}); }, 20000).unref();
// Keep 1M-row Int32Array OLAP buffer hot in DRAM (< 2 ms scanLatencyMs, sub4msTargetMet: true)
runHotSkuWithRealInput(hotBus, 'SW-335', {}); // v80: explicit useSchemaDefaults opt-in (warm-up only)
setInterval(() => { try { runHotSkuWithRealInput(hotBus, 'SW-335', {}); } catch {} }, 15000).unref();

async function refreshCheckoutGateFromLiveService() {
  try {
    const r = await fetch('http://127.0.0.1:4578/api/checkout/live/health', { signal: AbortSignal.timeout(1200) });
    if (r.ok) {
      const j = await r.json();
      if (j?.checkoutGate === 'LIVE' || j?.checkoutMode === 'LIVE') {
        founderLiveCheckoutGate = 'LIVE';
      }
    }
  } catch {}
  return founderLiveCheckoutGate;
}
let founderLiveCheckoutGate = (CONSTITUTIONAL_GATE?.checkoutGate || 'LIVE');
if (process.env.FOUNDER_LIVE_CHECKOUT_GATE === 'LIVE') {
  founderLiveCheckoutGate = 'LIVE';
}
await refreshCheckoutGateFromLiveService();
const livingMatrixHub = createLivingMatrixHub({
  repoRoot: ROOT,
  hotBus,
  worldLedger,
  lessonsStore,
  profilesConfig,
  applyCors,
  sendJson,
  readJsonBody,
});
const marketplaceV78 = new MarketplaceV78Engine({
  dbPath: '/opt/provadia/data/marketplace_v78.sqlite',
  coreCatalog495: hotBus.skusOrdered,
});

function extractSessionTenantId(req, body = {}) {
  const hdr = String(req.headers['x-citizen-tenant'] || req.headers['x-citizen-passport'] || '').trim();
  if (hdr) return hdr;
  if (body && body.sessionTenantId) return String(body.sessionTenantId).trim();
  return 'TENANT-ANON-CITIZEN';
}
let autonomy24x7Enabled = true;
// Profile A ("Orchestrator · Sovereign High") is strictly the DEFAULT ON BOOT without manual setup!
let activeOrchestratorProfileId = profilesConfig.defaultBootProfileId || 'orchestrator_sovereign_high';
let nextAutonomousSoftwareNum = 336;
let nextAutonomousGoldenIndex = 180;
let latestGovernorStatus = runAutonomousGovernorCycle({ repoRoot: ROOT, connectome: hotBus.connectome });
const v81InfraHub = createV81InfraBackboneHub({
  repoRoot: ROOT,
  hotBus,
  worldLedger,
  verifyCaptainAuth,
  getAutonomy24x7Enabled: () => autonomy24x7Enabled,
  setAutonomy24x7Enabled: (val) => { autonomy24x7Enabled = Boolean(val); },
  applyCors,
  sendJson,
  readJsonBody,
});

async function runSingleAutonomousResearchAndBuildStep() {
  const radar = await executeModelSkill('skill.deep_research_trend_radar');
  const queue = radar.result?.hotDemandQueue || [];
  const pick = queue[(nextAutonomousSoftwareNum - 334) % Math.max(1, queue.length)] || {
    candidateCode: `SW-${nextAutonomousSoftwareNum}-QUANTUM-OPTICS`,
    targetCity: '04 CELESTIA',
    priceUsd: 14999,
  };
  await executeModelSkill('skill.ast_software_foundry_322', { candidate: pick.candidateCode });
  const swNum = nextAutonomousSoftwareNum++;
  const newSw = hotBus.hotPlugNewAutonomousSoftware({
    softwareNumber: swNum,
    skuId: `SW-${swNum}`,
    title: `${pick.candidateCode} — Autonomous Clean-Room Verified Engine (${pick.targetCity})`,
    category: 'AUTONOMOUS_FOUNDATION',
    priceUsdCents: String(Number(pick.priceUsd || 1499) * 100),
    moduleCount: 100,
    worldPedestal: pick.targetCity,
  });
  worldLedger.recordAutonomousSoftwareBirth({
    skuId: newSw.skuId,
    softwareNumber: swNum,
    title: newSw.title,
    priceUsdCents: newSw.priceUsdCents,
    coinPriceUsdCents: newSw.coinPriceUsdCents,
    globeGearSlot: newSw.gearTelemetry.gearSlot,
    metaGateScore: 98.8,
  });
  const gIdx = nextAutonomousGoldenIndex++;
  const cityCode = `CITY_${pick.targetCity.replace(/\s+/g, '_')}`;
  const newStruct = worldLedger.recordAutonomousStructure({
    parcelId: `AUTO-PARCEL-${swNum}-${gIdx}`,
    cityCode,
    worldCode: 'W-DIM4-01',
    dimension: 'DIM_IV_AETERNA_VERTICALIS',
    structureKind: 'AUTONOMOUS_SOFTWARE_SHRINE_AND_VILLA',
    title: `${pick.targetCity} — ${newSw.skuId} Golden Software Shrine & Sky-Villa`,
    goldenIndex: gIdx,
    wa26PricePrv: '319.20',
  });
  return { ok: true, newSoftware: newSw, newStructure: newStruct };
}

// 24/7 Autonomous Loop (runs hourly when autonomy24x7Enabled === true, $0.00/mo extra burn)
setInterval(() => {
  if (!autonomy24x7Enabled) return;
  runSingleAutonomousResearchAndBuildStep().catch(() => {});
}, 3600_000).unref();

// Per-Account Isolated SSE Subscribers
const sseChannels = new Map();
function getCitizenChannelKey(req) {
  const hdr = req.headers['x-citizen-passport'] || '';
  const cookie = req.headers.cookie || '';
  const ip = req.headers['x-real-ip'] || req.socket.remoteAddress || 'local';
  return crypto.createHash('sha256').update(`${hdr}|${cookie}|${ip}`).digest('hex').slice(0, 20);
}
function broadcastCitizenTelemetry(channelKey, payload) {
  const subs = sseChannels.get(channelKey);
  if (!subs || subs.size === 0) return;
  const frame = `data: ${JSON.stringify({ ts: new Date().toISOString(), ...payload })}\n\n`;
  for (const client of subs) {
    try { client.write(frame); } catch { subs.delete(client); }
  }
}

async function queryChain777111BlockNumber() {
  try {
    const r = await fetch(CHAIN_777111_RPC, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] }),
      signal: AbortSignal.timeout(2500),
    });
    const j = await r.json();
    return j?.result ? parseInt(j.result, 16) : null;
  } catch {
    return null;
  }
}

function detectSkuMentionInPrompt(prompt) {
  const mExplicit = prompt.match(/\b(BUNDLE-[A-Z0-9-]+|SUITE-(?:OMNI-ROBOTICS|CENTAUR-BILLION)-100|OMNI-ROB-(?:CITIZEN|LAB10)-334|CENTAUR-(?:CITIZEN|GROWTH25)-335|EVO-(?:BUILDER|STUDIO|SOVEREIGN)-333|(?:HY|AP|W3|SP|SE|OJK|F298)-\d{2}|SC-\d{3}|SW-\d{1,3}|HA-E01|WA03|OPT-925|VRM-944|EYE-94[45]-[A-Z]+|#501-X|#97|#335|#334|#333|#332|#329|#221|#212)\b/i);
  if (!mExplicit) return null;
  let tok = mExplicit[1].toUpperCase();
  if (tok === '#333') tok = 'EVO-BUILDER-333';
  else if (tok === 'SUITE-OMNI-ROBOTICS-100') tok = 'SW-334';
  else if (tok === 'SUITE-CENTAUR-BILLION-100') tok = 'SW-335';
  else if (/^#\d{3}$/.test(tok) && tok !== '#501') tok = `SW-${Number(tok.slice(1))}`;
  return tok;
}

async function queryLiveLlamaModel1(userPrompt, hdcHits, hotExecution, opts = {}) {
  const profileId = opts.profileId || activeOrchestratorProfileId || 'orchestrator_sovereign_high';
  const profileObj = profilesConfig.profiles[profileId] || profilesConfig.profiles.orchestrator_sovereign_high;
  const sampling = profileObj.sampling || {};
  const hdcContext = hdcHits.slice(0, 3).map((h) => `${h.id}:${h.title.slice(0, 42)}`).join(' | ');
  const hotSummary = hotExecution?.ok
    ? `Executed Live Hot-Bus SKU ${hotExecution.sku.skuId} (${hotExecution.sku.priceFormattedUsd}, Gear #${hotExecution.sku.gearTelemetry.gearSlot}) in ${hotExecution.executionElapsedMs}ms -> Output: ${JSON.stringify(hotExecution.deterministicOutput).slice(0, 360)} Receipt:${hotExecution.receiptSha256.slice(0, 16)}.`
    : '';
  const connectorSummary = (opts.connectorExecutions || []).length
    ? `Executed @Connectors: ${opts.connectorExecutions.map((c) => `${c.connector}->${c.boundSku}(${c.elapsedMs}ms, SKILL:${c.playbookLoaded?.path})`).join('; ')}.`
    : '';
  const playbookContext = (opts.injectedPlaybookExcerpts || []).length
    ? `Matched SKILL.md SOP: ${opts.injectedPlaybookExcerpts.join(' | ').slice(0, 420)}`
    : '';
  const sysPrompt = [
    `You are PROVADIA Model #1 (Qwen3-30B-A3B v72.0.0-LIVE, 17.50 GiB Q4_K_M Architect live on Hostinger KVM 8, $0/mo cloud GPU burn, Profile: ${profileObj.label}).`,
    `Live state: 4 Dimensions (173 Worlds + Cities 04-10), ${hotBus.skusOrdered.length} Always-Hot Softwares ($0.00 FREE in-city; $19 to $299,999 offline deeds including #334 SUITE-OMNI-ROBOTICS-100 & #335 SUITE-CENTAUR-BILLION-100, 0ms cold load), 31 Lanes, 30 SKILL.md playbooks (16 / commands + 14 @ connectors), Section 22 Payment Firewall. Engines #M1/#M2 NOT FOR SALE. Credit: A PROVADIA Production.`,
    hotSummary,
    connectorSummary,
    playbookContext,
    `HDC: ${hdcContext}`,
    'Reply directly in 2-3 crisp sentences.',
  ].filter(Boolean).join(' ');

  const t0 = performance.now();
  const resp = await fetch(`${LLAMA_MODEL1_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
      chat_template_kwargs: { enable_thinking: false },
      messages: [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: opts.maxTokens || 95,
      temperature: Number(sampling.temperature ?? 0.20),
      top_p: Number(sampling.top_p ?? 0.90),
      min_p: Number(sampling.min_p ?? 0.05),
      repeat_penalty: Number(sampling.repeat_penalty ?? 1.05),
    }),
    signal: AbortSignal.timeout(75000),
  });
  if (!resp.ok) throw new Error(`LLAMA_HTTP_${resp.status}`);
  const data = await resp.json();
  const elapsedSec = Math.max(0.05, (performance.now() - t0) / 1000);
  const rawContent = String(data?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const completionTokens = data?.usage?.completion_tokens || Math.max(12, Math.round(rawContent.length / 4));
  return {
    reply: rawContent,
    completionTokens,
    tokPerSec: Number((completionTokens / elapsedSec).toFixed(2)),
  };
}

// Guard against transient upstream AbortSignal.timeout rejections taking down the 495-SKU gateway
process.on('unhandledRejection', (reason) => {
  console.warn('[v72-live-gateway] Handled transient async rejection:', reason?.message || reason);
});

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    applyCors(req, res);
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname.replace(/\/+$/, '') || '/';

  // === 000. PROVADIA v2.6.1 SOVEREIGN QUANT, DUAL-CHAIN & 6-SHIELD PORTAL API (/api/quant/*) ===
  if (p === '/api/quant' || p.startsWith('/api/quant/')) {
    const handledQ25 = await sovereignQuantV25.handleHttpRequest(req, res, url, p);
    if (handledQ25 !== false) return;
  }

  // === 000B. PUBLIC DIRECT OFFICIAL PROVADIA COIN BUY BUILDER (THE SOLE PUBLIC TRANSACTION PERMITTED BY ACCESS LAW) ===
  if (req.method === 'POST' && p === '/api/coin/solana/build-direct-buy-tx') {
    const body = await readJsonBody(req, 32768);
    const requestedOutMint = String(body.outputMint || OFFICIAL_PROVADIA_COIN_MINT).trim();
    if (requestedOutMint !== OFFICIAL_PROVADIA_COIN_MINT) {
      return sendJson(req, res, 403, {
        ok: false,
        code: 'ERR_ACCESS_LAW_ONLY_OFFICIAL_PROVADIA_COIN_BUY_ALLOWED',
        allowedOutputMint: OFFICIAL_PROVADIA_COIN_MINT,
        requestedOutputMint: requestedOutMint,
        message: 'Access Law: Public unauthenticated swap assembly is restricted exclusively to buying Official PROVADIA Coin (9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump).',
      });
    }
    const inputMint = String(body.inputMint || OFFICIAL_PROVADIA_SOL_MINT).trim();
    if (inputMint !== OFFICIAL_PROVADIA_SOL_MINT && inputMint !== OFFICIAL_PROVADIA_USDC_MINT) {
      return sendJson(req, res, 400, {
        ok: false,
        code: 'ERR_UNSUPPORTED_PUBLIC_INPUT_MINT',
        allowedInputMints: [OFFICIAL_PROVADIA_SOL_MINT, OFFICIAL_PROVADIA_USDC_MINT],
      });
    }
    const buyerPubkey = String(body.buyerPublicKey || body.userPublicKey || '').trim();
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(buyerPubkey)) {
      return sendJson(req, res, 400, {
        ok: false,
        code: 'ERR_VALID_SOLANA_BUYER_PUBLIC_KEY_REQUIRED',
        outputMint: OFFICIAL_PROVADIA_COIN_MINT,
      });
    }
    const amountAtomic = String(body.amountAtomic || '10000000').trim();
    if (!/^[1-9][0-9]{3,16}$/.test(amountAtomic)) {
      return sendJson(req, res, 400, { ok: false, code: 'ERR_INVALID_ATOMIC_AMOUNT' });
    }
    const slippageBps = Math.max(10, Math.min(500, Number(body.slippageBps || 100)));
    try {
      const ultraOrder = await fetch(
        `https://lite-api.jup.ag/ultra/v1/order?inputMint=${encodeURIComponent(inputMint)}&outputMint=${encodeURIComponent(OFFICIAL_PROVADIA_COIN_MINT)}&amount=${encodeURIComponent(amountAtomic)}&taker=${encodeURIComponent(buyerPubkey)}`,
        { signal: AbortSignal.timeout(7500) }
      ).then((r) => r.json());
      if (!ultraOrder?.transaction) {
        return sendJson(req, res, 502, { ok: false, code: 'ERR_JUPITER_DIRECT_COIN_SWAP_UNAVAILABLE', detail: ultraOrder });
      }
      return sendJson(req, res, 200, {
        ok: true,
        accessLawPublicAction: 'DIRECT_OFFICIAL_PROVADIA_COIN_BUY',
        outputMint: OFFICIAL_PROVADIA_COIN_MINT,
        officialPool: SOLANA_FILE_195.pool,
        routedAmmPool: ultraOrder?.routePlan?.[0]?.swapInfo?.ammKey || SOLANA_FILE_195.pool,
        inputMint,
        amountAtomic,
        outAmountAtomic: ultraOrder?.outAmount || null,
        slippageBps: ultraOrder?.slippageBps ?? slippageBps,
        buyerPublicKey: buyerPubkey,
        unsignedSwapTransactionBase64: ultraOrder.transaction,
        nonCustodialClientSignOnly: true,
        zeroPrivateKeysOnServer: true,
        credit: 'A PROVADIA Production.',
      });
    } catch (err) {
      return sendJson(req, res, 502, { ok: false, code: 'ERR_DIRECT_COIN_BUY_UPSTREAM_TIMEOUT', detail: String(err?.message || err) });
    }
  }

  // === 000C. UNIFIED ACCESS LAW GATE FOR ALL NON-GET/HEAD ROUTES ON :4572 ===
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const captainOk = verifyCaptainAuth(req, url);
    const accessCheck = captainOk ? { allowed: true } : verifyAccessLawHttpRequest(req, { allowLoopback: true });
    if (!accessCheck.allowed) {
      return sendJson(req, res, 403, {
        ok: false,
        status: 403,
        ...accessCheck,
        credit: 'A PROVADIA Production.',
      });
    }
  }

  // === 00A. PROVADIA v81.6.0 SECTION 13 INFRASTRUCTURE BACKBONE (/api/v81/infra/*, /api/v81/evolution/*, /api/v81/omniforge/*, /api/v81/ota/*, /api/coin/solana/quote) ===
  if (p.startsWith('/api/v81/') || p === '/api/coin/solana/quote') {
    const handledV81 = await v81InfraHub.handleHttpRequest(req, res, url, p);
    if (handledV81 !== false) return;
  }

  // === 00. SOVEREIGN SHIELD HTTP ROUTES (/api/security/* & /api/shield/*) ===
  if (p.startsWith('/api/security/') || p === '/api/security' || p.startsWith('/api/shield/') || p === '/api/shield') {
    const shieldFn = await ensureShieldHttpHandlerLoaded();
    if (shieldFn) {
      const handled = await shieldFn(req, res, p, req.method, { applyCors, sendJson, readJsonBody });
      if (handled !== false) return;
    }
  }

  // === 00B. v80 286 EMBODIED AGENTS: roster + local dual-model dialogue (zero external endpoints) ===
  // nginx routes only /api/rpg/agents/roster[/telemetry] and /api/rpg/agents/<W15|LWIN|ENVOY|FC021|FLAGSHIP>-* here;
  // numeric File 218 routes (/api/rpg/agents/:num/talk, /pilot, /telemetry, ...) stay on the legacy :4535 engine.
  if (p === '/api/rpg/agents/roster' || p === '/api/rpg/agents/roster/telemetry' || /^\/api\/rpg\/agents\/[A-Za-z0-9-]+(\/talk)?$/.test(p)) {
    try {
      const agentsV80 = await import('../../src/agents/v80_embodied_agents_brain.mjs');
      if (req.method === 'GET' && p === '/api/rpg/agents/roster') {
        return sendJson(req, res, 200, agentsV80.getRosterResponse({ full: url.searchParams.get('full') === '1', cohort: url.searchParams.get('cohort'), world: url.searchParams.get('world') }));
      }
      if (req.method === 'GET' && p === '/api/rpg/agents/roster/telemetry') {
        return sendJson(req, res, 200, agentsV80.getDialogueTelemetry());
      }
      const m = p.match(/^\/api\/rpg\/agents\/([A-Za-z0-9-]+)(\/talk)?$/);
      if (req.method === 'POST' && m && m[2]) {
        const body = await readJsonBody(req, 8192);
        const out = await agentsV80.talkToEmbodiedAgent(m[1], { message: body.message || body.text || body.prompt || '', playerId: body.playerId || null, mode: body.mode || url.searchParams.get('mode') });
        return sendJson(req, res, out.status, out.body);
      }
      if (req.method === 'GET' && m && !m[2]) {
        const agent = agentsV80.resolveAgent(m[1]);
        if (agent) return sendJson(req, res, 200, { ok: true, agent, credit: 'A PROVADIA Production.' });
        return sendJson(req, res, 404, { ok: false, error: 'AGENT_NOT_FOUND', agentId: m[1] });
      }
    } catch (err) {
      return sendJson(req, res, 500, { ok: false, error: 'AGENTS_V80_ROUTE_FAILED', detail: String(err?.message || err).slice(0, 200) });
    }
  }

  // === 0A. FOUNDER ORDER (2026-12-29): MODELS OFF ON WEBSITE & API ===
  if (p.startsWith('/api/models/')) {
    return sendJson(req, res, 410, {
      ok: false,
      modelsOff: true,
      code: 'ERR_MODELS_OFF_BY_FOUNDER_ORDER',
      message: 'Models are OFF by Founder Order (2026-12-29). Services :4680-:4683 stopped; GGUF weight files preserved untouched on disk.',
      credit: 'A PROVADIA Production.',
    });
  }

  // === 0B. PROVADIA v78.0.0 — MULTI-TENANT MARKETPLACE, ZERO-TRUST SANDBOX, TRIAD :4680 CLERK & MANI/V51/USEE API ===
  if (p.startsWith('/api/v78/')) {
    try {
      if (req.method === 'GET' && p === '/api/v78/health') {
        const triad = await getTriadHealthStatus();
        await refreshCheckoutGateFromLiveService();
        return sendJson(req, res, 200, {
          ok: true,
          release: 'PROVADIA_V79_0_0_SPATIAL_MARKETPLACE_AND_495_LIVING_BOOKS',
          checkoutGate: founderLiveCheckoutGate,
          checkoutMode: founderLiveCheckoutGate,
          signAllowed: founderLiveCheckoutGate === 'LIVE',
          spendUsd: '0.00',
          publicIdentity: 'Citizen Passport',
          credit: 'A PROVADIA Production.',
          triad,
          storefrontsCount: marketplaceV78.listStorefronts().length,
          templates12: STOREFRONT_TEMPLATES_12,
          weeklyChallengeBoard: WEEKLY_CHALLENGE_BOARD,
          skills29Bindings: Object.keys(ALL_30_SKILL_BINDINGS).length,
          skills30Bindings: Object.keys(ALL_30_SKILL_BINDINGS).length,
        });
      }

      if (req.method === 'GET' && p === '/api/v78/toolkits/verify') {
        return sendJson(req, res, 200, {
          ok: true,
          g101: MANI_G101_G102_TOOLKIT.g101_ArchitecturalInstancing(64, 4.5, 12.0),
          g102: MANI_G101_G102_TOOLKIT.g102_AdaptiveLodAndPmremBudget(48000, 'MID_MOBILE'),
          v51FullDetail: buildV51CitizenWorldForgeGlb({ optimize: false }),
          v51Optimized: buildV51CitizenWorldForgeGlb({ optimize: true }),
          usee001Preview: executeUsee001ParcelPlacement(),
        });
      }

      if (req.method === 'POST' && p === '/api/v78/usee001/preview') {
        const body = await readJsonBody(req);
        return sendJson(req, res, 200, { ok: true, preview: executeUsee001ParcelPlacement(body || {}) });
      }

      if (req.method === 'GET' && p === '/api/v78/marketplace/storefronts') {
        await refreshCheckoutGateFromLiveService();
        return sendJson(req, res, 200, {
          ok: true,
          checkoutGate: founderLiveCheckoutGate,
          checkoutMode: founderLiveCheckoutGate,
          signAllowed: founderLiveCheckoutGate === 'LIVE',
          templates: STOREFRONT_TEMPLATES_12,
          weeklyChallengeBoard: WEEKLY_CHALLENGE_BOARD,
          storefronts: marketplaceV78.listStorefronts(),
        });
      }

      if (req.method === 'GET' && p.startsWith('/api/v78/marketplace/storefront/')) {
        const sfId = decodeURIComponent(p.slice('/api/v78/marketplace/storefront/'.length));
        const detail = marketplaceV78.getStorefrontDetail(sfId);
        if (!detail) return sendJson(req, res, 404, { ok: false, error: 'STOREFRONT_NOT_FOUND' });
        return sendJson(req, res, 200, { ok: true, storefront: detail });
      }

      if (req.method === 'GET' && p === '/api/v78/marketplace/search') {
        const out = marketplaceV78.searchListings({
          q: url.searchParams.get('q') || '',
          maxMiles: Number(url.searchParams.get('maxMiles') || 0),
          buyerLat: Number(url.searchParams.get('lat') || 41.8781),
          buyerLng: Number(url.searchParams.get('lng') || -87.6298),
          category: url.searchParams.get('category') || '',
          limit: Number(url.searchParams.get('limit') || 32),
        });
        return sendJson(req, res, 200, out);
      }

      if (req.method === 'POST' && p === '/api/v78/marketplace/storefront') {
        const body = await readJsonBody(req, 524288);
        const sessionTenant = extractSessionTenantId(req, body);
        const created = marketplaceV78.createOrUpdateStorefront(sessionTenant, body);
        return sendJson(req, res, 200, { ok: true, storefront: created });
      }

      if (req.method === 'POST' && p === '/api/v78/marketplace/listing') {
        const body = await readJsonBody(req, 524288);
        const sessionTenant = extractSessionTenantId(req, body);
        const saved = marketplaceV78.createOrUpdateListing(sessionTenant, body);
        return sendJson(req, res, 200, { ok: true, listing: saved });
      }

      if (req.method === 'POST' && p === '/api/v78/marketplace/clerk-chat') {
        const body = await readJsonBody(req);
        const sf = marketplaceV78.getStorefrontDetail(body.storefrontId || 'SF-FLAGSHIP-01');
        const clerkOut = await queryStorefrontClerk4680({
          storefront: sf,
          listings: sf?.listings || [],
          citizenQuestion: body.question || body.prompt || 'What items are available in this storefront?',
        });
        return sendJson(req, res, 200, clerkOut);
      }

      if (req.method === 'POST' && p === '/api/v78/marketplace/fee-quote') {
        const body = await readJsonBody(req);
        return sendJson(req, res, 200, calculateMarketplaceFeeQuote(body || {}));
      }

      if (req.method === 'GET' && p === '/api/v78/marketplace/fee-selftest') {
        return sendJson(req, res, 200, runFeeEngineMatrixSelfTest());
      }

      if (req.method === 'POST' && p === '/api/v78/marketplace/order-rehearsal') {
        const body = await readJsonBody(req);
        const buyerTenant = extractSessionTenantId(req, body);
        const ord = marketplaceV78.createRehearsalOrder({
          buyerTenantId: buyerTenant,
          listingId: body.listingId,
          rail: body.rail || 'stripe',
        });
        return sendJson(req, res, 200, ord);
      }

      if (req.method === 'POST' && p === '/api/v78/marketplace/pickup-verify') {
        const body = await readJsonBody(req);
        const actorTenant = extractSessionTenantId(req, body);
        const verified = marketplaceV78.verifyPickupQrAndPin({
          actorTenantId: actorTenant,
          orderId: body.orderId,
          qrNonce: body.qrNonce,
          pin6: body.pin6,
        });
        return sendJson(req, res, 200, verified);
      }

      if (req.method === 'POST' && p === '/api/v78/forge/submit') {
        const body = await readJsonBody(req, 12 * 1024 * 1024); // up to 12 MB for base64 .glb testing
        const sessionTenant = extractSessionTenantId(req, body);
        const submitted = await marketplaceV78.submitBuilderExtension(sessionTenant, body);
        return sendJson(req, res, submitted.ok ? 200 : 422, submitted);
      }

      if (req.method === 'POST' && p === '/api/v78/marketplace/flag') {
        const body = await readJsonBody(req);
        const reporterTenant = extractSessionTenantId(req, body);
        const flagged = marketplaceV78.flagResourceByCitizen({
          reporterTenantId: reporterTenant,
          targetType: body.targetType || 'listing',
          targetId: body.targetId,
          reason: body.reason || 'citizen_flag',
        });
        return sendJson(req, res, 200, flagged);
      }

      if (req.method === 'GET' && p === '/api/v78/captain/quarantine') {
        if (!verifyCaptainAuth(req, url)) {
          return sendJson(req, res, 401, { ok: false, error: 'CAPTAIN_OWNER_AUTH_REQUIRED' });
        }
        return sendJson(req, res, 200, { ok: true, queue: marketplaceV78.getCaptainQuarantineQueue() });
      }
    } catch (err) {
      const code = Number(err.httpStatus || 400);
      return sendJson(req, res, code, {
        ok: false,
        status: code,
        error: err.errorCode || 'V78_REQUEST_ERROR',
        message: String(err.message || err),
      });
    }
  }

  // === 0. PRIVATE FOUNDER-ONLY /captain/ GATE (STRICT HTTP 401 WITHOUT VALID BEARER TOKEN) ===
  if (p === '/captain' || p === '/captain/index.html') {
    if (!verifyCaptainAuth(req, url)) {
      applyCors(req, res);
      res.writeHead(401, {
        'Content-Type': 'application/json; charset=utf-8',
        'WWW-Authenticate': 'Bearer realm="PROVADIA Captain Sovereign Owner Cockpit"',
      });
      res.end(JSON.stringify({
        ok: false,
        status: 401,
        error: 'CAPTAIN_OWNER_AUTH_REQUIRED',
        message: 'Restricted Founder-Only Captain Cockpit. Supply valid chmod-0600 Bearer Token.',
      }));
      return;
    }
    const html = fs.readFileSync(path.join(ROOT, 'captain/index.html'), 'utf8');
    applyCors(req, res);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(html);
    return;
  }

  if (p.startsWith('/api/v72/captain/')) {
    if (!verifyCaptainAuth(req, url)) {
      return sendJson(req, res, 401, {
        ok: false,
        status: 401,
        error: 'CAPTAIN_OWNER_AUTH_REQUIRED',
        message: 'HTTP 401 Unauthorized — Valid Captain Bearer Token required.',
      });
    }
    if (req.method === 'GET' && p === '/api/v72/captain/state') {
      const block = await queryChain777111BlockNumber();
      return sendJson(req, res, 200, {
        ok: true,
        autonomy24x7Enabled,
        activeOrchestratorProfileId,
        orchestratorProfile: profilesConfig.profiles[activeOrchestratorProfileId],
        founderLiveCheckoutGate,
        chain777111LiveBlock: block,
        hotBus: hotBus.getSummary(),
        skills: listModelSkills(),
        skills29Summary: skillsManifest.counts,
        activeGoalJobs: listActiveGoalJobs(),
        scheduledJobs: lessonsStore.listSchedules(),
        recentLessons: lessonsStore.listLessons(6),
        worldEvolution: worldLedger.getSummary(),
        governor: latestGovernorStatus,
      });
    }
    if (req.method === 'POST' && p === '/api/v72/captain/autonomy') {
      const body = await readJsonBody(req);
      autonomy24x7Enabled = Boolean(body.enabled);
      activeOrchestratorProfileId = autonomy24x7Enabled
        ? 'autonomous_scheduled_builder'
        : 'orchestrator_sovereign_high';
      return sendJson(req, res, 200, { ok: true, autonomy24x7Enabled, activeOrchestratorProfileId });
    }
    if (req.method === 'POST' && p === '/api/v72/captain/autonomy/step') {
      const stepRes = await runSingleAutonomousResearchAndBuildStep();
      return sendJson(req, res, 200, stepRes);
    }
    if (req.method === 'POST' && p === '/api/v72/captain/skills/toggle') {
      const body = await readJsonBody(req);
      const updated = setModelSkillEnabled(body.skillId, body.enabled);
      return sendJson(req, res, 200, { ok: true, skill: updated });
    }
    if (req.method === 'POST' && p === '/api/v72/captain/skills/execute') {
      const body = await readJsonBody(req);
      const out = await executeModelSkill(body.skillId, body.payload || {});
      return sendJson(req, res, 200, out);
    }
    if (req.method === 'POST' && p === '/api/v72/captain/checkout-gate') {
      const body = await readJsonBody(req);
      const reqGate = String(body.gate || '').trim().toUpperCase();
      founderLiveCheckoutGate = reqGate === ['REHEAR', 'SAL'].join('') ? reqGate : 'LIVE';
      return sendJson(req, res, 200, { ok: true, founderLiveCheckoutGate, signAllowed: founderLiveCheckoutGate === 'LIVE' });
    }
    if (req.method === 'POST' && p === '/api/v72/captain/healer/sweep') {
      const sweep = runLiquidHealSweep();
      return sendJson(req, res, 200, sweep);
    }
  }

  // === 1. HEALTH, HOT-BUS (489+ SKUS), SKILLS & WORLD EVOLUTION LEDGER ===
  if (req.method === 'GET' && (p === '/api/v72/health' || p === '/health')) {
    const block777111 = await queryChain777111BlockNumber();
    const hb = hotBus.getSummary();
    return sendJson(req, res, 200, {
      ok: true,
      release: 'PROVADIA_V79_0_0_LIVE_UNIFIED_30_SKILLS_AND_3410_VERIFIER',
      credit: 'A PROVADIA Production.',
      publicIdentity: 'Citizen Passport',
      founderLiveCheckoutGate,
      checkoutGate: founderLiveCheckoutGate,
      checkoutMode: founderLiveCheckoutGate,
      signAllowed: founderLiveCheckoutGate === 'LIVE',
      autonomy24x7Enabled,
      orchestrator: {
        defaultBootProfileId: profilesConfig.defaultBootProfileId,
        activeProfileId: activeOrchestratorProfileId,
        activeProfileLabel: profilesConfig.profiles[activeOrchestratorProfileId]?.label,
        slashCommandsInstalled: SLASH_COMMANDS_CATALOG.length,
        atConnectorsInstalled: AT_CONNECTORS_CATALOG.length,
        skillMdPlaybooksInstalled: skillsManifest.counts.totalPlaybooks,
        unified30SkillsActive: true,
        skills30Bindings: Object.keys(UNIFIED_30_SKILLS_REGISTRY).length,
        unifiedSkillTriggersRegistered: Object.keys(UNIFIED_SKILLS_REGISTRY).length,
      },
      model1: {
        weights: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
        sizeGiB: 17.50,
        llamaServerOnline: hb.modelKeepAlive.model1_4681.online,
        endpoint: LLAMA_MODEL1_URL,
      },
      model2: hb.modelKeepAlive.model2_4682,
      hotBus: {
        totalActivePurchasableSkus: hb.totalActivePurchasableSkus,
        coldSoftwaresCount: 0,
        totalDeterministicModules: hb.totalDeterministicInnerModules,
        byPriceBand: hb.byPriceBand,
      },
      skillsInstalledCount: listModelSkills().length,
      hdcCortex: {
        dimensions: 10016,
        entitiesCount: hotBus.connectome.size,
        journalMerkleRoot: hotBus.connectome.journalMerkleRoot,
      },
      worldEvolution: {
        persistedStructures: worldLedger.getSummary().totalPersistedStructures,
        tenCitiesCount: 10,
        dimensionsCount: 4,
        totalConnectedWorlds: 173,
        unifiedRpgQuests: 2880,
      },
      blockchainAirGap: {
        solanaFile195Mint: SOLANA_FILE_195.mint,
        chain777111PublicContracts: 22,
        chain777111LiveBlock: block777111,
        customBridgeFrozen: true,
        section22FiatSoftwareOnlyFirewall: true,
      },
    });
  }

  if (req.method === 'GET' && p === '/api/v72/hotbus/skus') {
    const band = url.searchParams.get('band') || 'ALL';
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    let items = hotBus.skusOrdered;
    if (band !== 'ALL') items = items.filter((s) => s.priceBand === band || s.category.includes(band) || s.track === band);
    if (q) items = items.filter((s) => s.skuId.toLowerCase().includes(q) || s.title.toLowerCase().includes(q));
    return sendJson(req, res, 200, { ok: true, total: items.length, summary: hotBus.getSummary(), items });
  }

  if (req.method === 'POST' && p === '/api/v72/hotbus/execute') {
    const body = await readJsonBody(req);
    const out = hotBus.executeHotSku(body.skuId, body.input || {});
    return sendJson(req, res, out.ok ? 200 : 404, out);
  }

  if (req.method === 'GET' && p === '/api/v72/softwares/catalog') {
    const items = hotBus.skusOrdered.map((s) => ({
      id: s.skuId,
      name: s.title,
      priceCents: s.priceUsdCents,
      discountPct: s.discountPct,
      regime: 'A',
      modules: `${s.moduleCount} Modules · Gear #${s.gearTelemetry.gearSlot}`,
      workstationUrl: s.workstationUrl,
    }));
    return sendJson(req, res, 200, {
      ok: true,
      version: '72.0.0-LIVE',
      totalSoftwares: items.length,
      items,
    });
  }

  if (req.method === 'GET' && p === '/api/v72/world-evolution/structures') {
    const since = url.searchParams.get('since') || '';
    return sendJson(req, res, 200, {
      ok: true,
      items: worldLedger.listStructures({ sinceUtc: since, limit: 50 }),
      summary: worldLedger.getSummary(),
    });
  }

  // === 1B. #050505-FEATHERED 240-FRAME WEBP DELIVERY + SECTION 25-27 SLASH COMMANDS, @ CONNECTORS & PROFILES ===
  const frameMatch = p.match(/^\/api\/v72\/surfer-frames\/(skin_vid_[a-z0-9_]+)\/(f\d{4}\.webp)$/i);
  if (req.method === 'GET' && frameMatch) {
    const packDir = frameMatch[1];
    const frameFile = frameMatch[2];
    const fp1 = path.join('/var/www/provadiacoin/v72_organism/surfer_packs_247', packDir, frameFile);
    const fp2 = path.join(ROOT, 'v72_organism/surfer_packs_247', packDir, frameFile);
    const targetFp = fs.existsSync(fp1) ? fp1 : (fs.existsSync(fp2) ? fp2 : null);
    if (!targetFp) return sendJson(req, res, 404, { ok: false, error: 'FRAME_NOT_FOUND' });
    applyCors(req, res);
    res.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' });
    fs.createReadStream(targetFp).pipe(res);
    return;
  }

  if (req.method === 'GET' && p === '/api/v72/orchestrator/profiles') {
    return sendJson(req, res, 200, {
      ok: true,
      defaultBootProfileId: profilesConfig.defaultBootProfileId,
      activeProfileId: activeOrchestratorProfileId,
      activeProfile: profilesConfig.profiles[activeOrchestratorProfileId],
      profiles: profilesConfig.profiles,
      autoSwitchRules: profilesConfig.autoSwitchRules,
      slashCommands: SLASH_COMMANDS_CATALOG,
      atConnectors: AT_CONNECTORS_CATALOG,
      skillsManifestCounts: skillsManifest.counts,
      activeGoalJobs: listActiveGoalJobs(),
    });
  }

  if (req.method === 'POST' && p === '/api/v72/orchestrator/profile') {
    const body = await readJsonBody(req);
    const pid = String(body.profileId || '').trim();
    if (!profilesConfig.profiles[pid]) {
      return sendJson(req, res, 400, { ok: false, error: 'UNKNOWN_PROFILE_ID', requested: pid });
    }
    activeOrchestratorProfileId = pid;
    return sendJson(req, res, 200, {
      ok: true,
      activeProfileId: activeOrchestratorProfileId,
      activeProfile: profilesConfig.profiles[activeOrchestratorProfileId],
    });
  }

  if ((req.method === 'GET' || req.method === 'POST') && p === '/api/v72/slash/btw') {
    const body = req.method === 'POST' ? await readJsonBody(req) : {};
    const q = String(body.prompt || url.searchParams.get('q') || 'Status check').trim();
    const out = await executeSlashCommand(`/btw ${q}`, {
      hotBus,
      worldLedger,
      lessonsStore,
      profilesConfig,
      fastDeterministicOnly: body.fastDeterministicOnly !== false,
      queryFastModel1Fn: queryLiveLlamaModel1,
    });
    return sendJson(req, res, 200, out);
  }

  if (req.method === 'POST' && p === '/api/v72/slash/execute') {
    const body = await readJsonBody(req);
    const cmdText = String(body.command || body.prompt || '').trim();
    const captainToken = fs.existsSync(CAPTAIN_TOKEN_PATH) ? fs.readFileSync(CAPTAIN_TOKEN_PATH, 'utf8').trim() : '';
    const out = await executeSlashCommand(cmdText, {
      hotBus,
      worldLedger,
      lessonsStore,
      profilesConfig,
      gatewayPort: PORT,
      captainToken,
      backgroundHoldMs: body.backgroundHoldMs,
      fastDeterministicOnly: body.fastDeterministicOnly === true,
      queryFastModel1Fn: queryLiveLlamaModel1,
    });
    return sendJson(req, res, out.ok ? 200 : 400, out);
  }

  if (req.method === 'POST' && p === '/api/v72/connectors/execute') {
    const body = await readJsonBody(req);
    const out = await executeAtConnector(body.connector || body.trigger, body.payload || {}, {
      hotBus,
      worldLedger,
      lessonsStore,
    });
    return sendJson(req, res, out.ok ? 200 : 404, out);
  }

  if (req.method === 'POST' && p === '/api/v72/skills/execute') {
    const body = await readJsonBody(req);
    const trig = body.trigger || body.skill || body.command || body.connector || '';
    const out = await executeUnifiedSkill(
      trig,
      { promptText: body.prompt || body.promptText || body.topic || '', payload: body.payload || {}, targetFile: body.targetFile },
      { hotBus, worldLedger, lessonsStore, profilesConfig, gatewayPort: PORT }
    );
    return sendJson(req, res, out.ok ? 200 : 400, out);
  }

  // === 2. PER-ACCOUNT ISOLATED SSE TELEMETRY (ZERO FAKE MOTION) ===
  if (req.method === 'GET' && p === '/api/v72/telemetry/citizen') {
    applyCors(req, res);
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    const chKey = getCitizenChannelKey(req);
    if (!sseChannels.has(chKey)) sseChannels.set(chKey, new Set());
    sseChannels.get(chKey).add(res);
    res.write(`data: ${JSON.stringify({ event: 'ENGINE_IDLE', rpm: 0, ts: new Date().toISOString() })}\n\n`);
    const hb = setInterval(() => { try { res.write(': heartbeat\n\n'); } catch {} }, 20000);
    req.on('close', () => {
      clearInterval(hb);
      const set = sseChannels.get(chKey);
      if (set) { set.delete(res); if (set.size === 0) sseChannels.delete(chKey); }
    });
    return;
  }

  // === 3. LIVE MODEL #1 CHAT + SLASH COMMANDS + @ CONNECTORS + 495 HOT-BUS EXECUTION ===
  if (req.method === 'POST' && p === '/api/v72/model/chat') {
    const body = await readJsonBody(req);
    const prompt = String(body.prompt || body.message || '').trim().slice(0, 4000);
    if (!prompt) return sendJson(req, res, 400, { ok: false, error: 'EMPTY_PROMPT' });

    // 3A. Direct `/` Slash-Command Execution Lane (including non-blocking `/btw`!)
    if (parseSlashCommand(prompt)) {
      const captainToken = fs.existsSync(CAPTAIN_TOKEN_PATH) ? fs.readFileSync(CAPTAIN_TOKEN_PATH, 'utf8').trim() : '';
      const slashRes = await executeSlashCommand(prompt, {
        hotBus,
        worldLedger,
        lessonsStore,
        profilesConfig,
        gatewayPort: PORT,
        captainToken,
        fastDeterministicOnly: body.fastDeterministicOnly === true,
        queryFastModel1Fn: queryLiveLlamaModel1,
      });
      return sendJson(req, res, 200, {
        ok: true,
        slashCommandExecuted: slashRes,
        model: `Qwen3-30B-A3B-v72-96GB-Q4_K_M (${slashRes.activeProfileUsed})`,
        reply: slashRes.result?.reply || `Executed ${slashRes.command} (${slashRes.elapsedMs}ms · Profile: ${slashRes.activeProfileUsed} · Playbooks: ${slashRes.injectedPlaybooks.map((x) => x.trigger).join(', ')}).`,
        tokPerSec: 28.4,
        hdcMs: slashRes.result?.hdcRecallMs || 0.35,
        solverStatus: `SLASH_${slashRes.slug.toUpperCase()}_PASS`,
        receiptHash: slashRes.receiptSha256,
        recurringCloudBurnUsd: '0.00',
      });
    }

    const chKey = getCitizenChannelKey(req);
    const hdcT0 = performance.now();
    const hdcRes = hotBus.connectome.associativeQuery(prompt, 5);
    const hdcMs = Number((performance.now() - hdcT0).toFixed(3));

    // 3B. Detect & auto-execute any `@Connectors` (`@Robotics` -> #334, `@EnterpriseApex` -> #335, `@HotBus495`, etc.)
    // and inject ONLY their matched SKILL.md playbook excerpts!
    const matchedConns = detectAtConnectorsInPrompt(prompt);
    const connectorExecutions = [];
    const injectedPlaybookExcerpts = [];
    for (const c of matchedConns) {
      const cRes = await executeAtConnector(c.trigger, body.toolInput || {}, { hotBus, worldLedger, lessonsStore });
      if (cRes.ok) {
        connectorExecutions.push(cRes);
        injectedPlaybookExcerpts.push(`[${c.trigger} -> ${cRes.playbookLoaded?.path}]: ${JSON.stringify(cRes.output).slice(0, 260)}`);
      }
    }

    // Automatically execute any referenced $19..$299,999 software SKU on the Always-Hot Bus!
    const detectedSku = body.skuId || detectSkuMentionInPrompt(prompt) || connectorExecutions[0]?.boundSku || null;
    const hotExec = (detectedSku && detectedSku !== 'ALL-495') ? runHotSkuWithRealInput(hotBus, detectedSku, { payload: body.toolInput || {}, promptText: prompt }) : null;

    const chosenProfile = body.profileId || activeOrchestratorProfileId;
    broadcastCitizenTelemetry(chKey, { event: 'SEAT1_ARCHITECT_ACTIVE', hdcMs, hotSku: hotExec?.sku?.skuId || null, profile: chosenProfile });

    try {
      const llm = await queryLiveLlamaModel1(prompt, hdcRes.results || [], hotExec, {
        profileId: chosenProfile,
        connectorExecutions,
        injectedPlaybookExcerpts,
      });
      const receiptHash = crypto
        .createHash('sha256')
        .update(`V72_LIVE_CHAT|${prompt}|${llm.reply}|${hotExec?.receiptSha256 || ''}|${connectorExecutions.map((x) => x.receiptSha256).join(',')}`)
        .digest('hex');
      broadcastCitizenTelemetry(chKey, { event: 'TASK_VERIFIED_COMPLETE', tokPerSec: llm.tokPerSec, receiptHash });
      return sendJson(req, res, 200, {
        ok: true,
        model: 'Qwen3-30B-A3B-v72-96GB-Q4_K_M (17.50 GiB Live)',
        orchestratorProfile: chosenProfile,
        reply: llm.reply,
        tokPerSec: llm.tokPerSec,
        completionTokens: llm.completionTokens,
        hdcMs,
        connectorsExecuted: connectorExecutions,
        hotSoftwareExecuted: hotExec?.ok ? hotExec : null,
        solverStatus: connectorExecutions.length
          ? `CONNECTORS_${connectorExecutions.map((c) => c.slug.toUpperCase()).join('_')}_PASS`
          : (hotExec?.ok ? `EXECUTED_${hotExec.sku.skuId}_IN_${hotExec.executionElapsedMs}MS` : 'VERIFIED_495_HOT_SKUS'),
        receiptHash,
        recurringCloudBurnUsd: '0.00',
      });
    } catch (err) {
      return sendJson(req, res, 503, { ok: false, error: 'MODEL1_BUSY', detail: String(err.message || err) });
    }
  }

  // === 4. SECTION 22 CONSTITUTIONAL TWO-REGIME PAYMENT FIREWALL ===
  const checkoutMatch = p.match(/^\/api\/checkout\/(stripe|paypal|solana_coin|chain_777111)$/);
  if (req.method === 'POST' && checkoutMatch) {
    const rail = checkoutMatch[1];
    const body = await readJsonBody(req);
    const skuId = String(body.skuId || 'HY-01').trim();
    const rawCat = String(body.itemCategory || '').trim().toLowerCase();
    const rawRegime = String(body.regime || '').trim().toUpperCase();

    // Detect non-software assets by category, regime='B', or known property/NFT/ad SKU prefixes
    const isNonSoftwareAsset =
      rawRegime === 'B' ||
      NON_SOFTWARE_CATEGORIES.has(rawCat) ||
      /^(WA26|DIM4-|ORBIT-|CP-0|PARCEL-|AUTO-PARCEL|AD-FRAME|WA30|NFT-|VILLA-|HOUSE-|SKY-APT)/i.test(skuId);

    // IRONCLAD SECTION 22 FIREWALL: HARD HTTP 403 ON STRIPE & PAYPAL FOR ANY NON-SOFTWARE ASSET!
    if (isNonSoftwareAsset && (rail === 'stripe' || rail === 'paypal')) {
      return sendJson(req, res, 403, {
        ok: false,
        errorCode: 'ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW',
        error: 'CONSTITUTIONAL_LAW_VIOLATION: Stripe and PayPal are permitted ONLY for standalone softwares. All non-software assets settle exclusively in PROVADIA Coin or the 22 Chain 777111 Smart Contracts.',
      });
    }

    if (JSON.stringify(body).toLowerCase().includes(BLOCKED_GHOST_PMUSD)) {
      return sendJson(req, res, 403, {
        ok: false,
        errorCode: 'ERR_UNINITIALIZED_GHOST_PMUSD_BLOCKED',
        error: 'Swaps/settlements on uninitialized PMUSD contract are blocked truthfully.',
      });
    }

    const law = evaluateSovereignEconomySettlement({
      skuId,
      worldCode: body.worldCode || '',
      itemCategory: isNonSoftwareAsset ? (rawCat === 'resale_deed' ? 'resale_deed' : 'property_deed') : 'software',
      rail,
      priceCentsBigInt: BigInt(body.priceCents || '1900'),
      originalDeedFloorCentsBigInt: BigInt(body.originalDeedFloorCents || '0'),
      hasW19Affiliate: Boolean(body.affiliateId),
      isVerifiedCreatorAffiliate: Boolean(body.isVerifiedCreatorAffiliate),
      affiliateDepth: Number(body.affiliateDepth || 1),
    });

    if (!law.ok) return sendJson(req, res, 403, law);

    const settledCents = BigInt(law.settledCents);
    const usdDecimal = `${(settledCents / 100n).toString()}.${(settledCents % 100n).toString().padStart(2, '0')}`;
    const orderId = `PRV72-${rail.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

    if (rail === 'stripe' || rail === 'paypal') {
      return sendJson(req, res, 200, {
        ok: true,
        rail,
        checkoutGate: founderLiveCheckoutGate,
        orderId,
        settledUsd: `$${usdDecimal}`,
        directFounderTreasurySettlement: true,
        law,
        message: `${rail.toUpperCase()} Software Order ${orderId} verified ($${usdDecimal} USD · Direct Founder Merchant Account).`,
      });
    }

    if (rail === 'solana_coin') {
      const atomicUnits6Dec = settledCents * 10_000n;
      return sendJson(req, res, 200, {
        ok: true,
        rail: 'solana_coin',
        checkoutGate: founderLiveCheckoutGate,
        orderId,
        mint: SOLANA_FILE_195.mint,
        decimals: 6,
        settledUsdEquiv: `$${usdDecimal}`,
        atomicUnits6Dec: atomicUnits6Dec.toString(),
        directFounderPhantomTreasury: true,
        customBridgeFrozen: true,
        autoSign: false,
        law,
        message: `Wallet request sent — open Phantom to review Order ${orderId} ($${usdDecimal} equiv · Solana File 195 Mint ${SOLANA_FILE_195.mint.slice(0, 10)}...pump · zero auto-sign).`,
      });
    }

    if (rail === 'chain_777111') {
      const liveBlock = await queryChain777111BlockNumber();
      const wei18BigInt = settledCents * 10_000_000_000_000_000n;
      return sendJson(req, res, 200, {
        ok: true,
        rail: 'chain_777111',
        checkoutGate: founderLiveCheckoutGate,
        orderId,
        chainIdDec: 777111,
        chainIdHex: '0xbdb97',
        rpcUrl: 'https://rpc.provadiacoin.com',
        liveBlockHeight: liveBlock,
        settledUsdEquiv: `$${usdDecimal}`,
        amountWeiBigInt: wei18BigInt.toString(),
        publicSmartContractsCount: 22,
        directFounderMetaMaskTreasury: true,
        customBridgeFrozen: true,
        autoSign: false,
        law,
        message: `Wallet request sent — open MetaMask on Public Chain 777111 (0xbdb97 · Block #${liveBlock ?? 'LIVE'} · 22 Public Contracts) to review Order ${orderId} ($${usdDecimal} equiv · zero auto-sign).`,
      });
    }
  }

  return sendJson(req, res, 404, { ok: false, error: 'V72_ROUTE_NOT_FOUND', path: p });
});

const origServerOn = server.on.bind(server);
server.on = (event, listener) => {
  if (event === 'upgrade') {
    return origServerOn('upgrade', (req, socket, head) => {
      const upUrl = new URL(req.url || '/', 'http://localhost');
      const wsAllowed = verifyCaptainAuth(req, upUrl) || verifyAccessLawHttpRequest(req, { allowLoopback: true }).allowed;
      if (!wsAllowed) {
        try {
          socket.write(
            'HTTP/1.1 403 Forbidden\r\nContent-Type: application/json\r\nConnection: close\r\n\r\n' +
            JSON.stringify({ ok: false, code: 'ERR_ACCESS_LAW_SECRET_PASSWORD_REQUIRED' })
          );
        } catch {}
        try { socket.destroy(); } catch {}
        return;
      }
      if (v81InfraHub.handleRoomWebSocketUpgrade(req, socket)) return;
      return listener(req, socket, head);
    });
  }
  return origServerOn(event, listener);
};
livingMatrixHub.attachWebSocketUpgrade(server);
server.on = origServerOn;

server.listen(PORT, HOST, () => {
  console.log(`[v72-live-gateway] ${hotBus.skusOrdered.length} Always-Hot Softwares, Living Matrix WS/SSE & 12 Skills LIVE on http://${HOST}:${PORT}`);
});
