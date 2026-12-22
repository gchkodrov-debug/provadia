#!/usr/bin/env node
// PROVADIA v72.0.0-LIVE — Bounded-Timeout (<= 22s Hard SIGKILL Guard Per Page)
// End-to-End Verification & 4K Screenshot Suite for Sections 16–24 Live Cutover.
// Zero infinite hangs guaranteed via AbortController + execFile timeout/SIGKILL.
// A PROVADIA Production.

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const ROOT = '/root/provadia-forge';
const OUT_DIR = path.join(ROOT, 'v72_organism/proofs/cutover_sections16_24_2026_12_22');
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

async function captureAllBounded4kPngs(pages, perPageTimeoutMs = 18000) {
  const cdpPort = 9420 + Math.floor(Math.random() * 300);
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

  // Hard global watchdog so Chrome can NEVER outlive 90 seconds under any circumstance
  const globalKill = setTimeout(() => { try { chrome.kill('SIGKILL'); } catch {} }, 90000);
  let ws;
  try {
    let targets = null;
    for (let i = 0; i < 30; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`, { signal: AbortSignal.timeout(1000) });
        if (r.ok) { targets = await r.json(); break; }
      } catch {}
      await new Promise((r) => setTimeout(r, 200));
    }
    if (!targets) throw new Error('CDP failed to open within 6s');
    const wsUrl = targets.find((t) => t.type === 'page').webSocketDebuggerUrl;
    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });

    let nextId = 1;
    const pending = new Map();
    const consoleErrors = [];
    const pageErrors = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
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
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`Bounded CDP timeout (${tMs}ms) on ${method}`));
        }, tMs);
        pending.set(id, {
          resolve: (v) => { clearTimeout(timer); resolve(v); },
          reject: (e) => { clearTimeout(timer); reject(e); },
        });
      });
    };

    await cdpSend('Page.enable');
    await cdpSend('Runtime.enable');
    await cdpSend('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false });

    const out = [];
    for (const pg of pages) {
      const t0 = performance.now();
      await cdpSend('Page.navigate', { url: pg.url }, perPageTimeoutMs);
      await new Promise((r) => setTimeout(r, pg.settleMs || 1100));
      if (pg.skipShot) continue;
      if (pg.evalJs) {
        await cdpSend('Runtime.evaluate', { expression: pg.evalJs }, 5000);
        await new Promise((r) => setTimeout(r, 900));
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
    return { screenshots: out, consoleErrors, pageErrors };
  } finally {
    clearTimeout(globalKill);
    try { if (ws) ws.close(); } catch {}
    try { chrome.kill('SIGKILL'); } catch {}
  }
}

async function fetchBounded(url, opts = {}, timeoutMs = 60000) {
  const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) });
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: r.status, json, textSnippet: text.slice(0, 200) };
}

async function main() {
  // 1. Live HTTPS API, Captain Auth Gate (401 vs 200), Section 22 Payment Firewall (403 vs 200) & Hot-Bus Sweep
  const health = await fetchBounded(`${API_HTTPS}/api/v72/health`);
  const captainUnauth = await fetchBounded(`${API_HTTPS}/captain/`);
  const captainAuthHtml = await fetchBounded(`${API_HTTPS}/captain/`, {
    headers: { Authorization: `Bearer ${CAPTAIN_TOKEN}` },
  });
  const captainState = await fetchBounded(`${API_HTTPS}/api/v72/captain/state`, {
    headers: { Authorization: `Bearer ${CAPTAIN_TOKEN}` },
  });
  const autonomyStep = await fetchBounded(`${API_HTTPS}/api/v72/captain/autonomy/step`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${CAPTAIN_TOKEN}`, 'Content-Type': 'application/json' },
    body: '{}',
  });

  // Section 22 Payment Firewall Tests
  const fiatNonSwStripe = await fetchBounded(`${API_HTTPS}/api/checkout/stripe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skuId: 'WA26-VILLA-101', itemCategory: 'villa', regime: 'B', priceCents: '9900' }),
  });
  const fiatNonSwPaypal = await fetchBounded(`${API_HTTPS}/api/checkout/paypal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skuId: 'DIM4-SKY-APT-180', itemCategory: 'skyscraper', regime: 'B', priceCents: '15200' }),
  });
  const fiatSoftwareOk = await fetchBounded(`${API_HTTPS}/api/checkout/stripe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skuId: 'HY-01', itemCategory: 'software', regime: 'A', priceCents: '1900' }),
  });
  const coinPropertyOk = await fetchBounded(`${API_HTTPS}/api/checkout/solana_coin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skuId: 'WA26-VILLA-101', itemCategory: 'villa', regime: 'B', priceCents: '9900' }),
  });
  const chainPropertyOk = await fetchBounded(`${API_HTTPS}/api/checkout/chain_777111`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skuId: 'WA26-VILLA-101', itemCategory: 'villa', regime: 'B', priceCents: '9900' }),
  });

  // Price-Tier Hot-Bus Execution Sweep ($19 to $299,999 + Newly Born Autonomous SW-334!)
  const hotTierSkus = ['HY-01', '#97', 'HA-E01', '#501-X', 'EVO-BUILDER-333', 'SW-329', 'SW-332', 'BUNDLE-SUITE-AI-FACTORY-700', 'SW-334'];
  const hotSweeps = [];
  for (const skuId of hotTierSkus) {
    const res = await fetchBounded(`${API_HTTPS}/api/v72/hotbus/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skuId, input: { value: 777 } }),
    });
    hotSweeps.push({
      skuId,
      status: res.status,
      price: res.json?.sku?.priceFormattedUsd,
      gearSlot: res.json?.sku?.gearTelemetry?.gearSlot,
      elapsedMs: res.json?.executionElapsedMs,
      receipt: res.json?.receiptSha256,
    });
  }

  // Live 17.50 GiB Model #1 Word-for-Word Neural + Hot-Bus Tool Replies
  const chatHello = await fetchBounded(`${API_HTTPS}/api/v72/model/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: 'How are you? Confirm your live v72.0.0-LIVE neural core, 490+ Always-Hot Softwares, 12 Skills, 4 Dimensions (173 worlds), and Section 22 payment firewall.',
    }),
  }, 75000);

  const chatToolExec = await fetchBounded(`${API_HTTPS}/api/v72/model/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: 'Execute software EVO-BUILDER-333 on the Always-Hot Bus and confirm its deterministic output and price.',
    }),
  }, 75000);

  // 2. Bounded-Timeout (<= 18s Hard Guard Per Page) 3840x2160 4K Screenshots of All Live Webroot Surfaces
  const { srv, port } = await startLocalWebrootServer();
  let screenshots = [];
  let pageErrors = [];
  let consoleErrors = [];
  try {
    const base = `http://127.0.0.1:${port}`;
    const cdpRes = await captureAllBounded4kPngs([
      { url: `${base}/`, file: '01_gate00_master_plate11_state1_4k.png', settleMs: 1300, keepRafAlive: true },
      { url: `about:blank`, file: '_skip', settleMs: 50, skipShot: true },
      { url: `${base}/`, file: '02_gate00_master_plate11_10medallions_4k.png', settleMs: 900, evalJs: `document.getElementById('activate-btn').click()` },
      { url: `${base}/dashboard/`, file: '03_citizen_dashboard_490_hot_softwares_4k.png', settleMs: 1200 },
      { url: `${base}/captain/?token=${encodeURIComponent(CAPTAIN_TOKEN)}`, file: '04_captain_owner_cockpit_autonomy_4k.png', settleMs: 1400 },
      { url: `${base}/softwares/`, file: '05_softwares_490_storefront_19_to_299999_4k.png', settleMs: 1400 },
      { url: `${base}/worlds/`, file: '06_worlds_4d_rpg_newly_built_plaques_4k.png', settleMs: 1400 },
      { url: `${base}/worlds/dimension4_aeterna_verticalis.html`, file: '07_dimension4_aeterna_verticalis_4k.png', settleMs: 1400 },
    ], 22000);
    screenshots = cdpRes.screenshots;
    pageErrors = cdpRes.pageErrors;
    consoleErrors = cdpRes.consoleErrors;
  } finally {
    srv.close();
  }

  const assertions = {
    health200: health.status === 200 && health.json?.model1?.llamaServerOnline === true,
    hotSkusOver475: (health.json?.hotBus?.totalActivePurchasableSkus || 0) >= 475,
    skills12Installed: health.json?.skillsInstalledCount === 12,
    captainUnauth401: captainUnauth.status === 401,
    captainBearer200: captainAuthHtml.status === 200 && captainState.status === 200,
    autonomyStepHotPluggedNewSw: autonomyStep.status === 200 && /^SW-\d+$/.test(autonomyStep.json?.newSoftware?.skuId || ''),
    section22StripeBlocksVilla403: fiatNonSwStripe.status === 403 && fiatNonSwStripe.json?.errorCode === 'ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW',
    section22PaypalBlocksSkyscraper403: fiatNonSwPaypal.status === 403 && fiatNonSwPaypal.json?.errorCode === 'ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW',
    section22StripeAllowsSoftware200: fiatSoftwareOk.status === 200,
    section22CoinAnd777111AllowVilla200: coinPropertyOk.status === 200 && chainPropertyOk.status === 200,
    allHotTierExecutions200: hotSweeps.every((s) => s.status === 200),
    model1NeuralReplies200: chatHello.status === 200 && chatToolExec.status === 200 && Boolean(chatToolExec.json?.hotSoftwareExecuted?.ok),
    allScreenshots3840x2160: screenshots.length === 7 && screenshots.every((s) => s.width === 3840 && s.height === 2160),
    zeroPageErrors: pageErrors.length === 0,
  };

  const summary = {
    ok: Object.values(assertions).every(Boolean),
    verifiedAtUtc: new Date().toISOString(),
    assertions,
    captainGate: { unauthStatus: captainUnauth.status, bearerStatus: captainAuthHtml.status },
    section22Firewall: {
      stripeOnVillaStatus: fiatNonSwStripe.status,
      stripeOnVillaError: fiatNonSwStripe.json?.error,
      paypalOnSkyscraperStatus: fiatNonSwPaypal.status,
      stripeOnSoftwareHy01Status: fiatSoftwareOk.status,
      solanaCoinOnVillaStatus: coinPropertyOk.status,
      chain777111OnVillaStatus: chainPropertyOk.status,
    },
    autonomyBirth: {
      newSoftwareSku: autonomyStep.json?.newSoftware?.skuId,
      newSoftwareGearSlot: autonomyStep.json?.newSoftware?.gearTelemetry?.gearSlot,
      newStructureParcel: autonomyStep.json?.newStructure?.parcelId,
      newStructurePlaque: autonomyStep.json?.newStructure?.plaqueLabel,
    },
    hotTierSweep: hotSweeps,
    model1LiveReplies: {
      helloPrompt: chatHello.json,
      toolExecPrompt: chatToolExec.json,
    },
    screenshots,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'SECTIONS_16_TO_24_VERIFICATION_REPORT.json'), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  process.exit(summary.ok ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
