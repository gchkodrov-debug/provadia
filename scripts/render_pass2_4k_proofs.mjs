#!/usr/bin/env node
// Pass-2 Headless 3840x2160 4K Proof Renderer:
//   - gate00_supreme_v2_sculpted_upright_4k.png
//   - gate00_supreme_v2_sculpted_flipped_coin_4k.png
//   - gate00_supreme_v2_sculpted_exploded_4k.png
//   - suite_212_showroom_240frame_4k.png
//   - suite_221_showroom_240frame_4k.png
// A PROVADIA Production.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = '/root/provadia-forge';
const OUT_DIR = path.join(ROOT, 'v72_organism', 'proofs');
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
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

fs.mkdirSync(OUT_DIR, { recursive: true });

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const filePath = path.join(ROOT, cleanPath === '/' ? 'gate00_supreme.html' : cleanPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const realRoot = fs.realpathSync(ROOT);
      const realTarget = fs.realpathSync(filePath);
      const allowedLocal = realTarget.startsWith(realRoot) || realTarget.startsWith('/opt/provadia/media/surfer240_v55');
      if (!allowedLocal) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }
      const ext = path.extname(realTarget).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(realTarget).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(msg.params.exceptionDetails?.text || 'Exception');
      } else if (msg.method === 'Network.loadingFailed') {
        this.failedRequests.push(msg.params.errorText || 'loadingFailed');
      }
    });
  }
  ready() {
    return new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on ${method}`));
        }
      }, 90000);
    });
  }
  close() { try { this.ws.close(); } catch {} }
}

async function waitExpr(cdp, expr, maxIter = 50) {
  for (let i = 0; i < maxIter; i++) {
    const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true });
    if (r.result?.value) return true;
    await new Promise((r2) => setTimeout(r2, 300));
  }
  return false;
}

async function capturePng(cdp, filename) {
  const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const buf = Buffer.from(shot.data, 'base64');
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, buf);
  return { file: filename, bytes: buf.length, width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function main() {
  const { server, port } = await startStaticServer();
  const cdpPort = 9250 + Math.floor(Math.random() * 450);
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

  let cdp;
  try {
    const targets = await waitForJson(`http://127.0.0.1:${cdpPort}/json/list`);
    cdp = new CdpClient(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await cdp.ready();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false });

    const outputs = [];

    // 1. GATE-00 SUPREME v2 Sculpted PBR renders
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/gate00_supreme.html` });
    if (!(await waitExpr(cdp, 'Boolean(window.__GATE00)', 60))) throw new Error('window.__GATE00 never initialized!');
    const gState = (await cdp.send('Runtime.evaluate', { expression: 'window.__GATE00.getState()', returnByValue: true })).result?.value;

    for (const [mode, fn] of [
      ['upright', 'gate00_supreme_v2_sculpted_upright_4k.png'],
      ['flipped_coin', 'gate00_supreme_v2_sculpted_flipped_coin_4k.png'],
      ['exploded', 'gate00_supreme_v2_sculpted_exploded_4k.png'],
    ]) {
      await cdp.send('Runtime.evaluate', { expression: `window.__GATE00.setView('${mode}')`, returnByValue: true });
      await new Promise((r) => setTimeout(r, 900));
      outputs.push(await capturePng(cdp, fn));
    }

    // 2. Suite #212 and #221 240-frame <canvas> Showrooms
    const showroomStates = [];
    for (const [sid, frame, fn] of [
      [212, 96, 'suite_212_showroom_240frame_4k.png'],
      [221, 144, 'suite_221_showroom_240frame_4k.png'],
    ]) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/v72_organism/showrooms/suite_${sid}.html` });
      if (!(await waitExpr(cdp, 'Boolean(window.__SHOWROOM)', 40))) throw new Error(`window.__SHOWROOM failed on suite_${sid}`);
      await cdp.send('Runtime.evaluate', { expression: `window.__SHOWROOM.setFrame(${frame})`, awaitPromise: true, returnByValue: true });
      await new Promise((r) => setTimeout(r, 800));
      showroomStates.push((await cdp.send('Runtime.evaluate', { expression: 'window.__SHOWROOM.getState()', returnByValue: true })).result?.value);
      outputs.push(await capturePng(cdp, fn));
    }

    const ok =
      cdp.consoleErrors.length === 0 &&
      cdp.pageErrors.length === 0 &&
      outputs.every((o) => o.width === 3840 && o.height === 2160 && o.bytes > 20000);

    console.log(JSON.stringify({
      gate: 'render_pass2_4k_proofs',
      status: ok ? 'PASS' : 'FAIL',
      gate00State: gState,
      showroomStates,
      outputs,
      consoleErrors: cdp.consoleErrors,
      pageErrors: cdp.pageErrors,
      failedRequests: cdp.failedRequests,
    }, null, 2));

    if (!ok) process.exit(1);
  } finally {
    if (cdp) cdp.close();
    chrome.kill('SIGKILL');
    server.close();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
