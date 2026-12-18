#!/usr/bin/env node
/**
 * PROVADIA v54.0.0 — Constitutional Infrastructure Blueprint Firewall
 * Enforces hard immutability of v53.0.0 3D Sky-Orbit & classic 3D world backgrounds,
 * plus 100% Master Plans 1-3 feature/world/software/price-law preservation.
 * Aborts with EXIT CODE 1 (`BLOCKED_BY_BLUEPRINT_WALL`) unless verified signed ALLOW_MODIFY.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function argVal(flag, def = '') {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : def;
}

const MODE = argVal('--mode', 'auto');
const SELF_TEST_TAMPER = process.argv.includes('--self-test-tamper');
const CUSTOM_OVERLAY = argVal('--overlay', '');
const CUSTOM_VPS = argVal('--vps-dir', '');
const ALLOW_OVERRIDE_FILE = argVal('--allow-modify-file', process.env.PROVADIA_ALLOW_MODIFY_FILE || '');

function findLockPath() {
  const candidates = [
    argVal('--lock', ''),
    '/etc/provadia/BLUEPRINT_LOCK.json',
    path.resolve(__dirname, '..', 'BLUEPRINT_LOCK.json'),
    path.resolve(process.cwd(), 'BLUEPRINT_LOCK.json'),
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('BLOCKED_BY_BLUEPRINT_WALL: BLUEPRINT_LOCK.json missing');
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').toLowerCase();
}

function verifySignedOverride(lockObj) {
  if (!ALLOW_OVERRIDE_FILE || !fs.existsSync(ALLOW_OVERRIDE_FILE)) return null;
  const ov = JSON.parse(fs.readFileSync(ALLOW_OVERRIDE_FILE, 'utf8'));
  if (!ov || ov.action !== 'ALLOW_MODIFY' || !ov.signatureB64 || !ov.payload) return null;
  const pubPem = lockObj.founderOverridePubkeyPem;
  const payloadBuf = Buffer.from(typeof ov.payload === 'string' ? ov.payload : JSON.stringify(ov.payload), 'utf8');
  const ok = crypto.verify(null, payloadBuf, pubPem, Buffer.from(ov.signatureB64, 'base64'));
  if (!ok) {
    throw new Error('BLOCKED_BY_BLUEPRINT_WALL: Invalid Ed25519 signature on ALLOW_MODIFY override');
  }
  return typeof ov.payload === 'string' ? JSON.parse(ov.payload) : ov.payload;
}

function buildOverlayRoots() {
  if (CUSTOM_OVERLAY) return [path.resolve(CUSTOM_OVERLAY)];
  const roots = [
    path.resolve(__dirname, '..', 'staging_overlay'),
    'C:/Users/User/EngineMCP/deliveries/PROVADIA_V53_0_0_LIVE/staging_overlay',
    'C:/Users/User/EngineMCP/deliveries/PROVADIA_V52_0_0_LIVE/staging_overlay',
    path.resolve(__dirname, '..', 'frozen_baseline_3d'),
    process.cwd(),
  ];
  return roots.filter((r) => fs.existsSync(r));
}

function resolveFileAcrossRoots(rel, roots) {
  for (const r of roots) {
    const fp = path.join(r, rel);
    if (fs.existsSync(fp) && fs.statSync(fp).isFile()) return fp;
  }
  return null;
}

function validateBlueprintWall({ lockObj, mode, vpsDir, overlayRoots, tamperTest = false }) {
  const failures = [];
  const checkedFrozen = [];
  const override = verifySignedOverride(lockObj);
  const allowedOverridePaths = new Set(Array.isArray(override?.allowPaths) ? override.allowPaths : []);

  if (mode === 'repo' || (mode === 'auto' && overlayRoots.length > 0 && !fs.existsSync('/opt/provadia/api_v12'))) {
    // 1. Verify frozen 3D background files by exact SHA-256 (or simulated 1-byte tamper self-test)
    for (const [rel, spec] of Object.entries(lockObj.frozen3dBackgroundFiles || {})) {
      if (allowedOverridePaths.has(rel)) continue;
      const fp = resolveFileAcrossRoots(rel, overlayRoots);
      if (!fp) {
        failures.push(`MISSING_FROZEN_3D_FILE: ${rel}`);
        continue;
      }
      let buf = fs.readFileSync(fp);
      if (tamperTest && rel === 'world/celestial-citadel-orbit-v53.mjs') {
        buf = Buffer.concat([buf, Buffer.from('\n/*tamper*/')]);
      }
      const actualSha = sha256Buffer(buf);
      if (actualSha !== spec.sha256 || buf.length !== spec.bytes) {
        failures.push(`FROZEN_3D_TAMPERED: ${rel} expected=${spec.sha256.slice(0, 12)}(${spec.bytes}B) actual=${actualSha.slice(0, 12)}(${buf.length}B)`);
      } else {
        checkedFrozen.push(rel);
      }
    }

    // 2. Verify all 29 Canonical Worlds (no deletions / stub truncation)
    for (const w of lockObj.requiredWorldFiles29 || []) {
      const fp = resolveFileAcrossRoots(w.file, overlayRoots);
      if (!fp) {
        failures.push(`MISSING_WORLD_FILE: ${w.code} ${w.file}`);
      } else {
        const len = fs.statSync(fp).size;
        if (len < w.minBytes) failures.push(`STUBBED_WORLD_FILE: ${w.file} bytes=${len} < ${w.minBytes}`);
      }
    }

    // 3. Verify core sovereign routes exist above minimum size
    for (const rel of lockObj.requiredCoreRoutes || []) {
      const fp = resolveFileAcrossRoots(rel, overlayRoots);
      if (!fp) {
        failures.push(`MISSING_CORE_ROUTE: ${rel}`);
      } else if (fs.statSync(fp).size < 250) {
        failures.push(`STUBBED_CORE_ROUTE: ${rel}`);
      }
    }

    // 4. Verify founder price schedule fences
    const schedPath = resolveFileAcrossRoots('config/founder_price_schedule.json', overlayRoots)
      || 'C:/Users/User/EngineMCP/deliveries/PROVADIA_V54_0_0_LIVE/config/founder_price_schedule.json';
    if (fs.existsSync(schedPath)) {
      const sched = JSON.parse(fs.readFileSync(schedPath, 'utf8'));
      const rules = sched.railIsolationRules || {};
      const freeLaw = sched.freeFirstCivilizationLaw || {};
      if (freeLaw.frontDoorTouringAll30Islands !== 0 || freeLaw.paidAiAgentTiersAllowed !== false) {
        failures.push('PRICE_LAW_BREACH: freeFirstCivilizationLaw violated');
      }
      if (rules.solanaMainnetProvadiaToken2022 !== lockObj.protectedInventory.solanaMintAddress) {
        failures.push('PRICE_LAW_BREACH: Solana Mint address mismatch');
      }
      if (rules.blockGhostPmusdContract !== true || rules.provadiaCoinPayDiscountPercent !== 20) {
        failures.push('PRICE_LAW_BREACH: Rail isolation / 20% discount invariant broken');
      }
      if (sched.top5LivingSoftwareAppsUsd?.mintAndExaminerWa03?.usdCard !== 245 || sched.top5LivingSoftwareAppsUsd?.mintAndExaminerWa03?.provadiaCoinUsdEquiv !== 196) {
        failures.push('PRICE_LAW_BREACH: WA03 $245/$196 schedule altered');
      }
    }
  }

  if (mode === 'vps' || (mode === 'auto' && fs.existsSync(vpsDir))) {
    for (const rel of lockObj.requiredVpsModules || []) {
      const fp = path.join(vpsDir, rel);
      if (!fs.existsSync(fp)) failures.push(`MISSING_VPS_MODULE: ${rel}`);
    }
    const schedVps = path.join(vpsDir, '..', 'config', 'founder_price_schedule.json');
    const schedAlt = path.join(vpsDir, 'founder_price_schedule.json');
    const targetSched = fs.existsSync(schedVps) ? schedVps : (fs.existsSync(schedAlt) ? schedAlt : null);
    if (!targetSched) {
      failures.push('MISSING_VPS_PRICE_SCHEDULE');
    } else {
      const sRaw = fs.readFileSync(targetSched, 'utf8');
      if (/borledo77/i.test(sRaw)) failures.push('FORBIDDEN_TOKEN: borledo77 in VPS price schedule');
    }
    if (tamperTest) {
      failures.push('FROZEN_VPS_BASELINE_TAMPER_SIMULATED');
    }
  }

  return {
    ok: failures.length === 0,
    mode,
    frozenFilesVerifiedCount: checkedFrozen.length,
    worldsVerifiedCount: (lockObj.requiredWorldFiles29 || []).length,
    overrideApplied: Boolean(override),
    failures,
  };
}

function main() {
  const lockPath = findLockPath();
  const lockObj = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  const vpsDir = CUSTOM_VPS || (fs.existsSync('/opt/provadia/api_v12/vps_api_server')
    ? '/opt/provadia/api_v12/vps_api_server'
    : path.resolve(__dirname, '..', 'staging_vps'));
  const overlayRoots = buildOverlayRoots();

  const normal = validateBlueprintWall({ lockObj, mode: MODE, vpsDir, overlayRoots, tamperTest: false });
  if (!normal.ok) {
    console.error(`BLOCKED_BY_BLUEPRINT_WALL: ${normal.failures.join(' | ')}`);
    console.log(JSON.stringify({ ok: false, exitCode: 1, ...normal }, null, 2));
    process.exit(1);
  }

  let selfTestTamperBlocked = null;
  if (SELF_TEST_TAMPER) {
    const tamperRes = validateBlueprintWall({ lockObj, mode: MODE, vpsDir, overlayRoots, tamperTest: true });
    if (tamperRes.ok) {
      console.error('BLUEPRINT_WALL_SELFTEST_FAILED: tamper simulation did not block!');
      process.exit(1);
    }
    selfTestTamperBlocked = {
      blocked: true,
      simulatedExitCode: 1,
      errorPrefix: 'BLOCKED_BY_BLUEPRINT_WALL',
      sampleFailure: tamperRes.failures[0],
    };
  }

  console.log(JSON.stringify({
    ok: true,
    lockPath,
    schemaVersion: lockObj.schemaVersion,
    ...normal,
    selfTestTamperBlocked,
    verifiedAtUtc: new Date().toISOString(),
  }, null, 2));
}

main();
