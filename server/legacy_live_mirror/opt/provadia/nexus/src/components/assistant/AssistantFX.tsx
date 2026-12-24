'use client';

/**
 * NEXUS — Assistant mode effects
 *
 * The motion layer of Assistant mode: a living backdrop, the reactor around the
 * voice orb, decoding titles and the status readout.
 *
 * Assistant mode exists to be left open all day, so the rule here is strict:
 * every continuous animation moves only `transform` or `opacity`, which the
 * browser runs on the compositor — no layout, no paint and no JavaScript per
 * frame. Each one carries the `fx-loop` class, which globals.css stops on the
 * Saver power profile (`data-calm`) and under prefers-reduced-motion. Browsers
 * pause them in hidden tabs on their own.
 */

import { memo, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { AssistantStatus } from '@/core/ai/types';

/* ------------------------------------------------------------------ */
/* Backdrop                                                            */
/* ------------------------------------------------------------------ */

/** Star layer tile. Shadows repeat one tile down so the drift loops without a seam. */
const TILE_W = 2400;
const TILE_H = 1400;

/** Deterministic, so the server and client render the same shadows. */
const starShadows = (count: number, seed: number, alpha: number) => {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const dots: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.round(rand() * TILE_W);
    const y = Math.round(rand() * TILE_H);
    const a = (alpha * (0.35 + rand() * 0.65)).toFixed(2);
    const colour = rand() > 0.8 ? `rgba(255,209,102,${a})` : `rgba(191,220,255,${a})`;
    dots.push(`${x}px ${y}px ${colour}`, `${x}px ${y + TILE_H}px ${colour}`);
  }
  return dots.join(',');
};

export const AmbientField = memo(function AmbientField() {
  const near = useMemo(() => starShadows(70, 7, 0.9), []);
  const far = useMemo(() => starShadows(140, 131, 0.5), []);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-clip" aria-hidden>
      <div className="fx-aurora fx-loop" />
      <div className="fx-stars fx-stars-far fx-loop" style={{ boxShadow: far }} />
      <div className="fx-stars fx-stars-near fx-loop" style={{ boxShadow: near }} />
      <div className="fx-floor">
        <div className="fx-floor-grid fx-loop" />
      </div>
      <div className="fx-scan fx-loop" />
      <div className="fx-vignette" />
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Reactor                                                             */
/* ------------------------------------------------------------------ */

/** The reactor's look follows what the assistant is doing. */
export type ReactorState = 'standby' | 'listening' | 'thinking' | 'speaking';

export const reactorState = (status: AssistantStatus): ReactorState =>
  status === 'listening'
    ? 'listening'
    : status === 'thinking'
      ? 'thinking'
      : status === 'streaming' || status === 'speaking'
        ? 'speaking'
        : 'standby';

const READOUT: Record<ReactorState, string> = {
  standby: 'STANDBY',
  listening: 'LISTENING',
  thinking: 'PROCESSING',
  speaking: 'RESPONDING',
};

/**
 * One ring: an SVG inside its own HTML layer. The layer rotates, not the SVG
 * shapes — Chromium composites transforms on HTML elements but repaints SVG
 * children every frame.
 */
function Ring({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`fx-ring fx-loop ${className}`} aria-hidden>
      <svg className="size-full overflow-visible" viewBox="0 0 200 200">
        {children}
      </svg>
    </div>
  );
}

/**
 * Rings drawn around the voice orb, sized by the parent. The orb itself (and
 * its `--lvl` voice level) lives in AssistantMode; the level reaches the voice
 * ring through the same CSS variable, with no extra renders.
 */
export const ReactorRings = memo(function ReactorRings() {
  return (
    <>
      {/* Radar sweep — shown, and running, only while listening or thinking. */}
      <div className="fx-sweep fx-loop" aria-hidden />

      {/* Outer tick ring: 72 ticks, one every 5°, with four majors. */}
      <Ring className="fx-ring-ticks">
        <circle cx="100" cy="100" r="97" fill="none" stroke="var(--fx-tone)" strokeOpacity="0.45" strokeWidth="3" strokeDasharray="1.2 7.265" />
        <circle cx="100" cy="100" r="97" fill="none" stroke="var(--fx-tone)" strokeOpacity="0.95" strokeWidth="6" strokeDasharray="1.6 150.77" />
      </Ring>

      {/* Segmented data ring, counter-rotating. */}
      <Ring className="fx-ring-segments">
        <circle cx="100" cy="100" r="86" fill="none" stroke="var(--fx-tone)" strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="46 10 8 10 20 14.07" />
        <circle cx="100" cy="100" r="86" fill="none" stroke="var(--fx-tone)" strokeOpacity="0.12" strokeWidth="4" strokeDasharray="46 10 8 10 20 14.07" />
      </Ring>

      {/* Two long arcs — the ring that races while thinking. */}
      <Ring className="fx-ring-arcs">
        <circle cx="100" cy="100" r="76" fill="none" stroke="var(--fx-tone)" strokeOpacity="0.85" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="96 142.76" />
        <circle cx="100" cy="100" r="76" fill="none" stroke="var(--fx-tone)" strokeOpacity="0.25" strokeWidth="6" strokeDasharray="96 142.76" />
      </Ring>

      {/* A node in orbit on a faint track. */}
      <Ring className="fx-ring-orbit">
        <circle cx="100" cy="100" r="58" fill="none" stroke="var(--fx-tone)" strokeOpacity="0.16" strokeWidth="0.8" />
        <circle cx="100" cy="42" r="6" fill="var(--fx-tone)" fillOpacity="0.18" />
        <circle cx="100" cy="42" r="2.6" fill="var(--fx-tone)" />
      </Ring>

      {/* Voice ring: grows and brightens with the speech level. */}
      <div className="fx-voice-ring" aria-hidden />
    </>
  );
});

/** The state line under the reactor. */
export const ReactorReadout = memo(function ReactorReadout({ state }: { state: ReactorState }) {
  return (
    <div className="mt-3 flex items-center gap-2" aria-live="polite">
      <span className={`fx-led ${state === 'standby' ? '' : 'fx-led-on fx-loop'}`} aria-hidden />
      <DecodeText key={state} text={READOUT[state]} className="value-mono text-[10px] tracking-[0.42em] text-[color:var(--fx-tone)]" />
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/\\';

/**
 * Text that resolves out of random glyphs, left to right, once on mount.
 * Runs for ~600 ms at 30 fps and then stops; nothing ticks afterwards.
 */
export function DecodeText({ text, className, duration = 600 }: { text: string; className?: string; duration?: number }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    let i = 0;
    const tick = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / duration);
      const settled = Math.floor(t * text.length);
      i++;
      setShown(
        text
          .split('')
          .map((c, n) => (n < settled || c === ' ' ? c : GLYPHS[(n * 7 + i * 13) % GLYPHS.length]))
          .join(''),
      );
      if (t >= 1) window.clearInterval(tick);
    }, 33);
    return () => window.clearInterval(tick);
  }, [text, duration]);
  return (
    <span className={className}>
      <span aria-hidden>{shown}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
