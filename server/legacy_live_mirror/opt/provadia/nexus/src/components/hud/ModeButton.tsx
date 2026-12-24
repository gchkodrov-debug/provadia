'use client';

/** Into Assistant mode: the personal assistant, without the 3-D environment. */

import { memo } from 'react';
import { motion } from 'framer-motion';

import { panelEntrance } from '@/config/motion';
import { preferences } from '@/stores/preferences';

export const ModeButton = memo(function ModeButton() {
  return (
    <motion.button
      type="button"
      onClick={() => {
        preferences.app.mode = 'assistant';
      }}
      {...panelEntrance('audio', 'right')}
      aria-label="Switch to Assistant mode"
      title="Assistant mode — light, no 3-D (M)"
      className="hud-panel focus-ring pointer-events-auto flex items-center gap-2 rounded-[3px] px-3 py-2 transition-colors hover:border-holo/30"
    >
      <span className="size-2 rounded-full bg-holo/70 shadow-[0_0_6px_#5aa9ff]" />
      <span className="label-micro text-holo/80">ASSISTANT</span>
    </motion.button>
  );
});
