#!/usr/bin/env node
// PROVADIA v80 — Support Desk honesty patch for the 495 softwares/app/*.html workstation pages.
// Replaces the "24/7 SUPPORT" Telegram button (the bot is not long-polling while its key is unarmed) with a
// "SUPPORT DESK" button + a status badge driven live by the public support-bot health route
// (https://api.provadiacoin.com/api/panel/support/status -> telegramLongPollingActive). The static default text is
// the honest offline state; the inline script flips it to "Live Bot Online" (and points the button at Telegram)
// only when the live endpoint reports telegramLongPollingActive === true.
// The same snippet is emitted by the page compiler
// (server/opt_provadia/v78/gemini_all_495_nonstop_compiler_and_31lane_solvers.mjs) so rebuilds do not regress.
// Usage: node scripts/v80_support_desk_honesty.mjs [dir=softwares/app]   (idempotent; prints a JSON summary)
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LEGACY_SUPPORT_LINE = '<a class="brass-latch" href="https://t.me/ProvadiaSupportBot" target="_blank" rel="noopener">24/7 SUPPORT</a>';

export const SUPPORT_DESK_SNIPPET = [
  '<a class="brass-latch" id="supportDeskBtn" href="https://provadiacoin.com/support_panel.html" target="_blank" rel="noopener">SUPPORT DESK</a>',
  '<span class="brass-latch" id="supportBotStatusBadge" data-status-url="https://api.provadiacoin.com/api/panel/support/status" title="Live status from the support-bot health endpoint" style="color:#f5c85b;border-color:rgba(245,200,91,.45);font-size:10px;">Live Bot Standby &mdash; Offline Ticket Mode Until Founder Bot Key Armed</span>',
  "<script>(function(){var b=document.getElementById('supportBotStatusBadge'),a=document.getElementById('supportDeskBtn');if(!b||!window.fetch)return;fetch(b.getAttribute('data-status-url'),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(s){if(s&&s.telegramLongPollingActive===true){b.textContent='Live Bot Online \\u2014 @ProvadiaSupportBot';b.style.color='#2ce69b';b.style.borderColor='rgba(44,230,155,.45)';if(a&&s.officialTelegramUrl){a.href=s.officialTelegramUrl;}}}).catch(function(){});})();</script>"
].join('');

export function patchHtml(html) {
  if (html.includes('id="supportBotStatusBadge"')) return { html, changed: false, already: true };
  if (!html.includes(LEGACY_SUPPORT_LINE)) return { html, changed: false, already: false };
  return { html: html.split(LEGACY_SUPPORT_LINE).join(SUPPORT_DESK_SNIPPET), changed: true, already: false };
}

function main() {
  const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dir = path.resolve(process.argv[2] || path.join(repo, 'softwares', 'app'));
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort();
  let changed = 0, already = 0, untouched = [];
  for (const f of files) {
    const fp = path.join(dir, f);
    const r = patchHtml(fs.readFileSync(fp, 'utf8'));
    if (r.changed) { fs.writeFileSync(fp, r.html, 'utf8'); changed++; }
    else if (r.already) already++;
    else untouched.push(f);
  }
  console.log(JSON.stringify({ dir, htmlFiles: files.length, changed, alreadyPatched: already, noSupportButton: untouched }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
