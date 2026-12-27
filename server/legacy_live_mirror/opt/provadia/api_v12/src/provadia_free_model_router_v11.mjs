/**
 * PROVADIA Civilization v11.0.0-rc1 — 4-Road Free-Model Router, Relay Law Guard & Live SOLNIK Bridge
 * Implements Files 167, 172, 175 & 176:
 *   - 4-Road Zero-Spend Rotation:
 *       Road 1: OpenRouter (`:free` models ONLY — hard paid-model filter + 50/day UTC budget counter)
 *       Road 2: NVIDIA Build (`https://integrate.api.nvidia.com/v1/chat/completions` — skips HTTP 410
 *               retired models & enforces `max_tokens >= 800` for reasoning models)
 *       Road 3: Ollama (local or prepaid endpoint, zero surprise billing)
 *       Road 4: Hugging Face (free serverless router tier)
 *   - Relay Law Family Separation: `assertDifferentFamily(builderModel, criticModel)`
 *   - In-Memory-Only Vault Key Attachment: `attachSessionKey(provider, key)` — keys live ONLY in
 *     process RAM closures; NEVER persisted to disk, NEVER logged, NEVER serialized in status responses!
 *   - Real Live `askSolnik({ query, citizen, livingHeart, explorerSnap })` using connected free/prepaid
 *     roads when a key is loaded in RAM/env, and honestly labelling local resident fallback as
 *     `mode: 'RESIDENT_OFFLINE_SOLNIK_AWAITING_VAULT_KEY'` when no key is attached.
 */

import crypto from 'node:crypto';
import { buildContextualSolnikReply } from './provadia_solnik_intelligence_v6.mjs';
// v80 (2026-12-25) Founder decision: external roads DISABLED_BY_FOUNDER; SOLNIK chat answers from LOCAL models only.
import { EXTERNAL_LLM_ROADS_DISABLED, EXTERNAL_LLM_ROADS_STATUS, callLocalLlmV80, getLocalLlmGuardStatus } from '../vps_api_server/provadia_local_sovereign_llm_v80.mjs';

export const OPENROUTER_DAILY_FREE_LIMIT = 50;
export const NVIDIA_REASONING_MIN_MAX_TOKENS = 800;

export const FREE_MODEL_ROADS = Object.freeze([
  Object.freeze({
    roadId: 'openrouter',
    order: 1,
    label: 'OpenRouter (:free ONLY · 50/day cap)',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    envVars: Object.freeze(['OPENROUTER_API_KEY']),
    strictFreeSuffixRequired: true,
    dailyBudgetLimit: OPENROUTER_DAILY_FREE_LIMIT,
    models: Object.freeze([
      'meta-llama/llama-3.3-70b-instruct:free',
      'qwen/qwen-2.5-72b-instruct:free',
      'google/gemma-3-27b-it:free',
      'mistralai/mistral-small-3.1-24b-instruct:free',
    ]),
  }),
  Object.freeze({
    roadId: 'nvidia_build',
    order: 2,
    label: 'NVIDIA Build (integrate.api.nvidia.com · HTTP 410 skip · reasoning >= 800 tokens)',
    endpoint: 'https://integrate.api.nvidia.com/v1/chat/completions',
    envVars: Object.freeze(['NVIDIA_API_KEY', 'NVIDIA_BUILD_API_KEY', 'NGC_API_KEY']),
    strictFreeSuffixRequired: false,
    dailyBudgetLimit: null,
    models: Object.freeze([
      'meta/llama-3.3-70b-instruct',
      'nvidia/llama-3.1-nemotron-ultra-253b-v1',
      'deepseek-ai/deepseek-r1',
      'qwen/qwen2.5-72b-instruct',
    ]),
  }),
  Object.freeze({
    roadId: 'ollama',
    order: 3,
    label: 'Ollama (Local / Prepaid)',
    endpoint: 'http://127.0.0.1:11434/v1/chat/completions',
    envVars: Object.freeze(['OLLAMA_API_KEY']),
    strictFreeSuffixRequired: false,
    dailyBudgetLimit: null,
    models: Object.freeze([
      'qwen2.5:7b-instruct',
      'llama3.2:latest',
    ]),
  }),
  Object.freeze({
    roadId: 'huggingface',
    order: 4,
    label: 'Hugging Face (Free Serverless Router)',
    endpoint: 'https://router.huggingface.co/v1/chat/completions',
    envVars: Object.freeze(['HF_TOKEN', 'HUGGINGFACE_API_KEY', 'HUGGINGFACEHUB_API_TOKEN']),
    strictFreeSuffixRequired: false,
    dailyBudgetLimit: null,
    models: Object.freeze([
      'Qwen/Qwen2.5-72B-Instruct',
      'meta-llama/Llama-3.3-70B-Instruct',
      'mistralai/Mistral-Small-24B-Instruct-2501',
    ]),
  }),
]);

// Known retired NVIDIA Build model slugs that return HTTP 410 Gone (dynamically extended on any runtime 410!)
export const NVIDIA_RETIRED_HTTP_410_MODELS = Object.freeze([
  'nvidia/nemotron-4-340b-instruct',
  'meta/llama3-70b-instruct',
  'google/gemma-2-27b-it',
  'mistralai/mixtral-8x22b-instruct-v0.1',
]);

const PROVIDER_ALIASES = Object.freeze({
  openrouter: 'openrouter',
  'open-router': 'openrouter',
  or: 'openrouter',
  nvidia: 'nvidia_build',
  nvidia_build: 'nvidia_build',
  'nvidia-build': 'nvidia_build',
  nim: 'nvidia_build',
  ngc: 'nvidia_build',
  ollama: 'ollama',
  ollama_local: 'ollama',
  ollama_cloud: 'ollama',
  huggingface: 'huggingface',
  'hugging-face': 'huggingface',
  hf: 'huggingface',
});

const REASONING_MODEL_PATTERN = /(deepseek-r1|qwq|reasoning|thinking|nemotron.*ultra|\bo1\b|\bo3\b|\bo4-mini\b|r1-distill)/i;

function utcDateKey() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeProvider(provider) {
  const key = String(provider || '').trim().toLowerCase().replace(/\s+/g, '_');
  return PROVIDER_ALIASES[key] || null;
}

function isReasoningModel(modelId) {
  return REASONING_MODEL_PATTERN.test(String(modelId || ''));
}

function redactSecretValues(text, secretSet) {
  let out = String(text || '');
  // Scrub common API key prefixes
  out = out.replace(/(sk-or-v1-[a-zA-Z0-9_-]{12,}|nvapi-[a-zA-Z0-9_-]{12,}|hf_[a-zA-Z0-9_-]{12,}|sk-[a-zA-Z0-9_-]{16,})/g, '[REDACTED_KEY]');
  if (secretSet) {
    for (const val of secretSet) {
      if (val && val.length >= 6 && out.includes(val)) {
        out = out.split(val).join('[REDACTED_KEY]');
      }
    }
  }
  return out;
}

/**
 * Infers canonical model family for Relay Law enforcement (`builderModel` vs `criticModel`).
 */
export function inferModelFamily(modelId) {
  const s = String(modelId || '').trim().toLowerCase();
  if (!s) return 'unknown';
  if (/(claude|anthropic)/.test(s)) return 'anthropic';
  if (/(openai|gpt-|chatgpt|codex|\bo1\b|\bo3\b|\bo4-mini\b)/.test(s)) return 'openai';
  if (/(gemini|gemma|google|palm)/.test(s)) return 'google';
  if (/(llama|meta-llama|meta\/)/.test(s)) return 'meta';
  if (/(qwen|qwq|alibaba)/.test(s)) return 'alibaba_qwen';
  if (/(deepseek)/.test(s)) return 'deepseek';
  if (/(mistral|mixtral|codestral|pixtral)/.test(s)) return 'mistral';
  if (/(nemotron|nvidia\/)/.test(s)) return 'nvidia';
  if (/(phi-|microsoft\/)/.test(s)) return 'microsoft';
  if (/(grok|x-ai|xai)/.test(s)) return 'xai';
  if (/(command-r|cohere)/.test(s)) return 'cohere';
  if (/(solnik|deterministic)/.test(s)) return 'provadia_local';
  const prefix = s.split('/')[0];
  return prefix || 'unknown';
}

/**
 * Relay Law Check (Files 167/172): Verifies builder and critic models come from DIFFERENT model families.
 * Pass `{ throwOnViolation: true }` to throw an Error on same-family pairing.
 */
export function assertDifferentFamily(builderModel, criticModel, { throwOnViolation = false } = {}) {
  const builderFamily = inferModelFamily(builderModel);
  const criticFamily = inferModelFamily(criticModel);
  const unknown = builderFamily === 'unknown' || criticFamily === 'unknown';
  const sameFamily = builderFamily === criticFamily;
  const passed = !unknown && !sameFamily;

  const result = {
    ok: passed,
    passed,
    relayLawSatisfied: passed,
    builderModel: String(builderModel || ''),
    criticModel: String(criticModel || ''),
    builderFamily,
    criticFamily,
    reasonCode: passed
      ? 'RELAY_LAW_DIFFERENT_FAMILY_VERIFIED'
      : (unknown ? 'RELAY_LAW_UNKNOWN_MODEL_FAMILY' : 'RELAY_LAW_SAME_FAMILY_FORBIDDEN'),
    reason: passed
      ? `Relay Law satisfied: builder family (${builderFamily}) != critic family (${criticFamily}).`
      : (unknown
          ? `Relay Law cannot verify unknown model family (builder="${builderFamily}", critic="${criticFamily}").`
          : `Relay Law violation: builder (${builderModel}) and critic (${criticModel}) share the same family (${builderFamily}). Cross-family review is mandatory.`),
  };

  if (!passed && throwOnViolation) {
    const err = new Error(result.reason);
    err.code = result.reasonCode;
    err.details = result;
    throw err;
  }
  return result;
}

/**
 * Validates that an OpenRouter model slug strictly carries the `:free` suffix (hard paid-model filter).
 */
export function validateOpenRouterFreeModel(modelId) {
  const slug = String(modelId || '').trim();
  const isFree = slug.endsWith(':free') && slug.length > ':free'.length;
  return {
    allowed: isFree,
    modelId: slug,
    reasonCode: isFree ? 'OPENROUTER_FREE_MODEL_VERIFIED' : 'PAID_MODEL_BLOCKED_ZERO_SPEND_LAW',
    reason: isFree
      ? `Model "${slug}" verified as OpenRouter :free tier ($0.00).`
      : `Blocked "${slug}": OpenRouter road permits ONLY models ending in ":free" under zero-spend law.`,
  };
}

function buildSolnikSystemPrompt({ citizen, livingHeart, explorerSnap }) {
  const city = citizen?.currentCityId || 'CITY_01_ATLANTIS';
  const blockNum = explorerSnap?.blockNumber ?? explorerSnap?.latestBlockNumber ?? 'AWAITING_LIVE_NODE';
  const owner = explorerSnap?.contractOwner ?? explorerSnap?.founderOwnerAddress ?? 'TESTNET_DEPLOYER';
  const gate = explorerSnap?.mainnetLaunchGateOpen === true ? 'OPEN' : 'LOCKED_TESTNET_ONLY';
  return [
    'You are SOLNIK MCR-0150, Resident Intelligence of PROVADIA (29 Towns Live Civilization, v11.0.0-rc1).',
    'Hard rules: Never invent blockchain metrics, never claim mainnet is live, respect File 174 Payment Law (non-software = PROVADIA Coin ONLY; software = PayPal, Stripe, or PROVADIA Coin 10% OFF; software shelves currently EMPTY per File 183), and separate real Provadia-Solnitsata (~5600 BCE) & Varna I (~4600-4350 BCE) evidence from Atlantis fiction.',
    `Current context: Citizen=${citizen?.displayName || 'Visitor'}, City=${city}, LivingHeart=${livingHeart?.state || 'QUIET'}, LiveEvmBlock=${blockNum}, ContractOwner=${owner}, MainnetGate=${gate}.`,
    'Reply concisely, helpfully, and accurately in 3-5 sentences.',
  ].join(' ');
}

function enrichOfflineSolnikReply(baseReply, explorerSnap) {
  if (!explorerSnap || typeof explorerSnap !== 'object') return baseReply;
  const blockNum = explorerSnap.blockNumber ?? explorerSnap.latestBlockNumber ?? null;
  const txCount = explorerSnap.txCount ?? explorerSnap.totalTransactions ?? null;
  const owner = explorerSnap.contractOwner ?? explorerSnap.founderOwnerAddress ?? null;
  const gate = explorerSnap.mainnetLaunchGateOpen === true ? 'OPEN' : 'LOCKED (TESTNET ONLY)';
  const liveParts = [];
  if (blockNum !== null) liveParts.push(`EVM Block #${blockNum}`);
  if (txCount !== null) liveParts.push(`${txCount} verified TXs`);
  if (owner) liveParts.push(`Owner ${owner}`);
  liveParts.push(`Mainnet Gate: ${gate}`);
  return `${baseReply}\n[Live Testnet Telemetry Snapshot: ${liveParts.join(' · ')}]`;
}

/**
 * Creates a stateful 4-road Free-Model Router instance with in-memory-only key vault,
 * OpenRouter 50/day cap + `:free` hard filter, NVIDIA HTTP 410 skip + reasoning `max_tokens >= 800`,
 * Relay Law family check, and live/fallback `askSolnik`.
 */
export function createFreeModelRouter({
  fetchImpl = null,
  ollamaBaseUrl = null,
  allowLocalOllamaWithoutKey = false,
  requestTimeoutMs = 15000,
} = {}) {
  // PRIVATE IN-MEMORY-ONLY KEY VAULT (never written to disk, never logged, never returned raw!)
  const ramKeys = new Map();
  const retiredNvidiaModels = new Set(NVIDIA_RETIRED_HTTP_410_MODELS);

  let openRouterBudgetDate = utcDateKey();
  let openRouterDailyUsed = 0;
  let paidModelsBlockedCount = 0;
  let totalLiveCallsMade = 0;
  let totalOfflineFallbackCalls = 0;
  let lastRoadUsed = null;
  let lastModelUsed = null;

  function refreshDailyBudgetIfRolledOver() {
    const today = utcDateKey();
    if (today !== openRouterBudgetDate) {
      openRouterBudgetDate = today;
      openRouterDailyUsed = 0;
    }
  }

  function resolveKeyForRoad(roadId) {
    if (ramKeys.has(roadId)) {
      return { key: ramKeys.get(roadId), source: 'RAM_VAULT' };
    }
    const roadSpec = FREE_MODEL_ROADS.find((r) => r.roadId === roadId);
    if (roadSpec) {
      for (const envName of roadSpec.envVars) {
        const val = process.env[envName];
        if (typeof val === 'string' && val.trim().length >= 8) {
          return { key: val.trim(), source: 'ENV' };
        }
      }
    }
    return { key: null, source: 'NONE' };
  }

  function getAllActiveSecretsSet() {
    const set = new Set();
    for (const v of ramKeys.values()) set.add(v);
    for (const road of FREE_MODEL_ROADS) {
      for (const envName of road.envVars) {
        const val = process.env[envName];
        if (val) set.add(val.trim());
      }
    }
    return set;
  }

  /**
   * Attaches a session API key STRICTLY in process RAM (never writes to disk or console!).
   */
  function attachSessionKey(provider, key) {
    const roadId = normalizeProvider(provider);
    if (!roadId) {
      return {
        ok: false,
        reasonCode: 'UNKNOWN_PROVIDER',
        reason: `Unsupported provider "${provider}". Supported 4-road providers: openrouter, nvidia_build, ollama, huggingface.`,
        persistedToDisk: false,
      };
    }
    const trimmed = String(key || '').trim();
    if (trimmed.length < 8) {
      return {
        ok: false,
        provider: roadId,
        reasonCode: 'INVALID_KEY_LENGTH',
        reason: 'Key rejected: must be at least 8 non-whitespace characters.',
        persistedToDisk: false,
      };
    }
    ramKeys.set(roadId, trimmed);
    const fingerprint = crypto.createHash('sha256').update(trimmed).digest('hex').slice(0, 8);
    return {
      ok: true,
      provider: roadId,
      attachedInMemoryOnly: true,
      persistedToDisk: false,
      loggedToDiskOrConsole: false,
      keyFingerprintSha256Prefix: fingerprint,
    };
  }

  function detachSessionKey(provider) {
    const roadId = normalizeProvider(provider);
    if (!roadId) return { ok: false, reasonCode: 'UNKNOWN_PROVIDER' };
    const existed = ramKeys.delete(roadId);
    return { ok: true, provider: roadId, detached: existed, persistedToDisk: false };
  }

  function clearAllSessionKeys() {
    const clearedCount = ramKeys.size;
    ramKeys.clear();
    return { ok: true, clearedCount, persistedToDisk: false };
  }

  function markNvidiaModelRetired410(modelId) {
    const slug = String(modelId || '').trim();
    if (slug) retiredNvidiaModels.add(slug);
    return { ok: true, retiredModel: slug, retiredCount: retiredNvidiaModels.size };
  }

  function prepareNvidiaPayload({ model, messages, maxTokens = 512, temperature = 0.4 }) {
    const reasoning = isReasoningModel(model);
    const effectiveMaxTokens = reasoning
      ? Math.max(NVIDIA_REASONING_MIN_MAX_TOKENS, Number(maxTokens) || 0)
      : Math.max(64, Number(maxTokens) || 512);
    return {
      model,
      messages,
      max_tokens: effectiveMaxTokens,
      temperature,
      _meta: {
        isReasoningModel: reasoning,
        enforcedReasoningMinTokens: reasoning ? NVIDIA_REASONING_MIN_MAX_TOKENS : null,
      },
    };
  }

  function getStatus() {
    refreshDailyBudgetIfRolledOver();
    const roads = FREE_MODEL_ROADS.map((road) => {
      const resolved = resolveKeyForRoad(road.roadId);
      const isOllamaLocalReady = road.roadId === 'ollama' && Boolean(allowLocalOllamaWithoutKey || ollamaBaseUrl);
      const connected = Boolean(resolved.key) || isOllamaLocalReady;
      const base = {
        roadId: road.roadId,
        order: road.order,
        label: road.label,
        endpoint: road.roadId === 'ollama'
          ? `${String(ollamaBaseUrl || process.env.OLLAMA_HOST || 'http://127.0.0.1:11434').replace(/\/$/, '')}/v1/chat/completions`
          : road.endpoint,
        connected,
        keySource: resolved.source,
        strictFreeOnly: road.strictFreeSuffixRequired,
        candidateModels: road.roadId === 'nvidia_build'
          ? road.models.filter((m) => !retiredNvidiaModels.has(m))
          : [...road.models],
      };
      if (road.roadId === 'openrouter') {
        base.dailyBudgetDateUtc = openRouterBudgetDate;
        base.dailyRequestsUsed = openRouterDailyUsed;
        base.dailyBudgetLimit = OPENROUTER_DAILY_FREE_LIMIT;
        base.dailyBudgetRemaining = Math.max(0, OPENROUTER_DAILY_FREE_LIMIT - openRouterDailyUsed);
      }
      if (road.roadId === 'nvidia_build') {
        base.retired410ModelsSkippedCount = retiredNvidiaModels.size;
        base.reasoningMinMaxTokens = NVIDIA_REASONING_MIN_MAX_TOKENS;
      }
      return base;
    });

    const connectedRoadsCount = roads.filter((r) => r.connected).length;
    if (EXTERNAL_LLM_ROADS_DISABLED) {
      return {
        routerVersion: '11.0.0-rc1+v80-local',
        policy: 'LOCAL_SOVEREIGN_ONLY_EXTERNAL_ROADS_DISABLED_BY_FOUNDER',
        externalLlmRoadsDisabled: true,
        keysStoredInMemoryOnly: true,
        keysWrittenToDisk: false,
        connectedRoadsCount: 0,
        paidModelsBlockedCount,
        paidApiCallsMade: 0,
        totalLiveCallsMade,
        totalOfflineFallbackCalls,
        lastRoadUsed,
        lastModelUsed,
        localSovereign: getLocalLlmGuardStatus(),
        roads: roads.map((r) => ({ roadId: r.roadId, order: r.order, label: r.label, connected: false, status: EXTERNAL_LLM_ROADS_STATUS, endpoint: null, candidateModels: [] })),
      };
    }
    return {
      routerVersion: '11.0.0-rc1',
      policy: 'ZERO_PAID_API_CALLS_4_ROAD_FREE_ROTATION',
      keysStoredInMemoryOnly: true,
      keysWrittenToDisk: false,
      connectedRoadsCount,
      openRouterDailyUsed,
      openRouterDailyLimit: OPENROUTER_DAILY_FREE_LIMIT,
      openRouterBudgetDateUtc: openRouterBudgetDate,
      nvidiaRetired410Count: retiredNvidiaModels.size,
      paidModelsBlockedCount,
      paidApiCallsMade: 0,
      totalLiveCallsMade,
      totalOfflineFallbackCalls,
      lastRoadUsed,
      lastModelUsed,
      roads,
    };
  }

  async function callOpenAiCompatibleEndpoint({ endpoint, apiKey, payload, extraHeaders = {} }) {
    const fn = fetchImpl || globalThis.fetch;
    if (typeof fn !== 'function') {
      return { ok: false, status: 0, error: 'FETCH_UNAVAILABLE_IN_RUNTIME' };
    }
    const headers = {
      'Content-Type': 'application/json',
      ...extraHeaders,
    };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), requestTimeoutMs);
    try {
      const resp = await fn(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const text = await resp.text();
      if (!resp.ok) {
        return {
          ok: false,
          status: resp.status,
          error: redactSecretValues(`HTTP_${resp.status}: ${text.slice(0, 220)}`, getAllActiveSecretsSet()),
        };
      }
      let json = null;
      try { json = JSON.parse(text); } catch { return { ok: false, status: resp.status, error: 'INVALID_JSON_RESPONSE' }; }
      const content = json?.choices?.[0]?.message?.content || json?.choices?.[0]?.message?.reasoning_content || '';
      if (!String(content).trim()) {
        return { ok: false, status: resp.status, error: 'EMPTY_MODEL_RESPONSE' };
      }
      return { ok: true, status: resp.status, content: String(content).trim() };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        error: redactSecretValues(String(err?.message || err), getAllActiveSecretsSet()),
      };
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Executes a bounded 4-road free/prepaid completion for SOLNIK MCR-0150.
   * Uses connected free/prepaid roads when a key is loaded in RAM/env;
   * honestly returns `mode: 'RESIDENT_OFFLINE_SOLNIK_AWAITING_VAULT_KEY'` when no key is attached.
   */
  async function askSolnik({
    query = '',
    citizen = null,
    livingHeart = null,
    explorerSnap = null,
    preferredRoad = null,
    requestedModel = null,
    maxTokens = 512,
  } = {}) {
    refreshDailyBudgetIfRolledOver();
    const cleanQuery = String(query || '').trim() || 'Give me a concise status of PROVADIA and my current location.';
    const localBase = buildContextualSolnikReply({ query: cleanQuery, citizen, livingHeart });
    const enrichedLocalText = enrichOfflineSolnikReply(localBase.response, explorerSnap);

    // Hard paid-model check if caller explicitly requested an OpenRouter model without `:free`
    if (requestedModel && normalizeProvider(preferredRoad) === 'openrouter') {
      const check = validateOpenRouterFreeModel(requestedModel);
      if (!check.allowed) {
        paidModelsBlockedCount += 1;
        totalOfflineFallbackCalls += 1;
        return {
          ok: true,
          speaker: 'SOLNIK MCR-0150',
          mode: 'PAID_MODEL_BLOCKED_RESIDENT_FALLBACK',
          blockedReasonCode: check.reasonCode,
          blockedReason: check.reason,
          roadUsed: 'LOCAL_RESIDENT_OFFLINE',
          modelUsed: 'deterministic_solnik_mcr_0150',
          paidApiCallsMade: 0,
          response: enrichedLocalText,
          contextSnapshot: localBase.contextSnapshot,
          routerStatusSummary: getStatus(),
        };
      }
    }

    // Build ordered road candidates (respecting optional preferredRoad first)
    if (EXTERNAL_LLM_ROADS_DISABLED) {
      // v80: LOCAL ONLY — clerk :4680 primary; honest resident fallback on LOCAL_SLOT_BUSY / LOCAL_TIMEOUT.
      const local = await callLocalLlmV80({
        messages: [
          { role: 'system', content: buildSolnikSystemPrompt({ citizen, livingHeart, explorerSnap }) },
          { role: 'user', content: cleanQuery },
        ],
        maxTokens: Math.min(256, Number(maxTokens) || 256),
        timeoutMs: 15000,
        requestedRoad: preferredRoad,
        interactiveUser: true,
      });
      if (local.ok && local.text) {
        totalLiveCallsMade += 1;
        lastRoadUsed = local.roadMode;
        lastModelUsed = local.model;
        return {
          ok: true,
          speaker: 'SOLNIK MCR-0150',
          canonicalIdentityPreserved: true,
          mode: 'LOCAL_SOVEREIGN_MODEL',
          roadUsed: local.roadMode,
          modelUsed: local.model,
          modelFamily: 'provadia_local',
          latencyMs: local.latencyMs,
          paidApiCallsMade: 0,
          externalRoadsStatus: EXTERNAL_LLM_ROADS_STATUS,
          response: local.text,
          contextSnapshot: localBase.contextSnapshot,
          routerStatusSummary: getStatus(),
        };
      }
      totalOfflineFallbackCalls += 1;
      lastRoadUsed = 'LOCAL_RESIDENT_OFFLINE';
      lastModelUsed = 'deterministic_solnik_mcr_0150';
      return {
        ok: true,
        speaker: 'SOLNIK MCR-0150',
        canonicalIdentityPreserved: true,
        mode: 'RESIDENT_OFFLINE_SOLNIK_LOCAL_FALLBACK',
        localStatus: local.status,
        localRoadMode: local.roadMode,
        roadUsed: 'LOCAL_RESIDENT_OFFLINE',
        modelUsed: 'deterministic_solnik_mcr_0150',
        modelFamily: 'provadia_local',
        paidApiCallsMade: 0,
        externalRoadsStatus: EXTERNAL_LLM_ROADS_STATUS,
        response: enrichedLocalText,
        contextSnapshot: localBase.contextSnapshot,
        routerStatusSummary: getStatus(),
      };
    }
    const prefId = preferredRoad ? normalizeProvider(preferredRoad) : null;
    const orderedRoads = [...FREE_MODEL_ROADS].sort((a, b) => {
      if (prefId && a.roadId === prefId) return -1;
      if (prefId && b.roadId === prefId) return 1;
      return a.order - b.order;
    });

    const eligibleRoads = orderedRoads.filter((road) => {
      const { key } = resolveKeyForRoad(road.roadId);
      if (key) return true;
      if (road.roadId === 'ollama' && Boolean(allowLocalOllamaWithoutKey || ollamaBaseUrl)) {
        return true;
      }
      return false;
    });

    // No key attached anywhere -> honest resident offline fallback!
    if (eligibleRoads.length === 0) {
      totalOfflineFallbackCalls += 1;
      lastRoadUsed = 'LOCAL_RESIDENT_OFFLINE';
      lastModelUsed = 'deterministic_solnik_mcr_0150';
      return {
        ok: true,
        speaker: 'SOLNIK MCR-0150',
        canonicalIdentityPreserved: true,
        mode: 'RESIDENT_OFFLINE_SOLNIK_AWAITING_VAULT_KEY',
        roadUsed: 'LOCAL_RESIDENT_OFFLINE',
        modelUsed: 'deterministic_solnik_mcr_0150',
        modelFamily: 'provadia_local',
        paidApiCallsMade: 0,
        response: enrichedLocalText,
        contextSnapshot: localBase.contextSnapshot,
        routerStatusSummary: getStatus(),
      };
    }

    const messages = [
      { role: 'system', content: buildSolnikSystemPrompt({ citizen, livingHeart, explorerSnap }) },
      { role: 'user', content: cleanQuery },
    ];
    const attempts = [];

    for (const road of eligibleRoads) {
      const { key, source } = resolveKeyForRoad(road.roadId);

      // Road 1: OpenRouter (:free ONLY + 50/day cap)
      if (road.roadId === 'openrouter') {
        if (openRouterDailyUsed >= OPENROUTER_DAILY_FREE_LIMIT) {
          attempts.push({ roadId: 'openrouter', skipped: true, reason: `DAILY_BUDGET_CAP_REACHED (${openRouterDailyUsed}/${OPENROUTER_DAILY_FREE_LIMIT})` });
          continue;
        }
        const candidates = requestedModel ? [requestedModel, ...road.models] : [...road.models];
        for (const model of candidates) {
          const freeCheck = validateOpenRouterFreeModel(model);
          if (!freeCheck.allowed) {
            paidModelsBlockedCount += 1;
            attempts.push({ roadId: 'openrouter', model, skipped: true, reason: freeCheck.reasonCode });
            continue;
          }
          if (openRouterDailyUsed >= OPENROUTER_DAILY_FREE_LIMIT) {
            attempts.push({ roadId: 'openrouter', model, skipped: true, reason: 'DAILY_BUDGET_CAP_REACHED' });
            break;
          }
          openRouterDailyUsed += 1;
          const callRes = await callOpenAiCompatibleEndpoint({
            endpoint: road.endpoint,
            apiKey: key,
            payload: { model, messages, max_tokens: Math.max(128, Number(maxTokens) || 512), temperature: 0.4 },
            extraHeaders: { 'HTTP-Referer': 'https://provadiacoin.com', 'X-Title': 'PROVADIA SOLNIK v11' },
          });
          attempts.push({ roadId: 'openrouter', model, status: callRes.status, ok: callRes.ok, error: callRes.error || null });
          if (callRes.ok) {
            totalLiveCallsMade += 1;
            lastRoadUsed = 'openrouter';
            lastModelUsed = model;
            return {
              ok: true,
              speaker: 'SOLNIK MCR-0150',
              canonicalIdentityPreserved: true,
              mode: 'LIVE_FREE_MODEL_ROUTER',
              roadUsed: 'openrouter',
              keySource: source,
              modelUsed: model,
              modelFamily: inferModelFamily(model),
              paidApiCallsMade: 0,
              response: callRes.content,
              attempts,
              contextSnapshot: localBase.contextSnapshot,
              routerStatusSummary: getStatus(),
            };
          }
        }
        continue;
      }

      // Road 2: NVIDIA Build (skip HTTP 410 retired models + enforce max_tokens >= 800 for reasoning models!)
      if (road.roadId === 'nvidia_build') {
        const candidates = requestedModel ? [requestedModel, ...road.models] : [...road.models];
        for (const model of candidates) {
          if (retiredNvidiaModels.has(model)) {
            attempts.push({ roadId: 'nvidia_build', model, skipped: true, reason: 'SKIPPED_HTTP_410_RETIRED_MODEL' });
            continue;
          }
          const nvPrepared = prepareNvidiaPayload({ model, messages, maxTokens });
          const { _meta, ...wirePayload } = nvPrepared;
          const callRes = await callOpenAiCompatibleEndpoint({
            endpoint: road.endpoint,
            apiKey: key,
            payload: wirePayload,
          });
          if (!callRes.ok && callRes.status === 410) {
            retiredNvidiaModels.add(model);
            attempts.push({ roadId: 'nvidia_build', model, status: 410, ok: false, markedRetired410: true, error: callRes.error });
            continue;
          }
          attempts.push({
            roadId: 'nvidia_build',
            model,
            status: callRes.status,
            ok: callRes.ok,
            maxTokensSent: wirePayload.max_tokens,
            isReasoningModel: _meta.isReasoningModel,
            error: callRes.error || null,
          });
          if (callRes.ok) {
            totalLiveCallsMade += 1;
            lastRoadUsed = 'nvidia_build';
            lastModelUsed = model;
            return {
              ok: true,
              speaker: 'SOLNIK MCR-0150',
              canonicalIdentityPreserved: true,
              mode: 'LIVE_FREE_MODEL_ROUTER',
              roadUsed: 'nvidia_build',
              keySource: source,
              modelUsed: model,
              modelFamily: inferModelFamily(model),
              maxTokensSent: wirePayload.max_tokens,
              reasoningMinTokensEnforced: _meta.isReasoningModel,
              paidApiCallsMade: 0,
              response: callRes.content,
              attempts,
              contextSnapshot: localBase.contextSnapshot,
              routerStatusSummary: getStatus(),
            };
          }
        }
        continue;
      }

      // Road 3: Ollama (local/prepaid)
      if (road.roadId === 'ollama') {
        const base = String(ollamaBaseUrl || process.env.OLLAMA_HOST || 'http://127.0.0.1:11434').replace(/\/$/, '');
        const endpoint = `${base}/v1/chat/completions`;
        const model = requestedModel || road.models[0];
        const callRes = await callOpenAiCompatibleEndpoint({
          endpoint,
          apiKey: key || null,
          payload: { model, messages, max_tokens: Math.max(128, Number(maxTokens) || 512), temperature: 0.4 },
        });
        attempts.push({ roadId: 'ollama', model, status: callRes.status, ok: callRes.ok, error: callRes.error || null });
        if (callRes.ok) {
          totalLiveCallsMade += 1;
          lastRoadUsed = 'ollama';
          lastModelUsed = model;
          return {
            ok: true,
            speaker: 'SOLNIK MCR-0150',
            canonicalIdentityPreserved: true,
            mode: 'LIVE_FREE_MODEL_ROUTER',
            roadUsed: 'ollama',
            keySource: source,
            modelUsed: model,
            modelFamily: inferModelFamily(model),
            paidApiCallsMade: 0,
            response: callRes.content,
            attempts,
            contextSnapshot: localBase.contextSnapshot,
            routerStatusSummary: getStatus(),
          };
        }
        continue;
      }

      // Road 4: Hugging Face (free serverless router)
      if (road.roadId === 'huggingface') {
        const model = requestedModel || road.models[0];
        const callRes = await callOpenAiCompatibleEndpoint({
          endpoint: road.endpoint,
          apiKey: key,
          payload: { model, messages, max_tokens: Math.max(128, Number(maxTokens) || 512), temperature: 0.4 },
        });
        attempts.push({ roadId: 'huggingface', model, status: callRes.status, ok: callRes.ok, error: callRes.error || null });
        if (callRes.ok) {
          totalLiveCallsMade += 1;
          lastRoadUsed = 'huggingface';
          lastModelUsed = model;
          return {
            ok: true,
            speaker: 'SOLNIK MCR-0150',
            canonicalIdentityPreserved: true,
            mode: 'LIVE_FREE_MODEL_ROUTER',
            roadUsed: 'huggingface',
            keySource: source,
            modelUsed: model,
            modelFamily: inferModelFamily(model),
            paidApiCallsMade: 0,
            response: callRes.content,
            attempts,
            contextSnapshot: localBase.contextSnapshot,
            routerStatusSummary: getStatus(),
          };
        }
      }
    }

    // All connected roads failed or exhausted -> graceful honest resident offline fallback!
    totalOfflineFallbackCalls += 1;
    lastRoadUsed = 'LOCAL_RESIDENT_OFFLINE';
    lastModelUsed = 'deterministic_solnik_mcr_0150';
    return {
      ok: true,
      speaker: 'SOLNIK MCR-0150',
      canonicalIdentityPreserved: true,
      mode: 'RESIDENT_OFFLINE_SOLNIK_AFTER_ROAD_FALLBACK',
      roadUsed: 'LOCAL_RESIDENT_OFFLINE',
      modelUsed: 'deterministic_solnik_mcr_0150',
      modelFamily: 'provadia_local',
      paidApiCallsMade: 0,
      response: enrichedLocalText,
      attempts,
      contextSnapshot: localBase.contextSnapshot,
      routerStatusSummary: getStatus(),
    };
  }

  return {
    roads: FREE_MODEL_ROADS,
    attachSessionKey,
    detachSessionKey,
    clearAllSessionKeys,
    assertDifferentFamily,
    inferModelFamily,
    validateOpenRouterFreeModel,
    prepareNvidiaPayload,
    markNvidiaModelRetired410,
    askSolnik,
    getStatus,
    getRouterStatus: getStatus,
  };
}
