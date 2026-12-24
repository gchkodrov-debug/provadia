/**
 * NEXUS — Motion Vocabulary
 *
 * Before this file, every HUD panel animated with the same expo-out curve and a
 * hand-tuned delay written inline. Twelve files, twelve magic numbers, one
 * curve. That has two costs: the boot has no composed rhythm (it is whatever
 * order the numbers happened to fall in), and every motion in the interface
 * carries the same emotional weight regardless of what it means.
 *
 * So motion gets a vocabulary, the same way colour and type already have one.
 *
 * THE CURVES
 *
 * Each curve encodes an intent, not a shape:
 *
 *  - `enter`   — something arriving from off-screen. Fast out of the gate, long
 *                settle. The standard expo-out; it reads as "already in motion
 *                before you looked".
 *  - `exit`    — something leaving. Deliberately the mirror: slow to commit,
 *                then gone. Objects should look reluctant to leave and eager to
 *                arrive.
 *  - `emphatic`— a state change the user caused. Slight overshoot. This is the
 *                only curve that overshoots, which is what makes it read as
 *                acknowledgement.
 *  - `precise` — instrument readouts and values. No overshoot at all; a number
 *                that bounces looks unreliable.
 *  - `settle`  — long atmospheric drift, world morphs. Almost linear in the
 *                middle with soft ends.
 */

/** Cubic-bezier control points, in Framer Motion's array form. */
export const ease = {
  enter: [0.16, 1, 0.3, 1],
  exit: [0.7, 0, 0.84, 0],
  emphatic: [0.34, 1.4, 0.64, 1],
  precise: [0.4, 0, 0.2, 1],
  settle: [0.45, 0.05, 0.15, 1],
} as const satisfies Record<string, [number, number, number, number]>;

/** Spring presets for DOM motion. Distinct from the 3-D springs in design-tokens. */
export const domSpring = {
  /** Panels and overlays. */
  panel: { type: 'spring', stiffness: 460, damping: 34, mass: 0.9 },
  /** Small chrome: toggles, chips, marks. */
  chip: { type: 'spring', stiffness: 620, damping: 30, mass: 0.6 },
  /** Deliberately loose — used where a bit of overshoot is the point. */
  elastic: { type: 'spring', stiffness: 380, damping: 20, mass: 0.9 },
} as const;

/* ------------------------------------------------------------------ */
/* Boot choreography                                                   */
/* ------------------------------------------------------------------ */

/**
 * The order the interface assembles itself in.
 *
 * This is a sequence, not a set of delays. It is written to read as a system
 * coming up rather than a page loading:
 *
 *   status → the machine reports it exists
 *   chrono → time begins
 *   log    → it starts talking
 *   gesture→ it starts sensing
 *   world  → it acknowledges where it is
 *   focus  → and finally, what you are looking at
 *
 * Each stage is one beat behind the last. Change the beat and the whole boot
 * retimes coherently, which is impossible when the numbers live inline.
 */
const BEAT = 0.11;

export const bootOrder = [
  'status',
  'chrono',
  'log',
  'gesture',
  'audio',
  'world',
  'assistant',
  'focus',
] as const;

export type BootStage = (typeof bootOrder)[number];

/** Delay in seconds for a given panel. */
export const bootDelay = (stage: BootStage): number =>
  0.14 + bootOrder.indexOf(stage) * BEAT;

/**
 * Standard panel entrance.
 *
 * `from` biases the travel direction so panels slide in from their own edge of
 * the screen — a top-left panel arriving from the top-left is read as part of
 * the frame assembling, whereas everything rising from below reads as a list.
 */
export const panelEntrance = (stage: BootStage, from: 'left' | 'right' | 'up' | 'down' = 'up') => {
  const offset = 16;
  const initial =
    from === 'left'
      ? { x: -offset, y: 0 }
      : from === 'right'
        ? { x: offset, y: 0 }
        : from === 'down'
          ? { x: 0, y: offset }
          : { x: 0, y: -offset };

  return {
    initial: { opacity: 0, ...initial, filter: 'blur(6px)' },
    animate: { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' },
    transition: {
      duration: 0.78,
      delay: bootDelay(stage),
      ease: ease.enter,
    },
  };
};
