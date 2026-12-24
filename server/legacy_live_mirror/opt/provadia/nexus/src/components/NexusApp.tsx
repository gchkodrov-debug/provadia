'use client';

/**
 * NEXUS — Application Root
 *
 * Orchestration only. Every subsystem is composed here and nothing else knows
 * about any other:
 *
 *   capabilities  →  boot gate  →  renderer  +  input  +  HUD
 *
 * The renderer is code-split. Three.js and the postprocessing chain together
 * are the overwhelming majority of the bundle, and none of it is needed until
 * the user actually enters the environment — so the boot screen paints on a
 * tiny payload while the heavy work streams in behind it.
 */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSnapshot } from 'valtio';
import { AnimatePresence } from 'framer-motion';

import { BootSequence } from '@/components/boot/BootSequence';
import { WebGLFallback } from '@/components/boot/WebGLFallback';
import { SceneBoundary } from '@/components/canvas/SceneBoundary';
import { SetupCenter } from '@/components/setup/SetupCenter';
import { AssistantMode } from '@/components/assistant/AssistantMode';
import { AssistantOverlays } from '@/components/assistant/AssistantOverlays';
import { usePersonalAssistant } from '@/hooks/usePersonalAssistant';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { HudRoot } from '@/components/hud/HudRoot';
import { Launcher } from '@/components/hud/Launcher';
import { ModuleIndex } from '@/components/hud/ModuleIndex';
import { detectCapabilities, type Capabilities } from '@/core/rendering/capabilities';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { useAssistant } from '@/hooks/useAssistant';
import { useGestureBindings } from '@/hooks/useGestureBindings';
import { useHandTracking } from '@/hooks/useHandTracking';
import { useModuleData } from '@/hooks/useModuleData';
import { usePointerFallback } from '@/hooks/usePointerFallback';
import { initialiseSystem, useSystemStore } from '@/stores/useSystemStore';
import { useDesktopStore } from '@/stores/useDesktopStore';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';
import { useEnvironmentStore } from '@/stores/useEnvironmentStore';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { ENVIRONMENT_LIST } from '@/config/environments';
import { preferences, toggleHud, toggleModuleIndex } from '@/stores/preferences';

const NexusCanvas = dynamic(
  () => import('@/components/canvas/NexusCanvas').then((m) => m.NexusCanvas),
  { ssr: false },
);

export function NexusApp() {
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [entered, setEntered] = useState(false);
  const { hud, app, audio } = useSnapshot(preferences);
  /* Assistant mode: the personal assistant without the 3-D environment. */
  const assistantMode = app.mode === 'assistant';

  /* The ambient bed belongs to the room. With no room, or when saving power,
     it stops — and with it the audio engine's last reason to keep rendering. */
  const ambientWanted = audio.ambient && !assistantMode && app.power !== 'saver';
  useEffect(() => {
    getAudioEngine().setAmbient(ambientWanted);
  }, [ambientWanted]);

  /* ---------------- Setup ----------------
     Settings load first. If setup has never been finished — or skipped — the
     setup screen is the first thing shown, before the boot sequence. A
     deployment that cannot save remembers the skip in this browser instead. */
  const setupOpen = useSettingsStore((s) => s.open);
  const [setupDecided, setSetupDecided] = useState(false);
  useEffect(() => {
    let done = false;
    const decide = () => {
      if (done) return;
      done = true;
      const st = useSettingsStore.getState();
      let dismissed = false;
      try {
        dismissed = window.localStorage.getItem('nexus.setup.dismissed') === '1';
      } catch {
        /* private mode */
      }
      if (st.loaded && !st.settings.setupComplete && !(dismissed && !st.writable)) st.openSetup('wizard');
      setSetupDecided(true);
    };
    void useSettingsStore.getState().load().then(decide);
    // Never hold the boot hostage to a slow settings request.
    const t = window.setTimeout(decide, 2500);
    return () => window.clearTimeout(t);
  }, []);

  /* ---------------- Assistant (Phase 2) ----------------
     Constructed before the gesture bindings so the circle-gesture wake handler
     is live from the first frame the tracker produces. */
  const assistant = useAssistant();

  /* Two-hand split/group steps through the worlds. */
  const stepWorld = useCallback((direction: 1 | -1) => {
    const store = useEnvironmentStore.getState();
    const index = ENVIRONMENT_LIST.findIndex((e) => e.id === store.to);
    const next =
      ENVIRONMENT_LIST[
        (index + direction + ENVIRONMENT_LIST.length) % ENVIRONMENT_LIST.length
      ];
    store.setWorld(next.id, 'user');
  }, []);

  const handleGesture = useGestureBindings({
    onCircle: () => assistant.wake('gesture'),
    onWorldStep: stepWorld,
  });

  /* Development only: lets a headless check drive the stores directly. */
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    (window as unknown as { __nexusStores?: unknown }).__nexusStores = {
      embodiment: useEmbodimentStore,
      interaction: useInteractionStore,
      system: useSystemStore,
    };
  }, []);

  /* ---------------- Faults surface in the log, not the console ----------------
     An uncaught error or a rejected promise nobody awaited used to vanish
     into devtools. They are diagnostics like any other, so they go where the
     rest live — de-duplicated, so a fault that repeats every frame reports
     once. */
  useEffect(() => {
    const seen = new Map<string, number>();
    const report = (kind: string, message: string) => {
      if (/ResizeObserver loop/.test(message)) return;
      const key = `${kind}:${message.slice(0, 80)}`;
      const now = performance.now();
      if (now - (seen.get(key) ?? -Infinity) < 5000) return;
      seen.set(key, now);
      useSystemStore.getState().pushLog('FAULT', `${kind} · ${message.slice(0, 56)}`, 'warn');
    };
    const onError = (e: ErrorEvent) => report('ERROR', e.message || 'Unknown error');
    const onRejection = (e: PromiseRejectionEvent) => {
      const reason = e.reason as { name?: string; message?: string } | string | undefined;
      // An aborted request is an interruption, not a fault.
      if (typeof reason === 'object' && reason?.name === 'AbortError') return;
      // A DOM API that rejects with an Event (media, speech, decode) says
      // nothing in `message`; its type and target are the only clue.
      let message: string;
      if (typeof Event !== 'undefined' && reason instanceof Event) {
        const target = reason.target as { constructor?: { name?: string } } | null;
        message = `${target?.constructor?.name ?? 'Event'} · ${reason.type || 'error'}`;
      } else {
        message = typeof reason === 'object' ? (reason?.message ?? 'Unknown') : String(reason ?? 'Unknown');
      }
      report('PROMISE', message);
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  /* ---------------- Phase 3: live module feeds ----------------
     Fetching follows attention; see useModuleData. */
  useModuleData();

  /* ---------------- Phase 4: opening a module transforms the world ----------
     Bound to `expandedId` rather than focus, so merely rotating past a module
     does not tear the room apart. Closing returns to the world the user chose,
     never to whatever the last module happened to be. */
  useEffect(
    () =>
      useInteractionStore.subscribe(
        (s) => s.expandedId,
        (expandedId) => useEnvironmentStore.getState().applyModuleWorld(expandedId),
      ),
    [],
  );
  const inputMode = useSystemStore((s) => s.inputMode);

  const wantsCamera = useRef(false);

  /* ---------------- Capability probe ---------------- */
  useEffect(() => {
    const caps = detectCapabilities();
    setCapabilities(caps);
    if (!caps.webgl) preferences.app.mode = 'assistant';

    const store = useSystemStore.getState();
    store.setCapabilities(caps);
    initialiseSystem();

    store.pushLog('BOOT', 'NEXUS kernel initialising…');

    /* Probe the desktop bridge. Fire-and-forget: the result only enables extra
       capability, so a slow or absent bridge must never delay the boot. */
    void useDesktopStore
      .getState()
      .probe()
      .then(() => {
        const desktop = useDesktopStore.getState();
        if (desktop.status === 'ready') {
          store.pushLog('DESKTOP', `BRIDGE ONLINE · ${desktop.apps.length} applications`, 'ok');
        } else if (desktop.status === 'disabled') {
          store.pushLog('DESKTOP', 'BRIDGE OFFLINE · set NEXUS_DESKTOP_BRIDGE=1', 'info');
        }
      });
    store.pushLog('RENDER', `${caps.gpu} · ${caps.webgl2 ? 'WEBGL2' : 'WEBGL1'}`, caps.webgl ? 'ok' : 'warn');

    if (caps.reducedMotion) {
      store.pushLog('SYSTEM', 'Reduced motion honoured', 'warn');
    }
  }, []);

  /* ---------------- Hand tracking ---------------- */
  const { start: startTracking, stop: stopTracking } = useHandTracking({ onGesture: handleGesture });

  /* There is no ring to gesture at in Assistant mode — release the camera. */
  useEffect(() => {
    if (assistantMode) stopTracking();
  }, [assistantMode, stopTracking]);

  /* ---------------- Pointer fallback ----------------
     Always armed. Even with tracking running, the pointer remains a valid (if
     secondary) input — and it is the only thing that works if a hand leaves
     frame mid-task. */
  usePointerFallback({ enabled: entered && !assistantMode, onGesture: handleGesture });

  /* ---------------- Personal assistant: reminders and the daily briefing ---------------- */
  usePersonalAssistant(entered, { say: assistant.say, submit: assistant.submit });

  /* ---------------- Boot handoff ---------------- */
  const handleEnter = useCallback(
    async (useCamera: boolean) => {
      wantsCamera.current = useCamera;
      setEntered(true);

      const store = useSystemStore.getState();
      store.setPhase('ready');
      store.pushLog('BOOT', 'Environment online', 'ok');

      getAudioEngine().setVolume(preferences.audio.volume);

      // Passive wake-word listening. This must happen inside the entry gesture:
      // browsers refuse to start speech recognition otherwise, and the prompt
      // for microphone access has to be user-initiated.
      assistant.arm();

      if (useCamera && preferences.app.mode !== 'assistant') {
        // Fire and forget: the environment must not wait on a 7MB model.
        void startTracking();
      } else {
        store.setInputMode('pointer');
        store.pushLog('INPUT', 'Pointer mode selected');
      }
    },
    [startTracking, assistant],
  );

  /* ---------------- Global shortcuts ---------------- */
  useEffect(() => {
    if (!entered) return;

    const onKey = (e: KeyboardEvent) => {
      // Never hijack keys while the user is typing into the console.
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      // The setup screen owns the keyboard while it is open.
      if (useSettingsStore.getState().open) return;

      if (e.key === ',' && !e.metaKey && !e.ctrlKey) {
        useSettingsStore.getState().openSetup('settings');
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        toggleModuleIndex();
      } else if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey) {
        toggleHud();
      } else if (e.key === 'Escape') {
        if (preferences.hud.indexOpen) toggleModuleIndex();
        else assistant.interrupt();
      } else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey) {
        // Keyboard equivalent of the wake phrase.
        assistant.wake('manual');
      } else if (e.key.toLowerCase() === 't' && !e.metaKey && !e.ctrlKey) {
        // Keyboard equivalent of "Nexus, transform into a human shape" and
        // "return to spatial mode" — for working on the sequence without a mic.
        assistant.toggleForm();
      } else if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey) {
        // Assistant ↔ Immersive.
        preferences.app.mode = preferences.app.mode === 'assistant' ? 'immersive' : 'assistant';
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entered, assistant]);

  /* ---------------- No WebGL ----------------
     Assistant mode needs no GPU at all, so it is the fallback: the person
     still gets their assistant. Only an explicit Immersive request on a
     machine that cannot draw it shows the schematic explanation. */
  if (capabilities && !capabilities.webgl && !assistantMode) {
    return <WebGLFallback capabilities={capabilities} />;
  }

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-void-abyss">
      {/* The environment mounts as soon as the user commits, so the heavy
          chunk downloads while the boot exit animation is still playing. */}
      {entered && !assistantMode && (
        <SceneBoundary>
          <NexusCanvas reducedMotion={!!capabilities?.reducedMotion} />
        </SceneBoundary>
      )}

      {/* Assistant mode: no 3-D engine is loaded at all. */}
      {entered && assistantMode && (
        <AssistantMode
          onWake={() => assistant.wake('manual')}
          onInterrupt={assistant.interrupt}
          onSubmit={assistant.submit}
        />
      )}

      {/* Staged messages and firing reminders — in both modes. */}
      {entered && <AssistantOverlays />}

      {entered && hud.visible && !assistantMode && (
        <>
          <HudRoot
            onWake={() => assistant.wake('manual')}
            onInterrupt={assistant.interrupt}
            onSubmit={assistant.submit}
          />
          <ModuleIndex />
        </>
      )}

      {/* Outside the HUD gate on purpose: ⌘K must work even with the HUD
          hidden, since hiding the HUD is exactly when you want a keyboard-only
          way to reach the machine. */}
      {entered && <Launcher />}

      {/* Persistent hint for the hidden-HUD state */}
      {entered && !hud.visible && !assistantMode && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-20 -translate-x-1/2">
          <span className="value-mono text-nano tracking-[0.24em] text-chrome-4">H · RESTORE HUD</span>
        </div>
      )}

      {/* First run: setup comes before the boot sequence, which mounts — and
          plays its entrance — only once setup is finished or skipped. */}
      {setupDecided && setupOpen !== 'wizard' && (
        <BootSequence capabilities={capabilities} onEnter={handleEnter} />
      )}

      <AnimatePresence>{setupOpen && <SetupCenter key="setup" />}</AnimatePresence>

      {/* Screen-reader description of a fundamentally visual interface. */}
      <p className="sr-only">
        NEXUS spatial computing environment. Ten holographic modules orbit around you. Control
        them with hand gestures via your camera: swipe to rotate, pinch to select, hold a pinch to open, pull to expand,
        push to collapse, hold an open palm to freeze motion. Keyboard fallback: A and D rotate,
        W expands, S collapses, Space freezes, Tab opens the module index, H toggles the heads-up
        display. Press N or say “Nexus” to wake the assistant, then speak. Say “Nexus, transform
        into a human shape” or press T to have the interface take a human form; say “return to
        spatial mode” or press T again to restore the ring. Press forward slash to type a command
        instead. Current input mode: {inputMode}.
      </p>
    </main>
  );
}
