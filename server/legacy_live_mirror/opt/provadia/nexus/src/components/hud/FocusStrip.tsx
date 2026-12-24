'use client';

/**
 * BOTTOM CENTRE — Focus indicator + gesture legend
 *
 * Two jobs, one strip:
 *
 *  1. Tell the user which module is in front, and where it sits in the ring.
 *     The slot ticks are a spatial minimap — you always know how far you have
 *     rotated and how far is left.
 *
 *  2. Teach the gesture language. A spatial interface with no discoverable
 *     affordances is a puzzle, not a product. The legend collapses once the
 *     user has actually performed the gestures, so it never becomes furniture.
 */

import { memo, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { MODULES } from '@/config/modules';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { useSystemStore } from '@/stores/useSystemStore';

const LEGEND_GESTURE = [
  { g: 'SWIPE', a: 'ROTATE' },
  { g: 'PINCH', a: 'SELECT' },
  { g: 'HOLD', a: 'OPEN' },
  { g: 'PULL', a: 'EXPAND' },
  { g: 'PUSH', a: 'COLLAPSE' },
  { g: 'PALM', a: 'FREEZE' },
];

const LEGEND_POINTER = [
  { g: 'A / D', a: 'ROTATE' },
  { g: 'CLICK', a: 'SELECT' },
  { g: 'HOLD', a: 'OPEN' },
  { g: 'W', a: 'EXPAND' },
  { g: 'S', a: 'COLLAPSE' },
  { g: 'SPACE', a: 'FREEZE' },
  { g: 'C', a: 'CIRCLE' },
];

export const FocusStrip = memo(function FocusStrip() {
  const focusIndex = useInteractionStore((s) => s.focusIndex);
  const expandedId = useInteractionStore((s) => s.expandedId);
  const frozen = useInteractionStore((s) => s.frozen);
  const inputMode = useSystemStore((s) => s.inputMode);

  const module = MODULES[focusIndex] ?? MODULES[0];
  const legend = inputMode === 'gesture' ? LEGEND_GESTURE : LEGEND_POINTER;

  // Fade the legend out once the user is clearly fluent.
  const [interactions, setInteractions] = useState(0);
  useEffect(
    () =>
      useInteractionStore.subscribe(
        (s) => `${s.targetSlot}|${s.expandedId}|${s.draggingId}`,
        () => setInteractions((n) => n + 1),
      ),
    [],
  );
  const showLegend = interactions < 8;

  return (
    <div className="pointer-events-none flex flex-col items-center gap-2.5">
      {/* ---- Slot ticks ---- */}
      <div className="flex items-center gap-[5px]">
        {MODULES.map((m, i) => {
          const active = i === focusIndex;
          return (
            <motion.span
              key={m.id}
              className="block rounded-full"
              animate={{
                width: active ? 20 : 5,
                height: 2,
                backgroundColor: active ? '#bfdcff' : '#39434f',
                opacity: active ? 1 : 0.75,
              }}
              transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }}
            />
          );
        })}
      </div>

      {/* ---- Focused module ---- */}
      <div className="flex h-[22px] items-center gap-3 overflow-hidden">
        <span className="value-mono text-nano tracking-[0.2em] text-chrome-4 tabular-nums">
          {module.index}
        </span>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={module.id}
            initial={{ y: 16, opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -16, opacity: 0, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 460, damping: 36, mass: 0.7 }}
            className="text-[15px] font-medium tracking-[0.06em] text-chrome-white"
          >
            {module.label}
          </motion.span>
        </AnimatePresence>

        <span className="value-mono text-nano tracking-[0.16em] text-chrome-3">
          {frozen ? (
            <span className="text-alert">HELD</span>
          ) : expandedId === module.id ? (
            <span className="text-holo-bright">EXPANDED</span>
          ) : (
            module.status
          )}
        </span>
      </div>

      {/* ---- Legend ---- */}
      <AnimatePresence>
        {showLegend && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1"
          >
            {legend.map(({ g, a }, i) => (
              <span key={g} className="flex items-center gap-1.5">
                {i > 0 && <span className="mr-2 h-2 w-px bg-chrome-5" />}
                <span className="value-mono text-nano tracking-[0.14em] text-holo/70">{g}</span>
                <span className="value-mono text-nano tracking-[0.14em] text-chrome-4">{a}</span>
              </span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
