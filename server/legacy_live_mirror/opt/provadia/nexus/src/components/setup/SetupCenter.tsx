'use client';

/**
 * NEXUS — Setup Center
 *
 * The first thing a new person sees, and the place everyone comes back to.
 *
 *  WIZARD    on first run, before the boot sequence: a guided pass through
 *            every section with Back / Skip / Next and a progress rail. Every
 *            step can be skipped; finishing (or skipping the lot) marks setup
 *            complete so it never appears uninvited again.
 *  SETTINGS  any time after, from the SETUP chip or the comma key: the same
 *            sections as a sidebar, opened over the running room.
 *
 * It is a full-screen DOM overlay marked `data-no-scene-input`, so clicks,
 * scrolls and keys inside it never reach the ring behind it.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { ease } from '@/config/motion';
import { useDesktopStore } from '@/stores/useDesktopStore';
import { preferences } from '@/stores/preferences';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { primaryButton, quietButton } from './fields';
import {
  CalendarSection,
  DesktopSection,
  FinishSection,
  IntelligenceSection,
  LocationSection,
  MarketsSection,
  NewsSection,
  ProjectsSection,
  SocialSection,
  SportsSection,
  StatusDot,
  WelcomeSection,
  type SectionStatus,
} from './sections';
import { AssistantSection, BrainSection, MusicSection, PerformanceSection } from './sections-assistant';

interface SectionDef {
  id: string;
  label: string;
  group: 'START' | 'ESSENTIALS' | 'ASSISTANT' | 'CARDS' | 'SYSTEM';
  Component: ComponentType;
  status: () => { status: SectionStatus; note: string };
}

const secret = (k: Parameters<typeof keyStatus>[0]) => keyStatus(k);
function keyStatus(k: 'GEMINI_API_KEY' | 'CALENDAR_ICS_URL' | 'INSTAGRAM_ACCESS_TOKEN' | 'NEXUS_DESKTOP_BRIDGE') {
  return useSettingsStore.getState().secrets?.[k];
}

const SECTIONS: SectionDef[] = [
  { id: 'welcome', label: 'Welcome', group: 'START', Component: WelcomeSection, status: () => ({ status: 'done', note: '' }) },
  {
    id: 'intelligence',
    label: 'Intelligence',
    group: 'ESSENTIALS',
    Component: IntelligenceSection,
    status: () =>
      secret('GEMINI_API_KEY')?.set
        ? { status: 'done', note: 'Gemini key set' }
        : { status: 'todo', note: 'No key — the assistant cannot answer' },
  },
  {
    id: 'brain',
    label: 'Brain',
    group: 'ESSENTIALS',
    Component: BrainSection,
    status: () => {
      const e = useSettingsStore.getState().settings.brain.engine;
      return { status: 'done', note: e === 'gemini' ? 'Gemini' : e === 'auto' ? 'Local first' : e === 'local' ? 'Local only' : 'OpenJarvis' };
    },
  },
  {
    id: 'location',
    label: 'Place & units',
    group: 'ESSENTIALS',
    Component: LocationSection,
    status: () => {
      const s = useSettingsStore.getState().settings;
      return { status: 'done', note: `${s.location.label} · °${s.units.temperature.toUpperCase()}` };
    },
  },
  {
    id: 'assistant',
    label: 'Briefing & memory',
    group: 'ASSISTANT',
    Component: AssistantSection,
    status: () => {
      const t = useSettingsStore.getState().settings.assistant.briefingTime;
      return { status: 'done', note: t ? `Briefing at ${t}` : 'Briefing off' };
    },
  },
  {
    id: 'music',
    label: 'Music',
    group: 'ASSISTANT',
    Component: MusicSection,
    status: () =>
      useSettingsStore.getState().secrets?.SPOTIFY_CLIENT_SECRET?.set
        ? { status: 'done', note: 'Spotify keys set' }
        : { status: 'optional', note: 'Opens Spotify search' },
  },
  {
    id: 'markets',
    label: 'Markets',
    group: 'CARDS',
    Component: MarketsSection,
    status: () => {
      const m = useSettingsStore.getState().settings.markets;
      const n = m.mode === 'portfolio' ? m.holdings.length : m.mode === 'watchlist' ? m.watchlist.length : m.mode === 'crypto' ? m.crypto.length : m.indexRegions.length * 3;
      return { status: 'done', note: `${m.mode} · ${n} ${m.mode === 'portfolio' ? 'holdings' : 'symbols'}` };
    },
  },
  {
    id: 'calendar',
    label: 'Calendar',
    group: 'CARDS',
    Component: CalendarSection,
    status: () =>
      secret('CALENDAR_ICS_URL')?.set ? { status: 'done', note: 'Connected' } : { status: 'optional', note: 'Not connected' },
  },
  {
    id: 'social',
    label: 'Social',
    group: 'CARDS',
    Component: SocialSection,
    status: () =>
      secret('INSTAGRAM_ACCESS_TOKEN')?.set ? { status: 'done', note: 'Connected' } : { status: 'optional', note: 'Not connected' },
  },
  {
    id: 'projects',
    label: 'Projects',
    group: 'CARDS',
    Component: ProjectsSection,
    status: () => {
      const u = useSettingsStore.getState().settings.projects.githubUser;
      return u === 'vercel' ? { status: 'default', note: 'Showing the example account' } : { status: 'done', note: `@${u}` };
    },
  },
  {
    id: 'news',
    label: 'News',
    group: 'CARDS',
    Component: NewsSection,
    status: () => ({ status: 'done', note: `${useSettingsStore.getState().settings.news.feeds.length} sources` }),
  },
  {
    id: 'sports',
    label: 'Sports',
    group: 'CARDS',
    Component: SportsSection,
    status: () => ({ status: 'done', note: `${useSettingsStore.getState().settings.sports.leagues.length} leagues` }),
  },
  {
    id: 'desktop',
    label: 'Desktop control',
    group: 'SYSTEM',
    Component: DesktopSection,
    status: () => {
      const on = secret('NEXUS_DESKTOP_BRIDGE')?.hint === '1';
      const d = useDesktopStore.getState();
      return on
        ? d.status === 'ready'
          ? { status: 'done', note: `${d.apps.length} apps` }
          : { status: 'todo', note: d.reason ?? 'Enabled, not answering' }
        : { status: 'optional', note: 'Off' };
    },
  },
  {
    id: 'performance',
    label: 'Performance',
    group: 'SYSTEM',
    Component: PerformanceSection,
    status: () => {
      const { mode, power } = preferences.app;
      return { status: 'done', note: `${mode === 'assistant' ? 'Assistant' : 'Room'} · ${power[0].toUpperCase()}${power.slice(1)}` };
    },
  },
];

const FINISH_ID = 'finish';

export function SetupCenter({ onFinished }: { onFinished?: () => void }) {
  const liveOpen = useSettingsStore((s) => s.open);
  // Keep rendering in the last mode while the exit animation plays.
  const lastOpen = useRef(liveOpen);
  if (liveOpen) lastOpen.current = liveOpen;
  const open = liveOpen || lastOpen.current;
  const initialSection = useSettingsStore((s) => s.section);
  // Re-render the rail when anything it summarises changes.
  useSettingsStore((s) => s.settings);
  useSettingsStore((s) => s.secrets);
  useDesktopStore((s) => s.status);

  const order = useMemo(() => [...SECTIONS.map((s) => s.id), FINISH_ID], []);
  const [current, setCurrent] = useState<string>(initialSection ?? 'welcome');
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (liveOpen) setCurrent(initialSection ?? (liveOpen === 'wizard' ? 'welcome' : 'intelligence'));
  }, [liveOpen, initialSection]);

  const go = useCallback(
    (id: string) => {
      setDirection(order.indexOf(id) >= order.indexOf(current) ? 1 : -1);
      setCurrent(id);
    },
    [order, current],
  );

  const finish = useCallback(async () => {
    const st = useSettingsStore.getState();
    if (!st.settings.setupComplete && st.writable) await st.save({ settings: { setupComplete: true } });
    try {
      window.localStorage.setItem('nexus.setup.dismissed', '1');
    } catch {
      /* private mode */
    }
    st.closeSetup();
    onFinished?.();
  }, [onFinished]);

  /* Escape closes settings (never the first-run wizard — that has its own Skip). */
  useEffect(() => {
    if (!liveOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && liveOpen === 'settings') {
        e.stopPropagation();
        void finish();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [liveOpen, finish]);

  if (!open) return null;

  const index = order.indexOf(current);
  const isWizard = open === 'wizard';
  const def = SECTIONS.find((s) => s.id === current);
  const rows = SECTIONS.filter((s) => s.id !== 'welcome').map((s) => ({ id: s.id, label: s.label, ...s.status() }));
  const groups = ['START', 'ESSENTIALS', 'ASSISTANT', 'CARDS', 'SYSTEM'] as const;

  return (
    <motion.div
      data-no-scene-input
      className="fixed inset-0 z-[60] flex items-center justify-center bg-void-abyss/80 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: ease.enter }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(26,76,156,0.22), transparent 70%)' }}
      />

      <motion.div
        className="relative flex h-[min(860px,92vh)] w-[min(1180px,94vw)] overflow-hidden rounded-2xl"
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: ease.enter }}
        style={{
          background: 'linear-gradient(165deg, rgba(14, 20, 46, 0.92), rgba(6, 9, 22, 0.94))',
          boxShadow: '0 0 0 1px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.08), 0 60px 120px -40px rgba(0,0,0,0.9)',
        }}
      >
        {/* ---- Rail ---- */}
        <nav className="flex w-[268px] shrink-0 flex-col border-r border-white/[0.06] bg-black/20 px-5 py-7">
          <div className="mb-7 px-2">
            <div className="text-[22px] font-light tracking-[0.32em] text-chrome-white">NEXUS</div>
            <div className="value-mono mt-1 text-[10px] tracking-[0.34em] text-holo">{isWizard ? 'FIRST-TIME SETUP' : 'SETUP'}</div>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto pr-1">
            {groups.map((g) => (
              <div key={g}>
                <div className="value-mono mb-1.5 px-2 text-[9.5px] tracking-[0.3em] text-chrome-4">{g}</div>
                {SECTIONS.filter((s) => s.group === g).map((s) => {
                  const st = s.status();
                  const active = s.id === current;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => go(s.id)}
                      className={`relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[13.5px] transition-colors ${
                        active ? 'text-chrome-white' : 'text-chrome-2 hover:bg-white/[0.04] hover:text-chrome-white'
                      }`}
                    >
                      {active && <motion.span layoutId="setup-active" className="absolute inset-0 rounded-lg bg-holo/15" />}
                      <span className="relative">
                        <StatusDot status={s.id === 'welcome' ? (active ? 'done' : 'optional') : st.status} />
                      </span>
                      <span className="relative">{s.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
            <button
              type="button"
              onClick={() => go(FINISH_ID)}
              className={`relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[13.5px] ${
                current === FINISH_ID ? 'text-chrome-white' : 'text-chrome-2 hover:text-chrome-white'
              }`}
            >
              {current === FINISH_ID && <motion.span layoutId="setup-active" className="absolute inset-0 rounded-lg bg-holo/15" />}
              <span className="relative text-holo">✦</span>
              <span className="relative">Summary</span>
            </button>
          </div>

          {/* Progress */}
          <div className="mt-5 px-2">
            <div className="value-mono mb-2 flex justify-between text-[9.5px] tracking-[0.24em] text-chrome-3">
              <span>PROGRESS</span>
              <span>
                {Math.min(index + 1, order.length)} / {order.length}
              </span>
            </div>
            <div className="h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full bg-holo"
                animate={{ width: `${((index + 1) / order.length) * 100}%` }}
                transition={{ duration: 0.5, ease: ease.enter }}
              />
            </div>
          </div>
        </nav>

        {/* ---- Content ---- */}
        <div className="relative flex min-w-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-12 pb-10 pt-11">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current}
                custom={direction}
                initial={{ opacity: 0, x: 24 * direction, filter: 'blur(6px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: -16 * direction, filter: 'blur(4px)' }}
                transition={{ duration: 0.35, ease: ease.enter }}
                className="mx-auto max-w-[760px]"
              >
                {def ? <def.Component /> : <FinishSection rows={rows} onEdit={go} />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ---- Footer ---- */}
          <div className="flex items-center justify-between border-t border-white/[0.06] bg-black/20 px-12 py-4">
            <div>
              {isWizard && current !== FINISH_ID && (
                <button type="button" onClick={() => void finish()} className="value-mono text-[10.5px] tracking-[0.22em] text-chrome-3 hover:text-chrome-white">
                  SKIP SETUP — DO IT LATER
                </button>
              )}
              {!isWizard && <span className="value-mono text-[10px] tracking-[0.22em] text-chrome-4">ESC TO CLOSE · CHANGES SAVE AS YOU GO</span>}
            </div>
            <div className="flex gap-2">
              {index > 0 && (
                <button type="button" onClick={() => go(order[index - 1])} className={quietButton}>
                  ← BACK
                </button>
              )}
              {current === FINISH_ID ? (
                <button type="button" onClick={() => void finish()} className={primaryButton}>
                  {isWizard ? 'ENTER NEXUS →' : 'DONE'}
                </button>
              ) : (
                <>
                  {!isWizard && (
                    <button type="button" onClick={() => void finish()} className={quietButton}>
                      CLOSE
                    </button>
                  )}
                  <button type="button" onClick={() => go(order[index + 1])} className={primaryButton}>
                    {def && def.status().status === 'todo' && isWizard ? 'SKIP THIS STEP →' : 'NEXT →'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
