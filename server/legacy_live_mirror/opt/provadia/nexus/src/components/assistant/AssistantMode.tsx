'use client';

/**
 * NEXUS — Assistant mode
 *
 * NEXUS as a personal assistant and nothing else: voice, conversation, the
 * day at a glance, reminders, messages, music, what it knows about you.
 *
 * No 3-D engine is loaded in this mode at all — no WebGL context, no shaders,
 * no particle buffers, no post-processing, no camera model. The whole view is
 * DOM and CSS, and the only per-frame work is reading the voice level into a
 * CSS variable on the orb. It is meant to be left open all day, on a second
 * screen or in a small window, which is what makes reminders and the daily
 * briefing worth having.
 *
 * Switching back to Immersive mounts the spatial environment again; nothing
 * about the conversation is lost either way.
 */

import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSnapshot } from 'valtio';

import { AmbientField, DecodeText, ReactorReadout, ReactorRings, reactorState } from '@/components/assistant/AssistantFX';
import { ease } from '@/config/motion';
import { describeDue } from '@/core/assistant/reminders';
import { deriveFace } from '@/core/data/derive';
import type { CalendarData, WeatherData } from '@/core/data/types';
import { AssistantConsole } from '@/components/hud/AssistantConsole';
import { AssistantRail } from '@/components/hud/AssistantRail';
import { EmbodimentPanels } from '@/components/hud/EmbodimentPanels';
import { ScriptedShowcase } from '@/components/hud/ScriptedShowcase';
import { SetupButton } from '@/components/hud/SetupButton';
import { observeLive } from '@/stores/liveState';
import { preferences } from '@/stores/preferences';
import { useAssistantDataStore } from '@/stores/useAssistantDataStore';
import { useAssistantStore } from '@/stores/useAssistantStore';
import { useDataStore } from '@/stores/useDataStore';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';
import { useSettingsStore } from '@/stores/useSettingsStore';

interface Props {
  onWake: () => void;
  onInterrupt: () => void;
  onSubmit: (text: string) => void;
}

const GLASS = {
  background: 'linear-gradient(165deg, rgba(14, 20, 46, 0.72), rgba(6, 9, 22, 0.72))',
  boxShadow: '0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.06)',
} as const;

/** Data on screen refreshes this often while the tab is visible. */
const REFRESH_MS = 5 * 60_000;

const greeting = (h: number) => (h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');

export const AssistantMode = memo(function AssistantMode({ onWake, onInterrupt, onSubmit }: Props) {
  const name = useSettingsStore((s) => s.settings.profile.name);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(t);
  }, []);

  /* The day at a glance. Fetched here because there is no ring to pull it into view. */
  useEffect(() => {
    const pump = () => {
      if (document.visibilityState === 'hidden') return;
      for (const id of ['weather', 'calendar', 'stocks'] as const) void useDataStore.getState().refresh(id);
    };
    pump();
    const t = window.setInterval(pump, REFRESH_MS);
    return () => window.clearInterval(t);
  }, []);

  const panels = useEmbodimentStore((s) => s.panels.length);
  // Saver stops every ambient loop (see `[data-calm]` in globals.css).
  const { app } = useSnapshot(preferences);

  return (
    // overflow-clip, not -hidden: a hidden box can still be scrolled, and the
    // transcript's scrollIntoView slid the whole screen sideways when the side
    // panels reached past the window edge.
    <div className="fixed inset-0 z-20 overflow-clip bg-void-abyss text-chrome-1" data-calm={app.power === 'saver' ? '' : undefined}>
      {/* Backdrop — static gradients under a compositor-only ambient layer. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 38%, rgba(26,76,156,0.20), transparent 70%), radial-gradient(ellipse 50% 40% at 80% 100%, rgba(49,37,107,0.18), transparent 70%)',
        }}
      />
      <AmbientField />

      {/* ---- Top bar ---- */}
      <header className="relative flex items-center justify-between px-8 pt-6">
        <div className="flex items-baseline gap-4">
          <DecodeText text="NEXUS" duration={900} className="text-[20px] font-light tracking-[0.34em] text-chrome-white" />
          <DecodeText text="ASSISTANT" duration={1100} className="value-mono text-[10px] tracking-[0.3em] text-holo" />
        </div>
        <div className="flex items-center gap-3">
          <span className="value-mono text-[12px] tabular-nums tracking-[0.12em] text-chrome-2">
            {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <SetupButton />
          <button
            type="button"
            onClick={() => {
              preferences.app.mode = 'immersive';
            }}
            className="hud-panel focus-ring pointer-events-auto rounded-[3px] px-3 py-2 transition-colors hover:border-holo/30"
            title="Switch to the spatial environment (M)"
          >
            <span className="label-micro text-holo/80">IMMERSIVE ↗</span>
          </button>
        </div>
        <div className="fx-rule" aria-hidden />
      </header>

      <div className="relative mx-auto grid h-[calc(100%-78px)] max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-8 px-8 pb-6 pt-6 md:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_320px]">
        {/* ---- Left: today ---- */}
        <aside className="hidden min-h-0 flex-col gap-4 overflow-y-auto pr-1 md:flex">
          <div>
            <div className="text-[26px] font-light leading-tight text-chrome-white">
              {greeting(now.getHours())}
              {name ? `, ${name}` : ''}.
            </div>
            <div className="mt-1 text-[13px] text-chrome-3">
              {now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <TodayWeather i={0} />
          <TodayCalendar i={1} />
          <TodayReminders i={2} />
          <TodayMarkets i={3} />
        </aside>

        {/* ---- Centre: the conversation ---- */}
        <section className="flex min-h-0 min-w-0 flex-col items-center">
          <Orb />
          <Transcript />
          <QuickActions onSubmit={(t) => { onWake(); onSubmit(t); }} />
          <div className="mt-4 flex w-full flex-col items-center gap-3">
            <AssistantRail onWake={onWake} onInterrupt={onInterrupt} />
            <AssistantConsole onSubmit={onSubmit} onWake={onWake} alwaysOpen />
          </div>
        </section>

        {/* ---- Right: presented panels, and what NEXUS knows ---- */}
        <aside className="relative hidden min-h-0 flex-col gap-4 overflow-y-auto pl-1 xl:flex">
          {panels === 0 && <KnowsAbout onOpen={() => useSettingsStore.getState().openSetup('settings', 'assistant')} />}
        </aside>
      </div>

      {/* Module panels and staged showcases, as in human form. */}
      <div className="pointer-events-none fixed inset-0">
        <EmbodimentPanels />
        <ScriptedShowcase />
      </div>
    </div>
  );
});

/* ------------------------------------------------------------------ */

/** `i` staggers the card's entrance: each arrives 90 ms after the one above. */
function Card({ label, children, right, i = 0 }: { label: string; children: ReactNode; right?: React.ReactNode; i?: number }) {
  return (
    <div className="fx-card rounded-xl p-4" style={{ ...GLASS, ['--i' as string]: i }}>
      <div className="mb-2.5 flex items-center justify-between">
        <span className="value-mono text-[10px] tracking-[0.28em] text-chrome-3">{label}</span>
        {right}
      </div>
      {children}
    </div>
  );
}

function TodayWeather({ i }: { i: number }) {
  const env = useDataStore((s) => s.modules.weather);
  const w = env?.status === 'ready' ? (env.data as WeatherData) : null;
  if (!w) return <Card i={i} label="WEATHER"><Loading state={env?.status} /></Card>;
  return (
    <Card i={i} label="WEATHER" right={<span className="text-[12px] text-chrome-3">{w.place}</span>}>
      <div className="flex items-baseline gap-3">
        <span className="text-[34px] font-light leading-none text-chrome-white">{Math.round(w.temperature)}°</span>
        <span className="text-[14px] text-chrome-1">{w.description}</span>
      </div>
      <div className="mt-2 text-[12.5px] text-chrome-3">
        Feels like {Math.round(w.apparent)}° · {w.humidity}% humidity
        {w.daily?.[0] ? ` · ${Math.round(w.daily[0].max)}° / ${Math.round(w.daily[0].min)}°` : ''}
      </div>
    </Card>
  );
}

function TodayCalendar({ i }: { i: number }) {
  const env = useDataStore((s) => s.modules.calendar);
  const c = env?.status === 'ready' ? (env.data as CalendarData) : null;
  return (
    <Card i={i} label="TODAY">
      {env?.status === 'unconfigured' ? (
        <button type="button" onClick={() => useSettingsStore.getState().openSetup('settings', 'calendar')} className="text-[13px] text-holo-bright underline decoration-holo/40 underline-offset-4">
          Connect your calendar
        </button>
      ) : !c ? (
        <Loading state={env?.status} />
      ) : c.today.length === 0 ? (
        <p className="text-[13.5px] text-chrome-2">Nothing on the calendar today.</p>
      ) : (
        <ul className="space-y-2">
          {c.today.slice(0, 5).map((e) => (
            <li key={e.id} className="flex gap-3 text-[13.5px]">
              <span className="value-mono w-14 shrink-0 text-[11px] leading-5 tabular-nums text-holo">
                {e.allDay ? 'ALL DAY' : new Date(e.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className={`leading-5 ${e.minutesAway < 0 && !e.allDay ? 'text-chrome-3' : 'text-chrome-white'}`}>{e.title}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function TodayReminders({ i }: { i: number }) {
  const reminders = useAssistantDataStore((s) => s.reminders);
  const soon = reminders.slice(0, 4);
  return (
    <Card i={i} label="REMINDERS">
      {soon.length === 0 ? (
        <p className="text-[13px] text-chrome-3">None. Say “remind me to … at …”.</p>
      ) : (
        <ul className="space-y-2">
          {soon.map((r) => (
            <li key={r.id} className="text-[13.5px] leading-snug">
              <span className="text-chrome-white">{r.text}</span>
              <span className="ml-2 text-[12px] text-chrome-3">{describeDue(new Date(r.due))}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function TodayMarkets({ i }: { i: number }) {
  const env = useDataStore((s) => s.modules.stocks);
  const face = useMemo(() => (env?.status === 'ready' ? deriveFace('stocks', env) : null), [env]);
  if (!face) return null;
  return (
    <Card i={i} label="MARKETS" right={<span className="value-mono text-[10px] tracking-[0.16em] text-chrome-3">{face.status}</span>}>
      <div className="flex gap-6">
        {face.stats.map((s) => (
          <div key={s.label}>
            <div className="value-mono text-[9.5px] tracking-[0.2em] text-chrome-3">{s.label}</div>
            <div className={`value-mono mt-1 text-[17px] tabular-nums ${s.warn ? 'text-alert' : 'text-chrome-white'}`}>{s.value}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Loading({ state }: { state?: string }) {
  return <p className="text-[13px] text-chrome-3">{state === 'error' ? 'Unavailable right now.' : 'Loading…'}</p>;
}

/* ------------------------------------------------------------------ */

/**
 * The voice: a CSS orb inside the reactor rings (AssistantFX). The speech
 * level is written to `--lvl` on the wrapper, which the orb and the voice ring
 * both read, so speech moves them with no React render per frame.
 */
function Orb() {
  const ref = useRef<HTMLDivElement>(null);
  const status = useAssistantStore((s) => s.status);
  useEffect(() => {
    let last = -1;
    return observeLive((l) => {
      const lvl = Math.round(Math.min(1, l.assistant.level * 2.2) * 100) / 100;
      if (lvl === last) return; // idle: no style write, no frame
      last = lvl;
      ref.current?.style.setProperty('--lvl', String(lvl));
    }, 24);
  }, []);
  const state = reactorState(status);
  const active = state !== 'standby';
  return (
    <div ref={ref} className="fx-reactor flex shrink-0 flex-col items-center" data-state={state}>
      <div className="fx-boot relative mt-1 grid size-[196px] place-items-center">
        <ReactorRings />
        <div
          className="absolute inset-[19%] rounded-full"
          style={{
            background: 'radial-gradient(circle at 50% 45%, rgba(191,220,255,0.95), rgba(90,169,255,0.55) 32%, rgba(47,92,242,0.18) 62%, transparent 72%)',
            transform: 'scale(calc(0.86 + var(--lvl, 0) * 0.22))',
            opacity: active ? 1 : 0.6,
            filter: `blur(${active ? 0 : 2}px)`,
            transition: 'transform 90ms linear, opacity 700ms, filter 700ms',
          }}
        />
        {/* The state's colour washed over the core: gold while thinking, cyan while listening. */}
        <div
          className="absolute inset-[19%] rounded-full"
          style={{
            background: 'radial-gradient(circle, color-mix(in srgb, var(--fx-tone) 55%, transparent), transparent 68%)',
            opacity: active ? 0.7 : 0,
            transition: 'opacity 600ms',
          }}
        />
      </div>
      <ReactorReadout state={state} />
    </div>
  );
}

function Transcript() {
  const turns = useAssistantStore((s) => s.turns);
  const streaming = useAssistantStore((s) => s.status === 'streaming');
  const end = useRef<HTMLDivElement>(null);
  const recent = turns.slice(-10);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [recent.length, recent[recent.length - 1]?.text]);

  return (
    <div className="mt-5 w-full max-w-[720px] flex-1 overflow-y-auto overflow-x-hidden px-2" style={{ maskImage: 'linear-gradient(transparent, black 12%)' }}>
      {recent.length === 0 ? (
        <p className="mt-10 text-center text-[14px] text-chrome-3">Say “Nexus”, or type below.</p>
      ) : (
        <div className="flex flex-col gap-3 pb-2 pt-8">
          <AnimatePresence initial={false}>
            {recent.map((t, n) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 8, x: t.role === 'user' ? 12 : -12 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={{ duration: 0.4, ease: ease.enter }}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                  t.role === 'user'
                    ? 'self-end border border-holo/20 bg-holo/15 text-chrome-white'
                    : 'fx-reply self-start text-chrome-white'
                }`}
                style={t.role === 'model' ? GLASS : undefined}
              >
                {t.text || <span className="text-chrome-3">…</span>}
                {streaming && t.role === 'model' && n === recent.length - 1 && <span className="fx-caret" aria-hidden />}
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={end} />
        </div>
      )}
    </div>
  );
}

const QUICK = ['Brief me', 'What are my reminders?', 'What do you know about me?', 'Play some focus music'];

function QuickActions({ onSubmit }: { onSubmit: (text: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-2">
      {QUICK.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onSubmit(q)}
          className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[12.5px] text-chrome-2 transition-colors hover:border-holo/40 hover:text-chrome-white"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

function KnowsAbout({ onOpen }: { onOpen: () => void }) {
  const facts = useAssistantDataStore((s) => s.facts);
  const contacts = useAssistantDataStore((s) => s.contacts);
  const routines = useSettingsStore((s) => s.settings.routines);
  return (
    <>
      <Card i={0} label="WHAT I KNOW ABOUT YOU" right={<button type="button" onClick={onOpen} className="value-mono text-[9.5px] tracking-[0.2em] text-chrome-3 hover:text-chrome-white">MANAGE</button>}>
        {facts.length === 0 ? (
          <p className="text-[13px] leading-relaxed text-chrome-3">
            Nothing yet. Tell me things worth remembering — “I prefer lo-fi when I work”, “my sister is Priya”.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {facts.slice(0, 8).map((f) => (
              <li key={f.id} className="text-[13px] leading-snug text-chrome-1">
                {f.pinned && <span className="mr-1.5 text-gold">●</span>}
                {f.text}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card i={1} label="PEOPLE">
        {contacts.length === 0 ? (
          <p className="text-[13px] text-chrome-3">Say “Priya’s number is +91 …” to message her by name.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {contacts.slice(0, 16).map((c) => (
              <span key={c.id} className="rounded-full border border-white/10 px-2.5 py-1 text-[12px] text-chrome-1">{c.name}</span>
            ))}
          </div>
        )}
      </Card>
      {routines.length > 0 && (
        <Card i={2} label="ROUTINES">
          <div className="flex flex-wrap gap-1.5">
            {routines.map((r) => (
              <span key={r.id} className="rounded-full border border-holo/30 px-2.5 py-1 text-[12px] text-chrome-1">{r.name}</span>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}
