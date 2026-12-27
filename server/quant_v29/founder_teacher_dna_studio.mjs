// PROVADIA Sovereign Glass v3.1.0–v3.4.1 — Founder Teacher-to-AI Chart Drawing & Grading Studio
// File: /root/provadia-forge/server/quant_v29/founder_teacher_dna_studio.mjs
//
// Authenticated behind G43 Boss Session (HTTP 403 for unauthenticated spectators & non-Boss users;
// Spectator Glass views read-only verified Teacher AOI zones & signal levels).
// Persists every Founder AOI box, Red/Blue 4H Signal Circle (Entry/Stop/Target), Structure Shift label,
// and TEACHER APPROVE / TEACHER OVERRIDE + NOTE directly into SQLite `founder_teacher_dna_gold_standard`
// + exports `/opt/provadia/quant_v29_backtester/founder_taught_aeternum_rlvr.jsonl` trajectories,
// immediately injecting Founder's taught rules as top-priority override context into :4681, :4682, and :4683!
// PAPER_REAL_CHAIN, signAllowed: false ($0.00 real money risked). A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { sanitizeExternalTextRule4 } from './news_truth_verifier.mjs';

export const CREDIT_TEACHER_STUDIO = 'A PROVADIA Production.';
export const DEFAULT_TEACHER_RLVR_JSONL_PATH =
  '/opt/provadia/quant_v29_backtester/founder_taught_aeternum_rlvr.jsonl';

const VALID_LESSON_TYPES = Object.freeze([
  'AOI_ZONE_DRAWING',
  'BLUE_LONG_4H_SIGNAL_CIRCLE',
  'RED_SHORT_4H_SIGNAL_CIRCLE',
  'HAIR_CLOSE_STRUCTURE_SHIFT_TAG',
  'TEACHER_APPROVE_3BRAIN_CALL',
  'TEACHER_OVERRIDE_WITH_NOTE',
]);

export function createFounderTeacherDnaStudio({
  db,
  rlvrJsonlPath = DEFAULT_TEACHER_RLVR_JSONL_PATH,
  onTeacherLessonRecorded = null,
} = {}) {
  if (db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS founder_teacher_dna_gold_standard (
        lesson_id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT NOT NULL,
        timeframe TEXT NOT NULL,
        lesson_type TEXT NOT NULL,
        direction_override TEXT NOT NULL,
        aoi_low_band REAL,
        aoi_high_band REAL,
        entry_price REAL,
        stop_price REAL,
        target_price REAL,
        rr_ratio REAL,
        structure_tag TEXT,
        teacher_note TEXT NOT NULL,
        priority_rank INTEGER NOT NULL DEFAULT 100,
        receipt_sha256 TEXT NOT NULL,
        created_at_utc TEXT NOT NULL
      );
    `);

    const cnt = Number(
      db.prepare('SELECT COUNT(*) AS c FROM founder_teacher_dna_gold_standard').get()?.c || 0
    );
    if (cnt === 0) {
      // Populate 2 initial constitutional doctrine gold-standard anchor rules so RLVR export & prompt injection are live immediately
      const ts = new Date().toISOString();
      const anchors = [
        {
          symbol: 'EURUSD',
          timeframe: '4H',
          lessonType: 'AOI_ZONE_DRAWING',
          direction: 'WAIT_FOR_LTF_TRIGGER',
          low: 1.0645,
          high: 1.0685,
          entry: 1.067,
          stop: 1.0625,
          target: 1.0785,
          rr: 2.56,
          struct: 'HH_HL_PROTECTED_ORIGIN',
          note: 'Weekly+Daily >=3-touch Demand AOI only valid when 15m/30m/1H closes Structure Shift + Engulfing as ONE event.',
        },
        {
          symbol: 'BTCUSD',
          timeframe: '4H',
          lessonType: 'TEACHER_APPROVE_3BRAIN_CALL',
          direction: 'WAIT_ON_LOW_RR',
          low: 48600,
          high: 49400,
          entry: 49200,
          stop: 48150,
          target: 51950,
          rr: 2.62,
          struct: 'CHICAGO_4H_HAIR_CLOSE',
          note: 'Never fire on 4H candle alone or when structural R:R < 2.0:1 after spread; wait for pullback to lower band of W/D AOI.',
        },
      ];
      const ins = db.prepare(`
        INSERT INTO founder_teacher_dna_gold_standard (
          symbol, timeframe, lesson_type, direction_override, aoi_low_band, aoi_high_band,
          entry_price, stop_price, target_price, rr_ratio, structure_tag, teacher_note,
          priority_rank, receipt_sha256, created_at_utc
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 100, ?, ?)
      `);
      for (const a of anchors) {
        const sha = crypto.createHash('sha256').update(JSON.stringify(a), 'utf8').digest('hex');
        ins.run(
          a.symbol,
          a.timeframe,
          a.lessonType,
          a.direction,
          a.low,
          a.high,
          a.entry,
          a.stop,
          a.target,
          a.rr,
          a.struct,
          a.note,
          sha,
          ts
        );
      }
      exportRlvrTrajectoriesFile();
    }
  }

  function exportRlvrTrajectoriesFile() {
    if (!db) return { exportedRows: 0, rlvrJsonlPath };
    try {
      fs.mkdirSync(path.dirname(rlvrJsonlPath), { recursive: true });
      const rows = db
        .prepare('SELECT * FROM founder_teacher_dna_gold_standard ORDER BY lesson_id ASC')
        .all();
      const lines = rows.map((r) =>
        JSON.stringify({
          schema: 'PROVADIA_FOUNDER_TAUGHT_AETERNUM_RLVR_V34',
          lessonId: r.lesson_id,
          symbol: r.symbol,
          timeframe: r.timeframe,
          lessonType: r.lesson_type,
          prompt: `Evaluate ${r.symbol} (${r.timeframe}) applying highest-priority Teacher Gold-Standard rule (${r.lesson_type}, structure=${r.structure_tag || 'HAIR_CLOSE'}).`,
          groundTruthJson: JSON.stringify({
            directionOverride: r.direction_override,
            aoiBand: [r.aoi_low_band, r.aoi_high_band],
            bracket: { entry: r.entry_price, stop: r.stop_price, target: r.target_price, rrRatio: r.rr_ratio },
            teacherRule: r.teacher_note,
          }),
          receiptSha256: r.receipt_sha256,
          createdAtUtc: r.created_at_utc,
        })
      );
      fs.writeFileSync(rlvrJsonlPath, lines.join('\n') + (lines.length ? '\n' : ''), 'utf8');
      return { exportedRows: lines.length, rlvrJsonlPath };
    } catch {
      return { exportedRows: 0, rlvrJsonlPath };
    }
  }

  function recordBossTeacherLesson(rawBody = {}) {
    if (!db) return { ok: false, httpStatus: 500, error: 'DB_UNAVAILABLE' };
    const symbol = String(rawBody.symbol || 'BTCUSD')
      .replace(/[^A-Z0-9]/gi, '')
      .toUpperCase()
      .slice(0, 14);
    const timeframe = ['W', 'D', '4H', '3H', '2H', '1H', '30m', '15m', '5m'].includes(rawBody.timeframe)
      ? rawBody.timeframe
      : '4H';
    const lessonType = VALID_LESSON_TYPES.includes(rawBody.lessonType)
      ? rawBody.lessonType
      : 'TEACHER_OVERRIDE_WITH_NOTE';
    const directionOverride = String(rawBody.directionOverride || 'LONG')
      .replace(/[^A-Z0-9_]/gi, '')
      .toUpperCase()
      .slice(0, 28);

    const aoiLow = rawBody.aoiLowBand != null ? Number(rawBody.aoiLowBand) : null;
    const aoiHigh = rawBody.aoiHighBand != null ? Number(rawBody.aoiHighBand) : null;
    const entryP = rawBody.entryPrice != null ? Number(rawBody.entryPrice) : null;
    const stopP = rawBody.stopPrice != null ? Number(rawBody.stopPrice) : null;
    const targetP = rawBody.targetPrice != null ? Number(rawBody.targetPrice) : null;

    let rrRatio = rawBody.rrRatio != null ? Number(rawBody.rrRatio) : null;
    if (rrRatio == null && entryP != null && stopP != null && targetP != null) {
      const risk = Math.max(1e-9, Math.abs(entryP - stopP));
      rrRatio = Number((Math.abs(targetP - entryP) / risk).toFixed(2));
    }

    const structureTag = sanitizeExternalTextRule4(String(rawBody.structureTag || 'HAIR_CLOSE_SHIFT'), 48).cleanText;
    const teacherNote =
      sanitizeExternalTextRule4(
        String(rawBody.teacherNote || 'Teacher chart rule saved to 3-Brain Gold Standard.'),
        280
      ).cleanText || 'Teacher chart rule saved to 3-Brain Gold Standard.';

    const ts = new Date().toISOString();
    const sha = crypto
      .createHash('sha256')
      .update(JSON.stringify({ symbol, timeframe, lessonType, directionOverride, entryP, stopP, targetP, teacherNote, ts }), 'utf8')
      .digest('hex');

    const info = db
      .prepare(
        `INSERT INTO founder_teacher_dna_gold_standard (
          symbol, timeframe, lesson_type, direction_override, aoi_low_band, aoi_high_band,
          entry_price, stop_price, target_price, rr_ratio, structure_tag, teacher_note,
          priority_rank, receipt_sha256, created_at_utc
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 100, ?, ?)`
      )
      .run(
        symbol,
        timeframe,
        lessonType,
        directionOverride,
        Number.isFinite(aoiLow) ? aoiLow : null,
        Number.isFinite(aoiHigh) ? aoiHigh : null,
        Number.isFinite(entryP) ? entryP : null,
        Number.isFinite(stopP) ? stopP : null,
        Number.isFinite(targetP) ? targetP : null,
        Number.isFinite(rrRatio) ? rrRatio : null,
        structureTag,
        teacherNote,
        sha,
        ts
      );

    const exported = exportRlvrTrajectoriesFile();
    const lesson = {
      lessonId: Number(info.lastInsertRowid),
      symbol,
      timeframe,
      lessonType,
      directionOverride,
      aoiLowBand: aoiLow,
      aoiHighBand: aoiHigh,
      entryPrice: entryP,
      stopPrice: stopP,
      targetPrice: targetP,
      rrRatio,
      structureTag,
      teacherNote,
      receiptSha256: sha,
      createdAtUtc: ts,
    };

    if (typeof onTeacherLessonRecorded === 'function') {
      try {
        onTeacherLessonRecorded(lesson, exported);
      } catch {}
    }

    return {
      ok: true,
      lesson,
      rlvrExport: exported,
      injectedInto3BrainsImmediately: true,
      credit: CREDIT_TEACHER_STUDIO,
    };
  }

  function getTeacherLessonsForSymbol(symbol = null, limit = 16) {
    if (!db) return [];
    const rows = symbol
      ? db
          .prepare(
            `SELECT * FROM founder_teacher_dna_gold_standard
             WHERE symbol = ? OR symbol = 'GLOBAL'
             ORDER BY lesson_id DESC LIMIT ?`
          )
          .all(String(symbol).toUpperCase(), limit)
      : db.prepare('SELECT * FROM founder_teacher_dna_gold_standard ORDER BY lesson_id DESC LIMIT ?').all(limit);
    return rows.map((r) => ({
      lessonId: r.lesson_id,
      symbol: r.symbol,
      timeframe: r.timeframe,
      lessonType: r.lesson_type,
      directionOverride: r.direction_override,
      aoiLowBand: r.aoi_low_band,
      aoiHighBand: r.aoi_high_band,
      entryPrice: r.entry_price,
      stopPrice: r.stop_price,
      targetPrice: r.target_price,
      rrRatio: r.rr_ratio,
      structureTag: r.structure_tag,
      teacherNote: r.teacher_note,
      receiptSha256: r.receipt_sha256,
      createdAtUtc: r.created_at_utc,
    }));
  }

  function build3BrainPriorityOverridePromptDigest(symbol) {
    const items = getTeacherLessonsForSymbol(symbol, 3);
    if (!items.length) {
      const globalItems = getTeacherLessonsForSymbol(null, 2);
      if (!globalItems.length) return '[TEACHER_GOLD_STANDARD: enforce >=2:1 R:R and LTF Shift+Engulfing at W/D AOI]';
      return `[TEACHER_GOLD_STANDARD: ${globalItems.map((x) => `${x.symbol} ${x.lessonType}: ${x.teacherNote}`).join(' | ')}]`;
    }
    return `[TEACHER_GOLD_STANDARD_OVERRIDE (${symbol}): ${items
      .map((x) => `${x.lessonType} (${x.directionOverride}${x.rrRatio ? ` ${x.rrRatio}:1` : ''}): ${x.teacherNote}`)
      .join(' | ')}]`;
  }

  function getPublicSafeStudioSummary(symbol = null) {
    const lessons = getTeacherLessonsForSymbol(symbol, 12);
    const totalCount = db
      ? Number(db.prepare('SELECT COUNT(*) AS c FROM founder_teacher_dna_gold_standard').get()?.c || 0)
      : 0;
    const rlvrExists = fs.existsSync(rlvrJsonlPath);
    return {
      ok: true,
      authLock: 'G43_BOSS_SESSION_REQUIRED_FOR_WRITE_SPECTATOR_READ_ONLY',
      totalGoldStandardLessons: totalCount,
      rlvrExportPath: rlvrJsonlPath,
      rlvrFilePresentOnDisk: rlvrExists,
      lessonsForActiveView: lessons,
      promptDigestPreview: build3BrainPriorityOverridePromptDigest(symbol || 'BTCUSD'),
      credit: CREDIT_TEACHER_STUDIO,
    };
  }

  return {
    recordBossTeacherLesson,
    getTeacherLessonsForSymbol,
    build3BrainPriorityOverridePromptDigest,
    getPublicSafeStudioSummary,
    exportRlvrTrajectoriesFile,
  };
}

export default createFounderTeacherDnaStudio;
