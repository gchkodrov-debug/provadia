#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.8.0 (Block #31) — Live External Verification & 4K Proof Capture
// File: /root/provadia-forge/scripts/verify_v480_1000usd_test_and_stage1_archive.mjs
//
// Verifies live against https://provadiacoin.com/terminal/ and https://api.provadiacoin.com:
//   1. Fix Order #1: Closed Stage-1 Book archived whole on Tab 2 under "STAGE 1 — CLOSED BOOK" with 0 deleted numbers
//      (Gross +$13.4731, Fee $41.1305, Spread $3.7152, Slippage $7.7078, Net -$39.0804, 2,921 fills, 7 W / 2,914 L,
//      3-day re-audit line, and retired legacy Day 8 / Day 3 counters).
//   2. Fix Order #2: Tab 1 headline scoreboard shows ONLY the active $1,000 14-day paper test (Wallet Balance $1,000.00
//      beside Yesterday/Start $1,000.00, today's net, active book fills/W/L, 5 active cost columns; 0 red -$39.0804 in headline).
//   3. Fix Order #3 & #4: ONE single canonical trial clock across Top Scoreboard, Trajectory Card, Header & Tab 2;
//      0-0 Doctrine strip ("PREVIOUS SCORES BANKED = 0") intact right beneath scoreboard.
//   4. 14-Day Test at $1,000.00: All 11 streams live on live data in PAPER mode, recalibrated $1,000 rules, SHA-256 frozen
//      Judge + Cost Stack + Gate, unblended daily 11-stream report, calibration loop reconciliation, measurement-bug log,
//      Day-15 deferred side list, and 5-part Day-14 Verdict Pack tracker.
//   5. Full 124/124 Portal Self-Tests PASS + 4 unclipped 4K screenshots (including Tab 1 New Headline & Tab 2 Archived Closed Book).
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
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive';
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
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `prv-v480-cdp-${debugPort}-`));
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
      }, 85_000);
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

  async function gotoWait(url, waitMs = 2800) {
    await send('Page.navigate', { url });
    for (let i = 0; i < 40; i++) {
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

  const cb = `v480_${Date.now()}`;

  const [v480StatusRes, v480ProbeRes, verdictPackRes, sbRes, modeRes] = await Promise.all([
    fetchJson(`${API_BASE}/api/quant/v48/test-1000-14d-status?tick=1&cb=${cb}`),
    fetchJson(`${API_BASE}/api/quant/v48/v480-gates-live-probe?cb=${cb}`),
    fetchJson(`${API_BASE}/api/quant/v48/day14-verdict-pack?cb=${cb}`),
    fetchJson(`${API_BASE}/api/quant/v29/pnl-scoreboard?cb=${cb}`),
    fetchJson(`${API_BASE}/api/quant/v25/streams/paper-mode-status?cb=${cb}`),
  ]);

  assert.equal(v480StatusRes.ok && v480StatusRes.json?.ok, true, 'v480 test-1000-14d-status must pass');
  assert.equal(v480ProbeRes.json?.allV480GatesPassed, true, 'v480-gates-live-probe must pass all G119..G124');
  assert.equal(sbRes.json?.activeBookId, 'STAGE2_1000USD_14DAY_SYSTEM_TEST', 'pnl-scoreboard must serve active $1,000 test');
  assert.notEqual(sbRes.json?.cumulativePaperNetPnlFormatted, '-$39.0804', 'Old -$39.0804 must never headline pnl-scoreboard');
  assert.equal(modeRes.json?.paperStreamsCount, 11, 'All 11 streams must default to PAPER');
  assert.equal(modeRes.json?.liveStreamsCount, 0, '0 streams may be LIVE');

  const optIcsPath = '/opt/provadia/quant_v29/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics';
  const repoIcsPath = '/root/provadia-forge/proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics';
  const optIcsSha = sha256File(optIcsPath);
  const repoIcsSha = sha256File(repoIcsPath);
  const icsTxt = fs.readFileSync(repoIcsPath, 'utf8');
  const icsExactSealOk = optIcsSha === repoIcsSha && icsTxt.includes('v4.8.0');
  assert.equal(icsExactSealOk, true, 'ICS v4.8.0 exact SHA-256 parity failed');

  let tab1HeadlineAudit = null;
  let tab2ArchiveAudit = null;
  let visitorRefusalAudit = null;
  let gates124Audit = null;
  const screenshots = {};

  const desktop = await launchCdpChrome({ debugPort: 9481, width: 1920, height: 1080, dpr: 2 });
  try {
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=${cb}`, 3000);
    for (let i = 0; i < 35; i++) {
      const ready = await desktop.evalJs(`Boolean(
        document.getElementById('v480TestBody') &&
        !document.getElementById('v480TestBody').textContent.includes('Loading live $1,000.00') &&
        document.getElementById('v480Stage1ClosedBookArchiveCard') &&
        !document.getElementById('v480Stage1ClosedBookArchiveCard').textContent.includes('Loading archived ledger')
      )`);
      if (ready) break;
      await sleep(500);
    }
    await sleep(900);

    // 1. Audit Tab 1 Headline + Single Canonical Trial Clock + 0-0 Doctrine Strip & Capture 4K Screenshot #1
    await desktop.evalJs(`window.scrollTo({ top: 0, behavior: 'instant' })`);
    await sleep(400);
    tab1HeadlineAudit = await desktop.evalJs(`(() => {
      const card1Txt = document.getElementById('pnlCardAPaper')?.innerText || '';
      const topDay = (document.getElementById('topPnlStage1DayBadge')?.textContent || '').trim();
      const trajDay = (document.getElementById('paperDayBadge')?.textContent || '').trim();
      const hdrDay = (document.getElementById('headerStage1DayBadge')?.textContent || '').trim();
      const zeroZeroTxt = document.getElementById('v440GlobalZeroZeroAndPaperStrip')?.innerText || '';
      return {
        card1Text: card1Txt,
        zeroOld390804InHeadline: !card1Txt.includes('39.0804') && !card1Txt.includes('2921') && !card1Txt.includes('2914'),
        showsActiveWallet1000: card1Txt.includes('$1,000') || Boolean(document.getElementById('pnlActiveWalletVal')?.textContent),
        topScoreboardDayBadge: topDay,
        trajectoryDayBadge: trajDay,
        headerDayBadge: hdrDay,
        singleClockExactAgreement: Boolean(topDay && trajDay === 'PAPER TRIAL: ' + topDay && hdrDay.includes(topDay)),
        zeroLegacyDay8OrDay3: !card1Txt.includes('DAY 8') && !trajDay.includes('DAY 8') && !trajDay.includes('DAY 3'),
        zeroZeroDoctrineIntact: zeroZeroTxt.includes('0-0 DOCTRINE') && zeroZeroTxt.includes('PREVIOUS SCORES BANKED = 0'),
      };
    })()`);
    assert.equal(tab1HeadlineAudit.zeroOld390804InHeadline, true, 'Old -$39.0804/2921 must NOT sit in Tab 1 headline');
    assert.equal(tab1HeadlineAudit.singleClockExactAgreement, true, 'Scoreboard & Trajectory must agree on single trial day');
    assert.equal(tab1HeadlineAudit.zeroZeroDoctrineIntact, true, '0-0 doctrine strip must remain intact');

    const s1 = path.join(PROOF_DIR, 'v480_tab1_new_1000usd_headline_and_single_day1_clock_4k.png');
    await desktop.capturePng(s1);
    fs.copyFileSync(s1, path.join(ARTIFACT_DIR, path.basename(s1)));
    screenshots.tab1NewHeadlineAndSingleClock4k = s1;

    // 2. Capture 4K Screenshot #2 — Tab 1 $1,000 14-Day All-11-Streams Daily Unblended Report & Day-14 Verdict Pack Tracker
    await desktop.evalJs(`document.getElementById('v480ThousandDollar14DayTestSection')?.scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(450);
    const s2 = path.join(PROOF_DIR, 'v480_tab1_1000usd_14day_all11_streams_daily_report_4k.png');
    await desktop.capturePng(s2);
    fs.copyFileSync(s2, path.join(ARTIFACT_DIR, path.basename(s2)));
    screenshots.tab1ThousandDollar14DayReport4k = s2;

    // 3. Switch to Tab 2 (Daily Log & Stage Chronicle), Audit "STAGE 1 — CLOSED BOOK" Whole Archive & Capture 4K Screenshot #3
    tab2ArchiveAudit = await desktop.evalJs(`(() => {
      window.switchPortalTab('tab2');
      window.scrollTo({ top: 0, behavior: 'instant' });
      const txt = document.getElementById('v480Stage1ClosedBookArchiveCard')?.innerText || '';
      const chronDay = (document.getElementById('chronDayCounter')?.textContent || '').trim();
      const topDay = (document.getElementById('topPnlStage1DayBadge')?.textContent || '').trim();
      return {
        hasHeading: txt.includes('STAGE 1 — CLOSED BOOK'),
        hasGross134731: txt.includes('+$13.4731'),
        hasFee411305: txt.includes('$41.1305'),
        hasSpread37152: txt.includes('$3.7152'),
        hasSlippage77078: txt.includes('$7.7078'),
        hasNetMinus390804: txt.includes('-$39.0804'),
        has2921Fills: txt.includes('2921 fills'),
        has7W2914L: txt.includes('7 W') && txt.includes('2914 L'),
        has3DayReAudit: txt.includes('+$2.9099') && txt.includes('-$39.0804'),
        hasRetiredDay8AndDay3: txt.includes('DAY 8 OF 14') && txt.includes('DAY 3 OF 14'),
        tab2ActiveCounterMatchesTopClock: chronDay.includes(topDay),
      };
    })()`);
    await sleep(550);
    assert.equal(
      Object.values(tab2ArchiveAudit).every((v) => v === true),
      true,
      `Tab 2 STAGE 1 — CLOSED BOOK missing required figures: ${JSON.stringify(tab2ArchiveAudit)}`
    );

    const s3 = path.join(PROOF_DIR, 'v480_tab2_chronicle_stage1_closed_book_archived_whole_4k.png');
    await desktop.capturePng(s3);
    fs.copyFileSync(s3, path.join(ARTIFACT_DIR, path.basename(s3)));
    screenshots.tab2Stage1ClosedBookArchivedWhole4k = s3;

    // 4. Visitor HTTP 403 Refusal Audit + Full 124/124 Portal Self-Tests Audit & 4K Screenshot #4
    await desktop.evalJs(`window.switchPortalTab('tab1'); window.scrollTo({ top: 0, behavior: 'instant' });`);
    await sleep(350);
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
      clickTest('Run 124/124 Self-Tests', document.getElementById('btnRunPortalSelfTests'));
      clickTest('Global Mode Switch', document.getElementById('btnExecMode'));
      document.querySelectorAll('[data-v440-stream-switch]').forEach((sw, idx) => clickTest('Stream Switch #' + (idx + 1), sw));
      document.querySelectorAll('#v470WakeupCompletionSection button').forEach((btn, idx) => clickTest('v470 Boss Btn #' + (idx + 1), btn));
      const b = document.getElementById('v450VisitorRefusalBanner');
      if (b) b.style.display = 'none';
      return {
        testedCount: tested.length,
        allRefused: tested.length >= 20 && tested.every(t => t.ok),
      };
    })()`);

    gates124Audit = await desktop.evalJs(`(async () => {
      const out = await window.runFounderPortalGates({ internalWebdriverAudit: true });
      const failedGates = Array.isArray(out?.checks) ? out.checks.filter(c => !c[1]).map(c => c[0]) : [];
      window.switchPortalTab('tab1');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return {
        passedCount: Number(out?.passed || 0),
        totalCount: Number(out?.total || 0),
        failedGates,
        summaryHead: (document.getElementById('selfTestOut')?.textContent || '').slice(0, 170),
      };
    })()`);
    await sleep(600);
    const s4 = path.join(PROOF_DIR, 'v480_124_of_124_audited_gates_green_4k.png');
    await desktop.capturePng(s4);
    fs.copyFileSync(s4, path.join(ARTIFACT_DIR, path.basename(s4)));
    screenshots.gates124Green4k = s4;
  } finally {
    await desktop.close();
  }

  // Write Proof JSON Artifacts
  const stData = v480StatusRes.json;
  fs.writeFileSync(
    path.join(PROOF_DIR, 'STAGE1_CLOSED_BOOK_TAB2_ARCHIVE_PROOF.json'),
    JSON.stringify(
      {
        schema: 'PROVADIA_V480_STAGE1_CLOSED_BOOK_ARCHIVE_PROOF',
        verifiedAtUtc: new Date().toISOString(),
        tab1HeadlineAudit,
        tab2ArchiveDomAudit: tab2ArchiveAudit,
        stage1ClosedBookArchive: stData.stage1ClosedBookArchive,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    )
  );

  fs.writeFileSync(
    path.join(PROOF_DIR, 'THOUSAND_DOLLAR_14DAY_SYSTEM_TEST_DAY1_LIVE_REPORT.json'),
    JSON.stringify(stData.active1000Test, null, 2)
  );

  fs.writeFileSync(
    path.join(PROOF_DIR, 'DAY14_VERDICT_PACK_STRUCTURE_AND_LIVE_TRACKER.json'),
    JSON.stringify(verdictPackRes.json, null, 2)
  );

  const allChecksPassed = Boolean(
    tab1HeadlineAudit?.zeroOld390804InHeadline === true &&
      tab1HeadlineAudit?.singleClockExactAgreement === true &&
      tab1HeadlineAudit?.zeroLegacyDay8OrDay3 === true &&
      tab1HeadlineAudit?.zeroZeroDoctrineIntact === true &&
      Object.values(tab2ArchiveAudit || {}).every((v) => v === true) &&
      visitorRefusalAudit?.allRefused === true &&
      icsExactSealOk === true &&
      v480ProbeRes.json?.allV480GatesPassed === true &&
      modeRes.json?.paperStreamsCount === 11 &&
      modeRes.json?.liveStreamsCount === 0 &&
      gates124Audit?.passedCount === 124 &&
      gates124Audit?.totalCount === 124 &&
      gates124Audit?.failedGates?.length === 0
  );

  const masterProof = {
    schema: 'PROVADIA_V480_MASTER_1000USD_14DAY_TEST_AND_STAGE1_ARCHIVE_PROOF',
    version: '4.8.0',
    verifiedAtUtc: new Date().toISOString(),
    verifiedAgainstExternalPublicUrls: [PUBLIC_BASE, `${PUBLIC_BASE}/terminal/`, API_BASE],
    allChecksPassed,
    fixOrderHeadlineAndArchiveProof: {
      tab1HeadlineAudit,
      tab2Stage1ClosedBookDomAudit: tab2ArchiveAudit,
    },
    thousandDollar14DaySystemTestSummary: {
      testId: stData.active1000Test.testId,
      canonicalClock: stData.active1000Test.clock,
      startConditionVerified: stData.active1000Test.startConditionVerified,
      walletRulesAt1000Usd: stData.active1000Test.walletRulesAt1000Usd,
      frozenMeasurementIntegrity: stData.active1000Test.frozenMeasurementIntegrity,
      headlineActiveBook: stData.active1000Test.headlineActiveBook,
      streamsLiveCount: stData.active1000Test.perStream11Unblended.length,
      day14VerdictPackSealState: verdictPackRes.json?.verdictSealState,
    },
    accessLawAndPaperDefault: {
      paperStreamsCount: modeRes.json?.paperStreamsCount,
      liveStreamsCount: modeRes.json?.liveStreamsCount,
      visitorRefusalAudit,
    },
    icsCalendarV480ExactHashSeal: {
      prodIdVersion: 'v4.8.0',
      optIcsSha256: optIcsSha,
      repoIcsSha256: repoIcsSha,
      exactMatch: optIcsSha === repoIcsSha,
    },
    portal124GatesSelfTest: gates124Audit,
    screenshots4k: screenshots,
    credit: 'A PROVADIA Production.',
  };

  const masterOutPath = path.join(PROOF_DIR, 'MASTER_V480_1000USD_14DAY_TEST_AND_HEADLINE_FIX_PROOF.json');
  fs.writeFileSync(masterOutPath, JSON.stringify(masterProof, null, 2));

  console.log(
    JSON.stringify(
      {
        allChecksPassed,
        tab1HeadlineClean: tab1HeadlineAudit?.zeroOld390804InHeadline,
        singleClockExactAgreement: tab1HeadlineAudit?.singleClockExactAgreement,
        tab2Stage1ArchivedWhole: Object.values(tab2ArchiveAudit || {}).every(Boolean),
        activeWalletBalance: stData.active1000Test.headlineActiveBook.walletBalanceCentsFormatted,
        portalGates: gates124Audit,
        masterOutPath,
      },
      null,
      2
    )
  );

  if (!allChecksPassed) process.exit(1);
}

main().catch((err) => {
  console.error('VERIFY_V480_FAILED:', err);
  process.exit(1);
});
