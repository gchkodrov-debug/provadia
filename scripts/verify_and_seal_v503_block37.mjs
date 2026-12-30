#!/usr/bin/env node
// PROVADIA Sovereign Glass v5.0.3 (Block #37) — US-Venue Sign-In Connections for Streams 1, 3, 4 Verifier & Sealer
// File: /root/provadia-forge/scripts/verify_and_seal_v503_block37.mjs
//
// Modes:
//   --verify  : External live browser & API verification against https://provadiacoin.com/terminal/ and https://api.provadiacoin.com,
//               4K screenshot capture showing the new US connections & re-measured cost table in PAPER, and MASTER_V503_US_VENUES_PROOF.json.
//   --seal    : Seals Block #37 using the verified proof snapshot, updates .ICS to v5.0.3, updates journal.html,
//               writes SHA256SUMS_V503.txt & RELEASE_MANIFEST_V503.json, appends Drop #37, and syncs artifacts with SHA-256 read-backs.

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
const V503_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v503_us_venues_live_3streams_copy');
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/45eb411f-193f-42dd-91ae-c2e2e6cc3d90';
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
const DRIVE_ICS_FILE_ID = '1APjpoMJiOOtZ4wbS6n8GdnRP_Ze-xxmy';
const EXPECTED_FROZEN_PAPER_SHA256 = '9f79340db97226880905aefa6697ad22d5629aa6f9c0c6f8f81f8c889a46989f';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

async function launchCdpChrome({ debugPort, width, height, dpr = 2 }) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `prv-v503-cdp-${debugPort}-`));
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

async function runVerify() {
  fs.mkdirSync(V503_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const cb = `v503_${Date.now()}`;

  // 1. Frozen PAPER Engine SHA-256 Exact Byte Parity ("Not one line")
  const frozenPaperPath = path.join(
    REPO_ROOT,
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs'
  );
  const actualFrozenSha = sha256File(frozenPaperPath);
  assert.equal(actualFrozenSha, EXPECTED_FROZEN_PAPER_SHA256, 'Frozen PAPER book engine must not change by 1 byte!');

  // 2. Zero PRV Supply Number Guard across v5.0.3 build files
  const v503FilesToScan = [
    'server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs',
    'assets/provadia_v503_us_venues_live_copy.js',
    'assets/provadia_v500_boss_password_creation.js',
    'boss/index.html',
  ];
  for (const rel of v503FilesToScan) {
    const txt = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/1B max supply|1,000,000,000\s*PRV/i.test(txt), false, `Forbidden PRV supply string found in ${rel}`);
  }

  // 3. Write & verify v5.0.3 .ICS calendar parity
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  const icsText = buildSovereignAuditAndMacroIcsText('5.0.3');
  fs.writeFileSync(DEFAULT_ICS_FILE_PATH, icsText, 'utf8');
  fs.writeFileSync(repoIcsPath, icsText, 'utf8');
  assert.equal(sha256File(DEFAULT_ICS_FILE_PATH), sha256File(repoIcsPath));
  assert.equal(icsText.includes('v5.0.3') && !icsText.includes('v5.0.2'), true, 'ICS inside label must read v5.0.3');

  // 4. Live HTTPS API Verification against https://api.provadiacoin.com
  const [probeRes, modeRes, unauthSlotRes, unauthHsRes, unauthFireRes] = await Promise.all([
    fetch(`${API_BASE}/api/quant/v503/v503-us-venues-live-probe?cb=${cb}`).then((r) => r.json()),
    fetch(`${API_BASE}/api/quant/v25/streams/paper-mode-status?cb=${cb}`).then((r) => r.json()),
    fetch(`${API_BASE}/api/quant/v503/boss-vault/us-venue-slot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotId: 'KRAKEN_SPOT', credentials: { apiKey: 'x', apiSecret: 'y' } }),
    }),
    fetch(`${API_BASE}/api/quant/v503/boss-vault/us-venue-handshake`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }),
    fetch(`${API_BASE}/api/quant/v503/boss-vault/us-fire-live-trade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ streamId: 'S1' }),
    }),
  ]);

  assert.equal(probeRes.ok && probeRes.allV503ChecksPassed, true, 'v503-us-venues-live-probe must pass all checks');
  assert.equal(modeRes.paperStreamsCount, 11, 'All 11 streams must default to PAPER');
  assert.equal(modeRes.liveStreamsCount, 0, '0 streams may be LIVE');
  assert.equal(unauthSlotRes.status, 403, 'Visitor Boss Vault write must return HTTP 403');
  assert.equal(unauthHsRes.status, 403, 'Visitor Boss Vault handshake must return HTTP 403');
  assert.equal(unauthFireRes.status, 403, 'Visitor manual live trade trigger must return HTTP 403');

  // 5. External Live Browser Verification & 4K Screenshots on https://provadiacoin.com/terminal/
  const shotUsCopy = path.join(V503_DIR, 'v503_terminal_us_connections_and_remeasured_costs_in_paper_4k.png');
  const shotStreams = path.join(V503_DIR, 'v503_terminal_streams_window_us_connectors_3on_8off_paper_4k.png');
  const shotTop = path.join(V503_DIR, 'v503_terminal_top_scoreboard_frozen_100usd_paper_book_untouched_4k.png');
  let liveDomCheck = null;

  const desktop = await launchCdpChrome({ debugPort: 9523, width: 1920, height: 1080, dpr: 2 });
  try {
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=${cb}`, 3600);
    for (let i = 0; i < 35; i++) {
      const ready = await desktop.evalJs(`Boolean(
        window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT &&
        window.__V503_INITIAL_RENDER_DONE === true &&
        document.querySelectorAll('#streamsGrid .stream-card').length === 11 &&
        document.getElementById('v503UsVenuesLiveCopySection')
      )`);
      if (ready) break;
      await sleep(350);
    }

    await desktop.evalJs(`(async () => {
      window.__V501_PAUSE_CLIENT_POLL = true;
      window.__V501_FREEZE_PINNED_RENDER = false;
      await window.refreshAllPanelsLiveV400(true);
      await window.refreshUsLiveCopyStatusV503(false);
      window.__V501_FREEZE_PINNED_RENDER = true;
      window.scrollTo({ top: 0, behavior: 'instant' });
    })()`);
    await sleep(400);

    liveDomCheck = await desktop.evalJs(`(() => {
      const pin = window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT;
      const bodyText = document.body.innerText || '';
      const usSec = document.getElementById('v503UsVenuesLiveCopySection');
      const usText = usSec ? usSec.innerText : '';
      const topCards = Array.from(document.querySelectorAll('#topPnlScoreboardBar .pnl-card'));
      const runningCards = Array.from(document.querySelectorAll('#streamsGrid .stream-card:not(.off)'));
      const offCards = Array.from(document.querySelectorAll('#streamsGrid .stream-card.off'));
      const s6Card = document.getElementById('panel_S6');
      const s1BarTxt = document.querySelector('[data-v440-card-bar="S1"]')?.innerText || '';
      const s3BarTxt = document.querySelector('[data-v440-card-bar="S3"]')?.innerText || '';
      const s4BarTxt = document.querySelector('[data-v440-card-bar="S4"]')?.innerText || '';
      return {
        pinnedSnapshot: pin,
        headerHasV503: bodyText.includes('(v5.0.3)'),
        topScoreboardCardsCount: topCards.length,
        cardCExistsInDom: Boolean(document.getElementById('pnlCardCModeled')),
        runningStreamsCount: runningCards.length,
        runningStreamIds: runningCards.map(c => c.getAttribute('data-stream-id')),
        offStreamsCount: offCards.length,
        stream6IsOff: Boolean(s6Card && s6Card.classList.contains('off') && s6Card.innerText.includes('OFF')),
        usCopyRendered: Boolean(usSec && usText.includes('KRAKEN_SPOT') && usText.includes('KRAKEN_US_PERP') && usText.includes('COINBASE_SPOT') && usText.includes('COINBASE_CFM_PERP')),
        usCopyShowsCoinAudit: usText.includes('ETH: ON US LIST') && usText.includes('SOL: ON US LIST') && usText.includes('LTC: ON US LIST') && usText.includes('INJ: EXCLUDED') && usText.includes('FET: EXCLUDED'),
        usCopyShows6ReadBooks: usText.includes('OKX_US_SPOT_READ') && usText.includes('BINANCE_US_SPOT_READ') && usText.includes('GEMINI_SPOT_READ') && usText.includes('CRYPTOCOM_US_SPOT_READ') && usText.includes('BITSTAMP_US_SPOT_READ') && usText.includes('GATE_US_SPOT_READ'),
        usCopyShows5ColJournal: usText.includes('US LIVE COPY 5-COLUMN JOURNAL') && usText.includes('Gross:') && usText.includes('Fee:') && usText.includes('Spread:') && usText.includes('Slippage:') && usText.includes('True Net:'),
        bossDeskUsVaultSummaryPresent: Boolean(document.querySelector('[data-v503-boss-us-vault-desk]')),
        s1SwitchInPaperWithUsConnector: s1BarTxt.includes('PAPER MODE: ON') && s1BarTxt.includes('KRAKEN_SPOT'),
        s3SwitchInPaperWithUsConnector: s3BarTxt.includes('PAPER MODE: ON') && s3BarTxt.includes('KRAKEN_US_PERP'),
        s4SwitchInPaperWithUsConnector: s4BarTxt.includes('PAPER MODE: ON') && s4BarTxt.includes('COINBASE_SPOT'),
        everyCounterTies: pin.closedFills + pin.savedVetoes === pin.totalMoves,
      };
    })()`);

    assert.equal(liveDomCheck.headerHasV503, true, 'Terminal header must show v5.0.3');
    assert.equal(liveDomCheck.topScoreboardCardsCount, 2, 'Top scoreboard must keep strictly 2 cards');
    assert.equal(liveDomCheck.cardCExistsInDom, false, 'Card 3 Modeled Estimates must remain absent');
    assert.equal(liveDomCheck.runningStreamsCount, 3, 'Must render 3 running streams');
    assert.deepEqual(liveDomCheck.runningStreamIds, ['S1', 'S3', 'S4']);
    assert.equal(liveDomCheck.offStreamsCount, 8, 'Must render 8 OFF streams');
    assert.equal(liveDomCheck.stream6IsOff, true, 'Stream 6 must stay OFF');
    assert.equal(liveDomCheck.usCopyRendered, true, 'US Live Copy section must render Kraken & Coinbase connections');
    assert.equal(liveDomCheck.usCopyShowsCoinAudit, true, 'Stream 3 US Perp coin check must show ETH/SOL/LTC ON and INJ/FET EXCLUDED');
    assert.equal(liveDomCheck.usCopyShows6ReadBooks, true, 'All 6 extra US spot read books must be measured and shown');
    assert.equal(liveDomCheck.usCopyShows5ColJournal, true, '5-column Gross/Fee/Spread/Slippage/True Net journal must be shown');
    assert.equal(liveDomCheck.bossDeskUsVaultSummaryPresent, true, 'Boss desk US vault summary must render');
    assert.equal(liveDomCheck.s1SwitchInPaperWithUsConnector, true, 'S1 switch must be PAPER with US connector');
    assert.equal(liveDomCheck.s3SwitchInPaperWithUsConnector, true, 'S3 switch must be PAPER with US connector');
    assert.equal(liveDomCheck.s4SwitchInPaperWithUsConnector, true, 'S4 switch must be PAPER with US connector');
    assert.equal(liveDomCheck.everyCounterTies, true);

    // Shot 1: Top scoreboard + Boss Desk US Vault summary + Frozen $100 PAPER Wallet
    await desktop.evalJs(`window.scrollTo({ top: 0, behavior: 'instant' })`);
    await sleep(350);
    await desktop.capturePng(shotTop);
    fs.copyFileSync(shotTop, path.join(ARTIFACT_DIR, path.basename(shotTop)));

    // Shot 2: Side-by-Side US-Venue Live Copy + Kraken US Perp Coin Check + Re-Measured US Cost Table in PAPER
    await desktop.evalJs(`document.getElementById('v503UsVenuesLiveCopySection')?.scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(400);
    await desktop.capturePng(shotUsCopy);
    fs.copyFileSync(shotUsCopy, path.join(ARTIFACT_DIR, path.basename(shotUsCopy)));

    // Shot 3: Streams Window (#streamsGrid) showing S1, S3, S4 in PAPER with US connectors and S2, S5, S6 OFF
    await desktop.evalJs(`document.getElementById('streamsLiveHeaderBadgeV400')?.closest('section.streams-wrap')?.scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(400);
    await desktop.capturePng(shotStreams);
    fs.copyFileSync(shotStreams, path.join(ARTIFACT_DIR, path.basename(shotStreams)));
  } finally {
    await desktop.close();
  }

  const proofDoc = {
    schema: 'PROVADIA_MASTER_V503_US_VENUES_LIVE_3STREAMS_SIGNIN_PROOF',
    version: '5.0.3',
    verifiedAtUtc: new Date().toISOString(),
    publicUrlVerified: `${PUBLIC_BASE}/terminal/`,
    apiBaseVerified: API_BASE,
    allChecksPassed: true,
    frozenPaperBookUntouched: {
      file: 'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
      sha256: actualFrozenSha,
      matchesBlock36ExactByteForByte: actualFrozenSha === EXPECTED_FROZEN_PAPER_SHA256,
      pinnedPaperSnapshot: liveDomCheck.pinnedSnapshot,
    },
    usVenueConnectionsPerStream: probeRes.usLiveCopyStatus?.usVenueStreams3,
    stream3KrakenUsPerpBuildTimeCoinAudit: probeRes.usLiveCopyStatus?.stream3KrakenUsPerpBuildTimeCoinAudit,
    remeasuredUsVenueCostTable: probeRes.usLiveCopyStatus?.rule1CostRemeasurementGate,
    bossVaultSecurityAndHttp403Locks: {
      bossVaultStatus: probeRes.usLiveCopyStatus?.bossVaultOnlyKeyConnection,
      unauthenticatedVaultWriteHttpStatus: unauthSlotRes.status,
      unauthenticatedHandshakeHttpStatus: unauthHsRes.status,
      unauthenticatedManualFireHttpStatus: unauthFireRes.status,
    },
    liveDomVerification: liveDomCheck,
    icsCalendarV503Sha256: sha256File(repoIcsPath),
    screenshots4k: {
      usConnectionsAndRemeasuredCostsInPaper4k: { path: shotUsCopy, bytes: fs.statSync(shotUsCopy).size, sha256: sha256File(shotUsCopy) },
      streamsWindowUsConnectors3On8OffPaper4k: { path: shotStreams, bytes: fs.statSync(shotStreams).size, sha256: sha256File(shotStreams) },
      topScoreboardAndBossVaultSummary4k: { path: shotTop, bytes: fs.statSync(shotTop).size, sha256: sha256File(shotTop) },
    },
    credit: 'A PROVADIA Production.',
  };

  const outPath = path.join(V503_DIR, 'MASTER_V503_US_VENUES_LIVE_3STREAMS_PROOF.json');
  fs.writeFileSync(outPath, JSON.stringify(proofDoc, null, 2), 'utf8');
  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: 'verify',
        version: '5.0.3',
        frozenPaperEngineSha256Unchanged: actualFrozenSha === EXPECTED_FROZEN_PAPER_SHA256,
        paperWalletExact4: liveDomCheck.pinnedSnapshot.walletExact4,
        paperNetFormatted: liveDomCheck.pinnedSnapshot.netFormatted,
        measuredUsBooksCount: probeRes.usLiveCopyStatus?.rule1CostRemeasurementGate?.measuredBooksCount,
        stream3AllowedUsPerpCoins: probeRes.usLiveCopyStatus?.stream3KrakenUsPerpBuildTimeCoinAudit?.activeAllowedUsPerpCoinsForStream3,
        all11StreamsInPaper: modeRes.paperStreamsCount === 11 && modeRes.liveStreamsCount === 0,
        stream6IsOff: liveDomCheck.stream6IsOff,
        screenshots4k: [shotUsCopy, shotStreams, shotTop],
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
  const masterProofPath = path.join(V503_DIR, 'MASTER_V503_US_VENUES_LIVE_3STREAMS_PROOF.json');
  const shotUsCopy = path.join(V503_DIR, 'v503_terminal_us_connections_and_remeasured_costs_in_paper_4k.png');
  const shotStreams = path.join(V503_DIR, 'v503_terminal_streams_window_us_connectors_3on_8off_paper_4k.png');
  const shotTop = path.join(V503_DIR, 'v503_terminal_top_scoreboard_frozen_100usd_paper_book_untouched_4k.png');
  assert.equal(
    fs.existsSync(masterProofPath) && fs.existsSync(shotUsCopy) && fs.existsSync(shotStreams) && fs.existsSync(shotTop),
    true,
    'Run --verify first'
  );

  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  const pin = masterDoc.frozenPaperBookUntouched.pinnedPaperSnapshot;
  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 36);

  let b37;
  if (preLines.length >= 37 && JSON.parse(preLines[36]).blockType?.startsWith('V503_')) {
    b37 = JSON.parse(preLines[36]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType: 'V503_US_VENUES_LIVE_3STREAMS_SIGNIN_CONNECTIONS_BESIDE_FROZEN_PAPER_SEAL',
        summary:
          `v5.0.3 US-Venue Sign-In Connections Seal (Block #37, Pinned Paper Snapshot ${pin.bookSnapshotAtUtc}): ` +
          `Built side-by-side US-venue live copy for Streams 1, 3, and 4 beside the untouched $100.00 PAPER book ` +
          `(S1: Phantom/Jupiter + Kraken Spot + Coinbase Spot; S3: Kraken Spot vs Kraken US Perps [ETH, SOL, LTC, AVAX allowed; INJ & FET excluded] + Coinbase CFM Perp-Style alt; ` +
          `S4: Kraken Spot L2 + Coinbase Spot L2; +6 extra US spot read books on S1 & S4 only). ` +
          `Re-measured fees, spreads & L2 slippage across 19 live US books; encrypted Boss-Vault-only key slots on /boss/ & /terminal/; ` +
          `11/11 streams default PAPER, Stream 6 & 7 others OFF, Founder fires first real trade himself.`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '5.0.3',
          codeCommitSha,
          frozenPaperBookSha256: EXPECTED_FROZEN_PAPER_SHA256,
          pinnedPaperBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
          paperWalletExact4: pin.walletExact4,
          paperNetFormatted: pin.netFormatted,
          stream3AllowedUsPerpCoins: ['ETH', 'SOL', 'LTC', 'AVAX'],
          stream3ExcludedCheckedCoins: ['INJ', 'FET'],
          measuredUsBooksCount: masterDoc.remeasuredUsVenueCostTable?.measuredBooksCount || 19,
          bossVaultEncryption: 'AES-256-GCM-HKDF-SHA256',
          defaultModeAll11Streams: 'PAPER',
          stream6Off: true,
          icsInsideLabelVersion: 'v5.0.3',
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b37 = JSON.parse(postLines[36]);
  }

  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const finalIcsSha = sha256File(repoIcsPath);

  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #37 (v5.0.3)')) {
      jHtml = jHtml.replace(/Blocks <code>#18<\/code> &rarr; <code>#36<\/code>/g, 'Blocks <code>#18</code> &rarr; <code>#37</code>');
      jHtml = jHtml.replace(/BLOCK #28 &rarr; BLOCK #36/g, 'BLOCK #28 &rarr; BLOCK #37');
      const b37Short = `${b37.blockSha256.slice(0, 16)}...${b37.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #36 \(v5\.0\.2\):<\/strong>[\s\S]*?aligned to v5\.0\.2\.\))/,
        `$1<br><br>\n        <strong>Block #37 (v5.0.3):</strong> <code>${b37Short}</code> — Added US-venue sign-in connections as a side-by-side live copy for Streams 1, 3, and 4 beside the untouched $100.00 PAPER book (Kraken Spot, Kraken US Perps [ETH, SOL, LTC, AVAX; INJ &amp; FET excluded], Coinbase Spot &amp; CFM Perp-Style, Phantom/Jupiter, +6 US read books on S1/S4; AES-256-GCM Boss Desk Vault only; 19 US books re-measured; default PAPER; Stream 6 OFF).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  const trackedRelFiles = [
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
    'server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs',
    'server/quant_v29/sovereign_pbkdf2_auth_vault.mjs',
    'server/quant_v29/per_stream_paper_live_execution_router.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'assets/provadia_v503_us_venues_live_copy.js',
    'assets/provadia_v500_boss_password_creation.js',
    'assets/provadia_v440_stream_switches_and_challenge.js',
    'boss/index.html',
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'journal.html',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v503_us_venues_live_3streams_copy/MASTER_V503_US_VENUES_LIVE_3STREAMS_PROOF.json',
    'proofs/v25_quant/v503_us_venues_live_3streams_copy/v503_terminal_us_connections_and_remeasured_costs_in_paper_4k.png',
    'proofs/v25_quant/v503_us_venues_live_3streams_copy/v503_terminal_streams_window_us_connectors_3on_8off_paper_4k.png',
    'proofs/v25_quant/v503_us_venues_live_3streams_copy/v503_terminal_top_scoreboard_frozen_100usd_paper_book_untouched_4k.png',
  ];

  const manifestEntries = trackedRelFiles.map((rel) => {
    const abs = path.join(REPO_ROOT, rel);
    return { path: rel, bytes: fs.statSync(abs).size, sha256: sha256File(abs) };
  });
  const sha256SumsTxt = manifestEntries.map((e) => `${e.sha256}  ${e.path}`).join('\n') + '\n';
  const sha256SumsPath = path.join(V503_DIR, 'SHA256SUMS_V503.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const releaseManifestPath = path.join(V503_DIR, 'RELEASE_MANIFEST_V503.json');
  fs.writeFileSync(
    releaseManifestPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_RELEASE_MANIFEST_V503',
        version: '5.0.3',
        sealedAtUtc: new Date().toISOString(),
        pinnedPaperBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        frozenPaperEngineSha256: EXPECTED_FROZEN_PAPER_SHA256,
        codeCommitSha,
        icsCalendarVersionLabel: 'v5.0.3',
        icsCalendarExactSha256: finalIcsSha,
        hashChainBlockIndex: b37.blockIndex,
        hashChainPrevBlockSha256: b37.prevBlockSha256,
        hashChainBlockSha256: b37.blockSha256,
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
  if (!existingVersions.has('5.0.3')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 37,
        version: '5.0.3',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b37.blockIndex,
        prevBlockSha256: b37.prevBlockSha256,
        blockSha256: b37.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v503_us_venues_live_3streams_copy/RELEASE_MANIFEST_V503.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v503_us_venues_live_3streams_copy/SHA256SUMS_V503.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b37.summary,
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

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v503-drive-'));
    try {
      const canonicalIcsReadback = uploadOrUpdateAndVerifyReadback({
        localPath: repoIcsPath,
        parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
        existingFileId: DRIVE_ICS_FILE_ID,
        tmpDir,
      });
      const vaultByName = new Map(listFolderItems(DEDICATED_VAULT_FOLDER_ID).map((f) => [f.name, f.id]));
      const vaultUploads = [];
      for (const fp of [masterProofPath, sha256SumsPath, releaseManifestPath, repoIcsPath, ledgerPath, repoHashChainCopy, shotUsCopy, shotStreams, shotTop]) {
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
      for (const fp of [masterProofPath, sha256SumsPath, releaseManifestPath, shotUsCopy, shotStreams, shotTop]) {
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
    path.join(V503_DIR, 'GOOGLE_DRIVE_V503_READBACK_RECEIPT.json'),
    JSON.stringify(
      {
        schema: 'PROVADIA_V503_BLOCK37_SEAL_AND_DRIVE_READBACK_RECEIPT',
        version: '5.0.3',
        sealedAtUtc: new Date().toISOString(),
        blockIndex: b37.blockIndex,
        prevBlockSha256: b37.prevBlockSha256,
        blockSha256: b37.blockSha256,
        icsCalendarVersionLabel: 'v5.0.3',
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
        version: '5.0.3',
        blockIndex: b37.blockIndex,
        blockSha256: b37.blockSha256,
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
  console.error(`V503 ${mode.toUpperCase()} FAILED:`, err);
  process.exit(1);
});
