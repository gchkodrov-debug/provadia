#!/usr/bin/env node
// PROVADIA v80 — Section 6.2 / 4.7 audit of all 496 software vault skins (read-only, $0.00).
// For every package in softwares/manifests/provadia_495_unique_video_packages_v78.json:
//   * skin dir /var/www/provadiacoin/vault-skins-495/<sku>/ exists with holo_preview.webm + 48 frames/f_NN.webp
//   * sha256 of holo_preview.webm and frames/f_28.webp — counted for uniqueness across all 496
//   * primaryVideoSku resolves in the 1,086 catalog (Pools 1–5 only) and nothing references Pool 6
//     (early PC01_* / 82c0bada drafts) in sku, title or sourceArchive
//   * outer 6-px border ring mean RGB (decoded with ffmpeg) of f_01, f_28 and the first holo_preview frame <= [8,8,8]
// Usage: node scripts/v80_audit_496_vault_skins.mjs [outJson]
// A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import os from 'node:os';

const ROOT = '/root/provadia-forge';
const SKINS = '/var/www/provadiacoin/vault-skins-495';
const MANIFEST = path.join(ROOT, 'softwares/manifests/provadia_495_unique_video_packages_v78.json');
const CATALOG = '/opt/provadia/manifests/provadia_1086_videos_custom_software_catalog_v65.json';
const OUT = process.argv[2] || path.join(ROOT, 'proofs/v80/V80_VAULT_SKINS_496_AUDIT_2026-12-24.json');
const RING = 6;
const POOL6 = /PC01_|82c0bada/i;

const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function ffRaw(file, extra = []) {
  return new Promise((resolve) => {
    execFile('ffmpeg', ['-loglevel', 'error', ...extra, '-i', file, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
      { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 }, (err, stdout) => resolve(err ? null : stdout));
  });
}
function ffSize(file) {
  return new Promise((resolve) => {
    execFile('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file],
      (err, out) => { if (err) return resolve(null); const [w, h] = String(out).trim().split(',').map(Number); resolve(w && h ? { w, h } : null); });
  });
}
async function borderMean(file) {
  const size = await ffSize(file);
  if (!size) return null;
  const raw = await ffRaw(file);
  if (!raw || raw.length < size.w * size.h * 3) return null;
  const { w, h } = size;
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = 0; y < h; y++) {
    const edgeRow = y < RING || y >= h - RING;
    for (let x = 0; x < w; x++) {
      if (!edgeRow && x >= RING && x < w - RING) { x = w - RING - 1; continue; }
      const i = (y * w + x) * 3; r += raw[i]; g += raw[i + 1]; b += raw[i + 2]; n++;
    }
  }
  return { w, h, ringPx: RING, samples: n, meanRgb: [r / n, g / n, b / n].map((v) => Number(v.toFixed(3))) };
}

const t0 = Date.now();
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'));
const catBySku = new Map(catalog.videos.map((v) => [v.sku, v]));
const pkgs = manifest.packages;

const rows = [];
let next = 0;
async function worker() {
  while (next < pkgs.length) {
    const p = pkgs[next++];
    const dirName = String(p.skinBaseUrl || '').split('/').pop();
    const dir = path.join(SKINS, dirName);
    const row = { index: p.index, sku: p.sku, dir: dirName, vid: p.primaryVideoSku, problems: [] };
    const holo = path.join(dir, 'holo_preview.webm');
    const fdir = path.join(dir, 'frames');
    if (!fs.existsSync(holo)) row.problems.push('MISSING_HOLO_PREVIEW');
    const frames = fs.existsSync(fdir) ? fs.readdirSync(fdir).filter((f) => /^f_\d+\.webp$/.test(f)) : [];
    row.frameCount = frames.length;
    if (frames.length < 48) row.problems.push('FRAMES_LT_48');
    if (fs.existsSync(holo)) { row.holoSha256 = sha(holo); row.holoBytes = fs.statSync(holo).size; }
    const f28 = path.join(fdir, 'f_28.webp');
    if (fs.existsSync(f28)) row.frame28Sha256 = sha(f28); else row.problems.push('MISSING_F28');
    const cat = catBySku.get(p.primaryVideoSku);
    row.catalogPool = cat ? cat.pool : null;
    if (!cat) row.problems.push('VID_NOT_IN_1086_CATALOG');
    const hay = [p.sku, p.primaryVideoSku, p.primaryVideoTitle, p.sourceArchive, cat && JSON.stringify(cat.provenance || {})].join(' ');
    row.pool6Reference = POOL6.test(hay);
    if (row.pool6Reference) row.problems.push('POOL6_QUARANTINED_SOURCE');
    const b = [];
    for (const f of [path.join(fdir, 'f_01.webp'), f28, holo]) {
      if (!fs.existsSync(f)) continue;
      const m = await borderMean(f);
      if (m) b.push({ file: path.relative(SKINS, f), ...m });
      else row.problems.push('BORDER_DECODE_FAILED:' + path.basename(f));
    }
    row.border = b;
    row.borderMaxChannel = b.length ? Math.max(...b.flatMap((x) => x.meanRgb)) : null;
    if (b.some((x) => x.meanRgb.some((c) => c > 8))) row.problems.push('BORDER_MEAN_RGB_GT_8');
    rows.push(row);
  }
}
await Promise.all(Array.from({ length: Math.max(2, Math.min(8, os.cpus().length)) }, worker));
rows.sort((a, b) => a.index - b.index);

const uniq = (k) => new Set(rows.map((r) => r[k]).filter(Boolean)).size;
const dupes = (k) => { const m = new Map(); for (const r of rows) if (r[k]) m.set(r[k], [...(m.get(r[k]) || []), r.sku]); return [...m.values()].filter((v) => v.length > 1); };
const worst = rows.filter((r) => r.borderMaxChannel != null).sort((a, b) => b.borderMaxChannel - a.borderMaxChannel).slice(0, 5)
  .map((r) => ({ sku: r.sku, borderMaxChannel: r.borderMaxChannel }));
const report = {
  generatedAtUtc: new Date().toISOString(),
  script: 'scripts/v80_audit_496_vault_skins.mjs',
  manifest: path.relative(ROOT, MANIFEST),
  manifestSha256: sha(MANIFEST),
  skinsRoot: SKINS,
  totalPackages: pkgs.length,
  skinDirsOnDisk: fs.readdirSync(SKINS).filter((d) => fs.statSync(path.join(SKINS, d)).isDirectory()).length,
  uniqueSkus: uniq('sku'),
  uniquePrimaryVideoSkus: uniq('vid'),
  uniqueHoloSha256: uniq('holoSha256'),
  uniqueFrame28Sha256: uniq('frame28Sha256'),
  duplicateHoloGroups: dupes('holoSha256'),
  duplicateFrame28Groups: dupes('frame28Sha256'),
  missingSkins: rows.filter((r) => r.problems.some((p) => /^MISSING|FRAMES_LT/.test(p))).map((r) => r.sku),
  quarantinedPool6: rows.filter((r) => r.pool6Reference).map((r) => r.sku),
  notInCatalog: rows.filter((r) => !r.catalogPool).map((r) => r.sku),
  poolsUsed: rows.reduce((m, r) => { m[r.catalogPool || 'NONE'] = (m[r.catalogPool || 'NONE'] || 0) + 1; return m; }, {}),
  borderRule: `outer ${RING}-px ring mean RGB of f_01.webp, f_28.webp and holo_preview.webm frame 0, each channel <= 8`,
  borderFailures: rows.filter((r) => r.problems.includes('BORDER_MEAN_RGB_GT_8')).map((r) => ({ sku: r.sku, border: r.border })),
  borderWorst5: worst,
  borderGlobalMaxChannel: Math.max(...rows.map((r) => r.borderMaxChannel ?? 0)),
  sw336: rows.find((r) => r.sku === 'SW-336') || null,
  skusWithProblems: rows.filter((r) => r.problems.length).map((r) => ({ sku: r.sku, problems: r.problems })),
  elapsedMs: Date.now() - t0,
  rows
};
report.pass = report.totalPackages === 496 && report.uniqueHoloSha256 === 496 && report.uniqueFrame28Sha256 === 496
  && report.missingSkins.length === 0 && report.quarantinedPool6.length === 0 && report.borderFailures.length === 0 && report.notInCatalog.length === 0;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
const { rows: _r, ...summary } = report;
console.log(JSON.stringify({ ...summary, sw336: summary.sw336 && { vid: summary.sw336.vid, pool: summary.sw336.catalogPool, borderMaxChannel: summary.sw336.borderMaxChannel } }, null, 1).slice(0, 4000));
