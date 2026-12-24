'use client';

/**
 * NEXUS — Frame Telemetry
 *
 * Samples real frame timing and renderer statistics for the HUD.
 *
 * Two details matter here:
 *  1. FPS is reported from a rolling median, not an instantaneous reciprocal.
 *     A single 40ms hitch should not make the readout scream.
 *  2. React is updated at 4Hz, never per frame. A diagnostics panel that
 *     re-renders 60 times a second is itself a performance problem.
 */

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

import { useSystemStore } from '@/stores/useSystemStore';

const SAMPLE_SIZE = 40;
const REPORT_INTERVAL = 250; // ms

export function FrameMonitor() {
  const { gl } = useThree();

  const samples = useRef<number[]>([]);
  const lastReport = useRef(0);
  const sorted = useRef<number[]>([]);
  const peakCalls = useRef(0);
  const peakTris = useRef(0);

  // three resets render stats after every render() call, so with a
  // postprocessing chain the counters only ever show the last pass. Taking
  // control of the reset lets us report the real per-frame totals.
  useEffect(() => {
    gl.info.autoReset = false;
    return () => {
      gl.info.autoReset = true;
    };
  }, [gl]);

  useFrame((_, delta) => {
    const ms = delta * 1000;
    const buf = samples.current;

    buf.push(ms);
    if (buf.length > SAMPLE_SIZE) buf.shift();

    // Capture the accumulated totals, then clear for the next frame.
    peakCalls.current = gl.info.render.calls;
    peakTris.current = gl.info.render.triangles;
    gl.info.reset();

    const now = performance.now();
    if (now - lastReport.current < REPORT_INTERVAL || buf.length < 8) return;
    lastReport.current = now;

    // Median rejects hitches; mean would let one stall dominate the readout.
    sorted.current = buf.slice().sort((a, b) => a - b);
    const median = sorted.current[Math.floor(sorted.current.length / 2)];

    useSystemStore.getState().setPerf({
      fps: Math.min(999, Math.round(1000 / Math.max(median, 0.5))),
      frameTime: Number(median.toFixed(1)),
      drawCalls: peakCalls.current,
      triangles: peakTris.current,
    });
  });

  return null;
}
