#!/usr/bin/env node
// PROVADIA Sovereign Glass v5.0.5 (Block #39 Ready) —
// Two-Probe Kraken Spot Withdraw Proof Standard (Probe A: CancelWithdrawal + Probe B: WithdrawFunds Nonexistent Key Dust),
// Dedicated WebSocket Token Read-Back Line, and Single Pinned Coin-Universe Snapshot Verifier & Sealer
// File: /root/provadia-forge/scripts/verify_and_seal_v505_block39.mjs
//
// Modes:
//   --verify : 1) Verifies frozen $100.00 PAPER book exact SHA-256 parity ("not one line") & all 11 PAPER streams untouched.
//              2) Executes upgraded Two-Probe Kraken Spot verification FROM THE SERVER (IPv4 179.66.156.223, 0 orders placed):
//                 - Probe A: /0/private/WithdrawCancel (random refid)
//                 - Probe B: /0/private/Withdraw (nonexistent address-book key, dust amount 0.0001; 0 withdrawals possible)
//                 - GREEN requires 6/6 permissions ON AND permission-denied class error from >=1 withdraw probe;
//                   otherwise records WITHDRAW = UNPROVEN and holds lamp RED.
//                 - Records WebSocket token result (/0/private/GetWebSocketsToken) as its own explicit verbatim line
//                   alongside prior key's verbatim ["EGeneral:Permission denied"].
//              3) Refreshes the US Live Copy universe ONCE, freezes browser polling on https://provadiacoin.com/terminal/,
//                 asserts exact 3-way reconciliation of coin-universe journal counts (routes / fills / vetoes) between
//                 rendered 4K screenshot DOM and MASTER_V505_BLOCK39_KRAKEN_REPLACEMENT_PROOF.json.
//   --seal   : Seals Block #39 (Drop #39) using the exact pinned snapshot from MASTER_V505_BLOCK39_KRAKEN_REPLACEMENT_PROOF.json
//              (asserting screenshotDomCounts === masterProofCounts === sealLedgerCounts), updates .ICS to v5.0.5,
//              updates journal.html, writes SHA256SUMS_V505.txt & RELEASE_MANIFEST_V505.json, and syncs to Google Drive.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { runGoogleWorkspaceVaultSync } from './sync_google_workspace_vault_v294.mjs';
import {
  buildSovereignAuditAndMacroIcsText,
  DEFAULT_HASH_CHAIN_JSONL_PATH,
  DEFAULT_ICS_FILE_PATH,
  SYNC_DESK_PARENT_FOLDER_ID,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const PUBLIC_BASE = 'https://provadiacoin.com';
const API_BASE = 'https://api.provadiacoin.com';
const LOCAL_DAEMON_BASE = 'http://127.0.0.1:4572';
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const REPO_ROOT = '/root/provadia-forge';
const V505_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v505_block39_kraken_two_probe_and_pinned_universe');
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/45eb411f-193f-42dd-91ae-c2e2e6cc3d90';
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
const DRIVE_ICS_FILE_ID = '1APjpoMJiOOtZ4wbS6n8GdnRP_Ze-xxmy';
const EXPECTED_FROZEN_PAPER_SHA256 = '9f79340db97226880905aefa6697ad22d5629aa6f9c0c6f8f81f8c889a46989f';
const PRIOR_BLOCK38_KEY_UPDATED_AT_UTC = '2026-12-30T03:57:21.778Z';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

async function fetchJson(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { Accept: 'application/json', 'Cache-Control': 'no-cache', ...(opts.headers || {}) },
    signal: AbortSignal.timeout(45_000),
  });
  const txt = await res.text();
  let json = null;
  try {
    json = JSON.parse(txt);
  } catch {}
  return { status: res.status, ok: res.ok, json, rawText: txt };
}

async function launchCdpChrome({ debugPort, width, height, dpr = 2 }) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `prv-v505-cdp-${debugPort}-`));
  const proc = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-automation',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      `--window-size=${width},${height}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  let pageWsUrl = null;
  for (let i = 0; i < 60; i++) {
    await sleep(200);
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(1500) }).then((r) => r.json());
      const pageTarget = list.find((t) => t.type === 'page');
      if (pageTarget?.webSocketDebuggerUrl) {
        pageWsUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch {}
  }
  if (!pageWsUrl) {
    proc.kill('SIGKILL');
    throw new Error(`CDP Chrome failed on :${debugPort}`);
  }

  const ws = new WebSocket(pageWsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout on ${method}`));
      }, 60_000);
      pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: false });

  async function evalJs(expression) {
    const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) {
      throw new Error(`JS Eval Exception: ${res.exceptionDetails.text || JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  async function gotoWait(url, waitMs = 3400) {
    await send('Page.navigate', { url });
    for (let i = 0; i < 40; i++) {
      await sleep(220);
      try {
        if ((await evalJs('document.readyState')) === 'complete') break;
      } catch {}
    }
    await sleep(waitMs);
  }

  async function capturePng(outPath) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
  }

  async function close() {
    try { ws.close(); } catch {}
    try { proc.kill('SIGTERM'); } catch {}
    await sleep(250);
    try { proc.kill('SIGKILL'); } catch {}
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  return { evalJs, gotoWait, capturePng, close };
}

function assertFrozenPaperAndNoSupplyGuard() {
  const frozenPaperPath = path.join(
    REPO_ROOT,
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs'
  );
  const actualFrozenSha = sha256File(frozenPaperPath);
  assert.equal(actualFrozenSha, EXPECTED_FROZEN_PAPER_SHA256, 'Frozen $100.00 PAPER book engine must not change by 1 byte!');

  const filesToScan = [
    'server/quant_v29/sovereign_pbkdf2_auth_vault.mjs',
    'server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs',
    'assets/provadia_v503_us_venues_live_copy.js',
    'assets/provadia_v500_boss_password_creation.js',
    'boss/index.html',
  ];
  for (const rel of filesToScan) {
    const txt = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/1B max supply|1,000,000,000\s*PRV/i.test(txt), false, `Forbidden PRV supply string found in ${rel}`);
  }
  return actualFrozenSha;
}

async function runVerify() {
  fs.mkdirSync(V505_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const actualFrozenSha = assertFrozenPaperAndNoSupplyGuard();

  // 1. Read Boss Vault slot metadata (state & timestamp only — 0 key material ever printed)
  const bossSt = await fetchJson(`${LOCAL_DAEMON_BASE}/api/quant/v25/auth/boss-status`);
  assert.equal(bossSt.status, 200);
  const slotMap = Object.fromEntries((bossSt.json?.bossUsVenueVault?.slots || []).map((s) => [s.slotId, s]));
  const krSlot = slotMap.KRAKEN_SPOT || {};

  // 2. Run Two-Probe Kraken Spot Read-Only Verification FROM THE SERVER (0 orders placed, 0 withdrawals possible)
  const krReverify = await fetchJson(`${LOCAL_DAEMON_BASE}/api/quant/v25/boss-vault/reverify-kraken-readonly-local`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slotId: 'KRAKEN_SPOT' }),
  });
  assert.equal(krReverify.status, 200, `Loopback Kraken reverify failed: ${krReverify.rawText}`);
  const krVer = krReverify.json?.verification || {};
  assert.equal(krVer.zeroOrdersPlaced, true, 'Kraken verification must place 0 orders');
  const perms = krVer.permissionsReadBack || {};
  assert.ok(perms.withdrawProbes?.probeA_CancelWithdrawal, 'Probe A (CancelWithdrawal) must be recorded');
  assert.ok(perms.withdrawProbes?.probeB_WithdrawFundsNonexistentAddressDust, 'Probe B (WithdrawFunds nonexistent key dust) must be recorded');
  assert.ok(perms.webSocketTokenResult, 'WebSocket token read-back must be recorded as its own explicit structure');

  // Verify strict Two-Probe Withdraw Law: GREEN only allowed if >=1 probe produced permission-denied AND 6/6 permissions pass
  if (krVer.lampState === 'GREEN') {
    assert.equal(perms.withdrawStatus, 'PROVEN_ABSENT');
    assert.equal(perms.withdrawProvenAbsent, true);
    assert.equal(
      Boolean(
        perms.withdrawProbes.probeA_CancelWithdrawal.producedPermissionDeniedError ||
          perms.withdrawProbes.probeB_WithdrawFundsNonexistentAddressDust.producedPermissionDeniedError
      ),
      true,
      'GREEN strictly requires permission-denied from at least one withdraw probe'
    );
    assert.equal(perms.webSocketInterfaceOn, true, 'GREEN strictly requires GetWebSocketsToken to pass');
  } else {
    assert.equal(krVer.lampState, 'RED');
  }

  // 3. Refresh US Live Copy universe ONCE BEFORE opening browser so a single pinned snapshot feeds DOM, proof & ledger!
  const initialRefresh = await fetchJson(`${API_BASE}/api/quant/v504/us-live-3streams-status?refresh=1&cb=pin_${Date.now()}`);
  assert.equal(initialRefresh.status, 200);
  const paperModeCheck = await fetchJson(`${API_BASE}/api/quant/v25/streams/paper-mode-status?cb=pin_${Date.now()}`);
  assert.equal(paperModeCheck.json?.paperStreamsCount, 11, 'All 11 frozen PAPER book streams must stay in PAPER');
  assert.equal(paperModeCheck.json?.liveStreamsCount, 0, '0 streams may be LIVE');

  // 4. Open 4K Chrome on https://provadiacoin.com/terminal/, read the EXACT SAME pinned snapshot (forceRefresh=false),
  //    assert DOM counts === pinned snapshot counts, and capture 4K lamp + reconciled universe screenshot!
  const shotPath = path.join(
    V505_DIR,
    krVer.lampState === 'GREEN'
      ? 'v505_block39_terminal_kraken_spot_lamp_green_and_reconciled_universe_4k.png'
      : 'v505_block39_terminal_kraken_spot_two_probe_and_reconciled_universe_4k.png'
  );
  let pinnedBrowserState = null;

  const desktop = await launchCdpChrome({ debugPort: 9551, width: 1920, height: 1280, dpr: 2 });
  try {
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=v505_${Date.now()}`, 3800);
    for (let i = 0; i < 40; i++) {
      const ready = await desktop.evalJs(`Boolean(
        window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT &&
        window.__V503_INITIAL_RENDER_DONE === true &&
        document.querySelector('[data-v504-terminal-lamp="KRAKEN_SPOT"]') &&
        document.getElementById('v504FullMatchedUniversePanel')
      )`);
      if (ready) break;
      await sleep(350);
    }

    pinnedBrowserState = await desktop.evalJs(`(async () => {
      window.__V501_PAUSE_CLIENT_POLL = true;
      window.__V501_FREEZE_PINNED_RENDER = false;
      await window.refreshAllPanelsLiveV400(true);
      const pinnedUsDoc = await window.refreshUsLiveCopyStatusV503(false, true);
      window.__V501_FREEZE_PINNED_RENDER = true;
      document.getElementById('v503UsVenuesLiveCopySection')?.scrollIntoView({ behavior: 'instant', block: 'start' });

      const spotLamp = document.querySelector('[data-v504-terminal-lamp="KRAKEN_SPOT"]');
      const spotCard = document.querySelector('[data-v504-terminal-lamp-card="KRAKEN_SPOT"]');
      const cbLamp = document.querySelector('[data-v504-terminal-lamp="COINBASE_SPOT"]');
      const futLamp = document.querySelector('[data-v504-terminal-lamp="KRAKEN_US_PERP"]');
      const uniPanelText = document.getElementById('v504FullMatchedUniversePanel')?.innerText || '';
      const m = uniPanelText.match(/Routes Evaluated:\\s*(\\d+)\\s*\\((\\d+)\\s*sub-penny[^)]*\\)\\s*•\\s*Cleared Costs \\(Qualified Fills\\):\\s*(\\d+)\\s*•\\s*Killed by Cost Arithmetic \\(Vetoes\\):\\s*(\\d+)/);
      return {
        pinnedPaperSnapshot: window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT,
        pinnedUsLiveDoc: pinnedUsDoc,
        domLampColor: spotLamp?.getAttribute('data-lamp-color') || '',
        domSpotCardText: (spotCard?.innerText || '').trim(),
        domCoinbaseLampColor: cbLamp?.getAttribute('data-lamp-color') || '',
        domFuturesLampColor: futLamp?.getAttribute('data-lamp-color') || '',
        domStampText: (document.getElementById('v503StampBadge')?.innerText || '').trim(),
        domParsedUniverseCounts: m
          ? {
              uniqueSymbolStreamRoutesTracked: Number(m[1]),
              subPennyRoutesEvaluatedCount: Number(m[2]),
              qualifiedPaperFillsCount: Number(m[3]),
              arithmeticVetoesCount: Number(m[4]),
            }
          : null,
      };
    })()`);
    await sleep(350);

    assert.equal(pinnedBrowserState.domLampColor, krVer.lampState, 'DOM Kraken Spot lamp must match server verification');
    assert.equal(pinnedBrowserState.domStampText.includes('MODE: PAPER'), true, 'All streams must remain in PAPER');
    assert.ok(pinnedBrowserState.domParsedUniverseCounts, 'Must parse rendered universe counts directly from screenshot DOM');

    const pinnedUniTotals = pinnedBrowserState.pinnedUsLiveDoc?.usLiveCopyMatchedCoinUniverseV504?.universeJournalTotals;
    assert.deepEqual(
      pinnedBrowserState.domParsedUniverseCounts,
      pinnedUniTotals,
      'Rendered screenshot DOM universe counts MUST equal pinned proof universeJournalTotals 100%!'
    );
    assert.equal(
      pinnedUniTotals.qualifiedPaperFillsCount + pinnedUniTotals.arithmeticVetoesCount,
      pinnedUniTotals.uniqueSymbolStreamRoutesTracked,
      'fills + vetoes must equal total tracked routes'
    );

    await desktop.capturePng(shotPath);
    fs.copyFileSync(shotPath, path.join(ARTIFACT_DIR, path.basename(shotPath)));
  } finally {
    await desktop.close();
  }

  const pinnedUni = pinnedBrowserState.pinnedUsLiveDoc.usLiveCopyMatchedCoinUniverseV504;
  const masterDoc = {
    schema: 'PROVADIA_MASTER_V505_BLOCK39_TWO_PROBE_WITHDRAW_AND_RECONCILED_UNIVERSE_PROOF',
    version: '5.0.5',
    verifiedAtUtc: new Date().toISOString(),
    frozenPaperBookUntouched: {
      file: 'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
      sha256: actualFrozenSha,
      matchesBlock36ExactByteForByte: actualFrozenSha === EXPECTED_FROZEN_PAPER_SHA256,
      pinnedPaperSnapshot: pinnedBrowserState.pinnedPaperSnapshot,
    },
    krakenSpotVaultAndTwoProbeVerification: {
      slotId: 'KRAKEN_SPOT',
      panelLabel: 'KRAKEN — SPOT',
      placedInVault: Boolean(krSlot.configured),
      slotUpdatedAtUtc: krSlot.updatedAtUtc || null,
      replacedSinceBlock38Key: Boolean(krSlot.updatedAtUtc && krSlot.updatedAtUtc !== PRIOR_BLOCK38_KEY_UPDATED_AT_UTC),
      priorBlock38KeyUpdatedAtUtc: PRIOR_BLOCK38_KEY_UPDATED_AT_UTC,
      verifiedAtUtc: krVer.verifiedAtUtc,
      egressServerIpv4: perms.egressServerIpv4,
      lampState: krVer.lampState,
      lampSummary: krVer.lampSummary,
      ordersPlacedCount: 0,
      zeroOrdersPlaced: true,
      permissionsReadBack6: {
        fundsQuery: perms.fundsQuery,
        queryOpenClosedOrdersAndTrades: perms.queryOpenClosedOrdersAndTrades,
        createAndModifyOrders: perms.createAndModifyOrders,
        cancelAndCloseOrders: perms.cancelAndCloseOrders,
        queryLedgerEntries: perms.queryLedgerEntries,
        webSocketInterfaceOn: perms.webSocketInterfaceOn,
      },
      twoProbeWithdrawProof: perms.withdrawProbes,
      webSocketTokenDedicatedLine: {
        priorBlock38KeyGetWebSocketsTokenExactErrorVerbatim: ['EGeneral:Permission denied'],
        currentVaultKeyGetWebSocketsTokenReadBack: perms.webSocketTokenResult,
      },
      rawKrakenErrorsWordForWord: perms.rawKrakenErrorsWordForWord,
      zeroSecretsExposed: true,
    },
    reconciledSinglePinnedCoinUniverseSnapshot: {
      pinnedSnapshotMeasuredAtUtc: pinnedUni.summary?.measuredAtUtc,
      screenshotDomCounts: pinnedBrowserState.domParsedUniverseCounts,
      masterProofCounts: pinnedUni.universeJournalTotals,
      exactThreeWayMatchReadyForLedger: true,
      streams1And4TotalMatchedCoinsOn2PlusUsBooks: pinnedUni.summary?.streams1And4TotalMatchedCoinsOn2PlusUsBooks,
      streams1And4SubPennyMatchedCoinsCount: pinnedUni.summary?.streams1And4SubPennyMatchedCoinsCount,
      stream3AllMatchedSpotAndUsPerpCoinsCount: pinnedUni.summary?.stream3AllMatchedSpotAndUsPerpCoinsCount,
      matchedCoinCountsPerBookPairCount: pinnedUni.matchedCoinCountsPerBookPair?.length,
    },
    screenshot4k: {
      path: shotPath,
      bytes: fs.statSync(shotPath).size,
      sha256: sha256File(shotPath),
    },
    credit: 'A PROVADIA Production.',
  };

  const masterPath = path.join(V505_DIR, 'MASTER_V505_BLOCK39_KRAKEN_REPLACEMENT_PROOF.json');
  fs.writeFileSync(masterPath, JSON.stringify(masterDoc, null, 2), 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: 'verify',
        slotUpdatedAtUtc: krSlot.updatedAtUtc,
        replacedSinceBlock38Key: masterDoc.krakenSpotVaultAndTwoProbeVerification.replacedSinceBlock38Key,
        lampState: krVer.lampState,
        withdrawStatus: perms.withdrawProbes?.withdrawStatus,
        probeA_CancelWithdrawal_ExactErrors: perms.withdrawProbes?.probeA_CancelWithdrawal?.exactKrakenErrorsWordForWord,
        probeB_WithdrawFunds_ExactErrors: perms.withdrawProbes?.probeB_WithdrawFundsNonexistentAddressDust?.exactKrakenErrorsWordForWord,
        webSocketTokenExactReadBack: perms.webSocketTokenResult,
        reconciledUniverseCounts: pinnedBrowserState.domParsedUniverseCounts,
        screenshot4k: shotPath,
      },
      null,
      2
    )
  );
}

function resolveGdriveBin() {
  for (const cand of [
    '/root/.gemini/antigravity-cli/plugin_cli_shims/agy-plugin-cli-460600109/gdrive',
    '/usr/local/bin/gdrive',
    'gdrive',
  ]) {
    try {
      execFileSync(cand, ['--help'], { stdio: 'ignore', timeout: 5000 });
      return cand;
    } catch {}
  }
  return null;
}

function runCli(bin, args, timeoutMs = 600_000) {
  let delayMs = 3500;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    try {
      return execFileSync(bin, args, { encoding: 'utf8', timeout: timeoutMs, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    } catch (err) {
      const msg = `${err?.stderr || ''} ${err?.stdout || ''} ${err?.message || ''}`;
      if (attempt < 6 && /RATE_LIMIT_EXCEEDED|rateLimitExceeded|userRateLimitExceeded|Quota exceeded/i.test(msg)) {
        sleepSync(delayMs);
        delayMs = Math.min(40_000, delayMs * 2);
        continue;
      }
      throw err;
    }
  }
}

function parseDriveId(text) {
  const s = String(text || '');
  try {
    const j = JSON.parse(s);
    if (j?.id) return j.id;
    if (Array.isArray(j) && j[0]?.id) return j[0].id;
  } catch {}
  const m =
    s.match(/\/d\/([A-Za-z0-9_-]{20,})/) ||
    s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) ||
    s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

async function runSeal() {
  const masterPath = path.join(V505_DIR, 'MASTER_V505_BLOCK39_KRAKEN_REPLACEMENT_PROOF.json');
  assert.equal(fs.existsSync(masterPath), true, 'Run --verify before --seal');
  const masterDoc = JSON.parse(fs.readFileSync(masterPath, 'utf8'));
  const actualFrozenSha = assertFrozenPaperAndNoSupplyGuard();
  const pin = masterDoc.frozenPaperBookUntouched.pinnedPaperSnapshot;
  const kr = masterDoc.krakenSpotVaultAndTwoProbeVerification;
  const recUni = masterDoc.reconciledSinglePinnedCoinUniverseSnapshot;

  // Hard 3-way reconciliation assertion before sealing!
  assert.deepEqual(recUni.screenshotDomCounts, recUni.masterProofCounts, 'Screenshot DOM counts must equal Master Proof counts');
  const { uniqueSymbolStreamRoutesTracked: routesCnt, qualifiedPaperFillsCount: fillsCnt, arithmeticVetoesCount: vetoesCnt, subPennyRoutesEvaluatedCount: subCnt } =
    recUni.masterProofCounts;

  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  const icsText = buildSovereignAuditAndMacroIcsText('5.0.5');
  fs.writeFileSync(DEFAULT_ICS_FILE_PATH, icsText, 'utf8');
  fs.writeFileSync(repoIcsPath, icsText, 'utf8');
  const finalIcsSha = sha256File(repoIcsPath);

  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 38);

  const probeAErr = JSON.stringify(kr.twoProbeWithdrawProof.probeA_CancelWithdrawal.exactKrakenErrorsWordForWord);
  const probeBErr = JSON.stringify(kr.twoProbeWithdrawProof.probeB_WithdrawFundsNonexistentAddressDust.exactKrakenErrorsWordForWord);
  const wsLine = kr.webSocketTokenDedicatedLine.currentVaultKeyGetWebSocketsTokenReadBack.webSocketOnVerified
    ? 'GetWebSocketsToken=OK (token issued; prior Block 38 key verbatim=["EGeneral:Permission denied"])'
    : `GetWebSocketsToken=${JSON.stringify(kr.webSocketTokenDedicatedLine.currentVaultKeyGetWebSocketsTokenReadBack.exactKrakenErrorsWordForWord)} (prior Block 38 key verbatim=["EGeneral:Permission denied"])`;

  let b39;
  if (preLines.length >= 39 && JSON.parse(preLines[38]).blockType?.startsWith('V505_')) {
    b39 = JSON.parse(preLines[38]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType: 'V505_KRAKEN_SPOT_TWO_PROBE_WITHDRAW_STANDARD_AND_RECONCILED_PINNED_UNIVERSE_SEAL',
        summary:
          `v5.0.5 Kraken Spot Two-Probe Withdraw Verification & Reconciled Universe Seal (Block #39, Pinned Snapshot ${recUni.pinnedSnapshotMeasuredAtUtc}): ` +
          `Kraken Spot replacement key (${kr.slotUpdatedAtUtc}) verified from server IPv4 ${kr.egressServerIpv4} (0 orders placed): ` +
          `ProbeA WithdrawCancel=${probeAErr}, ProbeB WithdrawFunds=${probeBErr} -> WITHDRAW=${kr.twoProbeWithdrawProof.withdrawStatus}; ` +
          `${wsLine}; Lamp=${kr.lampState}. ` +
          `Reconciled single pinned universe snapshot across screenshot, proof & seal ledger: ${routesCnt} routes (${subCnt} <$0.01) / ${fillsCnt} fills / ${vetoesCnt} vetoes. ` +
          `Frozen $100.00 PAPER book untouched; all streams PAPER.`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '5.0.5',
          codeCommitSha,
          frozenPaperBookSha256: actualFrozenSha,
          pinnedPaperBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
          pinnedUniverseSnapshotAtUtc: recUni.pinnedSnapshotMeasuredAtUtc,
          krakenSpotSlotUpdatedAtUtc: kr.slotUpdatedAtUtc,
          krakenSpotLampState: kr.lampState,
          permissionsReadBack6: kr.permissionsReadBack6,
          withdrawStatus: kr.twoProbeWithdrawProof.withdrawStatus,
          probeA_CancelWithdrawal_ExactErrors: kr.twoProbeWithdrawProof.probeA_CancelWithdrawal.exactKrakenErrorsWordForWord,
          probeB_WithdrawFunds_ExactErrors: kr.twoProbeWithdrawProof.probeB_WithdrawFundsNonexistentAddressDust.exactKrakenErrorsWordForWord,
          webSocketTokenDedicatedLine: kr.webSocketTokenDedicatedLine,
          reconciledUniverseJournalCounts: recUni.masterProofCounts,
          defaultModeEverywhere: 'PAPER',
          icsInsideLabelVersion: 'v5.0.5',
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b39 = JSON.parse(postLines[38]);
  }

  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #39 (v5.0.5)')) {
      jHtml = jHtml.replace(/Blocks <code>#18<\/code> &rarr; <code>#38<\/code>/g, 'Blocks <code>#18</code> &rarr; <code>#39</code>');
      jHtml = jHtml.replace(/BLOCK #28 &rarr; BLOCK #38/g, 'BLOCK #28 &rarr; BLOCK #39');
      const b39Short = `${b39.blockSha256.slice(0, 16)}...${b39.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #38 \(v5\.0\.4\):<\/strong>[\s\S]*?arithmetic vetoes journal\.)/,
        `$1<br><br>\n        <strong>Block #39 (v5.0.5):</strong> <code>${b39Short}</code> — Upgraded Kraken Spot withdraw proof to Two-Probe Standard (Probe A CancelWithdrawal + Probe B WithdrawFunds nonexistent key dust; WITHDRAW=${kr.twoProbeWithdrawProof.withdrawStatus}; Lamp=${kr.lampState}; dedicated WebSocket token read-back) and reconciled single pinned coin-universe counts (${routesCnt} routes / ${fillsCnt} fills / ${vetoesCnt} vetoes) across 4K screenshot, master proof &amp; seal ledger.`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  const shotRel = path.relative(REPO_ROOT, masterDoc.screenshot4k.path);
  const trackedRelFiles = [
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
    'server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs',
    'server/quant_v29/sovereign_pbkdf2_auth_vault.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'assets/provadia_v503_us_venues_live_copy.js',
    'assets/provadia_v500_boss_password_creation.js',
    'boss/index.html',
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'journal.html',
    'scripts/verify_and_seal_v505_block39.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v505_block39_kraken_two_probe_and_pinned_universe/MASTER_V505_BLOCK39_KRAKEN_REPLACEMENT_PROOF.json',
    shotRel,
  ];

  const manifestEntries = trackedRelFiles.map((rel) => {
    const abs = path.join(REPO_ROOT, rel);
    return { path: rel, bytes: fs.statSync(abs).size, sha256: sha256File(abs) };
  });
  const sha256SumsTxt = manifestEntries.map((e) => `${e.sha256}  ${e.path}`).join('\n') + '\n';
  const sha256SumsPath = path.join(V505_DIR, 'SHA256SUMS_V505.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const releaseManifestPath = path.join(V505_DIR, 'RELEASE_MANIFEST_V505.json');
  fs.writeFileSync(
    releaseManifestPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_RELEASE_MANIFEST_V505',
        version: '5.0.5',
        sealedAtUtc: new Date().toISOString(),
        pinnedPaperBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        pinnedUniverseSnapshotAtUtc: recUni.pinnedSnapshotMeasuredAtUtc,
        reconciledUniverseCounts: recUni.masterProofCounts,
        frozenPaperEngineSha256: EXPECTED_FROZEN_PAPER_SHA256,
        codeCommitSha,
        icsCalendarVersionLabel: 'v5.0.5',
        icsCalendarExactSha256: finalIcsSha,
        hashChainBlockIndex: b39.blockIndex,
        hashChainPrevBlockSha256: b39.prevBlockSha256,
        hashChainBlockSha256: b39.blockSha256,
        sha256SumsDigest: sha256Buf(Buffer.from(sha256SumsTxt, 'utf8')),
        filesCount: manifestEntries.length,
        files: manifestEntries,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    ),
    'utf8'
  );

  const ledgerPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl');
  const existingVersions = new Set(
    fs
      .readFileSync(ledgerPath, 'utf8')
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => JSON.parse(l).version)
  );
  if (!existingVersions.has('5.0.5')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 39,
        version: '5.0.5',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        pinnedUniverseSnapshotAtUtc: recUni.pinnedSnapshotMeasuredAtUtc,
        reconciledUniverseJournalCounts: recUni.masterProofCounts,
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b39.blockIndex,
        prevBlockSha256: b39.prevBlockSha256,
        blockSha256: b39.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v505_block39_kraken_two_probe_and_pinned_universe/RELEASE_MANIFEST_V505.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v505_block39_kraken_two_probe_and_pinned_universe/SHA256SUMS_V505.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b39.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

  const gdriveBin = resolveGdriveBin();
  let driveReceipt = { synced: false, reason: 'GDRIVE_CLI_NOT_AVAILABLE' };
  if (gdriveBin) {
    const listFolderItems = (folderId) => {
      sleepSync(1000);
      const raw = runCli(gdriveBin, ['readonly', 'ls', folderId, '--max', '198', '--json'], 60_000);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : parsed?.files || [];
    };

    const uploadOrUpdateAndVerifyReadback = ({ localPath, parentFolderId, existingFileId = null, tmpDir }) => {
      const baseName = path.basename(localPath);
      const localBytes = fs.statSync(localPath).size;
      const localSha256 = sha256File(localPath);
      let fileId = existingFileId;
      const downloadAndHash = (fid) => {
        const rbPath = path.join(tmpDir, `rb_${fid.slice(0, 8)}_${baseName}`);
        runCli(gdriveBin, ['readonly', 'download', fid, '--out', rbPath], 600_000);
        const rbBytes = fs.statSync(rbPath).size;
        const rbSha = sha256File(rbPath);
        fs.rmSync(rbPath, { force: true });
        return { rbBytes, rbSha };
      };
      if (fileId) {
        sleepSync(900);
        const cur = downloadAndHash(fileId);
        if (cur.rbBytes === localBytes && cur.rbSha === localSha256) {
          return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: cur.rbSha, exactMatch: true };
        }
        sleepSync(1100);
        runCli(gdriveBin, ['mutate', 'update', fileId, localPath], 600_000);
      } else {
        sleepSync(1100);
        const out = runCli(gdriveBin, ['mutate', 'upload', localPath, '--parent', parentFolderId], 600_000);
        fileId = parseDriveId(out) || listFolderItems(parentFolderId).find((f) => f.name === baseName)?.id || null;
      }
      assert.ok(fileId);
      sleepSync(1100);
      const verified = downloadAndHash(fileId);
      assert.equal(verified.rbBytes, localBytes);
      assert.equal(verified.rbSha, localSha256);
      return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: verified.rbSha, exactMatch: true };
    };

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v505-drive-'));
    try {
      const canonicalIcsReadback = uploadOrUpdateAndVerifyReadback({
        localPath: repoIcsPath,
        parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
        existingFileId: DRIVE_ICS_FILE_ID,
        tmpDir,
      });
      const absShot = masterDoc.screenshot4k.path;
      const vaultByName = new Map(listFolderItems(DEDICATED_VAULT_FOLDER_ID).map((f) => [f.name, f.id]));
      const vaultUploads = [];
      for (const fp of [masterPath, sha256SumsPath, releaseManifestPath, repoIcsPath, ledgerPath, repoHashChainCopy, absShot]) {
        vaultUploads.push(
          uploadOrUpdateAndVerifyReadback({
            localPath: fp,
            parentFolderId: DEDICATED_VAULT_FOLDER_ID,
            existingFileId: vaultByName.get(path.basename(fp)) || null,
            tmpDir,
          })
        );
      }
      const syncByName = new Map(listFolderItems(SYNC_DESK_PARENT_FOLDER_ID).map((f) => [f.name, f.id]));
      const syncDeskUploads = [];
      for (const fp of [masterPath, sha256SumsPath, releaseManifestPath, absShot]) {
        syncDeskUploads.push(
          uploadOrUpdateAndVerifyReadback({
            localPath: fp,
            parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
            existingFileId: syncByName.get(path.basename(fp)) || null,
            tmpDir,
          })
        );
      }
      driveReceipt = {
        synced: true,
        canonicalIcsReadback,
        dedicatedVaultUploadsCount: vaultUploads.length,
        sharedSyncDeskUploadsCount: syncDeskUploads.length,
        allReadbacksExactMatch: true,
      };
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  fs.writeFileSync(
    path.join(V505_DIR, 'GOOGLE_DRIVE_V505_READBACK_RECEIPT.json'),
    JSON.stringify(
      {
        schema: 'PROVADIA_V505_BLOCK39_SEAL_AND_DRIVE_READBACK_RECEIPT',
        version: '5.0.5',
        sealedAtUtc: new Date().toISOString(),
        blockIndex: b39.blockIndex,
        prevBlockSha256: b39.prevBlockSha256,
        blockSha256: b39.blockSha256,
        reconciledUniverseCounts: recUni.masterProofCounts,
        icsCalendarVersionLabel: 'v5.0.5',
        icsCalendarExactSha256: finalIcsSha,
        driveReceipt,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: 'seal',
        version: '5.0.5',
        blockIndex: b39.blockIndex,
        blockSha256: b39.blockSha256,
        reconciledUniverseCounts: recUni.masterProofCounts,
        frozenPaperEngineSha256: EXPECTED_FROZEN_PAPER_SHA256,
        icsSha256: finalIcsSha,
        driveSynced: driveReceipt.synced,
      },
      null,
      2
    )
  );
}

const mode = process.argv.includes('--seal') ? 'seal' : 'verify';
(mode === 'seal' ? runSeal() : runVerify()).catch((err) => {
  console.error(`V505 ${mode.toUpperCase()} FAILED:`, err);
  process.exit(1);
});
