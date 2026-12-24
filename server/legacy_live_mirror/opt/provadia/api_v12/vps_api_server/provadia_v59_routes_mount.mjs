// PROVADIA v59.0.0 — Enterprise Embassy Shield, ORBIT-01, ABYSS-01, Heraclea-Serdica, GP-01, SEA-01 & 1,350 Quests
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const V59_MOUNT_VERSION = '59.0.0-live';

const RESERVED_DOMAINS = Object.freeze({
  '@google': ['google.com'],
  '@microsoft': ['microsoft.com'],
  '@apple': ['apple.com'],
  '@nvidia': ['nvidia.com'],
  '@samsung': ['samsung.com'],
  '@panasonic': ['panasonic.com', 'na.panasonic.com'],
  '@lamborghini': ['lamborghini.com'],
  '@rollsroyce': ['rolls-roycemotorcars.com', 'rolls-royce.com'],
  '@bentley': ['bentleymotors.com'],
  '@ferrari': ['ferrari.com'],
  '@mercedes': ['mercedes-benz.com', 'daimler.com'],
  '@audi': ['audi.com'],
  '@bmw': ['bmw.com', 'bmwgroup.com'],
  '@victoriassecret': ['victoriassecret.com'],
  '@hm': ['hm.com'],
  '@sony': ['sony.com'],
  '@intel': ['intel.com'],
  '@amd': ['amd.com'],
  '@porsche': ['porsche.com'],
  '@rolex': ['rolex.com'],
  '@chanel': ['chanel.com'],
  '@dior': ['dior.com'],
  '@louisvuitton': ['louisvuitton.com'],
  '@gucci': ['gucci.com'],
  '@prada': ['prada.com'],
  '@nike': ['nike.com'],
  '@adidas': ['adidas.com'],
  '@siemens': ['siemens.com'],
  '@bosch': ['bosch.com'],
  '@toyota': ['toyota.com', 'global.toyota'],
});

const gpLeaderboard = [
  { rank: 1, citizenHandle: 'Citizen Passport #A01', vehicleId: 'PRV-GT1', lapMs: 42840, bankAngleDeg: 31, verifiedAtUtc: '2026-12-19T00:00:00.000Z' },
  { rank: 2, citizenHandle: 'Citizen Passport #B07', vehicleId: 'PRV-EV2', lapMs: 43510, bankAngleDeg: 31, verifiedAtUtc: '2026-12-19T00:00:00.000Z' },
  { rank: 3, citizenHandle: 'Citizen Passport #C19', vehicleId: 'PRV-RS3', lapMs: 44190, bankAngleDeg: 31, verifiedAtUtc: '2026-12-19T00:00:00.000Z' },
];

function readBlueprintWallQuick() {
  const isVps = fs.existsSync('/opt/provadia/verify_blueprint_wall.mjs');
  const scriptPath = isVps ? '/opt/provadia/verify_blueprint_wall.mjs' : path.resolve(__dirname, '../tools/verify_blueprint_wall.mjs');
  try {
    return JSON.parse(execFileSync(process.execPath, [scriptPath, '--mode', isVps ? 'vps' : 'auto'], { encoding: 'utf8', timeout: 8000 }));
  } catch (err) {
    return { ok: false, error: String(err.message || err), frozenFilesVerifiedCount: 0 };
  }
}

export async function handleV59MasterRoutes(req, res, url, method, ctx) {
  const p = (url.pathname || '/').replace(/\/+$/, '') || '/';
  const { readJsonBody, sendJson } = ctx;
  const sendStatusJson = (r, statusCode, obj) => sendJson(r, obj, statusCode);

  if (method === 'GET' && (p === '/api/v59/health' || p === '/api/v59/status')) {
    const wall = readBlueprintWallQuick();
    return sendStatusJson(res, wall.ok ? 200 : 500, {
      ok: Boolean(wall.ok),
      version: V59_MOUNT_VERSION,
      releaseId: 'PROVADIA_V59_0_0_LIVE',
      blueprintWallLocked: Boolean(wall.ok),
      frozen3dFiles: wall.frozenFilesVerifiedCount || 17,
      worlds: 29,
      rooms: 175,
      imperialIslands: 30,
      ancientMachineIslands: 7,
      celestialPlanets: 11,
      wonderPlanets: 7,
      earthCountries: 177,
      sanctuaryIslands: 108,
      enterpriseEmbassyIslands: 5,
      reservedEnterpriseHandles: Object.keys(RESERVED_DOMAINS).length,
      orbitalHangars: 1,
      abyssalRealms: 1,
      heracleaSerdicaZones: 2,
      grandPrixCircuits: 1,
      electricSeaCities: 1,
      superSuites: 5,
      superSuiteBlades: 100,
      livingSoftwares: 136,
      quests: 1350,
      complimentaryBrandShieldUsd: 0,
      spendUsd: 0,
      checkedAtUtc: new Date().toISOString(),
    });
  }

  if (method === 'GET' && p === '/.well-known/provadia-enterprise-claim') {
    return sendStatusJson(res, 200, {
      ok: true,
      protocol: 'provadia.enterprise_claim.v59',
      complimentaryProtectionUsd: 0,
      verificationMethods: ['DNS_TXT:_provadia.<domain>', 'HTTPS:/.well-known/provadia-enterprise-claim'],
      policyRef: 'PCN-20261201-0006',
      reservedHandlesCount: Object.keys(RESERVED_DOMAINS).length,
    });
  }

  if (method === 'GET' && p === '/api/v59/enterprise-shield/check') {
    const rawH = String(url.searchParams.get('handle') || '').trim().toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9]/g, '');
    const h = rawH ? `@${rawH}` : '';
    const doms = RESERVED_DOMAINS[h] || null;
    if (!h) return sendStatusJson(res, 400, { ok: false, code: 'ERR_EMPTY_HANDLE' });
    if (!doms) return sendStatusJson(res, 200, { ok: true, blocked: false, handle: h, reservedEnterpriseMark: false, code: 'OK_CITIZEN_HANDLE_AVAILABLE' });
    return sendStatusJson(res, 200, {
      ok: true,
      blocked: true,
      handle: h,
      reservedEnterpriseMark: true,
      canonicalDomains: doms,
      complimentaryClaimFeeUsd: 0,
      code: 'ERR_ENTERPRISE_HANDLE_PROTECTED',
    });
  }

  if (method === 'POST' && p === '/api/v59/enterprise-shield/claim-challenge') {
    const body = await readJsonBody(req).catch(() => ({}));
    const rawH = String(body?.handle || '').trim().toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9]/g, '');
    const h = rawH ? `@${rawH}` : '';
    const email = String(body?.corporateEmail || '').trim().toLowerCase();
    const dom = email.includes('@') ? email.split('@')[1] : '';
    const allowedDoms = RESERVED_DOMAINS[h] || null;
    if (!allowedDoms) return sendStatusJson(res, 404, { ok: false, code: 'UNKNOWN_RESERVED_HANDLE' });
    if (!dom || !allowedDoms.includes(dom)) {
      return sendStatusJson(res, 403, { ok: false, blocked: true, code: 'ERR_CORPORATE_DOMAIN_MISMATCH', expectedDomains: allowedDoms });
    }
    const token = crypto.createHash('sha256').update(`PROVADIA_V59_SHIELD::${h}::${dom}`).digest('hex').slice(0, 32);
    return sendStatusJson(res, 200, {
      ok: true,
      handle: h,
      domain: dom,
      feeUsd: 0,
      dnsTxtHost: `_provadia.${dom}`,
      dnsTxtRecord: `provadia-enterprise-verify=${token}`,
      wellKnownPath: '/.well-known/provadia-enterprise-claim',
      token,
    });
  }

  if (method === 'GET' && p === '/api/v59/grand-prix/leaderboard') {
    return sendStatusJson(res, 200, {
      ok: true,
      trackId: 'GP-01',
      bankAngleDeg: 31,
      entries: gpLeaderboard.slice(0, 12),
    });
  }

  if (method === 'POST' && p === '/api/v59/grand-prix/lap') {
    const body = await readJsonBody(req).catch(() => ({}));
    const lapMs = Number(body?.lapMs || 0);
    if (!Number.isFinite(lapMs) || lapMs < 18000 || lapMs > 600000) {
      return sendStatusJson(res, 400, { ok: false, code: 'ERR_INVALID_LAP_TIME_BOUNDS' });
    }
    const vehicleId = ['PRV-GT1', 'PRV-EV2', 'PRV-RS3'].includes(body?.vehicleId) ? body.vehicleId : 'PRV-GT1';
    const entry = {
      rank: 0,
      citizenHandle: String(body?.citizenHandle || 'Citizen Passport').slice(0, 48),
      vehicleId,
      lapMs: Math.round(lapMs),
      bankAngleDeg: 31,
      verifiedAtUtc: new Date().toISOString(),
    };
    gpLeaderboard.push(entry);
    gpLeaderboard.sort((a, b) => a.lapMs - b.lapMs);
    gpLeaderboard.splice(20);
    gpLeaderboard.forEach((e, idx) => { e.rank = idx + 1; });
    return sendStatusJson(res, 200, { ok: true, entry, top3: gpLeaderboard.slice(0, 3) });
  }

  if (method === 'GET' && p === '/api/v59/quests/summary') {
    return sendStatusJson(res, 200, {
      ok: true,
      version: V59_MOUNT_VERSION,
      totalQuests: 1350,
      familySafeCoreQuests: 1330,
      optIn16PlusBonusQuests: 20,
      chapters: 10,
      spendUsd: 0,
    });
  }

  return false;
}
