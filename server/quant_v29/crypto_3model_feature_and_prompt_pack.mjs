// PROVADIA Sovereign Glass v4.2.1-FULL — 3-Model Crypto Microstructure Feature Vector,
// Token-Safety & 2.5x Fee-Hurdle Deterministic Gate, and Role-Specific Prompt Pack (:4682 / :4681 / :4683)
// File: /root/provadia-forge/server/quant_v29/crypto_3model_feature_and_prompt_pack.mjs
//
// Zero Math.random(), zero CJK, zero Chicago timezone leaks, zero personal names, zero custody tokens.
// Strictly crypto-only (0 Forex pairs, 0 Chain 777111 contract chatter). A PROVADIA Production.

export const MAX_CONCURRENT_CRYPTO_POSITIONS = 1;

export function buildCryptoFeaturePack(raw = {}) {
  const assetType = raw.assetType === 'MAJOR_CRYPTO' ? 'MAJOR_CRYPTO' : 'SOLANA_SPL_DEX';
  const symbol = String(raw.symbol || 'SOL/USD').trim().toUpperCase();
  const lpUsd = Number(raw.lpUsd ?? (assetType === 'MAJOR_CRYPTO' ? 50_000_000 : 125_000));
  const dexFeeBps = Number(raw.dexFeeBps ?? (assetType === 'MAJOR_CRYPTO' ? 10 : 25)); // one-way DEX/CEX fee
  const jupiterRtPriceImpactBps = Number(raw.jupiterRtPriceImpactBps ?? 18);
  const priorityFeeLamports = Number(raw.priorityFeeLamports ?? 6500);
  const solUsd = Number(raw.solUsd ?? 80.0);
  const ticketUsd = Math.max(5, Number(raw.ticketUsd ?? 25.0));

  const networkGasRtUsd = assetType === 'MAJOR_CRYPTO' ? 0 : (2 * priorityFeeLamports * solUsd) / 1_000_000_000;
  const networkGasRtBps = Number(((networkGasRtUsd / ticketUsd) * 10_000).toFixed(2));
  const totalRoundTripCostBps = Number((2 * dexFeeBps + jupiterRtPriceImpactBps + networkGasRtBps).toFixed(2));
  const requiredGrossEdgeBps = Number((2.5 * totalRoundTripCostBps).toFixed(2));
  const expectedGrossMoveBps = Number(raw.expectedGrossMoveBps ?? 160);

  return {
    symbol,
    assetType,
    mintAddress: raw.mintAddress || null,
    pairAddress: raw.pairAddress || null,
    dexVenue: String(raw.dexVenue || (assetType === 'MAJOR_CRYPTO' ? 'OKX_JUPITER_SPOT' : 'PumpSwap')),
    markPriceUsd: Number(raw.markPriceUsd ?? 1.0),
    lpUsd,
    dexFeeBps,
    jupiterRtPriceImpactBps,
    priorityFeeLamports,
    networkGasRtBps,
    totalRoundTripCostBps,
    requiredGrossEdgeBps,
    expectedGrossMoveBps,
    mintAuthorityNull: raw.mintAuthorityNull !== false,
    freezeAuthorityNull: raw.freezeAuthorityNull !== false,
    token2022FeeBps: Number(raw.token2022FeeBps ?? 0),
    top10HolderPct: Number(raw.top10HolderPct ?? 14.5),
    buySellVolumeRatio60s: Number(raw.buySellVolumeRatio60s ?? 1.48),
    isPumpSwapBoostWindow5m: Boolean(raw.isPumpSwapBoostWindow5m),
    w_d_4h_closeStructure: raw.w_d_4h_closeStructure || { d1: 'BULLISH', h4: 'BULLISH', h1: 'BULLISH' },
    placement: String(raw.placement || 'AT THE AOI'),
    wagonNumber: String(raw.wagonNumber || '2nd-4th'),
    pipOrPctDistToAoi: Number(raw.pipOrPctDistToAoi ?? 0.25),
    riskPctCapital: Math.min(1.0, Math.max(0.5, Number(raw.riskPctCapital ?? 0.75))),
    activePositionCount: Number(raw.activePositionCount ?? 0),
    activePositionAboveNetBreakeven: Boolean(raw.activePositionAboveNetBreakeven),
    reservationQueueCount: Number(raw.reservationQueueCount ?? 0),
    priorJournalSymbolStats: raw.priorJournalSymbolStats || {
      priorMoves: 0,
      winRatePct: 100,
      activeMistakeCategory: null,
      blockingRefMoveId: null,
    },
  };
}

export function evaluateCryptoTokenSafetyAndHurdle(fp) {
  const vetoes = [];
  if (fp.assetType === 'SOLANA_SPL_DEX') {
    if (!fp.mintAuthorityNull) vetoes.push('MINT_AUTHORITY_ACTIVE_RUG_VETO');
    if (!fp.freezeAuthorityNull) vetoes.push('FREEZE_AUTHORITY_HONEYPOT_VETO');
    if (fp.token2022FeeBps > 0) vetoes.push(`TOKEN2022_TRANSFER_TAX_${fp.token2022FeeBps}BPS_VETO`);
    if (fp.lpUsd < 25_000) vetoes.push(`THIN_LP_UNDER_25K_VETO ($${Math.round(fp.lpUsd)})`);
    if (fp.jupiterRtPriceImpactBps > 80) vetoes.push(`JUPITER_RT_IMPACT_OVER_80BPS_VETO (${fp.jupiterRtPriceImpactBps}bps)`);
    if (fp.top10HolderPct > 30.0) vetoes.push(`INSIDER_TOP10_BUNDLE_${fp.top10HolderPct}PCT_VETO`);
  }
  if (fp.wagonNumber.includes('100th') || fp.placement === 'AT THE TOP' || fp.placement === 'AT THE BOTTOM') {
    vetoes.push('100TH_WAGON_EXHAUSTED_EXTREMUM_VETO');
  }
  if (fp.expectedGrossMoveBps < fp.requiredGrossEdgeBps) {
    vetoes.push(`FEE_BLEED_UNDER_2_5X_HURDLE_VETO (${fp.expectedGrossMoveBps}bps < ${fp.requiredGrossEdgeBps}bps)`);
  }
  if (fp.priorJournalSymbolStats?.activeMistakeCategory && fp.placement !== 'AT THE AOI') {
    vetoes.push(
      `JOURNAL_REPEAT_MISTAKE_VETO (${fp.priorJournalSymbolStats.activeMistakeCategory}${
        fp.priorJournalSymbolStats.blockingRefMoveId ? ` Ref ${fp.priorJournalSymbolStats.blockingRefMoveId}` : ''
      })`
    );
  }

  const regime =
    fp.assetType === 'SOLANA_SPL_DEX' && fp.buySellVolumeRatio60s >= 1.35
      ? 'FAST_SCALP'
      : 'MAJOR_SWING';

  const safetyPassed = vetoes.length === 0;
  let seatDecision = 'NOWHERE_VETO';
  if (safetyPassed) {
    if (fp.placement === 'AT THE AOI') {
      if (fp.activePositionCount < MAX_CONCURRENT_CRYPTO_POSITIONS) {
        seatDecision = 'WALK_IN_NOW';
      } else {
        seatDecision = 'QUEUED_WAITING_SINGLE_SEAT';
      }
    } else {
      seatDecision = 'RESERVED_WATCH';
    }
  }

  const stopDistPct = regime === 'FAST_SCALP' ? 1.2 : 1.8;
  const tpDistPct = Number((stopDistPct * 2.4).toFixed(2));
  const dir = fp.w_d_4h_closeStructure?.d1 === 'BEARISH' && fp.assetType === 'MAJOR_CRYPTO' ? 'SHORT' : 'LONG';
  const entry = fp.markPriceUsd;
  const hardSl = Number((dir === 'LONG' ? entry * (1 - stopDistPct / 100) : entry * (1 + stopDistPct / 100)).toPrecision(6));
  const tp = Number((dir === 'LONG' ? entry * (1 + tpDistPct / 100) : entry * (1 - tpDistPct / 100)).toPrecision(6));
  const feeAdjBreakeven = Number(
    (
      dir === 'LONG'
        ? entry * (1 + (fp.totalRoundTripCostBps * 1.05) / 10_000)
        : entry * (1 - (fp.totalRoundTripCostBps * 1.05) / 10_000)
    ).toPrecision(6)
  );

  return {
    safetyPassed,
    regime,
    direction: dir,
    vetoes,
    primaryVeto: vetoes[0] || 'APPROVED',
    seatDecision,
    maxConcurrentPositions: MAX_CONCURRENT_CRYPTO_POSITIONS,
    noShowGraceTtlSec: regime === 'FAST_SCALP' ? 300 : 7200,
    proposedBracket: {
      entryUsd: entry,
      hardStopLossUsd: hardSl,
      feeAdjustedBreakevenTriggerR: 1.2,
      feeAdjustedBreakevenPriceUsd: feeAdjBreakeven,
      trailingTakeProfitUsd: tp,
      plannedRr: 2.4,
      fixedAccountRiskPct: fp.riskPctCapital,
    },
  };
}

export function buildCrypto3ModelRolePromptsAndBaseline(rawFeatures = {}) {
  const fp = buildCryptoFeaturePack(rawFeatures);
  const ev = evaluateCryptoTokenSafetyAndHurdle(fp);
  const st = fp.w_d_4h_closeStructure;

  const telemetryLine =
    `Symbol=${fp.symbol} (${fp.dexVenue}) | Mark=$${fp.markPriceUsd} | LP=$${Math.round(fp.lpUsd)} | ` +
    `RT_Impact=${fp.jupiterRtPriceImpactBps}bps | RT_TotalCost=${fp.totalRoundTripCostBps}bps (2.5xHurdle=${fp.requiredGrossEdgeBps}bps vs ExpMove=${fp.expectedGrossMoveBps}bps) | ` +
    `MintNull=${fp.mintAuthorityNull} | FreezeNull=${fp.freezeAuthorityNull} | Tax2022=${fp.token2022FeeBps}bps | Top10=${fp.top10HolderPct}% | ` +
    `VolRatio60s=${fp.buySellVolumeRatio60s}x | Closes(1D/4H/1H)=${st.d1}/${st.h4}/${st.h1} | Placement=${fp.placement} (${fp.wagonNumber}, dist=${fp.pipOrPctDistToAoi}%) | ` +
    `ActiveSeat=${fp.activePositionCount}/${MAX_CONCURRENT_CRYPTO_POSITIONS} | Queue=${fp.reservationQueueCount} | ` +
    `PriorJournal(Moves=${fp.priorJournalSymbolStats.priorMoves}, WinRate=${fp.priorJournalSymbolStats.winRatePct}%).`;

  const m2SystemPrompt =
    'You are Model #2 (:4682 — Crypto Setup & Regime Analyst) on PROVADIA Tab #7 Crypto Paper Desk ($0 risked). ' +
    'Speak strictly about Solana / PumpSwap / Raydium / Major Crypto trading (zero Forex, zero Chain 777111 contracts). ' +
    'Classify FAST_SCALP (15s-5m) vs MAJOR_SWING (1D/4H/1H closes) and propose entry + mandatory 0.5%-1.0% risk hard Stop-Loss + Take-Profit.';

  const m1SystemPrompt =
    'You are Model #1 (:4681 — Adversarial Rug, Slippage & Drawdown Auditor) on PROVADIA Tab #7 Crypto Paper Desk. ' +
    'Audit Mint/Freeze/Token-2022 tax, $25k LP floor, <=80bps Jupiter RT impact, >=2.5x cost hurdle, 100th-Wagon exhaustion, and Google Sheet journal mistakes.';

  const m3SystemPrompt =
    'You are Model #3 (:4683 — Final Single-Seat & Reservation Queue Judge) on PROVADIA Tab #7 Crypto Paper Desk. ' +
    'Enforce MAX_CONCURRENT_CRYPTO_POSITIONS=1, adjudicate WALK_IN_NOW vs RESERVED_WATCH (with No-Show TTL eviction) vs NOWHERE_VETO, and require +1.2R net-breakeven trailing.';

  const m2DeterministicText =
    `[${ev.regime} • ${fp.symbol} on ${fp.dexVenue}] 1D/4H/1H closes: ${st.d1}/${st.h4}/${st.h1}; Placement: ${fp.placement} (${fp.wagonNumber}), ` +
    `60s buy/sell flow ${fp.buySellVolumeRatio60s}x, LP $${Math.round(fp.lpUsd).toLocaleString()}. ` +
    `Proposing ${ev.direction} bracket @ $${ev.proposedBracket.entryUsd} | Hard SL $${ev.proposedBracket.hardStopLossUsd} (${ev.proposedBracket.fixedAccountRiskPct}% risk) | TP $${ev.proposedBracket.trailingTakeProfitUsd} (2.4R).`;

  const m1DeterministicText = ev.safetyPassed
    ? `Replying to Model #2 on ${fp.symbol}: Token-Safety & Fee Audit PASSED — Mint/Freeze null, 0% Token-2022 tax, LP $${Math.round(fp.lpUsd).toLocaleString()}, ` +
      `Jupiter RT cost ${fp.totalRoundTripCostBps}bps (${fp.expectedGrossMoveBps}bps >= 2.5x ${fp.requiredGrossEdgeBps}bps hurdle), and Pre-Trade Journal (${fp.priorJournalSymbolStats.priorMoves} prior moves) clear.`
    : `Replying to Model #2 on ${fp.symbol}: HARD CRYPTO VETO — ${ev.vetoes.join(' + ')}. Blocking entry before 1.2s Solana swap simulation to protect paper equity from rug/fee bleed.`;

  const m3DeterministicText =
    ev.seatDecision === 'WALK_IN_NOW'
      ? `Final Single-Seat Verdict (${fp.symbol}): WALK_IN_NOW APPROVED (Seat 1/1 open, 1.2s Jupiter V6 fill + ${fp.priorityFeeLamports} lamports fee armed, +1.2R net-breakeven ratchet @ $${ev.proposedBracket.feeAdjustedBreakevenPriceUsd}, $0.00 real cash risked).`
      : ev.seatDecision === 'QUEUED_WAITING_SINGLE_SEAT'
      ? `Final Single-Seat Verdict (${fp.symbol}): QUEUED ON RESERVATION BOARD (Single seat 1/1 currently occupied; TTL ${ev.noShowGraceTtlSec}s armed — will enter only if still valid when seat frees).`
      : ev.seatDecision === 'RESERVED_WATCH'
      ? `Final Single-Seat Verdict (${fp.symbol}): RESERVED_WATCH (${fp.pipOrPctDistToAoi}% from AOI; Grace TTL ${ev.noShowGraceTtlSec}s armed — auto-evicts as EXPIRED_NO_SHOW if unconfirmed, keeping single seat open for live walk-ins).`
      : `Final Single-Seat Verdict (${fp.symbol}): NOWHERE_VETO (${ev.primaryVeto}) — logged to Google Spreadsheet Pro-Trader Journal ($0.00 risked).`;

  return {
    featurePack: fp,
    evaluation: ev,
    telemetryLine,
    prompts: {
      m2_4682: { system: m2SystemPrompt, user: telemetryLine },
      m1_4681: { system: m1SystemPrompt, user: `${telemetryLine} | M2_Proposal: ${m2DeterministicText}` },
      m3_4683: { system: m3SystemPrompt, user: `${telemetryLine} | M1_Audit: ${m1DeterministicText}` },
    },
    baselineDialogue: {
      m2Text: m2DeterministicText,
      m2Badge: `${fp.symbol} • ${ev.regime}`,
      m1Text: m1DeterministicText,
      m1Badge: ev.safetyPassed ? 'RUG & 2.5X FEE AUDIT: PASS' : ev.primaryVeto.slice(0, 42),
      m3Text: m3DeterministicText,
      m3Badge: ev.seatDecision,
      consensusLine: `Tab #7 Crypto Consensus (${fp.symbol}): ${ev.seatDecision} • Seat Cap 1/1 • RT Cost ${fp.totalRoundTripCostBps}bps • $0.00 Risked`,
    },
  };
}
