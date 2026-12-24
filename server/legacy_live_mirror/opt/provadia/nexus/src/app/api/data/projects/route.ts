/**
 * Projects — GitHub REST API.
 *
 * Unauthenticated requests get 60/hour per IP, which the cache comfortably
 * fits. Setting GITHUB_TOKEN in .env.local raises that to 5000/hour and is the
 * only reason to supply one — no private data is requested.
 *
 * Each project becomes a floating world in the scene, so the payload carries
 * everything that world needs: description, language, topics, activity, links
 * and a real OpenGraph image of the repository.
 */

import { getSettings } from '../../_settings';
import type { Project, ProjectsData } from '@/core/data/types';
import { cached, fail, fetchJson, ok } from '../_lib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SOURCE = 'GitHub';

interface Repo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  watchers_count: number;
  updated_at: string;
  pushed_at: string;
  topics?: string[];
  fork: boolean;
  archived: boolean;
  owner: { login: string; avatar_url: string };
}

const authHeaders = (): Record<string, string> => {
  const token = process.env.GITHUB_TOKEN;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export async function GET() {
  try {
    const { settings } = await getSettings();
    const GITHUB_USER = settings.projects.githubUser;
    const GITHUB_PINS = settings.projects.pins;
    const data = await cached<ProjectsData>(`projects:${GITHUB_USER}:${GITHUB_PINS.join(',')}`, 900, async () => {
      const headers = { Accept: 'application/vnd.github+json', ...authHeaders() };

      const repos = GITHUB_PINS.length
        ? await Promise.all(
            GITHUB_PINS.map((full) =>
              fetchJson<Repo>(`https://api.github.com/repos/${full}`, { headers }),
            ),
          )
        : (
            await fetchJson<Repo[]>(
              `https://api.github.com/users/${GITHUB_USER}/repos?per_page=40&sort=updated`,
              { headers },
            )
          )
            // Forks and archives are noise in a portfolio view.
            .filter((r) => !r.fork && !r.archived)
            .slice(0, 8);

      if (!repos.length) throw new Error(`No repositories found for ${GITHUB_USER}`);

      const projects: Project[] = repos.map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description ?? 'No description provided.',
        url: repo.html_url,
        homepage: repo.homepage || null,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        issues: repo.open_issues_count,
        watchers: repo.watchers_count,
        updatedAt: repo.updated_at,
        pushedAt: repo.pushed_at,
        topics: repo.topics ?? [],
        // GitHub renders a real OpenGraph card per repository — a genuine
        // image of the project rather than a stock illustration.
        imageUrl: `https://opengraph.githubassets.com/1/${repo.full_name}`,
        ownerAvatar: repo.owner.avatar_url,
        activity: [],
      }));

      /* ---- Commit activity ----
         Best-effort and parallel. GitHub computes these lazily and answers 202
         on a cold cache, so a miss is expected and must not fail the module. */
      await Promise.all(
        projects.slice(0, 5).map(async (project) => {
          try {
            const weeks = await fetchJson<{ total: number; week: number }[]>(
              `https://api.github.com/repos/${project.fullName}/stats/commit_activity`,
              { headers, timeoutMs: 6000 },
            );
            if (Array.isArray(weeks)) {
              project.activity = weeks.slice(-26).map((w) => w.total ?? 0);
            }
          } catch {
            /* 202 or rate limit — the world renders without a sparkline */
          }
        }),
      );

      const languageMap = new Map<string, number>();
      for (const p of projects) {
        if (p.language) languageMap.set(p.language, (languageMap.get(p.language) ?? 0) + 1);
      }

      return {
        owner: repos[0].owner.login,
        ownerAvatar: repos[0].owner.avatar_url,
        projects,
        totalStars: projects.reduce((sum, p) => sum + p.stars, 0),
        languages: [...languageMap.entries()]
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count),
      } satisfies ProjectsData;
    });

    return ok(data, SOURCE);
  } catch (err) {
    return fail((err as Error).message, SOURCE);
  }
}
