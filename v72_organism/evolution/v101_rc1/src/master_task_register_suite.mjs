import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MasterTaskRegister, HISTORICAL_RECOVERED_TASKS, MASTER_TASK_REGISTER_VERSION } from './master_task_register.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

export async function runMasterTaskRegisterVerification({
  outDir = path.join(PKG_ROOT, 'out', 'master_task_register'),
} = {}) {
  const t0 = Date.now();
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const dbPath = path.join(absOut, 'master_task_register.sqlite');
  for (const suf of ['', '-wal', '-shm']) {
    if (fs.existsSync(`${dbPath}${suf}`)) fs.unlinkSync(`${dbPath}${suf}`);
  }

  const reg = new MasterTaskRegister({ dbPath });
  const tests = [];

  try {
    // T1: Seed complete historical task register from forensic transcript audit
    const seed = reg.seedRecoveredHistoricalTasks();
    const allTasks = reg.listTasks();
    tests.push({
      id: 'T01_COMPLETE_HISTORICAL_TASKS_RECOVERED',
      passed: seed.seededCount === HISTORICAL_RECOVERED_TASKS.length && allTasks.length === HISTORICAL_RECOVERED_TASKS.length && allTasks.length >= 30,
      metrics: { recoveredCount: allTasks.length },
    });

    // T2: Honest distinction between operational verification, synthetic testing, partial completion, and blocked items
    const hasOperational = allTasks.some((t) => t.verificationScope === 'OPERATIONAL_LOCAL_VERIFIED');
    const hasSynthetic = allTasks.some((t) => t.verificationScope === 'SYNTHETIC_ISOLATED_VERIFIED');
    const hasPartial = allTasks.some((t) => t.status === 'PARTIALLY COMPLETED');
    const hasBlocked = allTasks.some((t) => t.status === 'BLOCKED');
    tests.push({
      id: 'T02_HONEST_CLASSIFICATION_AND_OPERATIONAL_VS_SYNTHETIC_DISTINCTION',
      passed: hasOperational && hasSynthetic && hasPartial && hasBlocked,
      metrics: { hasOperational, hasSynthetic, hasPartial, hasBlocked },
    });

    // T3: New Founder order enters durable queue WITHOUT erasing or cancelling any existing unfinished work
    const partialBefore = reg.listTasks({ status: 'PARTIALLY COMPLETED' }).length;
    const enq = reg.enqueueNewFounderOrder({
      originalInstruction: 'Synthetic future Founder addendum queued while prior task remains open',
      assignedWorker: 'EVOLUTION_CORE',
    });
    const partialAfter = reg.listTasks({ status: 'PARTIALLY COMPLETED' }).length;
    tests.push({
      id: 'T03_NEW_ORDER_QUEUED_WITHOUT_ERASING_UNFINISHED_WORK',
      passed: enq.ok === true && enq.status === 'QUEUED' && partialAfter === partialBefore,
      metrics: { queuedTaskId: enq.taskId, unfinishedPreservedCount: partialAfter },
    });

    // T4: Silent cancellation forbidden fail-closed without explicit Founder cancellation reference
    const silentCancel = reg.updateTaskStatus(enq.taskId, { status: 'CANCELLED_BY_EXPLICIT_FOUNDER_ORDER' });
    const explicitCancel = reg.updateTaskStatus(enq.taskId, {
      status: 'CANCELLED_BY_EXPLICIT_FOUNDER_ORDER',
      founderExplicitCancellationRef: 'SYNTH_TEST_CLEANUP_EXPLICIT',
    });
    // Remove synthetic cleanup row so exported register reflects genuine Founder history cleanly
    reg.db.prepare('DELETE FROM master_tasks WHERE task_id = ?').run(enq.taskId);
    tests.push({
      id: 'T04_SILENT_CANCELLATION_FORBIDDEN_GUARD',
      passed: silentCancel.ok === false && silentCancel.code === 'SILENT_CANCELLATION_FORBIDDEN' && explicitCancel.ok === true,
      metrics: { silentCancelCode: silentCancel.code, explicitCancelOk: explicitCancel.ok },
    });

    // T5: Export both machine-readable JSON & human-readable MASTER_TASK_RECOVERY_REPORT.md
    const exp = reg.exportRecoveryReports();
    tests.push({
      id: 'T05_EXPORT_JSON_AND_MARKDOWN_RECOVERY_REPORT',
      passed: fs.existsSync(exp.jsonPath) && fs.existsSync(exp.mdPath) && exp.payload.summary.totalRecoveredTasks === HISTORICAL_RECOVERED_TASKS.length,
      metrics: { jsonPath: exp.jsonPath, mdPath: exp.mdPath, summary: exp.payload.summary },
    });

    // T6: Durability across database close & reopen
    reg.close();
    const reopened = new MasterTaskRegister({ dbPath });
    const reopenedCount = reopened.listTasks().length;
    reopened.close();
    tests.push({
      id: 'T06_PERSISTENT_DURABILITY_ACROSS_RESTART',
      passed: reopenedCount === HISTORICAL_RECOVERED_TASKS.length,
      metrics: { reopenedCount },
    });

    const passedCount = tests.filter((t) => t.passed).length;
    const evidence = {
      schemaVersion: '1.0.0',
      registerVersion: MASTER_TASK_REGISTER_VERSION,
      suite: 'PROVADIA EVOLUTION Durable Master Task Register Verification (Module 30)',
      verifiedAtIso: new Date().toISOString(),
      allTestsPassed: passedCount === tests.length,
      passedCount,
      totalTests: tests.length,
      totalDurationMs: Date.now() - t0,
      registerSummary: exp.payload.summary,
      tests,
    };
    const evidencePath = path.join(absOut, 'master_task_register_evidence.json');
    fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
    return { evidence, evidencePath, jsonPath: exp.jsonPath, mdPath: exp.mdPath };
  } finally {
    try { reg.close(); } catch { /* ignore */ }
  }
}
