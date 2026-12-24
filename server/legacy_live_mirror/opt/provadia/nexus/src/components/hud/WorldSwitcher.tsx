'use client';

/**
 * World switcher.
 *
 * Six rooms, one row of marks. Deliberately not a dropdown: the environment is
 * the most physical thing in the interface and choosing one should feel like
 * throwing a switch, not picking from a list.
 *
 * Each mark carries a miniature of its world's signature — the ground style
 * rendered as a two-tone glyph — so the row reads as six places rather than six
 * words. The label only appears on hover, keeping the resting state quiet.
 */

import { memo, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { ENVIRONMENT_LIST, type EnvironmentId } from '@/config/environments';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { useEnvironmentStore } from '@/stores/useEnvironmentStore';
import { Label } from './primitives';
import { panelEntrance } from '@/config/motion';

/** Miniature signature per world — drawn, not iconographic. */
const Glyph = memo(function Glyph({ id, active }: { id: EnvironmentId; active: boolean }) {
  const stroke = active ? '#fdf6ef' : '#5b687d';
  const accent = active ? '#5aa9ff' : '#39434f';

  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      {id === 'studio' && (
        <>
          <circle cx="9" cy="9" r="6.5" stroke={accent} strokeWidth="0.8" opacity="0.5" />
          <circle cx="9" cy="9" r="2" fill={stroke} />
        </>
      )}
      {id === 'lab' && (
        <>
          <path d="M2 12h14M2 8h14M6 4v10M12 4v10" stroke={accent} strokeWidth="0.8" />
          <circle cx="9" cy="9" r="1.6" fill={stroke} />
        </>
      )}
      {id === 'observatory' && (
        <>
          <circle cx="9" cy="9" r="7" stroke={accent} strokeWidth="0.8" />
          <circle cx="9" cy="9" r="4" stroke={accent} strokeWidth="0.8" opacity="0.6" />
          <path d="M9 2v14M2 9h14" stroke={stroke} strokeWidth="0.6" opacity="0.5" />
        </>
      )}
      {id === 'command' && (
        <>
          <rect x="2" y="3" width="6" height="5" stroke={accent} strokeWidth="0.8" />
          <rect x="10" y="3" width="6" height="5" stroke={accent} strokeWidth="0.8" />
          <rect x="2" y="10" width="6" height="5" stroke={accent} strokeWidth="0.8" />
          <rect x="10" y="10" width="6" height="5" stroke={stroke} strokeWidth="0.9" />
        </>
      )}
      {id === 'ocean' && (
        <>
          <path d="M1 7q2-2 4 0t4 0 4 0 4 0" stroke={accent} strokeWidth="0.9" />
          <path d="M1 11q2-2 4 0t4 0 4 0 4 0" stroke={stroke} strokeWidth="0.9" />
          <path d="M1 14.5q2-2 4 0t4 0 4 0 4 0" stroke={accent} strokeWidth="0.7" opacity="0.6" />
        </>
      )}
      {id === 'fog' && (
        <>
          <path d="M2 6h14M4 9.5h10M3 13h12" stroke={accent} strokeWidth="1.4" opacity="0.55" />
          <circle cx="9" cy="9.5" r="1.4" fill={stroke} opacity="0.8" />
        </>
      )}
    </svg>
  );
});

export const WorldSwitcher = memo(function WorldSwitcher() {
  const to = useEnvironmentStore((s) => s.to);
  const morphing = useEnvironmentStore((s) => s.morphing);
  const setWorld = useEnvironmentStore((s) => s.setWorld);
  const [hovered, setHovered] = useState<EnvironmentId | null>(null);

  /* Keyboard: 1–6 select a world directly. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const index = Number(e.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < ENVIRONMENT_LIST.length) {
        setWorld(ENVIRONMENT_LIST[index].id, 'user');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setWorld]);

  const shown = hovered ?? to;
  const preset = ENVIRONMENT_LIST.find((e) => e.id === shown);

  return (
    <motion.div
      {...panelEntrance('world', 'right')}
      className="hud-panel pointer-events-auto rounded-[3px] px-3 py-2.5"
    >
      <div className="mb-2 flex items-center gap-2">
        <Label>WORLD</Label>
        {morphing && (
          <span className="value-mono animate-breathe text-nano tracking-[0.16em] text-holo">
            MORPHING
          </span>
        )}
      </div>

      <div className="flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
        {ENVIRONMENT_LIST.map((env, i) => {
          const active = env.id === to;
          return (
            <button
              key={env.id}
              type="button"
              onClick={() => {
                if (env.id === to) return;
                getAudioEngine().play('select');
                setWorld(env.id, 'user');
              }}
              onMouseEnter={() => setHovered(env.id)}
              aria-label={`Switch to ${env.label}`}
              aria-pressed={active}
              title={`${env.label} — ${i + 1}`}
              className={`focus-ring relative flex size-8 items-center justify-center rounded-[2px] border transition-colors ${
                active
                  ? 'border-holo/55 bg-holo/[0.1]'
                  : 'border-chrome-5 hover:border-holo/30 hover:bg-holo/[0.04]'
              }`}
            >
              <Glyph id={env.id} active={active} />
              {active && (
                <motion.span
                  layoutId="world-active"
                  className="absolute -bottom-[3px] h-[2px] w-4 rounded-full bg-holo"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Label reveals on hover so the resting row stays quiet. */}
      <div className="mt-2 h-[11px] overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={shown}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 34 }}
            className="value-mono block text-nano tracking-[0.18em] text-chrome-2"
          >
            {preset?.label}
          </motion.span>
        </AnimatePresence>
      </div>
    </motion.div>
  );
});
