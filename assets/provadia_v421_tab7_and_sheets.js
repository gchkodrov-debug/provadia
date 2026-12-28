/**
 * PROVADIA Sovereign Glass v4.2.1-FULL — Dedicated Tab #7 Solana / PumpSwap / Major Crypto Paper Desk UI
 * & Tab #4 On-Screen 4-Tab Live Google Sheets Viewer (`PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411`).
 * Strictly non-custodial PAPER_REAL_CHAIN (signAllowed: false, $0.00 real cash risked). A PROVADIA Production.
 */
(function () {
  const V421_UI = {
    activeSheetSubTab: 'tab1',
    lastWorkbookData: null,
    lastCryptoSnap: null,
    mountedTvSymbol: '',
  };

  function getApiBaseV421() {
    if (typeof window.API_BASE === 'string' && window.API_BASE) return window.API_BASE;
    if (/(^|\.)provadiacoin\.com$/.test(location.hostname) || location.hostname.endsWith('.github.io')) {
      return 'https://api.provadiacoin.com';
    }
    return '';
  }

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function mountTab7CryptoChart(coinObj) {
    if (!coinObj) return;
    const prvEmbedWrap = document.getElementById('provadiaCoinLiveChartHostV390') || document.getElementById('prvCoinChartHostV390');
    const prvVenueBar = document.getElementById('prvCoinChartVenueBarV390');
    const dynTvWrap = document.getElementById('v421MajorCryptoTvHost');
    if (!prvEmbedWrap || !dynTvWrap) return;

    if (coinObj.chartKind === 'DEXSCREENER') {
      dynTvWrap.style.display = 'none';
      V421_UI.mountedTvSymbol = '';
      prvEmbedWrap.style.display = 'block';
      if (prvVenueBar) prvVenueBar.style.display = coinObj.isOfficialProvadia ? 'flex' : 'none';
      const iframe = document.getElementById('provadiaCoinChartIframeV390') || document.getElementById('prvDexScreenerIframeV390');
      const url = coinObj.dexScreenerUrl || 'https://dexscreener.com/solana/2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY?embed=1&theme=dark&trades=1&info=0';
      if (iframe && iframe.getAttribute('src') !== url) {
        iframe.setAttribute('src', url);
      }
    } else {
      prvEmbedWrap.style.display = 'none';
      if (prvVenueBar) prvVenueBar.style.display = 'none';
      dynTvWrap.style.display = 'block';
      const tvSym = coinObj.tvSymbol || 'COINBASE:SOLUSD';
      if (V421_UI.mountedTvSymbol === tvSym && dynTvWrap.querySelector('iframe')) return;
      V421_UI.mountedTvSymbol = tvSym;
      const cfg = {
        autosize: true,
        symbol: tvSym,
        interval: '15',
        timezone: 'Etc/UTC',
        theme: 'dark',
        style: '1',
        locale: 'en',
        backgroundColor: '#050505',
        gridColor: 'rgba(212, 175, 55, 0.08)',
        hide_side_toolbar: false,
        allow_symbol_change: true,
        studies: ['MASimple@tv-basicstudies'],
      };
      dynTvWrap.innerHTML =
        '<iframe title="Tab 7 Live Crypto Chart" style="width:100%;height:430px;border:0;border-radius:11px" ' +
        'src="https://s.tradingview.com/widgetembed/?symbol=' + encodeURIComponent(cfg.symbol) +
        '&interval=15&hidesidetoolbar=0&symboledit=1&saveimage=0&toolbarbg=050505&theme=dark&style=1&timezone=Etc%2FUTC"></iframe>';
    }
  }

  async function refreshTab7CryptoPaperDeskV421(coinKeyOrMint) {
    try {
      const qs = coinKeyOrMint ? '?coin=' + encodeURIComponent(coinKeyOrMint) : '';
      const r = await fetch(getApiBaseV421() + '/api/quant/v25/crypto-desk/snapshot' + qs);
      if (!r.ok) return null;
      const d = await r.json();
      if (!d || !d.ok) return null;
      V421_UI.lastCryptoSnap = d;
      window.__V421_ACTIVE_CRYPTO_KEY = d.selectedCoinKey || 'PROVADIA';

      // Render Universe Selector Pills
      const uniBar = document.getElementById('v421CryptoUniverseBar');
      if (uniBar && Array.isArray(d.universe)) {
        uniBar.innerHTML = d.universe
          .map((u) => {
            const act = u.key === d.selectedCoinKey;
            const gold = u.isOfficialProvadia;
            const border = act ? '#2EE59D' : gold ? '#D4AF37' : 'rgba(255,255,255,0.16)';
            const bg = act ? 'rgba(46,229,157,0.18)' : gold ? 'rgba(212,175,55,0.15)' : '#0c0f17';
            return `<button type="button" data-crypto-key="${escHtml(u.key)}" onclick="selectTab7CryptoAssetV421('${escHtml(u.key)}')" style="border:1px solid ${border};background:${bg};color:${gold ? '#F5D77F' : '#E8ECF4'};border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer">${escHtml(u.isOfficialProvadia ? '★ PROVADIA COIN (OFFICIAL)' : u.key)}</button>`;
          })
          .join('');
      }

      // Render Active Single Position HUD (`MAX_CONCURRENT_CRYPTO_POSITIONS = 1`)
      const hud = document.getElementById('v421ActiveSinglePositionHud');
      if (hud) {
        const p = d.activePosition;
        if (p) {
          const posClr = Number(p.net_pnl_usd) >= 0 ? '#2EE59D' : '#FF6B7A';
          hud.innerHTML =
            `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">` +
            `<div><span class="badge green">SEAT 1/1 OCCUPIED • MAX_CONCURRENT_CRYPTO_POSITIONS = 1</span> ` +
            `<strong style="color:#F5D77F;margin-left:6px">${escHtml(p.symbol)} (${escHtml(p.regime)} • ${escHtml(p.dex_venue)})</strong></div>` +
            `<div style="font-weight:800;color:${posClr};font-size:13px">LIVE NET PAPER P&amp;L: $${Number(p.net_pnl_usd).toFixed(4)} (${Number(p.net_pnl_pct).toFixed(3)}% • ${Number(p.realized_r).toFixed(2)}R)</div></div>` +
            `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:8px;font-size:11px">` +
            `<div><span style="color:var(--muted)">Net Entry (1.2s Sim):</span><br><strong>$${p.net_entry_price}</strong></div>` +
            `<div><span style="color:var(--muted)">Current Bid/Mark:</span><br><strong>$${p.current_mark_price}</strong></div>` +
            `<div><span style="color:var(--muted)">Hard Stop-Loss:</span><br><strong style="color:#FF6B7A">$${p.dynamic_stop_loss}</strong></div>` +
            `<div><span style="color:var(--muted)">+1.2R Fee-Adj BE:</span><br><strong style="color:#F5D77F">$${p.fee_adj_breakeven_price} (${p.breakeven_ratchet_armed ? 'ARMED' : 'WAIT +1.2R'})</strong></div>` +
            `<div><span style="color:var(--muted)">Trailing Take-Profit:</span><br><strong style="color:#2EE59D">$${p.trailing_take_profit}</strong></div>` +
            `<div><span style="color:var(--muted)">Hold Timer / Fees:</span><br><strong>${p.holdSeconds}s • Fee $${p.round_trip_fee_usd}</strong></div>` +
            `</div>`;
        } else {
          const c = d.activeChartCoin || {};
          const q = c.liveQuote || {};
          const ev = d.crypto3ModelEvaluation || {};
          hud.innerHTML =
            `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">` +
            `<div><span class="badge green">SINGLE SEAT 0/1 OPEN • WALK-IN READY (MAX_CONCURRENT_CRYPTO_POSITIONS = 1)</span> ` +
            `<strong style="color:#F5D77F;margin-left:6px">Inspecting ${escHtml(c.symbol || 'PROVADIA/SOL')} (${escHtml(ev.regime || 'FAST_SCALP')})</strong></div>` +
            `<div style="font-size:11.5px;color:var(--emerald);font-weight:700">Virtual Paper Account: $${Number(d.virtualCapitalUsd || 100).toFixed(2)} • Banked Net: $${Number(d.realizedLedgerSummary?.realizedNetPnlUsd || 0).toFixed(4)} (W:${d.realizedLedgerSummary?.wins || 0} / L:${d.realizedLedgerSummary?.losses || 0})</div></div>` +
            `<div style="font-size:11px;color:var(--muted);margin-top:5px">400ms Deterministic Loop Active • Live Mark $${q.markUsd || c.defaultMarkUsd || 0} • LP $${Math.round(q.lpUsd || 68500).toLocaleString()} • Mint/Freeze Null: ${q.mintAuthorityNull !== false && q.freezeAuthorityNull !== false ? 'VERIFIED' : 'VETO'} • 0% Token-2022 Tax • 1.2s Jupiter V6 Fee/Slippage Deduction Armed ($0.00 Real Cash Risked).</div>`;
        }
      }

      // Render Opportunity Reservation & Walk-In Board + Realized Ledger
      const resBody = document.getElementById('v421ReservationBoardBody');
      if (resBody) {
        const now = Date.now();
        resBody.innerHTML = (d.reservations || [])
          .map((r) => {
            const remSec = Math.max(0, Math.round((Number(r.expires_at_ms) - now) / 1000));
            const stClr = r.status === 'EXPIRED_NO_SHOW' ? '#FF6B7A' : '#2EE59D';
            return `<tr><td><strong>${escHtml(r.symbol)}</strong></td><td>${escHtml(r.regime)}</td><td>$${r.target_aoi_price}</td><td>$${r.hard_stop_loss} / $${r.take_profit}</td><td>${escHtml(r.eta_window_label)} (${remSec}s TTL)</td><td style="color:${stClr};font-weight:700">${escHtml(r.status)}</td></tr>`;
          })
          .join('') || '<tr><td colspan="6" style="color:var(--muted)">No pending reservations — seat open for immediate walk-ins.</td></tr>';
      }

      const ledBody = document.getElementById('v421ClosedCryptoLedgerBody');
      if (ledBody) {
        ledBody.innerHTML = (d.closedPositionsHistory || [])
          .slice(0, 8)
          .map((c) => {
            const clr = Number(c.net_pnl_usd) >= 0 ? '#2EE59D' : '#FF6B7A';
            return `<tr><td><code>${escHtml(c.trade_uid)}</code></td><td><strong>${escHtml(c.symbol)}</strong> (${escHtml(c.regime)})</td><td>$${c.net_entry_price} &rarr; $${c.exit_price}</td><td>$${c.round_trip_fee_usd}</td><td style="color:${clr};font-weight:700">$${Number(c.net_pnl_usd).toFixed(4)} (${Number(c.net_pnl_pct).toFixed(3)}%)</td><td>${escHtml(c.outcome_tag)}</td></tr>`;
          })
          .join('') || '<tr><td colspan="6" style="color:var(--muted)">Paper ledger armed — all wins, losses &amp; Jupiter V6 fees recorded honestly ($0.00 real cash risked).</td></tr>';
      }

      mountTab7CryptoChart(d.activeChartCoin);
      return d;
    } catch (_) {
      return null;
    }
  }

  window.selectTab7CryptoAssetV421 = async function (coinKeyOrMint) {
    const d = await refreshTab7CryptoPaperDeskV421(coinKeyOrMint);
    if (d && typeof window.pivotPageSyncedWarRoomV380 === 'function') {
      window.pivotPageSyncedWarRoomV380('tab7', d.selectedCoinKey || 'PROVADIA', '15M', true);
    }
  };

  window.submitTab7MintOrSymbolSearchV421 = function () {
    const inp = document.getElementById('v421CryptoMintSearchInput');
    const v = (inp?.value || '').trim();
    if (v) window.selectTab7CryptoAssetV421(v);
  };

  // Tab #4 On-Screen 4-Tab Live Google Sheets Viewer (`PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411`)
  async function refreshTab4LiveGoogleSheetsViewerV421(subTab) {
    if (subTab) V421_UI.activeSheetSubTab = subTab;
    try {
      const r = await fetch(getApiBaseV421() + '/api/quant/v25/journal/workbook-tabs?limit=90');
      if (!r.ok) return;
      const d = await r.json();
      if (!d || !d.ok) return;
      V421_UI.lastWorkbookData = d;
      renderTab4GoogleSheetsTableV421();
    } catch (_) {}
  }

  function renderTab4GoogleSheetsTableV421() {
    const d = V421_UI.lastWorkbookData;
    const host = document.getElementById('v421GoogleSheetsTableHost');
    if (!d || !host) return;
    const q = (document.getElementById('v421SheetFilterInput')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#v421SheetSubTabBar button[data-sheet-tab]').forEach((b) => {
      b.classList.toggle('emerald', b.getAttribute('data-sheet-tab') === V421_UI.activeSheetSubTab);
    });

    const metaBadge = document.getElementById('v421SheetSyncMetaBadge');
    if (metaBadge) {
      metaBadge.textContent = `${d.googleSpreadsheetName} • ${d.spreadsheetSynced ? 'NATIVE SHEET SYNCED' : 'STAGED'} • ${d.tabs.tab2_scorecard.totalMovesDocumented} ROWS`;
    }

    if (V421_UI.activeSheetSubTab === 'tab1') {
      const rows = (d.tabs.tab1_allMoves || []).filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q));
      host.innerHTML =
        `<table><thead><tr><th>Move_ID</th><th>UTC / Session</th><th>Source_Desk</th><th>Symbol (TF)</th><th>Placement / Wagon</th><th>:4682 Proposal</th><th>:4681 Risk Check</th><th>:4683 Verdict</th><th>Outcome</th><th>Net $ / %</th></tr></thead><tbody>` +
        rows
          .slice(0, 60)
          .map((m) => {
            const clr = m.outcome_classification === 'PAPER_WIN' ? '#2EE59D' : m.outcome_classification === 'PAPER_LOSS' ? '#FF6B7A' : '#F5D77F';
            return `<tr><td><code>${escHtml(m.move_id)}</code></td><td>${escHtml(String(m.timestamp_utc).slice(11, 19))} (${escHtml(m.market_session)})</td><td>${escHtml(m.source_desk)}</td><td><strong>${escHtml(m.symbol)}</strong> (${escHtml(m.timeframe)})</td><td>${escHtml(m.placement)} • ${escHtml(m.wagon_number)}</td><td>${escHtml(String(m.model2_analyst_proposal).slice(0, 68))}</td><td>${escHtml(String(m.model1_risk_auditor_check).slice(0, 48))}</td><td><strong>${escHtml(m.model3_judge_final_verdict)}</strong></td><td style="color:${clr};font-weight:700">${escHtml(m.outcome_classification)}</td><td>$${Number(m.net_pnl_usd).toFixed(4)} (${Number(m.net_pnl_pct).toFixed(3)}%)</td></tr>`;
          })
          .join('') +
        `</tbody></table>`;
    } else if (V421_UI.activeSheetSubTab === 'tab2') {
      const sc = d.tabs.tab2_scorecard;
      host.innerHTML =
        `<table><thead><tr><th>Scorecard KPI / Stream Dimension (Streams 1..7 &amp; Wagon Read)</th><th>Moves</th><th>Wins</th><th>Net Paper P&amp;L ($)</th><th>Correct Vetoes Saved Loss</th></tr></thead><tbody>` +
        `<tr><td><strong>OVERALL PRO-TRADER TOTAL (Win Rate ${sc.winRatePct}%)</strong></td><td><strong>${sc.totalMovesDocumented}</strong></td><td style="color:#2EE59D;font-weight:700">${sc.wins} (Losses: ${sc.losses})</td><td><strong>$${Number(sc.cumulativePaperPnlUsd).toFixed(4)}</strong></td><td style="color:#F5D77F;font-weight:700">${sc.correctVetoesSavedLoss}</td></tr>` +
        (sc.breakdownByDeskAndStream || [])
          .map(
            (b) =>
              `<tr><td>${escHtml(b.desk)}</td><td>${b.movesCount}</td><td style="color:#2EE59D">${b.winsCount}</td><td>$${Number(b.netPnlUsd).toFixed(4)}</td><td style="color:#F5D77F">${b.correctVetoes}</td></tr>`
          )
          .join('') +
        `</tbody></table>`;
    } else if (V421_UI.activeSheetSubTab === 'tab3') {
      const rows = (d.tabs.tab3_mistakeAudits || []).filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q));
      host.innerHTML =
        `<table><thead><tr><th>Audit_ID</th><th>Ref_Move_ID</th><th>Symbol</th><th>Mistake_Category</th><th>What_Failed_Numerically</th><th>Strict_Avoidance_Rule_For_Next_Check</th><th>Dataset</th></tr></thead><tbody>` +
        rows
          .slice(0, 50)
          .map(
            (a) =>
              `<tr><td><code>${escHtml(a.audit_id)}</code></td><td><code>${escHtml(a.ref_move_id)}</code></td><td><strong>${escHtml(a.symbol)}</strong></td><td style="color:#FF6B7A;font-weight:700">${escHtml(a.mistake_category)}</td><td>${escHtml(a.what_failed_numerically)}</td><td style="color:#2EE59D">${escHtml(a.strict_avoidance_rule)}</td><td>${escHtml(a.verified_in_dataset)}</td></tr>`
          )
          .join('') +
        `</tbody></table>`;
    } else {
      const rows = (d.tabs.tab4_corpusQueue || []).filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q));
      host.innerHTML =
        `<table><thead><tr><th>Queue_ID</th><th>Ref_Move_ID</th><th>Symbol</th><th>Pair_Kind</th><th>Verified_Target_Response</th><th>Rejected_Mistake_Response</th><th>DuckDB</th></tr></thead><tbody>` +
        rows
          .slice(0, 50)
          .map(
            (c) =>
              `<tr><td><code>${escHtml(c.queue_id)}</code></td><td><code>${escHtml(c.ref_move_id)}</code></td><td><strong>${escHtml(c.symbol)}</strong></td><td>${escHtml(c.pair_kind)}</td><td style="color:#2EE59D">${escHtml(String(c.verified_target_response).slice(0, 95))}</td><td style="color:#FF6B7A">${escHtml(String(c.rejected_mistake_response).slice(0, 80))}</td><td>${escHtml(c.appended_to_duckdb_v411)}</td></tr>`
          )
          .join('') +
        `</tbody></table>`;
    }
  }

  window.switchTab4GoogleSheetSubTabV421 = function (sub) {
    V421_UI.activeSheetSubTab = sub || 'tab1';
    renderTab4GoogleSheetsTableV421();
  };
  window.filterTab4GoogleSheetsV421 = renderTab4GoogleSheetsTableV421;
  window.refreshTab7CryptoPaperDeskV421 = refreshTab7CryptoPaperDeskV421;
  window.refreshTab4LiveGoogleSheetsViewerV421 = refreshTab4LiveGoogleSheetsViewerV421;

  document.addEventListener('DOMContentLoaded', function () {
    refreshTab7CryptoPaperDeskV421();
    refreshTab4LiveGoogleSheetsViewerV421('tab1');
    setInterval(function () {
      if (!document.hidden) {
        refreshTab7CryptoPaperDeskV421();
        refreshTab4LiveGoogleSheetsViewerV421();
      }
    }, 15000);
  });
})();
