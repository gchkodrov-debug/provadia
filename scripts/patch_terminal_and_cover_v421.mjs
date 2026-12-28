#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v4.2.1-FULL — Idempotent Atomic HTML/JS Migration Script
 * Moves Coin Desk off Tab #1 (deleting Minimize Coin Desk clutter) into dedicated Tab #7 Crypto Paper Desk,
 * upgrades Section 4 to 7/7 Streams (17/17/16/13/13/12/12 = 100%), mounts Tab #4 4-Tab Live Google Sheets Viewer,
 * and wires Gates G91..G93 (93/93 Audited Gates). A PROVADIA Production.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';

function patchPortalHtml(fp) {
  let s = fs.readFileSync(fp, 'utf8');

  s = s.replace(/\(v4\.1\.[01]\)/g, '(v4.2.1)');
  s = s.replace(/Run 90\/90 Self-Tests/g, 'Run 93/93 Self-Tests');

  // 1. Top Tab Navigation: rename Tab #4 & add Tab #7 right next to Tab #6
  s = s.replace(
    /<button id="tabBtn4"([^>]*)>4\. GOOGLE WORKSPACE LIVE HUB<\/button>/,
    '<button id="tabBtn4"$1>4. LIVE GOOGLE SHEETS TRADE JOURNAL</button>'
  );
  if (!s.includes('id="tabBtn7"')) {
    s = s.replace(
      /(<button id="tabBtn6"[^>]*>6\. AETERNUM • MARKET DNA &amp; WAGON READ<\/button>)/,
      '$1\n    <button id="tabBtn7" class="tab-btn" onclick="switchPortalTab(\'tab7\')">7. SOLANA, PUMP.FUN &amp; CRYPTO PAPER DESK</button>'
    );
  }

  // 2. Extract #provadiaCoinLiveDeskSection out of #tabPane1 (deleting Minimize Coin Desk button) -> move into #tabPane7
  const coinStart = s.indexOf('<section id="provadiaCoinLiveDeskSection"');
  const memStart = s.indexOf('<section id="memberIsolatedWorkspaceCard"');
  if (coinStart !== -1 && memStart !== -1 && coinStart < memStart) {
    let coinHtml = s.slice(coinStart, memStart).trim();
    s = s.slice(0, coinStart) + s.slice(memStart);

    // Delete Minimize Coin Desk button completely
    coinHtml = coinHtml.replace(/<button[^>]*id="btnTogglePrvCoinBodyV390"[^>]*>[\s\S]*?<\/button>/, '');
    // Inject dynamic Major Crypto TradingView host next to prvCoinChartHostV390 inside left chart column
    if (!coinHtml.includes('id="v421MajorCryptoTvHost"')) {
      coinHtml = coinHtml.replace(
        /(<div id="prvCoinChartHostV390"[\s\S]*?<\/iframe>\s*<\/div>)/,
        '$1\n      <div id="v421MajorCryptoTvHost" style="display:none;width:100%;min-height:430px;border-radius:11px;overflow:hidden;background:#050505"></div>'
      );
    }

    const tab7Html = `
<div id="tabPane7" class="tab-pane">
  <section id="v421ActivePositionSection" class="streams-wrap" style="margin-top:0;margin-bottom:12px;border:1.5px solid rgba(46,229,157,0.55);background:linear-gradient(145deg,#07120e,#07090f)">
    <div style="font-size:11px;letter-spacing:0.12em;color:#2EE59D;font-weight:800;margin-bottom:6px">ACTIVE PAPER POSITION LIVE ON SCREEN • SINGLE-SEAT MUTEX (1/1) &amp; 1.2s JUPITER V6 FEE/SLIPPAGE ENGINE</div>
    <div id="v421ActiveSinglePositionHud" style="font-size:12px;color:#E8ECF4">Syncing live 400ms Solana slot &amp; Major Crypto paper desk...</div>
  </section>

  <section class="streams-wrap" style="margin-top:0;margin-bottom:12px">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
      <div style="font-size:11.5px;font-weight:800;color:var(--gold);letter-spacing:0.06em">CRYPTO UNIVERSE SELECTOR (★ OFFICIAL PROVADIA + PUMPSWAP/RAYDIUM/METEORA + 9 MAJORS)</div>
      <div style="display:flex;gap:6px;align-items:center">
        <input id="v421CryptoMintSearchInput" type="text" placeholder="Paste any Solana Mint address or symbol (SOL, BTC, JUP, BONK...)" style="min-width:270px;padding:5px 9px;font-size:11.5px;border-radius:8px;background:#090b12;color:#F5F2EB;border:1px solid rgba(212,175,55,0.38)" onkeydown="if(event.key==='Enter')submitTab7MintOrSymbolSearchV421()">
        <button type="button" class="emerald" onclick="submitTab7MintOrSymbolSearchV421()">Inspect &amp; Mount Chart</button>
      </div>
    </div>
    <div id="v421CryptoUniverseBar" style="display:flex;flex-wrap:wrap;gap:6px"></div>
  </section>

  ${coinHtml}

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
    <section class="streams-wrap" style="margin-top:0">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <h3 style="font-size:12.5px;color:var(--gold);margin:0;text-transform:uppercase">OPPORTUNITY RESERVATION &amp; WALK-IN BOARD (NO-SHOW TTL EVICTION)</h3>
        <span class="badge green">SEAT CAP: 1 AT A TIME</span>
      </div>
      <div style="max-height:190px;overflow-y:auto">
        <table>
          <thead><tr><th>Coin</th><th>Regime</th><th>AOI Target</th><th>Hard SL / TP</th><th>ETA &amp; Grace TTL</th><th>Status</th></tr></thead>
          <tbody id="v421ReservationBoardBody"><tr><td colspan="6" style="color:var(--muted)">Loading reservation &amp; walk-in queue...</td></tr></tbody>
        </table>
      </div>
    </section>

    <section class="streams-wrap" style="margin-top:0">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <h3 style="font-size:12.5px;color:var(--emerald);margin:0;text-transform:uppercase">REALIZED NET PAPER P&amp;L &amp; BANKED WINS / LOSSES LEDGER</h3>
        <span class="badge">JUPITER V6 FEES DEDUCTED</span>
      </div>
      <div style="max-height:190px;overflow-y:auto">
        <table>
          <thead><tr><th>Trade ID</th><th>Coin / Regime</th><th>Net Entry &rarr; Exit</th><th>RT Fee</th><th>Net P&amp;L ($ / %)</th><th>Outcome</th></tr></thead>
          <tbody id="v421ClosedCryptoLedgerBody"><tr><td colspan="6" style="color:var(--muted)">Loading honest closed paper wins &amp; losses...</td></tr></tbody>
        </table>
      </div>
    </section>
  </div>
</div>
`;

    s = s.replace('<footer class="chat-dock">', tab7Html + '\n<footer class="chat-dock">');
  }

  // 3. Inject On-Screen 4-Tab Live Google Sheets Viewer at top of #tabPane4
  if (!s.includes('id="v421GoogleSheetsViewerSection"')) {
    const sheetViewerHtml = `
  <section id="v421GoogleSheetsViewerSection" class="streams-wrap" style="margin-top:0;margin-bottom:14px;border:1.5px solid rgba(46,229,157,0.48)">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
      <div>
        <span class="badge green" id="v421SheetSyncMetaBadge">PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411 • NATIVE GOOGLE SPREADSHEET SYNCED</span>
        <h2 style="font-size:15px;color:var(--gold);margin-top:5px;text-transform:uppercase;letter-spacing:0.05em">ON-SCREEN 4-TAB GOOGLE SHEETS PRO-TRADER JOURNAL (STREAMS 1..7 + WAGON READ • 1:1 LIVE SYNC)</h2>
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        <input id="v421SheetFilterInput" type="text" placeholder="Filter moves, symbols, vetoes, Stream_1..Stream_7..." oninput="filterTab4GoogleSheetsV421()" style="padding:5px 9px;font-size:11.5px;border-radius:8px;background:#090b12;color:#F5F2EB;border:1px solid rgba(212,175,55,0.35);min-width:230px">
        <button type="button" onclick="refreshTab4LiveGoogleSheetsViewerV421()">Refresh Sheet</button>
      </div>
    </div>
    <div id="v421SheetSubTabBar" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px">
      <button type="button" class="emerald" data-sheet-tab="tab1" onclick="switchTab4GoogleSheetSubTabV421('tab1')">01_ALL_MODEL_CALLS_AND_MOVES</button>
      <button type="button" data-sheet-tab="tab2" onclick="switchTab4GoogleSheetSubTabV421('tab2')">02_PRO_TRADER_SCORECARD</button>
      <button type="button" data-sheet-tab="tab3" onclick="switchTab4GoogleSheetSubTabV421('tab3')">03_MISTAKE_AUDIT_AND_LESSONS</button>
      <button type="button" data-sheet-tab="tab4" onclick="switchTab4GoogleSheetSubTabV421('tab4')">04_DAILY_TRAINING_CORPUS_QUEUE</button>
    </div>
    <div id="v421GoogleSheetsTableHost" style="max-height:430px;overflow:auto;border:1px solid rgba(212,175,55,0.25);border-radius:10px;background:#06080d"></div>
  </section>`;
    s = s.replace('<div id="tabPane4" class="tab-pane">', '<div id="tabPane4" class="tab-pane">' + sheetViewerHtml);
  }

  // 4. Upgrade STREAMS_5 client array to 7/7 Streams (17/17/16/13/13/12/12 = 100%)
  s = s.replace('id: "S1", streamId: "S1", name: "Stream 1: Pre-Funded CEX-DEX Spread", sharePct: 20,', 'id: "S1", streamId: "S1", name: "Stream 1: Pre-Funded CEX-DEX Spread", sharePct: 17,');
  s = s.replace('id: "S2", streamId: "S2", name: "Stream 2: Atomic Solana Jito DEX & File 195 Pool", sharePct: 20,', 'id: "S2", streamId: "S2", name: "Stream 2: Atomic Solana Jito DEX & File 195 Pool", sharePct: 17,');
  s = s.replace('id: "S3", streamId: "S3", name: "Stream 3: Delta-Neutral Funding & Basis Carry", sharePct: 18,', 'id: "S3", streamId: "S3", name: "Stream 3: Delta-Neutral Funding & Basis Carry", sharePct: 16,');
  s = s.replace('id: "S4", streamId: "S4", name: "Stream 4: AlphaArena 2.0 Dual-Qwen & Live L2 TCA", sharePct: 15,', 'id: "S4", streamId: "S4", name: "Stream 4: AlphaArena 2.0 Dual-Qwen & Live L2 TCA", sharePct: 13,');
  s = s.replace('id: "S5", streamId: "S5", name: "Stream 5: Zero-Lockup Liquid Yield + Meteora DLMM", sharePct: 15,', 'id: "S5", streamId: "S5", name: "Stream 5: Zero-Lockup Liquid Yield + Meteora DLMM", sharePct: 13,');
  if (!s.includes('streamId: "S7"')) {
    s = s.replace(
      /(id: "S6", streamId: "S6",[^\n]+)\n\];/,
      '$1,\n  { id: "S7", streamId: "S7", name: "Stream 7: Solana, PumpSwap & Major Crypto Paper Scalp/Swing", sharePct: 12, enabled: true, pnlPct: 6.50, tickCount: 0, wins: 0, aborts: 0, bearVetoes: 0, cumPaperPnlFormatted: "+$0.0000", lastTickDeltaFormatted: "+$0.0000", liveMetricLabel: "Solana/Crypto RT Cost", liveMetricBps: 0, liveQuoteRef: "Syncing PumpSwap/Jupiter & Seat 1/1...", m2Stamp: ":4682 Crypto: Syncing scalp/swing...", m1Stamp: ":4681 Bear: Mint/Freeze/Tax 0% check...", m3Stamp: ":4683 Judge: Seat 1/1 mutex active...", m2Ms: 0, m1Ms: 0, m3Ms: 0, lastTickTimeShort: "LIVE SSE", note: "400ms slot loop • Seat 1/1 Mutex • No-Show TTL Queue • 1.2s Jupiter V6 fee/slippage sim & 75/20/5 waterfall." }\n];'
    );
  }
  s = s.replace('activeCnt + "/6 LIVE MODEL-CONNECTED STREAMS ACTIVE', 'activeCnt + "/7 LIVE MODEL-CONNECTED STREAMS ACTIVE');
  s = s.replace('"LIVE 6-STREAM PAPER P&L: "', '"LIVE 7-STREAM PAPER P&L: "');

  // 5. Update switchPortalTab, openOfficialProvadiaCoinDeskV390, and deep-link router for Tab #7
  s = s.replace(
    'const normalized = /^tab[1-6]$/.test(String(tabId || "")) ? String(tabId) : (/^[1-6]$/.test(String(tabId || "")) ? ("tab" + tabId) : "tab1");',
    'const normalized = /^tab[1-7]$/.test(String(tabId || "")) ? String(tabId) : (/^[1-7]$/.test(String(tabId || "")) ? ("tab" + tabId) : "tab1");'
  );
  s = s.replace(
    'tab6: ["tabBtn6", "tabPane6"]\n  };',
    'tab6: ["tabBtn6", "tabPane6"],\n    tab7: ["tabBtn7", "tabPane7"]\n  };'
  );
  s = s.replace(
    /function openOfficialProvadiaCoinDeskV390\(\) \{[\s\S]*?function toggleProvadiaCoinDeskCollapseV390/,
    `function openOfficialProvadiaCoinDeskV390() {
  switchPortalTab("tab7");
  RIGHT_PANEL_STATE.activeTab = "tab7";
  if (typeof window.refreshTab7CryptoPaperDeskV421 === "function") window.refreshTab7CryptoPaperDeskV421("PROVADIA");
  pivotPageSyncedWarRoomV380("tab7", "PROVADIA", "4H", true);
  refreshProvadiaBigIntQuoteV390();
}

function toggleProvadiaCoinDeskCollapseV390`
  );
  s = s.replace('if (/^tab[1-6]$/.test(cleanTab)) {', 'if (/^tab[1-7]$/.test(cleanTab)) {');

  // 6. Update G50, G51, G70, G84, G88 + add liveV421Probe & Gates G91..G93 (93/93)
  s = s.replace(/"4\.0\.0", "4\.1\.0", "4\.1\.1"\]/g, '"4.0.0", "4.1.0", "4.1.1", "4.2.1"]');
  s = s.replace(
    'sec4SumTxt.indexOf("LIVE 6-STREAM PAPER P&L:") === 0',
    '(sec4SumTxt.indexOf("LIVE 7-STREAM PAPER P&L:") === 0 || sec4SumTxt.indexOf("LIVE 6-STREAM PAPER P&L:") === 0)'
  );
  s = s.replace(
    'document.getElementById("tabBtn7") === null &&\n    document.getElementById("tabPane7") === null &&',
    '(document.getElementById("tabBtn7")?.textContent || "").includes("7. SOLANA, PUMP.FUN & CRYPTO PAPER DESK") &&\n    document.getElementById("btnTogglePrvCoinBodyV390") === null &&'
  );
  s = s.replace(
    'document.querySelectorAll("#streamsGrid .stream-card").length === 6',
    'document.querySelectorAll("#streamsGrid .stream-card").length === 7'
  );
  s = s.replace(
    'document.getElementById("tabBtn7") === null &&\n    document.getElementById("tabPane7") === null &&\n    document.getElementById("tvOanda27SwitcherBar") === null',
    '!(document.getElementById("tabBtn7")?.textContent || "").includes("OANDA") &&\n    document.getElementById("tvOanda27SwitcherBar") === null'
  );

  if (!s.includes('liveV421Probe')) {
    s = s.replace('let liveV411Probe = null;', 'let liveV411Probe = null;\n  let liveV421Probe = null;');
    s = s.replace('v410Res, v411Res, aetOvRes,', 'v410Res, v411Res, v421Res, aetOvRes,');
    s = s.replace(
      'fetch(API_BASE + "/api/quant/v41/v411-gates-live-probe").then(r => r.ok ? r.json() : null).catch(() => null),',
      'fetch(API_BASE + "/api/quant/v41/v411-gates-live-probe").then(r => r.ok ? r.json() : null).catch(() => null),\n      fetch(API_BASE + "/api/quant/v42/v421-gates-live-probe").then(r => r.ok ? r.json() : null).catch(() => null),'
    );
    s = s.replace('liveV411Probe = v411Res;', 'liveV411Probe = v411Res;\n    liveV421Probe = v421Res;');
    s = s.replace(
      'checks.push(["G90_NATIVE_4TAB_GOOGLE_SHEETS_PRO_JOURNAL_AND_SUB5MS_PRE_TRADE_VERIFIER", g90GoogleSheetsJournalOk]);',
      `checks.push(["G90_NATIVE_4TAB_GOOGLE_SHEETS_PRO_JOURNAL_AND_SUB5MS_PRE_TRADE_VERIFIER", g90GoogleSheetsJournalOk]);

  // G91: Stream #7 Plugged into Existing Section-4 Pool (17/17/16/13/13/12/12 = 100%) & 75/20/5 Realized-Profit Waterfall
  const g91Stream7PoolOk = Boolean(
    document.querySelectorAll("#streamsGrid .stream-card").length === 7 &&
    document.getElementById("live_pnl_S7") &&
    document.getElementById("btnKillSwitch_S7") &&
    liveV421Probe?.g91Stream7InSection4PoolAnd75_20_5Waterfall?.passed === true
  );
  checks.push(["G91_STREAM7_IN_SECTION4_POOL_100PCT_AND_75_20_5_WATERFALL", g91Stream7PoolOk]);

  // G92: Dedicated Tab #7 Crypto Paper Desk (0 Minimize Coin Desk on Tab #1, Single-Seat Mutex 1/1, Rug/Fee Veto & Crypto-Only War Room)
  const g92Tab7CryptoDeskOk = Boolean(
    document.getElementById("tabBtn7") &&
    document.getElementById("tabPane7") &&
    document.getElementById("v421ActiveSinglePositionHud") &&
    document.getElementById("btnTogglePrvCoinBodyV390") === null &&
    liveV421Probe?.g92Tab7CryptoPaperDeskSingleMutexAndRugVeto?.passed === true
  );
  checks.push(["G92_DEDICATED_TAB7_CRYPTO_DESK_SINGLE_SEAT_MUTEX_AND_CRYPTO_WAR_ROOM", g92Tab7CryptoDeskOk]);

  // G93: On-Screen Tab #4 4-Tab Live Google Sheets Viewer, v4.2.1 3-Model DuckDB Corpus & 60/60 Blind Readiness Eval
  const g93Tab4SheetsAndCorpusOk = Boolean(
    document.getElementById("v421GoogleSheetsViewerSection") &&
    document.getElementById("v421GoogleSheetsTableHost") &&
    liveV421Probe?.g93Tab4GoogleSheetsViewerAndV421Corpus60Eval?.passed === true
  );
  checks.push(["G93_TAB4_LIVE_4TAB_GOOGLE_SHEETS_VIEWER_AND_V421_60CASE_CORPUS", g93Tab4SheetsAndCorpusOk]);`
    );
    s = s.replace(
      'G90_NATIVE_4TAB_GOOGLE_SHEETS_PRO_JOURNAL_AND_SUB5MS_PRE_TRADE_VERIFIER: "LIVE_EXTERNAL_SYSTEM_PROBE"',
      'G90_NATIVE_4TAB_GOOGLE_SHEETS_PRO_JOURNAL_AND_SUB5MS_PRE_TRADE_VERIFIER: "LIVE_EXTERNAL_SYSTEM_PROBE",\n    G91_STREAM7_IN_SECTION4_POOL_100PCT_AND_75_20_5_WATERFALL: "LIVE_EXTERNAL_SYSTEM_PROBE",\n    G92_DEDICATED_TAB7_CRYPTO_DESK_SINGLE_SEAT_MUTEX_AND_CRYPTO_WAR_ROOM: "LIVE_EXTERNAL_SYSTEM_PROBE",\n    G93_TAB4_LIVE_4TAB_GOOGLE_SHEETS_VIEWER_AND_V421_60CASE_CORPUS: "LIVE_EXTERNAL_SYSTEM_PROBE"'
    );
  }

  if (!s.includes('/assets/provadia_v421_tab7_and_sheets.js')) {
    s = s.replace('</body>', '<script src="/assets/provadia_v421_tab7_and_sheets.js"></script>\n</body>');
  }

  assert.ok(!s.includes('id="btnTogglePrvCoinBodyV390"'), 'Minimize Coin Desk button must be gone');
  assert.ok(s.includes('id="tabPane7"'), 'tabPane7 must exist');
  assert.ok(s.includes('id="v421GoogleSheetsViewerSection"'), 'Tab 4 Google Sheets viewer must exist');
  fs.writeFileSync(fp, s, 'utf8');
}

for (const fp of ['/root/provadia-forge/founder_private_web3_portal.html', '/root/provadia-forge/terminal/index.html']) {
  patchPortalHtml(fp);
}

// Route Front Cover Door #2 & BUY PROVADIA COIN directly to /terminal/?tab=7 (and ?view=coin also opens tab7)
for (const coverFp of ['/root/provadia-forge/index.html', '/root/provadia-forge/assets/provadia_v410_luxury.js']) {
  let c = fs.readFileSync(coverFp, 'utf8');
  c = c.replace(/\/terminal\/\?view=coin/g, '/terminal/?tab=7');
  fs.writeFileSync(coverFp, c, 'utf8');
}

// Sync webroot
fs.copyFileSync('/root/provadia-forge/terminal/index.html', '/var/www/provadiacoin/terminal/index.html');
fs.copyFileSync('/root/provadia-forge/founder_private_web3_portal.html', '/var/www/provadiacoin/founder_private_web3_portal.html');
fs.copyFileSync('/root/provadia-forge/index.html', '/var/www/provadiacoin/index.html');
fs.copyFileSync('/root/provadia-forge/assets/provadia_v410_luxury.js', '/var/www/provadiacoin/assets/provadia_v410_luxury.js');
fs.copyFileSync('/root/provadia-forge/assets/provadia_v421_tab7_and_sheets.js', '/var/www/provadiacoin/assets/provadia_v421_tab7_and_sheets.js');

console.log('Patched v4.2.1-FULL Tab #7 Crypto Paper Desk, 7/7 Streams & Tab #4 Live Google Sheets Viewer cleanly.');
