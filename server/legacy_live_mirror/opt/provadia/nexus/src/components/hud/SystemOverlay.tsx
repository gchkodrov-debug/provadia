'use client';

/**
 * Full-bleed atmospheric overlay.
 *
 * Three passes that sit above the canvas and below the panels:
 *
 *  1. VIGNETTE   a soft edge darkening in DOM rather than post — it survives
 *                the low-quality tier where postprocessing is disabled.
 *  2. SCANLINE   one slow travelling line. Exactly one: a full CRT raster is a
 *                cliché and destroys legibility.
 *  3. FREEZE     a cyan edge bloom and corner brackets that appear when the
 *                world is held by a palm. This is the single most important
 *                piece of feedback in the interface — freezing is a modal
 *                state, and modal states must be impossible to miss.
 */

import { memo, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { observeLive } from '@/stores/liveState';

export const SystemOverlay = memo(function SystemOverlay() {
  const [frozen, setFrozen] = useState(false);
  const [pulse, setPulse] = useState(0);

  useEffect(
    () =>
      observeLive((l) => {
        setFrozen(l.frozen);
        setPulse(l.pulse.strength);
      }, 20),
    [],
  );

  return (
    <>
      {/* 1 — Vignette + corner falloff */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 68% at 50% 50%, transparent 42%, rgba(3,5,10,0.55) 82%, rgba(3,5,10,0.9) 100%)',
        }}
      />

      {/* Top and bottom letterbox gradients — anchors the HUD without borders */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-void-abyss/75 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void-abyss/75 to-transparent" />

      {/* 2 — Single travelling scanline */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.5]">
        <div
          className="animate-scan h-px w-full"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(90,169,255,0.28) 30%, rgba(168,212,255,0.45) 50%, rgba(90,169,255,0.28) 70%, transparent)',
            boxShadow: '0 0 22px rgba(90,169,255,0.35)',
          }}
        />
      </div>

      {/* Gesture confirmation flash — a whole-screen breath, very brief */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{ opacity: pulse * 0.05 }}
        transition={{ duration: 0.12 }}
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 55%, rgba(120,190,255,0.9), transparent 70%)',
        }}
      />

      {/* 3 — Freeze state */}
      <AnimatePresence>
        {frozen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0"
          >
            {/* Edge bloom */}
            <div
              className="absolute inset-0"
              style={{
                boxShadow:
                  'inset 0 0 130px rgba(79,214,232,0.16), inset 0 0 44px rgba(79,214,232,0.1)',
              }}
            />

            {/* Corner brackets */}
            {(
              [
                ['top-6 left-6', 'border-t border-l'],
                ['top-6 right-6', 'border-t border-r'],
                ['bottom-6 left-6', 'border-b border-l'],
                ['bottom-6 right-6', 'border-b border-r'],
              ] as const
            ).map(([pos, border]) => (
              <motion.span
                key={pos}
                initial={{ scale: 1.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                className={`absolute size-8 border-flux/50 ${pos} ${border}`}
              />
            ))}

            {/* Status word */}
            <motion.div
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              className="absolute left-1/2 top-6 -translate-x-1/2"
            >
              <span className="value-mono animate-breathe text-micro tracking-[0.38em] text-flux">
                MOTION HELD
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});
