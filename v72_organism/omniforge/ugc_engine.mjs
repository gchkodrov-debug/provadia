// PROVADIA v81.6.0 — Section 13.4 Item 9: OME-001 EVOLUTION OMNIFORGE (v8.0.0-rc1) & UGC Creator Packaging Engine
// File: /root/provadia-forge/v72_organism/omniforge/ugc_engine.mjs
// Mounts .omniforge.json storyboard/scene editing, SHA-256 character/prop continuity vault, and creator packaging.
// Explicitly reports renderClass: 'CLASS_A_PROCEDURAL_3D' on CPU-only Hostinger KVM 8 (never faking GPU render badges).
// $0.00 spend | Zero external APIs | Citizen Passport | A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  OME001_ORDER_ID,
  OME001_VERSION,
  OME001_BRAND,
  OMNIFORGE_MODEL_BACKENDS,
  STAGE5_16_CINEMATIC_CAPABILITIES,
  STAGE9_RENDERING_PROFILES,
  probeBenchHardwareTelemetry,
  routeOmniForgeBackend,
  MultimodalCinematicDirector,
  buildContinuityVault,
  synthesizeOmniForgeMasterWav,
  validateResolutionHonesty,
  initializeOmniForgeSqlite,
} from './ome001_omniforge_architecture.mjs';
import { stage4ValidateUgcPack, loadOptionalMitMediaBridgesLazy } from '../evolution/src/ugc_engine.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const OMNIFORGE_RUNTIME_DIR = process.env.PROVADIA_OMNIFORGE_RUNTIME_DIR || '/opt/provadia/runtime_state/omniforge';
const RUNTIME_PROJECTS_DIR = path.join(OMNIFORGE_RUNTIME_DIR, 'projects');
const SEED_PROJECTS_DIR = path.join(THIS_DIR, 'projects');

function sha256Hex(input) {
  const raw = typeof input === 'string' || Buffer.isBuffer(input) ? input : JSON.stringify(input);
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function ensureRuntimeProjectsSeeded() {
  fs.mkdirSync(RUNTIME_PROJECTS_DIR, { recursive: true });
  if (fs.existsSync(SEED_PROJECTS_DIR)) {
    for (const fn of fs.readdirSync(SEED_PROJECTS_DIR)) {
      if (!fn.endsWith('.omniforge.json')) continue;
      const dst = path.join(RUNTIME_PROJECTS_DIR, fn);
      if (!fs.existsSync(dst)) {
        fs.copyFileSync(path.join(SEED_PROJECTS_DIR, fn), dst);
      }
    }
  }
}

export function getOmniForgeRuntimeStatus() {
  ensureRuntimeProjectsSeeded();
  const { dbPath, continuity } = initializeOmniForgeSqlite(OMNIFORGE_RUNTIME_DIR);
  const hardware = probeBenchHardwareTelemetry();
  const hasActiveCudaWorker = Boolean(hardware.wan22LocalCudaCapable);
  const routed = routeOmniForgeBackend({
    requestedClass: 'CLASS_C_NEURAL_VIDEO',
    requireCommercialClean: true,
    allowClassAFallbackWithExplicitLabel: true,
  });
  const projects = listOmniForgeProjects();
  const manifestFp = path.join(THIS_DIR, 'SHA256_MANIFEST_OME001_v8_0_0_rc1.json');
  const manifest = fs.existsSync(manifestFp) ? JSON.parse(fs.readFileSync(manifestFp, 'utf8')) : null;

  return {
    ok: true,
    orderId: OME001_ORDER_ID,
    brand: OME001_BRAND,
    version: OME001_VERSION,
    renderClass: hasActiveCudaWorker ? 'CLASS_C_NEURAL_VIDEO' : 'CLASS_A_PROCEDURAL_3D',
    activeBackend: routed.backend,
    cudaVideoWorkerAttached: hasActiveCudaWorker,
    fakeGpuRenderBadges: 0,
    honestyDisclosure: hasActiveCudaWorker
      ? 'CUDA worker attached.'
      : 'CPU-only Hostinger KVM 8: executing CLASS_A_PROCEDURAL_3D WebGL2/Three.js deterministic storyboard & 48 kHz WAV synth ($0.00 spend; Class C neural video blocked until optional CUDA worker attached).',
    hardware,
    sqliteWalPath: dbPath,
    continuityVault: {
      version: continuity.version,
      enforcement: continuity.continuityEnforcement,
      entitiesCount: Object.keys(continuity.entities).length,
      entities: continuity.entities,
    },
    capabilities16Count: STAGE5_16_CINEMATIC_CAPABILITIES.length,
    renderingProfilesCount: STAGE9_RENDERING_PROFILES.length,
    backendsCount: OMNIFORGE_MODEL_BACKENDS.length,
    projectsCount: projects.length,
    projects: projects.map((p) => ({
      projectId: p.projectId,
      fileName: p._fileName,
      title: p.title,
      revision: p.revision,
      shotsCount: Array.isArray(p.shots) ? p.shots.length : 0,
      sha256: p._sha256,
    })),
    packageManifestPresent: Boolean(manifest),
    spendUsd: '0.00',
    publicIdentity: 'Citizen Passport',
    credit: 'A PROVADIA Production.',
  };
}

export function listOmniForgeProjects() {
  ensureRuntimeProjectsSeeded();
  const out = [];
  for (const fn of fs.readdirSync(RUNTIME_PROJECTS_DIR).sort()) {
    if (!fn.endsWith('.omniforge.json')) continue;
    const fp = path.join(RUNTIME_PROJECTS_DIR, fn);
    try {
      const raw = fs.readFileSync(fp, 'utf8');
      const parsed = JSON.parse(raw);
      out.push({ ...parsed, _fileName: fn, _sha256: sha256Hex(raw) });
    } catch {}
  }
  return out;
}

export function createOrEditOmniForgeProject(payload = {}) {
  ensureRuntimeProjectsSeeded();
  const director = new MultimodalCinematicDirector();

  if (payload.action === 'create' || (!payload.projectId && payload.shots)) {
    const pid = String(payload.projectId || `OME-PROJ-${Date.now().toString(36).toUpperCase()}`).replace(/[^A-Za-z0-9_-]/g, '_');
    const created = director.createProject({
      projectId: pid,
      title: String(payload.title || 'Citizen OmniForge Procedural 3D Storyboard'),
      naturalLanguagePrompt: String(payload.prompt || 'Procedural 3D golden horological reveal on obsidian stage'),
      resolutionProfile: String(payload.resolutionProfile || '1080p_fhd'),
      shots: Array.isArray(payload.shots) && payload.shots.length > 0
        ? payload.shots
        : [
            { shotId: 'SHOT_01', title: 'Opening Obsidian Seal', startSec: 0, durationSec: 8, productionClass: 'CLASS_A_PROCEDURAL_3D', instruction: 'Orbital reveal' },
            { shotId: 'SHOT_02', title: 'Camshaft Separation', startSec: 8, durationSec: 8, productionClass: 'CLASS_A_PROCEDURAL_3D', instruction: 'Exploded view' },
            { shotId: 'SHOT_03', title: 'Zero-Drift Reassembly', startSec: 16, durationSec: 8, productionClass: 'CLASS_A_PROCEDURAL_3D', instruction: 'Snap to 0.0000m' },
          ],
    });
    const fn = `${pid.toLowerCase()}.omniforge.json`;
    const fp = path.join(RUNTIME_PROJECTS_DIR, fn);
    const jsonText = JSON.stringify(created, null, 2);
    fs.writeFileSync(fp, jsonText, 'utf8');
    return {
      ok: true,
      action: 'CREATED',
      renderClass: 'CLASS_A_PROCEDURAL_3D',
      fileName: fn,
      projectSha256: sha256Hex(jsonText),
      project: created,
      credit: 'A PROVADIA Production.',
    };
  }

  const projects = listOmniForgeProjects();
  const targetId = String(payload.projectId || '').trim();
  const match = projects.find((p) => p.projectId === targetId || p._fileName === targetId) || projects[0];
  if (!match) {
    throw new Error('OMNIFORGE_PROJECT_NOT_FOUND');
  }
  const { _fileName, _sha256, ...cleanProj } = match;
  const targetShotId = String(payload.targetShotId || cleanProj.shots?.[0]?.shotId || 'SHOT_01');
  const editInstruction = String(payload.editInstruction || 'Adjust warm 24k-gold rim key without regenerating adjacent shots');
  const patch = (payload.patch && typeof payload.patch === 'object') ? payload.patch : { lighting: 'ACES Filmic 24k-gold rim key +12%' };

  const edited = director.applyConversationalShotEdit(cleanProj, {
    targetShotId,
    editInstruction,
    patch,
  });

  const fp = path.join(RUNTIME_PROJECTS_DIR, _fileName);
  const jsonText = JSON.stringify(edited.project, null, 2);
  fs.writeFileSync(fp, jsonText, 'utf8');

  return {
    ok: true,
    action: 'SURGICAL_SHOT_EDIT_APPLIED',
    renderClass: 'CLASS_A_PROCEDURAL_3D',
    fileName: _fileName,
    previousProjectSha256: _sha256,
    newProjectSha256: sha256Hex(jsonText),
    targetShotId: edited.targetShotId,
    preservedUnaffectedShots: edited.preservedUnaffectedShots,
    revision: edited.project.revision,
    project: edited.project,
    credit: 'A PROVADIA Production.',
  };
}

export function packageOmniForgeCreatorUgc(payload = {}) {
  const assets = Array.isArray(payload.assets) && payload.assets.length > 0
    ? payload.assets
    : [
        {
          assetId: String(payload.packageId || 'UGC-OME001-PACK') + '-MESH-01',
          type: 'MESH_3D',
          license: 'Apache-2.0',
          triangleCount: 14200,
          maxTriangles: 65536,
          uvBounds: [0, 0, 1, 1],
          aabb: { min: [-10, 0, -10], max: [10, 16, 10] },
          pbr: { albedoHex: '#050505', trimHex: '#D4AF37', metallic: 0.9, roughness: 0.2, ior: 1.5 },
          uri: 'local://omniforge/ugc/hero_mesh_lod0.glb',
        },
      ];

  const ugcValidation = stage4ValidateUgcPack(assets);
  const resHonesty = validateResolutionHonesty({
    nativeWidth: Number(payload.nativeWidth || 1920),
    nativeHeight: Number(payload.nativeHeight || 1080),
    outputWidth: Number(payload.outputWidth || 1920),
    outputHeight: Number(payload.outputHeight || 1080),
    claimedLabel: String(payload.claimedLabel || 'Native 1080p CLASS_A_PROCEDURAL_3D'),
  });
  const continuity = buildContinuityVault();

  let wavReceipt = null;
  if (payload.synthesizeAudioPreview === true) {
    const wavPath = path.join(OMNIFORGE_RUNTIME_DIR, 'audio_previews', `preview_${Date.now()}.wav`);
    wavReceipt = synthesizeOmniForgeMasterWav({
      outPath: wavPath,
      durationSec: Math.min(8, Math.max(1, Number(payload.durationSec || 2))),
      sampleRate: 48000,
      profile: 'WALLET_COIN',
    });
  }

  const ok = Boolean(ugcValidation.valid && resHonesty.valid);
  const pkg = {
    schema: 'PROVADIA_OME001_UGC_CREATOR_PACKAGE_v8.0.0-rc1',
    ok,
    packageId: String(payload.packageId || `OME-UGC-${Date.now().toString(36).toUpperCase()}`),
    renderClass: 'CLASS_A_PROCEDURAL_3D',
    cudaVideoWorkerAttached: false,
    resolutionHonesty: resHonesty,
    ugcValidation,
    continuityEnforcement: continuity.continuityEnforcement,
    wavPreview: wavReceipt,
    packagedAtUtc: new Date().toISOString(),
    publicIdentity: 'Citizen Passport',
    credit: 'A PROVADIA Production.',
  };
  pkg.packageSha256 = sha256Hex(pkg);
  return pkg;
}

export {
  stage4ValidateUgcPack,
  loadOptionalMitMediaBridgesLazy,
  MultimodalCinematicDirector,
  buildContinuityVault,
  validateResolutionHonesty,
  synthesizeOmniForgeMasterWav,
};
