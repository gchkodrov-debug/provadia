'use client';

/**
 * NEXUS — Smooth Scroll
 *
 * Lenis bound to a specific container rather than the window: NEXUS has no page
 * scroll (the body is fixed and overflow-hidden), but its DOM surfaces — the
 * module index, and later any module's detail view — need scrolling that
 * matches the inertial feel of everything else in the environment.
 *
 * Native scrolling next to spring-animated 3D content is jarring; the whole
 * system has momentum, so its lists should too.
 */

import { useEffect, useRef, type RefObject } from 'react';
import Lenis from 'lenis';

interface UseSmoothScrollOptions {
  enabled?: boolean;
  /** Higher = snappier. Lenis default is 0.1. */
  lerp?: number;
  wheelMultiplier?: number;
}

export function useSmoothScroll(
  containerRef: RefObject<HTMLElement | null>,
  { enabled = true, lerp = 0.085, wheelMultiplier = 0.85 }: UseSmoothScrollOptions = {},
) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const wrapper = containerRef.current;
    if (!enabled || !wrapper) return;

    const content = wrapper.firstElementChild as HTMLElement | null;
    if (!content) return;

    const lenis = new Lenis({
      wrapper,
      content,
      lerp,
      wheelMultiplier,
      smoothWheel: true,
      syncTouch: true,
      // The environment already renders continuously; let Lenis ride rAF.
      autoRaf: false,
      overscroll: false,
    });

    lenisRef.current = lenis;

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [containerRef, enabled, lerp, wheelMultiplier]);

  return lenisRef;
}
