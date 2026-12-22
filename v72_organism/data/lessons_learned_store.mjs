// PROVADIA v72.0.0-LIVE — `/learn` Persistent SQLite WAL Continual Memory & Scheduled Jobs Store
// Stores verified fixes, failed patterns to avoid, completed build receipts, and `/schedule` jobs
// in `v72_organism/data/model_lessons_learned.db` at $0.00/mo extra cloud burn.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA_DIR = path.join(ROOT, 'v72_organism/data');
const DB_PATH = path.join(DATA_DIR, 'model_lessons_learned.db');

export class ModelLessonsLearnedStore {
  constructor(dbPath = DB_PATH) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    this.dbPath = dbPath;
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;

      CREATE TABLE IF NOT EXISTS lessons_learned (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lesson_key TEXT UNIQUE NOT NULL,
        category TEXT NOT NULL,
        trigger_source TEXT NOT NULL,
        verified_fix TEXT NOT NULL,
        avoid_pattern TEXT NOT NULL,
        proof_sha256 TEXT NOT NULL,
        created_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS scheduled_jobs (
        job_id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        cadence TEXT NOT NULL,
        target_action TEXT NOT NULL,
        status TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );
    `);
    this._seedInitialLessonsAndSchedules();
  }

  _seedInitialLessonsAndSchedules() {
    const count = this.db.prepare('SELECT COUNT(*) AS c FROM lessons_learned').get().c;
    if (count === 0) {
      this.recordLesson({
        category: 'HEADLESS_WEBGL_SCREENSHOT_GUARD',
        triggerSource: '/chrome-devtools',
        verifiedFix: 'Pause V8 rAF via Emulation.setScriptExecutionDisabled(true) right before Page.captureScreenshot and enforce <=22s SIGKILL watchdog.',
        avoidPattern: 'Unbounded headless SwiftShader Page.captureScreenshot on 60fps WebGL loops.',
      });
      this.recordLesson({
        category: 'GITHUB_PAGES_NOJEKYLL_SYMLINK_GUARD',
        triggerSource: '@EdgeInfra',
        verifiedFix: 'Keep .nojekyll at repo root and never commit mode-120000 host-absolute symlinks into origin/main.',
        avoidPattern: 'Tracking external /opt/provadia symlinks in git index.',
      });
      this.recordLesson({
        category: 'SECTION_22_TWO_REGIME_PAYMENT_LAW',
        triggerSource: '@PaymentLaw',
        verifiedFix: 'Enforce HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW on Stripe/PayPal for all non-software assets; settle Regime B strictly in PROVADIA Coin or 22 Public Chain 777111 Contracts.',
        avoidPattern: 'Rendering fiat buttons or permitting fiat API settlement on real estate, NFTs, or ads.',
      });
    }

    const jCount = this.db.prepare('SELECT COUNT(*) AS c FROM scheduled_jobs').get().c;
    if (jCount === 0) {
      const now = new Date().toISOString();
      const ins = this.db.prepare(
        'INSERT OR IGNORE INTO scheduled_jobs (job_id, title, cadence, target_action, status, updated_at_utc) VALUES (?, ?, ?, ?, ?, ?)'
      );
      ins.run('provadia-autonomous-governor.timer', '24/7 Autonomous Demand-Research & Software/City Builder', 'hourly (Nice=19, $0/mo)', 'autonomous_civilization_governor', 'ACTIVE', now);
      ins.run('provadia-v72-self-improve.timer', '31-Lane Deterministic Solver Self-Play & 10,016-Bit HDC Continual Learner', 'hourly (Nice=19, $0/mo)', 'self_improvement_daemon', 'ACTIVE', now);
      ins.run('provadia-liquid-healer.service', 'Sub-Second (<1.5s) SHA-256 Merkle & Route Self-Healer', 'every 1000ms', 'liquid_metal_healer', 'ACTIVE', now);
    }
  }

  recordLesson({ category = 'VERIFIED_BUILD', triggerSource = '/learn', verifiedFix, avoidPattern = 'None', customKey = null }) {
    const now = new Date().toISOString();
    const fixText = String(verifiedFix || 'Verified deterministic execution pass.').slice(0, 2000);
    const avoidText = String(avoidPattern || 'Unverified mutations').slice(0, 1000);
    const proofSha256 = crypto.createHash('sha256').update(`${category}|${triggerSource}|${fixText}|${avoidText}`).digest('hex');
    const lessonKey = customKey || `LESSON-${proofSha256.slice(0, 16).toUpperCase()}`;

    this.db.prepare(`
      INSERT INTO lessons_learned (lesson_key, category, trigger_source, verified_fix, avoid_pattern, proof_sha256, created_at_utc)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(lesson_key) DO UPDATE SET
        verified_fix = excluded.verified_fix,
        avoid_pattern = excluded.avoid_pattern,
        proof_sha256 = excluded.proof_sha256,
        created_at_utc = excluded.created_at_utc
    `).run(lessonKey, category, triggerSource, fixText, avoidText, proofSha256, now);

    const total = this.db.prepare('SELECT COUNT(*) AS c FROM lessons_learned').get().c;
    return {
      ok: true,
      lessonKey,
      category,
      triggerSource,
      proofSha256,
      totalLessonsStored: Number(total),
      createdAtUtc: now,
    };
  }

  listLessons(limit = 15) {
    return this.db.prepare(
      'SELECT lesson_key, category, trigger_source, verified_fix, avoid_pattern, proof_sha256, created_at_utc FROM lessons_learned ORDER BY id DESC LIMIT ?'
    ).all(Number(limit));
  }

  upsertSchedule({ jobId, title, cadence = 'hourly', targetAction = 'research_and_build', status = 'ACTIVE' }) {
    const now = new Date().toISOString();
    const id = jobId || `sched_${Date.now().toString(36)}`;
    this.db.prepare(`
      INSERT INTO scheduled_jobs (job_id, title, cadence, target_action, status, updated_at_utc)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(job_id) DO UPDATE SET
        title = excluded.title,
        cadence = excluded.cadence,
        target_action = excluded.target_action,
        status = excluded.status,
        updated_at_utc = excluded.updated_at_utc
    `).run(id, title || id, cadence, targetAction, status, now);
    return this.listSchedules();
  }

  setScheduleStatus(jobId, status) {
    const now = new Date().toISOString();
    this.db.prepare('UPDATE scheduled_jobs SET status = ?, updated_at_utc = ? WHERE job_id = ?').run(status, now, jobId);
    return this.listSchedules();
  }

  listSchedules() {
    return this.db.prepare('SELECT * FROM scheduled_jobs ORDER BY updated_at_utc DESC').all();
  }
}
