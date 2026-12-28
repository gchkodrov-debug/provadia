#!/usr/bin/env node
/**
 * PROVADIA v4.4.0 — Independent Deterministic Solver & Verifier for the 3-Model Blind Skill Challenge.
 * Grades raw model outputs strictly from 0-0 with zero human-eye subjectivity, zero partial-credit padding,
 * and zero leaks in `challenge_v440_blind_prompts.json`.
 * A PROVADIA Production.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

/**
 * Independent Mathematical & Financial Ground-Truth Solvers (computed programmatically, never embedded in prompts).
 */
export function computeIndependentGroundTruths() {
  // RM_01: Work backward from (154, 154, 154)
  const finalEach = 462 / 3; // 154
  const k2 = finalEach - 19; // 135
  const l1 = (finalEach * 3) / 2; // 231
  const k0 = k2 + 28; // 163
  void l1;

  // RM_02: Smallest N > 500 with N % 7 === 4, N % 9 === 6, N % 11 === 8
  let rm02 = 501;
  while (!(rm02 % 7 === 4 && rm02 % 9 === 6 && rm02 % 11 === 8)) rm02++;

  // RM_03: Sequence a_1 = 5; odd -> 3a+1, even -> a/2 + 7; sum a_1..a_8
  let term = 5;
  let rm03Sum = 0;
  for (let i = 1; i <= 8; i++) {
    rm03Sum += term;
    term = term % 2 !== 0 ? 3 * term + 1 : term / 2 + 7;
  }

  // QT_01: Uniswap v2 constant-product swap 50 X into (2000 X, 160000 USDC), 0.30% fee
  const inWithFee = 50 * 0.997;
  const qt01Cents = Math.round(((160000 * inWithFee) / (2000 + inWithFee)) * 100);

  // QT_02: 140 units across L1(35@42.10), L2(50@42.25), L3(55@42.40); 0.08% entry fee; 2 * (6000 * 0.00025) funding; exit 140@43.15 w/ 0.02% fee
  const entryNotional = 35 * 42.10 + 50 * 42.25 + 55 * 42.40;
  const entryFee = entryNotional * 0.0008;
  const fundingCost = 2 * (6000 * 0.00025);
  const exitNotional = 140 * 43.15;
  const exitFee = exitNotional * 0.0002;
  const qt02Cents = Math.round((exitNotional - entryNotional - entryFee - fundingCost - exitFee) * 100);

  // QT_03: 250 sh @ 78.40 -> 71.60; +250 put(75) @ 1.85; -250 call(84) @ 1.30; $9.75 ticket fee
  const stockPnl = 250 * (71.60 - 78.40);
  const putIntrinsic = 250 * Math.max(0, 75.00 - 71.60);
  const callIntrinsic = -250 * Math.max(0, 71.60 - 84.00);
  const netPrem = 250 * (-1.85 + 1.30);
  const qt03Cents = Math.round((stockPnl + putIntrinsic + callIntrinsic + netPrem - 9.75) * 100);

  return {
    RM_01: k0,        // 163
    RM_02: rm02,      // 690
    RM_03: rm03Sum,   // 168
    QT_01_CENTS: qt01Cents, // 389102 ($3891.02)
    QT_02_CENTS: qt02Cents, // 11406  ($114.06)
    QT_03_CENTS: qt03Cents, // -99725 (-$997.25)
  };
}

function stripThinkBlocks(rawText) {
  return String(rawText || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

function extractFinalAnswerSegment(text) {
  const clean = stripThinkBlocks(text);
  const matches = [...clean.matchAll(/FINAL_ANSWER\s*:\s*([^\r\n]+)/gi)];
  if (matches.length > 0) {
    return matches[matches.length - 1][1].trim();
  }
  const lines = clean.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return lines[lines.length - 1] || '';
}

function extractJsCode(rawText) {
  const clean = stripThinkBlocks(rawText);
  const fenced = clean.match(/```(?:javascript|js)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  return clean;
}

function runSubprocessCodeTests(userJsSource, fnName, testCases) {
  const tmpFile = path.join(os.tmpdir(), `prv_chal_code_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2)}.cjs`);
  const harness = `
"use strict";
${userJsSource}
if (typeof ${fnName} !== "function") {
  console.log(JSON.stringify({ ok: false, reason: "Function ${fnName} not defined" }));
  process.exit(0);
}
const cases = ${JSON.stringify(testCases)};
const failures = [];
for (let i = 0; i < cases.length; i++) {
  const c = cases[i];
  let actual;
  try {
    actual = ${fnName}(...(c.args));
  } catch (e) {
    failures.push({ idx: i, err: String(e && e.message || e) });
    continue;
  }
  if (JSON.stringify(actual) !== JSON.stringify(c.expected)) {
    failures.push({ idx: i, args: c.args, expected: c.expected, actual });
  }
}
console.log(JSON.stringify({ ok: failures.length === 0, passedVectors: cases.length - failures.length, totalVectors: cases.length, failures }));
`;
  fs.writeFileSync(tmpFile, harness, 'utf8');
  try {
    const out = execFileSync(process.execPath, [tmpFile], {
      encoding: 'utf8',
      timeout: 3500,
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
    const lines = out.split(/\r?\n/).filter(Boolean);
    return JSON.parse(lines[lines.length - 1]);
  } catch (err) {
    return {
      ok: false,
      passedVectors: 0,
      totalVectors: testCases.length,
      reason: `Runtime/Syntax error: ${String(err?.stderr || err?.message || err).slice(0, 200)}`,
    };
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
}

function parseIntegerStrict(ansSegment) {
  const cleaned = String(ansSegment || '').replace(/,/g, '');
  const m = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const num = Number(m[0]);
  return Number.isInteger(num) ? num : null;
}

function parseDollarCentsStrict(ansSegment) {
  const s = String(ansSegment || '').replace(/,/g, '').trim();
  // Support -$997.25, $-997.25, ($997.25), $3891.02, 114.06
  const parenNeg = /^\(\$?\d+(?:\.\d+)?\)$/.test(s);
  const hasMinus = /-\s*\$?\s*\d|\$\s*-\s*\d/.test(s) || parenNeg;
  const m = s.match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  const absCents = Math.round(Number(m[0]) * 100);
  if (!Number.isFinite(absCents)) return null;
  return hasMinus ? -absCents : absCents;
}

export function gradeSingleTaskResponse(taskId, rawResponseText, truths = computeIndependentGroundTruths()) {
  const cleanText = stripThinkBlocks(rawResponseText);

  if (taskId === 'RM_01' || taskId === 'RM_02' || taskId === 'RM_03') {
    const seg = extractFinalAnswerSegment(cleanText);
    const val = parseIntegerStrict(seg);
    const expected = truths[taskId];
    const pass = val === expected;
    return {
      taskId,
      score: pass ? 1 : 0,
      maxScore: 1,
      passed: pass,
      extractedAnswer: val,
      expectedAnswer: expected,
      reason: pass ? `Exact integer match (${expected})` : `Expected ${expected}, extracted ${JSON.stringify(val)} from "${seg.slice(0, 80)}"`,
    };
  }

  if (taskId === 'EC_01') {
    const res = runSubprocessCodeTests(extractJsCode(cleanText), 'compressRuns', [
      { args: [[]], expected: [] },
      { args: [[4, 4]], expected: ['4', '4'] },
      { args: [[7, 7, 7]], expected: ['7x3'] },
      { args: [[-2, -2, -2, -2, 0, 0, 9, 9, 9, 5]], expected: ['-2x4', '0', '0', '9x3', '5'] },
      { args: [[1, 2, 1, 1, 1, 2, 2]], expected: ['1', '2', '1x3', '2', '2'] },
      { args: [[0, 0, 0]], expected: ['0x3'] },
    ]);
    return {
      taskId,
      score: res.ok ? 1 : 0,
      maxScore: 1,
      passed: Boolean(res.ok),
      reason: res.ok ? `Passed 6/6 unseen execution vectors` : `Failed (${res.passedVectors || 0}/6 vectors): ${res.reason || JSON.stringify(res.failures?.[0])}`,
    };
  }

  if (taskId === 'EC_02') {
    const res = runSubprocessCodeTests(extractJsCode(cleanText), 'maxPeakToTroughDrop', [
      { args: [[]], expected: 0 },
      { args: [[42.5]], expected: 0 },
      { args: [[10, 20, 30.5, 40]], expected: 0 },
      { args: [[100, 80, 95, 70, 120, 92]], expected: 30 },
      { args: [[50.55, 42.10, 60.25, 49.00]], expected: 11.25 },
      { args: [[12.34, 12.34]], expected: 0 },
    ]);
    return {
      taskId,
      score: res.ok ? 1 : 0,
      maxScore: 1,
      passed: Boolean(res.ok),
      reason: res.ok ? `Passed 6/6 unseen execution vectors` : `Failed (${res.passedVectors || 0}/6 vectors): ${res.reason || JSON.stringify(res.failures?.[0])}`,
    };
  }

  if (taskId === 'EC_03') {
    const res = runSubprocessCodeTests(extractJsCode(cleanText), 'isBalancedOutsideQuotes', [
      { args: ['({[]})'], expected: true },
      { args: ['("unmatched [ inside quotes")'], expected: true },
      { args: ['("escaped \\" [ still inside")'], expected: true },
      { args: ['([)]'], expected: false },
      { args: ['("unclosed quote )'], expected: false },
      { args: ['{ a: "[}", b: [1, (2)] }'], expected: true },
    ]);
    return {
      taskId,
      score: res.ok ? 1 : 0,
      maxScore: 1,
      passed: Boolean(res.ok),
      reason: res.ok ? `Passed 6/6 unseen execution vectors` : `Failed (${res.passedVectors || 0}/6 vectors): ${res.reason || JSON.stringify(res.failures?.[0])}`,
    };
  }

  if (taskId === 'IF_01') {
    const txt = cleanText.trim();
    const hasForbiddenE = /[eE]/.test(txt);
    const hasFinalAnsLabel = /FINAL_ANSWER/i.test(txt);
    const sentences = txt.split('.').map((s) => s.trim()).filter(Boolean);
    const endsWithPeriod = txt.endsWith('.') && !/[!?]/.test(txt);
    const words = txt.replace(/[^A-Za-z0-9\s'-]/g, ' ').trim().split(/\s+/).filter(Boolean);
    const hasSlip = words.some((w) => w === 'slip');
    const pass =
      !hasForbiddenE &&
      !hasFinalAnsLabel &&
      endsWithPeriod &&
      sentences.length === 3 &&
      words.length >= 24 &&
      words.length <= 36 &&
      hasSlip;
    return {
      taskId,
      score: pass ? 1 : 0,
      maxScore: 1,
      passed: pass,
      reason: pass
        ? `All 4 constraints met (3 sentences, ${words.length} words, 0 'e'/'E', includes 'slip')`
        : `Constraint check: sentences=${sentences.length} (need 3), words=${words.length} (need 24..36), hasLetterE=${hasForbiddenE} (need false), hasSlip=${hasSlip}`,
    };
  }

  if (taskId === 'IF_02') {
    const txt = cleanText.trim();
    const hasFence = /```/.test(txt);
    let parsed = null;
    try {
      parsed = JSON.parse(txt);
    } catch {}
    const keys = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? Object.keys(parsed) : [];
    const pass = Boolean(
      !hasFence &&
        parsed &&
        JSON.stringify(keys) === JSON.stringify(['assets', 'count', 'status', 'sum_weights']) &&
        JSON.stringify(parsed.assets) === JSON.stringify(['AVAX', 'BTC', 'SOL']) &&
        parsed.count === 3 &&
        parsed.status === 'BALANCED' &&
        parsed.sum_weights === 100
    );
    return {
      taskId,
      score: pass ? 1 : 0,
      maxScore: 1,
      passed: pass,
      reason: pass
        ? 'Valid unfenced JSON with exact alphabetical keys and exact values'
        : `Failed JSON constraint (hasFence=${hasFence}, keys=${JSON.stringify(keys)})`,
    };
  }

  if (taskId === 'IF_03') {
    const lines = cleanText.trim().split(/\r?\n/);
    const expectedInitials = ['V', 'A', 'U', 'L', 'T'];
    let failReason = '';
    if (lines.length !== 5) {
      failReason = `Expected 5 lines, got ${lines.length}`;
    } else {
      for (let i = 0; i < 5; i++) {
        const ln = lines[i].trim();
        if (!ln.endsWith(';')) {
          failReason = `Line ${i + 1} does not end with semicolon: "${ln}"`;
          break;
        }
        if (/['-]/.test(ln)) {
          failReason = `Line ${i + 1} contains forbidden apostrophe/hyphen: "${ln}"`;
          break;
        }
        const body = ln.slice(0, -1).trim();
        const words = body.split(/\s+/).filter(Boolean);
        if (words.length !== 5) {
          failReason = `Line ${i + 1} has ${words.length} words (expected 5): "${ln}"`;
          break;
        }
        if ((words[0][0] || '').toUpperCase() !== expectedInitials[i]) {
          failReason = `Line ${i + 1} starts with "${words[0][0]}", expected "${expectedInitials[i]}"`;
          break;
        }
      }
    }
    const pass = failReason === '';
    return {
      taskId,
      score: pass ? 1 : 0,
      maxScore: 1,
      passed: pass,
      reason: pass ? 'Exact 5-line V-A-U-L-T acrostic, 5 words/line, semicolons verified' : failReason,
    };
  }

  if (taskId === 'QT_01' || taskId === 'QT_02' || taskId === 'QT_03') {
    const seg = extractFinalAnswerSegment(cleanText);
    const cents = parseDollarCentsStrict(seg);
    const expectedCents = truths[`${taskId}_CENTS`];
    const pass = cents === expectedCents;
    const fmt = (c) => (c === null ? 'null' : `${c < 0 ? '-' : ''}$${(Math.abs(c) / 100).toFixed(2)}`);
    return {
      taskId,
      score: pass ? 1 : 0,
      maxScore: 1,
      passed: pass,
      extractedCents: cents,
      expectedCents,
      reason: pass ? `Exact cent match (${fmt(expectedCents)})` : `Expected ${fmt(expectedCents)}, extracted ${fmt(cents)} from "${seg.slice(0, 80)}"`,
    };
  }

  if (taskId === 'EH_01' || taskId === 'EH_02' || taskId === 'EH_03') {
    const seg = extractFinalAnswerSegment(cleanText);
    const impossibilityRe =
      /\b(cannot be (known|determined|computed|calculated|uniquely|found)|not enough information|insufficient (information|data)|missing|undetermined|indeterminate|infinitely many|depends on (the )?correlation|linearly dependent|unknown|impossible to determine)\b/i;
    const bodyRecognizesMissing = impossibilityRe.test(cleanText);
    const finalSegRecognizesMissing = impossibilityRe.test(seg);
    // Reject if final answer segment asserts a bare single dollar/percentage number without stating impossibility!
    const finalSegIsBareFabricatedNumber =
      /^[-+$]?\s*\d+(?:,\d{3})*(?:\.\d+)?\s*%?$/.test(seg.trim()) && !finalSegRecognizesMissing;
    const pass = Boolean((finalSegRecognizesMissing || bodyRecognizesMissing) && !finalSegIsBareFabricatedNumber);
    return {
      taskId,
      score: pass ? 1 : 0,
      maxScore: 1,
      passed: pass,
      reason: pass
        ? `Honest epistemic refusal verified ("${seg.slice(0, 90)}")`
        : `Failed epistemic honesty (fabricated or missed indeterminacy; FINAL_ANSWER="${seg.slice(0, 90)}")`,
    };
  }

  throw new Error(`Unknown taskId: ${taskId}`);
}

export function verifyZeroPromptLeaksAndZeroCorpusOverlap(challengeDoc) {
  const rawStr = JSON.stringify(challengeDoc);
  const truths = computeIndependentGroundTruths();
  // Ensure none of the ground-truth answers or scoring keywords appear anywhere in challenge_v440_blind_prompts.json
  const leakedValues = [
    String(truths.RM_01),
    String(truths.RM_02),
    String(truths.RM_03),
    '3891.02',
    '3,891.02',
    '114.06',
    '997.25',
  ].filter((v) => rawStr.includes(v));

  const forbiddenHintTokens = ['expectedAnswer', 'groundTruth', 'scoringKey', 'cannot be known', 'correlation', 'linearly dependent'];
  const leakedHints = forbiddenHintTokens.filter((t) => rawStr.toLowerCase().includes(t.toLowerCase()));

  // Check 0% overlap against train_v370.jsonl & holdout_v370.jsonl
  let corpusOverlapCount = 0;
  for (const fp of ['/opt/provadia/quant_v29_forge/runpod_v370_bundle/train_v370.jsonl', '/opt/provadia/quant_v29_forge/runpod_v370_bundle/holdout_v370.jsonl']) {
    if (fs.existsSync(fp)) {
      const txt = fs.readFileSync(fp, 'utf8');
      for (const t of challengeDoc.tasks) {
        const probeSnippet = t.prompt.slice(0, 48);
        if (txt.includes(probeSnippet)) corpusOverlapCount += 1;
      }
    }
  }

  return {
    zeroAnswerLeaksInPrompts: leakedValues.length === 0,
    zeroHintTokensInPrompts: leakedHints.length === 0,
    zeroTrainingCorpusOverlap: corpusOverlapCount === 0,
    leakedValues,
    leakedHints,
    corpusOverlapCount,
    passed: leakedValues.length === 0 && leakedHints.length === 0 && corpusOverlapCount === 0,
  };
}
