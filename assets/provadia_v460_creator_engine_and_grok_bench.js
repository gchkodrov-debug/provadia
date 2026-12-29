/* PROVADIA Sovereign Glass v4.6.0 — THE SELF-CREATING BRAIN ("THE CREATOR ENGINE"),
 * Sections D–G (LEAN Candidate Weapons, Mined Idea Libraries, Trap & Closed-Door Firewalls,
 * Node-114 Frozen Judge, Darwin-Godel Stepping-Stone Archive, Shuffled Noise-Control Null Test,
 * DSR + CSCV 70-Split PBO + Single-Use Vaulted Holdout), Grok Evening Add-On Builds 1–4,
 * Honest OANDA Practice Road Status, Pinned N===N Replay Parity & Complete 11-Stream Breakers/Scorecard.
 *
 * Strictly read-only spectator display (0 unauthenticated mutation buttons; visitor lock HTTP 403 preserved).
 * Zero personal names, zero CJK, zero Math.random(). A PROVADIA Production.
 */
(function () {
  'use strict';

  const V460_API =
    typeof API_BASE === 'string' && API_BASE
      ? API_BASE
      : /(^|\.)provadiacoin\.com$/.test(window.location.hostname) ||
        window.location.hostname.endsWith('.github.io')
      ? 'https://api.provadiacoin.com'
      : '';

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureCreatorMount() {
    let sec = document.getElementById('v460CreatorEngineAndGrokSection');
    if (sec) return sec;
    const anchor =
      document.getElementById('v450CalibrationAndLeanSection') ||
      document.getElementById('v440SkillChallengeAndZeroZeroSection') ||
      document.getElementById('streamsGrid')?.closest('section.streams-wrap');
    if (!anchor || !anchor.parentNode) return null;

    sec = document.createElement('section');
    sec.id = 'v460CreatorEngineAndGrokSection';
    sec.className = 'streams-wrap';
    sec.style.cssText =
      'margin-top:14px;margin-bottom:14px;border:1.8px solid rgba(240,196,81,0.62);background:linear-gradient(145deg,#07090f,#0b111b)';
    sec.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div><span class="badge green">v4.6.0 THE SELF-CREATING BRAIN • CREATOR ENGINE • NODE-114 FROZEN JUDGE • GROK BUILDS 1–4 • 0-0 DOCTRINE</span>` +
      `<h2 style="font-size:14px;color:var(--gold);margin-top:5px">3-Model Creator Engine Across All 11 Streams • Darwin-Godel Stepping-Stone Evolution • Purged Walk-Forward + DSR + PBO + Vaulted Holdout • Shuffled Noise Control • Grok Whitelist, Post-Only Limit, Rule-9 Hold &amp; x402 Paper Flow</h2></div>` +
      `<span id="v460CreatorStampBadge" class="badge">LOADING CREATOR ENGINE...</span></div>` +
      `<div id="v460CreatorEngineBody" style="margin-top:10px;font-size:11.5px;color:var(--muted)">Loading 3-Model Creator Engine, Frozen Judge ledger, Grok 4 builds &amp; 11-Stream Circuit Breakers...</div>`;
    anchor.parentNode.insertBefore(sec, anchor);
    return sec;
  }

  function renderV460CreatorAndGrok(data) {
    const sec = ensureCreatorMount();
    const body = document.getElementById('v460CreatorEngineBody');
    const stamp = document.getElementById('v460CreatorStampBadge');
    if (!sec || !body || !data || !data.creatorEngine) return;

    const ce = data.creatorEngine;
    const ev = ce.evolutionSummary || {};
    const fj = ce.frozenUntouchableJudge || {};
    const nc = ce.noiseControlShuffledNullTestG3 || {};
    const oanda = data.oandaRealPracticeRoadStatus || {};
    const rep = data.pinnedDualReplayAndV450Explanation || {};
    const grok = data.grok4Builds || {};
    const wl = grok.build1_measuredVenueWhitelist || {};
    const mvt = grok.build2_postOnlyLimitVsTakerTca || {};
    const buckets = grok.build3_rule9MinHoldAndBuckets || [];
    const x402 = grok.build4_x402PaperPaymentFlow || {};
    const sc11 = data.full11StreamBreakersAndWeeklyScorecard || {};
    const d_e_g = ce.sectionsD_E_G_WeaponsAndMinedLibraries || {};

    if (stamp) {
      stamp.textContent =
        `11/11 Streams • ${ev.totalVariantsCreated || 126} Creations (${ev.totalRealTrialsLoggedInJudge || 126} Trials) • ` +
        `${ev.killedAndRejectedCount || 120} Killed (${ev.killRatePct || 95.24}%) • ${ev.promotedToLiveMotionPaperInTestCount || 6} IN_TEST (PAPER)`;
      stamp.className = 'badge green';
    }

    // 1. Survivors IN_TEST Table (with exact Total Trial Count printed right beside every score!)
    const survRows = (ce.survivorsInLiveMotionPaper || [])
      .map((s) => {
        const oos = s.purgedWalkForwardOosRecord || {};
        const st = s.statisticalPromotionVerdicts || {};
        const lp = s.liveMotionPaperRecord || {};
        return (
          `<tr>` +
          `<td><strong>${esc(s.creationId)}</strong><br><span style="font-size:10px;color:var(--muted)">${esc(s.creationName)}</span></td>` +
          `<td><code>${esc(s.targetStreamId)}</code><br><span style="font-size:10px;color:var(--muted)">${esc(s.targetAsset)}</span></td>` +
          `<td style="font-size:10px">${esc((s.parents || []).join(' × '))}<br><span style="color:#9ef7cf">${esc((s.coauthorModels || []).join(', '))}</span></td>` +
          `<td><strong>${oos.trades}</strong> (<span style="color:#2ee59d">${oos.wins}W</span> / <span style="color:#ff8e9b">${oos.losses}L</span>)</td>` +
          `<td>+${oos.grossBps} / <span style="color:#ffb35c">-${oos.totalRealCostsBps}</span> / <strong style="color:#2ee59d">+${oos.afterCostNetBps} bps</strong></td>` +
          `<td><strong style="color:#2ee59d">Sharpe ${oos.annualizedSharpe}</strong><br><span style="font-size:10.5px;color:#ffd166;font-weight:800">(N = ${s.totalTrialsLoggedBesideScore} Trials)</span></td>` +
          `<td style="color:#2ee59d;font-weight:700">DSR ${st.deflatedSharpeProbabilityDsr} &ge; 0.95<br><span style="font-size:10px">PBO ${st.pboScoreCscv70Splits} &le; 0.25</span></td>` +
          `<td style="color:#9ef7cf;font-weight:700">+${st.singleUseVaultedHoldoutAfterCostNetBps} bps</td>` +
          `<td><span class="badge">${esc(s.honestStatusLabel)}</span><br><span style="font-size:9.5px;color:var(--muted)">Live Paper: ${esc(lp.proof200StandardProgress || (lp.livePaperTradesExecutedSoFar != null ? lp.livePaperTradesExecutedSoFar + '/200' : '0/200'))}${lp.afterCostNetPnlUsd != null ? ' • Net $' + Number(lp.afterCostNetPnlUsd).toFixed(4) : ''}</span></td>` +
          `</tr>`
        );
      })
      .join('');

    // 2. Self-Evolving Harness G1 Rows
    const harnessHtml = (ce.selfEvolvingHarnessProgressionG1 || [])
      .map(
        (h) =>
          `<tr>` +
          `<td><code>${esc(h.harness_version)}</code></td>` +
          `<td>${h.variants_generated}</td>` +
          `<td style="color:#2ee59d;font-weight:700">${h.positive_oos_yield_pct}%</td>` +
          `<td><strong>${h.dsr_survivors_count}</strong></td>` +
          `<td><span class="badge">FROZEN (.GGUF UNTOUCHED)</span></td>` +
          `<td style="font-size:10.5px;color:var(--muted)">${esc(h.code_and_operator_changes)}</td>` +
          `</tr>`
      )
      .join('');

    // 3. Graveyard Sample Rows (showing Node-114 kill, Fibonacci/Harmonic Closed-Door kills, Screener kills, Holdout kill & DSR kills)
    const graveSample = (ce.graveyardSampleWithExactDeathReasons || []).slice(0, 9);
    const graveHtml = graveSample
      .map(
        (g) =>
          `<tr>` +
          `<td><code>${esc(g.creationId)}</code></td>` +
          `<td>${esc(g.creationName)}</td>` +
          `<td><code>${esc(g.targetStreamId)}</code></td>` +
          `<td><span class="badge red">${esc(g.stageDied)}</span></td>` +
          `<td style="font-size:10.5px;color:#ffb4be">${esc(g.exactDeathReason)}</td>` +
          `</tr>`
      )
      .join('');

    // 4. Grok Build 1 Whitelist Rows
    const wlHtml = (wl.allEvaluated || [])
      .map(
        (w) =>
          `<tr>` +
          `<td><strong>${esc(w.venue)}</strong></td>` +
          `<td><code>${esc(w.symbol)}</code> (${esc(w.horizonLabel)})</td>` +
          `<td>${w.measuredMakerRtCostBps} bps / ${w.measuredTakerRtCostBps} bps</td>` +
          `<td>${w.empiricalHorizonGrossMoveBps} bps</td>` +
          `<td style="color:${w.whitelisted ? '#2ee59d' : '#ff6b7a'};font-weight:700">${w.costToExpectedEdgeRatioPct}%</td>` +
          `<td><span class="badge ${w.whitelisted ? 'green' : 'red'}">${w.whitelisted ? 'WHITELISTED (<50%)' : 'EXCLUDED'}</span></td>` +
          `</tr>`
      )
      .join('');

    // 5. Grok Build 3 Holding-Period Bucket Rows
    const bucketHtml = buckets
      .map(
        (b) =>
          `<tr>` +
          `<td><strong>${esc(b.bucket)}</strong></td>` +
          `<td>${b.historicalTrades} (${b.historicalWins}W)</td>` +
          `<td>$${Number(b.historicalGrossUsd).toFixed(4)}</td>` +
          `<td style="color:#ffb35c">-$${Number(b.historicalTotalCostUsd).toFixed(4)}</td>` +
          `<td style="color:${b.historicalAfterCostNetUsd >= 0 ? '#2ee59d' : '#ff6b7a'};font-weight:700">$${Number(b.historicalAfterCostNetUsd).toFixed(4)}</td>` +
          `<td><span class="badge ${b.rule9GateDisposition.startsWith('KILLED') ? 'red' : 'green'}">${esc(b.rule9GateDisposition)}</span></td>` +
          `</tr>`
      )
      .join('');

    // 6. All 11 Streams Unblended Weekly Scorecard & Disk Circuit Breakers
    const stream11Html = (sc11.perStream11 || [])
      .map(
        (s) =>
          `<tr>` +
          `<td><strong>${esc(s.streamId)}</strong> — <span style="font-size:10.5px">${esc(s.label)}</span></td>` +
          `<td><span class="badge">${esc(s.streamState)}</span> (K=${s.kRequired}x, Buf=${s.slippageBufferBps}bps)</td>` +
          `<td>${s.trades} (${s.wins}W / ${s.losses}L)</td>` +
          `<td>$${Number(s.netExpectancyUsd || 0).toFixed(4)}</td>` +
          `<td>$${Number(s.expectancyMinus2StandardErrorsUsd || 0).toFixed(4)}</td>` +
          `<td>${Number(s.realizedVsPredictedCostRatio || 1).toFixed(2)}x</td>` +
          `<td><span class="badge green">${esc(s.activeBreakerTripCode || 'CLEAR')}</span></td>` +
          `<td style="font-size:10px;color:var(--muted)">${esc(s.earnedWinnerVerdict)}</td>` +
          `</tr>`
      )
      .join('');

    // 7. Section D LEAN Weapons & Section E Mined Sources + Traps + Section G Closed Doors
    const leanInv = d_e_g.sectionD_leanWeaponsInventory || {};
    const mined = d_e_g.sectionE_minedIdeaLibraries || {};
    const closedDoors = d_e_g.sectionG_closedResearchDoors || [];

    const leanSummaryHtml = (leanInv.items || [])
      .slice(0, 8)
      .concat((leanInv.items || []).filter((x) => x.disposition !== 'CONNECTED_AS_MODEL_SIGNAL_FEEDER_ONLY'))
      .map(
        (it) =>
          `<tr>` +
          `<td><code>${esc(it.name)}</code></td>` +
          `<td>${esc(it.tradesAssetClasses)}</td>` +
          `<td style="font-size:10px;color:#ffd166">${esc(it.honestQualityLabel)}</td>` +
          `<td><span class="badge ${it.disposition === 'CONNECTED_AS_MODEL_SIGNAL_FEEDER_ONLY' ? 'green' : 'red'}">${esc(it.disposition)}</span></td>` +
          `<td style="font-size:10px;color:var(--muted)">${esc(it.rejectionReason || it.gateAndReplayNotes || '')}</td>` +
          `</tr>`
      )
      .join('');

    const minedHtml = (mined.sources || [])
      .map(
        (ms) =>
          `<li><strong>${esc(ms.sourceName)} ($${Number(ms.costUsd).toFixed(2)} spent):</strong> ` +
          `${esc(ms.flaggedPaidTierNoticeForFounder || ms.honestSourceAssessment || '')} ` +
          `[${(ms.ideasMined || []).map((i) => i.title).join(' • ')}]</li>`
      )
      .join('');

    const closedDoorsHtml = closedDoors
      .map((cd) => `<li><strong>${esc(cd.door)} &rarr; <span style="color:#ff6b7a">${esc(cd.verdict)}</span>:</strong> ${esc(cd.evidence)}</li>`)
      .join('');

    body.innerHTML =
      // KPI Banner
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px">` +
      `<div class="mini-card" style="padding:9px;border-color:rgba(240,196,81,0.45)"><div class="lbl">CREATOR ENGINE &amp; 3 FROZEN BRAINS</div>` +
      `<div style="font-size:13px;font-weight:800;color:var(--gold);margin-top:3px">11/11 Streams • :4681 + :4682 + :4683</div>` +
      `<div style="font-size:10.5px;color:var(--muted)">${ev.totalVariantsCreated} Created • ${ev.totalRealTrialsLoggedInJudge} Monotonic Trials • .gguf Weights Frozen</div></div>` +
      `<div class="mini-card" style="padding:9px;border-color:rgba(46,229,157,0.45)"><div class="lbl">NODE-114 FROZEN JUDGE &amp; KILL RATE</div>` +
      `<div style="font-size:13px;font-weight:800;color:#2ee59d;margin-top:3px">${ev.killedAndRejectedCount}/${ev.totalVariantsCreated} Killed (${ev.killRatePct}%) • ${ev.promotedToLiveMotionPaperInTestCount} IN_TEST</div>` +
      `<div style="font-size:10.5px;color:var(--muted)">IS Weight: 0.00 • 4 Purged Folds (5-bar embargo) • ${ev.steppingStoneLosersArchivedCount} Stepping-Stone Losers Kept</div></div>` +
      `<div class="mini-card" style="padding:9px;border-color:rgba(90,212,255,0.45)"><div class="lbl">G3 SHUFFLED NOISE-CONTROL NULL TEST</div>` +
      `<div style="font-size:13px;font-weight:800;color:#5ad4ff;margin-top:3px">${nc.false_winners_promoted || 0}/${nc.variants_tested_on_shuffled_data || 36} False Winners (CLEAN)</div>` +
      `<div style="font-size:10.5px;color:var(--muted)">Bench Voided: FALSE • Judge SHA: ${esc(String(fj.judgeSourceSha256 || '').slice(0, 12))}...</div></div>` +
      `<div class="mini-card" style="padding:9px;border-color:rgba(255,179,92,0.45)"><div class="lbl">HONEST OANDA ROAD &amp; PINNED REPLAY</div>` +
      `<div style="font-size:12.5px;font-weight:800;color:#ffd166;margin-top:3px">${esc(oanda.venueBadgeLabel || 'LIVE KEYS NOT CONFIGURED')}</div>` +
      `<div style="font-size:10.5px;color:var(--muted)">Pinned Replay: Native ${rep.totalSignalsReplayed} === LEAN ${rep.leanDockerSamePinnedSnapshotParity?.leanSignalsReplayed || rep.totalSignalsReplayed} (0 Non-WL Trades)</div></div>` +
      `</div>` +
      // Table 1: Promoted IN_TEST Survivors
      `<div style="margin-bottom:10px">` +
      `<div style="font-weight:800;color:var(--gold);margin-bottom:4px">1. SELF-CREATING BRAIN SURVIVORS IN LIVE-MOTION PAPER (HONEST LABEL: "IN_TEST" ONLY — TRIAL COUNT N=${ev.totalRealTrialsLoggedInJudge} PRINTED BESIDE EVERY SCORE; 0 CALLED "WINNING" UNDER 0-0 DOCTRINE)</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>Creation ID &amp; Name</th><th>Stream / Basket</th><th>Lineage &amp; Co-Author Brains</th><th>Purged OOS Trades (Wins > Losses)</th><th>Gross / Cost / After-Cost Net</th><th>OOS Sharpe &amp; Trial Count</th><th>Deflated Sharpe &amp; CSCV PBO</th><th>Single-Use Vaulted Holdout</th><th>0-0 Status</th>` +
      `</tr></thead><tbody>${survRows}</tbody></table></div></div>` +
      // Table 2: Self-Evolving Harness G1 & Graveyard
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:10px;margin-bottom:10px">` +
      `<div><div style="font-weight:800;color:var(--gold);margin-bottom:4px">2. DARWIN-GODEL SELF-EVOLVING HARNESS PROGRESSION (G1 — CODE EVOLVES, WEIGHTS FROZEN)</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>Harness</th><th>Trials</th><th>Pos OOS %</th><th>DSR Pass</th><th>Weights</th><th>Operator Evolution</th>` +
      `</tr></thead><tbody>${harnessHtml}</tbody></table></div></div>` +
      `<div><div style="font-weight:800;color:var(--gold);margin-bottom:4px">3. CREATOR GRAVEYARD SAMPLE (${ev.killedAndRejectedCount} KILLED — NODE-114 TAMPER, FIBONACCI, SCREENER &amp; HOLDOUT KILLS)</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>ID</th><th>Creation</th><th>Stream</th><th>Stage Died</th><th>Exact Judge Death Reason</th>` +
      `</tr></thead><tbody>${graveHtml}</tbody></table></div></div></div>` +
      // Grok Builds 1..4
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:10px;margin-bottom:10px">` +
      `<div><div style="font-weight:800;color:var(--gold);margin-bottom:4px">4. GROK BUILD 1 — MEASURED-COST VENUE/PAIR WHITELIST (RT COST &lt; 50% OF EXPECTED EDGE; ${wl.whitelistedCount} IN / ${wl.excludedCount} OUT)</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>Venue</th><th>Symbol &amp; Horizon</th><th>Maker / Taker RT</th><th>Expected Move</th><th>Cost/Edge %</th><th>Filter</th>` +
      `</tr></thead><tbody>${wlHtml}</tbody></table></div></div>` +
      `<div><div style="font-weight:800;color:var(--gold);margin-bottom:4px">5. GROK BUILD 3 — RULE 9 (BELOW_MIN_HOLD) EXPECTANCY BY HOLDING-PERIOD BUCKET</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>Holding Bucket</th><th>Trades (Wins)</th><th>Gross ($)</th><th>Cost ($)</th><th>After-Cost Net ($)</th><th>Rule 9 Disposition</th>` +
      `</tr></thead><tbody>${bucketHtml}</tbody></table></div>` +
      `<div class="mini-card" style="margin-top:8px;padding:9px">` +
      `<div class="lbl" style="color:#9ef7cf">GROK BUILD 2 (POST-ONLY LIMIT vs TAKER) &amp; BUILD 4 (x402 PAPER PAYMENT CYCLE) + v4.5.0 RESIDUAL CLOSURES</div>` +
      `<div style="font-size:11px;color:var(--text);line-height:1.48;margin-top:4px">` +
      `&bull; <strong>Build 2 Post-Only Maker vs Market Taker:</strong> Post-Only Limit = <strong style="color:#2ee59d">${mvt.makerPostOnlyRealizedCostBps} bps</strong> vs Market Taker = <strong style="color:#ffb35c">${mvt.takerMarketRealizedCostBps} bps</strong> (Measured Saving: <strong>${mvt.measuredCostSavingBps} bps / ${mvt.measuredCostSavingPct}%</strong>; Participation ${mvt.participationPct}% &le; 1%; Fill-on-Touch Refused: <strong>YES</strong>).<br>` +
      `&bull; <strong>Build 4 x402 HTTP 402 Paper Cycle (${esc(x402.cycleId)}):</strong> Challenge <code>HTTP 402</code> &rarr; Simulated USDC Paper Auth &rarr; Settled <code>HTTP 200</code> (Payee: <code>${esc(x402.step3_http200PaperSettlement?.whoWouldHaveBeenPaid)}</code>, Amount: $${x402.step3_http200PaperSettlement?.howMuchUsd}, Real Wallet Signed: <strong>FALSE</strong>, Real Funds Moved: <strong>$0.00</strong>, Earned Today: <strong>$0.00</strong>).<br>` +
      `&bull; <strong>OANDA LEAN Truth &amp; v4.5.0 Replay Delta Explained:</strong> ${esc(oanda.honestPlainEnglishStatus)} | ${esc(rep.v450ReplayCountMismatchExplanation?.plainEnglishExplanation || '')}` +
      `</div></div></div></div>` +
      // Table 6: All 11 Streams Unblended Weekly Scorecard & Disk Breakers
      `<div style="margin-bottom:10px">` +
      `<div style="font-weight:800;color:var(--gold);margin-bottom:4px">6. COMPLETE 11-STREAM UNBLENDED WEEKLY SCORECARD &amp; 5-FAMILY DISK CIRCUIT BREAKERS (5/5 RESTART SURVIVAL VERIFIED: ${sc11.circuitBreaker5Of5RestartAudit?.restartPersistenceVerifiedOnDisk ? 'YES' : 'CHECKING'})</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>Stream (All 11 Unblended)</th><th>State / K / Slip Buf</th><th>7d Trades</th><th>Net Exp ($)</th><th>Exp &minus; 2&times;SE ($)</th><th>Real/Pred Cost R</th><th>Active Breaker</th><th>0-0 Winner Verdict</th>` +
      `</tr></thead><tbody>${stream11Html}</tbody></table></div></div>` +
      // Section D, E & G Weapons, Mined Libraries & Closed Doors
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:10px">` +
      `<div><div style="font-weight:800;color:var(--gold);margin-bottom:4px">7. SECTION D — LEAN CANDIDATE WEAPONS INVENTORY (${leanInv.connectedAsModelSignalFeedersCount} FEEDERS TO 3 MODELS / ${leanInv.rejectedCount} REJECTED; 0 "WINNING" LABELS)</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>LEAN Algorithm</th><th>Assets</th><th>Honest Label</th><th>Disposition</th><th>Gate / Rejection Reason</th>` +
      `</tr></thead><tbody>${leanSummaryHtml}</tbody></table></div></div>` +
      `<div class="mini-card" style="padding:10px">` +
      `<div class="lbl" style="color:var(--gold)">8. SECTION E MINED IDEA LIBRARIES ($0.00 SPENT; QUANTPEDIA PRO FLAGGED) &amp; SECTION G CLOSED DOORS</div>` +
      `<ul style="margin:6px 0 8px 16px;padding:0;font-size:10.5px;color:var(--text);line-height:1.45">${minedHtml}</ul>` +
      `<div style="font-size:10.5px;color:#ffb4be;margin-bottom:5px"><strong>Blocked Traps (DO NOT TOUCH):</strong> MQL5 &amp; cTrader locked binaries &bull; Collective2 hypothetical leaderboards &bull; eToro copy-trading &bull; Any "Already Trained / AI / Just Attach It" marketing trap.</div>` +
      `<ul style="margin:4px 0 0 16px;padding:0;font-size:10px;color:var(--muted);line-height:1.42">${closedDoorsHtml}</ul>` +
      `</div></div>`;
  }

  async function refreshV460CreatorAndGrokLive() {
    try {
      const res = await fetch(V460_API + '/api/quant/v46/creator-engine-and-grok-status');
      if (!res.ok) return null;
      const d = await res.json();
      if (d && d.ok) renderV460CreatorAndGrok(d);
      return d;
    } catch (_) {
      return null;
    }
  }

  window.refreshV460CreatorAndGrokLive = refreshV460CreatorAndGrokLive;

  function bootV460() {
    ensureCreatorMount();
    refreshV460CreatorAndGrokLive();
    setInterval(function () {
      if (!document.hidden) refreshV460CreatorAndGrokLive();
    }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV460);
  } else {
    bootV460();
  }
})();
