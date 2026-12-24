'use client';

/**
 * The only interactive chrome in the HUD.
 *
 * Audio is ambient and continuous, so it needs a permanent, unambiguous kill
 * switch. Rendered as a level meter rather than a speaker icon — it matches the
 * instrument language of the rest of the interface, and the animated bars make
 * the on/off state readable without a label.
 */

import { memo } from 'react';
import { motion } from 'framer-motion';

import { getAudioEngine } from '@/core/audio/AudioEngine';
import { useSystemStore } from '@/stores/useSystemStore';
import { panelEntrance } from '@/config/motion';

const BARS = [0.45, 0.85, 0.6, 1, 0.7];

export const AudioToggle = memo(function AudioToggle() {
  const enabled = useSystemStore((s) => s.audioEnabled);
  const setEnabled = useSystemStore((s) => s.setAudioEnabled);

  const toggle = () => {
    const engine = getAudioEngine();
    const next = !enabled;
    engine.setEnabled(next);
    setEnabled(next);
    useSystemStore.getState().pushLog('AUDIO', next ? 'Ambience enabled' : 'Ambience muted', next ? 'ok' : 'info');
  };

  return (
    <motion.button
      type="button"
      onClick={toggle}
      {...panelEntrance('audio', 'right')}
      aria-label={enabled ? 'Mute ambient audio' : 'Enable ambient audio'}
      aria-pressed={enabled}
      className="hud-panel focus-ring pointer-events-auto flex items-center gap-2.5 rounded-[3px] px-3 py-2 transition-colors hover:border-holo/30"
    >
      <span className="flex h-3 items-end gap-[2px]">
        {BARS.map((h, i) => (
          <motion.span
            key={i}
            className={`w-[2px] rounded-[0.5px] ${enabled ? 'bg-holo' : 'bg-chrome-4'}`}
            animate={
              enabled
                ? { height: [`${h * 40}%`, `${h * 100}%`, `${h * 55}%`] }
                : { height: '22%' }
            }
            transition={
              enabled
                ? { duration: 1.6 + i * 0.23, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
                : { duration: 0.3 }
            }
          />
        ))}
      </span>
      <span className={`label-micro ${enabled ? 'text-holo/80' : 'text-chrome-4'}`}>
        {enabled ? 'AMBIENT' : 'MUTED'}
      </span>
    </motion.button>
  );
});
