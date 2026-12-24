'use client';

/**
 * NEXUS — Launcher
 *
 * A command palette for the machine underneath the environment. ⌘K opens it,
 * typing filters, Enter launches.
 *
 * Three decisions worth recording:
 *
 *  1. IT IS NOT A MODULE. Launching Spotify is not a data surface — it has no
 *     telemetry, no live feed, nothing to look at. Making it an eleventh card
 *     would put a permanently empty object in the ring. A palette appears when
 *     summoned and leaves nothing behind, which is what the interaction
 *     actually is.
 *
 *  2. APPS AND SITES SHARE ONE LIST. "Open Spotify" is ambiguous between the
 *     app and the web player, and forcing the user to resolve that before they
 *     have typed anything is hostile. One list, sources tagged.
 *
 *  3. RANKING IS PREFIX-FIRST. Substring matching alone puts "Adobe Premiere
 *     Pro" above "Preview" for the query "pre", which is wrong — people type
 *     the beginning of the word they mean.
 */

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { PERSONAL_TEMPLATES, SITE_SHORTCUTS, resolvePersonalSite } from '@/config/desktop';
import { githubUser } from '@/stores/useSettingsStore';
import type { InstagramData } from '@/core/data/types';
import { useDataStore } from '@/stores/useDataStore';
import { preferences } from '@/stores/preferences';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { useDesktopStore } from '@/stores/useDesktopStore';
import { useSystemStore } from '@/stores/useSystemStore';

type EntryKind = 'app' | 'site';

interface Entry {
  kind: EntryKind;
  /** What we send to the bridge. For sites this is already a resolved URL when
   *  the destination is personal — the server cannot resolve "my reels" because
   *  only the client knows the live Instagram handle. */
  target: string;
  /** What the user reads. */
  label: string;
  /** Secondary line — URL, or "system". */
  detail: string;
}

const MAX_RESULTS = 8;

/**
 * Score a candidate against the query.
 *
 * Higher is better; 0 means no match. Word-boundary hits rank above bare
 * substrings so "vs" finds "Visual Studio Code" ahead of "Adobe After Effects".
 */
const score = (label: string, query: string): number => {
  const l = label.toLowerCase();
  if (l === query) return 1000;
  if (l.startsWith(query)) return 800 - l.length;

  // Initials: "vsc" → "Visual Studio Code"
  const initials = l
    .split(/[\s-]+/)
    .map((w) => w[0])
    .join('');
  if (initials.startsWith(query)) return 700 - l.length;

  // Start of any word.
  if (new RegExp(`\\b${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(l)) {
    return 600 - l.length;
  }

  if (l.includes(query)) return 400 - l.length;
  return 0;
};

export const Launcher = memo(function Launcher() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  const apps = useDesktopStore((s) => s.apps);
  const status = useDesktopStore((s) => s.status);
  const reason = useDesktopStore((s) => s.reason);
  // Subscribed, not read once: personal destinations appear as soon as the
  // Instagram feed resolves the handle, without needing the palette reopened.
  const instagram = useDataStore((s) => s.modules.instagram);
  const inputRef = useRef<HTMLInputElement>(null);

  /* ---- Catalogue ---- */
  const catalogue = useMemo<Entry[]>(() => {
    const fromApps: Entry[] = apps.map((a) => ({
      kind: 'app',
      target: a.name,
      label: a.name,
      detail: a.system ? 'system' : 'application',
    }));

    const fromSites: Entry[] = Object.entries(SITE_SHORTCUTS).map(([key, url]) => ({
      kind: 'site',
      target: key,
      label: key.replace(/\b\w/g, (c) => c.toUpperCase()),
      detail: url.replace(/^https?:\/\//, ''),
    }));

    /* Personal destinations, resolved against the live identity. Entries whose
       identity is unknown resolve to null and are dropped, so the palette never
       offers "My Reels" before the handle is known. */
    const data =
      instagram?.status === 'ready' ? (instagram.data as InstagramData | null) : null;
    const ctx = { instagram: data?.username, github: githubUser() };

    const seen = new Set<string>();
    const fromPersonal: Entry[] = [];
    for (const key of Object.keys(PERSONAL_TEMPLATES)) {
      const url = resolvePersonalSite(key, ctx);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      fromPersonal.push({
        kind: 'site',
        target: url,
        label: key.replace(/\b\w/g, (c) => c.toUpperCase()),
        detail: url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      });
    }

    return [...fromPersonal, ...fromApps, ...fromSites];
  }, [apps, instagram]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) {
      // Resting state: user apps first, they are what people launch.
      return catalogue.filter((e) => e.detail === 'application').slice(0, MAX_RESULTS);
    }

    return catalogue
      .map((entry) => ({ entry, s: score(entry.label, q) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, MAX_RESULTS)
      .map((r) => r.entry);
  }, [catalogue, query]);

  /* Keep the cursor inside the result set as it shrinks under typing. */
  useEffect(() => {
    setCursor((c) => Math.min(c, Math.max(0, results.length - 1)));
  }, [results.length]);

  /* ---- Launch ---- */
  const launch = useCallback(async (entry: Entry) => {
    setBusy(entry.label);
    const system = useSystemStore.getState();

    try {
      const res = await fetch('/api/system/launch', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          kind: entry.kind,
          target: entry.target,
          newWindow: preferences.browser.newWindow,
          screen: preferences.browser.screen,
        }),
      });
      const json = (await res.json()) as { ok: boolean; summary: string };

      if (json.ok) {
        getAudioEngine().play('expand');
        system.pushLog('DESKTOP', json.summary.toUpperCase(), 'ok');
        setOpen(false);
        setQuery('');
      } else {
        getAudioEngine().play('lost');
        system.pushLog('DESKTOP', json.summary, 'warn');
      }
    } catch (err) {
      system.pushLog('DESKTOP', (err as Error).message, 'warn');
    } finally {
      setBusy(null);
    }
  }, []);

  /* ---- ⌘K ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
        setQuery('');
        setCursor(0);
        getAudioEngine().play('select');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) {
      // Next frame — the input does not exist until the motion element mounts.
      const id = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
  }, [open]);

  const onFieldKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => (c + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => (c - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const entry = results[cursor];
      if (entry) void launch(entry);
      // Nothing matched a name — treat it as a destination and let the bridge
      // decide whether it is a URL or a search.
      else if (query.trim()) void launch({ kind: 'site', target: query, label: query, detail: '' });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-auto fixed inset-0 z-50 flex items-start justify-center bg-void-abyss/55 pt-[18vh] backdrop-blur-md"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: -18, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -12, scale: 0.98, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="hud-panel w-[min(560px,90vw)] overflow-hidden rounded-[4px]"
          >
            {/* ---- Field ---- */}
            <div className="flex items-center gap-3 border-b border-chrome-5 px-4 py-3.5">
              <span className="value-mono text-nano tracking-[0.18em] text-holo">RUN</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                onKeyDown={onFieldKey}
                placeholder={
                  status === 'ready'
                    ? 'Application, site, or URL…'
                    : 'Bridge offline — sites only'
                }
                spellCheck={false}
                autoComplete="off"
                className="w-full bg-transparent text-[13px] text-chrome-white outline-none placeholder:text-chrome-3"
              />
              {busy && (
                <span className="value-mono animate-breathe text-nano tracking-[0.16em] text-holo">
                  OPENING
                </span>
              )}
            </div>

            {/* ---- Results ---- */}
            <div className="max-h-[46vh] overflow-y-auto py-1.5">
              {results.map((entry, i) => (
                <button
                  key={`${entry.kind}:${entry.target}`}
                  type="button"
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => void launch(entry)}
                  className={`flex w-full items-center gap-3 px-4 py-2 text-left transition-colors ${
                    i === cursor ? 'bg-holo/[0.09]' : 'hover:bg-holo/[0.04]'
                  }`}
                >
                  <span
                    className={`size-1.5 shrink-0 rounded-full ${
                      entry.kind === 'app' ? 'bg-holo' : 'bg-flux'
                    }`}
                  />
                  <span className="flex-1 truncate text-[13px] text-chrome-1">{entry.label}</span>
                  <span className="value-mono shrink-0 text-nano tracking-[0.14em] text-chrome-3">
                    {entry.detail}
                  </span>
                </button>
              ))}

              {!results.length && (
                <div className="px-4 py-6 text-center">
                  <p className="value-mono text-nano tracking-[0.16em] text-chrome-3">
                    {query.trim() ? 'PRESS ENTER TO SEARCH THE WEB' : 'NO ENTRIES'}
                  </p>
                  {status !== 'ready' && reason && (
                    <p className="mt-2 text-[11px] leading-relaxed text-chrome-3">{reason}</p>
                  )}
                </div>
              )}
            </div>

            {/* ---- Footer ---- */}
            <div className="flex items-center justify-between border-t border-chrome-5 px-4 py-2">
              <span className="value-mono text-nano tracking-[0.16em] text-chrome-4">
                ↑↓ SELECT · ⏎ OPEN · ESC CLOSE
              </span>
              <span className="value-mono text-nano tracking-[0.16em] text-chrome-4">
                {status === 'ready' ? `${apps.length} APPS` : 'BRIDGE OFF'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
