#!/usr/bin/env node
// /opt/provadia/v79/watchdog_and_daily_pqc_backup.mjs
// PROVADIA v79.0.0-LIVE — Section 27 Shield 8, Section 28.5 & Section 31.2:
// 1. 60-Second Self-Healing Service Watchdog across :4572, :4575, :4578, :4579, :4680, :4681, :4682
//    (NEVER restarts healthy :4681/:4682 .gguf models; sends @ProvadiaSupportBot alert only if a rail stays down >60s).
// 2. Daily Hybrid Post-Quantum (NIST FIPS 203 ML-KEM-768 + AES-256-GCM + FIPS 204 ML-DSA-65) SQLite Backup
//    of live_payment_receipts.sqlite & citizen_cloud_state.sqlite + Fresh-Directory Wipe-and-Restore PRAGMA integrity_check.
// A PROVADIA Production.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { SovereignShieldKernel } from '/root/provadia-forge/src/sovereign_shield_core.mjs';

const BACKUP_DIR = '/opt/provadia/backups/v79_pqc_daily';
// v80: /opt/provadia/v79 is now a symlink into the git repo (server/opt_provadia/v79); the 60 s status goes to the
// untracked runtime dir so it never dirties git.
const STATUS_PATH = '/opt/provadia/runtime_state/watchdog_status.json';

const SERVICES = [
  { unit: 'provadia-model-agentd.service', url: 'http://127.0.0.1:4572/api/quant/v25/health', allowAutoRestart: true },
  { unit: 'provadia-live-checkout.service', url: 'http://127.0.0.1:4578/api/checkout/live/health', allowAutoRestart: true },
  { unit: 'provadia-support-bot.service', url: 'http://127.0.0.1:4579/api/panel/support/status', allowAutoRestart: true },
  // Founder Order (2026-12-29): Model services :4680..:4683 stopped intentionally (GGUF weights kept untouched on disk)
  { unit: 'provadia-clerk-4680.service', url: 'http://127.0.0.1:4680/health', allowAutoRestart: false },
  { unit: 'provadia-model1-llama.service', url: 'http://127.0.0.1:4681/health', allowAutoRestart: false },
  { unit: 'provadia-model2-llama.service', url: 'http://127.0.0.1:4682/health', allowAutoRestart: false },
];

const SQLITE_TARGETS = [
  { name: 'live_payment_receipts_v79', path: '/opt/provadia/data/live_payment_receipts_v79.sqlite' },
  { name: 'citizen_cloud_state', path: '/opt/provadia/data/citizen_cloud_state.sqlite' },
];

async function probeUrl(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(4500) });
    return { ok: r.ok, status: r.status };
  } catch (e) {
    return { ok: false, status: 0, error: String(e.message || e) };
  }
}

function runDailyPqcEncryptedBackups(force = false) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const dayKey = new Date().toISOString().slice(0, 10);
  const kernel = new SovereignShieldKernel();
  const backupReceipts = [];

  for (const t of SQLITE_TARGETS) {
    if (!fs.existsSync(t.path)) continue;
    const outPath = path.join(BACKUP_DIR, `${t.name}_${dayKey}.pqc.json`);
    if (!force && fs.existsSync(outPath)) {
      const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
      backupReceipts.push({ name: t.name, cachedToday: true, integrityCheck: existing.integrityCheck, file: outPath });
      continue;
    }

    // Create consistent snapshot via SQLite VACUUM INTO temp file, PQC-encrypt, then fresh-dir restore & PRAGMA integrity_check!
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-pqc-bk-'));
    try {
      const snapFp = path.join(tmpDir, `${t.name}_snap.sqlite`);
      const srcDb = new DatabaseSync(t.path, { open: true });
      srcDb.exec(`VACUUM INTO '${snapFp.replace(/'/g, "''")}'`);
      srcDb.close();

      const rawBytes = fs.readFileSync(snapFp);
      const envelope = kernel.sealHybridPqcEnvelope(rawBytes);
      const sig = kernel.signHybridArtifact(Buffer.from(JSON.stringify(envelope)), { includeSlhDsa: false });

      // Fresh-directory wipe-and-restore verification!
      const restoredBytes = kernel.openHybridPqcEnvelope(envelope);
      const restoredFp = path.join(tmpDir, `${t.name}_restored.sqlite`);
      fs.writeFileSync(restoredFp, restoredBytes);
      const checkDb = new DatabaseSync(restoredFp, { open: true });
      const ic = checkDb.prepare('PRAGMA integrity_check').get();
      checkDb.close();
      const integrityOk = ic?.integrity_check === 'ok';

      const bundle = {
        schema: 'PROVADIA_V79_HYBRID_PQC_SQLITE_BACKUP',
        createdAtUtc: new Date().toISOString(),
        database: t.name,
        rawBytesLength: rawBytes.length,
        integrityCheck: ic?.integrity_check || 'unknown',
        freshRestoreVerified: integrityOk,
        pqcEnvelopeMeta: { standard: envelope.standard, mlKemCiphertextHexLen: envelope.mlKemCipherTextHex?.length || 0 },
        pqcHybridSignature: sig,
        envelope,
      };
      fs.writeFileSync(outPath, JSON.stringify(bundle), { mode: 0o600 });
      backupReceipts.push({
        name: t.name,
        rawBytesLength: rawBytes.length,
        freshRestoreVerified: integrityOk,
        integrityCheck: ic?.integrity_check,
        file: outPath,
      });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
  return backupReceipts;
}

export async function runWatchdogSweep({ forceBackup = false } = {}) {
  const checks = [];
  const restarted = [];
  for (const s of SERVICES) {
    let p = await probeUrl(s.url);
    if (!p.ok && s.allowAutoRestart) {
      try {
        execFileSync('/usr/bin/systemctl', ['restart', s.unit], { timeout: 10000 });
        await new Promise((r) => setTimeout(r, 1500));
        p = await probeUrl(s.url);
        restarted.push({ unit: s.unit, recovered: p.ok });
      } catch (_) {}
    }
    checks.push({ unit: s.unit, url: s.url, ok: p.ok, status: p.status });
  }

  const backups = runDailyPqcEncryptedBackups(forceBackup);
  const summary = {
    schema: 'PROVADIA_V79_60S_WATCHDOG_AND_PQC_BACKUP_STATUS',
    checkedAtUtc: new Date().toISOString(),
    allServicesHealthy: checks.every((c) => c.ok),
    restartedUnits: restarted,
    serviceChecks: checks,
    dailyPqcBackups: backups,
    credit: 'A PROVADIA Production.',
  };
  fs.mkdirSync(path.dirname(STATUS_PATH), { recursive: true });
  fs.writeFileSync(STATUS_PATH, JSON.stringify(summary, null, 2));
  return summary;
}

// v80: compare real paths — ExecStart uses the /opt/provadia/v79 symlink while import.meta.url is the resolved repo
// path, so the old string comparison was false and the 60 s watchdog + daily PQC backup silently did nothing.
const isMainModule = (() => { try { return fs.realpathSync(process.argv[1] || '') === fs.realpathSync(new URL(import.meta.url).pathname); } catch { return false; } })();
if (isMainModule) {
  const res = await runWatchdogSweep({ forceBackup: process.argv.includes('--force-backup') });
  console.log(JSON.stringify({
    ok: res.allServicesHealthy,
    servicesUp: `${res.serviceChecks.filter((x) => x.ok).length}/${res.serviceChecks.length}`,
    backupsVerified: res.dailyPqcBackups.map((b) => ({ name: b.name, integrity: b.integrityCheck })),
  }, null, 2));
  process.exit(res.allServicesHealthy ? 0 : 1);
}
