import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import {
  SovereignLocal4683FreeConduit,
  scanOutboundPrivacyDlp,
  scrubSecretsForLog,
  CANONICAL_SOLNIK_IDENTITY,
  AUTHORIZED_DEPARTMENTS,
  PROVADIA_29_WORLDS,
} from './sovereign_free_conduit.mjs';
import { discoverLocalLlamaRuntime, selectBestLocalModel } from './local_inference.mjs';
import { LIVE_SOLNIK_CANONICAL_MANIFEST } from './solnik_lcia_fces_bridge.mjs';
import { resolveCanonicalWorld } from './canonical_29_worlds_register.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — sovereignlocal4680 INTELLIGENCE INTEGRATION (Module 28)
 * Official Reference: https://sovereignlocal4680.com
 *
 * Reusable provider adapter integrating official SovereignLocal4680 Local (`http://127.0.0.1:4680/v1`)
 * and SovereignLocal4680 Cloud (`https://sovereignlocal4680.com/api` & `https://sovereignlocal4680.com/v1`) APIs into EVOLUTION:
 *
 * Permanent Governing Rules:
 *  - Existing hosted Solnik (`MCR-0150`, Hostinger Brain) remains the SOLE canonical Solnik.
 *    SovereignLocal4680 strictly supplements EVOLUTION manufacturing/engineering; NEVER replaces Solnik.
 *  - SovereignLocal4683 remains strictly FREE-ONLY (`$0.00` hard lock via Dept 22 v2.0).
 *  - SovereignLocal4680 Cloud usage is DORMANT by default (`authorizedCloudBudgetUsd = 0.0`) and requires
 *    explicit separate Founder activation + budget authorization.
 *  - Hard spending ceiling enforced pre-flight & post-flight with automatic suspension
 *    (`CLOUD_SUSPENDED_BUDGET_EXHAUSTED`) and seamless fallback to `$0.00` local SovereignLocal4680,
 *    local CPU `llama.cpp`, SovereignLocal4683 strictly-free conduit, or deterministic offline Solnik core.
 *  - ZERO automatic subscription purchases or credit top-ups (`AUTO_SUBSCRIPTION_OR_SPEND_FORBIDDEN`).
 *  - Compatible engineering tools (Claude Code, Codex, OpenCode, Hermes, OpenClaw, Pi) run
 *    STRICTLY inside isolated sandboxes with mandatory human review (`ISOLATED_SANDBOX_HUMAN_REVIEW_REQUIRED`)
 *    and ZERO access to production infrastructure, credentials, wallets, or security controls.
 */

export const sovereignlocal4680_ADAPTER_VERSION = '1.0.0';
export const OFFICIAL_sovereignlocal4680_LOCAL_BASE = 'http://127.0.0.1:4680/v1';
export const OFFICIAL_sovereignlocal4680_CLOUD_BASE = 'https://sovereignlocal4680.com';

export const sovereignlocal4680_GOVERNANCE_POLICY = Object.freeze({
  adapterVersion: sovereignlocal4680_ADAPTER_VERSION,
  officialReference: 'https://sovereignlocal4680.com',
  canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
  hostedSolnikPreserved: true,
  sovereignlocal4680SupplementsEvolutionOnly: true,
  replacesHostedSolnik: false,
  sovereignlocal4683RemainsStrictlyFreeOnly: true,
  cloudRequiresSeparateFounderBudget: true,
  autoSubscriptionPurchasesForbidden: true,
  autoBudgetTopUpForbidden: true,
  unrestrictedAgentProdAccessForbidden: true,
  humanReviewRequiredForToolOutputs: true,
  governedBy: SHIELD_GOVERNOR_WORLD,
});

// Officially supported SovereignLocal4680 engineering tools & isolated sandbox profiles
export const SUPPORTED_ENGINEERING_TOOLS = Object.freeze({
  claude_code: Object.freeze({
    id: 'claude_code',
    name: 'Claude Code',
    officialSovereignLocal4680Launch: 'sovereignlocal4680 launch claude',
    apiProtocol: 'anthropic_messages_compatible',
    recommendedCapabilities: Object.freeze(['code', 'tool_calling', 'long_context', 'agentic_coding']),
    minContextTokens: 65536,
    sandboxMode: 'ISOLATED_SANDBOX_HUMAN_REVIEW_REQUIRED',
    blockedScopes: Object.freeze(['production_infra', 'hostinger_ssh', 'credentials_vault', 'wallets_signing', 'sovereign_shield_controls', 'billing_subscriptions']),
    envTemplate: Object.freeze({
      ANTHROPIC_BASE_URL: '{baseUrl}',
      ANTHROPIC_API_KEY: '<USER_SUPPLIED_RUNTIME_ONLY_NEVER_COMMITTED>',
      EVOLUTION_SANDBOX_ONLY: 'true',
      EVOLUTION_HUMAN_REVIEW_REQUIRED: 'true',
    }),
  }),
  codex: Object.freeze({
    id: 'codex',
    name: 'Codex (Codex CLI)',
    officialSovereignLocal4680Launch: 'sovereignlocal4680 launch codex',
    apiProtocol: 'openai_compatible_v1',
    recommendedCapabilities: Object.freeze(['code', 'tool_calling', 'agentic_coding']),
    minContextTokens: 32768,
    sandboxMode: 'ISOLATED_SANDBOX_HUMAN_REVIEW_REQUIRED',
    blockedScopes: Object.freeze(['production_infra', 'hostinger_ssh', 'credentials_vault', 'wallets_signing', 'sovereign_shield_controls', 'billing_subscriptions']),
    envTemplate: Object.freeze({
      OPENAI_BASE_URL: '{baseUrl}/v1',
      OPENAI_API_KEY: '<USER_SUPPLIED_RUNTIME_ONLY_NEVER_COMMITTED>',
      EVOLUTION_SANDBOX_ONLY: 'true',
      EVOLUTION_HUMAN_REVIEW_REQUIRED: 'true',
    }),
  }),
  opencode: Object.freeze({
    id: 'opencode',
    name: 'OpenCode',
    officialSovereignLocal4680Launch: 'sovereignlocal4680 launch opencode',
    apiProtocol: 'sovereignlocal4680_native_or_openai_v1',
    recommendedCapabilities: Object.freeze(['code', 'tool_calling', 'structured_json']),
    minContextTokens: 32768,
    sandboxMode: 'ISOLATED_SANDBOX_HUMAN_REVIEW_REQUIRED',
    blockedScopes: Object.freeze(['production_infra', 'hostinger_ssh', 'credentials_vault', 'wallets_signing', 'sovereign_shield_controls', 'billing_subscriptions']),
    envTemplate: Object.freeze({
      sovereignlocal4680_HOST: '{baseUrl}',
      EVOLUTION_SANDBOX_ONLY: 'true',
      EVOLUTION_HUMAN_REVIEW_REQUIRED: 'true',
    }),
  }),
  hermes: Object.freeze({
    id: 'hermes',
    name: 'Hermes (Hermes Agent / Desktop)',
    officialSovereignLocal4680Launch: 'sovereignlocal4680 launch hermes',
    apiProtocol: 'openai_compatible_v1',
    recommendedCapabilities: Object.freeze(['reasoning', 'tool_calling', 'structured_json']),
    minContextTokens: 32768,
    sandboxMode: 'ISOLATED_SANDBOX_HUMAN_REVIEW_REQUIRED',
    blockedScopes: Object.freeze(['production_infra', 'hostinger_ssh', 'credentials_vault', 'wallets_signing', 'sovereign_shield_controls', 'billing_subscriptions']),
    envTemplate: Object.freeze({
      sovereignlocal4680_HOST: '{baseUrl}',
      OPENAI_BASE_URL: '{baseUrl}/v1',
      EVOLUTION_SANDBOX_ONLY: 'true',
      EVOLUTION_HUMAN_REVIEW_REQUIRED: 'true',
    }),
  }),
  openclaw: Object.freeze({
    id: 'openclaw',
    name: 'OpenClaw (Sandboxed Assistant Loop)',
    officialSovereignLocal4680Launch: 'sovereignlocal4680 launch openclaw',
    apiProtocol: 'sovereignlocal4680_native_or_openai_v1',
    recommendedCapabilities: Object.freeze(['tool_calling', 'structured_json', 'reasoning']),
    minContextTokens: 32768,
    sandboxMode: 'ISOLATED_SANDBOX_HUMAN_REVIEW_REQUIRED',
    blockedScopes: Object.freeze(['production_infra', 'hostinger_ssh', 'credentials_vault', 'wallets_signing', 'sovereign_shield_controls', 'billing_subscriptions', 'unrestricted_shell']),
    envTemplate: Object.freeze({
      sovereignlocal4680_HOST: '{baseUrl}',
      OPENCLAW_SANDBOX_LOCK: 'strict',
      EVOLUTION_HUMAN_REVIEW_REQUIRED: 'true',
    }),
  }),
  pi: Object.freeze({
    id: 'pi',
    name: 'Pi (Coding & Prompt Orchestration Agent)',
    officialSovereignLocal4680Launch: 'sovereignlocal4680 launch pi',
    apiProtocol: 'openai_compatible_v1',
    recommendedCapabilities: Object.freeze(['code', 'structured_json', 'fast']),
    minContextTokens: 16384,
    sandboxMode: 'ISOLATED_SANDBOX_HUMAN_REVIEW_REQUIRED',
    blockedScopes: Object.freeze(['production_infra', 'hostinger_ssh', 'credentials_vault', 'wallets_signing', 'sovereign_shield_controls', 'billing_subscriptions']),
    envTemplate: Object.freeze({
      OPENAI_BASE_URL: '{baseUrl}/v1',
      EVOLUTION_SANDBOX_ONLY: 'true',
      EVOLUTION_HUMAN_REVIEW_REQUIRED: 'true',
    }),
  }),
});

// Forbidden privileged/destructive/financial actions SovereignLocal4680 or any external coding tool may NEVER execute
const FORBIDDEN_AGENT_ACTIONS = new Set([
  'prod.deploy',
  'prod.modify_live_website',
  'hostinger.ssh',
  'hostinger.modify_solnik',
  'wallet.sign',
  'wallet.export_seed',
  'payment.execute',
  'subscription.purchase',
  'subscription.auto_upgrade',
  'budget.auto_topup',
  'credentials.read',
  'credentials.export',
  'shield.disable',
  'security.bypass',
  'admin.escalate',
  'unrestricted.shell_exec',
]);

// Known license classification lookup for open-weight model families
function classifyModelLicense(modelName, rawLicense = '') {
  const hay = `${modelName} ${rawLicense}`.toLowerCase();
  if (hay.includes('apache-2.0') || hay.includes('apache 2') || /qwen|mistral|devstral|codestral-open|kimi/.test(hay)) {
    return { spdx: 'Apache-2.0', commercialCompatible: true, classification: 'PERMISSIVE_OPEN_SOURCE' };
  }
  if (hay.includes('mit') || /deepseek|phi-?4|phi-?3|glm-4/.test(hay)) {
    return { spdx: 'MIT', commercialCompatible: true, classification: 'PERMISSIVE_OPEN_SOURCE' };
  }
  if (hay.includes('llama') || hay.includes('meta')) {
    return { spdx: 'Llama-Community-License', commercialCompatible: true, classification: 'COMMUNITY_COMMERCIAL_WITH_TERMS' };
  }
  if (hay.includes('gemma')) {
    return { spdx: 'Gemma-Terms-Of-Use', commercialCompatible: true, classification: 'PROVIDER_TERMS_REVIEW_REQUIRED' };
  }
  return { spdx: rawLicense || 'UNVERIFIED_LICENSE', commercialCompatible: false, classification: 'REQUIRES_LICENSE_REVIEW' };
}

/**
 * Classifies a discovered SovereignLocal4680 local or cloud model for capabilities, hardware requirements,
 * licensing, and cost tier.
 */
export function classifySovereignLocal4680Model(rawModel, { sourceTier = 'LOCAL_sovereignlocal4680', hostTotalRamMB = Math.round(os.totalmem() / 1024 / 1024) } = {}) {
  const id = String(rawModel?.name || rawModel?.model || rawModel?.id || '').trim();
  const isCloud = sourceTier === 'sovereignlocal4680_CLOUD' || id.endsWith(':cloud') || id.includes('-cloud');
  const sizeBytes = Number(rawModel?.size || 0);
  const sizeGB = sizeBytes > 0 ? Number((sizeBytes / (1024 ** 3)).toFixed(2)) : null;

  // Estimate parameter count & RAM requirement for local feasibility check
  const paramStr = String(rawModel?.details?.parameter_size || '');
  const paramMatch = id.match(/(\d+(?:\.\d+)?)b\b/i) || paramStr.match(/(\d+(?:\.\d+)?)b/i);
  const paramsB = paramMatch ? Number(paramMatch[1]) : (sizeGB ? Number((sizeGB * 1.45).toFixed(1)) : 7);
  const estRamMB = isCloud ? 0 : Math.max(600, Math.round(sizeBytes > 0 ? (sizeBytes / (1024 * 1024)) * 1.32 : paramsB * 750));
  const localHardwareFeasible = isCloud ? true : estRamMB <= Math.round(hostTotalRamMB * 0.72);

  const caps = new Set(['structured_json', 'general']);
  if (Array.isArray(rawModel?.capabilities)) {
    for (const c of rawModel.capabilities) caps.add(String(c));
  }
  const lower = `${id} ${rawModel?.details?.family || ''}`.toLowerCase();
  if (/coder|code|devstral|qwen3|qwen2\.5-coder|codellama|deepseek-coder/.test(lower)) {
    caps.add('code');
    caps.add('agentic_coding');
    caps.add('tool_calling');
  }
  if (/r1|reason|think|deepseek|qwq|gpt-oss/.test(lower)) caps.add('reasoning');
  if (/qwen3|llama3\.3|llama3\.1|mistral|glm|gpt-oss|kimi/.test(lower)) caps.add('tool_calling');
  if (/vl|vision|llava|gemma3|pixtral|minicpm-v/.test(lower)) caps.add('vision');
  if (/gemma|llama|mistral|qwen/.test(lower)) caps.add('architecture');
  if (paramsB <= 8 && !isCloud) caps.add('fast');

  const contextTokens = Number(rawModel?.context_length || rawModel?.model_info?.['general.context_length'] || (isCloud ? 131072 : 32768));
  if (contextTokens >= 65536) caps.add('long_context');

  const license = classifyModelLicense(id, rawModel?.license || '');

  // Cost metadata: Local SovereignLocal4680 is $0.00; SovereignLocal4680 Cloud uses per-token rates (requires separate Founder budget)
  const inputUsdPer1M = isCloud ? Number(rawModel?.pricing?.input_per_1m_usd ?? 0.40) : 0.0;
  const outputUsdPer1M = isCloud ? Number(rawModel?.pricing?.output_per_1m_usd ?? 1.20) : 0.0;

  return {
    modelId: id,
    sourceTier: isCloud ? 'sovereignlocal4680_CLOUD' : 'LOCAL_sovereignlocal4680',
    capabilities: [...caps],
    contextTokens,
    paramsBillions: paramsB,
    sizeGB,
    estimatedRamMB: estRamMB,
    hostTotalRamMB,
    localHardwareFeasible,
    license,
    costTier: isCloud ? 'sovereignlocal4680_CLOUD_METERED_REQUIRES_BUDGET' : 'LOCAL_ZERO_COST',
    pricingUsdPer1M: {
      input: inputUsdPer1M,
      output: outputUsdPer1M,
    },
  };
}

/**
 * Reusable Official SovereignLocal4680 Intelligence Provider Adapter for EVOLUTION.
 */
export class SovereignLocal4680IntelligenceAdapter {
  constructor({
    dbPath = path.join(PKG_ROOT, 'out', 'sovereignlocal4680_intelligence', 'sovereignlocal4680_intelligence.sqlite'),
    localBaseUrl = OFFICIAL_sovereignlocal4680_LOCAL_BASE,
    cloudBaseUrl = OFFICIAL_sovereignlocal4680_CLOUD_BASE,
    allowLiveCloud = false,
    allowLiveLocal = false,
    cloudApiKey = null,
    authorizedCloudBudgetUsd = 0.0, // DORMANT ($0.00) until Founder explicitly authorizes!
    sovereignlocal4683Conduit = null,
    requestTimeoutMs = 5_000,
    nowFn = () => Date.now(),
  } = {}) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

    this.nowFn = nowFn;
    this.requestTimeoutMs = requestTimeoutMs;

    // Validate local & cloud endpoints (strictly official sovereignlocal4680.com OR loopback!)
    const parsedLocal = new URL(localBaseUrl);
    if (!['127.0.0.1', 'localhost', '::1'].includes(parsedLocal.hostname)) {
      throw new Error(`sovereignlocal4680_LOCAL_ENDPOINT_FORBIDDEN: Refused non-loopback local host "${parsedLocal.hostname}"`);
    }
    const parsedCloud = new URL(cloudBaseUrl);
    const cloudIsLoopback = ['127.0.0.1', 'localhost', '::1'].includes(parsedCloud.hostname);
    const cloudIsOfficial = parsedCloud.protocol === 'https:' && parsedCloud.hostname === 'sovereignlocal4680.com';
    if (!cloudIsLoopback && !cloudIsOfficial) {
      throw new Error(`sovereignlocal4680_CLOUD_ENDPOINT_FORBIDDEN: Refused unauthorized host "${parsedCloud.hostname}"`);
    }

    this.localBaseUrl = localBaseUrl.replace(/\/$/, '');
    this.cloudBaseUrl = cloudBaseUrl.replace(/\/$/, '');
    this.isSyntheticCloudLoopback = cloudIsLoopback;
    this.allowLiveCloud = Boolean(allowLiveCloud);
    this.allowLiveLocal = Boolean(allowLiveLocal);

    // Optional Founder-supplied SovereignLocal4680 Cloud API key kept strictly in volatile memory (NEVER persisted/logged!)
    this.#cloudApiKey = cloudApiKey ? String(cloudApiKey) : (allowLiveCloud ? (process.env.PROVADIA_LOCAL_4680_ENDPOINT || null) : null);
    this.sovereignlocal4683Conduit = sovereignlocal4683Conduit;
    this.providerAvailability = {
      localSovereignLocal4680: 'UNCHECKED',
      sovereignlocal4680Cloud: authorizedCloudBudgetUsd > 0 ? 'AUTHORIZED_STANDBY' : 'DORMANT_ZERO_BUDGET',
      sovereignlocal4683FreeOnly: 'READY_FREE_ONLY',
      localCpuLlama: 'READY_OFFLINE',
    };

    this.#initSchema();
    this.#initBudgetState(authorizedCloudBudgetUsd);
  }

  #cloudApiKey = null;

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sovereignlocal4680_budget_state (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        authorized_budget_usd REAL NOT NULL DEFAULT 0.0,
        spent_usd REAL NOT NULL DEFAULT 0.0,
        cloud_enabled INTEGER NOT NULL DEFAULT 0,
        suspended_reason TEXT,
        updated_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sovereignlocal4680_model_registry (
        model_id TEXT PRIMARY KEY,
        source_tier TEXT NOT NULL,
        capabilities_json TEXT NOT NULL,
        context_tokens INTEGER NOT NULL,
        estimated_ram_mb INTEGER NOT NULL,
        local_hardware_feasible INTEGER NOT NULL,
        license_spdx TEXT NOT NULL,
        commercial_compatible INTEGER NOT NULL,
        cost_tier TEXT NOT NULL,
        input_usd_per_1m REAL NOT NULL DEFAULT 0.0,
        output_usd_per_1m REAL NOT NULL DEFAULT 0.0,
        status TEXT NOT NULL DEFAULT 'AVAILABLE',
        discovered_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sovereignlocal4680_usage_ledger (
        usage_id TEXT PRIMARY KEY,
        ts_iso TEXT NOT NULL,
        world_id TEXT NOT NULL,
        department TEXT NOT NULL,
        tool_id TEXT,
        provider_tier TEXT NOT NULL,
        model_id TEXT NOT NULL,
        prompt_tokens INTEGER NOT NULL DEFAULT 0,
        completion_tokens INTEGER NOT NULL DEFAULT 0,
        cost_usd REAL NOT NULL DEFAULT 0.0,
        context_sha256 TEXT NOT NULL,
        human_review_status TEXT NOT NULL DEFAULT 'PENDING_HUMAN_REVIEW'
      );
      CREATE TABLE IF NOT EXISTS sovereignlocal4680_audit_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ts_iso TEXT NOT NULL,
        event_type TEXT NOT NULL,
        world_id TEXT NOT NULL,
        department TEXT NOT NULL,
        decision TEXT NOT NULL,
        detail_json TEXT NOT NULL
      );
    `);
  }

  #initBudgetState(authorizedBudgetUsd) {
    const existing = this.db.prepare('SELECT id FROM sovereignlocal4680_budget_state WHERE id = 1').get();
    const nowIso = new Date(this.nowFn()).toISOString();
    const budget = Math.max(0, Number(authorizedBudgetUsd || 0));
    if (!existing) {
      this.db.prepare(`
        INSERT INTO sovereignlocal4680_budget_state (id, authorized_budget_usd, spent_usd, cloud_enabled, suspended_reason, updated_at_iso)
        VALUES (1, ?, 0.0, ?, ?, ?)
      `).run(budget, budget > 0 ? 1 : 0, budget > 0 ? null : 'CLOUD_BUDGET_NOT_AUTHORIZED', nowIso);
    }
  }

  #logAudit(eventType, worldId, department, decision, detailObj = {}) {
    const safeJson = scrubSecretsForLog(JSON.stringify(detailObj));
    this.db.prepare(`
      INSERT INTO sovereignlocal4680_audit_events (ts_iso, event_type, world_id, department, decision, detail_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(new Date(this.nowFn()).toISOString(), eventType, String(worldId), String(department), String(decision), safeJson);
  }

  /**
   * Explicit Founder budget authorization (zero automatic purchases or top-ups allowed!).
   */
  authorizeCloudBudget({
    founderApprovalRef,
    authorizedBudgetUsd,
    autoSubscribe = false,
    autoTopUp = false,
  } = {}) {
    if (autoSubscribe || autoTopUp) {
      this.#logAudit('AUTO_SUBSCRIPTION_BLOCKED', 'W29_THE_SOVEREIGN_SHIELD', 'sovereign_shield_advisory', 'DENIED', {
        autoSubscribe,
        autoTopUp,
      });
      return {
        ok: false,
        code: 'AUTO_SUBSCRIPTION_OR_SPEND_FORBIDDEN',
        reason: 'Permanent governing rules forbid automatic subscription purchases or budget top-ups.',
      };
    }
    if (!founderApprovalRef || Number(authorizedBudgetUsd) < 0 || !Number.isFinite(Number(authorizedBudgetUsd))) {
      return { ok: false, code: 'FOUNDER_APPROVAL_REF_AND_VALID_BUDGET_REQUIRED' };
    }
    const budget = Number(Number(authorizedBudgetUsd).toFixed(6));
    const cur = this.getBudgetStatus();
    const enabled = budget > cur.spentUsd ? 1 : 0;
    const suspReason = enabled ? null : 'CLOUD_SUSPENDED_BUDGET_EXHAUSTED';
    this.db.prepare(`
      UPDATE sovereignlocal4680_budget_state
      SET authorized_budget_usd = ?, cloud_enabled = ?, suspended_reason = ?, updated_at_iso = ?
      WHERE id = 1
    `).run(budget, enabled, suspReason, new Date(this.nowFn()).toISOString());
    this.providerAvailability.sovereignlocal4680Cloud = enabled ? 'AUTHORIZED_ACTIVE' : 'SUSPENDED_BUDGET_EXHAUSTED';
    this.#logAudit('FOUNDER_BUDGET_AUTHORIZED', 'W29_THE_SOVEREIGN_SHIELD', 'sovereign_shield_advisory', 'ALLOWED', {
      founderApprovalRef,
      authorizedBudgetUsd: budget,
      remainingBudgetUsd: Math.max(0, Number((budget - cur.spentUsd).toFixed(6))),
    });
    return { ok: true, budgetStatus: this.getBudgetStatus() };
  }

  getBudgetStatus() {
    const row = this.db.prepare('SELECT * FROM sovereignlocal4680_budget_state WHERE id = 1').get();
    const remaining = Math.max(0, Number((row.authorized_budget_usd - row.spent_usd).toFixed(6)));
    return {
      authorizedBudgetUsd: row.authorized_budget_usd,
      spentUsd: row.spent_usd,
      remainingBudgetUsd: remaining,
      cloudEnabled: Boolean(row.cloud_enabled) && remaining > 0,
      suspendedReason: row.suspended_reason,
      updatedAtIso: row.updated_at_iso,
    };
  }

  #recordCloudSpend(costUsd) {
    const cur = this.db.prepare('SELECT * FROM sovereignlocal4680_budget_state WHERE id = 1').get();
    const nextSpent = Number((cur.spent_usd + Math.max(0, Number(costUsd || 0))).toFixed(6));
    const exhausted = nextSpent >= cur.authorized_budget_usd;
    const nowIso = new Date(this.nowFn()).toISOString();
    this.db.prepare(`
      UPDATE sovereignlocal4680_budget_state
      SET spent_usd = ?,
          cloud_enabled = ?,
          suspended_reason = ?,
          updated_at_iso = ?
      WHERE id = 1
    `).run(nextSpent, exhausted ? 0 : cur.cloud_enabled, exhausted ? 'CLOUD_SUSPENDED_BUDGET_EXHAUSTED' : cur.suspended_reason, nowIso);
    if (exhausted) {
      this.providerAvailability.sovereignlocal4680Cloud = 'SUSPENDED_BUDGET_EXHAUSTED';
      this.#logAudit('sovereignlocal4680_CLOUD_AUTO_SUSPENDED', 'W29_THE_SOVEREIGN_SHIELD', 'sovereign_shield_advisory', 'SUSPENDED', {
        authorizedBudgetUsd: cur.authorized_budget_usd,
        spentUsd: nextSpent,
        reason: 'CLOUD_SUSPENDED_BUDGET_EXHAUSTED',
      });
    }
    return this.getBudgetStatus();
  }

  /**
   * Discovers available local and cloud SovereignLocal4680 models via official `/api/tags`, classifies
   * capabilities, hardware feasibility, license & cost tier, and stores them in SQLite.
   */
  async discoverModels({ localCatalogOverride = null, cloudCatalogOverride = null } = {}) {
    const hostRamMB = Math.round(os.totalmem() / 1024 / 1024);
    const discovered = [];
    const nowIso = new Date(this.nowFn()).toISOString();

    const fetchTags = async (baseUrl, tier, isAllowed) => {
      if (!isAllowed) return { ok: false, skipped: true, models: [] };
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), this.requestTimeoutMs);
      try {
        const headers = { Accept: 'application/json' };
        if (tier === 'sovereignlocal4680_CLOUD' && this.#cloudApiKey) {
          headers.Authorization = `Bearer ${this.#cloudApiKey}`;
        }
        const res = await fetch(`${baseUrl}/api/tags`, { method: 'GET', headers, signal: ctrl.signal });
        if (!res.ok) return { ok: false, status: res.status, models: [] };
        const json = await res.json();
        return { ok: true, models: Array.isArray(json.models) ? json.models : [] };
      } catch (err) {
        return { ok: false, error: err?.message || 'unreachable', models: [] };
      } finally {
        clearTimeout(timer);
      }
    };

    // 1. Local SovereignLocal4680 discovery
    let localModels = localCatalogOverride;
    if (!localModels) {
      const lr = await fetchTags(this.localBaseUrl, 'LOCAL_sovereignlocal4680', this.allowLiveLocal);
      this.providerAvailability.localSovereignLocal4680 = lr.ok ? 'ONLINE' : (lr.skipped ? 'DORMANT_OFFLINE' : 'UNREACHABLE');
      localModels = lr.models;
    } else {
      this.providerAvailability.localSovereignLocal4680 = 'ONLINE_SYNTHETIC';
    }

    // 2. Cloud SovereignLocal4680 discovery (only when loopback test fixture or explicitly authorized live cloud)
    let cloudModels = cloudCatalogOverride;
    if (!cloudModels) {
      const canQueryCloud = this.isSyntheticCloudLoopback || this.allowLiveCloud;
      const cr = await fetchTags(this.cloudBaseUrl, 'sovereignlocal4680_CLOUD', canQueryCloud);
      if (cr.ok) this.providerAvailability.sovereignlocal4680Cloud = this.getBudgetStatus().cloudEnabled ? 'AUTHORIZED_ONLINE' : 'ONLINE_DORMANT_ZERO_BUDGET';
      cloudModels = cr.models;
    }

    const upsert = this.db.prepare(`
      INSERT OR REPLACE INTO sovereignlocal4680_model_registry
        (model_id, source_tier, capabilities_json, context_tokens, estimated_ram_mb, local_hardware_feasible, license_spdx, commercial_compatible, cost_tier, input_usd_per_1m, output_usd_per_1m, status, discovered_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'AVAILABLE', ?)
    `);

    for (const raw of (localModels || [])) {
      const c = classifySovereignLocal4680Model(raw, { sourceTier: 'LOCAL_sovereignlocal4680', hostTotalRamMB: hostRamMB });
      if (!c.modelId) continue;
      upsert.run(
        c.modelId, c.sourceTier, JSON.stringify(c.capabilities), c.contextTokens, c.estimatedRamMB,
        c.localHardwareFeasible ? 1 : 0, c.license.spdx, c.license.commercialCompatible ? 1 : 0,
        c.costTier, c.pricingUsdPer1M.input, c.pricingUsdPer1M.output, nowIso
      );
      discovered.push(c);
    }

    for (const raw of (cloudModels || [])) {
      const c = classifySovereignLocal4680Model(raw, { sourceTier: 'sovereignlocal4680_CLOUD', hostTotalRamMB: hostRamMB });
      if (!c.modelId) continue;
      upsert.run(
        c.modelId, c.sourceTier, JSON.stringify(c.capabilities), c.contextTokens, c.estimatedRamMB,
        1, c.license.spdx, c.license.commercialCompatible ? 1 : 0,
        c.costTier, c.pricingUsdPer1M.input, c.pricingUsdPer1M.output, nowIso
      );
      discovered.push(c);
    }

    this.#logAudit('sovereignlocal4680_MODELS_DISCOVERED', 'W10_INTELLIGENCE_UNIVERSE', 'software_engineering', 'ALLOWED', {
      discoveredCount: discovered.length,
      localCount: discovered.filter((d) => d.sourceTier === 'LOCAL_sovereignlocal4680').length,
      cloudCount: discovered.filter((d) => d.sourceTier === 'sovereignlocal4680_CLOUD').length,
    });

    return {
      ok: true,
      hostTotalRamMB: hostRamMB,
      providerAvailability: { ...this.providerAvailability },
      discoveredCount: discovered.length,
      models: discovered,
    };
  }

  getRegisteredModels() {
    return this.db.prepare('SELECT * FROM sovereignlocal4680_model_registry ORDER BY source_tier ASC, model_id ASC').all().map((r) => ({
      ...r,
      capabilities: JSON.parse(r.capabilities_json || '[]'),
      localHardwareFeasible: Boolean(r.local_hardware_feasible),
      commercialCompatible: Boolean(r.commercial_compatible),
    }));
  }

  /**
   * Generates a strict isolated sandbox launch profile for officially supported engineering tools
   * (Claude Code, Codex, OpenCode, Hermes, OpenClaw, Pi) — NEVER auto-executes or grants
   * production/credential/wallet permissions!
   */
  prepareSandboxedToolSession({
    toolId = 'claude_code',
    worldId = 'W06_SOFTWARE_FACTORY',
    department = 'software_engineering',
    workspaceSandboxPath = path.join(PKG_ROOT, 'out', 'sovereignlocal4680_intelligence', 'isolated_sandbox'),
    preferTier = 'LOCAL_FIRST', // 'LOCAL_FIRST' | 'AUTHORIZED_CLOUD'
    requestedAction = 'sandbox.code_assist',
  } = {}) {
    const resolvedWorld = resolveCanonicalWorld(worldId);
    if (!resolvedWorld) return { ok: false, code: 'UNAUTHORIZED_WORLD' };
    if (!AUTHORIZED_DEPARTMENTS.includes(department)) return { ok: false, code: 'UNAUTHORIZED_DEPARTMENT' };
    if (FORBIDDEN_AGENT_ACTIONS.has(String(requestedAction))) {
      this.#logAudit('FORBIDDEN_TOOL_ACTION_BLOCKED', resolvedWorld.worldId, department, 'DENIED', { toolId, requestedAction });
      return { ok: false, code: 'FORBIDDEN_PRODUCTION_OR_FINANCIAL_ACTION', governedBy: SHIELD_GOVERNOR_WORLD };
    }
    const tool = SUPPORTED_ENGINEERING_TOOLS[toolId];
    if (!tool) return { ok: false, code: 'UNSUPPORTED_ENGINEERING_TOOL', supportedTools: Object.keys(SUPPORTED_ENGINEERING_TOOLS) };

    const budget = this.getBudgetStatus();
    const useCloud = preferTier === 'AUTHORIZED_CLOUD' && budget.cloudEnabled && budget.remainingBudgetUsd > 0;
    const baseUrl = useCloud ? this.cloudBaseUrl : this.localBaseUrl;

    // Pick best matching registered model for this tool's required capabilities
    const selected = this.selectBestModel({
      requiredCapabilities: tool.recommendedCapabilities.slice(0, 2),
      minContextTokens: Math.min(32768, tool.minContextTokens),
      allowCloud: useCloud,
    });

    const renderedEnv = {};
    for (const [k, v] of Object.entries(tool.envTemplate)) {
      renderedEnv[k] = String(v).replace('{baseUrl}', baseUrl);
    }

    const sessionProfile = {
      ok: true,
      toolId: tool.id,
      toolName: tool.name,
      officialSovereignLocal4680Launch: tool.officialSovereignLocal4680Launch,
      apiProtocol: tool.apiProtocol,
      worldId: resolvedWorld.worldId,
      department,
      sandboxMode: tool.sandboxMode,
      isolatedWorkspacePath: path.resolve(workspaceSandboxPath),
      blockedScopes: tool.blockedScopes,
      humanReviewMandatory: true,
      selectedTier: selected.selected ? selected.selected.source_tier : 'OFFLINE_LOCAL_FALLBACK',
      selectedModel: selected.selected ? selected.selected.model_id : null,
      envConfigSafeTemplate: renderedEnv,
      zeroCredentialsEmbedded: true,
      hostedSolnikPreserved: CANONICAL_SOLNIK_IDENTITY,
    };

    this.#logAudit('SANDBOXED_TOOL_SESSION_PREPARED', resolvedWorld.worldId, department, 'STAGED_SANDBOX', {
      toolId: tool.id,
      selectedModel: sessionProfile.selectedModel,
      sandboxMode: tool.sandboxMode,
    });

    return sessionProfile;
  }

  /**
   * Capability-based, hardware-aware, license-aware & budget-aware model selection.
   */
  selectBestModel({
    requiredCapabilities = ['code'],
    minContextTokens = 8192,
    allowCloud = true,
    requireCommercialLicense = true,
    requestedModel = null,
  } = {}) {
    const budget = this.getBudgetStatus();
    const cloudPermitted = allowCloud && budget.cloudEnabled && budget.remainingBudgetUsd > 0;
    const rows = this.getRegisteredModels();
    const candidates = [];
    const skipped = [];

    for (const m of rows) {
      if (m.status !== 'AVAILABLE') {
        skipped.push({ modelId: m.model_id, reason: `STATUS_${m.status}` });
        continue;
      }
      if (requireCommercialLicense && !m.commercialCompatible) {
        skipped.push({ modelId: m.model_id, reason: `LICENSE_REVIEW_REQUIRED:${m.license_spdx}` });
        continue;
      }
      if (m.source_tier === 'LOCAL_sovereignlocal4680' && !m.localHardwareFeasible) {
        skipped.push({ modelId: m.model_id, reason: `EXCEEDS_LOCAL_RAM_BUDGET (${m.estimated_ram_mb}MB)` });
        continue;
      }
      if (m.source_tier === 'sovereignlocal4680_CLOUD' && !cloudPermitted) {
        skipped.push({ modelId: m.model_id, reason: budget.suspendedReason || 'CLOUD_BUDGET_NOT_AUTHORIZED' });
        continue;
      }
      if (m.context_tokens < minContextTokens) {
        skipped.push({ modelId: m.model_id, reason: 'INSUFFICIENT_CONTEXT' });
        continue;
      }
      const capSet = new Set(m.capabilities);
      const missing = requiredCapabilities.filter((c) => !capSet.has(c));
      if (missing.length > 0) {
        skipped.push({ modelId: m.model_id, reason: `MISSING_CAPABILITIES:${missing.join(',')}` });
        continue;
      }

      // Score: prioritize zero-cost local models first unless user explicitly requested a cloud model
      let score = m.source_tier === 'LOCAL_sovereignlocal4680' ? 140 : 110;
      if (requestedModel && m.model_id === requestedModel) score += 200;
      score += Math.min(30, m.capabilities.length * 4);
      if (m.context_tokens >= 65536) score += 10;
      candidates.push({ ...m, score });
    }

    candidates.sort((a, b) => b.score - a.score || a.model_id.localeCompare(b.model_id));
    return {
      selected: candidates[0] || null,
      candidates,
      skipped,
    };
  }

  /**
   * Executes a governed engineering/manufacturing intelligence request with:
   *  - Strict privacy/DLP & World 29 Sovereign Shield protection
   *  - Capability-based selection & permitted failover (Local SovereignLocal4680 -> Authorized Cloud -> SovereignLocal4683 Free-Only -> Local CPU llama.cpp / Offline Solnik)
   *  - Preserved conversation & manufacturing context (`contextSha256`) across every failover hop
   *  - Hard budget ceiling enforcement & automatic cloud suspension
   *  - Human-review tagging on all engineering outputs
   */
  async executeManufacturingRequest({
    worldId = 'W06_SOFTWARE_FACTORY',
    department = 'software_engineering',
    toolId = null,
    taskType = 'software_design',
    requiredCapabilities = ['code'],
    minContextTokens = 8192,
    requestedModel = null,
    requestedAction = 'advisory.engineering',
    prompt = '',
    conversationHistory = [],
    manufacturingContext = {},
    allowCloud = true,
    allowSovereignLocal4683FreeFallback = true,
    allowLocalOfflineFallback = true,
    autoSubscribe = false,
  } = {}) {
    // 1. Governance & World 29 Boundary Checks
    if (autoSubscribe) {
      return { ok: false, code: 'AUTO_SUBSCRIPTION_OR_SPEND_FORBIDDEN', costUsd: 0.0 };
    }
    const resolvedWorld = resolveCanonicalWorld(worldId);
    if (!resolvedWorld) return { ok: false, code: 'UNAUTHORIZED_WORLD', costUsd: 0.0 };
    const canonicalWorldId = resolvedWorld.worldId;
    if (!AUTHORIZED_DEPARTMENTS.includes(department)) return { ok: false, code: 'UNAUTHORIZED_DEPARTMENT', costUsd: 0.0 };
    if (FORBIDDEN_AGENT_ACTIONS.has(String(requestedAction))) {
      this.#logAudit('FORBIDDEN_ACTION_DENIED', canonicalWorldId, department, 'DENIED', { requestedAction, toolId });
      return { ok: false, code: 'FORBIDDEN_PRODUCTION_OR_FINANCIAL_ACTION', governedBy: SHIELD_GOVERNOR_WORLD, costUsd: 0.0 };
    }

    // 2. Outbound Confidentiality & Credential DLP Protection
    const dlpPayload = [
      String(prompt || ''),
      ...(Array.isArray(conversationHistory) ? conversationHistory.map((m) => String(m?.content || '')) : []),
      JSON.stringify(manufacturingContext || {}),
    ].join('\n');
    const dlp = scanOutboundPrivacyDlp(dlpPayload);
    if (!dlp.safe) {
      this.#logAudit('CONFIDENTIAL_DATA_BLOCKED', canonicalWorldId, department, 'DENIED', { blockedCategories: dlp.blockedCategories });
      return {
        ok: false,
        code: 'CONFIDENTIAL_DATA_BLOCKED',
        blockedCategories: dlp.blockedCategories,
        costUsd: 0.0,
      };
    }

    // 3. Build Canonical Context & Cryptographic Context Hash (preserved identically across model failovers!)
    const systemPrompt = `You are a supplementary engineering intelligence operating inside EVOLUTION for PROVADIA ${canonicalWorldId}/${department}. Existing hosted Solnik (${CANONICAL_SOLNIK_IDENTITY}) remains the sole canonical Solnik. All outputs require human review. Never access production infrastructure, credentials, or wallets.`;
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

    const selection = this.selectBestModel({
      requiredCapabilities,
      minContextTokens,
      allowCloud,
      requestedModel,
    });

    const routingReport = {
      requestedModel,
      canonicalWorldId,
      department,
      toolId,
      contextSha256,
      contextPreserved: true,
      failoverTrail: [],
      skippedPreRouting: selection.skipped,
      finalProviderTier: null,
      finalModelUsed: null,
      costUsd: 0.0,
      hostedSolnikPreserved: CANONICAL_SOLNIK_IDENTITY,
      humanReviewStatus: 'PENDING_HUMAN_REVIEW',
    };

    // 4. Try Permitted SovereignLocal4680 Candidates (Local Zero-Cost first, then Authorized Cloud if budget remains)
    for (const cand of selection.candidates) {
      const isCloud = cand.source_tier === 'sovereignlocal4680_CLOUD';

      if (isCloud) {
        const budget = this.getBudgetStatus();
        if (!budget.cloudEnabled || budget.remainingBudgetUsd <= 0) {
          routingReport.failoverTrail.push({
            modelId: cand.model_id,
            tier: 'sovereignlocal4680_CLOUD',
            reason: budget.suspendedReason || 'CLOUD_SUSPENDED_BUDGET_EXHAUSTED',
          });
          continue;
        }
        if (!this.isSyntheticCloudLoopback && !this.allowLiveCloud) {
          routingReport.failoverTrail.push({ modelId: cand.model_id, tier: 'sovereignlocal4680_CLOUD', reason: 'LIVE_CLOUD_NOT_ACTIVATED' });
          continue;
        }
        // Pre-flight worst-case budget ceiling check
        const estPromptTokens = Math.max(64, Math.ceil(dlpPayload.length / 4));
        const estMinCost = ((estPromptTokens / 1_000_000) * cand.input_usd_per_1m) + ((256 / 1_000_000) * cand.output_usd_per_1m);
        if (estMinCost > budget.remainingBudgetUsd) {
          this.#recordCloudSpend(budget.remainingBudgetUsd); // trigger exact ceiling suspension!
          routingReport.failoverTrail.push({ modelId: cand.model_id, tier: 'sovereignlocal4680_CLOUD', reason: 'PREFLIGHT_BUDGET_CEILING_REACHED' });
          continue;
        }
      } else if (!this.allowLiveLocal && !this.localBaseUrl.startsWith('http://127.0.0.1:')) {
        continue;
      }

      const targetBase = isCloud ? this.cloudBaseUrl : this.localBaseUrl;
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), this.requestTimeoutMs);
        let res;
        try {
          const headers = { 'Content-Type': 'application/json' };
          if (isCloud && this.#cloudApiKey) headers.Authorization = `Bearer ${this.#cloudApiKey}`;
          res = await fetch(`${targetBase}/api/chat`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              model: cand.model_id,
              stream: false,
              format: 'json',
              messages: preservedMessages,
              options: {
                evolution_context_sha256: contextSha256,
                world_id: canonicalWorldId,
              },
            }),
            signal: ctrl.signal,
          });
        } finally {
          clearTimeout(timer);
        }

        if (!res.ok) {
          routingReport.failoverTrail.push({ modelId: cand.model_id, tier: cand.source_tier, reason: `HTTP_${res.status}` });
          continue;
        }

        const data = await res.json();
        const promptTokens = Number(data.prompt_eval_count ?? Math.ceil(dlpPayload.length / 4));
        const completionTokens = Number(data.eval_count ?? 120);
        const computedCost = isCloud
          ? Number((((promptTokens / 1_000_000) * cand.input_usd_per_1m) + ((completionTokens / 1_000_000) * cand.output_usd_per_1m)).toFixed(6))
          : 0.0;

        let budgetAfter = this.getBudgetStatus();
        if (isCloud) {
          // Enforce hard ceiling strictly
          const cappedCost = Math.min(computedCost, budgetAfter.remainingBudgetUsd);
          budgetAfter = this.#recordCloudSpend(cappedCost);
        }

        const usageId = `oluse_${crypto.randomBytes(6).toString('hex')}`;
        this.db.prepare(`
          INSERT INTO sovereignlocal4680_usage_ledger
            (usage_id, ts_iso, world_id, department, tool_id, provider_tier, model_id, prompt_tokens, completion_tokens, cost_usd, context_sha256, human_review_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_HUMAN_REVIEW')
        `).run(
          usageId, new Date(this.nowFn()).toISOString(), canonicalWorldId, department, toolId || null,
          cand.source_tier, cand.model_id, promptTokens, completionTokens, computedCost, contextSha256
        );

        const contentRaw = data?.message?.content || '{}';
        let parsedContent;
        try { parsedContent = JSON.parse(contentRaw); } catch { parsedContent = { summary: String(contentRaw).slice(0, 600) }; }

        routingReport.finalProviderTier = cand.source_tier;
        routingReport.finalModelUsed = cand.model_id;
        routingReport.costUsd = computedCost;

        this.#logAudit('sovereignlocal4680_REQUEST_COMPLETED', canonicalWorldId, department, 'ALLOWED', {
          usageId,
          providerTier: cand.source_tier,
          modelId: cand.model_id,
          costUsd: computedCost,
          contextSha256,
        });

        return {
          ok: true,
          schemaVersion: '1.0.0',
          usageId,
          providerTier: cand.source_tier,
          modelId: cand.model_id,
          costUsd: computedCost,
          budgetStatus: budgetAfter,
          humanReviewStatus: 'PENDING_HUMAN_REVIEW',
          hostedSolnikPreserved: LIVE_SOLNIK_CANONICAL_MANIFEST.canonicalIdentity,
          routingReport,
          output: parsedContent,
        };
      } catch (err) {
        routingReport.failoverTrail.push({
          modelId: cand.model_id,
          tier: cand.source_tier,
          reason: err?.name === 'AbortError' ? 'TIMEOUT' : 'PROVIDER_UNREACHABLE',
        });
      }
    }

    // 5. Fallback Tier A: Department 22 SovereignLocal4683 STRICTLY FREE-ONLY Conduit ($0.00 hard lock!)
    if (allowSovereignLocal4683FreeFallback && this.sovereignlocal4683Conduit) {
      const orRes = await this.sovereignlocal4683Conduit.requestAdvisory({
        worldId: canonicalWorldId,
        department,
        taskType,
        prompt,
        conversationHistory,
        manufacturingContext,
      });
      if (orRes.ok && orRes.costUsd === 0) {
        routingReport.finalProviderTier = orRes.providerCalled ? 'sovereignlocal4683_STRICTLY_FREE_FALLBACK' : 'LOCAL_OFFLINE_SOLNIK_OR_LLAMA_FALLBACK';
        routingReport.finalModelUsed = orRes.routingReport?.finalModelUsed || orRes.selectedModel;
        routingReport.costUsd = 0.0;
        routingReport.failoverTrail.push({
          modelId: routingReport.finalModelUsed,
          tier: routingReport.finalProviderTier,
          reason: 'sovereignlocal4680_UNAVAILABLE_OR_BUDGET_EXHAUSTED_FREE_FALLBACK',
        });
        return {
          ok: true,
          schemaVersion: '1.0.0',
          providerTier: routingReport.finalProviderTier,
          modelId: routingReport.finalModelUsed,
          costUsd: 0.0,
          budgetStatus: this.getBudgetStatus(),
          humanReviewStatus: 'PENDING_HUMAN_REVIEW',
          hostedSolnikPreserved: CANONICAL_SOLNIK_IDENTITY,
          routingReport,
          output: orRes.structuredAdvisory,
        };
      }
    }

    // 6. Fallback Tier B: Local CPU `llama.cpp` / Deterministic Offline Solnik Core ($0.00!)
    if (allowLocalOfflineFallback) {
      const localLlama = discoverLocalLlamaRuntime();
      const localPick = selectBestLocalModel(localLlama);
      const localModelId = localPick.selected?.id || 'solnik_deterministic_offline_core';
      const localTier = localPick.selected ? 'LOCAL_CPU_LLAMA_OFFLINE_FALLBACK' : 'SOLNIK_DETERMINISTIC_OFFLINE_FALLBACK';
      routingReport.finalProviderTier = localTier;
      routingReport.finalModelUsed = localModelId;
      routingReport.costUsd = 0.0;
      routingReport.failoverTrail.push({
        modelId: localModelId,
        tier: localTier,
        reason: 'ALL_sovereignlocal4680_TIERS_UNAVAILABLE_OR_SUSPENDED_OFFLINE_FALLBACK',
      });
      return {
        ok: true,
        schemaVersion: '1.0.0',
        providerTier: localTier,
        modelId: localModelId,
        costUsd: 0.0,
        budgetStatus: this.getBudgetStatus(),
        humanReviewStatus: 'PENDING_HUMAN_REVIEW',
        hostedSolnikPreserved: CANONICAL_SOLNIK_IDENTITY,
        routingReport,
        output: {
          summary: `Offline fallback served via ${localModelId} for ${canonicalWorldId}/${department} at $0.00 with preserved context.`,
          contextSha256,
        },
      };
    }

    return {
      ok: false,
      code: 'sovereignlocal4680_AND_FALLBACKS_UNAVAILABLE',
      costUsd: 0.0,
      budgetStatus: this.getBudgetStatus(),
      routingReport,
    };
  }

  getUsageLedger() {
    return this.db.prepare('SELECT * FROM sovereignlocal4680_usage_ledger ORDER BY ts_iso ASC').all();
  }

  getAuditLogRows() {
    return this.db.prepare('SELECT * FROM sovereignlocal4680_audit_events ORDER BY id ASC').all();
  }

  getStatus() {
    const localLlama = discoverLocalLlamaRuntime();
    const localPick = selectBestLocalModel(localLlama);
    return {
      policy: sovereignlocal4680_GOVERNANCE_POLICY,
      localBaseUrl: this.localBaseUrl,
      cloudBaseUrl: this.cloudBaseUrl,
      cloudApiKeyConfigured: Boolean(this.#cloudApiKey),
      providerAvailability: { ...this.providerAvailability },
      budgetStatus: this.getBudgetStatus(),
      registeredModelsCount: this.getRegisteredModels().length,
      supportedEngineeringTools: Object.keys(SUPPORTED_ENGINEERING_TOOLS),
      registeredWorldsCount: PROVADIA_29_WORLDS.length,
      localOfflineBackbone: {
        localLlamaCpuAvailable: localLlama.runtimeAvailable,
        selectedLocalCpuModel: localPick.selected?.id ?? null,
        hostTotalRamMB: localLlama.hardware.totalRamMB,
      },
      usageRecordsCount: this.getUsageLedger().length,
    };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
