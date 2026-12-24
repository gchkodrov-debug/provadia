'use client';

/**
 * NEXUS — Renderer Host
 *
 * Owns the WebGL context and the adaptive-quality feedback loop.
 *
 * Quality is negotiated, not fixed: PerformanceMonitor watches the real frame
 * rate and steps the tier up or down. The tier then rewrites the entire scene
 * budget (particle counts, fog layers, bloom levels, DPR) in one pass. This is
 * why the same build can run on an M-series laptop and an integrated GPU
 * without a "low quality" code path existing anywhere.
 */

import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';

import { QUALITY_PROFILES } from '@/config/quality';
import { spatial } from '@/config/design-tokens';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { isEmbodimentRunning } from '@/core/embodiment/timeline';
import { useDocumentVisible } from '@/hooks/useDocumentVisible';
import { useSystemStore } from '@/stores/useSystemStore';
import { useSnapshot } from 'valtio';
import { SceneRoot } from './SceneRoot';
import { PostFX } from './PostFX';
import { FrameMonitor } from './FrameMonitor';
import { FrameGovernor } from './FrameGovernor';
import { live } from '@/stores/liveState';
import { preferences } from '@/stores/preferences';

/** Frames within this window after context creation are not judged. */
const WARMUP_MS = 4000;
/** Nor within this window after the tab returns or the context is restored. */
const RESUME_WARMUP_MS = 2000;
/** A context that has not come back by then is reported as such. */
const CONTEXT_PATIENCE_MS = 10_000;

interface NexusCanvasProps {
  reducedMotion: boolean;
}

export function NexusCanvas({ reducedMotion }: NexusCanvasProps) {
  const tier = useSystemStore((s) => s.tier);
  const { app } = useSnapshot(preferences);
  // The saver profile always draws at the lightest tier.
  const profile = app.power === 'saver' ? QUALITY_PROFILES.efficient : QUALITY_PROFILES[tier];
  /* Pixel-ratio ceiling by power profile. A post-processed scene at full
     Retina density costs twice the GPU memory and fill of 1.5× for a
     difference the bloom mostly hides — the HUD is DOM and stays sharp
     either way. Balanced therefore stops at 1.5; Max keeps everything.
     (Before frame pacing, a busy GPU would get demoted to ~1.4 anyway; a
     paced one never is, so the ceiling has to be chosen, not stumbled on.) */
  const dprCeiling = app.power === 'max' ? Infinity : 1.5;
  const dpr = useMemo<[number, number]>(
    () => [Math.min(profile.dpr[0], dprCeiling), Math.min(profile.dpr[1], dprCeiling)],
    [profile.dpr, dprCeiling],
  );

  const demote = useSystemStore((s) => s.demote);
  const promote = useSystemStore((s) => s.promote);
  const pushLog = useSystemStore((s) => s.pushLog);

  // Promotion is intentionally sticky: we only climb after a sustained period
  // of headroom, but drop immediately. Oscillating between tiers is far more
  // noticeable than simply running one tier lower.
  const promoteCredit = useRef(0);

  /**
   * Warm-up guard.
   *
   * The first seconds after mount are dominated by shader compilation, texture
   * uploads and Rapier's WASM instantiation — frame times there say nothing
   * about the device's steady-state capability. Without this guard a perfectly
   * capable GPU gets demoted to the fallback tier before it has drawn a single
   * representative frame, and never climbs back within the session.
   */
  const readyAt = useRef(0);
  const settled = () => readyAt.current > 0 && performance.now() > readyAt.current;

  /* The loop stops while the tab is hidden: there is no frame to draw, and a
     stalled loop that resumes minutes later reads to the monitor as a device
     that cannot keep up. On return the warm-up guard is re-armed and a
     suspended audio context revived. */
  const visible = useDocumentVisible();
  useEffect(() => {
    if (!visible) return;
    if (readyAt.current > 0) readyAt.current = Math.max(readyAt.current, performance.now() + RESUME_WARMUP_MS);
    getAudioEngine().reviveIfSuspended();
  }, [visible]);

  const handleIncline = useCallback(() => {
    if (!settled() || isEmbodimentRunning() || live.render.throttled) return;
    promoteCredit.current += 1;
    if (promoteCredit.current >= 3) {
      promoteCredit.current = 0;
      promote();
    }
  }, [promote]);

  const handleDecline = useCallback(() => {
    // A deliberately slowed frame rate is not a slow device.
    if (!settled() || isEmbodimentRunning() || live.render.throttled) return;
    promoteCredit.current = 0;
    demote();
  }, [demote]);

  const onCreated = useCallback(
    ({ gl }: { gl: THREE.WebGLRenderer }) => {
      gl.setClearColor(new THREE.Color('#04040c'), 1);
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      // Slightly under 1.0: the additive holographics are authored hot, and
      // headroom here is what stops the bloom clipping to white.
      gl.toneMappingExposure = 0.94;
      gl.outputColorSpace = THREE.SRGBColorSpace;

      // Ignore performance signals until the pipeline has warmed up.
      readyAt.current = performance.now() + WARMUP_MS;

      // Development only: lets a headless check read frame and draw counts.
      if (process.env.NODE_ENV !== 'production') {
        (window as unknown as { __nexusGL?: THREE.WebGLRenderer }).__nexusGL = gl;
      }

      const ctx = gl.getContext();
      pushLog('RENDER', `Context ${ctx instanceof WebGL2RenderingContext ? 'WebGL2' : 'WebGL1'} · ${QUALITY_PROFILES[tier].label}`, 'ok');
    },
    [pushLog, tier],
  );

  /* Recover gracefully if the GPU drops the context (driver reset, tab sleep).
     three rebuilds its programs and targets on restore; what it cannot do is
     say so if the restore never comes, or stop the monitor from reading the
     recompilation that follows as a slow device. */
  useEffect(() => {
    let watchdog = 0;
    const onLost = (e: Event) => {
      e.preventDefault();
      useSystemStore.getState().pushLog('RENDER', 'GPU context lost — recovering', 'warn');
      window.clearTimeout(watchdog);
      watchdog = window.setTimeout(() => {
        useSystemStore.getState().pushLog('RENDER', 'GPU context not restored — reload to recover', 'warn');
      }, CONTEXT_PATIENCE_MS);
    };
    const onRestored = () => {
      window.clearTimeout(watchdog);
      readyAt.current = performance.now() + WARMUP_MS;
      useSystemStore.getState().pushLog('RENDER', 'GPU context restored', 'ok');
    };
    window.addEventListener('webglcontextlost', onLost);
    window.addEventListener('webglcontextrestored', onRestored);
    return () => {
      window.clearTimeout(watchdog);
      window.removeEventListener('webglcontextlost', onLost);
      window.removeEventListener('webglcontextrestored', onRestored);
    };
  }, []);

  return (
    <Canvas
      dpr={dpr}
      camera={{
        position: spatial.camera.position,
        fov: spatial.camera.fov,
        near: spatial.camera.near,
        far: spatial.camera.far,
      }}
      gl={{
        antialias: profile.tier === 'ultra',
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
        // The composer owns the final buffer; preserving is a needless cost.
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false,
      }}
      // Frames are advanced by FrameGovernor at a rate chosen from what is
      // happening — 60 fps in motion, less when the room is still. A hidden
      // tab gets no animation frames at all, so it stops outright.
      frameloop="never"
      flat={false}
      onCreated={onCreated}
      style={{ position: 'absolute', inset: 0 }}
    >
      <PerformanceMonitor
        bounds={() => [50, 60]}
        flipflops={4}
        onIncline={handleIncline}
        onDecline={handleDecline}
        onFallback={() => {
          // Step down one tier rather than collapsing straight to the floor —
          // most devices that trip this only need one notch of headroom.
          if (!settled() || isEmbodimentRunning() || live.render.throttled) return;
          demote();
        }}
      >
        <Suspense fallback={null}>
          <SceneRoot profile={profile} reducedMotion={reducedMotion} />
          <PostFX profile={profile} />
        </Suspense>

        <FrameMonitor />
        {visible && <FrameGovernor />}
        <AdaptiveDpr pixelated={false} />
      </PerformanceMonitor>
    </Canvas>
  );
}
