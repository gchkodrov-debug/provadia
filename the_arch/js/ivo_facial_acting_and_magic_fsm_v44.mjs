/**
 * PROVADIA v44.0.0-sandbox — IVO: WĒTĀ / ALITA FACIAL ACTING, 16-MORPH RIG,
 * MEDIAPIPE-52 -> BLENDER ANIMATOR REFINEMENT PIPELINE, MECHANICAL-VS-ORGANIC
 * SPINE/NECK HESITATION, AND PRESERVED v42/v43 WALK / COMPANION / <82% GATES.
 *
 * Pure ESM, zero external dependencies — directly importable by Node & Three.js.
 */

export const IVO_MORPH_TARGET_NAMES_V44 = Object.freeze([
  'blink_L',
  'blink_R',
  'eye_squint_L',
  'eye_squint_R',
  'brow_inner_up',
  'brow_outer_up_L',
  'brow_outer_up_R',
  'brow_furrow',
  'lip_press_hesitate',
  'lip_part_breath',
  'smile_warm',
  'mouth_corner_down',
  'jaw_open',
  'mouth_viseme_aa',
  'mouth_viseme_oh',
  'mouth_viseme_ee',
]);

export const IVO_CROSSING_BEATS_V44 = Object.freeze([
  'SILENT_THOUGHT',
  'RECOGNITION',
  'HESITATION_LIP_PRESS',
  'RESOLVE',
  'PRE_SPEECH_BREATH',
  'SPEECH',
]);

export const IVO_ACTING_DEFAULTS_V44 = Object.freeze({
  eyeLeadSec: 0.14,
  preSpeechBreathSec: 0.20,
  eyeMaxYawRad: 0.42,
  eyeMaxPitchRad: 0.26,
  headMaxYawRad: 0.65,
  headMaxPitchRad: 0.32,
  eyeSlewRateRadPerSec: 18.5,
  headSlewRateRadPerSec: 4.1,
  blinkDurationSec: 0.145,
  blinkAsymmetrySec: 0.016, // 16ms natural asymmetric blink
  mechanicalLeftArmInertiaLag: 0.28, // Porcelain-titanium left arm damps behind organic right side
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

function r4(v) {
  return Number((Number(v) || 0).toFixed(4));
}

export function wrapAngleRad(angle) {
  let a = Number(angle) || 0;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function createDeterministicRng(seed = 440150) {
  let s = (Number(seed) || 440150) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export function createZeroMorphsV44() {
  const m = {};
  for (const name of IVO_MORPH_TARGET_NAMES_V44) m[name] = 0;
  return m;
}

/**
 * Converts a 52-channel MediaPipe ARKit blendshape frame into:
 *   1) rawTransfer: direct linear mapping to Ivo's 16 morph targets
 *   2) animatorRefined: Wētā/Alita animator refinement layer (eye squint coupling,
 *      anti-muddy brow separation, asymmetric readability, hesitation lip-press,
 *      pre-speech breath shaping, and temporal smoothing).
 */
export function retargetMediaPipeBlendshapesWithAnimatorRefinement(mp52Frame = {}, context = {}) {
  const mp = (mp52Frame && typeof mp52Frame === 'object') ? mp52Frame : {};
  const g = (k) => clamp(Number(mp[k] ?? 0), 0, 1);

  // 1. Raw linear transfer from MediaPipe 52 ARKit channels -> 16 Ivo morphs
  const rawTransfer = {
    blink_L: r4(g('eyeBlinkLeft')),
    blink_R: r4(g('eyeBlinkRight')),
    eye_squint_L: r4(g('eyeSquintLeft')),
    eye_squint_R: r4(g('eyeSquintRight')),
    brow_inner_up: r4(g('browInnerUp')),
    brow_outer_up_L: r4(g('browOuterUpLeft')),
    brow_outer_up_R: r4(g('browOuterUpRight')),
    brow_furrow: r4((g('browDownLeft') + g('browDownRight')) * 0.5),
    lip_press_hesitate: r4((g('mouthPressLeft') + g('mouthPressRight') + g('mouthRollLower') * 0.5) / 2.2),
    lip_part_breath: r4(clamp(g('jawOpen') * 0.45 + g('mouthUpperUpLeft') * 0.25 + g('mouthLowerDownLeft') * 0.25, 0, 1)),
    smile_warm: r4((g('mouthSmileLeft') + g('mouthSmileRight')) * 0.5),
    mouth_corner_down: r4((g('mouthFrownLeft') + g('mouthFrownRight')) * 0.5),
    jaw_open: r4(g('jawOpen')),
    mouth_viseme_aa: r4(clamp(g('jawOpen') * 0.85, 0, 1)),
    mouth_viseme_oh: r4(clamp(g('mouthFunnel') * 0.75 + g('mouthPucker') * 0.55, 0, 1)),
    mouth_viseme_ee: r4(clamp((g('mouthStretchLeft') + g('mouthStretchRight')) * 0.5, 0, 1)),
  };

  // Eye gaze extracted from MediaPipe 52 look channels
  const lookYawL = (g('eyeLookOutLeft') - g('eyeLookInLeft')) * 0.38;
  const lookYawR = (g('eyeLookInRight') - g('eyeLookOutRight')) * 0.38;
  const lookPitchL = (g('eyeLookUpLeft') - g('eyeLookDownLeft')) * 0.24;
  const lookPitchR = (g('eyeLookUpRight') - g('eyeLookDownRight')) * 0.24;

  // 2. Wētā / Alita Animator Refinement Layer
  const beat = String(context.beat || 'NEUTRAL').toUpperCase();
  const ref = { ...rawTransfer };

  // (a) Anti-muddy brow discipline: prevent simultaneous brow_outer_up & brow_furrow from flattening silhouette
  if (ref.brow_furrow > 0.22 && (ref.brow_outer_up_L > 0.15 || ref.brow_outer_up_R > 0.15)) {
    ref.brow_outer_up_L *= 0.45;
    ref.brow_outer_up_R *= 0.45;
  }

  // (b) Natural Duchenne eye-squint coupling on warm smile (prevents dead-eye synthetic smile)
  if (ref.smile_warm > 0.12) {
    ref.eye_squint_L = Math.max(ref.eye_squint_L, ref.smile_warm * 0.42);
    ref.eye_squint_R = Math.max(ref.eye_squint_R, ref.smile_warm * 0.38);
  }

  // (c) Natural subtle blink/brow asymmetry so face never looks mirrored-CG
  if (ref.brow_outer_up_L > 0.1 && Math.abs(ref.brow_outer_up_L - ref.brow_outer_up_R) < 0.03) {
    ref.brow_outer_up_L = clamp(ref.brow_outer_up_L * 1.12, 0, 1);
    ref.brow_outer_up_R = clamp(ref.brow_outer_up_R * 0.88, 0, 1);
  }

  // (d) Beat-aware animator polish for the 6-beat Crossing Shot arc
  if (beat === 'SILENT_THOUGHT') {
    ref.jaw_open *= 0.25;
    ref.mouth_viseme_aa = 0;
    ref.mouth_viseme_oh = 0;
    ref.mouth_viseme_ee = 0;
    ref.brow_inner_up = Math.max(ref.brow_inner_up, 0.18);
    ref.eye_squint_L = Math.max(ref.eye_squint_L, 0.14);
    ref.eye_squint_R = Math.max(ref.eye_squint_R, 0.12);
  } else if (beat === 'RECOGNITION') {
    ref.brow_inner_up = clamp(Math.max(ref.brow_inner_up, 0.36), 0, 1);
    ref.brow_outer_up_L = clamp(Math.max(ref.brow_outer_up_L, 0.44), 0, 1);
    ref.brow_outer_up_R = clamp(Math.max(ref.brow_outer_up_R, 0.28), 0, 1);
    ref.smile_warm = clamp(Math.max(ref.smile_warm, 0.32), 0, 1);
    ref.eye_squint_L = clamp(Math.max(ref.eye_squint_L, 0.18), 0, 1);
    ref.eye_squint_R = clamp(Math.max(ref.eye_squint_R, 0.16), 0, 1);
  } else if (beat === 'HESITATION_LIP_PRESS') {
    ref.lip_press_hesitate = clamp(Math.max(ref.lip_press_hesitate, 0.52), 0, 1);
    ref.mouth_corner_down = clamp(Math.max(ref.mouth_corner_down, 0.24), 0, 1);
    ref.brow_inner_up = clamp(Math.max(ref.brow_inner_up, 0.32), 0, 1);
    ref.lip_part_breath = Math.min(ref.lip_part_breath, 0.06);
    ref.jaw_open = Math.min(ref.jaw_open, 0.04);
    ref.smile_warm *= 0.35;
  } else if (beat === 'RESOLVE') {
    ref.lip_press_hesitate *= 0.25;
    ref.mouth_corner_down *= 0.2;
    ref.brow_furrow = clamp(Math.max(ref.brow_furrow, 0.34), 0, 1);
    ref.eye_squint_L = clamp(Math.max(ref.eye_squint_L, 0.22), 0, 1);
    ref.eye_squint_R = clamp(Math.max(ref.eye_squint_R, 0.22), 0, 1);
  } else if (beat === 'PRE_SPEECH_BREATH') {
    ref.lip_press_hesitate = 0;
    ref.lip_part_breath = clamp(Math.max(ref.lip_part_breath, 0.36), 0, 1);
    ref.brow_inner_up = clamp(Math.max(ref.brow_inner_up, 0.22), 0, 1);
    ref.jaw_open = clamp(Math.max(ref.jaw_open, 0.12), 0, 0.22);
  } else if (beat === 'SPEECH') {
    ref.lip_press_hesitate = 0;
    ref.lip_part_breath = clamp(Math.max(ref.lip_part_breath, 0.22), 0, 1);
    ref.jaw_open = clamp(Math.max(ref.jaw_open, 0.24), 0, 0.78);
  }

  // (e) Temporal smoothing if previous refined frame supplied (eliminates webcam jitter)
  const prev = (context.prevRefined && typeof context.prevRefined === 'object') ? context.prevRefined : null;
  const alpha = clamp(Number(context.smoothingAlpha ?? 0.65), 0.15, 1.0);
  const animatorRefined = {};
  let l1Delta = 0;
  let maxChannelDelta = 0;

  for (const name of IVO_MORPH_TARGET_NAMES_V44) {
    let val = clamp(ref[name], 0, 1);
    if (prev && Number.isFinite(prev[name])) {
      val = lerp(prev[name], val, alpha);
    }
    animatorRefined[name] = r4(val);
    const diff = Math.abs(animatorRefined[name] - rawTransfer[name]);
    l1Delta += diff;
    if (diff > maxChannelDelta) maxChannelDelta = diff;
  }

  return {
    beatApplied: beat,
    rawTransfer,
    animatorRefined,
    deltaMetrics: {
      l1Delta: r4(l1Delta),
      maxChannelDelta: r4(maxChannelDelta),
      refinementActive: l1Delta > 0.01,
    },
    eyeAngles: {
      Eye_L: { yaw: r4(lookYawL), pitch: r4(lookPitchL) },
      Eye_R: { yaw: r4(lookYawR), pitch: r4(lookPitchR) },
    },
  };
}

/**
 * Unified Ivo v44 Facial Acting, 6-Beat Crossing Arc, MediaPipe Retargeting,
 * Mechanical-vs-Organic Spine/Neck Hesitation, and Preserved v42/v43 Magic/Walk/Companion FSM.
 */
export function createIvoFacialActingAndMagicControllerV44(config = {}) {
  const cfg = { ...IVO_ACTING_DEFAULTS_V44, ...config };
  const rng = createDeterministicRng(config.seed ?? 440150);

  let simTimeSec = 0;
  let glowEnabled = Boolean(config.glowEnabled ?? false);

  // Body & locomotion (preserves v42/v43 zero-teleport walk redirect)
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

  // Mechanical-vs-Organic Spine/Neck Weight-Shift Hesitation Rig
  const spineNeckRig = {
    spinePitch: 0,
    spineYaw: 0,
    spineRoll: 0,
    neckYaw: 0,
    neckPitch: 0,
    neckRoll: 0,
    weightShiftX: 0, // Positive = shifting weight onto organic right foot; negative = mechanical left brace
    organicRightShoulderLift: 0,
    mechanicalLeftArmLagRad: 0,
    targetSpinePitch: 0,
    targetSpineYaw: 0,
    targetWeightShiftX: 0,
    targetOrganicRightLift: 0,
    hesitationActive: false,
  };

  // Preserved v42/v43 Companion ('Obsidian Archivist')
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

  // 3D Eye Rig (Eye_L, Eye_R) + Head Rig with strict +0.14s Eye Lead
  const eyes = {
    Eye_L: { yaw: 0, pitch: 0 },
    Eye_R: { yaw: 0, pitch: 0 },
    targetYaw: 0,
    targetPitch: 0,
    vergenceRad: 0,
    saccadeOffsetYaw: 0,
    saccadeOffsetPitch: 0,
    nextSaccadeInSec: 0.40 + rng() * 0.60,
    leadTimerSec: 0,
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
    eyeDartStartedAtSec: null,
    headFollowStartedAtSec: null,
  };

  // Asymmetric 16ms blink
  const blink = {
    active: false,
    elapsedSec: 0,
    nextBlinkInSec: 2.8 + rng() * 1.8,
    blinkCount: 0,
  };

  // 6-beat Crossing Shot Acting Arc controller
  const crossingArc = {
    active: false,
    elapsedSec: 0,
    beat: 'IDLE',
    visitedBeats: [],
    utterance: 'The eastern stones will dry to the arch; the houses stay dark.',
    schedule: [
      { beat: 'SILENT_THOUGHT', startSec: 0.0, endSec: 0.70 },
      { beat: 'RECOGNITION', startSec: 0.70, endSec: 1.45 },
      { beat: 'HESITATION_LIP_PRESS', startSec: 1.45, endSec: 2.35 },
      { beat: 'RESOLVE', startSec: 2.35, endSec: 3.00 },
      { beat: 'PRE_SPEECH_BREATH', startSec: 3.00, endSec: 3.25 },
      { beat: 'SPEECH', startSec: 3.25, endSec: 4.45 },
    ],
  };

  // Acting & morph state (16 morph targets)
  const acting = {
    mode: 'IDLE_ATTENTIVE',
    curiosityTargetId: null,
    curiosityActiveWithGlowOff: false,
    speech: {
      active: false,
      phase: 'NONE',
      utterance: '',
      elapsedSec: 0,
      durationSec: 0,
      isSpeaking: false,
      eyeDartAtSec: null,
      breathStartAtSec: null,
      speechStartAtSec: null,
    },
    morphs: createZeroMorphsV44(),
    lastMediaPipeRetarget: null,
  };

  // Strict < 82% Dry-Way Spell Gate & Epoch Revocation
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
  };

  // Preserved v42/v43 Cancelable Lantern Gesture (< 82%)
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
    events.push({ tSec: r4(simTimeSec), type, ...detail });
    if (events.length > 300) events.shift();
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
    const vergenceRad = clamp(0.032 / horizDist, 0.004, 0.065);
    return { relYaw, relPitch, vergenceRad };
  }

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

    // Enforce +0.14s eye lead BEFORE head begins turning
    eyes.leadTimerSec = cfg.eyeLeadSec;
    head.pendingTargetYaw = clampedHeadYaw;
    head.pendingTargetPitch = clampedHeadPitch;
    head.eyeDartStartedAtSec = r4(simTimeSec);
    head.headFollowStartedAtSec = null;

    const isCuriousEntity = opts.curious === true || /nora|companion|archivist/i.test(eyes.targetId);
    if (isCuriousEntity && !acting.speech.active && !spell.active && !crossingArc.active) {
      acting.mode = 'CURIOUS_RECOGNITION';
      acting.curiosityTargetId = eyes.targetId;
      acting.curiosityActiveWithGlowOff = !glowEnabled;
      head.targetRoll = relYaw >= 0 ? 0.075 : -0.075;
      logEvent('CURIOUS_RECOGNITION', { targetId: eyes.targetId, glowEnabled, eyeLeadSec: cfg.eyeLeadSec });
    } else {
      logEvent('EYELINE_DART_STARTED', { targetId: eyes.targetId, eyeLeadSec: cfg.eyeLeadSec });
    }

    return { ok: true, targetId: eyes.targetId, eyeLeadSec: cfg.eyeLeadSec, glowEnabled };
  }

  function triggerBlink() {
    blink.active = true;
    blink.elapsedSec = 0;
    blink.blinkCount += 1;
    blink.nextBlinkInSec = 3.2 + rng() * 2.2;
    logEvent('ASYMMETRIC_BLINK_16MS', { blinkCount: blink.blinkCount });
  }

  function startCrossingActingArc(opts = {}) {
    crossingArc.active = true;
    crossingArc.elapsedSec = 0;
    crossingArc.beat = 'SILENT_THOUGHT';
    crossingArc.visitedBeats = ['SILENT_THOUGHT'];
    if (opts.utterance) crossingArc.utterance = String(opts.utterance);
    if (opts.lookTarget) setLookTarget(opts.lookTarget, opts.targetId || 'Nora', { curious: false });
    acting.mode = 'SILENT_THOUGHT';
    logEvent('CROSSING_ACTING_ARC_STARTED', { beat: 'SILENT_THOUGHT', glowEnabled });
    return { ok: true, beat: 'SILENT_THOUGHT' };
  }

  function applyMediaPipeFrame(mp52Frame, extraCtx = {}) {
    const beat = extraCtx.beat || (crossingArc.active ? crossingArc.beat : acting.mode);
    const res = retargetMediaPipeBlendshapesWithAnimatorRefinement(mp52Frame, {
      beat,
      glowEnabled,
      prevRefined: acting.morphs,
      ...extraCtx,
    });
    acting.morphs = { ...res.animatorRefined };
    acting.lastMediaPipeRetarget = res;
    return res;
  }

  function triggerSpeech(utteranceText, opts = {}) {
    const text = String(utteranceText || '').trim();
    if (!text) return { ok: false, error: 'EMPTY_UTTERANCE' };
    if (opts.lookTarget) setLookTarget(opts.lookTarget, opts.targetId || 'Nora', { curious: false });
    else {
      eyes.leadTimerSec = cfg.eyeLeadSec;
      head.eyeDartStartedAtSec = r4(simTimeSec);
    }
    const durationSec = Math.max(0.8, Number(opts.durationSec ?? 1.4));
    acting.mode = 'PRE_SPEECH_EYE_LEAD';
    acting.speech = {
      active: true,
      phase: 'EYE_LEAD',
      utterance: text,
      elapsedSec: 0,
      durationSec,
      isSpeaking: false,
      eyeDartAtSec: r4(simTimeSec),
      breathStartAtSec: null,
      speechStartAtSec: null,
    };
    return { ok: true, phase: 'EYE_LEAD', eyeLeadSec: cfg.eyeLeadSec, preSpeechBreathSec: cfg.preSpeechBreathSec };
  }

  function startDryWaySpell(plan = {}, worldMutator = null) {
    if (spell.active && !spell.committed) interruptSpell('SUPERSEDED_BY_NEW_SPELL');
    activeSpellEpoch += 1;
    spell = {
      active: true,
      epochId: activeSpellEpoch,
      plan: { routeId: plan.routeId || 'route_east_flagstones', keepHousesDark: plan.keepHousesDark !== false, ...plan },
      progress: 0,
      elapsedSec: 0,
      durationSec: Number(plan.durationSec ?? cfg.spellDurationSec),
      commitProgress: Number(plan.commitProgress ?? cfg.spellCommitProgress),
      committed: false,
      cancelled: false,
      cancelReason: null,
      worldMutationsApplied: 0,
      mutatorFn: typeof worldMutator === 'function' ? worldMutator : null,
    };
    acting.mode = 'SPELL_CHANNEL_SCAN';
    return { ok: true, epochId: spell.epochId, commitProgress: spell.commitProgress };
  }

  function attemptSpellCommitByEpoch(epochId) {
    if (revokedSpellEpochs.has(epochId) || epochId !== activeSpellEpoch) {
      return { ok: false, rejected: true, reason: 'EPOCH_REVOKED_OR_STALE', worldMutationsApplied: spell.worldMutationsApplied };
    }
    if (committedSpellEpochs.has(epochId)) {
      return { ok: false, rejected: true, reason: 'ALREADY_COMMITTED', worldMutationsApplied: spell.worldMutationsApplied };
    }
    if (!spell.active || spell.cancelled || spell.progress < spell.commitProgress) {
      return { ok: false, rejected: true, reason: 'BELOW_COMMIT_GATE', progress: r4(spell.progress) };
    }
    committedSpellEpochs.add(epochId);
    spell.committed = true;
    spell.worldMutationsApplied += 1;
    if (spell.mutatorFn) spell.mutatorFn(spell.plan, { epochId, committedAtProgress: r4(spell.progress) });
    logEvent('SPELL_COMMITTED', { epochId, progressAtCommit: r4(spell.progress) });
    return { ok: true, committed: true, epochId, worldMutationsApplied: spell.worldMutationsApplied };
  }

  function interruptSpell(reason = 'USER_INTERRUPT') {
    if (!spell.active) return { ok: false, reason: 'NO_ACTIVE_SPELL', worldMutationsApplied: spell.worldMutationsApplied };
    if (spell.committed || spell.progress >= spell.commitProgress) {
      return { ok: false, alreadyCommitted: true, progress: r4(spell.progress), worldMutationsApplied: spell.worldMutationsApplied };
    }
    const revokedEpochId = spell.epochId;
    revokedSpellEpochs.add(revokedEpochId);
    activeSpellEpoch += 1;
    spell.active = false;
    spell.cancelled = true;
    spell.cancelReason = String(reason);
    spell.mutatorFn = null;
    acting.mode = 'SPELL_INTERRUPTED_RECOVERY';
    triggerBlink();
    return { ok: true, interrupted: true, revokedEpochId, progressAtInterrupt: r4(spell.progress), worldMutationsApplied: spell.worldMutationsApplied };
  }

  function startLanternGesture(lanternId = 'corner_brass_lantern') {
    const l = lanterns.get(lanternId);
    if (!l) return { ok: false, error: 'UNKNOWN_LANTERN_ID' };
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
    if (!l.lit) l.intensity = 0;
    return { ok: true, epochId: activeLanternEpoch, lanternId };
  }

  function cancelLanternGesture(reason = 'USER_CANCEL') {
    if (!lanternGesture.active) return { ok: false, reason: 'NO_ACTIVE_LANTERN_GESTURE' };
    if (lanternGesture.committed || lanternGesture.progress >= cfg.lanternCommitProgress) {
      return { ok: false, alreadyCommitted: true, progress: r4(lanternGesture.progress) };
    }
    const revokedEpoch = lanternGesture.epochId;
    activeLanternEpoch += 1;
    lanternGesture.active = false;
    lanternGesture.cancelled = true;
    lanternGesture.cancelReason = String(reason);
    const l = lanterns.get(lanternGesture.lanternId);
    if (l) { l.lit = false; l.intensity = 0; l.committedEpoch = null; }
    return { ok: true, cancelled: true, revokedEpoch, lanternLit: false, lanternIntensity: 0 };
  }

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
    setLookTarget({ x: tx, y: body.y + 1.5, z: tz }, 'walk_destination', { curious: false });
    if (isRedirect) {
      companion.state = 'NOTICING_REDIRECT';
      companion.noticeTimerSec = 0;
      companion.noticedRedirectCount += 1;
      companion.statusText = 'Noticed redirect -> turning to follow';
      companion.headGazeYaw = Math.atan2(body.x - companion.x, body.z - companion.z);
    }
    return { ok: true, reRedirected: isRedirect, deltaYawRad: r4(deltaYaw), interruptedSpell, cancelledLantern };
  }

  function stepCrossingArc(dt) {
    if (!crossingArc.active) return;
    crossingArc.elapsedSec += dt;
    let currentBeat = 'DONE';
    for (const seg of crossingArc.schedule) {
      if (crossingArc.elapsedSec >= seg.startSec && crossingArc.elapsedSec < seg.endSec) {
        currentBeat = seg.beat;
        break;
      }
    }
    if (currentBeat === 'DONE') {
      crossingArc.active = false;
      crossingArc.beat = 'IDLE';
      acting.mode = 'IDLE_ATTENTIVE';
      spineNeckRig.hesitationActive = false;
      spineNeckRig.targetSpinePitch = 0;
      spineNeckRig.targetSpineYaw = 0;
      spineNeckRig.targetWeightShiftX = 0;
      spineNeckRig.targetOrganicRightLift = 0;
      return;
    }
    if (currentBeat !== crossingArc.beat) {
      crossingArc.beat = currentBeat;
      if (!crossingArc.visitedBeats.includes(currentBeat)) crossingArc.visitedBeats.push(currentBeat);
      acting.mode = currentBeat;
      logEvent('CROSSING_BEAT_TRANSITION', { beat: currentBeat, elapsedSec: r4(crossingArc.elapsedSec) });
      if (currentBeat === 'HESITATION_LIP_PRESS') {
        spineNeckRig.hesitationActive = true;
        spineNeckRig.targetSpinePitch = 0.055; // Slight forward-inward human hesitation
        spineNeckRig.targetSpineYaw = -0.085; // Subtle defensive turn of organic right shoulder
        spineNeckRig.targetWeightShiftX = 0.09; // Weight shifts onto organic right leg
        spineNeckRig.targetOrganicRightLift = 0.045;
      } else if (currentBeat === 'RESOLVE') {
        spineNeckRig.hesitationActive = false;
        spineNeckRig.targetSpinePitch = -0.02; // Quiet upright resolve
        spineNeckRig.targetSpineYaw = 0;
        spineNeckRig.targetWeightShiftX = 0;
        spineNeckRig.targetOrganicRightLift = 0;
      }
    }
  }

  function stepSpineNeckMechanicalVsOrganic(dt) {
    const orgAlpha = clamp(dt * 7.5, 0, 1); // Responsive organic spine & right shoulder
    const mechAlpha = clamp(dt * (7.5 * (1 - cfg.mechanicalLeftArmInertiaLag)), 0, 1); // Heavier mechanical left arm inertia lag
    spineNeckRig.spinePitch = lerp(spineNeckRig.spinePitch, spineNeckRig.targetSpinePitch, orgAlpha);
    spineNeckRig.spineYaw = lerp(spineNeckRig.spineYaw, spineNeckRig.targetSpineYaw, orgAlpha);
    spineNeckRig.weightShiftX = lerp(spineNeckRig.weightShiftX, spineNeckRig.targetWeightShiftX, orgAlpha);
    spineNeckRig.organicRightShoulderLift = lerp(spineNeckRig.organicRightShoulderLift, spineNeckRig.targetOrganicRightLift, orgAlpha);
    // Mechanical left arm lags behind spine yaw during weight-shift hesitation
    const desiredLeftArm = spineNeckRig.spineYaw * 0.85;
    spineNeckRig.mechanicalLeftArmLagRad = lerp(spineNeckRig.mechanicalLeftArmLagRad, desiredLeftArm, mechAlpha);
    spineNeckRig.neckYaw = lerp(spineNeckRig.neckYaw, head.yaw * 0.45, orgAlpha);
    spineNeckRig.neckPitch = lerp(spineNeckRig.neckPitch, head.pitch * 0.45, orgAlpha);
    spineNeckRig.neckRoll = lerp(spineNeckRig.neckRoll, head.roll * 0.65, orgAlpha);
  }

  function step(dtSeconds = 1 / 60) {
    const dt = clamp(Number(dtSeconds) || (1 / 60), 1 / 240, 0.1);
    simTimeSec += dt;

    // 1. Locomotion & Companion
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
        body.bankRad = r4(-clamp(turn / Math.max(maxTurn, 1e-6), -1, 1) * 0.15);
        const move = Math.min(dist, cfg.walkSpeedMps * dt);
        body.x += Math.sin(body.yaw) * move;
        body.z += Math.cos(body.yaw) * move;
        body.speedMps = r4(move / Math.max(dt, 1e-6));
      }
    }
    if (companion.state === 'NOTICING_REDIRECT') {
      companion.noticeTimerSec += dt;
      companion.headGazeYaw = Math.atan2(body.x - companion.x, body.z - companion.z);
      if (companion.noticeTimerSec >= cfg.companionNoticeDelaySec) {
        companion.state = 'FOLLOWING_NEW_COURSE';
        companion.statusText = 'Following new course';
      }
    }

    // 2. Crossing Acting Arc + Spine/Neck mechanical-vs-organic lag
    stepCrossingArc(dt);

    // 3. Spell & Lantern (< 82% commit gates)
    if (spell.active) {
      spell.elapsedSec += dt;
      spell.progress = clamp(spell.elapsedSec / spell.durationSec, 0, 1);
      if (spell.progress >= spell.commitProgress && !spell.committed && !spell.cancelled) {
        attemptSpellCommitByEpoch(spell.epochId);
      }
      if (spell.progress >= 1.0) {
        spell.active = false;
        acting.mode = 'IDLE_ATTENTIVE';
      }
    }
    if (lanternGesture.active) {
      lanternGesture.elapsedSec += dt;
      lanternGesture.progress = clamp(lanternGesture.elapsedSec / lanternGesture.durationSec, 0, 1);
      const l = lanterns.get(lanternGesture.lanternId);
      if (lanternGesture.progress < lanternGesture.commitProgress) {
        if (l && l.committedEpoch !== lanternGesture.epochId) { l.lit = false; l.intensity = 0; }
      } else if (!lanternGesture.committed && !lanternGesture.cancelled && lanternGesture.epochId === activeLanternEpoch) {
        lanternGesture.committed = true;
        if (l) { l.lit = true; l.intensity = 1.0; l.committedEpoch = lanternGesture.epochId; }
      }
      if (lanternGesture.progress >= 1.0) lanternGesture.active = false;
    }

    // 4. Eyes (+0.14s lead) & Head
    eyes.nextSaccadeInSec -= dt;
    if (eyes.nextSaccadeInSec <= 0) {
      eyes.nextSaccadeInSec = 0.40 + rng() * 0.75;
      eyes.saccadeOffsetYaw = (rng() - 0.5) * 0.026;
      eyes.saccadeOffsetPitch = (rng() - 0.5) * 0.018;
    }
    const eyeSlew = clamp(cfg.eyeSlewRateRadPerSec * dt, 0, 1);
    const goalYawL = clamp(eyes.targetYaw + eyes.vergenceRad + eyes.saccadeOffsetYaw, -cfg.eyeMaxYawRad, cfg.eyeMaxYawRad);
    const goalYawR = clamp(eyes.targetYaw - eyes.vergenceRad + eyes.saccadeOffsetYaw, -cfg.eyeMaxYawRad, cfg.eyeMaxYawRad);
    const goalPitch = clamp(eyes.targetPitch + eyes.saccadeOffsetPitch, -cfg.eyeMaxPitchRad, cfg.eyeMaxPitchRad);
    eyes.Eye_L.yaw = lerp(eyes.Eye_L.yaw, goalYawL, eyeSlew);
    eyes.Eye_L.pitch = lerp(eyes.Eye_L.pitch, goalPitch, eyeSlew);
    eyes.Eye_R.yaw = lerp(eyes.Eye_R.yaw, goalYawR, eyeSlew);
    eyes.Eye_R.pitch = lerp(eyes.Eye_R.pitch, goalPitch, eyeSlew);

    if (eyes.leadTimerSec > 0) {
      eyes.leadTimerSec = Math.max(0, eyes.leadTimerSec - dt);
      if (eyes.leadTimerSec === 0) {
        head.targetYaw = head.pendingTargetYaw;
        head.targetPitch = head.pendingTargetPitch;
        head.headFollowStartedAtSec = r4(simTimeSec);
      }
    }
    const headSlew = clamp(cfg.headSlewRateRadPerSec * dt, 0, 1);
    head.yaw = lerp(head.yaw, head.targetYaw, headSlew);
    head.pitch = lerp(head.pitch, head.targetPitch, headSlew);
    head.roll = lerp(head.roll, head.targetRoll, headSlew);
    stepSpineNeckMechanicalVsOrganic(dt);

    // 5. Asymmetric 16ms Blink + 16 Morph Targets
    const m = acting.morphs;
    const smooth = clamp(dt * 11, 0, 1);
    if (!blink.active) {
      blink.nextBlinkInSec -= dt;
      if (blink.nextBlinkInSec <= 0) triggerBlink();
      m.blink_L = r4(lerp(m.blink_L, 0, smooth));
      m.blink_R = r4(lerp(m.blink_R, 0, smooth));
    } else {
      blink.elapsedSec += dt;
      const tL = clamp(blink.elapsedSec / cfg.blinkDurationSec, 0, 1);
      const tR = clamp((blink.elapsedSec - cfg.blinkAsymmetrySec) / cfg.blinkDurationSec, 0, 1);
      m.blink_L = r4(Math.sin(tL * Math.PI));
      m.blink_R = r4(blink.elapsedSec >= cfg.blinkAsymmetrySec ? Math.sin(tR * Math.PI) : 0);
      if (blink.elapsedSec >= cfg.blinkDurationSec + cfg.blinkAsymmetrySec) {
        blink.active = false;
        m.blink_L = 0;
        m.blink_R = 0;
      }
    }

    const targets = createZeroMorphsV44();
    if (crossingArc.active) {
      if (crossingArc.beat === 'SILENT_THOUGHT') {
        targets.brow_inner_up = 0.20;
        targets.eye_squint_L = 0.14;
        targets.eye_squint_R = 0.12;
      } else if (crossingArc.beat === 'RECOGNITION') {
        targets.brow_inner_up = 0.36;
        targets.brow_outer_up_L = 0.44;
        targets.brow_outer_up_R = 0.28;
        targets.smile_warm = 0.32;
        targets.eye_squint_L = 0.18;
        targets.eye_squint_R = 0.16;
      } else if (crossingArc.beat === 'HESITATION_LIP_PRESS') {
        targets.lip_press_hesitate = 0.56;
        targets.mouth_corner_down = 0.26;
        targets.brow_inner_up = 0.34;
        targets.eye_squint_L = 0.20;
        targets.eye_squint_R = 0.16;
      } else if (crossingArc.beat === 'RESOLVE') {
        targets.brow_furrow = 0.36;
        targets.eye_squint_L = 0.24;
        targets.eye_squint_R = 0.24;
      } else if (crossingArc.beat === 'PRE_SPEECH_BREATH') {
        targets.lip_part_breath = 0.38;
        targets.brow_inner_up = 0.22;
        targets.jaw_open = 0.14;
      } else if (crossingArc.beat === 'SPEECH') {
        const sT = crossingArc.elapsedSec - 3.25;
        targets.lip_part_breath = 0.24;
        targets.jaw_open = 0.26 + 0.15 * Math.abs(Math.sin(sT * 11));
        targets.mouth_viseme_aa = 0.42 * Math.abs(Math.sin(sT * 7));
        targets.mouth_viseme_oh = 0.46 * Math.abs(Math.cos(sT * 5.5));
        targets.mouth_viseme_ee = 0.38 * Math.abs(Math.sin(sT * 9 + 1));
      }
    } else if (acting.speech.active) {
      acting.speech.elapsedSec += dt;
      if (acting.speech.elapsedSec < cfg.eyeLeadSec) {
        acting.speech.phase = 'EYE_LEAD';
        acting.speech.isSpeaking = false;
      } else if (acting.speech.elapsedSec < cfg.eyeLeadSec + cfg.preSpeechBreathSec) {
        acting.speech.phase = 'BREATH';
        acting.speech.isSpeaking = false;
        targets.lip_part_breath = 0.36;
        targets.brow_inner_up = 0.20;
      } else if (acting.speech.elapsedSec < cfg.eyeLeadSec + cfg.preSpeechBreathSec + acting.speech.durationSec) {
        acting.speech.phase = 'SPEAKING';
        acting.speech.isSpeaking = true;
        targets.lip_part_breath = 0.24;
        targets.jaw_open = 0.32;
        targets.mouth_viseme_aa = 0.45;
      } else {
        acting.speech.active = false;
        acting.speech.phase = 'NONE';
        acting.speech.isSpeaking = false;
        acting.mode = 'IDLE_ATTENTIVE';
      }
    } else if (spell.active) {
      targets.brow_furrow = 0.44;
      targets.eye_squint_L = 0.22;
      targets.eye_squint_R = 0.22;
      targets.lip_part_breath = 0.16;
    } else if (acting.mode === 'CURIOUS_RECOGNITION') {
      targets.brow_inner_up = 0.36;
      targets.brow_outer_up_L = 0.45;
      targets.brow_outer_up_R = 0.28;
      targets.smile_warm = 0.34;
      targets.eye_squint_L = 0.18;
      targets.eye_squint_R = 0.16;
    }

    for (const name of IVO_MORPH_TARGET_NAMES_V44) {
      if (name === 'blink_L' || name === 'blink_R') continue;
      m[name] = r4(lerp(m[name], targets[name], smooth));
    }

    return getState();
  }

  function getState() {
    const lanternMap = {};
    for (const [id, l] of lanterns.entries()) lanternMap[id] = { ...l };
    return {
      simTimeSec: r4(simTimeSec),
      glowEnabled,
      body: { ...body, x: r4(body.x), y: r4(body.y), z: r4(body.z), yaw: r4(body.yaw) },
      spineNeckRig: {
        spinePitch: r4(spineNeckRig.spinePitch),
        spineYaw: r4(spineNeckRig.spineYaw),
        neckYaw: r4(spineNeckRig.neckYaw),
        neckPitch: r4(spineNeckRig.neckPitch),
        neckRoll: r4(spineNeckRig.neckRoll),
        weightShiftX: r4(spineNeckRig.weightShiftX),
        organicRightShoulderLift: r4(spineNeckRig.organicRightShoulderLift),
        mechanicalLeftArmLagRad: r4(spineNeckRig.mechanicalLeftArmLagRad),
        mechanicalVsOrganicLagDeltaRad: r4(Math.abs(spineNeckRig.spineYaw * 0.85 - spineNeckRig.mechanicalLeftArmLagRad)),
        hesitationActive: spineNeckRig.hesitationActive,
      },
      companion: { ...companion, x: r4(companion.x), z: r4(companion.z), noticeTimerSec: r4(companion.noticeTimerSec) },
      eyes: {
        Eye_L: { yaw: r4(eyes.Eye_L.yaw), pitch: r4(eyes.Eye_L.pitch) },
        Eye_R: { yaw: r4(eyes.Eye_R.yaw), pitch: r4(eyes.Eye_R.pitch) },
        targetId: eyes.targetId,
        eyelineLocked: eyes.eyelineLocked,
        leadTimerSec: r4(eyes.leadTimerSec),
      },
      head: {
        yaw: r4(head.yaw),
        pitch: r4(head.pitch),
        roll: r4(head.roll),
        eyeDartStartedAtSec: head.eyeDartStartedAtSec,
        headFollowStartedAtSec: head.headFollowStartedAtSec,
      },
      crossingArc: {
        active: crossingArc.active,
        beat: crossingArc.beat,
        elapsedSec: r4(crossingArc.elapsedSec),
        visitedBeats: crossingArc.visitedBeats.slice(),
      },
      acting: {
        mode: acting.mode,
        curiosityTargetId: acting.curiosityTargetId,
        curiosityActiveWithGlowOff: acting.curiosityActiveWithGlowOff,
        speech: { ...acting.speech, elapsedSec: r4(acting.speech.elapsedSec) },
        morphs: { ...acting.morphs },
      },
      spell: {
        active: spell.active,
        epochId: spell.epochId,
        progress: r4(spell.progress),
        commitProgress: spell.commitProgress,
        committed: spell.committed,
        cancelled: spell.cancelled,
        worldMutationsApplied: spell.worldMutationsApplied,
      },
      lanternGesture: {
        active: lanternGesture.active,
        lanternId: lanternGesture.lanternId,
        epochId: lanternGesture.epochId,
        progress: r4(lanternGesture.progress),
        commitProgress: lanternGesture.commitProgress,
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
    startCrossingActingArc,
    applyMediaPipeFrame,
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
