// usage: node realshot.mjs out.png "js" [w h settleMs] — loads the REAL /v77-hypercity/ with a Citizen Passport session,
// waits for v80 loader + World B modules, runs js, waits, screenshots. Hard 30 s page budget.
import puppeteer from './npm/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
const [, , out, script = '', w = '1920', h = '1080', settle = '2500', base = 'http://127.0.0.1:8931'] = process.argv;
const browser = await puppeteer.launch({ executablePath: '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--window-size=${w},${h}`] });
const page = await browser.newPage(); await page.setViewport({ width: +w, height: +h });
await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('provadia_citizen_passport', 'CP-HEADLESS-WORLDB-TEST'); } catch (_) {} window.__v79PauseRaf = true; });
const logs = []; const errs = [];
page.on('console', (m) => { const t = m.type(); const txt = m.text(); if (t === 'error') errs.push(txt); if (t === 'error' || t === 'warning' || t === 'warn') logs.push(`[${t}] ${txt}`.slice(0, 300)); });
page.on('pageerror', (e) => { errs.push('[pageerror] ' + e.message); logs.push('[pageerror] ' + e.message); });
page.on('requestfailed', (r) => logs.push('[reqfail] ' + r.url().slice(0, 160))); page.on('response', (r) => { if (r.status() >= 400) logs.push('[http ' + r.status() + '] ' + r.url().slice(0, 160)); });
const t0 = Date.now(); let res = null, info = null;
try {
  await page.goto(base + '/v77-hypercity/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => window.__v80Apis?.transit?.ready?.() && window.__v80Apis?.orbital?.ready?.(), { timeout: Math.max(1000, 30000 - (Date.now() - t0) - 6000), polling: 250 });
  if (script) res = await page.evaluate(`(async()=>{ ${script} })()`);
  await page.evaluate(async (n) => { if (window.__v79WarmupFrames) await window.__v79WarmupFrames(n); }, +(process.env.WARM || 4));
  await new Promise((r) => setTimeout(r, Math.min(+settle, Math.max(200, 30000 - (Date.now() - t0) - 6000))));
} catch (e) { logs.push('[timeout] ' + e.message.slice(0, 200)); }
info = await page.evaluate(() => ({
  fpsHud: document.getElementById('m-fps')?.textContent || null, fpsValue: window.__fpsValue || null, gl: window.__v79GlRenderer || null,
  v80Stats: window.__v80Stats ? { ready: window.__v80Stats.ready, modules: Object.fromEntries(Object.entries(window.__v80Stats.modules || {}).map(([k, v]) => [k, v.status + (v.error ? ':' + v.error : '')])) } : null,
  vehicles: window.__v80Apis?.vehicles?.stats?.() || null, starport: window.__v80Apis?.starport?.stats?.() || null,
  drawCalls: null
})).catch((e) => ({ err: String(e) }));
await page.screenshot({ path: out });
const fpsMeasured = await page.evaluate(async (ms) => { window.__v79ResumeRaf && window.__v79ResumeRaf(); let f = 0; const t = performance.now(); await new Promise((r) => { const step = () => { f++; if (performance.now() - t < ms) requestAnimationFrame(step); else r(); }; requestAnimationFrame(step); }); const fr = window.renderer?.info; return { rafFrames: f, seconds: +((performance.now() - t) / 1000).toFixed(2), rafFps: +(f / ((performance.now() - t) / 1000)).toFixed(2), hudFps: document.getElementById('m-fps')?.textContent || null }; }, Math.max(1500, Math.min(3000, 30000 - (Date.now() - t0) - 1000))).catch((e) => ({ err: String(e).slice(0, 120) }));
const worldBErrs = errs.filter((e) => /v80_(vehicles|starport|world_b)|worldB|World B|vehicles_glb/i.test(e));
console.log(JSON.stringify({ out, ms: Date.now() - t0, res, info, fpsMeasured, consoleErrorsTotal: errs.length, worldBConsoleErrors: worldBErrs, logs: logs.slice(-25) }, null, 1));
await browser.close();
