/**
 * PROVADIA — UNIVERSAL CITIZEN STORE v8.1.0 (Guardian Corrections 049 #4 "Recover real progress")
 *
 * Successor to src/provadia_universal_citizen_store_v6.mjs (V6 is preserved untouched).
 *
 *  - Versioned envelope saves (schemaVersion '8.1.0') with SHA-256 payload checksums.
 *  - Legacy migration: v2.0.0 single-citizen saves and v6.0.0 envelopes are upgraded in place.
 *  - 15-deep rolling backups in <stateDir>/backups/.
 *  - CORRECTION 049 #4: when the main save is MISSING, backups/ is checked FIRST and the newest
 *    checksum-verified backup is restored BEFORE an empty save is ever created.
 *  - Invalid checksum / damaged JSON: the damaged file is quarantined byte-for-byte as
 *    corrupt_quarantine_<ts>.json, then the latest verified backup is restored. If no usable
 *    backup exists the damaged file stays preserved and noUsableBackupFallback: true is reported.
 *  - Two fully independent free homes per citizen (celestial_residence, eternal_sanctuary), each
 *    holding explicit placed 3D objects { objectId, label, position, rotation, scale }.
 *  - Inter-city travel state machine with persisted activeJourney (interrupted-travel recovery),
 *    idempotent optional quests backed by a persisted reward ledger (no duplicate rewards across
 *    restarts), interiors with remembered exits, Living Heart QUIET -> ACTIVE_RESONANCE -> QUIET.
 *
 * Portability: every default path is derived from this module's own location. Mutable state and
 * generated test histories live in <root>/state (or PROVADIA_STATE_DIR) / the OS temp directory,
 * never inside the clean distribution sources.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PROVADIA_10_CITIES, PROVADIA_TRANSPORT_ROUTES } from './provadia_civilization_master_registry_v6.mjs';

const MODULE_FILE = fileURLToPath(import.meta.url);
export const PROJECT_ROOT = path.resolve(path.dirname(MODULE_FILE), '..');
export const STORE_SCHEMA_VERSION = '8.1.0';
export const MAX_ROLLING_BACKUPS = 15;
export const RESIDENCE_KEYS = Object.freeze(['celestial_residence', 'eternal_sanctuary']);

export function defaultCitizenStorePath() {
  const stateDir = process.env.PROVADIA_STATE_DIR
    ? path.resolve(process.env.PROVADIA_STATE_DIR)
    : path.join(PROJECT_ROOT, 'state');
  return path.join(stateDir, 'universal_citizen_store_v8_1.json');
}

function computeChecksum(payloadObj) {
  return crypto.createHash('sha256').update(JSON.stringify(payloadObj)).digest('hex');
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function clone(x) {
  return x === undefined ? undefined : JSON.parse(JSON.stringify(x));
}

function vec3(v, fallback) {
  const src = v && typeof v === 'object' ? v : fallback;
  const out = { x: Number(src.x), y: Number(src.y), z: Number(src.z) };
  for (const k of ['x', 'y', 'z']) {
    if (!Number.isFinite(out[k])) throw new Error(`Invalid vector component ${k}: ${src[k]}`);
  }
  return out;
}

function makePlacedObject(objectId, label, position, rotation, scale) {
  return {
    objectId,
    label,
    position: vec3(position, { x: 0, y: 0, z: 0 }),
    rotation: vec3(rotation, { x: 0, y: 0, z: 0 }),
    scale: vec3(scale, { x: 1, y: 1, z: 1 }),
  };
}

function defaultCelestialObjects() {
  return [
    makePlacedObject('OBJ_CEL_STAR_MAP_DESK', 'Star-Map Desk', { x: -2.4, y: 0, z: 1.2 }, { x: 0, y: 90, z: 0 }, { x: 1, y: 1, z: 1 }),
    makePlacedObject('OBJ_CEL_BRONZE_LANTERN_CHAIR', 'Bronze Lantern Chair', { x: -1.1, y: 0, z: 2.05 }, { x: 0, y: 215, z: 0 }, { x: 0.95, y: 0.95, z: 0.95 }),
    makePlacedObject('OBJ_CEL_LIVING_SCROLL_CODEX', 'Living Scroll Codex (Pedestal_01)', { x: 3.2, y: 1.05, z: -0.6 }, { x: 0, y: 0, z: 12 }, { x: 0.6, y: 0.6, z: 0.6 }),
    makePlacedObject('OBJ_CEL_HARMONIC_CHIME_COMPASS', 'Harmonic Chime Compass', { x: 0, y: 2.8, z: 0 }, { x: 0, y: 45, z: 0 }, { x: 1.4, y: 1.4, z: 1.4 }),
  ];
}

function defaultSanctuaryObjects() {
  return [
    makePlacedObject('OBJ_SAN_HALITE_MEDITATION_BENCH', 'Halite Meditation Bench', { x: 1.8, y: 0, z: -2.2 }, { x: 0, y: 180, z: 0 }, { x: 1.2, y: 1, z: 1 }),
    makePlacedObject('OBJ_SAN_BOTANICAL_AQUEDUCT_BASIN', 'Botanical Aqueduct Basin', { x: -2.6, y: 0, z: -1.4 }, { x: 0, y: 30, z: 0 }, { x: 1.5, y: 1.1, z: 1.5 }),
    makePlacedObject('OBJ_SAN_SOLNITSATA_SEAL', 'Solnitsata Heritage Seal (Pedestal_01)', { x: 0.4, y: 1.1, z: 2.9 }, { x: 90, y: 0, z: 0 }, { x: 0.5, y: 0.5, z: 0.5 }),
    makePlacedObject('OBJ_SAN_TIDE_PHASE_WATER_CLOCK', 'Tide-Phase Water Clock', { x: 2.9, y: 0.4, z: 1.6 }, { x: 0, y: 270, z: 0 }, { x: 0.8, y: 1.6, z: 0.8 }),
  ];
}

function createResidences(now) {
  return {
    celestial_residence: {
      residenceId: 'RES_FREE_01',
      residenceKey: 'celestial_residence',
      name: 'Celestial Residence',
      freePermanentHome: true,
      transferable: false,
      salePermitted: false,
      layout: 'OPEN_TERRACE_DOME',
      lightingTheme: 'GOLDEN_DAWN',
      furnishings: ['Star-Map Desk', 'Bronze Lantern Chair'],
      pedestals: {
        Pedestal_01: { artifactId: 'ART_UNENDING_SCROLL', label: 'Living Scroll Codex' },
        Pedestal_02: { artifactId: null, label: 'Empty Pedestal' },
      },
      interactiveArtifacts: ['Harmonic Chime Compass'],
      coordinateFrame: { units: 'metres', rotationUnits: 'degrees', origin: 'residence_floor_centre', upAxis: 'Y' },
      placedObjects: defaultCelestialObjects(),
      lastModifiedUtc: now,
    },
    eternal_sanctuary: {
      residenceId: 'RES_FREE_02',
      residenceKey: 'eternal_sanctuary',
      name: 'Eternal Sanctuary',
      freePermanentHome: true,
      transferable: false,
      salePermitted: false,
      layout: 'CLOISTERED_GARDEN_VAULT',
      lightingTheme: 'BIOLUM_TWILIGHT',
      furnishings: ['Halite Meditation Bench', 'Botanical Aqueduct Basin'],
      pedestals: {
        Pedestal_01: { artifactId: 'ART_SOLNITSATA_SEAL', label: 'Solnitsata Heritage Seal' },
        Pedestal_02: { artifactId: null, label: 'Empty Pedestal' },
      },
      interactiveArtifacts: ['Tide-Phase Water Clock'],
      coordinateFrame: { units: 'metres', rotationUnits: 'degrees', origin: 'residence_floor_centre', upAxis: 'Y' },
      placedObjects: defaultSanctuaryObjects(),
      lastModifiedUtc: now,
    },
  };
}

function createEmptyCitizenRecord(citizenId, displayName) {
  const now = new Date().toISOString();
  return {
    citizenId,
    displayName: displayName || `Citizen ${citizenId}`,
    createdAtUtc: now,
    updatedAtUtc: now,
    homeCityId: 'CITY_01_ATLANTIS',
    currentCityId: 'CITY_01_ATLANTIS',
    currentPosition: { x: 0, y: 2.0, z: 108 },
    rememberedExteriorExit: { cityId: 'CITY_01_ATLANTIS', x: 0, y: 2.0, z: 108 },
    activeInteriorId: null,
    preferences: { reducedMotion: false, preferredTimeOfDay: 'DAWN', solnikBriefStyle: 'detailed', favoriteTopic: 'architecture' },
    possessions: ['PROVADIA_CITIZEN_PASS_FREE'],
    achievements: [],
    relationships: {},
    visitedInstitutions: [],
    completedQuests: [],
    rewardLedger: {}, // questId -> { rewardItem, grantedAtUtc, grantRevision } (persisted idempotency record)
    travelHistory: [],
    activeJourney: null,
    residences: createResidences(now),
  };
}

function createEmptyStorePayload() {
  return {
    schemaVersion: STORE_SCHEMA_VERSION,
    revisionNumber: 0,
    civilizationAuthority: 'PROVADIA',
    citizens: {},
    migrationHistory: [],
    livingHeart: {
      state: 'QUIET',
      lastAuthorizedEventUtc: null,
      lastReturnedToQuietUtc: null,
      authorizedEvents: [],
      transitions: [],
    },
  };
}

function upgradeCitizenRecord(rec) {
  const base = createEmptyCitizenRecord(rec.citizenId || 'CITIZEN_MIGRATED_001', rec.displayName);
  const out = { ...base, ...clone(rec) };
  out.possessions = Array.isArray(out.possessions) ? out.possessions : [...base.possessions];
  out.achievements = Array.isArray(out.achievements) ? out.achievements : [];
  out.visitedInstitutions = Array.isArray(out.visitedInstitutions) ? out.visitedInstitutions : [];
  out.completedQuests = Array.isArray(out.completedQuests) ? out.completedQuests : [];
  out.travelHistory = Array.isArray(out.travelHistory) ? out.travelHistory : [];
  out.rewardLedger = out.rewardLedger && typeof out.rewardLedger === 'object' ? out.rewardLedger : {};
  for (const q of out.completedQuests) {
    if (!out.rewardLedger[q]) out.rewardLedger[q] = { rewardItem: null, grantedAtUtc: null, migratedFromLegacy: true };
  }
  const residences = out.residences && typeof out.residences === 'object' ? out.residences : {};
  for (const key of RESIDENCE_KEYS) {
    const fresh = base.residences[key];
    const old = residences[key] || {};
    const merged = { ...fresh, ...old, residenceKey: key, coordinateFrame: fresh.coordinateFrame };
    if (!Array.isArray(old.placedObjects)) {
      // Legacy homes stored only furnishing labels; keep the default authored placements and
      // add any additional legacy furnishings as explicit objects on a deterministic grid.
      const known = new Set(fresh.placedObjects.map((o) => o.label.replace(/ \(Pedestal_\d+\)$/, '')));
      const extra = (old.furnishings || []).filter((f) => !known.has(f));
      merged.placedObjects = [
        ...fresh.placedObjects,
        ...extra.map((label, i) => makePlacedObject(`OBJ_${key === 'celestial_residence' ? 'CEL' : 'SAN'}_LEGACY_${String(i + 1).padStart(2, '0')}`, String(label).slice(0, 80), { x: -3 + i * 1.5, y: 0, z: -3 }, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1 })),
      ];
    }
    residences[key] = merged;
  }
  out.residences = residences;
  return out;
}

function migratePayload(parsed, sourceDescription) {
  // Legacy v2.0.0 single-citizen format.
  if (parsed && parsed.schemaVersion === '2.0.0' && parsed.citizen) {
    const migrated = createEmptyStorePayload();
    const cid = parsed.citizen.citizenId || 'CITIZEN_MIGRATED_001';
    const rec = createEmptyCitizenRecord(cid, parsed.citizen.displayName);
    rec.visitedInstitutions = [...(parsed.visitedInstitutions || [])];
    rec.completedQuests = [...(parsed.completedQuests || [])];
    if (parsed.residenceShowroom?.pedestals) {
      rec.residences.celestial_residence.pedestals = clone(parsed.residenceShowroom.pedestals);
    }
    migrated.citizens[cid] = upgradeCitizenRecord(rec);
    migrated.migrationHistory.push({ from: '2.0.0', to: STORE_SCHEMA_VERSION, source: sourceDescription, atUtc: new Date().toISOString() });
    return migrated;
  }
  // v6.0.0 (or other older enveloped) payload.
  const p = clone(parsed);
  const fromVersion = p.schemaVersion || 'unknown';
  const migrated = { ...createEmptyStorePayload(), ...p, schemaVersion: STORE_SCHEMA_VERSION };
  migrated.citizens = {};
  for (const [cid, rec] of Object.entries(p.citizens || {})) migrated.citizens[cid] = upgradeCitizenRecord({ citizenId: cid, ...rec });
  migrated.livingHeart = { ...createEmptyStorePayload().livingHeart, ...(p.livingHeart || {}) };
  if (!Array.isArray(migrated.livingHeart.transitions)) migrated.livingHeart.transitions = [];
  migrated.migrationHistory = [...(Array.isArray(p.migrationHistory) ? p.migrationHistory : []), { from: fromVersion, to: STORE_SCHEMA_VERSION, source: sourceDescription, atUtc: new Date().toISOString() }];
  return migrated;
}

/** Sort key for backup files: [timestampMs, revision, name]. Understands v6 and v8.1 names. */
function backupSortKey(name) {
  const v81 = /^backup_(\d{15})_(\d{6})_rev_(\d+)\.json$/.exec(name);
  if (v81) return [Number(v81[1]), Number(v81[3]), Number(v81[2]), name];
  const v6 = /^backup_rev_(\d+)_(\d+)\.json$/.exec(name);
  if (v6) return [Number(v6[2]), Number(v6[1]), 0, name];
  return [0, 0, 0, name];
}

function compareBackupNames(a, b) {
  const ka = backupSortKey(a);
  const kb = backupSortKey(b);
  for (let i = 0; i < 3; i++) if (ka[i] !== kb[i]) return ka[i] - kb[i];
  return a < b ? -1 : a > b ? 1 : 0;
}

let backupSequence = 0;

export class UniversalCitizenStoreV81 {
  constructor(stateFilePath = defaultCitizenStorePath(), options = {}) {
    this.stateFilePath = path.resolve(stateFilePath);
    this.stateDir = path.dirname(this.stateFilePath);
    this.backupDir = path.join(this.stateDir, 'backups');
    this.maxBackups = Number(options.maxBackups) || MAX_ROLLING_BACKUPS;
    fs.mkdirSync(this.stateDir, { recursive: true });
    fs.mkdirSync(this.backupDir, { recursive: true });
    this.recoveryReport = {
      schemaVersion: STORE_SCHEMA_VERSION,
      mainFileMissing: false,
      checkedBackupsBeforeCreatingFreshSave: false,
      recoveredFromBackup: false,
      restoredBackupFile: null,
      migratedFromLegacy: false,
      migratedFromVersion: null,
      quarantinedCorruptFile: null,
      quarantineByteIdentical: null,
      corruptionReason: null,
      skippedInvalidBackups: [],
      noUsableBackupFallback: false,
      createdFreshSave: false,
    };
    this.payload = this._loadWithIntegrityAndRecovery();
  }

  // ── INTEGRITY / RECOVERY ──
  _tryReadVerifiedEnvelope(filePath) {
    let raw;
    try {
      raw = fs.readFileSync(filePath, 'utf-8');
    } catch (err) {
      return { valid: false, reason: `UNREADABLE_FILE: ${err.code || err.message}` };
    }
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      return { valid: false, reason: `DAMAGED_JSON: ${err.message}` };
    }
    if (parsed && parsed.schemaVersion === '2.0.0' && parsed.citizen) {
      return { valid: true, migrated: true, fromVersion: '2.0.0', payload: migratePayload(parsed, path.basename(filePath)) };
    }
    if (!parsed || typeof parsed !== 'object' || !parsed.payload || typeof parsed.checksumSha256 !== 'string') {
      return { valid: false, reason: 'MISSING_ENVELOPE_OR_CHECKSUM' };
    }
    if (computeChecksum(parsed.payload) !== parsed.checksumSha256) {
      return { valid: false, reason: 'CHECKSUM_MISMATCH_CORRUPTED_DATA' };
    }
    const fromVersion = parsed.payload.schemaVersion || parsed.schemaVersion || 'unknown';
    if (fromVersion !== STORE_SCHEMA_VERSION) {
      return { valid: true, migrated: true, fromVersion, payload: migratePayload(parsed.payload, path.basename(filePath)) };
    }
    return { valid: true, migrated: false, fromVersion, payload: parsed.payload };
  }

  _listBackupsNewestFirst() {
    if (!fs.existsSync(this.backupDir)) return [];
    return fs.readdirSync(this.backupDir).filter((f) => f.endsWith('.json')).sort(compareBackupNames).reverse();
  }

  _restoreNewestVerifiedBackup() {
    this.recoveryReport.checkedBackupsBeforeCreatingFreshSave = true;
    for (const bk of this._listBackupsNewestFirst()) {
      const res = this._tryReadVerifiedEnvelope(path.join(this.backupDir, bk));
      if (res.valid) {
        this.recoveryReport.recoveredFromBackup = true;
        this.recoveryReport.restoredBackupFile = bk;
        if (res.migrated) {
          this.recoveryReport.migratedFromLegacy = true;
          this.recoveryReport.migratedFromVersion = res.fromVersion;
        }
        this.payload = res.payload;
        this._save(res.payload, { skipBackupRotation: true });
        return res.payload;
      }
      this.recoveryReport.skippedInvalidBackups.push({ file: bk, reason: res.reason });
    }
    return null;
  }

  _quarantine(reason) {
    const ts = Date.now();
    let quarantinePath = path.join(this.stateDir, `corrupt_quarantine_${ts}.json`);
    for (let i = 1; fs.existsSync(quarantinePath); i++) quarantinePath = path.join(this.stateDir, `corrupt_quarantine_${ts}_${i}.json`);
    const originalHash = sha256File(this.stateFilePath);
    fs.copyFileSync(this.stateFilePath, quarantinePath);
    this.recoveryReport.quarantinedCorruptFile = quarantinePath;
    this.recoveryReport.quarantinedCorruptFileName = path.basename(quarantinePath);
    this.recoveryReport.quarantinedSha256 = originalHash;
    this.recoveryReport.quarantineByteIdentical = sha256File(quarantinePath) === originalHash;
    this.recoveryReport.corruptionReason = reason;
  }

  _loadWithIntegrityAndRecovery() {
    if (!fs.existsSync(this.stateFilePath)) {
      // CORRECTION 049 #4: never create an empty save while a verified backup exists.
      this.recoveryReport.mainFileMissing = true;
      const restored = this._restoreNewestVerifiedBackup();
      if (restored) return restored;
      if (this.recoveryReport.skippedInvalidBackups.length > 0) this.recoveryReport.noUsableBackupFallback = true;
      const fresh = createEmptyStorePayload();
      this.recoveryReport.createdFreshSave = true;
      this.payload = fresh;
      this._save(fresh);
      return fresh;
    }

    const res = this._tryReadVerifiedEnvelope(this.stateFilePath);
    if (res.valid) {
      this.payload = res.payload;
      if (res.migrated) {
        this.recoveryReport.migratedFromLegacy = true;
        this.recoveryReport.migratedFromVersion = res.fromVersion;
        // Preserve the original legacy file before rewriting it in the 8.1.0 envelope.
        const legacyCopy = path.join(this.stateDir, `legacy_v${String(res.fromVersion).replace(/[^0-9a-z]+/gi, '_')}_preserved_${Date.now()}.json`);
        fs.copyFileSync(this.stateFilePath, legacyCopy);
        this.recoveryReport.preservedLegacyFile = path.basename(legacyCopy);
        this._save(res.payload);
      }
      return res.payload;
    }

    // Damaged main save: preserve it first, then recover.
    this._quarantine(res.reason);
    const restored = this._restoreNewestVerifiedBackup();
    if (restored) return restored;

    // No usable backup: damaged data remains preserved in quarantine; start a clean payload.
    this.recoveryReport.noUsableBackupFallback = true;
    this.recoveryReport.damagedFilePreservedAt = this.recoveryReport.quarantinedCorruptFile;
    const clean = createEmptyStorePayload();
    this.recoveryReport.createdFreshSave = true;
    this.payload = clean;
    this._save(clean);
    return clean;
  }

  _save(payload = this.payload, { skipBackupRotation = false } = {}) {
    payload.schemaVersion = STORE_SCHEMA_VERSION;
    payload.revisionNumber = (payload.revisionNumber || 0) + 1;
    const envelope = {
      schemaVersion: STORE_SCHEMA_VERSION,
      savedAtUtc: new Date().toISOString(),
      revisionNumber: payload.revisionNumber,
      checksumAlgorithm: 'SHA-256(JSON.stringify(payload))',
      checksumSha256: computeChecksum(payload),
      payload,
    };
    const jsonStr = JSON.stringify(envelope, null, 2);
    const tmp = `${this.stateFilePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, jsonStr, 'utf-8');
    fs.renameSync(tmp, this.stateFilePath);

    if (!skipBackupRotation) {
      backupSequence = (backupSequence + 1) % 1000000;
      const bkName = `backup_${String(Date.now()).padStart(15, '0')}_${String(backupSequence).padStart(6, '0')}_rev_${String(payload.revisionNumber).padStart(6, '0')}.json`;
      fs.writeFileSync(path.join(this.backupDir, bkName), jsonStr, 'utf-8');
      const all = fs.readdirSync(this.backupDir).filter((f) => f.endsWith('.json')).sort(compareBackupNames);
      while (all.length > this.maxBackups) {
        const old = all.shift();
        try { fs.unlinkSync(path.join(this.backupDir, old)); } catch { /* best effort */ }
      }
    }
    return envelope;
  }

  getRecoveryReport() {
    return clone(this.recoveryReport);
  }

  listBackups() {
    return this._listBackupsNewestFirst();
  }

  // ── IDENTITY ──
  ensureCitizen(citizenId, displayName = null) {
    const cleanId = String(citizenId || '').trim();
    if (!cleanId) throw new Error('citizenId is required');
    if (!this.payload.citizens[cleanId]) {
      this.payload.citizens[cleanId] = createEmptyCitizenRecord(cleanId, displayName || cleanId);
      this._save();
    } else if (displayName && this.payload.citizens[cleanId].displayName === cleanId) {
      this.payload.citizens[cleanId].displayName = displayName;
      this._save();
    }
    return this.getCitizen(cleanId);
  }

  getCitizen(citizenId) {
    const c = this.payload.citizens[citizenId];
    return c ? clone(c) : null;
  }

  listCitizens() {
    return Object.values(this.payload.citizens).map((c) => ({
      citizenId: c.citizenId,
      displayName: c.displayName,
      currentCityId: c.currentCityId,
      visitedCount: c.visitedInstitutions.length,
      completedQuestsCount: c.completedQuests.length,
      tripsCompleted: c.travelHistory.filter((j) => j.state === 'ARRIVED').length,
      inTransit: Boolean(c.activeJourney && c.activeJourney.state === 'IN_TRANSIT'),
    }));
  }

  updatePreferences(citizenId, prefs) {
    const c = this._mustGet(citizenId);
    c.preferences = { ...c.preferences, ...(prefs || {}) };
    c.updatedAtUtc = new Date().toISOString();
    this._save();
    return this.getCitizen(citizenId);
  }

  // ── TWO INDEPENDENT FREE HOMES WITH EXPLICIT 3D OBJECT PLACEMENTS ──
  _mustGetHome(citizenId, residenceKey) {
    if (!RESIDENCE_KEYS.includes(residenceKey)) {
      throw new Error(`Invalid residenceKey: ${residenceKey}. Must be celestial_residence or eternal_sanctuary.`);
    }
    return this._mustGet(citizenId).residences[residenceKey];
  }

  getHomeObjects(citizenId, residenceKey) {
    return clone(this._mustGetHome(citizenId, residenceKey).placedObjects);
  }

  placeHomeObject(citizenId, residenceKey, obj) {
    const home = this._mustGetHome(citizenId, residenceKey);
    const objectId = String(obj?.objectId || '').trim().slice(0, 80);
    if (!objectId) throw new Error('objectId is required');
    const placed = makePlacedObject(
      objectId,
      String(obj.label || objectId).slice(0, 80),
      obj.position || { x: 0, y: 0, z: 0 },
      obj.rotation || { x: 0, y: 0, z: 0 },
      obj.scale || { x: 1, y: 1, z: 1 },
    );
    if (placed.scale.x <= 0 || placed.scale.y <= 0 || placed.scale.z <= 0) throw new Error('scale components must be > 0');
    const idx = home.placedObjects.findIndex((o) => o.objectId === objectId);
    if (idx >= 0) home.placedObjects[idx] = placed;
    else home.placedObjects.push(placed);
    home.lastModifiedUtc = new Date().toISOString();
    this._mustGet(citizenId).updatedAtUtc = home.lastModifiedUtc;
    this._save();
    return clone(placed);
  }

  moveHomeObject(citizenId, residenceKey, objectId, { position, rotation, scale } = {}) {
    const home = this._mustGetHome(citizenId, residenceKey);
    const cur = home.placedObjects.find((o) => o.objectId === objectId);
    if (!cur) throw new Error(`Object ${objectId} not placed in ${residenceKey}`);
    return this.placeHomeObject(citizenId, residenceKey, {
      objectId,
      label: cur.label,
      position: position || cur.position,
      rotation: rotation || cur.rotation,
      scale: scale || cur.scale,
    });
  }

  removeHomeObject(citizenId, residenceKey, objectId) {
    const home = this._mustGetHome(citizenId, residenceKey);
    const before = home.placedObjects.length;
    home.placedObjects = home.placedObjects.filter((o) => o.objectId !== objectId);
    const removed = home.placedObjects.length !== before;
    if (removed) {
      home.lastModifiedUtc = new Date().toISOString();
      this._save();
    }
    return { removed, remaining: clone(home.placedObjects) };
  }

  customizeResidence(citizenId, residenceKey, updates = {}) {
    const c = this._mustGet(citizenId);
    const home = this._mustGetHome(citizenId, residenceKey);
    if (updates.layout) home.layout = String(updates.layout).slice(0, 64);
    if (updates.lightingTheme) home.lightingTheme = String(updates.lightingTheme).slice(0, 48);
    if (Array.isArray(updates.furnishings)) home.furnishings = updates.furnishings.map((x) => String(x).slice(0, 80));
    if (Array.isArray(updates.interactiveArtifacts)) home.interactiveArtifacts = updates.interactiveArtifacts.map((x) => String(x).slice(0, 80));
    if (updates.pedestalKey && home.pedestals[updates.pedestalKey]) {
      home.pedestals[updates.pedestalKey] = { artifactId: updates.artifactId || null, label: updates.label || 'Empty Pedestal' };
    }
    home.lastModifiedUtc = new Date().toISOString();
    c.updatedAtUtc = home.lastModifiedUtc;
    this.recordLivingHeartEvent('RESIDENCE_CUSTOMIZED', `${c.displayName} customized ${home.name} (${residenceKey}).`, 'CITIZEN_ACTIVITY');
    return this.getCitizen(citizenId);
  }

  // ── INTERIORS WITH REMEMBERED EXIT ──
  enterInterior(citizenId, stableId, exteriorPos = null) {
    const c = this._mustGet(citizenId);
    if (c.activeJourney && c.activeJourney.state === 'IN_TRANSIT') throw new Error('Cannot enter an interior while IN_TRANSIT.');
    const pos = exteriorPos || c.currentPosition;
    c.rememberedExteriorExit = { cityId: c.currentCityId, x: Number(pos.x ?? 0), y: Number(pos.y ?? 2), z: Number(pos.z ?? 0) };
    c.activeInteriorId = stableId;
    c.updatedAtUtc = new Date().toISOString();
    if (!c.visitedInstitutions.includes(stableId)) {
      c.visitedInstitutions.push(stableId);
      this.recordLivingHeartEvent('INSTITUTION_VISITED', `${c.displayName} explored ${stableId} in ${c.currentCityId}.`, 'INSTITUTIONAL_ACTIVITY');
    } else {
      this._save();
    }
    return this.getCitizen(citizenId);
  }

  exitInterior(citizenId) {
    const c = this._mustGet(citizenId);
    c.activeInteriorId = null;
    if (c.rememberedExteriorExit && c.rememberedExteriorExit.cityId === c.currentCityId) {
      c.currentPosition = { x: c.rememberedExteriorExit.x, y: c.rememberedExteriorExit.y, z: c.rememberedExteriorExit.z };
    }
    c.updatedAtUtc = new Date().toISOString();
    this._save();
    return this.getCitizen(citizenId);
  }

  // ── IDEMPOTENT OPTIONAL QUESTS (persisted reward ledger, safe across restarts) ──
  completeOptionalQuest(citizenId, questId, souvenirItem = null) {
    const c = this._mustGet(citizenId);
    const qid = String(questId || '').trim();
    if (!qid) throw new Error('questId is required');
    if (c.completedQuests.includes(qid) || c.rewardLedger[qid]) {
      return { deduplicated: true, duplicateRewardPrevented: true, rewardGranted: false, priorGrant: clone(c.rewardLedger[qid] || null), citizen: this.getCitizen(citizenId) };
    }
    const now = new Date().toISOString();
    c.completedQuests.push(qid);
    c.achievements.push({ questId: qid, completedAtUtc: now, cityId: c.currentCityId });
    let rewardGranted = false;
    if (souvenirItem && !c.possessions.includes(souvenirItem)) {
      c.possessions.push(souvenirItem);
      rewardGranted = true;
    }
    c.rewardLedger[qid] = { rewardItem: souvenirItem || null, grantedAtUtc: now, cityId: c.currentCityId, grantRevision: (this.payload.revisionNumber || 0) + 1 };
    c.updatedAtUtc = now;
    // Completion, reward and ledger are committed in one atomic save (inside the Heart event).
    this.recordLivingHeartEvent('QUEST_COMPLETED', `${c.displayName} completed optional quest ${qid} in ${c.currentCityId}.`, 'CITIZEN_ACTIVITY');
    return { deduplicated: false, duplicateRewardPrevented: false, rewardGranted, citizen: this.getCitizen(citizenId) };
  }

  // ── INTER-CITY TRAVEL STATE MACHINE ──
  departJourney(citizenId, routeId) {
    const c = this._mustGet(citizenId);
    const route = PROVADIA_TRANSPORT_ROUTES.find((r) => r.routeId === routeId);
    if (!route) throw new Error(`Unknown transport route: ${routeId}`);
    if (!route.playableNow) throw new Error(`Route ${routeId} connects to blueprint-queued city ${route.toCityId} (not yet streamed in 3D).`);
    if (c.currentCityId !== route.fromCityId) throw new Error(`Citizen is in ${c.currentCityId}, but route ${routeId} departs from ${route.fromCityId}.`);
    if (c.activeJourney && c.activeJourney.state === 'IN_TRANSIT') throw new Error(`Citizen already has active journey ${c.activeJourney.journeyId}; arrive, cancel, or recover first.`);
    const fromCity = PROVADIA_10_CITIES.find((x) => x.cityId === route.fromCityId);
    const depGate = fromCity?.gates?.find((g) => g.id === route.departureGate);
    const now = new Date().toISOString();
    const journey = {
      journeyId: `JRN-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      routeId: route.routeId,
      mode: route.mode,
      vehicleName: route.vehicleName,
      fromCityId: route.fromCityId,
      toCityId: route.toCityId,
      departureGate: route.departureGate,
      arrivalGate: route.arrivalGate,
      departurePosition: depGate ? { x: depGate.x * 0.78, y: 2.0, z: depGate.z * 0.78 } : clone(c.currentPosition),
      durationMs: route.durationMs,
      state: 'IN_TRANSIT',
      departedAtUtc: now,
    };
    c.activeJourney = journey;
    c.activeInteriorId = null;
    c.updatedAtUtc = now;
    this._save(); // persisted BEFORE travel so a crash mid-journey is recoverable
    return { ok: true, journey: clone(journey), citizen: this.getCitizen(citizenId) };
  }

  arriveJourney(citizenId) {
    const c = this._mustGet(citizenId);
    if (!c.activeJourney || c.activeJourney.state !== 'IN_TRANSIT') throw new Error('No IN_TRANSIT journey to complete.');
    const j = c.activeJourney;
    const destCity = PROVADIA_10_CITIES.find((x) => x.cityId === j.toCityId);
    const arrGate = destCity?.gates?.find((g) => g.id === j.arrivalGate);
    c.currentCityId = j.toCityId;
    c.currentPosition = arrGate ? { x: arrGate.x * 0.78, y: 2.0, z: arrGate.z * 0.78 } : { x: 0, y: 2.0, z: 72 };
    c.rememberedExteriorExit = { cityId: c.currentCityId, ...c.currentPosition };
    const completed = { ...j, state: 'ARRIVED', arrivedAtUtc: new Date().toISOString() };
    c.travelHistory.push(completed);
    c.activeJourney = null;
    c.updatedAtUtc = completed.arrivedAtUtc;
    this.recordLivingHeartEvent('INTER_CITY_ARRIVAL', `${c.displayName} arrived in ${j.toCityId} via ${j.vehicleName} (${j.mode}).`, 'TRANSPORT_ACTIVITY');
    return { ok: true, completedJourney: clone(completed), citizen: this.getCitizen(citizenId) };
  }

  cancelJourney(citizenId) {
    const c = this._mustGet(citizenId);
    if (!c.activeJourney || c.activeJourney.state !== 'IN_TRANSIT') throw new Error('No IN_TRANSIT journey to cancel.');
    const j = c.activeJourney;
    const cancelled = { ...j, state: 'CANCELLED_RETURNED_TO_DEPARTURE', cancelledAtUtc: new Date().toISOString() };
    c.currentCityId = j.fromCityId;
    if (j.departurePosition) c.currentPosition = clone(j.departurePosition);
    c.rememberedExteriorExit = { cityId: c.currentCityId, ...c.currentPosition };
    c.travelHistory.push(cancelled);
    c.activeJourney = null;
    c.updatedAtUtc = cancelled.cancelledAtUtc;
    this._save();
    return { ok: true, cancelledJourney: clone(cancelled), citizen: this.getCitizen(citizenId) };
  }

  recoverInterruptedJourney(citizenId, action = 'RESUME_TO_DESTINATION') {
    const c = this._mustGet(citizenId);
    if (!c.activeJourney || c.activeJourney.state !== 'IN_TRANSIT') {
      return { ok: true, neededRecovery: false, citizen: this.getCitizen(citizenId) };
    }
    const interruptedJourneyId = c.activeJourney.journeyId;
    if (action === 'RETURN_TO_DEPARTURE') {
      const r = this.cancelJourney(citizenId);
      return { ok: true, neededRecovery: true, interruptedJourneyId, recoveryAction: 'RETURNED_TO_DEPARTURE', ...r };
    }
    const r = this.arriveJourney(citizenId);
    return { ok: true, neededRecovery: true, interruptedJourneyId, recoveryAction: 'RESUMED_AND_ARRIVED_SAFELY', ...r };
  }

  // ── LIVING HEART: QUIET -> ACTIVE_RESONANCE (authorized events only) -> QUIET ──
  _heartTransition(from, to, reason) {
    const lh = this.payload.livingHeart;
    if (!Array.isArray(lh.transitions)) lh.transitions = [];
    lh.transitions.unshift({ from, to, reason, atUtc: new Date().toISOString() });
    if (lh.transitions.length > 30) lh.transitions.length = 30;
  }

  recordLivingHeartEvent(type, detail, category = 'AUTHORIZED_CIVILIZATION_EVENT') {
    const now = new Date().toISOString();
    const evt = { eventId: `LHE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`, timestampUtc: now, category, type, detail };
    const lh = this.payload.livingHeart;
    lh.authorizedEvents.unshift(evt);
    if (lh.authorizedEvents.length > 60) lh.authorizedEvents.length = 60;
    lh.lastAuthorizedEventUtc = now;
    if (lh.state !== 'ACTIVE_RESONANCE') this._heartTransition(lh.state || 'QUIET', 'ACTIVE_RESONANCE', type);
    lh.state = 'ACTIVE_RESONANCE';
    this._save();
    return evt;
  }

  /**
   * Returns the Heart to QUIET once no authorized event has occurred for idleThresholdMs.
   * Event history is retained; only the resonance state changes.
   */
  returnLivingHeartToQuietIfIdle({ idleThresholdMs = 15000, nowMs = Date.now() } = {}) {
    const lh = this.payload.livingHeart;
    const lastMs = lh.lastAuthorizedEventUtc ? Date.parse(lh.lastAuthorizedEventUtc) : null;
    const idleForMs = lastMs === null ? Infinity : Math.max(0, nowMs - lastMs);
    if (lh.state === 'ACTIVE_RESONANCE' && idleForMs >= idleThresholdMs) {
      this._heartTransition('ACTIVE_RESONANCE', 'QUIET', `IDLE_${Number.isFinite(idleForMs) ? idleForMs : 'NO_EVENTS'}MS`);
      lh.state = 'QUIET';
      lh.lastReturnedToQuietUtc = new Date(nowMs).toISOString();
      this._save();
      return { state: 'QUIET', transitioned: true, idleForMs, retainedEvents: lh.authorizedEvents.length };
    }
    return { state: lh.state, transitioned: false, idleForMs, retainedEvents: lh.authorizedEvents.length };
  }

  /** V6 compatibility alias. */
  setLivingHeartQuietIfIdle(opts) {
    this.returnLivingHeartToQuietIfIdle(opts);
    return this.getLivingHeart();
  }

  getLivingHeart() {
    return clone(this.payload.livingHeart);
  }

  _mustGet(citizenId) {
    if (!this.payload.citizens[citizenId]) this.ensureCitizen(citizenId);
    return this.payload.citizens[citizenId];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// RECOVERY PROOF (fresh Node processes; all state in a disposable OS temp dir)
// ─────────────────────────────────────────────────────────────────────────────

function firstRealQuestIds(count = 2) {
  try {
    const q = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'out', 'provadia_v8_1', 'data', 'authored_290_quests_v4.json'), 'utf-8'));
    const ids = (q.quests || []).map((x) => x.questId).filter(Boolean);
    if (ids.length >= count) return { source: 'out/provadia_v8_1/data/authored_290_quests_v4.json', ids: ids.slice(0, count) };
  } catch { /* fall through */ }
  return { source: 'SYNTHETIC_FALLBACK (290-quest file not found)', ids: Array.from({ length: count }, (_, i) => `Q-SYNTH-${i + 1}`) };
}

function runFresh(stateFile, body) {
  const code = [
    `import { UniversalCitizenStoreV81 } from ${JSON.stringify(pathToFileURL(MODULE_FILE).href)};`,
    `const store = new UniversalCitizenStoreV81(${JSON.stringify(stateFile)});`,
    'const out = { pid: process.pid, recovery: store.getRecoveryReport() };',
    body,
    'process.stdout.write(JSON.stringify(out));',
  ].join('\n');
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf-8', timeout: 30000 });
  if (r.status !== 0) throw new Error(`Fresh process failed (status ${r.status}): ${r.stderr}`);
  return JSON.parse(r.stdout);
}

/**
 * Exercises Corrections 049 #4 in separate Node processes against one saved record:
 * missing save, invalid checksum, damaged JSON, no usable backup, interrupted travel,
 * duplicate rewards, two independent homes with object transforms, resident B independence,
 * legacy v2/v6 migration and the Living Heart return to QUIET.
 */
export function runCitizenStoreRecoveryProof({ keepTempDir = false } = {}) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia_store_v8_1_proof_'));
  const stateFile = path.join(tmpRoot, 'state', 'universal_citizen_store_v8_1.json');
  const backupDir = path.join(tmpRoot, 'state', 'backups');
  const quests = firstRealQuestIds(2);
  const checks = [];
  const check = (id, pass, observed) => checks.push({ id, pass: Boolean(pass), observed });
  try {
    // 1. Seed two residents in process #1.
    const seed = runFresh(stateFile, `
      store.ensureCitizen('RESIDENT_A', 'Resident A');
      store.ensureCitizen('RESIDENT_B', 'Resident B');
      store.placeHomeObject('RESIDENT_A', 'celestial_residence', { objectId: 'OBJ_A_ORRERY', label: 'Brass Orrery', position: { x: 1.25, y: 0.9, z: -2.5 }, rotation: { x: 0, y: 37.5, z: 0 }, scale: { x: 0.8, y: 0.8, z: 0.8 } });
      store.placeHomeObject('RESIDENT_A', 'eternal_sanctuary', { objectId: 'OBJ_A_REED_HARP', label: 'Reed Harp', position: { x: -0.75, y: 0, z: 3.1 }, rotation: { x: 5, y: 120, z: 0 }, scale: { x: 1.1, y: 1.3, z: 1.1 } });
      out.homesA = { cel: store.getHomeObjects('RESIDENT_A', 'celestial_residence'), san: store.getHomeObjects('RESIDENT_A', 'eternal_sanctuary') };
      out.backups = store.listBackups().length;
    `);
    const orrery = seed.homesA.cel.find((o) => o.objectId === 'OBJ_A_ORRERY');
    check('two_independent_homes_with_transforms', orrery && !seed.homesA.san.some((o) => o.objectId === 'OBJ_A_ORRERY') && seed.homesA.san.some((o) => o.objectId === 'OBJ_A_REED_HARP'), { celestialCount: seed.homesA.cel.length, sanctuaryCount: seed.homesA.san.length, orrery });

    // 2. Missing main save -> restore newest verified backup in a fresh process.
    fs.unlinkSync(stateFile);
    const missing = runFresh(stateFile, `out.homeA = store.getHomeObjects('RESIDENT_A', 'celestial_residence').find(o => o.objectId === 'OBJ_A_ORRERY'); out.citizens = store.listCitizens().length;`);
    check('missing_main_restored_from_backup_before_fresh_save', missing.recovery.mainFileMissing && missing.recovery.recoveredFromBackup && !missing.recovery.createdFreshSave && missing.citizens === 2 && JSON.stringify(missing.homeA) === JSON.stringify(orrery), { restoredBackupFile: missing.recovery.restoredBackupFile, createdFreshSave: missing.recovery.createdFreshSave, citizens: missing.citizens });

    // 3. Invalid checksum (tampered payload, checksum unchanged).
    const env = JSON.parse(fs.readFileSync(stateFile, 'utf-8'));
    env.payload.citizens.RESIDENT_A.possessions.push('FORGED_ITEM');
    fs.writeFileSync(stateFile, JSON.stringify(env, null, 2));
    const badSum = runFresh(stateFile, `out.hasForged = store.getCitizen('RESIDENT_A').possessions.includes('FORGED_ITEM');`);
    check('invalid_checksum_quarantined_and_restored', badSum.recovery.corruptionReason === 'CHECKSUM_MISMATCH_CORRUPTED_DATA' && badSum.recovery.quarantineByteIdentical && badSum.recovery.recoveredFromBackup && !badSum.hasForged, { reason: badSum.recovery.corruptionReason, quarantine: badSum.recovery.quarantinedCorruptFileName });

    // 4. Damaged JSON (truncated write).
    const raw = fs.readFileSync(stateFile, 'utf-8');
    fs.writeFileSync(stateFile, raw.slice(0, Math.floor(raw.length / 3)));
    const damaged = runFresh(stateFile, `out.citizens = store.listCitizens().length;`);
    check('damaged_json_quarantined_and_restored', String(damaged.recovery.corruptionReason).startsWith('DAMAGED_JSON') && damaged.recovery.quarantineByteIdentical && damaged.recovery.recoveredFromBackup && damaged.citizens === 2, { reason: damaged.recovery.corruptionReason, quarantine: damaged.recovery.quarantinedCorruptFileName });

    // 5. Interrupted travel: process exits while IN_TRANSIT; a new process recovers.
    const interrupted = runFresh(stateFile, `out.depart = store.departJourney('RESIDENT_A', 'TR-01').journey;`);
    const recovered = runFresh(stateFile, `
      out.before = store.getCitizen('RESIDENT_A').activeJourney;
      out.rec = store.recoverInterruptedJourney('RESIDENT_A');
      out.after = store.getCitizen('RESIDENT_A');
      out.b = store.getCitizen('RESIDENT_B');
    `);
    check('interrupted_travel_recovered_in_fresh_process', interrupted.pid !== recovered.pid && recovered.before?.journeyId === interrupted.depart.journeyId && recovered.rec.recoveryAction === 'RESUMED_AND_ARRIVED_SAFELY' && recovered.after.currentCityId === 'CITY_02_AURELIA' && recovered.after.activeJourney === null, { journeyId: interrupted.depart.journeyId, cityAfter: recovered.after.currentCityId });
    check('resident_b_independent', recovered.b.currentCityId === 'CITY_01_ATLANTIS' && recovered.b.travelHistory.length === 0 && !recovered.b.residences.celestial_residence.placedObjects.some((o) => o.objectId === 'OBJ_A_ORRERY'), { cityB: recovered.b.currentCityId, tripsB: recovered.b.travelHistory.length });

    // 6. Duplicate reward across restarts.
    const q1 = runFresh(stateFile, `out.r = store.completeOptionalQuest('RESIDENT_A', ${JSON.stringify(quests.ids[0])}, 'SOUVENIR_AURELIA_SUN_COIN_REPLICA');`);
    const q2 = runFresh(stateFile, `out.r = store.completeOptionalQuest('RESIDENT_A', ${JSON.stringify(quests.ids[0])}, 'SOUVENIR_AURELIA_SUN_COIN_REPLICA'); out.c = store.getCitizen('RESIDENT_A');`);
    const souvenirCount = q2.c.possessions.filter((p) => p === 'SOUVENIR_AURELIA_SUN_COIN_REPLICA').length;
    check('no_duplicate_reward_across_restarts', q1.r.rewardGranted && q2.r.deduplicated && !q2.r.rewardGranted && souvenirCount === 1 && q2.c.completedQuests.filter((x) => x === quests.ids[0]).length === 1, { questId: quests.ids[0], questSource: quests.source, souvenirCount });

    // 7. Interior exit memory + Living Heart quiet -> active -> quiet.
    const heart = runFresh(stateFile, `
      out.initial = store.returnLivingHeartToQuietIfIdle({ idleThresholdMs: 0 }).state;
      store.enterInterior('RESIDENT_A', 'INST_W01_ETERNAL_ARCHIVE', { x: 11.5, y: 2, z: -7.25 });
      out.active = store.getLivingHeart().state;
      store.moveHomeObject('RESIDENT_A', 'celestial_residence', 'OBJ_A_ORRERY', { position: { x: 1.25, y: 0.9, z: -2.5 } });
      out.exit = store.exitInterior('RESIDENT_A').currentPosition;
      out.notYet = store.returnLivingHeartToQuietIfIdle({ idleThresholdMs: 3600000 });
      out.quiet = store.returnLivingHeartToQuietIfIdle({ idleThresholdMs: 0 });
    `);
    check('remembered_exit_position', heart.exit.x === 11.5 && heart.exit.z === -7.25, heart.exit);
    check('living_heart_quiet_active_quiet', heart.initial === 'QUIET' && heart.active === 'ACTIVE_RESONANCE' && heart.notYet.state === 'ACTIVE_RESONANCE' && heart.quiet.transitioned && heart.quiet.state === 'QUIET', { initial: heart.initial, active: heart.active, final: heart.quiet.state });

    // 8. No usable backup: damage main + every backup -> damaged file preserved.
    for (const f of fs.readdirSync(backupDir)) fs.writeFileSync(path.join(backupDir, f), '{"damaged":');
    fs.writeFileSync(stateFile, '{"schemaVersion":"8.1.0","payload":{"citizens":{"RESIDENT_A":');
    const damagedBytesHash = sha256File(stateFile);
    const noBk = runFresh(stateFile, `out.q = store.getRecoveryReport().quarantinedCorruptFile;`);
    const quarantinePreserved = noBk.q && fs.existsSync(noBk.q) && sha256File(noBk.q) === damagedBytesHash;
    check('no_usable_backup_preserves_damaged_file', noBk.recovery.noUsableBackupFallback && quarantinePreserved && noBk.recovery.skippedInvalidBackups.length > 0, { skippedInvalidBackups: noBk.recovery.skippedInvalidBackups.length, quarantine: noBk.q && path.basename(noBk.q) });

    // 9. Legacy migrations (v2.0.0 single-citizen file and v6.0.0 envelope).
    const v2File = path.join(tmpRoot, 'legacy_v2', 'store.json');
    fs.mkdirSync(path.dirname(v2File), { recursive: true });
    fs.writeFileSync(v2File, JSON.stringify({ schemaVersion: '2.0.0', citizen: { citizenId: 'LEGACY_V2', displayName: 'Legacy Two' }, visitedInstitutions: ['INST_W01_ETERNAL_ARCHIVE'], completedQuests: [quests.ids[1]] }));
    const v2 = runFresh(v2File, `out.c = store.getCitizen('LEGACY_V2'); out.dup = store.completeOptionalQuest('LEGACY_V2', ${JSON.stringify(quests.ids[1])}, 'X').deduplicated;`);
    check('legacy_v2_migrated', v2.recovery.migratedFromLegacy && v2.recovery.migratedFromVersion === '2.0.0' && v2.c.residences.eternal_sanctuary.placedObjects.length > 0 && v2.dup, { from: v2.recovery.migratedFromVersion });

    const v6File = path.join(tmpRoot, 'legacy_v6', 'store.json');
    fs.mkdirSync(path.dirname(v6File), { recursive: true });
    const v6Payload = { schemaVersion: '6.0.0', revisionNumber: 4, civilizationAuthority: 'PROVADIA', citizens: { LEGACY_V6: { citizenId: 'LEGACY_V6', displayName: 'Legacy Six', currentCityId: 'CITY_03_SOLNITSATA', completedQuests: [], residences: { celestial_residence: { furnishings: ['Star-Map Desk', 'Obsidian Loom'] } } } }, livingHeart: { state: 'QUIET', authorizedEvents: [] } };
    fs.writeFileSync(v6File, JSON.stringify({ schemaVersion: '6.0.0', revisionNumber: 4, checksumSha256: computeChecksum(v6Payload), payload: v6Payload }));
    const v6 = runFresh(v6File, `out.c = store.getCitizen('LEGACY_V6');`);
    check('legacy_v6_migrated', v6.recovery.migratedFromVersion === '6.0.0' && v6.c.currentCityId === 'CITY_03_SOLNITSATA' && v6.c.residences.celestial_residence.placedObjects.some((o) => o.label === 'Obsidian Loom'), { from: v6.recovery.migratedFromVersion });

    const passed = checks.filter((c) => c.pass).length;
    return {
      proofId: 'CORRECTIONS_049_04_RECOVER_REAL_PROGRESS',
      schemaVersion: STORE_SCHEMA_VERSION,
      executionMode: 'SEPARATE_FRESH_NODE_PROCESSES',
      mutableStateLocation: 'OS_TEMP_DIRECTORY (outside the clean distribution)',
      tempDirRetained: keepTempDir,
      checksTotal: checks.length,
      checksPassed: passed,
      allPassed: passed === checks.length,
      checks,
    };
  } finally {
    if (!keepTempDir) fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === MODULE_FILE) {
  const result = runCitizenStoreRecoveryProof();
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.allPassed ? 0 : 1;
}
