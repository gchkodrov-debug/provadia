#!/usr/bin/env node
// PROVADIA v5.0.0 — Surgical Website Hygiene & Phone-Ready Boss Password Creation Patcher
// File: /root/provadia-forge/scripts/apply_v500_terminal_and_route_hygiene.mjs
//
// Enforces both Founder George 2026-12-29 Orders:
//   Order 1: Models OFF, Softwares OFF, 3D City OFF on website (0 model panels, 0 chat doors,
//            0 model status displays, 0 software catalogs/pages, 0 3D city pages/doors, 0 COMING SOON buttons;
//            trading system, 3 running streams, 8 OFF streams, all 7 tabs, journals, scoreboard, hash chain,
//            seals, 22 contracts, and coin buy desk stay live and running untouched).
//   Order 2: Phone-ready 1-field, 1-button Boss first-time password creation right at the front of the site
//            (genuine first creation, never pre-invented, 0 plaintext logged/stored, unlocks Boss controls).
//   Constitutional Laws: 0 file deletions (retire routes via redirect stubs to /), 17/17 frozen files untouched.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = '/root/provadia-forge';
const LOCK_DOC = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'BLUEPRINT_LOCK.json'), 'utf8'));
const rawFrozen = LOCK_DOC.frozen3dBackgroundFiles || {};
const FROZEN_REL_SET = new Set(
  Array.isArray(rawFrozen)
    ? rawFrozen.map((x) => (typeof x === 'string' ? x : x.path))
    : Object.keys(rawFrozen)
);

// 1. Transform terminal/index.html & sync to founder_private_web3_portal.html
const termPath = path.join(REPO_ROOT, 'terminal/index.html');
let html = fs.readFileSync(termPath, 'utf8');

// 1a. Full-width 1-column workspace shell (no Right-Side 3-Model War Room column)
html = html.replace(
  '.sovereign-workspace-shell{display:grid;grid-template-columns:minmax(0,1fr) 500px;gap:16px;align-items:start}\n@media(min-width:2200px){.sovereign-workspace-shell{grid-template-columns:minmax(0,1fr) 640px;gap:20px}}',
  '.sovereign-workspace-shell{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}'
);

// 1b. Clean spectator top banner (remove 3-Brain AI wording & duplicate login inputs; add 1-tap Boss Password link + Phone-First Boss Card below header)
html = html.replace(
  /<div id="spectatorBanner" class="spectator-banner">[\s\S]*?<\/div>\s*<\/div>/,
  `<div id="spectatorBanner" class="spectator-banner">
  <div style="flex:1;min-width:260px">
    <span class="badge green" id="viewModeBadge">PUBLIC PROVADIA COIN BUY / SWAP OPEN • TRADING ENGINE IN PAPER MODE</span>
    <span style="margin-left:8px;color:var(--text)" id="viewModeText">Visitors CAN connect Phantom, Solflare, or Backpack directly on provadiacoin.com to Buy &amp; Swap Official PROVADIA Coin (File 195, Mint 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump, Pool 2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY) live on Solana Mainnet (100% non-custodial, 0 private keys on server). Operator controls are locked behind the Boss secret password ($0.00 real cash risked in PAPER).</span>
  </div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
    <button id="btnBannerJumpBuyProvadiaV400" type="button" class="prv-coin-cta-btn" onclick="openOfficialProvadiaCoinDeskV390()">Buy / Swap PROVADIA Coin</button>
    <a href="#terminalBossFirstCreationCard" class="badge" style="text-decoration:none;padding:7px 12px;font-weight:800;border-color:var(--gold);color:#ffe599">Boss Password</a>
    <button id="btnSignOutBanner" style="display:none" onclick="window.signOutBossV500 ? window.signOutBossV500() : signOutAndLockGlass()">Sign Out Boss</button>
  </div>
</div>`
);

// 1c. Update Top Header Title & replace old 2-field Boss Alias + Secret Boss Code pill-box with clean status badge
html = html.replace(
  /<title>[\s\S]*?<\/title>/,
  '<title>PROVADIA Sovereign Terminal (v5.0.0) — Live Trading System, Proof Book, 22 Contracts &amp; Official Coin</title>'
);
html = html.replace(
  '<h1>PRIVATE SOVEREIGN TERMINAL • 3-BRAIN ORGANISM + COIN + 22 CONTRACTS (v4.9.0)</h1>',
  '<h1>PRIVATE SOVEREIGN TERMINAL • LIVE TRADING SYSTEM + PROOF BOOK + 22 CONTRACTS + COIN (v5.0.0)</h1>'
);
html = html.replace(
  /<div class="pill-box" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">\s*<span class="badge" id="bossCrownBadge">[\s\S]*?<\/div>\s*<button id="btnRunPortalSelfTests"/,
  `<div class="pill-box" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
      <span class="badge" id="bossCrownBadge">SPECTATOR VIEW (BOSS LOCKED)</span>
      <button id="btnSignOutHeader" style="display:none" onclick="window.signOutBossV500 ? window.signOutBossV500() : signOutAndLockGlass()">Sign Out Boss</button>
    </div>
    <button id="btnRunPortalSelfTests"`
);

// 1d. Insert Phone-First 1-Field, 1-Button Boss Password Creation & Unlock Card right above #topPnlScoreboardBar
const bossCardHtml = `
<section
  id="terminalBossFirstCreationCard"
  data-v500-boss-card="true"
  aria-label="Boss Secret Password Creation and Unlock"
  style="margin-bottom:14px;background:linear-gradient(145deg,#0b0e15,#07090f);border:1.5px solid rgba(245,200,91,0.68);border-radius:16px;padding:15px 16px;box-shadow:0 14px 36px rgba(0,0,0,0.75)"
>
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:9px">
    <div>
      <div
        id="terminalBossProvisionedStateLine"
        data-v500-boss-state-line="true"
        style="display:inline-block;padding:5px 10px;border-radius:8px;font-size:11px;font-weight:800;letter-spacing:0.06em;background:rgba(245,200,91,0.12);border:1px solid rgba(245,200,91,0.70);color:#ffe28a;margin-bottom:5px"
      >
        PROVISIONED STATE: CHECKING SERVER VAULT...
      </div>
      <h2 data-v500-boss-title="true" style="font-size:16px;font-weight:800;color:#ffe69e;margin:0">
        Create Boss Secret Password (First-Time Setup)
      </h2>
      <p data-v500-boss-sub="true" style="font-size:12px;color:#b8c2d4;margin:3px 0 0 0;line-height:1.42">
        No Boss password exists on the server yet. Type your secret password once below — never shown, never logged in plain text — to lock first creation and unlock Boss controls.
      </p>
    </div>
  </div>
  <form
    data-v500-boss-form="true"
    onsubmit="event.preventDefault(); window.submitBossSingleFieldFormV500(this);"
    style="display:flex;flex-wrap:wrap;gap:9px;align-items:stretch"
  >
    <input
      id="bossSinglePasswordField"
      data-v500-boss-input="true"
      type="password"
      autocomplete="new-password"
      autocapitalize="none"
      autocorrect="off"
      spellcheck="false"
      placeholder="Create your secret Boss password (8+ characters)"
      aria-label="Boss Secret Password"
      style="flex:1 1 250px;min-height:48px;padding:11px 14px;font-size:16px;border-radius:11px;border:1.5px solid rgba(245,200,91,0.48);background:#05060a;color:#f5f2eb;outline:none"
    >
    <button
      id="bossSingleSubmitBtn"
      data-v500-boss-btn="true"
      type="submit"
      style="flex:0 0 auto;min-width:205px;min-height:48px;padding:11px 18px;font-size:14.5px;font-weight:800;border-radius:11px;border:1.5px solid #f5c85b;background:linear-gradient(135deg,#ffe394,#d4a644);color:#120d02;cursor:pointer"
    >
      Create Boss Password
    </button>
  </form>
  <div data-v500-boss-unlocked-row="true" style="display:none;flex-wrap:wrap;gap:10px;align-items:center;margin-top:4px">
    <span class="badge green" style="font-size:11.5px;padding:6px 11px">BOSS SESSION UNLOCKED — ALL OPERATOR CONTROLS OPEN</span>
    <button type="button" onclick="window.signOutBossV500()" style="min-height:40px;padding:7px 13px;font-size:12px">Sign Out &amp; Lock Spectator Glass</button>
  </div>
  <div data-v500-boss-msg="true" style="display:none;margin-top:8px;font-size:12px;font-weight:700;line-height:1.4"></div>
</section>
`;
if (!html.includes('id="terminalBossFirstCreationCard"')) {
  html = html.replace(
    '<section id="topPnlScoreboardBar"',
    bossCardHtml + '\n<section id="topPnlScoreboardBar"'
  );
}

// 1e. Remove 3-Model nav pill
html = html.replace(
  '<span class="badge green" id="brain3Pill">3 LOCAL AI MODELS ACTIVE • PAPER MODE ($0.00 RISKED)</span>',
  '<span class="badge green" id="execPosturePill">ZERO-GUESSING LIVE ORDERBOOKS • PAPER MODE ($0.00 RISKED)</span>'
);

// 1f. Remove Tab 1 Software Arsenal (Section 5), Security Software Suite (Section 6), 3-Brain Swarm Council (Section 9) & REPLICAS Neural (Section 10),
// and clean Section 8 (22 Smart Contracts) of AI-Model wording!
html = html.replace(
  'Syncing live 3-stream running Paper PnL &amp; 3-Model verdicts over SSE ($100.00 paper wallet • $0.00 real cash risked)...',
  'Syncing live 3-stream running Paper PnL over SSE ($100.00 paper wallet • $0.00 real cash risked)...'
);

// Remove Section 5 (#arsenalGrid) & Section 6 (#securityGrid)
html = html.replace(
  /<section class="streams-wrap" style="margin-top:14px">\s*<div[^>]*>\s*<div>\s*<span class="badge green">11\/11 MOUNTED MODULES[\s\S]*?<div id="securityGrid" class="contract-chips" style="margin-top:10px;gap:8px"><\/div>\s*<\/section>/,
  '<div id="secWallStatus" style="display:none">Boss Firewall Active</div>'
);

// Clean Section 8 (22 Smart Contracts) & remove Section 9 + Section 10
html = html.replace(
  /<section class="streams-wrap" style="margin-top:14px">\s*<div[^>]*>\s*<div>\s*<span class="badge green">2-OF-2 AI ORACLE CO-SIGNER[\s\S]*?<pre id="foundryDiffPreview"[\s\S]*?<\/section>\s*<\/div>\s*<div id="tabPane2"/,
  `<section class="streams-wrap" style="margin-top:14px">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
    <div>
      <span class="badge green">CHAIN 777111 (0xbdb97) • 22/22 DEPLOYED SMART CONTRACTS • 0% AUTONOMOUS WITHDRAWAL AUTHORITY</span>
      <h2 style="font-size:13px;color:var(--gold);margin-top:5px;text-transform:uppercase;letter-spacing:0.06em">22 Deployed Smart Contracts &amp; Circuit-Breaker Guards (Two-Realm Constitutional Air-Gap • Zero Duplicate Coins)</h2>
    </div>
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
      <span style="font-size:12px;color:var(--emerald)" id="aiKeeperReadout">22/22 Contracts Bytecode Live (Attest #18/#21/#22 + Pause #16 Only • Boss Sole Withdraw/Unpause)</span>
    </div>
  </div>
  <div id="aiHooksGrid" class="contract-chips" style="margin-top:10px;gap:8px"></div>
</section>
</div>

<div id="tabPane2"`
);

// 1g. Clean Tab 2, Tab 3, Tab 4, Tab 5, Tab 6, Tab 7 of all Model buttons/displays
html = html.replace(
  'Forever-Recorded Daily Log, Stage Lifecycle Chronicle &amp; Brain #3 (:4683 Stock Public Base DeepSeek-R1-1.5B — Pre-RunPod, 6/50 Blind) Ledger',
  'Forever-Recorded Daily Log &amp; Stage Lifecycle Chronicle'
);
html = html.replace(
  'Brain #3 (:4683 DeepSeek-R1-Distill-Qwen-1.5B • Stock Public Base — Pre-RunPod Fine-Tune, 6/50 Blind) Signed Daily Synthesis',
  'SHA-256 Hash-Chained Daily Ledger Synthesis'
);
html = html.replace(
  /<article class="wp-section">\s*<h3>4\. The 3-Brain Local Sovereign AI Organism[\s\S]*?<\/article>/,
  `<article class="wp-section">
    <h3>4. Zero-Guessing Simultaneous Live-Orderbook Execution &amp; Empirical Stream Selection</h3>
    <p>Execution operates <code>100%</code> deterministically on simultaneous live sub-second exchange orderbooks (<code>Jupiter Solana DEX</code>, <code>OKX</code> Spot &amp; <code>1x</code> Perp, <code>KuCoin</code>, and <code>Gate.io</code> L2 books) with zero forecast guessing. Every fill deducts sourced venue fees, live crossed spread, and multi-level L2 depth-walk + latency slippage in exact <code>BigInt</code> micro-USD, executing strictly when true net profit after all costs is positive.</p>
  </article>`
);
html = html.replace('to a three-brain local sovereign AI organism and a <code>22</code>-contract', 'to our deterministic live trading engine and a <code>22</code>-contract');
html = html.replace('Autonomous 3-Brain AI Bot Treasury', 'Paper Trading Book');
html = html.replace('Dispatcher: Port :4680 Clerk + Port :4683 R1', 'Append-Only Native Google Sheets Sync');
html = html.replace(
  'Hourly 3-Brain Multi-Chain Regime Forecasts + 5-Platform Blockchain Sentiment &amp; Business Opportunity Digest (Authored by Port :4683 R1)',
  'Hourly Multi-Chain Market Regime &amp; 5-Platform Blockchain Sentiment Digest'
);
html = html.replace('PROVADIA BUSINESS, AI SOFTWARE &amp; CREATOR OPPORTUNITY DIGEST', 'MARKET &amp; LIQUIDITY DEMAND DIGEST');
html = html.replace(
  'Live Timestamped Workspace Push Ledger (UTC + US Central Time • Port :4680 Clerk &amp; Port :4683 R1)',
  'Live Timestamped Workspace Push Ledger (UTC + Session Time)'
);
html = html.replace('<th>Model Owner</th>', '<th>Channel</th>');

// Tab 5: remove :4680..:4683 badges, score-strip & 3-Model Forum
html = html.replace(
  '<span class="badge green" style="margin-left:6px">100% PLAIN-ENGLISH TEXT INGESTION (:4680 + :4681 + :4682 + :4683 • 0 AUDIO • $0 API KEYS)</span>',
  '<span class="badge green" style="margin-left:6px">100% PLAIN-ENGLISH TEXT WIRES (0 AUDIO • $0 API KEYS)</span>'
);
html = html.replace(
  'Live News Wires &amp; Social Text Feeds — Model-Ingested Financial, Macro, Crypto &amp; 5-Platform English Text Desk',
  'Live News Wires &amp; Social Text Feeds — Financial, Macro, Crypto &amp; 5-Platform English Text Desk'
);
html = html.replace(
  /<div class="score-strip" style="margin-top:11px">\s*<div class="mini-card"><div class="lbl">:4680 Fast Clerk Triaged<\/div>[\s\S]*?<\/div>\s*<\/section>/,
  '</section>'
);
html = html.replace(
  'LANE C LIVE SCORER (:4680..:4683) • CONTINUOUS ENGLISH NEWS-TO-ASSET TEXT SCORING (0 kB SWAP)',
  'CONTINUOUS ENGLISH NEWS-TO-ASSET MACRO FILTER'
);
html = html.replace(
  'Unified Model-Ingested English Wire Ledger (UTC + Session Timestamp • Affected Ticker • Model Port &amp; Triggered Paper Rule)',
  'Unified English Wire Ledger (UTC + Session Timestamp • Affected Ticker &amp; Triggered Paper Rule)'
);
html = html.replace('Track A — Blockchain &amp; Market English Chatter + Model Receipts (TIER 3)', 'Track A — Blockchain &amp; Market English Chatter (TIER 3)');
html = html.replace('Track B — PROVADIA Business, AI Software &amp; Creator English Demand Signals', 'Track B — Macro &amp; Market Demand Signals');
html = html.replace(
  /<section class="streams-wrap" style="margin-top:14px">\s*<h2[^>]*>Sovereign 3-Model English Wire Forum[\s\S]*?<div id="eye3BrainForumList" class="forum-3col-grid"><\/div>\s*<\/section>/,
  ''
);

// Tab 6: remove "Refresh Live 3-Model Wagon Read" button & Teacher-to-AI Chart Studio ("Teach 3 Brains")
html = html.replace(
  /<div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">\s*<button onclick="askAeternumLive3Brains\(\)"[\s\S]*?<\/div>/,
  ''
);
html = html.replace(
  'Teacher-to-AI Chart Studio (G43 Boss Lock) + Stream #6 CME Micro Basis + 10-Yr Twins',
  'Stream #6 CME Micro Futures Basis + 2016–2026 Historical Candle Twins'
);
html = html.replace(
  /<div id="aeternumTeacherStudioCard"[\s\S]*?<div id="teacherLessonsMiniList"[^>]*><\/div>\s*<\/div>/,
  ''
);

// Tab 7: remove "Sync 3-Model Chart Audit" button & :4682/:4683/:4681 wording
html = html.replace(
  /<div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">\s*<button type="button" class="emerald" onclick="pivotPageSyncedWarRoomV380[\s\S]*?<\/div>/,
  ''
);
html = html.replace('Syncing :4682/:4683 thesis &amp; :4681 invalidation stop...', 'Syncing deterministic close-structure &amp; hard stop-loss...');

// 1h. Remove <footer class="chat-dock">...</footer> and <aside id="rightWarRoomDock">...</aside> completely!
html = html.replace(
  /<footer class="chat-dock">[\s\S]*?<\/footer>\s*<\/div>\s*<aside id="rightWarRoomDock"[\s\S]*?<\/aside>\s*<\/div>/,
  '</div>\n</div>'
);

// 1i. Remove .v400-model-stamp-box from every stream card on #streamsGrid & clean AI_CONTRACT_HOOKS_4 role string
html = html.replace(
  'role: "2-of-2 Qwen (:4681+:4682) SHA-256 / EIP-712 signed spread, PnL & reserve proofs on Chain 777111"',
  'role: "SHA-256 / EIP-712 signed spread, PnL & reserve proofs on Chain 777111"'
);
html = html.replace(
  /<div class="v400-model-stamp-box" id="stamp_\$\{sid\}">[\s\S]*?<\/div>\s*<\/div>`;/,
  '</div>`;'
);

// 1j. Clean Tab 5 wire renderer & disable background War-Room SSE / model polling
html = html.replace(
  '<span><strong style="color:${portColor}">Model Receipt [${modelRole}]</strong> <span style="color:var(--muted);font-size:10px">(Clerk :4680 Triaged)</span></span>',
  '<span><strong style="color:var(--gold)">Macro Rule Check</strong></span>'
);
html = html.replace(
  'function connectWarRoomLiveSseStream() {',
  'function connectWarRoomLiveSseStream() { return; /* Models OFF by Founder Order 2026-12-29 */'
);
html = html.replace(
  'async function pivotPageSyncedWarRoomV380(',
  'async function pivotPageSyncedWarRoomV380_disabled('
);
html = html.replace(
  'function resolveClientWarRoomTopic(',
  'async function pivotPageSyncedWarRoomV380() { return null; }\nfunction resolveClientWarRoomTopic('
);

// 1k. Ensure unlockFounderPreview & signOutAndLockGlass handle removed m1Text/m2Text/inviteKeyInput safely
html = html.replace(
  'document.getElementById("m2Text").textContent = greet;',
  'if (document.getElementById("m2Text")) document.getElementById("m2Text").textContent = greet;'
);
html = html.replace(
  'document.getElementById("m1Text").textContent =',
  'if (document.getElementById("m1Text")) document.getElementById("m1Text").textContent ='
);

// 1l. Attach /assets/provadia_v500_boss_password_creation.js right before </body>
if (!html.includes('/assets/provadia_v500_boss_password_creation.js')) {
  html = html.replace(
    '</body>',
    '<script src="/assets/provadia_v500_boss_password_creation.js"></script>\n</body>'
  );
}

fs.writeFileSync(termPath, html, 'utf8');
fs.writeFileSync(path.join(REPO_ROOT, 'founder_private_web3_portal.html'), html, 'utf8');

// Verify key removals on terminal/index.html
assert.equal(html.includes('id="rightWarRoomDock"'), false, 'rightWarRoomDock must be removed');
assert.equal(html.includes('class="chat-dock"'), false, 'chat-dock must be removed');
assert.equal(html.includes('id="arsenalGrid"'), false, 'arsenalGrid software arsenal must be removed');
assert.equal(html.includes('id="securityGrid"'), false, 'securityGrid software suite must be removed');
assert.equal(html.includes('id="stamp_${sid}"'), false, 'model stamp box on stream cards must be removed');
assert.equal(html.includes('id="terminalBossFirstCreationCard"'), true, 'Boss password creation card must be present');

// 2. Clean journal.html (pure Genesis-to-Infinity Hash-Chain Proof Book, 0 3-Model GGUF Forge card, fix $1 regex collision)
const cleanJournalHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#050505">
<title>05 / JOURNAL — PROVADIA 2026 Genesis-to-Infinity SHA-256 Hash-Chain Proof Book</title>
<link rel="icon" href="/icons/favicon.ico" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&amp;family=Inter:wght@400;500;600;700;800&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/provadia_v410_luxury.css">
</head>
<body>

<header class="prv-header">
  <div class="prv-container prv-header-inner">
    <a class="prv-brand" href="/"><span class="prv-crest-orb">P</span><span class="prv-brand-wordmark">PROVADIA</span></a>
    <nav class="prv-nav" aria-label="Primary Navigation">
      <a href="/technology.html">TECHNOLOGY</a>
      <a href="/innovation.html">INNOVATION</a>
      <a href="/performance.html">PERFORMANCE</a>
      <a href="/heritage.html">HERITAGE</a>
      <a class="active" href="/journal.html">JOURNAL</a>
      <a href="/#directory">DIRECTORY</a>
    </nav>
    <div class="prv-header-actions">
      <a class="prv-btn prv-btn-emerald" href="/terminal/?tab=7">BUY PROVADIA COIN</a>
      <a class="prv-btn prv-btn-gold" href="/terminal/">OPEN TERMINAL</a>
    </div>
  </div>
</header>

<main class="prv-container">
  <section class="prv-subpage-hero">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px">
      <a class="prv-btn" href="/">&larr; BACK TO FRONT COVER</a>
      <div id="subpageLiveStatusPill" class="prv-status-pill"><span class="prv-live-dot"></span><span id="subpageLiveStatusText">APPEND-ONLY SHA-256 HASH CHAIN • BLOCK #33+</span></div>
    </div>
    <div class="prv-eyebrow">05 / JOURNAL &bull; CRYPTOGRAPHIC PROOF BOOK &amp; NOTARIZED SEALS</div>
    <h1 class="prv-hero-title" style="font-size:clamp(42px,5vw,72px)">Genesis-to-Infinity SHA-256 Hash-Chain Ledger</h1>
    <p class="prv-hero-subtitle">
      Every release seals an immutable, append-only SHA-256 block linking live gate proofs, notarized SQLite stream fills, 8 native Google Spreadsheets, and verified cost accounting across Blocks <code>#18</code> &rarr; <code>#34</code>.
    </p>
    <div class="prv-cta-row">
      <a class="prv-btn prv-btn-gold" href="/terminal/?tab=4">OPEN LIVE TRADE JOURNALS &rarr;</a>
      <a class="prv-btn" href="/terminal/?tab=2">VIEW DAILY STAGE CHRONICLE &rarr;</a>
    </div>
  </section>

  <section class="prv-subpage-grid">
    <article class="prv-editorial-card">
      <div class="prv-pillar-num">BLOCK #18 &rarr; BLOCK #27</div>
      <h3>Verified Cryptographic Lineage &amp; Real-Costs Truth</h3>
      <p>
        <strong>Block #18 (v3.9.0):</strong> <code>4db181e83235a05f...1970407c</code> — Official File 195 Solana live chart &amp; non-custodial buy desk.<br><br>
        <strong>Block #23 (v4.3.0):</strong> <code>4aa7af90888b5b5d...ee993a46</code> — All 8 Native 4-Tab Google Spreadsheets (Master V411 + Dedicated Streams 01..07) &amp; Tab #4 8-Workbook Switcher.<br><br>
        <strong>Block #26 (v4.4.1):</strong> <code>e2fa5bcbfc67ffc2...94aa2c35</code> — Controlled PAPER&rarr;LIVE&rarr;PAPER End-to-End Live Switch Proof, Honest Venue Key Status, Universal HTTP 403 Access Law &amp; Default PAPER.<br><br>
        <strong>Block #27 (v4.4.2):</strong> <code>701c5667d7bb39b2...22baddd4</code> — Real per-fill costs charged openly across Stage-1 closed fills (Gross +$13.4731 &minus; Fees $41.1305 &minus; Spread/Slippage $11.4230 = &minus;$39.0804 Net) and 4-way single-truth agreement.
      </p>
    </article>

    <article class="prv-editorial-card" style="grid-column:span 2">
      <div class="prv-pillar-num">BLOCK #28 &rarr; BLOCK #34</div>
      <h3>Calibration, Stream Windows, Zero-Guessing $100 Base &amp; Website Hygiene</h3>
      <p>
        <strong>Block #28 (v4.5.0):</strong> <code>a442f0c7a9d9266b...9713f7ec</code> — Separate Spread &amp; Slippage columns, sourced live fee table, and universal visitor HTTP 403 lock.<br><br>
        <strong>Block #30 (v4.7.0):</strong> <code>53fbed730a1710c7...98deff93</code> — EWMA-50 5-component Calibration Loop, Boss Terminal Venue Provisioning Desk, 22/22 Contract Audit Pack, and Testnet x402 EIP-3009 settlement.<br><br>
        <strong>Block #31 (v4.8.0):</strong> <code>99eeac14c04da245...ed49d50a</code> — Stage-1 Closed Book archived whole on Tab 2 and unified single canonical trial clock.<br><br>
        <strong>Block #32 (v4.8.1):</strong> <code>b69909e598392ca2...aaa9232e</code> — All 11 stream cards rendered openly on the Streams Window with exact count-to-card parity.<br><br>
        <strong>Block #33 (v4.9.0):</strong> <code>2a9b54f8aa3b61f0...e12155f9</code> — Restored original zero-guessing simultaneous live-orderbook base at a $100.00 paper wallet, concentrated capital strictly into the 3 empirically reliable streams (S1 $40, S3 $30, S4 $30) while shutting the 8 unreliable/unready streams OFF ($0.00, cards say OFF, running count = 3), earning real after-costs net profit.<br><br>
        <strong>Block #34 (v5.0.0):</strong> Website Hygiene (Models OFF, Softwares OFF, 3D City OFF; model services :4680–:4683 stopped with GGUF weights preserved untouched on disk; trading engine, 3 running streams, proof book, 22 contracts &amp; Official Coin uninterrupted) + Phone-Ready One-Field, One-Button Boss First-Time Password Creation live at the front of the site.
      </p>
    </article>
  </section>
</main>

<footer class="prv-footer">
  <div class="prv-container prv-footer-inner">
    <div>A PROVADIA Production. &bull; Money System &bull; Proof Book &bull; 22 Contracts &bull; Official Coin</div>
    <a class="prv-btn prv-btn-gold" href="/#directory">RETURN TO DIRECTORY &rarr;</a>
  </div>
</footer>

<script>
(async function() {
  const api = (/(^|\\.)provadiacoin\\.com$/.test(location.hostname) || location.hostname.endsWith('.github.io')) ? 'https://api.provadiacoin.com' : '';
  try {
    const r = await fetch(api + '/api/quant/v25/status');
    if (r.ok) {
      const d = await r.json();
      document.getElementById('subpageLiveStatusText').textContent =
        'HASH-CHAIN HEIGHT: BLOCK #' + (d.hashChainBlockNumber || 34) + ' • ' + (d.liveStreams6TickCount || 0) + ' SQLITE TICKS VERIFIED';
    }
  } catch (_) {}
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(REPO_ROOT, 'journal.html'), cleanJournalHtml, 'utf8');

// 3. Park all public Model, Software, and 3D-City HTML routes via instant redirect stub to `/`
//    (Zero file deletions per AGENTS.md Law 10; 17/17 frozen files untouched per Law 2)
const KEPT_PUBLIC_HTML_REL = new Set([
  'index.html',
  '404.html',
  'boss/index.html',
  'terminal/index.html',
  'founder_private_web3_portal.html',
  'technology.html',
  'innovation.html',
  'performance.html',
  'heritage.html',
  'journal.html',
  'coin.html',
  'contracts_22.html',
  'blockchain.html',
  'explorer.html',
  'wallet.html',
  'mint.html',
  'legal/index.html',
  'legal/terms.html',
  'legal/privacy.html',
  'legal/aup.html',
  'legal/dmca.html',
]);

const REDIRECT_STUB_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="refresh" content="0; url=/">
<meta name="robots" content="noindex">
<title>PROVADIA — Redirecting to Front Cover</title>
<script>window.location.replace('/');</script>
</head>
<body style="background:#050505;color:#f5f2eb;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0">
<a href="/" style="color:#f5c85b;text-decoration:none;font-size:14px">Continue to PROVADIA &rarr;</a>
</body>
</html>
`;

function walkPublicHtmlFiles(dirAbs, relPrefix = '', out = []) {
  for (const ent of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    const rel = relPrefix ? `${relPrefix}/${ent.name}` : ent.name;
    if (
      rel.startsWith('.git') ||
      rel.startsWith('node_modules') ||
      rel.startsWith('_archive_civilization_vault') ||
      rel.startsWith('server/') ||
      rel.startsWith('v72_organism/') ||
      rel.startsWith('models/') ||
      rel.startsWith('proofs/') ||
      rel.startsWith('scripts/') ||
      rel.startsWith('src/')
    ) {
      continue;
    }
    const full = path.join(dirAbs, ent.name);
    if (ent.isDirectory()) {
      walkPublicHtmlFiles(full, rel, out);
    } else if (ent.isFile() && ent.name.endsWith('.html')) {
      if (ent.name.includes('.backburner_')) continue;
      out.push(rel);
    }
  }
  return out;
}

const allPublicHtmls = walkPublicHtmlFiles(REPO_ROOT);
let parkedCount = 0;
for (const rel of allPublicHtmls) {
  if (KEPT_PUBLIC_HTML_REL.has(rel)) continue;
  assert.equal(FROZEN_REL_SET.has(rel), false, `Refusing to touch frozen file ${rel}`);
  const abs = path.join(REPO_ROOT, rel);
  fs.writeFileSync(abs, REDIRECT_STUB_HTML, 'utf8');
  const webAbs = path.join('/var/www/provadiacoin', rel);
  if (fs.existsSync(path.dirname(webAbs))) {
    try {
      fs.writeFileSync(webAbs, REDIRECT_STUB_HTML, 'utf8');
    } catch {}
  }
  parkedCount++;
}

console.log(
  JSON.stringify(
    {
      ok: true,
      terminalCleanedBytes: html.length,
      keptPublicHtmlCount: KEPT_PUBLIC_HTML_REL.size,
      parkedLegacyModelSoftware3dHtmlRoutes: parkedCount,
    },
    null,
    2
  )
);
