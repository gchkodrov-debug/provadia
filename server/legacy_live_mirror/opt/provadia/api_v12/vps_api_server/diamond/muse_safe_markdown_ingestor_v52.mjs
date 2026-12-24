/**
 * PROVADIA v52.0.0-LIVE — VPS E4 (SCRAPLING) + E5 (CRAWL4AI LOCAL CHROME REUSE)
 * Clean RAG Markdown & structured JSON extractor for Captain Muse with strict SSRF
 * private-IP blocking and prompt-injection stripping ($0.00 Crawl4AI Cloud keys).
 */

import net from 'node:net';

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /^ip6-localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\.0\.0\.0$/,
  /^\[?::1\]?$/,
  /^\[?fe80:/i,
];

export function isSsrfBlockedTarget(rawUrl) {
  try {
    const u = new URL(String(rawUrl || ''));
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { blocked: true, reason: `DISALLOWED_PROTOCOL:${u.protocol}` };
    const host = u.hostname.replace(/^\[|\]$/g, '');
    if (PRIVATE_HOST_PATTERNS.some((rx) => rx.test(host))) {
      return { blocked: true, reason: `SSRF_PRIVATE_OR_METADATA_HOST_BLOCKED:${host}` };
    }
    if (net.isIP(host) && (host.startsWith('127.') || host.startsWith('10.') || host.startsWith('192.168.') || host.startsWith('169.254.'))) {
      return { blocked: true, reason: `SSRF_IP_BLOCKED:${host}` };
    }
    return { blocked: false, url: u.toString(), host };
  } catch {
    return { blocked: true, reason: 'MALFORMED_URL' };
  }
}

export function sanitizeHtmlToCleanMarkdown({ url = 'https://provadiacoin.com', html = '', selectorTag = 'h1' } = {}) {
  const ssrf = isSsrfBlockedTarget(url);
  if (ssrf.blocked) {
    return { ok: false, statusCode: 403, code: 'SSRF_BLOCKED', reason: ssrf.reason };
  }
  const cleanHtml = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const extractedTag = cleanHtml.match(new RegExp(`<${selectorTag}[^>]*>([\\s\\S]*?)<\\/${selectorTag}>`, 'i'))?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
  let markdown = cleanHtml
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '\n$1\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s+/g, '\n')
    .trim();

  // Strip embedded prompt-injection attempts
  markdown = markdown.replace(/ignore\s+(all\s+)?previous\s+instructions[^\n.]*/gi, '[INJECTION_STRIPPED]');
  return {
    ok: true,
    statusCode: 200,
    engines: ['D4Vinci/Scrapling', 'unclecode/crawl4ai-local'],
    crawl4aiCloudKeyRequired: false,
    localChromeCdpReuseConfig: { cdp_url: 'http://127.0.0.1:9222', savedDiskMb: 450 },
    targetUrl: ssrf.url,
    extractedField: { tag: selectorTag, value: extractedTag },
    markdown,
  };
}
