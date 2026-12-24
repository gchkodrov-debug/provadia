/**
 * NEXUS — Cinematic Presentation
 *
 * When the assistant is asked about something, the environment takes the user
 * there. It does not silently mutate state behind them.
 *
 * WHY THIS EXISTS
 *
 * `open_module` used to be two synchronous store writes — `snapTo` then
 * `expand` — and the springs absorbed the rest. Functionally correct, and it
 * read as a glitch: you asked a question and a card was simply *already* open,
 * with no sense that the room had moved. In a spatial OS the transition is the
 * part that tells you where you are; deleting it costs more than it saves.
 *
 * So a presentation is now a timed sequence with a single master clock. Every
 * subsystem — camera, ring, reticle, target card, post chain — derives its own
 * behaviour from `progress`, which means they physically cannot desynchronise.
 * There is no per-subsystem timer to drift.
 *
 * THE SEQUENCE
 *
 *   0.00 → 0.28   TARGETING   The ring turns to bring the module forward while
 *                             a reticle converges on its slot. Unrelated cards
 *                             dim and recede. Nothing has opened yet — this is
 *                             the beat that says "here, this one".
 *
 *   0.28 → 0.70   APPROACH    The card is committed and flies to the reading
 *                             position as the camera pushes in to meet it. A
 *                             sweep passes down the face, resolving content.
 *
 *   0.70 → 1.00   SETTLE      The reticle locks and dissolves, the push relaxes
 *                             and the scene hands control back.
 *
 * Timings are asymmetric on purpose: targeting is brisk (you already know what
 * you asked for), approach is the longest beat (it carries the distance), and
 * settle is slow enough that the card is readable before the motion fully
 * stops.
 */

import { live } from '@/stores/liveState';

/** Total sequence duration, seconds. */
export const CINEMATIC_DURATION = 2.15;

/** Phase boundaries as fractions of `progress`. */
export const PHASE = {
  targetingEnd: 0.28,
  approachEnd: 0.7,
} as const;

export type CinematicPhase = 'idle' | 'targeting' | 'approach' | 'settle';

/**
 * Fired at the moment the card should actually open.
 *
 * The store write is deferred to the end of TARGETING rather than happening up
 * front, so the ring visibly turns *before* the card commits. Registered by the
 * director rather than called directly, because the trigger comes from the AI
 * layer, which must not import scene code.
 */
let pendingCommit: (() => void) | null = null;
let committed = false;

/** Seconds elapsed in the current sequence. */
let elapsed = 0;
let running = false;

export const cinematicPhase = (): CinematicPhase => {
  if (!running) return 'idle';
  const p = live.cinematic.progress;
  if (p < PHASE.targetingEnd) return 'targeting';
  if (p < PHASE.approachEnd) return 'approach';
  return 'settle';
};

export const isCinematicRunning = () => running;

/**
 * Begin presenting a module.
 *
 * @param targetIndex carousel index being presented
 * @param commit      opens the card; invoked when TARGETING ends
 */
export const beginCinematic = (targetIndex: number, commit: () => void) => {
  // Re-targeting mid-flight is legitimate ("actually, show me the weather").
  // Commit whatever was pending first so the previous request is not stranded
  // half-open, then restart cleanly.
  if (running && !committed) pendingCommit?.();

  elapsed = 0;
  running = true;
  committed = false;
  pendingCommit = commit;

  live.cinematic.targetIndex = targetIndex;
  live.cinematic.progress = 0;
  live.cinematic.sweep = 0;
};

/** Abort — used when the user takes manual control mid-sequence. */
export const cancelCinematic = () => {
  if (running && !committed) {
    // The user interrupted, but they still asked for this. Open it immediately
    // rather than discarding the request.
    pendingCommit?.();
    committed = true;
  }
  running = false;
  pendingCommit = null;
  live.cinematic.targetIndex = -1;
  live.cinematic.progress = 0;
  live.cinematic.sweep = 0;
};

/** Advance the clock. Called once per frame by the director. */
export const stepCinematic = (dt: number) => {
  if (!running) return;

  elapsed += dt;
  const p = Math.min(1, elapsed / CINEMATIC_DURATION);
  live.cinematic.progress = p;

  /* Commit at the end of TARGETING. */
  if (!committed && p >= PHASE.targetingEnd) {
    committed = true;
    pendingCommit?.();
    pendingCommit = null;
  }

  /* Sweep runs across APPROACH only, and eases out so it decelerates into the
     bottom of the card rather than stopping dead. */
  const a = (p - PHASE.targetingEnd) / (PHASE.approachEnd - PHASE.targetingEnd);
  live.cinematic.sweep = a <= 0 || a >= 1 ? 0 : 1 - Math.pow(1 - a, 2.2);

  if (p >= 1) {
    running = false;
    live.cinematic.targetIndex = -1;
    live.cinematic.progress = 0;
    live.cinematic.sweep = 0;
  }
};

/**
 * Envelope: how much the cinematic owns the scene, 0..1.
 *
 * A raised-cosine over the whole sequence. Every participating subsystem
 * multiplies its contribution by this, so the effect grows in and releases
 * without any of them needing their own fade logic — and a cancelled sequence
 * decays instead of snapping.
 */
export const cinematicEnvelope = (): number => {
  if (!running) return 0;
  const p = live.cinematic.progress;
  // Rise over the first 18%, hold, release over the last 26%.
  const rise = Math.min(1, p / 0.18);
  const fall = p > 0.74 ? 1 - (p - 0.74) / 0.26 : 1;
  return Math.max(0, Math.min(rise, fall));
};
