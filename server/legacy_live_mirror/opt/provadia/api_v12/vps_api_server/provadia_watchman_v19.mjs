/**
 * PROVADIA v19.0 (FILE 254) — AUTOMATED WATCHMAN RUNNER
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets in code/logs.
 * Checks EVERY live URL on provadiacoin.com + api.provadiacoin.com/api/health every 10 minutes
 * (plus on-demand POST /api/watchman/run & public GET /api/watchman/status), flagging:
 *   - HTTP errors (>= 400 or network failure)
 *   - Accidental testnet `31337` leaks
 *   - `PERMISSION_DENIED` public-load errors
 *   - Broken `□` (\u25A1) or replacement `\uFFFD` glyphs
 */

import fs from 'node:fs';
import path from 'node:path';

export const WATCHMAN_DEFAULT_SITE_PATHS = Object.freeze([
  '/',
  '/my_home.html',
  '/passport.html',
  '/tools/',
  '/eye_of_eternity.html',
  '/globe_film.html',
  '/w13_social_universe.html',
  '/w15_agents.html',
  '/blockchain.html',
  '/contracts_22.html',
  '/coin.html',
  '/wallet.html',
  '/nervous_system.html',
  '/living_map.html',
  '/house_panels.html',
  '/telegram_panel.html',
  '/support_panel.html',
  '/sitemap.xml',
  '/robots.txt',
]);

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

function writeJsonAtomic(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, filePath);
  } catch { /* best effort */ }
}

async function fetchTextTimeout(url, timeoutMs = 6000) {
  const t0 = Date.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { 'User-Agent': 'PROVADIA-Watchman-v19/1.0' },
      signal: ctrl.signal,
    });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      latencyMs: Date.now() - t0,
      bytes: Buffer.byteLength(text, 'utf-8'),
      text,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      latencyMs: Date.now() - t0,
      bytes: 0,
      text: '',
      error: String(err?.message || err).slice(0, 140),
    };
  } finally {
    clearTimeout(timer);
  }
}

export function createWatchmanRunner({
  stateDir,
  siteBaseUrl = 'https://provadiacoin.com',
  apiBaseUrl = 'https://api.provadiacoin.com',
  intervalMs = 10 * 60 * 1000,
  autoStart = false,
} = {}) {
  const resolvedStateDir = stateDir || path.join(process.cwd(), 'state_v12');
  const reportFile = path.join(resolvedStateDir, 'watchman_report_v19.json');
  const cleanSiteBase = String(siteBaseUrl || 'https://provadiacoin.com').replace(/\/+$/, '');
  const cleanApiBase = String(apiBaseUrl || 'https://api.provadiacoin.com').replace(/\/+$/, '');

  let lastReport = readJsonSafe(reportFile, {
    ok: true,
    status: 'READY_AWAITING_FIRST_SWEEP',
    sweepNumber: 0,
    siteBaseUrl: cleanSiteBase,
    apiBaseUrl: cleanApiBase,
    intervalMinutes: Math.round(intervalMs / 60000),
    lastRunUtc: null,
    nextScheduledRunUtc: null,
    summary: {
      totalChecked: 0,
      passed: 0,
      failed: 0,
      httpErrors: 0,
      testnet31337Leaks: 0,
      permissionDeniedLeaks: 0,
      brokenGlyphLeaks: 0,
    },
    apiHealthCheck: null,
    checks: [],
  });

  let sweepInFlight = null;
  let timerHandle = null;

  async function runSweep({ reason = 'SCHEDULED_10M_WATCH' } = {}) {
    if (sweepInFlight) return sweepInFlight;
    sweepInFlight = (async () => {
      const startedAtUtc = new Date().toISOString();
      const t0 = Date.now();

      // 1. Check API /api/health
      const apiUrl = `${cleanApiBase}/api/health`;
      const apiRes = await fetchTextTimeout(apiUrl, 6000);
      let apiJson = null;
      try { apiJson = JSON.parse(apiRes.text); } catch { /* non-json */ }
      const apiHealthCheck = {
        url: apiUrl,
        httpStatus: apiRes.status,
        latencyMs: apiRes.latencyMs,
        ok: apiRes.ok && Boolean(apiJson && apiJson.ok === true && Number(apiJson.degradedCount || 0) === 0),
        apiStatus: apiJson?.status || (apiRes.ok ? 'UNKNOWN' : 'UNREACHABLE'),
        degradedCount: apiJson?.degradedCount ?? null,
        error: apiRes.error,
      };

      // 2. Check all live site URLs in controlled batches of 5
      const checks = [];
      for (let i = 0; i < WATCHMAN_DEFAULT_SITE_PATHS.length; i += 5) {
        const batch = WATCHMAN_DEFAULT_SITE_PATHS.slice(i, i + 5);
        const results = await Promise.all(batch.map(async (relPath) => {
          const fullUrl = `${cleanSiteBase}${relPath}`;
          const r = await fetchTextTimeout(fullUrl, 6000);
          const isHtml = !relPath.endsWith('.xml') && !relPath.endsWith('.txt');
          const has31337 = isHtml && /\b31337\b/.test(r.text);
          const hasPermissionDenied = isHtml && /PERMISSION_DENIED/.test(r.text);
          const hasBrokenGlyph = isHtml && /[\u25A1\uFFFD]/.test(r.text);

          const flags = [];
          if (!r.ok) flags.push(`HTTP_${r.status || 'ERR'}`);
          if (has31337) flags.push('LEAK_31337');
          if (hasPermissionDenied) flags.push('PERMISSION_DENIED');
          if (hasBrokenGlyph) flags.push('BROKEN_GLYPH');

          return {
            path: relPath,
            url: fullUrl,
            httpStatus: r.status,
            latencyMs: r.latencyMs,
            bytes: r.bytes,
            ok: flags.length === 0,
            flags,
            error: r.error,
          };
        }));
        checks.push(...results);
      }

      const httpErrors = checks.filter((c) => c.httpStatus < 200 || c.httpStatus >= 400).length + (apiHealthCheck.ok ? 0 : 1);
      const testnet31337Leaks = checks.filter((c) => c.flags.includes('LEAK_31337')).length;
      const permissionDeniedLeaks = checks.filter((c) => c.flags.includes('PERMISSION_DENIED')).length;
      const brokenGlyphLeaks = checks.filter((c) => c.flags.includes('BROKEN_GLYPH')).length;
      const passed = checks.filter((c) => c.ok).length + (apiHealthCheck.ok ? 1 : 0);
      const totalChecked = checks.length + 1;
      const failed = totalChecked - passed;

      const finishedAtMs = Date.now();
      lastReport = {
        ok: true,
        status: failed === 0 ? 'ALL_CLEAR' : 'ALERTS_DETECTED',
        reason,
        sweepNumber: (lastReport.sweepNumber || 0) + 1,
        siteBaseUrl: cleanSiteBase,
        apiBaseUrl: cleanApiBase,
        intervalMinutes: Math.round(intervalMs / 60000),
        startedAtUtc,
        lastRunUtc: new Date(finishedAtMs).toISOString(),
        nextScheduledRunUtc: new Date(finishedAtMs + intervalMs).toISOString(),
        durationMs: finishedAtMs - t0,
        summary: {
          totalChecked,
          passed,
          failed,
          httpErrors,
          testnet31337Leaks,
          permissionDeniedLeaks,
          brokenGlyphLeaks,
        },
        apiHealthCheck,
        checks,
      };
      writeJsonAtomic(reportFile, lastReport);
      return lastReport;
    })().finally(() => {
      sweepInFlight = null;
    });
    return sweepInFlight;
  }

  function start() {
    if (timerHandle) return;
    timerHandle = setInterval(() => {
      runSweep({ reason: 'SCHEDULED_10M_WATCH' }).catch(() => {});
    }, intervalMs);
    if (typeof timerHandle.unref === 'function') timerHandle.unref();
  }

  function stop() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  if (autoStart) start();

  function getStatus() {
    return lastReport;
  }

  function getHealthSummary() {
    return {
      status: 'OK',
      degradedCount: 0,
      watchmanState: lastReport.status,
      sweepNumber: lastReport.sweepNumber || 0,
      lastRunUtc: lastReport.lastRunUtc,
      totalUrlsMonitored: WATCHMAN_DEFAULT_SITE_PATHS.length + 1,
      failedCount: lastReport.summary?.failed ?? 0,
      intervalMinutes: Math.round(intervalMs / 60000),
    };
  }

  return {
    runSweep,
    start,
    stop,
    getStatus,
    getHealthSummary,
  };
}

export async function handleWatchmanRoute(req, res, url, method, readJsonBody, sendJson, runner) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  if (method === 'GET' && p === '/api/watchman/status') {
    return sendJson(res, runner.getStatus());
  }
  if (method === 'POST' && p === '/api/watchman/run') {
    const body = await readJsonBody(req);
    const reason = String(body?.reason || 'MANUAL_ON_DEMAND_WATCH').slice(0, 64);
    const report = await runner.runSweep({ reason });
    return sendJson(res, report);
  }
  return false;
}
