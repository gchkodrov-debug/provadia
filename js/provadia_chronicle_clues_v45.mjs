/**
 * PROVADIA TOTAL DEPLOYMENT v45.0.0 — Squad 4 Item 4
 * Two-Way Hidden Movie <-> RPG Chronicle Clues Client Engine (All 4 Clues)
 * Author: @eye-product-501 (paired with @homes-passports VPS API provadia_chronicle_clues_api_v45.mjs)
 *
 * Implements:
 *   - Clue 1 (DOOR_08_KNOCK_LOCK): [Two Knocks — Pause 800ms..1800ms — One Knock] on Door 08 (W01 & EP01)
 *     -> unlocks Umbrella Archive Whisper Chamber + Solnik/Ivo whisper dialogue + RPG HUD badge.
 *   - Clue 2 (RING_RESONANCE_432_528_336): Dual-Frequency Ring Resonance (432 Hz -> 528 Hz in W07 + 336 Hz in WA03)
 *     on CivilizationOrganismBus -> unlocks Hidden Gimbal Projection & Chronicle Lore Vault.
 *   - Clue 3 (STELE_4_AGENTS_QUEST): W15 Chronicle Stele at exact (-11.8, 2.4, 24.4) engraved with 4 sigils
 *     (#017 Tarek Vance W02, #025 Caelum Sovereign W02, #066 Seraphina Nautilus W08, #069 Soren Sovereign W08)
 *     -> checking in with all 4 completes Cross-World Chronicle Quest.
 *   - Clue 4 (TAG_419_WATCHER_SEAL): Brass marker Tag 419 (#tag-419-marker) beside Ivo v44 (EP01_THRESHOLD_ARCH / /the_arch/)
 *     -> triggers Ivo lore confession + awards non-monetary, non-transferable "Watcher of Tag 419" Seal in passport.html.
 *
 * Hard fences: $0.00 spend · zero secrets · zero UTF-8 BOM · non-monetary/non-transferable seals only.
 */

export const CHRONICLE_CLUES_VERSION = 'v45.0.0';

export const CHRONICLE_CLUE_IDS = Object.freeze({
  DOOR_08_KNOCK_LOCK: 'DOOR_08_KNOCK_LOCK',
  RING_RESONANCE_432_528_336: 'RING_RESONANCE_432_528_336',
  STELE_4_AGENTS_QUEST: 'STELE_4_AGENTS_QUEST',
  TAG_419_WATCHER_SEAL: 'TAG_419_WATCHER_SEAL',
});

export const DOOR_08_KNOCK_TIMING = Object.freeze({
  minDoubleKnockGapMs: 60,
  maxDoubleKnockGapMs: 650,
  minPauseMs: 800,
  maxPauseMs: 1800,
  validWorlds: Object.freeze(['W01', 'EP01', 'EP01_THRESHOLD_ARCH', 'THE_ARCH']),
});

export const RING_RESONANCE_SEQUENCE = Object.freeze([
  Object.freeze({ step: 1, world: 'W07', hz: 432, label: 'W07 Observatory 432 Hz Carrier' }),
  Object.freeze({ step: 2, world: 'W07', hz: 528, label: 'W07 Observatory 528 Hz Harmonic' }),
  Object.freeze({ step: 3, world: 'WA03', hz: 336, label: 'WA03 Ring Chamber 336 Hz Lock' }),
]);

export const W15_CHRONICLE_STELE_COORDS = Object.freeze({
  x: -11.8,
  y: 2.4,
  z: 24.4,
  world: 'W15',
  toleranceMeters: 0.05,
});

export const STELE_REQUIRED_AGENTS = Object.freeze([
  Object.freeze({ id: '017', displayId: '#017', name: 'Tarek Vance', world: 'W02', sigil: 'SIGIL_DIE_017' }),
  Object.freeze({ id: '025', displayId: '#025', name: 'Caelum Sovereign', world: 'W02', sigil: 'SIGIL_CROWN_025' }),
  Object.freeze({ id: '066', displayId: '#066', name: 'Seraphina Nautilus', world: 'W08', sigil: 'SIGIL_SHELL_066' }),
  Object.freeze({ id: '069', displayId: '#069', name: 'Soren Sovereign', world: 'W08', sigil: 'SIGIL_SALT_069' }),
]);

export const TAG_419_SEAL_SPEC = Object.freeze({
  sealId: 'WATCHER_OF_TAG_419',
  title: 'Watcher of Tag 419',
  subtitle: "Founder's Episode 1 Chronicle Seal",
  elementId: 'tag-419-marker',
  location: 'EP01_THRESHOLD_ARCH',
  route: '/the_arch/',
  monetaryValueUsd: 0,
  nonMonetary: true,
  transferable: false,
  nonTransferable: true,
  badgeClass: 'chronicle-seal-tag-419',
});

export const UMBRELLA_WHISPER_DIALOGUE = Object.freeze({
  chamberId: 'UMBRELLA_ARCHIVE_WHISPER_CHAMBER',
  badgeId: 'UMBRELLA_ARCHIVE_WHISPER',
  badgeTitle: 'Umbrella Archive Listener',
  solnikWhisper:
    'Solnik (MCR-0150): "Door 08 remembers the rain before the Ring woke. Listen between the second and third knock — that silence holds the threshold key."',
  ivoWhisper:
    'Ivo (Great Ivo v44): "You kept the exact cadence. Behind Door 08, Nora left the umbrella folded beside the brass ring notes. Walk quietly; the archive listens back."',
});

export const IVO_TAG_419_OFFLINE_CONFESSION =
  'Ivo (v44): "Tag 419 was hammered into this wet cobblestone pillar the night the first Threshold Arch held its breath. It buys nothing, cannot be traded, and belongs only to those who actually looked beside the rain."';

function normalizeAgentId(raw) {
  const digits = String(raw ?? '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  return digits.padStart(3, '0');
}

function normalizeWorldCode(raw) {
  const s = String(raw ?? '').trim().toUpperCase();
  if (!s) return 'W01';
  if (s === 'THE_ARCH' || s === 'EP01_THRESHOLD_ARCH') return 'EP01';
  return s;
}

export function buildChronicleStorageKey(citizenId) {
  return `provadia.v45.chronicleClues.uri.${encodeURIComponent(String(citizenId || 'guest_citizen'))}`;
}

export function buildPassportSealsStorageKey(citizenId) {
  return `provadia.v45.passportSeals.uri.${encodeURIComponent(String(citizenId || 'guest_citizen'))}`;
}

export function resolveApiBaseUrl() {
  if (typeof window === 'undefined') return '';
  try {
    const q = new URLSearchParams(window.location.search).get('api');
    if (q && /^https?:\/\//i.test(q.trim())) return q.trim().replace(/\/+$/, '');
  } catch (_) {}
  try {
    const cfg = window.PROVADIA_SITE_CONFIG || window.__PROVADIA_API_BASE__;
    if (typeof cfg === 'string' && /^https?:\/\//i.test(cfg)) return cfg.replace(/\/+$/, '');
    if (cfg && typeof cfg.apiBase === 'string' && /^https?:\/\//i.test(cfg.apiBase)) {
      return cfg.apiBase.replace(/\/+$/, '');
    }
    const host = String(window.location?.hostname || '').toLowerCase();
    if (host === 'provadiacoin.com' || host.endsWith('.provadiacoin.com')) {
      return 'https://api.provadiacoin.com';
    }
  } catch (_) {}
  return '';
}

/**
 * Pure deterministic validator for Clue 1 (DOOR_08_KNOCK_LOCK).
 * Enforces: [Knock 1, Knock 2 (gap 60..650ms), Pause 800..1800ms, Knock 3].
 * Strictly rejects any pause < 800ms or > 1800ms!
 */
export function evaluateDoor08KnockRhythm(timestampsMs) {
  if (!Array.isArray(timestampsMs) || timestampsMs.length !== 3) {
    return { valid: false, reason: 'EXPECTED_EXACTLY_3_KNOCKS', gap12Ms: null, pause23Ms: null };
  }
  const [t1, t2, t3] = timestampsMs.map(Number);
  if (![t1, t2, t3].every(Number.isFinite)) {
    return { valid: false, reason: 'NON_FINITE_TIMESTAMPS', gap12Ms: null, pause23Ms: null };
  }
  const gap12Ms = t2 - t1;
  const pause23Ms = t3 - t2;

  if (gap12Ms < DOOR_08_KNOCK_TIMING.minDoubleKnockGapMs) {
    return { valid: false, reason: 'DOUBLE_KNOCK_TOO_FAST', gap12Ms, pause23Ms };
  }
  if (gap12Ms > DOOR_08_KNOCK_TIMING.maxDoubleKnockGapMs) {
    return { valid: false, reason: 'DOUBLE_KNOCK_TOO_SLOW', gap12Ms, pause23Ms };
  }
  if (pause23Ms < DOOR_08_KNOCK_TIMING.minPauseMs) {
    return { valid: false, reason: 'PAUSE_TOO_SHORT_UNDER_800MS', gap12Ms, pause23Ms };
  }
  if (pause23Ms > DOOR_08_KNOCK_TIMING.maxPauseMs) {
    return { valid: false, reason: 'PAUSE_TOO_LONG_OVER_1800MS', gap12Ms, pause23Ms };
  }
  return { valid: true, reason: 'CADENCE_VERIFIED', gap12Ms, pause23Ms };
}

/**
 * Pure coordinate validator for Clue 3 W15 Chronicle Stele exact position (-11.8, 2.4, 24.4).
 */
export function verifySteleCoordinates(coords) {
  if (!coords || typeof coords !== 'object') {
    return { valid: false, reason: 'MISSING_COORDS', distanceMeters: Infinity };
  }
  const x = Number(coords.x);
  const y = Number(coords.y);
  const z = Number(coords.z);
  if (![x, y, z].every(Number.isFinite)) {
    return { valid: false, reason: 'INVALID_COORDS', distanceMeters: Infinity };
  }
  const dx = x - W15_CHRONICLE_STELE_COORDS.x;
  const dy = y - W15_CHRONICLE_STELE_COORDS.y;
  const dz = z - W15_CHRONICLE_STELE_COORDS.z;
  const distanceMeters = Math.hypot(dx, dy, dz);
  return {
    valid: distanceMeters <= W15_CHRONICLE_STELE_COORDS.toleranceMeters,
    reason: distanceMeters <= W15_CHRONICLE_STELE_COORDS.toleranceMeters ? 'EXACT_STELE_MATCH' : 'STELE_COORDS_MISMATCH',
    distanceMeters: Number(distanceMeters.toFixed(6)),
    expected: { x: W15_CHRONICLE_STELE_COORDS.x, y: W15_CHRONICLE_STELE_COORDS.y, z: W15_CHRONICLE_STELE_COORDS.z },
  };
}

function createInitialState(citizenId) {
  return {
    version: CHRONICLE_CLUES_VERSION,
    citizenId,
    updatedAtUtc: null,
    serverSynced: false,
    clues: {
      [CHRONICLE_CLUE_IDS.DOOR_08_KNOCK_LOCK]: {
        unlocked: false,
        unlockedAtUtc: null,
        chamberUnlocked: false,
        badgeAwarded: false,
        lastCadence: null,
      },
      [CHRONICLE_CLUE_IDS.RING_RESONANCE_432_528_336]: {
        unlocked: false,
        unlockedAtUtc: null,
        stepsCompleted: [],
        gimbalUnlocked: false,
        loreVaultUnlocked: false,
      },
      [CHRONICLE_CLUE_IDS.STELE_4_AGENTS_QUEST]: {
        unlocked: false,
        unlockedAtUtc: null,
        steleRead: false,
        steleCoordsVerified: false,
        checkedInAgents: [],
        questCompleted: false,
      },
      [CHRONICLE_CLUE_IDS.TAG_419_WATCHER_SEAL]: {
        unlocked: false,
        unlockedAtUtc: null,
        ivoConfession: null,
        ivoConfessionSource: null,
        sealAwarded: false,
        seal: null,
      },
    },
    badges: [],
    passportSeals: [],
  };
}

export function createChronicleCluesEngineV45(opts = {}) {
  const citizenId = String(opts.citizenId || resolveDefaultCitizenId());
  const storage = opts.storage || (typeof window !== 'undefined' ? window.localStorage : null);
  const fetchImpl = opts.fetchImpl || (typeof globalThis.fetch === 'function' ? globalThis.fetch.bind(globalThis) : null);
  const apiBase = typeof opts.apiBase === 'string' ? opts.apiBase.replace(/\/+$/, '') : resolveApiBaseUrl();
  const onEvent = typeof opts.onEvent === 'function' ? opts.onEvent : () => {};

  let state = createInitialState(citizenId);
  let knockBuffer = [];
  let busUnsub = null;
  let busRef = null;

  function loadLocal() {
    if (!storage) return false;
    try {
      const raw = storage.getItem(buildChronicleStorageKey(state.citizenId));
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.citizenId === state.citizenId && parsed.clues) {
        state = {
          ...createInitialState(state.citizenId),
          ...parsed,
          clues: {
            ...createInitialState(state.citizenId).clues,
            ...parsed.clues,
          },
        };
        return true;
      }
    } catch (_) {}
    return false;
  }

  function saveLocal() {
    state.updatedAtUtc = new Date().toISOString();
    if (!storage) return { ok: false, error: 'NO_STORAGE' };
    try {
      const key = buildChronicleStorageKey(state.citizenId);
      const serialized = JSON.stringify(state);
      storage.setItem(key, serialized);
      if (storage.getItem(key) !== serialized) {
        return { ok: false, error: 'STORAGE_READBACK_MISMATCH' };
      }
      // Mirror non-monetary passport seals for passport.html
      if (state.passportSeals.length > 0) {
        storage.setItem(buildPassportSealsStorageKey(state.citizenId), JSON.stringify(state.passportSeals));
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: `${err?.name || 'StorageError'}: ${err?.message || String(err)}` };
    }
  }

  function emit(type, detail) {
    onEvent(type, detail);
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent(type, { detail }));
      } catch (_) {}
    }
  }

  async function syncFromServer() {
    if (!fetchImpl || !apiBase) {
      return { ok: false, synced: false, reason: 'API_BASE_UNSET_OR_OFFLINE' };
    }
    try {
      const url = `${apiBase}/api/rpg/chronicle-clues?citizenId=${encodeURIComponent(state.citizenId)}`;
      const res = await fetchImpl(url, {
        method: 'GET',
        headers: { 'X-Provadia-Player-Id': state.citizenId },
      });
      if (!res || !res.ok) {
        return { ok: false, synced: false, status: res?.status || 0 };
      }
      const body = await res.json();
      if (body && body.ok && body.state && body.state.clues) {
        // Merge unlocked clues monotonically (never regress an already-unlocked clue)
        for (const clueId of Object.values(CHRONICLE_CLUE_IDS)) {
          if (body.state.clues[clueId]?.unlocked && !state.clues[clueId]?.unlocked) {
            state.clues[clueId] = { ...state.clues[clueId], ...body.state.clues[clueId] };
          }
        }
        if (Array.isArray(body.state.passportSeals)) {
          for (const s of body.state.passportSeals) {
            if (!state.passportSeals.some((x) => x.sealId === s.sealId)) {
              state.passportSeals.push(s);
            }
          }
        }
        state.serverSynced = true;
        saveLocal();
        return { ok: true, synced: true, state: getSnapshot() };
      }
      return { ok: false, synced: false, reason: 'INVALID_SERVER_PAYLOAD' };
    } catch (err) {
      return { ok: false, synced: false, error: String(err?.message || err) };
    }
  }

  async function pushToServer(clueId, action, eventPayload = {}) {
    state.serverSynced = false;
    if (!fetchImpl || !apiBase) {
      return { ok: false, serverSynced: false, reason: 'LOCAL_ONLY_NO_API_BASE' };
    }
    try {
      const res = await fetchImpl(`${apiBase}/api/rpg/chronicle-clues`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Provadia-Player-Id': state.citizenId,
        },
        body: JSON.stringify({
          citizenId: state.citizenId,
          clueId,
          action,
          ...eventPayload,
          stateSnapshot: state,
        }),
      });
      if (res && res.ok) {
        state.serverSynced = true;
        saveLocal();
        return { ok: true, serverSynced: true };
      }
      return { ok: false, serverSynced: false, status: res?.status || 0 };
    } catch (err) {
      return { ok: false, serverSynced: false, error: String(err?.message || err) };
    }
  }

  // === CLUE 1: DOOR 08 RHYTHMIC KNOCK LOCK ===
  function resetKnockBuffer() {
    knockBuffer = [];
  }

  function recordDoor08Knock({ timestampMs = Date.now(), world = 'W01' } = {}) {
    const normWorld = normalizeWorldCode(world);
    if (!DOOR_08_KNOCK_TIMING.validWorlds.includes(normWorld) && !DOOR_08_KNOCK_TIMING.validWorlds.includes(String(world).toUpperCase())) {
      return { ok: false, unlocked: false, reason: 'WRONG_WORLD_FOR_DOOR_08', world: normWorld };
    }
    const ts = Number(timestampMs);
    if (!Number.isFinite(ts)) {
      return { ok: false, unlocked: false, reason: 'INVALID_TIMESTAMP' };
    }
    if (knockBuffer.length > 0 && ts - knockBuffer[knockBuffer.length - 1] > 3500) {
      knockBuffer = [];
    }
    knockBuffer.push(ts);
    if (knockBuffer.length < 3) {
      return {
        ok: true,
        unlocked: false,
        pending: true,
        knocksRecorded: knockBuffer.length,
        reason: knockBuffer.length === 1 ? 'KNOCK_1_RECORDED' : 'KNOCK_2_RECORDED_AWAITING_PAUSE_800_1800MS',
      };
    }

    const trio = knockBuffer.slice(-3);
    const evalRes = evaluateDoor08KnockRhythm(trio);
    knockBuffer = [];

    if (!evalRes.valid) {
      emit('provadia:chronicle-door08-rejected', { ...evalRes, world: normWorld });
      return { ok: false, unlocked: false, ...evalRes, world: normWorld };
    }

    const c = state.clues[CHRONICLE_CLUE_IDS.DOOR_08_KNOCK_LOCK];
    c.unlocked = true;
    c.unlockedAtUtc = c.unlockedAtUtc || new Date().toISOString();
    c.chamberUnlocked = true;
    c.badgeAwarded = true;
    c.lastCadence = { gap12Ms: evalRes.gap12Ms, pause23Ms: evalRes.pause23Ms, world: normWorld };

    if (!state.badges.some((b) => b.id === UMBRELLA_WHISPER_DIALOGUE.badgeId)) {
      state.badges.push({
        id: UMBRELLA_WHISPER_DIALOGUE.badgeId,
        title: UMBRELLA_WHISPER_DIALOGUE.badgeTitle,
        clueId: CHRONICLE_CLUE_IDS.DOOR_08_KNOCK_LOCK,
        awardedAtUtc: c.unlockedAtUtc,
      });
    }

    saveLocal();
    pushToServer(CHRONICLE_CLUE_IDS.DOOR_08_KNOCK_LOCK, 'DOOR_08_KNOCK_UNLOCK', {
      ...c.lastCadence,
      pauseMs: evalRes.pause23Ms,
      knockTimestampsMs: trio,
    });
    const result = {
      ok: true,
      unlocked: true,
      clueId: CHRONICLE_CLUE_IDS.DOOR_08_KNOCK_LOCK,
      ...evalRes,
      world: normWorld,
      chamber: UMBRELLA_WHISPER_DIALOGUE.chamberId,
      dialogue: {
        solnik: UMBRELLA_WHISPER_DIALOGUE.solnikWhisper,
        ivo: UMBRELLA_WHISPER_DIALOGUE.ivoWhisper,
      },
      badge: UMBRELLA_WHISPER_DIALOGUE.badgeId,
    };
    emit('provadia:chronicle-clue-unlocked', result);
    return result;
  }

  // === CLUE 2: DUAL-FREQUENCY RING RESONANCE (432 -> 528 Hz W07 + 336 Hz WA03) ===
  function recordRingResonance({ hz, world }) {
    const freq = Number(hz);
    const normWorld = normalizeWorldCode(world);
    const c = state.clues[CHRONICLE_CLUE_IDS.RING_RESONANCE_432_528_336];
    if (!Number.isFinite(freq)) {
      return { ok: false, unlocked: c.unlocked, reason: 'INVALID_FREQUENCY' };
    }

    const nextIdx = c.stepsCompleted.length;
    const expected = RING_RESONANCE_SEQUENCE[nextIdx];
    if (!expected) {
      return { ok: true, unlocked: true, alreadyUnlocked: true, stepsCompleted: [...c.stepsCompleted] };
    }

    const matchesWorld = normWorld === expected.world;
    const matchesHz = Math.abs(freq - expected.hz) <= 1.5;

    if (!matchesWorld || !matchesHz) {
      // Allow clean restart if user sends step 1 (432 Hz in W07) again
      if (normWorld === 'W07' && Math.abs(freq - 432) <= 1.5) {
        c.stepsCompleted = [{ step: 1, world: 'W07', hz: freq, atUtc: new Date().toISOString() }];
        saveLocal();
        return { ok: true, unlocked: false, stepAccepted: 1, stepsCompleted: c.stepsCompleted.length, totalSteps: 3 };
      }
      return {
        ok: false,
        unlocked: false,
        reason: 'RESONANCE_STEP_MISMATCH',
        expectedWorld: expected.world,
        expectedHz: expected.hz,
        receivedWorld: normWorld,
        receivedHz: freq,
      };
    }

    c.stepsCompleted.push({ step: expected.step, world: normWorld, hz: freq, atUtc: new Date().toISOString() });
    if (c.stepsCompleted.length >= RING_RESONANCE_SEQUENCE.length) {
      c.unlocked = true;
      c.unlockedAtUtc = c.unlockedAtUtc || new Date().toISOString();
      c.gimbalUnlocked = true;
      c.loreVaultUnlocked = true;
      if (!state.badges.some((b) => b.id === 'RING_RESONANCE_VAULT')) {
        state.badges.push({
          id: 'RING_RESONANCE_VAULT',
          title: 'Ring Resonance Keeper (432/528/336)',
          clueId: CHRONICLE_CLUE_IDS.RING_RESONANCE_432_528_336,
          awardedAtUtc: c.unlockedAtUtc,
        });
      }
      if (busRef && typeof busRef.setEnergyConduit === 'function') {
        try {
          busRef.setEnergyConduit({ resonanceHz: 528, intensity: 1.0, source: 'CHRONICLE_RING_RESONANCE_432_528_336' });
        } catch (_) {}
      }
      saveLocal();
      pushToServer(CHRONICLE_CLUE_IDS.RING_RESONANCE_432_528_336, 'RING_RESONANCE_UNLOCK', {
        steps: c.stepsCompleted,
        frequenciesHz: [432, 528, 336],
      });
      const res = {
        ok: true,
        unlocked: true,
        clueId: CHRONICLE_CLUE_IDS.RING_RESONANCE_432_528_336,
        gimbalUnlocked: true,
        loreVaultUnlocked: true,
        stepsCompleted: c.stepsCompleted.length,
      };
      emit('provadia:chronicle-clue-unlocked', res);
      return res;
    }

    saveLocal();
    return {
      ok: true,
      unlocked: false,
      stepAccepted: expected.step,
      stepsCompleted: c.stepsCompleted.length,
      totalSteps: RING_RESONANCE_SEQUENCE.length,
    };
  }

  function attachOrganismBus(bus) {
    if (busUnsub) {
      try { busUnsub(); } catch (_) {}
      busUnsub = null;
    }
    busRef = bus || null;
    if (!busRef || typeof busRef.subscribe !== 'function') return false;
    busUnsub = busRef.subscribe((busState, ev) => {
      const hz = Number(ev?.hz ?? busState?.energyConduit?.resonanceHz ?? busState?.instruments?.frequencyHz);
      const world = ev?.world || busState?.activeWorld || (Math.abs(hz - 336) <= 1.5 ? 'WA03' : 'W07');
      if (Number.isFinite(hz) && (Math.abs(hz - 432) <= 1.5 || Math.abs(hz - 528) <= 1.5 || Math.abs(hz - 336) <= 1.5)) {
        const c = state.clues[CHRONICLE_CLUE_IDS.RING_RESONANCE_432_528_336];
        const nextStep = RING_RESONANCE_SEQUENCE[c.stepsCompleted.length];
        if (nextStep && Math.abs(hz - nextStep.hz) <= 1.5 && normalizeWorldCode(world) === nextStep.world) {
          recordRingResonance({ hz, world });
        }
      }
    });
    return true;
  }

  // === CLUE 3: W15 CHRONICLE STELE (-11.8, 2.4, 24.4) + 4-AGENT QUEST ===
  function readChronicleStele({ coords = W15_CHRONICLE_STELE_COORDS, world = 'W15' } = {}) {
    const normWorld = normalizeWorldCode(world);
    const coordCheck = verifySteleCoordinates(coords);
    if (normWorld !== 'W15') {
      return { ok: false, reason: 'WRONG_WORLD_EXPECTED_W15', world: normWorld };
    }
    if (!coordCheck.valid) {
      return { ok: false, reason: coordCheck.reason, distanceMeters: coordCheck.distanceMeters, expected: coordCheck.expected };
    }
    const c = state.clues[CHRONICLE_CLUE_IDS.STELE_4_AGENTS_QUEST];
    c.steleRead = true;
    c.steleCoordsVerified = true;
    saveLocal();
    pushToServer(CHRONICLE_CLUE_IDS.STELE_4_AGENTS_QUEST, 'READ_STELE', { coords: W15_CHRONICLE_STELE_COORDS });
    const res = {
      ok: true,
      steleRead: true,
      coords: W15_CHRONICLE_STELE_COORDS,
      sigils: STELE_REQUIRED_AGENTS,
      checkedInAgents: [...c.checkedInAgents],
      questCompleted: c.questCompleted,
    };
    emit('provadia:chronicle-stele-read', res);
    return res;
  }

  function checkInSteleAgent(agentId, world = null) {
    const normId = normalizeAgentId(agentId);
    const spec = STELE_REQUIRED_AGENTS.find((a) => a.id === normId);
    if (!spec) {
      return { ok: false, reason: 'UNKNOWN_STELE_AGENT', agentId };
    }
    if (world && normalizeWorldCode(world) !== spec.world) {
      return { ok: false, reason: 'AGENT_WORLD_MISMATCH', expectedWorld: spec.world, receivedWorld: normalizeWorldCode(world) };
    }
    const c = state.clues[CHRONICLE_CLUE_IDS.STELE_4_AGENTS_QUEST];
    if (!c.steleRead) {
      return { ok: false, reason: 'MUST_READ_W15_STELE_FIRST', steleCoords: W15_CHRONICLE_STELE_COORDS };
    }
    if (!c.checkedInAgents.includes(spec.id)) {
      c.checkedInAgents.push(spec.id);
    }
    const allFour = STELE_REQUIRED_AGENTS.every((a) => c.checkedInAgents.includes(a.id));
    if (allFour) {
      c.unlocked = true;
      c.questCompleted = true;
      c.unlockedAtUtc = c.unlockedAtUtc || new Date().toISOString();
      if (!state.badges.some((b) => b.id === 'CROSS_WORLD_CHRONICLE_QUEST')) {
        state.badges.push({
          id: 'CROSS_WORLD_CHRONICLE_QUEST',
          title: 'Cross-World Chronicle Seeker (4/4 Sigils)',
          clueId: CHRONICLE_CLUE_IDS.STELE_4_AGENTS_QUEST,
          awardedAtUtc: c.unlockedAtUtc,
        });
      }
      saveLocal();
      pushToServer(CHRONICLE_CLUE_IDS.STELE_4_AGENTS_QUEST, 'QUEST_COMPLETED', { agentId: spec.id, checkedInAgents: c.checkedInAgents });
      const res = {
        ok: true,
        unlocked: true,
        questCompleted: true,
        clueId: CHRONICLE_CLUE_IDS.STELE_4_AGENTS_QUEST,
        agent: spec,
        checkedInAgents: [...c.checkedInAgents],
      };
      emit('provadia:chronicle-clue-unlocked', res);
      return res;
    }

    saveLocal();
    pushToServer(CHRONICLE_CLUE_IDS.STELE_4_AGENTS_QUEST, 'AGENT_CHECKIN', { agentId: spec.id, checkedInAgents: c.checkedInAgents });
    return {
      ok: true,
      unlocked: false,
      questCompleted: false,
      agent: spec,
      checkedInAgents: [...c.checkedInAgents],
      remainingCount: STELE_REQUIRED_AGENTS.length - c.checkedInAgents.length,
    };
  }

  // === CLUE 4: TAG 419 BRASS MARKER -> IVO CONFESSION + WATCHER OF TAG 419 SEAL ===
  async function activateTag419Marker({ world = 'EP01', requestLiveIvo = true } = {}) {
    const normWorld = normalizeWorldCode(world);
    const c = state.clues[CHRONICLE_CLUE_IDS.TAG_419_WATCHER_SEAL];
    let confession = IVO_TAG_419_OFFLINE_CONFESSION;
    let confessionSource = 'OFFLINE_DETERMINISTIC_FALLBACK';

    if (requestLiveIvo && fetchImpl && apiBase) {
      try {
        const res = await fetchImpl(`${apiBase}/api/ivo/local-ai`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Provadia-Player-Id': state.citizenId },
          body: JSON.stringify({
            prompt: 'A traveler just touched brass marker Tag 419 on the wet cobblestone pillar beside you at the Threshold Arch. Give a brief, unscripted, atmospheric lore confession about Tag 419 and why it cannot be bought or traded.',
            context: { clueId: CHRONICLE_CLUE_IDS.TAG_419_WATCHER_SEAL, world: normWorld },
          }),
        });
        if (res && res.ok) {
          const data = await res.json();
          const reply = String(data?.reply || data?.answer || data?.text || '').trim();
          if (reply.length >= 24) {
            confession = reply;
            confessionSource = data?.source || 'LIVE_IVO_TWO_LANE_BRAIN';
          }
        }
      } catch (_) {}
    }

    const awardedAtUtc = c.unlockedAtUtc || new Date().toISOString();
    const sealRecord = Object.freeze({
      ...TAG_419_SEAL_SPEC,
      citizenId: state.citizenId,
      awardedAtUtc,
    });

    c.unlocked = true;
    c.unlockedAtUtc = awardedAtUtc;
    c.ivoConfession = confession;
    c.ivoConfessionSource = confessionSource;
    c.sealAwarded = true;
    c.seal = sealRecord;

    if (!state.passportSeals.some((s) => s.sealId === TAG_419_SEAL_SPEC.sealId)) {
      state.passportSeals.push(sealRecord);
    }
    if (!state.badges.some((b) => b.id === TAG_419_SEAL_SPEC.sealId)) {
      state.badges.push({
        id: TAG_419_SEAL_SPEC.sealId,
        title: TAG_419_SEAL_SPEC.title,
        clueId: CHRONICLE_CLUE_IDS.TAG_419_WATCHER_SEAL,
        nonMonetary: true,
        transferable: false,
        awardedAtUtc,
      });
    }

    saveLocal();
    await pushToServer(CHRONICLE_CLUE_IDS.TAG_419_WATCHER_SEAL, 'TAG_419_ACTIVATE', {
      seal: sealRecord,
      confessionSource,
      world: normWorld,
    });

    const result = {
      ok: true,
      unlocked: true,
      clueId: CHRONICLE_CLUE_IDS.TAG_419_WATCHER_SEAL,
      world: normWorld,
      ivoConfession: confession,
      ivoConfessionSource: confessionSource,
      seal: sealRecord,
    };
    emit('provadia:chronicle-clue-unlocked', result);
    return result;
  }

  function getSnapshot() {
    const unlockedCount = Object.values(state.clues).filter((x) => x.unlocked).length;
    return {
      ...JSON.parse(JSON.stringify(state)),
      unlockedCount,
      totalClues: 4,
    };
  }

  function dispose() {
    if (busUnsub) {
      try { busUnsub(); } catch (_) {}
      busUnsub = null;
    }
    busRef = null;
  }

  loadLocal();

  return {
    citizenId: state.citizenId,
    recordDoor08Knock,
    resetKnockBuffer,
    recordRingResonance,
    attachOrganismBus,
    readChronicleStele,
    recordSteleRead: readChronicleStele,
    checkInSteleAgent,
    activateTag419Marker,
    syncFromServer,
    getSnapshot,
    dispose,
  };
}

function resolveDefaultCitizenId() {
  if (typeof window === 'undefined') return 'citizen_node_test';
  try {
    const q = new URLSearchParams(window.location.search).get('playerId');
    if (q && q.trim()) return q.trim().slice(0, 64);
    const raw = window.localStorage.getItem('provadia.authSession.v12');
    if (raw) {
      const p = JSON.parse(raw);
      const id = p && (p.citizenId || p.accountId || p.email);
      if (id) return String(id).trim().slice(0, 64);
    }
  } catch (_) {}
  return 'citizen_chronicle_guest';
}

/**
 * Renders earned Chronicle Seals (including "Watcher of Tag 419") inside passport.html.
 */
export function renderPassportChronicleSeals(containerEl, engine) {
  if (!containerEl || !engine) return 0;
  const snap = engine.getSnapshot();
  const seals = snap.passportSeals || [];
  if (seals.length === 0) {
    containerEl.innerHTML = '<div style="font-size:12px;color:#9bb5d1;">No Episode 1 Chronicle Seals earned yet. Explore the Threshold Arch, Door 08, W07/WA03 Ring Resonance, and the W15 Stele.</div>';
    return 0;
  }
  containerEl.innerHTML = seals
    .map(
      (s) =>
        `<div class="chronicle-seal-card" data-seal-id="${s.sealId}" style="padding:10px 12px;border-radius:10px;border:1px solid rgba(236,196,106,0.65);background:rgba(12,24,42,0.92);margin-bottom:8px;">` +
        `<div style="font-weight:800;color:#ecc46a;font-size:13px;">✦ ${s.title}</div>` +
        `<div style="font-size:11.5px;color:#d6e9ff;margin-top:2px;">${s.subtitle}</div>` +
        `<div style="font-size:10.5px;color:#8cc4b0;margin-top:4px;">Non-Monetary ($0) · Non-Transferable · Awarded ${s.awardedAtUtc || ''}</div>` +
        `</div>`
    )
    .join('');
  return seals.length;
}

/**
 * Auto-mounts DOM handlers for Door 08, W15 Stele, Tag 419 marker, and Passport Seals.
 */
export function mountChronicleCluesV45(opts = {}) {
  const engine = createChronicleCluesEngineV45(opts);
  if (typeof window !== 'undefined') {
    window.PROVADIA_CHRONICLE_CLUES_V45 = engine;
  }
  if (typeof document === 'undefined') return engine;

  // Bind Tag 419 brass marker (#tag-419-marker)
  const tag419El = document.getElementById(TAG_419_SEAL_SPEC.elementId) || document.querySelector('[data-clue="tag-419"]');
  if (tag419El && !tag419El.dataset.chronicleBound) {
    tag419El.dataset.chronicleBound = '1';
    tag419El.addEventListener('click', () => {
      engine.activateTag419Marker({ world: opts.world || 'EP01' });
    });
  }

  // Bind Door 08 knock button
  const door08El = document.getElementById('door-08-knock-btn') || document.querySelector('[data-clue="door-08-knock"]');
  if (door08El && !door08El.dataset.chronicleBound) {
    door08El.dataset.chronicleBound = '1';
    door08El.addEventListener('click', () => {
      engine.recordDoor08Knock({ timestampMs: Date.now(), world: opts.world || 'W01' });
    });
  }

  // Bind W15 Chronicle Stele
  const steleEl = document.getElementById('w15-chronicle-stele') || document.querySelector('[data-clue="w15-stele"]');
  if (steleEl && !steleEl.dataset.chronicleBound) {
    steleEl.dataset.chronicleBound = '1';
    steleEl.addEventListener('click', () => {
      engine.readChronicleStele({ coords: W15_CHRONICLE_STELE_COORDS, world: 'W15' });
    });
  }

  // Bind Passport Seals container if present on passport.html
  const passportEl = document.getElementById('passport-chronicle-seals');
  if (passportEl) {
    renderPassportChronicleSeals(passportEl, engine);
  }

  engine.syncFromServer().catch(() => {});
  return engine;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const autoBoot = () => {
    if (!window.PROVADIA_CHRONICLE_CLUES_V45) {
      mountChronicleCluesV45();
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoBoot, { once: true });
  } else {
    autoBoot();
  }
}
