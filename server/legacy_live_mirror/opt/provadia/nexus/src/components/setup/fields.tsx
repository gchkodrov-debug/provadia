'use client';

/**
 * NEXUS — Setup field primitives
 *
 * The handful of controls every setup section is built from. They share one
 * look (dark glass, mono labels, the holo accent) and one behaviour: anything
 * that talks to a service shows its result in a sentence underneath, in the
 * colour of the outcome.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import type { SecretKey } from '@/config/settings';
import { useSettingsStore, type TestResult } from '@/stores/useSettingsStore';

export const inputClass =
  'w-full rounded-lg border border-white/10 bg-black/35 px-3.5 py-2.5 text-[14px] text-chrome-white outline-none transition-colors placeholder:text-chrome-4 focus:border-holo/60 focus:bg-black/50 disabled:opacity-50';

export const buttonClass =
  'value-mono inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-[11px] tracking-[0.2em] transition-colors disabled:cursor-not-allowed disabled:opacity-40';

export const primaryButton = `${buttonClass} border-holo/50 bg-holo/15 text-chrome-white hover:border-holo hover:bg-holo/25`;
export const quietButton = `${buttonClass} border-white/10 bg-white/[0.03] text-chrome-2 hover:border-white/25 hover:text-chrome-white`;

/* ------------------------------------------------------------------ */

export function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-4">
      <span className="value-mono text-[10.5px] tracking-[0.26em] text-chrome-2">{children}</span>
      {hint && <span className="text-[12px] text-chrome-3">{hint}</span>}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-white/[0.07] bg-white/[0.025] p-5 ${className}`}>{children}</div>
  );
}

/** "How to get it" — numbered, with links that open in a new tab. */
export function Steps({ steps }: { steps: ReactNode[] }) {
  return (
    <ol className="space-y-2.5">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-3 text-[13.5px] leading-relaxed text-chrome-1">
          <span className="value-mono mt-[3px] grid size-5 shrink-0 place-items-center rounded-full border border-holo/35 text-[10px] text-holo-bright">
            {i + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function Link({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-holo-bright underline decoration-holo/40 underline-offset-4 transition-colors hover:text-chrome-white hover:decoration-holo"
    >
      {children}
    </a>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="value-mono rounded bg-black/40 px-1.5 py-0.5 text-[12px] text-flux-bright">{children}</code>;
}

/** The outcome of a test or a save, in a sentence, in its colour. */
export function ResultLine({ result }: { result: TestResult | null }) {
  return (
    <AnimatePresence mode="wait">
      {result && (
        <motion.p
          key={result.message}
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={`mt-2.5 flex items-start gap-2 text-[13px] leading-snug ${result.ok ? 'text-flux-bright' : 'text-alert-bright'}`}
        >
          <span className="mt-[5px] size-1.5 shrink-0 rounded-full" style={{ background: result.ok ? '#4fd6e8' : '#ff8b3d' }} />
          {result.message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function StatusPill({ set, hint, optional }: { set: boolean; hint?: string; optional?: boolean }) {
  return (
    <span
      className={`value-mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] tracking-[0.18em] ${
        set
          ? 'border-flux/40 bg-flux/10 text-flux-bright'
          : optional
            ? 'border-white/10 text-chrome-3'
            : 'border-alert/40 bg-alert/10 text-alert-bright'
      }`}
    >
      <span className="size-1.5 rounded-full" style={{ background: set ? '#4fd6e8' : optional ? '#5b687d' : '#ff8b3d' }} />
      {set ? `SET${hint ? ` · ${hint}` : ''}` : optional ? 'OPTIONAL' : 'NOT SET'}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Secret field                                                        */
/* ------------------------------------------------------------------ */

interface SecretFieldProps {
  name: SecretKey;
  label: string;
  placeholder?: string;
  /** Which `/api/settings/test` kind validates it. */
  test?: string;
  /** Extra value sent with the test (e.g. the Instagram account id). */
  testExtra?: () => string | undefined;
  optional?: boolean;
  /** Plain text rather than masked — for URLs and ids. */
  plain?: boolean;
}

/**
 * A key, token or private URL. Never pre-filled: the browser does not know the
 * stored value and never will. Shows whether one is set, lets you test what you
 * typed before saving, and saves only on an explicit click.
 */
export function SecretField({ name, label, placeholder, test, testExtra, optional, plain }: SecretFieldProps) {
  const status = useSettingsStore((s) => s.secrets?.[name]);
  const writable = useSettingsStore((s) => s.writable);
  const [value, setValue] = useState('');
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState<'test' | 'save' | 'clear' | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);

  const runTest = async () => {
    if (!test) return;
    setBusy('test');
    setResult(await useSettingsStore.getState().test(test, { value: value || undefined, extra: testExtra?.() }));
    setBusy(null);
  };

  const save = async (next: string, kind: 'save' | 'clear') => {
    setBusy(kind);
    const r = await useSettingsStore.getState().save({ secrets: { [name]: next } });
    setBusy(null);
    if (!r.ok) {
      setResult({ ok: false, message: r.error ?? 'Could not save.' });
      return;
    }
    setValue('');
    if (kind === 'clear') {
      setResult({ ok: true, message: 'Removed.' });
    } else if (test) {
      // Saved — confirm it works with what is now stored.
      setResult(await useSettingsStore.getState().test(test, { extra: testExtra?.() }));
    } else {
      setResult({ ok: true, message: 'Saved.' });
    }
  };

  return (
    <div>
      <Label hint={<StatusPill set={!!status?.set} hint={status?.hint} optional={optional} />}>{label}</Label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type={plain || reveal ? 'text' : 'password'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && value.trim()) void save(value.trim(), 'save');
            }}
            placeholder={status?.set ? 'Paste a new value to replace it' : placeholder}
            autoComplete="off"
            spellCheck={false}
            disabled={!writable}
            className={`${inputClass} ${plain ? '' : 'pr-16'} font-mono`}
          />
          {!plain && value && (
            <button
              type="button"
              onClick={() => setReveal((r) => !r)}
              className="value-mono absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-[9.5px] tracking-[0.18em] text-chrome-3 hover:text-chrome-white"
            >
              {reveal ? 'HIDE' : 'SHOW'}
            </button>
          )}
        </div>
        {test && (
          <button type="button" onClick={runTest} disabled={busy !== null || (!value && !status?.set)} className={quietButton}>
            {busy === 'test' ? 'TESTING…' : 'TEST'}
          </button>
        )}
        <button
          type="button"
          onClick={() => void save(value.trim(), 'save')}
          disabled={!writable || busy !== null || !value.trim()}
          className={primaryButton}
        >
          {busy === 'save' ? 'SAVING…' : 'SAVE'}
        </button>
        {status?.set && (
          <button
            type="button"
            onClick={() => void save('', 'clear')}
            disabled={!writable || busy !== null}
            className={quietButton}
            title="Remove the stored value"
          >
            ×
          </button>
        )}
      </div>
      <ResultLine result={result} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Simple controls                                                     */
/* ------------------------------------------------------------------ */

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-4 rounded-lg p-1 text-left transition-opacity disabled:opacity-50"
    >
      <span
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors ${
          checked ? 'border-holo/60 bg-holo/40' : 'border-white/15 bg-white/[0.05]'
        }`}
      >
        <motion.span
          className="absolute top-[3px] size-4 rounded-full bg-chrome-white shadow"
          animate={{ left: checked ? 23 : 3 }}
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        />
      </span>
      <span>
        <span className="block text-[14px] text-chrome-white">{label}</span>
        {description && <span className="mt-0.5 block text-[12.5px] leading-snug text-chrome-3">{description}</span>}
      </span>
    </button>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  disabled,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="inline-flex rounded-lg border border-white/10 bg-black/30 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          disabled={disabled}
          onClick={() => onChange(o.id)}
          className={`value-mono relative rounded-md px-4 py-1.5 text-[11px] tracking-[0.18em] transition-colors ${
            value === o.id ? 'text-chrome-white' : 'text-chrome-3 hover:text-chrome-1'
          }`}
        >
          {value === o.id && (
            <motion.span layoutId={`seg-${options.map((x) => x.id).join('')}`} className="absolute inset-0 rounded-md bg-holo/25" />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/** A set of on/off chips — feeds, leagues, regions. */
export function ChipPicker({
  items,
  selected,
  onToggle,
  disabled,
}: {
  items: { id: string; label: string; sub?: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => {
        const on = selected.includes(it.id);
        return (
          <button
            key={it.id}
            type="button"
            disabled={disabled}
            onClick={() => onToggle(it.id)}
            className={`group rounded-lg border px-3 py-2 text-left transition-colors ${
              on ? 'border-holo/55 bg-holo/15' : 'border-white/10 bg-white/[0.02] hover:border-white/25'
            }`}
          >
            <span className={`value-mono flex items-center gap-2 text-[10.5px] tracking-[0.18em] ${on ? 'text-chrome-white' : 'text-chrome-2'}`}>
              <span
                className={`grid size-3.5 place-items-center rounded-[4px] border text-[9px] ${
                  on ? 'border-holo bg-holo text-void-abyss' : 'border-white/25'
                }`}
              >
                {on ? '✓' : ''}
              </span>
              {it.label}
            </span>
            {it.sub && <span className="mt-0.5 block pl-[22px] text-[11.5px] text-chrome-3">{it.sub}</span>}
          </button>
        );
      })}
    </div>
  );
}

/**
 * A list of ticker symbols as removable chips, with an input to add more and
 * a check that resolves each one against the live quote service.
 */
export function SymbolEditor({
  symbols,
  onChange,
  placeholder = 'Add a symbol, e.g. AAPL or RELIANCE.NS',
  disabled,
}: {
  symbols: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});

  const add = () => {
    const parts = draft
      .split(/[\s,]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    if (!parts.length) return;
    onChange([...symbols, ...parts.filter((p) => !symbols.includes(p))].slice(0, 24));
    setDraft('');
  };

  const check = async () => {
    setBusy(true);
    const r = await useSettingsStore.getState().test('symbols', { symbols });
    setBusy(false);
    setResult(r);
    const detail = (r.detail ?? []) as { symbol: string; found: boolean; name?: string }[];
    setNames(Object.fromEntries(detail.filter((d) => d.found).map((d) => [d.symbol, d.name ?? ''])));
  };

  return (
    <div>
      <div className="flex min-h-[46px] flex-wrap gap-2 rounded-lg border border-white/10 bg-black/30 p-2">
        {symbols.map((s) => (
          <span
            key={s}
            className="value-mono inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.05] py-1 pl-2.5 pr-1 text-[11.5px] tracking-[0.08em] text-chrome-white"
            title={names[s]}
          >
            {s}
            {names[s] && <span className="max-w-[140px] truncate text-[10.5px] tracking-normal text-chrome-3">{names[s]}</span>}
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(symbols.filter((x) => x !== s))}
              className="grid size-5 place-items-center rounded text-chrome-3 hover:bg-white/10 hover:text-chrome-white"
              aria-label={`Remove ${s}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add();
            } else if (e.key === 'Backspace' && !draft && symbols.length) {
              onChange(symbols.slice(0, -1));
            }
          }}
          onBlur={add}
          disabled={disabled}
          placeholder={symbols.length ? 'Add…' : placeholder}
          className="min-w-[160px] flex-1 bg-transparent px-1.5 text-[13px] text-chrome-white outline-none placeholder:text-chrome-4"
        />
      </div>
      <div className="mt-2.5 flex items-center gap-3">
        <button type="button" onClick={check} disabled={busy || !symbols.length} className={quietButton}>
          {busy ? 'CHECKING…' : 'CHECK SYMBOLS'}
        </button>
        <span className="text-[12px] text-chrome-3">Prices from Yahoo Finance — no key needed.</span>
      </div>
      <ResultLine result={result} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Autosave                                                            */
/* ------------------------------------------------------------------ */

/**
 * Save non-secret settings as they are edited, debounced, and say so. Settings
 * are low-stakes and reversible, so they save themselves; keys are saved only
 * on an explicit click.
 */
export function useAutosave() {
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const timer = useRef(0);
  const pending = useRef<Record<string, unknown>>({});

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const queue = (patch: Record<string, unknown>) => {
    pending.current = { ...pending.current, ...patch };
    setState('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      const settings = pending.current;
      pending.current = {};
      const r = await useSettingsStore.getState().save({ settings });
      setState(r.ok ? 'saved' : 'error');
      setError(r.ok ? null : (r.error ?? 'Could not save'));
    }, 650);
  };

  return { queue, state, error };
}

export function SaveIndicator({ state, error }: { state: 'idle' | 'saving' | 'saved' | 'error'; error?: string | null }) {
  if (state === 'idle') return null;
  return (
    <span
      className={`value-mono text-[10px] tracking-[0.2em] ${
        state === 'error' ? 'text-alert' : state === 'saved' ? 'text-flux' : 'text-chrome-3'
      }`}
    >
      {state === 'saving' ? 'SAVING…' : state === 'saved' ? 'SAVED ✓' : `NOT SAVED — ${error}`}
    </span>
  );
}
