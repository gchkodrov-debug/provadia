'use client';

/**
 * NEXUS — Module Data Lifecycle
 *
 * Fetching follows attention. A module requests its feed when it comes into
 * view and keeps it warm while it stays there; a module facing away from the
 * user costs nothing.
 *
 * `system` and `music` are local instruments rather than remote feeds, so they
 * are sampled on their own clocks here rather than going through the store's
 * HTTP path.
 */

import { useEffect } from 'react';

import { MODULES, type ModuleId } from '@/config/modules';
import { REFRESH_INTERVAL } from '@/config/sources';
import { SystemMonitor } from '@/core/data/system';
import { getMusicEngine } from '@/core/data/MusicEngine';
import type { MusicData, SystemData } from '@/core/data/types';
import { requestLocation, useDataStore } from '@/stores/useDataStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { useSystemStore } from '@/stores/useSystemStore';

/** Modules kept warm regardless of focus — cheap, and the HUD reads them. */
const ALWAYS_WARM: ModuleId[] = ['weather', 'system'];

/**
 * Which modules deserve a fetch right now: whatever is expanded, whatever is at
 * the front of the ring, and its immediate neighbours — so rotating one slot
 * never lands on a loading spinner.
 */
const attentionSet = (focusIndex: number, expandedId: ModuleId | null): Set<ModuleId> => {
  const ids = new Set<ModuleId>(ALWAYS_WARM);
  if (expandedId) ids.add(expandedId);

  const n = MODULES.length;
  for (const offset of [0, 1, -1]) {
    const module = MODULES[(focusIndex + offset + n) % n];
    if (module) ids.add(module.id);
  }
  return ids;
};

export function useModuleData() {
  /* ---------------- Remote feeds ---------------- */
  useEffect(() => {
    /* Ask for the device's position only if the person allowed it in setup —
       once settings have loaded, never before. */
    const askIfAllowed = () => {
      const st = useSettingsStore.getState();
      if (st.loaded && st.settings.location.useDevice) requestLocation();
    };
    if (useSettingsStore.getState().loaded) askIfAllowed();
    const stopWaiting = useSettingsStore.subscribe((st, prev) => {
      if (st.loaded && !prev.loaded) askIfAllowed();
    });

    const pump = () => {
      // A hidden tab fetches nothing; the return refreshes at once.
      if (document.visibilityState === 'hidden') return;
      const { focusIndex, expandedId } = useInteractionStore.getState();
      const refresh = useDataStore.getState().refresh;
      for (const id of attentionSet(focusIndex, expandedId)) void refresh(id);
    };

    pump();

    // One timer for everything. Each module's own TTL decides whether a tick
    // actually results in a request, so this is a scheduler, not a poller.
    const interval = window.setInterval(pump, 15_000);
    document.addEventListener('visibilitychange', pump);

    const unsubscribe = useInteractionStore.subscribe(
      (s) => `${s.focusIndex}|${s.expandedId}`,
      () => pump(),
    );

    return () => {
      stopWaiting();
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', pump);
      unsubscribe();
    };
  }, []);

  /* ---------------- System telemetry ---------------- */
  useEffect(() => {
    const monitor = new SystemMonitor();
    void monitor.start();

    const tick = () => {
      const sys = useSystemStore.getState();
      const caps = sys.capabilities;

      const data: SystemData = monitor.sample({
        gpu: caps?.gpu ?? 'UNKNOWN',
        vendor: caps?.vendor ?? 'UNKNOWN',
        webgl2: !!caps?.webgl2,
        webgl: !!caps?.webgl,
        fps: sys.fps,
        frameTime: sys.frameTime,
        drawCalls: sys.drawCalls,
        triangles: sys.triangles,
        deviceMemory: caps?.memory ?? 0,
        cores: caps?.cores ?? navigator.hardwareConcurrency ?? 4,
      });

      useDataStore.getState().set('system', {
        status: 'ready',
        data,
        source: 'Device telemetry',
        fetchedAt: Date.now(),
      });
    };

    tick();
    const interval = window.setInterval(tick, REFRESH_INTERVAL.system * 1000);

    return () => {
      window.clearInterval(interval);
      monitor.stop();
    };
  }, []);

  /* ---------------- Music ---------------- */
  useEffect(() => {
    const engine = getMusicEngine();

    const publish = () => {
      const state = engine.state;
      const data: MusicData = {
        tracks: state.tracks,
        current: state.current,
        playing: state.playing,
        position: state.position,
        spectrum: engine.spectrum,
        output: 'SPATIAL',
      };
      useDataStore.getState().set('music', {
        status: 'ready',
        data,
        source: 'Web Audio',
        fetchedAt: Date.now(),
      });
    };

    publish();

    // Republish at 2Hz. The spectrum itself is a live Float32Array read every
    // frame by the visualiser — this only refreshes the discrete transport
    // state that React needs.
    const interval = window.setInterval(publish, 500);
    return () => window.clearInterval(interval);
  }, []);
}
