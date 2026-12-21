#!/usr/bin/env node
// Headless 3840x2160 4K WebGL Proof Renderer for GATE-00 SUPREME
// Uses local Chrome + SwiftShader + Node 22 built-in WebSocket CDP (0 npm deps!)
// Captures upright, 180° flipped Coin ("P" PROVADIA), and exploded 7-deck views.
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
  '.svg': 'image/svg+xml',
};

fs.mkdirSync(OUT_DIR, { recursive: true });

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const filePath = path.join(ROOT, cleanPath === '/' ? 'gate00_supreme.html' : cleanPath);
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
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
      }, 60000);
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function main() {
  const { server, port } = await startStaticServer();
  const cdpPort = 9222 + Math.floor(Math.random() * 500);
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
    const pageTarget = targets.find((t) => t.type === 'page');
    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.ready();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    // Exact 3840x2160 4K logical capture via deviceScaleFactor=2 at 1920x1080 CSS!
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 2,
      mobile: false,
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/gate00_supreme.html` });
    // Wait for Three.js + window.__GATE00
    for (let i = 0; i < 40; i++) {
      const res = await cdp.send('Runtime.evaluate', { expression: 'Boolean(window.__GATE00)', returnByValue: true });
      if (res.result?.value) break;
      await new Promise((r) => setTimeout(r, 300));
    }
    const readyRes = await cdp.send('Runtime.evaluate', { expression: 'Boolean(window.__GATE00)', returnByValue: true });
    if (!readyRes.result?.value) throw new Error('window.__GATE00 never initialized!');

    const views = [
      { mode: 'upright', file: 'gate00_supreme_upright_4k.png' },
      { mode: 'flipped_coin', file: 'gate00_supreme_flipped_coin_4k.png' },
      { mode: 'exploded', file: 'gate00_supreme_exploded_4k.png' },
    ];

    const outputs = [];
    for (const v of views) {
      await cdp.send('Runtime.evaluate', {
        expression: `window.__GATE00.setView('${v.mode}')`,
        returnByValue: true,
      });
      await new Promise((r) => setTimeout(r, 700));
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(shot.data, 'base64');
      const outPath = path.join(OUT_DIR, v.file);
      fs.writeFileSync(outPath, buf);
      // Read PNG IHDR width/height directly (bytes 16..24)
      const width = buf.readUInt32BE(16);
      const height = buf.readUInt32BE(20);
      outputs.push({ mode: v.mode, file: v.file, bytes: buf.length, width, height });
    }

    const stateRes = await cdp.send('Runtime.evaluate', {
      expression: 'window.__GATE00.getState()',
      returnByValue: true,
    });

    const ok =
      cdp.consoleErrors.length === 0 &&
      cdp.pageErrors.length === 0 &&
      outputs.every((o) => o.width === 3840 && o.height === 2160 && o.bytes > 20000);

    console.log(JSON.stringify({
      gate: 'render_gate00_4k_proofs',
      status: ok ? 'PASS' : 'FAIL',
      state: stateRes.result?.value,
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

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
