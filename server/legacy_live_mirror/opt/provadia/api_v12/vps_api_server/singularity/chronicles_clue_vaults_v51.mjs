/**
 * PROVADIA v51.0.0-LIVE — PILLAR 6: CRYPTOGRAPHIC MOVIE-TO-WORLD LIVE CLUE VAULTS
 * ===============================================================================
 * - Salted PBKDF2-SHA256 (210,000 iterations) + AES-256-GCM Encrypted Reward Payloads
 * - ZERO plaintext answers stored in client JS or public /config JSON!
 * - Successful unlock opens the Alien Vault Door & mints an ED25519-signed Soulbound
 *   Pioneer Seal (PDP-v1 + Chain 777111 ProvadiaProvenanceAndNotary ready).
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const PBKDF2_ITERATIONS_V51 = 210_000;

// Authoritative Clue Definitions stay strictly in private server config (never mirrored to client overlay).
// Public config receives ONLY saltHex, ivHex, authTagHex, ciphertextHex & public hint metadata.
const PRIVATE_CLUE_VAULTS_SEED = Object.freeze([
  {
    vaultId: 'CLUE-EP001-THRESHOLD-RING',
    episodeRef: 'EP001 · The Ring (15:00 HD)',
    worldCode: 'EP01',
    coordinates: { x: 14.2, y: 1.8, z: -8.6 },
    publicHint: 'Listen at Door 08 and read Ivo Tag 419 beside the wet flagstones (Format: UPPERCASE PHRASE).',
    passphrase: 'WATCHER-419-THRESHOLD-RING',
    rewardTitle: 'Soulbound Pioneer Seal: Keeper of the Threshold Ring (EP001)',
    perkBadge: 'EP001_RING_PIONEER_SEAL',
  },
  {
    vaultId: 'CLUE-MOVIE02-HARMONIC-LOCK',
    episodeRef: 'Movie #2 (EP002+EP003 · 29:30 Feature)',
    worldCode: 'W07',
    coordinates: { x: 0.0, y: 4.5, z: -12.0 },
    publicHint: 'Combine the 3 Observatory & WA03 Living Ring resonance frequencies (e.g. XXX-YYY-ZZZ).',
    passphrase: 'HARMONIC-432-528-336',
    rewardTitle: 'Soulbound Pioneer Seal: Observatory Harmonic Navigator (Movie #2)',
    perkBadge: 'MOVIE02_HARMONIC_SEAL',
  },
  {
    vaultId: 'CLUE-W15-STELE-QUORUM',
    episodeRef: 'EP001–EP100 · W15 Chronicle Stele',
    worldCode: 'W15',
    coordinates: { x: -11.8, y: 2.4, z: 24.4 },
    publicHint: 'Count all permanently awake AI Citizens anchored around the W15 Chronicle Stele.',
    passphrase: 'STELE-238-SOLNIK-QUORUM',
    rewardTitle: 'Soulbound Pioneer Seal: Witness of the W15 Stele',
    perkBadge: 'W15_STELE_PIONEER_SEAL',
  },
  {
    vaultId: 'CLUE-EP004-TO-100-HORIZON',
    episodeRef: 'EP004–EP100 Chronicles Bible Horizon Vault',
    worldCode: 'W06',
    coordinates: { x: 6.4, y: 2.0, z: 9.2 },
    publicHint: 'Atlantis Origin Vault Horizon Key announced during Sovereign Cinema Watch-Parties.',
    passphrase: 'CHRONICLES-100-ATLANTIS-DAWN',
    rewardTitle: 'Soulbound Pioneer Seal: Horizon 100 Explorer',
    perkBadge: 'CHRONICLES_100_HORIZON_SEAL',
  },
]);

function encryptClueVault(def) {
  // Deterministic salt per vault so builds & restarts produce identical hash-only public config
  const salt = crypto.createHash('sha256').update(`PROVADIA_CLUE_SALT_V51|${def.vaultId}`).digest().subarray(0, 16);
  const key = crypto.pbkdf2Sync(String(def.passphrase).trim().toUpperCase(), salt, PBKDF2_ITERATIONS_V51, 32, 'sha256');
  const iv = crypto.createHash('sha256').update(`PROVADIA_CLUE_IV_V51|${def.vaultId}`).digest().subarray(0, 12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const plaintext = JSON.stringify({
    vaultId: def.vaultId,
    rewardTitle: def.rewardTitle,
    perkBadge: def.perkBadge,
    nonTransferableSoulbound: true,
    notaryContract: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318',
    unlockedBy: 'PBKDF2_210K_AES256GCM',
  });
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  // Store ONLY PBKDF2 salt/iterations + AES-GCM ciphertext/iv/tag in public descriptors
  return {
    vaultId: def.vaultId,
    episodeRef: def.episodeRef,
    worldCode: def.worldCode,
    coordinates: def.coordinates,
    publicHint: def.publicHint,
    kdf: 'PBKDF2-SHA256',
    iterations: PBKDF2_ITERATIONS_V51,
    saltHex: salt.toString('hex'),
    cipher: 'AES-256-GCM',
    ivHex: iv.toString('hex'),
    authTagHex: tag.toString('hex'),
    ciphertextHex: encrypted.toString('hex'),
  };
}

export function createChroniclesClueVaultsV51({ stateDir, rootDir } = {}) {
  const singDir = path.join(stateDir || path.resolve(rootDir || '.', 'state'), 'singularity_v51');
  const sealsPath = path.join(singDir, 'pioneer_seals_v51.json');
  const keyPath = path.join(singDir, 'clue_seals_ed25519.json');
  fs.mkdirSync(singDir, { recursive: true });

  let kp = null;
  if (fs.existsSync(keyPath)) {
    try { kp = JSON.parse(fs.readFileSync(keyPath, 'utf8').replace(/^\uFEFF/, '')); } catch {}
  }
  if (!kp?.privateKeyPem) {
    const g = crypto.generateKeyPairSync('ed25519');
    kp = {
      publicKeyPem: g.publicKey.export({ type: 'spki', format: 'pem' }),
      privateKeyPem: g.privateKey.export({ type: 'pkcs8', format: 'pem' }),
    };
    fs.writeFileSync(keyPath, Buffer.from(`${JSON.stringify(kp, null, 2)}\n`, 'utf8'));
  }

  const publicVaults = PRIVATE_CLUE_VAULTS_SEED.map(encryptClueVault);

  // Also refresh hash-only public config under staging_overlay/config/ if writable locally
  const overlayVaultPath = path.resolve(rootDir || '.', 'staging_overlay', 'config', 'chronicles_encrypted_vaults_v51.json');
  try {
    if (fs.existsSync(path.dirname(overlayVaultPath))) {
      fs.writeFileSync(overlayVaultPath, Buffer.from(`${JSON.stringify({ schemaVersion: '51.0.0-live', iterations: PBKDF2_ITERATIONS_V51, vaults: publicVaults }, null, 2)}\n`, 'utf8'));
    }
  } catch {}

  let sealsLog = [];
  if (fs.existsSync(sealsPath)) {
    try { sealsLog = JSON.parse(fs.readFileSync(sealsPath, 'utf8').replace(/^\uFEFF/, ''))?.seals || []; } catch {}
  }

  function verifyAndUnlock({ vaultId, candidateClue = '', citizenId = 'CITIZEN' } = {}) {
    const v = publicVaults.find((x) => x.vaultId === vaultId);
    if (!v) return { ok: false, statusCode: 404, code: 'CLUE_VAULT_NOT_FOUND' };
    const cleanClue = String(candidateClue || '').trim().toUpperCase();
    if (!cleanClue) return { ok: false, statusCode: 400, code: 'EMPTY_CLUE_CANDIDATE' };

    try {
      const salt = Buffer.from(v.saltHex, 'hex');
      const key = crypto.pbkdf2Sync(cleanClue, salt, v.iterations, 32, 'sha256');
      const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(v.ivHex, 'hex'));
      decipher.setAuthTag(Buffer.from(v.authTagHex, 'hex'));
      const decodedStr = Buffer.concat([
        decipher.update(Buffer.from(v.ciphertextHex, 'hex')),
        decipher.final(),
      ]).toString('utf8');
      const reward = JSON.parse(decodedStr);

      const issuedAtUtc = new Date().toISOString();
      const sealCanonical = `PDP-v1|SOULBOUND_PIONEER_SEAL|${v.vaultId}|${reward.perkBadge}|${citizenId}|${issuedAtUtc}`;
      const ed25519SignatureBase64 = crypto.sign(null, Buffer.from(sealCanonical, 'utf8'), kp.privateKeyPem).toString('base64');
      const seal = {
        sealId: `SEAL51-${Date.now().toString(36).toUpperCase()}`,
        vaultId: v.vaultId,
        citizenId: String(citizenId).slice(0, 64),
        rewardTitle: reward.rewardTitle,
        perkBadge: reward.perkBadge,
        soulbound: true,
        transferable: false,
        notaryContract: reward.notaryContract,
        pdpCanonical: sealCanonical,
        ed25519PublicKeyPem: kp.publicKeyPem,
        ed25519SignatureBase64,
        issuedAtUtc,
      };
      sealsLog.push(seal);
      if (sealsLog.length > 300) sealsLog = sealsLog.slice(-300);
      const tmp = `${sealsPath}.tmp.${process.pid}`;
      fs.writeFileSync(tmp, Buffer.from(`${JSON.stringify({ seals: sealsLog }, null, 2)}\n`, 'utf8'));
      fs.renameSync(tmp, sealsPath);

      return { ok: true, statusCode: 200, unlocked: true, alienVaultDoorAnimated: true, reward, seal };
    } catch {
      return {
        ok: false,
        statusCode: 403,
        unlocked: false,
        code: 'ERR_CLUE_VAULT_LOCKED_INVALID_PASSPHRASE',
        message: 'Clue passphrase did not derive a valid AES-256-GCM decryption key.',
      };
    }
  }

  return {
    listPublicVaults: () => ({ ok: true, version: '51.0.0-live', kdf: 'PBKDF2-SHA256', iterations: PBKDF2_ITERATIONS_V51, vaults: publicVaults, totalSealsMinted: sealsLog.length }),
    verifyAndUnlock,
  };
}
