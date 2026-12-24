#!/usr/bin/env node
// scan_secrets_before_commit.mjs — pre-commit secret/PII gate for the PUBLIC repo gchkodrov-debug/provadia.
// Scans every staged file (default) or every tracked+untracked-not-ignored file (--all) for:
//   private keys, cloud/API tokens, bot tokens, JWT-like bearer secrets, .env/.sqlite/.db/.key/.pem files,
//   and raw email addresses (except an explicit allowlist of public/role or placeholder addresses).
// Exit 1 on any finding. Never prints full secret values (only masked previews).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = process.env.PROVADIA_REPO || '/root/provadia-forge';
const ALL = process.argv.includes('--all');
const OUT = (() => { const i = process.argv.indexOf('--out'); return i >= 0 ? process.argv[i + 1] : null; })();
const git = (...a) => execFileSync('git', ['-C', REPO, ...a], { encoding: 'utf8', maxBuffer: 1 << 29 });

const files = ALL
  ? git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean)
  : git('diff', '--cached', '--name-only', '-z', '--diff-filter=ACMR').split('\0').filter(Boolean);

const ENV_TEMPLATE_OK = /\.env\.(example|sample|template)$/i;
const FORBIDDEN_NAMES = [/(^|\/)\.env(\..*)?$/i, /\.env$/i, /\.sqlite(-wal|-shm)?$/i, /\.db(-wal|-shm)?$/i, /\.pem$/i, /\.key$/i, /(^|\/)id_(rsa|ed25519|ecdsa)(\.pub)?$/i, /\.captain_owner_token$/, /(^|\/)secrets\//i, /\.p12$/i, /\.keystore$/i];
const RULES = [
  ['PRIVATE_KEY_BLOCK', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/],
  ['STRIPE_LIVE_OR_TEST_SECRET', /\b(?:sk|rk)_(?:live|test)_[0-9A-Za-z]{16,}\b/],
  ['STRIPE_WEBHOOK_SECRET', /\bwhsec_[0-9A-Za-z]{20,}\b/],
  ['AWS_ACCESS_KEY', /\bAKIA[0-9A-Z]{16}\b/],
  ['GOOGLE_API_KEY', /\bAIza[0-9A-Za-z_\-]{35}\b/],
  ['GOOGLE_OAUTH_SECRET', /\bGOCSPX-[0-9A-Za-z_\-]{20,}\b/],
  ['GITHUB_TOKEN', /\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[0-9A-Za-z_]{20,}\b/],
  ['OPENAI_STYLE_KEY', /\bsk-(?:proj-)?[A-Za-z0-9_\-]{32,}\b/],
  ['HF_TOKEN', /\bhf_[A-Za-z0-9]{30,}\b/],
  ['TELEGRAM_BOT_TOKEN', /\b\d{8,10}:AA[0-9A-Za-z_\-]{33}\b/],
  ['SLACK_TOKEN', /\bxox[abpors]-[0-9A-Za-z\-]{10,}\b/],
  ['PAYPAL_SECRET_ASSIGN', /PAYPAL_(?:CLIENT_)?SECRET\s*[=:]\s*['"]?[A-Za-z0-9_\-]{20,}/],
  ['SOLANA_SECRET_ARRAY', /\[\s*(?:\d{1,3}\s*,\s*){63}\d{1,3}\s*\]/],
  ['GENERIC_SECRET_ASSIGN', /\b(?:api[_-]?key|secret[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token|private[_-]?key|password)\b\s*[=:]\s*['"][A-Za-z0-9_\-\/+=]{24,}['"]/i],
];
const EMAIL_RE = /\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,24}\b/g;
const EMAIL_ALLOW = new Set([
  'noreply@github.com', 'git@github.com', 'support@provadiacoin.com', 'privacy@provadiacoin.com', 'legal@provadiacoin.com',
  'security@provadiacoin.com', 'hello@provadiacoin.com', 'founder@provadiacoin.com',
]);
const EMAIL_ALLOW_DOMAINS = [/(^|\.)example\.(com|org|net)$/i, /(^|\.)test$/i, /(^|\.)invalid$/i, /(^|\.)localhost$/i, /(^|\.)provadia\.local$/i, /users\.noreply\.github\.com$/i];
// Obvious test fixtures (e.g. sk_live_TESTFAKE...) and known binary-blob false positives.
const FIXTURE_VALUE_OK = /TESTFAKE|EXAMPLE|PLACEHOLDER|REDACTED|xxxxxxxx/i;
const RULE_PATH_SKIP = { SOLANA_SECRET_ARRAY: /(^|\/)computer\/assets\/libv86\.js$/ };
// Fixture addresses used by marketplace/.edu-forge unit tests (synthetic people, internal test domain).
const EMAIL_FIXTURE_PATHS = /(^|\/)(server\/opt_provadia\/v78\/(marketplace_v78_engine|run_v78_marketplace_12point_proof)\.mjs|v77-hypercity\/v78_marketplace_and_forge_hud\.mjs|world-01-prototype\/v78_marketplace_and_forge_hud\.mjs)$/;
const SKIP_EMAIL_PATH = [EMAIL_FIXTURE_PATHS, /(^|\/)vendor_oss\//,/node_modules\//, /(^|\/)three\//, /\.min\.js$/, /LICENSE/i, /NOTICE/i, /package(-lock)?\.json$/];
const BINARY_EXT = /\.(png|jpe?g|webp|gif|mp4|webm|glb|gltf|bin|ico|pdf|zip|gz|zst|woff2?|ttf|otf|wasm|onnx|gguf|safetensors|mp3|wav|ogg|opus)$/i;
// emails inside asset filenames like "logo@2x.png" are not emails; also skip version tags like pkg@1.2.3
const looksLikeEmail = (e) => !/@\d+x\./.test(e) && !/@\d+\.\d+/.test(e) && !/\.(png|jpe?g|webp|svg|js|mjs|css|json)$/i.test(e);

const findings = [];
let scanned = 0;
for (const rel of files) {
  const p = path.join(REPO, rel);
  if (!ENV_TEMPLATE_OK.test(rel) && FORBIDDEN_NAMES.some((re) => re.test(rel))) { findings.push({ file: rel, rule: 'FORBIDDEN_FILE_TYPE' }); continue; }
  let st; try { st = fs.statSync(p); } catch { continue; }
  if (!st.isFile() || st.size > 8 * 1024 * 1024 || BINARY_EXT.test(rel)) continue;
  let text; try { text = fs.readFileSync(p, 'utf8'); } catch { continue; }
  if (text.includes('\u0000')) continue;
  scanned++;
  for (const [name, re] of RULES) {
    const m = text.match(re);
    if (m && FIXTURE_VALUE_OK.test(m[0])) continue;
    if (m && RULE_PATH_SKIP[name] && RULE_PATH_SKIP[name].test(rel)) continue;
    if (m) {
      const line = text.slice(0, m.index).split('\n').length;
      findings.push({ file: rel, line, rule: name, preview: m[0].slice(0, 6) + '…(' + m[0].length + ' chars)' });
    }
  }
  if (!SKIP_EMAIL_PATH.some((re) => re.test(rel))) {
    for (const m of text.matchAll(EMAIL_RE)) {
      const e = m[0].toLowerCase();
      if (!looksLikeEmail(e)) continue;
      const domain = e.split('@')[1];
      if (EMAIL_ALLOW.has(e) || EMAIL_ALLOW_DOMAINS.some((re) => re.test(domain))) continue;
      const line = text.slice(0, m.index).split('\n').length;
      findings.push({ file: rel, line, rule: 'RAW_EMAIL_ADDRESS', preview: e.replace(/^(.{2}).*(@.*)$/, '$1***$2') });
    }
  }
}
const result = { mode: ALL ? 'ALL_TRACKED_AND_UNIGNORED' : 'STAGED', filesConsidered: files.length, textFilesScanned: scanned, findings: findings.length, clean: findings.length === 0, scannedAtUtc: new Date().toISOString(), details: findings };
if (OUT) fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log(JSON.stringify({ ...result, details: findings.slice(0, 60) }, null, 2));
process.exit(findings.length === 0 ? 0 : 1);
