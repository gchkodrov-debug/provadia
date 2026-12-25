// PROVADIA v72.0.0-LIVE — Section 24.4: Persistent Day-to-Day Visible Island & City Growth Ledger
// Backed by native Node 22 SQLite WAL (`world_evolution_ledger.db`, zero external Postgres bloat).
// Persists every autonomously constructed house, villa, skyscraper floor, magical landmark, bridge,
// Cities 04–10 expansion, and software shrine (#334+) with exact 3D parcel coordinates, builtAtUtc,
// and "NEWLY BUILT BY AUTONOMOUS ENGINE" golden plaque metadata so returning visitors genuinely see
// each island and city grow day over day.
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { sproutVeins } from '../../v68/autoSproutVein.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SEED_TRACKED_DB_PATH = path.join(ROOT, 'v72_organism/ledger/world_evolution_ledger.db');
const DEFAULT_DB_PATH = process.env.PROVADIA_WORLD_LEDGER_DB_PATH || '/opt/provadia/runtime_state/world_evolution_ledger.db';

export const TEN_SOVEREIGN_CITIES_ROADMAP = Object.freeze([
  { cityNumber: 1, code: 'CITY_01_ATLANTIS', name: '01 Atlantis', era: 'PAST_FOUNDING', status: 'LIVE_PRESERVED', theme: 'Monumental Waterfront & Classical Canals' },
  { cityNumber: 2, code: 'CITY_02_AURELIA', name: '02 Aurelia', era: 'PAST_FOUNDING', status: 'LIVE_PRESERVED', theme: '24k-Gold Capital & W13 Social Dome' },
  { cityNumber: 3, code: 'CITY_03_SOLNITSATA', name: '03 Solnitsata', era: 'PAST_FOUNDING', status: 'LIVE_PRESERVED', theme: '5,600 BC Prehistoric Salt-Mint & Varna Gold Citadel' },
  { cityNumber: 4, code: 'CITY_04_CELESTIA', name: '04 Celestia', era: 'FUTURE_AUTONOMOUS_EXPANSION', status: 'SPROUTING_ACTIVE', theme: 'Upper-Atmosphere Solar-Wing Aerostat City' },
  { cityNumber: 5, code: 'CITY_05_ELYSIUM', name: '05 Elysium', era: 'FUTURE_AUTONOMOUS_EXPANSION', status: 'SPROUTING_ACTIVE', theme: 'Botanical Waterfall & Harmonic Terrace Metropolis' },
  { cityNumber: 6, code: 'CITY_06_TITANIA', name: '06 Titania', era: 'FUTURE_AUTONOMOUS_EXPANSION', status: 'SPROUTING_ACTIVE', theme: '6-DOF Robotics, Heavy Manufacturing & Orbital Shipyard City' },
  { cityNumber: 7, code: 'CITY_07_CRYSTALLIS', name: '07 Crystallis', era: 'FUTURE_AUTONOMOUS_EXPANSION', status: 'SPROUTING_ACTIVE', theme: 'Sub-2nm Photonic, Quantum & Diamond-Optics Spire City' },
  { cityNumber: 8, code: 'CITY_08_ABYSSIA', name: '08 Abyssia', era: 'FUTURE_AUTONOMOUS_EXPANSION', status: 'SPROUTING_ACTIVE', theme: 'Bioluminescent Deep-Ocean Glass-Dome Metropolis' },
  { cityNumber: 9, code: 'CITY_09_COSMOS', name: '09 Cosmos', era: 'FUTURE_AUTONOMOUS_EXPANSION', status: 'SPROUTING_ACTIVE', theme: 'Cislunar & Interplanetary Starport Ring City' },
  { cityNumber: 10, code: 'CITY_10_SOVEREIGN_CAPITAL', name: '10 The Sovereign Capital', era: 'FUTURE_AUTONOMOUS_EXPANSION', status: 'SPROUTING_ACTIVE', theme: 'Monumental Apex Golden Parliament & 22-Contract Treasury Megacity' },
]);

export class WorldEvolutionLedger {
  constructor(dbPath = DEFAULT_DB_PATH) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    if (dbPath !== SEED_TRACKED_DB_PATH && !fs.existsSync(dbPath) && fs.existsSync(SEED_TRACKED_DB_PATH)) {
      try { fs.copyFileSync(SEED_TRACKED_DB_PATH, dbPath); } catch {}
    }
    this.dbPath = dbPath;
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS world_structures (
        parcel_id TEXT PRIMARY KEY,
        city_code TEXT NOT NULL,
        world_code TEXT NOT NULL,
        dimension TEXT NOT NULL,
        structure_kind TEXT NOT NULL,
        title TEXT NOT NULL,
        pos_x REAL NOT NULL,
        pos_y REAL NOT NULL,
        pos_z REAL NOT NULL,
        golden_index INTEGER NOT NULL,
        built_by_models TEXT NOT NULL,
        built_by_softwares TEXT NOT NULL,
        plaque_label TEXT NOT NULL,
        meta_gate_score REAL NOT NULL,
        wa26_price_prv TEXT NOT NULL,
        built_at_utc TEXT NOT NULL,
        sha256_seal TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS autonomous_software_births (
        sku_id TEXT PRIMARY KEY,
        software_number INTEGER NOT NULL,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        price_usd_cents TEXT NOT NULL,
        coin_price_usd_cents TEXT NOT NULL,
        globe_gear_slot INTEGER NOT NULL,
        meta_gate_score REAL NOT NULL,
        built_at_utc TEXT NOT NULL,
        sha256_seal TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS autonomous_sandbox_jobs (
        job_id TEXT PRIMARY KEY,
        caller_model TEXT NOT NULL,
        tool_name TEXT NOT NULL,
        input_json TEXT NOT NULL,
        input_sha256 TEXT NOT NULL,
        stdout_sha256 TEXT NOT NULL,
        stderr_sha256 TEXT NOT NULL,
        exit_code INTEGER NOT NULL,
        passed INTEGER NOT NULL,
        elapsed_ms REAL NOT NULL,
        paperclip_ticket_id TEXT,
        result_summary TEXT NOT NULL,
        executed_at_utc TEXT NOT NULL,
        sha256_seal TEXT NOT NULL
      );
    `);
    this._seedInitialAutonomousLandmarksIfEmpty();
  }

  _seedInitialAutonomousLandmarksIfEmpty() {
    const row = this.db.prepare('SELECT COUNT(*) AS cnt FROM world_structures').get();
    if (Number(row?.cnt || 0) > 0) return;

    const initialStructures = [
      {
        parcelId: 'PARCEL-DIM4-LVL180-CROWN-01',
        cityCode: 'CITY_02_AURELIA',
        worldCode: 'W-DIM4-01',
        dimension: 'DIM_IV_AETERNA_VERTICALIS',
        structureKind: 'SKYSCRAPER_PENTHOUSE_AND_EVTOL_PAD',
        title: 'Aeterna Verticalis Level-180 Horological Sky-Penthouse & Balcony eVTOL Pad',
        goldenIndex: 174,
        builtBySoftwares: '#228 Supertall + #222 eVTOL + #333 EVOLUTION',
        wa26PricePrv: '1992.00',
      },
      {
        parcelId: 'PARCEL-CITY04-CELESTIA-AEROSTAT-01',
        cityCode: 'CITY_04_CELESTIA',
        worldCode: 'W-DIM4-01',
        dimension: 'DIM_IV_AETERNA_VERTICALIS',
        structureKind: 'SOLAR_WING_AEROSTAT_VILLA',
        title: 'City 04 Celestia — First Golden Solar-Wing Aerostat Sanctuary Villa',
        goldenIndex: 175,
        builtBySoftwares: '#222-#225 Aerospace + #333 EVOLUTION',
        wa26PricePrv: '420.00',
      },
      {
        parcelId: 'PARCEL-CITY05-ELYSIUM-WATERFALL-SHRINE-01',
        cityCode: 'CITY_05_ELYSIUM',
        worldCode: 'W18',
        dimension: 'DIM_II_CANONICAL_29',
        structureKind: 'WATERFALL_HARMONIC_VILLA',
        title: 'City 05 Elysium — Cascading Waterfall & 8D Spatial-Audio Conservatory Villa',
        goldenIndex: 176,
        builtBySoftwares: '#230 Civil + #328-#332 8D Spatial Audio + #333 EVOLUTION',
        wa26PricePrv: '312.00',
      },
      {
        parcelId: 'PARCEL-CITY07-CRYSTALLIS-PHOTONIC-SPIRE-01',
        cityCode: 'CITY_07_CRYSTALLIS',
        worldCode: 'ISLAND-00',
        dimension: 'DIM_I_DNA_KEEL',
        structureKind: 'PHOTONIC_SOFTWARE_SHRINE',
        title: 'City 07 Crystallis — Sub-2nm Photonic & Quantum Lattice Observatory',
        goldenIndex: 177,
        builtBySoftwares: '#251-#255 Quantum + #277-#283 Semi EUV EDA + #333 EVOLUTION',
        wa26PricePrv: '319.20',
      },
    ];

    for (const s of initialStructures) {
      this.recordAutonomousStructure(s);
    }
  }

  recordAutonomousStructure({
    parcelId,
    cityCode = 'CITY_04_CELESTIA',
    worldCode = 'W-DIM4-01',
    dimension = 'DIM_IV_AETERNA_VERTICALIS',
    structureKind = 'AUTONOMOUS_VILLA',
    title,
    goldenIndex = 178,
    builtByModels = 'Model #1 (Qwen3-30B-A3B) + Model #2 (Paperclip Slot #2)',
    builtBySoftwares = '#322 AST Foundry + #333 EVOLUTION + #226-#230',
    metaGateScore = 98.5,
    wa26PricePrv = '152.00',
  }) {
    const sprouted = sproutVeins(parcelId, goldenIndex);
    const nowUtc = new Date().toISOString();
    const plaqueLabel = `NEWLY BUILT BY AUTONOMOUS ENGINE · ${nowUtc.slice(0, 10)} · ${cityCode}`;
    const seal = crypto
      .createHash('sha256')
      .update(`${parcelId}|${cityCode}|${worldCode}|${sprouted.position.x},${sprouted.position.y},${sprouted.position.z}|${nowUtc}`)
      .digest('hex');

    this.db
      .prepare(`
        INSERT OR REPLACE INTO world_structures (
          parcel_id, city_code, world_code, dimension, structure_kind, title,
          pos_x, pos_y, pos_z, golden_index, built_by_models, built_by_softwares,
          plaque_label, meta_gate_score, wa26_price_prv, built_at_utc, sha256_seal
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        parcelId,
        cityCode,
        worldCode,
        dimension,
        structureKind,
        title,
        sprouted.position.x,
        sprouted.position.y,
        sprouted.position.z,
        goldenIndex,
        builtByModels,
        builtBySoftwares,
        plaqueLabel,
        metaGateScore,
        String(wa26PricePrv),
        nowUtc,
        seal
      );

    return { parcelId, position: sprouted.position, plaqueLabel, builtAtUtc: nowUtc, sha256Seal: seal };
  }

  listStructures({ sinceUtc = '', cityCode = '', limit = 100 } = {}) {
    let sql = 'SELECT * FROM world_structures WHERE 1=1';
    const params = [];
    if (sinceUtc) {
      sql += ' AND built_at_utc > ?';
      params.push(sinceUtc);
    }
    if (cityCode) {
      sql += ' AND city_code = ?';
      params.push(cityCode);
    }
    sql += ' ORDER BY golden_index DESC LIMIT ?';
    params.push(Math.min(500, Math.max(1, Number(limit) || 100)));
    return this.db.prepare(sql).all(...params);
  }

  recordAutonomousSoftwareBirth({
    skuId,
    softwareNumber,
    title,
    category = 'AUTONOMOUS_FOUNDATION',
    priceUsdCents = '149900',
    coinPriceUsdCents = '134910',
    globeGearSlot,
    metaGateScore = 98.0,
  }) {
    const nowUtc = new Date().toISOString();
    const seal = crypto.createHash('sha256').update(`${skuId}|${softwareNumber}|${priceUsdCents}|${nowUtc}`).digest('hex');
    this.db
      .prepare(`
        INSERT OR REPLACE INTO autonomous_software_births (
          sku_id, software_number, title, category, price_usd_cents, coin_price_usd_cents,
          globe_gear_slot, meta_gate_score, built_at_utc, sha256_seal
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        skuId,
        Number(softwareNumber),
        title,
        category,
        String(priceUsdCents),
        String(coinPriceUsdCents),
        Number(globeGearSlot || softwareNumber),
        Number(metaGateScore),
        nowUtc,
        seal
      );
    return { skuId, softwareNumber, globeGearSlot, builtAtUtc: nowUtc, sha256Seal: seal };
  }

  listSoftwareBirths(limit = 50) {
    return this.db
      .prepare('SELECT * FROM autonomous_software_births ORDER BY software_number DESC LIMIT ?')
      .all(Math.min(200, Math.max(1, Number(limit) || 50)));
  }

  recordAutonomousSandboxJob({
    jobId,
    callerModel = 'model3-4683-deepseek-r1',
    toolName,
    input = {},
    stdout = '',
    stderr = '',
    stdoutSha256 = null,
    stderrSha256 = null,
    exitCode = 0,
    passed = true,
    elapsedMs = 0,
    paperclipTicketId = null,
    resultSummary = '',
  }) {
    const nowUtc = new Date().toISOString();
    const id = String(jobId || `SBX-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`);
    const inputJson = typeof input === 'string' ? input : JSON.stringify(input ?? {});
    const inSha = crypto.createHash('sha256').update(inputJson).digest('hex');
    const outSha = stdoutSha256 || crypto.createHash('sha256').update(String(stdout ?? '')).digest('hex');
    const errSha = stderrSha256 || crypto.createHash('sha256').update(String(stderr ?? '')).digest('hex');
    const seal = crypto
      .createHash('sha256')
      .update(`${id}|${callerModel}|${toolName}|${inSha}|${outSha}|${errSha}|${exitCode}|${passed ? 1 : 0}|${nowUtc}`)
      .digest('hex');

    this.db.prepare(`
      INSERT OR REPLACE INTO autonomous_sandbox_jobs (
        job_id, caller_model, tool_name, input_json, input_sha256,
        stdout_sha256, stderr_sha256, exit_code, passed, elapsed_ms,
        paperclip_ticket_id, result_summary, executed_at_utc, sha256_seal
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      String(callerModel),
      String(toolName),
      inputJson.slice(0, 8192),
      inSha,
      outSha,
      errSha,
      Number(exitCode ?? 0),
      passed ? 1 : 0,
      Number(elapsedMs || 0),
      paperclipTicketId ? String(paperclipTicketId) : null,
      String(resultSummary || '').slice(0, 1024),
      nowUtc,
      seal
    );

    return {
      jobId: id,
      callerModel,
      toolName,
      inputSha256: inSha,
      stdoutSha256: outSha,
      stderrSha256: errSha,
      exitCode: Number(exitCode ?? 0),
      passed: Boolean(passed),
      elapsedMs: Number(elapsedMs || 0),
      paperclipTicketId: paperclipTicketId || null,
      executedAtUtc: nowUtc,
      sha256Seal: seal,
    };
  }

  listAutonomousSandboxJobs(limit = 50) {
    return this.db
      .prepare('SELECT * FROM autonomous_sandbox_jobs ORDER BY executed_at_utc DESC LIMIT ?')
      .all(Math.min(200, Math.max(1, Number(limit) || 50)));
  }

  getSummary() {
    const stCount = Number(this.db.prepare('SELECT COUNT(*) AS c FROM world_structures').get()?.c || 0);
    const swCount = Number(this.db.prepare('SELECT COUNT(*) AS c FROM autonomous_software_births').get()?.c || 0);
    const jobCount = Number(this.db.prepare('SELECT COUNT(*) AS c FROM autonomous_sandbox_jobs').get()?.c || 0);
    return {
      dbPath: this.dbPath,
      walMode: true,
      totalPersistedStructures: stCount,
      totalAutonomousSoftwareBirths: swCount,
      totalAutonomousSandboxJobs: jobCount,
      tenCitiesRoadmap: TEN_SOVEREIGN_CITIES_ROADMAP,
      recentStructures: this.listStructures({ limit: 12 }),
      recentSoftwareBirths: this.listSoftwareBirths(12),
      recentSandboxJobs: this.listAutonomousSandboxJobs(12),
    };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ledger = new WorldEvolutionLedger();
  console.log(JSON.stringify({ ok: true, summary: ledger.getSummary() }, null, 2));
}
