/**
 * NEXUS — Daily briefing
 *
 * After OpenJarvis's morning digest: collect what is already known — today's
 * calendar, reminders due, the weather, the markets, the headlines — and hand
 * it to the model as structured data with one instruction: speak a concise
 * briefing in order of importance, covering only what the data supports.
 * The model does not fetch anything; it narrates.
 */

import type { BriefingSection } from '@/config/settings';
import type { ModuleId } from '@/config/modules';
import type { CalendarData, NewsData, StocksData, WeatherData } from '@/core/data/types';
import { deriveFace } from '@/core/data/derive';
import { useAssistantDataStore } from '@/stores/useAssistantDataStore';
import { useDataStore } from '@/stores/useDataStore';
import { describeDue } from './reminders';

const MODULE_FOR: Partial<Record<BriefingSection, ModuleId>> = {
  calendar: 'calendar',
  weather: 'weather',
  markets: 'stocks',
  news: 'news',
};

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** Gather the briefing's data, refreshing whatever is stale first (bounded at 6 s). */
export const collectBriefing = async (sections: BriefingSection[]): Promise<Record<string, unknown>> => {
  const data = useDataStore.getState();
  const refreshes = sections
    .map((s) => MODULE_FOR[s])
    .filter((m): m is ModuleId => !!m)
    .map((m) => data.refresh(m));
  await Promise.race([Promise.allSettled(refreshes), new Promise((r) => setTimeout(r, 6000))]);

  const get = <T,>(id: ModuleId) => {
    const e = useDataStore.getState().get(id);
    return e.status === 'ready' ? (e.data as T) : null;
  };
  const now = new Date();
  const out: Record<string, unknown> = {
    now: now.toLocaleString([], { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
  };

  for (const s of sections) {
    if (s === 'calendar') {
      const c = get<CalendarData>('calendar');
      const env = useDataStore.getState().get('calendar');
      if (c) {
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        out.calendar = {
          today: c.today.slice(0, 8).map((e) => ({ title: e.title, at: e.allDay ? 'all day' : time(e.start), where: e.location })),
          tomorrow: c.events
            .filter((e) => new Date(e.start).toDateString() === tomorrow.toDateString())
            .slice(0, 4)
            .map((e) => ({ title: e.title, at: e.allDay ? 'all day' : time(e.start) })),
          freeMinutesToday: c.freeMinutesToday,
        };
      } else if (env.status === 'unconfigured') {
        out.calendar = 'not connected';
      }
    }
    if (s === 'reminders') {
      const end = new Date(now);
      end.setHours(23, 59, 59);
      out.reminders = useAssistantDataStore
        .getState()
        .reminders.filter((r) => new Date(r.due) <= end)
        .slice(0, 8)
        .map((r) => ({ text: r.text, when: describeDue(new Date(r.due), now) }));
    }
    if (s === 'weather') {
      const w = get<WeatherData>('weather');
      if (w) {
        out.weather = {
          place: w.place,
          now: `${Math.round(w.temperature)}° ${w.description}`,
          feelsLike: Math.round(w.apparent),
          todayHighLow: w.daily?.[0] ? `${Math.round(w.daily[0].max)}° / ${Math.round(w.daily[0].min)}°` : undefined,
          rainChanceNext12h: Math.max(0, ...w.hourly.slice(0, 12).map((h) => h.precipitationChance)),
          units: w.units?.temperature === 'f' ? 'fahrenheit' : 'celsius',
        };
      }
    }
    if (s === 'markets') {
      const m = get<StocksData>('stocks');
      if (m) out.markets = deriveFace('stocks', useDataStore.getState().get('stocks'))?.headline ?? `${m.positions.length} symbols`;
    }
    if (s === 'news') {
      const n = get<NewsData>('news');
      if (n) out.headlines = n.articles.slice(0, 5).map((a) => `${a.title} (${a.source})`);
    }
  }
  return out;
};

export const BRIEFING_INSTRUCTION =
  'Speak a concise daily briefing from this data, most important first: what needs action today, then the day ahead, then weather, markets and news. Cover only what the data supports and silently skip anything missing or not connected. Open with one short greeting using the user\'s name if you know it. Keep it under about 120 words, plain sentences, no lists or markdown. End after the last item — no offers of further help.';
