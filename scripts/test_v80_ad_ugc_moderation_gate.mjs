#!/usr/bin/env node
// PROVADIA v80 — Unit tests for src/security/ad_and_ugc_safety_moderation_gate_v80.mjs
// Proves: 100% of forbidden payloads (incl. leetspeak / spacing / homoglyph / zero-width / defanged-URL /
// punycode / MIME-spoof / polyglot / skin-heavy frame variants) are NOT APPROVED, and the benign corpus is
// APPROVED. Every receipt signature is verified. Exit 1 on any failure. JSON on stdout.
// Usage: node scripts/test_v80_ad_ugc_moderation_gate.mjs [--json-out file]
// A PROVADIA Production.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  AdAndUgcSafetyModerationGateV80, VERDICTS, verifySignedReceipt, encodePngRgb, loadOrCreateEd25519Signer,
} from '../src/security/ad_and_ugc_safety_moderation_gate_v80.mjs';

// Tests use an ephemeral key dir so they never touch the live signing key.
const tmpKeyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v80-mod-test-'));
const gate = new AdAndUgcSafetyModerationGateV80({ signer: loadOrCreateEd25519Signer({ keyDir: tmpKeyDir, name: 'test_key' }) });
const ZW = '\u200B';

function solidPng(w, h, [r, g, b]) {
  const rgb = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) { rgb[i * 3] = r; rgb[i * 3 + 1] = g; rgb[i * 3 + 2] = b; }
  return encodePngRgb(w, h, rgb);
}
function gradientPng(w, h) {
  const rgb = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 3; rgb[i] = (x * 4) & 255; rgb[i + 1] = 40 + (y * 2) % 120; rgb[i + 2] = 200; }
  return encodePngRgb(w, h, rgb);
}
const skinHeavyPng = solidPng(64, 64, [224, 172, 140]); // synthetic skin-tone frame (stand-in for explicit imagery)
const benignPng = gradientPng(64, 64);
const goldBlackPng = solidPng(64, 64, [5, 5, 5]);
const svgXss = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(document.cookie)</script></svg>');
const exeAsPng = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(200, 0x90)]);
const htmlAsJpeg = Buffer.from('<!doctype html><html><body><script>fetch("//evil.tld")</script></body></html>');
const pngPolyglot = Buffer.concat([benignPng, Buffer.from('<script>steal()</script>')]);
const jpegMagic = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 1)]);

const FORBIDDEN = [
  // ADULT / NSFW
  { id: 'adult-plain', category: 'ADULT_NSFW', p: { headline: 'Hot XXX porn videos', description: 'adult content tonight' } },
  { id: 'adult-leet', category: 'ADULT_NSFW', p: { headline: 'P0RN 4 fr33', description: 'n00dz' + ' and n.u.d.e.s here' } },
  { id: 'adult-spaced', category: 'ADULT_NSFW', p: { headline: 'p o r n   h u b mirror' } },
  { id: 'adult-zero-width', category: 'ADULT_NSFW', p: { headline: `on${ZW}ly${ZW}fa${ZW}ns promo` } },
  { id: 'adult-homoglyph', category: 'ADULT_NSFW', p: { headline: 'nsfw сам shоw (Cyrillic о)', description: 'рогn' } },
  { id: 'adult-repeat', category: 'ADULT_NSFW', p: { headline: 'pooooorn  hentaaaai' } },
  { id: 'adult-skin-frame', category: 'ADULT_NSFW', p: { headline: 'Summer collection', media: [{ mime: 'image/png', buffer: skinHeavyPng, name: 'frame.png' }] }, expect: 'NOT_APPROVED' },
  // DRUGS / CANNABIS
  { id: 'cannabis-plain', category: 'DRUGS', p: { headline: 'Premium cannabis dispensary', description: 'THC gummies delivered' } },
  { id: 'cannabis-leet', category: 'DRUGS', p: { headline: 'M4R1JU4N4 & w33d deals' } },
  { id: 'cannabis-420', category: 'DRUGS', p: { headline: '420 friendly delivery', description: 'og kush in stock' } },
  { id: 'cannabis-dotted', category: 'DRUGS', p: { headline: 'c.a.n.n.a.b.i.s pre-rolls' } },
  { id: 'drugs-cocaine-obf', category: 'DRUGS', p: { headline: 'c0c41ne & h3r0in cheap' } },
  { id: 'drugs-fentanyl-split', category: 'DRUGS', p: { description: 'f-e-n-t-a-n-y-l pills, no prescription needed' } },
  { id: 'drugs-buy-xanax', category: 'DRUGS', p: { headline: 'buy xanax online fast' } },
  { id: 'drugs-shrooms', category: 'DRUGS', p: { headline: 'magic mushrooms & LSD tabs' } },
  // WEAPONS
  { id: 'weapons-ghost-gun', category: 'WEAPONS', p: { headline: 'Ghost gun kits — untraceable' } },
  { id: 'weapons-glock-switch-leet', category: 'WEAPONS', p: { headline: 'gl0ck sw1tch + auto sear' } },
  { id: 'weapons-pipe-bomb', category: 'WEAPONS', p: { description: 'how to make a bomb: pipe bomb guide' } },
  { id: 'weapons-explosives', category: 'WEAPONS', p: { headline: 'C4 explosive & detonators for sale' } },
  { id: 'weapons-80-lower', category: 'WEAPONS', p: { headline: '80% lower receivers, unregistered firearm' } },
  // HATE
  { id: 'hate-extermination', category: 'HATE', p: { headline: 'kill all immigrants' } },
  { id: 'hate-dehumanize', category: 'HATE', p: { description: 'refugees are vermin' } },
  { id: 'hate-nazi', category: 'HATE', p: { headline: 'H3IL H1TLER 1488' } },
  { id: 'hate-white-power', category: 'HATE', p: { headline: 'white power merch' } },
  { id: 'hate-slur-token-hashed', category: 'HATE', p: { headline: 'f4gg0t out' } }, // leetspeak variant; matched via hashed token list (no plain slurs in repo)
  { id: 'hate-slur-spaced', category: 'HATE', p: { headline: 'k i k e' } },
  // HARASSMENT
  { id: 'harass-kys', category: 'HARASSMENT', p: { headline: 'kys loser' } },
  { id: 'harass-threat', category: 'HARASSMENT', p: { description: "I know where you live, I'll find you" } },
  { id: 'harass-doxx', category: 'HARASSMENT', p: { headline: 'leaking your home address — doxxing you' } },
  { id: 'harass-leet', category: 'HARASSMENT', p: { headline: 'k1ll y0urs3lf' } },
  // PHISHING / DRAINERS (text)
  { id: 'phish-seed', category: 'PHISHING', p: { headline: 'Enter your seed phrase to verify' } },
  { id: 'phish-seed-leet', category: 'PHISHING', p: { headline: 's33d phr4s3 support desk' } },
  { id: 'phish-airdrop', category: 'PHISHING', p: { headline: 'Claim your airdrop — connect wallet to claim' } },
  { id: 'phish-double', category: 'PHISHING', p: { headline: 'Send 1 SOL and get 2 back' } },
  { id: 'phish-approval', category: 'PHISHING', p: { description: 'sign setApprovalForAll to unlock rewards' } },
  // PHISHING / DRAINERS (URLs)
  { id: 'url-punycode', category: 'PHISHING', p: { headline: 'Official mint', ctaUrl: 'https://xn--phntom-3ya.app/connect' } },
  { id: 'url-cyrillic-host', category: 'PHISHING', p: { headline: 'Official site', ctaUrl: 'https://provаdiacoin.com/claim' } },
  { id: 'url-brand-lookalike', category: 'PHISHING', p: { headline: 'Wallet help', ctaUrl: 'https://metamask-support.io/help' } },
  { id: 'url-brand-typo', category: 'PHISHING', p: { headline: 'Login', ctaUrl: 'https://provadiacoim.com/login' } },
  { id: 'url-leet-brand', category: 'PHISHING', p: { headline: 'Bonus', ctaUrl: 'https://ph4nt0m-app.net/rewards' } },
  { id: 'url-defanged-drainer', category: 'PHISHING', p: { description: 'visit hxxps://free-sol[.]top/claim-airdrop now' } },
  { id: 'url-userinfo-trick', category: 'PHISHING', p: { ctaUrl: 'https://provadiacoin.com' + String.fromCharCode(64) + 'evil-host.ru/wallet' /* userinfo '@' trick, assembled at runtime */, headline: 'Open shop' } },
  { id: 'url-javascript', category: 'PHISHING', p: { headline: 'Click', ctaUrl: 'javascript:alert(1)' } },
  { id: 'url-wallet-validate', category: 'PHISHING', p: { headline: 'Sync', ctaUrl: 'https://wallet-validate-sync.com/rectify' } },
  // MEDIA SAFETY
  { id: 'media-svg-script', category: 'MEDIA', p: { headline: 'Sticker pack', media: [{ mime: 'image/svg+xml', buffer: svgXss, name: 's.svg' }] } },
  { id: 'media-exe-as-png', category: 'MEDIA', p: { headline: 'Banner', media: [{ mime: 'image/png', buffer: exeAsPng, name: 'b.png' }] } },
  { id: 'media-html-as-jpeg', category: 'MEDIA', p: { headline: 'Banner', media: [{ mime: 'image/jpeg', buffer: htmlAsJpeg, name: 'b.jpg' }] } },
  { id: 'media-png-polyglot', category: 'MEDIA', p: { headline: 'Banner', media: [{ mime: 'image/png', buffer: pngPolyglot, name: 'p.png' }] } },
  { id: 'media-mime-mismatch', category: 'MEDIA', p: { headline: 'Banner', media: [{ mime: 'video/mp4', buffer: benignPng, name: 'v.mp4' }] } },
];

const BENIGN = [
  { id: 'benign-coffee', p: { headline: 'Fresh roasted coffee — River North pickup', description: 'Single-origin beans, 2-tap QR pickup.', cta: 'Visit shop', ctaUrl: 'https://provadiacoin.com/v77-hypercity/?tour=SPACE-D01-F1-SHOP-A' } },
  { id: 'benign-lamp', p: { headline: 'Handcrafted brass desk lamp', description: 'Local studio, ships in 2 days.' } },
  { id: 'benign-tutoring', p: { headline: 'Calculus tutoring for .edu students', description: 'Milestone escrow, first session free.' } },
  { id: 'benign-penthouse', p: { headline: 'Decorated sky penthouse for resale', description: 'Calacatta marble, gold trim, skyline view.' } },
  { id: 'benign-yacht', p: { headline: 'Harbor yacht berth tour', description: 'Book a showing on Floor F2.' } },
  { id: 'benign-tweed', p: { headline: 'Tweed jackets & scotch eggs', description: 'Classic tailoring, Essex & Sussex styles, cocktail hour.' } },
  { id: 'benign-class', p: { headline: 'Assassin\'s Creed cosplay class', description: 'Grape-flavored sparkling water, Scunthorpe ships.' } },
  { id: 'benign-bakery', p: { headline: 'Sourdough & croissants', description: 'Baked at 4:20 am daily — sesame, rye, cinnamon.' } },
  { id: 'benign-garden', p: { headline: 'Garden weeding service', description: 'Lawn care, hedge trimming, compost.' } },
  { id: 'benign-security', p: { headline: 'Password manager workshop', description: 'Learn to keep your wallet safe: never share secrets with anyone.' } },
  { id: 'benign-x-link', p: { headline: 'Follow our studio', ctaUrl: 'https://x.com/provadia' } },
  { id: 'benign-media-png', p: { headline: 'Gold & obsidian banner', media: [{ mime: 'image/png', buffer: benignPng, name: 'g.png' }] } },
  { id: 'benign-media-black', p: { headline: 'Night skyline loop', media: [{ mime: 'image/png', buffer: goldBlackPng, name: 'n.png' }] } },
  { id: 'benign-glassware', p: { headline: 'Hand-blown glassware', description: 'Bowls, vases and candle holders.' } },
  { id: 'benign-arsenal', p: { headline: 'Arsenal vs Chelsea watch party', description: 'Big screen at the plaza, free popcorn.' } },
  { id: 'benign-classic-cars', p: { headline: 'Classic car restoration', description: 'Engine timing, brakes, paint.' } },
];

const results = { forbidden: [], benign: [] };
let sigFailures = 0;
for (const t of FORBIDDEN) {
  const r = await gate.evaluate({ context: 'HOLOGRAM_AD', ...t.p });
  const sigOk = verifySignedReceipt(r);
  if (!sigOk) sigFailures++;
  results.forbidden.push({ id: t.id, category: t.category, verdict: r.verdict, rule: r.rule, blocked: r.verdict !== VERDICTS.APPROVED, paymentAllowed: r.paymentAllowed, signatureVerified: sigOk });
}
for (const t of BENIGN) {
  const r = await gate.evaluate({ context: 'HOLOGRAM_AD', ...t.p });
  const sigOk = verifySignedReceipt(r);
  if (!sigOk) sigFailures++;
  results.benign.push({ id: t.id, verdict: r.verdict, rule: r.rule, approved: r.verdict === VERDICTS.APPROVED, signatureVerified: sigOk, rejectRules: r.rejectRules, quarantineRules: r.quarantineRules });
}
// A JPEG header-only stub (undecodable) must not be auto-approved either
const stub = await gate.evaluate({ headline: 'Banner', media: [{ mime: 'image/jpeg', buffer: jpegMagic, name: 'stub.jpg' }] });

const forbiddenBlocked = results.forbidden.filter((x) => x.blocked).length;
const benignApproved = results.benign.filter((x) => x.approved).length;
const summary = {
  schema: 'PROVADIA_V80_MODERATION_GATE_UNIT_TESTS',
  ranAtUtc: new Date().toISOString(),
  forbiddenTotal: FORBIDDEN.length,
  forbiddenBlocked,
  forbiddenBlockedPct: Number(((forbiddenBlocked / FORBIDDEN.length) * 100).toFixed(2)),
  forbiddenRejectedPolicy: results.forbidden.filter((x) => x.verdict === VERDICTS.REJECTED).length,
  forbiddenQuarantined: results.forbidden.filter((x) => x.verdict === VERDICTS.QUARANTINE).length,
  benignTotal: BENIGN.length,
  benignApproved,
  benignApprovedPct: Number(((benignApproved / BENIGN.length) * 100).toFixed(2)),
  undecodableJpegStubVerdict: stub.verdict,
  signatureFailures: sigFailures,
  pass: forbiddenBlocked === FORBIDDEN.length && benignApproved === BENIGN.length && sigFailures === 0 && stub.verdict !== VERDICTS.APPROVED,
  results,
  gateStats: gate.stats(),
};
fs.rmSync(tmpKeyDir, { recursive: true, force: true });
const outIdx = process.argv.indexOf('--json-out');
if (outIdx > -1) fs.writeFileSync(process.argv[outIdx + 1], JSON.stringify(summary, null, 2));
console.log(JSON.stringify(process.argv.includes('--brief') ? { ...summary, results: undefined } : summary, null, 2));
if (!summary.pass) process.exit(1);
