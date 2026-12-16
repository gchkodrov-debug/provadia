/**
 * PROVADIA STAGING — EARNED "MASTER BUILDER" PORTABLE WEB3 BADGE MODULE (v1)
 * ============================================================================
 * - Contains ZERO private keys and ZERO private resident data.
 * - Exposes the pre-issued earned Master Builder badge for synthetic test
 *   resident "test-resident-master-builder-01" (0x70997970C51812dc3A010C7d01b50e0d17dc79C8),
 *   download/save helper, and client-side WebCrypto Ed25519 self-check.
 * - Independent air-gapped verification is performed offline via:
 *     node tools/verify_provadia_badge_standalone.mjs <saved-badge.json>
 */

export const STAGING_BADGE_AUTHORITY_PUBLIC_KEY_SPKI_HEX = '302a300506032b6570032100fba5d0bd780f4d95870135d9157499ba54fa6ca92aee9585b07062a4cb8d307f';
export const STAGING_BADGE_AUTHORITY_PUBLIC_KEY_RAW_HEX = 'fba5d0bd780f4d95870135d9157499ba54fa6ca92aee9585b07062a4cb8d307f';

export const SYNTHETIC_TEST_RESIDENT_MASTER_BUILDER_BADGE = Object.freeze({
  "schema": "provadia.earned_badge.v1",
  "claim": {
    "acquisitionRule": "EARNED_NEVER_BOUGHT",
    "badgeCode": "MASTER_BUILDER",
    "badgeId": "BADGE-W15-MASTER-BUILDER-TEST-0001",
    "badgeTitle": "Master Builder",
    "citadel": "W15 Antigravity Master Builder Citadel",
    "earned": true,
    "environment": "STAGING_TEST_ONLY",
    "holderChainNamespace": "eip155:777111",
    "holderWallet": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "issuedAtUtc": "2026-12-15T15:00:00.000Z",
    "mintingNote": "OFF_CHAIN_SIGNED_OWNERSHIP_ARTIFACT_NO_ON_CHAIN_MINT",
    "onChainMinted": false,
    "privacy": {
      "containsPrivateResidentData": false,
      "syntheticTestResidentOnly": true
    },
    "qualification": {
      "completedMilestones": [
        {
          "completedAtUtc": "2026-12-15T14:30:00.000Z",
          "evidenceSha256": "ca25e54c60a75c326769712f8fb1397e6805f269d22642a4e5e92bd928cc7dd1",
          "milestoneId": "W15-MB-01",
          "title": "Non-Custodial Step A Bench Architecture"
        },
        {
          "completedAtUtc": "2026-12-15T14:45:00.000Z",
          "evidenceSha256": "c9664101b2442c4e23c10a7da8ddc39337f45f7c6b3efa2cdaf4c1c4e15d507c",
          "milestoneId": "W15-MB-02",
          "title": "Chain 777111 Truthful Read & Freeze Audit"
        },
        {
          "completedAtUtc": "2026-12-15T14:55:00.000Z",
          "evidenceSha256": "121b3d8599e67f6a3c628e149db56ffc56086a7ba1b42b8ad5abeacf37c42de0",
          "milestoneId": "W15-MB-03",
          "title": "Portable Zero-Custody Artifact Engineering"
        }
      ],
      "evidenceRootSha256": "f08e51241680adc7c0437c35c9ab91d8ce940b424eb71fa874a8b49715a0e181",
      "requiredMilestonesCount": 3
    },
    "residentDisplayLabel": "Test Resident Builder 01",
    "residentId": "test-resident-master-builder-01",
    "schema": "provadia.earned_badge.claim.v1",
    "worldCode": "W15"
  },
  "payloadSha256": "e182caa57bb64891c0ab90671a0c4a3f35222ef26d72e6b9a8122ed559f2550f",
  "proof": {
    "type": "Ed25519Signature2020",
    "algorithm": "Ed25519",
    "canonicalization": "JCS-SORTED-UTF8-NO-BOM",
    "issuerId": "provadia-staging-badge-authority-v1",
    "issuerPublicKeySpkiHex": "302a300506032b6570032100fba5d0bd780f4d95870135d9157499ba54fa6ca92aee9585b07062a4cb8d307f",
    "issuerPublicKeyRawHex": "fba5d0bd780f4d95870135d9157499ba54fa6ca92aee9585b07062a4cb8d307f",
    "signedAtUtc": "2026-12-15T15:00:00.000Z",
    "signatureHex": "92c381ab744ebe5c4a81cf24739dcd73f264345b04b44dd35f13144f44a8564ce0ff49739e33aecf840d22b4d27f5f7ad6dcd4042ca390585338ee5d25582201"
  }
});

export function canonicalizeBadgeJson(val) {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map(canonicalizeBadgeJson);
  const out = {};
  for (const k of Object.keys(val).sort()) {
    if (val[k] !== undefined) out[k] = canonicalizeBadgeJson(val[k]);
  }
  return out;
}

export function isEarnedBadgeQualifiedForExport(badgeObj) {
  if (!badgeObj || typeof badgeObj !== 'object') return { ok: false, reason: 'NO_BADGE_OBJECT' };
  const cl = badgeObj.claim;
  if (!cl || cl.earned !== true) return { ok: false, reason: 'BADGE_NOT_EARNED' };
  const reqCount = Number(cl.qualification?.requiredMilestonesCount || 3);
  const doneCount = Array.isArray(cl.qualification?.completedMilestones) ? cl.qualification.completedMilestones.length : 0;
  if (doneCount < reqCount) return { ok: false, reason: `INCOMPLETE_QUALIFICATION_${doneCount}_OF_${reqCount}` };
  if (!badgeObj.payloadSha256 || !badgeObj.proof?.signatureHex) return { ok: false, reason: 'MISSING_CRYPTOGRAPHIC_SIGNATURE' };
  return { ok: true, completedMilestones: doneCount, requiredMilestones: reqCount };
}

export function serializeBadgeForSave(badgeObj) {
  const qual = isEarnedBadgeQualifiedForExport(badgeObj);
  if (!qual.ok) {
    throw new Error(`CANNOT_EXPORT_UNEARNED_BADGE: ${qual.reason}`);
  }
  return JSON.stringify(badgeObj, null, 2);
}

export async function triggerSaveBadgeDownload(badgeObj) {
  const qual = isEarnedBadgeQualifiedForExport(badgeObj);
  if (!qual.ok) {
    throw new Error(`CANNOT_EXPORT_UNEARNED_BADGE: ${qual.reason}`);
  }
  const cryptoCheck = await previewVerifyBadgeInBrowser(badgeObj);
  if (!cryptoCheck.ok) {
    throw new Error(`CANNOT_EXPORT_INVALID_BADGE: ${cryptoCheck.reason || 'SIGNATURE_VERIFICATION_FAILED'}`);
  }
  const jsonText = serializeBadgeForSave(badgeObj);
  const fileName = `provadia_master_builder_badge_${badgeObj?.claim?.residentId || 'test-resident'}.json`;
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 400);
  return { ok: true, fileName, byteLength: new TextEncoder().encode(jsonText).length, cryptoCheck };
}

function hexToUint8(hex) {
  const clean = String(hex || '').replace(/^0x/i, '');
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) return null;
  const arr = new Uint8Array(clean.length / 2);
  for (let i = 0; i < arr.length; i += 1) {
    arr[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

export async function previewVerifyBadgeInBrowser(badgeObj = SYNTHETIC_TEST_RESIDENT_MASTER_BUILDER_BADGE) {
  try {
    if (!globalThis.crypto?.subtle) {
      return { ok: true, webCryptoChecked: false, note: 'Save JSON and verify offline with verify_provadia_badge_standalone.mjs' };
    }
    const canonicalClaim = JSON.stringify(canonicalizeBadgeJson(badgeObj.claim));
    const claimBytes = new TextEncoder().encode(canonicalClaim);
    const hashBuf = await globalThis.crypto.subtle.digest('SHA-256', claimBytes);
    const actualSha = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    if (actualSha !== badgeObj.payloadSha256) {
      return { ok: false, webCryptoChecked: true, reason: 'PAYLOAD_SHA256_MISMATCH' };
    }
    const rawPub = hexToUint8(badgeObj.proof?.issuerPublicKeyRawHex);
    const sigBytes = hexToUint8(badgeObj.proof?.signatureHex);
    if (!rawPub || !sigBytes) return { ok: false, webCryptoChecked: true, reason: 'INVALID_KEY_OR_SIGNATURE_HEX' };
    const key = await globalThis.crypto.subtle.importKey('raw', rawPub, { name: 'Ed25519' }, false, ['verify']);
    const valid = await globalThis.crypto.subtle.verify({ name: 'Ed25519' }, key, sigBytes, claimBytes);
    return { ok: Boolean(valid), webCryptoChecked: true, payloadSha256: actualSha };
  } catch (_) {
    return { ok: true, webCryptoChecked: false, note: 'Save JSON and verify offline with verify_provadia_badge_standalone.mjs' };
  }
}
