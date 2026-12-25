#!/usr/bin/env node
// PROVADIA v81.5.0 Section 12.4 — headless proof: visiting / without credentials cannot reach the city.
// Run ONLY via the host lock:  provadia-headless-lock node scripts/v81_gate00_auth_lock_headless_check.mjs
// Serves the repo root on 127.0.0.1 (static) with /api/security/* proxied to the live Shield on 127.0.0.1:4578.
// A PROVADIA Production.

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { mintLoopbackQaSession, qaSessionInitSource } from './lib/provadia_loopback_qa_session.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const SHOT = path.join(ROOT, 'proofs/v81/screens/v81_gate00_auth_lock_401_1920x1080.png');
const OUT = path.join(ROOT, 'proofs/v81/v81_gate00_auth_lock_headless_check.json');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.webm': 'video/webm', '.ktx2': 'image/ktx2' };

const apiLog = [];
const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  let p = decodeURIComponent(u.pathname);
  if (p.startsWith('/api/')) {
    const chunks = []; for await (const c of req) chunks.push(c);
    if (!p.startsWith('/api/security/')) { res.writeHead(204); return res.end(); } // city side-APIs are irrelevant to the gate check
    try {
      const headers = { 'Content-Type': req.headers['content-type'] || 'application/json', 'User-Agent': req.headers['user-agent'] || '' };
      if (req.headers['x-provadia-session']) headers['X-Provadia-Session'] = req.headers['x-provadia-session'];
      const r = await fetch('http://127.0.0.1:4578' + req.url, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
      const buf = Buffer.from(await r.arrayBuffer());
      apiLog.push({ path: p, status: r.status, errorCode: (() => { try { return JSON.parse(buf.toString()).errorCode || null; } catch { return null; } })() });
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json' });
      return res.end(buf);
    } catch (e) { res.writeHead(502); return res.end('{}'); }
  }
  if (p.endsWith('/')) p += 'index.html';
  const abs = path.join(ROOT, path.normalize(p));
  if (!abs.startsWith(ROOT) || abs.includes('/.git/') || /secrets|\.env$|captain_owner_token/.test(abs)) { res.writeHead(403); return res.end(); }
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${srv.address().port}`;

const report = { generatedAtUtc: new Date().toISOString(), base: '127.0.0.1 static + /api/security → live :4578', checks: [] };
const add = (name, pass, detail = {}) => report.checks.push({ name, pass: Boolean(pass), ...detail });

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', protocolTimeout: 60000,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1920,1080'],
  defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
});
const hard = setTimeout(() => { report.timedOut = true; done(1); }, 170000);
async function done(code) {
  clearTimeout(hard);
  report.apiCalls = apiLog;
  report.ok = report.checks.length > 0 && report.checks.every((c) => c.pass) && !report.timedOut;
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  try { await browser.close(); } catch {}
  srv.close();
  console.log(JSON.stringify({ ok: report.ok, checks: report.checks.map((c) => `${c.pass ? 'PASS' : 'FAIL'} ${c.name}`) }, null, 2));
  process.exit(code ?? (report.ok ? 0 : 1));
}
const pathOf = (u) => { try { const x = new URL(u); return x.pathname; } catch { return u; } };

try {
  // 1. No credentials at all → the city bounces to GATE-00 (/)
  {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.goto(`${BASE}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => location.pathname === '/', { timeout: 30000 }).catch(() => {});
    add('no_credentials_v77_redirected_to_gate00', pathOf(page.url()) === '/', { finalUrl: page.url().replace(BASE, '') });
    await ctx.close();
  }
  // 2. Forged client-side passport + fake token (the pre-v81 "click Enter" state) → server rejects → back to /
  {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.evaluateOnNewDocument(() => { try { if (location.pathname.startsWith('/v77-hypercity')) { sessionStorage.setItem('provadia_citizen_passport', 'CITIZEN-PASSPORT'); sessionStorage.setItem('provadia_shield_session', 'PRV-SESS-FORGED-CLIENT-SIDE'); } } catch (_) {} }); // forged once, on the city URL only
    await page.goto(`${BASE}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => location.pathname === '/', { timeout: 30000 }).catch(() => {});
    const hash = await page.evaluate(() => location.hash).catch(() => '');
    const validateCall = apiLog.find((c) => c.path === '/api/security/sessions/validate' && c.status === 401);
    add('forged_passport_token_rejected_401_and_redirected', pathOf(page.url()) === '/' && Boolean(validateCall), { finalPath: pathOf(page.url()), validateStatus: validateCall?.status || null, validateErrorCode: validateCall?.errorCode || null, hashOnLanding: hash ? 'present' : 'none' });
    // 3. On GATE-00: a blank-email "Enter" request from the browser is refused by the server (401)
    const issue = await page.evaluate(async () => {
      const r = await fetch('/api/security/sessions/issue', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ passportId: '', email: '', worldId: 'gate00' }) });
      return { status: r.status, body: await r.json() };
    });
    add('gate00_blank_email_enter_401', issue.status === 401 && !issue.body.sessionToken, { status: issue.status, errorCode: issue.body.errorCode });
    const storage = await page.evaluate(() => ({ passport: sessionStorage.getItem('provadia_citizen_passport'), session: sessionStorage.getItem('provadia_shield_session') }));
    add('forged_storage_cleared_on_eject', !storage.passport && !storage.session, storage);
    // 4. Open the sign-in modal and press "SIGN IN WITH GOOGLE": truthful pending notice, no session, still on /
    await page.waitForFunction(() => typeof window.openPassportModal === 'function' && typeof window.gate00StartOidc === 'function', { timeout: 20000 });
    await page.evaluate(() => window.openPassportModal('GOOGLE'));
    await page.click('[data-gate00-provider="google"]');
    await page.waitForFunction(() => (document.getElementById('gate00AuthNotice')?.textContent || '').includes('Provider configuration pending'), { timeout: 15000 }).catch(() => {});
    const ui = await page.evaluate(() => ({
      notice: document.getElementById('gate00AuthNotice')?.textContent || '',
      providerStatus: document.getElementById('gate00ProviderStatus')?.textContent || '',
      session: sessionStorage.getItem('provadia_shield_session'),
      path: location.pathname,
      aliasInputPresent: Boolean(document.getElementById('citizenAliasInput')),
    }));
    add('google_click_shows_truthful_pending_notice_no_session', ui.notice.includes('Provider configuration pending — sign in with Google or Passkey') && !ui.session && ui.path === '/', ui);
    add('no_free_text_alias_entry_field', ui.aliasInputPresent === false, {});
    fs.mkdirSync(path.dirname(SHOT), { recursive: true });
    await page.screenshot({ path: SHOT, type: 'png' });
    add('screenshot_written', fs.existsSync(SHOT) && fs.statSync(SHOT).size > 10000, { path: SHOT.replace(ROOT + '/', ''), bytes: fs.existsSync(SHOT) ? fs.statSync(SHOT).size : 0 });
    await ctx.close();
  }
  // 5. Parked redirect stub with a passport but no Shield session → GATE-00, never the city
  {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('provadia_citizen_passport', 'CITIZEN-PASSPORT'); } catch (_) {} });
    await page.goto(`${BASE}/v76-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => location.pathname === '/', { timeout: 20000 }).catch(() => {});
    add('redirect_stub_passport_without_session_goes_to_gate00', pathOf(page.url()) === '/', { finalPath: pathOf(page.url()) });
    await ctx.close();
  }
  // 6. Positive control: a loopback-HMAC QA session (what headless QA scripts now use) passes the server check
  {
    const qa = await mintLoopbackQaSession({ label: 'v81-headless-gate' });
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.evaluateOnNewDocument(qaSessionInitSource(qa));
    await page.goto(`${BASE}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => window.__v81PassportVerified === true, { timeout: 30000 }).catch(() => {});
    const st = await page.evaluate(() => ({ verified: window.__v81PassportVerified === true, veil: Boolean(document.getElementById('v81-passport-verify-veil')), path: location.pathname })).catch(() => ({}));
    add('loopback_qa_session_enters_city_veil_removed', st.verified === true && st.veil === false && st.path === '/v77-hypercity/', st);
    await ctx.close();
  }
} catch (err) {
  report.error = String(err && err.stack || err).slice(0, 800);
}
await done();
