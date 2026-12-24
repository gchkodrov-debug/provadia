'use client';

/**
 * TOP RIGHT — Clock · Date
 *
 * The most-glanced element in any OS, so it gets the largest type in the HUD
 * and the tightest alignment. Seconds are rendered in a dimmer weight so the
 * eye lands on hours:minutes first.
 *
 * Time is resolved client-side after mount to avoid a hydration mismatch — the
 * server has no idea what timezone you are in.
 */

import { memo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

import { Divider, Label, Panel, StatusDot } from './primitives';
import { panelEntrance } from '@/config/motion';

const pad = (n: number) => String(n).padStart(2, '0');

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const ChronoPanel = memo(function ChronoPanel() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    // Align the tick to the top of the next second so the clock never stutters.
    let interval: number;
    const timeout = window.setTimeout(() => {
      setNow(new Date());
      interval = window.setInterval(() => setNow(new Date()), 1000);
    }, 1000 - (Date.now() % 1000));

    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  const uptime = useUptime();

  return (
    <motion.div
      {...panelEntrance('chrono', 'right')}
      className="pointer-events-none w-[186px]"
    >
      <Panel corner="tr">
        <div className="flex items-baseline justify-end gap-1">
          <span className="value-mono text-[30px] font-light leading-none tracking-tight text-chrome-white tabular-nums">
            {now ? `${pad(now.getHours())}:${pad(now.getMinutes())}` : '--:--'}
          </span>
          <span className="value-mono text-tiny leading-none text-holo/80 tabular-nums">
            {now ? pad(now.getSeconds()) : '--'}
          </span>
        </div>

        <Divider className="my-2.5" />

        <div className="flex items-baseline justify-between">
          <Label>DATE</Label>
          <span className="value-mono text-tiny text-chrome-1">
            {now
              ? `${DAYS[now.getDay()]} ${pad(now.getDate())} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`
              : '—'}
          </span>
        </div>

        <div className="mt-1.5 flex items-baseline justify-between">
          <Label>UPTIME</Label>
          <span className="value-mono text-tiny text-chrome-2 tabular-nums">{uptime}</span>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5">
          <StatusDot tone="active" pulse />
          <span className="label-micro text-holo/70">SESSION ACTIVE</span>
          <span className="ml-auto label-micro">
            {now
              ? `UTC${now.getTimezoneOffset() > 0 ? '-' : '+'}${pad(Math.abs(now.getTimezoneOffset() / 60))}`
              : '—'}
          </span>
        </div>
      </Panel>
    </motion.div>
  );
});

/** Session uptime as HH:MM:SS. */
function useUptime() {
  const [start] = useState(() => Date.now());
  const [text, setText] = useState('00:00:00');

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = Math.floor((Date.now() - start) / 1000);
      setText(`${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`);
    }, 1000);
    return () => window.clearInterval(id);
  }, [start]);

  return text;
}
