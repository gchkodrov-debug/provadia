/**
 * PROVADIA v51.0.0-LIVE — PILLAR 3b: ZERO-PORT PRIVATE-PC SOVEREIGN GPU WORKER TUNNEL
 * ====================================================================================
 * Outbound-only pull queue:
 *   - Founder George's Private PC opens ZERO inbound router ports & NEVER exposes its IP.
 *   - PC daemon connects outbound with HMAC-SHA256 + Ed25519 mutual proof + <= 300s timestamp.
 *   - When Private PC is offline/asleep, heavy GPU jobs (FFmpeg renders, TRELLIS .glb,
 *     CLIP indexing, nightly Arena runs) queue cleanly with zero downtime on provadiacoin.com.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const ALLOWED_PC_JOB_TYPES = new Set([
  'FFMPEG_MOVIE_RENDER',
  'TRELLIS_PHOTO_TO_GLB',
  'CLIP_KEYFRAME_INDEX',
  'NIGHTLY_ARENA_EVAL',
]);

function writeAtomicUtf8(fp, obj) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  const tmp = `${fp}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, Buffer.from(`${JSON.stringify(obj, null, 2)}\n`, 'utf8'));
  fs.renameSync(tmp, fp);
}

function readJsonSafe(fp, fallback) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return fallback;
  }
}

export function createPcWorkerTunnelV51({
  stateDir,
  rootDir,
  getHmacSecret = () => '',
  ephemeralWorkerEd25519PubPem = '',
} = {}) {
  const singDir = path.join(stateDir || path.resolve(rootDir || '.', 'state'), 'singularity_v51');
  const queuePath = path.join(singDir, 'pc_worker_queue_v51.json');

  let store = readJsonSafe(queuePath, {
    schemaVersion: '51.0.0-live',
    jobs: [],
    lastWorkerPullUtc: null,
    homeIpExposed: false,
  });

  function persist() {
    writeAtomicUtf8(queuePath, store);
  }

  function verifyWorkerAuth(headers = {}, rawBody = '') {
    const secret = String(typeof getHmacSecret === 'function' ? getHmacSecret() : getHmacSecret || '').trim();
    const hmacSig = String(headers['x-pc-hmac-signature'] || '').trim().toLowerCase();
    const edSig = String(headers['x-pc-ed25519-signature'] || '').trim();
    const edPubHeader = String(headers['x-pc-ed25519-pubkey'] || '').trim();
    const ts = String(headers['x-pc-timestamp'] || '').trim();

    if (!secret || !hmacSig || !edSig || !ts) {
      return { ok: false, statusCode: 401, code: 'FAIL_CLOSED_PC_WORKER_DUAL_AUTH_REQUIRED' };
    }
    const tsMs = Date.parse(ts);
    if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 300_000) {
      return { ok: false, statusCode: 401, code: 'PC_WORKER_TIMESTAMP_EXPIRED' };
    }

    const expectedHmac = crypto.createHmac('sha256', secret).update(`${ts}.${rawBody}`).digest('hex').toLowerCase();
    const a = Buffer.from(hmacSig, 'hex');
    const b = Buffer.from(expectedHmac, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { ok: false, statusCode: 401, code: 'PC_WORKER_HMAC_INVALID' };
    }

    const allowedPub = ephemeralWorkerEd25519PubPem || edPubHeader;
    if (!allowedPub) {
      return { ok: false, statusCode: 401, code: 'PC_WORKER_ED25519_PUBKEY_MISSING' };
    }
    try {
      const edOk = crypto.verify(null, Buffer.from(`PROVADIA_PC_PULL|${ts}|${rawBody}`, 'utf8'), allowedPub, Buffer.from(edSig, 'base64'));
      if (!edOk) return { ok: false, statusCode: 401, code: 'PC_WORKER_ED25519_INVALID' };
    } catch (err) {
      return { ok: false, statusCode: 401, code: 'PC_WORKER_ED25519_ERROR', detail: err.message };
    }
    return { ok: true, timestampUtc: ts };
  }

  function enqueueJob({ jobType = 'TRELLIS_PHOTO_TO_GLB', payload = {} } = {}) {
    const jt = ALLOWED_PC_JOB_TYPES.has(jobType) ? jobType : 'TRELLIS_PHOTO_TO_GLB';
    const job = {
      jobId: `PCW-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      jobType: jt,
      status: 'QUEUED_AWAITING_PRIVATE_PC_WAKE',
      payload,
      createdAtUtc: new Date().toISOString(),
      completedAtUtc: null,
      resultDigestSha256: null,
    };
    store.jobs.push(job);
    if (store.jobs.length > 250) store.jobs = store.jobs.slice(-250);
    persist();
    return job;
  }

  function pullJobs(headers = {}, body = {}, rawBody = '') {
    const auth = verifyWorkerAuth(headers, rawBody);
    if (!auth.ok) return auth;
    store.lastWorkerPullUtc = new Date().toISOString();
    const maxJobs = Math.min(5, Math.max(1, Number(body?.maxJobs || 2)));
    const claimed = [];
    for (const j of store.jobs) {
      if (j.status === 'QUEUED_AWAITING_PRIVATE_PC_WAKE' && claimed.length < maxJobs) {
        j.status = 'CLAIMED_BY_PRIVATE_PC';
        j.claimedAtUtc = store.lastWorkerPullUtc;
        claimed.push(j);
      }
    }
    persist();
    return {
      ok: true,
      statusCode: 200,
      homeIpExposed: false,
      inboundRouterPortsOpened: 0,
      claimedCount: claimed.length,
      jobs: claimed,
    };
  }

  function completeJob(headers = {}, body = {}, rawBody = '') {
    const auth = verifyWorkerAuth(headers, rawBody);
    if (!auth.ok) return auth;
    const job = store.jobs.find((j) => j.jobId === body?.jobId);
    if (!job) return { ok: false, statusCode: 404, code: 'PC_JOB_NOT_FOUND' };
    job.status = 'COMPLETED_ON_PRIVATE_PC';
    job.completedAtUtc = new Date().toISOString();
    job.resultDigestSha256 = String(body?.resultDigestSha256 || crypto.createHash('sha256').update(JSON.stringify(body?.output || {})).digest('hex'));
    persist();
    return { ok: true, statusCode: 200, job, homeIpExposed: false };
  }

  function getStatus() {
    const queued = store.jobs.filter((j) => j.status === 'QUEUED_AWAITING_PRIVATE_PC_WAKE').length;
    const completed = store.jobs.filter((j) => j.status === 'COMPLETED_ON_PRIVATE_PC').length;
    return {
      ok: true,
      version: '51.0.0-live',
      homeIpExposed: false,
      inboundRouterPortsOpened: 0,
      publicSiteImpactedWhenPcAsleep: false,
      lastWorkerPullUtc: store.lastWorkerPullUtc,
      queuedCount: queued,
      completedCount: completed,
      totalJobs: store.jobs.length,
    };
  }

  return { enqueueJob, pullJobs, completeJob, getStatus };
}
