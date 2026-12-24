'use client';

/**
 * NEXUS — Gesture Bindings
 *
 * The single place where "a gesture happened" becomes "the system did
 * something". Both the hand tracker and the pointer fallback funnel through
 * here, so intent handling is identical regardless of input device.
 *
 * Each binding is responsible for three things in lockstep — state, sound and
 * log — because in an OS every action must be *acknowledged*. A gesture that
 * changes state silently feels broken even when it worked.
 */

import { useCallback, useRef } from 'react';

import { MODULES, type ModuleId } from '@/config/modules';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { GESTURE_LABELS } from '@/core/gesture/GestureEngine';
import type { GestureEvent } from '@/core/gesture/types';
import { cancelCinematic } from '@/core/scene/cinematic';
import { live } from '@/stores/liveState';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { useSystemStore } from '@/stores/useSystemStore';

/** Minimum seconds between two rotations, regardless of source. */
const ROTATE_COOLDOWN = 0.16;

/** A pinch released sooner than this is a tap; held longer, it opens the card. */
const HOLD_TO_OPEN = 0.4;

/** Gestures that represent the user taking the wheel back. */
const MANUAL_OVERRIDE = new Set<GestureEvent['type']>([
  'swipe:left',
  'swipe:right',
  'pinch:start',
  'pull',
  'push',
  'twohand:group',
  'twohand:split',
]);

/** Gestures that still mean something when the interface is a body. */
const EMBODIED_PASSTHROUGH = new Set<GestureEvent['type']>(['circle', 'hand:found', 'hand:lost']);

interface GestureBindingOptions {
  /** Phase 3 hook: the circle gesture now wakes the assistant. */
  onCircle?: () => void;
  /** Phase 4: two-hand spread/pinch cycles the world. */
  onWorldStep?: (direction: 1 | -1) => void;
}

export function useGestureBindings({ onCircle, onWorldStep }: GestureBindingOptions = {}) {
  const lastRotate = useRef(0);
  /** The card a pinch was made over. Fixed at the pinch; resolved at release. */
  const pinchTarget = useRef<ModuleId | null>(null);
  const audio = getAudioEngine();
  const circleRef = useRef(onCircle);
  circleRef.current = onCircle;
  const worldRef = useRef(onWorldStep);
  worldRef.current = onWorldStep;

  return useCallback(
    (event: GestureEvent) => {
      const interaction = useInteractionStore.getState();
      const system = useSystemStore.getState();
      const now = event.timestamp;

      /* Any deliberate input outranks an in-flight presentation. The camera
         push and the ring rotation would otherwise fight the user's own swipe,
         which feels like the machine arguing. `cancelCinematic` still commits
         the pending open, so the assistant's request is honoured — it just
         stops animating over the top of you. */
      if (live.cinematic.active > 0.001 && MANUAL_OVERRIDE.has(event.type)) {
        cancelCinematic();
      }

      /* Embodied: there is no ring to gesture at. The cards have become the
         figure, so a swipe or a pinch has nothing to act on and would only
         mutate state under a scene that is not showing it. The assistant wake
         still passes — the human is there to be spoken to — and the tracking
         lifecycle still sounds, so the hand is never silently ignored. */
      if (live.embodiment.active && !EMBODIED_PASSTHROUGH.has(event.type)) {
        return;
      }

      /* Frozen: the world ignores everything except the release. */
      if (live.frozen && event.type !== 'palm:release' && event.type !== 'palm:hold') {
        return;
      }

      switch (event.type) {
        /* ---------------- Carousel rotation ---------------- */
        case 'swipe:left':
        case 'swipe:right': {
          if (now - lastRotate.current < ROTATE_COOLDOWN) return;
          lastRotate.current = now;

          interaction.rotate(event.type === 'swipe:left' ? 1 : -1);
          audio.play('rotate');
          live.pulse.strength = 0.5;

          system.pushLog(
            'GESTURE',
            `${GESTURE_LABELS[event.type]} · ${(event.confidence * 100).toFixed(0)}%`,
            'gesture',
          );
          break;
        }

        /* ---------------- Pinch ----------------
           A pinch is a decision about a card, not a handle on it. The target is
           fixed the moment the fingers meet — the card under the cursor, else
           the front card — and the card does not move. What the pinch means is
           decided at release, by how long it was held.

           Cards used to be grabbed and carried by the hand. It looked alive and
           was the single largest source of the ring moving when nobody meant
           it to: a relaxed hand pinches for a frame, the card under it leapt
           to the fingertips, and the release sent it gliding home — "falling",
           from where the user sat. Nothing about the interface needed a card
           to be carried; a card belongs in its slot or in front of you. */
        case 'pinch:start': {
          const targetId = interaction.hoveredId ?? MODULES[interaction.focusIndex]?.id ?? null;
          pinchTarget.current = targetId;
          if (!targetId) return;

          audio.play('hover');
          system.pushLog('GESTURE', `PINCH · ${targetId.toUpperCase()}`, 'gesture');
          break;
        }

        /* ---------------- Release: tap selects, hold opens ---------------- */
        case 'pinch:end': {
          const targetId = pinchTarget.current;
          pinchTarget.current = null;
          if (!targetId) return;

          const held = event.magnitude ?? 0;

          if (held >= HOLD_TO_OPEN) {
            if (interaction.expandedId === targetId) return;
            // Bring it to the front, then present it — the one move a pinch
            // is allowed to cause, and it is the one that was asked for.
            const index = MODULES.findIndex((m) => m.id === targetId);
            if (index >= 0) interaction.snapTo(index);
            interaction.expand(targetId);
            audio.play('expand');
            live.pulse.strength = 0.7;
            system.pushLog('GESTURE', `OPEN · ${targetId.toUpperCase()} (held)`, 'gesture');
          } else {
            // A tap toggles the selection: tap a selected card to clear it.
            const next = interaction.selectedId === targetId ? null : targetId;
            interaction.select(next);
            audio.play(next ? 'select' : 'collapse');
            live.pulse.strength = 0.25;
            system.pushLog(
              'GESTURE',
              next ? `SELECT · ${targetId.toUpperCase()}` : `DESELECT · ${targetId.toUpperCase()}`,
              'gesture',
            );
          }
          break;
        }

        /* ---------------- Expand ----------------
           Target what the user is looking at: whatever the cursor is over,
           otherwise whatever is at the front of the ring.

           `selectedId` is deliberately NOT consulted. It survives rotation, so
           preferring it meant that after opening a card, rotating away, and
           pulling again, the *previous* card re-opened instead of the one now
           in front. */
        case 'pull': {
          const targetId = interaction.hoveredId ?? MODULES[interaction.focusIndex]?.id;
          if (!targetId) return;

          if (interaction.expandedId === targetId) return;

          // Bring the card to the front of the ring before presenting it.
          const index = MODULES.findIndex((m) => m.id === targetId);
          if (index >= 0) interaction.snapTo(index);

          interaction.expand(targetId);
          audio.play('expand');
          live.pulse.strength = 0.7;

          system.pushLog('GESTURE', `EXPAND · ${targetId.toUpperCase()}`, 'gesture');
          break;
        }

        /* ---------------- Collapse ---------------- */
        case 'push': {
          if (!interaction.expandedId) {
            // Nothing open — a push simply deselects.
            if (interaction.selectedId) {
              interaction.select(null);
              audio.play('collapse');
            }
            return;
          }
          const id = interaction.expandedId;
          interaction.collapse();
          audio.play('collapse');
          live.pulse.strength = 0.45;
          system.pushLog('GESTURE', `COLLAPSE · ${id.toUpperCase()}`, 'gesture');
          break;
        }

        /* ---------------- Freeze ---------------- */
        case 'palm:hold': {
          live.frozen = true;
          interaction.setFrozen(true);
          audio.play('freeze');
          system.pushLog('SYSTEM', 'MOTION HOLD — palm detected', 'warn');
          break;
        }

        case 'palm:release': {
          live.frozen = false;
          interaction.setFrozen(false);
          audio.play('resume');
          system.pushLog('SYSTEM', 'MOTION RESUMED', 'ok');
          break;
        }

        /* ---------------- Circle → wake the assistant ----------------
           Reserved in Phase 1, wired in Phase 2. The gesture is deliberately
           hard to trigger by accident, which is exactly what you want from the
           control that opens a microphone. */
        case 'circle': {
          audio.play('reserved');
          live.pulse.strength = 1;
          system.pushLog('COGNITION', 'CIRCLE — assistant wake', 'gesture');
          circleRef.current?.();
          break;
        }

        /* ---------------- Two-hand (Phase 4) ----------------
           Spreading both pinched hands pushes the ring outward and steps to
           the next world; drawing them together groups the ring and steps
           back. The continuous zoom is handled per-frame by the camera — these
           are only the discrete crossings. */
        case 'twohand:split': {
          live.gestures.spread = Math.min(1.9, live.gestures.spread * 1.35);
          audio.play('expand');
          live.pulse.strength = 0.9;
          worldRef.current?.(1);
          system.pushLog('GESTURE', 'SPLIT · ring expanded', 'gesture');
          break;
        }

        case 'twohand:group': {
          live.gestures.spread = Math.max(0.62, live.gestures.spread * 0.72);
          audio.play('collapse');
          live.pulse.strength = 0.9;
          worldRef.current?.(-1);
          system.pushLog('GESTURE', 'GROUP · ring collapsed', 'gesture');
          break;
        }

        case 'zoom:start': {
          audio.play('grab');
          system.pushLog('GESTURE', 'TWO-HAND ENGAGED', 'gesture');
          break;
        }

        case 'zoom:end':
          break;

        /* ---------------- Tracking lifecycle ---------------- */
        case 'hand:found': {
          audio.play('acquire');
          system.pushLog('TRACK', `${event.hand.toUpperCase()} HAND ACQUIRED`, 'ok');
          break;
        }

        case 'hand:lost': {
          audio.play('lost');
          // A pinch that never released has nothing to resolve.
          pinchTarget.current = null;
          if (live.frozen) {
            live.frozen = false;
            interaction.setFrozen(false);
          }
          system.pushLog('TRACK', `${event.hand.toUpperCase()} HAND LOST`, 'warn');
          break;
        }
      }
    },
    [audio],
  );
}
