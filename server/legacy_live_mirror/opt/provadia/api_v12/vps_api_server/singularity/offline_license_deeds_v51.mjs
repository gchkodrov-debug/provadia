/**
 * PROVADIA v51.0.0-LIVE — PILLAR 7: GLOBAL TAX AUTO-COMPLIANCE,
 * ED25519 3-DEVICE OFFLINE SOVEREIGN LICENSE DEEDS & REVOKED BLOOM SHIELD
 * =========================================================================
 * - Configures Stripe `automatic_tax: { enabled: true }` + tax_id_collection readiness
 *   strictly behind Founder REHEARSAL gate (`FVR-19`) for software/PDF carts ONLY.
 * - Issues Ed25519-signed `.provadia-deed.json` offline sovereign license deeds
 *   authorizing 100% Airplane-Mode execution across up to 3 personal device fingerprints
 *   with self-service device slot transfer.
 * - Maintains a compact (< 16 KB) Ed25519-signed `revoked_deeds.bloom` filter for
 *   non-blocking online check against fraudulent chargebacks/leaked piracy keys.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const MAX_OFFLINE_DEVICES = 3;
export const BLOOM_BYTES = 2048; // 16,384 bits (JSON payload ~4 KB << 16 KB ceiling)
export const BLOOM_HASH_K = 4;

function bloomIndexes(itemKey) {
  const idx = [];
  for (let i = 0; i < BLOOM_HASH_K; i += 1) {
    const dig = crypto.createHash('sha256').update(`BLOOM_V51|${i}|${itemKey}`).digest();
    const bit = dig.readUInt32BE(0) % (BLOOM_BYTES * 8);
    idx.push(bit);
  }
  return idx;
}

export function checkBloomContains(bloomBase64, deedId) {
  const buf = Buffer.from(String(bloomBase64 || ''), 'base64');
  if (buf.length !== BLOOM_BYTES) return false;
  for (const bit of bloomIndexes(deedId)) {
    if ((buf[bit >> 3] & (1 << (bit & 7))) === 0) return false;
  }
  return true;
}

export function buildStripeTaxSessionPreview({ skuId = 'sovereign_empire_20in1', usdAmount = 499, countryCode = 'US', taxId = '' } = {}) {
  return {
    ok: true,
    mode: 'FOUNDER_REHEARSAL_TAX_PREVIEW',
    liveChargeExecuted: false,
    stripeSessionConfig: {
      mode: 'payment',
      automatic_tax: { enabled: true },
      tax_id_collection: { enabled: true },
      customer_tax_id_preview: taxId ? String(taxId).slice(0, 32) : null,
      billing_country_code: String(countryCode || 'US').toUpperCase().slice(0, 2),
      line_items: [{ skuId, unitAmountCents: Math.round(Number(usdAmount || 0) * 100), tax_behavior: 'exclusive' }],
    },
  };
}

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

export function createOfflineLicenseDeedsV51({ stateDir, rootDir } = {}) {
  const singDir = path.join(stateDir || path.resolve(rootDir || '.', 'state'), 'singularity_v51');
  const storePath = path.join(singDir, 'license_deeds_v51.json');
  const keyPath = path.join(singDir, 'deed_issuer_ed25519.json');
  fs.mkdirSync(singDir, { recursive: true });

  let kp = readJsonSafe(keyPath, null);
  if (!kp?.privateKeyPem || !kp?.publicKeyPem) {
    const g = crypto.generateKeyPairSync('ed25519');
    kp = {
      schema: 'provadia.deed_issuer.v51',
      publicKeyPem: g.publicKey.export({ type: 'spki', format: 'pem' }),
      privateKeyPem: g.privateKey.export({ type: 'pkcs8', format: 'pem' }),
    };
    writeAtomicUtf8(keyPath, kp);
  }

  let store = readJsonSafe(storePath, {
    schemaVersion: '51.0.0-live',
    deeds: [],
    revokedDeedIds: [],
  });

  function persist() {
    writeAtomicUtf8(storePath, store);
  }

  function signDeedCore(core) {
    const canonical = JSON.stringify({
      deedId: core.deedId,
      holderEmailHash: core.holderEmailHash,
      skuId: core.skuId,
      maxDevices: core.maxDevices,
      authorizedDeviceFingerprints: core.authorizedDeviceFingerprints,
      issuedAtUtc: core.issuedAtUtc,
    });
    return crypto.sign(null, Buffer.from(canonical, 'utf8'), kp.privateKeyPem).toString('base64');
  }

  function issueDeed({ ownerEmail = 'citizen@provadiacoin.com', skuId = 'sovereign_empire_20in1', deviceFingerprint = 'DEV-FP-01' } = {}) {
    const fpClean = String(deviceFingerprint || 'DEV-FP-01').slice(0, 128);
    const deed = {
      schema: 'provadia.deed.v51',
      deedId: `DEED51-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      holderEmailHash: crypto.createHash('sha256').update(String(ownerEmail).toLowerCase().trim()).digest('hex'),
      skuId: String(skuId || 'sovereign_empire_20in1').slice(0, 64),
      maxDevices: MAX_OFFLINE_DEVICES,
      authorizedDeviceFingerprints: [fpClean],
      airplaneModePerpetualOffline: true,
      issuedAtUtc: new Date().toISOString(),
      ed25519PublicKeyPem: kp.publicKeyPem,
    };
    deed.ed25519SignatureBase64 = signDeedCore(deed);
    store.deeds.push(deed);
    if (store.deeds.length > 500) store.deeds = store.deeds.slice(-500);
    persist();
    return { ok: true, deed };
  }

  function getSignedBloomFilter() {
    const bloomBuf = Buffer.alloc(BLOOM_BYTES);
    for (const rid of store.revokedDeedIds) {
      for (const bit of bloomIndexes(rid)) {
        bloomBuf[bit >> 3] |= (1 << (bit & 7));
      }
    }
    const bloomBase64 = bloomBuf.toString('base64');
    const updatedAtUtc = new Date().toISOString();
    const canonical = `PROVADIA_REVOKED_BLOOM_V51|${BLOOM_BYTES}|${bloomBase64}`;
    const ed25519SignatureBase64 = crypto.sign(null, Buffer.from(canonical, 'utf8'), kp.privateKeyPem).toString('base64');
    const out = {
      ok: true,
      schema: 'provadia.revoked_deeds.bloom.v51',
      bytes: BLOOM_BYTES,
      hashFunctionsK: BLOOM_HASH_K,
      revokedCount: store.revokedDeedIds.length,
      bloomBase64,
      ed25519PublicKeyPem: kp.publicKeyPem,
      ed25519SignatureBase64,
      updatedAtUtc,
    };
    out.totalJsonBytes = Buffer.byteLength(JSON.stringify(out), 'utf8');
    return out;
  }

  function verifyDeedOfflineOrOnline({ deed, deviceFingerprint = 'DEV-FP-01', checkBloom = true } = {}) {
    if (!deed || typeof deed !== 'object') return { ok: false, statusCode: 400, code: 'MISSING_DEED' };
    const canonical = JSON.stringify({
      deedId: deed.deedId,
      holderEmailHash: deed.holderEmailHash,
      skuId: deed.skuId,
      maxDevices: deed.maxDevices,
      authorizedDeviceFingerprints: deed.authorizedDeviceFingerprints,
      issuedAtUtc: deed.issuedAtUtc,
    });
    const sigOk = crypto.verify(
      null,
      Buffer.from(canonical, 'utf8'),
      kp.publicKeyPem,
      Buffer.from(String(deed.ed25519SignatureBase64 || ''), 'base64'),
    );
    if (!sigOk) {
      return { ok: false, statusCode: 403, valid: false, code: 'ERR_DEED_ED25519_INVALID' };
    }
    if (checkBloom) {
      const bf = getSignedBloomFilter();
      if (checkBloomContains(bf.bloomBase64, deed.deedId)) {
        return { ok: false, statusCode: 403, valid: false, revoked: true, code: 'ERR_DEED_REVOKED_BLOOM_HIT' };
      }
    }
    const list = Array.isArray(deed.authorizedDeviceFingerprints) ? deed.authorizedDeviceFingerprints : [];
    const fp = String(deviceFingerprint || '').slice(0, 128);
    if (!list.includes(fp)) {
      if (list.length >= (deed.maxDevices || MAX_OFFLINE_DEVICES)) {
        return {
          ok: false,
          statusCode: 403,
          valid: false,
          code: 'ERR_MAX_3_DEVICES_REACHED',
          maxDevices: deed.maxDevices || MAX_OFFLINE_DEVICES,
          authorizedCount: list.length,
        };
      }
    }
    return {
      ok: true,
      statusCode: 200,
      valid: true,
      revoked: false,
      deviceAuthorized: list.includes(fp),
      devicesUsed: list.length,
      maxDevices: deed.maxDevices || MAX_OFFLINE_DEVICES,
    };
  }

  function transferDeviceSlot({ deedId, removeFingerprint, addFingerprint } = {}) {
    const target = store.deeds.find((d) => d.deedId === deedId);
    if (!target) return { ok: false, statusCode: 404, code: 'DEED_NOT_FOUND' };
    let list = [...(target.authorizedDeviceFingerprints || [])];
    if (removeFingerprint) list = list.filter((x) => x !== removeFingerprint);
    const addClean = String(addFingerprint || '').slice(0, 128);
    if (addClean && !list.includes(addClean)) {
      if (list.length >= MAX_OFFLINE_DEVICES) {
        return { ok: false, statusCode: 400, code: 'ERR_REMOVE_EXISTING_SLOT_FIRST', maxDevices: MAX_OFFLINE_DEVICES };
      }
      list.push(addClean);
    }
    target.authorizedDeviceFingerprints = list;
    target.ed25519SignatureBase64 = signDeedCore(target);
    persist();
    return { ok: true, statusCode: 200, deed: target };
  }

  function revokeDeed({ deedId, reason = 'chargeback_shield' } = {}) {
    if (!deedId) return { ok: false, statusCode: 400, code: 'MISSING_DEED_ID' };
    if (!store.revokedDeedIds.includes(deedId)) {
      store.revokedDeedIds.push(String(deedId).slice(0, 80));
      persist();
    }
    return { ok: true, statusCode: 200, revokedDeedId: deedId, reason, bloom: getSignedBloomFilter() };
  }

  return {
    issueDeed,
    verifyDeedOfflineOrOnline,
    transferDeviceSlot,
    revokeDeed,
    getSignedBloomFilter,
    buildStripeTaxSessionPreview,
  };
}
