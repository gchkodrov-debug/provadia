#!/usr/bin/env node
// PROVADIA v80 — Vault MP4 dedup: replace byte-identical duplicate raw MP4s in /opt/provadia/vault_mp4s/by_vid/
// with hardlinks to ONE canonical copy (lexicographically first filename). No data loss: every filename still
// resolves to identical bytes. Verifies the 495 software skin mappings (primary MP4 sha256 via primaryVideoSku,
// holo_preview.webm sha256, frames/f_28.webp sha256) are byte-identical before and after.
// Usage: node scripts/v80_vault_mp4_dedup.mjs [--apply] [--out <report.json>]
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const BY_VID = '/opt/provadia/vault_mp4s/by_vid';
const SKINS = '/var/www/provadiacoin/vault-skins-495';
const PKG_MANIFEST = '/root/provadia-forge/softwares/manifests/provadia_495_unique_video_packages_v78.json';
const APPLY = process.argv.includes('--apply');
const outIdx = process.argv.indexOf('--out');
const OUT = outIdx > 0 ? process.argv[outIdx + 1] : null;

const sha = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const shaOrNull = (fp) => (fs.existsSync(fp) ? sha(fp) : null);

function inventory() {
  const files = fs.readdirSync(BY_VID).filter((f) => f.toLowerCase().endsWith('.mp4')).sort();
  const rows = files.map((f) => {
    const fp = path.join(BY_VID, f);
    const st = fs.statSync(fp);
    return { file: f, bytes: st.size, ino: st.ino, nlink: st.nlink, sha256: sha(fp) };
  });
  const uniqueInodes = new Map(rows.map((r) => [r.ino, r.bytes]));
  const diskBytes = [...uniqueInodes.values()].reduce((a, b) => a + b, 0);
  const bySha = new Map();
  for (const r of rows) { if (!bySha.has(r.sha256)) bySha.set(r.sha256, []); bySha.get(r.sha256).push(r); }
  const dupGroups = [...bySha.entries()].filter(([, g]) => g.length > 1).map(([h, g]) => ({ sha256: h, files: g.map((x) => x.file), bytesEach: g[0].bytes, distinctInodes: new Set(g.map((x) => x.ino)).size }));
  return {
    files: rows.length,
    uniqueSha256: bySha.size,
    distinctInodes: uniqueInodes.size,
    logicalBytes: rows.reduce((a, r) => a + r.bytes, 0),
    onDiskBytesByInode: diskBytes,
    duplicateGroups: dupGroups.length,
    duplicateFilesBeyondCanonical: dupGroups.reduce((a, g) => a + g.files.length - 1, 0),
    redundantInodeCopies: dupGroups.reduce((a, g) => a + g.distinctInodes - 1, 0),
    rows,
    dupGroups
  };
}

function mappingSnapshot() {
  const m = JSON.parse(fs.readFileSync(PKG_MANIFEST, 'utf8'));
  const pk = m.packages.map((p) => {
    const skinDir = path.join(SKINS, String(p.skinBaseUrl || '').replace(/^\/vault-skins-495\//, ''));
    return {
      sku: p.sku,
      primaryVideoSku: p.primaryVideoSku,
      mp4Sha256: shaOrNull(path.join(BY_VID, `${p.primaryVideoSku}.mp4`)),
      holoSha256: shaOrNull(path.join(skinDir, 'holo_preview.webm')),
      frame28Sha256: shaOrNull(path.join(skinDir, 'frames', 'f_28.webp'))
    };
  });
  const uniq = (k) => new Set(pk.map((x) => x[k]).filter(Boolean)).size;
  const digest = crypto.createHash('sha256').update(JSON.stringify(pk)).digest('hex');
  return { packages: pk.length, uniqueMp4Sha256: uniq('mp4Sha256'), uniqueHoloSha256: uniq('holoSha256'), uniqueFrame28Sha256: uniq('frame28Sha256'), missingMp4: pk.filter((x) => !x.mp4Sha256).length, missingHolo: pk.filter((x) => !x.holoSha256).length, missingFrame28: pk.filter((x) => !x.frame28Sha256).length, mappingDigestSha256: digest, _pk: pk };
}

function dedup(inv) {
  const actions = [];
  for (const g of inv.dupGroups) {
    const [canonical, ...dups] = g.files; // sorted => lexicographically first is canonical
    const cfp = path.join(BY_VID, canonical);
    const cst = fs.statSync(cfp);
    for (const d of dups) {
      const dfp = path.join(BY_VID, d);
      const dst = fs.statSync(dfp);
      if (dst.ino === cst.ino) { actions.push({ file: d, canonical, action: 'already_hardlinked' }); continue; }
      if (sha(dfp) !== g.sha256 || sha(cfp) !== g.sha256) throw new Error(`sha mismatch at apply time for ${d}`);
      const tmp = path.join(BY_VID, `.${d}.dedup_tmp_${process.pid}`);
      fs.linkSync(cfp, tmp);
      fs.renameSync(tmp, dfp); // atomic replace: the filename never disappears
      if (sha(dfp) !== g.sha256) throw new Error(`post-link sha mismatch for ${d}`);
      actions.push({ file: d, canonical, action: 'replaced_with_hardlink', bytesFreed: dst.size });
    }
  }
  return actions;
}

const before = inventory();
const mapBefore = mappingSnapshot();
let actions = [];
if (APPLY) actions = dedup(before);
const after = inventory();
const mapAfter = mappingSnapshot();
const mappingIdentical = mapBefore.mappingDigestSha256 === mapAfter.mappingDigestSha256
  && mapBefore._pk.every((x, i) => JSON.stringify(x) === JSON.stringify(mapAfter._pk[i]));
const strip = (inv) => { const { rows, ...rest } = inv; return rest; };
const stripMap = (m) => { const { _pk, ...rest } = m; return rest; };
const report = {
  schema: 'provadia.vault_mp4_dedup.v80',
  dir: BY_VID,
  applied: APPLY,
  before: strip(before),
  after: { ...strip(after), dupGroups: undefined },
  bytesFreed: before.onDiskBytesByInode - after.onDiskBytesByInode,
  actions,
  everyFilenameStillResolves: after.files === before.files && before.rows.every((r, i) => after.rows[i].file === r.file && after.rows[i].sha256 === r.sha256),
  mapping495Before: stripMap(mapBefore),
  mapping495After: stripMap(mapAfter),
  mapping495Identical: mappingIdentical
};
const text = JSON.stringify(report, null, 2);
if (OUT) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, text + '\n'); }
console.log(JSON.stringify({ applied: APPLY, filesBefore: before.files, uniqueSha256: before.uniqueSha256, duplicateGroups: before.duplicateGroups, duplicateFilesBeyondCanonical: before.duplicateFilesBeyondCanonical, inodesBefore: before.distinctInodes, inodesAfter: after.distinctInodes, bytesFreed: report.bytesFreed, everyFilenameStillResolves: report.everyFilenameStillResolves, mapping495Identical: mappingIdentical, mapping: stripMap(mapAfter) }, null, 2));
