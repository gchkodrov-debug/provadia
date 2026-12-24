/**
 * NEXUS — Gesture Engine Types
 *
 * The contract between raw MediaPipe output and the rest of the system.
 * Nothing downstream of `GestureEngine` should ever see a landmark array.
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export type Handedness = 'Left' | 'Right';

/** Discrete postures — mutually exclusive, one per hand per frame. */
export type HandPosture =
  | 'unknown'
  | 'open' // all fingers extended
  | 'fist' // all fingers curled
  | 'pinch' // thumb + index in contact
  | 'point' // index extended, others curled
  | 'palm'; // open + facing camera + stationary

/** Transient events — fired once, consumed by the interaction layer. */
export type GestureEventType =
  | 'swipe:left'
  | 'swipe:right'
  | 'pinch:start'
  | 'pinch:end'
  | 'push'
  | 'pull'
  | 'palm:hold'
  | 'palm:release'
  | 'circle'
  /* Phase 4 — two-hand */
  | 'zoom:start'
  | 'zoom:end'
  | 'twohand:group'
  | 'twohand:split'
  | 'hand:found'
  | 'hand:lost';

export interface GestureEvent {
  type: GestureEventType;
  hand: Handedness;
  confidence: number;
  /** performance.now() at detection */
  timestamp: number;
  /** Optional payload — velocity, radius, direction... */
  magnitude?: number;
}

/** Fully processed, smoothed, engine-ready description of one hand. */
export interface HandState {
  handedness: Handedness;
  /** 0..1 detection confidence from the model */
  score: number;
  /** Smoothed 21 landmarks in normalised image space (x,y in 0..1, z relative) */
  landmarks: Vec3[];
  /** Palm centre in normalised image space */
  palm: Vec3;
  /** Point midway between thumb tip and index tip — the "cursor" */
  pinchPoint: Vec3;
  /** Cursor mapped to NDC (-1..1), x already mirrored for a selfie view */
  cursor: { x: number; y: number };
  /** Normalised pinch aperture. 0 = fully closed, 1 = wide open */
  pinchAperture: number;
  /** True while the pinch is engaged (hysteresis applied) */
  isPinching: boolean;
  /** Per-finger extension 0..1 (curled..straight) */
  fingers: {
    thumb: number;
    index: number;
    middle: number;
    ring: number;
    pinky: number;
  };
  posture: HandPosture;
  postureConfidence: number;
  /** Apparent hand size — our depth proxy. Bigger = closer. */
  spread: number;
  /** Rate of change of `spread` per second. Positive = approaching camera. */
  depthVelocity: number;
  /** Palm velocity in normalised units/second */
  velocity: Vec3;
  /** Palm normal direction (z toward camera when facing you) */
  facing: number;
  /** Seconds this hand has been continuously tracked */
  age: number;
}

export interface GestureSnapshot {
  hands: HandState[];
  /** The hand currently driving interaction (most confident / most recent) */
  primary: HandState | null;
  /** Most recent discrete event label, for HUD readout */
  lastEvent: GestureEvent | null;
  /** Aggregate tracking confidence 0..1 */
  confidence: number;
  /** Model inference time in ms */
  latency: number;
  /** True while the world is frozen by a held palm */
  frozen: boolean;
  /** Continuous two-hand channels (Phase 4) */
  bimanual: { engaged: boolean; zoom: number; twist: number; spanRatio: number };
}

export interface RecognizerContext {
  /** Seconds since last frame */
  dt: number;
  /** performance.now() in seconds */
  time: number;
  emit: (event: Omit<GestureEvent, 'timestamp'>) => void;
}

export interface Recognizer {
  readonly id: string;
  /** Called once per tracked hand per frame, after smoothing. */
  update(hand: HandState, ctx: RecognizerContext): void;
  /** Called when a hand disappears so internal state can be dropped. */
  reset(handedness: Handedness): void;
}
