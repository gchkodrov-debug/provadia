/**
 * Sports — ESPN's public scoreboard and standings API.
 *
 * Undocumented but stable, keyless, and the same feed ESPN's own site consumes.
 * Live matches carry a real clock and real scores; the cache is deliberately
 * short so an in-play score is never more than two minutes stale.
 */

import { leaguesFor } from '@/config/settings';
import { getSettings } from '../../_settings';
import type { Fixture, SportsData, StandingRow } from '@/core/data/types';
import { cached, fail, fetchJson, ok } from '../_lib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SOURCE = 'ESPN';

interface EspnCompetitor {
  homeAway: 'home' | 'away';
  score?: string;
  records?: { summary?: string }[];
  team: { displayName?: string; shortDisplayName?: string; abbreviation?: string; logo?: string };
}

interface EspnEvent {
  id: string;
  date: string;
  status?: { type?: { state?: string; shortDetail?: string; detail?: string }; displayClock?: string };
  competitions?: Array<{ competitors?: EspnCompetitor[]; status?: EspnEvent['status'] }>;
}

interface Scoreboard {
  events?: EspnEvent[];
}

interface StandingsResponse {
  children?: Array<{
    standings?: {
      entries?: Array<{
        team?: { displayName?: string; abbreviation?: string; shortDisplayName?: string };
        stats?: Array<{ name?: string; type?: string; value?: number; displayValue?: string }>;
      }>;
    };
  }>;
}

const side = (competitors: EspnCompetitor[] | undefined, which: 'home' | 'away') => {
  const c = competitors?.find((x) => x.homeAway === which);
  return {
    name: c?.team?.displayName ?? '—',
    short: c?.team?.abbreviation ?? c?.team?.shortDisplayName ?? '—',
    score: c?.score ?? '',
    logo: c?.team?.logo ?? '',
    record: c?.records?.[0]?.summary ?? '',
  };
};

const mapEvent = (event: EspnEvent, league: string, leagueShort: string): Fixture => {
  const competition = event.competitions?.[0];
  const status = competition?.status ?? event.status;
  const state = status?.type?.state;

  return {
    id: event.id,
    league,
    leagueShort,
    status: state === 'in' ? 'in' : state === 'post' ? 'post' : 'pre',
    statusDetail: status?.type?.shortDetail ?? status?.type?.detail ?? '',
    clock: status?.displayClock ?? '',
    date: event.date,
    home: side(competition?.competitors, 'home'),
    away: side(competition?.competitors, 'away'),
  };
};

const statValue = (
  stats: Array<{ name?: string; type?: string; value?: number; displayValue?: string }> | undefined,
  names: string[],
): number => {
  for (const name of names) {
    const hit = stats?.find((s) => s.name === name || s.type === name);
    if (hit) return hit.value ?? Number(hit.displayValue ?? 0) ?? 0;
  }
  return 0;
};

export async function GET() {
  try {
    const { settings, rev } = await getSettings();
    const SPORTS_LEAGUES = leaguesFor(settings.sports.leagues);
    if (!SPORTS_LEAGUES.length) throw new Error('No leagues chosen — pick some in Setup → Sports.');
    const data = await cached<SportsData>(`sports:${rev}`, 90, async () => {
      const fixtures: Fixture[] = [];

      await Promise.all(
        SPORTS_LEAGUES.map(async (league) => {
          try {
            const board = await fetchJson<Scoreboard>(
              `https://site.api.espn.com/apis/site/v2/sports/${league.sport}/${league.id}/scoreboard`,
              { timeoutMs: 7000 },
            );
            for (const event of board.events ?? []) {
              fixtures.push(mapEvent(event, league.label, league.short));
            }
          } catch {
            /* one league failing must not blank the module */
          }
        }),
      );

      /* ---- Standings for the primary league ---- */
      const standings: SportsData['standings'] = [];
      const primary = SPORTS_LEAGUES[0];

      try {
        const table = await fetchJson<StandingsResponse>(
          `https://site.api.espn.com/apis/v2/sports/${primary.sport}/${primary.id}/standings`,
          { timeoutMs: 8000 },
        );

        const entries = table.children?.[0]?.standings?.entries ?? [];
        const rows: StandingRow[] = entries.slice(0, 10).map((entry, i) => ({
          rank: statValue(entry.stats, ['rank']) || i + 1,
          team: entry.team?.displayName ?? '—',
          short: entry.team?.abbreviation ?? entry.team?.shortDisplayName ?? '—',
          played: statValue(entry.stats, ['gamesPlayed']),
          points: statValue(entry.stats, ['points']),
          wins: statValue(entry.stats, ['wins']),
          draws: statValue(entry.stats, ['ties']),
          losses: statValue(entry.stats, ['losses']),
          goalDiff: statValue(entry.stats, ['pointDifferential', 'differential']),
        }));

        if (rows.length) standings.push({ league: primary.label, rows });
      } catch {
        /* standings are optional */
      }

      if (!fixtures.length && !standings.length) {
        throw new Error('No fixtures or standings available');
      }

      const now = Date.now();

      return {
        live: fixtures.filter((f) => f.status === 'in'),
        upcoming: fixtures
          .filter((f) => f.status === 'pre' && new Date(f.date).getTime() > now - 3_600_000)
          .sort((a, b) => +new Date(a.date) - +new Date(b.date))
          .slice(0, 8),
        recent: fixtures
          .filter((f) => f.status === 'post')
          .sort((a, b) => +new Date(b.date) - +new Date(a.date))
          .slice(0, 8),
        standings,
      } satisfies SportsData;
    });

    return ok(data, SOURCE);
  } catch (err) {
    return fail((err as Error).message, SOURCE);
  }
}
