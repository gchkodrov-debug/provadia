/**
 * NEXUS — Gesture Engine
 *
 * Pipeline:
 *
 *   MediaPipe landmarks
 *        ↓  One Euro filtering (per landmark)
 *   Feature extraction (scale-invariant)
 *        ↓
 *   Recognizers (pinch / posture / swipe / depth / circle)
 *        ↓
 *   Discrete events + continuous HandState
 *
 * The engine is renderer-agnostic and framework-agnostic: it holds no React
 * state and allocates nothing per frame. Consumers read `snapshot` inside their
 * own loop, or subscribe to discrete events.
 */

import { EMA, LandmarkFilter } from './filters';
import {
  FINGER_CHAINS,
  fingerExtension,
  handScale,
  handSpread,
  LM,
  palmCenter,
  palmFacing,
  pinchAperture,
  thumbExtension,
} from './landmarks';
import { BimanualRecognizer } from './recognizers/bimanual';
import { CircleRecognizer } from './recognizers/circle';
import { DepthRecognizer } from './recognizers/depth';
import { PinchRecognizer } from './recognizers/pinch';
import { PostureRecognizer } from './recognizers/posture';
import { SwipeRecognizer } from './recognizers/swipe';
import type {
  GestureEvent,
  GestureEventType,
  GestureSnapshot,
  Handedness,
  HandState,
  Recognizer,
  RecognizerContext,
  Vec3,
} from './types';

type Listener = (event: GestureEvent) => void;

const emptyVec = (): Vec3 => ({ x: 0, y: 0, z: 0 });

/** Pre-allocated per-hand working state. Reused every frame — zero GC. */
class HandSlot {
  readonly state: HandState;
  readonly filter = new LandmarkFilter(21);
  readonly velocityEMA = new EMA(0.35);

  private prevPalm: Vec3 = emptyVec();
  private hasPrev = false;

  constructor(handedness: Handedness) {
    this.state = {
      handedness,
      score: 0,
      landmarks: Array.from({ length: 21 }, emptyVec),
      palm: emptyVec(),
      pinchPoint: emptyVec(),
      cursor: { x: 0, y: 0 },
      pinchAperture: 1,
      isPinching: false,
      fingers: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0 },
      posture: 'unknown',
      postureConfidence: 0,
      spread: 0,
      depthVelocity: 0,
      velocity: emptyVec(),
      facing: 0,
      age: 0,
    };
  }

  ingest(
    raw: ReadonlyArray<{ x: number; y: number; z: number }>,
    score: number,
    time: number,
    dt: number,
  ) {
    const s = this.state;
    s.score = score;

    // 1 — Smooth every landmark adaptively.
    this.filter.filter(raw, time, s.landmarks);
    const lms = s.landmarks;

    // 2 — Scale-invariant reference.
    const scale = handScale(lms);
    s.spread = handSpread(lms);

    // 3 — Palm centre + velocity.
    palmCenter(lms, s.palm);

    if (this.hasPrev && dt > 1e-4) {
      const vx = (s.palm.x - this.prevPalm.x) / dt;
      const vy = (s.palm.y - this.prevPalm.y) / dt;
      const vz = (s.palm.z - this.prevPalm.z) / dt;
      // Light smoothing keeps velocity usable for thresholds without lag.
      s.velocity.x = s.velocity.x * 0.55 + vx * 0.45;
      s.velocity.y = s.velocity.y * 0.55 + vy * 0.45;
      s.velocity.z = s.velocity.z * 0.55 + vz * 0.45;
    }
    this.prevPalm.x = s.palm.x;
    this.prevPalm.y = s.palm.y;
    this.prevPalm.z = s.palm.z;
    this.hasPrev = true;

    // 4 — Finger extensions.
    s.fingers.index = fingerExtension(lms, ...FINGER_CHAINS.index, scale);
    s.fingers.middle = fingerExtension(lms, ...FINGER_CHAINS.middle, scale);
    s.fingers.ring = fingerExtension(lms, ...FINGER_CHAINS.ring, scale);
    s.fingers.pinky = fingerExtension(lms, ...FINGER_CHAINS.pinky, scale);
    s.fingers.thumb = thumbExtension(lms, scale);

    // 5 — Pinch metrics + cursor.
    s.pinchAperture = pinchAperture(lms, scale);
    const thumbTip = lms[LM.THUMB_TIP];
    const indexTip = lms[LM.INDEX_TIP];
    s.pinchPoint.x = (thumbTip.x + indexTip.x) * 0.5;
    s.pinchPoint.y = (thumbTip.y + indexTip.y) * 0.5;
    s.pinchPoint.z = (thumbTip.z + indexTip.z) * 0.5;

    // Image space (0..1, y down) → NDC (-1..1, y up), mirrored for selfie view.
    s.cursor.x = (0.5 - s.pinchPoint.x) * 2;
    s.cursor.y = (0.5 - s.pinchPoint.y) * 2;

    // 6 — Palm orientation.
    s.facing = palmFacing(lms, s.handedness === 'Left');

    s.age += dt;
  }

  onLost() {
    this.state.age = 0;
    this.state.posture = 'unknown';
    this.state.isPinching = false;
    this.state.depthVelocity = 0;
    this.filter.reset();
    this.velocityEMA.reset();
    this.hasPrev = false;
  }
}

export interface GestureEngineOptions {
  /** Suppress all discrete events (used while the world is frozen). */
  onEvent?: Listener;
}

/**
 * How long a hand may go undetected before it is declared lost.
 *
 * The detector drops a hand for a frame or two routinely — motion blur, a
 * finger crossing the palm, a hard shadow — and re-finds it at once. Declaring
 * it lost on every blink reset every recogniser, dropped the cursor (so the
 * card under it lost its hover), and played the acquire/lost chime twice.
 * Within this window the hand is held at its last state instead.
 */
const LOST_GRACE = 0.28;

export class GestureEngine {
  private slots = new Map<Handedness, HandSlot>();
  private active = new Set<Handedness>();
  private lastSeen = new Map<Handedness, number>();

  private pinch = new PinchRecognizer();
  private posture = new PostureRecognizer();
  private swipe = new SwipeRecognizer();
  private depth = new DepthRecognizer();
  private circle = new CircleRecognizer();
  private bimanual = new BimanualRecognizer();

  private recognizers: Recognizer[];
  private listeners = new Set<Listener>();

  private lastTime = 0;
  private pendingEvents: GestureEvent[] = [];

  readonly snapshot: GestureSnapshot = {
    hands: [],
    primary: null,
    lastEvent: null,
    confidence: 0,
    latency: 0,
    frozen: false,
    bimanual: { engaged: false, zoom: 0, twist: 0, spanRatio: 1 },
  };

  private confidenceEMA = new EMA(0.18);

  constructor(options: GestureEngineOptions = {}) {
    // Order matters: pinch resolves `isPinching` before posture/swipe read it.
    // Bimanual runs last: it needs `isPinching` resolved on both hands, which
    // the pinch recognizer sets during this same pass.
    this.recognizers = [
      this.pinch,
      this.posture,
      this.swipe,
      this.depth,
      this.circle,
      this.bimanual,
    ];
    if (options.onEvent) this.listeners.add(options.onEvent);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private slot(handedness: Handedness): HandSlot {
    let s = this.slots.get(handedness);
    if (!s) {
      s = new HandSlot(handedness);
      this.slots.set(handedness, s);
    }
    return s;
  }

  /**
   * Feed one frame of detection results.
   *
   * @param detections one entry per detected hand
   * @param time       seconds (monotonic)
   * @param latency    model inference time, ms
   */
  update(
    detections: ReadonlyArray<{
      landmarks: ReadonlyArray<{ x: number; y: number; z: number }>;
      handedness: Handedness;
      score: number;
    }>,
    time: number,
    latency = 0,
  ): GestureSnapshot {
    const dt = this.lastTime === 0 ? 1 / 60 : Math.min(0.2, Math.max(1e-4, time - this.lastTime));
    this.lastTime = time;

    this.pendingEvents.length = 0;
    const ctx: RecognizerContext = {
      dt,
      time,
      emit: (e) => {
        this.pendingEvents.push({ ...e, timestamp: time });
      },
    };

    const seen = new Set<Handedness>();
    const hands: HandState[] = [];

    for (const det of detections) {
      if (det.landmarks.length < 21) continue;

      const handedness = det.handedness;
      seen.add(handedness);

      const slot = this.slot(handedness);
      const isNew = !this.active.has(handedness);
      this.lastSeen.set(handedness, time);

      if (isNew) {
        this.active.add(handedness);
        slot.state.age = 0;
        ctx.emit({ type: 'hand:found', hand: handedness, confidence: det.score });
      }

      slot.ingest(det.landmarks, det.score, time, dt);

      for (const r of this.recognizers) r.update(slot.state, ctx);

      hands.push(slot.state);
    }

    // Retire hands that vanished — after the grace period, not on the first
    // missed frame. Until then the hand is held at its last state, so the
    // cursor, the hover under it and the recognisers' histories all survive.
    for (const handedness of Array.from(this.active)) {
      if (seen.has(handedness)) continue;
      const slot = this.slots.get(handedness);
      if (slot && time - (this.lastSeen.get(handedness) ?? 0) < LOST_GRACE) {
        hands.push(slot.state);
        continue;
      }
      this.active.delete(handedness);
      this.lastSeen.delete(handedness);
      for (const r of this.recognizers) r.reset(handedness);
      slot?.onLost();
      ctx.emit({ type: 'hand:lost', hand: handedness, confidence: 0 });
    }

    /* ---- Publish snapshot ---- */
    const snap = this.snapshot;
    snap.hands = hands;

    // Primary hand: prefer a pinching hand, then the most confident.
    let primary: HandState | null = null;
    for (const h of hands) {
      if (!primary) primary = h;
      else if (h.isPinching && !primary.isPinching) primary = h;
      else if (h.isPinching === primary.isPinching && h.score > primary.score) primary = h;
    }
    snap.primary = primary;

    const rawConfidence = hands.length
      ? hands.reduce((acc, h) => Math.max(acc, h.score * (0.55 + 0.45 * h.postureConfidence)), 0)
      : 0;
    // Publish the continuous two-hand channels.
    this.bimanual.decay(dt);
    snap.bimanual = {
      engaged: this.bimanual.state.engaged,
      zoom: this.bimanual.state.zoom,
      twist: this.bimanual.state.twist,
      spanRatio: this.bimanual.state.spanRatio,
    };

    snap.confidence = this.confidenceEMA.push(rawConfidence);
    snap.latency = latency;
    snap.frozen = this.posture.anyHolding;

    for (const event of this.pendingEvents) {
      snap.lastEvent = event;
      for (const listener of this.listeners) listener(event);
    }

    return snap;
  }

  /** Called when the camera stops so no stale state leaks into the next session. */
  clear() {
    for (const handedness of Array.from(this.active)) {
      for (const r of this.recognizers) r.reset(handedness);
      this.slots.get(handedness)?.onLost();
    }
    this.active.clear();
    this.lastSeen.clear();
    this.snapshot.hands = [];
    this.snapshot.primary = null;
    this.snapshot.confidence = 0;
    this.snapshot.frozen = false;
    this.confidenceEMA.reset();
    this.lastTime = 0;
  }

  dispose() {
    this.clear();
    this.listeners.clear();
    this.slots.clear();
  }
}

/** Human-readable labels for the HUD. */
export const GESTURE_LABELS: Record<GestureEventType, string> = {
  'swipe:left': 'SWIPE LEFT',
  'swipe:right': 'SWIPE RIGHT',
  'pinch:start': 'PINCH',
  'pinch:end': 'PINCH RELEASED',
  push: 'PUSH / COLLAPSE',
  pull: 'PULL / EXPAND',
  'palm:hold': 'PALM — FREEZE',
  'palm:release': 'RESUME',
  circle: 'CIRCLE — WAKE',
  'zoom:start': 'TWO-HAND ZOOM',
  'zoom:end': 'ZOOM RELEASED',
  'twohand:group': 'GROUP',
  'twohand:split': 'SPLIT',
  'hand:found': 'HAND ACQUIRED',
  'hand:lost': 'TRACKING LOST',
};
