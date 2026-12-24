'use client';

/**
 * The way back into setup: a chip beside the audio and motion controls. Shows
 * an amber dot when something the assistant needs is missing, so an
 * unconfigured NEXUS says so instead of just failing quietly.
 */

import { memo } from 'react';
import { motion } from 'framer-motion';

import { panelEntrance } from '@/config/motion';
import { useSettingsStore } from '@/stores/useSettingsStore';

export const SetupButton = memo(function SetupButton() {
  const needsKey = useSettingsStore((s) => s.secrets !== null && !s.secrets.GEMINI_API_KEY.set);

  return (
    <motion.button
      type="button"
      onClick={() => useSettingsStore.getState().openSetup('settings', needsKey ? 'intelligence' : undefined)}
      {...panelEntrance('audio', 'right')}
      aria-label="Open setup"
      title="Setup ( , )"
      className="hud-panel focus-ring pointer-events-auto flex items-center gap-2 rounded-[3px] px-3 py-2 transition-colors hover:border-holo/30"
    >
      <span className="relative grid size-3 place-items-center">
        <span className="size-2 rounded-full border border-holo/70" />
        {needsKey && <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-alert shadow-[0_0_6px_#ff8b3d]" />}
      </span>
      <span className={`label-micro ${needsKey ? 'text-alert' : 'text-holo/80'}`}>SETUP</span>
    </motion.button>
  );
});
