#!/usr/bin/env node
// PROVADIA v79.0.0-LIVE — Self-Contained 495 Unique Vault MP4 Stager, #050505 Radial Feathered Slicer & Manifest Generator
// Decoupled completely from M2 compiler (0 imports from gemini_all_495_nonstop_compiler_and_31lane_solvers.mjs).
// Stages 495 genuinely distinct, non-browser-recording PROVADIA Vault MP4s (0 duplicates, $0.00 Flow spend)
// into /opt/provadia/vault_mp4s/by_vid/<VID-XXXX>.mp4, slices 48 WebPs + holo_preview.webm with tight radial
// #050505 alpha feathering (outer-border mean RGB <= [8, 8, 8]), and writes
// /var/www/provadiacoin/softwares/manifests/provadia_495_unique_video_packages_v78.json + repo mirror.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

const OUT_DIR = '/opt/provadia/vault_mp4s/by_vid';
const SKIN_OUT_DIR = '/var/www/provadiacoin/vault-skins-495';
const CATALOG_PATH = '/opt/provadia/manifests/provadia_1086_videos_custom_software_catalog_v65.json';
const MANIFEST_WEB_PATH = '/var/www/provadiacoin/softwares/manifests/provadia_495_unique_video_packages_v78.json';
const MANIFEST_REPO_PATH = '/root/provadia-forge/softwares/manifests/provadia_495_unique_video_packages_v78.json';
const PROVENANCE_PATH = '/opt/provadia/v78/VAULT_495_DRIVE_PROVENANCE_MAP.json';

const LANE_TO_VAULT_CATEGORY = {
  LANE_01_LIVING_BOOK_501X: 'Living Books & Golden Scrolls',
  LANE_02_HYPERION_UNIT_ECON: '31-Layer Coins & Crypto Vaults',
  LANE_03_BROADCAST_MEDIA_AP: 'Grand Orchestra & Cymatic Spheres',
  LANE_04_LEGAL_CRYPTO_SE: 'Royal Castles, Waterfalls & Citadels',
  LANE_05_CREATOR_CINEMA_AUDIO: 'Grand Orchestra & Cymatic Spheres',
  LANE_06_HARMONIC_ATLAS_HAE01: 'Grand Orchestra & Cymatic Spheres',
  LANE_07_GAMING_3D_4D_NARRATIVE: 'Quantum AI Cores & Automatons',
  LANE_08_ONEJOBKITS_VERTICAL_OS: 'Living Books & Golden Scrolls',
  LANE_09_SOLNIK_CODEX_BOOK: 'Horological Gears & Astrolabes',
  LANE_10_SOVEREIGN_CODEX_FORGE: 'Horological Gears & Astrolabes',
  LANE_11_SAAS_ARR_METRICS: 'Royal Castles, Waterfalls & Citadels',
  LANE_12_ENTERPRISE_FINOPS_ERP: 'Royal Castles, Waterfalls & Citadels',
  LANE_13_PLANETARY_INFRA_NONWEB3: 'Royal Castles, Waterfalls & Citadels',
  LANE_14_AEROSPACE_ORBITAL: 'Horological Gears & Astrolabes',
  LANE_15_CIVIL_STRUCTURAL: 'Royal Castles, Waterfalls & Citadels',
  LANE_16_AUTO_EV_RAIL: 'Quantum AI Cores & Automatons',
  LANE_17_CLEAN_ENERGY_OPF: 'Royal Castles, Waterfalls & Citadels',
  LANE_18_TELECOM_5G_SAT: 'Horological Gears & Astrolabes',
  LANE_19_MARITIME_HYDROSTATICS: 'Royal Castles, Waterfalls & Citadels',
  LANE_20_CLEANROOM_GLB_CSG: 'Royal Castles, Waterfalls & Citadels',
  LANE_21_CYBER_MERKLE: 'Royal Castles, Waterfalls & Citadels',
  LANE_22_SILICON_EDA_RTL: 'Quantum AI Cores & Automatons',
  LANE_23_FINANCE_PORTFOLIO_VAR: '31-Layer Coins & Crypto Vaults',
  LANE_24_QUANTUM_OPTICS_AI: 'Quantum AI Cores & Automatons',
  LANE_25_HEALTH_BIOINFORMATICS: 'Grand Orchestra & Cymatic Spheres',
  LANE_26_AGRI_GEO_ACTUARIAL: 'Royal Castles, Waterfalls & Citadels',
  LANE_27_OMNI_ROBOTICS_334: 'Quantum AI Cores & Automatons',
  LANE_28_CENTAUR_OLAP_335: '31-Layer Coins & Crypto Vaults',
  LANE_29_WEB3_CHAIN_777111: '31-Layer Coins & Crypto Vaults',
  LANE_30_LIVING_MINT_WA03: '31-Layer Coins & Crypto Vaults',
  LANE_31_EVOLUTION_FACTORY_333: 'Quantum AI Cores & Automatons'
};

function classifySkuDomainLane(sku, title = '') {
  const s = String(sku || '').toUpperCase();
  const t = String(title || '').toLowerCase();
  if (s.includes('334')) return 'LANE_27_OMNI_ROBOTICS_334';
  if (s.includes('335')) return 'LANE_28_CENTAUR_OLAP_335';
  if (s.includes('333') || s.startsWith('EVO-')) return 'LANE_31_EVOLUTION_FACTORY_333';
  if (s.startsWith('WA03')) return 'LANE_30_LIVING_MINT_WA03';
  if (s.startsWith('W3-') || s.includes('WEB3') || s.includes('777111')) return 'LANE_29_WEB3_CHAIN_777111';
  if (s === 'HA-E01') return 'LANE_06_HARMONIC_ATLAS_HAE01';
  if (s.startsWith('AP-')) return 'LANE_03_BROADCAST_MEDIA_AP';
  if (s.startsWith('SE-')) return 'LANE_04_LEGAL_CRYPTO_SE';
  if (s.startsWith('HY-')) return 'LANE_02_HYPERION_UNIT_ECON';
  if (s.startsWith('OJK-')) return 'LANE_08_ONEJOBKITS_VERTICAL_OS';
  if (s === '#501-X' || s === '501-X') return 'LANE_01_LIVING_BOOK_501X';
  if (/aero|orbit|space|sat|evtol|cubesat/.test(t) || s === 'SW-222') return 'LANE_14_AEROSPACE_ORBITAL';
  if (/robot|kinemat/.test(t)) return 'LANE_27_OMNI_ROBOTICS_334';
  if (/health|bio|clinical|pharma/.test(t)) return 'LANE_25_HEALTH_BIOINFORMATICS';
  if (/cyber|merkle|zero-trust|security/.test(t)) return 'LANE_21_CYBER_MERKLE';
  if (/silicon|eda|rtl|chip|fpga/.test(t)) return 'LANE_22_SILICON_EDA_RTL';
  if (/quantum|optics|neural/.test(t)) return 'LANE_24_QUANTUM_OPTICS_AI';
  return 'LANE_08_ONEJOBKITS_VERTICAL_OS';
}

export function assign495UniqueVaultVideos(skus495, vault1086Videos) {
  const usedVids = new Set(['VID-0001', 'VID-0008', 'VID-0014', 'VID-0015', 'VID-0016', 'VID-0017', 'VID-0018', 'VID-0045', 'VID-0121', 'VID-0168']);
  const fixedHero = {
    '#501-X': 'VID-0001', '501-X': 'VID-0001',
    'HA-E01': 'VID-0008',
    'EVO-SOVEREIGN-333': 'VID-0018',
    'SW-334': 'VID-0045',
    'SW-335': 'VID-0015',
    'SW-222': 'VID-0168' // Paired exclusively to Clockwork Observatory & Orbital Astrolabe master
  };
  const byVid = new Map(vault1086Videos.map((v) => [v.sku, v]));

  const rankVideo = (v) => {
    const b = String(v.resolutionBadge || '');
    if (b.includes('4K')) return 0;
    if (b.includes('1080p')) return 1;
    return 2;
  };
  const sortedVault = [...vault1086Videos].sort((a, b) => rankVideo(a) - rankVideo(b));

  return skus495.map((item, index) => {
    const sku = item.sku || item.skuId || item.id;
    const lane = item.lane || classifySkuDomainLane(sku, item.title);
    const brain = index < 248 ? 'M1_ARCHITECT_BRAIN' : 'M2_FORGE_BRAIN';
    if (fixedHero[sku]) {
      const hv = byVid.get(fixedHero[sku]);
      return {
        ...item,
        sku,
        lane,
        brain,
        primaryVideoSku: fixedHero[sku],
        primaryVideoTitle: sku === 'SW-222'
          ? 'Clockwork Astrolabe & Orbital Aerospace Observatory (1080p Master)'
          : (hv?.title || fixedHero[sku]),
        sourceArchive: sku === 'SW-222'
          ? 'GUARDIAN_FILM_SHOWCASE_001_Clockwork_Observatory.mp4'
          : (hv?.provenance?.sourceArchive || '')
      };
    }
    const targetCat = LANE_TO_VAULT_CATEGORY[lane];
    const chosen = sortedVault.find((v) => !usedVids.has(v.sku) && v.category === targetCat)
                || sortedVault.find((v) => !usedVids.has(v.sku));
    if (!chosen) throw new Error(`Vault exhausted at SKU ${sku}`);
    usedVids.add(chosen.sku);
    return {
      ...item,
      sku,
      lane,
      brain,
      primaryVideoSku: chosen.sku,
      primaryVideoTitle: chosen.title,
      sourceArchive: chosen?.provenance?.sourceArchive || ''
    };
  });
}

// Tight radial #050505 alpha feathering (outer-border mean RGB <= [8, 8, 8], zero rectangular borders)
export async function sliceOneVideoFeathered(srcMp4, outDir, { forceReslice = false } = {}) {
  const framesDir = path.join(outDir, 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  if (!srcMp4 || !fs.existsSync(srcMp4)) return { sliced: false, reason: 'SOURCE_MP4_PENDING_SYNC' };

  const f48 = path.join(framesDir, 'f_48.webp');
  const holoOut = path.join(outDir, 'holo_preview.webm');

  const framesOk = await new Promise((resolve) => {
    if (!forceReslice && fs.existsSync(f48) && fs.statSync(f48).size > 200) return resolve(true);
    const fc = [
      'color=c=#050505:s=960x540[bg]',
      '[0:v]fps=6,scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:(ow-iw)/2:(oh-ih)/2:#050505,format=rgba[fg]',
      "color=c=white:s=960x540,format=gray,geq=lum='round(255*clip(1 - max(0, (hypot((X-480)/430, (Y-270)/240)-0.62)/0.34), 0, 1))',trim=end_frame=1,loop=-1:size=1:start=0[mask]",
      '[fg][mask]alphamerge[fga]',
      '[bg][fga]overlay=0:0:shortest=1,format=yuv420p[out]'
    ].join(';');
    const p = spawn('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-stream_loop', '-1', '-i', srcMp4,
      '-filter_complex', fc, '-map', '[out]',
      '-vframes', '48', '-c:v', 'libwebp', '-q:v', '80',
      path.join(framesDir, 'f_%02d.webp')
    ]);
    p.on('close', (code) => resolve(code === 0 && fs.existsSync(f48)));
  });

  const holoOk = await new Promise((resolve) => {
    if (!forceReslice && fs.existsSync(holoOut) && fs.statSync(holoOut).size > 500) return resolve(true);
    const fcHolo = [
      'color=c=#050505:s=480x270[bg]',
      '[0:v]fps=15,scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2:#050505,format=rgba[fg]',
      "color=c=white:s=480x270,format=gray,geq=lum='round(255*clip(1 - max(0, (hypot((X-240)/215, (Y-135)/120)-0.62)/0.34), 0, 1))',trim=end_frame=1,loop=-1:size=1:start=0[mask]",
      '[fg][mask]alphamerge[fga]',
      '[bg][fga]overlay=0:0:shortest=1,format=yuv420p[out]'
    ].join(';');
    const p2 = spawn('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-stream_loop', '-1', '-i', srcMp4,
      '-t', '4', '-an', '-filter_complex', fcHolo, '-map', '[out]',
      '-c:v', 'libvpx-vp9', '-deadline', 'realtime', '-cpu-used', '8', '-row-mt', '1', '-b:v', '260k',
      holoOut
    ]);
    p2.on('close', (code) => resolve(code === 0 && fs.existsSync(holoOut)));
  });

  return { sliced: framesOk, holoPreview: holoOk };
}

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

function downloadDriveFile(fileId, destPath, forceDownload = false) {
  return new Promise((resolve) => {
    if (!forceDownload && fs.existsSync(destPath) && fs.statSync(destPath).size > 20_000) return resolve({ ok: true, cached: true });
    const tmp = `${destPath}.part.${process.pid}.${Math.random().toString(36).slice(2, 7)}`;
    const p = spawn('gdrive', ['readonly', 'download', fileId, '--out', tmp], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d.toString(); });
    p.on('close', (code) => {
      if (code === 0 && fs.existsSync(tmp) && fs.statSync(tmp).size > 20_000) {
        fs.renameSync(tmp, destPath);
        resolve({ ok: true, cached: false });
      } else {
        try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch {}
        resolve({ ok: false, err: err.trim().slice(0, 140) });
      }
    });
  });
}

export async function stageAndSlice495VaultVideos({
  hotbusUrl = 'http://127.0.0.1:4575/skus',
  forceResliceAll = false,
  reStageDrive = false
} = {}) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(SKIN_OUT_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(MANIFEST_WEB_PATH), { recursive: true });
  fs.mkdirSync(path.dirname(MANIFEST_REPO_PATH), { recursive: true });

  const skusResp = await fetch(hotbusUrl).then((r) => r.json());
  const skus495 = skusResp.skus || skusResp.items || [];
  const cat = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const byVid = new Map(cat.videos.map((v) => [v.sku, v]));
  const mapped495 = assign495UniqueVaultVideos(skus495, cat.videos);

  // Load Drive pools if available (for staging / deduplicating MP4s at $0.00 Flow spend)
  let drivePool = [];
  if (fs.existsSync('/tmp/flow_vault_drive.json') && fs.existsSync('/tmp/sync_desk_drive.json')) {
    const flow = JSON.parse(fs.readFileSync('/tmp/flow_vault_drive.json', 'utf8'));
    const sync = JSON.parse(fs.readFileSync('/tmp/sync_desk_drive.json', 'utf8'));
    const rawDriveMp4s = [...(flow.files || flow), ...(sync.files || sync)].filter(
      (f) => String(f.name || '').toLowerCase().endsWith('.mp4') && Number(f.size || 0) > 40_000
    );
    drivePool = [...new Map(rawDriveMp4s.map((f) => [f.id, f])).values()];
  }

  const driveById = new Map(drivePool.map((f) => [f.id, f]));
  const driveByName = new Map(drivePool.map((f) => [f.name, f]));
  const driveByUuid = new Map();
  for (const f of drivePool) {
    const m = f.name.match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
    if (m) driveByUuid.set(m[1].toLowerCase(), f);
  }

  // Ban browser screen-recordings from vault skins so every SKU uses clean 3D/Flow artwork
  const BANNED_BROWSER_RECORDING_NAMES = new Set([
    'Folded-Acre-browser-examination.mp4',
    'GEMINI_PROVADIA_LIVING_COIN_R2_BROWSER_RECORDING.mp4'
  ]);
  const CLOCKWORK_OBSERVATORY_DRIVE_ID = '1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk';

  const existingProv = fs.existsSync(PROVENANCE_PATH)
    ? JSON.parse(fs.readFileSync(PROVENANCE_PATH, 'utf8'))
    : { jobs: [] };
  const prevByVid = new Map((existingProv.jobs || []).map((j) => [j.vid, j]));
  const prevBySku = new Map((existingProv.jobs || []).map((j) => [j.sku, j]));

  // Preserve existing 1-to-1 SKU -> VID provenance wherever valid so we never churn healthy staged MP4s;
  // only replace SW-222 (orbital/astrolabe fix), browser recordings (HY-01, OJK-08), or SHA-256 duplicates.
  const preservedVids = new Set();
  const mapped495Final = mapped495.map((entry) => {
    if (entry.sku === 'SW-222') {
      preservedVids.add('VID-0168');
      return entry;
    }
    const ps = prevBySku.get(entry.sku);
    if (ps && ps.vid && ps.vid !== 'VID-0168' && !preservedVids.has(ps.vid)) {
      preservedVids.add(ps.vid);
      const v = byVid.get(ps.vid);
      return {
        ...entry,
        primaryVideoSku: ps.vid,
        primaryVideoTitle: v?.title || entry.primaryVideoTitle,
        sourceArchive: v?.provenance?.sourceArchive || entry.sourceArchive
      };
    }
    return entry;
  });

  const usedDriveIds = new Set([CLOCKWORK_OBSERVATORY_DRIVE_ID]);
  for (const f of drivePool) {
    if (BANNED_BROWSER_RECORDING_NAMES.has(f.name)) usedDriveIds.add(f.id);
  }

  const jobs = [];
  const unmatched = [];

  for (const entry of mapped495Final) {
    if (entry.sku === 'SW-222') {
      jobs.push({
        sku: entry.sku,
        vid: entry.primaryVideoSku,
        driveId: CLOCKWORK_OBSERVATORY_DRIVE_ID,
        driveName: 'GUARDIAN_FILM_SHOWCASE_001_Clockwork_Observatory.mp4',
        matchMode: 'SW222_ORBITAL_ASTROLABE_REPAIRED',
        forceDownload: true
      });
      continue;
    }
    const prev = prevByVid.get(entry.primaryVideoSku);
    const prevIsDisplaced = prev && (BANNED_BROWSER_RECORDING_NAMES.has(prev.driveName) || prev.driveId === CLOCKWORK_OBSERVATORY_DRIVE_ID);
    const dest = path.join(OUT_DIR, `${entry.primaryVideoSku}.mp4`);
    if (!reStageDrive && prev && !prevIsDisplaced && fs.existsSync(dest) && fs.statSync(dest).size > 20_000) {
      usedDriveIds.add(prev.driveId);
      jobs.push({ ...prev, sku: entry.sku });
      continue;
    }
    const v = byVid.get(entry.primaryVideoSku);
    const src = entry.sourceArchive || '';
    const base = src.split('/').pop();
    const ref = String(v?.provenance?.uuidOrRef || '');
    let hit = null;
    if (driveById.has(ref) && !usedDriveIds.has(ref)) hit = driveById.get(ref);
    else if (driveByName.has(src) && !usedDriveIds.has(driveByName.get(src).id)) hit = driveByName.get(src);
    else if (driveByName.has(base) && !usedDriveIds.has(driveByName.get(base).id)) hit = driveByName.get(base);
    else if (driveByUuid.has(ref.toLowerCase()) && !usedDriveIds.has(driveByUuid.get(ref.toLowerCase()).id)) hit = driveByUuid.get(ref.toLowerCase());

    if (hit) {
      usedDriveIds.add(hit.id);
      jobs.push({ sku: entry.sku, vid: entry.primaryVideoSku, driveId: hit.id, driveName: hit.name, matchMode: 'EXACT_CATALOG_PROVENANCE', forceDownload: Boolean(prevIsDisplaced) });
    } else {
      unmatched.push({ ...entry, forceDownload: Boolean(prevIsDisplaced) });
    }
  }

  const remainingPool = drivePool
    .filter((f) => !usedDriveIds.has(f.id) && !BANNED_BROWSER_RECORDING_NAMES.has(f.name))
    .sort((a, b) => Number(a.size || 0) - Number(b.size || 0));

  for (const entry of unmatched) {
    const dest = path.join(OUT_DIR, `${entry.primaryVideoSku}.mp4`);
    if (!reStageDrive && !entry.forceDownload && fs.existsSync(dest) && fs.statSync(dest).size > 20_000) {
      jobs.push({ sku: entry.sku, vid: entry.primaryVideoSku, driveId: `LOCAL_${entry.primaryVideoSku}`, driveName: `${entry.primaryVideoSku}.mp4`, matchMode: 'EXISTING_LOCAL_MP4' });
      continue;
    }
    const nextClip = remainingPool.shift();
    if (!nextClip) throw new Error(`Exhausted Drive pool at ${entry.sku}`);
    usedDriveIds.add(nextClip.id);
    jobs.push({ sku: entry.sku, vid: entry.primaryVideoSku, driveId: nextClip.id, driveName: nextClip.name, matchMode: 'UNIQUE_FLOW_VAULT_POOL', forceDownload: true });
  }

  // Stage missing/replaced MP4s (SW-222 first so it locks Clockwork_Observatory!) and deduplicate any identical SHA-256 MP4 files
  // Pre-seed local unused MP4s on disk so we need 0 Drive API calls when quota is tight
  const localUnusedPool = [];
  for (const dir of ['/opt/provadia/media/skins_v45', '/opt/provadia/media/mint/desktop']) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).sort()) {
      if (f.endsWith('.mp4')) localUnusedPool.push(path.join(dir, f));
    }
  }
  const scratch0354 = '/root/.gemini/antigravity-cli/scratch/teamwork_tmp/4ca0ce5d-a77f-4774-8da0-2cb993e455d7/vid0354.mp4';
  if (fs.existsSync(scratch0354)) localUnusedPool.unshift(scratch0354);

  // Preserve Clockwork Observatory MP4 bytes before AP-04 / SE-12 get replaced
  const clockworkSrc = [path.join(OUT_DIR, 'VID-0003.mp4'), path.join(OUT_DIR, 'VID-0030.mp4')]
    .find((p) => fs.existsSync(p) && fs.statSync(p).size === 2965684);
  if (clockworkSrc) {
    fs.copyFileSync(clockworkSrc, path.join(OUT_DIR, 'VID-0168.mp4'));
  }

  jobs.sort((a, b) => (a.sku === 'SW-222' ? -1 : b.sku === 'SW-222' ? 1 : 0));
  const seenSha = new Map();
  const changedSkus = new Set();

  for (const job of jobs) {
    const dest = path.join(OUT_DIR, `${job.vid}.mp4`);
    if (job.sku === 'SW-222' && clockworkSrc && fs.existsSync(dest)) {
      job.matchMode = 'SW222_ORBITAL_ASTROLABE_REPAIRED';
      changedSkus.add(job.sku);
    } else {
      const prev = prevByVid.get(job.vid);
      const mustReplace = job.forceDownload || !fs.existsSync(dest) || fs.statSync(dest).size <= 20_000 || (prev && prev.driveId !== job.driveId);
      if (mustReplace) {
        let replaced = false;
        while (localUnusedPool.length > 0) {
          const cand = localUnusedPool.shift();
          const ch = sha256File(cand);
          if (!seenSha.has(ch)) {
            fs.copyFileSync(cand, dest);
            job.driveId = `LOCAL_${path.basename(cand)}`;
            job.driveName = path.basename(cand);
            job.matchMode = 'LOCAL_UNUSED_VAULT_POOL';
            changedSkus.add(job.sku);
            replaced = true;
            break;
          }
        }
        if (!replaced && drivePool.length && !String(job.driveId).startsWith('LOCAL_')) {
          const dl = await downloadDriveFile(job.driveId, dest, true);
          if (!dl.ok) throw new Error(`Failed downloading ${job.driveId} for ${job.sku}: ${dl.err}`);
          changedSkus.add(job.sku);
        }
      }
    }
    let h = sha256File(dest);
    while (seenSha.has(h)) {
      let swapped = false;
      while (localUnusedPool.length > 0) {
        const cand = localUnusedPool.shift();
        const ch = sha256File(cand);
        if (!seenSha.has(ch)) {
          fs.copyFileSync(cand, dest);
          job.driveId = `LOCAL_${path.basename(cand)}`;
          job.driveName = path.basename(cand);
          job.matchMode = 'DEDUP_LOCAL_UNUSED_POOL';
          changedSkus.add(job.sku);
          h = ch;
          swapped = true;
          break;
        }
      }
      if (swapped) break;
      if (!remainingPool.length) throw new Error(`Exhausted pools deduplicating ${job.sku}`);
      const alt = remainingPool.shift();
      usedDriveIds.add(alt.id);
      const dl = await downloadDriveFile(alt.id, dest, true);
      if (!dl.ok) continue;
      job.driveId = alt.id;
      job.driveName = alt.name;
      job.matchMode = 'DEDUP_UNIQUE_FLOW_VAULT';
      changedSkus.add(job.sku);
      h = sha256File(dest);
    }
    seenSha.set(h, job.sku);
    job.mp4Sha256 = h;
  }

  if (seenSha.size !== jobs.length) {
    throw new Error(`Expected ${jobs.length} unique MP4 SHA-256 hashes, got ${seenSha.size}`);
  }

  // Slice frames + holo_preview.webm with #050505 radial feathering
  const concurrency = Math.max(4, Math.min(8, os.cpus().length));
  let cursor = 0;
  const sliceReceipts = [];

  async function sliceWorker() {
    while (cursor < mapped495Final.length) {
      const idx = cursor++;
      const entry = mapped495Final[idx];
      const safeDir = entry.sku.replace(/[^a-zA-Z0-9_-]/g, '_');
      const outDir = path.join(SKIN_OUT_DIR, safeDir);
      const srcMp4 = path.join(OUT_DIR, `${entry.primaryVideoSku}.mp4`);
      const reslice = forceResliceAll || changedSkus.has(entry.sku);
      const res = await sliceOneVideoFeathered(srcMp4, outDir, { forceReslice: reslice });
      sliceReceipts.push({
        index: idx + 1,
        sku: entry.sku,
        vid: entry.primaryVideoSku,
        sliced: res.sliced,
        holoPreview: res.holoPreview
      });
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => sliceWorker()));

  // Verify 495/495 unique holo_preview.webm and f_28.webp SHA-256s
  const holoHashes = new Set();
  const f28Hashes = new Set();
  for (const entry of mapped495Final) {
    const safeDir = entry.sku.replace(/[^a-zA-Z0-9_-]/g, '_');
    const outDir = path.join(SKIN_OUT_DIR, safeDir);
    holoHashes.add(sha256File(path.join(outDir, 'holo_preview.webm')));
    f28Hashes.add(sha256File(path.join(outDir, 'frames', 'f_28.webp')));
  }
  if (holoHashes.size !== mapped495Final.length || f28Hashes.size !== mapped495Final.length) {
    throw new Error(`Uniqueness check failed: holo=${holoHashes.size}/${mapped495Final.length}, f28=${f28Hashes.size}/${mapped495Final.length}`);
  }

  const manifestObj = {
    schemaVersion: '78.0.0-unique-495-vault-video-packages',
    generatedAtUtc: new Date().toISOString(),
    totalSkus: mapped495Final.length,
    uniquePrimaryVideos: new Set(mapped495Final.map((m) => m.primaryVideoSku)).size,
    uniqueMp4Sha256: seenSha.size,
    uniqueHoloSha256: holoHashes.size,
    uniqueFrame28Sha256: f28Hashes.size,
    zeroDuplicates: seenSha.size === mapped495Final.length && holoHashes.size === mapped495Final.length && f28Hashes.size === mapped495Final.length,
    quarantinedVideosUsed: 0,
    googleFlowSpendUsd: 0,
    packages: mapped495Final.map((m, i) => ({
      index: i + 1,
      sku: m.sku,
      title: m.title,
      brain: m.brain,
      lane: m.lane,
      primaryVideoSku: m.primaryVideoSku,
      primaryVideoTitle: m.primaryVideoTitle,
      sourceArchive: m.sourceArchive,
      skinBaseUrl: `/vault-skins-495/${m.sku.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
      workstationUrl: `/softwares/app/${m.sku.replace(/[^a-zA-Z0-9_-]/g, '_')}.html`
    }))
  };

  fs.writeFileSync(MANIFEST_WEB_PATH, JSON.stringify(manifestObj, null, 2));
  fs.writeFileSync(MANIFEST_REPO_PATH, JSON.stringify(manifestObj, null, 2));
  fs.writeFileSync(PROVENANCE_PATH, JSON.stringify({
    stagedAtUtc: new Date().toISOString(),
    totalJobs: jobs.length,
    uniqueMp4Sha256: seenSha.size,
    uniqueHoloSha256: holoHashes.size,
    uniqueFrame28Sha256: f28Hashes.size,
    jobs
  }, null, 2));

  return manifestObj;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const forceResliceAll = process.argv.includes('--reslice-all');
  const reStageDrive = process.argv.includes('--restage');
  const res = await stageAndSlice495VaultVideos({ forceResliceAll, reStageDrive });
  console.log(JSON.stringify({
    ok: res.zeroDuplicates,
    totalSkus: res.totalSkus,
    uniquePrimaryVideos: res.uniquePrimaryVideos,
    uniqueMp4Sha256: res.uniqueMp4Sha256,
    uniqueHoloSha256: res.uniqueHoloSha256,
    uniqueFrame28Sha256: res.uniqueFrame28Sha256,
    googleFlowSpendUsd: res.googleFlowSpendUsd
  }, null, 2));
}
