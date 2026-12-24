'use client';

/**
 * The microphone.
 *
 * "When activated… a microphone appears."
 *
 * Asleep it is a dim, dormant ring. On wake it blooms open, and from then on it
 * is the single control that always does the contextually right thing:
 *
 *   asleep    -> wake
 *   listening -> (already yours; click does nothing destructive)
 *   busy      -> interrupt
 *
 * The bars are a real level display driven by NEXUS's own speech envelope while
 * it talks, and a breathing idle pattern while it listens — so the orb is never
 * a static icon.
 */

import { memo, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

import type { AssistantStatus } from '@/core/ai/types';
import { live, observeLive } from '@/stores/liveState';

const BARS = 5;

interface MicOrbProps {
  status: AssistantStatus;
  awake: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export const MicOrb = memo(function MicOrb({ status, awake, disabled, onClick }: MicOrbProps) {
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);

  /* Level animation runs outside React entirely — writing five inline heights
     30 times a second through state would be absurd. */
  useEffect(
    () =>
      observeLive(() => {
        const level = live.assistant.level;
        const t = performance.now() / 1000;
        const speaking = live.assistant.status === 'speaking' || live.assistant.status === 'streaming';
        const listening = live.assistant.status === 'listening';

        for (let i = 0; i < BARS; i++) {
          const el = barsRef.current[i];
          if (!el) continue;

          let h: number;
          if (speaking) {
            // Centre bars respond hardest — reads as a voice, not a VU meter.
            const weight = 1 - Math.abs(i - (BARS - 1) / 2) / BARS;
            h = 16 + level * 190 * weight + Math.sin(t * 9 + i) * 6 * level;
          } else if (listening) {
            h = 22 + Math.sin(t * 2.1 + i * 0.7) * 12;
          } else {
            h = 14;
          }

          const next = `${Math.round(Math.max(12, Math.min(100, h)))}%`;
          // At rest every bar is already 14% — don't rewrite it 30 times a second.
          if (el.style.height !== next) el.style.height = next;
        }
      }, 30),
    [],
  );

  const busy = status === 'thinking' || status === 'streaming' || status === 'speaking';

  const tone = disabled
    ? 'border-chrome-5 bg-void-raised/60'
    : status === 'interrupted'
      ? 'border-alert/60 bg-alert/[0.09]'
      : awake
        ? 'border-holo/55 bg-holo/[0.1]'
        : 'border-chrome-4/50 bg-void-raised/70';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={busy ? 'Interrupt NEXUS' : awake ? 'NEXUS is listening' : 'Wake NEXUS'}
      aria-pressed={awake}
      animate={{
        scale: awake ? 1 : 0.9,
        opacity: disabled ? 0.5 : 1,
      }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      className={`focus-ring relative flex size-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${tone}`}
    >
      {/* Halo — pulses while awake */}
      {awake && (
        <motion.span
          className="absolute inset-0 rounded-full border border-holo/40"
          animate={{ scale: [1, 1.42, 1], opacity: [0.55, 0, 0.55] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
        />
      )}

      {/* Thinking sweep */}
      {status === 'thinking' && (
        <motion.span
          className="absolute inset-[-3px] rounded-full border border-transparent border-t-holo-bright"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
        />
      )}

      {/* Level bars */}
      <span className="flex h-4 items-center gap-[2px]">
        {Array.from({ length: BARS }, (_, i) => (
          <span
            key={i}
            ref={(el) => {
              barsRef.current[i] = el;
            }}
            className={`w-[2px] rounded-[1px] transition-colors duration-300 ${
              disabled
                ? 'bg-chrome-5'
                : status === 'interrupted'
                  ? 'bg-alert'
                  : awake
                    ? 'bg-holo-bright'
                    : 'bg-chrome-3'
            }`}
            style={{ height: '14%' }}
          />
        ))}
      </span>
    </motion.button>
  );
});
