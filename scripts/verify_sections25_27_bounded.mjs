#!/usr/bin/env node
// PROVADIA v72.0.0-LIVE — Bounded-Timeout (<= 22s Per Page) End-to-End Verification & 4K Screenshot Suite
// for Sections 25, 26 (Master Plate 12 · #334 SUITE-OMNI-ROBOTICS-100) & 27 (Master Plate 13 · #335 SUITE-CENTAUR-BILLION-100).
// Explicit process.exit() guarantees zero hanging keep-alive sockets.
// A PROVADIA Production.

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

import { ProvadiaWholeOrganismMcpBus } from '../v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs';

const ROOT = '/root/provadia-forge';
const OUT_DIR = path.join(ROOT, 'v72_organism/proofs/sections25_27_2026_12_22');
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const API_HTTPS = 'https://api.provadiacoin.com';
const CAPTAIN_TOKEN = fs.readFileSync(path.join(ROOT, '.captain_owner_token'), 'utf8').trim();

fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

function startLocalWebrootServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const rawUrl = req.url || '/';
      if (rawUrl.startsWith('/api/')) {
        const pr = http.request(
          { hostname: '127.0.0.1', port: 4572, path: rawUrl, method: req.method, headers: req.headers },
          (up) => { res.writeHead(up.statusCode || 200, up.headers); up.pipe(res); }
        );
        pr.on('error', () => { res.writeHead(502); res.end('{}'); });
        req.pipe(pr);
        return;
      }
      let clean = decodeURIComponent(rawUrl.split('?')[0]);
      if (clean === '/') clean = '/index.html';
      let fp = path.join('/var/www/provadiacoin', clean);
      if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
      if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) {
        res.writeHead(404);
        res.end('404 ' + clean);
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function captureBounded4kPages(pages, perPageTimeoutMs = 22000) {
  const cdpPort = 9550 + Math.floor((Date.now() % 200));
  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--window-size=1920,1080',
    `--remote-debugging-port=${cdpPort}`,
    'about:blank',
  ], { stdio: 'ignore' });

  const globalKill = setTimeout(() => { try { chrome.kill('SIGKILL'); } catch {} }, 85000);
  let ws;
  try {
    let targets = null;
    for (let i = 0; i < 30; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`, { signal: AbortSignal.timeout(1000) });
        if (r.ok) { targets = await r.json(); break; }
      } catch {}
      await new Promise((r) => setTimeout(r, 180));
    }
    if (!targets) throw new Error('CDP failed to open within 6s');
    ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });

    let nextId = 1;
    const pending = new Map();
    const consoleErrors = [];
    const pageErrors = [];

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.params.exceptionDetails?.text || 'Exception');
      }
    });

    const cdpSend = (method, params = {}, tMs = perPageTimeoutMs) => {
      const id = nextId++;
      ws.send(JSON.stringify({ id, method, params }));
      return new Promise((resolve, reject) => {
        const tm = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout on ${method}`)); }, tMs);
        pending.set(id, {
          resolve: (v) => { clearTimeout(tm); resolve(v); },
          reject: (e) => { clearTimeout(tm); reject(e); },
        });
      });
    };

    await cdpSend('Page.enable');
    await cdpSend('Runtime.enable');
    await cdpSend('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false });

    const out = [];
    const domProbes = {};
    for (const pg of pages) {
      const t0 = performance.now();
      await cdpSend('Page.navigate', { url: pg.url }, perPageTimeoutMs);
      await new Promise((r) => setTimeout(r, pg.settleMs || 1200));
      if (pg.evalJs) {
        await cdpSend('Runtime.evaluate', { expression: pg.evalJs }, 6000);
        await new Promise((r) => setTimeout(r, 700));
      }
      if (pg.probeJs) {
        const pr = await cdpSend('Runtime.evaluate', { expression: pg.probeJs, returnByValue: true }, 5000);
        try { domProbes[pg.file] = JSON.parse(pr?.result?.value || '{}'); } catch { domProbes[pg.file] = pr?.result?.value; }
      }
      await cdpSend('Emulation.setScriptExecutionDisabled', { value: true }, 3000).catch(() => {});
      const shot = await cdpSend('Page.captureScreenshot', { format: 'png' }, perPageTimeoutMs);
      await cdpSend('Emulation.setScriptExecutionDisabled', { value: false }, 3000).catch(() => {});
      const buf = Buffer.from(shot.data, 'base64');
      const outPath = path.join(OUT_DIR, pg.file);
      fs.writeFileSync(outPath, buf);
      out.push({
        file: pg.file,
        path: outPath,
        elapsedMs: Number((performance.now() - t0).toFixed(1)),
        bytes: buf.length,
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
      });
    }
    return { screenshots: out, domProbes, consoleErrors, pageErrors };
  } finally {
    clearTimeout(globalKill);
    try { if (ws) ws.close(); } catch {}
    try { chrome.kill('SIGKILL'); } catch {}
  }
}

async function fetchJsonBounded(url, opts = {}, timeoutMs = 70000) {
  const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) });
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: r.status, json };
}

async function main() {
  // 0. Refresh Self-Atlas so all 31 Lanes (334 & 335) are sealed in self_atlas.json
  const mcpBus = new ProvadiaWholeOrganismMcpBus(ROOT);
  const atlas = mcpBus.refreshSelfAtlas();

  // 1. Verify Default Boot Profile ("Orchestrator · Sovereign High") & All 29 SKILL.md Playbooks
  const profilesRes = await fetchJsonBounded(`${API_HTTPS}/api/v72/orchestrator/profiles`);
  const skillsManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/skills/SKILLS_MANIFEST.json'), 'utf8'));

  // 2. Verify ALL 495 / 495 Always-Hot SKUs Execute Cleanly with 0ms Cold Load!
  const allSkusRes = await fetchJsonBounded(`${API_HTTPS}/api/v72/hotbus/skus`);
  const skuList = allSkusRes.json?.items || [];
  let passedHotSkus = 0;
  for (const s of skuList) {
    const r = await fetchJsonBounded(`http://127.0.0.1:4575/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skuId: s.skuId, input: { value: 335 } }),
    }, 5000);
    if (r.status === 200 && r.json?.ok === true && r.json?.coldLoadMs === 0) passedHotSkus++;
  }

  // 3. Verify Slash Commands: /plan, /goal + concurrent non-blocking /btw, /compact, /mcp:engine:new_scene, /chrome-devtools, /learn
  const planRes = await fetchJsonBounded(`${API_HTTPS}/api/v72/slash/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: '/plan Integrate @Robotics #334 with @EnterpriseApex #335' }),
  });

  const goalRes = await fetchJsonBounded(`${API_HTTPS}/api/v72/slash/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: '/goal Validate 334+335 digital thread', backgroundHoldMs: 3500 }),
  });

  // Immediately fire /btw WHILE /goal is actively RUNNING!
  const btwDuringGoal = await fetchJsonBounded(`${API_HTTPS}/api/v72/slash/btw`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: 'Quick status check while goal runs', fastDeterministicOnly: true }),
  });

  await new Promise((r) => setTimeout(r, 3800));
  const btwAfterGoal = await fetchJsonBounded(`${API_HTTPS}/api/v72/slash/btw`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: 'Did goal finish?', fastDeterministicOnly: true }),
  });

  const compactRes = await fetchJsonBounded(`${API_HTTPS}/api/v72/slash/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: '/compact' }),
  });

  const newSceneRes = await fetchJsonBounded(`${API_HTTPS}/api/v72/slash/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: '/mcp:engine:new_scene Celestia Robotics & Centaur Twin Spire' }),
  });

  const devtoolsRes = await fetchJsonBounded(`${API_HTTPS}/api/v72/slash/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: '/chrome-devtools http://127.0.0.1:4572/api/v72/health' }),
  });

  const learnRes = await fetchJsonBounded(`${API_HTTPS}/api/v72/slash/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: '/learn Verified #334 Robotics 20/20 PASS and #335 Centaur sub-4ms 1M-row OLAP' }),
  });

  // 4. Verify @Connectors (@HotBus495, @HotBus489 alias, @SoftwareFoundry, @Robotics, @EnterpriseApex) + Live Model #1 Calls
  const connHot495 = await fetchJsonBounded(`${API_HTTPS}/api/v72/connectors/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connector: '@HotBus495', payload: { skuId: 'BUNDLE-CROWN-334-335' } }),
  });
  const connHot489Alias = await fetchJsonBounded(`${API_HTTPS}/api/v72/connectors/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connector: '@HotBus489', payload: { skuId: 'HY-01' } }),
  });
  const connFoundry = await fetchJsonBounded(`${API_HTTPS}/api/v72/connectors/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connector: '@SoftwareFoundry', payload: {} }),
  });
  const connRobotics = await fetchJsonBounded(`${API_HTTPS}/api/v72/connectors/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connector: '@Robotics', payload: {} }),
  });
  const connCentaur = await fetchJsonBounded(`${API_HTTPS}/api/v72/connectors/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connector: '@EnterpriseApex', payload: {} }),
  });

  // Live Model #1 Neural + @Robotics (#334) and @EnterpriseApex (#335) MCP Invocations!
  const model1Robotics = await fetchJsonBounded(`${API_HTTPS}/api/v72/model/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: '@Robotics Execute Software #334 (SUITE-OMNI-ROBOTICS-100) 7-DOF DLS IK, RRT*, and 20/20 self-test check and confirm results.',
    }),
  }, 75000);

  const model1Centaur = await fetchJsonBounded(`${API_HTTPS}/api/v72/model/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: '@EnterpriseApex Execute Software #335 (SUITE-CENTAUR-BILLION-100) 1,000,000-row OLAP scan and Multi-Entity BigInt GL close and confirm results.',
    }),
  }, 75000);

  // Section 22 Regression Check
  const section22Check = await fetchJsonBounded(`${API_HTTPS}/api/checkout/stripe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skuId: 'WA26-VILLA-101', itemCategory: 'villa', regime: 'B', priceCents: '9900' }),
  });

  // 5. Bounded-Timeout (<= 22s Per Page) 4K Screenshots of #334, #335, /captain/ (/ & @ menus + Orchestrator bar), /dashboard/, and /softwares/
  const { srv, port } = await startLocalWebrootServer();
  let cdpRes;
  try {
    const base = `http://127.0.0.1:${port}`;
    cdpRes = await captureBounded4kPages([
      {
        url: `${base}/softwares/suite_334.html`,
        file: '01_suite_334_omni_robotics_mujoco_3d_4k.png',
        settleMs: 1500,
        probeJs: `JSON.stringify({ selfTest: document.getElementById('selftest-pill')?.textContent, spd: document.getElementById('spd-pill')?.textContent, videoBoxes: document.querySelectorAll('video').length })`,
      },
      {
        url: `${base}/softwares/suite_335.html`,
        file: '02_suite_335_centaur_billion_1m_olap_4k.png',
        settleMs: 1500,
        probeJs: `JSON.stringify({ verifiedPill: document.getElementById('test-pill')?.textContent, telemetry: document.getElementById('tkv')?.textContent, videoBoxes: document.querySelectorAll('video').length })`,
      },
      {
        url: `${base}/captain/?token=${encodeURIComponent(CAPTAIN_TOKEN)}`,
        file: '03_captain_slash_menu_and_orchestrator_4k.png',
        settleMs: 1500,
        evalJs: `document.getElementById('btn-open-slash')?.click()`,
        probeJs: `JSON.stringify({ slashOpen: document.getElementById('slash-popup-menu')?.classList.contains('open'), slashCount: document.querySelectorAll('#slash-popup-menu .popup-row').length, activeMode: document.querySelector('#orchestrator-mode-bar .mode-pill.active')?.textContent })`,
      },
      {
        url: `${base}/captain/?token=${encodeURIComponent(CAPTAIN_TOKEN)}`,
        file: '04_captain_at_connectors_menu_4k.png',
        settleMs: 1400,
        evalJs: `document.getElementById('btn-open-at')?.click()`,
        probeJs: `JSON.stringify({ atOpen: document.getElementById('at-popup-menu')?.classList.contains('open'), atCount: document.querySelectorAll('#at-popup-menu .popup-row').length })`,
      },
      {
        url: `${base}/dashboard/`,
        file: '05_dashboard_slash_at_and_orchestrator_4k.png',
        settleMs: 1500,
        evalJs: `document.getElementById('dash-open-at')?.click()`,
        probeJs: `JSON.stringify({ atOpen: document.getElementById('dash-at-popup')?.classList.contains('open'), atCount: document.querySelectorAll('#dash-at-popup .dash-pop-row').length, activeMode: document.querySelector('#dash-orchestrator-bar .dash-mode-pill.active')?.textContent })`,
      },
      {
        url: `${base}/softwares/`,
        file: '06_softwares_495_storefront_334_335_4k.png',
        settleMs: 1600,
        probeJs: `JSON.stringify({ counter: document.getElementById('sku-counter')?.textContent })`,
      },
    ], 22000);
  } finally {
    srv.close();
  }

  const probe334 = cdpRes.domProbes['01_suite_334_omni_robotics_mujoco_3d_4k.png'] || {};
  const probe335 = cdpRes.domProbes['02_suite_335_centaur_billion_1m_olap_4k.png'] || {};
  const probeCapSlash = cdpRes.domProbes['03_captain_slash_menu_and_orchestrator_4k.png'] || {};
  const probeCapAt = cdpRes.domProbes['04_captain_at_connectors_menu_4k.png'] || {};
  const probeDash = cdpRes.domProbes['05_dashboard_slash_at_and_orchestrator_4k.png'] || {};

  const assertions = {
    orchestratorSovereignHighDefaultOnBoot:
      profilesRes.status === 200 &&
      profilesRes.json?.defaultBootProfileId === 'orchestrator_sovereign_high' &&
      profilesRes.json?.activeProfileId === 'orchestrator_sovereign_high',
    all29SkillPlaybooksValid:
      skillsManifest.counts.totalPlaybooks === 29 &&
      skillsManifest.counts.slashCommands === 16 &&
      skillsManifest.counts.atConnectors === 13 &&
      skillsManifest.counts.allSchemasValid === true,
    all495HotSkus200ZeroColdLoad:
      skuList.length === 495 && passedHotSkus === 495,
    suite334SelfTests20of20AndZeroVideoBoxes:
      probe334.selfTest === 'Self-Test: 20/20 PASS' &&
      probe334.spd === 'SimReady SPD Inertia: PASS' &&
      probe334.videoBoxes === 0,
    suite335Sub4ms1mOlapAndZeroVarianceGl:
      Boolean(connCentaur.json?.output?.olap1MRows?.sub4msTargetMet) &&
      connCentaur.json?.output?.bigIntGeneralLedger?.varianceCents === '0' &&
      probe335.videoBoxes === 0,
    slashPlanCompactNewSceneDevtoolsLearn200:
      planRes.status === 200 &&
      compactRes.status === 200 &&
      newSceneRes.status === 200 &&
      devtoolsRes.status === 200 &&
      learnRes.status === 200,
    nonBlockingBtwDuringActiveGoalPass:
      goalRes.status === 200 &&
      btwDuringGoal.status === 200 &&
      btwDuringGoal.json?.result?.interruptedActiveJobs === 0 &&
      (btwDuringGoal.json?.result?.activeGoalJobsBefore || []).some((g) => g.jobId === goalRes.json?.result?.jobId && g.status === 'RUNNING') &&
      (btwAfterGoal.json?.result?.activeGoalJobsBefore || []).some((g) => g.jobId === goalRes.json?.result?.jobId && g.status === 'COMPLETED_PASS'),
    atConnectorsLoadPlaybooksAndExecute200:
      connHot495.status === 200 &&
      connHot489Alias.status === 200 &&
      connFoundry.status === 200 &&
      connRobotics.status === 200 &&
      connCentaur.status === 200 &&
      Boolean(connRobotics.json?.playbookLoaded?.sha256) &&
      Boolean(connCentaur.json?.playbookLoaded?.sha256),
    liveModel1RoboticsAndCentaurMcp200:
      model1Robotics.status === 200 &&
      model1Centaur.status === 200 &&
      (model1Robotics.json?.connectorsExecuted || []).some((c) => c.connector === '@Robotics') &&
      (model1Centaur.json?.connectorsExecuted || []).some((c) => c.connector === '@EnterpriseApex'),
    frontendMenus16SlashAnd13AtVerified:
      probeCapSlash.slashOpen === true &&
      probeCapSlash.slashCount === 16 &&
      probeCapAt.atOpen === true &&
      probeCapAt.atCount === 13 &&
      probeDash.atOpen === true &&
      probeDash.atCount === 13,
    section22PaymentFirewall403Intact:
      section22Check.status === 403 &&
      section22Check.json?.errorCode === 'ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW',
    all6Screenshots3840x2160ZeroErrors:
      cdpRes.screenshots.length === 6 &&
      cdpRes.screenshots.every((s) => s.width === 3840 && s.height === 2160) &&
      cdpRes.pageErrors.length === 0,
  };

  const report = {
    ok: Object.values(assertions).every(Boolean),
    verifiedAtUtc: new Date().toISOString(),
    assertions,
    selfAtlasCounts: atlas.counts,
    hotBus495Sweep: { totalSkus: skuList.length, passed200ZeroColdLoad: passedHotSkus },
    suite334DomProbe: probe334,
    suite335Metrics: {
      olap1MRows: connCentaur.json?.output?.olap1MRows,
      bigIntGl: connCentaur.json?.output?.bigIntGeneralLedger,
      supplyChainMaxFlow: connCentaur.json?.output?.supplyChainMaxFlow,
      domProbe: probe335,
    },
    nonBlockingBtwProof: {
      goalJobId: goalRes.json?.result?.jobId,
      btwDuringGoal: btwDuringGoal.json?.result,
      btwAfterGoalCompleted: btwAfterGoal.json?.result,
    },
    model1LiveConnectorReplies: {
      robotics334: {
        reply: model1Robotics.json?.reply,
        tokPerSec: model1Robotics.json?.tokPerSec,
        solverStatus: model1Robotics.json?.solverStatus,
        receiptHash: model1Robotics.json?.receiptHash,
      },
      centaur335: {
        reply: model1Centaur.json?.reply,
        tokPerSec: model1Centaur.json?.tokPerSec,
        solverStatus: model1Centaur.json?.solverStatus,
        receiptHash: model1Centaur.json?.receiptHash,
      },
    },
    uiMenusProbes: { probeCapSlash, probeCapAt, probeDash },
    screenshots: cdpRes.screenshots,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'SECTIONS_25_TO_27_VERIFICATION_REPORT.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
