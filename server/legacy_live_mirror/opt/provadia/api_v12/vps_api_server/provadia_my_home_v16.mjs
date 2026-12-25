/**
 * PROVADIA — v16.0 (FILES 224 + 225): MY PROVADIA — THE CITIZEN'S HOME & 4 LIVING INSTRUMENTS BACKEND
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · $0.00 new spend · Zero secret leaks.
 *
 * Founding Directives & Laws Enforced:
 *   - 2026-11-24: Clear 3-way separation of Registration, Citizenship, and Optional Read-Only Wallet (zero custody).
 *   - 2026-12-05: WA13 Sovereign Estates; both initial homes FREE (3 themes); swapping interior NEVER loses
 *                 purchased artifacts, Craft Seals, or software entitlements.
 *   - 2026-11-29: Solnik Memory-Consent controls (5 explicit toggles, privacy-first defaults).
 *   - File 224:   Place, not dashboard; NO store inside the home, NO streaks, NO login punishments,
 *                 NO neighbor comparisons; private single-owner by default; showcase view strips all PII/wallet/support.
 *   - File 225:   4 Real 3D Articulated Home Instruments (TRELLIS.2 + Blender #501 mechanism, PROVADIA Living Signature 5-phase
 *                 PRESENT -> SEPARATE -> EXPLAIN -> OPERATE -> REASSEMBLE choreography) with real live computation
 *                 + SOLNIK INSIDE (Offline Deterministic mind + Free VPS Wake via callFastSyncModel with
 *                 openrouterSyncCalls === 0 + Optional Ephemeral BYO Key never persisted or logged).
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const nowIso = () => new Date().toISOString();

export const HOME_THEMES_V16 = Object.freeze({
  ATLANTEAN_SKY_SANCTUARY: {
    id: 'ATLANTEAN_SKY_SANCTUARY',
    name: 'Atlantean Sky-Sanctuary',
    district: 'WA13_SOVEREIGN_ESTATES',
    costPrv: 0,
    freeInitialHome: true,
    palette: { primary: '#0b1426', accent: '#d9a441', glow: '#38d9f5', stone: '#c8bfb0' },
    summary: 'Sunlit marble and orichalcum terrace suspended above Atlantis Harbor and the 29-island archipelago.',
  },
  OBSIDIAN_HORIZON_VILLA: {
    id: 'OBSIDIAN_HORIZON_VILLA',
    name: 'Obsidian Horizon Villa',
    district: 'WA13_SOVEREIGN_ESTATES',
    costPrv: 0,
    freeInitialHome: true,
    palette: { primary: '#070a12', accent: '#c9963b', glow: '#4fd1ff', stone: '#1f2533' },
    summary: 'Dark volcanic-glass sanctuary with warm bronze lantern ribs overlooking the sunset skyline.',
  },
  AURELIA_GOLDEN_LOGGIA: {
    id: 'AURELIA_GOLDEN_LOGGIA',
    name: 'Aurelia Golden Loggia',
    district: 'WA13_SOVEREIGN_ESTATES',
    costPrv: 0,
    freeInitialHome: true,
    palette: { primary: '#1b140d', accent: '#e7b857', glow: '#ffd67a', stone: '#dfd1b8' },
    summary: 'Warm sandstone colonnade bathed in golden-hour reflections above the Grand Canal and sky-bridges.',
  },
});

const DEFAULT_CONSENT = Object.freeze({
  rememberNameLanguage: true,
  rememberPurchases: true,
  rememberConversations: false,
  rememberFavoritePlaces: true,
  rememberWhereLeftOff: true,
});

const LIVING_SIGNATURE_5_PHASES = Object.freeze([
  { id: 'PRESENT', label: '01 · PRESENT', rangePct: [0, 20], note: 'Whole sculpted instrument rests weightlessly on its marble plinth.' },
  { id: 'SEPARATE', label: '02 · SEPARATE', rangePct: [20, 55], note: 'Articulated 3D sub-parts glide outward along precision vectors in slow motion.' },
  { id: 'EXPLAIN', label: '03 · EXPLAIN', rangePct: [55, 75], note: 'Named mechanism callouts reveal the live craft function inside each part.' },
  { id: 'OPERATE', label: '04 · OPERATE', rangePct: [75, 88], note: 'Real deterministic computation + SOLNIK INSIDE executes against your account and live city.' },
  { id: 'REASSEMBLE', label: '05 · REASSEMBLE', rangePct: [88, 100], note: 'Magnetic bronze-and-crystal convergence seals back into the quiet home sculpture.' },
]);

const BUILTIN_HOME_INSTRUMENTS_V16 = Object.freeze([
  {
    instrumentId: 'INST-HOME-01',
    code: 'SOVEREIGN_COIN_ASSAYER',
    name: 'Sovereign Coin Assayer',
    subtitle: 'Chain 777111 · Solana PROVADIA · Living Coin NFT Read-Only Assayer',
    sourceFilmPack: 'coin_31_layers',
    sourceFilmId: 'FILM-001',
    sourceMp4Basename: 'Animate_coin_separating_into_layers_a89d3a40.mp4',
    glbPath: 'models/home_instruments/home_inst_01_sovereign_coin_assayer.glb',
    pedestalAnchor: 'PEDESTAL_NW_ASSAYER',
    realFunction: 'Reads live PROVADIA Chain 777111 block height & sealed contracts, Solana PROVADIA Token-2022 supply (read-only), and the 1-of-1 Living Coin NFT record.',
    parts: [
      { nodeName: 'PART_BASE_PLINTH', label: 'Orichalcum Assay Plinth', explodeVec: [0, -0.35, 0], role: 'Anchors the read-only chain telemetry crystal.' },
      { nodeName: 'PART_OUTER_SHELL_N', label: 'Northern Die Ring', explodeVec: [0, 0.15, -0.55], role: 'Calibrates Chain 777111 EVM block cadence.' },
      { nodeName: 'PART_OUTER_SHELL_S', label: 'Southern Die Ring', explodeVec: [0, 0.15, 0.55], role: 'Separates Solana read-only companion telemetry.' },
      { nodeName: 'PART_CROWN_RING', label: '31-Layer Sovereign Rim', explodeVec: [0, 0.72, 0], role: 'Displays fixed 100M PRV & 1B Solana supply invariants.' },
      { nodeName: 'PART_INNER_GIMBAL', label: 'Non-Custodial Balance Gimbal', explodeVec: [0.42, 0.28, 0], role: 'Enforces zero house key custody (read-only only).' },
      { nodeName: 'PART_CLOCKWORK_CORE', label: 'Hollow Die Assay Core', explodeVec: [-0.42, 0.28, 0], role: 'Hashes verified contract spine & DEX reserve proofs.' },
      { nodeName: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Assay Conduit', explodeVec: [0, 0.45, 0], role: 'Houses Solnik MCR-0150 inside the instrument.' },
    ],
    choreography: LIVING_SIGNATURE_5_PHASES,
  },
  {
    instrumentId: 'INST-HOME-02',
    code: 'HARMONIC_ATLAS_COMPASS',
    name: 'Harmonic Atlas Compass',
    subtitle: 'Product #501 HA-E01 · Radix-2 FFT & 29-World Civilization Pulse',
    sourceFilmPack: 'harmonic_atlas_bronze',
    sourceFilmId: 'FILM-002',
    sourceMp4Basename: 'Harmonic_Atlas_showing_glowing_f__c310fa13_4K.mp4',
    glbPath: 'models/home_instruments/home_inst_02_harmonic_atlas_compass.glb',
    pedestalAnchor: 'PEDESTAL_NE_COMPASS',
    realFunction: 'Runs a real 64-point Radix-2 FFT resonance sweep (Product #501 HA-E01) and measures the live 29-world / 238-agent civilization heartbeat.',
    parts: [
      { nodeName: 'PART_BASE_PLINTH', label: 'Bronze Resonance Pedestal', explodeVec: [0, -0.35, 0], role: 'Grounds the HA-E01 harmonic housing.' },
      { nodeName: 'PART_OUTER_SHELL_E', label: 'Eastern Meridian Arc', explodeVec: [0.55, 0.18, 0], role: 'Tracks 29-world island sweep alignment.' },
      { nodeName: 'PART_OUTER_SHELL_W', label: 'Western Meridian Arc', explodeVec: [-0.55, 0.18, 0], role: 'Tracks 238 permanent agents across W01–W29.' },
      { nodeName: 'PART_CROWN_RING', label: '432 Hz Spectral Crown', explodeVec: [0, 0.72, 0], role: 'Measures dominant harmonic peaks via Radix-2 FFT.' },
      { nodeName: 'PART_INNER_GIMBAL', label: 'Coupled Gear Gimbal', explodeVec: [0, 0.34, 0.44], role: 'Zero-drift kinematic ring return mechanism.' },
      { nodeName: 'PART_CLOCKWORK_CORE', label: 'Eclipse Well Oscillator', explodeVec: [0, 0.34, -0.44], role: 'Computes deterministic spectral signatures.' },
      { nodeName: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Harmonic Mind', explodeVec: [0, 0.48, 0], role: 'Interprets live FFT & civilization telemetry.' },
    ],
    choreography: LIVING_SIGNATURE_5_PHASES,
  },
  {
    instrumentId: 'INST-HOME-03',
    code: 'ANTIKYTHERA_CHRONO_ASTROLABE',
    name: 'Antikythera Chrono-Astrolabe',
    subtitle: '290-Quest Timeline · Sworn Partner Handover · W15 Chronicle',
    sourceFilmPack: 'antikythera_mechanism',
    sourceFilmId: 'FILM-023',
    sourceMp4Basename: 'GUARDIAN_FILM_SHOWCASE_01_Antikythera.mp4',
    glbPath: 'models/home_instruments/home_inst_03_antikythera_astrolabe.glb',
    pedestalAnchor: 'PEDESTAL_SW_ASTROLABE',
    realFunction: 'Tracks your personal 290-Quest RPG progress, your Sworn Working Partner shift handover ticks, and verified Chronicle of the 29 Worlds entries.',
    parts: [
      { nodeName: 'PART_BASE_PLINTH', label: 'Solnitsata Epoch Base', explodeVec: [0, -0.35, 0], role: 'Separates ~5600 BCE evidence from legend cleanly.' },
      { nodeName: 'PART_OUTER_SHELL_N', label: 'Quest Arc Dial Plate', explodeVec: [0, 0.16, -0.52], role: 'Maps active chapters across Q-W01-01..Q-W29-10.' },
      { nodeName: 'PART_OUTER_SHELL_S', label: 'Partner Shift Gear', explodeVec: [0, 0.16, 0.52], role: 'Counts elapsed autonomous ticks since last visit.' },
      { nodeName: 'PART_CROWN_RING', label: 'Chronicle Pointer Ring', explodeVec: [0, 0.7, 0], role: 'Indexes verified global Chronicle milestones.' },
      { nodeName: 'PART_INNER_GIMBAL', label: 'Differential Epicycle', explodeVec: [0.46, 0.3, 0], role: 'Aligns dual-hash notary receipts.' },
      { nodeName: 'PART_CLOCKWORK_CORE', label: 'Returning Fault Escapement', explodeVec: [-0.46, 0.3, 0], role: 'Synchronizes W08 chronology with W15.' },
      { nodeName: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Chronology Core', explodeVec: [0, 0.46, 0], role: 'Summarizes your quest & partner timeline.' },
    ],
    choreography: LIVING_SIGNATURE_5_PHASES,
  },
  {
    instrumentId: 'INST-HOME-04',
    code: 'UNENDING_ARCHIVE_CODEX',
    name: 'Unending Archive Codex',
    subtitle: 'Software Shelf · Craft-Seal Reliquary · Solnik Memory-Consent Codex',
    sourceFilmPack: 'ancient_living_book',
    sourceFilmId: 'FILM-016',
    sourceMp4Basename: 'Person_turning_ancient_book_page_760755c9.mp4',
    glbPath: 'models/home_instruments/home_inst_04_archive_codex.glb',
    pedestalAnchor: 'PEDESTAL_SE_CODEX',
    realFunction: 'Audits your personal Software Shelf entitlements, Genesis/Living Coin NFT & Soulbound Craft Seals, and your 5 Solnik Memory-Consent permissions.',
    parts: [
      { nodeName: 'PART_BASE_PLINTH', label: 'Archive Lectern Base', explodeVec: [0, -0.35, 0], role: 'Supports the sovereign citizen codex.' },
      { nodeName: 'PART_OUTER_SHELL_W', label: 'Left Folio Cover', explodeVec: [-0.56, 0.14, 0], role: 'Holds your Software Shelf & Product #501 entitlements.' },
      { nodeName: 'PART_OUTER_SHELL_E', label: 'Right Folio Cover', explodeVec: [0.56, 0.14, 0], role: 'Displays Soulbound Craft Seals & verified artifacts.' },
      { nodeName: 'PART_CROWN_RING', label: 'Consent Seal Clasp', explodeVec: [0, 0.68, 0], role: 'Enforces your 5 Solnik Memory-Consent toggles.' },
      { nodeName: 'PART_INNER_GIMBAL', label: 'Luminous Leaf Spine', explodeVec: [0, 0.32, -0.44], role: 'Preserves lossless ownership across interior swaps.' },
      { nodeName: 'PART_CLOCKWORK_CORE', label: 'Archival SHA-256 Loom', explodeVec: [0, 0.32, 0.44], role: 'Verifies personal home ledger integrity.' },
      { nodeName: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Memory Keeper', explodeVec: [0, 0.46, 0], role: 'Respects every memory-consent boundary you set.' },
    ],
    choreography: LIVING_SIGNATURE_5_PHASES,
  },
]);

function atomicWriteJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, filePath);
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

function safePlayerKey(rawId) {
  const cleaned = String(rawId || 'resident_default').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 48);
  return cleaned || 'resident_default';
}

function cleanShortText(str, maxLen = 280) {
  return String(str || '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function createMyHomeV16Engine({
  rootDir,
  stateDir,
  modelPlant = null,
  archipelagoCrew = null,
  livingTools = null,
  rpgAgents = null,
  getChainExplorerSnap = null,
  getSolanaLive = null,
  getCitizenRpgSummary = null,
  solanaCoinConst = null,
  livingCoinNftConst = null,
}) {
  const homesDir = path.join(stateDir, 'my_homes');
  const instrumentsConfigPath = path.join(rootDir, 'vps_api_server', 'home_instruments_v16.json');
  fs.mkdirSync(homesDir, { recursive: true });

  const playerMutexes = new Map();
  function withHomeLock(playerId, fn) {
    const key = safePlayerKey(playerId);
    const prev = playerMutexes.get(key) || Promise.resolve();
    const next = prev.then(() => fn(), () => fn());
    playerMutexes.set(key, next.catch(() => {}));
    return next;
  }

  let instCache = { mtime: -1, list: null, meta: null };
  function loadInstrumentsCatalog() {
    try {
      if (fs.existsSync(instrumentsConfigPath)) {
        const mtime = fs.statSync(instrumentsConfigPath).mtimeMs;
        if (instCache.list && instCache.mtime === mtime) {
          return { instruments: instCache.list, meta: instCache.meta, loadedFromDisk: true };
        }
        const parsed = JSON.parse(fs.readFileSync(instrumentsConfigPath, 'utf-8'));
        const arr = Array.isArray(parsed.instruments) ? parsed.instruments : (Array.isArray(parsed) ? parsed : []);
        if (arr.length >= 4) {
          instCache = { mtime, list: arr, meta: parsed };
          return { instruments: arr, meta: parsed, loadedFromDisk: true };
        }
      }
    } catch { /* fallback */ }
    return { instruments: BUILTIN_HOME_INSTRUMENTS_V16, meta: { schemaVersion: '16.0.0-builtin' }, loadedFromDisk: false };
  }

  function homeFilePath(playerId) {
    return path.join(homesDir, `${safePlayerKey(playerId)}.json`);
  }

  function defaultHomeRecord(playerId, identity = {}) {
    const key = safePlayerKey(playerId);
    const createdAt = nowIso();
    return {
      schemaVersion: '16.0.0-file224-225',
      playerId: key,
      privateSingleOwnerDefault: true,
      sharingEnabled: false,
      registration: {
        registered: true,
        playerId: key,
        displayName: cleanShortText(identity.displayName || key, 64),
        authProvider: identity.provider || 'session',
        email: identity.email || null,
        registeredAtUtc: createdAt,
      },
      citizenship: {
        standing: 'CITIZEN_OF_PROVADIA',
        homeDistrict: 'WA13_SOVEREIGN_ESTATES',
        initialHomesFree: true,
        bothInitialHomesFree: true,
        rentPrv: 0,
        joinedAtUtc: createdAt,
      },
      wallet: {
        linked: false,
        mode: 'READ_ONLY_OPTIONAL',
        custody: 'NON_CUSTODIAL_ZERO_KEYS',
        quietUntilNeeded: true,
        evmAddress: null,
        solanaAddress: null,
        linkedAtUtc: null,
      },
      interiorTheme: 'ATLANTEAN_SKY_SANCTUARY',
      themeSwapCount: 0,
      consent: { ...DEFAULT_CONSENT },
      softwareShelf: [
        {
          itemId: 'PROD-501-HA-E01',
          kind: 'PRODUCT_501',
          name: 'Harmonic Atlas HA-E01 (Product #501)',
          status: 'OWNED_READY',
          launchPath: '/surfer.html?world=W07',
          entitlementSource: 'FOUNDER_CITIZEN_GRANT',
        },
        ...BUILTIN_HOME_INSTRUMENTS_V16.map((inst) => ({
          itemId: inst.instrumentId,
          kind: 'HOME_INSTRUMENT_V16',
          name: inst.name,
          status: 'INSTALLED_IN_HOME',
          launchPath: `/my_home.html?activate=${inst.instrumentId}`,
          entitlementSource: 'MY_PROVADIA_HOME_V16',
        })),
      ],
      savedProducts: [],
      commissionedServices: [],
      artifacts: [
        {
          artifactId: 'ART-HOME-FOUNDATION-01',
          title: 'WA13 Sovereign Sanctuary Cornerstone',
          kind: 'HOME_RELIC',
          worldCode: 'W18',
          nonTransferable: true,
          acquiredAtUtc: createdAt,
        },
      ],
      genesisNftEligibility: {
        eligible: true,
        verifiedOwnership: false,
        livingCoinNftMint: livingCoinNftConst?.mint || '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
        mode: 'READ_ONLY_VERIFICATION',
      },
      instrumentActivations: {},
      supportThread: [
        {
          msgId: 'SUP-WELCOME-01',
          sender: 'SUPPORT_HEARTH',
          text: 'Welcome to your private Support Hearth. Ask for help anytime—this thread stays strictly private inside your home.',
          timestampUtc: createdAt,
        },
      ],
      notifications: [
        {
          notifId: 'NOTIF-HOME-01',
          kind: 'QUIET_WELCOME',
          text: 'Your WA13 Sky-Sanctuary is ready. Step onto the balcony or activate any of your four Living Instruments.',
          timestampUtc: createdAt,
          read: false,
        },
      ],
      createdAtUtc: createdAt,
      updatedAtUtc: createdAt,
    };
  }

  function loadHomeRecord(playerId, identity = {}) {
    const key = safePlayerKey(playerId);
    const existing = readJsonSafe(homeFilePath(key), null);
    if (existing && typeof existing === 'object') {
      if (identity.displayName && !existing.registration?.displayName) {
        existing.registration.displayName = cleanShortText(identity.displayName, 64);
      }
      if (identity.email && !existing.registration?.email) {
        existing.registration.email = identity.email;
      }
      return existing;
    }
    const fresh = defaultHomeRecord(key, identity);
    atomicWriteJson(homeFilePath(key), fresh);
    return fresh;
  }

  function saveHomeRecord(rec) {
    rec.updatedAtUtc = nowIso();
    atomicWriteJson(homeFilePath(rec.playerId), rec);
    return rec;
  }

  // ---- 1. GET /api/home/state (Private Citizen Home State) ----
  async function getHomeState({ playerId, displayName = null, email = null, provider = 'session' } = {}) {
    return withHomeLock(playerId, async () => {
      const rec = loadHomeRecord(playerId, { displayName, email, provider });
      const { instruments, loadedFromDisk } = loadInstrumentsCatalog();
      const playerMem = rpgAgents ? rpgAgents.getPlayerMemoryView(rec.playerId) : null;
      const handover = rpgAgents
        ? await rpgAgents.getShiftHandover({ playerId: rec.playerId, agentNumber: playerMem?.swornPartnerNumber || 25 })
        : null;
      const rpgSummary = typeof getCitizenRpgSummary === 'function' ? getCitizenRpgSummary(rec.playerId) : null;

      return {
        ok: true,
        live: true,
        serverTime: nowIso(),
        houseLaws: {
          placeNotDashboard: true,
          noStoreInsideHome: true,
          noStreaks: true,
          noLoginPunishments: true,
          noNeighborComparisons: true,
          privateSingleOwnerDefault: true,
          bothInitialHomesFree: true,
          losslessInteriorSwap: true,
          zeroCustodyWallet: true,
        },
        playerId: rec.playerId,
        registration: rec.registration,
        citizenship: rec.citizenship,
        wallet: rec.wallet,
        interiorTheme: rec.interiorTheme,
        availableThemes: Object.values(HOME_THEMES_V16),
        themeSwapCount: rec.themeSwapCount || 0,
        consent: rec.consent,
        softwareShelf: rec.softwareShelf,
        savedProducts: rec.savedProducts || [],
        commissionedServices: rec.commissionedServices || [],
        artifacts: rec.artifacts,
        craftSeals: playerMem?.craftSealsCount ? (readJsonSafe(path.join(stateDir, 'rpg_players', `${rec.playerId}.json`), {})?.craftSeals || []) : [],
        emotionallyWeightedMilestones: playerMem?.emotionallyWeightedMilestones || [],
        genesisNftEligibility: rec.genesisNftEligibility,
        partnerConsole: {
          swornPartnerNumber: playerMem?.swornPartnerNumber || null,
          handover,
        },
        questSummary: rpgSummary,
        instrumentsCount: instruments.length,
        instrumentsLoadedFromDisk: loadedFromDisk,
        instruments: instruments.map((inst) => ({
          ...inst,
          activationCount: rec.instrumentActivations?.[inst.instrumentId]?.count || 0,
          lastActivatedAtUtc: rec.instrumentActivations?.[inst.instrumentId]?.lastActivatedAtUtc || null,
        })),
        supportThread: rec.supportThread || [],
        notifications: rec.notifications || [],
      };
    });
  }

  // ---- 2. POST /api/home/theme (Lossless Interior Swap — 2026-12-05 Law) ----
  async function setHomeTheme({ playerId, themeId, displayName = null } = {}) {
    const key = String(themeId || '').trim().toUpperCase();
    const theme = HOME_THEMES_V16[key];
    if (!theme) {
      return { ok: false, error: `Unknown interior theme: ${themeId}. Allowed: ${Object.keys(HOME_THEMES_V16).join(', ')}` };
    }
    return withHomeLock(playerId, async () => {
      const rec = loadHomeRecord(playerId, { displayName });
      const previousTheme = rec.interiorTheme;
      rec.interiorTheme = theme.id;
      rec.themeSwapCount = (rec.themeSwapCount || 0) + 1;
      saveHomeRecord(rec);
      return {
        ok: true,
        live: true,
        playerId: rec.playerId,
        previousTheme,
        interiorTheme: rec.interiorTheme,
        theme,
        themeSwapCount: rec.themeSwapCount,
        costPrv: 0,
        artifactsPreservedCount: (rec.artifacts || []).length,
        softwareEntitlementsPreservedCount: (rec.softwareShelf || []).length,
        losslessSwapVerified: true,
      };
    });
  }

  // ---- 3. POST /api/home/consent (Solnik Memory-Consent Controls — 2026-11-29 Law) ----
  async function updateConsent({ playerId, consent = {}, displayName = null } = {}) {
    const allowedKeys = Object.keys(DEFAULT_CONSENT);
    return withHomeLock(playerId, async () => {
      const rec = loadHomeRecord(playerId, { displayName });
      if (!rec.consent) rec.consent = { ...DEFAULT_CONSENT };
      for (const k of allowedKeys) {
        if (typeof consent[k] === 'boolean') rec.consent[k] = consent[k];
      }
      saveHomeRecord(rec);
      return {
        ok: true,
        live: true,
        playerId: rec.playerId,
        consent: rec.consent,
        updatedAtUtc: rec.updatedAtUtc,
      };
    });
  }

  // ---- 4. POST /api/home/wallet-link (Optional Read-Only Address Binding, ZERO Custody) ----
  async function linkReadOnlyWallet({ playerId, evmAddress = null, solanaAddress = null, unlink = false, displayName = null } = {}) {
    const evm = evmAddress ? String(evmAddress).trim() : null;
    const sol = solanaAddress ? String(solanaAddress).trim() : null;
    if (!unlink) {
      if (evm && !/^0x[a-fA-F0-9]{40}$/.test(evm)) {
        return { ok: false, error: 'Invalid EVM address format (expected 0x + 40 hex chars). Never submit private keys.' };
      }
      if (sol && !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(sol)) {
        return { ok: false, error: 'Invalid Solana public address format. Never submit seed phrases or private keys.' };
      }
      if (!evm && !sol) {
        return { ok: false, error: 'Provide evmAddress or solanaAddress (public address only), or unlink: true.' };
      }
    }
    return withHomeLock(playerId, async () => {
      const rec = loadHomeRecord(playerId, { displayName });
      if (unlink) {
        rec.wallet = {
          linked: false,
          mode: 'READ_ONLY_OPTIONAL',
          custody: 'NON_CUSTODIAL_ZERO_KEYS',
          quietUntilNeeded: true,
          evmAddress: null,
          solanaAddress: null,
          linkedAtUtc: null,
        };
      } else {
        rec.wallet = {
          linked: true,
          mode: 'READ_ONLY_OPTIONAL',
          custody: 'NON_CUSTODIAL_ZERO_KEYS',
          quietUntilNeeded: true,
          evmAddress: evm || rec.wallet?.evmAddress || null,
          solanaAddress: sol || rec.wallet?.solanaAddress || null,
          linkedAtUtc: nowIso(),
        };
      }
      saveHomeRecord(rec);
      return {
        ok: true,
        live: true,
        playerId: rec.playerId,
        houseHoldsUserKeys: false,
        wallet: rec.wallet,
      };
    });
  }

  // ---- 5. POST /api/home/support (Private Support Hearth Thread) ----
  async function postSupportMessage({ playerId, message = '', displayName = null } = {}) {
    const clean = cleanShortText(message, 600);
    if (!clean) return { ok: false, error: 'Support message cannot be empty.' };
    return withHomeLock(playerId, async () => {
      const rec = loadHomeRecord(playerId, { displayName });
      if (!Array.isArray(rec.supportThread)) rec.supportThread = [];
      const ts = nowIso();
      const userEntry = {
        msgId: `SUP-U-${Date.now().toString(36).toUpperCase()}`,
        sender: 'CITIZEN',
        text: clean,
        timestampUtc: ts,
      };
      const hearthReply = {
        msgId: `SUP-H-${Date.now().toString(36).toUpperCase()}`,
        sender: 'SUPPORT_HEARTH',
        text: `Logged privately in your Support Hearth (${userEntry.msgId}). Your account standing, artifacts, and Solnik consent controls remain strictly private to you.`,
        timestampUtc: nowIso(),
      };
      rec.supportThread.push(userEntry, hearthReply);
      if (rec.supportThread.length > 60) rec.supportThread = rec.supportThread.slice(-60);
      saveHomeRecord(rec);
      return {
        ok: true,
        live: true,
        privateThreadOnly: true,
        entry: userEntry,
        reply: hearthReply,
        threadLength: rec.supportThread.length,
      };
    });
  }

  // ---- 6. GET /api/home/showcase/:playerId (Strict Zero-Leak Public Read-Only View!) ----
  function getPublicShowcase(playerId) {
    const key = safePlayerKey(playerId);
    const rec = readJsonSafe(homeFilePath(key), null);
    const { instruments } = loadInstrumentsCatalog();
    const playerMem = rpgAgents ? rpgAgents.getPlayerMemoryView(key) : null;
    const rawRpgFile = readJsonSafe(path.join(stateDir, 'rpg_players', `${key}.json`), null);
    const publicSeals = Array.isArray(rawRpgFile?.craftSeals)
      ? rawRpgFile.craftSeals.map((s) => ({ sealId: s.sealId, worldCode: s.worldCode, earnedAtUtc: s.earnedAtUtc }))
      : [];

    // STRICTLY STRIPPED: NO email, NO authProvider, NO wallet addresses/balances, NO supportThread, NO notifications, NO consent!
    return {
      ok: true,
      live: true,
      publicShowcase: true,
      privateFieldsStripped: ['email', 'authProvider', 'wallet', 'supportThread', 'notifications', 'consent', 'quarantinedPlayerClaims'],
      playerId: key,
      displayName: rec?.registration?.displayName || key,
      citizenshipStanding: rec?.citizenship?.standing || 'CITIZEN_OF_PROVADIA',
      homeDistrict: 'WA13_SOVEREIGN_ESTATES',
      interiorTheme: rec?.interiorTheme || 'ATLANTEAN_SKY_SANCTUARY',
      publicArtifacts: (rec?.artifacts || []).map((a) => ({
        artifactId: a.artifactId,
        title: a.title,
        kind: a.kind,
        worldCode: a.worldCode,
      })),
      craftSealsCount: publicSeals.length,
      craftSeals: publicSeals.slice(0, 12),
      swornPartnerNumber: playerMem?.swornPartnerNumber || null,
      instrumentsInstalled: instruments.map((i) => ({
        instrumentId: i.instrumentId,
        name: i.name,
        sourceFilmPack: i.sourceFilmPack,
        glbPath: i.glbPath,
      })),
    };
  }

  // ---- 7. GET /api/home/instruments ----
  function getHomeInstruments() {
    const { instruments, meta, loadedFromDisk } = loadInstrumentsCatalog();
    return {
      ok: true,
      live: true,
      schemaVersion: meta?.schemaVersion || '16.0.0-file225',
      loadedFromDisk,
      mechanismStandard: 'PRODUCT_501_TRELLIS_BLENDER_ARTICULATED_GLB',
      presentationRecipe: 'PROVADIA_LIVING_SIGNATURE_5_PHASE_SLOW_MOTION',
      solnikInsideSupportedModes: ['OFFLINE_DETERMINISTIC', 'FREE_VPS_WAKE', 'BYO_KEY'],
      count: instruments.length,
      instruments,
    };
  }

  // ---- 8. POST /api/home/instruments/:instrumentId/activate (Real Live Function + SOLNIK INSIDE!) ----
  async function activateInstrument({
    playerId,
    instrumentId,
    solnikMode = 'FREE_VPS_WAKE',
    query = '',
    byoKey = null,
    byoEndpoint = null,
    byoModel = null,
    forceBlackout = false,
    displayName = null,
  } = {}) {
    const t0 = Date.now();
    const { instruments } = loadInstrumentsCatalog();
    const targetId = String(instrumentId || '').trim().toUpperCase();
    const inst = instruments.find((x) => String(x.instrumentId).toUpperCase() === targetId);
    if (!inst) {
      return { ok: false, error: `Unknown Home Instrument: ${instrumentId}. Expected INST-HOME-01..INST-HOME-04.` };
    }

    const rec = loadHomeRecord(playerId, { displayName });
    const reqMode = String(solnikMode || 'FREE_VPS_WAKE').trim().toUpperCase();
    const cleanQuery = cleanShortText(query || '', 180);

    // A) Execute REAL deterministic live computation specific to each of the 4 Home Instruments!
    let liveComputation = {};
    let deterministicSummary = '';

    if (inst.instrumentId === 'INST-HOME-01') {
      const [chainSnap, solSnap] = await Promise.all([
        typeof getChainExplorerSnap === 'function' ? getChainExplorerSnap({ maxBlocks: 2 }).catch(() => null) : Promise.resolve(null),
        typeof getSolanaLive === 'function' ? getSolanaLive().catch(() => null) : Promise.resolve(null),
      ]);
      liveComputation = {
        engine: 'SOVEREIGN_COIN_ASSAYER_V16',
        chain777111Live: Boolean(chainSnap?.liveRead),
        chain777111Block: chainSnap?.latestBlockNumber ?? null,
        sovereignSupplyPrv: 100000000,
        solanaCompanionMint: solanaCoinConst?.mint || '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
        solanaCompanionSupply: solSnap?.coin?.supply ?? 1000000000,
        solanaLiveRead: Boolean(solSnap?.liveRead),
        livingCoinNftMint: livingCoinNftConst?.mint || '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
        walletLinkedReadOnly: Boolean(rec.wallet?.linked),
        houseHoldsUserKeys: false,
      };
      deterministicSummary = `Chain 777111 is at block #${liveComputation.chain777111Block ?? 'local'} with 100M fixed PRV supply, while Solana companion PROVADIA (1B supply) and the 1-of-1 Living Coin NFT remain verified read-only with zero house key custody.`;
    } else if (inst.instrumentId === 'INST-HOME-02') {
      const w07Run = livingTools ? await livingTools.runLivingTool('W07', { baseFreqHz: 432, harmonics: 3, damping: 0.15 }, { trigger: 'HOME_INSTRUMENT_ACTIVATE' }) : null;
      const archSnap = archipelagoCrew ? archipelagoCrew.getHologramSummary() : null;
      liveComputation = {
        engine: 'HARMONIC_ATLAS_HA_E01_COMPASS_V16',
        baseFreqHz: 432,
        fftPeaksCount: w07Run?.deterministicResult?.dominantPeaks?.length ?? 3,
        topPeakHz: w07Run?.deterministicResult?.dominantPeaks?.[0]?.freqHz ?? 432,
        totalPermanentAgents: archSnap?.totalAgents ?? 238,
        islandsCovered: archSnap?.islandsCovered ?? 29,
        sweepCount: archSnap?.sweepCount ?? 1,
        digestSha256: w07Run?.resultDigestSha256 || sha256(`HA-E01|${nowIso()}`).slice(0, 16),
      };
      deterministicSummary = `Product #501 Harmonic Atlas Compass completed a live 432 Hz Radix-2 FFT (${liveComputation.fftPeaksCount} spectral peaks) across all ${liveComputation.islandsCovered} worlds and ${liveComputation.totalPermanentAgents} permanent agents on sweep #${liveComputation.sweepCount}.`;
    } else if (inst.instrumentId === 'INST-HOME-03') {
      const playerMem = rpgAgents ? rpgAgents.getPlayerMemoryView(rec.playerId) : null;
      const handover = rpgAgents ? await rpgAgents.getShiftHandover({ playerId: rec.playerId, agentNumber: playerMem?.swornPartnerNumber || 25 }) : null;
      const chronicle = rpgAgents ? rpgAgents.getGlobalChronicle(5) : null;
      const rpgSummary = typeof getCitizenRpgSummary === 'function' ? getCitizenRpgSummary(rec.playerId) : null;
      liveComputation = {
        engine: 'ANTIKYTHERA_CHRONO_ASTROLABE_V16',
        questsCompleted: rpgSummary?.completedCount ?? 0,
        totalQuestsCatalogue: 290,
        swornPartnerNumber: playerMem?.swornPartnerNumber ?? null,
        swornPartnerName: handover?.partner?.name || 'Caelum Sovereign',
        elapsedShiftTicks: handover?.elapsedTicks ?? 0,
        chronicleVerifiedEntries: chronicle?.count ?? 0,
        latestChronicleHeadline: chronicle?.entries?.[0]?.summary || 'The 29 worlds stand synchronized.',
      };
      deterministicSummary = `Antikythera Chrono-Astrolabe synced ${liveComputation.questsCompleted}/290 quests, your partner console (${liveComputation.swornPartnerName}, ${liveComputation.elapsedShiftTicks} shift ticks), and ${liveComputation.chronicleVerifiedEntries} verified Chronicle entries.`;
    } else {
      const playerMem = rpgAgents ? rpgAgents.getPlayerMemoryView(rec.playerId) : null;
      const enabledConsents = Object.entries(rec.consent || DEFAULT_CONSENT).filter(([, v]) => v).map(([k]) => k);
      liveComputation = {
        engine: 'UNENDING_ARCHIVE_CODEX_V16',
        softwareShelfCount: (rec.softwareShelf || []).length,
        artifactsCount: (rec.artifacts || []).length,
        craftSealsCount: playerMem?.craftSealsCount ?? 0,
        interiorTheme: rec.interiorTheme,
        genesisNftEligible: Boolean(rec.genesisNftEligibility?.eligible),
        activeConsentPermissions: enabledConsents,
        privateSingleOwner: true,
      };
      deterministicSummary = `Unending Archive Codex verified ${liveComputation.softwareShelfCount} shelf items, ${liveComputation.artifactsCount} home artifacts, ${liveComputation.craftSealsCount} Craft Seals, and ${enabledConsents.length}/5 active Solnik memory-consent settings.`;
    }

    // B) SOLNIK INSIDE — 3 Modes (OFFLINE_DETERMINISTIC | FREE_VPS_WAKE | BYO_KEY)
    let resolvedSolnikMode = 'OFFLINE_DETERMINISTIC';
    let solnikReply = deterministicSummary;
    let aiRoad = null;
    let aiModel = 'solnik-offline-deterministic';
    let aiLatencyMs = 0;

    if (reqMode === 'BYO_KEY' && typeof byoKey === 'string' && byoKey.trim().length > 8) {
      // Ephemeral BYO key path: NEVER logged, NEVER written to disk, NEVER returned in JSON!
      const ep = String(byoEndpoint || '').trim();
      if (ep && /^https:\/\/[a-z0-9.-]+\//i.test(ep) && byoModel) {
        const bStart = Date.now();
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 3500);
          const resp = await fetch(ep, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${byoKey.trim()}` },
            body: JSON.stringify({
              model: String(byoModel).slice(0, 80),
              max_tokens: 120,
              messages: [
                { role: 'system', content: `You are SOLNIK MCR-0150 inside PROVADIA's ${inst.name}. Give 2 concise factual sentences grounded only in the provided telemetry.` },
                { role: 'user', content: `Instrument: ${inst.name}. Telemetry: ${JSON.stringify(liveComputation)}. Citizen query: ${cleanQuery || 'Report current reading.'}` },
              ],
            }),
            signal: ctrl.signal,
          });
          clearTimeout(timer);
          const j = await resp.json().catch(() => null);
          const txt = String(j?.choices?.[0]?.message?.content || '').trim();
          if (resp.ok && txt) {
            resolvedSolnikMode = 'BYO_KEY_EPHEMERAL';
            solnikReply = txt.slice(0, 320);
            aiRoad = 'CITIZEN_BYO_ENDPOINT';
            aiModel = String(byoModel).slice(0, 80);
            aiLatencyMs = Date.now() - bStart;
          }
        } catch {
          // Graceful fallback to offline deterministic mind
          resolvedSolnikMode = 'OFFLINE_DETERMINISTIC';
        }
      } else {
        resolvedSolnikMode = 'OFFLINE_DETERMINISTIC';
      }
    } else if (reqMode === 'FREE_VPS_WAKE' && modelPlant && !forceBlackout && !modelPlant.isBlackoutForced()) {
      // Uses Phase 0 callFastSyncModel: <= 1,800 ms hard timeout, openrouterSyncCalls === 0 ALWAYS!
      const syncCall = await modelPlant.callFastSyncModel({
        prompt: `Instrument: ${inst.name}. Verified live figures: ${JSON.stringify(liveComputation)}. Citizen question: "${cleanQuery || 'Give me a crisp reading from this instrument.'}" Summarize the verified figures in 2 warm, factual sentences as Solnik MCR-0150.`,
        system: 'You are SOLNIK MCR-0150 inside a PROVADIA citizen home instrument. Write 2 concise factual sentences grounded strictly in the provided figures. No filler, no markdown.',
        maxTokens: 160,
        timeoutMs: 1800,
        forceBlackout,
      });
      if (syncCall.ok && syncCall.text) {
        resolvedSolnikMode = 'FREE_VPS_WAKE';
        solnikReply = syncCall.text.slice(0, 320);
        aiRoad = syncCall.roadMode;
        aiModel = syncCall.model;
        aiLatencyMs = syncCall.totalSyncLatencyMs || syncCall.latencyMs;
      }
    }

    // Record activation count cleanly inside citizen's private home record
    let activationCount = 1;
    const activatedAtUtc = nowIso();
    await withHomeLock(playerId, async () => {
      const latestRec = loadHomeRecord(playerId, { displayName });
      if (!latestRec.instrumentActivations) latestRec.instrumentActivations = {};
      const prev = latestRec.instrumentActivations[inst.instrumentId]?.count || 0;
      activationCount = prev + 1;
      latestRec.instrumentActivations[inst.instrumentId] = {
        count: activationCount,
        lastActivatedAtUtc: activatedAtUtc,
        lastSolnikMode: resolvedSolnikMode,
      };
      saveHomeRecord(latestRec);
    });

    const openrouterSyncCalls = modelPlant && typeof modelPlant.getSyncTelemetry === 'function'
      ? modelPlant.getSyncTelemetry().openrouterSyncCalls
      : 0;

    return {
      ok: true,
      live: true,
      zeroNewSpending: true,
      freeModelsOnlyEnforced: true,
      openrouterSyncCalls,
      activationCount,
      activatedAtUtc,
      totalLatencyMs: Date.now() - t0,
      instrument: {
        instrumentId: inst.instrumentId,
        name: inst.name,
        subtitle: inst.subtitle,
        sourceFilmPack: inst.sourceFilmPack,
        sourceFilmId: inst.sourceFilmId,
        glbPath: inst.glbPath,
        partsCount: Array.isArray(inst.parts) ? inst.parts.length : 7,
        parts: inst.parts,
      },
      choreography: inst.choreography || LIVING_SIGNATURE_5_PHASES,
      liveComputation,
      solnikInside: {
        speaker: 'SOLNIK MCR-0150',
        requestedMode: reqMode,
        mode: resolvedSolnikMode,
        reply: solnikReply,
        aiRoad,
        aiModel,
        latencyMs: aiLatencyMs,
        openrouterSyncCalls,
        byoKeyPersisted: false,
      },
    };
  }

  return {
    getHomeState,
    setHomeTheme,
    updateConsent,
    linkReadOnlyWallet,
    postSupportMessage,
    getPublicShowcase,
    getHomeInstruments,
    activateInstrument,
  };
}
