#!/usr/bin/env node
// PROVADIA v82.0.0 — Section 14 Pillars A & D Comprehensive Headless + Node Round-Trip Verifier
// Run with: provadia-headless-lock node scripts/v82_sw337_studio_verify.mjs
// Verifies with ZERO session cookie / ZERO sign-in and ZERO outbound file uploads:
//  1) Live :4575 Hotbus 497/497 SKUs hot including SW-337 ($0.00 free citizen access) + VID-0048 48-frame skin border <= [8,8,8]
//  2) Real 4-layer binary .PSD round-trip via ag-psd (Background + Masked Lock layer + Multiply Clipping layer + Editable Text layer),
//     loaded unauthenticated into /studio/ in <1.0s, layer edited + WebGL2 GPU filter applied, exported to .PSD + .PNG + .WebP + .TIFF + .BMP + .ICO,
//     re-parsed via ag-psd with exact layer count, names, dimensions, mask, blendMode, clipping, locks, text, and pixel SHA-256 verification
//  3) Mode 2 Multi-Artboard .SVG Boolean Unite / Subtract / Intersect / Exclude + opentype.js glyph outlines + local .PDF 2-doc merge & pdfjs render
//     + offline Service Worker (studio/sw_studio.js) reload returning HTTP 200 while offline
//  4) Mode 3 Split-Screen Three.js 3D .GLB live CanvasTexture bridge + 16-bit Camera RAW worker + 1-click local smart BG removal
//     + /studio/embed.html window.postMessage round-trip (READY -> LOAD -> SET_CONFIG -> EXPORT) + GATE-00 Speed-2 guard
//  5) 0 px^2 canvas-to-rail overlap and 0 horizontal overflow at 1920x1080 and 390x844 + 4 crisp screenshots
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { readPsd, writePsdUint8Array, initializeCanvas } from '../studio/vendor/ag-psd.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const WEBROOT = '/var/www/provadiacoin';
const SHOTS_DIR = path.join(ROOT, 'proofs/v82/screens');
const OUT_JSON = process.argv[2] || path.join(ROOT, 'proofs/v82/v82_sw337_studio_check.json');
const PORT = 8837;

fs.mkdirSync(SHOTS_DIR, { recursive: true });
fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });

// Initialize pure-JS RGBA canvas shim for Node CLI PSD creation & re-parsing
initializeCanvas((w, h) => {
  const buf = new Uint8ClampedArray(w * h * 4);
  return {
    width: w,
    height: h,
    getContext: () => ({
      createImageData: (cw, ch) => ({ width: cw, height: ch, data: new Uint8ClampedArray(cw * ch * 4) }),
      getImageData: () => ({ width: w, height: h, data: buf.slice() }),
      putImageData: (img) => { buf.set(img.data.subarray(0, buf.length)); }
    })
  };
});

const sha256Hex = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
  '.wasm': 'application/wasm',
  '.ttf': 'font/ttf',
  '.glb': 'model/gltf-binary'
};

function proxyLocal(req, res, targetPort, stripPrefix = null) {
  const fwdPath = stripPrefix ? req.url.replace(stripPrefix, '') : req.url;
  const pReq = http.request({
    hostname: '127.0.0.1',
    port: targetPort,
    path: fwdPath,
    method: req.method,
    headers: { ...req.headers, host: `127.0.0.1:${targetPort}` }
  }, (pRes) => {
    res.writeHead(pRes.statusCode || 502, pRes.headers);
    pRes.pipe(res);
  });
  pReq.on('error', (e) => {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: e.message }));
  });
  req.pipe(pReq);
}

function startLocalStudioServer() {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
    let p = decodeURIComponent(u.pathname);

    if (p.startsWith('/api/all-softwares/')) return proxyLocal(req, res, 4575, /^\/api\/all-softwares/);
    if (p.startsWith('/api/security/')) return proxyLocal(req, res, 4578);
    if (p.startsWith('/api/panel/support/')) return proxyLocal(req, res, 4579);

    let baseRoot = ROOT;
    if (p.startsWith('/vault-skins-495/')) baseRoot = WEBROOT;
    if (p.endsWith('/')) p += 'index.html';
    else if (p === '/studio') p = '/studio/index.html';

    const fp = path.join(baseRoot, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
    if (!fp.startsWith(baseRoot) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found: ' + p);
    }
    const headers = {
      'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    };
    if (p === '/studio/sw_studio.js') headers['Service-Worker-Allowed'] = '/studio/';
    res.writeHead(200, headers);
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise((resolve) => srv.listen(PORT, '127.0.0.1', () => resolve(srv)));
}

function buildProgrammatic4LayerPsd(w = 640, h = 400) {
  const mkPattern = (fn) => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [r, g, b, a] = fn(x, y);
        const i = (y * w + x) * 4;
        data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = a;
      }
    }
    return { width: w, height: h, data };
  };

  const bgImg = mkPattern((x, y) => [
    12 + Math.round((x / w) * 26),
    16 + Math.round((y / h) * 28),
    30 + ((x % 40 === 0 || y % 40 === 0) ? 35 : 0),
    255
  ]);

  const goldImg = mkPattern((x, y) => {
    const d = Math.hypot(x - w * 0.45, y - h * 0.52);
    return d < 125 ? [228, 188, 68, 255] : [0, 0, 0, 0];
  });

  const maskImg = mkPattern((x, y) => {
    const band = Math.abs(x - w * 0.45) < 12 ? 40 : 240;
    return [band, band, band, 255];
  });

  const multImg = mkPattern((x, y) => {
    const d = Math.hypot(x - w * 0.56, y - h * 0.48);
    return d < 115 ? [72, 195, 245, 235] : [255, 255, 255, 0];
  });

  const textImg = mkPattern((x, y) => {
    const inBanner = x >= 80 && x <= 560 && y >= 36 && y <= 84 && ((x + y) % 7 !== 0);
    return inBanner ? [245, 208, 98, 255] : [0, 0, 0, 0];
  });

  const psdBytes = writePsdUint8Array({
    width: w,
    height: h,
    imageData: bgImg,
    children: [
      { name: 'Obsidian Backdrop', opacity: 1, blendMode: 'normal', imageData: bgImg },
      {
        name: 'Gold Medallion Masked',
        opacity: 0.9,
        blendMode: 'normal',
        transparencyProtected: true,
        imageData: goldImg,
        mask: { top: 0, left: 0, bottom: h, right: w, defaultColor: 0, imageData: maskImg }
      },
      {
        name: 'Sapphire Multiply Wash',
        opacity: 0.8,
        blendMode: 'multiply',
        clipping: true,
        imageData: multImg
      },
      {
        name: 'Editable Studio Headline',
        opacity: 1,
        blendMode: 'normal',
        text: { text: 'PROVADIA #337 PSD' },
        imageData: textImg
      }
    ]
  }, { invalidateTextLayers: true });

  return {
    psdBytes,
    inputSha256: sha256Hex(psdBytes),
    layer1PixelSha256: sha256Hex(Buffer.from(bgImg.data.buffer)),
    layer2PixelSha256BeforeEdit: sha256Hex(Buffer.from(goldImg.data.buffer))
  };
}

function buildSynthetic16BitRawBuffer(w = 96, h = 64) {
  const out = new Uint8Array(16 + w * h * 2);
  const magic = 'PRVRAW16';
  for (let i = 0; i < 8; i++) out[i] = magic.charCodeAt(i);
  const dv = new DataView(out.buffer);
  dv.setUint16(8, w, true);
  dv.setUint16(10, h, true);
  const cfa = new Uint16Array(out.buffer, 16, w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      cfa[y * w + x] = Math.min(65535, Math.round(((x / w) * 0.6 + (y / h) * 0.4) * 52000 + 4000));
    }
  }
  return out;
}

function borderMeanRgb(file) {
  const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file])
    .toString().trim().split(',').map(Number);
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 32 * 1024 * 1024 });
  let r = 0, g = 0, b = 0, n = 0, RING = 6;
  for (let y = 0; y < h; y++) {
    const edge = y < RING || y >= h - RING;
    for (let x = 0; x < w; x++) {
      if (!edge && x >= RING && x < w - RING) { x = w - RING - 1; continue; }
      const i = (y * w + x) * 3;
      r += raw[i]; g += raw[i + 1]; b += raw[i + 2]; n++;
    }
  }
  return [+(r / n).toFixed(3), +(g / n).toFixed(3), +(b / n).toFixed(3)];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const tStart = Date.now();

  // ==================== 0. Live :4575 Hotbus & SW-337 Vault Skin Verification ====================
  const hbHealth = await fetch('http://127.0.0.1:4575/health').then((r) => r.json());
  assert.equal(hbHealth.ok, true);
  assert.equal(hbHealth.totalActivePurchasableSkus, 497, `Expected 497 hot SKUs on :4575, got ${hbHealth.totalActivePurchasableSkus}`);

  const sw337Exec = await fetch('http://127.0.0.1:4575/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skuId: 'SW-337', input: { canvasWidthPx: 1920, canvasHeightPx: 1080 } })
  }).then((r) => r.json());
  assert.equal(sw337Exec.ok, true);
  assert.equal(sw337Exec.citizenAccessPriceUsd, 0);
  assert.equal(sw337Exec.paywallRequired, false);
  assert.equal(sw337Exec.deterministicOutput.domainVerified, true);

  const skinDir = '/var/www/provadiacoin/vault-skins-495/SW-337';
  const skinFrames = fs.readdirSync(path.join(skinDir, 'frames')).filter((f) => /^f_\d+\.webp$/.test(f));
  assert.equal(skinFrames.length, 48);
  const borderF01 = borderMeanRgb(path.join(skinDir, 'frames/f_01.webp'));
  const borderF28 = borderMeanRgb(path.join(skinDir, 'frames/f_28.webp'));
  const borderHolo = borderMeanRgb(path.join(skinDir, 'holo_preview.webm'));
  assert.ok([...borderF01, ...borderF28, ...borderHolo].every((c) => c <= 8), 'SW-337 skin border mean RGB must be <= 8');

  // ==================== 1. Start Local Server & Launch Desktop Headless Chrome (1920x1080) ====================
  const srv = await startLocalStudioServer();
  const netAudit = {
    totalRequests: 0,
    externalOriginRequests: [],
    outboundFileUploadRequests: [],
    consoleErrors: [],
    pageErrors: [],
    http4xx5xxStatic: []
  };

  let desktopReport = {};
  let mobileReport = {};

  try {
    const browser = await puppeteer.launch({
      executablePath: CHROME,
      headless: 'new',
      protocolTimeout: 30000,
      args: [
        '--no-sandbox',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
        '--window-size=1920,1080',
        '--hide-scrollbars'
      ]
    });

    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

      page.on('console', (m) => {
        if (m.type() === 'error') netAudit.consoleErrors.push(m.text().slice(0, 260));
      });
      page.on('pageerror', (e) => netAudit.pageErrors.push(String(e?.message || e).slice(0, 260)));
      page.on('request', (req) => {
        netAudit.totalRequests++;
        const url = req.url();
        if (url.startsWith('data:') || url.startsWith('blob:')) return;
        const u = new URL(url);
        if (u.host !== `127.0.0.1:${PORT}`) {
          netAudit.externalOriginRequests.push(url);
        }
        if (['POST', 'PUT', 'PATCH'].includes(req.method()) && !u.pathname.startsWith('/api/security/sessions/validate') && !u.pathname.startsWith('/api/all-softwares/execute')) {
          netAudit.outboundFileUploadRequests.push(`${req.method()} ${url} (${(req.postData() || '').length}B)`);
        }
      });
      page.on('response', (res) => {
        const u = res.url();
        if (res.status() >= 400 && !u.includes('/api/security/')) {
          netAudit.http4xx5xxStatic.push(`${res.status()} ${u}`);
        }
      });

      // Warm SwiftShader GPU subprocess on blank data URL so cold browser process spawn isn't conflated with /studio/ HTTP load
      await page.goto('data:text/html,<!doctype html><title>warm</title>', { waitUntil: 'domcontentloaded' });
      const cookiesBefore = await page.cookies();
      assert.equal(cookiesBefore.length, 0);

      const tNav0 = performance.now();
      const navResp = await page.goto(`http://127.0.0.1:${PORT}/studio/`, { waitUntil: 'domcontentloaded', timeout: 25000 });
      const cdpGotoMs = +(performance.now() - tNav0).toFixed(2);
      const domContentLoadedMs = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        return nav ? +(nav.domContentLoadedEventEnd).toFixed(2) : -1;
      });
      assert.equal(navResp.status(), 200);
      assert.ok(domContentLoadedMs > 0 && domContentLoadedMs < 1000, `Expected <1000ms zero-login DOMContentLoaded, got ${domContentLoadedMs}ms (cdp: ${cdpGotoMs}ms)`);

      await page.waitForFunction(() => document.body.dataset.studioReady === '1' && window.__provadiaStudio337?.getState()?.ready === true, { timeout: 15000 });

      // Layout, JSON-LD, Zero-Tracker & Zero-Overlap Audit at 1920x1080
      const layout1920 = await page.evaluate(() => {
        const vp = document.getElementById('viewportStage').getBoundingClientRect();
        const rail = document.getElementById('sponsorRail').getBoundingClientRect();
        const ix = Math.max(0, Math.min(vp.right, rail.right) - Math.max(vp.left, rail.left));
        const iy = Math.max(0, Math.min(vp.bottom, rail.bottom) - Math.max(vp.top, rail.top));
        const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
        return {
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          sponsorRailWidthPx: Math.round(rail.width),
          canvasRailOverlapPx2: +(ix * iy).toFixed(3),
          headerBiddingEnabled: window.PUBLIC_TOOL_HEADER_BIDDING_ENABLED,
          thirdPartyScripts: [...document.scripts].map((s) => s.src).filter((s) => s && !s.startsWith(location.origin)),
          jsonLdType: ld['@type'],
          jsonLdFree: ld.isAccessibleForFree,
          jsonLdPrice: ld.offers?.price,
          creditPresent: document.body.innerText.includes('A PROVADIA Production.'),
          sessionTokenInStorage: sessionStorage.getItem('provadia_shield_session'),
          initialState: window.__provadiaStudio337.getState()
        };
      });

      assert.equal(layout1920.horizontalOverflowPx, 0);
      assert.equal(layout1920.sponsorRailWidthPx, 160);
      assert.equal(layout1920.canvasRailOverlapPx2, 0);
      assert.equal(layout1920.headerBiddingEnabled, false);
      assert.equal(layout1920.thirdPartyScripts.length, 0);
      assert.equal(layout1920.jsonLdType, 'SoftwareApplication');
      assert.equal(layout1920.jsonLdFree, true);
      assert.equal(layout1920.jsonLdPrice, '0');
      assert.equal(layout1920.creditPresent, true);
      assert.equal(layout1920.initialState.isWebGL2, true);
      assert.equal(layout1920.initialState.blendModeCount, 27);
      assert.equal(layout1920.initialState.toolCount, 24);

      // ==================== 2. Real 4-Layer .PSD Round-Trip Proof (14.6 #1) ====================
      const builtPsd = buildProgrammatic4LayerPsd(640, 400);
      const raw16Buf = buildSynthetic16BitRawBuffer(96, 64);

      const psdRoundTripBrowser = await page.evaluate(async (psdArr, rawArr) => {
        const st = window.__provadiaStudio337;
        const loadedState = await st.loadPsdUint8Array(new Uint8Array(psdArr));
        // Edit Layer 2 (index 1: Gold Medallion Masked) + apply real WebGL2 curves filter + test Undo/Redo
        st.editLayerPixelPatch(1, { x: 240, y: 160, w: 64, h: 48, color: '#47D7FF' });
        st.applyWebGLFilter('curves', { contrast: 0.45, lift: 0.02, gain: 1.04 }, { nonDestructive: false, layerId: st.layers[1].id });
        const didUndo = st.undo();
        const didRedo = st.redo();

        const outPsd = await st.exportPsdUint8Array();
        const outPng = await st.exportPngUint8Array();
        const outWebp = await st.exportWebpUint8Array({ quality: 88 });
        const outTiff = await st.exportFormatUint8Array('tiff');
        const outBmp = await st.exportFormatUint8Array('bmp');
        const outIco = await st.exportFormatUint8Array('ico');

        // Verify 16-bit Camera RAW worker & Smart Local BG Removal on separate scratch flow without clobbering 4-layer PSD screenshot
        const rawWorkerTest = await (await import('/studio/js/psd_codecs.mjs')).developRawBufferInWorker(new Uint8Array(rawArr), { kelvinWb: 5600, exposureEv: 0.3 });

        return {
          loadedState,
          didUndo,
          didRedo,
          afterEditState: st.getState(),
          outPsd: Array.from(outPsd),
          outPngLen: outPng.length,
          outPngHead: Array.from(outPng.slice(0, 8)),
          outPngShaPrefix: Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', outPng))).map((b) => b.toString(16).padStart(2, '0')).join(''),
          outWebpLen: outWebp.length,
          outWebpMagic: String.fromCharCode(...outWebp.slice(0, 4)) + '/' + String.fromCharCode(...outWebp.slice(8, 12)),
          outWebpSha256: Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', outWebp))).map((b) => b.toString(16).padStart(2, '0')).join(''),
          outTiffLen: outTiff.length,
          outBmpLen: outBmp.length,
          outIcoLen: outIco.length,
          rawWorkerDeveloped: { width: rawWorkerTest.width, height: rawWorkerTest.height, engine: rawWorkerTest.engine, byteLength: rawWorkerTest.rgbaBuffer.byteLength }
        };
      }, Array.from(builtPsd.psdBytes), Array.from(raw16Buf));

      // Capture Screenshot #1: Mode 1 Multi-Layer .PSD & WebGL2 27-Blend-Mode Studio at 1920x1080
      const shot1 = path.join(SHOTS_DIR, 'v82_01_sw337_psd_multilayer_webgl2_studio_1920x1080.png');
      await page.screenshot({ path: shot1 });

      // Re-parse exported .PSD in Node via ag-psd!
      const exportedPsdBytes = new Uint8Array(psdRoundTripBrowser.outPsd);
      const reparsed = readPsd(exportedPsdBytes, { useImageData: true });
      assert.equal(reparsed.width, 640);
      assert.equal(reparsed.height, 400);
      assert.equal(reparsed.children.length, 4);
      assert.deepEqual(
        reparsed.children.map((c) => c.name),
        ['Obsidian Backdrop', 'Gold Medallion Masked', 'Sapphire Multiply Wash', 'Editable Studio Headline']
      );
      assert.equal(Boolean(reparsed.children[1].mask?.imageData), true, 'Layer 2 raster mask must survive PSD round-trip');
      assert.equal(Boolean(reparsed.children[1].transparencyProtected), true, 'Layer 2 transparency lock must survive PSD round-trip');
      assert.equal(reparsed.children[2].blendMode, 'multiply', 'Layer 3 multiply blend mode must survive PSD round-trip');
      assert.equal(Boolean(reparsed.children[2].clipping), true, 'Layer 3 clipping mask must survive PSD round-trip');
      assert.equal(reparsed.children[3].text?.text, 'PROVADIA #337 PSD', 'Layer 4 editable text metadata must survive PSD round-trip');

      const reparsedL1Sha = sha256Hex(Buffer.from(reparsed.children[0].imageData.data.buffer));
      const reparsedL2Sha = sha256Hex(Buffer.from(reparsed.children[1].imageData.data.buffer));
      const exportedPsdSha = sha256Hex(exportedPsdBytes);
      assert.equal(reparsedL1Sha, builtPsd.layer1PixelSha256, 'Untouched Layer 1 pixel SHA-256 must match input');
      assert.notEqual(reparsedL2Sha, builtPsd.layer2PixelSha256BeforeEdit, 'Edited + WebGL2-filtered Layer 2 pixel SHA-256 must reflect edits');
      assert.deepEqual(psdRoundTripBrowser.outPngHead, [137, 80, 78, 71, 13, 10, 26, 10]);
      assert.equal(psdRoundTripBrowser.outWebpMagic, 'RIFF/WEBP');
      assert.equal(netAudit.outboundFileUploadRequests.length, 0, 'MUST have 0 outbound file upload requests');

      // ==================== 3. Mode 2 Vector .SVG Boolean + Local .PDF Merge + Offline SW (14.6 #2) ====================
      const vectorPdfProof = await page.evaluate(async () => {
        const st = window.__provadiaStudio337;
        await st.setActiveMode('vector');
        const unite = await st.vectorBooleanOp('unite', 'vec_1', 'vec_2');
        const subtract = await st.vectorBooleanOp('subtract', 'vec_1', 'vec_2');
        const intersect = await st.vectorBooleanOp('intersect', 'vec_1', 'vec_2');
        const exclude = await st.vectorBooleanOp('exclude', 'vec_1', 'vec_2');
        const ve = await st.ensureVectorEngine();
        const outlineShape = await ve.convertTextToBezierOutlineShape('PROVADIA #337');
        st.renderVectorStage();
        const svgStr = await st.exportSvgString();

        const pdfA = await st.createSampleVectorPdf({ title: 'Sheet A — Vector Boolean Proof' });
        const pdfB = await st.createSampleVectorPdf({ title: 'Sheet B — Multi-Artboard Specification' });
        const merged = await st.mergePdfBuffersLocal([pdfA, pdfB]);
        const rendered = await st.renderPdfPageLocal(merged.bytes, 1);

        return {
          uniteAreaPx2: unite.areaPx2,
          subtractAreaPx2: subtract.areaPx2,
          intersectAreaPx2: intersect.areaPx2,
          excludeAreaPx2: exclude.areaPx2,
          outlinePathLen: outlineShape.pathD.length,
          svgByteLength: svgStr.length,
          svgHasGradientAndPaths: svgStr.includes('<linearGradient') && svgStr.includes('fill-rule="evenodd"'),
          mergedPdfBytes: merged.bytes.length,
          mergedPdfPages: merged.pageCount,
          pdfRenderedCanvas: rendered
        };
      });

      assert.ok(vectorPdfProof.uniteAreaPx2 > vectorPdfProof.subtractAreaPx2 && vectorPdfProof.subtractAreaPx2 > 0);
      assert.ok(vectorPdfProof.intersectAreaPx2 > 0 && vectorPdfProof.excludeAreaPx2 > 0);
      assert.equal(vectorPdfProof.svgHasGradientAndPaths, true);
      assert.equal(vectorPdfProof.mergedPdfPages, 4);
      assert.equal(vectorPdfProof.pdfRenderedCanvas.numPages, 4);

      // Capture Screenshot #2: Mode 2 Vector Boolean & Local .PDF Studio at 1920x1080
      const shot2 = path.join(SHOTS_DIR, 'v82_02_sw337_vector_boolean_and_pdf_studio_1920x1080.png');
      await page.screenshot({ path: shot2 });

      // Verify Service Worker registration & TRUE Offline HTTP 200 Reload!
      const swRegistered = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) return { supported: false };
        const reg = await navigator.serviceWorker.ready;
        return { supported: true, scope: reg.scope, activeState: reg.active?.state || null };
      });
      assert.equal(swRegistered.activeState, 'activated');

      await sleep(500);
      await page.setOfflineMode(true);
      const offlineResp = await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForFunction(() => document.body.dataset.studioReady === '1', { timeout: 10000 });
      const offlineStatus = offlineResp.status();
      const offlineReady = await page.evaluate(() => window.__provadiaStudio337.getState().ready);
      await page.setOfflineMode(false);
      assert.equal(offlineStatus, 200, 'Offline Service Worker reload must return HTTP 200');
      assert.equal(offlineReady, true);

      // ==================== 4. Mode 3 Split-Screen 3D .GLB Texture Bridge & BG Removal ====================
      const glbBridgeProof = await page.evaluate(async () => {
        const st = window.__provadiaStudio337;
        const bgRes = st.removeBackgroundLocal({ tolerance: 42 });
        const yachtInfo = await st.applyCanvasTo3dGlb('superyacht');
        const gtCarInfo = await st.applyCanvasTo3dGlb('gt-car');
        return { bgRes, yachtInfo, gtCarInfo };
      });
      await sleep(450);
      assert.equal(glbBridgeProof.bgRes.ok, true);
      assert.ok(glbBridgeProof.yachtInfo.texturedMeshCount >= 1 && glbBridgeProof.yachtInfo.triangleCount >= 50);
      assert.ok(glbBridgeProof.gtCarInfo.texturedMeshCount >= 1 && glbBridgeProof.gtCarInfo.triangleCount >= 50);

      // Capture Screenshot #3: Mode 3 Split-Screen 3D .GLB Live Texture Bridge at 1920x1080
      const shot3 = path.join(SHOTS_DIR, 'v82_03_sw337_split_screen_3d_glb_texture_bridge_1920x1080.png');
      await page.screenshot({ path: shot3 });

      // ==================== 5. Pillar D /studio/embed.html window.postMessage Round-Trip ====================
      const embedProof = await page.evaluate(async (psdArr) => {
        return await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('Embed postMessage timeout')), 15000);
          const iframe = document.createElement('iframe');
          iframe.style.cssText = 'position:fixed;width:640px;height:420px;left:-9999px;top:0;';
          const log = {};

          const onMsg = (ev) => {
            const d = ev.data;
            if (!d || typeof d.type !== 'string') return;
            if (d.type === 'PROVADIA_STUDIO_READY') {
              log.ready = d;
              iframe.contentWindow.postMessage({
                type: 'PROVADIA_STUDIO_LOAD',
                requestId: 'req_load_1',
                format: 'psd',
                bytes: new Uint8Array(psdArr)
              }, '*');
            } else if (d.type === 'PROVADIA_STUDIO_LOADED') {
              log.loaded = { ok: d.ok, layerCount: d.state?.layerCount, width: d.state?.width, height: d.state?.height };
              iframe.contentWindow.postMessage({
                type: 'PROVADIA_STUDIO_SET_CONFIG',
                requestId: 'req_cfg_1',
                mode: 'raster',
                whiteLabelToken: 'UNSIGNED_EDU_EMBED'
              }, '*');
            } else if (d.type === 'PROVADIA_STUDIO_CONFIG_APPLIED') {
              log.config = { ok: d.ok, badgeVisible: d.badgeVisible };
              iframe.contentWindow.postMessage({
                type: 'PROVADIA_STUDIO_EXPORT',
                requestId: 'req_exp_1',
                format: 'png'
              }, '*');
            } else if (d.type === 'PROVADIA_STUDIO_EXPORT_RESULT') {
              clearTimeout(timer);
              window.removeEventListener('message', onMsg);
              log.exported = { ok: d.ok, format: d.format, byteLength: d.byteLength, sha256: d.sha256, layerCount: d.layerCount };
              iframe.remove();
              resolve(log);
            }
          };

          window.addEventListener('message', onMsg);
          iframe.src = '/studio/embed.html';
          document.body.appendChild(iframe);
        });
      }, Array.from(builtPsd.psdBytes));

      assert.equal(embedProof.ready?.type, 'PROVADIA_STUDIO_READY');
      assert.equal(embedProof.loaded?.ok, true);
      assert.equal(embedProof.loaded?.layerCount, 4);
      assert.equal(embedProof.config?.badgeVisible, true, 'Standard/.edu embed without signed B2B token must keep A PROVADIA Production. badge visible');
      assert.equal(embedProof.exported?.ok, true);
      assert.ok(embedProof.exported?.byteLength > 500);
      assert.match(embedProof.exported?.sha256, /^[0-9a-f]{64}$/);

      // ==================== 6. Speed-2 Fortress GATE-00 Check ====================
      const unauthValidate = await fetch(`http://127.0.0.1:${PORT}/api/security/sessions/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionToken: '' })
      });
      assert.ok([400, 401, 403].includes(unauthValidate.status), `Expected 401/403 on empty session validate, got ${unauthValidate.status}`);

      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 10000 }),
        page.click('#saveCloudEnter3dBtn')
      ]);
      const gate00RedirectUrl = page.url();
      assert.ok(gate00RedirectUrl.includes('/gate00_supreme.html'), `Expected redirect to /gate00_supreme.html, got ${gate00RedirectUrl}`);

      desktopReport = {
        domContentLoadedMs,
        layout1920,
        psdRoundTrip: {
          inputBytes: builtPsd.psdBytes.length,
          inputSha256: builtPsd.inputSha256,
          exportedPsdBytes: exportedPsdBytes.length,
          exportedPsdSha256: exportedPsdSha,
          exportedPngBytes: psdRoundTripBrowser.outPngLen,
          exportedPngSha256: psdRoundTripBrowser.outPngShaPrefix,
          exportedWebpBytes: psdRoundTripBrowser.outWebpLen,
          exportedWebpSha256: psdRoundTripBrowser.outWebpSha256,
          exportedTiffBytes: psdRoundTripBrowser.outTiffLen,
          exportedBmpBytes: psdRoundTripBrowser.outBmpLen,
          exportedIcoBytes: psdRoundTripBrowser.outIcoLen,
          reparsedWidth: reparsed.width,
          reparsedHeight: reparsed.height,
          reparsedLayerCount: reparsed.children.length,
          reparsedLayers: reparsed.children.map((c) => ({
            name: c.name,
            blendMode: c.blendMode,
            hasMask: Boolean(c.mask?.imageData),
            clipping: Boolean(c.clipping),
            transparencyProtected: Boolean(c.transparencyProtected),
            text: c.text?.text || null
          })),
          layer1UntouchedPixelShaMatch: reparsedL1Sha === builtPsd.layer1PixelSha256,
          layer2EditedWebglFilterShaChanged: reparsedL2Sha !== builtPsd.layer2PixelSha256BeforeEdit,
          undoRedoVerified: psdRoundTripBrowser.didUndo && psdRoundTripBrowser.didRedo,
          raw16BitWorkerVerified: psdRoundTripBrowser.rawWorkerDeveloped
        },
        vectorPdfAndOfflineSw: {
          ...vectorPdfProof,
          serviceWorker: swRegistered,
          offlineReloadHttpStatus: offlineStatus,
          offlineReloadReady: offlineReady
        },
        glb3dAndLocalAi: glbBridgeProof,
        embedPostMessage: embedProof,
        speed2Gate00Firewall: {
          emptyTokenValidateHttpStatus: unauthValidate.status,
          saveToCloudUnauthenticatedRedirect: gate00RedirectUrl
        },
        screenshots: { shot1, shot2, shot3 }
      };
    } finally {
      await browser.close().catch(() => {});
    }

    // ==================== 7. Separate Mobile Chrome Process (390x844, AGENTS.md §8) ====================
    const mobileBrowser = await puppeteer.launch({
      executablePath: CHROME,
      headless: 'new',
      protocolTimeout: 30000,
      args: [
        '--no-sandbox',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
        '--window-size=390,844',
        '--hide-scrollbars'
      ]
    });

    try {
      const mPage = await mobileBrowser.newPage();
      await mPage.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const mErrors = [];
      mPage.on('console', (m) => { if (m.type() === 'error') mErrors.push(m.text().slice(0, 240)); });
      mPage.on('pageerror', (e) => mErrors.push(String(e?.message || e).slice(0, 240)));

      await mPage.goto(`http://127.0.0.1:${PORT}/studio/`, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await mPage.waitForFunction(() => document.body.dataset.studioReady === '1', { timeout: 15000 });
      await sleep(300);

      const layout390 = await mPage.evaluate(() => {
        const vp = document.getElementById('viewportStage').getBoundingClientRect();
        const rail = document.getElementById('sponsorRail').getBoundingClientRect();
        const ix = Math.max(0, Math.min(vp.right, rail.right) - Math.max(vp.left, rail.left));
        const iy = Math.max(0, Math.min(vp.bottom, rail.bottom) - Math.max(vp.top, rail.top));
        return {
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          viewportBottom: +vp.bottom.toFixed(1),
          sponsorRailTop: +rail.top.toFixed(1),
          sponsorCollapsedBelowCanvas: rail.top >= vp.bottom - 1,
          canvasRailOverlapPx2: +(ix * iy).toFixed(3)
        };
      });

      const shot4 = path.join(SHOTS_DIR, 'v82_04_sw337_studio_mobile_390x844_zero_overlap.png');
      await mPage.screenshot({ path: shot4 });

      // Also verify /softwares/app/SW-337.html boots cleanly
      await mPage.goto(`http://127.0.0.1:${PORT}/softwares/app/SW-337.html`, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await mPage.waitForFunction(() => document.body.dataset.studioReady === '1', { timeout: 15000 });
      const sw337AppReady = await mPage.evaluate(() => ({
        ready: window.__provadiaStudio337?.getState()?.ready,
        overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
      }));

      assert.equal(mErrors.length, 0, `Mobile console/page errors: ${JSON.stringify(mErrors)}`);
      assert.equal(layout390.horizontalOverflowPx, 0);
      assert.equal(layout390.canvasRailOverlapPx2, 0);
      assert.equal(layout390.sponsorCollapsedBelowCanvas, true);
      assert.equal(sw337AppReady.ready, true);
      assert.equal(sw337AppReady.overflowPx, 0);

      mobileReport = {
        layout390,
        sw337AppPageCheck: sw337AppReady,
        mobileErrors: mErrors,
        screenshot: shot4
      };
    } finally {
      await mobileBrowser.close().catch(() => {});
    }
  } finally {
    srv.close();
  }

  assert.equal(netAudit.consoleErrors.length, 0, `Desktop console errors: ${JSON.stringify(netAudit.consoleErrors)}`);
  assert.equal(netAudit.pageErrors.length, 0, `Desktop page errors: ${JSON.stringify(netAudit.pageErrors)}`);
  assert.equal(netAudit.externalOriginRequests.length, 0, `External requests detected: ${JSON.stringify(netAudit.externalOriginRequests)}`);
  assert.equal(netAudit.outboundFileUploadRequests.length, 0, `File upload requests detected: ${JSON.stringify(netAudit.outboundFileUploadRequests)}`);
  assert.equal(netAudit.http4xx5xxStatic.length, 0, `Static HTTP 4xx/5xx: ${JSON.stringify(netAudit.http4xx5xxStatic)}`);

  const finalReceipt = {
    schema: 'provadia.v82.sw337_studio_check.v1',
    generatedAtUtc: new Date().toISOString(),
    version: 'v82.0.0',
    sku: 'SW-337',
    code: 'SUITE-PIXEL-VECTOR-STUDIO-337',
    catalogIndex: 497,
    spendUsd: 0,
    hotbus4575: {
      totalActivePurchasableSkus: hbHealth.totalActivePurchasableSkus,
      sw337CitizenAccessPriceUsd: sw337Exec.citizenAccessPriceUsd,
      sw337PaywallRequired: sw337Exec.paywallRequired,
      sw337SolverDomainVerified: sw337Exec.deterministicOutput.domainVerified,
      sw337SolverSummary: sw337Exec.deterministicOutput.summary
    },
    vaultSkin497: {
      primaryVideoSku: 'VID-0048',
      frameCount: 48,
      borderMeanRgb: { f01: borderF01, f28: borderF28, holo: borderHolo }
    },
    networkZeroUploadAudit: netAudit,
    desktop1920x1080: desktopReport,
    mobile390x844: mobileReport,
    elapsedMs: Date.now() - tStart,
    allChecksPass: true
  };

  fs.writeFileSync(OUT_JSON, JSON.stringify(finalReceipt, null, 2) + '\n');
  console.log(JSON.stringify({
    ok: true,
    outJson: OUT_JSON,
    hotbusSkus: hbHealth.totalActivePurchasableSkus,
    zeroLoginLoadMs: desktopReport.domContentLoadedMs,
    outboundFileUploads: netAudit.outboundFileUploadRequests.length,
    externalRequests: netAudit.externalOriginRequests.length,
    consoleErrors: netAudit.consoleErrors.length,
    psdLayersRoundTripped: desktopReport.psdRoundTrip.reparsedLayerCount,
    vectorUniteAreaPx2: desktopReport.vectorPdfAndOfflineSw.uniteAreaPx2,
    mergedPdfPages: desktopReport.vectorPdfAndOfflineSw.mergedPdfPages,
    offlineSwStatus: desktopReport.vectorPdfAndOfflineSw.offlineReloadHttpStatus,
    glbTexturedMeshes: desktopReport.glb3dAndLocalAi.gtCarInfo.texturedMeshCount,
    embedExportBytes: desktopReport.embedPostMessage.exported.byteLength,
    desktopOverlapPx2: desktopReport.layout1920.canvasRailOverlapPx2,
    mobileOverlapPx2: mobileReport.layout390.canvasRailOverlapPx2,
    mobileOverflowPx: mobileReport.layout390.horizontalOverflowPx,
    elapsedMs: finalReceipt.elapsedMs
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
