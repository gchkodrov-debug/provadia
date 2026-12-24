/**
 * NEXUS — Design Tokens
 *
 * Single source of truth for the visual language.
 * Influences: Apple Vision Pro (depth + glass), Nothing (monochrome + dot matrix),
 * Linear (precision typography), Teenage Engineering (industrial labelling),
 * FUI (data density), Industrial Minimalism.
 *
 * Rules:
 *  - The environment is dark. Near-black, never pure black.
 *  - Light is blue/white and holographic.
 *  - Orange is RESERVED for warnings. Never decorative.
 *  - Gold marks the card at the centre of the ring — attention, not alarm.
 *  - Shadows lean violet, highlights lean warm. Everything between stays blue.
 *
 * That last rule is the one that makes the scene read as cinematic rather than
 * monochrome. A palette that runs from black to white through a single hue has
 * no colour depth no matter how much bloom you throw at it — the eye reads
 * luminance alone as flat. Splitting the ends of the ramp in opposite
 * directions is what every graded film does, and it costs nothing here: the
 * mid-tones, which carry NEXUS's blue identity, are left completely alone.
 */

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */

export const palette = {
  /** Void — the environment itself.
   *  Violet-cast, not neutral. A true neutral black next to blue light reads as
   *  a hole in the screen; a violet black reads as unlit air. */
  void: {
    abyss: '#04040c',
    deep: '#070813',
    base: '#0a0b1a',
    raised: '#0f1124',
    elevated: '#16182f',
  },

  /** Umbra — the violet shadow channel.
   *  Used for the deepest atmospheric falloff, fog at distance, and the inside
   *  edge of glass. Never for text. */
  umbra: {
    deep: '#140c33',
    mid: '#21174d',
    soft: '#31256b',
  },

  /** Holographic light — the primary expressive channel */
  holo: {
    // Warm white, not blue-white. This is the hottest point of any emitter, and
    // real hot sources go toward white then amber — never further into blue.
    core: '#fdf6ef',
    bright: '#bfdcff',
    primary: '#5aa9ff', // signature NEXUS blue
    mid: '#2f7fe0',
    deep: '#1a4c9c',
    shadow: '#0d2347', // deep atmospheric blue
  },

  /** Cyan secondary — used for tracking + data */
  flux: {
    bright: '#b8f4ff',
    primary: '#4fd6e8',
    deep: '#1a8496',
  },

  /** Warning only. Never use for decoration. */
  alert: {
    bright: '#ffc48a',
    primary: '#ff8b3d',
    deep: '#b8501a',
  },

  /**
   * Gold — the card at the centre of the ring.
   *
   * This is the one hue that had to be introduced carefully, because the
   * palette already reserves orange for warnings and a careless gold reads as
   * one. Two things keep them apart:
   *
   *  1. HUE. Alert sits at 24° (reddish, hot). Gold sits at 42° (yellow,
   *     precious). That 18° gap survives bloom, which smears saturated colour
   *     outward and is where a 10° gap would have collapsed.
   *  2. PRIORITY. A warned card never goes gold — see `uWarn` in
   *     HoloFrameMaterial. Attention decoration must never mask an alert, so
   *     when both apply the warning wins outright rather than blending.
   *
   * Gold is also *earned* rather than assigned: it fades in with how centred a
   * card is, so it reads as focus following the ring rather than a state badge
   * switching on.
   */
  gold: {
    bright: '#fff0c4',
    primary: '#ffd166',
    deep: '#c9982e',
  },

  /** Neutral text + chrome */
  chrome: {
    white: '#f4f8ff',
    l1: '#c3cede',
    l2: '#8b98ad',
    l3: '#5b687d',
    l4: '#39434f',
    l5: '#222a35',
  },
} as const;

/** Flat numeric colours for three.js (avoids per-frame string parsing) */
export const hex = {
  abyss: 0x04040c,
  voidBase: 0x0a0b1a,
  umbraDeep: 0x140c33,
  umbraMid: 0x21174d,
  holoCore: 0xfdf6ef,
  holoBright: 0xbfdcff,
  holoPrimary: 0x5aa9ff,
  holoMid: 0x2f7fe0,
  holoDeep: 0x1a4c9c,
  fluxPrimary: 0x4fd6e8,
  fluxBright: 0xb8f4ff,
  alertPrimary: 0xff8b3d,
  goldPrimary: 0xffd166,
  goldBright: 0xfff0c4,
  chromeWhite: 0xf4f8ff,
  chromeL3: 0x5b687d,
} as const;

/* ------------------------------------------------------------------ */
/* Spatial layout                                                      */
/* ------------------------------------------------------------------ */

export const spatial = {
  /** Radius of the module carousel, in metres */
  orbitRadius: 6.6,
  /** Vertical centre of the carousel relative to the floor */
  orbitHeight: 0.15,
  /** How far a card sits from the eye when expanded. Tuned so the card fills
   *  ~two thirds of frame height — large enough to read, small enough that the
   *  environment behind it is still legible. */
  expandedDistance: 4.75,
  /** Card dimensions in metres (physical scale matters for feel) */
  card: {
    width: 2.18,
    height: 2.96,
    depth: 0.055,
    radius: 0.14,
  },
  /** Camera resting position */
  camera: {
    position: [0, 0.55, 0.001] as [number, number, number],
    fov: 52,
    near: 0.1,
    far: 120,
  },
  /** Floor plane sits below the orbit */
  floorY: -2.6,
} as const;

/* ------------------------------------------------------------------ */
/* Spring physics — every motion in NEXUS is a spring                  */
/* ------------------------------------------------------------------ */

export interface SpringConfig {
  /** Stiffness (higher = snappier) */
  tension: number;
  /** Damping (lower = more overshoot / elasticity) */
  friction: number;
  /** Virtual mass */
  mass: number;
}

export const springs = {
  /** Heavy, cinematic. For carousel rotation. */
  orbit: { tension: 92, friction: 26, mass: 1.35 },
  /** The card lagging behind your hand — deliberately soft. */
  drag: { tension: 148, friction: 20, mass: 1.1 },
  /** Returning to the orbit slot. */
  recall: { tension: 74, friction: 19, mass: 1.5 },
  /** Hover — fast but with a kiss of overshoot. */
  hover: { tension: 340, friction: 24, mass: 0.85 },
  /** Selection pop. Deliberately elastic. */
  select: { tension: 260, friction: 15, mass: 0.9 },
  /** Expansion toward the viewer. Weighty, confident. */
  expand: { tension: 130, friction: 23, mass: 1.25 },
  /** Collapse away. Slightly faster than expand so it feels dismissive. */
  collapse: { tension: 170, friction: 27, mass: 1.0 },
  /** UI chrome / HUD elements. */
  ui: { tension: 420, friction: 32, mass: 0.7 },
  /** Micro — glow intensities, opacity. Near-critically damped. */
  micro: { tension: 520, friction: 40, mass: 0.6 },
  /** Reticle following the hand. Very fast, tiny lag. */
  reticle: { tension: 620, friction: 34, mass: 0.5 },
} as const satisfies Record<string, SpringConfig>;

/* ------------------------------------------------------------------ */
/* Timing                                                              */
/* ------------------------------------------------------------------ */

export const timing = {
  bootSequence: 3.2,
  gestureCooldown: 0.42,
  swipeCooldown: 0.5,
  logRetention: 9,
  pulseDuration: 1.15,
} as const;

/* ------------------------------------------------------------------ */
/* Typography                                                          */
/* ------------------------------------------------------------------ */

export const type = {
  mono: 'var(--font-mono)',
  sans: 'var(--font-sans)',
} as const;
