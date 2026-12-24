// PROVADIA v56.0.0 REV 3 — Master Price Schedule & Spatial Empire 20-in-1 (136 Living Softwares)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const V56_MOUNT_VERSION = '56.0.0-rev3-live';

function loadPriceScheduleV58() {
  const vpsPath = '/var/www/provadiacoin/config/founder_price_schedule_v58.json';
  const localPath = path.resolve(__dirname, '../staging_overlay/config/founder_price_schedule_v58.json');
  const p = fs.existsSync(vpsPath) ? vpsPath : localPath;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

export async function handleV56MasterRoutes(req, res, url, method, ctx) {
  const p = (url.pathname || '/').replace(/\/+$/, '') || '/';
  const { sendJson } = ctx;
  const sendStatusJson = (r, statusCode, obj) => sendJson(r, obj, statusCode);

  if (method === 'GET' && p === '/api/v56/health') {
    return sendStatusJson(res, 200, {
      ok: true,
      version: V56_MOUNT_VERSION,
      superSuites: 5,
      superSuiteBlades: 100,
      worldFlagships: 36,
      livingSoftwares: 136,
      oneJobKitsPdfs: 10,
      softwareCoinDiscountPct: 10,
      wa03MintSpecialDiscountPct: 20,
      signAllowed: false,
      rehearsalGate: 'FOUNDER_LIVE_CHECKOUT_GATE',
      spendUsd: 0,
      checkedAtUtc: new Date().toISOString(),
    });
  }

  if (method === 'GET' && (p === '/api/v56/price-schedule' || p === '/api/v58/price-schedule')) {
    const sched = loadPriceScheduleV58();
    if (!sched) return sendStatusJson(res, 503, { ok: false, error: 'price schedule unavailable' });
    return sendStatusJson(res, 200, { ok: true, ...sched });
  }

  return false;
}
