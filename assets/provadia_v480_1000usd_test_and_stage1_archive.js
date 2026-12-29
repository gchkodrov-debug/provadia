/* PROVADIA Sovereign Glass v4.9.0 (Block #33) —
 * 1) Tab 2 Permanent Archives: "STAGE 1 — CLOSED BOOK" (-$39.0804, 2,921 fills, 7 W / 2,914 L, 0 numbers deleted)
 *    + Archived Stage-2 Forecast-Gate Note (201 moves / 201 vetoes / 0 closed fills retired).
 * 2) Tab 1 Active $100.00 Original Zero-Guessing Reliable-Streams Deck:
 *    - Fresh $100.00 Paper Wallet (NOT $1,000.00), cents & pennies counted after ALL real fees, spread & slippage.
 *    - Stream-by-Stream Empirical After-Costs Audit Table showing why ONLY the 3 reliable streams (S1 $40, S3 $30, S4 $30)
 *      are RUNNING and why the other 8 unreliable/unready streams (S2, S5, S6, S7, S8..S11) are SHUT OFF.
 *    - Live Zero-Guessing Executed Fills Feed (simultaneous sub-6s live L2 orderbooks & Jupiter quotes, 0 forecasts).
 *
 * Strictly read-only spectator display (visitor HTTP 403 access law preserved; Coin Buy Desk open).
 * Zero personal names, zero emails, zero CJK, zero Math.random(). A PROVADIA Production.
 */
(function () {
  'use strict';

  const V490_API =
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

  function ensureTab1Reliable100Mount() {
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
      'margin-top:14px;margin-bottom:14px;border:2px solid rgba(46,229,157,0.72);background:linear-gradient(145deg,#060b12,#0a1620)';
    sec.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div><span class="badge green">v4.9.0 ORIGINAL ZERO-GUESSING BASE • $100.00 PAPER WALLET • 3 RELIABLE STREAMS ON (S1, S3, S4) • 8 UNRELIABLE STREAMS SHUT OFF</span>` +
      `<h2 style="font-size:14.5px;color:var(--gold);margin-top:5px">ORIGINAL $100.00 ZERO-GUESSING LIVE ORDERBOOK ENGINE — Stream-by-Stream After-Costs Selection Record &amp; Live Executed Fills (Fees + Spread + Slippage Deducted)</h2></div>` +
      `<span id="v480TestStampBadge" class="badge green">SYNCING $100.00 BASE...</span></div>` +
      `<div id="v480TestBody" style="margin-top:10px;font-size:11.5px;color:var(--muted)">Loading live $100.00 Reliable-Streams Zero-Guessing ledger...</div>`;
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
      `<div style="margin-top:5px;padding-top:5px;border-top:1px solid rgba(255,255,255,0.08);font-size:11px;color:#9ef7cf"><strong>Stage-2 Forecast-Gate Run Archived Whole:</strong> 201 moves / 201 vetoes / 0 closed fills retired upon restoration of the v4.9.0 $100.00 Original Zero-Guessing 3-Reliable-Streams Base.</div>` +
      `</div>` +
      `<div style="overflow-x:auto"><table class="data-table" style="width:100%;font-size:10.5px">` +
      `<thead><tr><th>Stage-1 Stream</th><th>Moves</th><th>Closed Fills</th><th>Wins</th><th>Losses</th><th>Saved Vetoes</th><th>Gross</th><th>Fee</th><th>Spread</th><th>Slippage</th><th>True Net</th></tr></thead>` +
      `<tbody>${streamRowsHtml}</tbody></table></div>`;
  }

  function renderTab1Reliable100(d) {
    const sec = ensureTab1Reliable100Mount();
    const body = document.getElementById('v480TestBody');
    const stamp = document.getElementById('v480TestStampBadge');
    if (!sec || !body || !d) return;

    const ov = d.overallActive100Book || {};
    const parsedWallet = parseFloat(String(d.currentWalletExact4Formatted || d.currentWalletFormatted || '100').replace(/[^0-9.-]/g, ''));
    if (Number.isFinite(parsedWallet) && parsedWallet > 0) {
      window.__V480_ACTIVE_WALLET_USD = parsedWallet;
    }

    const snapUtc = d.bookSnapshotAtUtc || new Date().toISOString();
    const totalMovesTied = Number(ov.closedFills || 0) + Number(ov.correctVetoes || 0);
    if (stamp) {
      stamp.textContent = `${d.runningStreamsCount} RUNNING / ${d.shutOffStreamsCount} OFF • Wallet ${d.currentWalletExact4Formatted} • Net ${ov.netPnlFormatted} • Fills ${ov.closedFills} + Vetoes ${ov.correctVetoes} = ${totalMovesTied} Moves • Snapshot ${snapUtc}`;
      stamp.className = 'badge green';
    }

    const auditRowsHtml = (d.streamByStreamAudit11 || [])
      .map((r) => {
        const isOn = r.decision.includes('RUNNING');
        const stCol = isOn ? '#2ee59d' : '#ff6b7a';
        const s1NetStr = r.stage1AfterCostNetUsd < 0 ? `-$${Math.abs(r.stage1AfterCostNetUsd).toFixed(4)}` : `$${r.stage1AfterCostNetUsd.toFixed(4)}`;
        const lmNetStr = r.liveMotionSurvivorNetUsd > 0 ? `+$${r.liveMotionSurvivorNetUsd.toFixed(4)} (${r.liveMotionSurvivorTrades}t)` : '$0.0000';
        return (
          `<tr>` +
          `<td><strong>#${r.streamNumber}</strong> <code>${esc(r.streamId)}</code><br><span style="font-size:9.8px;color:var(--muted)">${esc(r.label)}</span></td>` +
          `<td style="color:${stCol};font-weight:800">${esc(r.decision)}</td>` +
          `<td style="font-weight:700;color:${isOn ? '#eef5ff' : 'var(--muted)'}">${esc(r.allocatedAt100Usd)}</td>` +
          `<td>${r.stage1AfterCostWins}W / ${r.stage1AfterCostLosses}L (${esc(s1NetStr)})</td>` +
          `<td style="color:${r.liveMotionSurvivorNetUsd > 0 ? '#2ee59d' : 'var(--muted)'}">${esc(lmNetStr)}</td>` +
          `<td><strong>${r.active100BookFills}</strong></td>` +
          `<td style="color:${String(r.active100BookNetFormatted).startsWith('+') ? '#2ee59d' : 'var(--muted)'};font-weight:800">${esc(r.active100BookNetFormatted)}</td>` +
          `<td style="font-size:9.8px;color:#dbe7f6">${esc(r.reason)}</td>` +
          `</tr>`
        );
      })
      .join('');

    const fillsRowsHtml =
      (d.recentFills || []).length === 0
        ? `<tr><td colspan="10" style="text-align:center;color:var(--muted)">Scanning live L2 orderbooks across S1, S3, S4...</td></tr>`
        : (d.recentFills || [])
            .slice(0, 14)
            .map(
              (f) =>
                `<tr>` +
                `<td><code>${esc(f.closedAtUtc.slice(11, 19))} UTC</code></td>` +
                `<td><strong style="color:#2ee59d">${esc(f.streamId)}</strong></td>` +
                `<td><strong>${esc(f.symbol)}</strong></td>` +
                `<td style="font-size:9.8px">Buy <code>${esc(f.buyVenue)}</code> @ ${f.buyVwapAsk} (${f.buyBookAgeMs}ms)<br>Sell <code>${esc(f.sellVenue)}</code> @ ${f.sellVwapBid} (${f.sellBookAgeMs}ms)</td>` +
                `<td>$${Number(f.notionalUsd).toFixed(2)}</td>` +
                `<td style="color:#9ef7cf">${esc(f.grossFormatted)}</td>` +
                `<td style="color:#ffb35c">${esc(f.feeFormatted)}</td>` +
                `<td style="color:#ffd166">${esc(f.spreadFormatted)}</td>` +
                `<td style="color:#ffb35c">${esc(f.slippageFormatted)}</td>` +
                `<td style="color:#2ee59d;font-weight:800">${esc(f.netFormatted)} <span style="color:var(--muted);font-weight:400">(${esc(f.walletAfterFormatted)})</span></td>` +
                `</tr>`
            )
            .join('');

    body.innerHTML =
      `<div style="padding:11px;border-radius:9px;background:#051018;border:1px solid rgba(46,229,157,0.52);margin-bottom:10px">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">` +
      `<div style="font-size:13.5px;color:#eef5ff">` +
      `<strong>$100.00 PAPER WALLET:</strong> <strong style="font-size:16.5px;color:#2ee59d">${esc(d.currentWalletExact4Formatted)}</strong> ` +
      `<span style="color:var(--muted)">(Start: <strong>$100.00</strong>) | True After-Costs Net: <strong style="color:#2ee59d">${esc(ov.netPnlFormatted)}</strong> ` +
      `| Gross: <strong>${esc(ov.grossPnlFormatted)}</strong> &minus; Fee: <strong style="color:#ffb35c">${esc(ov.totalFeesFormatted)}</strong> &minus; Spread: <strong style="color:#ffd166">${esc(ov.totalSpreadFormatted)}</strong> &minus; Slippage: <strong style="color:#ffb35c">${esc(ov.totalSlippageFormatted)}</strong> ` +
      `| Closed Fills: <strong style="color:#2ee59d">${ov.closedFills}</strong> (${ov.wins}W / ${ov.losses}L) + Saved Vetoes: <strong>${ov.correctVetoes}</strong> = Total Moves: <strong>${totalMovesTied}</strong> ` +
      `| Snapshot: <code>${esc(snapUtc)}</code></span></div>` +
      `<span class="badge green">ZERO FORECAST GUESSING • SIMULTANEOUS LIVE L2 BOOKS • PAPER ONLY ($0.00 REAL MONEY MOVED)</span></div>` +
      `<div style="margin-top:5px;font-size:10.5px;color:var(--muted)">` +
      `<strong>Original Penny-Guard Base Restored:</strong> Forecast-guessing K=3.0 stranglehold removed. Capital concentrated strictly at <strong>$100.00</strong> across the <strong>3 empirically reliable streams</strong> (<code>S1</code> $40.00, <code>S3</code> $30.00, <code>S4</code> $30.00); the other <strong>8 unreliable/unready streams stay OFF ($0.00)</strong>. Every fill requires simultaneous &lt;8s-fresh live exchange/Jupiter books where <code>Gross &minus; Real Fee &minus; Real Spread &minus; Real L2/Latency Slippage &ge; +$0.0010</code>.</div>` +
      `</div>` +

      `<div style="margin-bottom:10px"><div style="font-weight:800;color:var(--gold);margin-bottom:4px">11-STREAM EMPIRICAL RECORD AUDIT — 3 RELIABLE STREAMS KEPT ON ($100.00) &bull; 8 UNRELIABLE/UNREADY STREAMS SHUT OFF ($0.00)</div>` +
      `<div style="overflow-x:auto"><table class="data-table" style="width:100%;font-size:10.1px">` +
      `<thead><tr><th>Stream</th><th>Status</th><th>$100 Allocation</th><th>Stage-1 Journal Record</th><th>Live-Motion Survivor Net</th><th>$100 Fills</th><th>$100 True Net</th><th>Empirical Selection Ruling</th></tr></thead>` +
      `<tbody>${auditRowsHtml}</tbody></table></div></div>` +

      `<div><div style="font-weight:800;color:#2ee59d;margin-bottom:4px">LIVE EXECUTED ZERO-GUESSING FILLS ON $100.00 WALLET (REAL FEES, SPREAD &amp; L2 SLIPPAGE DEDUCTED PER FILL)</div>` +
      `<div style="overflow-x:auto"><table class="data-table" style="width:100%;font-size:10px">` +
      `<thead><tr><th>UTC Time</th><th>Stream</th><th>Asset</th><th>Simultaneous Live L2 Route &amp; Book Freshness</th><th>Notional</th><th>Gross</th><th>Fee</th><th>Spread</th><th>Slippage</th><th>True Net (Wallet)</th></tr></thead>` +
      `<tbody>${fillsRowsHtml}</tbody></table></div></div>`;
  }

  window.__renderUnifiedReliable100SnapshotV501 = function (d) {
    ensureTab1Reliable100Mount();
    ensureTab2Stage1ClosedBookMount();
    if (!d || !d.ok) return;
    if (d.stage1ClosedBookArchive) renderTab2Stage1Archive(d.stage1ClosedBookArchive);
    renderTab1Reliable100(d);
  };

  // Mount shells immediately; single unified poller in terminal/index.html (refreshAllPanelsLiveV400) feeds ONE atomic snapshot across ALL panels so counters never drift!
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      ensureTab1Reliable100Mount();
      ensureTab2Stage1ClosedBookMount();
    });
  } else {
    ensureTab1Reliable100Mount();
    ensureTab2Stage1ClosedBookMount();
  }
})();
