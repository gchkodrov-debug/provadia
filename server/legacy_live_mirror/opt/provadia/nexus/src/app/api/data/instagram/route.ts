/**
 * Instagram — live account data.
 *
 * TWO APIS, ONE ROUTE
 *
 * Meta ships two different Instagram APIs and the token you hold decides which
 * one you are allowed to use. They are not interchangeable, and using the wrong
 * host returns `Cannot parse access token` — an error that tells you nothing
 * about the actual problem:
 *
 *   IGAA…  Instagram API with Instagram Login.  host: graph.instagram.com
 *          Generated from the Meta app's *Instagram* product. No Facebook Page
 *          required. `/me` resolves to the account that authorised it.
 *
 *   EAA…   Instagram Graph API via Facebook Login. host: graph.facebook.com
 *          The older path. Requires the account to be linked to a Facebook
 *          Page, and requires the numeric IG business account id explicitly.
 *
 * So the token prefix selects the host and the identity strategy. Both produce
 * the same `InstagramData`, and the rest of NEXUS never learns which was used.
 *
 * Without a token the route returns `unconfigured` and the surface renders a
 * connect panel. It never fabricates a follower count — a fake number here
 * would be indistinguishable from the placeholder data Phase 3 exists to
 * delete.
 */

import type { InstagramData, InstagramMedia } from '@/core/data/types';
import { cached, fail, fetchJson, ok, unconfigured } from '../_lib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SOURCE = 'Instagram Graph API';

const SETUP_HINT =
  'Set INSTAGRAM_ACCESS_TOKEN in .env.local. An Instagram-Login token (IGAA…) works alone; a Facebook token (EAA…) also needs INSTAGRAM_USER_ID.';

/* ------------------------------------------------------------------ */
/* Upstream shapes                                                     */
/* ------------------------------------------------------------------ */

interface ProfileResponse {
  id?: string;
  user_id?: string;
  username: string;
  followers_count?: number;
  follows_count?: number;
  media_count?: number;
  profile_picture_url?: string;
}

interface MediaItem {
  id: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
}

interface InsightsResponse {
  data?: Array<{
    name: string;
    values?: Array<{ value: number; end_time?: string }>;
    total_value?: { value: number };
  }>;
}

/** Pull a scalar out of an insights payload, whichever shape it arrived in. */
const metric = (insights: InsightsResponse, name: string): number => {
  const entry = insights.data?.find((d) => d.name === name);
  if (entry?.total_value?.value !== undefined) return entry.total_value.value;
  return entry?.values?.reduce((sum, v) => sum + (v.value ?? 0), 0) ?? 0;
};

const seriesOf = (insights: InsightsResponse, name: string): number[] =>
  insights.data?.find((d) => d.name === name)?.values?.map((v) => v.value ?? 0) ?? [];

const empty = {} as InsightsResponse;

/* ------------------------------------------------------------------ */

export async function GET() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const configuredUserId = process.env.INSTAGRAM_USER_ID;

  if (!token) return unconfigured(SOURCE, SETUP_HINT);

  /* The prefix is the discriminator. Instagram-Login tokens address the
     authorising account as `me`, so no id is needed — which is the whole point
     of that flow. */
  const instagramLogin = token.startsWith('IG');
  const api = instagramLogin
    ? 'https://graph.instagram.com/v21.0'
    : 'https://graph.facebook.com/v21.0';
  const node = instagramLogin ? 'me' : configuredUserId;

  if (!node) {
    return unconfigured(
      SOURCE,
      'A Facebook (EAA…) token also needs INSTAGRAM_USER_ID — the numeric Instagram business account id, not your handle.',
    );
  }

  try {
    const data = await cached<InstagramData>(`instagram:${node}`, 900, async () => {
      const profile = await fetchJson<ProfileResponse>(
        `${api}/${node}?fields=${
          instagramLogin ? 'user_id,' : ''
        }username,followers_count,follows_count,media_count,profile_picture_url&access_token=${token}`,
      );

      const until = Math.floor(Date.now() / 1000);
      const since = until - 30 * 86400;

      const [media, reachInsights, engagementInsights, followerSeries] = await Promise.all([
        fetchJson<{ data?: MediaItem[] }>(
          `${api}/${node}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=25&access_token=${token}`,
        ).catch(() => ({}) as { data?: MediaItem[] }),

        fetchJson<InsightsResponse>(
          `${api}/${node}/insights?metric=reach,profile_views&period=day&metric_type=total_value&access_token=${token}`,
        ).catch(() => empty),

        fetchJson<InsightsResponse>(
          `${api}/${node}/insights?metric=accounts_engaged,total_interactions&period=day&metric_type=total_value&access_token=${token}`,
        ).catch(() => empty),

        fetchJson<InsightsResponse>(
          `${api}/${node}/insights?metric=follower_count&period=day&since=${since}&until=${until}&access_token=${token}`,
        ).catch(() => empty),
      ]);

      const posts = media.data ?? [];
      const followers = profile.followers_count ?? 0;

      /* ---- Per-post insights ----
         Only the nine most recent: each is a separate request and the Graph API
         rate-limits aggressively. Reels expose `views`/`shares`/`saved` that
         images do not, so a failure on any single metric must not lose the
         others — hence the per-post try, not a per-metric one. */
      const enriched: InstagramMedia[] = await Promise.all(
        posts.slice(0, 9).map(async (post) => {
          let reach: number | undefined;
          let views: number | undefined;
          let shares: number | undefined;
          let saved: number | undefined;

          try {
            const insight = await fetchJson<InsightsResponse>(
              `${api}/${post.id}/insights?metric=reach,shares,saved,views&access_token=${token}`,
              { timeoutMs: 6000 },
            );
            reach = metric(insight, 'reach') || undefined;
            views = metric(insight, 'views') || undefined;
            shares = metric(insight, 'shares') || undefined;
            saved = metric(insight, 'saved') || undefined;
          } catch {
            /* Insights are unavailable for some media types and for posts older
               than the insights window. Degrade the field, keep the post. */
          }

          return {
            id: post.id,
            caption: (post.caption ?? '').slice(0, 180),
            mediaType: post.media_type ?? 'IMAGE',
            mediaUrl: post.thumbnail_url || post.media_url || '',
            permalink: post.permalink ?? '',
            timestamp: post.timestamp ?? '',
            likes: post.like_count ?? 0,
            comments: post.comments_count ?? 0,
            reach,
            views,
            shares,
            saved,
          } satisfies InstagramMedia;
        }),
      );

      /* ---- Follower trajectory ----
         The API returns how many followers arrived *each day*, not the running
         total. Charting the raw deltas produces a spiky bar chart that says
         nothing about the account. Back-accumulating from the current total
         reconstructs the real curve: walk the deltas backwards from today,
         subtracting as you go, then reverse. */
      const deltas = seriesOf(followerSeries, 'follower_count');
      const gained30d = deltas.reduce((sum, d) => sum + d, 0);

      const cumulative: number[] = [];
      let running = followers;
      for (let i = deltas.length - 1; i >= 0; i--) {
        cumulative.unshift(running);
        running -= deltas[i];
      }

      const totalEngagement = enriched.reduce((sum, m) => sum + m.likes + m.comments, 0);
      const engagementRate =
        followers && enriched.length ? (totalEngagement / enriched.length / followers) * 100 : 0;

      return {
        username: profile.username,
        followers,
        follows: profile.follows_count ?? 0,
        mediaCount: profile.media_count ?? posts.length,
        profilePicture: profile.profile_picture_url ?? '',
        reach: metric(reachInsights, 'reach'),
        impressions: 0, // Retired by Meta in v21 — `views` replaces it per-media.
        profileViews: metric(reachInsights, 'profile_views'),
        growth: cumulative,
        gained30d,
        reachSeries: [],
        engagementRate,
        reels: posts.filter((p) => p.media_type === 'VIDEO' || p.media_type === 'REELS').length,
        accountsEngaged: metric(engagementInsights, 'accounts_engaged'),
        interactions: metric(engagementInsights, 'total_interactions'),
        topMedia: [...enriched]
          .sort((a, b) => b.likes + b.comments - (a.likes + a.comments))
          .slice(0, 6),
      } satisfies InstagramData;
    });

    return ok(data, SOURCE);
  } catch (err) {
    const message = (err as Error).message;

    /* Code 190 means the token expired or was rejected. That is actionable, so
       it must not surface as a generic 502 — and the fix differs by token type. */
    if (/190|OAuth|access token/i.test(message)) {
      return unconfigured(
        SOURCE,
        instagramLogin
          ? 'Instagram token rejected or expired. Instagram-Login tokens last 60 days — regenerate it in your Meta app under Instagram → API setup.'
          : `Access token rejected or expired. ${SETUP_HINT}`,
      );
    }

    return fail(message, SOURCE);
  }
}
