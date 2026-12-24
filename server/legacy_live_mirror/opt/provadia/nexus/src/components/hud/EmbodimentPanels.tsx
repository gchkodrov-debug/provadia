'use client';

/**
 * NEXUS — Information Panels (human form)
 *
 * While NEXUS is a figure there is no ring to open a card from. Ask it about
 * anything and the module is presented *beside* it instead — and, when the
 * hand is ready, *by* it: the figure's hand rises from below the frame with
 * the panel floating above its open palm, holds it up, and lets it go. The
 * panel lifts to its place at the side and stays there, sharp and still. If
 * the hand is not ready yet, the panel slides in from the edge as it always
 * did; either way the figure turns its head toward it.
 *
 * These are DOM, not canvas, on purpose. The one thing a card in this state
 * must be is readable — a title you can read at a glance, figures at a size a
 * person across the room could quote back. Canvas text through bloom and a
 * colour grade is not that. The panel takes its accent from the module so the
 * two systems still read as one.
 *
 * Carrying works through one shared anchor: the hand rig publishes where the
 * held panel's centre should sit, in screen space, every frame; this panel
 * follows it with motion values (no React render per frame), and springs
 * home the moment the hand releases it.
 */

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';

import { getModule } from '@/config/modules';
import { ease } from '@/config/motion';
import { deriveFace } from '@/core/data/derive';
import { live } from '@/stores/liveState';
import { useDataStore } from '@/stores/useDataStore';
import { useEmbodimentStore, type InfoPanel } from '@/stores/useEmbodimentStore';

/** A panel leaves on its own after this long. Ask again and it stays. */
const LIFETIME_MS = 18_000;
/** A held panel is drawn a little smaller; it grows to full size as it settles. */
const CARRIED_SCALE = 0.9;
/** How the panel travels from the hand to its slot. */
const SETTLE = { type: 'spring', stiffness: 150, damping: 24, mass: 1 } as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.065, delayChildren: 0.16 } },
};

const row = {
  hidden: { opacity: 0, y: 8, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: ease.enter } },
};

export const EmbodimentPanels = memo(function EmbodimentPanels() {
  const panels = useEmbodimentStore((s) => s.panels);

  return (
    <div className="pointer-events-none absolute right-7 top-1/2 flex w-[372px] -translate-y-1/2 flex-col gap-4">
      <AnimatePresence mode="popLayout" initial={false}>
        {panels.map((panel, i) => (
          <PanelCard key={panel.id} panel={panel} depth={i} />
        ))}
      </AnimatePresence>
    </div>
  );
});

/* ------------------------------------------------------------------ */

function PanelCard({ panel, depth }: { panel: InfoPanel; depth: number }) {
  const module = getModule(panel.module);
  const envelope = useDataStore((s) => s.modules[panel.module]);

  const face = useMemo(
    () => deriveFace(panel.module, envelope ?? useDataStore.getState().get(panel.module)),
    [panel.module, envelope],
  );

  /* Presenting a module is attention; attention fetches. */
  useEffect(() => {
    void useDataStore.getState().refresh(panel.module);
  }, [panel.module]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => useEmbodimentStore.getState().dismissPanel(panel.id),
      LIFETIME_MS,
    );
    return () => window.clearTimeout(timer);
  }, [panel.id, panel.openedAt]);

  /* ---- In the hand, or on its own ---- */
  const rootRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  /* Decided once, at mount: the hand claims a panel synchronously when it is
     asked for, so this is known before the first frame. */
  const carriedAtMount = useMemo(() => {
    const h = live.embodiment.hand;
    return h.carrying && h.panelId === panel.id;
  }, [panel.id]);
  const [carried, setCarried] = useState(carriedAtMount);

  useEffect(() => {
    let was = carriedAtMount;
    if (carriedAtMount) {
      scale.set(CARRIED_SCALE);
    } else {
      // The original entrance: in from the edge.
      x.set(64);
      animate(x, 0, SETTLE);
    }

    let raf = 0;
    const tick = () => {
      const h = live.embodiment.hand;
      const now = h.carrying && h.panelId === panel.id;

      if (now && h.valid) {
        const el = rootRef.current;
        if (el) {
          // The rest position is the measured centre less the offset we put on it.
          const r = el.getBoundingClientRect();
          const restCx = r.left + r.width / 2 - x.get();
          const restCy = r.top + r.height / 2 - y.get();
          const tx = ((h.sx + 1) / 2) * window.innerWidth;
          const ty = ((1 - h.sy) / 2) * window.innerHeight;
          x.set(tx - restCx);
          y.set(ty - restCy);
        }
      }

      if (now !== was) {
        was = now;
        setCarried(now);
        if (!now) {
          // Released: up to its place, growing to full size as it goes.
          animate(x, 0, SETTLE);
          animate(y, 0, SETTLE);
          animate(scale, 1, SETTLE);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [panel.id, carriedAtMount, x, y, scale]);

  const accent = module.accent;
  const stats = face?.stats ?? module.stats;
  const series = face?.series ?? [];
  const status = face?.status ?? module.status;
  const headline = face?.headline ?? module.descriptor;
  const provenance = (face?.provenance ?? `NEXUS · ${module.id}`).toUpperCase();
  const state = envelope?.status ?? 'idle';
  const age = envelope?.fetchedAt ? Math.max(0, Math.round((Date.now() - envelope.fetchedAt) / 1000)) : null;
  const warnStatus = /FAULT|OFFLINE|LOCKED/.test(status);

  const path = useMemo(() => sparkPath(series, 320, 64), [series]);

  return (
    <motion.div
      ref={rootRef}
      initial={{ opacity: 0, filter: 'blur(14px)' }}
      animate={{
        opacity: depth === 0 ? 1 : 0.72,
        filter: 'blur(0px)',
        transition: carriedAtMount
          ? // Materialises above the palm once the hand is in view.
            { duration: 0.7, ease: ease.enter, delay: 0.45 }
          : { type: 'spring', stiffness: 300, damping: 30, mass: 0.9 },
      }}
      exit={{ opacity: 0, x: 40, filter: 'blur(10px)', transition: { duration: 0.32, ease: ease.exit } }}
      className="pointer-events-auto relative overflow-hidden rounded-2xl"
      style={{
        x,
        y,
        scale,
        background: 'linear-gradient(165deg, rgba(14, 20, 46, 0.9), rgba(6, 9, 22, 0.86))',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        boxShadow: carried
          ? `0 0 0 1px rgba(255,255,255,0.09), inset 0 1px 0 rgba(255,255,255,0.1), 0 30px 70px -30px rgba(0,0,0,0.9), 0 0 80px -16px ${accent}88`
          : `0 0 0 1px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.09), 0 44px 90px -34px rgba(0,0,0,0.9), 0 0 60px -20px ${accent}55`,
        transition: 'box-shadow 0.6s',
      }}
    >
      {/* Accent edge */}
      <div
        className="absolute left-0 top-0 h-full w-[2px]"
        style={{ background: `linear-gradient(180deg, ${accent}, ${accent}00)` }}
      />

      {/* One scan, top to bottom, as the panel resolves */}
      <motion.div
        initial={{ y: '-120%' }}
        animate={{ y: '520%' }}
        transition={{ duration: 1.2, ease: ease.precise, delay: carriedAtMount ? 0.6 : 0.12 }}
        className="pointer-events-none absolute inset-x-0 top-0 h-14"
        style={{
          background: 'linear-gradient(180deg, transparent, rgba(190,224,255,0.16), transparent)',
        }}
      />

      {/* Registration corners */}
      {(['top-3 left-3 border-t border-l', 'top-3 right-3 border-t border-r', 'bottom-3 left-3 border-b border-l', 'bottom-3 right-3 border-b border-r'] as const).map(
        (cls) => (
          <span key={cls} className={`pointer-events-none absolute size-2.5 border-white/20 ${cls}`} />
        ),
      )}

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        transition={carriedAtMount ? { delayChildren: 0.7 } : undefined}
        className="relative px-6 pb-5 pt-5"
      >
        {/* Header */}
        <motion.div variants={row} className="flex items-center justify-between">
          <span className="value-mono text-nano tracking-[0.3em]" style={{ color: accent }}>
            {module.index}
          </span>
          <span className="flex items-center gap-2">
            <span
              className="size-1.5 rounded-full"
              style={{ background: warnStatus ? '#ff8b3d' : accent, boxShadow: `0 0 8px ${warnStatus ? '#ff8b3d' : accent}` }}
            />
            <span className={`value-mono text-nano tracking-[0.26em] ${warnStatus ? 'text-alert' : 'text-chrome-2'}`}>
              {status}
            </span>
            <button
              type="button"
              onClick={() => useEmbodimentStore.getState().dismissPanel(panel.id)}
              className="ml-2 grid size-6 place-items-center rounded-full text-chrome-3 transition-colors hover:bg-white/10 hover:text-chrome-white"
              aria-label="Dismiss"
            >
              <span className="text-[13px] leading-none">×</span>
            </button>
          </span>
        </motion.div>

        {/* Title + headline */}
        <motion.h3 variants={row} className="mt-3 text-[24px] font-medium leading-none tracking-[-0.01em] text-chrome-white">
          {module.label}
        </motion.h3>
        <motion.p variants={row} className="mt-2 text-[13.5px] leading-snug text-chrome-1">
          {headline}
        </motion.p>

        {/* Sparkline */}
        <motion.div variants={row} className="mt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="value-mono text-nano tracking-[0.26em] text-chrome-3">TELEMETRY</span>
            {state === 'loading' || state === 'idle' ? (
              <span className="value-mono text-nano tracking-[0.2em] text-chrome-3 animate-blink">FETCHING</span>
            ) : null}
          </div>
          <svg viewBox="0 0 320 64" className="h-16 w-full" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id={`fill-${panel.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={accent} stopOpacity="0.32" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </linearGradient>
            </defs>
            {path ? (
              <>
                <path d={`${path} L320,64 L0,64 Z`} fill={`url(#fill-${panel.id})`} />
                <motion.path
                  d={path}
                  fill="none"
                  stroke={accent}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.1, ease: ease.precise, delay: carriedAtMount ? 0.9 : 0.35 }}
                />
              </>
            ) : (
              <line x1="0" y1="52" x2="320" y2="52" stroke="rgba(160,202,255,0.25)" strokeWidth="1" />
            )}
          </svg>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={row}
          className="mt-4 grid gap-x-4 border-t border-white/[0.07] pt-4"
          style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(3, stats.length))}, minmax(0, 1fr))` }}
        >
          {stats.slice(0, 3).map((stat) => (
            <div key={stat.label} className="min-w-0">
              <div className="value-mono text-nano tracking-[0.24em] text-chrome-3">{stat.label}</div>
              <div
                className={`value-mono mt-1 truncate text-[21px] leading-none tabular-nums ${
                  stat.warn ? 'text-alert' : 'text-chrome-white'
                }`}
              >
                {stat.value}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Provenance */}
        <motion.div variants={row} className="mt-4 flex items-center justify-between">
          <span className="value-mono truncate text-nano tracking-[0.2em] text-chrome-3">
            {provenance.slice(0, 40)}
          </span>
          {state === 'unconfigured' ? (
            <span className="value-mono text-nano tracking-[0.2em] text-alert">NOT CONNECTED</span>
          ) : age !== null ? (
            <span className="value-mono text-nano tracking-[0.2em] text-chrome-3 tabular-nums">{age}s</span>
          ) : null}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Smooth path through a 0..1 series, matching the card face's curve. */
const sparkPath = (series: number[], w: number, h: number): string | null => {
  if (series.length < 2) return null;
  const step = w / (series.length - 1);
  const y = (v: number) => h - v * h * 0.92 - 2;
  let d = `M0,${y(series[0]).toFixed(2)}`;
  for (let i = 1; i < series.length; i++) {
    const px = i * step;
    const py = y(series[i]);
    const ppx = (i - 1) * step;
    const ppy = y(series[i - 1]);
    d += ` C${(ppx + step * 0.42).toFixed(2)},${ppy.toFixed(2)} ${(px - step * 0.42).toFixed(2)},${py.toFixed(2)} ${px.toFixed(2)},${py.toFixed(2)}`;
  }
  return d;
};
