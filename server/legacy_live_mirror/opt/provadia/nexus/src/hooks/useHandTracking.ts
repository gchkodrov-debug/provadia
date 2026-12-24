'use client';

/**
 * NEXUS — Hand Tracking Hook
 *
 * Owns the HandTracker lifecycle and bridges engine output into `live` state.
 *
 * Note what does NOT happen here: no React state is written per frame. The
 * tracker fires at camera rate (30–60Hz) and every one of those updates lands
 * in the mutable `live` object. Only genuinely discrete facts — status changes,
 * hand count — reach Zustand, and those are throttled.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { HandTracker, type TrackerStatus } from '@/core/gesture/HandTracker';
import type { GestureEvent } from '@/core/gesture/types';
import { live } from '@/stores/liveState';
import { useSystemStore } from '@/stores/useSystemStore';

interface UseHandTrackingOptions {
  onGesture?: (event: GestureEvent) => void;
  autoStart?: boolean;
}

export function useHandTracking({ onGesture, autoStart = false }: UseHandTrackingOptions = {}) {
  const trackerRef = useRef<HandTracker | null>(null);
  const [status, setStatus] = useState<TrackerStatus>('idle');
  const gestureRef = useRef(onGesture);
  gestureRef.current = onGesture;

  const telemetryThrottle = useRef(0);

  /* ---- Construct once ---- */
  useEffect(() => {
    /* The mirror loop below runs only while the camera does: with tracking
       stopped — pointer input, Assistant mode — nothing asks for frames. */
    let raf = 0;
    let kick = () => {};

    const tracker = new HandTracker({
      onStatus: (s, detail) => {
        setStatus(s);
        kick();
        const store = useSystemStore.getState();
        store.setTrackerStatus(s, detail);

        switch (s) {
          case 'requesting-camera':
            store.pushLog('INPUT', 'Requesting optical sensor…');
            break;
          case 'loading-model':
            store.pushLog('INPUT', 'Loading landmark model…');
            break;
          case 'running':
            store.pushLog('INPUT', 'Hand tracking online', 'ok');
            store.setInputMode('gesture');
            break;
          case 'denied':
            store.pushLog('INPUT', 'Camera denied — pointer fallback', 'warn');
            store.setInputMode('pointer');
            break;
          case 'unsupported':
            store.pushLog('INPUT', 'Tracking unsupported — pointer fallback', 'warn');
            store.setInputMode('pointer');
            break;
          case 'error':
            store.pushLog('INPUT', detail ?? 'Tracking error', 'warn');
            store.setInputMode('pointer');
            break;
          case 'idle':
            store.setInputMode('pointer');
            break;
        }
      },
    });

    trackerRef.current = tracker;

    /* ---- Engine snapshot → live state ---- */
    const unsubscribe = tracker.engine.subscribe((event) => {
      gestureRef.current?.(event);
    });

    // Poll the snapshot at camera rate via a light rAF loop. The engine itself
    // is driven by the tracker; here we only mirror it into `live`.
    const mirror = () => {
      raf = 0;
      const snap = tracker.engine.snapshot;
      live.gesture = snap;
      live.primaryHand = snap.primary;

      const hand = snap.primary;
      if (hand && tracker.status === 'running') {
        live.cursor.x = hand.cursor.x;
        live.cursor.y = hand.cursor.y;
        // Map aperture to a 0..1 grip value with a comfortable dead zone.
        live.cursor.pinch = Math.max(0, Math.min(1, (0.78 - hand.pinchAperture) / 0.4));
        live.cursor.active = true;
        live.cursor.source = 'hand';
      } else if (live.cursor.source === 'hand') {
        live.cursor.active = false;
        live.cursor.pinch = 0;
        live.cursor.source = 'none';
      }

      live.frozen = snap.frozen;

      // Phase 4: continuous two-hand channels for the camera and carousel.
      live.gestures.zoom = snap.bimanual.zoom;
      live.gestures.twist = snap.bimanual.twist;
      live.gestures.bimanual = snap.bimanual.engaged;

      // Throttled telemetry to React (~5Hz).
      const now = performance.now();
      if (now - telemetryThrottle.current > 200) {
        telemetryThrottle.current = now;
        const store = useSystemStore.getState();
        if (store.handsVisible !== snap.hands.length || Math.abs(store.inferenceMs - snap.latency) > 1) {
          store.setTrackingTelemetry(snap.hands.length, snap.latency);
        }
      }

      // Keep going while tracking; one last pass after it stops has already
      // released the cursor above, so the loop can end.
      if (tracker.status === 'running') raf = requestAnimationFrame(mirror);
    };
    kick = () => {
      if (!raf) raf = requestAnimationFrame(mirror);
    };
    kick();

    return () => {
      cancelAnimationFrame(raf);
      kick = () => {};
      unsubscribe();
      tracker.dispose();
      trackerRef.current = null;
    };
  }, []);

  const start = useCallback(async () => {
    const ok = await trackerRef.current?.start();
    return !!ok;
  }, []);

  const stop = useCallback(() => {
    trackerRef.current?.stop();
    live.cursor.active = false;
    live.cursor.source = 'none';
    live.frozen = false;
  }, []);

  useEffect(() => {
    if (autoStart) void start();
  }, [autoStart, start]);

  /* ---- Release the camera when the tab is hidden ---- */
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        live.cursor.active = false;
        live.frozen = false;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return { status, start, stop, tracker: trackerRef };
}
