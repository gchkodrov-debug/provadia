// PROVADIA v72.0.0 — EVOLUTION #11 Research Stage (`v72_organism/evolution/src/stage_research.mjs`)
// Built on Node 22 `node:sqlite` (`DatabaseSync`) with WAL mode + FTS5 BM25 full-text search index
// and cryptographic source URL + SHA-256 provenance ledger ($0.00/mo, zero external vector DBs).
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_RESEARCH_DB_PATH = path.resolve(
  THIS_DIR,
  '../../memory/evolution_stage11_research_fts5.sqlite'
);

function sha256Hex(input) {
  return crypto.createHash('sha256').update(String(input ?? ''), 'utf8').digest('hex');
}

export class EvolutionResearchFts5Store {
  constructor(dbPath = DEFAULT_RESEARCH_DB_PATH) {
    this.dbPath = dbPath === ':memory:' ? ':memory:' : path.resolve(dbPath);
    if (this.dbPath !== ':memory:') {
      if (
        this.dbPath.startsWith('/opt/provadia') ||
        this.dbPath.startsWith('/srv/provadia') ||
        this.dbPath.startsWith('/var/www')
      ) {
        throw new Error(`STAGE_RESEARCH_PROTECTED_PATH_BLOCKED: "${this.dbPath}"`);
      }
      fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    }

    this.db = new DatabaseSync(this.dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA busy_timeout = 5000;

      CREATE TABLE IF NOT EXISTS research_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        doc_id TEXT NOT NULL UNIQUE,
        source_url TEXT NOT NULL,
        source_sha256 TEXT NOT NULL,
        extracted_json_sha256 TEXT NOT NULL,
        schema_sha256 TEXT NOT NULL,
        title TEXT NOT NULL,
        prompt TEXT NOT NULL,
        extracted_json TEXT NOT NULL,
        searchable_text TEXT NOT NULL,
        indexed_at_utc TEXT NOT NULL
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS research_fts USING fts5(
        doc_id UNINDEXED,
        source_url,
        title,
        searchable_text
      );
    `);
  }

  upsertVerifiedExtraction({
    docId = null,
    sourceUrl,
    sourceSha256,
    schemaSha256,
    title = '',
    prompt = '',
    extractedData,
  }) {
    const cleanUrl = String(sourceUrl || 'local://unspecified').trim();
    const cleanSrcSha = String(sourceSha256 || sha256Hex(cleanUrl)).trim();
    const extractedJsonStr = JSON.stringify(extractedData);
    const extractedJsonSha256 = sha256Hex(extractedJsonStr);
    const cleanSchemaSha = String(schemaSha256 || sha256Hex('{}')).trim();
    const resolvedDocId =
      docId || `RES-${sha256Hex(`${cleanUrl}:${cleanSrcSha}:${cleanSchemaSha}`).slice(0, 16).toUpperCase()}`;

    const flatTokens = [];
    const walk = (val) => {
      if (val === null || val === undefined) return;
      if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
        flatTokens.push(String(val));
      } else if (Array.isArray(val)) {
        val.forEach(walk);
      } else if (typeof val === 'object') {
        for (const [k, v] of Object.entries(val)) {
          flatTokens.push(k);
          walk(v);
        }
      }
    };
    walk(extractedData);
    const cleanTitle = String(title || extractedData?.title || cleanUrl).trim();
    const searchableText = `${cleanTitle} ${prompt} ${flatTokens.join(' ')}`.trim();
    const nowUtc = new Date().toISOString();

    const existing = this.db
      .prepare(`SELECT id FROM research_documents WHERE doc_id = ?`)
      .get(resolvedDocId);

    if (existing) {
      this.db
        .prepare(
          `UPDATE research_documents
           SET source_url = ?, source_sha256 = ?, extracted_json_sha256 = ?, schema_sha256 = ?,
               title = ?, prompt = ?, extracted_json = ?, searchable_text = ?, indexed_at_utc = ?
           WHERE doc_id = ?`
        )
        .run(
          cleanUrl,
          cleanSrcSha,
          extractedJsonSha256,
          cleanSchemaSha,
          cleanTitle,
          String(prompt || ''),
          extractedJsonStr,
          searchableText,
          nowUtc,
          resolvedDocId
        );
      this.db.prepare(`DELETE FROM research_fts WHERE doc_id = ?`).run(resolvedDocId);
    } else {
      this.db
        .prepare(
          `INSERT INTO research_documents
           (doc_id, source_url, source_sha256, extracted_json_sha256, schema_sha256, title, prompt, extracted_json, searchable_text, indexed_at_utc)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          resolvedDocId,
          cleanUrl,
          cleanSrcSha,
          extractedJsonSha256,
          cleanSchemaSha,
          cleanTitle,
          String(prompt || ''),
          extractedJsonStr,
          searchableText,
          nowUtc
        );
    }

    this.db
      .prepare(`INSERT INTO research_fts (doc_id, source_url, title, searchable_text) VALUES (?, ?, ?, ?)`)
      .run(resolvedDocId, cleanUrl, cleanTitle, searchableText);

    return {
      ok: true,
      docId: resolvedDocId,
      sourceUrl: cleanUrl,
      sourceSha256: cleanSrcSha,
      extractedJsonSha256,
      schemaSha256: cleanSchemaSha,
      indexedAtUtc: nowUtc,
    };
  }

  searchBm25(rawQuery, limit = 5) {
    const tokens = String(rawQuery || '')
      .replace(/[^A-Za-z0-9_]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) return [];

    const ftsMatchExpr = tokens.map((t) => `"${t}"`).join(' OR ');
    const rows = this.db
      .prepare(
        `SELECT f.doc_id, d.source_url, d.source_sha256, d.extracted_json_sha256,
                d.title, d.extracted_json, d.indexed_at_utc, bm25(research_fts) AS bm25_rank
         FROM research_fts f
         JOIN research_documents d ON d.doc_id = f.doc_id
         WHERE research_fts MATCH ?
         ORDER BY bm25_rank ASC
         LIMIT ?`
      )
      .all(ftsMatchExpr, Math.max(1, Math.min(50, Number(limit) || 5)));

    return rows.map((r) => ({
      docId: r.doc_id,
      sourceUrl: r.source_url,
      sourceSha256: r.source_sha256,
      extractedJsonSha256: r.extracted_json_sha256,
      title: r.title,
      bm25Score: Number((-Number(r.bm25_rank)).toFixed(6)),
      indexedAtUtc: r.indexed_at_utc,
      extractedData: JSON.parse(r.extracted_json),
    }));
  }

  getStats() {
    const count = this.db.prepare(`SELECT COUNT(*) AS c FROM research_documents`).get()?.c ?? 0;
    const jMode = this.db.prepare(`PRAGMA journal_mode`).get()?.journal_mode || 'wal';
    return {
      dbPath: this.dbPath,
      journalMode: jMode,
      totalIndexedDocuments: count,
    };
  }

  close() {
    try {
      this.db.close();
    } catch {}
  }
}
