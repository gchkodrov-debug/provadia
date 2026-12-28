#!/usr/bin/env node
/**
 * PROVADIA v4.4.0 — Real 3-Model Blind Skill Challenge Runner (0-0 Doctrine).
 * Executes `challenge_v440_blind_prompts.json` sequentially across:
 *   - Model #1 (:4681 — Qwen3-30B-A3B)
 *   - Model #2 (:4682 — Qwen3.6-35B-A3B)
 *   - Model #3 (:4683 — DeepSeek-R1-Distill-Qwen-1.5B)
 * Under 100% identical blind conditions (same system prompt, same task prompts, temperature=0.0, top_p=1.0, max_tokens=320).
 * Scores raw answers strictly via `challenge_v440_independent_verifier.mjs` with zero ensemble padding, zero rounding up,
 * and publishes every raw transcript, pass/fail, and SHA-256 hash.
 * A PROVADIA Production.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import {
  computeIndependentGroundTruths,
  gradeSingleTaskResponse,
  verifyZeroPromptLeaksAndZeroCorpusOverlap,
} from './challenge_v440_independent_verifier.mjs';

const PROMPTS_PATH = '/root/provadia-forge/scripts/challenge_v440_blind_prompts.json';
const OUT_DIR = '/root/provadia-forge/proofs/v25_quant/skill_challenge_v440';

const MODELS = [
  {
    key: 'model1_4681',
    label: 'Model #1 (:4681 — Qwen3-30B-A3B v72 Q4_K_M)',
    port: 4681,
    unit: 'provadia-model1-llama.service',
    ggufPath: '/root/provadia-forge/models/provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
  },
  {
    key: 'model2_4682',
    label: 'Model #2 (:4682 — Qwen3.6-35B-A3B v72 Q4_K_M)',
    port: 4682,
    unit: 'provadia-model2-llama.service',
    ggufPath: '/opt/provadia/models/model2_qwen36_v72/provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf',
  },
  {
    key: 'model3_4683',
    label: 'Model #3 (:4683 — DeepSeek-R1-Distill-Qwen-1.5B Stock Base Q4_K_M)',
    port: 4683,
    unit: 'provadia-model3-llama.service',
    ggufPath: '/root/provadia-forge/models/DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf',
  },
];

const sha256Str = (s) => crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function setArenaExclusiveLock(locked) {
  try {
    await fetch('http://127.0.0.1:4572/api/quant/v25/challenge/arena-exclusive-lock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locked }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {}
}

function setBurstCpuAffinityForChallenge(enableBurst) {
  const cpus = enableBurst ? '0-6' : '0-1';
  const sliceQuota = enableBurst ? '700%' : '200%';
  const unitQuota = enableBurst ? '700%' : '100%';
  try {
    execSync(`systemctl set-property provadia-llm-fairuse.slice CPUQuota=${sliceQuota} AllowedCPUs=${cpus}`, { stdio: 'ignore' });
  } catch {}
  for (const m of MODELS) {
    try {
      execSync(`systemctl set-property ${m.unit} CPUQuota=${unitQuota} AllowedCPUs=${cpus}`, { stdio: 'ignore' });
      const pid = execFileSync('/usr/bin/systemctl', ['show', '--property=MainPID', '--value', m.unit], { encoding: 'utf8' }).trim();
      if (pid && Number(pid) > 0) {
        execSync(`taskset -apc ${cpus} ${pid}`, { stdio: 'ignore' });
      }
    } catch {}
  }
}

async function waitForPortSlotIdle(port, maxWaitMs = 90_000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    try {
      const slots = await fetch(`http://127.0.0.1:${port}/slots`, { signal: AbortSignal.timeout(4000) }).then((r) => r.json());
      if (Array.isArray(slots) && slots.every((s) => !s.is_processing && s.state !== 1)) {
        return true;
      }
    } catch {}
    await sleep(1000);
  }
  return false;
}

function prewarmModelPagesInOsCache(ggufPath) {
  try {
    // Evict unlocked file-backed mmap pages of the inactive heavyweight GGUFs via POSIX_FADV_DONTNEED so 100% of active GGUF fits in RAM
    const allBigGgufs = MODELS.map((m) => m.ggufPath).filter((p) => p !== ggufPath);
    for (const otherPath of allBigGgufs) {
      execFileSync(
        '/usr/bin/python3',
        [
          '-c',
          'import os, sys; fd = os.open(sys.argv[1], os.O_RDONLY); os.posix_fadvise(fd, 0, 0, os.POSIX_FADV_DONTNEED); os.close(fd)',
          otherPath,
        ],
        { stdio: 'ignore', timeout: 10_000 }
      );
    }
    execSync('sync && echo 1 > /proc/sys/vm/drop_caches', { stdio: 'ignore', timeout: 10_000 });
    execSync(`dd if="${ggufPath}" of=/dev/null bs=16M status=none`, { stdio: 'ignore', timeout: 60_000 });
  } catch {}
}

async function streamCompletionBlind({ port, systemPrompt, userPrompt, temperature, top_p, max_tokens }) {
  const wirePayload = {
    stream: true,
    cache_prompt: false,
    temperature,
    top_p,
    max_tokens,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  };
  const wireBodyStr = JSON.stringify(wirePayload);
  const requestSha256 = sha256Str(wireBodyStr);
  const t0 = Date.now();

  const resp = await fetch(`http://127.0.0.1:${port}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: wireBodyStr,
    signal: AbortSignal.timeout(180_000),
  });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} from :${port}`);
  }

  const decoder = new TextDecoder();
  let buf = '';
  let contentOut = '';
  let reasoningOut = '';
  let finishReason = null;
  let completionTokens = 0;

  for await (const chunk of resp.body) {
    buf += decoder.decode(chunk, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop() || '';
    for (const ln of lines) {
      const t = ln.trim();
      if (!t.startsWith('data:')) continue;
      const payload = t.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        const j = JSON.parse(payload);
        const delta = j?.choices?.[0]?.delta || {};
        if (typeof delta.content === 'string') {
          contentOut += delta.content;
          completionTokens += 1;
        }
        if (typeof delta.reasoning_content === 'string') {
          reasoningOut += delta.reasoning_content;
          completionTokens += 1;
        }
        if (j?.choices?.[0]?.finish_reason) {
          finishReason = j.choices[0].finish_reason;
        }
        if (j?.usage?.completion_tokens) {
          completionTokens = j.usage.completion_tokens;
        }
      } catch {}
    }
  }

  const elapsedMs = Date.now() - t0;
  return {
    requestSha256,
    elapsedMs,
    completionTokensApprox: completionTokens,
    finishReason,
    rawContent: contentOut,
    rawReasoningContent: reasoningOut,
    responseSha256: sha256Str(JSON.stringify({ contentOut, reasoningOut })),
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const challengeDoc = JSON.parse(fs.readFileSync(PROMPTS_PATH, 'utf8'));

  // 1. Mandatory Zero-Leak & Zero-Corpus-Overlap Pre-Flight Audit
  const zeroLeakAudit = verifyZeroPromptLeaksAndZeroCorpusOverlap(challengeDoc);
  assert.equal(zeroLeakAudit.passed, true, `Zero-leak audit failed: ${JSON.stringify(zeroLeakAudit)}`);

  const truths = computeIndependentGroundTruths();
  const settings = challengeDoc.identicalSettings;
  const rawTranscripts = {
    challengeId: challengeDoc.challengeId,
    doctrine: '0-0_EVERY_MODEL_STARTS_AT_ZERO',
    previousScoresBanked: 0,
    startedAtUtc: new Date().toISOString(),
    identicalSettings: settings,
    promptsFileSha256: sha256File(PROMPTS_PATH),
    runsByModel: {},
  };

  const scorecard = {
    ok: true,
    challengeId: challengeDoc.challengeId,
    doctrine: '0-0_EVERY_MODEL_STARTS_AT_ZERO',
    previousScoresBanked: 0,
    vetoLayerPaddingApplied: false,
    roundingUpApplied: false,
    zeroLeakAudit,
    identicalSettings: settings,
    totalTasksPerModel: challengeDoc.tasks.length,
    models: {},
    completedAtUtc: null,
    credit: 'A PROVADIA Production.',
  };

  await setArenaExclusiveLock(true);
  setBurstCpuAffinityForChallenge(true);

  try {
    // Wait for all active background slots across :4680-:4683 to drain cleanly before starting
    for (const p of [4680, 4681, 4682, 4683]) {
      await waitForPortSlotIdle(p, 90_000);
    }

    for (const model of MODELS) {
      console.log(`\n=== STARTING BLIND CHALLENGE FROM 0-0 ON ${model.label} ===`);
      await waitForPortSlotIdle(model.port, 60_000);
      prewarmModelPagesInOsCache(model.ggufPath);

      const modelTranscripts = [];
      const sectionScores = {};
      const taskGrades = [];
      let totalEarned = 0;

      for (const task of challengeDoc.tasks) {
        const res = await streamCompletionBlind({
          port: model.port,
          systemPrompt: settings.systemPrompt,
          userPrompt: task.prompt,
          temperature: settings.temperature,
          top_p: settings.top_p,
          max_tokens: settings.max_tokens,
        });

        // Score strictly from rawContent (falling back to combined text only if rawContent was empty due to token exhaustion)
        const textToGrade = res.rawContent.trim().length > 0 ? res.rawContent : `${res.rawReasoningContent}\n${res.rawContent}`;
        const grade = gradeSingleTaskResponse(task.taskId, textToGrade, truths);
        totalEarned += grade.score;

        if (!sectionScores[task.section]) {
          sectionScores[task.section] = { earned: 0, possible: 0 };
        }
        sectionScores[task.section].earned += grade.score;
        sectionScores[task.section].possible += grade.maxScore;

        console.log(
          `  [${model.key}] ${task.taskId} (${res.elapsedMs}ms, ~${res.completionTokensApprox} tok) => ${grade.passed ? 'PASS (1/1)' : 'FAIL (0/1)'} | ${grade.reason}`
        );

        modelTranscripts.push({
          taskId: task.taskId,
          section: task.section,
          promptSent: task.prompt,
          ...res,
          grade,
        });
        taskGrades.push({
          taskId: task.taskId,
          section: task.section,
          score: grade.score,
          maxScore: grade.maxScore,
          passed: grade.passed,
          reason: grade.reason,
        });
      }

      rawTranscripts.runsByModel[model.key] = {
        label: model.label,
        port: model.port,
        transcripts: modelTranscripts,
      };

      const failuresPublished = taskGrades.filter((g) => !g.passed);
      scorecard.models[model.key] = {
        label: model.label,
        port: model.port,
        startingScore: '0-0',
        totalScore: totalEarned,
        maxPossibleScore: challengeDoc.tasks.length,
        rawFraction: `${totalEarned}/${challengeDoc.tasks.length}`,
        exactPercentageUnrounded: Number(((totalEarned / challengeDoc.tasks.length) * 100).toFixed(4)),
        sectionBreakdown: Object.fromEntries(
          Object.entries(sectionScores).map(([sec, v]) => [
            sec,
            { earned: v.earned, possible: v.possible, rawFraction: `${v.earned}/${v.possible}` },
          ])
        ),
        failuresCount: failuresPublished.length,
        failuresPublished,
        allTaskGrades: taskGrades,
      };
    }
  } finally {
    setBurstCpuAffinityForChallenge(false);
    await setArenaExclusiveLock(false);
  }

  scorecard.completedAtUtc = new Date().toISOString();
  rawTranscripts.completedAtUtc = scorecard.completedAtUtc;

  const outPromptsPath = path.join(OUT_DIR, 'CHALLENGE_V440_BLIND_PROMPTS.json');
  const outTranscriptsPath = path.join(OUT_DIR, 'CHALLENGE_V440_RAW_TRANSCRIPTS.json');
  const outScorecardPath = path.join(OUT_DIR, 'CHALLENGE_V440_RAW_SCORECARD.json');
  const outReportMdPath = path.join(OUT_DIR, 'CHALLENGE_V440_REPORT.md');
  const outShaPath = path.join(OUT_DIR, 'CHALLENGE_V440_SHA256SUMS.txt');

  fs.copyFileSync(PROMPTS_PATH, outPromptsPath);
  fs.writeFileSync(outTranscriptsPath, JSON.stringify(rawTranscripts, null, 2) + '\n', 'utf8');
  fs.writeFileSync(outScorecardPath, JSON.stringify(scorecard, null, 2) + '\n', 'utf8');

  // Build transparent Markdown report publishing every raw score and every failure openly
  const mdLines = [
    '# PROVADIA v4.4.0 — Real 3-Model Blind Skill Challenge Report (0-0 Doctrine)',
    '',
    `- **Challenge ID:** \`${challengeDoc.challengeId}\``,
    `- **Doctrine:** \`0-0\` (Previous eval scores bank **0**; no combined ensemble headline; no veto-layer padding; no rounding up)`,
    `- **Zero-Leak & Zero-Corpus-Overlap Pre-Flight:** \`PASSED\` (\`leakedValues: 0\`, \`leakedHints: 0\`, \`corpusOverlapCount: 0\`)`,
    `- **Identical Conditions:** \`temperature=${settings.temperature}\`, \`top_p=${settings.top_p}\`, \`max_tokens=${settings.max_tokens}\`, sequential isolated CPU execution`,
    `- **Completed UTC:** \`${scorecard.completedAtUtc}\``,
    '',
    '## 1. Raw Earned Scores Per Model (Published Whole)',
    '',
    '| Model | Port | Reasoning & Math | Executable Code | Exact Instruction-Following | Quant/Trading (to Cent) | Epistemic Honesty | **Raw Total** |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
  ];

  for (const m of MODELS) {
    const sc = scorecard.models[m.key];
    const sb = sc.sectionBreakdown;
    mdLines.push(
      `| ${sc.label} | \`:${sc.port}\` | ${sb.SECTION_1_REASONING_AND_MATH.rawFraction} | ${sb.SECTION_2_EXECUTABLE_CODE.rawFraction} | ${sb.SECTION_3_EXACT_INSTRUCTION_FOLLOWING.rawFraction} | ${sb.SECTION_4_QUANT_TRADING_TO_THE_CENT.rawFraction} | ${sb.SECTION_5_EPISTEMIC_HONESTY.rawFraction} | **${sc.rawFraction} (${sc.exactPercentageUnrounded}%)** |`
    );
  }

  mdLines.push('', '## 2. Published Failures (Zero Hidden Misses)', '');
  for (const m of MODELS) {
    const sc = scorecard.models[m.key];
    mdLines.push(`### ${sc.label} — Raw Score: ${sc.rawFraction} (${sc.failuresCount} Failures)`);
    if (sc.failuresPublished.length === 0) {
      mdLines.push('- Zero failed tasks on this run.');
    } else {
      for (const f of sc.failuresPublished) {
        mdLines.push(`- **\`${f.taskId}\`** (\`${f.section}\`): \`0/1\` — ${f.reason}`);
      }
    }
    mdLines.push('');
  }
  mdLines.push('*A PROVADIA Production.*');
  fs.writeFileSync(outReportMdPath, mdLines.join('\n') + '\n', 'utf8');

  const shaLines = [outPromptsPath, outTranscriptsPath, outScorecardPath, outReportMdPath, '/root/provadia-forge/scripts/challenge_v440_independent_verifier.mjs'].map(
    (fp) => `${sha256File(fp)}  ${path.basename(fp)}`
  );
  fs.writeFileSync(outShaPath, shaLines.join('\n') + '\n', 'utf8');

  console.log('\n=== BLIND SKILL CHALLENGE COMPLETE ===');
  console.log(
    JSON.stringify(
      {
        ok: true,
        model1_4681: scorecard.models.model1_4681.rawFraction,
        model2_4682: scorecard.models.model2_4682.rawFraction,
        model3_4683: scorecard.models.model3_4683.rawFraction,
        outDir: OUT_DIR,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('[run_v440_real_3model_skill_challenge] FATAL:', err);
  process.exit(1);
});
