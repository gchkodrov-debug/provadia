'use client';

/**
 * NEXUS — Assistant overlays
 *
 * Shown in both modes, over everything:
 *
 *  CONFIRM    A message NEXUS has staged: the app, who it goes to (name and
 *             masked number, resolved on this machine), and the exact text.
 *             It goes nowhere until Send — or "yes" — and expires in two
 *             minutes if neither comes.
 *  REMINDERS  Reminders that have gone off, with Done and Snooze.
 */

import { memo, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { ease } from '@/config/motion';
import { executePending } from '@/core/ai/AssistantCommands';
import { useAssistantDataStore } from '@/stores/useAssistantDataStore';
import { useAssistantStore } from '@/stores/useAssistantStore';
import { PENDING_TTL_MS, usePendingStore } from '@/stores/usePendingStore';

const GLASS = {
  background: 'linear-gradient(165deg, rgba(14, 20, 46, 0.94), rgba(6, 9, 22, 0.94))',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
  boxShadow: '0 0 0 1px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.08), 0 40px 90px -30px rgba(0,0,0,0.9)',
} as const;

const APP_LABEL = { whatsapp: 'WHATSAPP', imessage: 'IMESSAGE' } as const;
const APP_ACCENT = { whatsapp: '#25d366', imessage: '#5aa9ff' } as const;

export const AssistantOverlays = memo(function AssistantOverlays() {
  return (
    <div data-no-scene-input className="pointer-events-none fixed inset-0 z-[45]">
      <ConfirmCard />
      <ReminderToasts />
    </div>
  );
});

function ConfirmCard() {
  const pending = usePendingStore((s) => s.pending);
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(PENDING_TTL_MS);

  useEffect(() => {
    if (!pending) return;
    const t = window.setInterval(() => {
      const remaining = PENDING_TTL_MS - (Date.now() - pending.stagedAt);
      setLeft(remaining);
      if (remaining <= 0) usePendingStore.getState().clear();
    }, 1000);
    return () => window.clearInterval(t);
  }, [pending]);

  const send = async () => {
    if (!pending) return;
    setBusy(true);
    const r = await executePending(pending);
    setBusy(false);
    useAssistantStore.getState().pushAction(r.summary);
  };

  return (
    <AnimatePresence>
      {pending && (
        <motion.div
          key={pending.id}
          initial={{ opacity: 0, y: 24, scale: 0.97, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: 12, filter: 'blur(8px)', transition: { duration: 0.3 } }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="pointer-events-auto absolute left-1/2 top-[18%] w-[min(460px,90vw)] -translate-x-1/2 overflow-hidden rounded-2xl"
          style={GLASS}
          role="dialog"
          aria-label="Confirm message"
        >
          <div className="absolute left-0 top-0 h-full w-[3px]" style={{ background: APP_ACCENT[pending.app] }} />
          <div className="px-6 pb-5 pt-5">
            <div className="flex items-center justify-between">
              <span className="value-mono text-[10.5px] tracking-[0.3em]" style={{ color: APP_ACCENT[pending.app] }}>
                {APP_LABEL[pending.app]} · READY TO SEND
              </span>
              <span className="value-mono text-[10px] tabular-nums tracking-[0.16em] text-chrome-3">
                {Math.max(0, Math.ceil(left / 1000))}s
              </span>
            </div>
            <div className="mt-3 text-[13px] text-chrome-2">
              To <span className="text-[15px] text-chrome-white">{pending.recipient}</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap rounded-xl border border-white/[0.07] bg-black/30 px-4 py-3 text-[15px] leading-relaxed text-chrome-white">
              {pending.text}
            </p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-[12px] text-chrome-3">Say “send it”, or press Send.</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => usePendingStore.getState().clear()}
                  disabled={busy}
                  className="value-mono rounded-lg border border-white/10 px-4 py-2 text-[11px] tracking-[0.2em] text-chrome-2 transition-colors hover:border-white/25 hover:text-chrome-white"
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={() => void send()}
                  disabled={busy}
                  className="value-mono rounded-lg border px-5 py-2 text-[11px] tracking-[0.2em] text-chrome-white transition-colors disabled:opacity-50"
                  style={{ borderColor: `${APP_ACCENT[pending.app]}99`, background: `${APP_ACCENT[pending.app]}26` }}
                  autoFocus
                >
                  {busy ? 'SENDING…' : 'SEND'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ReminderToasts() {
  const firing = useAssistantDataStore((s) => s.firing);
  return (
    <div className="absolute right-6 top-24 flex w-[340px] flex-col gap-3">
      <AnimatePresence initial={false}>
        {firing.map((r) => (
          <motion.div
            key={r.id + r.due}
            layout
            initial={{ opacity: 0, x: 60, filter: 'blur(8px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: 40, transition: { duration: 0.3, ease: ease.exit } }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="pointer-events-auto overflow-hidden rounded-xl"
            style={GLASS}
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-gold via-gold/60 to-transparent" />
            <div className="px-5 py-4">
              <div className="value-mono text-[10px] tracking-[0.3em] text-gold">REMINDER</div>
              <p className="mt-1.5 text-[15px] leading-snug text-chrome-white">{r.text}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => useAssistantDataStore.getState().dismissFiring(r.id)}
                  className="value-mono rounded-md border border-gold/40 bg-gold/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-chrome-white hover:bg-gold/20"
                >
                  DONE
                </button>
                <button
                  type="button"
                  onClick={() => void useAssistantDataStore.getState().snooze(r.id, 10)}
                  className="value-mono rounded-md border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-chrome-2 hover:text-chrome-white"
                >
                  SNOOZE 10M
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
