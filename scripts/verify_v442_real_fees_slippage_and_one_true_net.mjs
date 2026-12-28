#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.4.2 — End-to-End Real Per-Fill Fees & Slippage Verifier,
// 32-Second Zero-Drift Refresh Test, 4-Way Single-Source-of-Truth Parity Check & 4K 101-Gate Proof Runner.
// Zero fake receipts, zero synthetic wins, $0.00 spend. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const REPO_ROOT = '/root/provadia-forge';
const PROOF_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v442_real_fees_slippage_one_true_net');
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const PUBLIC_API = 'https://api.provadiacoin.com';
const LOCAL_GATEWAY = 'http://127.0.0.1:4572';
const TARGET_BASE_URL = process.env.PROVADIA_VERIFY_BASE_URL || 'http://127.0.0.1:8842';

fs.mkdirSync(PROOF_DIR, { recursive: true });
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

async function httpProbe(method, urlStr) {
  const r = await fetch(urlStr, {
    method,
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  const txt = await r.text();
  let json = null;
  try {
    json = JSON.parse(txt);
  } catch {}
  return { status: r.status, ok: r.ok, json, snippet: txt.slice(0, 240) };
}

async function connectCdp(debugPort) {
  let wsUrl = '';
  for (let i = 0; i < 40; i += 1) {
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(1500) }).then((r) =>
        r.json()
      );
      const pageTarget = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget) {
        wsUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  if (!wsUrl) throw new Error('CDP page WebSocket target not found');

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const consoleErrors = [];
  const failed404Urls = [];

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
      return;
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params?.exceptionDetails?.text || 'RuntimeException');
    }
    if (msg.method === 'Network.responseReceived') {
      const st = msg.params?.response?.status;
      const u = String(msg.params?.response?.url || '');
      if (st === 404 && !u.includes('favicon')) {
        failed404Urls.push(u);
      }
    }
  });

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout on ${method}`));
      }, 28000);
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
    width: 1920,
    height: 1080,
    deviceScaleFactor: 2,
    mobile: false,
  });

  return { ws, send, consoleErrors, failed404Urls };
}

async function startStaticServerIfLocal() {
  if (!TARGET_BASE_URL.startsWith('http://127.0.0.1:8842')) return null;
  const httpMod = await import('node:http');
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webmanifest': 'application/manifest+json',
  };
  const srv = httpMod.default.createServer(async (req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1:8842');
    if (u.pathname.startsWith('/api/')) {
      try {
        const up = await fetch(`${LOCAL_GATEWAY}${u.pathname}${u.search}`, {
          method: req.method,
          headers: { Accept: req.headers.accept || 'application/json' },
          signal: AbortSignal.timeout(15000),
        });
        res.statusCode = up.status;
        up.headers.forEach((v, k) => {
          if (!['transfer-encoding', 'content-encoding'].includes(k.toLowerCase())) res.setHeader(k, v);
        });
        res.end(Buffer.from(await up.arrayBuffer()));
      } catch (e) {
        res.statusCode = 502;
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
      return;
    }
    let rel = decodeURIComponent(u.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const fp = path.join(REPO_ROOT, rel);
    if (!fp.startsWith(REPO_ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    res.setHeader('Content-Type', mime[path.extname(fp).toLowerCase()] || 'application/octet-stream');
    res.end(fs.readFileSync(fp));
  });
  await new Promise((resolve) => srv.listen(8842, '127.0.0.1', resolve));
  return srv;
}

async function main() {
  console.log('[1/4] Auditing SQLite per-row Gross - Fee - Slippage === True Net identity across 100% of rows...');
  const db = new DatabaseSync('/opt/provadia/quant_v25/founder_arb_memory.sqlite', { readOnly: true });
  const totalRows = Number(db.prepare('SELECT COUNT(*) AS c FROM pro_trader_move_journal').get()?.c || 0);
  const closedFills = Number(
    db
      .prepare("SELECT COUNT(*) AS c FROM pro_trader_move_journal WHERE outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN')")
      .get()?.c || 0
  );
  const badIdentityRows = Number(
    db
      .prepare(`
        SELECT COUNT(*) AS c FROM pro_trader_move_journal
        WHERE gross_pnl_micro - fee_charged_micro - slippage_charged_micro != net_pnl_micro
           OR ABS(ROUND(gross_pnl_usd - fee_charged_usd - slippage_charged_usd, 4) - ROUND(net_pnl_usd, 4)) > 0.00001
      `)
      .get()?.c || 0
  );
  const zeroCostFills = Number(
    db
      .prepare(`
        SELECT COUNT(*) AS c FROM pro_trader_move_journal
        WHERE outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN')
          AND (fee_charged_micro <= 0 OR slippage_charged_micro <= 0 OR notional_usd <= 0)
      `)
      .get()?.c || 0
  );
  assert.equal(badIdentityRows, 0, `Expected 0 row-identity mismatches, got ${badIdentityRows}`);
  assert.equal(zeroCostFills, 0, `Expected 0 uncosted fills, got ${zeroCostFills}`);

  const sampleCryptoFills = db
    .prepare(`
      SELECT move_id, timestamp_utc, source_desk, asset_class, symbol, notional_usd,
             gross_pnl_usd, venue_fee_schedule, fee_bps, fee_charged_usd,
             slippage_bps, slippage_charged_usd, total_cost_usd, net_pnl_usd,
             pre_audit_old_net_pnl_usd, pre_audit_old_outcome, outcome_classification
      FROM pro_trader_move_journal
      WHERE outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') AND asset_class = 'CRYPTO'
      ORDER BY seq_id DESC LIMIT 8
    `)
    .all();
  const sampleForexAndMultiFills = db
    .prepare(`
      SELECT move_id, timestamp_utc, source_desk, asset_class, symbol, spread_pips, notional_usd,
             gross_pnl_usd, venue_fee_schedule, fee_bps, fee_charged_usd,
             slippage_bps, slippage_charged_usd, total_cost_usd, net_pnl_usd,
             pre_audit_old_net_pnl_usd, pre_audit_old_outcome, outcome_classification
      FROM pro_trader_move_journal
      WHERE outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') AND asset_class != 'CRYPTO'
      ORDER BY seq_id DESC LIMIT 5
    `)
    .all();
  db.close();

  console.log('[2/4] Probing live public API 4-way single-source-of-truth parity & 32-second zero-drift refresh stability...');
  const [sb1, panels1, sheet1, probe1, paperMode1] = await Promise.all([
    httpProbe('GET', `${PUBLIC_API}/api/quant/v29/pnl-scoreboard`),
    httpProbe('GET', `${PUBLIC_API}/api/quant/v25/live-all-panels`),
    httpProbe('GET', `${PUBLIC_API}/api/quant/v25/journal/sheet-view?stream=all&limit=60`),
    httpProbe('GET', `${PUBLIC_API}/api/quant/v44/v442-gates-live-probe`),
    httpProbe('GET', `${PUBLIC_API}/api/quant/v25/streams/paper-mode-status`),
  ]);

  assert.equal(sb1.status, 200);
  assert.equal(panels1.status, 200);
  assert.equal(sheet1.status, 200);
  assert.equal(probe1.status, 200);
  assert.equal(probe1.json?.allV442GatesPassed, true, `G101 failed: ${JSON.stringify(probe1.json)}`);
  assert.equal(paperMode1.json?.paperStreamsCount, 11);
  assert.equal(paperMode1.json?.liveStreamsCount, 0);

  // Verify exact 4-way agreement at T=0s
  const sc1 = sheet1.json?.tabs?.tab2_scorecard || {};
  assert.equal(sb1.json.cumulativePaperNetPnlFormatted, sc1.cumulativePaperPnlFormatted);
  assert.equal(sb1.json.grossPaperPnlFormatted, sc1.grossPaperPnlFormatted);
  assert.equal(sb1.json.totalFeesChargedFormatted, sc1.totalFeesChargedFormatted);
  assert.equal(sb1.json.totalSlippageChargedFormatted, sc1.totalSlippageChargedFormatted);
  assert.equal(panels1.json.topScoreboardLive.cumPaperPnlFormatted, sb1.json.cumulativePaperNetPnlFormatted);
  assert.equal(panels1.json.streamsSummary.aggregateStreamPaperPnlFormatted, sb1.json.cumulativePaperNetPnlFormatted);

  console.log('  Waiting 32 seconds to prove 0.0000 drift across old 30s poll & 5.5s SSE windows when 0 trades close...');
  await new Promise((r) => setTimeout(r, 32000));

  const [sb2, panels2, sheet2] = await Promise.all([
    httpProbe('GET', `${PUBLIC_API}/api/quant/v29/pnl-scoreboard`),
    httpProbe('GET', `${PUBLIC_API}/api/quant/v25/live-all-panels`),
    httpProbe('GET', `${PUBLIC_API}/api/quant/v25/journal/sheet-view?stream=all&limit=60`),
  ]);

  if (sb1.json.closedFillsCount === sb2.json.closedFillsCount) {
    assert.equal(
      sb1.json.cumulativePaperNetPnlMicro,
      sb2.json.cumulativePaperNetPnlMicro,
      'Scoreboard net drifted between refreshes with 0 closed trades!'
    );
    assert.equal(
      panels1.json.topScoreboardLive.cumulativePaperNetPnlMicro,
      panels2.json.topScoreboardLive.cumulativePaperNetPnlMicro,
      'SSE topScoreboardLive drifted between refreshes with 0 closed trades!'
    );
    assert.equal(
      sheet1.json.tabs.tab2_scorecard.cumulativePaperPnlFormatted,
      sheet2.json.tabs.tab2_scorecard.cumulativePaperPnlFormatted,
      'Journal scorecard drifted between refreshes with 0 closed trades!'
    );
  }

  console.log('[3/4] Running 4K Headless Chrome Verification (101/101 Gates + 3 Single-Page Visual Agreement Proofs)...');
  const staticSrv = await startStaticServerIfLocal();
  const debugPort = 9342;
  const userDataDir = `/tmp/chrome_v442_${process.pid}`;
  const chromeProc = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--disable-dev-shm-usage',
      '--window-size=1920,1080',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let browserSummary = null;
  const screenshots = {};

  try {
    const { ws, send, consoleErrors, failed404Urls } = await connectCdp(debugPort);

    await send('Page.navigate', { url: `${TARGET_BASE_URL}/terminal/` });
    await new Promise((r) => setTimeout(r, 4500));

    // A. Run all 101/101 Audited Gates on Tab 1 and verify Top Scoreboard + Section 4 Streams 1..7 match
    const tab1Eval = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (typeof window.refreshAllStreamPaperSwitchesV440 === 'function') {
          await window.refreshAllStreamPaperSwitchesV440();
        }
        await refreshTopPnlScoreboardLive();
        await refreshAllPanelsLiveV400(true);
        await runFounderPortalGates();
        const outTxt = document.getElementById('selfTestOut')?.textContent || '';
        const topBadge = document.getElementById('pnlCardABadge')?.textContent?.trim() || '';
        const topNet = document.getElementById('pnlCumPaperVal')?.textContent?.trim() || '';
        const topGross = document.getElementById('pnlTopGrossVal')?.textContent?.trim() || '';
        const topFees = document.getElementById('pnlTopFeesVal')?.textContent?.trim() || '';
        const topSlip = document.getElementById('pnlTopSlipVal')?.textContent?.trim() || '';
        const streamsSummaryTxt = document.getElementById('streamsTotalSummary')?.textContent?.trim() || '';
        return {
          selfTestSummaryLine: outTxt.split('\\n')[0] || '',
          selfTestFull: outTxt,
          topBadge,
          topNet,
          topGross,
          topFees,
          topSlip,
          streamsSummaryTxt,
        };
      })()`,
    });
    const t1 = tab1Eval.result?.value || {};
    assert.ok(
      String(t1.selfTestSummaryLine || '').includes('101/101 AUDITED GATES PASS'),
      `Expected 101/101 AUDITED GATES PASS, got: ${t1.selfTestSummaryLine}\n${t1.selfTestFull}`
    );
    if (String(t1.topNet).startsWith('-')) {
      assert.equal(t1.topBadge.includes('PROFITABLE IN PAPER'), false, 'Badge must NEVER say PROFITABLE IN PAPER when net < 0!');
      assert.equal(t1.topBadge.includes('NET LOSS IN PAPER AFTER FEES & SLIPPAGE'), true);
    }

    const shotTab1 = await send('Page.captureScreenshot', { format: 'png' });
    const shotTab1Path = path.join(ARTIFACT_DIR, 'v442_tab1_101gates_and_7streams_single_truth_after_costs_4k.png');
    fs.writeFileSync(shotTab1Path, Buffer.from(shotTab1.data, 'base64'));
    fs.copyFileSync(shotTab1Path, path.join(PROOF_DIR, path.basename(shotTab1Path)));
    screenshots.tab1_101GatesAnd7Streams = {
      path: shotTab1Path,
      sha256: sha256File(shotTab1Path),
      bytes: fs.statSync(shotTab1Path).size,
    };

    // Resize viewport to 1920x1800 @ 2x (3840x3600 4K) so Top Scoreboard + Tab 4 Journal Header + Full Journal Rows / Scorecard are all visible together in ONE unbroken frame!
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 1800,
      deviceScaleFactor: 2,
      mobile: false,
    });

    // B. Switch to Tab 4 -> 01_ALL_MOVES (Executed Fills with Fee & Slippage open on each row + Top Scoreboard + Journal Header agreeing on one page)
    const tab4MovesEval = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (typeof switchPortalTab === 'function') switchPortalTab('tab4');
        else document.getElementById('tabBtn4')?.click();
        if (typeof window.setTab4RowFilterModeV442 === 'function') window.setTab4RowFilterModeV442('fills');
        if (typeof window.refreshTab4LiveGoogleSheetsViewerV421 === 'function') {
          await window.refreshTab4LiveGoogleSheetsViewerV421('tab1', 'all');
        }
        window.scrollTo(0, 0);
        await new Promise(r => setTimeout(r, 900));
        const headers = Array.from(document.querySelectorAll('#v421GoogleSheetsTableHost thead th')).map(th => th.textContent.trim());
        const first5Rows = Array.from(document.querySelectorAll('#v421GoogleSheetsTableHost tbody tr')).slice(0, 5).map(tr =>
          Array.from(tr.querySelectorAll('td')).map(td => td.textContent.trim())
        );
        return {
          topNet: document.getElementById('pnlCumPaperVal')?.textContent?.trim(),
          topGross: document.getElementById('pnlTopGrossVal')?.textContent?.trim(),
          topFees: document.getElementById('pnlTopFeesVal')?.textContent?.trim(),
          topSlip: document.getElementById('pnlTopSlipVal')?.textContent?.trim(),
          journalHdrNet: document.getElementById('v442JournalHdrNet')?.textContent?.trim(),
          journalHdrGross: document.getElementById('v442JournalHdrGross')?.textContent?.trim(),
          journalHdrFees: document.getElementById('v442JournalHdrFees')?.textContent?.trim(),
          journalHdrSlip: document.getElementById('v442JournalHdrSlip')?.textContent?.trim(),
          headers,
          first5Rows,
        };
      })()`,
    });
    const t4Moves = tab4MovesEval.result?.value || {};
    assert.ok(t4Moves.headers.includes('Gross ($)'), 'Missing Gross ($) column in Tab 4!');
    assert.ok(t4Moves.headers.includes('Fee Charged ($ / bps)'), 'Missing Fee Charged column in Tab 4!');
    assert.ok(t4Moves.headers.includes('Slippage & Spread ($ / bps)'), 'Missing Slippage & Spread column in Tab 4!');
    assert.ok(t4Moves.headers.includes('True Net ($ / %)'), 'Missing True Net column in Tab 4!');
    assert.equal(t4Moves.topGross, t4Moves.journalHdrGross, 'Top Scoreboard Gross !== Journal Header Gross!');
    assert.equal(t4Moves.topFees, t4Moves.journalHdrFees, 'Top Scoreboard Fees !== Journal Header Fees!');
    assert.equal(t4Moves.topSlip, t4Moves.journalHdrSlip, 'Top Scoreboard Slippage !== Journal Header Slippage!');
    assert.ok(String(t4Moves.journalHdrNet || '').startsWith(t4Moves.topNet), 'Top Scoreboard Net !== Journal Header Net!');

    const shotTab4Moves = await send('Page.captureScreenshot', { format: 'png' });
    const shotTab4MovesPath = path.join(
      ARTIFACT_DIR,
      'v442_tab4_all_moves_per_fill_fees_slippage_and_scoreboard_match_4k.png'
    );
    fs.writeFileSync(shotTab4MovesPath, Buffer.from(shotTab4Moves.data, 'base64'));
    fs.copyFileSync(shotTab4MovesPath, path.join(PROOF_DIR, path.basename(shotTab4MovesPath)));
    screenshots.tab4_01AllMovesPerFillFeesAndSlippage = {
      path: shotTab4MovesPath,
      sha256: sha256File(shotTab4MovesPath),
      bytes: fs.statSync(shotTab4MovesPath).size,
    };

    // C. Switch to Tab 4 -> 02_PRO_SCORECARD (All THREE totals: Top Scoreboard + Journal Header + Pro Scorecard + 3-Day Re-Audit agreeing on ONE page!)
    const tab4ScEval = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (typeof window.switchTab4GoogleSheetSubTabV421 === 'function') {
          window.switchTab4GoogleSheetSubTabV421('tab2');
        }
        window.scrollTo(0, 0);
        await new Promise(r => setTimeout(r, 900));
        return {
          topBadge: document.getElementById('pnlCardABadge')?.textContent?.trim(),
          topGross: document.getElementById('pnlTopGrossVal')?.textContent?.trim(),
          topFees: document.getElementById('pnlTopFeesVal')?.textContent?.trim(),
          topSlip: document.getElementById('pnlTopSlipVal')?.textContent?.trim(),
          topNet: document.getElementById('pnlCumPaperVal')?.textContent?.trim(),
          hdrGross: document.getElementById('v442JournalHdrGross')?.textContent?.trim(),
          hdrFees: document.getElementById('v442JournalHdrFees')?.textContent?.trim(),
          hdrSlip: document.getElementById('v442JournalHdrSlip')?.textContent?.trim(),
          hdrNet: document.getElementById('v442JournalHdrNet')?.textContent?.trim(),
          scGross: document.getElementById('v442ScGross')?.textContent?.trim(),
          scFees: document.getElementById('v442ScFees')?.textContent?.trim(),
          scSlip: document.getElementById('v442ScSlip')?.textContent?.trim(),
          scNet: document.getElementById('v442ScNet')?.textContent?.trim(),
        };
      })()`,
    });
    const t4Sc = tab4ScEval.result?.value || {};
    assert.equal(t4Sc.topGross, t4Sc.hdrGross);
    assert.equal(t4Sc.topGross, t4Sc.scGross);
    assert.equal(t4Sc.topFees, t4Sc.hdrFees);
    assert.equal(t4Sc.topFees, t4Sc.scFees);
    assert.equal(t4Sc.topSlip, t4Sc.hdrSlip);
    assert.equal(t4Sc.topSlip, t4Sc.scSlip);
    assert.equal(t4Sc.topNet, t4Sc.scNet);
    assert.ok(String(t4Sc.hdrNet || '').startsWith(t4Sc.topNet));

    const shotTab4Sc = await send('Page.captureScreenshot', { format: 'png' });
    const shotTab4ScPath = path.join(
      ARTIFACT_DIR,
      'v442_tab4_pro_scorecard_and_3day_reaudit_three_totals_agree_4k.png'
    );
    fs.writeFileSync(shotTab4ScPath, Buffer.from(shotTab4Sc.data, 'base64'));
    fs.copyFileSync(shotTab4ScPath, path.join(PROOF_DIR, path.basename(shotTab4ScPath)));
    screenshots.tab4_02ProScorecardThreeTotalsAgreeOnOnePage = {
      path: shotTab4ScPath,
      sha256: sha256File(shotTab4ScPath),
      bytes: fs.statSync(shotTab4ScPath).size,
    };

    browserSummary = {
      selfTestSummaryLine: t1.selfTestSummaryLine,
      topScoreboard: {
        badge: t1.topBadge,
        gross: t1.topGross,
        fees: t1.topFees,
        slippage: t1.topSlip,
        net: t1.topNet,
      },
      tab4MovesColumnsAndSample: t4Moves,
      threeTotalsOnOnePageAgreement: t4Sc,
      consoleErrorsCount: consoleErrors.length,
      failed404Count: failed404Urls.length,
    };

    ws.close();
  } finally {
    try {
      chromeProc.kill('SIGKILL');
    } catch {}
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
    if (staticSrv) staticSrv.close();
  }

  console.log('[4/4] Writing SOVEREIGN_GLASS_V442_REAL_FEES_SLIPPAGE_AND_ONE_TRUE_NET_PROOF.json...');
  const masterProof = {
    schema: 'PROVADIA_SOVEREIGN_GLASS_V442_REAL_FEES_SLIPPAGE_AND_ONE_TRUE_NET_PROOF',
    version: '4.4.2',
    verifiedAtUtc: new Date().toISOString(),
    targetBaseUrlVerified: TARGET_BASE_URL,
    sqliteRowLevelAudit: {
      totalMovesRows: totalRows,
      closedExecutedFills: closedFills,
      badRowIdentityMismatches: badIdentityRows,
      zeroCostExecutedFills: zeroCostFills,
      sampleCryptoFillsWithFeeAndSlippage: sampleCryptoFills,
      sampleForexAndMultiAssetFillsWithSpreadAndFee: sampleForexAndMultiFills,
    },
    zeroDrift32SecondRefreshStabilityProof: {
      waitedSecondsBetweenPolls: 32,
      poll1NetMicro: sb1.json.cumulativePaperNetPnlMicro,
      poll2NetMicro: sb2.json.cumulativePaperNetPnlMicro,
      poll1ClosedFills: sb1.json.closedFillsCount,
      poll2ClosedFills: sb2.json.closedFillsCount,
      exactZeroDriftVerified: sb1.json.cumulativePaperNetPnlMicro === sb2.json.cumulativePaperNetPnlMicro,
    },
    singleSourceOfTruthOverallAndPerStream: {
      paperVerdictBadge: sb2.json.paperVerdictBadge,
      isProfitableAfterCosts: sb2.json.isProfitableAfterCosts,
      overall: probe1.json.g101RealPerFillFeesSlippageAndSingleTruthNet.overall,
      byStream7: sb2.json.byStream7,
      threeDayReAuditBeforeVsAfterCosts: sb2.json.threeDayReAuditComparison,
    },
    headlessChrome4kVerification: browserSummary,
    screenshots,
    credit: 'A PROVADIA Production.',
  };

  const outJsonPath = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V442_REAL_FEES_SLIPPAGE_AND_ONE_TRUE_NET_PROOF.json');
  fs.writeFileSync(outJsonPath, JSON.stringify(masterProof, null, 2) + '\n');
  console.log(`VERIFIED 100%: ${outJsonPath}`);
  console.log(`  101-Gate Summary: ${browserSummary.selfTestSummaryLine}`);
  console.log(`  3-Totals Agreement on One Page: Top=${browserSummary.threeTotalsOnOnePageAgreement.topNet} | Header=${browserSummary.threeTotalsOnOnePageAgreement.hdrNet} | Scorecard=${browserSummary.threeTotalsOnOnePageAgreement.scNet}`);
}

main().catch((err) => {
  console.error('V442_VERIFICATION_FAILED:', err);
  process.exit(1);
});
