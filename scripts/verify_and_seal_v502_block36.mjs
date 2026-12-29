#!/usr/bin/env node
// PROVADIA Sovereign Glass v5.0.2 (Block #36) — Remove Modeled Estimates Card 3 Verifier & Sealer
// File: /root/provadia-forge/scripts/verify_and_seal_v502_block36.mjs
//
// Modes:
//   --verify  : External live browser & DOM verification against https://provadiacoin.com/terminal/,
//               4K screenshot capture at pinned snapshot, and MASTER_V502_REMOVE_MODELED_CARD3_PROOF.json.
//   --seal    : Seals Block #36 using the exact pinned snapshot from MASTER_V502_REMOVE_MODELED_CARD3_PROOF.json,
//               updates .ICS to v5.0.2, updates journal.html, writes SHA256SUMS_V502.txt & RELEASE_MANIFEST_V502.json,
//               and syncs all artifacts to Google Drive with byte-for-byte SHA-256 read-backs.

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
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const REPO_ROOT = '/root/provadia-forge';
const V502_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v502_remove_modeled_estimates_card');
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
const DRIVE_ICS_FILE_ID = '1APjpoMJiOOtZ4wbS6n8GdnRP_Ze-xxmy';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

async function launchCdpChrome({ debugPort, width, height, dpr = 2 }) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `prv-v502-cdp-${debugPort}-`));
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

  async function gotoWait(url, waitMs = 3000) {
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

async function runVerify() {
  fs.mkdirSync(V502_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const cb = `v502_${Date.now()}`;

  // 1. Static HTML source assertions
  const termHtml = fs.readFileSync(path.join(REPO_ROOT, 'terminal/index.html'), 'utf8');
  assert.equal(termHtml.includes('id="pnlCardCModeled"'), false, 'pnlCardCModeled must be absent from HTML');
  assert.equal(termHtml.includes('MODELED ESTIMATES ONLY'), false, 'MODELED ESTIMATES ONLY must be absent from HTML');
  assert.equal(termHtml.includes('14-Day Modeled Backtest Estimate'), false, '14-Day Modeled Backtest Estimate must be absent from HTML');

  // 2. Write & verify v5.0.2 .ICS calendar parity
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  const icsText = buildSovereignAuditAndMacroIcsText('5.0.2');
  fs.writeFileSync(DEFAULT_ICS_FILE_PATH, icsText, 'utf8');
  fs.writeFileSync(repoIcsPath, icsText, 'utf8');
  assert.equal(sha256File(DEFAULT_ICS_FILE_PATH), sha256File(repoIcsPath));
  assert.equal(
    icsText.includes('PRODID:-//PROVADIA Sovereign Glass v5.0.2//Audit & Macro Schedule//EN') &&
      icsText.includes('X-WR-CALNAME:PROVADIA Sovereign Glass — Audit & Macro Calendar (v5.0.2)') &&
      !icsText.includes('v5.0.1') &&
      !icsText.includes('v4.9.0'),
    true,
    'ICS inside label must read v5.0.2'
  );

  // 3. External live DOM verification & 4K proof capture on https://provadiacoin.com/terminal/
  const shotTop = path.join(V502_DIR, 'v502_terminal_top_2card_scoreboard_zero_modeled_card3_4k.png');
  let liveDomCheck = null;

  const desktop = await launchCdpChrome({ debugPort: 9522, width: 1920, height: 1080, dpr: 2 });
  try {
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=${cb}`, 3200);
    for (let i = 0; i < 30; i++) {
      const ready = await desktop.evalJs(`Boolean(
        window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT &&
        document.querySelectorAll('#streamsGrid .stream-card').length === 11
      )`);
      if (ready) break;
      await sleep(300);
    }

    await desktop.evalJs(`(async () => {
      window.__V501_PAUSE_CLIENT_POLL = true;
      window.__V501_FREEZE_PINNED_RENDER = false;
      await window.refreshAllPanelsLiveV400(true);
      window.__V501_FREEZE_PINNED_RENDER = true;
      window.scrollTo({ top: 0, behavior: 'instant' });
    })()`);
    await sleep(350);

    liveDomCheck = await desktop.evalJs(`(() => {
      const pin = window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT;
      const topCards = Array.from(document.querySelectorAll('#topPnlScoreboardBar .pnl-card'));
      const gridCols = getComputedStyle(document.querySelector('#topPnlScoreboardBar .top-pnl-grid')).gridTemplateColumns.trim().split(/\\s+/);
      const bodyText = document.body.innerText || '';
      const runningCards = document.querySelectorAll('#streamsGrid .stream-card:not(.off)').length;
      const totalCards = document.querySelectorAll('#streamsGrid .stream-card').length;
      return {
        pinnedSnapshot: pin,
        cardCExistsInDom: Boolean(document.getElementById('pnlCardCModeled') || document.getElementById('pnlCardCEstimateLine')),
        modeledEstimatesHeaderInPageText: bodyText.includes('MODELED ESTIMATES ONLY'),
        modeledBacktestEstimateInPageText: bodyText.includes('14-Day Modeled Backtest Estimate'),
        illustrativeForecastBadgeInPageText: bodyText.includes('ILLUSTRATIVE FORECAST — NOT REALIZED CASH'),
        topScoreboardCardsCount: topCards.length,
        topScoreboardCardIds: topCards.map(c => c.id),
        topScoreboardComputedColumnsCount: gridCols.length,
        bossControlsPresent: Boolean(document.getElementById('terminalBossFirstCreationCard') && document.getElementById('bossSinglePasswordField')),
        contracts22Present: bodyText.includes('22/22 Bytecode Live on 777111'),
        officialCoinMintPresent: bodyText.includes('9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump'),
        runningStreamsCount: runningCards,
        totalStreamCardsCount: totalCards,
        everyCounterTies: pin.closedFills + pin.savedVetoes === pin.totalMoves,
      };
    })()`);

    assert.equal(liveDomCheck.cardCExistsInDom, false, 'Card 3 must not exist in DOM');
    assert.equal(liveDomCheck.modeledEstimatesHeaderInPageText, false, 'MODELED ESTIMATES ONLY must be absent from rendered page');
    assert.equal(liveDomCheck.modeledBacktestEstimateInPageText, false, '14-Day Modeled Backtest Estimate must be absent');
    assert.equal(liveDomCheck.illustrativeForecastBadgeInPageText, false, 'ILLUSTRATIVE FORECAST badge must be absent');
    assert.equal(liveDomCheck.topScoreboardCardsCount, 2, 'Top scoreboard must have strictly 2 cards');
    assert.deepEqual(liveDomCheck.topScoreboardCardIds, ['pnlCardAPaper', 'pnlCardBReal']);
    assert.equal(liveDomCheck.topScoreboardComputedColumnsCount, 2, 'Top scoreboard grid must render 2 balanced columns');
    assert.equal(liveDomCheck.bossControlsPresent, true);
    assert.equal(liveDomCheck.contracts22Present, true);
    assert.equal(liveDomCheck.officialCoinMintPresent, true);
    assert.equal(liveDomCheck.runningStreamsCount, 3);
    assert.equal(liveDomCheck.totalStreamCardsCount, 11);
    assert.equal(liveDomCheck.everyCounterTies, true);

    await desktop.capturePng(shotTop);
    fs.copyFileSync(shotTop, path.join(ARTIFACT_DIR, path.basename(shotTop)));
  } finally {
    await desktop.close();
  }

  const proofDoc = {
    schema: 'PROVADIA_MASTER_V502_REMOVE_MODELED_CARD3_PROOF',
    version: '5.0.2',
    verifiedAtUtc: new Date().toISOString(),
    publicUrlVerified: `${PUBLIC_BASE}/terminal/`,
    apiBaseVerified: API_BASE,
    allChecksPassed: true,
    card3RemovedCompletely: {
      pnlCardCModeledInDom: liveDomCheck.cardCExistsInDom,
      modeledEstimatesHeaderInPageText: liveDomCheck.modeledEstimatesHeaderInPageText,
      modeledBacktestEstimateInPageText: liveDomCheck.modeledBacktestEstimateInPageText,
      illustrativeForecastBadgeInPageText: liveDomCheck.illustrativeForecastBadgeInPageText,
      topScoreboardCardsCount: liveDomCheck.topScoreboardCardsCount,
      topScoreboardCardIds: liveDomCheck.topScoreboardCardIds,
      topScoreboardComputedColumnsCount: liveDomCheck.topScoreboardComputedColumnsCount,
    },
    untouchedSystemsVerifiedIntact: {
      pinnedAtomicBookSnapshot: liveDomCheck.pinnedSnapshot,
      runningStreamsCount: liveDomCheck.runningStreamsCount,
      totalStreamCardsCount: liveDomCheck.totalStreamCardsCount,
      everyCounterTies: liveDomCheck.everyCounterTies,
      bossControlsPresent: liveDomCheck.bossControlsPresent,
      contracts22Present: liveDomCheck.contracts22Present,
      officialCoinMintPresent: liveDomCheck.officialCoinMintPresent,
    },
    icsCalendarV502Sha256: sha256File(repoIcsPath),
    screenshot4k: shotTop,
    credit: 'A PROVADIA Production.',
  };

  const outPath = path.join(V502_DIR, 'MASTER_V502_REMOVE_MODELED_CARD3_PROOF.json');
  fs.writeFileSync(outPath, JSON.stringify(proofDoc, null, 2), 'utf8');
  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: 'verify',
        version: '5.0.2',
        pinnedSnapshotUtc: liveDomCheck.pinnedSnapshot.bookSnapshotAtUtc,
        walletExact4: liveDomCheck.pinnedSnapshot.walletExact4,
        netFormatted: liveDomCheck.pinnedSnapshot.netFormatted,
        closedFills: liveDomCheck.pinnedSnapshot.closedFills,
        savedVetoes: liveDomCheck.pinnedSnapshot.savedVetoes,
        totalMoves: liveDomCheck.pinnedSnapshot.totalMoves,
        topScoreboardCardsCount: liveDomCheck.topScoreboardCardsCount,
        cardCExistsInDom: liveDomCheck.cardCExistsInDom,
        screenshot4k: shotTop,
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
  return 'gdrive';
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
  const gdriveBin = resolveGdriveBin();
  const masterProofPath = path.join(V502_DIR, 'MASTER_V502_REMOVE_MODELED_CARD3_PROOF.json');
  const shotTop = path.join(V502_DIR, 'v502_terminal_top_2card_scoreboard_zero_modeled_card3_4k.png');
  assert.equal(fs.existsSync(masterProofPath) && fs.existsSync(shotTop), true, 'Run --verify first');
  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  const pin = masterDoc.untouchedSystemsVerifiedIntact.pinnedAtomicBookSnapshot;
  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 35);

  let b36;
  if (preLines.length >= 36 && JSON.parse(preLines[35]).blockType?.startsWith('V502_')) {
    b36 = JSON.parse(preLines[35]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType: 'V502_REMOVE_MODELED_ESTIMATES_CARD3_ZERO_FORECAST_SCOREBOARD_SEAL',
        summary:
          `v5.0.2 Remove Modeled Estimates Card Seal (Pinned Book Snapshot ${pin.bookSnapshotAtUtc}): ` +
          `Removed Card 3 ("3. MODELED ESTIMATES ONLY" / "14-Day Modeled Backtest Estimate: +$1.86 (+6.26%)") completely from the terminal; ` +
          `top scoreboard now displays strictly actualized ledgers (Card 1 Active $100.00 Paper Wallet ${pin.walletExact4}, Net ${pin.netFormatted}, ` +
          `Closed Fills ${pin.closedFills} + Saved Vetoes ${pin.savedVetoes} = Total Moves ${pin.totalMoves}; Card 2 Real Money Trade P&L $0.00). ` +
          `3 running streams, Boss controls, 22 contracts, and Official Coin verified untouched; .ICS aligned to v5.0.2.`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '5.0.2',
          codeCommitSha,
          pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
          walletExact4: pin.walletExact4,
          netFormatted: pin.netFormatted,
          closedFills: pin.closedFills,
          savedVetoes: pin.savedVetoes,
          totalMoves: pin.totalMoves,
          card3RemovedCompletely: true,
          topScoreboardCardsCount: 2,
          icsInsideLabelVersion: 'v5.0.2',
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b36 = JSON.parse(postLines[35]);
  }

  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const finalIcsText = fs.readFileSync(repoIcsPath, 'utf8');
  assert.equal(finalIcsText.includes('v5.0.2') && !finalIcsText.includes('v5.0.1'), true);
  const finalIcsSha = sha256File(repoIcsPath);

  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #36 (v5.0.2)')) {
      jHtml = jHtml.replace(/Blocks <code>#18<\/code> &rarr; <code>#35<\/code>/g, 'Blocks <code>#18</code> &rarr; <code>#36</code>');
      jHtml = jHtml.replace(/BLOCK #28 &rarr; BLOCK #35/g, 'BLOCK #28 &rarr; BLOCK #36');
      const b36Short = `${b36.blockSha256.slice(0, 16)}...${b36.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #35 \(v5\.0\.1\):<\/strong>[\s\S]*?aligned to v5\.0\.1\.)/,
        `$1<br><br>\n        <strong>Block #36 (v5.0.2):</strong> <code>${b36Short}</code> — Removed Card 3 ("MODELED ESTIMATES ONLY / 14-Day Modeled Backtest Estimate") completely from the terminal so the scoreboard displays strictly real after-costs Paper and Real Money ledgers (pinned snapshot ${pin.bookSnapshotAtUtc}, 3 running streams untouched, .ICS aligned to v5.0.2).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  const trackedRelFiles = [
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'journal.html',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v502_remove_modeled_estimates_card/MASTER_V502_REMOVE_MODELED_CARD3_PROOF.json',
    'proofs/v25_quant/v502_remove_modeled_estimates_card/v502_terminal_top_2card_scoreboard_zero_modeled_card3_4k.png',
  ];

  const manifestEntries = trackedRelFiles.map((rel) => {
    const abs = path.join(REPO_ROOT, rel);
    return { path: rel, bytes: fs.statSync(abs).size, sha256: sha256File(abs) };
  });
  const sha256SumsTxt = manifestEntries.map((e) => `${e.sha256}  ${e.path}`).join('\n') + '\n';
  const sha256SumsPath = path.join(V502_DIR, 'SHA256SUMS_V502.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const releaseManifestPath = path.join(V502_DIR, 'RELEASE_MANIFEST_V502.json');
  fs.writeFileSync(
    releaseManifestPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_RELEASE_MANIFEST_V502',
        version: '5.0.2',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        pinnedBookNumbers: pin,
        codeCommitSha,
        icsCalendarVersionLabel: 'v5.0.2',
        icsCalendarExactSha256: finalIcsSha,
        hashChainBlockIndex: b36.blockIndex,
        hashChainPrevBlockSha256: b36.prevBlockSha256,
        hashChainBlockSha256: b36.blockSha256,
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
  if (!existingVersions.has('5.0.2')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 36,
        version: '5.0.2',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b36.blockIndex,
        prevBlockSha256: b36.prevBlockSha256,
        blockSha256: b36.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v502_remove_modeled_estimates_card/RELEASE_MANIFEST_V502.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v502_remove_modeled_estimates_card/SHA256SUMS_V502.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b36.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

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

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v502-drive-'));
  const vaultUploads = [];
  const syncDeskUploads = [];
  let canonicalIcsReadback = null;
  try {
    canonicalIcsReadback = uploadOrUpdateAndVerifyReadback({
      localPath: repoIcsPath,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: DRIVE_ICS_FILE_ID,
      tmpDir,
    });
    assert.equal(canonicalIcsReadback.readbackSha256, finalIcsSha);

    const vaultByName = new Map(listFolderItems(DEDICATED_VAULT_FOLDER_ID).map((f) => [f.name, f.id]));
    for (const fp of [masterProofPath, sha256SumsPath, releaseManifestPath, repoIcsPath, ledgerPath, repoHashChainCopy, shotTop]) {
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
    for (const fp of [masterProofPath, sha256SumsPath, releaseManifestPath, shotTop]) {
      syncDeskUploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
          existingFileId: syncByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  fs.writeFileSync(
    path.join(V502_DIR, 'GOOGLE_DRIVE_V502_READBACK_RECEIPT.json'),
    JSON.stringify(
      {
        schema: 'PROVADIA_V502_BLOCK36_SEAL_AND_DRIVE_READBACK_RECEIPT',
        version: '5.0.2',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        blockIndex: b36.blockIndex,
        prevBlockSha256: b36.prevBlockSha256,
        blockSha256: b36.blockSha256,
        icsCalendarVersionLabel: 'v5.0.2',
        icsCalendarExactSha256: finalIcsSha,
        canonicalDriveIcsReadback: canonicalIcsReadback,
        dedicatedVaultUploadsCount: vaultUploads.length,
        sharedSyncDeskUploadsCount: syncDeskUploads.length,
        allReadbacksExactMatch: true,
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
        version: '5.0.2',
        blockIndex: b36.blockIndex,
        blockSha256: b36.blockSha256,
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        icsSha256: finalIcsSha,
        vaultUploads: vaultUploads.length,
        syncDeskUploads: syncDeskUploads.length,
        allReadbacksExactMatch: true,
      },
      null,
      2
    )
  );
}

const mode = process.argv.includes('--seal') ? 'seal' : 'verify';
(mode === 'seal' ? runSeal() : runVerify()).catch((err) => {
  console.error(`V502 ${mode.toUpperCase()} FAILED:`, err);
  process.exit(1);
});
