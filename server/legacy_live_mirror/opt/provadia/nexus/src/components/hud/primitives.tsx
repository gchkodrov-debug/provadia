'use client';

/**
 * NEXUS — HUD Primitives
 *
 * The HUD's entire vocabulary. Six small components, reused everywhere, which
 * is what makes four independent panels read as one instrument rather than four
 * widgets.
 *
 * Design rules encoded here:
 *  - Labels are always uppercase mono at nano size with wide tracking.
 *  - Values are always tabular figures, so numbers never reflow as they change.
 *  - Orange appears only via `tone="warn"`.
 */

import { memo, type ReactNode } from 'react';

export type Tone = 'default' | 'active' | 'warn' | 'muted';

const toneText: Record<Tone, string> = {
  default: 'text-chrome-1',
  active: 'text-holo-bright',
  warn: 'text-alert',
  muted: 'text-chrome-3',
};

const toneDot: Record<Tone, string> = {
  default: 'bg-chrome-2',
  active: 'bg-holo',
  warn: 'bg-alert',
  muted: 'bg-chrome-4',
};

/* ------------------------------------------------------------------ */

export const Panel = memo(function Panel({
  children,
  className = '',
  corner = 'tl',
}: {
  children: ReactNode;
  className?: string;
  /** Which corner gets the industrial notch */
  corner?: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const notch: Record<string, string> = {
    tl: 'before:top-0 before:left-0 before:border-t before:border-l',
    tr: 'before:top-0 before:right-0 before:border-t before:border-r',
    bl: 'before:bottom-0 before:left-0 before:border-b before:border-l',
    br: 'before:bottom-0 before:right-0 before:border-b before:border-r',
  };

  return (
    <div
      className={`hud-panel relative rounded-[3px] px-3.5 py-3
        before:absolute before:size-3 before:border-holo/45 before:content-['']
        ${notch[corner]} ${className}`}
    >
      {children}
    </div>
  );
});

/* ------------------------------------------------------------------ */

export const Label = memo(function Label({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`label-micro ${className}`}>{children}</span>;
});

/* ------------------------------------------------------------------ */

export const Row = memo(function Row({
  label,
  value,
  tone = 'default',
  suffix,
}: {
  label: string;
  value: ReactNode;
  tone?: Tone;
  suffix?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <Label>{label}</Label>
      <span className={`value-mono text-tiny ${toneText[tone]}`}>
        {value}
        {suffix ? <span className="ml-0.5 text-chrome-3">{suffix}</span> : null}
      </span>
    </div>
  );
});

/* ------------------------------------------------------------------ */

export const StatusDot = memo(function StatusDot({
  tone = 'default',
  pulse = false,
}: {
  tone?: Tone;
  pulse?: boolean;
}) {
  return (
    <span className="relative inline-flex size-1.5 shrink-0">
      <span className={`absolute inset-0 rounded-full ${toneDot[tone]}`} />
      {pulse && (
        <span
          className={`absolute inset-0 animate-ping rounded-full ${toneDot[tone]} opacity-60`}
          style={{ animationDuration: '2.2s' }}
        />
      )}
    </span>
  );
});

/* ------------------------------------------------------------------ */

/**
 * Segmented bar. Discrete segments rather than a continuous fill — it reads as
 * an instrument, and it makes small changes legible at a glance.
 */
export const Meter = memo(function Meter({
  value,
  segments = 16,
  tone = 'active',
}: {
  /** 0..1 */
  value: number;
  segments?: number;
  tone?: Tone;
}) {
  const filled = Math.round(Math.max(0, Math.min(1, value)) * segments);

  return (
    <div className="flex items-center gap-[2px]" aria-hidden>
      {Array.from({ length: segments }, (_, i) => {
        const on = i < filled;
        return (
          <span
            key={i}
            className={`h-2 w-[3px] rounded-[0.5px] transition-[background-color,opacity] duration-200 ${
              on ? toneDot[tone] : 'bg-chrome-5'
            }`}
            style={{ opacity: on ? 0.45 + (i / segments) * 0.55 : 0.5 }}
          />
        );
      })}
    </div>
  );
});

/* ------------------------------------------------------------------ */

export const Divider = memo(function Divider({ className = '' }: { className?: string }) {
  return <div className={`hairline h-px w-full ${className}`} />;
});
