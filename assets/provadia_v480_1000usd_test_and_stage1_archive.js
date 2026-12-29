/* PROVADIA Sovereign Glass v4.8.0 (Block #31) —
 * 1) Tab 2 Permanent Archive: "STAGE 1 — CLOSED BOOK" (Every figure preserved whole:
 *    Gross +$13.4731 · Fee $41.1305 · Spread $3.7152 · Slippage $7.7078 · Net -$39.0804 ·
 *    2,921 fills · 7 W / 2,914 L · 3-Day Re-Audit Old +$2.9099 -> True -$39.0804 · Retired Day 8 / Day 3 Counters)
 * 2) Tab 1 Active System Test Deck: "THE 14-DAY TEST AT $1,000.00" (Fresh $1,000.00 Paper Wallet, 0-0 Doctrine,
 *    Single Canonical Trial Clock Across Whole Terminal, All 11 Streams Live at Once on Live Data, Frozen Judge/Cost/Gate,
 *    Unblended Daily Per-Stream Report, Measurement-Bug Log, Day-15 Deferred Side List & 5-Part Day-14 Verdict Pack)
 *
 * Strictly read-only spectator display (visitor HTTP 403 access law preserved; Coin Buy Desk open).
 * Zero personal names, zero emails, zero CJK, zero Math.random(). A PROVADIA Production.
 */
(function () {
  'use strict';

  const V480_API =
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

  function ensureTab2Stage1ClosedBookMount() {
    let box = document.getElementById('v480Stage1ClosedBookArchiveCard');
    if (box) return box;
    const tab2 = document.getElementById('tabPane2');
    if (!tab2) return null;
    const firstSec = tab2.querySelector('section.streams-wrap') || tab2;
    const chronGrid = firstSec.querySelector('.chron-grid');

    box = document.createElement('div');
    box.id = 'v480Stage1ClosedBookArchiveCard';
    box.style.cssText =
      'margin-top:12px;margin-bottom:14px;padding:14px;border-radius:11px;' +
      'border:2px solid rgba(240,196,81,0.68);background:linear-gradient(145deg,#090b11,#101521)';
    box.innerHTML = `<div style="color:var(--gold);font-weight:800">STAGE 1 — CLOSED BOOK (Loading archived ledger...)</div>`;
    if (chronGrid && chronGrid.parentNode === firstSec) {
      firstSec.insertBefore(box, chronGrid);
    } else {
      firstSec.prepend(box);
    }
    return box;
  }

  function ensureTab1ThousandTestMount() {
    let sec = document.getElementById('v480ThousandDollar14DayTestSection');
    if (sec) return sec;
    const anchor =
      document.getElementById('v470WakeupCompletionSection') ||
      document.getElementById('v460CreatorEngineAndGrokSection') ||
      document.getElementById('streamsGrid')?.closest('section.streams-wrap');
    if (!anchor || !anchor.parentNode) return null;

    sec = document.createElement('section');
    sec.id = 'v480ThousandDollar14DayTestSection';
    sec.className = 'streams-wrap';
    sec.style.cssText =
      'margin-top:14px;margin-bottom:14px;border:2px solid rgba(240,196,81,0.75);background:linear-gradient(145deg,#060a11,#0c1522)';
    sec.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div><span class="badge green">v4.8.0 ACTIVE SYSTEM TEST • $1,000.00 FRESH PAPER WALLET • ALL 11 STREAMS LIVE • FROZEN JUDGE + COST STACK + GATE</span>` +
      `<h2 style="font-size:14.5px;color:var(--gold);margin-top:5px">THE 14-DAY TEST AT $1,000.00 — Unblended Daily 11-Stream Report • Calibration Loop Live Reconciliation • Continuous Creator Engine • Day-15 Side List &amp; Day-14 Verdict Pack</h2></div>` +
      `<span id="v480TestStampBadge" class="badge">SYNCING $1,000 TEST...</span></div>` +
      `<div id="v480TestBody" style="margin-top:10px;font-size:11.5px;color:var(--muted)">Loading live $1,000.00 14-Day System Test telemetry...</div>`;
    anchor.parentNode.insertBefore(sec, anchor);
    return sec;
  }

  function renderTab2Stage1Archive(arch) {
    const box = ensureTab2Stage1ClosedBookMount();
    if (!box || !arch) return;

    const streamRowsHtml = (arch.byStream7 || [])
      .map(
        (s) =>
          `<tr>` +
          `<td><code>${esc(s.streamId)}</code> • ${esc(s.label)}</td>` +
          `<td>${s.totalMoves}</td>` +
          `<td><strong>${s.closedFills}</strong></td>` +
          `<td style="color:#2ee59d">${s.wins}</td>` +
          `<td style="color:#ff8e9b">${s.losses}</td>` +
          `<td>${s.savedVetoes}</td>` +
          `<td>${esc(s.grossFormatted)}</td>` +
          `<td style="color:#ffb35c">${esc(s.feeFormatted)}</td>` +
          `<td style="color:#ffd166">${esc(s.spreadFormatted)}</td>` +
          `<td style="color:#ffb35c">${esc(s.slippageFormatted)}</td>` +
          `<td style="color:#ff8e9b;font-weight:800">${esc(s.netFormatted)}</td>` +
          `</tr>`
      )
      .join('');

    box.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">` +
      `<div><span class="badge" style="border-color:var(--gold);color:var(--gold)">PERMANENT HISTORICAL ARCHIVE • ZERO NUMBERS DELETED • 0-0 DOCTRINE</span>` +
      `<h3 style="font-size:16px;color:var(--gold);margin-top:5px;letter-spacing:0.04em">${esc(arch.heading || 'STAGE 1 — CLOSED BOOK')}</h3></div>` +
      `<span class="badge">CLOSED AT SEQ #${arch.cutoffSeqId} • ARCHIVED WHOLE FOREVER</span></div>` +
      `<div style="padding:10px 12px;border-radius:9px;background:#06080d;border:1px solid rgba(255,107,122,0.38);margin-bottom:9px;font-size:12.5px;line-height:1.55;color:#eef3fb">` +
      `<div><strong>Stage-1 Closed Totals ($27-Class Initial Paper Run):</strong> ` +
      `Gross <strong style="color:#9ef7cf">${esc(arch.grossFormatted)}</strong> &middot; ` +
      `Fee <strong style="color:#ffb35c">${esc(arch.feeFormatted)}</strong> &middot; ` +
      `Spread <strong style="color:#ffd166">${esc(arch.spreadFormatted)}</strong> &middot; ` +
      `Slippage <strong style="color:#ffb35c">${esc(arch.slippageFormatted)}</strong> &middot; ` +
      `Net <strong style="color:#ff6b7a">${esc(arch.netFormatted)}</strong> &middot; ` +
      `<strong>${arch.closedFills}</strong> fills (${arch.totalMoves} total moves) &middot; ` +
      `<strong style="color:#2ee59d">${arch.wins} W</strong> / <strong style="color:#ff8e9b">${arch.losses} L</strong> &middot; ` +
      `<strong>${arch.savedVetoes}</strong> saved vetoes</div>` +
      `<div style="margin-top:4px;color:#ffd166"><strong>3-Day Cost Re-Audit Record:</strong> ${esc(arch.threeDayReAuditLine)}</div>` +
      `<div style="margin-top:4px;font-size:11px;color:var(--muted)"><strong>Retired Legacy Stage-1 Trial Counters:</strong> Scoreboard Counter (<code>${esc(arch.retiredLegacyTrialCounters?.legacyScoreboardCounterRetired || 'DAY 8 OF 14')}</code>) &amp; Trajectory Counter (<code>${esc(arch.retiredLegacyTrialCounters?.legacyTrajectoryCounterRetired || 'PAPER TRIAL: DAY 3 OF 14')}</code>) — ${esc(arch.retiredLegacyTrialCounters?.explanation || '')}</div>` +
      `</div>` +
      `<div style="overflow-x:auto"><table class="data-table" style="width:100%;font-size:10.5px">` +
      `<thead><tr><th>Stage-1 Stream</th><th>Moves</th><th>Closed Fills</th><th>Wins</th><th>Losses</th><th>Saved Vetoes</th><th>Gross</th><th>Fee</th><th>Spread</th><th>Slippage</th><th>True Net</th></tr></thead>` +
      `<tbody>${streamRowsHtml}</tbody></table></div>`;
  }

  function renderTab1ThousandTest(data) {
    const sec = ensureTab1ThousandTestMount();
    const body = document.getElementById('v480TestBody');
    const stamp = document.getElementById('v480TestStampBadge');
    if (!sec || !body || !data || !data.active1000Test) return;

    const t = data.active1000Test;
    const clk = t.clock || {};
    const wr = t.walletRulesAt1000Usd || {};
    const hb = t.headlineActiveBook || {};
    const fm = t.frozenMeasurementIntegrity || {};
    const vp = data.day14VerdictPack || {};

    if (typeof window.applySingleCanonicalTrialClockV480 === 'function') {
      window.applySingleCanonicalTrialClockV480(clk);
    }
    if (hb && hb.walletBalanceCentsFormatted) {
      const parsedWallet = parseFloat(String(hb.walletBalanceCentsFormatted).replace(/[^0-9.-]/g, ''));
      if (Number.isFinite(parsedWallet) && parsedWallet > 0) {
        window.__V480_ACTIVE_WALLET_USD = parsedWallet;
      }
    }
    if (typeof window.syncStreamRegistryCardsV481 === 'function' && Array.isArray(t.perStream11Unblended)) {
      window.syncStreamRegistryCardsV481(t.perStream11Unblended);
    }

    if (stamp) {
      stamp.textContent = clk.showDayCounter
        ? `${clk.upperBadge} • Wallet ${hb.walletBalanceCentsFormatted} (Prior ${hb.yesterdayWalletBalanceCentsFormatted}) • 11/11 Streams PAPER`
        : `AWAITING TEST START — $1,000 PAPER WALLET READY`;
      stamp.className = 'badge green';
    }

    const streamsRowsHtml = (t.perStream11Unblended || [])
      .map((s) => {
        const rulesTxt = Object.entries(s.gateVetoesByRule || {})
          .map(([k, v]) => `${k}: ${v}`)
          .join(', ') || '0 vetoes yet';
        const stCol = s.streamState === 'PAUSED' ? '#ff6b7a' : s.streamState === 'ACTIVE' ? '#2ee59d' : '#9ef7cf';
        const netCol = BigInt(s.netMicro || '0') > 0n ? '#2ee59d' : BigInt(s.netMicro || '0') < 0n ? '#ff8e9b' : '#e6eef8';
        return (
          `<tr>` +
          `<td><code>${esc(s.streamId)}</code> <span class="badge" style="font-size:9px;padding:1px 5px">${esc(s.birthBadge)}</span><br><span style="font-size:9.8px;color:var(--muted)">${esc(s.primarySymbol)} • ${esc(s.primaryVenue)}</span></td>` +
          `<td style="color:${stCol};font-weight:800">${esc(s.streamState)}<br><span style="font-size:9.5px;color:var(--muted)">K=${s.kRequired} • Max $${s.calibratedTradeSizeAt1000Usd}</span></td>` +
          `<td><strong>${s.tradesTakenTotal}</strong> (${s.wins}W / ${s.losses}L)<br><span style="font-size:9.5px;color:#8cc8ff">Open/Resting: ${s.openPositionsOrRestingLimitsCount}</span></td>` +
          `<td>${esc(s.grossFormatted)}</td>` +
          `<td style="color:#ffb35c">${esc(s.feeFormatted)}</td>` +
          `<td style="color:#ffd166">${esc(s.spreadFormatted)}</td>` +
          `<td style="color:#ffb35c">${esc(s.slippageFormatted)}</td>` +
          `<td style="color:${netCol};font-weight:800">${esc(s.netFormatted)}</td>` +
          `<td style="font-size:9.8px;color:#ffd166"><strong>${s.gateVetoesTotal}</strong> (${esc(rulesTxt)})</td>` +
          `<td><strong>${Number(s.calibrationDriftEwmaR).toFixed(4)}x</strong><br><span style="font-size:9.5px;color:var(--muted)">Clean ${esc(s.cleanProbationProgress)}</span></td>` +
          `<td>${s.breakerEventsTodayCount}</td>` +
          `</tr>`
        );
      })
      .join('');

    const dayRoadHtml = (t.dailyEquityRoad1To14 || [])
      .map(
        (d) =>
          `<tr>` +
          `<td><strong>Day ${d.day_of_14} of 14</strong></td>` +
          `<td>$${(Number(d.opening_wallet_micro) / 1e6).toFixed(2)}</td>` +
          `<td><strong>$${(Number(d.closing_wallet_micro) / 1e6).toFixed(2)}</strong></td>` +
          `<td>$${(Number(d.day_gross_micro) / 1e6).toFixed(4)}</td>` +
          `<td>$${(Number(d.day_fee_micro) / 1e6).toFixed(4)}</td>` +
          `<td>$${(Number(d.day_spread_micro) / 1e6).toFixed(4)}</td>` +
          `<td>$${(Number(d.day_slippage_micro) / 1e6).toFixed(4)}</td>` +
          `<td><strong>$${(Number(d.day_net_micro) / 1e6).toFixed(4)}</strong></td>` +
          `<td>${d.day_fills_count} fills / ${d.day_vetoes_count} vetoes</td>` +
          `<td>${d.creations_born_count} born / ${d.creations_died_count} died</td>` +
          `</tr>`
      )
      .join('');

    const sideListHtml = (t.day15DeferredSideList || [])
      .map(
        (item) =>
          `<li><code>${esc(item.item_id)}</code> (Day ${item.day_observed_of_14}) — <strong>${esc(item.stream_or_module)}:</strong> ${esc(item.observation)} <em>[${esc(item.why_not_changed_mid_test)}]</em></li>`
      )
      .join('');

    const measBugTxt =
      (t.measurementBugFixesLog || []).length === 0
        ? '0 measurement ruler bugs detected since test start (Judge, Cost Stack & 9-Rule Gate 100% SHA-256 unchanged).'
        : t.measurementBugFixesLog
            .map((b) => `Day ${b.day_of_14} (${b.logged_at_utc}): ${b.component_touched} — ${b.measurement_defect_fixed} [Affected: ${b.affected_days_marked}]`)
            .join(' | ');

    body.innerHTML =
      `<div style="padding:11px;border-radius:9px;background:#060c14;border:1px solid rgba(46,229,157,0.42);margin-bottom:10px">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">` +
      `<div style="font-size:13.5px;color:#eef5ff"><strong>ACTIVE PAPER WALLET BALANCE:</strong> <strong style="font-size:16px;color:#2ee59d">${esc(hb.walletBalanceCentsFormatted)}</strong> ` +
      `<span style="color:var(--muted)">| Yesterday / Prior Close: <strong>${esc(hb.yesterdayWalletBalanceCentsFormatted)}</strong> | Today's After-Costs Net: <strong>${esc(hb.todayNetFormatted)}</strong> | Cumulative Test Net: <strong>${esc(hb.cumulativeNetFormatted)}</strong></span></div>` +
      `<span class="badge green">START CONDITION MET: SEALED v4.7.0 BLOCK #30 (${esc(String(t.startConditionVerified?.sealedBlockSha256 || '').slice(0, 14))}...)</span></div>` +
      `<div style="margin-top:6px;font-size:10.5px;color:var(--muted)">` +
      `<strong>Recalibrated $1,000 Standing Rules:</strong> Active Risk <strong>${wr.normalRiskPerTradePctOfE}% of E ($10.00)</strong> &bull; Probation Half-Size <strong>${wr.probationRiskPerTradePctOfE}% of E ($5.00)</strong> &bull; Quarter-Kelly <strong>Ceiling Only</strong> &bull; Single Position <strong>&le; ${wr.singlePositionCapPctOfE}% of E ($250 / $125 Probation)</strong> &bull; Participation <strong>&le; ${wr.participationCapPct}%</strong> &bull; Daily Cost Budget <strong>${wr.dailyCostBudgetPctOfE}% of E ($${wr.dailyCostBudgetDollarsAtCurrentE}/day)</strong> &bull; Frozen Judge + Gate SHA-256 Unchanged: <strong style="color:#2ee59d">${fm.judgeCostStackAndGateFrozenFor14Days ? 'VERIFIED' : 'DRIFT'}</strong> &bull; <strong>PAPER ONLY</strong> (Separate from Unfunded Real-Money Measurement Pool).</div>` +
      `</div>` +

      `<div style="margin-bottom:10px"><div style="font-weight:800;color:var(--gold);margin-bottom:4px">DAILY UNBLENDED PER-STREAM REPORT (ALL 11 STREAMS LIVE ON LIVE DATA — NEVER BLENDED)</div>` +
      `<div style="overflow-x:auto"><table class="data-table" style="width:100%;font-size:10.2px">` +
      `<thead><tr><th>Stream &amp; Birth Day</th><th>State &amp; $1,000 Cap</th><th>Trades (W / L)</th><th>Gross $</th><th>Fee $</th><th>Spread $</th><th>Slippage $</th><th>After-Cost Net $</th><th>Gate Vetoes by Rule</th><th>Calibration Drift R</th><th>Breaker Trips Today</th></tr></thead>` +
      `<tbody>${streamsRowsHtml}</tbody></table></div></div>` +

      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:10px">` +
      `<div style="padding:9px;border-radius:8px;border:1px solid #1e2d42;background:#070c14">` +
      `<div style="font-weight:800;color:#9ef7cf;margin-bottom:4px">DAY-BY-DAY WALLET ROAD &amp; DAY-14 VERDICT PACK TRACKER (<code>${esc(vp.verdictSealState || '')}</code>)</div>` +
      `<div style="font-size:10.5px;color:#dbe7f6;margin-bottom:6px">${esc(vp.part1_plainAnswerBalanceAndRoad?.plainSummary || '')}</div>` +
      `<table class="data-table" style="width:100%;font-size:9.8px"><thead><tr><th>Day</th><th>Open</th><th>Close</th><th>Gross</th><th>Fee</th><th>Spread</th><th>Slip</th><th>Net</th><th>Activity</th><th>Creator</th></tr></thead><tbody>${dayRoadHtml}</tbody></table>` +
      `</div>` +
      `<div style="padding:9px;border-radius:8px;border:1px solid #1e2d42;background:#070c14">` +
      `<div style="font-weight:800;color:#ffd166;margin-bottom:4px">DAY-15 DEFERRED SIDE LIST (NO MID-TEST TUNING) &amp; MEASUREMENT-BUG LOG</div>` +
      `<div style="font-size:10px;color:#9ef7cf;margin-bottom:5px"><strong>Measurement-Bug Exception Log:</strong> ${esc(measBugTxt)}</div>` +
      `<ul style="margin:0;padding-left:16px;font-size:10px;color:var(--muted);line-height:1.45">${sideListHtml}</ul>` +
      `</div></div>`;
  }

  async function loadV480All(tick) {
    ensureTab1ThousandTestMount();
    ensureTab2Stage1ClosedBookMount();
    try {
      const r = await fetch(`${V480_API}/api/quant/v48/test-1000-14d-status${tick ? '?tick=1' : ''}`);
      if (!r.ok) return;
      const d = await r.json();
      if (d && d.ok) {
        renderTab2Stage1Archive(d.stage1ClosedBookArchive);
        renderTab1ThousandTest(d);
      }
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      loadV480All(false);
    });
  } else {
    loadV480All(false);
  }
  setInterval(function () {
    if (!document.hidden) loadV480All(false);
  }, 45000);
})();
