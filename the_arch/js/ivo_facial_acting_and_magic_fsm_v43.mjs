/**
 * PROVADIA v43.0.0-sandbox — IVO: THE FIRST AI CYBORG
 * Pure ESM Facial Acting, Weta/Alita Eye-Lead (+0.12s), Pre-Speech Breath,
 * Dry-Way Spell Channeling (< 82% Epoch-Revoked Interrupt Gate), and
 * Preserved v42 Walk Redirect / Companion Notice / Cancelable Lantern Controller.
 *
 * Zero external dependencies — directly importable by Node unit tests and Three.js viewers.
 */

export const IVO_MORPH_TARGET_NAMES = Object.freeze([
  'blink_L',
  'blink_R',
  'brow_inner_up',
  'brow_outer_up_L',
  'brow_outer_up_R',
  'brow_furrow',
  'smile_warm',
  'lip_part_breath',
  'jaw_open',
  'mouth_viseme_aa',
  'mouth_viseme_oh',
  'mouth_viseme_ee',
]);

export const IVO_ACTING_DEFAULTS = Object.freeze({
  eyeLeadSec: 0.12,
  preSpeechBreathSec: 0.18,
  eyeMaxYawRad: 0.42,
  eyeMaxPitchRad: 0.26,
  headMaxYawRad: 0.65,
  headMaxPitchRad: 0.32,
  eyeSlewRateRadPerSec: 18.0,
  headSlewRateRadPerSec: 4.2,
  blinkDurationSec: 0.14,
  blinkAsymmetrySec: 0.015,
  spellDurationSec: 2.0,
  spellCommitProgress: 0.82,
  lanternDurationSec: 2.0,
  lanternCommitProgress: 0.82,
  companionNoticeDelaySec: 0.36,
  redirectYawThresholdRad: 0.28,
  walkSpeedMps: 2.35,
  maxTurnRateRadPerSec: 4.8,
});

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function wrapAngleRad(angle) {
  let a = Number(angle) || 0;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function createDeterministicRng(seed = 430150) {
  let s = (Number(seed) || 430150) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function createZeroMorphs() {
  const m = {};
  for (const name of IVO_MORPH_TARGET_NAMES) m[name] = 0;
  return m;
}

/**
 * Creates Ivo's unified v43 Facial Acting + Eye-Lead + Spell Gate + v42 Walk/Companion/Lantern Controller.
 */
export function createIvoFacialActingAndMagicController(config = {}) {
  const cfg = { ...IVO_ACTING_DEFAULTS, ...config };
  const rng = createDeterministicRng(config.seed ?? 430150);

  let simTimeSec = 0;
  let glowEnabled = Boolean(config.glowEnabled ?? false); // Glow OFF by default to prove bare acting!

  // Ivo body/locomotion state (preserves v42 walk redirect without teleporting)
  const body = {
    x: Number(config.startX ?? 0),
    y: Number(config.startY ?? 0),
    z: Number(config.startZ ?? 0),
    yaw: Number(config.initialYawRad ?? 0),
    desiredYaw: Number(config.initialYawRad ?? 0),
    speedMps: 0,
    bankRad: 0,
    destination: null,
    locomotionState: 'IDLE',
  };

  // Preserved v42 Companion ('Obsidian Archivist') redirect-notice state
  const companion = {
    id: 'obsidian_archivist',
    x: body.x - 2.1,
    y: body.y,
    z: body.z - 1.2,
    yaw: body.yaw,
    headGazeYaw: body.yaw,
    state: 'IDLE_FORMATION',
    statusText: 'Holding companion formation',
    noticeTimerSec: 0,
    noticedRedirectCount: 0,
  };

  // 3D Eye Rig (Eye_L, Eye_R) + Head Rig with strict +0.12s Eye Lead
  const eyes = {
    Eye_L: { yaw: 0, pitch: 0 },
    Eye_R: { yaw: 0, pitch: 0 },
    targetYaw: 0,
    targetPitch: 0,
    vergenceRad: 0,
    saccadeOffsetYaw: 0,
    saccadeOffsetPitch: 0,
    nextSaccadeInSec: 0.45 + rng() * 0.65,
    leadTimerSec: 0, // While > 0, eyes dart first and head holds!
    targetId: null,
    targetPos: null,
    eyelineLocked: false,
  };

  const head = {
    yaw: 0,
    pitch: 0,
    roll: 0,
    targetYaw: 0,
    targetPitch: 0,
    targetRoll: 0,
    pendingTargetYaw: 0,
    pendingTargetPitch: 0,
    headFollowStartedAtSec: null,
    eyeDartStartedAtSec: null,
  };

  // Asymmetric natural blink state
  const blink = {
    active: false,
    elapsedSec: 0,
    nextBlinkInSec: 2.8 + rng() * 1.8,
    blinkCount: 0,
    lastLeftPeak: 0,
    lastRightPeak: 0,
  };

  // Facial acting & speech state
  const acting = {
    mode: 'IDLE_ATTENTIVE', // IDLE_ATTENTIVE | CURIOUS_RECOGNITION | PRE_SPEECH_EYE_LEAD | PRE_SPEECH_BREATH | SPEAKING | SPELL_CHANNEL_SCAN | SPELL_INTERRUPTED_RECOVERY
    curiosityWeight: 0,
    curiosityTargetId: null,
    curiosityActiveWithGlowOff: false,
    speech: {
      active: false,
      phase: 'NONE', // NONE | EYE_LEAD | BREATH | SPEAKING
      utterance: '',
      elapsedSec: 0,
      durationSec: 0,
      breathCompleted: false,
      isSpeaking: false,
      eyeDartAtSec: null,
      breathStartAtSec: null,
      speechStartAtSec: null,
    },
    morphs: createZeroMorphs(),
  };

  // Strict < 82% Dry-Way Spell Channeling & Epoch-Revoked Interrupt Gate
  let activeSpellEpoch = 0;
  const committedSpellEpochs = new Set();
  const revokedSpellEpochs = new Set();
  let spell = {
    active: false,
    epochId: 0,
    plan: null,
    progress: 0,
    elapsedSec: 0,
    durationSec: cfg.spellDurationSec,
    commitProgress: cfg.spellCommitProgress,
    committed: false,
    cancelled: false,
    cancelReason: null,
    worldMutationsApplied: 0,
    mutatorFn: null,
    lastCommitResult: null,
  };

  // Preserved v42 Cancelable Street Lantern Gesture (< 82% gate)
  let activeLanternEpoch = 0;
  const lanterns = new Map([
    ['corner_brass_lantern', { id: 'corner_brass_lantern', lit: false, intensity: 0, committedEpoch: null }],
  ]);
  let lanternGesture = {
    active: false,
    epochId: 0,
    lanternId: null,
    progress: 0,
    elapsedSec: 0,
    durationSec: cfg.lanternDurationSec,
    commitProgress: cfg.lanternCommitProgress,
    committed: false,
    cancelled: false,
    cancelReason: null,
  };

  const events = [];
  function logEvent(type, detail = {}) {
    events.push({ tSec: Number(simTimeSec.toFixed(4)), type, ...detail });
    if (events.length > 250) events.shift();
  }

  function setGlowEnabled(enabled) {
    glowEnabled = Boolean(enabled);
    logEvent('GLOW_MODE_CHANGED', { glowEnabled });
    return glowEnabled;
  }

  function computeLookAngles(targetPos) {
    const eyeHeightY = body.y + 1.62;
    const dx = Number(targetPos.x ?? 0) - body.x;
    const dy = Number(targetPos.y ?? eyeHeightY) - eyeHeightY;
    const dz = Number(targetPos.z ?? 3) - body.z;
    const horizDist = Math.max(0.25, Math.hypot(dx, dz));
    const worldYaw = Math.atan2(dx, dz);
    const relYaw = wrapAngleRad(worldYaw - body.yaw);
    const relPitch = Math.atan2(dy, horizDist);
    // Physiological vergence (eyes converge slightly for near targets < 3.5m)
    const vergenceRad = clamp(0.032 / horizDist, 0.004, 0.065);
    return { relYaw, relPitch, vergenceRad, horizDist };
  }

  /**
   * Directs Ivo's 3D eyes to a world target FIRST, delaying head follow by +0.12s (Weta/Alita eye-lead).
   * If target is Nora or Companion, triggers curious brow lift + warm micro-smile (works even with Glow OFF).
   */
  function setLookTarget(targetPos, targetId = 'world_point', opts = {}) {
    const { relYaw, relPitch, vergenceRad } = computeLookAngles(targetPos);
    const clampedEyeYaw = clamp(relYaw, -cfg.eyeMaxYawRad, cfg.eyeMaxYawRad);
    const clampedEyePitch = clamp(relPitch, -cfg.eyeMaxPitchRad, cfg.eyeMaxPitchRad);
    const clampedHeadYaw = clamp(relYaw * 0.72, -cfg.headMaxYawRad, cfg.headMaxYawRad);
    const clampedHeadPitch = clamp(relPitch * 0.65, -cfg.headMaxPitchRad, cfg.headMaxPitchRad);

    eyes.targetId = String(targetId || 'world_point');
    eyes.targetPos = { x: Number(targetPos.x ?? 0), y: Number(targetPos.y ?? 1.62), z: Number(targetPos.z ?? 3) };
    eyes.targetYaw = clampedEyeYaw;
    eyes.targetPitch = clampedEyePitch;
    eyes.vergenceRad = vergenceRad;
    eyes.eyelineLocked = true;

    // Enforce +0.12s eye lead BEFORE head begins turning toward the new target
    eyes.leadTimerSec = cfg.eyeLeadSec;
    head.pendingTargetYaw = clampedHeadYaw;
    head.pendingTargetPitch = clampedHeadPitch;
    head.eyeDartStartedAtSec = Number(simTimeSec.toFixed(4));
    head.headFollowStartedAtSec = null;

    const isCuriousEntity = opts.curious === true || /nora|companion|archivist/i.test(eyes.targetId);
    if (isCuriousEntity && !acting.speech.active && !spell.active) {
      acting.mode = 'CURIOUS_RECOGNITION';
      acting.curiosityWeight = 1.0;
      acting.curiosityTargetId = eyes.targetId;
      acting.curiosityActiveWithGlowOff = !glowEnabled;
      head.targetRoll = relYaw >= 0 ? 0.075 : -0.075; // Subtle inquisitive head tilt
      logEvent('CURIOUS_RECOGNITION', {
        targetId: eyes.targetId,
        glowEnabled,
        eyeLeadSec: cfg.eyeLeadSec,
      });
    } else {
      logEvent('EYELINE_DART_STARTED', {
        targetId: eyes.targetId,
        eyeTargetYaw: Number(clampedEyeYaw.toFixed(4)),
        eyeLeadSec: cfg.eyeLeadSec,
      });
    }

    return {
      ok: true,
      targetId: eyes.targetId,
      eyeLeadSec: cfg.eyeLeadSec,
      eyeTargetYaw: Number(clampedEyeYaw.toFixed(4)),
      pendingHeadYaw: Number(clampedHeadYaw.toFixed(4)),
      curiousMode: acting.mode === 'CURIOUS_RECOGNITION',
      glowEnabled,
    };
  }

  function triggerBlink() {
    blink.active = true;
    blink.elapsedSec = 0;
    blink.blinkCount += 1;
    blink.nextBlinkInSec = 3.2 + rng() * 2.2;
    logEvent('ASYMMETRIC_BLINK', { blinkCount: blink.blinkCount });
  }

  /**
   * Triggers pre-speech eye-lead (+0.12s) -> pre-speech breath lip-part (+0.18s) -> speaking visemes.
   */
  function triggerSpeech(utteranceText, opts = {}) {
    const text = String(utteranceText || '').trim();
    if (!text) return { ok: false, error: 'EMPTY_UTTERANCE' };

    if (opts.lookTarget) {
      setLookTarget(opts.lookTarget, opts.targetId || 'nora', { curious: false });
    } else {
      eyes.leadTimerSec = cfg.eyeLeadSec;
      head.eyeDartStartedAtSec = Number(simTimeSec.toFixed(4));
    }

    const durationSec = Math.max(0.8, Number(opts.durationSec ?? Math.min(4.5, 0.9 + text.length * 0.045)));
    acting.mode = 'PRE_SPEECH_EYE_LEAD';
    acting.speech = {
      active: true,
      phase: 'EYE_LEAD',
      utterance: text,
      elapsedSec: 0,
      durationSec,
      breathCompleted: false,
      isSpeaking: false,
      eyeDartAtSec: Number(simTimeSec.toFixed(4)),
      breathStartAtSec: null,
      speechStartAtSec: null,
    };

    logEvent('SPEECH_QUEUED_EYE_LEAD', {
      utterance: text,
      eyeLeadSec: cfg.eyeLeadSec,
      preSpeechBreathSec: cfg.preSpeechBreathSec,
    });
    return { ok: true, phase: 'EYE_LEAD', eyeLeadSec: cfg.eyeLeadSec, preSpeechBreathSec: cfg.preSpeechBreathSec };
  }

  /**
   * Starts dry-way spell channeling with strict < 0.82 commit gate & epoch token.
   * worldMutator(plan, meta) is ONLY invoked if uncancelled at progress >= 0.82.
   */
  function startDryWaySpell(plan = {}, worldMutator = null) {
    if (spell.active && !spell.committed) {
      interruptSpell('SUPERSEDED_BY_NEW_SPELL');
    }
    activeSpellEpoch += 1;
    const durationSec = Number(plan.durationSec ?? cfg.spellDurationSec);
    const commitProgress = Number(plan.commitProgress ?? cfg.spellCommitProgress);

    spell = {
      active: true,
      epochId: activeSpellEpoch,
      plan: {
        routeId: plan.routeId || 'route_east_flagstones',
        keepHousesDark: plan.keepHousesDark !== false,
        targetArch: plan.targetArch || 'THE_ARCH',
        ...plan,
      },
      progress: 0,
      elapsedSec: 0,
      durationSec,
      commitProgress,
      committed: false,
      cancelled: false,
      cancelReason: null,
      worldMutationsApplied: 0,
      mutatorFn: typeof worldMutator === 'function' ? worldMutator : null,
      lastCommitResult: null,
    };

    acting.mode = 'SPELL_CHANNEL_SCAN';
    logEvent('SPELL_CHANNEL_STARTED', {
      epochId: spell.epochId,
      routeId: spell.plan.routeId,
      commitProgress: spell.commitProgress,
      durationSec: spell.durationSec,
    });

    return { ok: true, epochId: spell.epochId, commitProgress: spell.commitProgress };
  }

  /**
   * Strict epoch-verified commit guard. Rejects revoked/stale epochs even if called directly.
   */
  function attemptSpellCommitByEpoch(epochId) {
    if (revokedSpellEpochs.has(epochId) || epochId !== activeSpellEpoch) {
      logEvent('STALE_EPOCH_COMMIT_REJECTED', { attemptedEpochId: epochId, activeSpellEpoch });
      return { ok: false, rejected: true, reason: 'EPOCH_REVOKED_OR_STALE', worldMutationsApplied: spell.worldMutationsApplied };
    }
    if (committedSpellEpochs.has(epochId)) {
      return { ok: false, rejected: true, reason: 'ALREADY_COMMITTED', worldMutationsApplied: spell.worldMutationsApplied };
    }
    if (!spell.active || spell.cancelled || spell.progress < spell.commitProgress) {
      return { ok: false, rejected: true, reason: 'BELOW_COMMIT_GATE', progress: Number(spell.progress.toFixed(4)) };
    }

    committedSpellEpochs.add(epochId);
    spell.committed = true;
    spell.worldMutationsApplied += 1;
    if (spell.mutatorFn) {
      spell.lastCommitResult = spell.mutatorFn(spell.plan, {
        epochId,
        committedAtProgress: Number(spell.progress.toFixed(4)),
        committedAtSec: Number(simTimeSec.toFixed(4)),
      });
    }
    logEvent('SPELL_COMMITTED', {
      epochId,
      progressAtCommit: Number(spell.progress.toFixed(4)),
      worldMutationsApplied: spell.worldMutationsApplied,
      routeId: spell.plan?.routeId,
    });
    return { ok: true, committed: true, epochId, worldMutationsApplied: spell.worldMutationsApplied };
  }

  /**
   * Interrupts an in-progress dry-way spell BEFORE 0.82, revoking its epoch token permanently
   * and guaranteeing 0 world mutations after interrupt.
   */
  function interruptSpell(reason = 'USER_INTERRUPT') {
    if (!spell.active) {
      return { ok: false, reason: 'NO_ACTIVE_SPELL', worldMutationsApplied: spell.worldMutationsApplied };
    }
    if (spell.committed || spell.progress >= spell.commitProgress) {
      return {
        ok: false,
        alreadyCommitted: true,
        progress: Number(spell.progress.toFixed(4)),
        worldMutationsApplied: spell.worldMutationsApplied,
      };
    }

    const revokedEpochId = spell.epochId;
    const progressAtInterrupt = Number(spell.progress.toFixed(4));
    revokedSpellEpochs.add(revokedEpochId);
    activeSpellEpoch += 1;

    spell.active = false;
    spell.cancelled = true;
    spell.cancelReason = String(reason);
    spell.committed = false;
    spell.mutatorFn = null; // Sever mutator reference immediately

    acting.mode = 'SPELL_INTERRUPTED_RECOVERY';
    triggerBlink(); // Natural startled blink on spell break
    logEvent('SPELL_INTERRUPTED', {
      revokedEpochId,
      progressAtInterrupt,
      reason: spell.cancelReason,
      worldMutationsApplied: spell.worldMutationsApplied,
    });

    return {
      ok: true,
      interrupted: true,
      revokedEpochId,
      progressAtInterrupt,
      worldMutationsApplied: spell.worldMutationsApplied,
      actingMode: acting.mode,
    };
  }

  // Preserved v42 cancelable lantern gesture (< 0.82 gate)
  function startLanternGesture(lanternId = 'corner_brass_lantern') {
    const lantern = lanterns.get(lanternId);
    if (!lantern) return { ok: false, error: 'UNKNOWN_LANTERN_ID', lanternId };
    activeLanternEpoch += 1;
    lanternGesture = {
      active: true,
      epochId: activeLanternEpoch,
      lanternId,
      progress: 0,
      elapsedSec: 0,
      durationSec: cfg.lanternDurationSec,
      commitProgress: cfg.lanternCommitProgress,
      committed: false,
      cancelled: false,
      cancelReason: null,
    };
    if (!lantern.lit) lantern.intensity = 0;
    logEvent('LANTERN_GESTURE_STARTED', { lanternId, epochId: activeLanternEpoch });
    return { ok: true, epochId: activeLanternEpoch, lanternId };
  }

  function cancelLanternGesture(reason = 'USER_CANCEL') {
    if (!lanternGesture.active) return { ok: false, reason: 'NO_ACTIVE_LANTERN_GESTURE' };
    if (lanternGesture.committed || lanternGesture.progress >= cfg.lanternCommitProgress) {
      return { ok: false, alreadyCommitted: true, progress: Number(lanternGesture.progress.toFixed(4)) };
    }
    const revokedEpoch = lanternGesture.epochId;
    activeLanternEpoch += 1;
    lanternGesture.active = false;
    lanternGesture.cancelled = true;
    lanternGesture.cancelReason = String(reason);
    const l = lanterns.get(lanternGesture.lanternId);
    if (l) {
      l.lit = false;
      l.intensity = 0;
      l.committedEpoch = null;
    }
    logEvent('LANTERN_GESTURE_CANCELLED', { revokedEpoch, progressAtCancel: Number(lanternGesture.progress.toFixed(4)), reason });
    return { ok: true, cancelled: true, revokedEpoch, lanternLit: false, lanternIntensity: 0 };
  }

  // Preserved v42 mid-walk redirect (0.0m teleport) + auto-interrupt of uncommitted spell/lantern + companion notice
  function setWalkDestination(targetPos) {
    let interruptedSpell = null;
    if (spell.active && !spell.committed && spell.progress < spell.commitProgress) {
      interruptedSpell = interruptSpell('WALK_REDIRECT_INTERRUPT');
    }
    let cancelledLantern = null;
    if (lanternGesture.active && !lanternGesture.committed && lanternGesture.progress < cfg.lanternCommitProgress) {
      cancelledLantern = cancelLanternGesture('WALK_REDIRECT_INTERRUPT');
    }

    const tx = Number(targetPos?.x ?? 0);
    const tz = Number(targetPos?.z ?? 0);
    const desired = Math.atan2(tx - body.x, tz - body.z);
    const deltaYaw = wrapAngleRad(desired - body.yaw);
    const isRedirect = body.locomotionState === 'WALKING' || Math.abs(deltaYaw) > cfg.redirectYawThresholdRad;

    body.destination = { x: tx, y: Number(targetPos?.y ?? body.y), z: tz };
    body.desiredYaw = desired;
    body.locomotionState = 'WALKING';

    // Eyes dart toward new destination immediately (+0.12s before head follows)
    setLookTarget({ x: tx, y: body.y + 1.5, z: tz }, 'walk_destination', { curious: false });

    if (isRedirect) {
      companion.state = 'NOTICING_REDIRECT';
      companion.noticeTimerSec = 0;
      companion.noticedRedirectCount += 1;
      companion.statusText = 'Noticed redirect -> turning to follow';
      companion.headGazeYaw = Math.atan2(body.x - companion.x, body.z - companion.z);
      logEvent('WALK_REDIRECTED', { deltaYawRad: Number(deltaYaw.toFixed(4)), interruptedSpell: Boolean(interruptedSpell) });
    }

    return {
      ok: true,
      reRedirected: isRedirect,
      deltaYawRad: Number(deltaYaw.toFixed(4)),
      interruptedSpell,
      cancelledLantern,
    };
  }

  function stepLocomotionAndCompanion(dt) {
    if (body.locomotionState === 'WALKING' && body.destination) {
      const dx = body.destination.x - body.x;
      const dz = body.destination.z - body.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.2) {
        body.x = body.destination.x;
        body.z = body.destination.z;
        body.speedMps = 0;
        body.bankRad = 0;
        body.locomotionState = 'IDLE';
      } else {
        body.desiredYaw = Math.atan2(dx, dz);
        const yawErr = wrapAngleRad(body.desiredYaw - body.yaw);
        const maxTurn = cfg.maxTurnRateRadPerSec * dt;
        const turn = clamp(yawErr, -maxTurn, maxTurn);
        body.yaw = wrapAngleRad(body.yaw + turn);
        body.bankRad = Number((-clamp(turn / Math.max(maxTurn, 1e-6), -1, 1) * 0.15).toFixed(4));
        const move = Math.min(dist, cfg.walkSpeedMps * dt);
        body.x += Math.sin(body.yaw) * move;
        body.z += Math.cos(body.yaw) * move;
        body.speedMps = Number((move / Math.max(dt, 1e-6)).toFixed(4));
      }
    }

    // Companion redirect notice (0.36s) -> FOLLOWING_NEW_COURSE
    if (companion.state === 'NOTICING_REDIRECT') {
      companion.noticeTimerSec += dt;
      companion.headGazeYaw = Math.atan2(body.x - companion.x, body.z - companion.z);
      if (companion.noticeTimerSec >= cfg.companionNoticeDelaySec) {
        companion.state = 'FOLLOWING_NEW_COURSE';
        companion.statusText = 'Following new course';
        logEvent('COMPANION_FOLLOWING_NEW_COURSE', { noticeTimerSec: Number(companion.noticeTimerSec.toFixed(4)) });
      }
    } else if (companion.state === 'FOLLOWING_NEW_COURSE' || companion.state === 'FOLLOWING') {
      const tx = body.x - Math.sin(body.yaw) * 2.2 - Math.cos(body.yaw) * 1.0;
      const tz = body.z - Math.cos(body.yaw) * 2.2 + Math.sin(body.yaw) * 1.0;
      const dx = tx - companion.x;
      const dz = tz - companion.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.3) {
        const move = Math.min(dist, cfg.walkSpeedMps * dt);
        companion.yaw = Math.atan2(dx, dz);
        companion.x += Math.sin(companion.yaw) * move;
        companion.z += Math.cos(companion.yaw) * move;
      }
      companion.headGazeYaw = Math.atan2(body.x - companion.x, body.z - companion.z);
    }
  }

  function stepEyesAndHead(dt) {
    // Micro-saccades for living presence (never dead-frozen glassy stare)
    eyes.nextSaccadeInSec -= dt;
    if (eyes.nextSaccadeInSec <= 0) {
      eyes.nextSaccadeInSec = 0.45 + rng() * 0.85;
      eyes.saccadeOffsetYaw = (rng() - 0.5) * 0.026;
      eyes.saccadeOffsetPitch = (rng() - 0.5) * 0.018;
    }

    // Spell-scan eye sweeps subtly along route while channeling
    const spellScanYaw = spell.active ? Math.sin(simTimeSec * 4.2) * 0.14 : 0;

    // 3D Eye_L and Eye_R dart immediately toward target with vergence
    const eyeSlew = clamp(cfg.eyeSlewRateRadPerSec * dt, 0, 1);
    const goalYawL = clamp(eyes.targetYaw + eyes.vergenceRad + eyes.saccadeOffsetYaw + spellScanYaw, -cfg.eyeMaxYawRad, cfg.eyeMaxYawRad);
    const goalYawR = clamp(eyes.targetYaw - eyes.vergenceRad + eyes.saccadeOffsetYaw + spellScanYaw, -cfg.eyeMaxYawRad, cfg.eyeMaxYawRad);
    const goalPitch = clamp(eyes.targetPitch + eyes.saccadeOffsetPitch, -cfg.eyeMaxPitchRad, cfg.eyeMaxPitchRad);

    eyes.Eye_L.yaw = lerp(eyes.Eye_L.yaw, goalYawL, eyeSlew);
    eyes.Eye_L.pitch = lerp(eyes.Eye_L.pitch, goalPitch, eyeSlew);
    eyes.Eye_R.yaw = lerp(eyes.Eye_R.yaw, goalYawR, eyeSlew);
    eyes.Eye_R.pitch = lerp(eyes.Eye_R.pitch, goalPitch, eyeSlew);

    // Strict +0.12s Eye-Lead Gate before head begins following
    if (eyes.leadTimerSec > 0) {
      eyes.leadTimerSec = Math.max(0, eyes.leadTimerSec - dt);
      if (eyes.leadTimerSec === 0) {
        head.targetYaw = head.pendingTargetYaw;
        head.targetPitch = head.pendingTargetPitch;
        head.headFollowStartedAtSec = Number(simTimeSec.toFixed(4));
        logEvent('HEAD_FOLLOW_STARTED', {
          eyeDartAtSec: head.eyeDartStartedAtSec,
          headFollowAtSec: head.headFollowStartedAtSec,
          measuredLeadSec: head.eyeDartStartedAtSec !== null
            ? Number((head.headFollowStartedAtSec - head.eyeDartStartedAtSec).toFixed(4))
            : cfg.eyeLeadSec,
        });
      }
    }

    const headSlew = clamp(cfg.headSlewRateRadPerSec * dt, 0, 1);
    head.yaw = lerp(head.yaw, head.targetYaw, headSlew);
    head.pitch = lerp(head.pitch, head.targetPitch, headSlew);
    head.roll = lerp(head.roll, head.targetRoll, headSlew);
  }

  function stepBlinkAndFacialMorphs(dt) {
    const m = acting.morphs;
    const smooth = clamp(dt * 10, 0, 1);

    // 1. Natural asymmetric blink
    if (!blink.active) {
      blink.nextBlinkInSec -= dt;
      if (blink.nextBlinkInSec <= 0) triggerBlink();
      m.blink_L = lerp(m.blink_L, 0, smooth);
      m.blink_R = lerp(m.blink_R, 0, smooth);
    } else {
      blink.elapsedSec += dt;
      const tL = clamp(blink.elapsedSec / cfg.blinkDurationSec, 0, 1);
      const tR = clamp((blink.elapsedSec - cfg.blinkAsymmetrySec) / cfg.blinkDurationSec, 0, 1);
      m.blink_L = Math.sin(tL * Math.PI);
      m.blink_R = blink.elapsedSec >= cfg.blinkAsymmetrySec ? Math.sin(tR * Math.PI) : 0;
      blink.lastLeftPeak = Math.max(blink.lastLeftPeak, m.blink_L);
      blink.lastRightPeak = Math.max(blink.lastRightPeak, m.blink_R);
      if (blink.elapsedSec >= cfg.blinkDurationSec + cfg.blinkAsymmetrySec) {
        blink.active = false;
        m.blink_L = 0;
        m.blink_R = 0;
      }
    }

    // 2. Pre-speech eye-lead -> breath lip-part -> speaking visemes
    let targetLipPart = 0;
    let targetJawOpen = 0;
    let targetVisAa = 0;
    let targetVisOh = 0;
    let targetVisEe = 0;
    let targetBrowInner = 0;
    let targetBrowOuterL = 0;
    let targetBrowOuterR = 0;
    let targetBrowFurrow = 0;
    let targetSmile = 0;

    if (acting.speech.active) {
      acting.speech.elapsedSec += dt;
      if (acting.speech.elapsedSec < cfg.eyeLeadSec) {
        acting.speech.phase = 'EYE_LEAD';
        acting.mode = 'PRE_SPEECH_EYE_LEAD';
        acting.speech.isSpeaking = false;
      } else if (acting.speech.elapsedSec < cfg.eyeLeadSec + cfg.preSpeechBreathSec) {
        if (acting.speech.phase !== 'BREATH') {
          acting.speech.phase = 'BREATH';
          acting.mode = 'PRE_SPEECH_BREATH';
          acting.speech.breathStartAtSec = Number(simTimeSec.toFixed(4));
          logEvent('PRE_SPEECH_BREATH_STARTED', { tSec: acting.speech.breathStartAtSec });
        }
        const bT = (acting.speech.elapsedSec - cfg.eyeLeadSec) / cfg.preSpeechBreathSec;
        targetLipPart = Math.sin(clamp(bT, 0, 1) * Math.PI * 0.5) * 0.36;
        targetBrowInner = 0.22;
        acting.speech.isSpeaking = false;
      } else if (acting.speech.elapsedSec < cfg.eyeLeadSec + cfg.preSpeechBreathSec + acting.speech.durationSec) {
        if (acting.speech.phase !== 'SPEAKING') {
          acting.speech.phase = 'SPEAKING';
          acting.mode = 'SPEAKING';
          acting.speech.breathCompleted = true;
          acting.speech.isSpeaking = true;
          acting.speech.speechStartAtSec = Number(simTimeSec.toFixed(4));
          logEvent('SPEECH_STARTED', {
            eyeDartAtSec: acting.speech.eyeDartAtSec,
            breathStartAtSec: acting.speech.breathStartAtSec,
            speechStartAtSec: acting.speech.speechStartAtSec,
          });
        }
        const sT = acting.speech.elapsedSec - cfg.eyeLeadSec - cfg.preSpeechBreathSec;
        const idx = Math.floor(sT * 11) % Math.max(1, acting.speech.utterance.length);
        const ch = (acting.speech.utterance[idx] || 'a').toLowerCase();
        targetLipPart = 0.25;
        targetJawOpen = 0.22 + 0.16 * Math.abs(Math.sin(sT * 12));
        if ('ao'.includes(ch)) targetVisOh = 0.55;
        else if ('ei'.includes(ch)) targetVisEe = 0.52;
        else targetVisAa = 0.48;
        targetBrowInner = 0.14;
      } else {
        acting.speech.active = false;
        acting.speech.phase = 'NONE';
        acting.speech.isSpeaking = false;
        acting.mode = 'IDLE_ATTENTIVE';
        logEvent('SPEECH_COMPLETED', {});
      }
    } else if (spell.active) {
      acting.mode = 'SPELL_CHANNEL_SCAN';
      targetBrowFurrow = 0.44;
      targetBrowInner = 0.18;
      targetLipPart = 0.16;
    } else if (acting.mode === 'CURIOUS_RECOGNITION') {
      // Weta/Alita warm curiosity even with Glow OFF!
      targetBrowInner = 0.38;
      targetBrowOuterL = 0.46;
      targetBrowOuterR = 0.28; // Subtle natural asymmetry
      targetSmile = 0.34;
      targetLipPart = 0.08;
    } else if (acting.mode === 'SPELL_INTERRUPTED_RECOVERY') {
      targetBrowInner = 0.30;
      targetLipPart = 0.12;
    }

    m.brow_inner_up = Number(lerp(m.brow_inner_up, targetBrowInner, smooth).toFixed(4));
    m.brow_outer_up_L = Number(lerp(m.brow_outer_up_L, targetBrowOuterL, smooth).toFixed(4));
    m.brow_outer_up_R = Number(lerp(m.brow_outer_up_R, targetBrowOuterR, smooth).toFixed(4));
    m.brow_furrow = Number(lerp(m.brow_furrow, targetBrowFurrow, smooth).toFixed(4));
    m.smile_warm = Number(lerp(m.smile_warm, targetSmile, smooth).toFixed(4));
    m.lip_part_breath = Number(lerp(m.lip_part_breath, targetLipPart, smooth).toFixed(4));
    m.jaw_open = Number(lerp(m.jaw_open, targetJawOpen, smooth).toFixed(4));
    m.mouth_viseme_aa = Number(lerp(m.mouth_viseme_aa, targetVisAa, smooth).toFixed(4));
    m.mouth_viseme_oh = Number(lerp(m.mouth_viseme_oh, targetVisOh, smooth).toFixed(4));
    m.mouth_viseme_ee = Number(lerp(m.mouth_viseme_ee, targetVisEe, smooth).toFixed(4));
  }

  function stepSpellAndLantern(dt) {
    if (spell.active) {
      spell.elapsedSec += dt;
      spell.progress = clamp(spell.elapsedSec / spell.durationSec, 0, 1);
      if (spell.progress >= spell.commitProgress && !spell.committed && !spell.cancelled) {
        attemptSpellCommitByEpoch(spell.epochId);
      }
      if (spell.progress >= 1.0) {
        spell.active = false;
        acting.mode = 'IDLE_ATTENTIVE';
        logEvent('SPELL_CHANNEL_COMPLETED', { epochId: spell.epochId, committed: spell.committed });
      }
    }

    if (lanternGesture.active) {
      lanternGesture.elapsedSec += dt;
      lanternGesture.progress = clamp(lanternGesture.elapsedSec / lanternGesture.durationSec, 0, 1);
      const l = lanterns.get(lanternGesture.lanternId);
      if (lanternGesture.progress < lanternGesture.commitProgress) {
        if (l && l.committedEpoch !== lanternGesture.epochId) {
          l.lit = false;
          l.intensity = 0;
        }
      } else if (!lanternGesture.committed && !lanternGesture.cancelled && lanternGesture.epochId === activeLanternEpoch) {
        lanternGesture.committed = true;
        if (l) {
          l.lit = true;
          l.intensity = 1.0;
          l.committedEpoch = lanternGesture.epochId;
        }
        logEvent('LANTERN_COMMITTED', { lanternId: lanternGesture.lanternId, epochId: lanternGesture.epochId });
      }
      if (lanternGesture.progress >= 1.0) {
        lanternGesture.active = false;
      }
    }
  }

  function step(dtSeconds = 1 / 60) {
    const dt = clamp(Number(dtSeconds) || (1 / 60), 1 / 240, 0.1);
    simTimeSec += dt;
    stepLocomotionAndCompanion(dt);
    stepSpellAndLantern(dt);
    stepEyesAndHead(dt);
    stepBlinkAndFacialMorphs(dt);
    return getState();
  }

  function getState() {
    const lanternMap = {};
    for (const [id, l] of lanterns.entries()) lanternMap[id] = { ...l };
    return {
      simTimeSec: Number(simTimeSec.toFixed(4)),
      glowEnabled,
      body: {
        ...body,
        x: Number(body.x.toFixed(4)),
        y: Number(body.y.toFixed(4)),
        z: Number(body.z.toFixed(4)),
        yaw: Number(body.yaw.toFixed(4)),
      },
      companion: {
        ...companion,
        x: Number(companion.x.toFixed(4)),
        z: Number(companion.z.toFixed(4)),
        noticeTimerSec: Number(companion.noticeTimerSec.toFixed(4)),
      },
      eyes: {
        Eye_L: { yaw: Number(eyes.Eye_L.yaw.toFixed(4)), pitch: Number(eyes.Eye_L.pitch.toFixed(4)) },
        Eye_R: { yaw: Number(eyes.Eye_R.yaw.toFixed(4)), pitch: Number(eyes.Eye_R.pitch.toFixed(4)) },
        targetId: eyes.targetId,
        eyelineLocked: eyes.eyelineLocked,
        leadTimerSec: Number(eyes.leadTimerSec.toFixed(4)),
        vergenceRad: Number(eyes.vergenceRad.toFixed(4)),
      },
      head: {
        yaw: Number(head.yaw.toFixed(4)),
        pitch: Number(head.pitch.toFixed(4)),
        roll: Number(head.roll.toFixed(4)),
        eyeDartStartedAtSec: head.eyeDartStartedAtSec,
        headFollowStartedAtSec: head.headFollowStartedAtSec,
      },
      blink: { ...blink, elapsedSec: Number(blink.elapsedSec.toFixed(4)) },
      acting: {
        mode: acting.mode,
        curiosityTargetId: acting.curiosityTargetId,
        curiosityActiveWithGlowOff: acting.curiosityActiveWithGlowOff,
        speech: { ...acting.speech, elapsedSec: Number(acting.speech.elapsedSec.toFixed(4)) },
        morphs: { ...acting.morphs },
      },
      spell: {
        active: spell.active,
        epochId: spell.epochId,
        progress: Number(spell.progress.toFixed(4)),
        commitProgress: spell.commitProgress,
        committed: spell.committed,
        cancelled: spell.cancelled,
        cancelReason: spell.cancelReason,
        worldMutationsApplied: spell.worldMutationsApplied,
        routeId: spell.plan?.routeId || null,
      },
      lanternGesture: {
        active: lanternGesture.active,
        epochId: lanternGesture.epochId,
        progress: Number(lanternGesture.progress.toFixed(4)),
        committed: lanternGesture.committed,
        cancelled: lanternGesture.cancelled,
      },
      lanterns: lanternMap,
      recentEvents: events.slice(-14),
    };
  }

  return {
    config: { ...cfg },
    setGlowEnabled,
    setLookTarget,
    triggerBlink,
    triggerSpeech,
    startDryWaySpell,
    interruptSpell,
    attemptSpellCommitByEpoch,
    startLanternGesture,
    cancelLanternGesture,
    setWalkDestination,
    step,
    getState,
    getEvents: () => events.slice(),
  };
}
