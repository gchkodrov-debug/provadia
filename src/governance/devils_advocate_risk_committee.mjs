/**
 * PROVADIA v52.0.0-LIVE — CLEAN-ROOM BREAKTHROUGHS #1 & #2 (Browser/Node ESM)
 * Adversarial Bull-vs-Bear Devil's Advocate Committee + 3-Line Founder Risk Summary.
 */

export function runDevilsAdvocateStressTest({ mode = 'AP-14', metrics = {} } = {}) {
  if (mode === 'SE-16') {
    const asking = Math.max(1, Number(metrics.askingPrice ?? metrics.asking ?? 480000));
    const sde = Math.max(0, Number(metrics.annualSde ?? metrics.sde ?? 185000));
    const debtService = Math.max(1, Number(metrics.annualDebtService ?? Math.round(asking * 0.145)));
    const baseDscr = Number((sde / debtService).toFixed(2));
    const stressedSde = sde * 0.72;
    const stressedDscr = Number((stressedSde / debtService).toFixed(2));
    const survivalVerdict = stressedDscr >= 1.25 ? 'PASS_RESILIENT' : stressedDscr >= 1.0 ? 'CAUTION_TIGHTEN_BUFFERS' : 'RED_TEAM_BREACH_RISK';
    return {
      ok: true,
      mode: 'SE-16',
      disclaimer: 'Non-advisory deterministic owner math stress-test on user-entered numbers ($0.00 external burn).',
      optimistThesis: `Seat 1 (Optimist): Base SDE $${sde.toLocaleString()} covers debt at ${baseDscr}x DSCR (${(asking / Math.max(1, sde)).toFixed(2)}x multiple).`,
      bearishRedTeamSkeptic: `Seat 2 (Bearish Skeptic): -28% revenue/concentration shock (SDE -> $${Math.round(stressedSde).toLocaleString()}) compresses DSCR to ${stressedDscr}x.`,
      conservativeDrawdownOfficer: `Seat 3 (Risk Officer): Verdict=${survivalVerdict}. Keep >= $${Math.round(debtService * 0.5).toLocaleString()} liquid working-capital reserve + standby seller note.`,
      survivalVerdict,
      metrics: { asking, baseDscr, stressedDscr, minCashReserveUsd: Math.round(debtService * 0.5) },
    };
  }

  const equity = Math.max(100, Number(metrics.accountSize ?? 100000));
  const riskPct = Math.max(0.1, Number(metrics.riskPerTradePct ?? 1.0));
  const maxDdPct = Math.max(1, Number(metrics.maxDrawdownPct ?? 8.0));
  const streakBase = Math.max(1, Number(metrics.lossStreakCount ?? 5));
  const stressedStreak = streakBase * 2;
  const stressedDdPct = Number((stressedStreak * riskPct * 1.15).toFixed(2));
  const maxSafeRiskPct = Number(((maxDdPct * 0.7) / Math.max(1, stressedStreak)).toFixed(2));
  const survivalVerdict = stressedDdPct <= maxDdPct * 0.75 ? 'PASS_RESILIENT' : stressedDdPct < maxDdPct ? 'CAUTION_TIGHTEN_BUFFERS' : 'RED_TEAM_BREACH_RISK';

  return {
    ok: true,
    mode: 'AP-14',
    disclaimer: 'Non-advisory deterministic prop-firm risk stress-test ($0.00 cloud API spend).',
    optimistThesis: `Seat 1 (Optimist): ${riskPct}% risk over ${streakBase} losses uses ${(streakBase * riskPct).toFixed(1)}% vs ${maxDdPct}% firm cap.`,
    bearishRedTeamSkeptic: `Seat 2 (Bearish Skeptic): 2x tail losing streak (${stressedStreak} losses) + 15% slippage hits ${stressedDdPct}% drawdown — risking firm breach.`,
    conservativeDrawdownOfficer: `Seat 3 (Risk Officer): Verdict=${survivalVerdict}. Cap size at <= ${maxSafeRiskPct}% per trade to survive 2x tail streaks.`,
    survivalVerdict,
    metrics: { equity, maxDdPct, stressedDdPct, maxSafeRiskPct },
  };
}

export function buildFounder3LineRiskSummary({ category = 'FINANCIAL_OR_REFUND', title = 'Founder Review', summary = '', payload = {} } = {}) {
  const cat = String(category || 'FINANCIAL_OR_REFUND').toUpperCase();
  const usdEq = Number(payload?.usdAmount ?? payload?.amountUsd ?? 0);
  const exposureLabel = usdEq > 0
    ? `$${usdEq.toFixed(2)} USD single-ticket cap (Founder ETH/MetaMask untouched)`
    : 'Zero on-chain / Founder ETH spend; $0.00 external API burn';
  const upside = `[UPSIDE] Advances ${cat} proposal ("${String(title || summary || 'Review').slice(0, 72)}") under chained SHA-256 audit receipt.`;
  const skepticDownside = `[SKEPTIC DOWNSIDE] Guard against false-positive urgency; verify ${cat === 'YOUTUBE_OR_PRESS_PREMIERE' ? '.srt captions, chapters & rights before publish' : 'citizen identity, order ticket & policy alignment'} before tapping APPROVE.`;
  const maxRiskExposure = `[MAX RISK EXPOSURE] ${exposureLabel}.`;
  return {
    upside,
    skepticDownside,
    maxRiskExposure,
    threeLineCard: `${upside}\n${skepticDownside}\n${maxRiskExposure}`,
  };
}
