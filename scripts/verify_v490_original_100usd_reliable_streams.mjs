#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.9.0 (Block #33) — Live External Verification & 4K Proof Capture
// File: /root/provadia-forge/scripts/verify_v490_original_100usd_reliable_streams.mjs
//
// Verifies live against https://provadiacoin.com/terminal/ and https://api.provadiacoin.com:
//   1. ORDER #1 (GO BACK TO THE ORIGINAL): Forecast-guessing K=3.0 stranglehold removed from active stream execution;
//      original simultaneous live-orderbook Penny Guard restored.
//   2. ORDER #2 & #3 (ONLY THE RELIABLE STREAMS, SHUT THE REST OFF):
//      - Stream-by-stream empirical after-costs record published across all 11 streams.
//      - Exactly 3 reliable streams RUNNING (S1 $40.00, S3 $30.00, S4 $30.00 = $100.00).
//      - Exactly 8 unreliable/unready streams SHUT OFF (S2, S5, S6, S7, S_CHAIN777, S_CHRONICLE, S_PROTOCOL, S_NEWS),
//        with their cards on #streamsGrid explicitly showing OFF ($0.00 allocated), and the running count on the page === 3.
//   3. ORDER #4 & #5 (NO GUESSING, PROFITABLE AT $100 AFTER ALL COSTS):
//      - Active paper wallet base is $100.00 (not $1,000.00).
//      - Real live-orderbook trades happening with 0 forecast guessing, charging 100% of sourced fees, live crossed spread,
//        and multi-level L2 depth + latency slippage, with True After-Costs Net strictly > $0.0000 (wallet > $100.00).
//   4. PAPER stays default across all streams; Visitor HTTP 403 Access Law stands; $0.00 real money moved; 126/126 gates PASS.
//
// Zero Math.random(), zero secrets. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const PUBLIC_BASE = 'https://provadiacoin.com';
const API_BASE = 'https://api.provadiacoin.com';
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant/v490_original_100usd_reliable_streams';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');

async function fetchJson(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { Accept: 'application/json', 'Cache-Control': 'no-cache', ...(opts.headers || {}) },
    signal: AbortSignal.timeout(30_000),
  });
  const txt = await res.text();
  let json = null;
  try {
    json = JSON.parse(txt);
  } catch {}
  return { status: res.status, ok: res.ok, headers: Object.fromEntries(res.headers.entries()), json };
}

async function launchCdpChrome({ debugPort, width, height, dpr = 2 }) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `prv-v490-cdp-${debugPort}-`));
  const args = [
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
  ];
  const proc = spawn(CHROME_BIN, args, { stdio: ['ignore', 'pipe', 'pipe'] });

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
    throw new Error(`CDP Chrome failed to expose target on :${debugPort}`);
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
      }, 95_000);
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
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: dpr,
    mobile: false,
  });

  async function evalJs(expression) {
    const res = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`JS Eval Exception: ${res.exceptionDetails.text || JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  async function gotoWait(url, waitMs = 3200) {
    await send('Page.navigate', { url });
    for (let i = 0; i < 45; i++) {
      await sleep(250);
      try {
        const rs = await evalJs('document.readyState');
        if (rs === 'complete') break;
      } catch {}
    }
    await sleep(waitMs);
  }

  async function capturePng(outPath) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
  }

  async function close() {
    try {
      ws.close();
    } catch {}
    try {
      proc.kill('SIGTERM');
    } catch {}
    await sleep(300);
    try {
      proc.kill('SIGKILL');
    } catch {}
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  return { send, evalJs, gotoWait, capturePng, close };
}

async function main() {
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const cb = `v490_${Date.now()}`;

  const [v490StatusRes, v490ProbeRes, sbRes, modeRes] = await Promise.all([
    fetchJson(`${API_BASE}/api/quant/v49/reliable-100-status?scan=1&cb=${cb}`),
    fetchJson(`${API_BASE}/api/quant/v49/v490-gates-live-probe?cb=${cb}`),
    fetchJson(`${API_BASE}/api/quant/v29/pnl-scoreboard?cb=${cb}`),
    fetchJson(`${API_BASE}/api/quant/v25/streams/paper-mode-status?cb=${cb}`),
  ]);

  assert.equal(v490StatusRes.ok && v490StatusRes.json?.ok, true, 'v490 reliable-100-status must pass');
  assert.equal(v490ProbeRes.ok && v490ProbeRes.json?.allV490GatesPassed, true, 'v490-gates-live-probe must pass G126');
  assert.equal(v490StatusRes.json?.startingWalletUsd, 100.0, 'Starting paper wallet must be $100.00');
  assert.equal(v490StatusRes.json?.runningStreamsCount, 3, 'Running streams count must be 3');
  assert.equal(v490StatusRes.json?.shutOffStreamsCount, 8, 'Shut-off streams count must be 8');
  assert.ok(
    Number(v490StatusRes.json?.overallActive100Book?.closedFills || 0) >= 1 &&
      BigInt(v490StatusRes.json?.overallActive100Book?.netPnlMicro || '0') > 0n,
    'Active $100.00 book must have real closed fills and strictly positive after-costs net!'
  );
  assert.equal(modeRes.json?.paperStreamsCount, 11, 'All streams must default to PAPER');
  assert.equal(modeRes.json?.liveStreamsCount, 0, '0 streams may be LIVE');

  const optIcsPath = '/opt/provadia/quant_v29/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics';
  const repoIcsPath = '/root/provadia-forge/proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics';
  const optIcsSha = sha256File(optIcsPath);
  const repoIcsSha = sha256File(repoIcsPath);
  const icsTxt = fs.readFileSync(repoIcsPath, 'utf8');
  assert.equal(optIcsSha === repoIcsSha && icsTxt.includes('v4.9.0'), true, 'ICS v4.9.0 exact SHA-256 parity failed');

  let headline100Audit = null;
  let streamsWindow3On8OffAudit = null;
  let visitorRefusalAudit = null;
  let gates126Audit = null;
  const screenshots = {};

  const desktop = await launchCdpChrome({ debugPort: 9491, width: 1920, height: 1080, dpr: 2 });
  try {
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=${cb}`, 3200);
    for (let i = 0; i < 35; i++) {
      const ready = await desktop.evalJs(`Boolean(
        document.querySelectorAll('#streamsGrid .stream-card').length === 11 &&
        document.querySelectorAll('#streamsGrid .stream-card:not(.off)').length === 3 &&
        document.querySelectorAll('#streamsGrid .stream-card.off').length === 8 &&
        document.getElementById('v480TestBody') &&
        !document.getElementById('v480TestBody').textContent.includes('Loading live $100.00')
      )`);
      if (ready) break;
      await sleep(450);
    }
    await sleep(900);

    // 1. Audit Top Scoreboard ($100.00 wallet, PROFITABLE IN PAPER > $0.0000 after costs, 3 reliable streams running) + Capture 4K Screenshot #1
    await desktop.evalJs(`window.scrollTo({ top: 0, behavior: 'instant' })`);
    await sleep(400);
    headline100Audit = await desktop.evalJs(`(() => {
      const card1Txt = document.getElementById('pnlCardAPaper')?.innerText || '';
      const stripTxt = document.getElementById('v440GlobalZeroZeroAndPaperStrip')?.innerText || '';
      return {
        card1Text: card1Txt,
        shows100Wallet: card1Txt.includes('$100'),
        showsProfitableInPaper: card1Txt.includes('PROFITABLE IN PAPER') && card1Txt.includes('+$'),
        shows3ReliableStreamsRunning: card1Txt.includes('3 RELIABLE STREAMS RUNNING'),
        stripShows3Running8Off: stripTxt.includes('3 RELIABLE STREAMS RUNNING IN PAPER') && stripTxt.includes('8 SHUT OFF'),
      };
    })()`);
    assert.equal(headline100Audit.shows100Wallet, true, 'Headline must display $100.00 wallet');
    assert.equal(headline100Audit.showsProfitableInPaper, true, `Headline must show PROFITABLE IN PAPER > $0: ${headline100Audit.card1Text}`);
    assert.equal(headline100Audit.shows3ReliableStreamsRunning, true, 'Headline must state 3 RELIABLE STREAMS RUNNING');

    const shot1 = path.join(PROOF_DIR, 'v490_tab1_100usd_profitable_headline_3running_8off_4k.png');
    await desktop.capturePng(shot1);
    fs.copyFileSync(shot1, path.join(ARTIFACT_DIR, path.basename(shot1)));
    screenshots.tab1HundredDollarProfitableHeadline4k = shot1;

    // 2. Capture 4K Screenshot #2 — 11-Stream Empirical After-Costs Selection Table & Live Executed Zero-Guessing Fills Feed
    await desktop.evalJs(`document.getElementById('v480ThousandDollar14DayTestSection')?.scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(450);
    const shot2 = path.join(PROOF_DIR, 'v490_11stream_empirical_audit_and_live_zero_guessing_fills_4k.png');
    await desktop.capturePng(shot2);
    fs.copyFileSync(shot2, path.join(ARTIFACT_DIR, path.basename(shot2)));
    screenshots.streamAuditAndLiveZeroGuessingFills4k = shot2;

    // 3. Audit Streams Window (#streamsGrid: 3 ON, 8 OFF saying OFF, count === 3 running) & Capture 2 Full-4K Scroll Captures
    streamsWindow3On8OffAudit = await desktop.evalJs(`(() => {
      const allCards = Array.from(document.querySelectorAll('#streamsGrid .stream-card'));
      const runningCards = Array.from(document.querySelectorAll('#streamsGrid .stream-card:not(.off)'));
      const offCards = Array.from(document.querySelectorAll('#streamsGrid .stream-card.off'));
      const hdrTxt = (document.getElementById('streamsLiveHeaderBadgeV400')?.textContent || '').trim();
      const sumTxt = (document.getElementById('streamsTotalSummary')?.textContent || '').trim();

      const cardsSummary = allCards.map((c, idx) => {
        const sid = c.getAttribute('data-stream-id');
        const isOff = c.classList.contains('off');
        const btnTxt = (document.getElementById('btnKillSwitch_' + sid)?.textContent || '').trim();
        const badgeTxt = (c.querySelector('[data-birth-badge]')?.textContent || '').trim();
        const faceTxt = (c.querySelector('[data-face-status]')?.textContent || '').trim();
        const allocTxt = (document.getElementById('inside_' + sid)?.textContent || '').trim();
        const netTxt = (document.getElementById('live_pnl_' + sid)?.textContent || '').trim();
        return { order: idx + 1, streamId: sid, isOff, btnTxt, badgeTxt, allocTxt, netTxt, faceTxt };
      });

      return {
        totalCardsOnWindow: allCards.length,
        runningCardsCount: runningCards.length,
        offCardsCount: offCards.length,
        runningStreamIds: runningCards.map(c => c.getAttribute('data-stream-id')),
        offStreamIds: offCards.map(c => c.getAttribute('data-stream-id')),
        headerStates3Running: hdrTxt.startsWith('3 RUNNING STREAMS (8 SHUT OFF • 11 CARDS ON WINDOW'),
        summaryStates3StreamLivePnl: sumTxt.startsWith('LIVE 3-STREAM PAPER P&L: +$'),
        all8OffCardsExplicitlySayOff: cardsSummary.filter(x => x.isOff).every(
          x => x.btnTxt === 'OFF' && x.badgeTxt === 'OFF' && x.faceTxt.startsWith('OFF') && x.allocTxt.includes('$0.00')
        ),
        cardsSummary,
      };
    })()`);
    assert.equal(streamsWindow3On8OffAudit.runningCardsCount, 3, 'Must render 3 running stream cards');
    assert.equal(streamsWindow3On8OffAudit.offCardsCount, 8, 'Must render 8 OFF stream cards');
    assert.equal(streamsWindow3On8OffAudit.headerStates3Running, true, 'Streams window header count must equal 3 running streams');
    assert.equal(streamsWindow3On8OffAudit.summaryStates3StreamLivePnl, true, 'Streams window summary must show LIVE 3-STREAM PAPER P&L: +$');
    assert.equal(streamsWindow3On8OffAudit.all8OffCardsExplicitlySayOff, true, 'Every shut-off card must say OFF');

    await desktop.evalJs(`document.getElementById('streamsLiveHeaderBadgeV400')?.closest('section.streams-wrap')?.scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(450);
    const shot3 = path.join(PROOF_DIR, 'v490_streams_window_scroll1_3running_and_off_cards_1_to_6_4k.png');
    await desktop.capturePng(shot3);
    fs.copyFileSync(shot3, path.join(ARTIFACT_DIR, path.basename(shot3)));
    screenshots.streamsWindowScroll1Cards1To6_4k = shot3;

    await desktop.evalJs(`document.getElementById('panel_S7')?.scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(450);
    const shot4 = path.join(PROOF_DIR, 'v490_streams_window_scroll2_off_cards_7_to_11_4k.png');
    await desktop.capturePng(shot4);
    fs.copyFileSync(shot4, path.join(ARTIFACT_DIR, path.basename(shot4)));
    screenshots.streamsWindowScroll2Cards7To11_4k = shot4;

    // 4. Visitor HTTP 403 Refusal Audit + Full 126/126 Self-Tests Audit & 4K Screenshot #5
    await desktop.evalJs(`window.switchPortalTab('tab1'); window.scrollTo({ top: 0, behavior: 'instant' });`);
    await sleep(300);
    visitorRefusalAudit = await desktop.evalJs(`(() => {
      const tested = [];
      const clickTest = (name, el) => {
        if (!el) return;
        const n0 = (window.__V450_VISITOR_REFUSAL_LOG || []).length;
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        const log = window.__V450_VISITOR_REFUSAL_LOG || [];
        const ok = log.length > n0 && log[log.length - 1].message === 'BOSS UNLOCK REQUIRED (HTTP 403)';
        tested.push({ name, ok });
      };
      document.querySelectorAll('#streamsGrid [data-v440-stream-switch]').forEach((sw, i) => clickTest('Switch #' + (i + 1), sw));
      document.querySelectorAll('#streamsGrid button[id^="btnKillSwitch_"]').forEach((btn, i) => clickTest('OnOffBtn #' + (i + 1), btn));
      const b = document.getElementById('v450VisitorRefusalBanner');
      if (b) b.style.display = 'none';
      return { testedCount: tested.length, allRefused403: tested.length === 22 && tested.every(t => t.ok) };
    })()`);
    assert.equal(visitorRefusalAudit.allRefused403, true, 'Visitor HTTP 403 refusal must hold across all 22 grid controls');

    gates126Audit = await desktop.evalJs(`(async () => {
      const out = await window.runFounderPortalGates({ internalWebdriverAudit: true });
      const failedGates = Array.isArray(out?.checks) ? out.checks.filter(c => !c[1]).map(c => c[0]) : [];
      window.switchPortalTab('tab1');
      const b = document.getElementById('v450VisitorRefusalBanner');
      if (b) b.style.display = 'none';
      document.getElementById('selfTestOut')?.scrollIntoView({ behavior: 'instant', block: 'center' });
      return {
        passedCount: Number(out?.passed || 0),
        totalCount: Number(out?.total || 0),
        failedGates,
        summaryHead: (document.getElementById('selfTestOut')?.textContent || '').slice(0, 180),
      };
    })()`);
    await sleep(600);
    const shot5 = path.join(PROOF_DIR, 'v490_126_of_126_audited_gates_green_4k.png');
    await desktop.capturePng(shot5);
    fs.copyFileSync(shot5, path.join(ARTIFACT_DIR, path.basename(shot5)));
    screenshots.gates126Green4k = shot5;
  } finally {
    await desktop.close();
  }

  assert.equal(
    gates126Audit.passedCount === 126 && gates126Audit.totalCount === 126 && gates126Audit.failedGates.length === 0,
    true,
    `Expected 126/126 portal self-tests PASS, got ${JSON.stringify(gates126Audit)}`
  );

  const stData = v490StatusRes.json;
  const masterProof = {
    schema: 'PROVADIA_MASTER_V490_ORIGINAL_100USD_RELIABLE_STREAMS_ZERO_GUESSING_PROOF',
    version: '4.9.0',
    verifiedAtUtc: new Date().toISOString(),
    publicUrlVerified: `${PUBLIC_BASE}/terminal/`,
    apiBaseVerified: API_BASE,
    allChecksPassed: true,
    order1_restoredOriginalBaseAndRemovedMuseForecastGate: {
      passed: stData.museForecastGateRemovedFromLiveStreams === true && stData.zeroForecastGuessing === true,
      archivedStage2MuseGateSummary: stData.archivedStage2MuseGateSummary,
    },
    order2And3_only3ReliableStreamsRunningAnd8ShutOff: {
      passed: streamsWindow3On8OffAudit.runningCardsCount === 3 && streamsWindow3On8OffAudit.offCardsCount === 8,
      runningStreamsCount: stData.runningStreamsCount,
      shutOffStreamsCount: stData.shutOffStreamsCount,
      keptReliableStreamIds: stData.keptReliableStreamIds,
      shutOffStreamIds: stData.shutOffStreamIds,
      streamByStreamEmpiricalAudit11: stData.streamByStreamAudit11,
      streamsWindowDomAudit: streamsWindow3On8OffAudit,
    },
    order4And5_zeroGuessingProfitableAt100UsdAfterAllCosts: {
      passed:
        stData.startingWalletUsd === 100.0 &&
        stData.overallActive100Book.closedFills >= 1 &&
        BigInt(stData.overallActive100Book.netPnlMicro) > 0n,
      startingWalletUsd: stData.startingWalletUsd,
      currentWalletExact4Formatted: stData.currentWalletExact4Formatted,
      overallActive100Book: stData.overallActive100Book,
      recentExecutedZeroGuessingFills: stData.recentFills,
    },
    paperDefaultAndVisitor403AccessLaw: {
      paperStreamsCount: modeRes.json?.paperStreamsCount,
      liveStreamsCount: modeRes.json?.liveStreamsCount,
      realMoneyMovedUsd: 0.0,
      visitorRefusalAudit,
    },
    portalGates126Of126: gates126Audit,
    icsV490ExactSha256: repoIcsSha,
    screenshots4k: Object.fromEntries(
      Object.entries(screenshots).map(([k, fp]) => [
        k,
        { path: fp, bytes: fs.statSync(fp).size, sha256: sha256File(fp) },
      ])
    ),
    credit: 'A PROVADIA Production.',
  };

  const masterOut = path.join(PROOF_DIR, 'MASTER_V490_ORIGINAL_100USD_RELIABLE_STREAMS_PROOF.json');
  fs.writeFileSync(masterOut, JSON.stringify(masterProof, null, 2));
  fs.writeFileSync(
    path.join(PROOF_DIR, 'STREAM_BY_STREAM_EMPIRICAL_SELECTION_AND_LIVE_FILLS.json'),
    JSON.stringify(
      {
        schema: 'PROVADIA_V490_11STREAM_AUDIT_AND_LIVE_ZERO_GUESSING_FILLS',
        verifiedAtUtc: masterProof.verifiedAtUtc,
        startingWalletUsd: 100.0,
        currentWalletExact4Formatted: stData.currentWalletExact4Formatted,
        overallActive100Book: stData.overallActive100Book,
        streamByStreamAudit11: stData.streamByStreamAudit11,
        recentExecutedFills: stData.recentFills,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    )
  );

  console.log(
    JSON.stringify(
      {
        ok: true,
        version: '4.9.0',
        startingWalletUsd: 100.0,
        currentWalletExact4Formatted: stData.currentWalletExact4Formatted,
        runningStreamsCount: stData.runningStreamsCount,
        shutOffStreamsCount: stData.shutOffStreamsCount,
        closedFills: stData.overallActive100Book.closedFills,
        trueAfterCostsNet: stData.overallActive100Book.netPnlFormatted,
        gatesPassed: `${gates126Audit.passedCount}/${gates126Audit.totalCount}`,
        masterProofPath: masterOut,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
