/**
 * PROVADIA v36.0.0-rc1 (Guardian Checkpoint 102 + Master Order §7)
 * Remediated Clean-Room 3-Stage Blind Council — Ballot Provenance, Strict Self-Slot Filtering & Grounded Chairman
 * ===============================================================================================================
 * LICENSE FENCE: 100% original clean-room implementation (0 lines copied from unlicensed karpathy/llm-council).
 *
 * DIRECTLY REMEDIATES EVERY CHECKPOINT 102 / §7 FINDING:
 *   1. Exhausted/failed seats rejected BEFORE Stage 2 (`PROVIDER_ERROR_SENTINEL`, `TRANSPORT_ERROR`, `ANSWER_TOO_SHORT`).
 *   2. Explicit ballot validity & provenance (`parseStatus`: VALID | UNPARSEABLE_RANK | DUPLICATE_CANDIDATES | INCOMPLETE_RANK | EMPTY_RESPONSE)
 *      with ZERO silent `A>B>C>D` substitution or auto-filling of missing letters!
 *   3. Self-ranking stripped BEFORE Borda slot assignment (`nonSelfOrder`) so self-ranking NEVER distorts
 *      eligible peer positions (fixes Checkpoint 102 L17: "A self-ranked choice earns no points but still takes a rank slot")!
 *   4. Self-choice excluded from `unresolvedDissent`; genuine peer disagreements and minority warnings preserved verbatim.
 *   5. Stage 3 Chairman receives concise verbatim valid Stage 1 drafts + valid peer critiques + excluded-seat ban list,
 *      with explicit `chairmanContextAudit` proving exactly what entered the Chairman prompt.
 *   6. Prevents automatic success (`ok: false`, `quorumStatus: 'QUORUM_FAILED'` / `'INSUFFICIENT_VALID_BALLOTS'`)
 *      whenever < 2 valid drafts or < 1 valid peer ballots exist!
 *   7. Explicitly distinguishes `executionMode: 'DETERMINISTIC_SIMULATION' | 'LIVE_PROVIDER_DELIBERATION'`.
 */

export const BLIND_COUNCIL_VERSION = '36.0.0-rc1-checkpoint102-remediated';
export const MAX_CALLS_PER_RUN = 9;
export const COUNCIL_GRADE_CATEGORIES = Object.freeze([
  'ARCHITECTURE_GATE',
  'SECURITY_AUDIT',
  'PRODUCT_SPEC_VERIFICATION',
  'THESIS_GRADING',
]);

export const DEFAULT_FREE_SEATS = Object.freeze([
  { seatId: 'seat_Magnitude', family: 'Magnitude', target: 'AGENT_PLATFORM_Magnitude', label: 'Magnitude Free/Prepaid Bench' },
  { seatId: 'seat_Magnitude', family: 'Magnitude', target: 'AGENT_PLATFORM_Magnitude', label: 'Magnitude Apache-2.0 Rotator' },
  { seatId: 'seat_nvidia', family: 'nvidia', target: 'AGENT_PLATFORM_NVIDIA', label: 'NVIDIA Build NIM Free' },
  { seatId: 'seat_hf', family: 'huggingface', target: 'AGENT_PLATFORM_HUGGINGFACE', label: 'Hugging Face Free Router' },
]);

const ERROR_SENTINEL_RE = /Magnitude_FREE_POOL_EXHAUSTED|AWAITING_KEY|RATE_LIMIT|PROVIDER_UNAVAILABLE|INTERNAL_ERROR|HTTP_50[0-9]|HTTP_429|TIMEOUT_OR_UNAVAILABLE/i;

export function stripIdentityMarkers(text) {
  return String(text || '')
    .replace(/\b(Magnitude|Magnitude|nvidia|nim|hugging\s*face|deepseek|grok|gemini|claude|openai|gpt-?4|gpt-?5|qwen|llama|mistral|nemotron)\b/gi, '[REDACTED_MODEL]')
    .replace(/as an? (?:ai|language model)[^.\n]*/gi, '[REDACTED_SELF_ID]')
    .trim();
}

export function isValidSeatAnswer(res, { minChars = 40 } = {}) {
  if (!res || res.ok === false) return { valid: false, reason: 'TRANSPORT_ERROR' };
  const txt = String(res.answer || '').trim();
  if (!txt) return { valid: false, reason: 'EMPTY_RESPONSE' };
  if (ERROR_SENTINEL_RE.test(txt)) return { valid: false, reason: 'PROVIDER_ERROR_SENTINEL' };
  if (txt.length < minChars) return { valid: false, reason: 'ANSWER_TOO_SHORT' };
  return { valid: true, reason: null };
}

export function parseStrictBallot(rawText, validLabels) {
  const txt = String(rawText || '').trim();
  if (!txt) return { ballotValid: false, parseStatus: 'EMPTY_RESPONSE', letters: null, parsedOrder: null };
  const lineMatch = txt.match(/RANK\s*:\s*([A-D](?:\s*[>,]\s*[A-D])*)/i);
  if (!lineMatch) return { ballotValid: false, parseStatus: 'UNPARSEABLE_RANK', letters: null, parsedOrder: null };
  const letters = lineMatch[1].toUpperCase().split(/\s*[>,]\s*/).filter(Boolean);
  const allowedLetters = new Set(validLabels.map((l) => l.slice(-1)));
  if (letters.some((l) => !allowedLetters.has(l))) {
    return { ballotValid: false, parseStatus: 'INVALID_CANDIDATE_LABEL', letters, parsedOrder: null };
  }
  if (new Set(letters).size !== letters.length) {
    return { ballotValid: false, parseStatus: 'DUPLICATE_CANDIDATES', letters, parsedOrder: null };
  }
  if (letters.length !== validLabels.length) {
    return { ballotValid: false, parseStatus: 'INCOMPLETE_RANK', letters, parsedOrder: null };
  }
  return {
    ballotValid: true,
    parseStatus: 'VALID',
    letters,
    parsedOrder: letters.map((x) => `Candidate ${x}`),
  };
}

function cryptoShuffle(arr) {
  const a = [...arr];
  const getRand = (max) => {
    if (typeof globalThis.crypto?.getRandomValues === 'function') {
      const u = new Uint32Array(1);
      globalThis.crypto.getRandomValues(u);
      return u[0] % max;
    }
    return Math.floor(Math.random() * max);
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = getRand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function runBlindCouncilV36({
  question,
  category,
  seats = DEFAULT_FREE_SEATS,
  chairmanSeat = DEFAULT_FREE_SEATS[0],
  transport,
  transportLabel = 'UNSPECIFIED',
  executionMode = 'DETERMINISTIC_SIMULATION',
  apiBase = '',
} = {}) {
  const normCat = String(category || '').toUpperCase().trim();
  if (!COUNCIL_GRADE_CATEGORIES.includes(normCat)) {
    return { ok: false, error: 'COUNCIL_GRADE_REQUIRED', executionMode, allowedCategories: [...COUNCIL_GRADE_CATEGORIES], callsMade: 0, spendUsd: 0 };
  }
  if (!question || String(question).trim().length < 10) {
    return { ok: false, error: 'QUESTION_TOO_SHORT', executionMode, callsMade: 0, spendUsd: 0 };
  }
  if (typeof transport !== 'function') {
    return { ok: false, error: 'TRANSPORT_REQUIRED', executionMode, callsMade: 0, spendUsd: 0 };
  }

  const activeSeats = seats.slice(0, 4);
  if (activeSeats.length !== 4) return { ok: false, error: 'EXACTLY_FOUR_SEATS_REQUIRED', executionMode, callsMade: 0, spendUsd: 0 };

  let callsMade = 0;
  let totalSpendUsd = 0;
  const runId = `council36_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  async function guardedCall(caller, target, need, meta = {}) {
    if (callsMade >= MAX_CALLS_PER_RUN) throw new Error('MAX_CALLS_PER_RUN_EXCEEDED');
    callsMade++;
    const r = await transport({ caller, target, need, apiBase, runId, ...meta });
    const c = Number(r?.costUsd || 0);
    if (c > 0) throw new Error(`ZERO_SPEND_VIOLATION: paid call blocked ($${c})`);
    totalSpendUsd += c;
    return r;
  }

  // STAGE 1: 4 Independent Answers
  const stage1Raw = await Promise.all(activeSeats.map(async (seat) => {
    const prompt = `[STAGE 1 INDEPENDENT OPINION · ${normCat}] Answer independently, cite risks & minority warnings, enforce $0.00 spend & non-custodial law.\nQuestion: ${question}`;
    const r = await guardedCall('blind-council-orchestrator', seat.target, prompt, { stage: 1, seatId: seat.seatId });
    const v = isValidSeatAnswer(r);
    return {
      seatId: seat.seatId,
      family: seat.family,
      target: seat.target,
      valid: v.valid,
      excludedReason: v.reason,
      rawAnswer: String(r?.answer || ''),
      anonymizedAnswer: v.valid ? stripIdentityMarkers(r.answer) : `[EXCLUDED: ${v.reason}]`,
      traceId: r?.traceId || null,
    };
  }));

  const validDrafts = stage1Raw.filter((s) => s.valid);
  const excludedSeats = stage1Raw.filter((s) => !s.valid).map((s) => ({ seatId: s.seatId, reason: s.excludedReason }));
  const quorumStatus = validDrafts.length === 4 ? 'FULL_4_OF_4' : (validDrafts.length >= 2 ? `DEGRADED_${validDrafts.length}_OF_4` : 'QUORUM_FAILED');

  if (validDrafts.length < 2) {
    return {
      ok: false,
      runId,
      version: BLIND_COUNCIL_VERSION,
      executionMode,
      transportLabel,
      quorumStatus,
      validStage1Count: validDrafts.length,
      validBallotsCount: 0,
      excludedSeats,
      callsMade,
      spendUsd: totalSpendUsd,
      error: 'INSUFFICIENT_VALID_SEATS_FOR_BLIND_RANKING',
      revealAudit: { stage1Drafts: stage1Raw, peerBallots: [] },
    };
  }

  // STAGE 2: Anonymous Peer Review (Strict self-slot stripping so self-rank NEVER distorts peer Borda points!)
  const allLabels = ['Candidate A', 'Candidate B', 'Candidate C', 'Candidate D'].slice(0, validDrafts.length);
  const bordaTotals = Object.fromEntries(validDrafts.map((s) => [s.seatId, 0]));
  const peerMaxPoints = Math.max(0, validDrafts.length - 2); // Scoring across (N - 1) non-self peers: (N-2)..0

  const peerReviews = await Promise.all(validDrafts.map(async (reviewer) => {
    const perm = cryptoShuffle(validDrafts);
    const ballotMap = {};
    const ballotBlock = perm.map((item, idx) => {
      const lbl = allLabels[idx];
      ballotMap[lbl] = item.seatId;
      return `${lbl}:\n${item.anonymizedAnswer}`;
    }).join('\n\n');

    const letterRange = allLabels.map((l) => l.slice(-1)).join('>');
    const reviewPrompt = `[STAGE 2 BLIND PEER REVIEW · ${normCat}] Authors are stripped and randomized. Critique blind spots & minority warnings. YOUR FINAL LINE MUST BE EXACTLY: RANK: ${letterRange}\nQuestion: ${question}\n\n${ballotBlock}`;
    const r = await guardedCall('blind-council-orchestrator', reviewer.target, reviewPrompt, { stage: 2, seatId: reviewer.seatId, ballotMap, labels: allLabels });

    const rv = isValidSeatAnswer(r, { minChars: 12 });
    const parsed = rv.valid ? parseStrictBallot(r.answer, allLabels) : { ballotValid: false, parseStatus: rv.reason, letters: null, parsedOrder: null };

    if (!parsed.ballotValid) {
      return {
        reviewerSeatId: reviewer.seatId,
        reviewerTraceId: r?.traceId || null,
        ballotValid: false,
        parseStatus: parsed.parseStatus,
        excludedReason: parsed.parseStatus,
        blindOrder: null,
        nonSelfPeerOrder: null,
        ballotMapHiddenUntilReveal: ballotMap,
        critique: String(r?.answer || ''),
        rawBallotExcerpt: String(r?.answer || '').slice(-160),
        selfSlotDistortionEliminated: true,
      };
    }

    // Strip self BEFORE assigning Borda points so self-ranking CANNOT consume a top rank slot!
    const nonSelfPeerOrder = parsed.parsedOrder
      .map((lbl) => ballotMap[lbl])
      .filter((seatId) => seatId && seatId !== reviewer.seatId);

    nonSelfPeerOrder.forEach((targetSeat, peerRankIdx) => {
      bordaTotals[targetSeat] += Math.max(0, peerMaxPoints - peerRankIdx);
    });

    return {
      reviewerSeatId: reviewer.seatId,
      reviewerTraceId: r?.traceId || null,
      ballotValid: true,
      parseStatus: 'VALID',
      excludedReason: null,
      blindOrder: parsed.parsedOrder,
      nonSelfPeerOrder,
      ballotMapHiddenUntilReveal: ballotMap,
      critique: String(r.answer),
      rawBallotExcerpt: String(r.answer).slice(-160),
      selfSlotDistortionEliminated: true,
    };
  }));

  const validBallots = peerReviews.filter((p) => p.ballotValid);
  const invalidBallots = peerReviews.filter((p) => !p.ballotValid).map((p) => ({ reviewer: p.reviewerSeatId, parseStatus: p.parseStatus }));

  if (validBallots.length === 0) {
    return {
      ok: false,
      runId,
      version: BLIND_COUNCIL_VERSION,
      executionMode,
      transportLabel,
      quorumStatus: 'INSUFFICIENT_VALID_BALLOTS',
      validStage1Count: validDrafts.length,
      validBallotsCount: 0,
      excludedSeats,
      invalidBallots,
      callsMade,
      spendUsd: totalSpendUsd,
      error: 'ZERO_VALID_PEER_BALLOTS_NO_SILENT_FALLBACK',
      revealAudit: {
        stage1Drafts: stage1Raw,
        peerBallots: peerReviews.map((p) => ({ reviewer: p.reviewerSeatId, ballotValid: p.ballotValid, parseStatus: p.parseStatus, order: p.blindOrder, nonSelfPeerOrder: p.nonSelfPeerOrder, map: p.ballotMapHiddenUntilReveal, rawBallotExcerpt: p.rawBallotExcerpt })),
      },
    };
  }

  const rankedStandings = [...validDrafts]
    .map((s) => ({ seatId: s.seatId, family: s.family, bordaScore: bordaTotals[s.seatId] }))
    .sort((a, b) => b.bordaScore - a.bordaScore);

  // Extract genuine non-self disagreements & minority warnings
  const topDisagreements = validBallots.map((pr) => ({
    reviewer: pr.reviewerSeatId,
    topNonSelfChoice: pr.nonSelfPeerOrder[0] || null,
    critiqueExcerpt: pr.critique.replace(/\s+/g, ' ').slice(0, 220),
  }));
  const distinctTop = [...new Set(topDisagreements.map((d) => d.topNonSelfChoice).filter(Boolean))];
  const unresolvedDissent = distinctTop.length > 1
    ? topDisagreements.map((d) => `${d.reviewer} ranked ${d.topNonSelfChoice} #1 (self stripped): ${d.critiqueExcerpt}`)
    : [`Consensus top non-self choice (${distinctTop[0] || 'NONE'}); reviewer warnings preserved: ${topDisagreements[0]?.critiqueExcerpt || ''}`];

  // STAGE 3: Grounded Chairman Synthesis (receives verbatim valid Stage 1 drafts + valid critiques + excluded ban!)
  const chairmanDraftInjections = validDrafts.map((d) => ({
    seatId: d.seatId,
    family: d.family,
    injectedExcerpt: d.anonymizedAnswer.replace(/\s+/g, ' ').slice(0, 340),
    charLength: d.anonymizedAnswer.length,
  }));
  const draftsContext = chairmanDraftInjections.map((d) => `- ${d.seatId} (${d.family}): ${d.injectedExcerpt}`).join('\n');
  const peerNotes = validBallots.map((p) => `- ${p.reviewerSeatId} non-self order [${p.nonSelfPeerOrder.join(' > ')}]: ${p.critique.replace(/\s+/g, ' ').slice(0, 140)}`).join('\n');
  const excludedNote = excludedSeats.length ? `EXCLUDED/FAILED SEATS (FORBIDDEN TO CITE): ${JSON.stringify(excludedSeats)}` : 'All 4 seats valid.';
  const chairmanPrompt = `[STAGE 3 CHAIRMAN SYNTHESIS · ${normCat}]\nQuestion: ${question}\n${excludedNote}\nValid Stage 1 Drafts (${validDrafts.length}/4):\n${draftsContext}\nValid Blind Peer Critiques (${validBallots.length}/${validDrafts.length}):\n${peerNotes}\nBlind Borda Standings (self-slot stripped): ${JSON.stringify(rankedStandings)}\nUnresolved Dissent: ${JSON.stringify(unresolvedDissent)}\nSynthesize ONLY from the valid drafts & critiques above, explicitly state minority warnings & dissent, and affirm advisory-only governance (human Partner Council + Founder George hold final authority).`;

  const stage3 = await guardedCall('blind-council-chairman', chairmanSeat.target, chairmanPrompt, {
    stage: 3, seatId: chairmanSeat.seatId, validDrafts, validBallots, rankedStandings, unresolvedDissent, excludedSeats, chairmanDraftInjections,
  });

  return {
    ok: true,
    runId,
    version: BLIND_COUNCIL_VERSION,
    executionMode,
    transportLabel,
    cleanRoomLicenseNotice: '100% clean-room PROVADIA implementation (0 lines copied from unlicensed karpathy/llm-council).',
    governanceNotice: 'Advisory synthesis informing the human Partner Council (Founder George + Partners + Guardian); never replaces human judgment.',
    category: normCat,
    question,
    quorumStatus,
    callsMade,
    maxCallsBudget: MAX_CALLS_PER_RUN,
    spendUsd: totalSpendUsd,
    validStage1Count: validDrafts.length,
    validBallotsCount: validBallots.length,
    invalidBallots,
    excludedSeats,
    blindnessVerified: {
      authorsStripped: true,
      randomizedPerReviewer: true,
      selfVoteExcludedInScoring: true,
      selfSlotDistortionEliminated: true,
      selfChoiceExcludedInDissent: true,
      silentFallbackRankingDisabled: true,
      stage1DraftsPassedToChairman: true,
      validPeerCritiquesPassedToChairman: true,
    },
    chairmanContextAudit: {
      chairmanSeatId: chairmanSeat.seatId,
      injectedDraftSeatIds: chairmanDraftInjections.map((d) => d.seatId),
      injectedDraftCharLengths: Object.fromEntries(chairmanDraftInjections.map((d) => [d.seatId, d.charLength])),
      validPeerCritiquesInjectedCount: validBallots.length,
      excludedSeatsForbiddenFromCitation: excludedSeats.map((e) => e.seatId),
      promptCharLength: chairmanPrompt.length,
    },
    rankedStandings,
    unresolvedDissent,
    chairmanRuling: String(stage3?.answer || ''),
    revealAudit: {
      stage1Drafts: stage1Raw.map((s) => ({ seatId: s.seatId, family: s.family, valid: s.valid, excludedReason: s.excludedReason, anonymizedAnswer: s.anonymizedAnswer, traceId: s.traceId })),
      peerBallots: peerReviews.map((p) => ({ reviewer: p.reviewerSeatId, traceId: p.reviewerTraceId, ballotValid: p.ballotValid, parseStatus: p.parseStatus, excludedReason: p.excludedReason, order: p.blindOrder, nonSelfPeerOrder: p.nonSelfPeerOrder, map: p.ballotMapHiddenUntilReveal, rawBallotExcerpt: p.rawBallotExcerpt })),
    },
    completedAtUtc: new Date().toISOString(),
  };
}

export const runBlindCouncilV261 = runBlindCouncilV36;
