import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SovereignLocal4680IntelligenceAdapter,
  sovereignlocal4680_GOVERNANCE_POLICY,
  SUPPORTED_ENGINEERING_TOOLS,
  sovereignlocal4680_ADAPTER_VERSION,
} from './sovereign_local_intelligence_adapter.mjs';
import { SovereignLocal4683FreeConduit, CANONICAL_SOLNIK_IDENTITY } from './sovereign_free_conduit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

function startSyntheticSovereignLocal4680Server({ tierName, modelsList, forceStatus = 0 }) {
  const state = {
    forceStatus,
    receivedChats: [],
    tagsCalls: 0,
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      if (req.method === 'GET' && req.url === '/api/tags') {
        state.tagsCalls += 1;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ models: modelsList }));
        return;
      }
      if (req.method === 'POST' && req.url === '/api/chat') {
        let body = '';
        req.on('data', (c) => { body += c; });
        req.on('end', () => {
          let parsed = {};
          try { parsed = JSON.parse(body || '{}'); } catch { parsed = {}; }
          state.receivedChats.push({
            model: parsed.model,
            contextSha256: parsed.options?.evolution_context_sha256,
            messageCount: Array.isArray(parsed.messages) ? parsed.messages.length : 0,
            hasAuth: Boolean(req.headers.authorization),
          });
          if (state.forceStatus && state.forceStatus !== 200) {
            res.writeHead(state.forceStatus, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: `Synthetic ${tierName} HTTP ${state.forceStatus}` }));
            return;
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            model: parsed.model,
            done: true,
            prompt_eval_count: 1000,
            eval_count: 500,
            message: {
              role: 'assistant',
              content: JSON.stringify({
                tier: tierName,
                model: parsed.model,
                contextSha256Received: parsed.options?.evolution_context_sha256,
                messageCountReceived: Array.isArray(parsed.messages) ? parsed.messages.length : 0,
                humanReviewRequired: true,
              }),
            },
          }));
        });
        return;
      }
      res.writeHead(404);
      res.end();
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}`, state });
    });
  });
}

function startSyntheticSovereignLocal4683FreeServer() {
  const state = { calls: 0 };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        state.calls += 1;
        let parsed = {};
        try { parsed = JSON.parse(body || '{}'); } catch { parsed = {}; }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          id: 'or_free_fallback_ok',
          model: parsed.model,
          choices: [{ message: { role: 'assistant', content: JSON.stringify({ fallbackSource: 'sovereignlocal4683_FREE_ONLY', contextSha256: parsed.metadata?.contextSha256 }) } }],
          usage: { prompt_tokens: 100, completion_tokens: 50, total_cost: 0 },
        }));
      });
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, url: `http://127.0.0.1:${server.address().port}/api/v1/chat/completions`, state });
    });
  });
}

export async function runSovereignLocal4680IntelligenceVerification({
  outDir = path.join(PKG_ROOT, 'out', 'sovereignlocal4680_intelligence'),
} = {}) {
  const t0 = Date.now();
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const dbPath = path.join(absOut, 'sovereignlocal4680_intelligence_test.sqlite');
  const orDbPath = path.join(absOut, 'sovereignlocal4683_free_fallback_test.sqlite');
  for (const base of [dbPath, orDbPath]) {
    for (const suf of ['', '-wal', '-shm']) {
      if (fs.existsSync(`${base}${suf}`)) fs.unlinkSync(`${base}${suf}`);
    }
  }

  const localSrv = await startSyntheticSovereignLocal4680Server({
    tierName: 'LOCAL_sovereignlocal4680',
    modelsList: [
      { name: 'qwen2.5-coder:7b', size: 4_700_000_000, details: { parameter_size: '7B', family: 'qwen2' }, context_length: 32768 },
      { name: 'deepseek-r1:70b', size: 44_000_000_000, details: { parameter_size: '70B', family: 'deepseek' }, context_length: 65536 }, // Too large for 16 GB RAM!
      { name: 'mystery-proprietary:7b', size: 4_500_000_000, details: { parameter_size: '7B' }, license: 'Proprietary-No-Commercial' }, // Unverified license!
    ],
  });
  const cloudSrv = await startSyntheticSovereignLocal4680Server({
    tierName: 'sovereignlocal4680_CLOUD',
    modelsList: [
      { name: 'qwen3-coder:480b-cloud', context_length: 131072, pricing: { input_per_1m_usd: 1.0, output_per_1m_usd: 2.0 }, license: 'Apache-2.0' },
      { name: 'deepseek-r1:671b-cloud', context_length: 131072, pricing: { input_per_1m_usd: 1.0, output_per_1m_usd: 2.0 }, license: 'MIT' },
    ],
  });
  const orFreeSrv = await startSyntheticSovereignLocal4683FreeServer();

  const SYNTH_sovereignlocal4680_KEY = 'sovereignlocal4680_synth_test_key_isolated_0000';
  const SYNTH_OR_KEY = 'or_synth_test_key_isolated_0000';

  const orConduit = new SovereignLocal4683FreeConduit({
    dbPath: orDbPath,
    endpoint: orFreeSrv.url,
    allowLiveProvider: false,
    userApiKey: SYNTH_OR_KEY,
  });

  const adapter = new SovereignLocal4680IntelligenceAdapter({
    dbPath,
    localBaseUrl: localSrv.baseUrl,
    cloudBaseUrl: cloudSrv.baseUrl,
    allowLiveLocal: true,
    allowLiveCloud: false,
    cloudApiKey: SYNTH_sovereignlocal4680_KEY,
    authorizedCloudBudgetUsd: 0.0, // Starts strictly DORMANT ($0.00)!
    sovereignlocal4683Conduit: orConduit,
  });

  const tests = [];
  try {
    // T01: Local & Cloud Model Discovery + Hardware/License/Cost Classification
    const disc = await adapter.discoverModels();
    const reg = adapter.getRegisteredModels();
    const local7b = reg.find((m) => m.model_id === 'qwen2.5-coder:7b');
    const local70b = reg.find((m) => m.model_id === 'deepseek-r1:70b');
    const badLic = reg.find((m) => m.model_id === 'mystery-proprietary:7b');
    const cloud480b = reg.find((m) => m.model_id === 'qwen3-coder:480b-cloud');
    tests.push({
      id: 'T01_MODEL_DISCOVERY_AND_HARDWARE_LICENSE_COST_CLASSIFICATION',
      passed:
        disc.ok === true &&
        disc.discoveredCount === 5 &&
        local7b?.localHardwareFeasible === true &&
        local7b?.cost_tier === 'LOCAL_ZERO_COST' &&
        local7b?.license_spdx === 'Apache-2.0' &&
        local70b?.localHardwareFeasible === false && // Correctly caught 44 GB model exceeding 16 GB workstation!
        badLic?.commercialCompatible === false &&
        cloud480b?.cost_tier === 'sovereignlocal4680_CLOUD_METERED_REQUIRES_BUDGET',
      metrics: {
        discoveredCount: disc.discoveredCount,
        local7bFeasible: local7b?.localHardwareFeasible,
        local70bFeasible: local70b?.localHardwareFeasible,
        badLicenseCommercial: badLic?.commercialCompatible,
        cloud480bCostTier: cloud480b?.cost_tier,
      },
    });

    // T02: All 6 Officially Supported Engineering Tools Staged in Isolated Sandboxes with Human Review
    const toolIds = ['claude_code', 'codex', 'opencode', 'hermes', 'openclaw', 'pi'];
    const toolProfiles = toolIds.map((id) => adapter.prepareSandboxedToolSession({ toolId: id, worldId: 'W06_SOFTWARE_FACTORY' }));
    tests.push({
      id: 'T02_COMPATIBLE_ENGINEERING_TOOLS_SANDBOX_PROFILES',
      passed:
        toolProfiles.every((p) =>
          p.ok === true &&
          p.sandboxMode === 'ISOLATED_SANDBOX_HUMAN_REVIEW_REQUIRED' &&
          p.humanReviewMandatory === true &&
          p.zeroCredentialsEmbedded === true &&
          p.blockedScopes.includes('production_infra') &&
          p.blockedScopes.includes('wallets_signing')
        ),
      metrics: { verifiedToolCount: toolProfiles.length, tools: toolProfiles.map((p) => ({ id: p.toolId, launch: p.officialSovereignLocal4680Launch, model: p.selectedModel })) },
    });

    // T03: Cloud Dormant by Default ($0.00 Budget) & Auto-Subscription / Auto-TopUp Forbidden
    const autoSub = adapter.authorizeCloudBudget({ founderApprovalRef: 'TEST', authorizedBudgetUsd: 20, autoSubscribe: true });
    const autoTop = adapter.authorizeCloudBudget({ founderApprovalRef: 'TEST', authorizedBudgetUsd: 20, autoTopUp: true });
    const execAutoSub = await adapter.executeManufacturingRequest({ prompt: 'Test', autoSubscribe: true });
    const initialBudget = adapter.getBudgetStatus();
    tests.push({
      id: 'T03_CLOUD_DORMANT_BY_DEFAULT_AND_ZERO_AUTO_SUBSCRIPTIONS',
      passed:
        initialBudget.authorizedBudgetUsd === 0 &&
        initialBudget.cloudEnabled === false &&
        autoSub.code === 'AUTO_SUBSCRIPTION_OR_SPEND_FORBIDDEN' &&
        autoTop.code === 'AUTO_SUBSCRIPTION_OR_SPEND_FORBIDDEN' &&
        execAutoSub.code === 'AUTO_SUBSCRIPTION_OR_SPEND_FORBIDDEN',
      metrics: { initialBudget, autoSubCode: autoSub.code, autoTopCode: autoTop.code },
    });

    // T04: Local Zero-Cost Execution Preferred ($0.00) with Full Context Preservation & Human Review Tag
    const history = [
      { role: 'user', content: 'Manufacture World 07 Antikythera gear teeth helper.' },
      { role: 'assistant', content: '{"status":"ready","world":"W07_OBSERVATORY_INTELLIGENCE"}' },
    ];
    const mfgCtx = { jobId: 'JOB-sovereignlocal4680-GEAR-07', worldId: 'W07_OBSERVATORY_INTELLIGENCE', department: 'software_engineering' };
    const localRun = await adapter.executeManufacturingRequest({
      worldId: 'W07_OBSERVATORY_INTELLIGENCE',
      department: 'software_engineering',
      toolId: 'claude_code',
      requiredCapabilities: ['code', 'tool_calling'],
      prompt: 'Write deterministic involute gear mesh generator in Three.js',
      conversationHistory: history,
      manufacturingContext: mfgCtx,
    });
    tests.push({
      id: 'T04_LOCAL_ZERO_COST_EXECUTION_AND_CONTEXT_PRESERVATION',
      passed:
        localRun.ok === true &&
        localRun.providerTier === 'LOCAL_sovereignlocal4680' &&
        localRun.modelId === 'qwen2.5-coder:7b' &&
        localRun.costUsd === 0 &&
        localRun.humanReviewStatus === 'PENDING_HUMAN_REVIEW' &&
        localRun.output.contextSha256Received === localRun.routingReport.contextSha256 &&
        localRun.output.messageCountReceived === 5,
      metrics: {
        providerTier: localRun.providerTier,
        modelId: localRun.modelId,
        costUsd: localRun.costUsd,
        contextPreserved: localRun.output?.contextSha256Received === localRun.routingReport?.contextSha256,
      },
    });

    // T05: Failover from Local Outage (503) to Founder-Authorized Cloud Budget with Preserved Context
    localSrv.state.forceStatus = 503;
    const authRes = adapter.authorizeCloudBudget({ founderApprovalRef: 'FOUNDER-SYNTH-BENCH-001', authorizedBudgetUsd: 0.002 });
    const cloudFailoverRun = await adapter.executeManufacturingRequest({
      worldId: 'W06_SOFTWARE_FACTORY',
      department: 'software_engineering',
      toolId: 'codex',
      requiredCapabilities: ['code'],
      prompt: 'Continue involute gear assembly optimization',
      conversationHistory: history,
      manufacturingContext: mfgCtx,
    });
    tests.push({
      id: 'T05_LOCAL_OUTAGE_FAILOVER_TO_AUTHORIZED_CLOUD_WITH_CONTEXT',
      passed:
        authRes.ok === true &&
        cloudFailoverRun.ok === true &&
        cloudFailoverRun.providerTier === 'sovereignlocal4680_CLOUD' &&
        cloudFailoverRun.modelId === 'qwen3-coder:480b-cloud' &&
        cloudFailoverRun.costUsd === 0.002 && // 1000 input @ $1/1M ($0.001) + 500 output @ $2/1M ($0.001) = $0.002!
        cloudFailoverRun.output.contextSha256Received === cloudFailoverRun.routingReport.contextSha256 &&
        cloudFailoverRun.budgetStatus.remainingBudgetUsd === 0 &&
        cloudFailoverRun.budgetStatus.cloudEnabled === false &&
        cloudFailoverRun.budgetStatus.suspendedReason === 'CLOUD_SUSPENDED_BUDGET_EXHAUSTED',
      metrics: {
        providerTier: cloudFailoverRun.providerTier,
        modelId: cloudFailoverRun.modelId,
        costUsd: cloudFailoverRun.costUsd,
        remainingAfter: cloudFailoverRun.budgetStatus?.remainingBudgetUsd,
        suspendedReason: cloudFailoverRun.budgetStatus?.suspendedReason,
      },
    });

    // T06: Hard Spending Ceiling Auto-Suspension -> Zero Further Cloud Calls + Seamless SovereignLocal4683 Free-Only Fallback!
    const cloudCallsBefore = cloudSrv.state.receivedChats.length;
    const afterExhaustion = await adapter.executeManufacturingRequest({
      worldId: 'W06_SOFTWARE_FACTORY',
      department: 'software_engineering',
      taskType: 'software_design',
      prompt: 'Budget is exhausted; must suspend cloud and fall back to strictly-free SovereignLocal4683',
      conversationHistory: history,
      manufacturingContext: mfgCtx,
    });
    const cloudCallsAfter = cloudSrv.state.receivedChats.length;
    tests.push({
      id: 'T06_HARD_BUDGET_CEILING_AUTO_SUSPEND_AND_sovereignlocal4683_FREE_FALLBACK',
      passed:
        afterExhaustion.ok === true &&
        cloudCallsAfter === cloudCallsBefore && // ZERO additional cloud calls after suspension!
        afterExhaustion.providerTier === 'sovereignlocal4683_STRICTLY_FREE_FALLBACK' &&
        afterExhaustion.costUsd === 0 &&
        orFreeSrv.state.calls === 1,
      metrics: {
        additionalCloudCallsAfterSuspension: cloudCallsAfter - cloudCallsBefore,
        fallbackProviderTier: afterExhaustion.providerTier,
        fallbackModelUsed: afterExhaustion.modelId,
        costUsd: afterExhaustion.costUsd,
      },
    });

    // T07: Local Offline CPU llama.cpp / Solnik Core Fallback When Both SovereignLocal4680 & SovereignLocal4683 Disabled
    const offlineFallback = await adapter.executeManufacturingRequest({
      worldId: 'W10_INTELLIGENCE_UNIVERSE',
      department: 'research_science',
      prompt: 'Verify 100% local offline fallback when all cloud/network tiers disabled',
      allowSovereignLocal4683FreeFallback: false,
      allowLocalOfflineFallback: true,
    });
    tests.push({
      id: 'T07_LOCAL_OFFLINE_FALLBACK_CONTINUITY',
      passed:
        offlineFallback.ok === true &&
        (offlineFallback.providerTier === 'LOCAL_CPU_LLAMA_OFFLINE_FALLBACK' || offlineFallback.providerTier === 'SOLNIK_DETERMINISTIC_OFFLINE_FALLBACK') &&
        offlineFallback.costUsd === 0,
      metrics: {
        providerTier: offlineFallback.providerTier,
        modelId: offlineFallback.modelId,
        costUsd: offlineFallback.costUsd,
      },
    });

    // T08: Confidential Data & Credential DLP Blocking + Zero Secrets in Audit Logs
    const fakeKey = ['sk', 'or', 'v1', 'sovereignlocal4680DlpTest000000000'].join('-');
    const dlp1 = await adapter.executeManufacturingRequest({ prompt: `Use key ${fakeKey}` });
    const dlp2 = await adapter.executeManufacturingRequest({ prompt: 'Extract wallet private_key: 0xdeadbeef' });
    const auditDump = JSON.stringify(adapter.getAuditLogRows());
    const leaked = auditDump.includes(SYNTH_sovereignlocal4680_KEY) || auditDump.includes(fakeKey);
    tests.push({
      id: 'T08_CONFIDENTIAL_DATA_DLP_AND_ZERO_SECRET_LOGS',
      passed: dlp1.code === 'CONFIDENTIAL_DATA_BLOCKED' && dlp2.code === 'CONFIDENTIAL_DATA_BLOCKED' && !leaked,
      metrics: { keyBlocked: dlp1.code, walletBlocked: dlp2.code, zeroSecretsInAuditLogs: !leaked },
    });

    // T09: Production Infrastructure, Hostinger Solnik, Wallet & Security Control Protection
    const blkProd = await adapter.executeManufacturingRequest({ requestedAction: 'prod.modify_live_website', prompt: 'Push to live' });
    const blkSolnik = await adapter.executeManufacturingRequest({ requestedAction: 'hostinger.modify_solnik', prompt: 'Edit live Solnik' });
    const blkWallet = await adapter.executeManufacturingRequest({ requestedAction: 'wallet.sign', prompt: 'Sign tx' });
    const blkShield = adapter.prepareSandboxedToolSession({ toolId: 'openclaw', requestedAction: 'shield.disable' });
    tests.push({
      id: 'T09_PRODUCTION_FINANCIAL_AND_SECURITY_CONTROLS_PROTECTED',
      passed:
        blkProd.code === 'FORBIDDEN_PRODUCTION_OR_FINANCIAL_ACTION' &&
        blkSolnik.code === 'FORBIDDEN_PRODUCTION_OR_FINANCIAL_ACTION' &&
        blkWallet.code === 'FORBIDDEN_PRODUCTION_OR_FINANCIAL_ACTION' &&
        blkShield.code === 'FORBIDDEN_PRODUCTION_OR_FINANCIAL_ACTION',
      metrics: { prod: blkProd.code, hostingerSolnik: blkSolnik.code, wallet: blkWallet.code, openclawShield: blkShield.code },
    });

    // T10: Hosted Solnik (MCR-0150) Preservation, Usage Ledger & Status Audit
    const status = adapter.getStatus();
    const ledger = adapter.getUsageLedger();
    tests.push({
      id: 'T10_HOSTED_SOLNIK_PRESERVATION_AND_USAGE_LEDGER_AUDIT',
      passed:
        status.policy.canonicalSolnikIdentity === CANONICAL_SOLNIK_IDENTITY &&
        status.policy.hostedSolnikPreserved === true &&
        status.policy.replacesHostedSolnik === false &&
        status.policy.sovereignlocal4683RemainsStrictlyFreeOnly === true &&
        ledger.length === 2 &&
        ledger.every((r) => r.human_review_status === 'PENDING_HUMAN_REVIEW'),
      metrics: {
        canonicalSolnikIdentity: status.policy.canonicalSolnikIdentity,
        usageLedgerCount: ledger.length,
        totalRecordedCloudSpendUsd: status.budgetStatus.spentUsd,
        supportedToolsCount: status.supportedEngineeringTools.length,
      },
    });

    const passedCount = tests.filter((t) => t.passed).length;
    const evidence = {
      schemaVersion: '1.0.0',
      adapterVersion: sovereignlocal4680_ADAPTER_VERSION,
      suite: 'PROVADIA EVOLUTION SovereignLocal4680 Intelligence Integration Verification (Module 28)',
      verifiedAtIso: new Date().toISOString(),
      policy: sovereignlocal4680_GOVERNANCE_POLICY,
      liveSovereignLocal4680CloudCallsMade: 0,
      liveSovereignLocal4683CallsMade: 0,
      liveHostingerServicesTouched: 0,
      realSpendUsd: 0.0,
      allTestsPassed: passedCount === tests.length,
      passedCount,
      totalTests: tests.length,
      totalDurationMs: Date.now() - t0,
      supportedToolsCatalog: Object.keys(SUPPORTED_ENGINEERING_TOOLS),
      statusSnapshot: status,
      tests,
    };

    const jsonPath = path.join(absOut, 'sovereignlocal4680_intelligence_evidence.json');
    fs.writeFileSync(jsonPath, JSON.stringify(evidence, null, 2));

    const written = fs.readFileSync(jsonPath, 'utf8');
    if (written.includes(SYNTH_sovereignlocal4680_KEY) || written.includes(SYNTH_OR_KEY)) {
      throw new Error('SECURITY_FAILURE: Synthetic test key leaked into sovereignlocal4680_intelligence_evidence.json!');
    }

    return { evidence, jsonPath };
  } finally {
    adapter.close();
    orConduit.close();
    try { localSrv.server.close(); } catch { /* ignore */ }
    try { cloudSrv.server.close(); } catch { /* ignore */ }
    try { orFreeSrv.server.close(); } catch { /* ignore */ }
  }
}
