/**
 * NEXUS — Live State
 *
 * Per-frame interaction data lives here, NOT in React.
 *
 * Hand cursors, pinch depth and drag targets update at 30–120Hz. Routing that
 * through a React store would mean thousands of reconciliations per second for
 * values that only the render loop and the HUD care about. Instead this is a
 * plain mutable singleton that the R3F frame loop reads and writes directly,
 * plus a tiny pub/sub for the handful of DOM elements that need to observe it
 * at a throttled rate.
 *
 * Rule: anything mutated inside useFrame belongs here. Anything a user action
 * changes belongs in a Zustand store.
 */

import type { GestureSnapshot, HandState } from '@/core/gesture/types';
import type { AssistantStatus } from '@/core/ai/types';
import type { EmbodimentPhase } from '@/core/embodiment/types';
import type { GroundStyle } from '@/config/environments';

export interface CursorState {
  /** NDC -1..1, already mirrored for a selfie view */
  x: number;
  y: number;
  /** Smoothed toward (x, y) — what the reticle actually renders at */
  sx: number;
  sy: number;
  /** 0..1, 1 = fully pinched */
  pinch: number;
  active: boolean;
  /** Which source is currently driving the cursor */
  source: 'hand' | 'pointer' | 'none';
}

/** Upper bound on cards the embodiment channel can track. */
export const MAX_TRACKED_CARDS = 16;

export interface LiveState {
  /** Latest engine snapshot — read-only for consumers */
  gesture: GestureSnapshot | null;
  primaryHand: HandState | null;
  cursor: CursorState;

  /** Carousel angle, written by the carousel controller each frame */
  carouselAngle: number;
  carouselVelocity: number;
  /** What the frame governor is doing — see FrameGovernor.tsx. */
  render: { targetFps: number; throttled: boolean };

  /** Index of the card nearest the front of the orbit */
  focusIndex: number;

  /** Card currently held by a pinch, or null */
  draggingIndex: number | null;
  /** Card under the cursor, or null */
  hoverIndex: number | null;

  /** True while a palm-hold freezes the world */
  frozen: boolean;
  /** 0..1 eased freeze amount for visual effects */
  freezeAmount: number;

  /** Seconds since boot — the master clock for shader time uniforms */
  elapsed: number;

  /** Set when a gesture fires; drives one-shot visual pulses */
  pulse: { strength: number; hue: number };

  /* ---- Ambient motion authority ------------------------------------
     Mirrored from `preferences.motion` so per-frame code reads a plain
     object instead of touching a Valtio proxy 60 times a second. Each is a
     0..1 multiplier rather than a boolean, so the setting can be *faded*
     rather than snapped — flipping ambient motion off mid-flight should
     settle the scene, not jolt it. */
  motion: {
    /** Per-card idle float and tilt. */
    cardFloat: number;
    /** Camera breath, drift and roll. */
    cameraDrift: number;
  };

  /* ---- Cinematic presentation (AI-driven focus) ---------------------
     When the assistant is asked about something, the environment *takes the
     user there* rather than silently mutating state behind them. This is the
     shared channel every subsystem reads to participate in that move:
     the camera pushes in, the ring dims, a reticle converges, and the target
     card resolves its content under a sweep.

     `progress` is the master clock (0..1 across the whole sequence);
     everything else is derived from it so the parts cannot desynchronise. */
  cinematic: {
    /** 0..1 envelope — how much the cinematic owns the scene right now. */
    active: number;
    /** 0..1 through the sequence. Drives every phase. */
    progress: number;
    /** Carousel index being presented, or -1. */
    targetIndex: number;
    /** Sweep position down the target card face, 0..1. */
    sweep: number;
  };

  /* ---- Phase 7: embodiment ------------------------------------------
     The interface gathering itself into a human form. One controller
     (`core/embodiment/timeline.ts`) writes every field here from a single
     clock; the cards, the atmosphere, the camera, the post chain and the
     humanoid layers all read it. Nothing else may write to it.

     `journey` is the particles' master variable:
       0 = on the cards · 1 = in the core · 2 = on the skeleton · 3 = on the body */
  embodiment: {
    /** True from the command being detected until the ring is restored. */
    active: boolean;
    phase: EmbodimentPhase;
    direction: 1 | -1;
    /** 0..1 — the room dims and the interface locks. Held at 1 while human. */
    dim: number;
    /** 0..3 — see above. */
    journey: number;
    /** 0..1 — global card disintegration. Equals journey clamped to [0, 1]. */
    dissolve: number;
    /** 0..1 — the atmosphere is drawn into the centre. */
    collapse: number;
    /** 0..1 — energy core intensity. Settles to a heartbeat once embodied. */
    core: number;
    /** 0..1 — raw skeleton formation clock; sequencing happens in the shader. */
    skeleton: number;
    /** 0..1 — raw silhouette fill clock. */
    body: number;
    /** 0..1 — the eyes. */
    eyes: number;
    /** 0..1 eased — the figure is alive: idle motion, voice response. */
    presence: number;
    /** Per-card dissolve stagger, 0..0.5, filled when the command lands. */
    cardDelay: Float32Array;
    /** World matrices of every card, 16 floats each, written by each card. */
    cardMatrices: Float32Array;
    /** Procedural idle pose, computed once per frame and read by all layers. */
    pose: {
      breath: number;
      sway: number;
      headYaw: number;
      headPitch: number;
      handDrift: number;
      /** 0..1 — jaw openness, following the voice. */
      mouth: number;
    };
    /** The presenting hand. Written by HandSystem, read by the panels. */
    hand: {
      /** 0..1 — how far the hand has risen into view. */
      reveal: number;
      /** 0..1 — finger curl: cupped around a held panel, or open. */
      curl: number;
      /** True while a panel is held above the palm. */
      carrying: boolean;
      /** Which panel (`InfoPanel.id`), or -1. */
      panelId: number;
      /** Screen anchor (NDC) where a held panel's centre sits. */
      sx: number;
      sy: number;
      /** The anchor has been computed at least once this sequence. */
      valid: boolean;
    };
  };

  /* ---- Phase 2: assistant ------------------------------------------
     Streaming tokens and speech amplitude update far too often for React.
     The scene reads these directly in useFrame; the HUD observes them at a
     throttled rate. `status` is mirrored from the store purely so shaders can
     branch on it without a subscription. */
  assistant: {
    status: AssistantStatus;
    /** 0..1 — eased wake amount. Drives the global glow. */
    wake: number;
    /** True the instant the wake fires; the wave reads and clears it. */
    wakeTrigger: number;
    /** Full response text accumulated this turn */
    text: string;
    /** Sentences already committed, for the 3D compositor */
    sentences: string[];
    /** Live speech envelope 0..1 from the voice analyser */
    level: number;
    /** Smoothed microphone input level 0..1 */
    micLevel: number;
    /** Eased 0..1 presence of the assistant orb */
    presence: number;
  };

  /* ---- Phase 3: real weather driving the room -----------------------
     Eased condition values published by WeatherEffects and consumed by the
     fog, dust and lighting systems, so the whole atmosphere responds to the
     actual conditions at the user's coordinates. */
  /* ---- Phase 4: continuous two-hand channels ----------------------
     Published by the bimanual recognizer, read every frame by the camera and
     the carousel. Continuous, so they cannot live in an event. */
  gestures: {
    /** Metres of camera dolly from a two-hand pinch-spread. */
    zoom: number;
    /** Radians of two-hand rotation. */
    twist: number;
    /** True while both hands are pinched. */
    bimanual: boolean;
    /** Ring spread multiplier from group/split. */
    spread: number;
  };

  /* ---- Phase 4: the morphing world -------------------------------
     Every atmospheric system reads from here rather than from its own
     constants, so switching environments is one eased struct rather than a
     remount of the scene. `EnvironmentDirector` owns writes; everything else
     is a reader. */
  env: {
    /** 0..1 morph progress between `from` and `to` */
    morph: number;
    /** Rises to 1 at the midpoint of a transition — drives the shockwave */
    transition: number;
    fogDensity: number;
    fogA: THREE_Color;
    fogB: THREE_Color;
    fogExp: number;
    fogExpColor: THREE_Color;
    groundStyleA: GroundStyle;
    groundStyleB: GroundStyle;
    /** Blend between the two ground styles, 0 = A, 1 = B */
    groundBlend: number;
    groundColor: THREE_Color;
    groundGlow: THREE_Color;
    groundOpacity: number;
    groundFade: number;
    groundSpeed: number;
    dustDensity: number;
    dustSize: number;
    dustOpacity: number;
    dustCore: THREE_Color;
    dustEdge: THREE_Color;
    beamDensity: number;
    beamIntensity: number;
    beamColor: THREE_Color;
    beamSpread: number;
    beamSpeed: number;
    keyIntensity: number;
    keyColor: THREE_Color;
    fillIntensity: number;
    fillColor: THREE_Color;
    rimIntensity: number;
    rimColor: THREE_Color;
    ambientIntensity: number;
    ambientColor: THREE_Color;
    keyElevation: number;
    keyAzimuth: number;
    bloom: number;
    bloomThreshold: number;
    vignette: number;
    aberration: number;
    /* Cinematic grade — see CinematicGrade.ts. Interpolated per frame by the
       environment director so the colour temperature morphs with the room. */
    warmth: number;
    split: number;
    halation: number;
    contrast: number;
    cardTint: THREE_Color;
    envIntensity: number;
    background: THREE_Color;
  };

  weather: {
    /** Fog density multiplier, ~0.4 (clear) .. 1.7 (fog) */
    fog: number;
    /** Airborne haze multiplier for the dust field */
    haze: number;
    /** 0..1 warmth of the key light — sunlight vs overcast */
    warmth: number;
    /** 0..1 precipitation intensity */
    precip: number;
  };
}

/** Minimal structural type for a three Color — avoids importing three here. */
interface THREE_Color {
  r: number;
  g: number;
  b: number;
  set(value: string | number): THREE_Color;
  copy(c: THREE_Color): THREE_Color;
  lerpColors(a: THREE_Color, b: THREE_Color, t: number): THREE_Color;
  getHex(): number;
}

const makeColor = (hex: string): THREE_Color => {
  // Built lazily via the global THREE constructor injected on first import of
  // the director; falls back to a plain struct during SSR where no colour maths
  // ever runs.
  const c = { r: 0, g: 0, b: 0 } as unknown as THREE_Color;
  Object.assign(c, colorFactory(hex));
  return c;
};

/** Replaced with THREE.Color by EnvironmentDirector on the client. */
let colorFactory: (hex: string) => THREE_Color = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return {
    r: ((n >> 16) & 255) / 255,
    g: ((n >> 8) & 255) / 255,
    b: (n & 255) / 255,
  } as THREE_Color;
};

export const registerColorFactory = (fn: (hex: string) => THREE_Color) => {
  colorFactory = fn;
};

const createEnvChannel = (): LiveState['env'] => ({
  morph: 1,
  transition: 0,
  fogDensity: 1,
  fogA: makeColor('#0a1730'),
  fogB: makeColor('#2a6ab5'),
  fogExp: 0.026,
  fogExpColor: makeColor('#050a14'),
  groundStyleA: 1,
  groundStyleB: 1,
  groundBlend: 0,
  groundColor: makeColor('#2e6db8'),
  groundGlow: makeColor('#7cc0ff'),
  groundOpacity: 1,
  groundFade: 42,
  groundSpeed: 1,
  dustDensity: 1,
  dustSize: 1.05,
  dustOpacity: 1,
  dustCore: makeColor('#dceeff'),
  dustEdge: makeColor('#3d7fd6'),
  beamDensity: 1,
  beamIntensity: 1,
  beamColor: makeColor('#9ec9ff'),
  beamSpread: 1,
  beamSpeed: 1,
  keyIntensity: 1.35,
  keyColor: makeColor('#fdf6ef'),
  fillIntensity: 0.42,
  fillColor: makeColor('#1a4c9c'),
  rimIntensity: 42,
  rimColor: makeColor('#b8f4ff'),
  ambientIntensity: 0.16,
  ambientColor: makeColor('#3a6ea8'),
  keyElevation: 0.82,
  keyAzimuth: -0.9,
  bloom: 1.08,
  bloomThreshold: 0.68,
  vignette: 0.82,
  aberration: 1,
  warmth: 0.1,
  split: 0.18,
  halation: 0.55,
  contrast: 1.14,
  cardTint: makeColor('#0a1424'),
  envIntensity: 1,
  background: makeColor('#04040c'),
});

const createEmbodimentChannel = (): LiveState['embodiment'] => {
  const cardMatrices = new Float32Array(MAX_TRACKED_CARDS * 16);
  // Identity matrices, so an unwritten slot never collapses a card to the origin.
  for (let i = 0; i < MAX_TRACKED_CARDS; i++) {
    cardMatrices[i * 16] = 1;
    cardMatrices[i * 16 + 5] = 1;
    cardMatrices[i * 16 + 10] = 1;
    cardMatrices[i * 16 + 15] = 1;
  }
  return {
    active: false,
    phase: 'NEXUS_NORMAL',
    direction: 1,
    dim: 0,
    journey: 0,
    dissolve: 0,
    collapse: 0,
    core: 0,
    skeleton: 0,
    body: 0,
    eyes: 0,
    presence: 0,
    cardDelay: new Float32Array(MAX_TRACKED_CARDS),
    cardMatrices,
    pose: { breath: 0, sway: 0, headYaw: 0, headPitch: 0, handDrift: 0, mouth: 0 },
    hand: { reveal: 0, curl: 0, carrying: false, panelId: -1, sx: 0, sy: 0, valid: false },
  };
};

export const live: LiveState = {
  gesture: null,
  primaryHand: null,
  cursor: { x: 0, y: 0, sx: 0, sy: 0, pinch: 0, active: false, source: 'none' },
  carouselAngle: 0,
  carouselVelocity: 0,
  render: { targetFps: 60, throttled: false },
  focusIndex: 0,
  draggingIndex: null,
  hoverIndex: null,
  frozen: false,
  freezeAmount: 0,
  elapsed: 0,
  pulse: { strength: 0, hue: 0 },
  motion: { cardFloat: 0, cameraDrift: 0 },
  cinematic: { active: 0, progress: 0, targetIndex: -1, sweep: 0 },
  embodiment: createEmbodimentChannel(),
  gestures: { zoom: 0, twist: 0, bimanual: false, spread: 1 },
  env: createEnvChannel(),
  weather: { fog: 0.85, haze: 1, warmth: 0.15, precip: 0 },
  assistant: {
    status: 'offline',
    wake: 0,
    wakeTrigger: 0,
    text: '',
    sentences: [],
    level: 0,
    micLevel: 0,
    presence: 0,
  },
};

/* ------------------------------------------------------------------ */
/* Throttled observation for DOM consumers                             */
/* ------------------------------------------------------------------ */

type Observer = (state: LiveState) => void;

interface Subscription {
  fn: Observer;
  interval: number;
  due: number;
}

const subscriptions = new Set<Subscription>();
let timer: ReturnType<typeof setTimeout> | null = null;
let frame = 0;

/** Run every observer that is due, inside one animation frame. */
const runDue = (t: number) => {
  frame = 0;
  for (const s of subscriptions) {
    if (t + 1 < s.due) continue;
    s.due = t + s.interval;
    try {
      s.fn(live);
    } catch (err) {
      console.error('[NEXUS] live observer failed', err);
    }
  }
  schedule();
};

/**
 * One shared clock for every observer. It sleeps on a timer until the next
 * observer is due and only then asks for a frame — so a HUD sampling at 15Hz
 * costs 15 wake-ups a second, not 60 per observer. In a hidden tab the frame
 * never comes and the clock simply stops until the tab is shown again.
 */
const schedule = () => {
  if (timer !== null || frame || subscriptions.size === 0) return;
  let next = Infinity;
  for (const s of subscriptions) next = Math.min(next, s.due);
  const wait = Math.max(0, next - performance.now() - 4);
  timer = setTimeout(() => {
    timer = null;
    frame = requestAnimationFrame(runDue);
  }, wait);
};

/**
 * Subscribe to live state at a bounded rate (default 15Hz — plenty for a HUD).
 *
 * The throttle is per observer. It used to be one module-level timestamp
 * shared by every subscriber, so whichever loop ran first in a frame claimed
 * the interval and the others saw no time elapsed — with four HUD observers
 * mounted, three of them starved. The reply caption never appeared for that
 * reason.
 */
export const observeLive = (fn: Observer, hz = 15): (() => void) => {
  const sub: Subscription = { fn, interval: 1000 / hz, due: 0 };
  subscriptions.add(sub);
  schedule();

  return () => {
    subscriptions.delete(sub);
    if (subscriptions.size === 0) {
      if (timer !== null) clearTimeout(timer);
      if (frame) cancelAnimationFrame(frame);
      timer = null;
      frame = 0;
    }
  };
};

export const resetAssistantTurn = () => {
  live.assistant.text = '';
  live.assistant.sentences = [];
  live.assistant.level = 0;
};

export const resetLive = () => {
  live.gesture = null;
  live.primaryHand = null;
  live.cursor.active = false;
  live.cursor.source = 'none';
  live.cursor.pinch = 0;
  live.draggingIndex = null;
  live.hoverIndex = null;
  live.frozen = false;
  live.freezeAmount = 0;
};
