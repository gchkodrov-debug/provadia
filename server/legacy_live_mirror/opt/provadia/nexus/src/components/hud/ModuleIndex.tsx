'use client';

/**
 * Module Index — the OS's directory.
 *
 * A spatial ring is beautiful but not enumerable: you cannot see all ten
 * modules at once, and you cannot jump to one directly. Every real OS pairs its
 * spatial surface with an index (Spotlight, Launchpad, the app drawer). This is
 * that.
 *
 * Opened with TAB. Scrolled with Lenis so its inertia matches the carousel's.
 * Selecting an entry rotates the ring to that slot and expands it.
 */

import { memo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSnapshot } from 'valtio';

import { MODULES } from '@/config/modules';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { preferences, toggleModuleIndex } from '@/stores/preferences';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { Divider, Label, StatusDot, type Tone } from './primitives';

const statusTone: Record<string, Tone> = {
  ONLINE: 'active',
  STANDBY: 'default',
  LOCKED: 'muted',
};

export const ModuleIndex = memo(function ModuleIndex() {
  const { hud } = useSnapshot(preferences);
  const focusIndex = useInteractionStore((s) => s.focusIndex);
  const scrollRef = useRef<HTMLDivElement>(null);

  useSmoothScroll(scrollRef, { enabled: hud.indexOpen });

  const jumpTo = (index: number) => {
    const store = useInteractionStore.getState();
    store.snapTo(index);
    store.select(MODULES[index].id);
    getAudioEngine().play('select');
    toggleModuleIndex();
  };

  return (
    <AnimatePresence>
      {hud.indexOpen && (
        <>
          {/* Scrim — dims the environment so the index reads as a modal layer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={toggleModuleIndex}
            className="pointer-events-auto fixed inset-0 z-30 bg-void-abyss/55 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 32, mass: 0.9 }}
            className="hud-panel pointer-events-auto fixed right-0 top-0 z-40 flex h-full w-[380px] max-w-[92vw] flex-col rounded-none border-y-0 border-r-0"
          >
            {/* Header */}
            <div className="shrink-0 px-5 pb-3 pt-6">
              <div className="flex items-center gap-2">
                <StatusDot tone="active" pulse />
                <Label>MODULE INDEX</Label>
                <span className="ml-auto value-mono text-nano text-chrome-4 tabular-nums">
                  {MODULES.length} REGISTERED
                </span>
              </div>
              <Divider className="mt-3" />
            </div>

            {/* Scrollable list — Lenis-driven */}
            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
              <div className="pb-8">
                {MODULES.map((m, i) => {
                  const active = i === focusIndex;
                  return (
                    <motion.button
                      key={m.id}
                      type="button"
                      onClick={() => jumpTo(i)}
                      initial={{ opacity: 0, x: 22 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 + i * 0.035, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className={`focus-ring group relative block w-full border-b border-chrome-5/60 py-4 text-left transition-colors ${
                        active ? 'bg-holo/[0.05]' : 'hover:bg-holo/[0.03]'
                      }`}
                    >
                      {/* Active rail */}
                      <span
                        className="absolute left-0 top-0 h-full w-px transition-all duration-300"
                        style={{
                          background: active ? m.accent : 'transparent',
                          boxShadow: active ? `0 0 12px ${m.accent}` : undefined,
                        }}
                      />

                      <div className="flex items-baseline gap-3 pl-3">
                        <span className="value-mono text-nano tracking-[0.16em] text-chrome-4">
                          {m.index}
                        </span>
                        <span
                          className="text-tiny font-medium tracking-[0.06em] transition-colors"
                          style={{ color: active ? '#f4f8ff' : '#c3cede' }}
                        >
                          {m.label}
                        </span>
                        <span
                          className={`ml-auto value-mono text-nano tracking-[0.14em] ${
                            statusTone[m.status] === 'active'
                              ? 'text-holo-bright'
                              : statusTone[m.status] === 'muted'
                                ? 'text-chrome-4'
                                : 'text-chrome-2'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>

                      <p className="mt-1.5 pl-3 pr-2 text-nano leading-relaxed text-chrome-3">
                        {m.descriptor}
                      </p>

                      <div className="mt-2 flex items-center gap-3 pl-3">
                        {m.stats.map((s) => (
                          <span key={s.label} className="flex items-baseline gap-1">
                            <span className="value-mono text-nano text-chrome-4">{s.label}</span>
                            <span
                              className={`value-mono text-nano ${s.warn ? 'text-alert' : 'text-chrome-2'}`}
                            >
                              {s.value}
                            </span>
                          </span>
                        ))}
                        <span className="ml-auto value-mono text-nano text-chrome-5">
                          PHASE {m.phase}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-chrome-5/60 px-5 py-3">
              <div className="flex items-center justify-between">
                <span className="value-mono text-nano tracking-[0.16em] text-chrome-4">
                  TAB · CLOSE
                </span>
                <span className="value-mono text-nano tracking-[0.16em] text-chrome-4">
                  NEXUS v1.0
                </span>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
});
