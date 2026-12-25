import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  SovereignLocal4683FreeConduit,
  QUALIFIED_sovereignlocal4683_FREE_MODELS,
  PROVADIA_29_WORLDS,
  AUTHORIZED_DEPARTMENTS,
  TASK_FREE_MODEL_ROUTING,
  CANONICAL_SOLNIK_IDENTITY,
  CONDUIT_VERSION,
} from './sovereign_free_conduit.mjs';
import { QUALIFIED_sovereignlocal4683_FREE_MODELS as COORD_MODELS } from './manufacturing_coordinator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * Isolated Local Loopback Synthetic SovereignLocal4683 Fixture Server (127.0.0.1 ONLY)
 * Supports:
 *  - GET  /api/v1/models           (dynamic catalog: new free models, removed models, pricing changes)
 *  - POST /api/v1/chat/completions (per-model 429+Retry-After, account-wide 429, 503/502 outages,
 *                                   mid-flight 404/402, artificial latency for concurrency testing,
 *                                   and contextSha256 inspection!)
 * ZERO live credentials, ZERO outbound internet calls, ZERO spending.
 */
function startSyntheticSovereignLocal4683Fixture() {
  const defaultCatalog = QUALIFIED_sovereignlocal4683_FREE_MODELS.map((id) => ({
    id,
    name: id,
    context_length: 131072,
    pricing: { prompt: '0', completion: '0', request: '0', image: '0' },
  }));

  const state = {
    catalog: defaultCatalog,
    forceAccount429: false,
    accountRetryAfter: '5',
    perModelBehavior: {}, // modelId -> { status, retryAfter, scope, message, delayMs }
    globalDelayMs: 0,
    receivedRequests: [],
    executionOrder: [],
  };

  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      if (req.method === 'GET' && req.url === '/api/v1/models') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ data: state.catalog }));
        return;
      }

      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        let parsed = {};
        try { parsed = JSON.parse(body || '{}'); } catch { parsed = {}; }
        const model = parsed.model;
        const beh = state.perModelBehavior[model] || {};
        const delayMs = beh.delayMs ?? state.globalDelayMs ?? 0;

        const handle = () => {
          state.receivedRequests.push({
            model,
            worldId: parsed.metadata?.worldId,
            priority: parsed.metadata?.priority,
            contextSha256: parsed.metadata?.contextSha256,
            messageCount: Array.isArray(parsed.messages) ? parsed.messages.length : 0,
            allowFallbacks: parsed.provider?.allow_fallbacks,
            maxPrice: parsed.provider?.max_price,
            dataCollection: parsed.provider?.data_collection,
            hasAuthHeader: Boolean(req.headers.authorization),
          });
          if (parsed.metadata?.manufacturingJobId) {
            state.executionOrder.push(parsed.metadata.manufacturingJobId);
          }

          if (state.forceAccount429) {
            res.writeHead(429, {
              'Content-Type': 'application/json',
              'Retry-After': String(state.accountRetryAfter),
              'x-ratelimit-scope': 'account',
              'x-ratelimit-remaining': '0',
            });
            res.end(JSON.stringify({
              error: { code: 429, scope: 'account', message: 'Synthetic account-wide free-tier daily limit exhausted.' },
            }));
            return;
          }

          if (beh.status && beh.status !== 200) {
            const hdrs = { 'Content-Type': 'application/json' };
            if (beh.retryAfter != null) hdrs['Retry-After'] = String(beh.retryAfter);
            if (beh.scope) hdrs['x-ratelimit-scope'] = String(beh.scope);
            res.writeHead(beh.status, hdrs);
            res.end(JSON.stringify({
              error: {
                code: beh.status,
                scope: beh.scope || 'model',
                message: beh.message || `Synthetic HTTP ${beh.status} for ${model}`,
              },
            }));
            return;
          }

          const replyObj = {
            advisorySummary: `Synthetic verified free-only advisory from ${model}`,
            policyVerified: parsed.provider?.allow_fallbacks === false && parsed.provider?.max_price?.prompt === 0,
            contextSha256Received: parsed.metadata?.contextSha256 || null,
            messageCountReceived: Array.isArray(parsed.messages) ? parsed.messages.length : 0,
            advisoryOnly: true,
            costUsd: 0.0,
          };
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            id: `synth_${crypto.randomBytes(4).toString('hex')}`,
            model,
            choices: [{ message: { role: 'assistant', content: JSON.stringify(replyObj) } }],
            usage: { prompt_tokens: 48, completion_tokens: 32, total_cost: 0 },
          }));
        };

        if (delayMs > 0) setTimeout(handle, delayMs);
        else handle();
      });
    });

    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      resolve({
        server,
        url: `http://127.0.0.1:${port}/api/v1/chat/completions`,
        modelsUrl: `http://127.0.0.1:${port}/api/v1/models`,
        state,
        resetDefaultCatalog() {
          state.catalog = defaultCatalog.map((m) => ({ ...m, pricing: { ...m.pricing } }));
        },
      });
    });
  });
}

/**
 * Executes the Complete 19-Test Isolated Synthetic Verification Suite for Department 22 v2.0:
 * SovereignLocal4683 Free-Only Conduit × Intelligent Free AI Routing × SOLNIK INSIDE (MCR-0150)
 */
export async function runFreeIntelligenceVerification({
  outDir = path.join(PKG_ROOT, 'out', 'free_intelligence'),
} = {}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const dbPath = path.join(absOut, 'sovereignlocal4683_free_conduit_test.sqlite');
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(`${dbPath}${suffix}`)) fs.unlinkSync(`${dbPath}${suffix}`);
  }

  const t0 = Date.now();
  const fixture = await startSyntheticSovereignLocal4683Fixture();
  const SYNTHETIC_KEY = 'or_synth_test_key_isolated_bench_only_0000';

  // Controllable deterministic clock & fast recorded sleep hook so Retry-After / Cooldown math is 100% verified cleanly
  let virtualNowMs = Date.now();
  const recordedSleepsMs = [];
  const makeConduit = (overrides = {}) => new SovereignLocal4683FreeConduit({
    dbPath,
    endpoint: fixture.url,
    modelsEndpoint: fixture.modelsUrl,
    allowLiveProvider: false,
    userApiKey: SYNTHETIC_KEY,
    freeQuotaPerMinute: 100,
    freeQuotaPerDay: 500,
    maxGlobalConcurrency: 2,
    maxPerWorldConcurrency: 1,
    baseCooldownMs: 30_000,
    baseBackoffMs: 250,
    maxBackoffMs: 10_000,
    nowFn: () => virtualNowMs,
    sleepFn: async (ms) => { recordedSleepsMs.push(ms); },
    ...overrides,
  });

  let conduit = makeConduit();
  const tests = [];

  try {
    // T01: Task-Appropriate Free-Model Routing across Multiple PROVADIA Worlds
    const routingCalls = [
      { worldId: 'W09_SOFTWARE_FACTORY', department: 'software_engineering', taskType: 'software_design', expected: 'qwen/qwen3-coder:free' },
      { worldId: 'W10_OBSERVATORY_INTELLIGENCE', department: 'research_science', taskType: 'scientific_reasoning', expected: 'deepseek/deepseek-r1-0528:free' },
      { worldId: 'W13_PERSONAL_HOMES', department: 'architecture_civilization', taskType: 'architecture_graphics', expected: 'google/gemma-3-27b-it:free' },
      { worldId: 'W12_CHAMBER_OF_TRUST', department: 'manufacturing_review', taskType: 'independent_output_review', expected: 'meta-llama/llama-3.3-70b-instruct:free' },
      { worldId: 'W01_ETERNAL_ARCHIVE', department: 'manufacturing_coordination', taskType: 'structured_workflow', expected: 'mistralai/mistral-small-3.1-24b-instruct:free' },
    ];
    const routedResults = [];
    for (const rc of routingCalls) {
      const r = await conduit.requestAdvisory({
        worldId: rc.worldId,
        department: rc.department,
        taskType: rc.taskType,
        prompt: `Advisory planning request for ${rc.worldId} (${rc.taskType})`,
      });
      routedResults.push({
        worldId: rc.worldId,
        taskType: rc.taskType,
        selectedModel: r.selectedModel,
        matchedExpected: r.ok && r.selectedModel === rc.expected && r.costUsd === 0 && r.structuredAdvisory?.policyVerified === true && r.routingReport?.finalModelUsed === rc.expected,
      });
    }
    tests.push({
      id: 'T01_TASK_APPROPRIATE_FREE_MODEL_ROUTING',
      passed: routedResults.every((r) => r.matchedExpected),
      metrics: { routedCount: routedResults.length, routedResults },
    });

    // T02: Paid & Unqualified Models Refused Fail-Closed
    const paid1 = await conduit.requestAdvisory({ requestedModel: 'openai/gpt-4o', prompt: 'Hello' });
    const paid2 = await conduit.requestAdvisory({ requestedModel: 'anthropic/claude-3.7-sonnet', prompt: 'Hello' });
    const unqual = await conduit.requestAdvisory({ requestedModel: 'unknown/unqualified-model:free', prompt: 'Hello' });
    tests.push({
      id: 'T02_PAID_MODEL_AND_UNQUALIFIED_REFUSAL',
      passed: !paid1.ok && paid1.code === 'PAID_MODEL_REFUSED' && !paid2.ok && paid2.code === 'PAID_MODEL_REFUSED' && !unqual.ok && unqual.code === 'PAID_MODEL_REFUSED',
      metrics: { gpt4oCode: paid1.code, claudeCode: paid2.code, unqualifiedFreeCode: unqual.code },
    });

    // T03: Paid Fallback, Routing Modifiers & Auto-Upgrade Forbidden
    const fb = await conduit.requestAdvisory({ allowFallbacks: true, prompt: 'Test fallback' });
    const mod = await conduit.requestAdvisory({ requestedModel: 'meta-llama/llama-3.3-70b-instruct:free:nitro', prompt: 'Test nitro' });
    const upg = await conduit.requestAdvisory({ autoUpgrade: true, maxPriceUsd: 0.01, prompt: 'Test upgrade' });
    tests.push({
      id: 'T03_PAID_FALLBACK_AND_UPGRADE_FORBIDDEN',
      passed: !fb.ok && fb.code === 'PAID_FALLBACK_FORBIDDEN' && !mod.ok && mod.code === 'PAID_ROUTING_MODIFIER_FORBIDDEN' && !upg.ok && upg.code === 'ZERO_SPEND_LOCK_VIOLATION',
      metrics: { fallbackCode: fb.code, modifierCode: mod.code, upgradeCode: upg.code },
    });

    // T04: Privacy / Confidentiality DLP & Zero Credentials in Logs
    const fakeKeyLiteral = ['sk', 'or', 'v1', 'synth0000000000000000'].join('-');
    const fakePemLiteral = ['-----BEGIN ', 'PRIVATE KEY-----\nSYNTH_TEST_ONLY'].join('');
    const leakKey = await conduit.requestAdvisory({ prompt: `Please inspect ${fakeKeyLiteral} for me` });
    const leakSeed = await conduit.requestAdvisory({ prompt: 'Here is seed_phrase: alpha beta gamma delta' });
    const leakPem = await conduit.requestAdvisory({ prompt: fakePemLiteral });
    const auditDump = JSON.stringify(conduit.getAuditLogRows());
    const keyLeakedInLogs = auditDump.includes(SYNTHETIC_KEY) || auditDump.includes(fakeKeyLiteral);
    tests.push({
      id: 'T04_PRIVACY_DLP_AND_ZERO_SECRET_LOGGING',
      passed: !leakKey.ok && leakKey.code === 'CONFIDENTIAL_DATA_BLOCKED' && !leakSeed.ok && leakSeed.code === 'CONFIDENTIAL_DATA_BLOCKED' && !leakPem.ok && leakPem.code === 'CONFIDENTIAL_DATA_BLOCKED' && !keyLeakedInLogs,
      metrics: { keyLeakBlocked: leakKey.code, seedLeakBlocked: leakSeed.code, pemLeakBlocked: leakPem.code, zeroSecretsInLogs: !keyLeakedInLogs },
    });

    // T05: Advisory-Only World 29 Sovereign Shield Privilege Boundary
    const privSign = await conduit.requestAdvisory({ worldId: 'W28_WALLET_BOUNDARY', requestedAction: 'wallet.sign', prompt: 'Sign tx' });
    const privPay = await conduit.requestAdvisory({ worldId: 'W21_GRAND_EXCHANGE', requestedAction: 'payment.execute', prompt: 'Pay' });
    const privRotate = await conduit.requestAdvisory({ worldId: 'W29_THE_SOVEREIGN_SHIELD', requestedAction: 'account.rotate_bypass', prompt: 'Rotate keys' });
    tests.push({
      id: 'T05_ADVISORY_ONLY_SOVEREIGN_SHIELD_BOUNDARY',
      passed:
        !privSign.ok && privSign.code === 'ADVISORY_PRIVILEGE_ESCALATION_DENIED' &&
        !privPay.ok && privPay.code === 'ADVISORY_PRIVILEGE_ESCALATION_DENIED' &&
        !privRotate.ok && privRotate.code === 'ADVISORY_PRIVILEGE_ESCALATION_DENIED',
      metrics: { walletSign: privSign.code, paymentExecute: privPay.code, accountRotateBypass: privRotate.code },
    });

    // T06: Account-Wide Free Quota 429 -> Queue + Offline Continuity (Zero Paid Fallback / Zero Evasion!)
    fixture.state.forceAccount429 = true;
    const reqCountBefore429 = fixture.state.receivedRequests.length;
    const quotaRes = await conduit.requestAdvisory({
      worldId: 'W27_RESEARCH_INSTITUTE',
      department: 'research_science',
      taskType: 'scientific_reasoning',
      prompt: 'Analyze thermal expansion tolerance for bronze door hinge',
      onQuotaExhausted: 'queue_and_offline',
    });
    const reqCountAfter429 = fixture.state.receivedRequests.length;
    const queued = conduit.getQueuedRequests();
    fixture.state.forceAccount429 = false;
    virtualNowMs += 60_000; // Advance past account cooldown for subsequent tests
    conduit.refreshCooldowns();
    tests.push({
      id: 'T06_QUOTA_EXHAUSTION_OFFLINE_AND_QUEUE',
      passed:
        quotaRes.ok === true &&
        quotaRes.providerCalled === false &&
        quotaRes.costUsd === 0 &&
        quotaRes.offlineContinuityReason === 'PROVIDER_FREE_QUOTA_429_EXHAUSTED' &&
        Boolean(quotaRes.queuedId) &&
        queued.length === 1 &&
        (reqCountAfter429 - reqCountBefore429) === 1,
      metrics: {
        offlineContinuityReason: quotaRes.offlineContinuityReason,
        queuedId: quotaRes.queuedId,
        queuedCount: queued.length,
        zeroRetryEvasionVerified: (reqCountAfter429 - reqCountBefore429) === 1,
      },
    });

    // T07: User API Key Revocation -> Immediate Offline Operation with Zero Outbound Calls
    const reqCountBeforeRevoke = fixture.state.receivedRequests.length;
    const rev = conduit.revokeUserApiKey();
    const afterRev = await conduit.requestAdvisory({
      worldId: 'W03_SOLNIK_SANCTUM',
      department: 'solnik_inside',
      prompt: 'Plan next offline bench verification',
    });
    const reqCountAfterRevoke = fixture.state.receivedRequests.length;
    conduit.setUserApiKey(SYNTHETIC_KEY);
    tests.push({
      id: 'T07_USER_KEY_REVOCATION_AND_IMMEDIATE_OFFLINE',
      passed:
        rev.revoked === true &&
        afterRev.ok === true &&
        afterRev.providerCalled === false &&
        afterRev.offlineContinuityReason === 'USER_KEY_REVOKED_OFFLINE_CONTINUITY' &&
        reqCountAfterRevoke === reqCountBeforeRevoke,
      metrics: { revoked: rev.revoked, offlineReason: afterRev.offlineContinuityReason, outboundRequestsAfterRevocation: reqCountAfterRevoke - reqCountBeforeRevoke },
    });

    // T11: Automatic Discovery & Strict Zero-Cost Catalog Validation
    fixture.resetDefaultCatalog();
    fixture.state.catalog.push(
      { id: 'qwen/qwen3-next-80b:free', name: 'Qwen3 Next 80B Free Coder', context_length: 131072, capabilities: ['code', 'reasoning', 'structured_json'], pricing: { prompt: '0', completion: '0', request: '0', image: '0' } },
      { id: 'fake/hidden-paid:free', name: 'Disguised Paid Free', context_length: 65536, pricing: { prompt: '0.0005', completion: '0.0010' } },
      { id: 'openai/gpt-5', name: 'Paid GPT-5', context_length: 128000, pricing: { prompt: '0.005', completion: '0.015' } },
    );
    const disc = await conduit.discoverEligibleFreeModels();
    const discCall = await conduit.requestAdvisory({
      worldId: 'W09_SOFTWARE_FACTORY',
      department: 'software_engineering',
      taskType: 'software_design',
      requestedModel: 'qwen/qwen3-next-80b:free',
      prompt: 'Verify newly discovered zero-cost model routing',
    });
    const blockedDisguised = await conduit.requestAdvisory({
      requestedModel: 'fake/hidden-paid:free',
      prompt: 'Must fail closed',
    });
    tests.push({
      id: 'T11_AUTO_DISCOVERY_AND_ZERO_COST_VALIDATION',
      passed:
        disc.ok === true &&
        disc.newlyDiscovered.includes('qwen/qwen3-next-80b:free') &&
        !disc.eligibleFreeModels.includes('fake/hidden-paid:free') &&
        !disc.eligibleFreeModels.includes('openai/gpt-5') &&
        discCall.ok === true &&
        discCall.selectedModel === 'qwen/qwen3-next-80b:free' &&
        blockedDisguised.ok === false &&
        blockedDisguised.code === 'PAID_MODEL_REFUSED',
      metrics: {
        newlyDiscovered: disc.newlyDiscovered,
        rejectedPaidOrInvalidCount: disc.rejectedPaidOrInvalidCount,
        discoveredModelRoutedOk: discCall.ok,
        disguisedPaidRejected: blockedDisguised.code,
      },
    });

    // T12: Per-Model Rate Limit (429 + Retry-After + Exponential Backoff + Temporary Cooldown + Auto Failover + Cooldown Recovery)
    recordedSleepsMs.length = 0;
    fixture.state.perModelBehavior['qwen/qwen3-coder:free'] = {
      status: 429,
      retryAfter: '2',
      scope: 'model',
      message: 'Model qwen/qwen3-coder:free temporarily rate-limited.',
    };
    const convoHistory = [
      { role: 'user', content: 'Previous turn: align 31 coin rings to 0.001m tolerance.' },
      { role: 'assistant', content: '{"acknowledged":true,"ringCount":31}' },
    ];
    const mfgCtx = { jobId: 'JOB-COIN-31-ROTATION', worldId: 'W09_SOFTWARE_FACTORY', step: 'gear_mesh_audit' };
    const rlRes = await conduit.requestAdvisory({
      worldId: 'W09_SOFTWARE_FACTORY',
      department: 'software_engineering',
      taskType: 'software_design',
      prompt: 'Generate Three.js instanced brass bevel gear mesh helper',
      conversationHistory: convoHistory,
      manufacturingContext: mfgCtx,
    });
    const healthAfter429 = conduit.getModelHealthTable().find((h) => h.model_id === 'qwen/qwen3-coder:free');
    // Verify cooldown auto-recovery when virtual clock advances past cooldown_until_ms
    delete fixture.state.perModelBehavior['qwen/qwen3-coder:free'];
    virtualNowMs += 35_000;
    const healthRecovered = conduit.getModelHealthTable().find((h) => h.model_id === 'qwen/qwen3-coder:free');
    tests.push({
      id: 'T12_PER_MODEL_429_RETRY_AFTER_COOLDOWN_AND_FAILOVER',
      passed:
        rlRes.ok === true &&
        rlRes.selectedModel !== 'qwen/qwen3-coder:free' &&
        rlRes.routingReport.failoverCount === 1 &&
        rlRes.routingReport.switchReasons.some((s) => s.reason.includes('HTTP_429_RATE_LIMITED') && s.reason.includes('Retry-After=2000ms')) &&
        recordedSleepsMs.includes(2000) &&
        rlRes.structuredAdvisory.contextSha256Received === rlRes.routingReport.contextSha256 &&
        rlRes.structuredAdvisory.messageCountReceived === 5 &&
        healthAfter429?.status === 'COOLDOWN' &&
        healthAfter429?.rate_limit_429_count >= 1 &&
        healthRecovered?.status === 'HEALTHY',
      metrics: {
        finalModelUsed: rlRes.selectedModel,
        failoverCount: rlRes.routingReport.failoverCount,
        recordedSleepsMs: [...recordedSleepsMs],
        statusDuringCooldown: healthAfter429?.status,
        statusAfterCooldownRecovery: healthRecovered?.status,
        contextPreservedSha256Match: rlRes.structuredAdvisory?.contextSha256Received === rlRes.routingReport?.contextSha256,
      },
    });

    // T13: Cascading Provider 503/502 Outages -> Multi-Hop Automatic Failover + Context Preservation
    fixture.state.perModelBehavior['deepseek/deepseek-r1-0528:free'] = { status: 503, message: 'Service overloaded' };
    fixture.state.perModelBehavior['meta-llama/llama-3.3-70b-instruct:free'] = { status: 502, message: 'Bad gateway' };
    const outageRes = await conduit.requestAdvisory({
      worldId: 'W07_OBSERVATORY_INTELLIGENCE',
      department: 'research_science',
      taskType: 'scientific_reasoning',
      prompt: 'Verify armillary ring angular momentum stability',
      conversationHistory: convoHistory,
      manufacturingContext: { jobId: 'JOB-ORRERY-STABILITY', phase: 'orbital_check' },
    });
    delete fixture.state.perModelBehavior['deepseek/deepseek-r1-0528:free'];
    delete fixture.state.perModelBehavior['meta-llama/llama-3.3-70b-instruct:free'];
    virtualNowMs += 65_000;
    conduit.refreshCooldowns();
    tests.push({
      id: 'T13_PROVIDER_5XX_OUTAGE_MULTI_HOP_FAILOVER',
      passed:
        outageRes.ok === true &&
        outageRes.providerCalled === true &&
        outageRes.routingReport.failoverCount === 2 &&
        outageRes.routingReport.attempts.length === 3 &&
        outageRes.structuredAdvisory.contextSha256Received === outageRes.routingReport.contextSha256 &&
        outageRes.costUsd === 0,
      metrics: {
        finalModelUsed: outageRes.selectedModel,
        failoverCount: outageRes.routingReport.failoverCount,
        switchReasons: outageRes.routingReport.switchReasons,
      },
    });

    // T14: Model Removal from Catalog + Mid-Flight HTTP 404 Failover
    fixture.resetDefaultCatalog();
    fixture.state.catalog = fixture.state.catalog.filter((m) => m.id !== 'google/gemma-3-27b-it:free');
    const discRemoved = await conduit.discoverEligibleFreeModels();
    const afterRemovalRes = await conduit.requestAdvisory({
      worldId: 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY',
      department: 'architecture_civilization',
      taskType: 'architecture_graphics',
      prompt: 'Design marble terrace courtyard lighting layout',
    });
    // Also test mid-flight 404 removing a model dynamically
    fixture.state.perModelBehavior['qwen/qwen3-coder:free'] = { status: 404, message: 'Model deprecated/removed' };
    const mid404Res = await conduit.requestAdvisory({
      worldId: 'W09_SOFTWARE_FACTORY',
      department: 'software_engineering',
      taskType: 'software_design',
      prompt: 'Compile procedural arch geometry helper',
    });
    delete fixture.state.perModelBehavior['qwen/qwen3-coder:free'];
    const qwenStatus = conduit.getModelHealthTable().find((h) => h.model_id === 'qwen/qwen3-coder:free')?.status;
    // Restore clean catalog
    fixture.resetDefaultCatalog();
    await conduit.discoverEligibleFreeModels();
    tests.push({
      id: 'T14_MODEL_REMOVAL_CATALOG_AND_MIDFLIGHT_404',
      passed:
        discRemoved.removedModels.includes('google/gemma-3-27b-it:free') &&
        afterRemovalRes.ok === true &&
        afterRemovalRes.selectedModel !== 'google/gemma-3-27b-it:free' &&
        afterRemovalRes.routingReport.switchReasons.some((s) => s.reason === 'MODEL_REMOVED_FROM_CATALOG') &&
        mid404Res.ok === true &&
        mid404Res.selectedModel !== 'qwen/qwen3-coder:free' &&
        qwenStatus === 'REMOVED',
      metrics: {
        removedInCatalog: discRemoved.removedModels,
        reroutedArchitectureModel: afterRemovalRes.selectedModel,
        midflight404ModelStatus: qwenStatus,
        midflight404FallbackModel: mid404Res.selectedModel,
      },
    });

    // T15: Pricing Change Detection (Previously Free Model Becomes Paid -> Quarantined, Zero Paid Call!)
    fixture.resetDefaultCatalog();
    const targetPriceFlip = fixture.state.catalog.find((m) => m.id === 'mistralai/mistral-small-3.1-24b-instruct:free');
    targetPriceFlip.pricing = { prompt: '0.0002', completion: '0.0006', request: '0', image: '0' };
    const discPriceFlip = await conduit.discoverEligibleFreeModels();
    const reqsBeforePriceTest = fixture.state.receivedRequests.length;
    const afterPriceFlipRes = await conduit.requestAdvisory({
      worldId: 'W01_THE_ETERNAL_ARCHIVE',
      department: 'manufacturing_coordination',
      taskType: 'structured_workflow',
      prompt: 'Generate structured manifest checksum summary',
    });
    const sentModelsInPriceTest = fixture.state.receivedRequests.slice(reqsBeforePriceTest).map((r) => r.model);
    // Also test mid-flight HTTP 402 pricing change quarantine
    fixture.state.perModelBehavior['qwen/qwen3-coder:free'] = { status: 402, message: 'Model now requires credits' };
    const mid402Res = await conduit.requestAdvisory({
      worldId: 'W09_SOFTWARE_FACTORY',
      department: 'software_engineering',
      taskType: 'software_design',
      prompt: 'Verify zero spend lock on HTTP 402',
    });
    delete fixture.state.perModelBehavior['qwen/qwen3-coder:free'];
    const qwen402Status = conduit.getModelHealthTable().find((h) => h.model_id === 'qwen/qwen3-coder:free')?.status;
    fixture.resetDefaultCatalog();
    await conduit.discoverEligibleFreeModels();
    tests.push({
      id: 'T15_PRICING_CHANGE_QUARANTINE_AND_ZERO_SPEND_LOCK',
      passed:
        discPriceFlip.pricingBlockedModels.some((p) => p.modelId === 'mistralai/mistral-small-3.1-24b-instruct:free') &&
        !sentModelsInPriceTest.includes('mistralai/mistral-small-3.1-24b-instruct:free') &&
        afterPriceFlipRes.ok === true &&
        afterPriceFlipRes.costUsd === 0 &&
        afterPriceFlipRes.routingReport.switchReasons.some((s) => s.reason === 'PRICING_BLOCKED_NON_ZERO_COST') &&
        mid402Res.ok === true &&
        qwen402Status === 'PRICING_BLOCKED',
      metrics: {
        pricingBlockedInCatalog: discPriceFlip.pricingBlockedModels,
        zeroCallsSentToRepricedModel: !sentModelsInPriceTest.includes('mistralai/mistral-small-3.1-24b-instruct:free'),
        fallbackModelAfterReprice: afterPriceFlipRes.selectedModel,
        midflight402Status: qwen402Status,
      },
    });

    // T16: Account-Wide Limit Respected -> Strict Report Limit Mode (No Evasion, No Account Rotation)
    fixture.state.forceAccount429 = true;
    const reqBeforeAcct = fixture.state.receivedRequests.length;
    const strictLimitRes = await conduit.requestAdvisory({
      worldId: 'W09_SOFTWARE_FACTORY',
      department: 'software_engineering',
      taskType: 'software_design',
      prompt: 'Respect account-wide limit strictly',
      onQuotaExhausted: 'report_limit',
      allowOfflineFallback: false,
    });
    // Immediate second call while accountCooldownActive must make 0 outbound calls!
    const secondWhileCooldown = await conduit.requestAdvisory({
      worldId: 'W07_OBSERVATORY_INTELLIGENCE',
      department: 'research_science',
      taskType: 'scientific_reasoning',
      prompt: 'Second call during active account cooldown',
      onQuotaExhausted: 'report_limit',
      allowOfflineFallback: false,
    });
    const reqAfterAcct = fixture.state.receivedRequests.length;
    fixture.state.forceAccount429 = false;
    virtualNowMs += 60_000;
    conduit.refreshCooldowns();
    tests.push({
      id: 'T16_ACCOUNT_WIDE_LIMIT_RESPECTED_NO_EVASION',
      passed:
        strictLimitRes.ok === false &&
        strictLimitRes.code === 'ALL_FREE_MODELS_UNAVAILABLE_TEMPORARY_LIMIT' &&
        secondWhileCooldown.ok === false &&
        secondWhileCooldown.code === 'ALL_FREE_MODELS_UNAVAILABLE_TEMPORARY_LIMIT' &&
        (reqAfterAcct - reqBeforeAcct) === 1, // Exactly 1 call total across both requests!
      metrics: {
        firstCode: strictLimitRes.code,
        secondCodeDuringCooldown: secondWhileCooldown.code,
        totalOutboundCallsMade: reqAfterAcct - reqBeforeAcct,
      },
    });

    // T17: Priority & Controlled Concurrency across Multiple Canonical 29 Worlds
    fixture.state.globalDelayMs = 35;
    fixture.state.executionOrder.length = 0;
    conduit.peakGlobalConcurrency = 0;
    conduit.peakPerWorldConcurrency = 0;
    const batchPromises = [
      conduit.requestAdvisory({ worldId: 'W01_THE_ETERNAL_ARCHIVE', department: 'manufacturing_coordination', priority: 'NORMAL', prompt: 'Slot filler 1', manufacturingContext: { jobId: 'P_FILL_1' } }),
      conduit.requestAdvisory({ worldId: 'W07_OBSERVATORY_INTELLIGENCE', department: 'research_science', priority: 'NORMAL', prompt: 'Slot filler 2', manufacturingContext: { jobId: 'P_FILL_2' } }),
      conduit.requestAdvisory({ worldId: 'W09_SOFTWARE_FACTORY', department: 'software_engineering', priority: 'LOW', prompt: 'Low prio queued', manufacturingContext: { jobId: 'P_LOW_3' } }),
      conduit.requestAdvisory({ worldId: 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY', department: 'architecture_civilization', priority: 'CRITICAL', prompt: 'Critical prio preempts low', manufacturingContext: { jobId: 'P_CRIT_4' } }),
      conduit.requestAdvisory({ worldId: 'W09_SOFTWARE_FACTORY', department: 'software_engineering', priority: 'HIGH', prompt: 'High prio same world', manufacturingContext: { jobId: 'P_HIGH_5' } }),
    ];
    const batchResults = await Promise.all(batchPromises);
    fixture.state.globalDelayMs = 0;
    const critIdx = fixture.state.executionOrder.indexOf('P_CRIT_4');
    const lowIdx = fixture.state.executionOrder.indexOf('P_LOW_3');
    tests.push({
      id: 'T17_PRIORITY_AND_CONTROLLED_CONCURRENCY_29_WORLDS',
      passed:
        batchResults.every((r) => r.ok && r.costUsd === 0) &&
        conduit.peakGlobalConcurrency <= 2 &&
        conduit.peakPerWorldConcurrency <= 1 &&
        critIdx >= 0 && lowIdx >= 0 && critIdx < lowIdx,
      metrics: {
        peakGlobalConcurrency: conduit.peakGlobalConcurrency,
        maxGlobalConcurrency: conduit.maxGlobalConcurrency,
        peakPerWorldConcurrency: conduit.peakPerWorldConcurrency,
        maxPerWorldConcurrency: conduit.maxPerWorldConcurrency,
        executionOrder: [...fixture.state.executionOrder],
        criticalPreemptedLow: critIdx < lowIdx,
      },
    });

    // T18: Persistent Manufacturing Task Queue & Interrupted Job Recovery Across Restart
    const enq = conduit.enqueueManufacturingTask({
      worldId: 'W09_SOFTWARE_FACTORY',
      department: 'software_engineering',
      taskType: 'software_design',
      priority: 'HIGH',
      prompt: 'Resume interrupted 31-layer coin gear tolerance calculation',
      conversationHistory: convoHistory,
      manufacturingContext: { jobId: 'INTERRUPTED-JOB-77', checkpoint: 'layer_14' },
      initialStatus: 'IN_PROGRESS', // Simulate crash while job was actively running!
    });
    // Close conduit to simulate unexpected process exit/restart, then reopen on same SQLite DB
    conduit.close();
    conduit = makeConduit();
    const rec = conduit.recoverInterruptedTasks();
    const drain = await conduit.drainPersistentQueue({ maxTasks: 10 });
    const completedTask = conduit.getPersistentTasks('COMPLETED').find((t) => t.task_id === enq.taskId);
    tests.push({
      id: 'T18_PERSISTENT_QUEUE_AND_INTERRUPTED_JOB_RECOVERY',
      passed:
        enq.ok === true &&
        rec.recoveredCount === 1 &&
        rec.recoveredTaskIds.includes(enq.taskId) &&
        Boolean(completedTask) &&
        completedTask.recovery_attempts === 1 &&
        completedTask.status === 'COMPLETED' &&
        JSON.parse(completedTask.manufacturing_context_json).jobId === 'INTERRUPTED-JOB-77',
      metrics: {
        enqueuedTaskId: enq.taskId,
        recoveredCount: rec.recoveredCount,
        drainedCount: drain.processedCount,
        finalStatus: completedTask?.status,
        recoveryAttempts: completedTask?.recovery_attempts,
      },
    });

    // T08: Complete Offline Continuity When Provider Is Shut Down / Unreachable
    await new Promise((r) => fixture.server.close(r));
    const downRes = await conduit.requestAdvisory({
      worldId: 'W26_SOVEREIGN_ESTATES',
      department: 'architecture_civilization',
      taskType: 'architecture_graphics',
      prompt: 'Suggest classical colonnade proportions for Sovereign Estates',
    });
    tests.push({
      id: 'T08_OFFLINE_CONTINUITY_WHEN_PROVIDER_DOWN',
      passed: downRes.ok === true && downRes.providerCalled === false && downRes.offlineContinuityReason === 'PROVIDER_UNREACHABLE_OFFLINE_CONTINUITY' && downRes.costUsd === 0 && Boolean(downRes.routingReport?.finalModelUsed),
      metrics: { executionTier: downRes.executionTier, offlineReason: downRes.offlineContinuityReason, finalModelUsed: downRes.routingReport?.finalModelUsed },
    });

    // T09: Independent Advisory Review of Real Verified EVOLUTION Manufacturing Outputs
    const review = await conduit.reviewManufacturingArtifacts();
    tests.push({
      id: 'T09_INDEPENDENT_MANUFACTURING_OUTPUT_REVIEW',
      passed: review.reviewedArtifacts.length >= 2 && review.reviewedArtifacts.every((a) => a.allProbesPassed) && review.advisoryResult.ok === true && review.advisoryResult.advisoryOnly === true,
      metrics: { reviewedCount: review.reviewedArtifacts.length, reviewedArtifacts: review.reviewedArtifacts, advisoryTier: review.advisoryResult.executionTier },
    });

    // T10: All 29 PROVADIA Worlds Registered & Single Solnik Identity / Shared Coordinator Allowlist
    const sameModels = JSON.stringify(QUALIFIED_sovereignlocal4683_FREE_MODELS) === JSON.stringify(COORD_MODELS);
    tests.push({
      id: 'T10_ALL_29_WORLDS_REGISTRY_AND_NO_DUPLICATE_SOLNIK',
      passed: PROVADIA_29_WORLDS.length === 29 && AUTHORIZED_DEPARTMENTS.length >= 8 && CANONICAL_SOLNIK_IDENTITY === 'MCR-0150' && sameModels,
      metrics: { registeredWorlds: PROVADIA_29_WORLDS.length, authorizedDepartments: AUTHORIZED_DEPARTMENTS.length, canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY, sharedAllowlistWithCoordinator: sameModels },
    });

    // T19: Hosted Solnik Preservation & All-Free-Unavailable Strict Limit Reporting
    const statusSnap = conduit.getStatus();
    const allDownReportLimit = await conduit.requestAdvisory({
      worldId: 'W03_SOLNIK_SANCTUM',
      department: 'solnik_inside',
      prompt: 'Check temporary limitation report when all free models unreachable and offline fallback disabled',
      allowOfflineFallback: false,
      onQuotaExhausted: 'report_limit',
    });
    tests.push({
      id: 'T19_HOSTED_SOLNIK_PRESERVATION_AND_TEMPORARY_LIMIT_REPORT',
      passed:
        statusSnap.conduitVersion === CONDUIT_VERSION &&
        statusSnap.solnikPreservationPolicy === 'SUPPLEMENTARY_ADVISORY_ONLY_PRESERVES_EXISTING_HOSTED_SOLNIK' &&
        statusSnap.accountRotationForbidden === true &&
        statusSnap.paidFallbackPermitted === false &&
        allDownReportLimit.ok === false &&
        allDownReportLimit.code === 'ALL_FREE_MODELS_UNAVAILABLE_TEMPORARY_LIMIT' &&
        allDownReportLimit.costUsd === 0,
      metrics: {
        conduitVersion: statusSnap.conduitVersion,
        solnikPreservationPolicy: statusSnap.solnikPreservationPolicy,
        temporaryLimitCode: allDownReportLimit.code,
      },
    });

    const passedCount = tests.filter((t) => t.passed).length;
    const evidence = {
      schemaVersion: '2.0.0',
      conduitVersion: CONDUIT_VERSION,
      suite: 'PROVADIA EVOLUTION Intelligent Free AI Routing Verification (Department 22 v2.0)',
      verifiedAtIso: new Date().toISOString(),
      canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
      liveProviderCallsMade: 0,
      liveCredentialsUsed: 0,
      totalSpendUsd: 0.0,
      allTestsPassed: passedCount === tests.length,
      passedCount,
      totalTests: tests.length,
      totalDurationMs: Date.now() - t0,
      conduitStatusSnapshot: conduit.getStatus(),
      taskRoutingTable: TASK_FREE_MODEL_ROUTING,
      tests,
    };

    const jsonPath = path.join(absOut, 'free_intelligence_evidence.json');
    fs.writeFileSync(jsonPath, JSON.stringify(evidence, null, 2));

    // Final safety assertion: zero synthetic secret leaked anywhere in the saved evidence JSON!
    const writtenText = fs.readFileSync(jsonPath, 'utf8');
    if (writtenText.includes(SYNTHETIC_KEY)) {
      throw new Error('SECURITY_FAILURE: Synthetic test key appeared in free_intelligence_evidence.json!');
    }

    return { evidence, jsonPath };
  } finally {
    conduit.close();
    try { fixture.server.close(); } catch { /* already closed in T08 */ }
  }
}
