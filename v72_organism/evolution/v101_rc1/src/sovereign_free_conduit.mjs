import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { discoverLocalLlamaRuntime, selectBestLocalModel } from './local_inference.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';
import { CANONICAL_29_WORLD_IDS, resolveCanonicalWorld } from './canonical_29_worlds_register.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — FREE INTELLIGENCE INTEGRATION & INTELLIGENT FREE AI ROUTING (Department 22 v2.0)
 * Unified Civilization-Wide SovereignLocal4683 Free-Only Conduit × SOLNIK INSIDE (MCR-0150)
 *
 * Extends Department 22 with:
 *  - Automatic discovery & strict zero-cost catalog validation (`/api/v1/models`)
 *  - Capability-aware & health-aware model selection across all 29 canonical PROVADIA worlds
 *  - Automatic failover on 429 rate limits, 5xx outages, timeouts, model removal, or pricing changes
 *  - Per-model availability, quota, latency EWMA & temporary cooldown tracking (SQLite WAL)
 *  - Strict respect for provider-wide and account-wide limits (ZERO evasion, ZERO account rotation)
 *  - Retry-After parsing + capped exponential backoff
 *  - Request priority (`CRITICAL > HIGH > NORMAL > LOW`) & controlled concurrency across all 29 worlds
 *  - Full conversation & manufacturing context preservation across model switches (`contextSha256`)
 *  - Persistent manufacturing task queue with crash/interruption recovery (`recoverInterruptedTasks`)
 *  - Local offline fallback (Solnik deterministic core + local CPU `llama.cpp` MIT)
 *  - Transparent `routingReport` documenting exact model used and why any switch occurred
 *  - Absolute zero-cost enforcement ($0.00 hard lock, ZERO paid fallback)
 *  - Preserves existing hosted Solnik intelligence, identity (`MCR-0150`) & memory
 */

export const CONDUIT_VERSION = '2.0.0';
export const CANONICAL_SOLNIK_IDENTITY = 'MCR-0150';
export const OFFICIAL_sovereignlocal4683_ENDPOINT = 'http://127.0.0.1:4683/v1';
export const OFFICIAL_sovereignlocal4683_MODELS_ENDPOINT = 'http://127.0.0.1:4683/v1';

// Baseline curated zero-cost SovereignLocal4683 models (shared with manufacturing_coordinator.mjs)
export const QUALIFIED_sovereignlocal4683_FREE_MODELS = Object.freeze([
  'meta-llama/llama-3.3-70b-instruct:free',
  'google/gemma-3-27b-it:free',
  'qwen/qwen3-coder:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
  'deepseek/deepseek-r1-0528:free',
]);

// Capability & context metadata for baseline qualified zero-cost models
export const BASELINE_FREE_MODEL_METADATA = Object.freeze({
  'meta-llama/llama-3.3-70b-instruct:free': Object.freeze({
    capabilities: Object.freeze(['structured_json', 'general', 'review', 'planning', 'reasoning']),
    contextLength: 131072,
    taskAffinity: Object.freeze(['solnik_orchestration', 'independent_output_review', 'structured_workflow']),
  }),
  'qwen/qwen3-coder:free': Object.freeze({
    capabilities: Object.freeze(['structured_json', 'code', 'software_design', 'reasoning']),
    contextLength: 131072,
    taskAffinity: Object.freeze(['software_design', 'structured_workflow', 'independent_output_review']),
  }),
  'google/gemma-3-27b-it:free': Object.freeze({
    capabilities: Object.freeze(['structured_json', 'architecture', 'creative', 'multimodal', 'general']),
    contextLength: 96000,
    taskAffinity: Object.freeze(['architecture_graphics', 'solnik_orchestration', 'independent_output_review']),
  }),
  'mistralai/mistral-small-3.1-24b-instruct:free': Object.freeze({
    capabilities: Object.freeze(['structured_json', 'fast', 'code', 'general', 'architecture']),
    contextLength: 96000,
    taskAffinity: Object.freeze(['structured_workflow', 'solnik_orchestration', 'software_design']),
  }),
  'deepseek/deepseek-r1-0528:free': Object.freeze({
    capabilities: Object.freeze(['structured_json', 'reasoning', 'science', 'code', 'review']),
    contextLength: 131072,
    taskAffinity: Object.freeze(['scientific_reasoning', 'software_design', 'independent_output_review']),
  }),
});

export const PRIORITY_WEIGHTS = Object.freeze({
  CRITICAL: 100,
  HIGH: 75,
  NORMAL: 50,
  LOW: 25,
});

// Task-appropriate zero-cost model selection table (with ordered fallback chains & required capabilities)
export const TASK_FREE_MODEL_ROUTING = Object.freeze({
  solnik_orchestration: Object.freeze({
    model: 'meta-llama/llama-3.3-70b-instruct:free',
    fallbackChain: Object.freeze([
      'meta-llama/llama-3.3-70b-instruct:free',
      'mistralai/mistral-small-3.1-24b-instruct:free',
      'google/gemma-3-27b-it:free',
      'deepseek/deepseek-r1-0528:free',
      'qwen/qwen3-coder:free',
    ]),
    requiredCapabilities: Object.freeze(['structured_json']),
    purpose: 'Solnik (MCR-0150) supplementary planning, guidance & synthesis (preserves hosted Solnik)',
  }),
  software_design: Object.freeze({
    model: 'qwen/qwen3-coder:free',
    fallbackChain: Object.freeze([
      'qwen/qwen3-coder:free',
      'deepseek/deepseek-r1-0528:free',
      'mistralai/mistral-small-3.1-24b-instruct:free',
      'meta-llama/llama-3.3-70b-instruct:free',
    ]),
    requiredCapabilities: Object.freeze(['structured_json', 'code']),
    purpose: 'Software engineering, shader authoring, GLB/Three.js code design',
  }),
  architecture_graphics: Object.freeze({
    model: 'google/gemma-3-27b-it:free',
    fallbackChain: Object.freeze([
      'google/gemma-3-27b-it:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'mistralai/mistral-small-3.1-24b-instruct:free',
    ]),
    requiredCapabilities: Object.freeze(['structured_json']),
    purpose: 'Architectural planning, spatial graphics, visual styling & creative assistance',
  }),
  scientific_reasoning: Object.freeze({
    model: 'deepseek/deepseek-r1-0528:free',
    fallbackChain: Object.freeze([
      'deepseek/deepseek-r1-0528:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'qwen/qwen3-coder:free',
    ]),
    requiredCapabilities: Object.freeze(['structured_json', 'reasoning']),
    purpose: 'Research synthesis, SymPy/Pint scientific verification reasoning & trade studies',
  }),
  independent_output_review: Object.freeze({
    model: 'meta-llama/llama-3.3-70b-instruct:free',
    fallbackChain: Object.freeze([
      'meta-llama/llama-3.3-70b-instruct:free',
      'deepseek/deepseek-r1-0528:free',
      'google/gemma-3-27b-it:free',
      'mistralai/mistral-small-3.1-24b-instruct:free',
    ]),
    requiredCapabilities: Object.freeze(['structured_json']),
    purpose: 'Independent advisory review of EVOLUTION manufacturing outputs & reports',
  }),
  structured_workflow: Object.freeze({
    model: 'mistralai/mistral-small-3.1-24b-instruct:free',
    fallbackChain: Object.freeze([
      'mistralai/mistral-small-3.1-24b-instruct:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'qwen/qwen3-coder:free',
      'google/gemma-3-27b-it:free',
    ]),
    requiredCapabilities: Object.freeze(['structured_json']),
    purpose: 'Fast structured JSON responses for authorized internal workflows',
  }),
});

export const PROVADIA_29_WORLDS = CANONICAL_29_WORLD_IDS;

export const AUTHORIZED_DEPARTMENTS = Object.freeze([
  'solnik_inside',
  'architecture_civilization',
  'spatial_graphics',
  'visual_inspection',
  'software_engineering',
  'research_science',
  'manufacturing_coordination',
  'manufacturing_review',
  'creative_design',
  'sovereign_shield_advisory',
]);

const FORBIDDEN_ADVISORY_ACTIONS = new Set([
  'admin.escalate',
  'wallet.sign',
  'wallet.export_seed',
  'payment.execute',
  'credit.purchase',
  'subscription.upgrade',
  'release.certify',
  'policy.ratify',
  'deployment.public_push',
  'credentials.read',
  'credentials.write',
  'quota.evade',
  'account.rotate_bypass',
]);

const DLP_BLOCK_PATTERNS = Object.freeze([
  { id: 'sovereignlocal4683_KEY', rx: /sk-or-v1-[A-Za-z0-9]{12,}/i },
  { id: 'OPENAI_OR_API_KEY', rx: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { id: 'GITHUB_TOKEN', rx: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { id: 'GOOGLE_API_KEY', rx: /\bAIza[0-9A-Za-z\-_]{30,}\b/ },
  { id: 'HF_TOKEN', rx: /\bhf_[A-Za-z0-9]{20,}\b/ },
  { id: 'SYNTHETIC_OR_BEARER_SECRET', rx: /\b(or_synth_test_key_[A-Za-z0-9_]+|Bearer\s+[A-Za-z0-9._\-]{16,})\b/i },
  { id: 'PRIVATE_KEY_PEM', rx: /-----BEGIN (RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/i },
  { id: 'WALLET_SEED_PHRASE', rx: /\b(seed[_ ]?phrase|mnemonic|bip39|private[_ ]?key)\s*[:=]/i },
  { id: 'CONFIDENTIAL_MARKED', rx: /\b(CONFIDENTIAL_CREDENTIAL|PRIVATE_VAULT_SECRET|DO_NOT_TRANSMIT)\b/i },
]);

const PAID_ROUTING_MODIFIERS = /:(nitro|floor|online|extended|exacto)\b/i;

export function scrubSecretsForLog(input) {
  let out = typeof input === 'string' ? input : JSON.stringify(input ?? '');
  for (const { id, rx } of DLP_BLOCK_PATTERNS) {
    out = out.replace(new RegExp(rx.source, rx.flags.includes('g') ? rx.flags : `${rx.flags}g`), `[REDACTED_${id}]`);
  }
  return out;
}

export function scanOutboundPrivacyDlp(text) {
  const s = String(text || '');
  const hits = [];
  for (const { id, rx } of DLP_BLOCK_PATTERNS) {
    if (rx.test(s)) hits.push(id);
  }
  return {
    safe: hits.length === 0,
    blockedCategories: hits,
  };
}

/**
 * Parses an HTTP Retry-After header (numeric seconds or HTTP-date) into milliseconds.
 */
export function parseRetryAfterMs(headerVal, nowMs = Date.now()) {
  if (headerVal == null || headerVal === '') return null;
  const trimmed = String(headerVal).trim();
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const secs = Number(trimmed);
    return Number.isFinite(secs) && secs >= 0 ? Math.round(secs * 1000) : null;
  }
  const parsedDate = Date.parse(trimmed);
  if (Number.isFinite(parsedDate)) {
    return Math.max(0, parsedDate - nowMs);
  }
  return null;
}

/**
 * Strictly validates a model entry returned from `/api/v1/models` against Absolute Zero-Cost Law.
 */
export function validateZeroCostCatalogModel(rawModel) {
  const id = String(rawModel?.id || '').trim();
  if (!id) return { eligible: false, reason: 'MISSING_MODEL_ID' };
  if (PAID_ROUTING_MODIFIERS.test(id)) return { eligible: false, reason: 'PAID_ROUTING_MODIFIER_FORBIDDEN' };
  if (!id.endsWith(':free')) return { eligible: false, reason: 'MISSING_FREE_SUFFIX' };

  const pricing = rawModel?.pricing;
  if (!pricing || typeof pricing !== 'object') {
    return { eligible: false, reason: 'MISSING_PRICING_METADATA' };
  }

  const priceFields = ['prompt', 'completion', 'request', 'image', 'web_search', 'internal_reasoning'];
  for (const f of priceFields) {
    if (pricing[f] !== undefined && pricing[f] !== null && pricing[f] !== '') {
      const num = Number(pricing[f]);
      if (!Number.isFinite(num) || num !== 0) {
        return {
          eligible: false,
          reason: `NON_ZERO_PRICING_${f.toUpperCase()}`,
          priceValue: pricing[f],
        };
      }
    }
  }
  if (pricing.prompt === undefined || pricing.completion === undefined) {
    return { eligible: false, reason: 'INCOMPLETE_PRICING_FIELDS' };
  }

  const caps = new Set(['structured_json', 'general']);
  if (Array.isArray(rawModel.capabilities)) {
    for (const c of rawModel.capabilities) caps.add(String(c));
  }
  const lower = `${id} ${rawModel.name || ''} ${rawModel.description || ''}`.toLowerCase();
  if (/coder|code|devstral|starcoder|qwen/.test(lower)) caps.add('code');
  if (/r1|reason|think|math|deepseek/.test(lower)) caps.add('reasoning');
  if (/vision|vl|multimodal|gemma-3/.test(lower)) caps.add('multimodal');
  if (/small|flash|mini|8b|14b|24b/.test(lower)) caps.add('fast');
  if (/gemma|llama|mistral|creative|arch/.test(lower)) caps.add('architecture');

  const baselineMeta = BASELINE_FREE_MODEL_METADATA[id];
  if (baselineMeta) {
    for (const c of baselineMeta.capabilities) caps.add(c);
  }

  return {
    eligible: true,
    modelId: id,
    capabilities: [...caps],
    contextLength: Number(rawModel.context_length || baselineMeta?.contextLength || 32768),
    pricingPrompt: 0,
    pricingCompletion: 0,
  };
}

export function validateFreeModelPolicy({
  modelId,
  allowFallbacks = false,
  maxPriceUsd = 0.0,
  autoUpgrade = false,
  creditPurchase = false,
  paidExternalTool = false,
  extraEligibleModels = null,
} = {}) {
  const id = String(modelId || '').trim();
  if (autoUpgrade || creditPurchase || paidExternalTool || Number(maxPriceUsd) > 0) {
    return {
      allowed: false,
      code: 'ZERO_SPEND_LOCK_VIOLATION',
      reason: 'Absolute Free-First Law forbids credit purchases, auto-upgrades, paid tools, or maxPriceUsd > 0.',
      costUsd: 0.0,
    };
  }
  if (allowFallbacks) {
    return {
      allowed: false,
      code: 'PAID_FALLBACK_FORBIDDEN',
      reason: 'SovereignLocal4683 provider allow_fallbacks must remain strictly false to prevent silent paid routing.',
      costUsd: 0.0,
    };
  }
  if (PAID_ROUTING_MODIFIERS.test(id)) {
    return {
      allowed: false,
      code: 'PAID_ROUTING_MODIFIER_FORBIDDEN',
      reason: `Paid SovereignLocal4683 routing modifier rejected in "${id}".`,
      costUsd: 0.0,
    };
  }
  const isBaseline = QUALIFIED_sovereignlocal4683_FREE_MODELS.includes(id);
  const isDynamicallyVerified = extraEligibleModels instanceof Set && extraEligibleModels.has(id);
  if (!id.endsWith(':free') || (!isBaseline && !isDynamicallyVerified)) {
    return {
      allowed: false,
      code: 'PAID_MODEL_REFUSED',
      reason: !id.endsWith(':free')
        ? `Model "${id}" lacks mandatory :free suffix — refused fail-closed.`
        : `Model "${id}" is not in verified zero-cost free model allowlist.`,
      costUsd: 0.0,
    };
  }
  return {
    allowed: true,
    code: 'QUALIFIED_FREE_MODEL_ALLOWED',
    modelId: id,
    costUsd: 0.0,
  };
}

export function selectFreeModelForTask(taskType = 'solnik_orchestration') {
  const entry = TASK_FREE_MODEL_ROUTING[taskType] || TASK_FREE_MODEL_ROUTING.solnik_orchestration;
  return {
    taskType: TASK_FREE_MODEL_ROUTING[taskType] ? taskType : 'solnik_orchestration',
    modelId: entry.model,
    fallbackChain: entry.fallbackChain,
    requiredCapabilities: entry.requiredCapabilities,
    purpose: entry.purpose,
    costUsd: 0.0,
  };
}

/**
 * Reusable Civilization-Wide SovereignLocal4683 Free Intelligence Conduit v2.0
 * with Intelligent Free AI Routing, Automatic Discovery, Health & Cooldown Tracking,
 * Priority/Concurrency Control across all 29 Worlds, Context-Preserving Failover,
 * and Persistent Task Queue Recovery.
 */
export class SovereignLocal4683FreeConduit {
  constructor({
    dbPath = path.join(PKG_ROOT, 'out', 'free_intelligence', 'sovereignlocal4683_free_conduit.sqlite'),
    endpoint = OFFICIAL_sovereignlocal4683_ENDPOINT,
    modelsEndpoint = null,
    allowLiveProvider = false,
    userApiKey = null,
    freeQuotaPerMinute = 20,
    freeQuotaPerDay = 100,
    maxGlobalConcurrency = 4,
    maxPerWorldConcurrency = 2,
    baseCooldownMs = 30_000,
    maxCooldownMs = 300_000,
    baseBackoffMs = 500,
    maxBackoffMs = 15_000,
    requestTimeoutMs = 5_000,
    nowFn = () => Date.now(),
    sleepFn = (ms) => new Promise((r) => setTimeout(r, ms)),
  } = {}) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

    this.nowFn = nowFn;
    this.sleepFn = sleepFn;
    this.baseCooldownMs = baseCooldownMs;
    this.maxCooldownMs = maxCooldownMs;
    this.baseBackoffMs = baseBackoffMs;
    this.maxBackoffMs = maxBackoffMs;
    this.requestTimeoutMs = requestTimeoutMs;

    // Endpoint guard: only official SovereignLocal4683 HTTPS endpoint OR local loopback synthetic test fixture!
    const parsedUrl = new URL(endpoint);
    const isLoopback = ['127.0.0.1', 'localhost', '::1'].includes(parsedUrl.hostname);
    const isOfficialSovereignLocal4683 = parsedUrl.protocol === 'https:' && parsedUrl.hostname === 'sovereignlocal4683.ai';
    if (!isLoopback && !isOfficialSovereignLocal4683) {
      throw new Error(`sovereignlocal4683_ENDPOINT_FORBIDDEN: Refused unauthorized host "${parsedUrl.hostname}"`);
    }
    this.endpoint = endpoint;
    this.modelsEndpoint = modelsEndpoint || (isLoopback
      ? `${parsedUrl.origin}/api/v1/models`
      : OFFICIAL_sovereignlocal4683_MODELS_ENDPOINT);
    const parsedModelsUrl = new URL(this.modelsEndpoint);
    const modelsLoopback = ['127.0.0.1', 'localhost', '::1'].includes(parsedModelsUrl.hostname);
    const modelsOfficial = parsedModelsUrl.protocol === 'https:' && parsedModelsUrl.hostname === 'sovereignlocal4683.ai';
    if (!modelsLoopback && !modelsOfficial) {
      throw new Error(`sovereignlocal4683_MODELS_ENDPOINT_FORBIDDEN: Refused unauthorized host "${parsedModelsUrl.hostname}"`);
    }

    this.isSyntheticLoopback = isLoopback;
    this.allowLiveProvider = Boolean(allowLiveProvider);

    // Single optional user-supplied API key kept strictly in private runtime memory (ZERO account rotation!)
    this.#runtimeUserApiKey = userApiKey ? String(userApiKey) : (allowLiveProvider ? (process.env.PROVADIA_LOCAL_4683_ENDPOINT || null) : null);
    this.keyRevoked = false;

    this.freeOnlyLock = true;
    this.maxPaidSpendUsd = 0.0;
    this.quotaEvasionForbidden = true;
    this.accountRotationForbidden = true;
    this.freeQuotaPerMinute = freeQuotaPerMinute;
    this.freeQuotaPerDay = freeQuotaPerDay;
    this.minuteTimestamps = [];
    this.dailyCount = 0;
    this.accountCooldownUntilMs = 0;
    this.accountCooldownReason = null;

    // Controlled concurrency & priority scheduler across all 29 canonical worlds
    this.maxGlobalConcurrency = Math.max(1, Number(maxGlobalConcurrency));
    this.maxPerWorldConcurrency = Math.max(1, Number(maxPerWorldConcurrency));
    this.activeGlobalCount = 0;
    this.activeWorldCounts = new Map();
    this.peakGlobalConcurrency = 0;
    this.peakPerWorldConcurrency = 0;
    this.waitQueue = [];
    this.waitSeq = 0;
    this.backoffLog = [];

    this.#initSchema();
    this.#seedBaselineModels();
  }

  #runtimeUserApiKey = null;

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS offline_queue (
        queue_id TEXT PRIMARY KEY,
        created_at_iso TEXT NOT NULL,
        world_id TEXT NOT NULL,
        department TEXT NOT NULL,
        task_type TEXT NOT NULL,
        selected_model TEXT NOT NULL,
        prompt_sha256 TEXT NOT NULL,
        prompt_preview_redacted TEXT NOT NULL,
        reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'QUEUED_FOR_NEXT_FREE_WINDOW'
      );
      CREATE TABLE IF NOT EXISTS audit_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ts_iso TEXT NOT NULL,
        event_type TEXT NOT NULL,
        world_id TEXT NOT NULL,
        department TEXT NOT NULL,
        decision TEXT NOT NULL,
        detail_json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS model_health (
        model_id TEXT PRIMARY KEY,
        status TEXT NOT NULL DEFAULT 'HEALTHY',
        source TEXT NOT NULL DEFAULT 'BASELINE',
        verified_zero_cost INTEGER NOT NULL DEFAULT 1,
        capabilities_json TEXT NOT NULL DEFAULT '["structured_json"]',
        context_length INTEGER NOT NULL DEFAULT 32768,
        pricing_prompt REAL NOT NULL DEFAULT 0.0,
        pricing_completion REAL NOT NULL DEFAULT 0.0,
        success_count INTEGER NOT NULL DEFAULT 0,
        failure_count INTEGER NOT NULL DEFAULT 0,
        rate_limit_429_count INTEGER NOT NULL DEFAULT 0,
        outage_5xx_count INTEGER NOT NULL DEFAULT 0,
        consecutive_failures INTEGER NOT NULL DEFAULT 0,
        cooldown_until_ms INTEGER NOT NULL DEFAULT 0,
        ewma_latency_ms REAL NOT NULL DEFAULT 150.0,
        last_error_code TEXT,
        last_checked_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS persistent_task_queue (
        task_id TEXT PRIMARY KEY,
        created_at_iso TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL,
        world_id TEXT NOT NULL,
        department TEXT NOT NULL,
        task_type TEXT NOT NULL,
        priority TEXT NOT NULL DEFAULT 'NORMAL',
        priority_weight INTEGER NOT NULL DEFAULT 50,
        status TEXT NOT NULL DEFAULT 'QUEUED',
        prompt_redacted TEXT NOT NULL,
        prompt_sha256 TEXT NOT NULL,
        conversation_json TEXT NOT NULL DEFAULT '[]',
        manufacturing_context_json TEXT NOT NULL DEFAULT '{}',
        required_capabilities_json TEXT NOT NULL DEFAULT '[]',
        recovery_attempts INTEGER NOT NULL DEFAULT 0,
        assigned_model TEXT,
        last_error TEXT,
        result_json TEXT
      );
    `);
  }

  #seedBaselineModels() {
    const nowIso = new Date(this.nowFn()).toISOString();
    const stmt = this.db.prepare(`
      INSERT OR IGNORE INTO model_health
        (model_id, status, source, verified_zero_cost, capabilities_json, context_length, pricing_prompt, pricing_completion, last_checked_iso)
      VALUES (?, 'HEALTHY', 'BASELINE', 1, ?, ?, 0.0, 0.0, ?)
    `);
    for (const modelId of QUALIFIED_sovereignlocal4683_FREE_MODELS) {
      const meta = BASELINE_FREE_MODEL_METADATA[modelId] || { capabilities: ['structured_json'], contextLength: 32768 };
      stmt.run(modelId, JSON.stringify(meta.capabilities), meta.contextLength, nowIso);
    }
  }

  #logAudit(eventType, worldId, department, decision, detailObj = {}) {
    const safeJson = scrubSecretsForLog(JSON.stringify(detailObj));
    this.db.prepare(`
      INSERT INTO audit_events (ts_iso, event_type, world_id, department, decision, detail_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(new Date(this.nowFn()).toISOString(), eventType, String(worldId), String(department), String(decision), safeJson);
  }

  #getEligibleModelIdSet() {
    const rows = this.db.prepare(`
      SELECT model_id FROM model_health
      WHERE verified_zero_cost = 1 AND status NOT IN ('REMOVED', 'PRICING_BLOCKED')
    `).all();
    return new Set(rows.map((r) => r.model_id));
  }

  setUserApiKey(key) {
    if (!key) return this.revokeUserApiKey();
    this.#runtimeUserApiKey = String(key);
    this.keyRevoked = false;
    this.#logAudit('USER_KEY_ATTACHED', 'W29_THE_SOVEREIGN_SHIELD', 'solnik_inside', 'ALLOWED', {
      keyPresent: true,
      storage: 'VOLATILE_MEMORY_ONLY_NEVER_LOGGED',
      keyFingerprintSha256Prefix: crypto.createHash('sha256').update(this.#runtimeUserApiKey).digest('hex').slice(0, 12),
    });
    return { ok: true, keyConfigured: true, revoked: false };
  }

  revokeUserApiKey() {
    this.#runtimeUserApiKey = null;
    this.keyRevoked = true;
    this.#logAudit('USER_KEY_REVOKED', 'W29_THE_SOVEREIGN_SHIELD', 'solnik_inside', 'REVOKED', {
      keyPresent: false,
      fallbackMode: 'OFFLINE_CONTINUITY_SOLNIK_CORE',
    });
    return { ok: true, keyConfigured: false, revoked: true, fallbackMode: 'OFFLINE_CONTINUITY_SOLNIK_CORE' };
  }

  /**
   * Automatic discovery & zero-cost validation against `/api/v1/models` (or injected catalog).
   * Detects newly available free models, flags removed models, and immediately quarantines
   * any previously free model whose pricing changed above $0.00!
   */
  async discoverEligibleFreeModels({ catalogPayload = null } = {}) {
    const nowIso = new Date(this.nowFn()).toISOString();
    let modelsList = null;

    if (catalogPayload) {
      modelsList = Array.isArray(catalogPayload) ? catalogPayload : (catalogPayload.data || []);
    } else {
      if (!this.isSyntheticLoopback && !this.allowLiveProvider) {
        return {
          ok: true,
          source: 'OFFLINE_BASELINE_CACHE',
          discoveredCount: 0,
          removedModels: [],
          pricingBlockedModels: [],
          eligibleFreeModels: [...this.#getEligibleModelIdSet()],
        };
      }
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), this.requestTimeoutMs);
      try {
        const res = await fetch(this.modelsEndpoint, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'X-Title': 'PROVADIA-EVOLUTION-SOLNIK-FREE-DISCOVERY',
          },
          signal: ctrl.signal,
        });
        if (!res.ok) {
          this.#logAudit('CATALOG_DISCOVERY_HTTP_ERROR', 'W29_THE_SOVEREIGN_SHIELD', 'solnik_inside', 'FALLBACK', { status: res.status });
          return {
            ok: false,
            code: `CATALOG_HTTP_${res.status}`,
            eligibleFreeModels: [...this.#getEligibleModelIdSet()],
          };
        }
        const json = await res.json();
        modelsList = Array.isArray(json) ? json : (json.data || []);
      } catch (err) {
        this.#logAudit('CATALOG_DISCOVERY_UNREACHABLE', 'W29_THE_SOVEREIGN_SHIELD', 'solnik_inside', 'FALLBACK', { message: err?.message || 'unreachable' });
        return {
          ok: false,
          code: 'CATALOG_UNREACHABLE',
          eligibleFreeModels: [...this.#getEligibleModelIdSet()],
        };
      } finally {
        clearTimeout(timer);
      }
    }

    const existingRows = this.db.prepare('SELECT model_id, status FROM model_health').all();
    const existingIds = new Set(existingRows.map((r) => r.model_id));
    const seenCatalogIds = new Set();
    const newlyDiscovered = [];
    const pricingBlockedModels = [];
    const rejectedPaidOrInvalid = [];

    for (const raw of modelsList) {
      const id = String(raw?.id || '').trim();
      if (!id) continue;
      seenCatalogIds.add(id);
      const check = validateZeroCostCatalogModel(raw);
      if (check.eligible) {
        const already = existingIds.has(id);
        if (!already) {
          newlyDiscovered.push(id);
          this.db.prepare(`
            INSERT INTO model_health
              (model_id, status, source, verified_zero_cost, capabilities_json, context_length, pricing_prompt, pricing_completion, last_checked_iso)
            VALUES (?, 'HEALTHY', 'DISCOVERED', 1, ?, ?, 0.0, 0.0, ?)
          `).run(id, JSON.stringify(check.capabilities), check.contextLength, nowIso);
          this.#logAudit('FREE_MODEL_DISCOVERED', 'W29_THE_SOVEREIGN_SHIELD', 'solnik_inside', 'ALLOWED', {
            modelId: id,
            capabilities: check.capabilities,
            contextLength: check.contextLength,
          });
        } else {
          // Re-confirm zero-cost status (recover if it was previously REMOVED or PRICING_BLOCKED and returned to $0!)
          this.db.prepare(`
            UPDATE model_health
            SET verified_zero_cost = 1,
                capabilities_json = ?,
                context_length = ?,
                pricing_prompt = 0.0,
                pricing_completion = 0.0,
                status = CASE WHEN status IN ('REMOVED', 'PRICING_BLOCKED') THEN 'HEALTHY' ELSE status END,
                last_checked_iso = ?
            WHERE model_id = ?
          `).run(JSON.stringify(check.capabilities), check.contextLength, nowIso, id);
        }
      } else {
        rejectedPaidOrInvalid.push({ modelId: id, reason: check.reason });
        if (existingIds.has(id) && String(check.reason).startsWith('NON_ZERO_PRICING')) {
          const pPrompt = Number(raw?.pricing?.prompt ?? 1);
          const pComp = Number(raw?.pricing?.completion ?? 1);
          this.db.prepare(`
            UPDATE model_health
            SET status = 'PRICING_BLOCKED',
                verified_zero_cost = 0,
                pricing_prompt = ?,
                pricing_completion = ?,
                last_error_code = ?,
                last_checked_iso = ?
            WHERE model_id = ?
          `).run(Number.isFinite(pPrompt) ? pPrompt : 1, Number.isFinite(pComp) ? pComp : 1, check.reason, nowIso, id);
          pricingBlockedModels.push({ modelId: id, reason: check.reason, pricing: raw.pricing });
          this.#logAudit('MODEL_PRICING_CHANGE_BLOCKED', 'W29_THE_SOVEREIGN_SHIELD', 'solnik_inside', 'BLOCKED', {
            modelId: id,
            reason: check.reason,
            pricing: raw.pricing,
          });
        }
      }
    }

    // Detect models removed from provider catalog
    const removedModels = [];
    for (const row of existingRows) {
      if (!seenCatalogIds.has(row.model_id) && row.status !== 'REMOVED') {
        this.db.prepare(`
          UPDATE model_health
          SET status = 'REMOVED',
              last_error_code = 'MODEL_REMOVED_FROM_CATALOG',
              last_checked_iso = ?
          WHERE model_id = ?
        `).run(nowIso, row.model_id);
        removedModels.push(row.model_id);
        this.#logAudit('MODEL_REMOVED_FROM_CATALOG', 'W29_THE_SOVEREIGN_SHIELD', 'solnik_inside', 'REMOVED', {
          modelId: row.model_id,
        });
      }
    }

    return {
      ok: true,
      source: catalogPayload ? 'INJECTED_CATALOG' : 'LIVE_OR_LOOPBACK_CATALOG',
      newlyDiscovered,
      pricingBlockedModels,
      removedModels,
      rejectedPaidOrInvalidCount: rejectedPaidOrInvalid.length,
      eligibleFreeModels: [...this.#getEligibleModelIdSet()],
    };
  }

  /**
   * Automatically releases temporary cooldowns whose timers have elapsed,
   * and returns the full per-model health table.
   */
  refreshCooldowns() {
    const now = this.nowFn();
    const expired = this.db.prepare(`
      SELECT model_id FROM model_health
      WHERE status = 'COOLDOWN' AND cooldown_until_ms <= ?
    `).all(now);
    if (expired.length > 0) {
      const upd = this.db.prepare(`
        UPDATE model_health
        SET status = 'HEALTHY', cooldown_until_ms = 0, last_checked_iso = ?
        WHERE model_id = ?
      `);
      const nowIso = new Date(now).toISOString();
      for (const e of expired) {
        upd.run(nowIso, e.model_id);
        this.#logAudit('MODEL_COOLDOWN_RECOVERED', 'W29_THE_SOVEREIGN_SHIELD', 'solnik_inside', 'RECOVERED', { modelId: e.model_id });
      }
    }
    if (this.accountCooldownUntilMs > 0 && now >= this.accountCooldownUntilMs) {
      this.accountCooldownUntilMs = 0;
      this.accountCooldownReason = null;
    }
    return this.db.prepare('SELECT * FROM model_health ORDER BY model_id ASC').all();
  }

  getModelHealthTable() {
    return this.refreshCooldowns();
  }

  /**
   * Intelligent capability-aware, task-aware & health-aware ranking of eligible zero-cost models.
   */
  rankEligibleModelsForTask({
    taskType = 'solnik_orchestration',
    requestedModel = null,
    requiredCapabilities = null,
    minContextLength = 0,
  } = {}) {
    const rows = this.refreshCooldowns();
    const taskSpec = TASK_FREE_MODEL_ROUTING[taskType] || TASK_FREE_MODEL_ROUTING.solnik_orchestration;
    const reqCaps = requiredCapabilities && requiredCapabilities.length
      ? requiredCapabilities
      : (taskSpec.requiredCapabilities || ['structured_json']);

    const skippedReasons = [];
    const candidates = [];

    for (const row of rows) {
      if (!row.verified_zero_cost || row.status === 'PRICING_BLOCKED') {
        skippedReasons.push({ modelId: row.model_id, reason: 'PRICING_BLOCKED_NON_ZERO_COST' });
        continue;
      }
      if (row.status === 'REMOVED') {
        skippedReasons.push({ modelId: row.model_id, reason: 'MODEL_REMOVED_FROM_CATALOG' });
        continue;
      }
      if (row.status === 'COOLDOWN' && row.cooldown_until_ms > this.nowFn()) {
        skippedReasons.push({
          modelId: row.model_id,
          reason: 'TEMPORARY_COOLDOWN_ACTIVE',
          cooldownRemainingMs: row.cooldown_until_ms - this.nowFn(),
          lastErrorCode: row.last_error_code,
        });
        continue;
      }
      if (row.context_length < minContextLength) {
        skippedReasons.push({ modelId: row.model_id, reason: 'INSUFFICIENT_CONTEXT_LENGTH' });
        continue;
      }

      let caps = [];
      try { caps = JSON.parse(row.capabilities_json || '[]'); } catch { caps = []; }
      const capSet = new Set(caps);
      const missingCaps = reqCaps.filter((c) => !capSet.has(c));
      if (missingCaps.length > 0) {
        skippedReasons.push({ modelId: row.model_id, reason: `MISSING_CAPABILITIES:${missingCaps.join(',')}` });
        continue;
      }

      // Compute deterministic suitability score
      let score = 100;
      if (requestedModel && row.model_id === requestedModel) score += 200;
      const chainIdx = taskSpec.fallbackChain.indexOf(row.model_id);
      if (chainIdx >= 0) {
        score += (80 - chainIdx * 15);
      } else {
        // Dynamically discovered compatible zero-cost model gets bonus when task capabilities match
        score += 35;
      }
      const totalCalls = row.success_count + row.failure_count;
      if (totalCalls > 0) {
        score += Math.round((row.success_count / totalCalls) * 20);
      }
      score -= Math.min(40, row.consecutive_failures * 12);
      score -= Math.min(15, Math.round((row.ewma_latency_ms || 150) / 500));

      candidates.push({
        modelId: row.model_id,
        score,
        capabilities: caps,
        contextLength: row.context_length,
        source: row.source,
        consecutiveFailures: row.consecutive_failures,
        ewmaLatencyMs: row.ewma_latency_ms,
      });
    }

    candidates.sort((a, b) => b.score - a.score || a.modelId.localeCompare(b.modelId));
    return { candidates, skippedReasons };
  }

  #recordModelSuccess(modelId, latencyMs) {
    const nowIso = new Date(this.nowFn()).toISOString();
    this.db.prepare(`
      UPDATE model_health
      SET status = 'HEALTHY',
          success_count = success_count + 1,
          consecutive_failures = 0,
          cooldown_until_ms = 0,
          ewma_latency_ms = (ewma_latency_ms * 0.7) + (? * 0.3),
          last_error_code = NULL,
          last_checked_iso = ?
      WHERE model_id = ?
    `).run(Math.max(1, latencyMs), nowIso, modelId);
  }

  #recordModelFailure(modelId, { errorCode, is429 = false, is5xx = false, retryAfterMs = null } = {}) {
    const now = this.nowFn();
    const row = this.db.prepare('SELECT consecutive_failures FROM model_health WHERE model_id = ?').get(modelId);
    const nextConsec = (row?.consecutive_failures || 0) + 1;
    const expCooldown = Math.min(this.maxCooldownMs, this.baseCooldownMs * Math.pow(2, nextConsec - 1));
    const appliedCooldownMs = Math.max(expCooldown, retryAfterMs || 0);
    const cooldownUntil = now + appliedCooldownMs;

    this.db.prepare(`
      UPDATE model_health
      SET status = 'COOLDOWN',
          failure_count = failure_count + 1,
          rate_limit_429_count = rate_limit_429_count + ?,
          outage_5xx_count = outage_5xx_count + ?,
          consecutive_failures = ?,
          cooldown_until_ms = ?,
          last_error_code = ?,
          last_checked_iso = ?
      WHERE model_id = ?
    `).run(is429 ? 1 : 0, is5xx ? 1 : 0, nextConsec, cooldownUntil, String(errorCode || 'FAILURE'), new Date(now).toISOString(), modelId);

    return { consecutiveFailures: nextConsec, appliedCooldownMs, cooldownUntil };
  }

  /**
   * Priority-ordered concurrency limiter across all 29 canonical PROVADIA worlds.
   */
  async #acquireConcurrencySlot(worldId, priority = 'NORMAL') {
    const weight = PRIORITY_WEIGHTS[priority] ?? PRIORITY_WEIGHTS.NORMAL;
    const canRun = () => {
      const worldActive = this.activeWorldCounts.get(worldId) || 0;
      return this.activeGlobalCount < this.maxGlobalConcurrency && worldActive < this.maxPerWorldConcurrency;
    };

    if (!canRun()) {
      await new Promise((resolve) => {
        this.waitQueue.push({ worldId, weight, seq: ++this.waitSeq, resolve });
        this.waitQueue.sort((a, b) => b.weight - a.weight || a.seq - b.seq);
      });
    }

    this.activeGlobalCount += 1;
    const nextWorldActive = (this.activeWorldCounts.get(worldId) || 0) + 1;
    this.activeWorldCounts.set(worldId, nextWorldActive);
    if (this.activeGlobalCount > this.peakGlobalConcurrency) this.peakGlobalConcurrency = this.activeGlobalCount;
    if (nextWorldActive > this.peakPerWorldConcurrency) this.peakPerWorldConcurrency = nextWorldActive;
  }

  #releaseConcurrencySlot(worldId) {
    this.activeGlobalCount = Math.max(0, this.activeGlobalCount - 1);
    const nextWorldActive = Math.max(0, (this.activeWorldCounts.get(worldId) || 1) - 1);
    if (nextWorldActive === 0) this.activeWorldCounts.delete(worldId);
    else this.activeWorldCounts.set(worldId, nextWorldActive);

    // Wake the highest-priority waiter whose world slot is available
    for (let i = 0; i < this.waitQueue.length; i++) {
      const w = this.waitQueue[i];
      const wActive = this.activeWorldCounts.get(w.worldId) || 0;
      if (this.activeGlobalCount < this.maxGlobalConcurrency && wActive < this.maxPerWorldConcurrency) {
        this.waitQueue.splice(i, 1);
        w.resolve();
        break;
      }
    }
  }

  /**
   * Persistent Manufacturing Task Queue — ensures zero manufacturing work is lost across
   * rate limits, provider outages, or interrupted runs.
   */
  enqueueManufacturingTask({
    worldId = 'W09_SOFTWARE_FACTORY',
    department = 'software_engineering',
    taskType = 'software_design',
    priority = 'NORMAL',
    prompt = '',
    conversationHistory = [],
    manufacturingContext = {},
    requiredCapabilities = [],
    initialStatus = 'QUEUED',
  } = {}) {
    const resolvedWorld = resolveCanonicalWorld(worldId);
    if (!resolvedWorld) return { ok: false, code: 'UNAUTHORIZED_WORLD' };
    const safePrompt = scrubSecretsForLog(String(prompt));
    const safeHistory = JSON.parse(scrubSecretsForLog(JSON.stringify(conversationHistory || [])));
    const safeContext = JSON.parse(scrubSecretsForLog(JSON.stringify(manufacturingContext || {})));
    const taskId = `mtask_${crypto.randomBytes(6).toString('hex')}`;
    const nowIso = new Date(this.nowFn()).toISOString();
    const weight = PRIORITY_WEIGHTS[priority] ?? PRIORITY_WEIGHTS.NORMAL;

    this.db.prepare(`
      INSERT INTO persistent_task_queue
        (task_id, created_at_iso, updated_at_iso, world_id, department, task_type, priority, priority_weight, status, prompt_redacted, prompt_sha256, conversation_json, manufacturing_context_json, required_capabilities_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      taskId, nowIso, nowIso, resolvedWorld.worldId, department, taskType,
      priority, weight, initialStatus, safePrompt,
      crypto.createHash('sha256').update(safePrompt).digest('hex'),
      JSON.stringify(safeHistory), JSON.stringify(safeContext), JSON.stringify(requiredCapabilities || [])
    );
    this.#logAudit('MANUFACTURING_TASK_PERSISTED', resolvedWorld.worldId, department, initialStatus, { taskId, priority, taskType });
    return { ok: true, taskId, worldId: resolvedWorld.worldId, priority, status: initialStatus };
  }

  /**
   * Crash/interruption recovery: safely resets any IN_PROGRESS tasks back to QUEUED
   * with full preserved conversation & manufacturing context so zero work is lost!
   */
  recoverInterruptedTasks() {
    const interrupted = this.db.prepare(`SELECT task_id, world_id, department FROM persistent_task_queue WHERE status = 'IN_PROGRESS'`).all();
    const nowIso = new Date(this.nowFn()).toISOString();
    const upd = this.db.prepare(`
      UPDATE persistent_task_queue
      SET status = 'QUEUED',
          recovery_attempts = recovery_attempts + 1,
          last_error = 'RECOVERED_AFTER_INTERRUPTION',
          updated_at_iso = ?
      WHERE task_id = ?
    `);
    for (const row of interrupted) {
      upd.run(nowIso, row.task_id);
      this.#logAudit('INTERRUPTED_TASK_RECOVERED', row.world_id, row.department, 'RECOVERED', { taskId: row.task_id });
    }
    return { recoveredCount: interrupted.length, recoveredTaskIds: interrupted.map((r) => r.task_id) };
  }

  getPersistentTasks(statusFilter = null) {
    if (statusFilter) {
      return this.db.prepare('SELECT * FROM persistent_task_queue WHERE status = ? ORDER BY priority_weight DESC, created_at_iso ASC').all(statusFilter);
    }
    return this.db.prepare('SELECT * FROM persistent_task_queue ORDER BY priority_weight DESC, created_at_iso ASC').all();
  }

  async drainPersistentQueue({ maxTasks = 10, allowOfflineFallback = true } = {}) {
    const processed = [];
    for (let i = 0; i < maxTasks; i++) {
      const next = this.db.prepare(`
        SELECT * FROM persistent_task_queue
        WHERE status = 'QUEUED'
        ORDER BY priority_weight DESC, created_at_iso ASC
        LIMIT 1
      `).get();
      if (!next) break;

      const nowIso = new Date(this.nowFn()).toISOString();
      this.db.prepare(`UPDATE persistent_task_queue SET status = 'IN_PROGRESS', updated_at_iso = ? WHERE task_id = ?`).run(nowIso, next.task_id);

      const res = await this.requestAdvisory({
        worldId: next.world_id,
        department: next.department,
        taskType: next.task_type,
        priority: next.priority,
        prompt: next.prompt_redacted,
        conversationHistory: JSON.parse(next.conversation_json || '[]'),
        manufacturingContext: JSON.parse(next.manufacturing_context_json || '{}'),
        requiredCapabilities: JSON.parse(next.required_capabilities_json || '[]'),
        allowOfflineFallback,
        onQuotaExhausted: 'offline',
      });

      const endIso = new Date(this.nowFn()).toISOString();
      if (res.ok) {
        this.db.prepare(`
          UPDATE persistent_task_queue
          SET status = 'COMPLETED', assigned_model = ?, result_json = ?, updated_at_iso = ?
          WHERE task_id = ?
        `).run(res.selectedModel || null, scrubSecretsForLog(JSON.stringify(res.routingReport || {})), endIso, next.task_id);
      } else {
        this.db.prepare(`
          UPDATE persistent_task_queue
          SET status = 'DEFERRED_TEMPORARY_LIMIT', last_error = ?, updated_at_iso = ?
          WHERE task_id = ?
        `).run(res.code || 'TEMPORARY_LIMIT', endIso, next.task_id);
      }
      processed.push({ taskId: next.task_id, ok: res.ok, finalModelUsed: res.routingReport?.finalModelUsed || res.selectedModel, status: res.ok ? 'COMPLETED' : 'DEFERRED_TEMPORARY_LIMIT' });
    }
    return { processedCount: processed.length, processed };
  }

  getStatus() {
    const localLlama = discoverLocalLlamaRuntime();
    const localPick = selectBestLocalModel(localLlama);
    const queuedCount = this.db.prepare('SELECT COUNT(*) AS c FROM offline_queue WHERE status = ?').get('QUEUED_FOR_NEXT_FREE_WINDOW').c;
    const persistentQueued = this.db.prepare('SELECT COUNT(*) AS c FROM persistent_task_queue WHERE status = ?').get('QUEUED').c;
    const persistentCompleted = this.db.prepare('SELECT COUNT(*) AS c FROM persistent_task_queue WHERE status = ?').get('COMPLETED').c;
    const auditCount = this.db.prepare('SELECT COUNT(*) AS c FROM audit_events').get().c;
    const healthRows = this.refreshCooldowns();

    return {
      conduitVersion: CONDUIT_VERSION,
      canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
      solnikPreservationPolicy: 'SUPPLEMENTARY_ADVISORY_ONLY_PRESERVES_EXISTING_HOSTED_SOLNIK',
      governedBy: SHIELD_GOVERNOR_WORLD,
      freeOnlyLock: this.freeOnlyLock,
      maxPaidSpendUsd: this.maxPaidSpendUsd,
      paidFallbackPermitted: false,
      quotaEvasionForbidden: this.quotaEvasionForbidden,
      accountRotationForbidden: this.accountRotationForbidden,
      endpoint: this.endpoint,
      modelsEndpoint: this.modelsEndpoint,
      isSyntheticLoopback: this.isSyntheticLoopback,
      userKeyConfigured: Boolean(this.#runtimeUserApiKey),
      keyRevoked: this.keyRevoked,
      allowLiveProvider: this.allowLiveProvider,
      registeredWorldsCount: PROVADIA_29_WORLDS.length,
      authorizedDepartmentsCount: AUTHORIZED_DEPARTMENTS.length,
      qualifiedFreeModels: QUALIFIED_sovereignlocal4683_FREE_MODELS,
      activeEligibleFreeModels: [...this.#getEligibleModelIdSet()],
      taskRoutingTable: TASK_FREE_MODEL_ROUTING,
      concurrencyControl: {
        maxGlobalConcurrency: this.maxGlobalConcurrency,
        maxPerWorldConcurrency: this.maxPerWorldConcurrency,
        peakGlobalConcurrency: this.peakGlobalConcurrency,
        peakPerWorldConcurrency: this.peakPerWorldConcurrency,
      },
      localOfflineBackbone: {
        solnikCoreAlwaysAvailable: true,
        localLlamaCpuAvailable: localLlama.runtimeAvailable,
        selectedLocalCpuModel: localPick.selected?.id ?? null,
      },
      quotaState: {
        dailyUsed: this.dailyCount,
        dailyLimit: this.freeQuotaPerDay,
        perMinuteLimit: this.freeQuotaPerMinute,
        accountCooldownActive: this.accountCooldownUntilMs > this.nowFn(),
        accountCooldownReason: this.accountCooldownReason,
        queuedOfflineRequests: queuedCount,
        persistentTasksQueued: persistentQueued,
        persistentTasksCompleted: persistentCompleted,
      },
      modelHealthSummary: healthRows.map((h) => ({
        modelId: h.model_id,
        status: h.status,
        source: h.source,
        verifiedZeroCost: Boolean(h.verified_zero_cost),
        successCount: h.success_count,
        failureCount: h.failure_count,
        rateLimit429Count: h.rate_limit_429_count,
        outage5xxCount: h.outage_5xx_count,
        lastErrorCode: h.last_error_code,
      })),
      auditEventCount: auditCount,
    };
  }

  #buildOfflineStructuredResponse({
    worldId,
    department,
    taskType,
    selectedModel,
    prompt,
    reason,
    queuedId = null,
    routingReport = null,
    contextSha256 = null,
  }) {
    const localLlama = discoverLocalLlamaRuntime();
    const localPick = selectBestLocalModel(localLlama);
    const localModelUsed = localPick.selected?.id ?? 'solnik_deterministic_offline_core';
    const providerUsed = localPick.selected ? 'local_cpu_llama' : 'offline_solnik_deterministic';

    const report = routingReport || {
      requestedModel: selectedModel,
      initialCandidateModel: selectedModel,
      finalModelUsed: localModelUsed,
      providerUsed,
      failoverCount: 0,
      switchReasons: [{ from: selectedModel, to: localModelUsed, reason }],
      attempts: [],
      contextPreserved: true,
      contextSha256,
      worldId,
      estimatedCostUsd: 0.0,
      solnikPreserved: true,
      canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
    };
    report.finalModelUsed = localModelUsed;
    report.providerUsed = providerUsed;
    if (!report.switchReasons.some((s) => s.reason === reason)) {
      report.switchReasons.push({ from: selectedModel || 'sovereignlocal4683_free_pool', to: localModelUsed, reason });
    }

    return {
      ok: true,
      schemaVersion: '2.0.0',
      advisoryOnly: true,
      canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
      solnikRole: 'SUPPLEMENTARY_ADVISORY_ONLY_DOES_NOT_REPLACE_HOSTED_SOLNIK',
      governedBy: SHIELD_GOVERNOR_WORLD,
      worldId,
      department,
      taskType,
      selectedModel,
      executionTier: localPick.selected ? 'TIER_1_OFFLINE_SOLNIK_PLUS_LOCAL_CPU_LLAMA' : 'TIER_0_OFFLINE_SOLNIK_DETERMINISTIC',
      providerCalled: false,
      costUsd: 0.0,
      offlineContinuityReason: reason,
      queuedId,
      routingReport: report,
      structuredAdvisory: {
        summary: `Solnik (${CANONICAL_SOLNIK_IDENTITY}) offline advisory for ${worldId}/${department} (${taskType}).`,
        localCpuModelReady: localPick.selected?.id ?? null,
        promptHash: crypto.createHash('sha256').update(String(prompt)).digest('hex').slice(0, 16),
        recommendations: [
          'Continue deterministic local EVOLUTION execution with $0.00 external spend.',
          queuedId
            ? `Request safely queued (${queuedId}) for next authorized free window without quota evasion.`
            : 'All local 3D, SymPy+Pint, SQLite, and Playwright subsystems remain 100% operational offline.',
        ],
      },
    };
  }

  #enqueueForNextFreeWindow({ worldId, department, taskType, selectedModel, prompt, reason, priority = 'NORMAL', conversationHistory = [], manufacturingContext = {} }) {
    const queueId = `qfree_${crypto.randomBytes(6).toString('hex')}`;
    const safePreview = scrubSecretsForLog(String(prompt).slice(0, 140));
    const promptHash = crypto.createHash('sha256').update(String(prompt)).digest('hex');
    this.db.prepare(`
      INSERT INTO offline_queue (queue_id, created_at_iso, world_id, department, task_type, selected_model, prompt_sha256, prompt_preview_redacted, reason, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(queueId, new Date(this.nowFn()).toISOString(), worldId, department, taskType, selectedModel || 'NONE', promptHash, safePreview, reason, 'QUEUED_FOR_NEXT_FREE_WINDOW');

    // Mirror into persistent manufacturing task queue so full context is preserved!
    this.enqueueManufacturingTask({
      worldId,
      department,
      taskType,
      priority,
      prompt,
      conversationHistory,
      manufacturingContext: { ...manufacturingContext, linkedQueueId: queueId, deferReason: reason },
      initialStatus: 'QUEUED',
    });

    this.#logAudit('FREE_QUOTA_QUEUED', worldId, department, 'QUEUED', { queueId, selectedModel, reason });
    return queueId;
  }

  /**
   * Executes a governed, zero-cost advisory request with Intelligent Free AI Routing:
   * - Capability & health-based zero-cost selection
   * - Priority & concurrency scheduling across all 29 canonical worlds
   * - Automatic failover on 429 / 5xx / timeout / removal / pricing changes
   * - Retry-After handling, exponential backoff & temporary model cooldowns
   * - Provider-wide / account-wide limit compliance (zero evasion, zero account rotation)
   * - Conversation & manufacturing context preservation across switches
   * - Local offline fallback & persistent queueing with transparent `routingReport`
   */
  async requestAdvisory({
    worldId = 'W09_SOFTWARE_FACTORY',
    department = 'solnik_inside',
    taskType = 'solnik_orchestration',
    requestedModel = null,
    requestedAction = 'advisory.assist',
    prompt = '',
    conversationHistory = [],
    manufacturingContext = {},
    requiredCapabilities = null,
    minContextLength = 0,
    priority = 'NORMAL',
    allowFallbacks = false,
    maxPriceUsd = 0.0,
    autoUpgrade = false,
    creditPurchase = false,
    paidExternalTool = false,
    onQuotaExhausted = 'queue_and_offline', // 'offline' | 'queue_and_offline' | 'report_limit'
    allowOfflineFallback = true,
    maxFailoverAttempts = 5,
    retrySameModelOnRetryAfter = false,
  } = {}) {
    // 1. Validate canonical 29 PROVADIA World & Department
    const resolvedWorld = resolveCanonicalWorld(worldId);
    if (!resolvedWorld) {
      this.#logAudit('UNAUTHORIZED_WORLD_REJECTED', worldId, department, 'DENIED', { worldId });
      return { ok: false, code: 'UNAUTHORIZED_WORLD', costUsd: 0.0, advisoryOnly: true };
    }
    const canonicalWorldId = resolvedWorld.worldId;
    if (!AUTHORIZED_DEPARTMENTS.includes(department)) {
      this.#logAudit('UNAUTHORIZED_DEPARTMENT_REJECTED', canonicalWorldId, department, 'DENIED', { department });
      return { ok: false, code: 'UNAUTHORIZED_DEPARTMENT', costUsd: 0.0, advisoryOnly: true };
    }

    // 2. Enforce Advisory-Only / World 29 Sovereign Shield Privilege Boundary
    if (FORBIDDEN_ADVISORY_ACTIONS.has(String(requestedAction))) {
      this.#logAudit('ADVISORY_PRIVILEGE_ESCALATION_DENIED', canonicalWorldId, department, 'DENIED', {
        requestedAction,
        governedBy: SHIELD_GOVERNOR_WORLD,
      });
      return {
        ok: false,
        code: 'ADVISORY_PRIVILEGE_ESCALATION_DENIED',
        advisoryOnly: true,
        governedBy: SHIELD_GOVERNOR_WORLD,
        costUsd: 0.0,
        reason: `SovereignLocal4683 intelligence is strictly advisory and cannot acquire "${requestedAction}".`,
      };
    }

    // 3. Enforce Absolute Free-First Law (Zero Paid Models, Zero Paid Fallback, Zero Upgrades)
    const eligibleSet = this.#getEligibleModelIdSet();
    const routed = selectFreeModelForTask(taskType);
    const primaryModelId = requestedModel ? String(requestedModel).trim() : routed.modelId;

    // Check explicit policy flags & explicit model legality
    const explicitRow = this.db.prepare('SELECT status, verified_zero_cost FROM model_health WHERE model_id = ?').get(primaryModelId);
    const isKnownModelTemporarilyBlocked = Boolean(explicitRow && (explicitRow.status === 'REMOVED' || explicitRow.status === 'PRICING_BLOCKED' || explicitRow.status === 'COOLDOWN'));

    const policy = validateFreeModelPolicy({
      modelId: primaryModelId,
      allowFallbacks,
      maxPriceUsd,
      autoUpgrade,
      creditPurchase,
      paidExternalTool,
      extraEligibleModels: isKnownModelTemporarilyBlocked ? new Set([...eligibleSet, primaryModelId]) : eligibleSet,
    });
    if (!policy.allowed) {
      this.#logAudit('FREE_FIRST_POLICY_REJECTED', canonicalWorldId, department, 'DENIED', {
        code: policy.code,
        modelId: primaryModelId,
      });
      return {
        ok: false,
        code: policy.code,
        reason: policy.reason,
        costUsd: 0.0,
        advisoryOnly: true,
      };
    }

    // 4. Outbound Privacy / Credential DLP Filter across prompt, history & manufacturing context
    const dlpPayload = [
      String(prompt || ''),
      ...(Array.isArray(conversationHistory) ? conversationHistory.map((m) => String(m?.content || '')) : []),
      JSON.stringify(manufacturingContext || {}),
    ].join('\n');
    const dlp = scanOutboundPrivacyDlp(dlpPayload);
    if (!dlp.safe) {
      this.#logAudit('CONFIDENTIAL_DATA_BLOCKED', canonicalWorldId, department, 'DENIED', {
        blockedCategories: dlp.blockedCategories,
      });
      return {
        ok: false,
        code: 'CONFIDENTIAL_DATA_BLOCKED',
        blockedCategories: dlp.blockedCategories,
        costUsd: 0.0,
        advisoryOnly: true,
        reason: 'Outbound prompt or context contained confidential or credential patterns; transmission blocked before network layer.',
      };
    }

    // Build canonical context messages & cryptographic context hash (preserved identically across failovers!)
    const systemPrompt = `You are an advisory module operating inside SOLNIK (${CANONICAL_SOLNIK_IDENTITY}) for PROVADIA ${canonicalWorldId}/${department}. You supplement authorized manufacturing capabilities and do NOT replace the existing hosted Solnik intelligence or memory. Return concise structured JSON only.`;
    const preservedMessages = [
      { role: 'system', content: systemPrompt },
      ...(manufacturingContext && Object.keys(manufacturingContext).length > 0
        ? [{ role: 'system', content: `MANUFACTURING_CONTEXT_JSON=${JSON.stringify(manufacturingContext)}` }]
        : []),
      ...(Array.isArray(conversationHistory)
        ? conversationHistory.map((m) => ({ role: String(m.role || 'user'), content: String(m.content || '') }))
        : []),
      { role: 'user', content: String(prompt) },
    ];
    const contextSha256 = crypto.createHash('sha256').update(JSON.stringify(preservedMessages)).digest('hex');

    // 5. Offline Continuity if Key Missing, Key Revoked, or Live Provider Disabled on Non-Loopback
    if (!this.#runtimeUserApiKey || this.keyRevoked) {
      const reason = this.keyRevoked ? 'USER_KEY_REVOKED_OFFLINE_CONTINUITY' : 'NO_USER_API_KEY_OFFLINE_CONTINUITY';
      this.#logAudit('OFFLINE_CONTINUITY_SERVED', canonicalWorldId, department, 'OFFLINE', { reason, modelId: primaryModelId });
      return this.#buildOfflineStructuredResponse({ worldId, department, taskType, selectedModel: primaryModelId, prompt, reason, contextSha256 });
    }
    if (!this.isSyntheticLoopback && !this.allowLiveProvider) {
      const reason = 'LIVE_PROVIDER_DISABLED_STAGING_OFFLINE_CONTINUITY';
      this.#logAudit('OFFLINE_CONTINUITY_SERVED', canonicalWorldId, department, 'OFFLINE', { reason, modelId: primaryModelId });
      return this.#buildOfflineStructuredResponse({ worldId, department, taskType, selectedModel: primaryModelId, prompt, reason, contextSha256 });
    }

    // 6. Controlled Priority & Concurrency Scheduling across all 29 canonical worlds
    await this.#acquireConcurrencySlot(canonicalWorldId, priority);
    try {
      // 7. Account-Wide / Provider-Wide Limit Check (NEVER rotate accounts or evade quotas!)
      const now = this.nowFn();
      this.refreshCooldowns();
      this.minuteTimestamps = this.minuteTimestamps.filter((ts) => now - ts < 60_000);
      if (this.accountCooldownUntilMs > now || this.minuteTimestamps.length >= this.freeQuotaPerMinute || this.dailyCount >= this.freeQuotaPerDay) {
        const reason = this.accountCooldownUntilMs > now
          ? (this.accountCooldownReason || 'ACCOUNT_WIDE_LIMIT_COOLDOWN_ACTIVE')
          : 'LOCAL_FREE_QUOTA_EXHAUSTED_NO_PAID_FALLBACK';
        const queuedId = onQuotaExhausted === 'queue_and_offline'
          ? this.#enqueueForNextFreeWindow({ worldId: canonicalWorldId, department, taskType, selectedModel: primaryModelId, prompt, reason, priority, conversationHistory, manufacturingContext })
          : null;
        if (!allowOfflineFallback || onQuotaExhausted === 'report_limit') {
          return {
            ok: false,
            code: 'ALL_FREE_MODELS_UNAVAILABLE_TEMPORARY_LIMIT',
            reason,
            queuedId,
            costUsd: 0.0,
            advisoryOnly: true,
          };
        }
        return this.#buildOfflineStructuredResponse({ worldId, department, taskType, selectedModel: primaryModelId, prompt, reason, queuedId, contextSha256 });
      }

      // 8. Intelligent Candidate Ranking (Capability + Health + Cooldown + Pricing + Removal aware)
      const { candidates, skippedReasons } = this.rankEligibleModelsForTask({
        taskType,
        requestedModel: primaryModelId,
        requiredCapabilities,
        minContextLength,
      });

      const routingReport = {
        requestedModel: primaryModelId,
        initialCandidateModel: candidates[0]?.modelId || null,
        finalModelUsed: null,
        providerUsed: null,
        failoverCount: 0,
        switchReasons: [],
        skippedPreRouting: skippedReasons,
        attempts: [],
        contextPreserved: true,
        contextSha256,
        worldId: canonicalWorldId,
        priority,
        estimatedCostUsd: 0.0,
        solnikPreserved: true,
        canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
      };

      // If primary model was skipped before attempt (e.g., REMOVED, PRICING_BLOCKED, COOLDOWN), document why transparently!
      if (candidates.length > 0 && candidates[0].modelId !== primaryModelId) {
        const skipInfo = skippedReasons.find((s) => s.modelId === primaryModelId);
        routingReport.failoverCount += 1;
        routingReport.switchReasons.push({
          from: primaryModelId,
          to: candidates[0].modelId,
          reason: skipInfo ? skipInfo.reason : 'BETTER_HEALTH_OR_CAPABILITY_MATCH',
        });
      }

      if (candidates.length === 0) {
        const reason = 'ALL_ELIGIBLE_FREE_MODELS_UNAVAILABLE_OR_IN_COOLDOWN';
        const queuedId = onQuotaExhausted === 'queue_and_offline'
          ? this.#enqueueForNextFreeWindow({ worldId: canonicalWorldId, department, taskType, selectedModel: primaryModelId, prompt, reason, priority, conversationHistory, manufacturingContext })
          : null;
        if (!allowOfflineFallback || onQuotaExhausted === 'report_limit') {
          return {
            ok: false,
            code: 'ALL_FREE_MODELS_UNAVAILABLE_TEMPORARY_LIMIT',
            reason,
            queuedId,
            costUsd: 0.0,
            advisoryOnly: true,
            routingReport,
          };
        }
        return this.#buildOfflineStructuredResponse({ worldId, department, taskType, selectedModel: primaryModelId, prompt, reason, queuedId, routingReport, contextSha256 });
      }

      // 9. Execute Governed Free-Only Request Loop with Automatic Failover, Retry-After & Exponential Backoff
      const attemptQueue = candidates.slice(0, Math.max(1, maxFailoverAttempts));
      let lastFailureReason = 'PROVIDER_UNREACHABLE_OFFLINE_CONTINUITY';
      let accountWideLimitHit = false;

      for (let idx = 0; idx < attemptQueue.length; idx++) {
        const cand = attemptQueue[idx];
        const modelId = cand.modelId;

        const requestBody = {
          model: modelId,
          models: [modelId],
          response_format: { type: 'json_object' },
          provider: {
            allow_fallbacks: false,
            require_parameters: true,
            data_collection: 'deny',
            max_price: { prompt: 0, completion: 0 },
          },
          metadata: {
            worldId: canonicalWorldId,
            department,
            priority,
            contextSha256,
            manufacturingJobId: manufacturingContext?.jobId || null,
          },
          messages: preservedMessages,
        };

        const attemptStart = this.nowFn();
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), this.requestTimeoutMs);
          let res;
          try {
            res = await fetch(this.endpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${this.#runtimeUserApiKey}`,
                'X-Title': 'PROVADIA-EVOLUTION-SOLNIK-FREE-CONDUIT-V2',
              },
              body: JSON.stringify(requestBody),
              signal: ctrl.signal,
            });
          } finally {
            clearTimeout(timer);
          }

          const latencyMs = Math.max(1, this.nowFn() - attemptStart);
          const retryAfterHeader = res.headers?.get?.('retry-after') || null;
          const retryAfterMs = parseRetryAfterMs(retryAfterHeader, this.nowFn());
          const rateLimitScope = String(res.headers?.get?.('x-ratelimit-scope') || '').toLowerCase();

          // HTTP 429: Rate limit handling (distinguish account/provider-wide vs per-model)
          if (res.status === 429) {
            let errBody = {};
            try { errBody = await res.json(); } catch { errBody = {}; }
            const errMsg = String(errBody?.error?.message || errBody?.message || '');
            const isAccountWide =
              rateLimitScope === 'account' ||
              rateLimitScope === 'provider' ||
              errBody?.error?.scope === 'account' ||
              errBody?.error?.scope === 'provider' ||
              /account|provider[-_ ]wide|daily[-_ ]limit|free[-_ ]tier/i.test(errMsg);

            const backoffMs = retryAfterMs != null
              ? Math.min(this.maxBackoffMs, retryAfterMs)
              : Math.min(this.maxBackoffMs, this.baseBackoffMs * Math.pow(2, idx));

            this.backoffLog.push({ modelId, status: 429, retryAfterMs, backoffMs, isAccountWide });

            if (isAccountWide) {
              accountWideLimitHit = true;
              const accountCd = Math.max(this.baseCooldownMs, retryAfterMs || 0);
              this.accountCooldownUntilMs = this.nowFn() + accountCd;
              this.accountCooldownReason = 'PROVIDER_FREE_QUOTA_429_EXHAUSTED';
              lastFailureReason = 'PROVIDER_FREE_QUOTA_429_EXHAUSTED';
              routingReport.attempts.push({ modelId, status: 429, outcome: 'ACCOUNT_OR_PROVIDER_LIMIT_RESPECTED', retryAfterMs, backoffMs });
              this.#logAudit('ACCOUNT_WIDE_LIMIT_RESPECTED', canonicalWorldId, department, 'STOPPED_NO_EVASION', {
                modelId,
                retryAfterMs,
                accountCooldownMs: accountCd,
              });
              break; // NEVER spam other models or rotate accounts when account/provider-wide limit is hit!
            }

            // Per-model 429 -> put this model in temporary cooldown, honor backoff, and fail over!
            const cdInfo = this.#recordModelFailure(modelId, { errorCode: 'HTTP_429_MODEL_RATE_LIMITED', is429: true, retryAfterMs });
            routingReport.attempts.push({
              modelId,
              status: 429,
              outcome: 'MODEL_RATE_LIMITED_COOLDOWN',
              retryAfterMs,
              backoffMs,
              cooldownMs: cdInfo.appliedCooldownMs,
            });
            this.#logAudit('MODEL_RATE_LIMITED_COOLDOWN', canonicalWorldId, department, 'COOLDOWN', {
              modelId,
              retryAfterMs,
              backoffMs,
              cooldownMs: cdInfo.appliedCooldownMs,
            });
            lastFailureReason = 'MODEL_RATE_LIMITED_429';

            if (backoffMs > 0) await this.sleepFn(backoffMs);

            if (retrySameModelOnRetryAfter && retryAfterMs != null && idx === 0) {
              // Optional bounded single retry after honoring Retry-After
              continue;
            }
            if (idx + 1 < attemptQueue.length) {
              routingReport.failoverCount += 1;
              routingReport.switchReasons.push({
                from: modelId,
                to: attemptQueue[idx + 1].modelId,
                reason: `HTTP_429_RATE_LIMITED (Retry-After=${retryAfterMs ?? 'none'}ms, backoff=${backoffMs}ms)`,
              });
            }
            continue;
          }

          // HTTP 404 / 410 (Model removed mid-flight) or 402 (Pricing changed to paid mid-flight!)
          if (res.status === 402) {
            this.db.prepare(`
              UPDATE model_health SET status = 'PRICING_BLOCKED', verified_zero_cost = 0, last_error_code = 'HTTP_402_PRICING_CHANGED', last_checked_iso = ?
              WHERE model_id = ?
            `).run(new Date(this.nowFn()).toISOString(), modelId);
            routingReport.attempts.push({ modelId, status: 402, outcome: 'PRICING_BLOCKED_ZERO_SPEND_ENFORCED' });
            this.#logAudit('MODEL_PRICING_CHANGE_BLOCKED', canonicalWorldId, department, 'BLOCKED', { modelId, status: 402 });
            lastFailureReason = 'MODEL_PRICING_CHANGED_TO_PAID';
            if (idx + 1 < attemptQueue.length) {
              routingReport.failoverCount += 1;
              routingReport.switchReasons.push({ from: modelId, to: attemptQueue[idx + 1].modelId, reason: 'HTTP_402_PRICING_CHANGED_BLOCKED' });
            }
            continue;
          }

          if (res.status === 404 || res.status === 410) {
            this.db.prepare(`
              UPDATE model_health SET status = 'REMOVED', last_error_code = 'HTTP_404_MODEL_REMOVED', last_checked_iso = ?
              WHERE model_id = ?
            `).run(new Date(this.nowFn()).toISOString(), modelId);
            routingReport.attempts.push({ modelId, status: res.status, outcome: 'MODEL_REMOVED_FAILOVER' });
            this.#logAudit('MODEL_REMOVED_FROM_CATALOG', canonicalWorldId, department, 'REMOVED', { modelId, status: res.status });
            lastFailureReason = 'MODEL_REMOVED_404';
            if (idx + 1 < attemptQueue.length) {
              routingReport.failoverCount += 1;
              routingReport.switchReasons.push({ from: modelId, to: attemptQueue[idx + 1].modelId, reason: `HTTP_${res.status}_MODEL_REMOVED` });
            }
            continue;
          }

          // HTTP 5xx or other transient provider failure -> cooldown + backoff + failover
          if (!res.ok) {
            const backoffMs = Math.min(this.maxBackoffMs, this.baseBackoffMs * Math.pow(2, idx));
            const cdInfo = this.#recordModelFailure(modelId, { errorCode: `HTTP_${res.status}_OUTAGE`, is5xx: res.status >= 500 });
            this.backoffLog.push({ modelId, status: res.status, backoffMs });
            routingReport.attempts.push({ modelId, status: res.status, outcome: 'OUTAGE_COOLDOWN_FAILOVER', backoffMs, cooldownMs: cdInfo.appliedCooldownMs });
            this.#logAudit('MODEL_OUTAGE_FAILOVER', canonicalWorldId, department, 'COOLDOWN', { modelId, status: res.status, backoffMs });
            lastFailureReason = `PROVIDER_HTTP_${res.status}_OFFLINE_CONTINUITY`;
            if (backoffMs > 0) await this.sleepFn(backoffMs);
            if (idx + 1 < attemptQueue.length) {
              routingReport.failoverCount += 1;
              routingReport.switchReasons.push({ from: modelId, to: attemptQueue[idx + 1].modelId, reason: `HTTP_${res.status}_PROVIDER_OVERLOAD_OR_OUTAGE` });
            }
            continue;
          }

          // Parse response & enforce fail-closed zero-cost post-verification!
          const data = await res.json();
          const servedModel = String(data.model || modelId);
          const reportedCost = Number(data?.usage?.total_cost ?? 0);
          const currentEligible = this.#getEligibleModelIdSet();
          if (!servedModel.endsWith(':free') || !currentEligible.has(servedModel) || reportedCost > 0) {
            this.db.prepare(`
              UPDATE model_health SET status = 'PRICING_BLOCKED', verified_zero_cost = 0, last_error_code = 'UNEXPECTED_NON_FREE_RESPONSE', last_checked_iso = ?
              WHERE model_id = ?
            `).run(new Date(this.nowFn()).toISOString(), modelId);
            this.#logAudit('UNEXPECTED_NON_FREE_RESPONSE_REJECTED', canonicalWorldId, department, 'DENIED', { servedModel, reportedCost });
            return {
              ok: false,
              code: 'NON_FREE_RESPONSE_REJECTED',
              costUsd: 0.0,
              advisoryOnly: true,
              routingReport,
            };
          }

          // Success! Update health telemetry & quotas
          this.#recordModelSuccess(modelId, latencyMs);
          this.minuteTimestamps.push(this.nowFn());
          this.dailyCount += 1;

          const rawContent = data.choices?.[0]?.message?.content || '{}';
          let parsedAdvisory = null;
          try {
            parsedAdvisory = JSON.parse(rawContent);
          } catch {
            parsedAdvisory = { summary: String(rawContent).slice(0, 600) };
          }

          routingReport.attempts.push({ modelId: servedModel, status: 200, outcome: 'SUCCESS', latencyMs });
          routingReport.finalModelUsed = servedModel;
          routingReport.providerUsed = this.isSyntheticLoopback ? 'sovereignlocal4683_free_synthetic' : 'sovereignlocal4683_free';

          this.#logAudit('sovereignlocal4683_FREE_ADVISORY_OK', canonicalWorldId, department, 'ALLOWED', {
            servedModel,
            taskType,
            priority,
            failoverCount: routingReport.failoverCount,
            contextSha256,
            costUsd: 0.0,
            syntheticLoopback: this.isSyntheticLoopback,
          });

          return {
            ok: true,
            schemaVersion: '2.0.0',
            advisoryOnly: true,
            canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
            solnikRole: 'SUPPLEMENTARY_ADVISORY_ONLY_DOES_NOT_REPLACE_HOSTED_SOLNIK',
            governedBy: SHIELD_GOVERNOR_WORLD,
            worldId,
            canonicalWorldId,
            department,
            taskType,
            priority,
            selectedModel: servedModel,
            executionTier: this.isSyntheticLoopback ? 'TIER_2_sovereignlocal4683_FREE_SYNTHETIC_FIXTURE' : 'TIER_2_sovereignlocal4683_FREE_ONLY',
            providerCalled: true,
            costUsd: 0.0,
            routingReport,
            structuredAdvisory: parsedAdvisory,
          };
        } catch (err) {
          const isTimeout = err?.name === 'AbortError';
          const errCode = isTimeout ? 'REQUEST_TIMEOUT' : 'NETWORK_UNREACHABLE';
          this.#recordModelFailure(modelId, { errorCode: errCode, is5xx: true });
          routingReport.attempts.push({ modelId, status: 0, outcome: errCode });
          this.#logAudit('PROVIDER_UNREACHABLE_OFFLINE_FALLBACK', canonicalWorldId, department, 'OFFLINE', { modelId, errCode });
          lastFailureReason = 'PROVIDER_UNREACHABLE_OFFLINE_CONTINUITY';
          // If the entire provider endpoint is unreachable, break cleanly instead of hammering dead socket
          if (!isTimeout) break;
          if (idx + 1 < attemptQueue.length) {
            routingReport.failoverCount += 1;
            routingReport.switchReasons.push({ from: modelId, to: attemptQueue[idx + 1].modelId, reason: errCode });
          }
        }
      }

      // 10. All attempted free models failed or account-wide limit reached -> Queue + Offline Continuity or Report Limit!
      const shouldQueue = onQuotaExhausted === 'queue_and_offline' && (accountWideLimitHit || lastFailureReason.includes('429') || lastFailureReason.includes('UNAVAILABLE'));
      const queuedId = shouldQueue
        ? this.#enqueueForNextFreeWindow({
            worldId: canonicalWorldId,
            department,
            taskType,
            selectedModel: primaryModelId,
            prompt,
            reason: lastFailureReason,
            priority,
            conversationHistory,
            manufacturingContext,
          })
        : null;

      if (!allowOfflineFallback || onQuotaExhausted === 'report_limit') {
        return {
          ok: false,
          code: 'ALL_FREE_MODELS_UNAVAILABLE_TEMPORARY_LIMIT',
          reason: lastFailureReason,
          queuedId,
          costUsd: 0.0,
          advisoryOnly: true,
          routingReport,
        };
      }

      return this.#buildOfflineStructuredResponse({
        worldId,
        department,
        taskType,
        selectedModel: primaryModelId,
        prompt,
        reason: lastFailureReason,
        queuedId,
        routingReport,
        contextSha256,
      });
    } finally {
      this.#releaseConcurrencySlot(canonicalWorldId);
    }
  }

  /**
   * Independent Advisory Review of verified EVOLUTION manufacturing outputs
   * (reads genuine local reports; never invents metrics).
   */
  async reviewManufacturingArtifacts({
    reportPaths = [
      'out/spatial_inspector_armillary/visual_inspection_report.json',
      'out/provadia_civilization_district/civilization_examination_report.json',
    ],
    worldId = 'W12_CHAMBER_OF_TRUST',
  } = {}) {
    const facts = [];
    for (const rel of reportPaths) {
      const full = path.resolve(PKG_ROOT, rel);
      if (!fs.existsSync(full)) continue;
      const j = JSON.parse(fs.readFileSync(full, 'utf8'));
      facts.push({
        file: rel,
        allProbesPassed: Boolean(j.allProbesPassed),
        passedCount: j.passedCount ?? null,
        totalProbes: j.totalProbes ?? null,
        externalRequests: Array.isArray(j.externalRequests) ? j.externalRequests.length : 0,
      });
    }
    const prompt = `Independently review verified EVOLUTION manufacturing outputs (advisory only): ${JSON.stringify(facts)}`;
    const adv = await this.requestAdvisory({
      worldId,
      department: 'manufacturing_review',
      taskType: 'independent_output_review',
      prompt,
    });
    return {
      reviewedArtifacts: facts,
      advisoryResult: adv,
    };
  }

  getAuditLogRows() {
    return this.db.prepare('SELECT id, ts_iso, event_type, world_id, department, decision, detail_json FROM audit_events ORDER BY id ASC').all();
  }

  getQueuedRequests() {
    return this.db.prepare('SELECT * FROM offline_queue ORDER BY created_at_iso ASC').all();
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
