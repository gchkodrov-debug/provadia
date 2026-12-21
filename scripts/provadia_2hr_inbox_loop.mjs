#!/usr/bin/env node
// PROVADIA 2-Hour Recurring Master-Builder & Muse Inbox Loop
// Queue-safe: uses /tmp/provadia_forge_build.lock so active builds are NEVER interrupted.
// Usage:
//   node scripts/provadia_2hr_inbox_loop.mjs --once
//   node scripts/provadia_2hr_inbox_loop.mjs          (daemon: every 2 hours)
// A PROVADIA Production.

import { execSync } from 'node:child_process';
import fs from 'node:fs';

const REPO = '/root/provadia-forge';
const LOCK_FILE = '/tmp/provadia_forge_build.lock';
const SYNC_DESK_ID = '1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua';
const INTERVAL_MS = 2 * 60 * 60 * 1000;
const ONCE = process.argv.includes('--once');

function runCheck() {
  const ts = new Date().toISOString();
  if (fs.existsSync(LOCK_FILE)) {
    const pid = fs.readFileSync(LOCK_FILE, 'utf8').trim();
    console.log(`[${ts}] SKIP: active build lock held (${LOCK_FILE}, pid=${pid})`);
    return { skipped: true, reason: 'LOCK_ACTIVE' };
  }

  let gitFetchOk = false;
  let mainBehind = 0;
  try {
    execSync(`git -C "${REPO}" fetch origin main --quiet`, { timeout: 60000 });
    mainBehind = Number(execSync(`git -C "${REPO}" rev-list --count HEAD..origin/main`, { encoding: 'utf8' }).trim()) || 0;
    gitFetchOk = true;
  } catch (e) {
    console.warn(`[${ts}] WARN: git fetch failed: ${e.message}`);
  }

  let syncDeskCount = -1;
  try {
    const out = execSync(`gdrive readonly count ${SYNC_DESK_ID}`, { encoding: 'utf8', timeout: 60000 });
    const m = out.match(/:\s*(\d+)/);
    syncDeskCount = m ? Number(m[1]) : -1;
  } catch (e) {
    console.warn(`[${ts}] WARN: gdrive count failed: ${e.message}`);
  }

  const report = { ts, gitFetchOk, mainCommitsAhead: mainBehind, syncDeskCount, syncDeskId: SYNC_DESK_ID, liveServicesTouched: false };
  console.log(JSON.stringify(report));
  return report;
}

runCheck();
if (!ONCE) {
  setInterval(runCheck, INTERVAL_MS);
}
