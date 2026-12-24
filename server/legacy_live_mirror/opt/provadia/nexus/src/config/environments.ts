/**
 * NEXUS — Environments (Phase 4)
 *
 * Six worlds, expressed as pure parameter sets.
 *
 * The key architectural decision: an environment is *data*, never a component
 * tree. Every system already in the scene — fog, dust, beams, ground, lighting,
 * post — reads its values from a single eased struct in `liveState`. Switching
 * worlds is therefore an interpolation between two structs, not a mount/unmount
 * of geometry.
 *
 * That is what makes the transitions cinematic rather than jarring: there is no
 * frame where the old world is gone and the new one has not arrived. Fog
 * thickens, the floor dissolves from grid to water, beams recolour and the key
 * light swings around — all continuously, all at once.
 */

import type { ModuleId } from './modules';

export type EnvironmentId =
  | 'studio'
  | 'lab'
  | 'observatory'
  | 'command'
  | 'ocean'
  | 'fog';

/** Ground shader modes. Blended, never switched — see GroundPlane. */
export type GroundStyle = 0 | 1 | 2 | 3 | 4 | 5;

export const GROUND = {
  VOID: 0 as GroundStyle, // near-nothing, soft radial pool
  GRID: 1 as GroundStyle, // measurement lattice
  WATER: 2 as GroundStyle, // animated ocean surface
  PLATES: 3 as GroundStyle, // industrial panel seams
  RINGS: 4 as GroundStyle, // concentric observatory rings
  MARKET: 5 as GroundStyle, // scrolling market lattice
} as const;

export interface EnvironmentPreset {
  id: EnvironmentId;
  label: string;
  /** Shown in the switcher and spoken by the assistant. */
  descriptor: string;

  background: string;

  fog: {
    /** Multiplier on each layer's authored density */
    density: number;
    colorA: string;
    colorB: string;
    /** Exponential scene fog — how fast the room closes in */
    exp: number;
    expColor: string;
  };

  ground: {
    style: GroundStyle;
    color: string;
    glow: string;
    /** Overall presence 0..1 */
    opacity: number;
    /** Radius at which the floor dissolves */
    fade: number;
    /** Style-specific motion rate */
    speed: number;
  };

  dust: {
    /** Multiplier on the tier's particle budget */
    density: number;
    size: number;
    opacity: number;
    core: string;
    edge: string;
    /** Vertical drift bias — negative settles, positive rises */
    lift: number;
  };

  beams: {
    /** Multiplier on the tier's beam budget */
    density: number;
    intensity: number;
    color: string;
    /** Orbit radius scale */
    spread: number;
    /** Sweep rate scale */
    speed: number;
  };

  light: {
    key: number;
    keyColor: string;
    fill: number;
    fillColor: string;
    rim: number;
    rimColor: string;
    ambient: number;
    ambientColor: string;
    /** Key light elevation, radians */
    elevation: number;
    /** Key light azimuth, radians */
    azimuth: number;
  };

  post: {
    bloom: number;
    threshold: number;
    vignette: number;
    aberration: number;
    /* ---- Cinematic grade ----
       Each world is graded like a location, not just lit like one. `warmth`
       moves the highlight tint and white balance; `split` sets how far shadows
       and highlights separate in hue; `halation` is how much the lens blooms
       warm around bright sources. Together these carry more of a world's
       identity than its fog colour does. */
    warmth: number;
    split: number;
    halation: number;
    contrast: number;
  };

  /** Slight per-world tint on card glass, keeps them native to the room. */
  cardTint: string;
  /** Environment-map contribution — glossy worlds reflect more. */
  envIntensity: number;
}

/* ------------------------------------------------------------------ */

export const ENVIRONMENTS: Record<EnvironmentId, EnvironmentPreset> = {
  /* ---------------- Minimal Studio ----------------
     Almost nothing. A seamless white-grey void with one soft key. The absence
     of detail is the point: it is where content is meant to be judged. */
  studio: {
    id: 'studio',
    label: 'MINIMAL STUDIO',
    descriptor: 'Neutral seamless void. Soft key, no texture, nothing to distract.',
    background: '#0d1017',
    fog: { density: 0.35, colorA: '#1a2030', colorB: '#4a5c78', exp: 0.014, expColor: '#12161f' },
    ground: { style: GROUND.VOID, color: '#5f6d80', glow: '#aab8cc', opacity: 0.5, fade: 30, speed: 0.2 },
    dust: { density: 0.35, size: 0.8, opacity: 0.45, core: '#e8eef8', edge: '#7f8ea3', lift: 0.2 },
    beams: { density: 0.3, intensity: 0.35, color: '#dfe8f5', spread: 1.5, speed: 0.4 },
    light: {
      key: 2.1, keyColor: '#ffffff',
      fill: 0.85, fillColor: '#8fa4c0',
      rim: 26, rimColor: '#d8e6ff',
      ambient: 0.42, ambientColor: '#6b7c94',
      elevation: 0.95, azimuth: -0.7,
    },
    post: {
      bloom: 0.72,
      threshold: 0.78,
      vignette: 0.5,
      aberration: 0.6,
      // A white gallery. Barely graded — the restraint is the point.
      warmth: 0.06,
      split: 0.08,
      halation: 0.28,
      contrast: 1.05,
    },
    cardTint: '#12161f',
    envIntensity: 1.25,
  },

  /* ---------------- Dark Lab ----------------
     The Phase 1 room. Instrument-black with holographic blue. This is home. */
  lab: {
    id: 'lab',
    label: 'DARK LAB',
    descriptor: 'Instrument-black research volume. Blue holographic light, deep atmosphere.',
    background: '#04040c',
    fog: { density: 1, colorA: '#0a1730', colorB: '#2a6ab5', exp: 0.026, expColor: '#050a14' },
    ground: { style: GROUND.GRID, color: '#2e6db8', glow: '#7cc0ff', opacity: 1, fade: 42, speed: 1 },
    dust: { density: 1, size: 1.05, opacity: 1, core: '#dceeff', edge: '#3d7fd6', lift: 1 },
    beams: { density: 1, intensity: 1, color: '#9ec9ff', spread: 1, speed: 1 },
    light: {
      key: 1.35, keyColor: '#fdf6ef',
      fill: 0.42, fillColor: '#1a4c9c',
      rim: 42, rimColor: '#b8f4ff',
      ambient: 0.16, ambientColor: '#3a6ea8',
      elevation: 0.82, azimuth: -0.9,
    },
    post: {
      bloom: 1.08,
      threshold: 0.68,
      vignette: 0.82,
      aberration: 1,
      // Home. Cold, contrasty, violet in the corners — a CRT in a dark room.
      warmth: 0.1,
      split: 0.18,
      halation: 0.55,
      contrast: 1.14,
    },
    cardTint: '#0a1424',
    envIntensity: 1,
  },

  /* ---------------- Glass Observatory ----------------
     High, cold and reflective. Concentric rings, tall pale shafts, thin air. */
  observatory: {
    id: 'observatory',
    label: 'GLASS OBSERVATORY',
    descriptor: 'High reflective chamber. Concentric rings, pale vertical light, thin cold air.',
    background: '#05080f',
    fog: { density: 0.55, colorA: '#101d33', colorB: '#5f8fc4', exp: 0.016, expColor: '#070c16' },
    ground: { style: GROUND.RINGS, color: '#6f9ecd', glow: '#cfe6ff', opacity: 0.85, fade: 52, speed: 0.55 },
    dust: { density: 0.6, size: 0.9, opacity: 0.7, core: '#f2f8ff', edge: '#6d95c4', lift: 0.4 },
    beams: { density: 1.2, intensity: 0.85, color: '#cfe4ff', spread: 1.35, speed: 0.5 },
    light: {
      key: 1.8, keyColor: '#f4f9ff',
      fill: 0.5, fillColor: '#2f5a94',
      rim: 54, rimColor: '#dff0ff',
      ambient: 0.24, ambientColor: '#4f7099',
      elevation: 1.15, azimuth: 0.5,
    },
    post: {
      bloom: 1.25,
      threshold: 0.7,
      vignette: 0.68,
      aberration: 0.9,
      // All that glass scatters: the heaviest halation of the six.
      warmth: 0.14,
      split: 0.2,
      halation: 0.92,
      contrast: 1.1,
    },
    cardTint: '#0b1626',
    envIntensity: 1.45,
  },

  /* ---------------- Industrial Command Center ----------------
     Low, heavy, warm-edged. Panel seams underfoot, tungsten fill. */
  command: {
    id: 'command',
    label: 'COMMAND CENTER',
    descriptor: 'Low industrial deck. Panel seams, tungsten fill, heavy atmosphere.',
    background: '#070609',
    fog: { density: 1.15, colorA: '#1b1712', colorB: '#4d6f9e', exp: 0.03, expColor: '#0a0a0e' },
    ground: { style: GROUND.PLATES, color: '#6a7382', glow: '#8fb4e0', opacity: 0.95, fade: 34, speed: 0.7 },
    dust: { density: 1.3, size: 1.15, opacity: 1.1, core: '#f0e4d2', edge: '#5c6a80', lift: 0.7 },
    beams: { density: 0.75, intensity: 1.15, color: '#b9d2f2', spread: 0.85, speed: 0.75 },
    light: {
      key: 1.5, keyColor: '#ffe6c2',
      fill: 0.55, fillColor: '#26456f',
      rim: 34, rimColor: '#9fc6ff',
      ambient: 0.2, ambientColor: '#5a4f42',
      elevation: 0.6, azimuth: -1.5,
    },
    post: {
      bloom: 0.95,
      threshold: 0.66,
      vignette: 0.95,
      aberration: 1.25,
      // Sodium worklights over dark metal — the warmest room, and the hardest.
      warmth: 0.3,
      split: 0.26,
      halation: 0.6,
      contrast: 1.22,
    },
    cardTint: '#0d1119',
    envIntensity: 0.85,
  },

  /* ---------------- Ocean Platform ----------------
     Water to the horizon. The floor moves, and everything reflects in it. */
  ocean: {
    id: 'ocean',
    label: 'OCEAN PLATFORM',
    descriptor: 'Open water to the horizon. Moving swell, salt haze, wide cold light.',
    background: '#020609',
    fog: { density: 0.9, colorA: '#04202e', colorB: '#2f8fa8', exp: 0.019, expColor: '#030d14' },
    ground: { style: GROUND.WATER, color: '#1d6f8c', glow: '#7fe3ff', opacity: 1, fade: 68, speed: 1 },
    dust: { density: 0.7, size: 1, opacity: 0.85, core: '#dffaff', edge: '#2f7f9c', lift: 0.5 },
    beams: { density: 0.9, intensity: 0.8, color: '#9fe6ff', spread: 1.5, speed: 0.6 },
    light: {
      key: 1.6, keyColor: '#dff4ff',
      fill: 0.6, fillColor: '#0f4f6b',
      rim: 46, rimColor: '#8ff0ff',
      ambient: 0.22, ambientColor: '#2a6f88',
      elevation: 0.35, azimuth: 1.2,
    },
    post: {
      bloom: 1.2,
      threshold: 0.64,
      vignette: 0.75,
      aberration: 1.1,
      // Blue hour on open water. Cold enough that warmth goes negative.
      warmth: -0.12,
      split: 0.22,
      halation: 0.7,
      contrast: 1.08,
    },
    cardTint: '#06161f',
    envIntensity: 1.3,
  },

  /* ---------------- Fog Chamber ----------------
     Almost total occlusion. You see the card in front of you and nothing else. */
  fog: {
    id: 'fog',
    label: 'FOG CHAMBER',
    descriptor: 'Dense suspended volume. Visibility ends a few metres out.',
    background: '#080a0e',
    fog: { density: 2.3, colorA: '#161c26', colorB: '#5d7a99', exp: 0.075, expColor: '#0e1218' },
    ground: { style: GROUND.VOID, color: '#4a5666', glow: '#8ea6c4', opacity: 0.35, fade: 16, speed: 0.3 },
    dust: { density: 1.9, size: 1.4, opacity: 1.35, core: '#e6eef8', edge: '#5a6b80', lift: 0.3 },
    beams: { density: 1.4, intensity: 1.5, color: '#c6dcf5', spread: 0.7, speed: 0.35 },
    light: {
      key: 1.1, keyColor: '#e8f0fa',
      fill: 0.7, fillColor: '#33475f',
      rim: 30, rimColor: '#b6cde6',
      ambient: 0.3, ambientColor: '#4a5a70',
      elevation: 1.0, azimuth: -0.3,
    },
    post: {
      bloom: 1.35,
      threshold: 0.6,
      vignette: 1.05,
      aberration: 1.15,
      // Suspended water diffuses everything. Low contrast, maximum bleed.
      warmth: 0.02,
      split: 0.3,
      halation: 1.0,
      contrast: 0.94,
    },
    cardTint: '#0f141c',
    envIntensity: 0.7,
  },
};

export const ENVIRONMENT_LIST = Object.values(ENVIRONMENTS);
export const DEFAULT_ENVIRONMENT: EnvironmentId = 'lab';

/**
 * Module → world binding.
 *
 * "When opening Projects, the environment transforms." Opening a module is a
 * change of context, and the room answers it. Modules with no entry here keep
 * whatever world the user chose — the environment should not thrash on every
 * rotation.
 */
export const MODULE_WORLDS: Partial<Record<ModuleId, EnvironmentId>> = {
  projects: 'observatory',
  stocks: 'command',
  weather: 'ocean',
  system: 'lab',
  music: 'fog',
  instagram: 'studio',
};

/** Ground style overrides applied while a module is open, without a full world change. */
export const MODULE_GROUND: Partial<Record<ModuleId, GroundStyle>> = {
  stocks: GROUND.MARKET,
};

/** Seconds a world morph takes. Long enough to read as choreography. */
export const MORPH_DURATION = 2.6;
