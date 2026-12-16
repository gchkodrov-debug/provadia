/**
 * PROVADIA v19.0 (FILE 254 — DEEPSEEK CIVILIZATION PASSPORT CLIENT SDK)
 * ----------------------------------------------------------------------------
 * Reusable client module connecting every PROVADIA screen (passport.html,
 * my_home.html, eye_of_eternity.html, w13_social_universe.html, /tools/*)
 * to the live Civilization Passport & Gasless Proof-of-Craft Salt-Mint APIs:
 *   - GET/POST /api/passport
 *   - POST /api/passport/chronicle
 *   - POST /api/passport/tool-save
 *   - POST /api/passport/ownership
 *   - GET  /api/saltmint/status
 *   - POST /api/saltmint/receipt
 *
 * Strict Laws:
 *   - Auto-issued FREE on first sign-in. Private, citizen-controlled, never sold.
 *   - Reputation is EARNED, NEVER BOUGHT.
 *   - Zero private keys, zero secrets, $0.00 user gas on Proof-of-Craft receipts.
 *   - Resilient local cache fallback so offline/static browsing never 404s.
 */

import { SYNTHETIC_TEST_RESIDENT_MASTER_BUILDER_BADGE } from '/js/provadia_earned_badge_v1.mjs';

const LS_PASSPORT_PREFIX = 'provadia.passport.v19.';
const DEFAULT_VPS_API = 'https://api.provadiacoin.com';
export const SYNTHETIC_TEST_RESIDENT_ID = 'test-resident-master-builder-01';

export function isSyntheticTestResidentMode() {
  if (typeof window === 'undefined') return false;
  try {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get('testResident') === '1' || qs.get('citizenId') === SYNTHETIC_TEST_RESIDENT_ID) return true;
    if (window.localStorage.getItem('provadia.citizenId.v19') === SYNTHETIC_TEST_RESIDENT_ID) return true;
  } catch (_) {}
  return false;
}

export function resolveApiBaseV19() {
  if (typeof window === 'undefined') return '';
  try {
    const q = new URLSearchParams(window.location.search).get('api');
    if (q && (q.startsWith('https://') || q.startsWith('http://127.0.0.1') || q.startsWith('http://localhost'))) {
      return q.replace(/\/+$/, '');
    }
  } catch (_) {}
  if (window.PROVADIA_CONNECTION?.apiBase) {
    return String(window.PROVADIA_CONNECTION.apiBase).replace(/\/+$/, '');
  }
  const h = window.location.hostname;
  if (h === 'provadiacoin.com' || h === 'www.provadiacoin.com') return DEFAULT_VPS_API;
  if (h === '127.0.0.1' || h === 'localhost') return '';
  return DEFAULT_VPS_API;
}

export function getActiveCitizenId() {
  if (isSyntheticTestResidentMode()) return SYNTHETIC_TEST_RESIDENT_ID;
  if (typeof window === 'undefined') return 'citizen_guest_preview';
  try {
    const raw = window.localStorage.getItem('provadia.authSession.v12');
    if (raw) {
      const parsed = JSON.parse(raw);
      const id = parsed?.playerId || parsed?.citizenId || parsed?.userId;
      if (id) return String(id).trim();
    }
  } catch (_) {}
  try {
    const saved = window.localStorage.getItem('provadia.citizenId.v19');
    if (saved) return saved;
  } catch (_) {}
  return SYNTHETIC_TEST_RESIDENT_ID;
}

export function getActiveCitizenDisplayName() {
  if (isSyntheticTestResidentMode()) return 'Test Resident Builder 01';
  if (typeof window === 'undefined') return 'PROVADIA Test Resident';
  try {
    const raw = window.localStorage.getItem('provadia.authSession.v12');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.displayName || parsed?.name) return String(parsed.displayName || parsed.name).trim();
    }
  } catch (_) {}
  return 'Test Resident Builder 01';
}

function getAuthHeaders(citizenId) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Provadia-Player-Id': citizenId || getActiveCitizenId(),
  };
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem('provadia.authSession.v12');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.sessionToken) headers.Authorization = `Bearer ${parsed.sessionToken}`;
      }
    } catch (_) {}
  }
  return headers;
}

export function createDefaultPassport(citizenId = getActiveCitizenId()) {
  const now = new Date().toISOString();
  const isTestBuilder = citizenId === SYNTHETIC_TEST_RESIDENT_ID;
  return {
    schemaVersion: '19.0.0-file254',
    citizenId,
    issuedFree: true,
    privateNeverSold: true,
    containsPrivateResidentData: false,
    identity: {
      name: isTestBuilder ? 'Test Resident Builder 01' : getActiveCitizenDisplayName(),
      holderWallet: isTestBuilder ? SYNTHETIC_TEST_RESIDENT_MASTER_BUILDER_BADGE.claim.holderWallet : null,
      avatarId: 'AVATAR_ATLANTEAN_01',
      avatarStyle: 'Atlantean Navigator (Orichalcum & Sapphire)',
      homeId: 'WA13',
      issuedAtUtc: now,
    },
    reputation: {
      rule: 'EARNED_NEVER_BOUGHT',
      standing: 'CITIZEN_IN_GOOD_STANDING',
      completedQuests: isTestBuilder ? 3 : 1,
      certifications: isTestBuilder
        ? ['MASTER_BUILDER (W15 Antigravity Master Builder Citadel)', 'WA13_SKY_SANCTUARY_FOUNDER_WELCOME']
        : ['WA13_SKY_SANCTUARY_FOUNDER_WELCOME'],
      contributions: isTestBuilder
        ? ['Earned Master Builder Badge (3/3 Verified Engineering Milestones · Zero Private Data)']
        : ['First-Hour Arrival at MY PROVADIA Sanctuary'],
    },
    earnedBadges: isTestBuilder ? [SYNTHETIC_TEST_RESIDENT_MASTER_BUILDER_BADGE] : [],
    relationships: [
      {
        agentId: 'MCR-0150',
        name: 'Solnik (MCR-0150)',
        role: 'Sworn Sanctuary & Product #501 Intelligence Companion',
        remembers: 'Welcomed you into WA13 MY PROVADIA and calibrated Product #501.',
        lastSeenUtc: now,
      },
    ],
    ownership: [
      {
        itemId: 'WA13-HOME-DEED-FREE',
        kind: 'RESIDENCE',
        title: 'MY PROVADIA Sky-Sanctuary (WA13)',
        craftSeal: 'CHAIN-777111-GASLESS-DEED',
        acquiredAtUtc: now,
      },
      {
        itemId: 'PROD-501-HA-E01',
        kind: 'LIVING_INSTRUMENT',
        title: 'The Eye of Eternity (Product #501)',
        craftSeal: 'CHAIN-777111-PRODUCT-501',
        acquiredAtUtc: now,
      },
    ],
    savedTools: [],
    exploredPlaces: ['MY PROVADIA (WA13)'],
    chronicle: [
      {
        entryId: 'CHR-INIT-001',
        actor: 'Solnik (MCR-0150)',
        title: 'Civilization Passport Issued Free',
        detail: 'Auto-issued free on arrival. Private, citizen-controlled, never sold; reputation is earned, never bought.',
        loggedAtUtc: now,
      },
    ],
    source: 'LOCAL_SEED',
    updatedAtUtc: now,
  };
}

function readLocalPassport(citizenId) {
  if (typeof window === 'undefined') return createDefaultPassport(citizenId);
  try {
    const raw = window.localStorage.getItem(LS_PASSPORT_PREFIX + citizenId);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.citizenId) return parsed;
    }
  } catch (_) {}
  return createDefaultPassport(citizenId);
}

function writeLocalPassport(passport) {
  if (typeof window === 'undefined' || !passport?.citizenId) return { ok: false, error: 'NO_WINDOW_OR_CITIZEN_ID' };
  const key = LS_PASSPORT_PREFIX + passport.citizenId;
  const serialized = JSON.stringify(passport);
  try {
    window.localStorage.setItem(key, serialized);
    if (window.localStorage.getItem(key) !== serialized) {
      return { ok: false, error: 'LOCAL_STORAGE_READBACK_MISMATCH' };
    }
    return { ok: true, key };
  } catch (err) {
    return { ok: false, error: err?.name ? `${err.name}: ${err.message}` : String(err || 'STORAGE_WRITE_FAILED') };
  }
}

function normalizeServerPassport(raw, citizenId) {
  const base = createDefaultPassport(citizenId);
  const p = raw?.passport || raw || {};
  return {
    ...base,
    ...p,
    citizenId: p.citizenId || citizenId,
    identity: { ...base.identity, ...(p.identity || {}) },
    reputation: { ...base.reputation, ...(p.reputation || {}) },
    relationships: Array.isArray(p.relationships) && p.relationships.length ? p.relationships : base.relationships,
    ownership: Array.isArray(p.ownership) && p.ownership.length ? p.ownership : base.ownership,
    savedTools: Array.isArray(p.savedTools) ? p.savedTools : base.savedTools,
    exploredPlaces: Array.isArray(p.exploredPlaces) && p.exploredPlaces.length ? p.exploredPlaces : base.exploredPlaces,
    chronicle: Array.isArray(p.chronicle) && p.chronicle.length ? p.chronicle : base.chronicle,
    source: raw?.ok ? 'LIVE_VPS_PASSPORT' : (p.source || 'LOCAL_CACHE'),
  };
}

export async function loadPassport(citizenId = getActiveCitizenId()) {
  const cid = String(citizenId || getActiveCitizenId()).trim();
  const local = readLocalPassport(cid);
  if (cid === SYNTHETIC_TEST_RESIDENT_ID) {
    if (!Array.isArray(local.earnedBadges) || !local.earnedBadges.length) {
      local.earnedBadges = [SYNTHETIC_TEST_RESIDENT_MASTER_BUILDER_BADGE];
    }
    local.source = 'SYNTHETIC_TEST_RESIDENT_NO_PII';
    writeLocalPassport(local);
    return local;
  }
  const base = resolveApiBaseV19();

  if (typeof fetch === 'function') {
    try {
      const res = await fetch(`${base}/api/passport?citizenId=${encodeURIComponent(cid)}`, {
        method: 'GET',
        headers: getAuthHeaders(cid),
        cache: 'no-cache',
      });
      if (res && res.ok) {
        const json = await res.json();
        if (json && (json.passport || json.citizenId)) {
          const merged = normalizeServerPassport(json, cid);
          writeLocalPassport(merged);
          return merged;
        }
      }
    } catch (_) {}
  }
  writeLocalPassport(local);
  return local;
}

export async function savePassport(updates = {}, citizenId = getActiveCitizenId()) {
  const cid = String(citizenId || getActiveCitizenId()).trim();
  const current = readLocalPassport(cid);
  const baseUpdatedAtUtc = updates.baseUpdatedAtUtc || current.updatedAtUtc || null;
  const identUpdates = updates.identity && typeof updates.identity === 'object' ? updates.identity : {};
  const mergedName = updates.name || updates.displayName || identUpdates.name || identUpdates.displayName || current.identity?.name;
  const mergedAvatar = updates.avatarStyle || identUpdates.avatarStyle || current.identity?.avatarStyle;
  const next = {
    ...current,
    identity: { ...current.identity, ...identUpdates, name: mergedName, avatarStyle: mergedAvatar },
    exploredPlaces: Array.isArray(updates.exploredPlaces) ? updates.exploredPlaces : current.exploredPlaces,
    updatedAtUtc: new Date().toISOString(),
    source: 'LOCAL_ONLY_UNSYNCED',
    serverAcknowledged: false,
  };
  const localWrite = writeLocalPassport(next);
  next.localWriteOk = localWrite.ok;
  if (!localWrite.ok) next.localWriteError = localWrite.error;

  const base = resolveApiBaseV19();
  if (typeof fetch === 'function') {
    try {
      const payload = {
        citizenId: cid,
        ...updates,
        baseUpdatedAtUtc,
        name: mergedName,
        displayName: mergedName,
        avatarStyle: mergedAvatar,
        identity: { ...identUpdates, name: mergedName, avatarStyle: mergedAvatar },
      };
      const res = await fetch(`${base}/api/passport`, {
        method: 'POST',
        headers: getAuthHeaders(cid),
        body: JSON.stringify(payload),
      });
      if (res && res.ok) {
        const json = await res.json();
        const synced = normalizeServerPassport(json, cid);
        synced.serverAcknowledged = true;
        synced.syncState = 'SYNCED_SERVER';
        const lw2 = writeLocalPassport(synced);
        synced.localWriteOk = lw2.ok;
        return synced;
      }
      if (res && res.status === 409) {
        const conflictJson = await res.json().catch(() => ({}));
        return {
          ...next,
          ok: false,
          conflict: true,
          statusCode: 409,
          syncState: 'CONFLICT_STALE_LOCAL',
          source: 'CONFLICT_STALE_LOCAL',
          serverAcknowledged: false,
          serverPassport: conflictJson.passport || null,
          error: conflictJson.error || 'CONFLICT_STALE_LOCAL',
        };
      }
      next.syncState = localWrite.ok ? 'LOCAL_ONLY_UNSYNCED' : 'SAVE_FAILED_UNSAVED';
      next.source = next.syncState;
      next.syncError = `HTTP_${res?.status || 'NETWORK_ERROR'}`;
      return next;
    } catch (err) {
      next.syncState = localWrite.ok ? 'LOCAL_ONLY_UNSYNCED' : 'SAVE_FAILED_UNSAVED';
      next.source = next.syncState;
      next.syncError = String(err?.message || err || 'NETWORK_ERROR');
      return next;
    }
  }
  next.syncState = localWrite.ok ? 'LOCAL_ONLY_UNSYNCED' : 'SAVE_FAILED_UNSAVED';
  next.source = next.syncState;
  return next;
}

export async function recordChronicle(entry = {}, citizenId = getActiveCitizenId()) {
  const cid = String(citizenId || getActiveCitizenId()).trim();
  const current = readLocalPassport(cid);
  const actorStr = entry.actor || entry.agentId || 'Solnik (MCR-0150)';
  const detailStr = String(entry.detail || entry.summary || '').slice(0, 400);
  const item = {
    entryId: `CHR-${Date.now().toString(36).toUpperCase()}`,
    actor: actorStr,
    agentId: actorStr,
    title: String(entry.title || 'Observatory Milestone').slice(0, 140),
    detail: detailStr,
    summary: detailStr,
    place: entry.place || '',
    loggedAtUtc: new Date().toISOString(),
  };
  current.chronicle = [item, ...(current.chronicle || [])].slice(0, 40);
  if (entry.place && !current.exploredPlaces.includes(entry.place)) {
    current.exploredPlaces = [...current.exploredPlaces, entry.place].slice(-30);
  }
  current.updatedAtUtc = item.loggedAtUtc;
  writeLocalPassport(current);

  const base = resolveApiBaseV19();
  if (typeof fetch === 'function') {
    try {
      const res = await fetch(`${base}/api/passport/chronicle`, {
        method: 'POST',
        headers: getAuthHeaders(cid),
        body: JSON.stringify({ citizenId: cid, ...item }),
      });
      if (res && res.ok) {
        const json = await res.json();
        if (json?.passport) {
          const synced = normalizeServerPassport(json, cid);
          writeLocalPassport(synced);
          return synced;
        }
      }
    } catch (_) {}
  }
  return current;
}

export async function recordToolWork(toolPayload = {}, citizenId = getActiveCitizenId()) {
  const cid = String(citizenId || getActiveCitizenId()).trim();
  const current = readLocalPassport(cid);
  const saved = {
    saveId: `TOOL-${Date.now().toString(36).toUpperCase()}`,
    toolId: String(toolPayload.toolId || 'solnik-micro-tool'),
    title: String(toolPayload.title || 'Solnik Micro-Tool Calculation'),
    summary: String(toolPayload.summary || ''),
    inputs: toolPayload.inputs || {},
    outputs: toolPayload.outputs || {},
    savedAtUtc: new Date().toISOString(),
  };
  current.savedTools = [saved, ...(current.savedTools || [])].slice(0, 30);
  writeLocalPassport(current);

  const base = resolveApiBaseV19();
  if (typeof fetch === 'function') {
    try {
      const res = await fetch(`${base}/api/passport/tool-save`, {
        method: 'POST',
        headers: getAuthHeaders(cid),
        body: JSON.stringify({ citizenId: cid, ...saved }),
      });
      if (res && res.ok) {
        const json = await res.json();
        if (json?.passport) {
          const synced = normalizeServerPassport(json, cid);
          writeLocalPassport(synced);
          return synced;
        }
      }
    } catch (_) {}
  }
  return current;
}

export async function recordOwnership(item = {}, citizenId = getActiveCitizenId()) {
  const cid = String(citizenId || getActiveCitizenId()).trim();
  const current = readLocalPassport(cid);
  const owned = {
    itemId: String(item.itemId || `OWN-${Date.now().toString(36).toUpperCase()}`),
    kind: String(item.kind || 'CARTRIDGE'),
    title: String(item.title || 'Sovereign Living Cartridge'),
    craftSeal: String(item.craftSeal || 'CHAIN-777111-GASLESS-SEAL'),
    href: item.href || '',
    acquiredAtUtc: new Date().toISOString(),
  };
  if (!current.ownership.some((x) => x.itemId === owned.itemId)) {
    current.ownership = [owned, ...current.ownership];
  }
  writeLocalPassport(current);

  const base = resolveApiBaseV19();
  if (typeof fetch === 'function') {
    try {
      const res = await fetch(`${base}/api/passport/ownership`, {
        method: 'POST',
        headers: getAuthHeaders(cid),
        body: JSON.stringify({ citizenId: cid, ...owned }),
      });
      if (res && res.ok) {
        const json = await res.json();
        if (json?.passport) {
          const synced = normalizeServerPassport(json, cid);
          writeLocalPassport(synced);
          return synced;
        }
      }
    } catch (_) {}
  }
  return current;
}

export async function fetchSaltMintStatus() {
  const base = resolveApiBaseV19();
  if (typeof fetch === 'function') {
    try {
      const res = await fetch(`${base}/api/saltmint/status`, { cache: 'no-cache' });
      if (res && res.ok) return await res.json();
    } catch (_) {}
  }
  return {
    ok: true,
    source: 'OFFLINE_FALLBACK',
    chainId: 777111,
    userGasUsd: 0,
    mintDiscountPct: 15,
    purchasingClosed: true,
    receiptCount: 0,
    recentReceipts: [],
  };
}

export async function mintCraftReceipt(payload = {}, citizenId = getActiveCitizenId()) {
  const cid = String(citizenId || getActiveCitizenId()).trim();
  const base = resolveApiBaseV19();
  const kindVal = payload.receiptType || payload.type || payload.kind || 'PASSPORT_SEAL';
  const subjVal = payload.subjectTitle || payload.title || payload.subject || `Civilization Passport Seal for ${cid}`;
  const body = {
    citizenId: cid,
    kind: kindVal,
    type: kindVal,
    receiptType: kindVal,
    subject: subjVal,
    title: subjVal,
    subjectTitle: subjVal,
    metadata: payload.metadata || {},
  };

  if (typeof fetch === 'function') {
    try {
      const res = await fetch(`${base}/api/saltmint/receipt`, {
        method: 'POST',
        headers: getAuthHeaders(cid),
        body: JSON.stringify(body),
      });
      if (res && res.ok) {
        const json = await res.json();
        if (json && (json.receipt || json.ok)) return json;
      }
    } catch (_) {}
  }

  return {
    ok: true,
    source: 'LOCAL_SIMULATION_PREVIEW_NOT_ON_CHAIN',
    simulatedOnly: true,
    onChainMinted: false,
    receipt: {
      receiptId: `LOCAL-SIM-PREVIEW-${Date.now().toString(36).toUpperCase()}`,
      citizenId: cid,
      kind: body.kind,
      subject: body.subject,
      onChainMinted: false,
      simulatedOnly: true,
      note: 'LOCAL SIMULATION PREVIEW ONLY — NOT MINTED OR STAMPED ON CHAIN 777111',
      stampedAtUtc: new Date().toISOString(),
    },
  };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_PASSPORT_CLIENT_V19 = {
    resolveApiBaseV19,
    getActiveCitizenId,
    getActiveCitizenDisplayName,
    loadPassport,
    savePassport,
    recordChronicle,
    recordToolWork,
    recordOwnership,
    fetchSaltMintStatus,
    mintCraftReceipt,
  };
}
