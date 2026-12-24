'use client';

/**
 * NEXUS — Embodiment Overlay
 *
 * The only DOM the transformation puts on screen: a two-line holographic
 * status at the top centre, and a single deep pulse of light when the command
 * lands. No giant text, no progress bar. The scene is the announcement; this
 * is the caption.
 */

import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { PHASE_LABELS } from '@/core/embodiment/types';
import { ease } from '@/config/motion';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';

export const EmbodimentOverlay = memo(function EmbodimentOverlay() {
  const phase = useEmbodimentStore((s) => s.phase);
  const active = phase !== 'NEXUS_NORMAL';
  const detected = phase === 'NEXUS_COMMAND_DETECTED';
  const embodied = phase === 'NEXUS_HUMANOID_ACTIVE';

  return (
    <>
      {/* The deep spatial pulse — one slow breath of violet-blue from the centre. */}
      <AnimatePresence>
        {detected && (
          <motion.div
            key="pulse"
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.22, 0.06] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: ease.settle }}
            style={{
              background:
                'radial-gradient(ellipse 55% 45% at 50% 52%, rgba(120,150,255,0.9), rgba(42,31,107,0.5) 45%, transparent 72%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* A faint edge glow that stays for as long as the interface is not the ring. */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="edge"
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: embodied ? 0.55 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: ease.settle }}
            style={{
              boxShadow: 'inset 0 0 160px rgba(90,120,220,0.14), inset 0 0 50px rgba(120,160,255,0.06)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Status */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="status"
            initial={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
            transition={{ duration: 0.7, ease: ease.enter }}
            className="pointer-events-none absolute left-1/2 top-7 flex -translate-x-1/2 flex-col items-center gap-1.5"
          >
            <span className="value-mono text-nano tracking-[0.42em] text-chrome-3">NEXUS</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={phase}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.45, ease: ease.precise }}
                className={`value-mono text-micro tracking-[0.36em] ${
                  embodied ? 'text-holo-core' : 'animate-breathe text-holo-bright'
                }`}
              >
                {PHASE_LABELS[phase]}
              </motion.span>
            </AnimatePresence>
            <span className="mt-1 h-px w-10 bg-holo/40" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});
