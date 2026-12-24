'use client';

/**
 * NEXUS — Scripted Showcase
 *
 * The stage a scripted moment — or a raised knowledge topic — sets while its
 * line is spoken.
 *
 * Four elements, each optional and each on the moment's own clock:
 *
 *   LOGO     — a wordmark, large, at the top centre of the screen.
 *   NAMES    — appear one by one beneath it, dim or lit.
 *   RESOLVE  — the names accelerate into the centre and a single line
 *              sharpens out of the blur where they met.
 *   PANELS   — images presented beside the scene, one beat apart, each
 *              turned slightly toward the centre and scanned as it lands.
 *
 * It is DOM for the same reason the information panels are: the one thing a
 * name or a chart on screen must be is readable, and the compositor's bloom
 * and grade are not that. Everything here is `pointer-events-none`; it is
 * something to look at, not something to use.
 */

import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { ease } from '@/config/motion';
import type { ShowcasePanel, ShowcaseSpec } from '@/core/ai/scripted';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { useShowcaseStore } from '@/stores/useShowcaseStore';

/** Gap between names when the script does not say. */
const NAMES_EVERY_MS = 520;
/** When the logo appears when the script does not say. */
const LOGO_AT_MS = 200;
/** How long a stage stays when the script does not say. */
const HOLD_MS = 45_000;

const GLOW = '0 0 16px rgba(191,220,255,0.85), 0 0 42px rgba(90,169,255,0.5)';
const GLASS = 'linear-gradient(165deg, rgba(14, 20, 46, 0.9), rgba(6, 9, 22, 0.88))';
const GLASS_SHADOW =
  '0 0 0 1px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.09), 0 44px 90px -34px rgba(0,0,0,0.9), 0 0 60px -20px rgba(90,169,255,0.4)';

export const ScriptedShowcase = memo(function ScriptedShowcase() {
  const spec = useShowcaseStore((s) => s.spec);
  const key = useShowcaseStore((s) => s.key);

  /* `wait` so a replaced stage finishes leaving before the next begins its
     clock — two sets of names crossing over each other reads as a glitch. */
  return <AnimatePresence mode="wait">{spec && <Stage key={key} spec={spec} />}</AnimatePresence>;
});

/* ------------------------------------------------------------------ */

function Stage({ spec }: { spec: ShowcaseSpec }) {
  const names = spec.names ?? [];
  const namesAt = spec.namesAt ?? 0;
  const every = spec.namesEvery ?? NAMES_EVERY_MS;
  const lastNameAt = namesAt + Math.max(0, names.length - 1) * every;
  const resolveAt = spec.resolve ? (spec.resolveAt ?? lastNameAt + 800) : null;
  const panelsAt = spec.panels?.length ? (spec.panelsAt ?? (resolveAt ?? lastNameAt) + 900) : null;
  const logoAt = spec.logo ? (spec.logoAt ?? LOGO_AT_MS) : null;
  const hold = spec.hold ?? HOLD_MS;

  const [shown, setShown] = useState(0);
  const [converged, setConverged] = useState(false);
  const [offsets, setOffsets] = useState<number[]>([]);
  const [panels, setPanels] = useState(false);
  const [logo, setLogo] = useState(false);
  const pulse = useShowcaseStore((s) => s.pulse);

  const rowRef = useRef<HTMLDivElement>(null);
  const nameRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const audio = getAudioEngine();
    const timers: number[] = [];

    if (logoAt !== null) {
      timers.push(
        window.setTimeout(() => {
          setLogo(true);
          audio.play('hover');
        }, logoAt),
      );
    }

    names.forEach((_, i) => {
      timers.push(
        window.setTimeout(() => {
          setShown(i + 1);
          audio.play(spec.lit ? 'select' : 'hover');
        }, namesAt + i * every),
      );
    });

    if (resolveAt !== null) {
      timers.push(
        window.setTimeout(() => {
          // Measure where each name sits so it can travel to the centre,
          // whatever the names and the font happen to measure.
          const mid = rowRef.current ? rowRef.current.offsetWidth / 2 : 0;
          setOffsets(
            nameRefs.current.map((el) => (el ? el.offsetLeft + el.offsetWidth / 2 - mid : 0)),
          );
          setConverged(true);
          audio.play('coalesce');
        }, resolveAt),
      );
    }

    if (panelsAt !== null) {
      timers.push(
        window.setTimeout(() => {
          setPanels(true);
          audio.play('expand');
        }, panelsAt),
      );
    }

    timers.push(window.setTimeout(() => useShowcaseStore.getState().dismiss(), hold));

    return () => timers.forEach((t) => window.clearTimeout(t));
    // The spec is fixed for the life of a stage: a new spec is a new, keyed Stage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasTop = names.length > 0 || !!spec.resolve;
  const hasLogo = !!spec.logo;

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.45, ease: ease.exit } }}
      transition={{ duration: 0.3 }}
    >
      {/* Top centre — the logo, the names, and the line they become */}
      {(hasLogo || hasTop) && (
        <div className="absolute left-1/2 top-[64px] flex -translate-x-1/2 flex-col items-center">
          {/* The wordmark: large enough to be read across a room, sharpening
              out of a blur with a cool halo behind it. */}
          <AnimatePresence>
            {hasLogo && logo && (
              <motion.div
                key="logo"
                className="relative flex items-center justify-center"
                initial={{ opacity: 0, y: -10, scale: 1.05, filter: 'blur(14px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(10px)' }}
                transition={{ duration: 0.9, ease: ease.enter }}
              >
                <motion.span
                  aria-hidden
                  className="absolute left-1/2 top-1/2 h-40 w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(120,170,255,0.28), rgba(90,140,255,0.08) 45%, transparent 70%)',
                  }}
                  initial={{ opacity: 0, scaleX: 0.6 }}
                  animate={{ opacity: [0, 1, 0.55], scaleX: [0.6, 1.1, 1] }}
                  transition={{ duration: 1.6, times: [0, 0.35, 1], ease: ease.settle }}
                />
                {/* Runtime content from the local folder: not a build-time asset. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spec.logo}
                  alt=""
                  draggable={false}
                  className="relative block h-auto select-none"
                  style={{
                    width: 'min(640px, 46vw)',
                    filter: 'drop-shadow(0 0 18px rgba(191,220,255,0.35)) drop-shadow(0 2px 6px rgba(0,0,0,0.6))',
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {spec.caption && (
            <motion.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                ease: ease.enter,
                delay: (hasLogo ? (logoAt ?? 0) + 500 : namesAt) / 1000,
              }}
              className={`value-mono text-nano tracking-[0.42em] text-chrome-3 ${hasLogo ? 'mt-5' : ''}`}
            >
              {spec.caption}
            </motion.span>
          )}

          {hasTop && (
            <div className="relative mt-2.5 h-12 w-[min(1100px,88vw)]">
              <div ref={rowRef} className="absolute inset-x-0 top-0 flex items-center justify-center gap-12">
                {names.map((name, i) => {
                  const visible = i < shown;
                  const lit = !!spec.lit && visible;
                  return (
                    <motion.span
                      key={`${i}-${name}`}
                      ref={(el) => {
                        nameRefs.current[i] = el;
                      }}
                      initial={{ opacity: 0, y: 10, x: 0, scale: 1, filter: 'blur(8px)' }}
                      animate={
                        converged
                          ? { opacity: 0, y: 0, x: -(offsets[i] ?? 0), scale: 0.5, filter: 'blur(10px)' }
                          : visible
                            ? { opacity: spec.lit ? 1 : 0.6, y: 0, x: 0, scale: 1, filter: 'blur(0px)' }
                            : { opacity: 0, y: 10, x: 0, scale: 1, filter: 'blur(8px)' }
                      }
                      transition={
                        converged
                          ? { duration: 0.6, ease: ease.exit }
                          : { duration: 0.65, ease: ease.enter }
                      }
                      className={`value-mono relative flex items-center gap-2.5 whitespace-nowrap text-[13px] tracking-[0.36em] ${
                        lit ? 'text-chrome-white' : 'text-chrome-1'
                      }`}
                      style={{ textShadow: lit ? GLOW : 'none', transition: 'text-shadow 0.5s, color 0.5s' }}
                    >
                      <span
                        className="size-1.5 rounded-full"
                        style={{
                          background: lit ? '#bfdcff' : '#5b687d',
                          boxShadow: lit ? '0 0 10px #5aa9ff' : 'none',
                          transition: 'background 0.5s, box-shadow 0.5s',
                        }}
                      />
                      <span className="relative">
                        {/* The moment it lights: a bloom that flares and settles */}
                        {spec.lit && (
                          <motion.span
                            aria-hidden
                            className="absolute inset-0 text-holo-bright blur-[7px]"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: visible ? [0, 1, 0.55] : 0 }}
                            transition={{ duration: 0.9, times: [0, 0.3, 1] }}
                          >
                            {name}
                          </motion.span>
                        )}
                        <span className="relative">{name}</span>
                      </span>
                    </motion.span>
                  );
                })}
              </div>

              <AnimatePresence>
                {converged && spec.resolve && (
                  <motion.div
                    key="resolve"
                    className="absolute left-1/2 top-0 flex -translate-x-1/2 flex-col items-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* The burst where the names met */}
                    <motion.span
                      aria-hidden
                      className="absolute left-1/2 top-4 h-32 w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        background:
                          'radial-gradient(ellipse at center, rgba(170,205,255,0.4), rgba(90,140,255,0.12) 45%, transparent 70%)',
                      }}
                      initial={{ opacity: 0, scaleX: 0.3 }}
                      animate={{ opacity: [0, 0.9, 0], scaleX: [0.3, 1.1, 1.3] }}
                      transition={{ duration: 1.5, times: [0, 0.3, 1], ease: ease.settle }}
                    />

                    {/* A flare each time something lands on the resolved line */}
                    {pulse > 0 && (
                      <motion.span
                        key={pulse}
                        aria-hidden
                        className="absolute -inset-x-16 -inset-y-3 rounded-full"
                        style={{ boxShadow: 'inset 0 0 36px rgba(191,220,255,0.45)' }}
                        initial={{ opacity: 0.8, scale: 0.85 }}
                        animate={{ opacity: 0, scale: 1.5 }}
                        transition={{ duration: 1, ease: ease.settle }}
                      />
                    )}

                    <motion.span
                      key={`line-${pulse}`}
                      className="relative whitespace-nowrap text-[28px] font-light leading-none text-chrome-white"
                      style={{
                        textShadow: '0 0 28px rgba(191,220,255,0.6), 0 0 70px rgba(90,169,255,0.35)',
                        marginRight: '-0.46em',
                      }}
                      initial={
                        pulse > 0
                          ? { opacity: 1, letterSpacing: '0.46em', filter: 'blur(0px)', scale: 1.06 }
                          : { opacity: 0, letterSpacing: '1.1em', filter: 'blur(16px)', scale: 1.06 }
                      }
                      animate={{ opacity: 1, letterSpacing: '0.46em', filter: 'blur(0px)', scale: 1 }}
                      transition={{ duration: pulse > 0 ? 0.7 : 1.0, ease: ease.enter, delay: pulse > 0 ? 0 : 0.2 }}
                    >
                      {spec.resolve}
                    </motion.span>

                    <motion.span
                      className="mt-2.5 h-px w-[300px] origin-center"
                      style={{ background: 'linear-gradient(90deg, transparent, #bfdcff, transparent)' }}
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: [0, 1, 0.45] }}
                      transition={{ duration: 1.1, ease: ease.precise, delay: 0.15 }}
                    />

                    {spec.tagline && (
                      <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease: ease.enter, delay: 0.8 }}
                        className="value-mono mt-2 whitespace-nowrap text-nano tracking-[0.42em] text-holo"
                      >
                        {spec.tagline}
                      </motion.span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}

      {/* Right — panels, sized so three always fit the height. A panel is
          roughly 0.57 × its width plus 63 px of chrome, so three with gaps
          come to 1.714 × width + 213 px. */}
      <div
        className="absolute right-7 top-1/2 -translate-y-1/2"
        style={{ perspective: 1600, width: 'min(360px, calc((100vh - 353px) / 1.714))' }}
      >
        <AnimatePresence>
          {panels && spec.panels && (
            <motion.div
              key="panels"
              className="flex flex-col gap-3"
              exit={{ opacity: 0, x: 40, transition: { duration: 0.35, ease: ease.exit } }}
            >
              {spec.panels.map((panel, i) => (
                <Panel key={`${i}-${panel.image}`} panel={panel} index={i} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */

function Panel({ panel, index }: { panel: ShowcasePanel; index: number }) {
  const delay = index * 0.22;

  return (
    <motion.div
      initial={{ opacity: 0, x: 90, rotateY: 26, filter: 'blur(14px)' }}
      animate={{ opacity: 1, x: 0, rotateY: 7, filter: 'blur(0px)' }}
      transition={{ type: 'spring', stiffness: 250, damping: 27, mass: 0.9, delay }}
      className="relative w-full overflow-hidden rounded-2xl p-3"
      style={{
        transformOrigin: 'right center',
        background: GLASS,
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        boxShadow: GLASS_SHADOW,
      }}
    >
      {/* Accent edge */}
      <div
        className="absolute left-0 top-0 h-full w-[2px]"
        style={{ background: 'linear-gradient(180deg, #5aa9ff, #5aa9ff00)' }}
      />

      {/* Registration corners */}
      {(
        [
          'top-2.5 left-2.5 border-t border-l',
          'top-2.5 right-2.5 border-t border-r',
          'bottom-2.5 left-2.5 border-b border-l',
          'bottom-2.5 right-2.5 border-b border-r',
        ] as const
      ).map((cls) => (
        <span key={cls} className={`pointer-events-none absolute size-2.5 border-white/20 ${cls}`} />
      ))}

      <div className="mb-2.5 flex items-center justify-between px-1.5 pt-0.5">
        <span className="value-mono text-[11px] tracking-[0.32em] text-holo-bright">{panel.title}</span>
        <span className="value-mono text-nano tracking-[0.3em] text-chrome-3">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-white/[0.06] bg-black/40">
        {/* Runtime content from the local folder: not a build-time asset. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={panel.image} alt={panel.title} className="block w-full select-none" draggable={false} />

        {/* One scan, top to bottom, as the panel lands */}
        <motion.div
          initial={{ y: '-120%' }}
          animate={{ y: '640%' }}
          transition={{ duration: 1.1, ease: ease.precise, delay: delay + 0.25 }}
          className="pointer-events-none absolute inset-x-0 top-0 h-10"
          style={{ background: 'linear-gradient(180deg, transparent, rgba(190,224,255,0.2), transparent)' }}
        />
      </div>

      {panel.caption && (
        <div className="value-mono mt-2.5 px-1.5 text-nano tracking-[0.24em] text-chrome-2">
          {panel.caption}
        </div>
      )}
    </motion.div>
  );
}
