'use client';

/**
 * Typed command console.
 *
 * Voice is the primary channel, but it cannot be the only one:
 *
 *  - Web Speech is unsupported in Firefox and Safari, and unavailable on any
 *    page without microphone permission.
 *  - Screen-reader and motor-impaired users need a keyboard path to every
 *    action the voice layer exposes.
 *  - Quiet rooms exist.
 *
 * It routes through exactly the same `submit()` as speech, so there is one turn
 * pipeline regardless of how the words arrived.
 *
 * Opened with "/" — the convention everywhere else, and it never collides with
 * the single-letter Phase 1 shortcuts because those are ignored while an input
 * has focus.
 */

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { useAssistantStore } from '@/stores/useAssistantStore';

const SUGGESTIONS = [
  'Open Stocks',
  'Rotate left',
  'Explain this',
  'Latest AI news',
  'How is Nvidia today?',
  "What's on my calendar?",
  'Search YouTube for spatial computing',
  'Explain MCP',
];

interface AssistantConsoleProps {
  onSubmit: (text: string) => void;
  onWake: () => void;
  /** Always shown — Assistant mode, where typing is a first-class input. */
  alwaysOpen?: boolean;
}

export const AssistantConsole = memo(function AssistantConsole({
  onSubmit,
  onWake,
  alwaysOpen = false,
}: AssistantConsoleProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [hintIndex, setHintIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const micUnavailable = useAssistantStore((s) => s.micUnavailable);

  /* ---- Open / close ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === '/' && !typing) {
        e.preventDefault();
        setOpen(true);
        // Focus after paint, or the "/" lands in the field.
        requestAnimationFrame(() => inputRef.current?.focus());
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
        setValue('');
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  /* Rotate the placeholder so the command vocabulary is discoverable. */
  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(
      () => setHintIndex((i) => (i + 1) % SUGGESTIONS.length),
      3200,
    );
    return () => window.clearInterval(id);
  }, [open]);

  const submit = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      onWake();
      onSubmit(clean);
      setValue('');
    },
    [onSubmit, onWake],
  );

  const visible = alwaysOpen || open || micUnavailable;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto w-[min(560px,88vw)]"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(value);
            }}
            className="hud-panel flex items-center gap-3 rounded-[3px] px-3.5 py-2.5"
          >
            <span className="value-mono shrink-0 text-nano tracking-[0.2em] text-holo/70">
              NEXUS
            </span>
            <span className="h-3.5 w-px bg-chrome-5" />

            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={SUGGESTIONS[hintIndex]}
              spellCheck={false}
              autoComplete="off"
              aria-label="Type a command for NEXUS"
              className="min-w-0 flex-1 bg-transparent text-tiny text-chrome-white outline-none placeholder:text-chrome-4"
            />

            <button
              type="submit"
              disabled={!value.trim()}
              className="focus-ring shrink-0 rounded-[2px] border border-holo/30 px-2.5 py-1 value-mono text-nano tracking-[0.16em] text-holo transition-colors enabled:hover:border-holo/60 enabled:hover:text-holo-bright disabled:opacity-30"
            >
              SEND
            </button>

            {!micUnavailable && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setValue('');
                }}
                aria-label="Close console"
                className="focus-ring shrink-0 value-mono text-nano tracking-[0.16em] text-chrome-4 transition-colors hover:text-chrome-2"
              >
                ESC
              </button>
            )}
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
