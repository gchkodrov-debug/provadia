'use client';

/**
 * BOTTOM LEFT — System Log
 *
 * A real log, not decoration: every gesture, quality change, tracking event and
 * fault is written here. It is the one place in the interface where the system
 * explains itself in words.
 *
 * Entries enter from below and fade with age, so the newest line is always the
 * brightest — readable peripherally without ever demanding attention.
 */

import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { useSystemStore, type LogLevel } from '@/stores/useSystemStore';
import { Label, Panel, StatusDot } from './primitives';
import { panelEntrance } from '@/config/motion';

const levelColor: Record<LogLevel, string> = {
  info: 'text-chrome-2',
  ok: 'text-holo-bright',
  warn: 'text-alert',
  gesture: 'text-flux',
};

const channelColor: Record<LogLevel, string> = {
  info: 'text-chrome-4',
  ok: 'text-holo/60',
  warn: 'text-alert/60',
  gesture: 'text-flux/60',
};

export const LogPanel = memo(function LogPanel() {
  const log = useSystemStore((s) => s.log);

  return (
    <motion.div
      {...panelEntrance('log', 'down')}
      className="pointer-events-none w-[338px]"
    >
      <Panel corner="bl">
        <div className="mb-2 flex items-center gap-2">
          <StatusDot tone="active" pulse />
          <Label>SYSTEM LOG</Label>
          <span className="ml-auto label-micro tabular-nums">{log.length.toString().padStart(2, '0')}</span>
        </div>

        <div className="flex flex-col justify-end gap-[3px] min-h-[104px]">
          <AnimatePresence initial={false} mode="popLayout">
            {log.map((entry, i) => {
              // Older lines recede — the log has depth, like everything else.
              const age = log.length - 1 - i;
              const opacity = Math.max(0.28, 1 - age * 0.14);

              return (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, x: -10, filter: 'blur(3px)' }}
                  animate={{ opacity, x: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: 6, height: 0, filter: 'blur(3px)' }}
                  transition={{ type: 'spring', stiffness: 480, damping: 38, mass: 0.6 }}
                  className="flex items-baseline gap-2 overflow-hidden whitespace-nowrap"
                >
                  <span className="value-mono text-nano text-chrome-4 tabular-nums">{entry.time}</span>
                  <span className={`value-mono text-nano tracking-[0.12em] ${channelColor[entry.level]}`}>
                    {entry.channel.padEnd(9, ' ')}
                  </span>
                  <span className={`value-mono text-nano ${levelColor[entry.level]}`}>
                    {entry.message}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {log.length === 0 && (
            <span className="value-mono text-nano text-chrome-4">AWAITING SYSTEM EVENTS…</span>
          )}
        </div>
      </Panel>
    </motion.div>
  );
});
