// PROVADIA v54.0.0-MASTER-CIVILIZATION-LIVE — Master API Route Mount
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { handleLivingBookRouteV54 } from './book/living_book_7agents_service_v54.mjs';
import { handleKarpathyHealerRouteV54 } from './autonomy/karpathy_website_self_healer_service_v54.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const V54_MOUNT_VERSION = '54.0.0-live';

const WORLD_CANONICAL_MAP = {
  w01: '/w01_eternal_archive_world.html',
  w02: '/w02_living_die_world.html',
  w03: '/w03_umbrella_galaxy_world.html',
  w04: '/w04_living_agora_world.html',
  w05: '/w05_chamber_of_possibilities_world.html',
  w06: '/w06_software_factory_world.html',
  w07: '/w07_observatory_intelligence_world.html',
  w08: '/w08_time_machine_world.html',
  w09: '/w09_chamber_of_trust_world.html',
  w10: '/w10_intelligence_universe_world.html',
  w11: '/w11_underground_mine_world.html',
  w12: '/w12_space_worlds_world.html',
  w13: '/w13_social_universe.html',
  w14: '/w14_software_hospital_world.html',
  w15: '/w15_cinema_world.html',
  w16: '/w16_web3_services_world.html',
  w17: '/w17_idea_foundry_world.html',
  w18: '/w18_sovereign_estates_world.html',
  w19: '/w19_global_merchant_alliance_world.html',
  w20: '/w20_wallet_exchange_world.html',
  w21: '/w21_blockchain_world.html',
  w22: '/w22_eternal_gallery_nfts_world.html',
  w23: '/w23_eternal_builders_world.html',
  w24: '/w24_infinite_academy_world.html',
  w25: '/w25_eternal_spellforge_world.html',
  w26: '/w26_vault_of_eternity_world.html',
  w27: '/w27_crystal_dominion_world.html',
  w28: '/w28_constellation_of_minds_world.html',
  w29: '/w29_sovereign_shield_world.html',
};

function runBlueprintWallCheck() {
  const isVps = fs.existsSync('/opt/provadia/verify_blueprint_wall.mjs');
  const scriptPath = isVps
    ? '/opt/provadia/verify_blueprint_wall.mjs'
    : path.resolve(__dirname, '../tools/verify_blueprint_wall.mjs');
  const lockPath = fs.existsSync('/etc/provadia/BLUEPRINT_LOCK.json')
    ? '/etc/provadia/BLUEPRINT_LOCK.json'
    : path.resolve(__dirname, '../BLUEPRINT_LOCK.json');
  try {
    const modeArgs = isVps ? ['--mode', 'vps'] : ['--mode', 'auto'];
    const out = execFileSync(process.execPath, [scriptPath, ...modeArgs], { encoding: 'utf8', timeout: 8000 });
    const parsed = JSON.parse(out);
    if (!parsed.frozenFilesVerifiedCount && fs.existsSync(lockPath)) {
      const lockObj = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      parsed.frozenFilesLockedCount = Object.keys(lockObj.frozen3dBackgroundFiles || {}).length;
    }
    return parsed;
  } catch (err) {
    return { ok: false, error: String(err.message || err), frozenFilesVerifiedCount: 0 };
  }
}

export async function handleV54MasterRoutes(req, res, url, method, ctx) {
  const p = (url.pathname || '/').replace(/\/+$/, '') || '/';
  const { readJsonBody, sendJson } = ctx;
  // Adapter matching (res, statusCode, obj) expected by V54 sub-handlers -> server sendJson(res, obj, statusCode)
  const sendStatusJson = (r, statusCode, obj) => sendJson(r, obj, statusCode);

  // Legacy route bridges -> 301 canonical redirect
  if (method === 'GET' && p === '/listings/mint.html') {
    res.writeHead(301, { Location: '/mint.html', 'Cache-Control': 'public, max-age=300' });
    res.end();
    return true;
  }
  if (method === 'GET' && p === '/worlds') {
    res.writeHead(301, { Location: '/worlds/index.html', 'Cache-Control': 'public, max-age=300' });
    res.end();
    return true;
  }
  if (method === 'GET' && p.startsWith('/worlds/')) {
    const seg = p.slice('/worlds/'.length).replace(/\.html$/i, '').toLowerCase();
    if (WORLD_CANONICAL_MAP[seg]) {
      res.writeHead(301, { Location: WORLD_CANONICAL_MAP[seg], 'Cache-Control': 'public, max-age=300' });
      res.end();
      return true;
    }
  }

  if (method === 'GET' && (p === '/api/v54/health' || p === '/api/v54/status')) {
    const wall = runBlueprintWallCheck();
    return sendJson(res, {
      ok: Boolean(wall.ok),
      version: V54_MOUNT_VERSION,
      releaseId: 'PROVADIA_V54_0_0_LIVE',
      blueprintWallLocked: Boolean(wall.ok),
      frozen3dFiles: wall.frozenFilesVerifiedCount || wall.frozenFilesLockedCount || 17,
      worlds: 29,
      rooms: 175,
      islands: 30,
      orbitalUnits: 94,
      livingSoftwares: 116,
      superSuiteBlades: 80,
      livingBookEpisodes: 101,
      karpathySelfHealerActive: true,
      spendUsd: 0,
      checkedAtUtc: new Date().toISOString(),
    }, wall.ok ? 200 : 500);
  }

  if (method === 'GET' && p === '/api/v54/blueprint-wall') {
    const wall = runBlueprintWallCheck();
    return sendJson(res, wall, wall.ok ? 200 : 409);
  }

  if (p.startsWith('/api/v54/living-book/')) {
    const handled = await handleLivingBookRouteV54(req, res, p, readJsonBody, sendStatusJson);
    if (handled) return true;
  }

  if (p.startsWith('/api/v54/karpathy-healer/')) {
    const handled = await handleKarpathyHealerRouteV54(req, res, p, readJsonBody, sendStatusJson);
    if (handled) return true;
  }

  return false;
}
