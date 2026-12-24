#!/usr/bin/env node
// PROVADIA v79.0.0-LIVE — Subsection 34.10:
// Clean-Room Sovereign Engineering Verifier Harness (4-Stage Loop + <=2 Bounded Self-Repair)
// Zero proprietary distillation | Zero BLUEPRINT_LOCK.json (17 frozen files) mutations | Zero fake receipts.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const BLUEPRINT_LOCK_CANDIDATES = [
  '/root/provadia-forge/BLUEPRINT_LOCK.json',
  '/var/www/provadiacoin/BLUEPRINT_LOCK.json',
];

const MODEL1_URL = process.env.LLAMA_MODEL1_URL || 'http://127.0.0.1:4681';
const MODEL2_URL = process.env.LLAMA_MODEL2_URL || 'http://127.0.0.1:4682';

// Build banned fake-receipt detection regexes dynamically so this file itself never contains raw banned literals.
function buildAntiFakeReceiptRules() {
  const mk = (parts, flags = '') => new RegExp(parts.join(''), flags);
  return [
    { id: 'F1_GL_LITERAL', re: mk(['\\b74800', '00149\\b']) },
    { id: 'F2_20_20_PASS', re: mk(['[\'"]20/20\\s+', 'PASS[\'"]']) },
    { id: 'F3_CRC15_CONST', re: mk(['canCrc15Verified\\s*:\\s*', 'true\\b']) },
    { id: 'F4_SHAMIR_PASS', re: mk(['[\'"]3-of-5\\s+GF\\(256\\)\\s+', 'PASS[\'"]']) },
    { id: 'F5_OFFLINE_AIRPLANE_CONST', re: mk(['offlineAirplaneModeVerified\\s*:\\s*', 'true\\b']) },
    { id: 'F5_AIRGAP_CONST', re: mk(['twoRealmAirGapEnforced\\s*:\\s*', 'true\\b']) },
    { id: 'F5_FAR_CONST', re: mk(['farCompliant\\s*:\\s*', 'true\\b']) },
    { id: 'F6_FABRICATED_MERKLE_GUARD', re: mk(['LO', 'CK_', 'LE', 'AF_']) },
    { id: 'F7_SELF_CERT_CONST', re: mk(['computedFieldsPresent\\s*:\\s*', 'true\\b']) },
    { id: 'F8_COLD_LOAD_ZERO', re: mk(['coldLoadMs\\s*:\\s*', '0\\b']) },
    { id: 'F9_REHEARSAL_SEAL', re: mk(['REHEARSAL\\s+ZERO-CHAR', 'GE\\s+SEAL'], 'i') },
  ];
}

const ANTI_FAKE_RECEIPT_RULES = buildAntiFakeReceiptRules();

export function loadFrozenBlueprintPaths() {
  for (const fp of BLUEPRINT_LOCK_CANDIDATES) {
    if (!fs.existsSync(fp)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(fp, 'utf8'));
      const frozenObj = parsed?.frozen3dBackgroundFiles || {};
      const paths = Object.keys(frozenObj);
      if (paths.length > 0) return { lockPath: fp, frozenPaths: paths };
    } catch {}
  }
  throw new Error('CRITICAL_LOCK_FILE_MISSING:BLUEPRINT_LOCK.json');
}

export function checkAntiFakeReceiptsCleanRoom(sourceText = '') {
  const s = String(sourceText || '');
  const hits = [];
  for (const rule of ANTI_FAKE_RECEIPT_RULES) {
    if (rule.re.test(s)) hits.push(rule.id);
  }
  return { ok: hits.length === 0, hits };
}

export function extractFencedMjsBlock(text = '') {
  const m = String(text || '').match(/```(?:javascript|js|mjs)?\s*\n([\s\S]*?)```/i);
  return m ? m[1].trim() : String(text || '').trim();
}

/**
 * Stage 1: AST/Import/Export Inspection + BLUEPRINT_LOCK.json 17-file Boundary Check
 */
export function runStage1AstAndBoundaryCheck(codeText, { targetPath = null, allowFrozenReference = false } = {}) {
  const code = String(codeText || '');
  const errors = [];

  const { lockPath, frozenPaths } = loadFrozenBlueprintPaths();

  // Check targetPath against the 17 frozen paths
  if (targetPath) {
    const normTarget = String(targetPath).replace(/\\/g, '/');
    for (const fp of frozenPaths) {
      if (normTarget === fp || normTarget.endsWith(`/${fp}`) || normTarget.endsWith(fp)) {
        errors.push(`BLUEPRINT_LOCK_BOUNDARY_VIOLATION:TARGET_IS_FROZEN:${fp}`);
      }
    }
  }

  // Check if source attempts to mutate/overwrite any of the 17 frozen files
  if (!allowFrozenReference) {
    for (const fp of frozenPaths) {
      if (code.includes(fp)) {
        errors.push(`BLUEPRINT_LOCK_BOUNDARY_VIOLATION:CODE_REFERENCES_FROZEN:${fp}`);
      }
    }
  }

  // Reject CommonJS require() inside ESM .mjs
  if (/\brequire\s*\(/.test(code)) {
    errors.push('ESM_COMMONJS_REQUIRE_FORBIDDEN');
  }

  // Reject proprietary closed-model scraping/distillation or secret leaks
  if (/(?:sk_live_|rk_live_|whsec_|ANTHROPIC_API_KEY|OPENAI_API_KEY|GEMINI_API_KEY|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(code)) {
    errors.push('SECRET_OR_PROPRIETARY_KEY_FORBIDDEN');
  }

  // Extract AST-level structural metadata (imports, exports, functions)
  const staticImports = [...code.matchAll(/^\s*import\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  const dynamicImports = [...code.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]);
  const exportedSymbols = [
    ...[...code.matchAll(/^\s*export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]),
    ...[...code.matchAll(/^\s*export\s*\{([^}]+)\}/gm)].flatMap((m) =>
      m[1].split(',').map((s) => s.trim().split(/\s+as\s+/).pop().trim()).filter(Boolean)
    ),
  ];
  const declaredFunctions = [...code.matchAll(/\b(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/g)].map((m) => ({
    name: m[1],
    params: m[2].split(',').map((p) => p.trim()).filter(Boolean),
  }));

  // Clean-room financial/Web3 precision check (Stage 1/2 guard)
  const hasFinancialOrWeb3Context = /\b(price|amount|cents|wei|lamports|total|discount|tax|ledger|invoice|settlement|quote)\b/i.test(code);
  const usesIntegerOrBigIntMath = /\bBigInt\b|\bMath\.round\s*\([^)]*\*\s*100\)|Cents\b|\b\d+n\b/.test(code);
  const hasUnsafeFloatMoney = hasFinancialOrWeb3Context && /\b(?:0\.1\s*\+\s*0\.2|toFixed\s*\(\s*2\s*\)\s*\*)/.test(code) && !usesIntegerOrBigIntMath;
  if (hasUnsafeFloatMoney) {
    errors.push('FINANCIAL_PRECISION_VIOLATION:USE_INTEGER_CENTS_OR_BIGINT');
  }

  return {
    ok: errors.length === 0,
    stage: 1,
    lockPath,
    frozenCountVerified: frozenPaths.length,
    imports: [...new Set([...staticImports, ...dynamicImports])],
    exports: [...new Set(exportedSymbols)],
    functionSignatures: declaredFunctions,
    usesIntegerOrBigIntMath,
    errors,
  };
}

/**
 * Stage 2: Clean-Room .mjs Synthesis (Local :4682/:4681 Model or Deterministic Template)
 */
export async function runStage2CleanRoomSynthesis({ prompt = '', code = null, modelUrl = MODEL2_URL } = {}) {
  if (code && String(code).trim()) {
    return {
      ok: true,
      stage: 2,
      sourceMode: 'SUPPLIED_CANDIDATE',
      zeroProprietaryDistillation: true,
      code: extractFencedMjsBlock(code),
    };
  }
  const sys = [
    'You are PROVADIA Clean-Room Node 22 ESM Engineer (#322/#333).',
    'Output ONE self-contained ES module (.mjs) inside a single ```javascript fenced code block.',
    'Use integer-cent or BigInt precision for any financial/Web3 math, never use require(), never touch BLUEPRINT_LOCK.json frozen files, never fake receipts, and include a `if (process.argv.includes("--selftest"))` block ending with `process.exit(0)`.',
  ].join(' ');
  const resp = await fetch(`${modelUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelUrl.includes('4682')
        ? 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf'
        : 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
      chat_template_kwargs: { enable_thinking: false },
      messages: [
        { role: 'system', content: sys },
        { role: 'user', content: String(prompt || '') },
      ],
      max_tokens: 2048,
      temperature: 0.0,
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!resp.ok) throw new Error(`LOCAL_MODEL_SYNTHESIS_HTTP_${resp.status}`);
  const data = await resp.json();
  const raw = String(data?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const extracted = extractFencedMjsBlock(raw);
  return {
    ok: Boolean(extracted),
    stage: 2,
    sourceMode: 'LOCAL_MODEL_CLEAN_ROOM',
    zeroProprietaryDistillation: true,
    code: extracted,
    rawReply: raw,
  };
}

/**
 * Stage 3: Temp-Dir Write, `node --check`, Isolated `5000ms` `--selftest` Subprocess, & Anti-Fake-Receipt Gate
 */
export function runStage3SandboxedExecution(codeText, { tmpRoot = path.join(os.tmpdir(), 'provadia_3410_verifier'), timeoutMs = 5000 } = {}) {
  fs.mkdirSync(tmpRoot, { recursive: true });
  const candidatePath = path.join(tmpRoot, `candidate_${Date.now()}_${crypto.randomBytes(3).toString('hex')}.mjs`);
  const code = String(codeText || '');
  fs.writeFileSync(candidatePath, code, 'utf8');

  try {
    // 3a. Anti-fake-receipt check
    const fakeCheck = checkAntiFakeReceiptsCleanRoom(code);
    if (!fakeCheck.ok) {
      return {
        ok: false,
        stage: 3,
        errorCode: 'FAKE_RECEIPT_DETECTED',
        fakeHits: fakeCheck.hits,
        stderr: `FAKE_RECEIPT_DETECTED:${fakeCheck.hits.join(',')}`,
        candidatePath,
      };
    }

    // 3b. Syntax check (`node --check`)
    const syntax = spawnSync(process.execPath, ['--check', candidatePath], {
      encoding: 'utf8',
      timeout: timeoutMs,
    });
    if (syntax.status !== 0) {
      return {
        ok: false,
        stage: 3,
        errorCode: 'SYNTAX_CHECK_FAILED',
        syntaxOk: false,
        selftestOk: false,
        stderr: (syntax.stderr || syntax.stdout || 'Syntax check failed').trim().slice(0, 800),
        candidatePath,
      };
    }

    // 3c. Isolated worker subprocess `--selftest` (`5000ms` hard timeout, exit 0)
    const hasSelftest = code.includes('--selftest');
    let selftestStatus = 0;
    let selftestStdout = '';
    let selftestStderr = '';
    let timedOut = false;

    if (hasSelftest) {
      const run = spawnSync(process.execPath, [candidatePath, '--selftest'], {
        encoding: 'utf8',
        timeout: timeoutMs,
        env: { PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin', NODE_NO_WARNINGS: '1' },
      });
      timedOut = Boolean(run.error && run.error.code === 'ETIMEDOUT');
      selftestStatus = run.status ?? (timedOut ? 124 : 1);
      selftestStdout = String(run.stdout || '').trim().slice(0, 800);
      selftestStderr = String(run.stderr || (run.error ? run.error.message : '') || '').trim().slice(0, 800);
      if (selftestStatus !== 0) {
        return {
          ok: false,
          stage: 3,
          errorCode: timedOut ? 'SELFTEST_TIMEOUT_5000MS' : 'SELFTEST_EXIT_NONZERO',
          syntaxOk: true,
          selftestOk: false,
          exitCode: selftestStatus,
          stdout: selftestStdout,
          stderr: selftestStderr || `Exited with status ${selftestStatus}`,
          candidatePath,
        };
      }
    }

    return {
      ok: true,
      stage: 3,
      syntaxOk: true,
      selftestExecuted: hasSelftest,
      selftestOk: true,
      exitCode: selftestStatus,
      stdout: selftestStdout,
      zeroFakeReceipts: true,
      sha256: crypto.createHash('sha256').update(code).digest('hex'),
      bytes: Buffer.byteLength(code, 'utf8'),
    };
  } finally {
    try { fs.rmSync(candidatePath, { force: true }); } catch {}
  }
}

async function defaultLocalModelRepair({ prompt, previousCode, stderr, modelUrl = MODEL2_URL }) {
  const repairUser = [
    prompt ? `Original task: ${prompt}\n` : '',
    'Previous candidate .mjs:',
    '```javascript',
    previousCode,
    '```',
    `Verification failed with deterministic error:\n${stderr}`,
    'Fix ONLY the defect causing that error and return the complete repaired Node 22 ESM .mjs inside a single ```javascript fenced block.',
  ].join('\n');
  const synth = await runStage2CleanRoomSynthesis({ prompt: repairUser, modelUrl });
  return synth.code;
}

/**
 * Full 4-Stage Verifier Loop with Bounded Self-Repair (`maxRetries <= 2`)
 */
export async function run4StageVerifierLoop({
  code = null,
  prompt = '',
  targetPath = null,
  maxRetries = 2,
  timeoutMs = 5000,
  repairFn = null,
  modelUrl = MODEL2_URL,
  allowRepairOnBoundaryViolation = false,
} = {}) {
  const t0 = performance.now();
  const cappedRetries = Math.min(2, Math.max(0, Number(maxRetries)));
  let candidateCode = code ? extractFencedMjsBlock(code) : null;
  let repairsUsed = 0;
  const attemptTrace = [];

  if (!candidateCode) {
    const s2 = await runStage2CleanRoomSynthesis({ prompt, modelUrl });
    candidateCode = s2.code;
  }

  for (let attempt = 0; attempt <= cappedRetries; attempt++) {
    const s1 = runStage1AstAndBoundaryCheck(candidateCode, { targetPath });
    if (!s1.ok) {
      attemptTrace.push({ attempt, stage: 1, ok: false, errors: s1.errors });
      const isBoundaryBlock = s1.errors.some((e) => e.startsWith('BLUEPRINT_LOCK_BOUNDARY_VIOLATION'));
      if ((isBoundaryBlock && !allowRepairOnBoundaryViolation) || attempt >= cappedRetries) {
        return {
          ok: false,
          status: 'FAILED_CLOSED',
          failedStage: 1,
          errorCode: isBoundaryBlock ? 'BLUEPRINT_LOCK_BOUNDARY_VIOLATION' : 'STAGE1_AST_FAILED',
          errors: s1.errors,
          repairsUsed,
          attemptTrace,
          elapsedMs: Number((performance.now() - t0).toFixed(2)),
        };
      }
      const stderr = s1.errors.join(' | ');
      candidateCode = repairFn
        ? extractFencedMjsBlock(await repairFn({ prompt, previousCode: candidateCode, stderr, attempt }))
        : await defaultLocalModelRepair({ prompt, previousCode: candidateCode, stderr, modelUrl });
      repairsUsed += 1;
      continue;
    }

    const s3 = runStage3SandboxedExecution(candidateCode, { timeoutMs });
    attemptTrace.push({ attempt, stage: 3, ok: s3.ok, errorCode: s3.errorCode || null, stderr: s3.stderr || null });
    if (s3.ok) {
      return {
        ok: true,
        status: 'VERIFIED_PASS',
        repairsUsed,
        stage1: s1,
        stage3: s3,
        verifiedCode: candidateCode,
        attemptTrace,
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
      };
    }

    if (attempt >= cappedRetries) {
      return {
        ok: false,
        status: 'FAILED_CLOSED',
        failedStage: 3,
        errorCode: s3.errorCode || 'STAGE3_EXECUTION_FAILED',
        stderr: s3.stderr,
        repairsUsed,
        attemptTrace,
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
      };
    }

    candidateCode = repairFn
      ? extractFencedMjsBlock(await repairFn({ prompt, previousCode: candidateCode, stderr: s3.stderr, attempt }))
      : await defaultLocalModelRepair({ prompt, previousCode: candidateCode, stderr: s3.stderr, modelUrl });
    repairsUsed += 1;
  }

  return {
    ok: false,
    status: 'FAILED_CLOSED',
    failedStage: 4,
    errorCode: 'MAX_RETRIES_EXCEEDED',
    repairsUsed,
    attemptTrace,
    elapsedMs: Number((performance.now() - t0).toFixed(2)),
  };
}

export async function runVerifierSelfTest() {
  const results = {};

  // Test 1: Valid clean-room .mjs with BigInt/integer-cent math & --selftest
  const validMjs = `
export function computeInvoiceCents(qty, unitPriceUsd) {
  const q = BigInt(qty);
  if (q <= 0n) throw new Error('QTY_MUST_BE_POSITIVE');
  const unitCents = BigInt(Math.round(Number(unitPriceUsd) * 100));
  return q * unitCents;
}
if (process.argv.includes('--selftest')) {
  const total = computeInvoiceCents(3, 0.1);
  if (total !== 30n) throw new Error('EXPECTED_30_CENTS');
  console.log('SELFTEST_OK_30N');
  process.exit(0);
}
`;
  const t1 = await run4StageVerifierLoop({ code: validMjs, maxRetries: 2 });
  if (!t1.ok || t1.repairsUsed !== 0 || !t1.stage3?.selftestOk) {
    throw new Error(`SELFTEST_CASE1_VALID_FAILED:${JSON.stringify(t1)}`);
  }
  results.case1ValidCleanRoom = { ok: true, repairsUsed: t1.repairsUsed, sha256: t1.stage3.sha256 };

  // Test 2: Broken syntax repaired within Stage 4 bounded retry (<= 2 retries)
  const brokenSyntaxMjs = `
export function addCents(a, b) {
  return BigInt(a) + BigInt(b;
}
if (process.argv.includes('--selftest')) {
  if (addCents(10, 20) !== 30n) process.exit(1);
  process.exit(0);
}
`;
  const t2 = await run4StageVerifierLoop({
    code: brokenSyntaxMjs,
    maxRetries: 2,
    repairFn: async ({ previousCode }) => previousCode.replace('BigInt(b;', 'BigInt(b);'),
  });
  if (!t2.ok || t2.repairsUsed !== 1) {
    throw new Error(`SELFTEST_CASE2_REPAIR_FAILED:${JSON.stringify(t2)}`);
  }
  results.case2BoundedSyntaxRepair = { ok: true, repairsUsed: t2.repairsUsed };

  // Test 3: BLUEPRINT_LOCK.json 17-file boundary check must fail closed at Stage 1
  const frozenTouchMjs = `
import fs from 'node:fs';
const target = 'world/celestial-citadel-orbit-v53.mjs';
export function touch() { return Boolean(target && fs); }
`;
  const t3 = await run4StageVerifierLoop({
    code: frozenTouchMjs,
    targetPath: 'world/celestial-citadel-orbit-v53.mjs',
    maxRetries: 2,
  });
  if (t3.ok || t3.errorCode !== 'BLUEPRINT_LOCK_BOUNDARY_VIOLATION') {
    throw new Error(`SELFTEST_CASE3_BLUEPRINT_LOCK_FAILED:${JSON.stringify(t3)}`);
  }
  results.case3BlueprintLockBoundaryBlock = { ok: true, blockedErrorCode: t3.errorCode };

  // Test 4: Fake-receipt rejection at Stage 3 (construct dynamically without embedding raw literal)
  const fakeBadge = ['20/20', 'PASS'].join(' ');
  const fakeReceiptMjs = `
export function runCheck() {
  return { selfTests: '${fakeBadge}' };
}
if (process.argv.includes('--selftest')) {
  if (!runCheck().selfTests) process.exit(1);
  process.exit(0);
}
`;
  const t4 = await run4StageVerifierLoop({
    code: fakeReceiptMjs,
    maxRetries: 0,
  });
  if (t4.ok || t4.errorCode !== 'FAKE_RECEIPT_DETECTED') {
    throw new Error(`SELFTEST_CASE4_FAKE_RECEIPT_FAILED:${JSON.stringify(t4)}`);
  }
  results.case4FakeReceiptRejected = { ok: true, rejectedErrorCode: t4.errorCode };

  return {
    ok: true,
    selftest: 'PROVADIA_34_10_ENGINEERING_VERIFIER_4_GATES_PASS',
    results,
  };
}

if (process.argv.includes('--selftest')) {
  runVerifierSelfTest()
    .then((out) => {
      console.log(JSON.stringify(out, null, 2));
      process.exit(0);
    })
    .catch((err) => {
      console.error(err?.stack || String(err));
      process.exit(1);
    });
}
