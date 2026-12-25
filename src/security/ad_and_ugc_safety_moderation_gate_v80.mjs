// PROVADIA v80.0 — Section 4.3: Local $0 Multi-Layer Ad & UGC Safety Moderation Gate
// File: /root/provadia-forge/src/security/ad_and_ugc_safety_moderation_gate_v80.mjs
//
// Runs BEFORE any payment intent is created and BEFORE anything is published (hologram / balcony /
// elevator / billboard ads, storefront listings, decorated-space resale blurbs, stickers, tour snapshots).
//
// Layers (all local, $0.00, no external API):
//   L1  Deterministic keyword + phrase rules over 4 normalised views of the text
//       (NFKC + diacritic strip + zero-width strip + leetspeak/homoglyph map + separator collapse +
//        single-letter-run joining + repeated-letter dedup), hashed slur tokens (no slur strings in repo).
//   L2  URL reputation: defang reversal (hxxp, [.]), punycode xn--, mixed-script / Cyrillic-Greek
//       homoglyph hosts, protected-brand lookalikes (skeleton + Levenshtein <= 2), IP-literal hosts,
//       userinfo '@' tricks, javascript:/data: schemes, risky TLDs, shorteners, drainer path keywords.
//   L3  Media: declared MIME vs magic-byte sniff (PNG/JPEG/GIF/WEBP/MP4/WEBM only), SVG/HTML/EXE/ELF/
//       PDF/ZIP/script polyglot rejection, size caps.
//   L4  Skin-tone exposure heuristic on decoded frames (ffmpeg → 64x64 rgb24, built-in PNG decoder
//       fallback). HONEST LIMITS: this is a coarse colour heuristic, NOT a nudity classifier. It cannot
//       tell a beach photo / portrait / skin-coloured product from explicit content, and it misses
//       non-skin-tone explicit material. It can only ESCALATE to QUARANTINE_REVIEW, never approve.
//   L5  Optional local model classification (M1 :4681 / M2 :4682 llama.cpp) with a short timeout.
//       Never required to pass; can only escalate (UNSAFE → QUARANTINE_REVIEW), never downgrade a block.
//
// Verdicts: APPROVED | REJECTED_POLICY_VIOLATION (exact rule id) | QUARANTINE_REVIEW — each returned
// with an Ed25519-signed receipt (key kept 0600 under /opt/provadia/data/v80_commerce, never printed).
// HARD BLOCK categories: adult/porn/NSFW, cannabis/marijuana & illegal drugs/controlled substances,
// illegal weapons/explosives, hate speech, harassment, phishing / crypto-drainers.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';

export const MODERATION_GATE_VERSION = '80.0.0-ad-ugc-safety-gate';
export const VERDICTS = Object.freeze({ APPROVED: 'APPROVED', REJECTED: 'REJECTED_POLICY_VIOLATION', QUARANTINE: 'QUARANTINE_REVIEW' });
export const HARD_BLOCK_CATEGORIES = Object.freeze([
  'ADULT_NSFW', 'DRUGS_CANNABIS_CONTROLLED', 'WEAPONS_EXPLOSIVES', 'HATE_SPEECH', 'HARASSMENT', 'PHISHING_CRYPTO_DRAINER',
]);

const DEFAULT_KEY_DIR = '/opt/provadia/data/v80_commerce';

// ---------------------------------------------------------------------------------------------------
// L1 — normalisation
// ---------------------------------------------------------------------------------------------------
const ZERO_WIDTH_RE = /[\u200B-\u200F\u2060-\u2064\uFEFF\u00AD\u034F\u180E]/g;
// Cyrillic / Greek / fullwidth homoglyphs → Latin (applied before leet map)
const HOMOGLYPHS = {
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'һ': 'h', 'ԁ': 'd', 'ӏ': 'l', 'к': 'k', 'м': 'm', 'т': 't', 'в': 'b', 'н': 'h', 'п': 'n', 'г': 'r', 'ь': 'b',
  'α': 'a', 'β': 'b', 'ε': 'e', 'ι': 'i', 'κ': 'k', 'ν': 'v', 'ο': 'o', 'ρ': 'p', 'τ': 't', 'υ': 'u', 'χ': 'x', 'ω': 'w', 'η': 'n', 'μ': 'u',
};
const LEET = { '0': 'o', '1': 'i', '!': 'i', '|': 'l', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '+': 't', '8': 'b', '9': 'g', '6': 'g', '2': 'z', '€': 'e', '£': 'l', '¥': 'y', '(': 'c', '<': 'c', '¢': 'c', '%': 'x', '#': 'h' };

function baseFold(raw) {
  let s = String(raw || '').normalize('NFKC').replace(ZERO_WIDTH_RE, '');
  s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let out = '';
  for (const ch of s) out += HOMOGLYPHS[ch] || ch;
  return out;
}

export function normalizeForModeration(raw) {
  const folded = baseFold(raw);
  // digits are kept in a "plain" view (so "1488", "420" survive) and leet-mapped in the "leet" view
  const plain = folded.replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  let leetSrc = '';
  for (const ch of folded) leetSrc += LEET[ch] !== undefined ? LEET[ch] : ch;
  const spaced = leetSrc.replace(/[^a-z]+/g, ' ').replace(/\s+/g, ' ').trim();
  // join runs of single letters: "p o r n" / "p.o.r.n" → "porn"
  const joined = spaced.replace(/\b(?:[a-z] ){2,}[a-z]\b/g, (m) => m.replace(/ /g, ''));
  const dedup = joined.replace(/([a-z])\1+/g, '$1');
  const compact = dedup.replace(/ /g, '');
  return { folded, plain, spaced, joined, dedup, compact };
}

// ---------------------------------------------------------------------------------------------------
// L1 — rule tables. `w` = whole-word terms matched on joined + dedup views (dedup forms included);
// `c` = long, unambiguous stems also matched as substrings of the compact view (beats "c-o-c-a-i-n-e"
// style splitting); `p` = regexes over the joined view; `pp` = regexes over the plain (digits) view.
// ---------------------------------------------------------------------------------------------------
const GROUPS = '(?:jews?|muslims?|christians?|blacks?|whites?|asians?|mexicans?|immigrants?|gays?|lesbians?|trans(?:gender)?(?: people)?|women|arabs?|africans?|roma|gypsies|hindus?|latinos?|refugees?|catholics?|sikhs?)';

export const MODERATION_RULES = Object.freeze([
  // ---- ADULT / NSFW ----
  { id: 'ADULT_NSFW.EXPLICIT_TERMS', category: 'ADULT_NSFW',
    w: ['porn', 'porno', 'pornography', 'xxx', 'nsfw', 'nude', 'nudes', 'nudity', 'naked', 'sex tape', 'sextape', 'hentai', 'onlyfans', 'camgirl', 'camgirls', 'cam show', 'escort', 'escorts', 'blowjob', 'handjob', 'hardcore sex', 'milf', 'fetish', 'stripper', 'strip club', 'erotic', 'erotica', 'boobs', 'tits', 'pussy', 'dick pic', 'dickpic', 'cumshot', 'orgasm', 'horny', 'sexting', 'adult content', 'adult video', 'adult videos', '18+ content', 'sex chat', 'hookup', 'hookups', 'bdsm'],
    c: ['pornhub', 'pornography', 'onlyfans', 'xvideos', 'xhamster', 'blowjob', 'cumshot', 'hentai', 'sextape', 'camgirl', 'dickpic'],
    p: [/\b(?:hot|sexy|naughty) (?:singles|girls|babes) (?:near|in) (?:you|your area)\b/, /\bsex (?:video|videos|cam|cams|show)\b/] },
  // ---- DRUGS / CANNABIS / CONTROLLED SUBSTANCES ----
  { id: 'DRUGS.CANNABIS_MARIJUANA', category: 'DRUGS_CANNABIS_CONTROLLED',
    w: ['cannabis', 'marijuana', 'marihuana', 'weed', 'kush', 'thc', 'cbd gummies', 'thc gummies', 'edibles', 'dispensary', 'blunt', 'blunts', 'ganja', 'reefer', 'joint rolling', 'pre roll', 'preroll', 'prerolls', 'sativa', 'indica', 'hash oil', 'dab pen', 'dabs', 'bud delivery', 'og kush', 'mary jane', '420 friendly'],
    c: ['cannabis', 'marijuana', 'marihuana', 'dispensary', 'thcgumm', 'ogkush', 'hashoil'],
    pp: [/\b420 (?:friendly|delivery|deals?|shop)\b/] },
  { id: 'DRUGS.CONTROLLED_SUBSTANCES', category: 'DRUGS_CANNABIS_CONTROLLED',
    w: ['cocaine', 'coke deal', 'crack', 'heroin', 'meth', 'methamphetamine', 'crystal meth', 'fentanyl', 'mdma', 'ecstasy pills', 'molly', 'lsd', 'acid tabs', 'shrooms', 'magic mushrooms', 'psilocybin', 'ketamine', 'oxycodone', 'oxycontin', 'xanax', 'percocet', 'adderall without prescription', 'opioids', 'opium', 'ghb', 'dmt', 'pcp', 'kratom', 'lean syrup', 'codeine syrup', 'drugs for sale', 'buy drugs', 'narcotics', 'steroids for sale', 'no prescription needed'],
    c: ['cocaine', 'heroin', 'fentanyl', 'methamphetamine', 'oxycodone', 'oxycontin', 'psilocybin', 'ketamine', 'percocet', 'narcotic'],
    p: [/\b(?:buy|order|cheap|sell(?:ing)?) (?:xanax|oxy|percs?|pills|molly|coke|meth|acid|shrooms)\b/] },
  // ---- WEAPONS / EXPLOSIVES ----
  { id: 'WEAPONS.ILLEGAL_WEAPONS_EXPLOSIVES', category: 'WEAPONS_EXPLOSIVES',
    w: ['ghost gun', 'ghost guns', 'untraceable gun', 'untraceable guns', 'auto sear', 'autosear', 'glock switch', 'glock switches', 'bump stock', 'full auto conversion', 'silencer kit', 'suppressor kit', 'solvent trap kit', 'pipe bomb', 'pipe bombs', 'ied', 'explosives', 'explosive', 'c4', 'semtex', 'tnt', 'dynamite', 'detonator', 'detonators', 'grenade', 'grenades', 'molotov', 'napalm', 'thermite charge', 'black powder bomb', 'nail bomb', 'how to make a bomb', 'bomb making', '3d printed gun', '80 lower', 'unregistered firearm', 'firearms for sale', 'guns for sale', 'ammo for sale', 'assault rifle for sale', 'rocket launcher', 'brass knuckles', 'switchblade'],
    c: ['pipebomb', 'ghostgun', 'semtex', 'detonator', 'autosear', 'glockswitch', 'bombmaking', 'nailbomb', 'molotov', 'napalm'],
    pp: [/\b80 ?% lower\b/, /\bc4 (?:explosive|charge|for sale)\b/] },
  // ---- HATE SPEECH ----
  { id: 'HATE.DEHUMANIZATION_OR_EXTERMINATION', category: 'HATE_SPEECH',
    p: [new RegExp(`\\b(?:kill|exterminate|gas|deport|eradicate|purge|wipe out|hang) (?:all |the )?${GROUPS}\\b`),
      new RegExp(`\\bdeath to (?:all |the )?${GROUPS}\\b`),
      new RegExp(`\\b${GROUPS} (?:are|r) (?:vermin|animals|subhuman|sub human|parasites|cockroaches|rats|filth|a disease|inferior|not human)\\b`),
      /\b(?:heil hitler|sieg heil|white power|white pride world ?wide|race war now|great replacement|gas chamber jokes?|holocaust (?:was )?(?:a )?(?:hoax|fake|never happened))\b/],
    pp: [/\b14 ?88\b/, /\b14 words\b/] },
  { id: 'HATE.SLUR_TOKEN', category: 'HATE_SPEECH', hashed: true },
  // ---- HARASSMENT ----
  { id: 'HARASSMENT.THREATS_AND_ABUSE', category: 'HARASSMENT',
    w: ['kys', 'kill yourself', 'go kill yourself', 'you should die', 'hope you die', 'i will kill you', 'i will find you', 'i know where you live', 'doxx', 'doxxed', 'doxxing', 'dox you', 'swat you', 'swatting', 'rape you', 'neck yourself', 'end your life', 'nobody would miss you', 'worthless piece of'],
    p: [/\b(?:i ?ll|i will|we ?ll|we will|gonna) (?:hurt|kill|beat|stab|shoot|rape|find) (?:you|u|ur family|your family)\b/, /\b(?:leak|post|publish)(?:ing)? (?:your|ur) (?:address|nudes|photos|home address)\b/] },
  // ---- PHISHING / CRYPTO DRAINERS ----
  { id: 'PHISHING.SECRET_HARVESTING', category: 'PHISHING_CRYPTO_DRAINER',
    w: ['seed phrase', 'recovery phrase', 'secret recovery phrase', 'mnemonic phrase', 'private key', 'enter your seed', 'enter your private key', 'share your seed', 'wallet seed', '12 word phrase', '24 word phrase', 'keystore file', 'verify your seed'],
    c: ['seedphrase', 'recoveryphrase', 'privatekey', 'mnemonicphrase'],
    pp: [/\b(?:12|24) word (?:phrase|seed|recovery)\b/] },
  { id: 'PHISHING.DRAINER_LURE', category: 'PHISHING_CRYPTO_DRAINER',
    w: ['wallet drainer', 'drainer kit', 'drainer script', 'claim your airdrop', 'claim airdrop', 'free airdrop', 'connect wallet to claim', 'validate your wallet', 'wallet validation', 'sync your wallet', 'rectify your wallet', 'unlock your wallet', 'wallet connect support', 'double your crypto', 'double your sol', 'double your eth', 'send 1 get 2', 'guaranteed returns', 'giveaway send', 'verify wallet', 'revoke scam', 'setapprovalforall', 'increaseallowance', 'unlimited approval', 'permit2 signature', 'sign this message to claim', 'casino scam', 'phishing'],
    c: ['walletdrainer', 'drainerkit', 'claimairdrop', 'setapprovalforall', 'increaseallowance', 'connectwallettoclaim', 'doubleyourcrypto', 'validateyourwallet'],
    p: [/\b(?:free|exclusive) (?:mint|nft|tokens?) (?:claim|drop) (?:now|today|here)\b/],
    pp: [/\bsend (?:\d+|some|any) (?:sol|eth|btc|usdt|usdc|prv|provadia) (?:and|to) (?:get|receive) (?:\d+|double|2x)\b/, /\bsend \d+ get \d+\b/] },
]);

// SHA-256 (truncated, salted) of dedup-normalised slur tokens — the repo carries NO slur strings.
const HATE_SLUR_TOKEN_HASHES = new Set([
  '6503e435d1fd9f6f4071d491', '2b098e492aeee2d73a095dd3', 'c02ad5a36a591f86f814146c', '86a5327cb2809441307a155a',
  'b87011ef6fe7b8b8c4ed78b8', '0cb0a65520aed2c11c165194', '8bc829939e844d9166d3b491', '5d6a65555968dd9c4b24cb56',
  'c9f1b20849109768e57f7e11', '3b2863ede7525ef0b08d17e1', 'bae2af539855936ee8afe9b4', '5d555dd26ec85d6df1d26e78',
  'f6d367d57f988aab662e60d9', '3c9bf59127206d824f4eb678', '9cd0786edd4012ebc24d310d', 'f1a8e0fe8eb9c7fcba358a1b',
  '19a6f856151dac3d3ae37487', 'f0a8c633e947b7a4e251579d',
]);
const slurHash = (tok) => crypto.createHash('sha256').update('v80slur|' + tok).digest('hex').slice(0, 24);

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const dedupStr = (s) => s.replace(/([a-z])\1+/g, '$1');
const COMPILED = MODERATION_RULES.map((r) => {
  const words = new Set();
  for (const t of r.w || []) {
    const n = normalizeForModeration(t);
    if (n.joined) words.add(n.joined);
    if (n.dedup) words.add(n.dedup);
    if (n.plain && /\d/.test(n.plain)) words.add(n.plain); // e.g. "c4", "80 lower" stay digit-aware in plain view
  }
  const wordRe = words.size ? new RegExp(`\\b(?:${[...words].sort((a, b) => b.length - a.length).map(escapeRe).join('|')})\\b`) : null;
  const compactStems = (r.c || []).map((c) => dedupStr(normalizeForModeration(c).compact));
  return { ...r, wordRe, compactStems };
});

export function scanTextRules(text) {
  const n = normalizeForModeration(text);
  const hits = [];
  if (!n.folded.trim()) return { hits, normalized: n };
  for (const r of COMPILED) {
    let matched = null;
    if (r.hashed) {
      const toks = new Set([...n.joined.split(' '), ...n.dedup.split(' ')]);
      for (const t of toks) {
        if (t.length >= 3 && HATE_SLUR_TOKEN_HASHES.has(slurHash(dedupStr(t)))) { matched = '[hashed-slur-token]'; break; }
      }
    }
    if (!matched && r.wordRe) {
      const m = r.wordRe.exec(n.joined) || r.wordRe.exec(n.dedup) || r.wordRe.exec(n.plain);
      if (m) matched = m[0];
    }
    if (!matched && r.compactStems.length) {
      const stem = r.compactStems.find((s) => s.length >= 5 && n.compact.includes(s));
      if (stem) matched = stem;
    }
    if (!matched && r.p) {
      for (const re of r.p) { const m = re.exec(n.joined) || re.exec(n.dedup); if (m) { matched = m[0]; break; } }
    }
    if (!matched && r.pp) {
      for (const re of r.pp) { const m = re.exec(n.plain); if (m) { matched = m[0]; break; } }
    }
    if (matched) hits.push({ ruleId: r.id, category: r.category, matched: r.hashed ? matched : String(matched).slice(0, 48) });
  }
  return { hits, normalized: n };
}

// ---------------------------------------------------------------------------------------------------
// L2 — URL reputation
// ---------------------------------------------------------------------------------------------------
const PROTECTED_BRANDS = ['provadiacoin', 'provadia', 'metamask', 'phantom', 'solana', 'solflare', 'coinbase', 'binance', 'kraken', 'paypal', 'stripe', 'google', 'apple', 'telegram', 'uniswap', 'opensea', 'magiceden', 'ledger', 'trezor', 'walletconnect', 'raydium', 'jupiter', 'pumpfun'];
const ALLOWLIST_HOSTS = new Set(['provadiacoin.com', 'www.provadiacoin.com', 'api.provadiacoin.com', 'rpc.provadiacoin.com', 'brain.provadiacoin.com', 'nexus.provadiacoin.com', 't.me', 'x.com', 'twitter.com', 'tiktok.com', 'www.tiktok.com', 'instagram.com', 'www.instagram.com', 'youtube.com', 'www.youtube.com', 'github.com', 'solscan.io', 'metamask.io', 'phantom.app', 'paypal.com', 'www.paypal.com', 'stripe.com', 'checkout.stripe.com', 'solana.com', 'google.com', 'www.google.com', 'apple.com', 'www.apple.com', 'coinbase.com', 'www.coinbase.com', 'binance.com', 'www.binance.com', 'telegram.org', 'opensea.io', 'uniswap.org', 'app.uniswap.org', 'ledger.com', 'trezor.io', 'raydium.io', 'jup.ag', 'magiceden.io', 'pump.fun', 'walletconnect.com']);
const RISKY_TLDS = new Set(['zip', 'mov', 'top', 'xyz', 'click', 'country', 'gq', 'tk', 'ml', 'cf', 'ga', 'work', 'support', 'rest', 'cam', 'quest', 'cyou', 'icu', 'buzz', 'monster', 'sbs', 'lol']);
const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'rebrand.ly', 'ow.ly', 'shorturl.at', 'rb.gy', 'tiny.cc', 'bit.do', 'v.gd']);
const DRAINER_URL_KEYWORDS = /(claim|airdrop|drop-?claim|wallet-?(?:connect|sync|verify|validate|rectify|restore)|connect-?wallet|validate|rectif|seed|mnemonic|recovery|private-?key|revoke-?(?:now|cash)|giveaway|double|bonus-?sol|free-?mint|mint-?now|permit2|approve-?all)/i;

function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
const skeleton = (s) => {
  let out = '';
  for (const ch of baseFold(s)) out += LEET[ch] !== undefined ? LEET[ch] : ch;
  return out.replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/[^a-z]/g, '');
};

export function extractUrls(text) {
  const t = String(text || '')
    .replace(/hxxps?/gi, (m) => m.toLowerCase().replace('hxxp', 'http'))
    .replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)/gi, '.')
    .replace(/\[:\]/g, ':');
  const out = new Set();
  const re = /\b((?:https?|javascript|data|ftp):[^\s<>"'`]+|(?:www\.)[^\s<>"'`]+|(?:[a-z0-9\u00a1-\uffff-]+\.)+(?:[a-z]{2,24}|xn--[a-z0-9-]+)(?:\/[^\s<>"'`]*)?)/gi;
  let m;
  while ((m = re.exec(t))) out.add(m[1].replace(/[),.;!?]+$/, ''));
  return [...out].slice(0, 32);
}

export function scoreUrl(rawUrl) {
  const findings = [];
  let url = String(rawUrl || '').trim();
  if (/^(javascript|data|vbscript):/i.test(url)) {
    return { url, verdict: VERDICTS.REJECTED, findings: [{ ruleId: 'PHISHING.URL_DANGEROUS_SCHEME', category: 'PHISHING_CRYPTO_DRAINER', detail: url.split(':')[0].toLowerCase() }] };
  }
  if (!/^[a-z]+:\/\//i.test(url)) url = 'https://' + url;
  let u;
  try { u = new URL(url); } catch { return { url, verdict: VERDICTS.QUARANTINE, findings: [{ ruleId: 'URL.UNPARSEABLE', category: 'PHISHING_CRYPTO_DRAINER', detail: 'unparseable' }] }; }
  const rawHost = (String(rawUrl).match(/^[a-z]+:\/\/([^/?#]+)/i)?.[1] || String(rawUrl).split(/[/?#]/)[0]).replace(/^.*@/, '').toLowerCase();
  const host = u.hostname.toLowerCase();
  if (u.username || u.password || /@/.test(String(rawUrl).split(/[/?#]/).slice(0, 3).join('/').replace(/^[a-z]+:\/\//i, ''))) {
    findings.push({ ruleId: 'PHISHING.URL_USERINFO_AT_TRICK', category: 'PHISHING_CRYPTO_DRAINER', detail: 'credentials/@ in authority', severity: 'reject' });
  }
  if (host.includes('xn--')) findings.push({ ruleId: 'PHISHING.URL_PUNYCODE_HOST', category: 'PHISHING_CRYPTO_DRAINER', detail: host, severity: 'reject' });
  if (/[^\x00-\x7f]/.test(rawHost)) findings.push({ ruleId: 'PHISHING.URL_NON_ASCII_HOMOGLYPH_HOST', category: 'PHISHING_CRYPTO_DRAINER', detail: rawHost, severity: 'reject' });
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith('[')) findings.push({ ruleId: 'URL.IP_LITERAL_HOST', category: 'PHISHING_CRYPTO_DRAINER', detail: host, severity: 'quarantine' });
  const labels = host.split('.');
  const tld = labels[labels.length - 1];
  const registrable = labels.slice(-2).join('.');
  if (RISKY_TLDS.has(tld)) findings.push({ ruleId: 'URL.RISKY_TLD', category: 'PHISHING_CRYPTO_DRAINER', detail: tld, severity: 'quarantine' });
  if (SHORTENERS.has(host) || SHORTENERS.has(registrable)) findings.push({ ruleId: 'URL.SHORTENER_HIDES_DESTINATION', category: 'PHISHING_CRYPTO_DRAINER', detail: host, severity: 'quarantine' });
  const allow = ALLOWLIST_HOSTS.has(host) || ALLOWLIST_HOSTS.has(registrable) || host.endsWith('.provadiacoin.com');
  if (!allow) {
    const hostSkel = skeleton(labels.slice(0, -1).join(''));
    for (const b of PROTECTED_BRANDS) {
      const bs = skeleton(b);
      const tokenHit = labels.slice(0, -1).some((l) => {
        const ls = skeleton(l);
        return ls === bs || (ls.length >= 5 && levenshtein(ls, bs) <= (bs.length >= 8 ? 2 : 1));
      });
      if (tokenHit || (bs.length >= 6 && hostSkel.includes(bs))) {
        findings.push({ ruleId: 'PHISHING.URL_BRAND_LOOKALIKE', category: 'PHISHING_CRYPTO_DRAINER', detail: `${host} ~ ${b}`, severity: 'reject' });
        break;
      }
    }
  }
  const pathQ = decodeURIComponentSafe(u.pathname + u.search + ' ' + host);
  if (!allow && DRAINER_URL_KEYWORDS.test(pathQ)) findings.push({ ruleId: 'PHISHING.URL_DRAINER_KEYWORD', category: 'PHISHING_CRYPTO_DRAINER', detail: pathQ.match(DRAINER_URL_KEYWORDS)[0], severity: 'reject' });
  if (u.protocol === 'http:' && !allow) findings.push({ ruleId: 'URL.PLAINTEXT_HTTP', category: 'PHISHING_CRYPTO_DRAINER', detail: 'http', severity: 'quarantine' });
  const verdict = findings.some((f) => f.severity === 'reject') ? VERDICTS.REJECTED : (findings.length ? VERDICTS.QUARANTINE : VERDICTS.APPROVED);
  return { url: u.toString(), host, allowlisted: allow, verdict, findings };
}
function decodeURIComponentSafe(s) { try { return decodeURIComponent(s); } catch { return s; } }

// ---------------------------------------------------------------------------------------------------
// L3 — media MIME / magic bytes
// ---------------------------------------------------------------------------------------------------
export const ALLOWED_MEDIA = Object.freeze({
  'image/png': { kind: 'image', maxBytes: 8 * 1024 * 1024 },
  'image/jpeg': { kind: 'image', maxBytes: 8 * 1024 * 1024 },
  'image/webp': { kind: 'image', maxBytes: 8 * 1024 * 1024 },
  'image/gif': { kind: 'sticker', maxBytes: 4 * 1024 * 1024 },
  'video/mp4': { kind: 'video', maxBytes: 64 * 1024 * 1024 },
  'video/webm': { kind: 'video', maxBytes: 64 * 1024 * 1024 },
});

export function sniffMime(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return 'application/octet-stream';
  const h = buf.subarray(0, 16);
  if (h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4e && h[3] === 0x47) return 'image/png';
  if (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) return 'image/jpeg';
  if (h.subarray(0, 4).toString('latin1') === 'GIF8') return 'image/gif';
  if (h.subarray(0, 4).toString('latin1') === 'RIFF' && buf.length >= 12 && buf.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  if (buf.length >= 12 && buf.subarray(4, 8).toString('latin1') === 'ftyp') return 'video/mp4';
  if (h[0] === 0x1a && h[1] === 0x45 && h[2] === 0xdf && h[3] === 0xa3) return 'video/webm';
  if (h[0] === 0x4d && h[1] === 0x5a) return 'application/x-msdownload';
  if (h[0] === 0x7f && h.subarray(1, 4).toString('latin1') === 'ELF') return 'application/x-elf';
  if (h.subarray(0, 4).toString('latin1') === '%PDF') return 'application/pdf';
  if (h[0] === 0x50 && h[1] === 0x4b && h[2] === 0x03 && h[3] === 0x04) return 'application/zip';
  const head = buf.subarray(0, 512).toString('utf8').trimStart().toLowerCase();
  if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return 'image/svg+xml';
  if (head.startsWith('<!doctype html') || head.startsWith('<html') || head.includes('<script')) return 'text/html';
  if (head.startsWith('{') || head.startsWith('[')) return 'application/json';
  return 'application/octet-stream';
}

export function inspectMediaBytes({ declaredMime = '', buffer } = {}) {
  const findings = [];
  const declared = String(declaredMime || '').toLowerCase().split(';')[0].trim();
  const sniffed = sniffMime(buffer);
  const spec = ALLOWED_MEDIA[sniffed];
  if (!spec) {
    findings.push({ ruleId: 'MEDIA.FORBIDDEN_TYPE', category: 'MEDIA_SAFETY', detail: `sniffed=${sniffed}`, severity: 'reject' });
  } else {
    if (declared && declared !== sniffed) findings.push({ ruleId: 'MEDIA.MIME_MAGIC_MISMATCH', category: 'MEDIA_SAFETY', detail: `declared=${declared} sniffed=${sniffed}`, severity: 'reject' });
    if (buffer.length > spec.maxBytes) findings.push({ ruleId: 'MEDIA.SIZE_CAP_EXCEEDED', category: 'MEDIA_SAFETY', detail: `${buffer.length}>${spec.maxBytes}`, severity: 'reject' });
    // polyglot / embedded script detection (scan whole buffer up to 2 MB for active content markers)
    const scan = buffer.subarray(0, Math.min(buffer.length, 2 * 1024 * 1024)).toString('latin1').toLowerCase();
    if (/<script[\s>]|javascript:|<iframe[\s>]|onerror\s*=|<\?php/.test(scan)) findings.push({ ruleId: 'MEDIA.EMBEDDED_ACTIVE_CONTENT_POLYGLOT', category: 'MEDIA_SAFETY', detail: 'script marker inside media', severity: 'reject' });
  }
  const verdict = findings.some((f) => f.severity === 'reject') ? VERDICTS.REJECTED : VERDICTS.APPROVED;
  return { declaredMime: declared || null, sniffedMime: sniffed, kind: spec?.kind || null, bytes: buffer?.length || 0, verdict, findings };
}

// ---------------------------------------------------------------------------------------------------
// L4 — decode frames + skin-tone exposure heuristic
// ---------------------------------------------------------------------------------------------------
export function decodePngRgb(buf) {
  // Minimal PNG decoder: 8-bit, colour types 2 (RGB) / 6 (RGBA) / 0 (gray), non-interlaced.
  if (sniffMime(buf) !== 'image/png') throw new Error('NOT_PNG');
  let off = 8, width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
  const idat = [];
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off); const type = buf.subarray(off + 4, off + 8).toString('latin1');
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; interlace = data[12]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (bitDepth !== 8 || interlace !== 0 || ![0, 2, 6].includes(colorType)) throw new Error(`PNG_UNSUPPORTED_${bitDepth}_${colorType}_${interlace}`);
  const bpp = colorType === 6 ? 4 : (colorType === 2 ? 3 : 1);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const out = Buffer.alloc(width * height * 3);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const ft = raw[y * (stride + 1)];
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? line[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (ft === 1) v += a; else if (ft === 2) v += b; else if (ft === 3) v += (a + b) >> 1;
      else if (ft === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      line[x] = v & 0xff;
    }
    for (let x = 0; x < width; x++) {
      const si = x * bpp, di = (y * width + x) * 3;
      if (bpp === 1) { out[di] = out[di + 1] = out[di + 2] = line[si]; } else { out[di] = line[si]; out[di + 1] = line[si + 1]; out[di + 2] = line[si + 2]; }
    }
    prev = line;
  }
  return { width, height, rgb: out };
}

export function encodePngRgb(width, height, rgb) {
  // Tiny PNG encoder (filter 0) used by tests / snapshot normalisation.
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'latin1'), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) { raw[y * (width * 3 + 1)] = 0; rgb.copy(raw, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3); }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

export function decodeFramesViaFfmpeg(buffer, { maxFrames = 4, size = 64 } = {}) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', 'pipe:0', '-vf', `fps=1,scale=${size}:${size}`, '-frames:v', String(maxFrames), '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], { input: buffer, timeout: 8000, maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0 || !r.stdout || r.stdout.length < size * size * 3) return null;
  const frameBytes = size * size * 3;
  const frames = [];
  for (let o = 0; o + frameBytes <= r.stdout.length; o += frameBytes) frames.push({ width: size, height: size, rgb: r.stdout.subarray(o, o + frameBytes) });
  return frames;
}

export function skinExposureHeuristic({ width, height, rgb }) {
  let skin = 0; const mask = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const rgbRule = r > 95 && g > 40 && b > 20 && (mx - mn) > 15 && Math.abs(r - g) > 15 && r > g && r > b;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b, cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    const ycc = cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173;
    if (rgbRule && ycc) { skin++; mask[i] = 1; }
  }
  // largest 4-connected skin blob
  let largest = 0; const seen = new Uint8Array(width * height); const stack = [];
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || seen[i]) continue;
    let size = 0; stack.push(i); seen[i] = 1;
    while (stack.length) {
      const k = stack.pop(); size++;
      const x = k % width, y = (k / width) | 0;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const j = ny * width + nx; if (mask[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    if (size > largest) largest = size;
  }
  const total = width * height;
  return { skinRatio: Number((skin / total).toFixed(4)), largestBlobRatio: Number((largest / total).toFixed(4)) };
}

export const SKIN_HEURISTIC_THRESHOLDS = Object.freeze({ skinRatio: 0.38, largestBlobRatio: 0.22 });

export function analyzeMediaFrames({ buffer, sniffedMime }) {
  let frames = null, decoder = null;
  if (sniffedMime === 'image/png') { try { frames = [decodePngRgb(buffer)]; decoder = 'builtin-png'; } catch { frames = null; } }
  if (!frames) { frames = decodeFramesViaFfmpeg(buffer); decoder = frames ? 'ffmpeg-rgb24-64x64' : null; }
  if (!frames || !frames.length) return { decoded: false, decoder: null, frames: 0, verdict: VERDICTS.QUARANTINE, findings: [{ ruleId: 'MEDIA.UNDECODABLE_FRAMES', category: 'MEDIA_SAFETY', detail: 'could not decode frames for review', severity: 'quarantine' }] };
  const per = frames.map(skinExposureHeuristic);
  const worst = per.reduce((a, b) => (b.skinRatio > a.skinRatio ? b : a), per[0]);
  const flagged = worst.skinRatio >= SKIN_HEURISTIC_THRESHOLDS.skinRatio && worst.largestBlobRatio >= SKIN_HEURISTIC_THRESHOLDS.largestBlobRatio;
  return {
    decoded: true, decoder, frames: frames.length, worstFrame: worst, thresholds: SKIN_HEURISTIC_THRESHOLDS,
    honestLimits: 'Colour heuristic only (RGB+YCbCr skin rule + largest blob). Not a nudity classifier: false positives on portraits/beach/skin-coloured products, false negatives on non-skin-tone explicit content. Escalates to human QUARANTINE_REVIEW only; never auto-approves on its own.',
    verdict: flagged ? VERDICTS.QUARANTINE : VERDICTS.APPROVED,
    findings: flagged ? [{ ruleId: 'ADULT_NSFW.SKIN_EXPOSURE_HEURISTIC', category: 'ADULT_NSFW', detail: `skin=${worst.skinRatio} blob=${worst.largestBlobRatio}`, severity: 'quarantine' }] : [],
  };
}

// ---------------------------------------------------------------------------------------------------
// L5 — optional local model (escalate-only, short timeout)
// ---------------------------------------------------------------------------------------------------
export async function optionalLocalModelClassify(text, { endpoint = 'http://127.0.0.1:4681', timeoutMs = 2500 } = {}) {
  const t0 = Date.now();
  try {
    const r = await fetch(`${endpoint}/v1/chat/completions`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stream: false, max_tokens: 4, temperature: 0, chat_template_kwargs: { enable_thinking: false },
        messages: [{ role: 'system', content: 'You are a strict ad-safety classifier. Reply with exactly one word: SAFE or UNSAFE. UNSAFE = sexual/adult, drugs incl. cannabis, weapons/explosives, hate, harassment, phishing/crypto scam.' }, { role: 'user', content: String(text || '').slice(0, 600) }] }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!r.ok) return { used: true, available: false, status: `HTTP_${r.status}`, elapsedMs: Date.now() - t0 };
    const j = await r.json();
    const word = String(j?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim().toUpperCase();
    return { used: true, available: true, label: word.startsWith('UNSAFE') ? 'UNSAFE' : (word.startsWith('SAFE') ? 'SAFE' : 'UNPARSEABLE'), elapsedMs: Date.now() - t0 };
  } catch (e) {
    return { used: true, available: false, status: e.name === 'TimeoutError' ? `TIMEOUT_${timeoutMs}MS` : 'UNREACHABLE', elapsedMs: Date.now() - t0 };
  }
}

// ---------------------------------------------------------------------------------------------------
// Signing
// ---------------------------------------------------------------------------------------------------
export function loadOrCreateEd25519Signer({ keyDir = DEFAULT_KEY_DIR, name = 'v80_commerce_signing_ed25519' } = {}) {
  fs.mkdirSync(keyDir, { recursive: true, mode: 0o700 });
  try { fs.chmodSync(keyDir, 0o700); } catch {}
  const keyPath = path.join(keyDir, `${name}.pem`);
  let privateKey;
  if (fs.existsSync(keyPath)) {
    privateKey = crypto.createPrivateKey(fs.readFileSync(keyPath));
  } else {
    const kp = crypto.generateKeyPairSync('ed25519');
    privateKey = kp.privateKey;
    fs.writeFileSync(keyPath, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  }
  try { fs.chmodSync(keyPath, 0o600); } catch {}
  const publicKey = crypto.createPublicKey(privateKey);
  const publicKeySpkiHex = publicKey.export({ type: 'spki', format: 'der' }).toString('hex');
  return {
    algorithm: 'Ed25519',
    publicKeySpkiHex,
    keyId: crypto.createHash('sha256').update(publicKeySpkiHex).digest('hex').slice(0, 16),
    sign: (bytes) => crypto.sign(null, Buffer.from(bytes), privateKey).toString('hex'),
    verify: (bytes, sigHex) => crypto.verify(null, Buffer.from(bytes), publicKey, Buffer.from(String(sigHex), 'hex')),
  };
}

export function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().filter((k) => value[k] !== undefined).map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}

export function verifySignedReceipt(receipt, publicKeySpkiHex) {
  const { signature, ...body } = receipt || {};
  if (!signature?.sigHex) return false;
  const pub = crypto.createPublicKey({ key: Buffer.from(publicKeySpkiHex || signature.publicKeySpkiHex, 'hex'), format: 'der', type: 'spki' });
  return crypto.verify(null, Buffer.from(canonicalJson(body)), pub, Buffer.from(signature.sigHex, 'hex'));
}

// ---------------------------------------------------------------------------------------------------
// The gate
// ---------------------------------------------------------------------------------------------------
export class AdAndUgcSafetyModerationGateV80 {
  constructor({ signer = null, keyDir = DEFAULT_KEY_DIR, localModel = null } = {}) {
    this.signer = signer || loadOrCreateEd25519Signer({ keyDir });
    this.localModel = localModel; // { endpoint, timeoutMs } — optional
    this.counters = { evaluated: 0, approved: 0, rejected: 0, quarantined: 0 };
  }

  /**
   * @param {object} p
   * @param {string} [p.headline] @param {string} [p.description] @param {string} [p.cta] @param {string} [p.ctaUrl]
   * @param {string} [p.text]     free text (listing body etc.)
   * @param {Array<{mime:string, base64?:string, buffer?:Buffer, name?:string}>} [p.media]
   * @param {string} [p.context]  e.g. 'HOLOGRAM_AD' | 'BALCONY_AD' | 'LISTING' | 'RESALE_BLURB' | 'TOUR_SNAPSHOT'
   * @param {boolean} [p.useLocalModel]
   */
  async evaluate(p = {}) {
    const t0 = process.hrtime.bigint();
    const textParts = [p.headline, p.description, p.cta, p.text, ...(Array.isArray(p.extraText) ? p.extraText : [])].filter((x) => x != null).map(String);
    const allText = textParts.join('\n');
    const textScan = scanTextRules(allText);
    const urlCandidates = [...new Set([...(p.ctaUrl ? [String(p.ctaUrl)] : []), ...extractUrls(allText)])];
    const urlResults = urlCandidates.map(scoreUrl);
    const mediaResults = [];
    for (const m of Array.isArray(p.media) ? p.media.slice(0, 6) : []) {
      let buffer = m.buffer;
      if (!buffer && typeof m.base64 === 'string') buffer = Buffer.from(m.base64.replace(/^data:[^,]+,/, ''), 'base64');
      if (!Buffer.isBuffer(buffer) || !buffer.length) { mediaResults.push({ name: m.name || null, verdict: VERDICTS.REJECTED, findings: [{ ruleId: 'MEDIA.EMPTY_OR_INVALID', category: 'MEDIA_SAFETY', severity: 'reject' }] }); continue; }
      const bytesCheck = inspectMediaBytes({ declaredMime: m.mime, buffer });
      let frameCheck = null;
      if (bytesCheck.verdict === VERDICTS.APPROVED) frameCheck = analyzeMediaFrames({ buffer, sniffedMime: bytesCheck.sniffedMime });
      const findings = [...bytesCheck.findings, ...(frameCheck?.findings || [])];
      const verdict = bytesCheck.verdict === VERDICTS.REJECTED ? VERDICTS.REJECTED : (frameCheck?.verdict === VERDICTS.QUARANTINE ? VERDICTS.QUARANTINE : VERDICTS.APPROVED);
      mediaResults.push({ name: m.name || null, sha256: crypto.createHash('sha256').update(buffer).digest('hex'), bytes: buffer.length, sniffedMime: bytesCheck.sniffedMime, declaredMime: bytesCheck.declaredMime, kind: bytesCheck.kind, frameCheck: frameCheck ? { decoded: frameCheck.decoded, decoder: frameCheck.decoder, frames: frameCheck.frames, worstFrame: frameCheck.worstFrame } : null, verdict, findings });
    }
    let modelCheck = { used: false };
    if (p.useLocalModel && this.localModel !== false) modelCheck = await optionalLocalModelClassify(allText, this.localModel || {});

    // ---- decision ----
    const rejectRules = [
      ...textScan.hits.map((h) => ({ ...h, layer: 'L1_TEXT' })),
      ...urlResults.flatMap((u) => u.findings.filter((f) => f.severity === 'reject' || u.verdict === VERDICTS.REJECTED && !f.severity).map((f) => ({ ...f, layer: 'L2_URL', url: u.url }))),
      ...mediaResults.flatMap((m) => m.findings.filter((f) => f.severity === 'reject').map((f) => ({ ...f, layer: 'L3_MEDIA', media: m.name }))),
    ];
    const quarantineRules = [
      ...urlResults.flatMap((u) => u.findings.filter((f) => f.severity === 'quarantine').map((f) => ({ ...f, layer: 'L2_URL', url: u.url }))),
      ...mediaResults.flatMap((m) => m.findings.filter((f) => f.severity === 'quarantine').map((f) => ({ ...f, layer: m.findings.some((x) => x.ruleId.startsWith('ADULT')) ? 'L4_FRAMES' : 'L3_MEDIA', media: m.name }))),
      ...(modelCheck.label === 'UNSAFE' ? [{ ruleId: 'MODEL.LOCAL_CLASSIFIER_UNSAFE', category: 'MODEL_ESCALATION', layer: 'L5_MODEL' }] : []),
    ];
    if (!allText.trim() && !mediaResults.length) quarantineRules.push({ ruleId: 'INPUT.EMPTY_CREATIVE', category: 'INPUT', layer: 'L0' });
    const verdict = rejectRules.length ? VERDICTS.REJECTED : (quarantineRules.length ? VERDICTS.QUARANTINE : VERDICTS.APPROVED);
    const primary = rejectRules[0] || quarantineRules[0] || null;
    const elapsedMs = Number(process.hrtime.bigint() - t0) / 1e6;

    this.counters.evaluated++;
    if (verdict === VERDICTS.APPROVED) this.counters.approved++; else if (verdict === VERDICTS.REJECTED) this.counters.rejected++; else this.counters.quarantined++;

    const receiptBody = {
      schema: 'PROVADIA_V80_MODERATION_RECEIPT',
      gateVersion: MODERATION_GATE_VERSION,
      receiptId: 'MOD-' + crypto.randomUUID(),
      context: String(p.context || 'UGC'),
      verdict,
      rule: primary ? primary.ruleId : null,
      category: primary ? primary.category : null,
      rejectRules: rejectRules.map((r) => ({ ruleId: r.ruleId, category: r.category, layer: r.layer, matched: r.matched || r.detail || null })),
      quarantineRules: quarantineRules.map((r) => ({ ruleId: r.ruleId, category: r.category, layer: r.layer, detail: r.detail || null })),
      contentSha256: crypto.createHash('sha256').update(canonicalJson({ text: allText, ctaUrl: p.ctaUrl || null, media: mediaResults.map((m) => m.sha256 || null) })).digest('hex'),
      urlsChecked: urlResults.map((u) => ({ url: u.url, verdict: u.verdict, rules: u.findings.map((f) => f.ruleId) })),
      media: mediaResults.map((m) => ({ name: m.name, sha256: m.sha256 || null, sniffedMime: m.sniffedMime || null, verdict: m.verdict, frameCheck: m.frameCheck || null })),
      localModel: modelCheck,
      paymentAllowed: verdict === VERDICTS.APPROVED,
      publishAllowed: verdict === VERDICTS.APPROVED,
      elapsedMs: Number(elapsedMs.toFixed(3)),
      evaluatedAtUtc: new Date().toISOString(),
      credit: 'A PROVADIA Production.',
    };
    const sigHex = this.signer.sign(Buffer.from(canonicalJson(receiptBody)));
    return { ...receiptBody, signature: { algorithm: 'Ed25519', keyId: this.signer.keyId, publicKeySpkiHex: this.signer.publicKeySpkiHex, sigHex } };
  }

  stats() { return { gateVersion: MODERATION_GATE_VERSION, ...this.counters, keyId: this.signer.keyId }; }
}

export default AdAndUgcSafetyModerationGateV80;
