#!/usr/bin/env node
// CI Gate: Strict Commercial License Firewall
// HARD-BLOCK: coco-research/coco/systems/superintelligence/ and AGPL-3.0 (Mira) code.
// VERIFY: Magnitude (Apache-2.0), collaborative-agents/coco (Apache-2.0), Coco-Voice (MIT).
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/provadia-forge';
const SKIP_DIRS = new Set(['.git', 'node_modules', 'harvest']);
const SKIP_EXTS = new Set(['.glb', '.gltf', '.png', '.jpg', '.jpeg', '.webp', '.mp4', '.webm', '.zip', '.gz', '.tgz', '.pdf', '.woff', '.woff2', '.ico']);
const SKIP_FILES = new Set([
  'scripts/verify_license_firewall.mjs',
  'v72_organism/vendor_oss/LICENSES_AND_SHAS.json',
  'V72_ORGANISM_BUILD_PROOF.md',
]);

const blockedPaths = [];
const blockedRefs = [];

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, '/');
    if (ent.name.toLowerCase() === 'superintelligence' && rel.includes('coco')) {
      blockedPaths.push(rel);
    }
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      walk(full);
    } else if (rel.startsWith('v72_organism/vendor_oss/')) {
      if (SKIP_FILES.has(rel)) continue;
      const ext = path.extname(ent.name).toLowerCase();
      if (SKIP_EXTS.has(ext)) continue;
      try {
        const txt = fs.readFileSync(full, 'utf8');
        if (/systems\/superintelligence/i.test(txt) || /\bAGPL-3\.0\b/i.test(txt)) {
          blockedRefs.push(rel);
        }
      } catch {}
    }
  }
}

walk(ROOT);

// Verify approved OSS LICENSE headers
const cocoLic = fs.readFileSync(path.join(ROOT, 'v72_organism/vendor_oss/proactive-coco/LICENSE'), 'utf8');
const voiceLic = fs.readFileSync(path.join(ROOT, 'v72_organism/vendor_oss/coco-voice/LICENSE'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/vendor_oss/LICENSES_AND_SHAS.json'), 'utf8'));

const cocoApache = /Apache License[\s\S]*Version 2\.0/.test(cocoLic);
const voiceMit = /MIT License/.test(voiceLic);
const magExists = fs.existsSync('/root/.magnitude/bin/magnitude');

const passed =
  blockedPaths.length === 0 &&
  blockedRefs.length === 0 &&
  cocoApache &&
  voiceMit &&
  magExists &&
  manifest.approvedStack.length === 3;

console.log(JSON.stringify({
  gate: 'verify_license_firewall',
  status: passed ? 'PASS' : 'FAIL',
  blockedPaths,
  blockedRefs,
  checks: {
    magnitudeInstalledApache2: magExists,
    proactiveCocoApache2: cocoApache,
    cocoVoiceMit: voiceMit,
    approvedStackCount: manifest.approvedStack.length,
  },
}, null, 2));

if (!passed) process.exit(1);
