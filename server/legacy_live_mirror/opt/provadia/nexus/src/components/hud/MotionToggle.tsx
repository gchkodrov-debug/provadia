'use client';

/**
 * Ambient motion switch.
 *
 * Idle drift is off by default — the ring holds still and only moves when
 * something moves it. This restores the floating quality for anyone who wants
 * it, without burying the choice in a settings panel that does not exist.
 *
 * Rendered as a horizon line that either sits flat or undulates, which shows
 * the actual consequence of the setting rather than naming it.
 */

import { memo } from 'react';
import { motion } from 'framer-motion';
import { useSnapshot } from 'valtio';

import { getAudioEngine } from '@/core/audio/AudioEngine';
import { preferences } from '@/stores/preferences';
import { useSystemStore } from '@/stores/useSystemStore';

export const MotionToggle = memo(function MotionToggle() {
  const { motion: prefs } = useSnapshot(preferences);
  // The two are exposed as one control: nobody wants floating cards against a
  // locked camera. Separate flags exist for tuning, not for the user.
  const enabled = prefs.cardFloat || prefs.cameraDrift;

  const toggle = () => {
    const next = !enabled;
    preferences.motion.cardFloat = next;
    preferences.motion.cameraDrift = next;
    getAudioEngine().play('select');
    useSystemStore
      .getState()
      .pushLog('MOTION', next ? 'Ambient drift enabled' : 'Ambient drift locked', 'info');
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={enabled ? 'Lock ambient motion' : 'Enable ambient motion'}
      aria-pressed={enabled}
      className="hud-panel focus-ring pointer-events-auto flex items-center gap-2.5 rounded-[3px] px-3 py-2 transition-colors hover:border-holo/30"
    >
      <svg width="22" height="12" viewBox="0 0 22 12" fill="none" aria-hidden>
        <motion.path
          d={enabled ? 'M1 6q4-4 7 0t7 0 6 0' : 'M1 6h20'}
          stroke={enabled ? 'var(--color-holo)' : 'var(--color-chrome-4)'}
          strokeWidth="1.2"
          strokeLinecap="round"
          animate={enabled ? { x: [0, -7, 0] } : { x: 0 }}
          transition={
            enabled
              ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.35 }
          }
        />
      </svg>
      <span className={`label-micro ${enabled ? 'text-holo/80' : 'text-chrome-4'}`}>
        {enabled ? 'DRIFT' : 'LOCKED'}
      </span>
    </button>
  );
});
