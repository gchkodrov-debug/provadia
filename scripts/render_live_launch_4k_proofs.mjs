#!/usr/bin/env node
// PROVADIA v72.0.0 — Full Live Launch 4K (3840x2160) Proof Renderer & Zero-Console-Error Auditor
// Captures all 10 live 3840x2160 PNG proofs across GATE-00 SUPREME (States 1/2/3), /dashboard
// (with live Model #1 "How are you?" reply), #333 EVOLUTION, #M1, #M2, /worlds 4D RPG HUD,
// and Dimension IV Aeterna Verticalis (Orbital Canyon + Walk-In Level-180 Furnished Interior).
// A PROVADIA Production.

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = '/root/provadia-forge';
const OUT_DIR = path.join(ROOT, 'v72_organism', 'proofs', 'live_launch_4k_2026_12_22');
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

function startLocalMirrorWithLiveApiProxy() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rawUrl = req.url || '/';
      if (rawUrl.startsWith('/api/')) {
        const proxyReq = http.request(
          {
            hostname: '127.0.0.1',
            port: 4572,
            path: rawUrl,
            method: req.method,
            headers: req.headers,
          },
          (proxyRes) => {
            res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
            proxyRes.pipe(res);
          }
        );
        proxyReq.on('error', () => {
          res.writeHead(502, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'UPSTREAM_4572_UNREACHABLE' }));
        });
        req.pipe(proxyReq);
        return;
      }

      if (rawUrl.startsWith('/media/')) {
        const mediaFp = path.join('/opt/provadia', decodeURIComponent(rawUrl.split('?')[0]));
        if (fs.existsSync(mediaFp) && fs.statSync(mediaFp).isFile()) {
          const ext = path.extname(mediaFp).toLowerCase();
          res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
          fs.createReadStream(mediaFp).pipe(res);
          return;
        }
      }

      let cleanPath = decodeURIComponent(rawUrl.split('?')[0]);
      if (cleanPath === '/') cleanPath = '/index.html';
      let filePath = path.join(ROOT, cleanPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
        filePath = `${filePath}.html`;
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.statusCode = 404;
        res.end('Not found: ' + cleanPath);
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

async function capture4k(cdp, filename) {
  const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const buf = Buffer.from(shot.data, 'base64');
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, buf);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  return {
    file: filename,
    path: outPath,
    bytes: buf.length,
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    sha256,
  };
}

async function main() {
  const targetOrigin = process.env.LIVE_TARGET_ORIGIN || '';
  const localSrv = targetOrigin ? null : await startLocalMirrorWithLiveApiProxy();
  const baseUrl = targetOrigin || `http://127.0.0.1:${localSrv.port}`;
  const cdpPort = 9300 + Math.floor(Math.random() * 400);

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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false });

    const proofs = [];

    // 1. GATE-00 SUPREME State 1 (Single ACTIVATE button only)
    await cdp.send('Page.navigate', { url: `${baseUrl}/` });
    await new Promise((r) => setTimeout(r, 1800));
    const state1Dom = (await cdp.send('Runtime.evaluate', {
      expression: `({
        visibleButtons: [...document.querySelectorAll('button')].filter(b => getComputedStyle(b).opacity !== '0' && getComputedStyle(b).pointerEvents !== 'none').map(b => b.textContent.trim()),
        medallionCount: document.querySelectorAll('.medallion-arm').length
      })`,
      returnByValue: true,
    })).result?.value;
    proofs.push({ ...(await capture4k(cdp, '01_gate00_state1_single_activate_4k.png')), domAudit: state1Dom });

    // 2. GATE-00 SUPREME State 2 (Click ACTIVATE -> 10 Medallions Pop-Out + 000-240 Scrubber)
    await cdp.send('Runtime.evaluate', { expression: `document.getElementById('activate-btn').click()` });
    await new Promise((r) => setTimeout(r, 1600));
    const state2Dom = (await cdp.send('Runtime.evaluate', {
      expression: `({
        isActivated: document.body.classList.contains('is-activated'),
        stageText: document.getElementById('stage-readout')?.textContent,
        deployedMedallions: [...document.querySelectorAll('.medallion-arm')].filter(b => Number(getComputedStyle(b).opacity) > 0.8).length
      })`,
      returnByValue: true,
    })).result?.value;
    proofs.push({ ...(await capture4k(cdp, '02_gate00_state2_10medallion_popout_4k.png')), domAudit: state2Dom });

    // 3. GATE-00 SUPREME State 3 (Click FLIP 180° SOVEREIGN COIN "P")
    await cdp.send('Runtime.evaluate', { expression: `document.getElementById('flip-coin-btn').click()` });
    await new Promise((r) => setTimeout(r, 1600));
    proofs.push(await capture4k(cdp, '03_gate00_state3_flipped_p_coin_4k.png'));

    // 4. Personal Citizen Command Dashboard + Live Model #1 "How are you?" Chat
    await cdp.send('Page.navigate', { url: `${baseUrl}/dashboard` });
    await new Promise((r) => setTimeout(r, 1500));
    await cdp.send('Runtime.evaluate', { expression: `document.getElementById('probe-hello-btn').click()` });
    // Wait up to 35s for live Model #1 reply to finish rendering in #chat-log
    for (let w = 0; w < 35; w++) {
      const done = (await cdp.send('Runtime.evaluate', {
        expression: `document.querySelectorAll('#chat-log .trace-meta').length > 0`,
        returnByValue: true,
      })).result?.value;
      if (done) break;
      await new Promise((r) => setTimeout(r, 1000));
    }
    proofs.push(await capture4k(cdp, '04_dashboard_live_4panel_and_model1_4k.png'));

    // 5. Software #333 EVOLUTION 5-Stage Factory OS ($1,499 / $4,999 / $14,999)
    await cdp.send('Page.navigate', { url: `${baseUrl}/softwares/333_evolution_engine_os.html` });
    await new Promise((r) => setTimeout(r, 1100));
    proofs.push(await capture4k(cdp, '05_software_333_evolution_os_4k.png'));

    // 6. Sovereign Engine #M1 (NOT FOR SALE)
    await cdp.send('Page.navigate', { url: `${baseUrl}/engines/model1_architect_engine_os.html` });
    await new Promise((r) => setTimeout(r, 1100));
    proofs.push(await capture4k(cdp, '06_engine_m1_architect_not_for_sale_4k.png'));

    // 7. Sovereign Engine #M2 (NOT FOR SALE)
    await cdp.send('Page.navigate', { url: `${baseUrl}/engines/model2_coder_vision_engine_os.html` });
    await new Promise((r) => setTimeout(r, 1100));
    proofs.push(await capture4k(cdp, '07_engine_m2_coder_3d_not_for_sale_4k.png'));

    // 8. /worlds Unified 4-Dimension 173-World RPG HUD & Dual Physical 3D Bodies + Youthful 2,400-Particle Boy #001 Solnik
    await cdp.send('Page.navigate', { url: `${baseUrl}/worlds` });
    await new Promise((r) => setTimeout(r, 1800));
    proofs.push(await capture4k(cdp, '08_worlds_4d_rpg_dual_bodies_solnik_boy_4k.png'));

    // 9. Dimension IV: Aeterna Verticalis (Cam 1 Orbital Canyon, 3-Tier Sky-Traffic, 420 km/h Sky-Train & Space Shuttle)
    await cdp.send('Page.navigate', { url: `${baseUrl}/worlds/dimension4_aeterna_verticalis.html` });
    await new Promise((r) => setTimeout(r, 1800));
    proofs.push(await capture4k(cdp, '09_dimension4_aeterna_verticalis_canyon_shuttle_4k.png'));

    // 10. Dimension IV: Aeterna Verticalis (Cam 2 Walk-In Level-180 Furnished Apartment Cutaway)
    await cdp.send('Runtime.evaluate', { expression: `document.querySelector('[data-cam="interior"]').click()` });
    await new Promise((r) => setTimeout(r, 1600));
    proofs.push(await capture4k(cdp, '10_dimension4_aeterna_verticalis_lvl180_interior_4k.png'));

    const report = {
      ok: cdp.pageErrors.length === 0,
      baseUrl,
      capturedAtUtc: new Date().toISOString(),
      consoleErrorCount: cdp.consoleErrors.length,
      pageErrorCount: cdp.pageErrors.length,
      consoleErrors: cdp.consoleErrors,
      pageErrors: cdp.pageErrors,
      proofs,
    };
    fs.writeFileSync(path.join(OUT_DIR, 'LIVE_LAUNCH_4K_PROOF_MANIFEST.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    if (cdp.pageErrors.length > 0) process.exit(1);
  } finally {
    if (cdp) cdp.close();
    chrome.kill('SIGKILL');
    if (localSrv) localSrv.server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
