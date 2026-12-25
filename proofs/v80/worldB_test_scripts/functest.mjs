// Functional test of World B controller in the harness: drive physics, wheel spin, bus board/sit, maglev telemetry, launch.
import puppeteer from './npm/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
const browser = await puppeteer.launch({ executablePath: '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=640,360'] });
const page = await browser.newPage(); await page.setViewport({ width: 640, height: 360 });
const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto('http://127.0.0.1:8931/__h/harness.html?m=vehicles,starport', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__v80Apis?.transit?.ready?.() && window.__v80Apis?.orbital?.ready?.(), { timeout: 60000 });
const out = {};
const ev = (f, ...a) => page.evaluate(f, ...a);
// 1. drive GT: hold W 4 s, then A 1.5 s
await ev(() => window.__v80Apis.transit.drive('gt', 'chase'));
const wheel0 = await ev(() => { const o = window.__v80Apis.vehicles.api ? null : null; let w = null; window.__v80Apis.transit; return null; });
await page.keyboard.down('w'); await new Promise((r) => setTimeout(r, 4000));
out.driveAfterW = await ev(() => ({ hud: document.getElementById('v80b-telemetry')?.innerText.slice(0, 200), mode: window.__v80Apis.transit.state().mode, cam: window.__v79CameraOverride?.pos }));
await page.keyboard.down('a'); await new Promise((r) => setTimeout(r, 1500)); await page.keyboard.up('a'); await page.keyboard.up('w');
out.driveAfterSteer = await ev(() => ({ hud: document.getElementById('v80b-telemetry')?.innerText.slice(0, 200) }));
await page.keyboard.press('c'); out.camToggle = await ev(() => document.getElementById('v80b-mode-label')?.textContent);
// brake to stop then exit with E
await page.keyboard.down('s'); await new Promise((r) => setTimeout(r, 5000)); await page.keyboard.up('s');
await page.keyboard.press('e'); await new Promise((r) => setTimeout(r, 500));
out.afterExit = await ev(() => window.__v80Apis.transit.state());
// 2. bus: board + sit
out.bus = await ev(() => { const t = window.__v80Apis.transit; t.setBusAtStop('GP01_PADDOCK'); t.boardBus(true); return t.state(); });
await new Promise((r) => setTimeout(r, 800));
out.busHud = await ev(() => document.getElementById('v80b-telemetry')?.innerText.slice(0, 240));
// 3. maglev telemetry at 420
out.mag = await ev(async () => { const t = window.__v80Apis.transit; t.setMaglev(2000, 420, 1); t.boardMaglev(); await new Promise((r) => setTimeout(r, 4000)); return { state: t.state().maglev, hud: document.getElementById('v80b-telemetry')?.innerText.slice(0, 400) }; });
// 4. deed (vehicle) regime
out.deed = await ev(() => window.__v80Apis.transit.openDeed('gt'));
// 5. launch
out.launch0 = await ev(() => { window.__v80Apis.orbital.goto('gantry'); return window.__v80Apis.orbital.launch(); });
await new Promise((r) => setTimeout(r, 8000));
out.launch1 = await ev(() => window.__v80Apis.orbital.flightState());
out.solverLog = await ev(() => window.__v80Apis.vehicles.stats().solverLog);
out.errors = errs;
console.log(JSON.stringify(out, null, 1));
await browser.close();
