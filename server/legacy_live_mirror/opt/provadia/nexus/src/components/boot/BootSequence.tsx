'use client';

/**
 * NEXUS — Boot Sequence
 *
 * This screen exists for a hard technical reason: browsers require a user
 * gesture before an AudioContext can start or a camera can be requested. Rather
 * than treat that as a permission popup to be endured, it becomes the moment
 * the OS comes online — which is the correct framing anyway, because it is.
 *
 * The choreography is a GSAP timeline: sequenced, overlapping, reversible, and
 * far easier to tune as a whole than a pile of independent CSS delays.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';

import type { Capabilities } from '@/core/rendering/capabilities';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { useSystemStore } from '@/stores/useSystemStore';

interface BootSequenceProps {
  capabilities: Capabilities | null;
  onEnter: (useCamera: boolean) => Promise<void> | void;
}

const CHECKS = [
  { key: 'RENDER PIPELINE', test: (c: Capabilities) => c.webgl },
  { key: 'SHADER COMPILER', test: (c: Capabilities) => c.webgl },
  { key: 'FLOAT TARGETS', test: (c: Capabilities) => c.floatTargets },
  { key: 'PHYSICS SOLVER', test: () => true },
  { key: 'GESTURE ENGINE', test: (c: Capabilities) => c.handTracking },
  { key: 'SPATIAL AUDIO', test: () => typeof window !== 'undefined' && 'AudioContext' in window },
] as const;

export function BootSequence({ capabilities, onEnter }: BootSequenceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const checksRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const [entering, setEntering] = useState(false);
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  /* ---- Boot choreography ---- */
  useEffect(() => {
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        ringRef.current,
        { scale: 0.6, opacity: 0, rotate: -45 },
        { scale: 1, opacity: 1, rotate: 0, duration: 1.5, ease: 'expo.out' },
      )
        .fromTo(
          titleRef.current?.querySelectorAll('[data-char]') ?? [],
          { yPercent: 120, opacity: 0, filter: 'blur(10px)' },
          {
            yPercent: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1.05,
            // Characters resolve out of the blur one after another.
            stagger: { each: 0.045, from: 'start' },
          },
          '-=1.15',
        )
        .fromTo(
          ruleRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.85, ease: 'power4.inOut' },
          '-=0.6',
        )
        .fromTo(
          checksRef.current?.children ?? [],
          { opacity: 0, x: -14, filter: 'blur(4px)' },
          { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.42, stagger: 0.085 },
          '-=0.45',
        )
        .fromTo(
          actionsRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7 },
          '-=0.2',
        );

      // Drive the progress readout off the same timeline so they can never drift.
      tl.eventCallback('onUpdate', () => setProgress(tl.progress()));
    }, rootRef);

    return () => ctx.revert();
  }, []);

  /* ---- Enter ---- */
  const handleEnter = useCallback(
    async (useCamera: boolean) => {
      if (entering) return;
      setEntering(true);

      // Must happen synchronously inside the user gesture.
      const audio = getAudioEngine();
      const ok = await audio.resume();
      useSystemStore.getState().setAudioEnabled(ok);
      if (ok) audio.play('boot');

      // Exit choreography, then hand off.
      await new Promise<void>((resolve) => {
        gsap
          .timeline({ onComplete: resolve })
          .to(checksRef.current?.children ?? [], {
            opacity: 0,
            x: 12,
            duration: 0.28,
            stagger: 0.03,
            ease: 'power2.in',
          })
          .to(actionsRef.current, { opacity: 0, y: 12, duration: 0.3 }, '-=0.25')
          .to(ruleRef.current, { scaleX: 0, duration: 0.4, ease: 'power3.inOut' }, '-=0.2')
          .to(
            titleRef.current?.querySelectorAll('[data-char]') ?? [],
            {
              yPercent: -110,
              opacity: 0,
              filter: 'blur(12px)',
              duration: 0.6,
              stagger: 0.028,
              ease: 'power3.in',
            },
            '-=0.35',
          )
          .to(ringRef.current, { scale: 1.9, opacity: 0, duration: 0.9, ease: 'expo.in' }, '-=0.5');
      });

      await onEnter(useCamera);
      setVisible(false);
    },
    [entering, onEnter],
  );

  const canTrack = !!capabilities?.handTracking && !!capabilities?.secureContext;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={rootRef}
          exit={{ opacity: 0, filter: 'blur(14px)' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-void-abyss"
        >
          {/* Ambient backdrop */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(26,76,156,0.16), transparent 70%)',
            }}
          />

          {/* Rotating registration ring */}
          <div
            ref={ringRef}
            className="pointer-events-none absolute size-[560px] max-w-[92vw] max-h-[92vw]"
          >
            <div className="absolute inset-0 rounded-full border border-holo/[0.07]" />
            <div className="absolute inset-[8%] rounded-full border border-holo/[0.05]" />
            <div
              className="absolute inset-[16%] rounded-full border border-dashed border-holo/[0.09]"
              style={{ animation: 'spin 68s linear infinite' }}
            />
            {[0, 90, 180, 270].map((deg) => (
              <span
                key={deg}
                className="absolute left-1/2 top-1/2 h-px w-6 bg-holo/25"
                style={{ transform: `rotate(${deg}deg) translateX(266px)` }}
              />
            ))}
          </div>

          {/* Content */}
          <div className="relative flex w-[440px] max-w-[88vw] flex-col items-center">
            <div ref={titleRef} className="flex overflow-hidden">
              {'NEXUS'.split('').map((char, i) => (
                <span
                  key={i}
                  data-char
                  className="inline-block text-[68px] font-light leading-none tracking-[0.22em] text-chrome-white"
                  style={{ textShadow: '0 0 42px rgba(90,169,255,0.42)' }}
                >
                  {char}
                </span>
              ))}
            </div>

            <span className="mt-3 value-mono text-nano tracking-[0.44em] text-holo/60">
              SPATIAL COMPUTING ENVIRONMENT
            </span>

            <div
              ref={ruleRef}
              className="hairline my-7 h-px w-full origin-center"
            />

            {/* Diagnostics */}
            <div ref={checksRef} className="w-full space-y-1.5">
              {CHECKS.map(({ key, test }) => {
                const ok = capabilities ? test(capabilities) : false;
                return (
                  <div key={key} className="flex items-center gap-3">
                    <span
                      className={`size-1 rounded-full ${ok ? 'bg-holo' : 'bg-alert'}`}
                      style={{ boxShadow: ok ? '0 0 8px rgba(90,169,255,0.8)' : undefined }}
                    />
                    <span className="value-mono text-nano tracking-[0.18em] text-chrome-3">
                      {key}
                    </span>
                    <span className="hairline mx-1 h-px flex-1 opacity-40" />
                    <span
                      className={`value-mono text-nano tracking-[0.18em] ${
                        ok ? 'text-holo-bright' : 'text-alert'
                      }`}
                    >
                      {ok ? 'READY' : 'DEGRADED'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div ref={actionsRef} className="mt-9 flex w-full flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => handleEnter(canTrack)}
                disabled={entering}
                className="focus-ring group relative w-full overflow-hidden rounded-[3px] border border-holo/35 bg-holo/[0.06] px-6 py-3.5 transition-all duration-500 hover:border-holo/70 hover:bg-holo/[0.12] disabled:opacity-50"
              >
                <span className="value-mono relative z-10 text-tiny tracking-[0.3em] text-chrome-white">
                  {entering ? 'INITIALISING…' : canTrack ? 'INITIALISE · ENABLE TRACKING' : 'INITIALISE'}
                </span>
                {/* Sweep on hover */}
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-holo/25 to-transparent transition-transform duration-[900ms] group-hover:translate-x-full" />
              </button>

              {canTrack && (
                <button
                  type="button"
                  onClick={() => handleEnter(false)}
                  disabled={entering}
                  className="focus-ring value-mono text-nano tracking-[0.24em] text-chrome-4 transition-colors hover:text-chrome-2 disabled:opacity-50"
                >
                  CONTINUE WITHOUT CAMERA
                </button>
              )}

              {!canTrack && (
                <span className="value-mono text-nano tracking-[0.16em] text-alert/80">
                  {capabilities?.secureContext === false
                    ? 'HTTPS REQUIRED FOR HAND TRACKING'
                    : 'CAMERA UNAVAILABLE — POINTER FALLBACK'}
                </span>
              )}

              <div className="mt-2 flex w-full items-center gap-3">
                <span className="value-mono text-nano text-chrome-5 tabular-nums">
                  {(progress * 100).toFixed(0).padStart(3, '0')}%
                </span>
                <div className="h-px flex-1 bg-chrome-5">
                  <div
                    className="h-px bg-holo transition-[width] duration-150"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
                <span className="value-mono text-nano text-chrome-5">
                  {capabilities?.gpu?.slice(0, 14) ?? 'PROBING'}
                </span>
              </div>
            </div>

            <p className="mt-7 max-w-[360px] text-center text-nano leading-relaxed text-chrome-4">
              Camera frames are processed entirely on-device to derive hand landmarks.
              No video is recorded, stored or transmitted.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
