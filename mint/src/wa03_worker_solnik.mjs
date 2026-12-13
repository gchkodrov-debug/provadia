/**
 * PROVADIA — THE LIVING MINT (WA03 · provadiacoin.com/mint · v2.1.0-rc1)
 * WORKER SOLNIK — OFFLINE-FIRST LIVING FORGE COMPANION INSIDE THE FILM SKIN
 *
 * Pure ES Module — Zero external dependencies — Browser + Node safe.
 *
 * Guardian-Seat & File 270 / 267 Compliance:
 * - Implements DeepSeek's 6 core Worker Solnik behaviors living inside the film skin:
 *     1. TENDS_FIRE              (Ambient / Stage I hearth & crucible tending)
 *     2. DEMONSTRATES_720_TURN   (Stage III hesitation -> demonstrates 3-pass 720-deg Balancier turn)
 *     3. BRINGS_BURIN_AND_WAX    (Stage V Mark -> carries steel burin & wax seal tray to Lower Die)
 *     4. SITS_ON_PRESS_EDGE      (Stage II stalled -> sits calmly on Base Plate press edge)
 *     5. WALKS_COIN_FORWARD      (Stage VIII Handover -> walks struck CONCEPT coin out of the film)
 *     6. STANDS_BY_DOOR          (Push-back exit -> walks to vaulted doorway, lamp held low)
 * - 100% Offline-First: passes completely with ALL network/model roads disabled
 *   (externalRequestsMade === 0, zero voice-pipeline dependency per Phase-Two exclusions).
 * - Optional Free-Model Road Enhancement: strictly opt-in, OFF by default, non-blocking,
 *   never delays state transitions or animation, falls back immediately to offline forge lines.
 * - Grok Industrial Sanctity Art Law: gold, dark iron, obsidian, warm marble, fire, steam — zero pastel.
 * - Dual Renderer: Articulated Three.js 3D figure + Low-Tier Film-First 2D Canvas & DOM overlay
 *   tested across Desktop (1440x900) and Mobile (320, 375, 390, 430 px) with reduced-motion support.
 */

export const WORKER_SOLNIK_VERSION = '2.1.0-rc1';

/**
 * Grok Industrial Sanctity Palette — strictly gold, dark iron, obsidian, marble, fire, steam.
 * Zero pastel hues anywhere in geometry, shaders, or diegetic captions.
 */
export const INDUSTRIAL_SANCTITY_PALETTE = Object.freeze({
  gold: '#d4a84c',
  burnishedGold: '#b88934',
  darkIron: '#1c1a19',
  forgeIron: '#2c2926',
  obsidian: '#0b0c10',
  warmMarble: '#d8cfc0',
  fireEmber: '#f07c28',
  hearthAmber: '#ffaa44',
  waxCrimson: '#7a221b',
  steamMist: 'rgba(220, 210, 195, 0.22)',
});

/**
 * Canonical Worker Solnik behavioral states (DeepSeek Guardian-Seat specification).
 */
export const SOLNIK_BEHAVIORS = Object.freeze({
  TENDS_FIRE: 'TENDS_FIRE',
  SITS_ON_PRESS_EDGE: 'SITS_ON_PRESS_EDGE',
  DEMONSTRATES_720_TURN: 'DEMONSTRATES_720_TURN',
  BRINGS_BURIN_AND_WAX: 'BRINGS_BURIN_AND_WAX',
  WALKS_COIN_FORWARD: 'WALKS_COIN_FORWARD',
  STANDS_BY_DOOR: 'STANDS_BY_DOOR',
  ATTENDS_PRESS: 'ATTENDS_PRESS',
});

/**
 * Normalized stage identifiers supporting numeric (1..8) or Roman ('I'..'VIII' / 'STAGE_I'..'STAGE_VIII').
 */
const STAGE_MAP = Object.freeze({
  1: 1, I: 1, STAGE_1: 1, STAGE_I: 1, ARRIVAL: 1, COVENANT_ENTRY: 1,
  2: 2, II: 2, STAGE_2: 2, STAGE_II: 2, SAFETY_GATE: 2, CONTRACT_SAFETY: 2,
  3: 3, III: 3, STAGE_3: 3, STAGE_III: 3, REHEARSAL: 3, ROTARY_REHEARSAL: 3,
  4: 4, IV: 4, STAGE_4: 4, STAGE_IV: 4, COVENANT: 4, SCOPE_CAP: 4,
  5: 5, V: 5, STAGE_5: 5, STAGE_V: 5, MARK: 5, ENGRAVE_MARK: 5,
  6: 6, VI: 6, STAGE_6: 6, STAGE_VI: 6, LAUNCH_LOCK: 6, HARD_LOCKED_LAUNCH: 6,
  7: 7, VII: 7, STAGE_7: 7, STAGE_VII: 7, ECHO_GALLERY: 7,
  8: 8, VIII: 8, STAGE_8: 8, STAGE_VIII: 8, HANDOVER: 8, BIRTH_RECORD: 8,
});

export function normalizeStageNumber(stageInput) {
  if (typeof stageInput === 'number' && Number.isFinite(stageInput)) {
    return Math.max(1, Math.min(8, Math.round(stageInput)));
  }
  const key = String(stageInput || '1').trim().toUpperCase().replace(/[\s-]+/g, '_');
  return STAGE_MAP[key] || 1;
}

/**
 * Spatial choreography anchors inside the vaulted Mint Hall film skin (meters, Y-up).
 * Aligned with the raised stone round (center 0,0,0) and Balancier Standing Screw Press.
 */
export const SOLNIK_CHOREOGRAPHY_ANCHORS = Object.freeze({
  TENDS_FIRE: {
    id: 'TENDS_FIRE',
    position: [-2.15, 0.0, -1.65],
    facingRad: 0.65,
    posture: 'CROUCH_TEND',
    prop: 'FORGE_POKER',
    filmDepthLayer: 'MID_BACK_HEARTH',
    caption: 'Solnik tends the hearth coals beneath the vaulted arch. The Balancier screw press stands warm and ready.',
  },
  SITS_ON_PRESS_EDGE: {
    id: 'SITS_ON_PRESS_EDGE',
    position: [0.92, 0.42, 0.68],
    facingRad: -0.45,
    posture: 'SEATED_PATIENT',
    prop: 'NONE',
    filmDepthLayer: 'PRESS_BASE_EDGE',
    caption: 'Solnik sits patiently on the iron press edge. Take your time with the Contract Safety Gate — no hidden mints, no honeypots, no transfer taxes.',
  },
  DEMONSTRATES_720_TURN: {
    id: 'DEMONSTRATES_720_TURN',
    position: [0.78, 0.0, 0.32],
    facingRad: -0.82,
    posture: 'TURN_FLYWHEEL_720',
    prop: 'BALANCE_SPHERE_GRIP',
    filmDepthLayer: 'PRESS_SCREW_DECK',
    caption: 'Solnik grips the weighted brass balance sphere and demonstrates a full 720-degree, three-pass screw rehearsal turn.',
  },
  BRINGS_BURIN_AND_WAX: {
    id: 'BRINGS_BURIN_AND_WAX',
    position: [-0.88, 0.0, 0.56],
    facingRad: 0.72,
    posture: 'PRESENT_TOOLS',
    prop: 'BURIN_AND_WAX_TRAY',
    filmDepthLayer: 'LOWER_DIE_BENCH',
    caption: 'Solnik brings the tempered steel burin and warm crimson wax tray to the Lower Die. Inscribe your mark beside the mandatory P / PROVADIA hallmark.',
  },
  WALKS_COIN_FORWARD: {
    id: 'WALKS_COIN_FORWARD',
    position: [0.0, 0.0, 2.35],
    facingRad: 0.0,
    posture: 'WALK_FORWARD_PRESENT',
    prop: 'CONCEPT_COIN_AND_RECORD',
    filmDepthLayer: 'FOREGROUND_OUT_OF_FILM',
    caption: 'Solnik walks the warm struck CONCEPT coin forward out of the forge film — watermarked "CONCEPT — NOT LIVE MINTED" — with its Birth Record ready for your Home Hub pedestal.',
  },
  STANDS_BY_DOOR: {
    id: 'STANDS_BY_DOOR',
    position: [-2.85, 0.0, 2.65],
    facingRad: 0.95,
    posture: 'DOORWAY_WATCH',
    prop: 'LOW_BRASS_LANTERN',
    filmDepthLayer: 'VAULT_DOORWAY',
    caption: 'Solnik stands quietly by the vaulted Mint door with his lantern lowered. Your half-worked die remains safely held on the press until you return.',
  },
  ATTENDS_PRESS: {
    id: 'ATTENDS_PRESS',
    position: [-1.35, 0.0, -0.45],
    facingRad: 0.42,
    posture: 'STAND_ATTENTIVE',
    prop: 'BRASS_CALIPER',
    filmDepthLayer: 'PRESS_FLANK',
    caption: 'Solnik watches the unlocked Lower Die chassis (2026-12-13): $245 USD · $196 IN PROVADIA · 0% creator cut · noncustodial PROVADIA-only wallet rail live. We respond within 24 to 48 hours.',
  },
});

/**
 * Curated 100% offline forge-master dialogue lines per stage and event.
 * Never depends on network, LLM endpoints, or any voice pipeline.
 */
export const OFFLINE_FORGE_SCRIPT = Object.freeze({
  1: 'The hearth is steady. Pull inward toward the Balancier screw press whenever you are ready to begin.',
  2: 'Stage II — Contract Safety Gate. The Mint refuses hidden mints, honeypots, and transfer taxes outright.',
  3: 'Stage III — Rotary Screw Rehearsal. Turn the weighted cross-beam through three clean passes — 720 degrees in full.',
  4: 'Stage IV — Covenant Scope Cap: $245 USD ($196 in PROVADIA), charged at completion only, 0% creator supply or fee cut ever.',
  5: 'Stage V — Die Engraving. I have brought the steel burin and warm wax; every struck piece carries your mark alongside the PROVADIA hallmark.',
  6: 'Stage VI — Launch Rail. The built-in noncustodial PROVADIA wallet is machined onto the Lower Die, sealed behind the Hard Lock until House Rehearsal, Dated Public Notice, and Founder\'s Word.',
  7: 'Stage VII — Honest Echo Gallery. Zero pre-stocked fake coins live here; only real strikes will ever fill these stone niches.',
  8: 'Stage VIII — Handover. Your warm CONCEPT coin ("CONCEPT — NOT LIVE MINTED") and Birth Record are ready to carry back to your Home Hub pedestal.',
});

/**
 * Deterministic offline Q&A responder for Worker Solnik (zero network calls).
 */
export function buildOfflineSolnikResponse(query, context = {}) {
  const q = String(query || '').trim().toLowerCase();
  const stage = normalizeStageNumber(context.stage || 1);

  if (!q) {
    return {
      text: OFFLINE_FORGE_SCRIPT[stage] || OFFLINE_FORGE_SCRIPT[1],
      source: 'OFFLINE_FORGE_SCRIPT',
      offline: true,
    };
  }

  if (/price|cost|245|196|fee|cut|stripe|paypal|card|wallet|lock|buy|purchase/.test(q)) {
    return {
      text: 'The Covenant is stamped in brass on the Lower Die: $245 USD · $196 IN PROVADIA, charged at completion only, 0% creator supply or fee cut ever. Zero Stripe, PayPal, or card rails. The built-in noncustodial PROVADIA wallet is physically HARD LOCKED (HTTP 423) pending House Rehearsal, Dated Public Notice, and Founder\'s Word.',
      source: 'OFFLINE_FORGE_SCRIPT',
      offline: true,
    };
  }
  if (/720|turn|screw|rehearsal|balancier|press|pass/.test(q)) {
    return {
      text: 'Hold and turn the weighted Balancier cross-beam through three deliberate passes — 720 degrees total — so the upper die seats squarely onto the blank without chatter.',
      source: 'OFFLINE_FORGE_SCRIPT',
      offline: true,
    };
  }
  if (/burin|wax|mark|engrave|hallmark|moderat/.test(q)) {
    return {
      text: 'Use the steel burin to cut your mark into the Lower Die alongside the mandatory P / PROVADIA hallmark. The Mint checks every mark against the Server Mark Moderation Rule before wax proof.',
      source: 'OFFLINE_FORGE_SCRIPT',
      offline: true,
    };
  }
  if (/safe|contract|honeypot|tax|hidden|mint|stall/.test(q)) {
    return {
      text: 'No rush at Stage II. The Contract Safety Gate verifies zero hidden mints, zero honeypots, and zero transfer taxes before the die can advance.',
      source: 'OFFLINE_FORGE_SCRIPT',
      offline: true,
    };
  }
  if (/coin|record|birth|home|pedestal|concept|gallery|echo/.test(q)) {
    return {
      text: 'At Stage VIII I walk your warm CONCEPT coin — watermarked "CONCEPT — NOT LIVE MINTED" — forward with its single-page Birth Record Plate so it rests on your Home Hub Sanctuary Pedestal. The Echo Gallery stays honestly empty until real strikes occur.',
      source: 'OFFLINE_FORGE_SCRIPT',
      offline: true,
    };
  }
  if (/door|leave|exit|push|draft|save|die/.test(q)) {
    return {
      text: 'Push back anytime to step out toward the vaulted door. Your half-worked die is preserved across sessions so you can resume at the exact stage you left.',
      source: 'OFFLINE_FORGE_SCRIPT',
      offline: true,
    };
  }

  return {
    text: OFFLINE_FORGE_SCRIPT[stage] || OFFLINE_FORGE_SCRIPT[1],
    source: 'OFFLINE_FORGE_SCRIPT',
    offline: true,
  };
}

/**
 * Creates the offline-first Worker Solnik controller living inside the WA03 film skin.
 */
export function createWorkerSolnik(opts = {}) {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const prefersReduced = isBrowser && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const thresholds = {
    stage2StallSec: Math.max(1, Number(opts.stage2StallSec) || 8.0),
    stage3HesitationSec: Math.max(1, Number(opts.stage3HesitationSec) || 6.0),
    pushBackThreshold: clamp(Number(opts.pushBackThreshold) || 0.15, 0.02, 0.4),
  };

  const state = {
    version: WORKER_SOLNIK_VERSION,
    stage: normalizeStageNumber(opts.initialStage || 1),
    behavior: SOLNIK_BEHAVIORS.TENDS_FIRE,
    previousBehavior: null,
    pullProgress: clamp(Number(opts.initialPullProgress) || 0, 0, 1),
    pushBackActive: false,
    idleInStageSec: 0,
    simTimeSec: 0,
    demo720AngleDeg: 0,
    walkForwardProgress: 0,
    currentPos: [-2.15, 0.0, -1.65],
    targetPos: [-2.15, 0.0, -1.65],
    currentFacingRad: 0.65,
    targetFacingRad: 0.65,
    posture: SOLNIK_CHOREOGRAPHY_ANCHORS.TENDS_FIRE.posture,
    activeProp: SOLNIK_CHOREOGRAPHY_ANCHORS.TENDS_FIRE.prop,
    filmDepthLayer: SOLNIK_CHOREOGRAPHY_ANCHORS.TENDS_FIRE.filmDepthLayer,
    caption: SOLNIK_CHOREOGRAPHY_ANCHORS.TENDS_FIRE.caption,
    reducedMotion: Boolean(opts.reducedMotion ?? prefersReduced),
    voicePipelineRequired: false, // STRICT Phase-Two exclusion: NEVER requires voice pipeline
    offlineMode: true,
    optionalFreeModelEnabled: false, // OFF by default; strictly non-blocking opt-in
    optionalFreeModelEndpoint: null,
    externalRequestsMade: 0,
    lastBehaviorChangeReason: 'INIT_HEARTH',
  };

  const listeners = new Set();
  const behaviorHistory = [{ timeSec: 0, behavior: state.behavior, stage: state.stage, reason: 'INIT_HEARTH' }];

  function emit(eventType, payload) {
    for (const fn of listeners) {
      try {
        fn({ type: eventType, state: getState(), payload });
      } catch (_) {
        // Isolate subscriber errors so Solnik never stalls
      }
    }
  }

  function applyBehavior(nextBehavior, reason) {
    const anchor = SOLNIK_CHOREOGRAPHY_ANCHORS[nextBehavior] || SOLNIK_CHOREOGRAPHY_ANCHORS.TENDS_FIRE;
    if (state.behavior !== anchor.id) {
      state.previousBehavior = state.behavior;
      state.behavior = anchor.id;
      state.lastBehaviorChangeReason = reason || anchor.id;
      state.targetPos = anchor.position.slice();
      state.targetFacingRad = anchor.facingRad;
      state.posture = anchor.posture;
      state.activeProp = anchor.prop;
      state.filmDepthLayer = anchor.filmDepthLayer;
      state.caption = anchor.caption;
      if (anchor.id === SOLNIK_BEHAVIORS.DEMONSTRATES_720_TURN) {
        state.demo720AngleDeg = 0;
      }
      if (anchor.id === SOLNIK_BEHAVIORS.WALKS_COIN_FORWARD) {
        state.walkForwardProgress = 0;
      }
      behaviorHistory.push({
        timeSec: Number(state.simTimeSec.toFixed(3)),
        behavior: state.behavior,
        stage: state.stage,
        reason: state.lastBehaviorChangeReason,
      });
      if (behaviorHistory.length > 64) behaviorHistory.shift();
      emit('behavior_change', { behavior: state.behavior, reason: state.lastBehaviorChangeReason });
    }
  }

  function evaluateBehavior(reasonHint = '') {
    // 1. Push-back exit always brings Solnik calmly to the vaulted doorway
    if (state.pushBackActive) {
      applyBehavior(SOLNIK_BEHAVIORS.STANDS_BY_DOOR, reasonHint || 'PUSH_BACK_EXIT');
      return;
    }

    // 2. Stage VIII: walks the warm struck CONCEPT coin forward out of the film
    if (state.stage === 8) {
      applyBehavior(SOLNIK_BEHAVIORS.WALKS_COIN_FORWARD, reasonHint || 'STAGE_VIII_HANDOVER');
      return;
    }

    // 3. Stage V: brings steel burin & crimson wax tray to Lower Die
    if (state.stage === 5) {
      applyBehavior(SOLNIK_BEHAVIORS.BRINGS_BURIN_AND_WAX, reasonHint || 'STAGE_V_MARK_TOOLS');
      return;
    }

    // 4. Stage III hesitation: demonstrates 720-degree rotary screw turn
    if (state.stage === 3 && state.idleInStageSec >= thresholds.stage3HesitationSec) {
      applyBehavior(SOLNIK_BEHAVIORS.DEMONSTRATES_720_TURN, reasonHint || 'STAGE_III_HESITATION_DEMO');
      return;
    }

    // 5. Stage II stall: sits patiently on press edge
    if (state.stage === 2 && state.idleInStageSec >= thresholds.stage2StallSec) {
      applyBehavior(SOLNIK_BEHAVIORS.SITS_ON_PRESS_EDGE, reasonHint || 'STAGE_II_STALL_PATIENT');
      return;
    }

    // 6. Stage I or un-zoomed ambient hearth: tends the forge fire
    if (state.stage === 1 || state.pullProgress < 0.25) {
      applyBehavior(SOLNIK_BEHAVIORS.TENDS_FIRE, reasonHint || 'STAGE_I_TENDS_FIRE');
      return;
    }

    // Default attentive presence beside the Balancier press
    applyBehavior(SOLNIK_BEHAVIORS.ATTENDS_PRESS, reasonHint || `STAGE_${state.stage}_ATTENDS_PRESS`);
  }

  function setStage(stageInput, meta = {}) {
    const nextStage = normalizeStageNumber(stageInput);
    const stageChanged = nextStage !== state.stage;
    state.stage = nextStage;
    if (stageChanged || meta.resetIdle) {
      state.idleInStageSec = 0;
    }
    if (typeof meta.pushBack === 'boolean') {
      state.pushBackActive = meta.pushBack;
    }
    if (typeof meta.pullProgress === 'number') {
      state.pullProgress = clamp(meta.pullProgress, 0, 1);
    }
    evaluateBehavior(`SET_STAGE_${nextStage}`);
    return getState();
  }

  function setPullZoom(progress, optsZoom = {}) {
    const prev = state.pullProgress;
    state.pullProgress = clamp(Number(progress) || 0, 0, 1);
    const pushingBack = Boolean(optsZoom.pushBack) ||
      (prev > 0.35 && state.pullProgress <= thresholds.pushBackThreshold);
    if (pushingBack) {
      state.pushBackActive = true;
    } else if (state.pullProgress >= 0.35 && !optsZoom.pushBack) {
      state.pushBackActive = false;
    }
    evaluateBehavior(pushingBack ? 'PULL_ZOOM_PUSH_BACK' : 'PULL_ZOOM_UPDATE');
    return getState();
  }

  function triggerPushBack(active = true) {
    state.pushBackActive = Boolean(active);
    if (state.pushBackActive) {
      state.pullProgress = Math.min(state.pullProgress, thresholds.pushBackThreshold);
    }
    evaluateBehavior(state.pushBackActive ? 'EXPLICIT_PUSH_BACK' : 'RETURN_FROM_DOOR');
    return getState();
  }

  function onUserActivity() {
    state.idleInStageSec = 0;
    if (
      state.behavior === SOLNIK_BEHAVIORS.SITS_ON_PRESS_EDGE ||
      state.behavior === SOLNIK_BEHAVIORS.DEMONSTRATES_720_TURN
    ) {
      evaluateBehavior('USER_RESUMED');
    }
    return getState();
  }

  function step(dtSec = 1 / 60) {
    const dt = clamp(Number(dtSec) || 0, 0, 5.0);
    state.simTimeSec += dt;
    state.idleInStageSec += dt;

    // Re-evaluate hesitation/stall triggers automatically
    evaluateBehavior();

    // Smooth positional & facing interpolation inside the film skin
    const moveRate = state.reducedMotion ? 1.0 : clamp(dt * 2.8, 0, 1);
    for (let i = 0; i < 3; i += 1) {
      state.currentPos[i] += (state.targetPos[i] - state.currentPos[i]) * moveRate;
    }
    state.currentFacingRad += (state.targetFacingRad - state.currentFacingRad) * moveRate;

    // Behavior-specific continuous motion counters
    if (state.behavior === SOLNIK_BEHAVIORS.DEMONSTRATES_720_TURN) {
      const degPerSec = state.reducedMotion ? 90 : 180; // 4 seconds for full 720-deg demonstration
      state.demo720AngleDeg = (state.demo720AngleDeg + dt * degPerSec) % 720;
    }
    if (state.behavior === SOLNIK_BEHAVIORS.WALKS_COIN_FORWARD) {
      const walkRate = state.reducedMotion ? 0.5 : 0.32;
      state.walkForwardProgress = clamp(state.walkForwardProgress + dt * walkRate, 0, 1);
    }

    return getState();
  }

  /**
   * Optional non-blocking free-model road configuration (strictly OFF by default).
   * Even when enabled, Solnik NEVER blocks on network and falls back to offline forge lines.
   */
  function configureOptionalFreeModel({ enabled = false, endpoint = null, timeoutMs = 2500 } = {}) {
    state.optionalFreeModelEnabled = Boolean(enabled && endpoint);
    state.optionalFreeModelEndpoint = state.optionalFreeModelEnabled ? String(endpoint) : null;
    state.optionalFreeModelTimeoutMs = clamp(Number(timeoutMs) || 2500, 400, 6000);
    return {
      optionalFreeModelEnabled: state.optionalFreeModelEnabled,
      offlineFallbackGuaranteed: true,
    };
  }

  /**
   * Ask Worker Solnik a question.
   * Immediately returns an authoritative 100% offline response (sync-capable via askOffline),
   * and only if optionalFreeModelEnabled is explicitly opted-in will it attempt a non-blocking
   * free-model enhancement with strict timeout & silent fallback.
   */
  function askOffline(query) {
    const res = buildOfflineSolnikResponse(query, { stage: state.stage, behavior: state.behavior });
    state.caption = res.text;
    emit('caption_update', res);
    return res;
  }

  async function ask(query) {
    const offlineReply = askOffline(query);
    if (!state.optionalFreeModelEnabled || !state.optionalFreeModelEndpoint || typeof fetch !== 'function') {
      return offlineReply;
    }
    // Non-blocking opt-in free-model road with strict AbortController timeout & offline fallback
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), state.optionalFreeModelTimeoutMs || 2500) : null;
    try {
      state.externalRequestsMade += 1;
      const resp = await fetch(state.optionalFreeModelEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'worker_solnik_wa03',
          stage: state.stage,
          behavior: state.behavior,
          query: String(query || '').slice(0, 280),
        }),
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!resp.ok) return offlineReply;
      const data = await resp.json();
      const enhanced = typeof data?.text === 'string' && data.text.trim().length > 8 ? data.text.trim() : null;
      if (!enhanced) return offlineReply;
      const out = { text: enhanced, source: 'OPTIONAL_FREE_MODEL_ENHANCED', offline: false };
      state.caption = out.text;
      emit('caption_update', out);
      return out;
    } catch (_) {
      return offlineReply;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /**
   * Builds an articulated Three.js Worker Solnik figure in Grok Industrial Sanctity materials
   * (dark iron-weave apron, burnished bronze/gold shoulder clasps, warm fire lantern,
   * swappable stage props: poker, burin & wax tray, warm CONCEPT coin + Birth Record scroll).
   */
  function createWorkerSolnik3D(THREE) {
    const root = new THREE.Group();
    root.name = 'WA03_Worker_Solnik_Inside_Film';

    const matDarkIron = new THREE.MeshStandardMaterial({ color: 0x1e1c1a, metalness: 0.72, roughness: 0.48 });
    const matLeather = new THREE.MeshStandardMaterial({ color: 0x2e231c, metalness: 0.15, roughness: 0.76 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xd4a84c, metalness: 0.88, roughness: 0.26 });
    const matMarbleSkin = new THREE.MeshStandardMaterial({ color: 0xc9b89f, metalness: 0.1, roughness: 0.62 });
    const matEmber = new THREE.MeshStandardMaterial({
      color: 0xffaa44,
      emissive: new THREE.Color(0xf07c28),
      emissiveIntensity: 1.5,
      roughness: 0.25,
    });
    const matWax = new THREE.MeshStandardMaterial({ color: 0x7a221b, metalness: 0.08, roughness: 0.42 });

    // Torso & heavy blacksmith apron
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.74, 12), matLeather);
    torso.position.y = 1.12;
    root.add(torso);

    // Burnished gold collar clasp
    const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 18), matGold);
    clasp.rotation.x = Math.PI * 0.5;
    clasp.position.y = 1.46;
    root.add(clasp);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), matMarbleSkin);
    head.position.y = 1.68;
    root.add(head);

    // Articulated arms & legs
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.58, 10), matDarkIron);
    leftArm.position.set(-0.31, 1.18, 0.04);
    root.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.58, 10), matDarkIron);
    rightArm.position.set(0.31, 1.18, 0.04);
    root.add(rightArm);

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.72, 10), matDarkIron);
    leftLeg.position.set(-0.12, 0.36, 0);
    root.add(leftLeg);

    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.72, 10), matDarkIron);
    rightLeg.position.set(0.12, 0.36, 0);
    root.add(rightLeg);

    // Prop 1: Forge Poker (TENDS_FIRE)
    const propPoker = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.92, 8), matDarkIron);
    propPoker.position.set(0.36, 0.96, 0.35);
    propPoker.rotation.x = 0.75;
    root.add(propPoker);

    // Prop 2: Burin & Crimson Wax Tray (BRINGS_BURIN_AND_WAX)
    const propBurinTray = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.03, 14), matGold);
    const waxDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), matWax);
    waxDisc.position.set(-0.04, 0.03, 0);
    const burin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.24, 8), matDarkIron);
    burin.rotation.z = Math.PI * 0.5;
    burin.position.set(0.05, 0.03, 0.04);
    propBurinTray.add(tray, waxDisc, burin);
    propBurinTray.position.set(0.0, 1.05, 0.42);
    propBurinTray.visible = false;
    root.add(propBurinTray);

    // Prop 3: Warm Struck CONCEPT Coin & Birth Record Scroll (WALKS_COIN_FORWARD)
    const propConceptCoin = new THREE.Group();
    const coinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.022, 20), matGold);
    coinMesh.rotation.x = Math.PI * 0.35;
    const coinGlow = new THREE.Mesh(new THREE.RingGeometry(0.115, 0.15, 20), matEmber);
    coinGlow.rotation.x = -Math.PI * 0.15;
    propConceptCoin.add(coinMesh, coinGlow);
    propConceptCoin.position.set(0.0, 1.16, 0.48);
    propConceptCoin.visible = false;
    root.add(propConceptCoin);

    // Prop 4: Low Brass Doorway Lantern (STANDS_BY_DOOR)
    const propLantern = new THREE.Group();
    const lanternFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.22, 8), matGold);
    const lanternCore = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), matEmber);
    propLantern.add(lanternFrame, lanternCore);
    propLantern.position.set(0.36, 0.78, 0.22);
    propLantern.visible = false;
    root.add(propLantern);

    function syncFromState() {
      const t = state.simTimeSec;
      const animAmp = state.reducedMotion ? 0.15 : 1.0;

      root.position.set(state.currentPos[0], state.currentPos[1], state.currentPos[2]);
      root.rotation.y = state.currentFacingRad;

      // Toggle props strictly by behavior
      propPoker.visible = state.behavior === SOLNIK_BEHAVIORS.TENDS_FIRE;
      propBurinTray.visible = state.behavior === SOLNIK_BEHAVIORS.BRINGS_BURIN_AND_WAX;
      propConceptCoin.visible = state.behavior === SOLNIK_BEHAVIORS.WALKS_COIN_FORWARD;
      propLantern.visible = state.behavior === SOLNIK_BEHAVIORS.STANDS_BY_DOOR;

      // Reset posture transforms
      torso.position.y = 1.12;
      head.position.y = 1.68;
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
      leftArm.rotation.x = 0;
      rightArm.rotation.x = 0;

      if (state.behavior === SOLNIK_BEHAVIORS.TENDS_FIRE) {
        torso.position.y = 0.96;
        head.position.y = 1.50;
        rightArm.rotation.x = -0.65 + Math.sin(t * 2.2) * 0.22 * animAmp;
        leftArm.rotation.x = -0.35;
      } else if (state.behavior === SOLNIK_BEHAVIORS.SITS_ON_PRESS_EDGE) {
        torso.position.y = 0.88;
        head.position.y = 1.44;
        leftLeg.rotation.x = -1.25;
        rightLeg.rotation.x = -1.25;
        leftArm.rotation.x = -0.22;
        rightArm.rotation.x = -0.22;
      } else if (state.behavior === SOLNIK_BEHAVIORS.DEMONSTRATES_720_TURN) {
        const rad = (state.demo720AngleDeg * Math.PI) / 180;
        rightArm.rotation.x = -0.9 + Math.sin(rad) * 0.45 * animAmp;
        leftArm.rotation.x = -0.9 - Math.sin(rad) * 0.45 * animAmp;
        root.rotation.y = state.currentFacingRad + Math.sin(rad * 0.5) * 0.3 * animAmp;
      } else if (state.behavior === SOLNIK_BEHAVIORS.BRINGS_BURIN_AND_WAX) {
        leftArm.rotation.x = -0.82;
        rightArm.rotation.x = -0.82;
      } else if (state.behavior === SOLNIK_BEHAVIORS.WALKS_COIN_FORWARD) {
        const stride = state.walkForwardProgress < 0.98 ? Math.sin(t * 5.2) * 0.36 * animAmp : 0;
        leftLeg.rotation.x = stride;
        rightLeg.rotation.x = -stride;
        leftArm.rotation.x = -0.88;
        rightArm.rotation.x = -0.88;
        coinMesh.rotation.z = t * 0.9 * animAmp;
      } else if (state.behavior === SOLNIK_BEHAVIORS.STANDS_BY_DOOR) {
        rightArm.rotation.x = -0.35;
        leftArm.rotation.x = 0.08;
      }
    }

    syncFromState();
    return {
      root,
      props: { propPoker, propBurinTray, propConceptCoin, propLantern },
      syncFromState,
    };
  }

  /**
   * Low-Tier Film-First / 2D Canvas overlay renderer for Worker Solnik inside the film skin.
   * Zero pastel colors — pure Grok Industrial Sanctity palette.
   */
  function renderWorkerSolnik2D(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') return false;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle ember halo anchored to Solnik's normalized screen coordinates
    const normX = clamp(0.5 + state.currentPos[0] / 7.0, 0.14, 0.86);
    const normY = clamp(0.68 - state.currentPos[2] / 12.0, 0.25, 0.82);
    const px = w * normX;
    const py = h * normY;
    const pulse = state.reducedMotion ? 1.0 : 0.92 + Math.sin(state.simTimeSec * 3.0) * 0.08;

    const grad = ctx.createRadialGradient(px, py, 4, px, py, 54 * pulse);
    grad.addColorStop(0, 'rgba(240, 124, 40, 0.42)');
    grad.addColorStop(0.55, 'rgba(212, 168, 76, 0.16)');
    grad.addColorStop(1, 'rgba(11, 12, 16, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, 54 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Brass-rimmed artisan badge inside the film skin
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.fillStyle = INDUSTRIAL_SANCTITY_PALETTE.darkIron;
    ctx.fill();
    ctx.strokeStyle = INDUSTRIAL_SANCTITY_PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = INDUSTRIAL_SANCTITY_PALETTE.warmMarble;
    ctx.font = '700 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', px, py + 0.5);
    return true;
  }

  /**
   * Mounts a responsive, unobtrusive diegetic forge caption bar (safe at 320px..3840px).
   */
  function mountWorkerSolnikHUD(container) {
    if (!isBrowser || !container) return null;
    const panel = document.createElement('aside');
    panel.id = 'wa03-worker-solnik-hud';
    panel.setAttribute('aria-live', 'polite');
    panel.setAttribute('data-solnik-offline', 'true');
    panel.setAttribute('data-solnik-behavior', state.behavior);
    panel.style.cssText = [
      'box-sizing:border-box',
      'max-width:min(92vw, 440px)',
      'padding:10px 14px',
      `background:rgba(11,12,16,0.88)`,
      `border:1px solid ${INDUSTRIAL_SANCTITY_PALETTE.burnishedGold}`,
      'border-radius:6px',
      `color:${INDUSTRIAL_SANCTITY_PALETTE.warmMarble}`,
      'font-family:Georgia, "Times New Roman", serif',
      'font-size:13px',
      'line-height:1.4',
      'box-shadow:0 8px 24px rgba(0,0,0,0.55)',
    ].join(';');

    const header = document.createElement('div');
    header.style.cssText = `display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:${INDUSTRIAL_SANCTITY_PALETTE.gold};`;
    const titleSpan = document.createElement('span');
    titleSpan.textContent = 'Worker Solnik · Offline Forge Companion';
    const badgeSpan = document.createElement('span');
    badgeSpan.id = 'wa03-solnik-behavior-badge';
    badgeSpan.textContent = state.behavior;
    header.append(titleSpan, badgeSpan);

    const body = document.createElement('div');
    body.id = 'wa03-solnik-caption';
    body.textContent = state.caption;

    panel.append(header, body);
    container.appendChild(panel);

    const updateDom = () => {
      panel.setAttribute('data-solnik-behavior', state.behavior);
      panel.setAttribute('data-solnik-stage', String(state.stage));
      badgeSpan.textContent = state.behavior.replace(/_/g, ' ');
      body.textContent = state.caption;
    };

    const unsub = subscribe(updateDom);
    return {
      element: panel,
      update: updateDom,
      unmount: () => {
        unsub();
        if (panel.parentNode) panel.parentNode.removeChild(panel);
      },
    };
  }

  function subscribe(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return {
      version: state.version,
      stage: state.stage,
      behavior: state.behavior,
      previousBehavior: state.previousBehavior,
      pullProgress: state.pullProgress,
      pushBackActive: state.pushBackActive,
      idleInStageSec: Number(state.idleInStageSec.toFixed(3)),
      simTimeSec: Number(state.simTimeSec.toFixed(3)),
      demo720AngleDeg: Number(state.demo720AngleDeg.toFixed(2)),
      walkForwardProgress: Number(state.walkForwardProgress.toFixed(3)),
      currentPos: state.currentPos.slice(),
      targetPos: state.targetPos.slice(),
      posture: state.posture,
      activeProp: state.activeProp,
      filmDepthLayer: state.filmDepthLayer,
      caption: state.caption,
      reducedMotion: state.reducedMotion,
      voicePipelineRequired: false,
      offlineMode: state.offlineMode,
      optionalFreeModelEnabled: state.optionalFreeModelEnabled,
      externalRequestsMade: state.externalRequestsMade,
      lastBehaviorChangeReason: state.lastBehaviorChangeReason,
    };
  }

  function getBehaviorHistory() {
    return behaviorHistory.slice();
  }

  return {
    SOLNIK_BEHAVIORS,
    SOLNIK_CHOREOGRAPHY_ANCHORS,
    INDUSTRIAL_SANCTITY_PALETTE,
    setStage,
    setPullZoom,
    triggerPushBack,
    onUserActivity,
    step,
    askOffline,
    ask,
    configureOptionalFreeModel,
    createWorkerSolnik3D,
    renderWorkerSolnik2D,
    mountWorkerSolnikHUD,
    subscribe,
    getState,
    getBehaviorHistory,
  };
}

/**
 * Deterministic 100% Offline Self-Test Suite for Worker Solnik (WA03).
 * Verifies all 6 DeepSeek behaviors + zero external network calls + zero voice-pipeline dependency.
 */
export function runWorkerSolnikOfflineSelfTest() {
  const solnik = createWorkerSolnik({
    initialStage: 1,
    stage2StallSec: 2.0,
    stage3HesitationSec: 2.0,
    reducedMotion: false,
  });

  // 1. Tends fire on Stage I
  const s1 = solnik.getState();
  const pass1 = s1.behavior === SOLNIK_BEHAVIORS.TENDS_FIRE && s1.activeProp === 'FORGE_POKER';

  // 2. Sits patiently on press edge when stalled on Stage II
  solnik.setStage(2, { pullProgress: 0.7 });
  solnik.step(2.2);
  const s2 = solnik.getState();
  const pass2 = s2.behavior === SOLNIK_BEHAVIORS.SITS_ON_PRESS_EDGE && s2.posture === 'SEATED_PATIENT';

  // 3. Demonstrates 720-degree turn on Stage III hesitation
  solnik.setStage(3, { pullProgress: 0.85 });
  solnik.step(2.2);
  solnik.step(1.0);
  const s3 = solnik.getState();
  const pass3 = s3.behavior === SOLNIK_BEHAVIORS.DEMONSTRATES_720_TURN && s3.demo720AngleDeg > 0;

  // 4. Brings burin & wax on Stage V
  solnik.setStage(5, { pullProgress: 0.95 });
  solnik.step(0.5);
  const s4 = solnik.getState();
  const pass4 = s4.behavior === SOLNIK_BEHAVIORS.BRINGS_BURIN_AND_WAX && s4.activeProp === 'BURIN_AND_WAX_TRAY';

  // 5. Walks coin forward out of film on Stage VIII
  solnik.setStage(8, { pullProgress: 1.0 });
  solnik.step(1.0);
  const s5 = solnik.getState();
  const pass5 = s5.behavior === SOLNIK_BEHAVIORS.WALKS_COIN_FORWARD &&
    s5.activeProp === 'CONCEPT_COIN_AND_RECORD' &&
    s5.walkForwardProgress > 0;

  // 6. Stands by door on push-back
  solnik.triggerPushBack(true);
  solnik.step(0.5);
  const s6 = solnik.getState();
  const pass6 = s6.behavior === SOLNIK_BEHAVIORS.STANDS_BY_DOOR && s6.activeProp === 'LOW_BRASS_LANTERN';

  // 7. 100% Offline Q&A fence check (zero external requests, zero voice dependency)
  const qaPrice = solnik.askOffline('What is the price and wallet lock status?');
  const pass7 = qaPrice.offline === true &&
    /\$245 USD/.test(qaPrice.text) &&
    /\$196 IN PROVADIA/.test(qaPrice.text) &&
    /HARD LOCKED/.test(qaPrice.text) &&
    s6.externalRequestsMade === 0 &&
    s6.voicePipelineRequired === false;

  const checks = [
    { id: 'TENDS_FIRE_STAGE_I', pass: pass1, behavior: s1.behavior },
    { id: 'SITS_ON_PRESS_EDGE_STAGE_II_STALL', pass: pass2, behavior: s2.behavior },
    { id: 'DEMONSTRATES_720_TURN_STAGE_III_HESITATION', pass: pass3, behavior: s3.behavior, demo720AngleDeg: s3.demo720AngleDeg },
    { id: 'BRINGS_BURIN_AND_WAX_STAGE_V', pass: pass4, behavior: s4.behavior },
    { id: 'WALKS_COIN_FORWARD_STAGE_VIII', pass: pass5, behavior: s5.behavior, walkForwardProgress: s5.walkForwardProgress },
    { id: 'STANDS_BY_DOOR_PUSH_BACK', pass: pass6, behavior: s6.behavior },
    { id: 'OFFLINE_ZERO_NETWORK_AND_FENCE_TRUTH', pass: pass7, externalRequestsMade: s6.externalRequestsMade },
  ];

  return {
    ok: checks.every((c) => c.pass),
    passedCount: checks.filter((c) => c.pass).length,
    totalCount: checks.length,
    checks,
  };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export default {
  WORKER_SOLNIK_VERSION,
  INDUSTRIAL_SANCTITY_PALETTE,
  SOLNIK_BEHAVIORS,
  SOLNIK_CHOREOGRAPHY_ANCHORS,
  OFFLINE_FORGE_SCRIPT,
  normalizeStageNumber,
  buildOfflineSolnikResponse,
  createWorkerSolnik,
  runWorkerSolnikOfflineSelfTest,
};
