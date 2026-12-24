'use client';

/**
 * BOTTOM RIGHT — Gesture detected · Confidence
 *
 * The feedback loop that teaches the gesture language. Users learn a spatial
 * interface by watching what the system *thinks* they did — so this panel
 * shows the detected gesture, the live confidence, the current posture, and the
 * skeleton, all within one glance of each other.
 *
 * Live values are sampled at 15Hz from the mutable `live` object rather than
 * subscribed per frame.
 */

import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { GESTURE_LABELS } from '@/core/gesture/GestureEngine';
import type { GestureEventType, HandPosture } from '@/core/gesture/types';
import { live, observeLive } from '@/stores/liveState';
import { useSystemStore } from '@/stores/useSystemStore';
import { Divider, Label, Meter, Panel, Row, StatusDot, type Tone } from './primitives';
import { HandPreview } from './HandPreview';
import { panelEntrance } from '@/config/motion';

const POSTURE_LABEL: Record<HandPosture, string> = {
  unknown: '—',
  open: 'OPEN HAND',
  fist: 'CLOSED FIST',
  pinch: 'PINCH',
  point: 'POINTING',
  palm: 'PALM HOLD',
};

interface Sampled {
  gesture: GestureEventType | null;
  gestureAt: number;
  confidence: number;
  posture: HandPosture;
  pinch: number;
  frozen: boolean;
  depth: number;
}

export const GesturePanel = memo(function GesturePanel() {
  const inputMode = useSystemStore((s) => s.inputMode);

  const [s, setS] = useState<Sampled>({
    gesture: null,
    gestureAt: 0,
    confidence: 0,
    posture: 'unknown',
    pinch: 0,
    frozen: false,
    depth: 0,
  });

  const lastEventRef = useRef<number>(0);

  useEffect(
    () =>
      observeLive((l) => {
        const event = l.gesture?.lastEvent ?? null;
        const hand = l.primaryHand;

        // Only surface an event while it is fresh — a stale gesture label is
        // worse than none, because it implies the system is still reacting.
        const fresh = event && performance.now() / 1000 - event.timestamp < 2.4;

        if (event && event.timestamp !== lastEventRef.current) {
          lastEventRef.current = event.timestamp;
        }

        setS({
          gesture: fresh ? event.type : null,
          gestureAt: event?.timestamp ?? 0,
          confidence: fresh ? event.confidence : (l.gesture?.confidence ?? 0),
          posture: hand?.posture ?? 'unknown',
          pinch: l.cursor.pinch,
          frozen: l.frozen,
          depth: hand?.depthVelocity ?? 0,
        });
      }, 15),
    [],
  );

  const gestureTone: Tone = s.frozen ? 'warn' : s.gesture ? 'active' : 'muted';
  const confidenceTone: Tone =
    s.confidence > 0.72 ? 'active' : s.confidence > 0.4 ? 'default' : 'warn';

  return (
    <motion.div
      {...panelEntrance('gesture', 'right')}
      className="pointer-events-none w-[224px]"
    >
      <Panel corner="br">
        <div className="mb-2 flex items-center gap-2">
          <StatusDot tone={inputMode === 'gesture' ? 'active' : 'warn'} pulse={inputMode === 'gesture'} />
          <Label>GESTURE ENGINE</Label>
        </div>

        <HandPreview />

        <Divider className="my-2.5" />

        {/* Detected gesture — the headline */}
        <div className="min-h-[34px]">
          <Label>DETECTED</Label>
          <div className="relative mt-1 h-[18px] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={`${s.gesture ?? 'idle'}-${s.gestureAt}`}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.7 }}
                className={`value-mono absolute inset-0 text-tiny tracking-[0.1em] ${
                  gestureTone === 'active'
                    ? 'text-holo-bright text-glow'
                    : gestureTone === 'warn'
                      ? 'text-alert text-glow'
                      : 'text-chrome-3'
                }`}
              >
                {s.frozen ? 'MOTION HOLD' : s.gesture ? GESTURE_LABELS[s.gesture] : 'AWAITING INPUT'}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-2 space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <Label>CONFIDENCE</Label>
            <span className={`value-mono text-tiny tabular-nums ${
              confidenceTone === 'active' ? 'text-holo-bright' : confidenceTone === 'warn' ? 'text-alert' : 'text-chrome-1'
            }`}>
              {(s.confidence * 100).toFixed(0)}%
            </span>
          </div>
          <Meter value={s.confidence} tone={confidenceTone} segments={18} />
        </div>

        <Divider className="my-2.5" />

        <div className="space-y-1.5">
          <Row label="POSTURE" value={POSTURE_LABEL[s.posture]} tone={s.posture === 'unknown' ? 'muted' : 'default'} />
          <div className="flex items-baseline justify-between gap-3">
            <Label>GRIP</Label>
            <Meter value={s.pinch} tone={s.pinch > 0.6 ? 'active' : 'muted'} segments={10} />
          </div>
          <Row
            label="DEPTH"
            value={s.depth > 0.05 ? 'APPROACH' : s.depth < -0.05 ? 'RECEDE' : 'HOLD'}
            tone={Math.abs(s.depth) > 0.05 ? 'active' : 'muted'}
          />
        </div>
      </Panel>
    </motion.div>
  );
});
