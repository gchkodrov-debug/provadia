'use client';

/**
 * NEXUS — Pointer Fallback
 *
 * "Mouse should only exist as fallback."
 *
 * The pointer writes into exactly the same `live.cursor` channel as the hand,
 * so downstream there is one cursor, one hover raycast, one drag path. The
 * mouse is a degraded hand, not a parallel input system.
 *
 * Mapping:
 *   move            → cursor position
 *   click           → pinch tap: select the card under the cursor
 *   press + hold    → pinch held: open it
 *   wheel / A,D     → carousel rotation
 *   space           → freeze (palm equivalent)
 */

import { useEffect, useRef } from 'react';

import { live } from '@/stores/liveState';
import { useSystemStore } from '@/stores/useSystemStore';
import type { GestureEvent } from '@/core/gesture/types';

interface UsePointerFallbackOptions {
  enabled: boolean;
  onGesture?: (event: GestureEvent) => void;
}

const WHEEL_THRESHOLD = 42;

export function usePointerFallback({ enabled, onGesture }: UsePointerFallbackOptions) {
  const gestureRef = useRef(onGesture);
  gestureRef.current = onGesture;

  const wheelAccum = useRef(0);
  const wheelCooldown = useRef(0);
  const pressed = useRef(false);
  const pressedAt = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const emit = (event: Omit<GestureEvent, 'timestamp'>) =>
      gestureRef.current?.({ ...event, timestamp: performance.now() / 1000 });

    /* A modal overlay (the setup screen) is not the scene: a click on a
       button there must not also select the card behind it, nor a scroll turn
       the ring. Overlays opt out with `data-no-scene-input`. */
    const overlay = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest('[data-no-scene-input]');

    const onPointerMove = (e: PointerEvent) => {
      // Never steal the cursor channel while the hand owns it.
      if (live.cursor.source === 'hand') return;

      live.cursor.x = (e.clientX / window.innerWidth) * 2 - 1;
      live.cursor.y = -((e.clientY / window.innerHeight) * 2 - 1);
      live.cursor.active = true;
      live.cursor.source = 'pointer';
    };

    const onPointerDown = (e: PointerEvent) => {
      if (live.cursor.source === 'hand') return;
      if (e.button !== 0) return;
      if (overlay(e.target)) return;
      pressed.current = true;
      pressedAt.current = performance.now() / 1000;
      live.cursor.pinch = 1;
      emit({ type: 'pinch:start', hand: 'Right', confidence: 1 });
    };

    const onPointerUp = () => {
      if (!pressed.current) return;
      pressed.current = false;
      live.cursor.pinch = 0;
      // `magnitude` carries hold duration — the bindings use it to tell a tap
      // (select) from a hold (open). The hand pinch recogniser reports the
      // same field, so both inputs behave alike.
      emit({
        type: 'pinch:end',
        hand: 'Right',
        confidence: 1,
        magnitude: performance.now() / 1000 - pressedAt.current,
      });
    };

    const onPointerLeave = () => {
      if (live.cursor.source !== 'pointer') return;
      live.cursor.active = false;
      live.cursor.source = 'none';
      onPointerUp();
    };

    const onWheel = (e: WheelEvent) => {
      if (overlay(e.target)) return;
      const now = performance.now();
      if (now < wheelCooldown.current) return;

      wheelAccum.current += e.deltaY + e.deltaX;

      if (Math.abs(wheelAccum.current) >= WHEEL_THRESHOLD) {
        const direction = wheelAccum.current > 0 ? 'swipe:left' : 'swipe:right';
        emit({ type: direction, hand: 'Right', confidence: 1, magnitude: 1 });
        wheelAccum.current = 0;
        wheelCooldown.current = now + 180;
      }
    };

    /**
     * Single-letter shortcuts are a Phase 1 affordance for a scene with no text
     * input. Phase 2 added one (the assistant console), and without this guard
     * every keystroke doubles as a command: typing "Open stocks" fires
     * collapse, expand, rotate, circle-wake, and — because Space is bound to
     * freeze with preventDefault — silently eats every space in the sentence.
     *
     * That produced "Openstocks" reaching the model. Cheap bug, expensive
     * symptom.
     */
    const isTypingTarget = (target: EventTarget | null): boolean => {
      const el = target as HTMLElement | null;
      if (!el) return false;
      return (
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT' ||
        el.isContentEditable
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (overlay(e.target) || document.querySelector('[data-no-scene-input]')) return;
      if (e.repeat) return;
      if (isTypingTarget(e.target)) return;
      switch (e.key.toLowerCase()) {
        case 'arrowleft':
        case 'a':
          emit({ type: 'swipe:right', hand: 'Right', confidence: 1 });
          break;
        case 'arrowright':
        case 'd':
          emit({ type: 'swipe:left', hand: 'Right', confidence: 1 });
          break;
        case 'arrowup':
        case 'w':
          emit({ type: 'pull', hand: 'Right', confidence: 1, magnitude: 1 });
          break;
        case 'arrowdown':
        case 's':
          emit({ type: 'push', hand: 'Right', confidence: 1, magnitude: 1 });
          break;
        case ' ':
          e.preventDefault();
          live.frozen = !live.frozen;
          emit({
            type: live.frozen ? 'palm:hold' : 'palm:release',
            hand: 'Right',
            confidence: 1,
          });
          break;
        case 'c':
          emit({ type: 'circle', hand: 'Right', confidence: 1, magnitude: 1 });
          break;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    useSystemStore.getState().pushLog('INPUT', 'Pointer fallback armed');

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled]);
}
