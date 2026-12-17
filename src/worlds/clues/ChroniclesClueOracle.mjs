/**
 * PROVADIA v51.0.0-LIVE — PILLAR 6: CRYPTOGRAPHIC MOVIE-TO-WORLD LIVE CLUE VAULTS
 * ================================================================================
 * - Salted PBKDF2-SHA256 (210,000 iterations) + AES-256-GCM WebCrypto decryption
 * - ZERO plaintext answers in this file or in /config/chronicles_encrypted_vaults_v51.json
 * - Verified unlock animates the Alien Vault Door & mints an ED25519 Soulbound Pioneer Seal
 */

let cachedVaults = null;

function hexToBytes(hex) {
  const clean = String(hex || '').replace(/[^0-9a-f]/gi, '');
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function resolveApiBase() {
  if (typeof window !== 'undefined') {
    if (window.PROVADIA_API_BASE) return String(window.PROVADIA_API_BASE).replace(/\/+$/, '');
    const h = window.location.hostname;
    if (h === '127.0.0.1' || h === 'localhost') return '';
  }
  return 'https://api.provadiacoin.com';
}

export async function loadEncryptedVaultsV51() {
  if (cachedVaults) return cachedVaults;
  try {
    const r = await fetch('/config/chronicles_encrypted_vaults_v51.json', { cache: 'no-cache' });
    if (r.ok) {
      cachedVaults = await r.json();
      return cachedVaults;
    }
  } catch {}
  return { iterations: 210000, vaults: [] };
}

export async function verifyClueOfflineWebCrypto(vaultDesc, candidateClue) {
  try {
    const clean = String(candidateClue || '').trim().toUpperCase();
    const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(clean), 'PBKDF2', false, ['deriveKey']);
    const aesKey = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: hexToBytes(vaultDesc.saltHex),
        iterations: Number(vaultDesc.iterations || 210000),
        hash: 'SHA-256',
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    );
    const cipherBytes = hexToBytes(vaultDesc.ciphertextHex);
    const tagBytes = hexToBytes(vaultDesc.authTagHex);
    const combined = new Uint8Array(cipherBytes.length + tagBytes.length);
    combined.set(cipherBytes, 0);
    combined.set(tagBytes, cipherBytes.length);

    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: hexToBytes(vaultDesc.ivHex), tagLength: 128 },
      aesKey,
      combined,
    );
    const reward = JSON.parse(new TextDecoder().decode(plainBuf));
    return { ok: true, unlocked: true, reward };
  } catch {
    return { ok: false, unlocked: false, code: 'ERR_CLUE_VAULT_LOCKED_INVALID_PASSPHRASE' };
  }
}

export async function openChroniclesClueOracleModal() {
  if (typeof document === 'undefined') return null;
  const reg = await loadEncryptedVaultsV51();
  let modal = document.getElementById('provadia-clue-oracle-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'provadia-clue-oracle-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99966;display:flex;align-items:center;justify-content:center;background:rgba(2,6,14,0.88);backdrop-filter:blur(10px);padding:16px;';
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
  const vaults = reg.vaults || [];
  modal.innerHTML = `
    <div style="max-width:600px;width:100%;padding:18px;border-radius:16px;background:linear-gradient(155deg,#070b14,#16112b);border:1.5px solid #f5c85b;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:10px;font-weight:900;letter-spacing:0.14em;color:#f5c85b;">PILLAR 6 · &lt;ChroniclesClueOracle /&gt; · PBKDF2-SHA256 (210K) + AES-256-GCM</div>
          <div style="font-size:15px;font-weight:900;color:#fff;">Movie-to-World Live Clue Vaults (Episodes 1–100)</div>
        </div>
        <button type="button" id="clue-modal-close" style="padding:4px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:#091426;color:#fff;cursor:pointer;font-weight:800;">✕</button>
      </div>
      <div id="clue-vault-door-anim" style="padding:10px;border-radius:10px;background:#040812;border:1px solid rgba(0,229,255,0.35);font-size:11px;color:#aef7ff;">Alien Vault Door: SEALED (Zero plaintext answers stored in client bundle).</div>
      <select id="clue-vault-select" style="padding:7px 9px;border-radius:8px;border:1px solid #00e5ff;background:#081224;color:#fff;font-size:12px;">
        ${vaults.map((v) => `<option value="${v.vaultId}">${v.vaultId} (${v.worldCode} · ${v.episodeRef})</option>`).join('')}
      </select>
      <div id="clue-hint-box" style="font-size:11.5px;color:#ffd27e;padding:8px;border-radius:8px;background:rgba(245,200,91,0.08);border:1px solid rgba(245,200,91,0.3);"></div>
      <form id="clue-unlock-form" style="display:flex;gap:6px;">
        <input id="clue-passphrase-input" type="text" placeholder="Enter Movie/World Cipher Clue..." style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid #f5c85b;background:#040812;color:#fff;font-size:12px;" />
        <button type="submit" style="padding:8px 14px;border-radius:8px;border:1px solid #5ceab8;background:rgba(92,234,184,0.18);color:#b8ffe5;font-weight:900;font-size:11px;cursor:pointer;">Unlock Vault &amp; Mint Seal</button>
      </form>
      <pre id="clue-result-out" style="margin:0;padding:8px;border-radius:8px;background:#030712;border:1px solid rgba(92,234,184,0.28);color:#b8ffe5;font-size:10.5px;white-space:pre-wrap;">Enter cipher clue from Provadia Chronicles to decrypt reward &amp; Soulbound Pioneer Seal...</pre>
    </div>
  `;

  modal.querySelector('#clue-modal-close').onclick = () => { modal.style.display = 'none'; };
  const sel = modal.querySelector('#clue-vault-select');
  const hintBox = modal.querySelector('#clue-hint-box');
  const syncHint = () => {
    const v = vaults.find((x) => x.vaultId === sel.value) || vaults[0];
    if (v) hintBox.textContent = `Coordinates (${v.coordinates.x}, ${v.coordinates.y}, ${v.coordinates.z}) — Hint: ${v.publicHint}`;
  };
  sel.onchange = syncHint;
  syncHint();

  modal.querySelector('#clue-unlock-form').onsubmit = async (e) => {
    e.preventDefault();
    const v = vaults.find((x) => x.vaultId === sel.value) || vaults[0];
    const pass = modal.querySelector('#clue-passphrase-input').value;
    const outEl = modal.querySelector('#clue-result-out');
    const doorEl = modal.querySelector('#clue-vault-door-anim');
    const offRes = await verifyClueOfflineWebCrypto(v, pass);
    if (!offRes.ok) {
      doorEl.textContent = 'Alien Vault Door: LOCKED (PBKDF2 210K key mismatch).';
      outEl.textContent = JSON.stringify(offRes, null, 2);
      return;
    }
    doorEl.textContent = 'Alien Vault Door: OPENED! Minting Soulbound Pioneer Seal (PDP-v1)...';
    try {
      const apiRes = await fetch(`${resolveApiBase()}/api/clues/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vaultId: v.vaultId, candidateClue: pass }),
      }).then((r) => r.json());
      outEl.textContent = JSON.stringify(apiRes, null, 2);
    } catch {
      outEl.textContent = JSON.stringify({ ...offRes, mode: 'OFFLINE_WEBCRYPTO_VERIFIED' }, null, 2);
    }
  };
  return modal;
}

export function mountChroniclesClueOracleButton(hostRow) {
  if (!hostRow || hostRow.querySelector('#btn-chronicles-clue-oracle')) return null;
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'btn-chronicles-clue-oracle';
  b.textContent = '🗝️ Movie Clue Vaults';
  b.style.cssText = 'min-height:34px;padding:5px 10px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe7a3;font-size:11px;font-weight:800;cursor:pointer;';
  b.onclick = openChroniclesClueOracleModal;
  hostRow.appendChild(b);
  return b;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_CLUE_ORACLE_V51 = {
    loadEncryptedVaultsV51,
    verifyClueOfflineWebCrypto,
    openChroniclesClueOracleModal,
    mountChroniclesClueOracleButton,
  };
}
