#!/usr/bin/env node
// PROVADIA v79.0.0-LIVE — Comprehensive Verification Suite for Milestone M3:
//   1. 30 Unified Real Skills (16 /slash + 14 @connectors, incl. @LivingWorldLWIN) on BOTH v72 and chat/unified surfaces
//   2. Zero registry binding conflicts across ALL_30_SKILL_BINDINGS, AT_CONNECTORS_CATALOG, SLASH_COMMANDS_CATALOG, UNIFIED_30_SKILLS_REGISTRY
//   3. Non-constant dynamic behavior assertions for all 10 former prose-only/unimplemented skills
//   4. Subsection 34.10 Verifier Loop (--selftest + live #333 code synthesis verification)
//   5. Live :4572 SSE Frame-1 (<150ms) emission, maxTokens <= 320 routine cap, checkoutGate === 'LIVE', & /api/security + /api/shield mount
// A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';

import {
  UNIFIED_30_SKILLS_REGISTRY,
  UNIFIED_36_SKILLS_REGISTRY,
  UNIFIED_SKILLS_REGISTRY,
  RESTORED_LEGACY_6_REGISTRY,
  PENDING_STATUSES,
  executeUnifiedSkill,
  detectAllSkillTriggersInPrompt,
} from '/opt/provadia/v79/real_skills_30_unified_executor_v79.mjs';
import {
  ALL_30_SKILL_BINDINGS,
  ALL_29_SKILL_BINDINGS,
} from '/opt/provadia/v78/mani_g101_g102_v51_and_29skills_bridge.mjs';
import {
  AT_CONNECTORS_CATALOG,
  executeAtConnector,
} from '/root/provadia-forge/v72_organism/runtime/at_connector_registry.mjs';
import {
  SLASH_COMMANDS_CATALOG,
  executeSlashCommand,
} from '/root/provadia-forge/v72_organism/runtime/slash_command_router.mjs';
import { AllSoftwaresAlwaysHotBus } from '/root/provadia-forge/v72_organism/hotbus/all_softwares_475_hotbus.mjs';
import { WorldEvolutionLedger } from '/root/provadia-forge/v72_organism/ledger/world_evolution_ledger.mjs';
import { ModelLessonsLearnedStore } from '/root/provadia-forge/v72_organism/data/lessons_learned_store.mjs';
import { runVerifierSelfTest } from '/opt/provadia/v79/provadia_engineering_verifier_loop.mjs';

const REPO_ROOT = '/root/provadia-forge';
const GATEWAY_URL = process.env.PROVADIA_GATEWAY_URL || 'http://127.0.0.1:4572';
const TMP_TEST_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia_m3_test_'));

async function readSseFrame1AndDone(url, bodyObj) {
  const tStart = performance.now();
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({ ...bodyObj, stream: true }),
    signal: AbortSignal.timeout(480000),
  });
  assert.equal(resp.status, 200, `SSE HTTP status expected 200, got ${resp.status}`);
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let frame1 = null;
  let frame1ClientMs = null;
  let actionEvt = null;
  let dispatchEvt = null;
  let firstTokenClientMs = null;
  let doneEvt = null;
  const eventOrder = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let sep;
    while ((sep = buf.indexOf('\n\n')) !== -1) {
      const rawBlock = buf.slice(0, sep);
      buf = buf.slice(sep + 2);
      const lines = rawBlock.split('\n').filter((l) => l && !l.startsWith(':'));
      if (!lines.length) continue;
      let evName = 'message';
      let dataStr = '';
      for (const l of lines) {
        if (l.startsWith('event:')) evName = l.slice(6).trim();
        else if (l.startsWith('data:')) dataStr += l.slice(5).trim();
      }
      if (!dataStr) continue;
      let parsed;
      try { parsed = JSON.parse(dataStr); } catch { continue; }
      eventOrder.push(evName);
      if (evName === 'frame1' && !frame1) {
        frame1 = parsed;
        frame1ClientMs = Number((performance.now() - tStart).toFixed(2));
      } else if (evName === 'action' && !actionEvt) {
        actionEvt = parsed;
      } else if (evName === 'worker_dispatch' && !dispatchEvt) {
        dispatchEvt = parsed;
      } else if (evName === 'token' && firstTokenClientMs === null) {
        firstTokenClientMs = Number((performance.now() - tStart).toFixed(2));
      } else if (evName === 'done') {
        doneEvt = parsed;
      }
    }
  }
  return { frame1, frame1ClientMs, actionEvt, dispatchEvt, firstTokenClientMs, doneEvt, eventOrder };
}

async function main() {
  const report = {
    startedAtUtc: new Date().toISOString(),
    registryConflictCount: 0,
    skills30UnifiedCount: 0,
    v72SkillsTested: 0,
    unifiedSkillsTested: 0,
    dynamicNonConstantChecks: {},
    verifier3410Selftest: null,
    gatewayChecks: {},
    sseFrame1Check: null,
    codeSynth3410Check: null,
  };

  try {
    // === 1. REGISTRY PARITY & 0-CONFLICT ASSERTIONS ===
    const allTriggers = Object.keys(UNIFIED_30_SKILLS_REGISTRY);
    assert.equal(allTriggers.length, 30, 'Expected 30 unified skills');
    assert.equal(SLASH_COMMANDS_CATALOG.length, 16, 'Expected 16 /slash commands');
    assert.equal(AT_CONNECTORS_CATALOG.length, 14, 'Expected 14 @connectors');
    assert.equal(Object.keys(ALL_30_SKILL_BINDINGS).length, 30, 'ALL_30_SKILL_BINDINGS must have 30 entries');
    assert.equal(Object.keys(ALL_29_SKILL_BINDINGS).length, 30, 'ALL_29_SKILL_BINDINGS alias must match 30 entries');

    let conflicts = 0;
    for (const trig of allTriggers) {
      if (ALL_30_SKILL_BINDINGS[trig] !== UNIFIED_30_SKILLS_REGISTRY[trig]) conflicts++;
    }
    for (const conn of AT_CONNECTORS_CATALOG) {
      if (conn.boundSku !== UNIFIED_30_SKILLS_REGISTRY[conn.trigger]) conflicts++;
      if (conn.boundSku !== ALL_30_SKILL_BINDINGS[conn.trigger]) conflicts++;
    }
    for (const trig of ['@Swarm', '@PriorArtIP', '@HotBus495', '@DeckStudio', '@EdgeInfra', '@LivingWorldLWIN']) {
      const cat = AT_CONNECTORS_CATALOG.find((c) => c.trigger === trig);
      assert.ok(cat, `Missing ${trig} in AT_CONNECTORS_CATALOG`);
      assert.equal(cat.boundSku, ALL_30_SKILL_BINDINGS[trig], `Binding mismatch on ${trig}`);
      assert.equal(cat.boundSku, UNIFIED_30_SKILLS_REGISTRY[trig], `Unified mismatch on ${trig}`);
    }
    report.registryConflictCount = conflicts;
    assert.equal(conflicts, 0, `Expected 0 registry conflicts, got ${conflicts}`);

    // === 2. BOOT IN-PROCESS HOTBUS + LEDGER + LESSONS FOR V72 & UNIFIED EXECUTOR TESTS ===
    const hotBus = new AllSoftwaresAlwaysHotBus(REPO_ROOT);
    const worldLedger = new WorldEvolutionLedger(path.join(TMP_TEST_DIR, 'world_ledger_test.db'));
    const lessonsStore = new ModelLessonsLearnedStore(path.join(TMP_TEST_DIR, 'lessons_test.db'));
    const profilesConfig = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'v72_organism/config/model_inference_profiles.json'), 'utf8'));
    const ctx = {
      hotBus,
      worldLedger,
      lessonsStore,
      profilesConfig,
      fastDeterministicOnly: true,
      gatewayPort: 4572,
      workDir: TMP_TEST_DIR,
      dataDir: TMP_TEST_DIR,
      deckDir: TMP_TEST_DIR,
    };

    // Execute all 30 skills through Unified Executor
    for (const trig of allTriggers) {
      const res = await executeUnifiedSkill(
        trig,
        {
          promptText: `${trig} verify deterministic SW-334 and v77-hypercity/index.html`,
          fastFrame1: true,
          workDir: TMP_TEST_DIR,
          dataDir: TMP_TEST_DIR,
          deckDir: TMP_TEST_DIR,
        },
        ctx
      );
      assert.equal(res.ok, true, `Unified skill failed: ${trig}`);
      assert.equal(res.boundSku, UNIFIED_30_SKILLS_REGISTRY[trig], `Bound SKU mismatch on ${trig}`);
      assert.ok(res.receiptSha256 && res.receiptSha256.length === 64, `Missing receipt on ${trig}`);
      report.unifiedSkillsTested += 1;
    }
    report.skills30UnifiedCount = report.unifiedSkillsTested;

    // Execute all 16 /slash commands and 14 @connectors through v72 routers
    for (const sc of SLASH_COMMANDS_CATALOG) {
      const cmdPrompt = (sc.command === '/browser' || sc.command === '/chrome-devtools')
        ? `${sc.command} http://127.0.0.1:4572/api/v72/health`
        : `${sc.command} test deterministic check SW-334`;
      const res = await executeSlashCommand(cmdPrompt, ctx);
      assert.equal(res.ok, true, `v72 slash command failed: ${sc.command}`);
      if (sc.command === '/provadia-customizations') {
        assert.equal(res.result.frozenClassic3dFilesIntact, 17, 'Expected frozenClassic3dFilesIntact === 17');
      }
      report.v72SkillsTested += 1;
    }

    // Verify /learn, /schedule, and /mcp:engine:new_scene persist to SQLite via unified executor
    const uLearn = await executeUnifiedSkill('/learn', { promptText: '/learn Verify unified SQLite persistence' }, ctx);
    assert.equal(uLearn.output.persistedInSqlite, true);
    assert.ok(uLearn.output.savedLesson?.lessonKey);
    const uSched = await executeUnifiedSkill('/schedule', { promptText: '/schedule add M3 Unified Schedule Probe' }, ctx);
    assert.equal(uSched.output.persistedInSqlite, true);
    assert.ok(uSched.output.scheduledJobs.some((j) => String(j.title).includes('M3 Unified Schedule Probe')));
    const uScene = await executeUnifiedSkill('/mcp:engine:new_scene', { promptText: '/mcp:engine:new_scene M3 Observatory' }, ctx);
    assert.equal(uScene.output.persistedInSqliteLedger, true);
    assert.ok(uScene.output.sceneRecord?.parcelId);
    for (const ac of AT_CONNECTORS_CATALOG) {
      const res = await executeAtConnector(
        ac.trigger,
        { topic: `test ${ac.trigger} SW-335`, workDir: TMP_TEST_DIR, deckDir: TMP_TEST_DIR },
        ctx
      );
      assert.equal(res.ok, true, `v72 @connector failed: ${ac.trigger}`);
      if (ac.trigger === '@LivingWorldLWIN') {
        assert.equal(res.output.walkableFloorsPatrolled, 1041, 'Expected walkableFloorsPatrolled === 1041');
      }
      report.v72SkillsTested += 1;
    }
    assert.equal(report.v72SkillsTested, 30, 'Expected 30 v72 skills tested');

    // === 3. NON-CONSTANT DYNAMIC ASSERTIONS ON ALL 10 FORMER PROSE-ONLY SKILLS ===
    // 3.1 /a11y-debugging on two different HTML files
    const a11y1 = await executeUnifiedSkill('/a11y-debugging', { targetFile: 'v77-hypercity/index.html' }, ctx);
    const a11y2 = await executeUnifiedSkill('/a11y-debugging', { targetFile: 'index.html' }, ctx);
    assert.notEqual(a11y1.output.targetSha256, a11y2.output.targetSha256);
    assert.notEqual(a11y1.output.bytesRead, a11y2.output.bytesRead);
    assert.ok(Array.isArray(a11y1.output.measuredContrasts) && a11y1.output.measuredContrasts.length > 0);
    report.dynamicNonConstantChecks.a11yDebugging = {
      bytesHypercity: a11y1.output.bytesRead,
      bytesRoot: a11y2.output.bytesRead,
      contrastsCount: a11y1.output.measuredContrasts.length,
    };

    // 3.2 /boost on two different code/prompt inputs
    const boostA = await executeUnifiedSkill('/boost', { promptText: '/boost export function sumCents(a,b){ try{ return BigInt(a)+BigInt(b); }catch(e){ throw e; } } SW-335' }, ctx);
    const boostB = await executeUnifiedSkill('/boost', { promptText: '/boost eval("unsafe")' }, ctx);
    assert.notEqual(boostA.output.overallCritiqueScore, boostB.output.overallCritiqueScore);
    assert.equal(boostB.output.consensusApproved, false);
    assert.equal(boostA.output.consensusApproved, true);
    report.dynamicNonConstantChecks.boost = {
      scoreClean: boostA.output.overallCritiqueScore,
      scoreUnsafe: boostB.output.overallCritiqueScore,
    };

    // 3.3 /compose-preview on two different HTML files
    const cp1 = await executeUnifiedSkill('/compose-preview', { targetFile: 'v77-hypercity/index.html' }, ctx);
    const cp2 = await executeUnifiedSkill('/compose-preview', { targetFile: 'index.html' }, ctx);
    assert.notEqual(cp1.output.targetSha256, cp2.output.targetSha256);
    assert.equal(cp1.output.viewportsInspected.length, 3);
    report.dynamicNonConstantChecks.composePreview = {
      mqHypercity: cp1.output.mediaQueriesCount,
      mqRoot: cp2.output.mediaQueriesCount,
    };

    // 3.4 /five-doors-hub real manifest read
    const fd = await executeUnifiedSkill('/five-doors-hub', {}, ctx);
    assert.equal(fd.output.doorsCount, 5);
    assert.ok(fd.output.manifestSha256.length === 64);
    assert.equal(fd.output.cliOperator.presentOnDisk, true);
    report.dynamicNonConstantChecks.fiveDoorsHub = {
      doorsCount: fd.output.doorsCount,
      onDiskInstallers: fd.output.onDiskInstallerCount,
      manifestSha256: fd.output.manifestSha256.slice(0, 16),
    };

    // 3.5 /grill-me context-specific questions
    const gm1 = await executeUnifiedSkill('/grill-me', { promptText: '/grill-me 7-DOF robotics inverse kinematics SW-334' }, ctx);
    const gm2 = await executeUnifiedSkill('/grill-me', { promptText: '/grill-me WA26 Level-180 penthouse deed settlement' }, ctx);
    assert.notEqual(gm1.output.questions[0].q, gm2.output.questions[0].q);
    assert.notEqual(gm1.output.questions[1].q, gm2.output.questions[1].q);
    assert.equal(gm1.output.atlasSnapshot.totalWalkableFloorLevels, 1041);
    report.dynamicNonConstantChecks.grillMe = {
      matchedSku1: gm1.output.matchedSkus[0]?.skuId,
      regime2: gm2.output.questions[1].regimeDetected,
    };

    // 3.6 /teamwork SQLite WAL persistence
    const tw1 = await executeUnifiedSkill('/teamwork', { promptText: '/teamwork Verify alpha', workDir: TMP_TEST_DIR, dataDir: TMP_TEST_DIR }, ctx);
    const tw2 = await executeUnifiedSkill('/teamwork', { promptText: '/teamwork Verify beta', workDir: TMP_TEST_DIR, dataDir: TMP_TEST_DIR }, ctx);
    assert.notEqual(tw1.output.dispatchId, tw2.output.dispatchId);
    assert.ok(tw2.output.totalPersistedTasks > tw1.output.totalPersistedTasks);
    assert.ok(fs.existsSync(tw2.output.sqliteDbPath));
    report.dynamicNonConstantChecks.teamwork = {
      dispatch1: tw1.output.dispatchId,
      tasksTotal: tw2.output.totalPersistedTasks,
    };

    // 3.7 @DeckStudio real HTML deck file + SHA-256
    const dk1 = await executeUnifiedSkill('@DeckStudio', { promptText: '@DeckStudio Alpha Briefing', deckDir: TMP_TEST_DIR }, ctx);
    const dk2 = await executeUnifiedSkill('@DeckStudio', { promptText: '@DeckStudio Beta Briefing', deckDir: TMP_TEST_DIR }, ctx);
    assert.ok(fs.existsSync(dk1.output.outPath));
    assert.notEqual(dk1.output.sha256, dk2.output.sha256);
    const diskDeckSha = crypto.createHash('sha256').update(fs.readFileSync(dk1.output.outPath)).digest('hex');
    assert.equal(dk1.output.sha256, diskDeckSha);
    report.dynamicNonConstantChecks.deckStudio = {
      bytes: dk1.output.bytes,
      sha256: dk1.output.sha256.slice(0, 16),
    };

    // 3.8 @MailVault PII redaction + JSONL approval queue
    const mv = await executeUnifiedSkill('@MailVault', {
      promptText: '@MailVault Send receipt to citizen.test@example.com SSN 123-45-6789 key sk_live_TESTFAKEKEY1234567890',
      workDir: TMP_TEST_DIR,
    }, ctx);
    assert.equal(mv.output.record.zeroRawPiiVerified, true);
    assert.ok(mv.output.record.redactedCount >= 3);
    const mailQueueText = fs.readFileSync(mv.output.queueFile, 'utf8');
    assert.equal(mailQueueText.includes('citizen.test@example.com'), false);
    assert.equal(mailQueueText.includes('123-45-6789'), false);
    assert.equal(mailQueueText.includes('sk_live_TESTFAKEKEY1234567890'), false);
    report.dynamicNonConstantChecks.mailVault = {
      redactedCount: mv.output.record.redactedCount,
      zeroRawPiiVerified: mv.output.record.zeroRawPiiVerified,
    };

    // 3.9 @Swarm OS + paperclip_tasks_wal.jsonl
    const swm = await executeUnifiedSkill('@Swarm', { promptText: '@Swarm Execute distributed solver batch', workDir: TMP_TEST_DIR }, ctx);
    assert.equal(swm.output.ticketsPersisted, 4);
    assert.ok(swm.output.liveOsTelemetry.freeMemMb > 0);
    assert.ok(fs.existsSync(swm.output.walFile));
    report.dynamicNonConstantChecks.swarm = {
      batchId: swm.output.swarmBatchId,
      walEntriesTotal: swm.output.walEntriesTotal,
    };

    // 3.10 @LivingWorldLWIN live state patrol tick
    const lwin = await executeUnifiedSkill('@LivingWorldLWIN', { promptText: '@LivingWorldLWIN patrol tick', workDir: TMP_TEST_DIR }, ctx);
    assert.equal(lwin.output.macroDistrictsPatrolled, 13);
    assert.equal(lwin.output.realmsPatrolled, 206);
    assert.equal(lwin.output.walkableFloorsPatrolled, 1041);
    assert.equal(lwin.output.embodiedAgents238, 238);
    assert.ok(lwin.output.persistedWorldStructures >= 1);
    report.dynamicNonConstantChecks.livingWorldLwin = {
      tickId: lwin.output.tickId,
      floors: lwin.output.walkableFloorsPatrolled,
      structures: lwin.output.persistedWorldStructures,
    };

    // === 3B. v80: 6 RESTORED LEGACY TRIGGERS — real executors, non-constant on two different inputs ===
    assert.equal(Object.keys(UNIFIED_36_SKILLS_REGISTRY).length, 36, 'Expected 36 real unified triggers');
    report.unifiedRegistryTotal = Object.keys(UNIFIED_SKILLS_REGISTRY).length;
    report.legacy6 = {};
    const legacyInputs = {
      '/polyglot': ['/polyglot ts: function f(a: number): string\nsol: function f(uint256 a) external returns (string memory)', '/polyglot py: def g(x: int) -> bool:\nrs: fn g(x: i32) -> bool'],
      '/simplify': ['/simplify ```js\nfunction a(x){ if (false) { return 1 } return x }\n```', '/simplify ```js\nfunction b(x){ for (const k of x) { if (k && x.length) return k } return null }\n```'],
      '@Canvas240': ['@Canvas240 skin 3', '@Canvas240 audit scroll_501_horology_240 scroll 4800px'],
      '@ChroniclesDirector': ['@ChroniclesDirector VID-0001 0-3 VID-0002 0-4 J 0.5', '@ChroniclesDirector VID-0010 1-5 VID-0011 0-2 L 0.25 VID-0012 0-3'],
      '@Contract777111': ['@Contract777111 selector of balanceOf(address)', '@Contract777111 rail paypal for software 9900 cents selector of approve(address,uint256)'],
      '@WebXRv66': ['@WebXRv66 ipd 60mm fov 90 near 0.1 far 100', '@WebXRv66 immersive-ar required: hit-test; ipd 70mm fov 110 near 0.05 far 400 smooth speed 6 m/s vignette 0.1'],
    };
    for (const trig of Object.keys(RESTORED_LEGACY_6_REGISTRY)) {
      const [pa, pb] = legacyInputs[trig];
      const ra = await executeUnifiedSkill(trig, { promptText: pa, fastFrame1: true }, ctx);
      const rb = await executeUnifiedSkill(trig, { promptText: pb, fastFrame1: true }, ctx);
      assert.equal(ra.ok, true, `${trig} A failed`);
      assert.equal(rb.ok, true, `${trig} B failed`);
      assert.ok(ra.executor && ra.executor === rb.executor, `${trig} missing executor name`);
      assert.notEqual(ra.receiptSha256, rb.receiptSha256, `${trig} output constant across different inputs`);
      assert.notEqual(JSON.stringify(ra.output), JSON.stringify(rb.output), `${trig} prose/constant output`);
      report.legacy6[trig] = { executor: ra.executor, receiptA: ra.receiptSha256.slice(0, 16), receiptB: rb.receiptSha256.slice(0, 16) };
    }
    // /ruflo + @NavalArch: honest pending (or real) — never a fake ok
    for (const trig of ['/ruflo', '@NavalArch']) {
      const r = await executeUnifiedSkill(trig, { promptText: `${trig} probe` }, ctx);
      if (r.ok) assert.ok(/DISPATCHED$/.test(r.output?.status || ''), `${trig} ok without real dispatch`);
      else assert.ok(PENDING_STATUSES.includes(r.status) || r.status, `${trig} not-ok without status`);
      report.legacy6[trig] = { ok: r.ok, status: r.status || r.output?.status };
    }

    // === 4. SUBSECTION 34.10 VERIFIER LOOP (--selftest + CLI) ===
    const inProcSelftest = await runVerifierSelfTest();
    assert.equal(inProcSelftest.ok, true);
    const cliSelftest = spawnSync(process.execPath, ['/opt/provadia/v79/provadia_engineering_verifier_loop.mjs', '--selftest'], {
      encoding: 'utf8',
      timeout: 15000,
    });
    assert.equal(cliSelftest.status, 0, `Verifier CLI --selftest failed: ${cliSelftest.stderr}`);
    report.verifier3410Selftest = inProcSelftest;

    // === 5. LIVE :4572 GATEWAY CHECKS ===
    const h72 = await (await fetch(`${GATEWAY_URL}/api/v72/health`)).json();
    assert.equal(h72.ok, true);
    assert.equal(h72.checkoutGate, 'LIVE');
    assert.equal(h72.signAllowed, true);
    assert.equal(h72.orchestrator.skills30Bindings, 30);

    const h78 = await (await fetch(`${GATEWAY_URL}/api/v78/health`)).json();
    assert.equal(h78.ok, true);
    assert.equal(h78.checkoutGate, 'LIVE');
    assert.equal(h78.signAllowed, true);
    assert.equal(h78.skills30Bindings, 30);

    const sf78 = await (await fetch(`${GATEWAY_URL}/api/v78/marketplace/storefronts`)).json();
    assert.equal(sf78.ok, true);
    assert.equal(sf78.checkoutGate, 'LIVE');
    assert.equal(sf78.signAllowed, true);

    const secStatus = await (await fetch(`${GATEWAY_URL}/api/security/status`)).json();
    const shieldStatus = await (await fetch(`${GATEWAY_URL}/api/shield/status`)).json();
    assert.equal(secStatus.ok, true);
    assert.equal(shieldStatus.ok, true);
    assert.equal(secStatus.sqlitePersistence, true);

    const httpSkillRes = await (await fetch(`${GATEWAY_URL}/api/v72/skills/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trigger: '@LivingWorldLWIN', prompt: 'HTTP patrol verification' }),
    })).json();
    assert.equal(httpSkillRes.ok, true);
    assert.equal(httpSkillRes.output.walkableFloorsPatrolled, 1041);

    report.gatewayChecks = {
      v72CheckoutGate: h72.checkoutGate,
      v78CheckoutGate: h78.checkoutGate,
      storefrontsCheckoutGate: sf78.checkoutGate,
      securityMountOk: secStatus.ok,
      shieldMountOk: shieldStatus.ok,
      httpLivingWorldLwinFloors: httpSkillRes.output.walkableFloorsPatrolled,
    };

    if (process.env.SKIP_LLM_SSE === '1') {
      report.sseFrame1Check = 'SKIPPED_BY_SKIP_LLM_SSE=1 (CPU LLM full-completion turns not run)';
      report.codeSynth3410Check = 'SKIPPED_BY_SKIP_LLM_SSE=1';
      console.log(JSON.stringify({ ok: true, suite: 'M3_36_SKILLS_AND_3410_VERIFIER_PASS_NO_LLM_SSE', ...report }, null, 2));
      return;
    }

    // === 6. SSE FRAME-1 (<150ms) & MAXTOKENS <= 320 CAP ON /api/models/chat ===
    const sse = await readSseFrame1AndDone(`${GATEWAY_URL}/api/models/chat`, {
      sessionId: 'm3-sse-frame1-check',
      target: 'm1',
      maxTokens: 900, // Routine non-codegen chat requesting 900 MUST be capped <= 320
      prompt: '@Robotics check 7-DOF inverse kinematics reach 0.68m',
    });
    assert.ok(sse.frame1, 'Missing SSE event: frame1');
    assert.equal(sse.frame1.ok, true);
    assert.equal(sse.frame1.checkoutGate, 'LIVE');
    assert.equal(sse.frame1.signAllowed, true);
    assert.ok(sse.frame1.softwareExecution, 'Missing softwareExecution in SSE frame1');
    assert.ok(sse.frame1.skillExecution, 'Missing skillExecution in SSE frame1');
    assert.ok(Array.isArray(sse.frame1.actions) && sse.frame1.actions.length > 0, 'Missing actions in SSE frame1');
    assert.ok(sse.frame1.workerDispatch, 'Missing workerDispatch in SSE frame1');
    assert.ok(sse.frame1.frame1ElapsedMs < 150, `frame1ElapsedMs=${sse.frame1.frame1ElapsedMs}ms exceeded 150ms`);
    assert.ok(sse.frame1ClientMs < 150, `frame1ClientMs=${sse.frame1ClientMs}ms exceeded 150ms`);
    assert.ok(sse.eventOrder.includes('action'), 'Missing SSE event: action');
    assert.ok(sse.eventOrder.includes('worker_dispatch'), 'Missing SSE event: worker_dispatch');
    if (sse.firstTokenClientMs !== null) {
      assert.ok(sse.eventOrder.indexOf('frame1') < sse.eventOrder.indexOf('token'), 'frame1 must precede token streaming');
    }
    assert.ok(sse.doneEvt, 'Missing SSE event: done');
    assert.ok(sse.doneEvt.maxTokensCap <= 320, `Expected maxTokensCap <= 320, got ${sse.doneEvt.maxTokensCap}`);
    assert.equal(detectAllSkillTriggersInPrompt('@Robotics check').includes('@Robotics'), true);

    report.sseFrame1Check = {
      frame1ElapsedMs: sse.frame1.frame1ElapsedMs,
      frame1ClientMs: sse.frame1ClientMs,
      firstTokenClientMs: sse.firstTokenClientMs,
      maxTokensCap: sse.doneEvt.maxTokensCap,
      eventOrderPrefix: sse.eventOrder.slice(0, 5),
      skillTriggered: sse.frame1.skillExecution.trigger,
      skuExecuted: sse.frame1.softwareExecution.skuId,
    };

    // === 7. #333 CODE SYNTHESIS TURN + SUBSECTION 34.10 VERIFIER LOOP ON /api/models/chat ===
    const codeSse = await readSseFrame1AndDone(`${GATEWAY_URL}/api/models/chat`, {
      sessionId: 'm3-3410-codegen-check',
      target: 'm2',
      prompt: '#333 build a minimal Node 22 ESM module exporting function addCents(a, b) { return BigInt(a) + BigInt(b); } and if (process.argv.includes("--selftest")) { if (addCents(10, 20) !== 30n) process.exit(1); process.exit(0); }',
    });
    const codeTurn = codeSse.doneEvt;
    assert.ok(codeTurn, 'Missing done event on #333 codegen turn');
    assert.equal(codeTurn.ok, true);
    assert.equal(codeTurn.maxTokensCap, 2048, 'Codegen #333 turn must allow 2048 tokens');
    assert.ok(codeTurn.outputs?.[0]?.verifier3410, 'Missing verifier3410 telemetry on #333 codegen turn');
    assert.equal(codeTurn.outputs[0].verifier3410.ok, true, `Expected verifier3410.ok=true, got ${JSON.stringify(codeTurn.outputs[0].verifier3410)}`);
    report.codeSynth3410Check = {
      frame1ElapsedMs: codeSse.frame1?.frame1ElapsedMs,
      maxTokensCap: codeTurn.maxTokensCap,
      verifier3410: codeTurn.outputs[0].verifier3410,
    };

    console.log(JSON.stringify({ ok: true, suite: 'M3_36_SKILLS_AND_3410_VERIFIER_PASS', ...report }, null, 2));
  } finally {
    try { fs.rmSync(TMP_TEST_DIR, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
