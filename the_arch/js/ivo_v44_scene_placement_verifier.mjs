/**
 * PROVADIA v47.1.0-LIVE — V44-SCENE PLACEMENT VERIFIER & LIVE PROMOTION GUARD
 * Author: @arch-interiors
 *
 * Pure Browser + Node-safe ES Module (zero external deps, zero hardcoded local paths, UTF-8 no-BOM).
 * Enforces the 3 Ivo v44 live-promotion fixes for `/the_arch/` + `IA-30 Ocean Citadel` exclusively:
 *   1. `verifyScenePlacement(sceneSnapshot, opts)` — ground contact, arch clearance,
 *      obstacle capsule separation, dark-houses invariant, and exclusive host lock (`/the_arch/` + `IA-30`).
 *   2. `assertZeroLocalFilesystemPaths(text)` — rejects any leaked Windows/Unix user paths.
 *   3. `validateOfflineVoiceAndSourcePack(manifest)` — verifies offline WAV, viseme timeline, and `.blend` source.
 */

export const IVO_V44_PROMOTION_VERSION = '47.1.0-live';

export const IVO_EXCLUSIVE_HOST_IDS = Object.freeze([
  'THE_ARCH',
  'EP01_THRESHOLD_ARCH',
  'IA-30',
  'IA_30_OCEAN_CITADEL',
]);
export const IVO_EXCLUSIVE_HOSTS = IVO_EXCLUSIVE_HOST_IDS;

export const V44_SCENE_BOUNDS = Object.freeze({
  floorY: 0.0,
  maxFootOffsetM: 0.025,
  ivoCapsuleRadiusM: 0.42,
  archMinClearWidthM: 3.2,
  archMinClearHeightM: 4.2,
  playAreaMinX: -12.0,
  playAreaMaxX: 12.0,
  playAreaMinZ: -11.5,
  playAreaMaxZ: 10.5,
});

const LOCAL_PATH_PATTERN = /(?:[A-Za-z]:\\Users\\|[A-Za-z]:\/Users\/|\/Users\/[^/\s]+\/|\/home\/[^/\s]+\/)/g;

export function assertZeroLocalFilesystemPaths(text) {
  const str = String(text ?? '');
  const matches = str.match(LOCAL_PATH_PATTERN) || [];
  return {
    clean: matches.length === 0,
    leakCount: matches.length,
    samples: matches.slice(0, 5),
  };
}

export function stripLocalFilesystemPaths(text) {
  return String(text ?? '').replace(LOCAL_PATH_PATTERN, './');
}

function pointVsBoxDistXZ(px, pz, box) {
  const minX = box.x - box.halfX;
  const maxX = box.x + box.halfX;
  const minZ = box.z - box.halfZ;
  const maxZ = box.z + box.halfZ;
  const cx = Math.max(minX, Math.min(px, maxX));
  const cz = Math.max(minZ, Math.min(pz, maxZ));
  return Math.hypot(px - cx, pz - cz);
}

/**
 * V44-SCENE `verifyScenePlacement()` — deterministic spatial & constitutional check
 * required before live promotion of Ivo v44 inside `/the_arch/` and `IA-30 Ocean Citadel`.
 */
export function verifyScenePlacement(sceneSnapshot, opts = {}) {
  const violations = [];
  const snap = sceneSnapshot || {};
  const hostId = String(snap.hostId || opts.hostId || '').toUpperCase();

  // 1. Exclusive host lock (/the_arch/ + IA-30 ONLY)
  if (!IVO_EXCLUSIVE_HOST_IDS.includes(hostId)) {
    violations.push({
      code: 'IVO_HOST_OUTSIDE_EXCLUSIVE_SCOPE',
      detail: `Host "${hostId || 'UNKNOWN'}" is outside allowed Ivo hosts (${IVO_EXCLUSIVE_HOST_IDS.join(', ')}).`,
    });
  }

  // 2. Ivo position & ground contact check (no floating, no sinking, inside street corner bounds)
  const ivo = snap.ivoPose || {};
  const ix = Number(ivo.x);
  const iy = Number(ivo.y);
  const iz = Number(ivo.z);
  if (!Number.isFinite(ix) || !Number.isFinite(iy) || !Number.isFinite(iz)) {
    violations.push({ code: 'IVO_POSE_INVALID', detail: 'ivoPose requires finite numeric x, y, z.' });
  } else {
    const floorY = Number.isFinite(snap.floorY) ? snap.floorY : V44_SCENE_BOUNDS.floorY;
    if (Math.abs(iy - floorY) > V44_SCENE_BOUNDS.maxFootOffsetM) {
      violations.push({
        code: 'IVO_FOOT_GROUND_DRIFT',
        detail: `Ivo y=${iy}m deviates from floorY=${floorY}m by > ${V44_SCENE_BOUNDS.maxFootOffsetM}m.`,
      });
    }
    if (
      ix < V44_SCENE_BOUNDS.playAreaMinX || ix > V44_SCENE_BOUNDS.playAreaMaxX ||
      iz < V44_SCENE_BOUNDS.playAreaMinZ || iz > V44_SCENE_BOUNDS.playAreaMaxZ
    ) {
      violations.push({ code: 'IVO_OUT_OF_CORNER_BOUNDS', detail: `Ivo (${ix}, ${iz}) is outside playable corner bounds.` });
    }
  }

  // 3. Arch clearance check
  const arch = snap.arch || {};
  if (
    !Number.isFinite(arch.clearWidthM) || arch.clearWidthM < V44_SCENE_BOUNDS.archMinClearWidthM ||
    !Number.isFinite(arch.clearHeightM) || arch.clearHeightM < V44_SCENE_BOUNDS.archMinClearHeightM
  ) {
    violations.push({
      code: 'ARCH_CLEARANCE_BELOW_MIN',
      detail: `Arch clearance (${arch.clearWidthM}m x ${arch.clearHeightM}m) below ${V44_SCENE_BOUNDS.archMinClearWidthM}m x ${V44_SCENE_BOUNDS.archMinClearHeightM}m.`,
    });
  }

  // 4. Obstacle capsule separation check (Ivo must not spawn intersecting obstacle_street_cart)
  if (snap.obstacle && Number.isFinite(ix) && Number.isFinite(iz)) {
    const dist = pointVsBoxDistXZ(ix, iz, snap.obstacle);
    if (dist < V44_SCENE_BOUNDS.ivoCapsuleRadiusM) {
      violations.push({
        code: 'IVO_INTERSECTS_OBSTACLE',
        detail: `Ivo capsule (r=${V44_SCENE_BOUNDS.ivoCapsuleRadiusM}m) overlaps obstacle "${snap.obstacle.id}" (dist=${dist.toFixed(3)}m).`,
      });
    }
  }

  // 5. Dark houses constitutional invariant (house_north & house_west stay dark when locked)
  const houses = Array.isArray(snap.houses) ? snap.houses : [];
  for (const h of houses) {
    if (h.keepDarkLocked !== false && h.lit === true) {
      violations.push({
        code: 'HOUSE_DARK_INVARIANT_BREACHED',
        detail: `House "${h.id}" is lit while keepDarkLocked is active.`,
      });
    }
  }

  // 6. Score (Meta-Gate compatible 0..100)
  const score = Math.max(0, 100 - violations.length * 25);
  return {
    ok: violations.length === 0,
    score,
    hostId,
    violations,
    verifiedAtSchema: IVO_V44_PROMOTION_VERSION,
  };
}

export function validateOfflineVoiceAndSourcePack(timelineJson) {
  const errors = [];
  if (!timelineJson || typeof timelineJson !== 'object') {
    return { ok: false, errors: ['TIMELINE_OBJECT_MISSING'] };
  }
  if (!String(timelineJson.audioFile || '').endsWith('.wav')) {
    errors.push('OFFLINE_WAV_PATH_MISSING');
  }
  if (!String(timelineJson.blendSourceFile || '').endsWith('.blend')) {
    errors.push('BLEND_SOURCE_PATH_MISSING');
  }
  if (!Array.isArray(timelineJson.keyframes) || timelineJson.keyframes.length < 6) {
    errors.push('VISEME_KEYFRAMES_INSUFFICIENT');
  } else {
    let prevT = -1;
    for (const kf of timelineJson.keyframes) {
      if (!Number.isFinite(kf.tSec) || kf.tSec <= prevT) {
        errors.push(`VISEME_TIMESTAMP_NON_MONOTONIC:${kf.tSec}`);
        break;
      }
      prevT = kf.tSec;
    }
  }
  const pathCheck = assertZeroLocalFilesystemPaths(JSON.stringify(timelineJson));
  if (!pathCheck.clean) {
    errors.push(`HARDCODED_LOCAL_PATH_DETECTED:${pathCheck.leakCount}`);
  }
  return {
    ok: errors.length === 0,
    keyframeCount: Array.isArray(timelineJson.keyframes) ? timelineJson.keyframes.length : 0,
    durationSec: timelineJson.durationSec || 0,
    errors,
  };
}
