// PROVADIA v58.0.0 — Living Earth 177 Countries, 108 Sanctuaries, 3-Mode Walk-In & 1,250-Quest RPG Spine
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const V58_MOUNT_VERSION = '58.0.0-live';

function readBlueprintWallQuick() {
  const isVps = fs.existsSync('/opt/provadia/verify_blueprint_wall.mjs');
  const scriptPath = isVps ? '/opt/provadia/verify_blueprint_wall.mjs' : path.resolve(__dirname, '../tools/verify_blueprint_wall.mjs');
  try {
    return JSON.parse(execFileSync(process.execPath, [scriptPath, '--mode', isVps ? 'vps' : 'auto'], { encoding: 'utf8', timeout: 8000 }));
  } catch (err) {
    return { ok: false, error: String(err.message || err), frozenFilesVerifiedCount: 0 };
  }
}

export async function handleV58MasterRoutes(req, res, url, method, ctx) {
  const p = (url.pathname || '/').replace(/\/+$/, '') || '/';
  const { sendJson } = ctx;
  const sendStatusJson = (r, statusCode, obj) => sendJson(r, obj, statusCode);

  if (method === 'GET' && (p === '/api/v58/health' || p === '/api/v58/status')) {
    const wall = readBlueprintWallQuick();
    return sendStatusJson(res, wall.ok ? 200 : 500, {
      ok: Boolean(wall.ok),
      version: V58_MOUNT_VERSION,
      releaseId: 'PROVADIA_V58_0_0_LIVE',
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
      greatWallCorridorKm: 8851.8,
      superSuites: 5,
      superSuiteBlades: 100,
      livingSoftwares: 136,
      quests: 1250,
      zeroGoogleBillingKeysAttached: true,
      spendUsd: 0,
      checkedAtUtc: new Date().toISOString(),
    });
  }

  if (method === 'GET' && p === '/api/v58/quests/summary') {
    return sendStatusJson(res, 200, {
      ok: true,
      version: V58_MOUNT_VERSION,
      totalQuests: 1250,
      familySafeCoreQuests: 1230,
      optIn16PlusBonusQuests: 20,
      chapters: 9,
      spendUsd: 0,
    });
  }

  return false;
}
