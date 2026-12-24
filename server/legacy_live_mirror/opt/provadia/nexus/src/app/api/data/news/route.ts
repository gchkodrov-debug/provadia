/**
 * News — Hacker News (Algolia) + RSS.
 *
 * Both keyless and both real. RSS is fetched server-side because feeds do not
 * send CORS headers, and parsed with a small regex reader rather than pulling
 * in an XML dependency: feed markup is shallow and predictable, and the parser
 * only needs four fields.
 *
 * Articles are returned raw. Summarisation happens on demand through the
 * assistant so we never spend model quota on stories nobody opened.
 */

import { getSettings } from '../../_settings';
import type { Article, NewsData } from '@/core/data/types';
import { cached, fail, fetchJson, fetchText, ok, stripHtml } from '../_lib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SOURCE = 'Hacker News · RSS';

interface AlgoliaHit {
  objectID: string;
  title?: string;
  story_title?: string;
  url?: string;
  story_url?: string;
  points?: number;
  num_comments?: number;
  created_at?: string;
  author?: string;
}

const parseRss = (xml: string, sourceLabel: string): Article[] => {
  const items = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) ?? [];

  return items.slice(0, 12).map((item, i) => {
    const pick = (tag: string): string => {
      const match = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i').exec(item);
      return match ? stripHtml(match[1]) : '';
    };

    // Atom puts the URL in an attribute rather than a text node.
    const linkAttr = /<link[^>]*href=["']([^"']+)["']/i.exec(item)?.[1];
    const url = pick('link') || linkAttr || '';

    return {
      id: `${sourceLabel}-${pick('guid') || url || i}`,
      title: pick('title') || 'Untitled',
      summary: (pick('description') || pick('summary') || pick('content')).slice(0, 420),
      url,
      source: sourceLabel,
      publishedAt: pick('pubDate') || pick('published') || pick('updated') || '',
    } satisfies Article;
  });
};

export async function GET() {
  try {
    const { settings, rev } = await getSettings();
    const NEWS_FEEDS = settings.news.feeds;
    const data = await cached<NewsData>(`news:${rev}`, 420, async () => {
      const collected: Article[] = [];
      const feeds: string[] = [];

      await Promise.all(
        NEWS_FEEDS.map(async (feed) => {
          try {
            if (feed.kind === 'hn') {
              const res = await fetchJson<{ hits: AlgoliaHit[] }>(
                'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=12',
                { timeoutMs: 7000 },
              );
              for (const hit of res.hits ?? []) {
                const title = hit.title ?? hit.story_title;
                if (!title) continue;
                collected.push({
                  id: `hn-${hit.objectID}`,
                  title,
                  summary: '',
                  url: hit.url ?? hit.story_url ?? `https://news.ycombinator.com/item?id=${hit.objectID}`,
                  source: feed.label,
                  publishedAt: hit.created_at ?? '',
                  points: hit.points,
                  comments: hit.num_comments,
                });
              }
            } else {
              const xml = await fetchText(feed.url, { timeoutMs: 7000 });
              collected.push(...parseRss(xml, feed.label));
            }
            feeds.push(feed.label);
          } catch {
            /* a dead feed drops out silently; the others still render */
          }
        }),
      );

      if (!collected.length) throw new Error('All news feeds unreachable');

      // Interleave sources so one prolific feed cannot dominate the stack.
      const bySource = new Map<string, Article[]>();
      for (const article of collected) {
        const list = bySource.get(article.source) ?? [];
        list.push(article);
        bySource.set(article.source, list);
      }

      const interleaved: Article[] = [];
      const lists = [...bySource.values()];
      for (let i = 0; i < 12; i++) {
        for (const list of lists) {
          const item = list[i];
          if (item) interleaved.push(item);
        }
      }

      return {
        articles: interleaved.slice(0, 24),
        feeds,
      } satisfies NewsData;
    });

    return ok(data, SOURCE);
  } catch (err) {
    return fail((err as Error).message, SOURCE);
  }
}
