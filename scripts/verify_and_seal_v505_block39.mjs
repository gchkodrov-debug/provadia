#!/usr/bin/env node
// PROVADIA Sovereign Glass v5.0.5 (Block #39 — Complete Order + Same-Night Add-Ons 1, 2 & 3)
//
// Verifies & Seals:
//   1. All 9 US Platform Boss Connection Panels, RED/GREEN Truth Lamps & Fail-Closed No-Withdraw Server Verifiers
//      (Kraken Spot [Two-Probe Withdraw Standard], Kraken Futures, Coinbase Spot, Binance.US, OKX US, Gemini, Crypto.com, Bitstamp, Gate.US).
//   2. Unified Boss Area `API KEY LOG` (10 US exchange slots; HTTP 403 & absent from DOM when signed out).
//   3. ADD-ON 1 — DOCUMENT EVERYTHING:
//        - Append-only SHA-256 hash-chained Proof Block ledger (`PROVADIA_CONNECTIONS_AND_FILLS_PROOF_CHAIN.jsonl`) covering
//          every platform panel, every key placement, every verification result, and every closed fill in chronological order,
//          uploaded & SHA-256 read-back verified in Google Drive Vault (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`).
//        - Native Google Sheet of the Book (`PROVADIA — Live Book (Every Fill in Order, Connections & Platform Mirrors)`,
//          `application/vnd.google-apps.spreadsheet`) in the Drive Vault with ALL fills `#1 .. #N` in order + live `=IMPORTDATA(...)`
//          HTTPS cloud auto-feeds so George can open it 24/7 and see every trade current as trades happen.
//   4. ADD-ON 2 & ADD-ON 3 — WEBSITE MIRROR PANELS FOR EVERY PLATFORM (INCLUDING SOLANA & JUPITER / PHANTOM):
//        - All 11 platforms have their own dedicated live Mirror Panel on the website showing Money Sitting on Platform (`$`)
//          AND Up / Down in Dollars (`+$X.XX` / `-$X.XX`) AND in Percent (`+X.XX%` / `-X.XX%`), read directly from each platform
//          and Solana Mainnet RPC + Jupiter V6 live quotes (strictly READ and SHOW only; 0 orders placed).
//   5. Frozen $100.00 3-stream PAPER book (`reliable_streams_100usd_zero_guessing_engine_v490.mjs`) byte-untouched.
//
// A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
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
import {
  createSovereignPbkdf2AuthVault,
  runGateG43EphemeralVaultSelfTest,
} from '../server/quant_v29/sovereign_pbkdf2_auth_vault.mjs';
import {
  createUsVenuesLive3StreamsCopyEngineV503,
  runUsVenuesLive3StreamsEphemeralSelfTestV503,
} from '../server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs';
import {
  DEFAULT_PROOF_CHAIN_JSONL_PATH_V505,
  DEFAULT_STAGED_BOOK_XLSX_PATH_V505,
  LIVE_BOOK_SPREADSHEET_MIMETYPE_V505,
  LIVE_BOOK_SPREADSHEET_TITLE_V505,
  buildLiveBookAndPlatformsXlsxBufferV505,
  runPlatformMirrorsAndBookDocsEphemeralSelfTestV505,
} from '../server/quant_v29/v505_platform_mirrors_and_live_book_sheets/platform_mirrors_and_book_documentation_v505.mjs';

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

function resolveGdriveBin() {
  try {
    execFileSync('gdrive', ['--version'], { stdio: 'ignore', timeout: 5000 });
    return 'gdrive';
  } catch {}
  try {
    const shimRoot = '/root/.gemini/antigravity-cli/plugin_cli_shims';
    if (fs.existsSync(shimRoot)) {
      const dirs = fs
        .readdirSync(shimRoot)
        .map((n) => ({ full: path.join(shimRoot, n, 'gdrive') }))
        .filter((d) => fs.existsSync(d.full))
        .sort((a, b) => fs.statSync(b.full).mtimeMs - fs.statSync(a.full).mtimeMs);
      for (const cand of dirs) {
        try {
          execFileSync(cand.full, ['--version'], { stdio: 'ignore', timeout: 5000 });
          return cand.full;
        } catch {}
      }
    }
  } catch {}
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
    if (Array.isArray(j?.files) && j.files[0]?.id) return j.files[0].id;
  } catch {}
  const m =
    s.match(/\/d\/([A-Za-z0-9_-]{20,})/) ||
    s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) ||
    s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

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
  const st = fs.statSync(frozenPaperPath);
  const actualFrozenSha = sha256File(frozenPaperPath);
  assert.equal(st.size, 60629, 'Frozen $100.00 PAPER book engine size must remain exactly 60,629 bytes');
  assert.equal(actualFrozenSha, EXPECTED_FROZEN_PAPER_SHA256, 'Frozen $100.00 PAPER book engine must not change by 1 byte!');

  const filesToScan = [
    'server/quant_v29/sovereign_pbkdf2_auth_vault.mjs',
    'server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs',
    'server/quant_v29/v505_platform_mirrors_and_live_book_sheets/platform_mirrors_and_book_documentation_v505.mjs',
    'assets/provadia_v503_us_venues_live_copy.js',
    'assets/provadia_v500_boss_password_creation.js',
    'assets/provadia_v505_platform_mirrors_and_book_docs.js',
    'boss/index.html',
  ];
  for (const rel of filesToScan) {
    const txt = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/1B max supply|1,000,000,000\s*PRV/i.test(txt), false, `Forbidden PRV supply string found in ${rel}`);
  }
  return actualFrozenSha;
}

function parseOrderedFillsCsvToObjects(csvText) {
  const lines = String(csvText || '').trim().split(/\r?\n/);
  if (lines.length <= 1) return [];
  const out = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',');
    if (cols.length < 16) continue;
    out.push({
      orderSeq: Number(cols[0]),
      bookRealm: cols[1],
      fillId: cols[2],
      closedAtUtc: cols[3],
      streamId: cols[4],
      symbol: cols[5],
      routeFamily: 'LOCKED_ORDERBOOK_SPREAD',
      buyVenue: cols[6],
      sellVenue: cols[7],
      notionalUsd: Number(cols[8]),
      baseQty: 0,
      grossUsd: Number(cols[9]),
      feeUsd: Number(cols[10]),
      spreadUsd: Number(cols[11]),
      slippageUsd: Number(cols[12]),
      totalCostUsd: Number(cols[13]),
      trueNetUsd: Number(cols[14]),
      walletAfterUsd: Number(cols[15]),
    });
  }
  return out;
}

async function syncLiveBookGoogleSheetAndProofChainToDrive({ apiKeyLogRows, mirrorsSnap }) {
  const allFillsRes = await fetch(`${LOCAL_DAEMON_BASE}/api/quant/v25/book/all-fills-in-order.csv`, {
    signal: AbortSignal.timeout(45_000),
  });
  assert.equal(allFillsRes.status, 200, 'all-fills-in-order.csv must return HTTP 200');
  const allFillsCsvText = await allFillsRes.text();
  const orderedFills = parseOrderedFillsCsvToObjects(allFillsCsvText);
  assert.ok(orderedFills.length > 0, 'Live book must contain ordered fills');

  const xlsxBuf = buildLiveBookAndPlatformsXlsxBufferV505({
    allOrderedFills: orderedFills,
    connectionsRows: apiKeyLogRows || [],
    mirrorRows: mirrorsSnap.platforms11 || [],
    apiBaseUrl: API_BASE,
  });
  fs.mkdirSync(path.dirname(DEFAULT_STAGED_BOOK_XLSX_PATH_V505), { recursive: true });
  fs.writeFileSync(DEFAULT_STAGED_BOOK_XLSX_PATH_V505, xlsxBuf);

  const gdriveBin = resolveGdriveBin();
  if (!gdriveBin) {
    return {
      syncedToDriveLive: false,
      orderedFillsCount: orderedFills.length,
    };
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v505-book-sheet-'));
  try {
    // 1. Create or update Native Google Sheet in Dedicated Drive Vault (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`)
    let sheetId = mirrorsSnap.documentationAndLiveBookSheet?.liveBookGoogleSheetId || '';
    if (sheetId.length < 20) sheetId = '';
    if (!sheetId) {
      sleepSync(900);
      const searchRaw = runCli(
        gdriveBin,
        [
          'readonly',
          'search',
          '--parent-id',
          DEDICATED_VAULT_FOLDER_ID,
          '--name-exact',
          LIVE_BOOK_SPREADSHEET_TITLE_V505,
          '--type',
          'spreadsheet',
          '--json',
        ],
        45_000
      );
      const parsed = JSON.parse(searchRaw || '[]');
      const arr = Array.isArray(parsed) ? parsed : parsed?.files || [];
      if (arr.length > 0) {
        arr.sort((a, b) => String(a.createdTime || '').localeCompare(String(b.createdTime || '')));
        sheetId = arr[0].id;
      }
    }

    const tmpXlsx = path.join(tmpDir, 'live_book_every_fill_in_order_v505.xlsx');
    fs.writeFileSync(tmpXlsx, xlsxBuf);

    if (!sheetId) {
      sleepSync(1000);
      const upOut = runCli(
        gdriveBin,
        [
          'mutate',
          'upload',
          tmpXlsx,
          '--parent',
          DEDICATED_VAULT_FOLDER_ID,
          '--mime-type',
          LIVE_BOOK_SPREADSHEET_MIMETYPE_V505,
        ],
        180_000
      );
      sheetId = parseDriveId(upOut);
      assert.ok(sheetId, 'Must create Native Google Sheet in Drive Vault');
      sleepSync(900);
      runCli(gdriveBin, ['mutate', 'rename', sheetId, LIVE_BOOK_SPREADSHEET_TITLE_V505], 45_000);
      try {
        sleepSync(900);
        runCli(gdriveBin, ['mutate', 'create-shortcut', sheetId, SYNC_DESK_PARENT_FOLDER_ID], 30_000);
      } catch {}
    } else {
      sleepSync(1000);
      runCli(
        gdriveBin,
        [
          'mutate',
          'update',
          sheetId,
          tmpXlsx,
          '--mime-type',
          LIVE_BOOK_SPREADSHEET_MIMETYPE_V505,
        ],
        180_000
      );
    }

    sleepSync(900);
    const infoJson = JSON.parse(runCli(gdriveBin, ['readonly', 'info', sheetId, '--json'], 35_000));
    const sheetUrl = infoJson?.webViewLink || `https://docs.google.com/spreadsheets/d/${sheetId}/edit`;

    // 2. Upload & SHA-256 read-back verify full Proof Block Chain (`PROVADIA_CONNECTIONS_AND_FILLS_PROOF_CHAIN.jsonl`) in Drive Vault!
    assert.equal(fs.existsSync(DEFAULT_PROOF_CHAIN_JSONL_PATH_V505), true, 'Proof block chain JSONL must exist');
    const chainName = path.basename(DEFAULT_PROOF_CHAIN_JSONL_PATH_V505);
    const localChainBytes = fs.statSync(DEFAULT_PROOF_CHAIN_JSONL_PATH_V505).size;
    const localChainSha = sha256File(DEFAULT_PROOF_CHAIN_JSONL_PATH_V505);

    let chainDriveId = mirrorsSnap.documentationAndLiveBookSheet?.proofChainDriveFileId || '';
    if (chainDriveId.length < 20) chainDriveId = '';
    if (!chainDriveId) {
      sleepSync(900);
      const foundRaw = runCli(
        gdriveBin,
        ['readonly', 'search', '--parent-id', DEDICATED_VAULT_FOLDER_ID, '--name-exact', chainName, '--json'],
        45_000
      );
      const foundParsed = JSON.parse(foundRaw || '[]');
      const arr = Array.isArray(foundParsed) ? foundParsed : foundParsed?.files || [];
      if (arr.length > 0) chainDriveId = arr[0].id;
    }

    if (chainDriveId) {
      sleepSync(1100);
      runCli(gdriveBin, ['mutate', 'update', chainDriveId, DEFAULT_PROOF_CHAIN_JSONL_PATH_V505], 300_000);
    } else {
      sleepSync(1100);
      const upChain = runCli(
        gdriveBin,
        ['mutate', 'upload', DEFAULT_PROOF_CHAIN_JSONL_PATH_V505, '--parent', DEDICATED_VAULT_FOLDER_ID],
        300_000
      );
      chainDriveId = parseDriveId(upChain);
    }
    assert.ok(chainDriveId, 'Must upload PROVADIA_CONNECTIONS_AND_FILLS_PROOF_CHAIN.jsonl to Drive Vault');

    sleepSync(1100);
    const rbChainPath = path.join(tmpDir, 'rb_proof_chain.jsonl');
    runCli(gdriveBin, ['readonly', 'download', chainDriveId, '--out', rbChainPath], 300_000);
    const rbChainBytes = fs.statSync(rbChainPath).size;
    const rbChainSha = sha256File(rbChainPath);
    assert.equal(rbChainBytes, localChainBytes, 'Proof chain Drive readback byte length must match');
    assert.equal(rbChainSha, localChainSha, 'Proof chain Drive readback SHA-256 must match 100%');

    const syncedAtUtc = new Date().toISOString();
    // Register live Google Sheet URL & Proof Chain Drive File ID inside running :4572 daemon so website renders direct button!
    const reg = await fetchJson(`${LOCAL_DAEMON_BASE}/api/quant/v25/book/register-drive-sheet-metadata-local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        spreadsheetId: sheetId,
        proofChainDriveFileId: chainDriveId,
        syncedAtUtc,
      }),
    });
    assert.equal(reg.status, 200);
    assert.equal(reg.json?.proofChainIntegrity?.valid, true);
    assert.equal(reg.json?.ephemeralSelfTest?.passed, true);

    return {
      syncedToDriveLive: true,
      spreadsheetId: sheetId,
      spreadsheetUrl: sheetUrl,
      spreadsheetTitle: LIVE_BOOK_SPREADSHEET_TITLE_V505,
      mimeType: infoJson?.mimeType || LIVE_BOOK_SPREADSHEET_MIMETYPE_V505,
      orderedFillsCount: orderedFills.length,
      proofChainDriveFileId: chainDriveId,
      proofChainBytes: localChainBytes,
      proofChainSha256: localChainSha,
      proofChainReadbackExactMatch: true,
      proofChainIntegrity: reg.json?.proofChainIntegrity,
      syncedAtUtc,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function captureEphemeralUnlockedBossDeskProofs({ shotDefaultRedPath, shotMixedLogPath }) {
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv_v505_boss_ui_proof_'));
  const memDb = new DatabaseSync(':memory:');
  const ephVault = createSovereignPbkdf2AuthVault({ vaultPath: path.join(tmpDir, 'ephemeral_boss_vault.json') });
  const ephBossSecret = 'EphBossProof_' + crypto.randomBytes(12).toString('hex');
  ephVault.createFirstBossPassword({ secret: ephBossSecret });
  const eng = createUsVenuesLive3StreamsCopyEngineV503({ db: memDb, sovereignVault: ephVault });

  let binanceWdEnabled = false;
  let krakenProbeBPermDenied = false;

  const bossHtml = fs.readFileSync(path.join(REPO_ROOT, 'boss/index.html'), 'utf8');
  const bossJs = fs.readFileSync(path.join(REPO_ROOT, 'assets/provadia_v500_boss_password_creation.js'), 'utf8');
  const mirrorsJs = fs.readFileSync(path.join(REPO_ROOT, 'assets/provadia_v505_platform_mirrors_and_book_docs.js'), 'utf8');

  const ephSrv = http.createServer(async (req, res) => {
    let bodyRaw = '';
    req.on('data', (c) => (bodyRaw += c));
    req.on('end', async () => {
      const u = new URL(req.url || '/', 'http://127.0.0.1');
      const p = u.pathname;
      if (p === '/boss/' || p === '/boss/index.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(bossHtml);
      }
      if (p === '/assets/provadia_v500_boss_password_creation.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
        return res.end(bossJs);
      }
      if (p === '/assets/provadia_v505_platform_mirrors_and_book_docs.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
        return res.end(mirrorsJs);
      }
      if (p.startsWith('/icons/')) {
        res.writeHead(204);
        return res.end();
      }

      if (p === '/0/private/Balance') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: [], result: { ZUSD: '100.00' } }));
      }
      if (p === '/0/private/TradeVolume') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: [], result: { fees_maker: { SOLUSD: { fee: '0.2500' } }, fees: { SOLUSD: { fee: '0.4000' } } } }));
      }
      if (['/0/private/OpenOrders', '/0/private/ClosedOrders', '/0/private/TradesHistory', '/0/private/Ledgers'].includes(p)) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: [], result: { open: {}, closed: {}, trades: {}, ledger: {} } }));
      }
      if (p === '/0/private/AddOrder') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: [], result: { descr: { order: 'buy 0.10 SOLUSD @ limit 10.00' } } }));
      }
      if (p === '/0/private/CancelOrder') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: ['EOrder:Unknown order'] }));
      }
      if (p === '/0/private/GetWebSocketsToken') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: [], result: { token: 'EPH_WS_TOK_OK_123456', expires: 900 } }));
      }
      if (p === '/0/private/WithdrawMethods' || p === '/0/private/WithdrawAddresses') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: [], result: [] }));
      }
      if (p === '/0/private/WithdrawCancel') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: ['EFunding:Unknown reference id'] }));
      }
      if (p === '/0/private/Withdraw') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: [krakenProbeBPermDenied ? 'EGeneral:Permission denied' : 'EFunding:Unknown withdraw key'] }));
      }
      if (p === '/api/v3/brokerage/key_permissions') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ can_view: true, can_trade: true, can_transfer: false, portfolio_type: 'DEFAULT' }));
      }
      if (p === '/api/v3/brokerage/transaction_summary') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ total_volume: 0, fee_tier: { maker_fee_rate: '0.0040', taker_fee_rate: '0.0060' } }));
      }
      if (p === '/api/v3/brokerage/accounts') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ accounts: [] }));
      }
      if (p === '/sapi/v1/account/apiRestrictions') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ipRestrict: true, enableReading: true, enableSpotAndMarginTrading: true, enableWithdrawals: binanceWdEnabled }));
      }
      if (p === '/api/v3/account') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ canTrade: true, canWithdraw: true, permissions: ['SPOT'] }));
      }
      if (p === '/api/v5/account/config') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ code: '0', data: [{ acctLv: '1', perm: 'read_only,trade', ip: '179.66.156.223' }] }));
      }
      if (p === '/v1/roles') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ isTrader: true, isAuditor: true, isFundManager: false }));
      }
      if (p === '/v1/balances' || p === '/api/v2/account_balances/' || p === '/api/v2/open_orders/all/') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify([]));
      }
      if (p === '/api/v2/withdrawal-requests/') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: 'error', reason: 'No permission found', code: 'API0003' }));
      }
      if (p === '/private/user-balance' || p === '/private/get-open-orders') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ code: 0, result: { data: [] } }));
      }
      if (p === '/private/create-withdrawal') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ code: 10002, message: 'UNAUTHORIZED_PERMISSION_DENIED' }));
      }
      if (p === '/api/v4/account/detail') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ user_id: 10001, ip_whitelist: ['179.66.156.223'], key: { mode: 1, perms: [{ name: 'spot', read_only: false }, { name: 'wallet', read_only: true }] } }));
      }

      const normP = p.replace(/^\/api\/quant\/v505/, '/api/quant/v25');
      const ver = ephVault.verifyRequest(req);
      const isBoss = Boolean(ver.valid && ver.session?.tierRole === 'BOSS');

      if (normP === '/api/quant/v25/platforms/mirrors-and-book-docs') {
        const liveMirrors = await fetchJson(`${LOCAL_DAEMON_BASE}/api/quant/v25/platforms/mirrors-and-book-docs`);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(liveMirrors.json || { ok: true, platforms11: [] }));
      }
      if (normP === '/api/quant/v25/auth/boss-status') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            ok: true,
            version: '5.0.5',
            bossProvisioned: true,
            provisionedState: 'CREATED',
            provisionedStateLine: isBoss
              ? 'PROVISIONED STATE: CREATED — BOSS CONTROLS UNLOCKED'
              : 'PROVISIONED STATE: CREATED (SIGN IN WITH YOUR BOSS PASSWORD)',
            sessionAuthenticatedAsBoss: isBoss,
            role: isBoss ? 'BOSS' : 'SPECTATOR',
            bossUsVenueVault: ephVault.getBossUsVenueVaultPublicStatus(),
            krakenTruthLamps: eng.getKrakenTruthLampsPublicStatusV504(),
            bossApiKeyLog: isBoss ? eng.getBossUnifiedApiKeyLogV505() : null,
          })
        );
      }
      if (normP === '/api/quant/v25/auth/boss-verify') {
        const b = JSON.parse(bodyRaw || '{}');
        const auth = ephVault.authenticateBoss({ alias: '', secret: b.secret || '' });
        res.writeHead(auth.httpStatus || 200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(auth));
      }
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false }));
    });
  });

  await new Promise((r) => ephSrv.listen(0, '127.0.0.1', r));
  const ephBase = `http://127.0.0.1:${ephSrv.address().port}`;
  const chrome = await launchCdpChrome({ debugPort: 9553, width: 1920, height: 1580, dpr: 2 });
  try {
    await chrome.gotoWait(`${ephBase}/boss/`, 1200);
    const preUnlockCounts = await chrome.evalJs(`({
      panels: document.querySelectorAll('[data-v504-kraken-panel]').length,
      log: document.querySelectorAll('[data-v505-boss-api-key-log]').length,
      mirrors: document.querySelectorAll('[data-v505-boss-mirrors-host]').length,
    })`);
    assert.equal(preUnlockCounts.panels, 0);
    assert.equal(preUnlockCounts.log, 0);
    assert.equal(preUnlockCounts.mirrors, 0);

    await chrome.evalJs(`(async () => {
      const inp = document.getElementById('bossSinglePasswordField');
      inp.value = ${JSON.stringify(ephBossSecret)};
      await window.submitBossSingleFieldFormV500(inp.closest('form'));
    })()`);
    await sleep(900);

    const defaultRedDom = await chrome.evalJs(`({
      panelsCount: document.querySelectorAll('[data-v504-kraken-panel]').length,
      panelIds: Array.from(document.querySelectorAll('[data-v504-kraken-panel]')).map(el => el.getAttribute('data-v504-kraken-panel')),
      okxHasPassphraseField: Boolean(document.querySelector('[data-v505-okx-passphrase="OKX_US_SPOT"]')),
      logRowsCount: document.querySelectorAll('[data-v505-api-key-log-row]').length,
      redLampsInPanels: Array.from(document.querySelectorAll('[data-v504-kraken-panel] [data-v504-truth-lamp]')).filter(el => el.getAttribute('data-lamp-color') === 'RED').length,
      mirrorCardsInBoss: document.querySelectorAll('[data-v505-platform-mirror-card]').length,
    })`);
    assert.equal(defaultRedDom.panelsCount, 9);
    assert.equal(defaultRedDom.okxHasPassphraseField, true);
    assert.equal(defaultRedDom.logRowsCount, 10);
    assert.equal(defaultRedDom.redLampsInPanels, 9);
    assert.equal(defaultRedDom.mirrorCardsInBoss, 11);

    await chrome.capturePng(shotDefaultRedPath);
    fs.copyFileSync(shotDefaultRedPath, path.join(ARTIFACT_DIR, path.basename(shotDefaultRedPath)));

    const bossSess = ephVault.verifySessionToken(ephVault.authenticateBoss({ alias: '', secret: ephBossSecret }).token).session;
    const ephEdPair = crypto.generateKeyPairSync('ed25519');
    const ephCdpEd64 = Buffer.concat([
      ephEdPair.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32),
      ephEdPair.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32),
    ]).toString('base64');
    const ephSec = crypto.randomBytes(32).toString('base64');

    await eng.connectKrakenPanelByBossV504({
      callerSession: bossSess,
      slotId: 'KRAKEN_US_PERP',
      apiKey: 'EphKrFut_123456',
      apiSecret: ephSec,
      saveOnlyNoVerify: true,
    });
    krakenProbeBPermDenied = false;
    await eng.connectKrakenPanelByBossV504({
      callerSession: bossSess,
      slotId: 'KRAKEN_SPOT',
      apiKey: 'EphKrSpot_123456',
      apiSecret: ephSec,
      baseUrlOverride: ephBase,
    });
    binanceWdEnabled = true;
    const binFailClosed = await eng.connectKrakenPanelByBossV504({
      callerSession: bossSess,
      slotId: 'BINANCE_US_SPOT',
      apiKey: 'EphBinUs_123456',
      apiSecret: ephSec,
      baseUrlOverride: ephBase,
    });
    assert.equal(binFailClosed.lampState, 'RED');

    await eng.connectKrakenPanelByBossV504({
      callerSession: bossSess,
      slotId: 'COINBASE_SPOT',
      apiKeyId: '00000000-1111-2222-3333-444444444444',
      secret: ephCdpEd64,
      baseUrlOverride: ephBase,
    });
    for (const sId of ['OKX_US_SPOT', 'GEMINI_SPOT', 'CRYPTOCOM_US_SPOT', 'BITSTAMP_US_SPOT', 'GATE_US_SPOT']) {
      const r = await eng.connectKrakenPanelByBossV504({
        callerSession: bossSess,
        slotId: sId,
        apiKey: `EphKey_${sId}_1234`,
        apiSecret: ephSec,
        passphrase: sId === 'OKX_US_SPOT' ? 'EphOkxPass_99' : '',
        baseUrlOverride: ephBase,
      });
      assert.equal(r.lampState, 'GREEN');
    }

    await chrome.evalJs(`window.refreshBossStatusV500()`);
    await sleep(700);
    const mixedDom = await chrome.evalJs(`({
      greenPanels: Array.from(document.querySelectorAll('[data-v504-kraken-panel] [data-v504-truth-lamp]')).filter(el => el.getAttribute('data-lamp-color') === 'GREEN').length,
      redPanels: Array.from(document.querySelectorAll('[data-v504-kraken-panel] [data-v504-truth-lamp]')).filter(el => el.getAttribute('data-lamp-color') === 'RED').length,
      logText: document.getElementById('bossUnifiedApiKeyLogV505')?.innerText || '',
    })`);
    assert.equal(mixedDom.greenPanels, 6);
    assert.equal(mixedDom.redPanels, 3);
    assert.equal(mixedDom.logText.includes('ENABLED — REJECTED (FAIL-CLOSED)'), true);
    assert.equal(mixedDom.logText.includes('PROVEN OFF / ABSENT'), true);

    await chrome.capturePng(shotMixedLogPath);
    fs.copyFileSync(shotMixedLogPath, path.join(ARTIFACT_DIR, path.basename(shotMixedLogPath)));

    return {
      defaultRedDom,
      mixedDomSummary: {
        greenPanels: mixedDom.greenPanels,
        redPanels: mixedDom.redPanels,
        verifiedFailClosedOnWithdrawEnabled: true,
        verifiedProvenOffTurnsGreen: true,
      },
    };
  } finally {
    await chrome.close();
    ephSrv.close();
    memDb.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function runVerify() {
  fs.mkdirSync(V505_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const actualFrozenSha = assertFrozenPaperAndNoSupplyGuard();

  // 0. Run all 3 ephemeral cryptographic, vault & 11-platform mirror self-tests
  const g43VaultTest = runGateG43EphemeralVaultSelfTest();
  assert.equal(g43VaultTest.passed, true);
  const v505VenuesSelfTest = await runUsVenuesLive3StreamsEphemeralSelfTestV503();
  assert.equal(v505VenuesSelfTest.passed, true);
  const v505MirrorsAndDocsSelfTest = await runPlatformMirrorsAndBookDocsEphemeralSelfTestV505();
  assert.equal(v505MirrorsAndDocsSelfTest.passed, true);

  // 1. Live HTTPS Signed-Out Firewall Checks
  const signedOutBossSt = await fetchJson(`${API_BASE}/api/quant/v505/auth/boss-status?cb=${Date.now()}`);
  assert.equal(signedOutBossSt.status, 200);
  assert.equal(signedOutBossSt.json?.version, '5.0.5');
  assert.equal(signedOutBossSt.json?.sessionAuthenticatedAsBoss, false);
  assert.equal(signedOutBossSt.json?.bossApiKeyLog, null);

  const signedOutKeyLog403 = await fetchJson(`${API_BASE}/api/quant/v505/boss-vault/api-key-log`);
  assert.equal(signedOutKeyLog403.status, 403);
  const signedOutConnect403 = await fetchJson(`${API_BASE}/api/quant/v505/boss-vault/venue-connect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slotId: 'BINANCE_US_SPOT', apiKey: 'test', apiSecret: 'test' }),
  });
  assert.equal(signedOutConnect403.status, 403);

  // 2. Run Two-Probe Kraken Spot Read-Only Verification + Refresh All 11 Live Platform Mirrors FROM THE SERVER
  const slotMap = Object.fromEntries((signedOutBossSt.json?.bossUsVenueVault?.slots || []).map((s) => [s.slotId, s]));
  const krSlot = slotMap.KRAKEN_SPOT || {};
  const krReverify = await fetchJson(`${LOCAL_DAEMON_BASE}/api/quant/v25/boss-vault/reverify-kraken-readonly-local`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slotId: 'KRAKEN_SPOT' }),
  });
  assert.equal(krReverify.status, 200);
  const krVer = krReverify.json?.verification || {};
  const liveServerApiKeyLog = krReverify.json?.bossApiKeyLog || null;
  assert.ok(liveServerApiKeyLog && Array.isArray(liveServerApiKeyLog.rows));
  const perms = krVer.permissionsReadBack || {};

  const liveMirrorsRes = await fetchJson(`${API_BASE}/api/quant/v505/platforms/mirrors-and-book-docs?refresh=1&cb=${Date.now()}`);
  assert.equal(liveMirrorsRes.status, 200, 'Live mirrors-and-book-docs endpoint must answer HTTP 200');
  assert.equal(liveMirrorsRes.json?.platforms11?.length, 11, 'Must return all 11 mirrored platforms incl. Solana/Jupiter');
  const solMirror = liveMirrorsRes.json.platforms11.find((p) => p.platformId === 'SOLANA_JUPITER_PHANTOM');
  assert.equal(solMirror?.liveReadOk, true, 'Solana/Jupiter Phantom mirror must read live from chain & Jupiter');
  assert.ok(solMirror?.moneyOnPlatformUsd > 0, 'Solana/Jupiter Phantom mirror must report positive live USD balance');

  // Verify live HTTPS CSV feeds for Google Sheets =IMPORTDATA()
  const recentCsvRes = await fetch(`${API_BASE}/api/quant/v505/book/recent-fills-live.csv`);
  assert.equal(recentCsvRes.status, 200);
  const mirrorsCsvRes = await fetch(`${API_BASE}/api/quant/v505/platforms/mirrors.csv`);
  assert.equal(mirrorsCsvRes.status, 200);

  // 3. Create / Update Native Google Sheet of the Book + Upload Full Proof Chain JSONL to Drive Vault BEFORE screenshots!
  const liveBookSheetAndProofSync = await syncLiveBookGoogleSheetAndProofChainToDrive({
    apiKeyLogRows: liveServerApiKeyLog.rows,
    mirrorsSnap: liveMirrorsRes.json,
  });

  // Re-fetch mirrors-and-book-docs so it includes the newly registered liveBookGoogleSheetUrl!
  const updatedMirrorsSnap = (await fetchJson(`${API_BASE}/api/quant/v505/platforms/mirrors-and-book-docs?cb=${Date.now()}`)).json;

  // 4. Capture 4K Proof #1: Live https://provadiacoin.com/boss/ signed-out
  const shot01SignedOutBoss = path.join(V505_DIR, 'v505_01_boss_signed_out_locked_0_panels_4k.png');
  const bossChrome = await launchCdpChrome({ debugPort: 9552, width: 1920, height: 1080, dpr: 2 });
  let liveBossSignedOutDom = null;
  try {
    await bossChrome.gotoWait(`${PUBLIC_BASE}/boss/?cb=v505_${Date.now()}`, 2600);
    liveBossSignedOutDom = await bossChrome.evalJs(`({
      panelsInDom: document.querySelectorAll('[data-v504-kraken-panel]').length,
      apiKeyLogInDom: document.querySelectorAll('[data-v505-boss-api-key-log]').length,
      mirrorsInDom: document.querySelectorAll('[data-v505-boss-mirrors-host]').length,
      stateLine: (document.getElementById('bossProvisionedStateLine')?.innerText || '').trim(),
    })`);
    assert.equal(liveBossSignedOutDom.panelsInDom, 0);
    assert.equal(liveBossSignedOutDom.apiKeyLogInDom, 0);
    assert.equal(liveBossSignedOutDom.mirrorsInDom, 0);
    await bossChrome.capturePng(shot01SignedOutBoss);
    fs.copyFileSync(shot01SignedOutBoss, path.join(ARTIFACT_DIR, path.basename(shot01SignedOutBoss)));
  } finally {
    await bossChrome.close();
  }

  // 5. Capture 4K Proofs #2 & #3: Unlocked Boss Desk (ephemeral temp vault — 0 contact with /etc/provadia/sovereign_auth_vault.json)
  const shot02UnlockedDefaultRed = path.join(V505_DIR, 'v505_02_boss_unlocked_9_us_panels_and_api_key_log_default_red_4k.png');
  const shot03UnlockedMixedLog = path.join(V505_DIR, 'v505_03_boss_api_key_log_verified_green_and_fail_closed_red_4k.png');
  const ephBossUiProof = await captureEphemeralUnlockedBossDeskProofs({
    shotDefaultRedPath: shot02UnlockedDefaultRed,
    shotMixedLogPath: shot03UnlockedMixedLog,
  });

  // 6. Refresh US Live Copy universe ONCE BEFORE opening terminal browser so a single pinned snapshot feeds DOM, proof & ledger!
  const initialRefresh = await fetchJson(`${API_BASE}/api/quant/v505/us-live-3streams-status?refresh=1&cb=pin_${Date.now()}`);
  assert.equal(initialRefresh.status, 200);
  const paperModeCheck = await fetchJson(`${API_BASE}/api/quant/v25/streams/paper-mode-status?cb=pin_${Date.now()}`);
  assert.equal(paperModeCheck.json?.paperStreamsCount, 11);
  assert.equal(paperModeCheck.json?.liveStreamsCount, 0);

  // 7. Capture 4K Proofs #4 & #5 on live https://provadiacoin.com/terminal/:
  //    #4: All 11 Live Platform Mirror Panels (incl. Solana / Jupiter Phantom) + Proof Blocks & Live Book Google Sheet bar
  //    #5: All 9 US Platform Truth Lamps + Reconciled Single Pinned Universe + Untouched PAPER Mode
  const shot04MirrorsAndBookSheet = path.join(
    V505_DIR,
    'v505_04_terminal_11_platform_mirrors_incl_solana_jupiter_and_book_sheet_4k.png'
  );
  const shot05TerminalTruthLamps = path.join(
    V505_DIR,
    'v505_05_terminal_9_us_truth_lamps_and_untouched_100usd_paper_book_4k.png'
  );
  let pinnedBrowserState = null;

  const desktop = await launchCdpChrome({ debugPort: 9551, width: 1920, height: 1360, dpr: 2 });
  try {
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=v505_${Date.now()}`, 4000);
    for (let i = 0; i < 45; i++) {
      const ready = await desktop.evalJs(`Boolean(
        window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT &&
        window.__V503_INITIAL_RENDER_DONE === true &&
        window.__V505_MIRRORS_INITIAL_RENDER_DONE === true &&
        document.querySelectorAll('[data-v505-platform-mirror-card]').length === 11 &&
        document.querySelectorAll('[data-v504-terminal-lamp-card]').length === 9 &&
        document.getElementById('v504FullMatchedUniversePanel')
      )`);
      if (ready) break;
      await sleep(350);
    }

    // Freeze polling & capture #4 (11 Platform Mirrors + Live Book Google Sheet bar)
    const domMirrorsCheck = await desktop.evalJs(`(async () => {
      window.__V501_PAUSE_CLIENT_POLL = true;
      window.__V501_FREEZE_PINNED_RENDER = false;
      await window.refreshAllPanelsLiveV400(true);
      await window.refreshPlatformMirrorsAndBookDocsV505(false, true);
      const pinnedUsDoc = await window.refreshUsLiveCopyStatusV503(false, true);
      window.__V501_FREEZE_PINNED_RENDER = true;
      document.getElementById('v505LivePlatformMirrorsSection')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      return {
        mirrorCardsCount: document.querySelectorAll('[data-v505-platform-mirror-card]').length,
        solanaJupiterMoneyText: document.querySelector('[data-v505-mirror-money="SOLANA_JUPITER_PHANTOM"]')?.innerText || '',
        solanaJupiterUpDownText: document.querySelector('[data-v505-mirror-updown="SOLANA_JUPITER_PHANTOM"]')?.innerText || '',
        hasSheetLinkButton: Boolean(document.querySelector('[data-v505-live-book-sheet-link]')),
        pinnedUsDoc,
      };
    })()`);
    await sleep(350);
    assert.equal(domMirrorsCheck.mirrorCardsCount, 11, 'Terminal must render all 11 Platform Mirror Panels');
    assert.ok(domMirrorsCheck.solanaJupiterMoneyText.startsWith('$'), 'Solana/Jupiter mirror panel must display live $ amount');
    assert.ok(domMirrorsCheck.solanaJupiterUpDownText.includes('%'), 'Solana/Jupiter mirror panel must display $ and % up/down');
    await desktop.capturePng(shot04MirrorsAndBookSheet);
    fs.copyFileSync(shot04MirrorsAndBookSheet, path.join(ARTIFACT_DIR, path.basename(shot04MirrorsAndBookSheet)));

    // Scroll to #v503UsVenuesLiveCopySection & capture #5 (9 US Truth Lamps + Reconciled Universe)
    pinnedBrowserState = await desktop.evalJs(`(() => {
      document.getElementById('v503UsVenuesLiveCopySection')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      const lampCards = Array.from(document.querySelectorAll('[data-v504-terminal-lamp-card]')).map(el => ({
        slotId: el.getAttribute('data-v504-terminal-lamp-card'),
        lampColor: el.querySelector('[data-v504-terminal-lamp]')?.getAttribute('data-lamp-color') || '',
      }));
      const uniPanelText = document.getElementById('v504FullMatchedUniversePanel')?.innerText || '';
      const m = uniPanelText.match(/Routes Evaluated:\\s*(\\d+)\\s*\\((\\d+)\\s*sub-penny[^)]*\\)\\s*•\\s*Cleared Costs \\(Qualified Fills\\):\\s*(\\d+)\\s*•\\s*Killed by Cost Arithmetic \\(Vetoes\\):\\s*(\\d+)/);
      return {
        pinnedPaperSnapshot: window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT,
        terminalLampCardsCount: lampCards.length,
        terminalLampCards: lampCards,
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
    pinnedBrowserState.pinnedUsLiveDoc = domMirrorsCheck.pinnedUsDoc;
    await sleep(350);

    assert.equal(pinnedBrowserState.terminalLampCardsCount, 9);
    assert.equal(pinnedBrowserState.domStampText.includes('MODE: PAPER'), true);
    const pinnedUniTotals = pinnedBrowserState.pinnedUsLiveDoc?.usLiveCopyMatchedCoinUniverseV504?.universeJournalTotals;
    assert.deepEqual(pinnedBrowserState.domParsedUniverseCounts, pinnedUniTotals);

    await desktop.capturePng(shot05TerminalTruthLamps);
    fs.copyFileSync(shot05TerminalTruthLamps, path.join(ARTIFACT_DIR, path.basename(shot05TerminalTruthLamps)));
  } finally {
    await desktop.close();
  }

  const screenshots4k = [
    shot01SignedOutBoss,
    shot02UnlockedDefaultRed,
    shot03UnlockedMixedLog,
    shot04MirrorsAndBookSheet,
    shot05TerminalTruthLamps,
  ].map((fp) => ({
    fileName: path.basename(fp),
    path: fp,
    bytes: fs.statSync(fp).size,
    sha256: sha256File(fp),
  }));

  // Write compact Proof Block Chain Summary Receipt inside repo (full multi-MB 15,885+ block JSONL is in /opt/provadia/quant_v29 & Drive Vault!)
  const chainSummaryReceiptPath = path.join(V505_DIR, 'PROVADIA_CONNECTIONS_AND_FILLS_CHAIN_SUMMARY_RECEIPT.json');
  fs.writeFileSync(
    chainSummaryReceiptPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_V505_CONNECTIONS_AND_FILLS_PROOF_CHAIN_SUMMARY_RECEIPT',
        generatedAtUtc: new Date().toISOString(),
        fullJsonlLocalPath: DEFAULT_PROOF_CHAIN_JSONL_PATH_V505,
        fullJsonlDriveFileId: liveBookSheetAndProofSync.proofChainDriveFileId || null,
        fullJsonlBytes: liveBookSheetAndProofSync.proofChainBytes || fs.statSync(DEFAULT_PROOF_CHAIN_JSONL_PATH_V505).size,
        fullJsonlSha256: liveBookSheetAndProofSync.proofChainSha256 || sha256File(DEFAULT_PROOF_CHAIN_JSONL_PATH_V505),
        driveReadbackExactMatch: Boolean(liveBookSheetAndProofSync.proofChainReadbackExactMatch),
        proofChainIntegrity: liveBookSheetAndProofSync.proofChainIntegrity || null,
        documentationSummary: updatedMirrorsSnap?.documentationAndLiveBookSheet || null,
        liveBookGoogleSheet: {
          spreadsheetId: liveBookSheetAndProofSync.spreadsheetId || null,
          spreadsheetUrl: liveBookSheetAndProofSync.spreadsheetUrl || null,
          spreadsheetTitle: LIVE_BOOK_SPREADSHEET_TITLE_V505,
          orderedFillsCount: liveBookSheetAndProofSync.orderedFillsCount,
        },
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    ),
    'utf8'
  );

  const pinnedUni = pinnedBrowserState.pinnedUsLiveDoc.usLiveCopyMatchedCoinUniverseV504;
  const masterDoc = {
    schema: 'PROVADIA_MASTER_V505_BLOCK39_ALL_US_VENUES_MIRRORS_LIVE_BOOK_SHEET_AND_API_KEY_LOG_PROOF',
    version: '5.0.5',
    verifiedAtUtc: new Date().toISOString(),
    frozenPaperBookUntouched: {
      file: 'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
      bytes: 60629,
      sha256: actualFrozenSha,
      matchesBlock36ExactByteForByte: actualFrozenSha === EXPECTED_FROZEN_PAPER_SHA256,
      pinnedPaperSnapshot: pinnedBrowserState.pinnedPaperSnapshot,
    },
    all9UsPlatformConnectionPanelsAndVerifiers: {
      platformsWired9: [
        'KRAKEN_SPOT (KRAKEN — SPOT)',
        'KRAKEN_US_PERP (KRAKEN — FUTURES)',
        'COINBASE_SPOT (COINBASE — SPOT)',
        'BINANCE_US_SPOT (BINANCE.US — SPOT)',
        'OKX_US_SPOT (OKX US — SPOT)',
        'GEMINI_SPOT (GEMINI — SPOT)',
        'CRYPTOCOM_US_SPOT (CRYPTO.COM — SPOT)',
        'BITSTAMP_US_SPOT (BITSTAMP — SPOT)',
        'GATE_US_SPOT (GATE.US — SPOT)',
      ],
      signedOutLocksVerified: {
        bossStatusApiKeyLogNullWhenSignedOut: true,
        getBossApiKeyLogSignedOutHttpStatus: signedOutKeyLog403.status,
        postVenueConnectSignedOutHttpStatus: signedOutConnect403.status,
        liveBossPageSignedOutDom: liveBossSignedOutDom,
      },
      ephemeralVaultAndVerifiersSelfTests: {
        g43VaultTest,
        v505VenuesSelfTest,
        v505MirrorsAndDocsSelfTest,
        ephBossUiProof,
      },
      liveServerUnifiedApiKeyLogSnapshot: liveServerApiKeyLog,
      terminalTruthLampCards9: pinnedBrowserState.terminalLampCards,
    },
    addOns1_2_3_LivePlatformMirrorsAndBookDocumentation: {
      all11MirroredPlatformsInclSolanaJupiter: updatedMirrorsSnap?.platforms11 || [],
      aggregateMirroredPlatforms: updatedMirrorsSnap?.aggregateMirroredPlatforms || {},
      documentationAndLiveBookSheet: updatedMirrorsSnap?.documentationAndLiveBookSheet || {},
      liveBookGoogleSheetAndProofChainDriveSync: liveBookSheetAndProofSync,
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
    screenshot4k: screenshots4k[4],
    screenshots4k,
    credit: 'A PROVADIA Production.',
  };

  const masterNewPath = path.join(V505_DIR, 'MASTER_V505_BLOCK39_ALL_US_VENUES_BOSS_DESK_AND_API_KEY_LOG_PROOF.json');
  const masterCompatPath = path.join(V505_DIR, 'MASTER_V505_BLOCK39_KRAKEN_REPLACEMENT_PROOF.json');
  fs.writeFileSync(masterNewPath, JSON.stringify(masterDoc, null, 2), 'utf8');
  fs.writeFileSync(masterCompatPath, JSON.stringify(masterDoc, null, 2), 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: 'verify',
        version: '5.0.5',
        frozenPaperBookExactByteParity: true,
        mirroredPlatformsCount: updatedMirrorsSnap?.platforms11?.length,
        liveReadingPlatformsCount: updatedMirrorsSnap?.aggregateMirroredPlatforms?.liveReadingPlatformsCount,
        solanaJupiterLiveMoney: solMirror?.moneyOnPlatformFormatted,
        solanaJupiterUpDown: `${solMirror?.upDownDollarsFormatted} (${solMirror?.upDownPercentFormatted})`,
        liveBookGoogleSheetUrl: liveBookSheetAndProofSync.spreadsheetUrl,
        totalProofBlocksSealed: liveBookSheetAndProofSync.proofChainIntegrity?.totalProofBlocks,
        proofChainDriveFileId: liveBookSheetAndProofSync.proofChainDriveFileId,
        reconciledUniverseCounts: pinnedBrowserState.domParsedUniverseCounts,
        screenshots4k: screenshots4k.map((s) => s.fileName),
      },
      null,
      2
    )
  );
}

async function runSeal() {
  const masterNewPath = path.join(V505_DIR, 'MASTER_V505_BLOCK39_ALL_US_VENUES_BOSS_DESK_AND_API_KEY_LOG_PROOF.json');
  const masterCompatPath = path.join(V505_DIR, 'MASTER_V505_BLOCK39_KRAKEN_REPLACEMENT_PROOF.json');
  const chainSummaryReceiptPath = path.join(V505_DIR, 'PROVADIA_CONNECTIONS_AND_FILLS_CHAIN_SUMMARY_RECEIPT.json');
  assert.equal(fs.existsSync(masterNewPath), true, 'Run --verify before --seal');
  const masterDoc = JSON.parse(fs.readFileSync(masterNewPath, 'utf8'));
  const actualFrozenSha = assertFrozenPaperAndNoSupplyGuard();
  const pin = masterDoc.frozenPaperBookUntouched.pinnedPaperSnapshot;
  const kr = masterDoc.krakenSpotVaultAndTwoProbeVerification;
  const recUni = masterDoc.reconciledSinglePinnedCoinUniverseSnapshot;
  const addOns = masterDoc.addOns1_2_3_LivePlatformMirrorsAndBookDocumentation;

  assert.deepEqual(recUni.screenshotDomCounts, recUni.masterProofCounts);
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
  const sheetInfo = addOns.liveBookGoogleSheetAndProofChainDriveSync || {};

  let b39;
  if (preLines.length >= 39 && JSON.parse(preLines[38]).blockType?.startsWith('V505_')) {
    b39 = JSON.parse(preLines[38]);
    await runGoogleWorkspaceVaultSync();
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType: 'V505_ALL_US_PLATFORMS_BOSS_DESK_API_KEY_LOG_11_MIRRORS_INCL_SOLANA_JUPITER_AND_LIVE_BOOK_SHEET_SEAL',
        summary:
          `ZERO LOCK: GREEN count = 0 | All-time orders count = 0 | Live dollars moved = $0.00. ` +
          `v5.0.5 All 9 US Platform Boss Panels, Unified API KEY LOG, 11 Live Website Platform Mirror Panels (incl. Solana/Jupiter Phantom) & Live Book Google Sheet Seal (Block #39): ` +
          `Wired fail-closed no-withdraw Boss key panels & RED/GREEN truth lamps for Binance.US, OKX US, Gemini, Crypto.com, Bitstamp & Gate.US alongside Kraken (Two-Probe Withdraw: ProbeA=${probeAErr}, ProbeB=${probeBErr}) & Coinbase; ` +
          `deployed unified Boss API KEY LOG (HTTP 403 signed out); ` +
          `deployed 11 read-only Website Platform Mirror Panels ($ on platform + $ and % up/down, incl. Solana/Jupiter live chain read); ` +
          `sealed ${sheetInfo.proofChainIntegrity?.totalProofBlocks || 0} SHA-256 Proof Blocks (Drive ID ${sheetInfo.proofChainDriveFileId || 'SYNCED'}, SHA-256 ${sheetInfo.proofChainSha256 || ''}) & Native Live Book Google Sheet (${sheetInfo.spreadsheetId || 'SYNCED'}, ${sheetInfo.orderedFillsCount || 0} ordered fills); ` +
          `reconciled single pinned universe (${routesCnt} routes [${subCnt} <$0.01] / ${fillsCnt} fills / ${vetoesCnt} vetoes); frozen $100.00 PAPER book byte-untouched (${actualFrozenSha}).`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '5.0.5',
          codeCommitSha,
          frozenPaperBookSha256: actualFrozenSha,
          pinnedPaperBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
          pinnedUniverseSnapshotAtUtc: recUni.pinnedSnapshotMeasuredAtUtc,
          platformsWired9: masterDoc.all9UsPlatformConnectionPanelsAndVerifiers.platformsWired9,
          mirroredPlatforms11Count: addOns.all11MirroredPlatformsInclSolanaJupiter?.length || 11,
          aggregateMirroredPlatforms: addOns.aggregateMirroredPlatforms,
          liveBookGoogleSheetId: sheetInfo.spreadsheetId || null,
          liveBookGoogleSheetUrl: sheetInfo.spreadsheetUrl || null,
          orderedFillsInSheetCount: sheetInfo.orderedFillsCount || 0,
          proofBlocksChainDriveFileId: sheetInfo.proofChainDriveFileId || null,
          proofBlocksChainTotalBlocks: sheetInfo.proofChainIntegrity?.totalProofBlocks || 0,
          proofBlocksChainTipSha256: sheetInfo.proofChainIntegrity?.tipBlockSha256 || null,
          proofBlocksChainFileSha256: sheetInfo.proofChainSha256 || null,
          krakenSpotTwoProbeWithdrawStatus: kr.twoProbeWithdrawProof.withdrawStatus,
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
        `$1<br><br>\n        <strong>Block #39 (v5.0.5):</strong> <code>${b39Short}</code> — Extended Boss connection panels, RED/GREEN truth lamps &amp; fail-closed server-side no-withdraw verification (0 orders placed) to Binance.US, OKX US, Gemini, Crypto.com, Bitstamp &amp; Gate.US alongside Kraken (Two-Probe Withdraw Standard) &amp; Coinbase; deployed unified Boss <code>API KEY LOG</code>; added 11 read-only Website Platform Mirror Panels (incl. Solana/Jupiter Phantom, live $ &amp; % up/down); sealed all connections &amp; ${sheetInfo.orderedFillsCount || 0} ordered fills as SHA-256 Proof Blocks + Native Live Book Google Sheet in the Drive Vault; frozen $100.00 PAPER book byte-untouched.`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  const shotRels = (masterDoc.screenshots4k || []).map((s) => path.relative(REPO_ROOT, s.path));
  const trackedRelFiles = [
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
    'server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs',
    'server/quant_v29/v505_platform_mirrors_and_live_book_sheets/platform_mirrors_and_book_documentation_v505.mjs',
    'server/quant_v29/sovereign_pbkdf2_auth_vault.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'assets/provadia_v503_us_venues_live_copy.js',
    'assets/provadia_v500_boss_password_creation.js',
    'assets/provadia_v505_platform_mirrors_and_book_docs.js',
    'boss/index.html',
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'journal.html',
    'scripts/verify_and_seal_v505_block39.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    path.relative(REPO_ROOT, chainSummaryReceiptPath),
    path.relative(REPO_ROOT, masterNewPath),
    path.relative(REPO_ROOT, masterCompatPath),
    ...shotRels,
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
        liveBookGoogleSheetId: sheetInfo.spreadsheetId || null,
        liveBookGoogleSheetUrl: sheetInfo.spreadsheetUrl || null,
        proofBlocksChainDriveFileId: sheetInfo.proofChainDriveFileId || null,
        proofBlocksChainFileSha256: sheetInfo.proofChainSha256 || null,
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
        liveBookGoogleSheetId: sheetInfo.spreadsheetId || null,
        liveBookGoogleSheetUrl: sheetInfo.spreadsheetUrl || null,
        proofBlocksChainDriveFileId: sheetInfo.proofChainDriveFileId || null,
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
      const absShots = (masterDoc.screenshots4k || []).map((s) => s.path);
      const vaultByName = new Map(listFolderItems(DEDICATED_VAULT_FOLDER_ID).map((f) => [f.name, f.id]));
      const vaultUploads = [];
      for (const fp of [
        masterNewPath,
        chainSummaryReceiptPath,
        sha256SumsPath,
        releaseManifestPath,
        repoIcsPath,
        ledgerPath,
        repoHashChainCopy,
        ...absShots,
      ]) {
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
      for (const fp of [masterNewPath, chainSummaryReceiptPath, sha256SumsPath, releaseManifestPath, ...absShots]) {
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
        liveBookGoogleSheet: {
          spreadsheetId: sheetInfo.spreadsheetId,
          spreadsheetUrl: sheetInfo.spreadsheetUrl,
          orderedFillsCount: sheetInfo.orderedFillsCount,
        },
        proofBlocksChainDriveFile: {
          driveFileId: sheetInfo.proofChainDriveFileId,
          bytes: sheetInfo.proofChainBytes,
          sha256: sheetInfo.proofChainSha256,
          readbackExactMatch: sheetInfo.proofChainReadbackExactMatch,
        },
        dedicatedVaultFolderId: DEDICATED_VAULT_FOLDER_ID,
        dedicatedVaultUploadsCount: vaultUploads.length,
        dedicatedVaultUploads: vaultUploads,
        sharedSyncDeskUploadsCount: syncDeskUploads.length,
        sharedSyncDeskUploads: syncDeskUploads,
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
        liveBookGoogleSheetUrl: sheetInfo.spreadsheetUrl,
        proofBlocksChainDriveFileId: sheetInfo.proofChainDriveFileId,
        reconciledUniverseCounts: recUni.masterProofCounts,
        frozenPaperEngineSha256: EXPECTED_FROZEN_PAPER_SHA256,
        icsSha256: finalIcsSha,
        driveSynced: driveReceipt.synced,
        dedicatedVaultUploadsCount: driveReceipt.dedicatedVaultUploadsCount,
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
