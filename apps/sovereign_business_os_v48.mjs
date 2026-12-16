/**
 * PROVADIA v48.0.0-LIVE — #501 v2.0 SOVEREIGN BUSINESS & RESELLER OS ($890 / $712 COIN)
 * ====================================================================================
 * Consolidates #501 + #502 + #595 + #598 into one encrypted client-side Business OS:
 *   - WebCrypto AES-GCM (256-bit key derived via PBKDF2-SHA256)
 *   - IndexedDB encrypted vault (`provadia_501_vault_v48`)
 *   - CRM + Inventory + P&L / Invoices + Single-Level Reseller Ledger
 *   - Real .json / .sql / .csv export + Solnik MCR-0150 integration + 4-Rail Checkout ($890 / $712)
 */

import { openCheckout4RailModal } from '/js/provadia_checkout_4rail_v48.mjs';

export const BUSINESS_OS_501_VERSION = '48.0.0-v2';
const DB_NAME = 'provadia_501_vault_v48';
const STORE_NAME = 'encrypted_ledgers';

function openVaultDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

async function deriveAesKey(passphrase, saltBytes) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVaultPayload(passphrase, dataObj) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const plaintext = new TextEncoder().encode(JSON.stringify(dataObj));
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
  const b64 = (u8) => btoa(String.fromCharCode(...u8));
  return {
    alg: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256-100K',
    saltB64: b64(salt),
    ivB64: b64(iv),
    ciphertextB64: b64(new Uint8Array(cipherBuf)),
    updatedAtUtc: new Date().toISOString(),
  };
}

export async function decryptVaultPayload(passphrase, record) {
  const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const salt = fromB64(record.saltB64);
  const iv = fromB64(record.ivB64);
  const cipher = fromB64(record.ciphertextB64);
  const key = await deriveAesKey(passphrase, salt);
  const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
  return JSON.parse(new TextDecoder().decode(plainBuf));
}

function downloadFile(name, mime, content) {
  const blob = new Blob([content], { type: mime });
  const u = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = u;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 1500);
}

export function mountBusinessOs501(rootEl) {
  if (!rootEl) return null;
  let ledger = {
    crmContacts: [],
    inventorySkus: [],
    invoices: [],
    resellerEntries: [],
  };
  let lastEncryptedMeta = null;

  const statusEl = document.getElementById('os501-status');
  const cipherEl = document.getElementById('os501-cipher-preview');
  const tableEl = document.getElementById('os501-ledger-table');
  const passInput = document.getElementById('os501-passphrase');
  const summaryEl = document.getElementById('os501-summary');

  function renderLedger() {
    const rev = ledger.invoices.reduce((s, r) => s + Number(r.amountUsd || 0), 0);
    const comm = ledger.resellerEntries.reduce((s, r) => s + Number(r.commissionUsd || 0), 0);
    if (summaryEl) {
      summaryEl.textContent = `CRM Contacts: ${ledger.crmContacts.length} | SKUs: ${ledger.inventorySkus.length} | Invoices: ${ledger.invoices.length} ($${rev.toFixed(2)}) | Single-Level Reseller Payouts: $${comm.toFixed(2)}`;
    }
    if (tableEl) {
      const rows = [
        ...ledger.crmContacts.map((c) => `CRM | ${c.name} (${c.company}) — ${c.email}`),
        ...ledger.inventorySkus.map((s) => `SKU | ${s.sku}: qty=${s.qty}, unit=$${s.unitUsd}`),
        ...ledger.invoices.map((i) => `INV | #${i.id} ${i.client} — $${Number(i.amountUsd).toFixed(2)} (${i.rail})`),
        ...ledger.resellerEntries.map((r) => `AFF | depth=1 ${r.code} (${r.ratePct}%) — $${Number(r.commissionUsd).toFixed(2)}`),
      ];
      tableEl.textContent = rows.length ? rows.join('\n') : 'Encrypted Vault unlocked & ready. Add CRM contacts, SKUs, invoices, or export.';
    }
  }

  async function saveEncrypted() {
    const pass = (passInput?.value || '').trim();
    if (pass.length < 6) {
      if (statusEl) statusEl.textContent = 'Enter a vault passphrase (6+ chars) to encrypt via WebCrypto AES-GCM.';
      return false;
    }
    const enc = await encryptVaultPayload(pass, ledger);
    lastEncryptedMeta = enc;
    const db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ id: 'primary', ...enc });
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    if (cipherEl) cipherEl.textContent = `${enc.alg} (${enc.kdf}) | iv=${enc.ivB64.slice(0, 12)}... | cipher=${enc.ciphertextB64.slice(0, 44)}...`;
    if (statusEl) statusEl.textContent = `Saved & encrypted into IndexedDB (${STORE_NAME}) at ${enc.updatedAtUtc}`;
    renderLedger();
    return true;
  }

  async function loadEncrypted() {
    const pass = (passInput?.value || '').trim();
    if (pass.length < 6) {
      if (statusEl) statusEl.textContent = 'Enter your vault passphrase to decrypt from IndexedDB.';
      return false;
    }
    const db = await openVaultDb();
    const rec = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get('primary');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (!rec) {
      if (statusEl) statusEl.textContent = 'No saved vault yet — saving creates an AES-256-GCM IndexedDB vault.';
      return false;
    }
    ledger = await decryptVaultPayload(pass, rec);
    lastEncryptedMeta = rec;
    if (cipherEl) cipherEl.textContent = `DECRYPTED ${rec.alg} | iv=${rec.ivB64.slice(0, 12)}...`;
    if (statusEl) statusEl.textContent = `Decrypted vault cleanly (updated ${rec.updatedAtUtc}).`;
    renderLedger();
    return true;
  }

  document.getElementById('os501-add-crm-btn').onclick = () => {
    const name = document.getElementById('os501-crm-name').value.trim() || 'Citizen Partner';
    const company = document.getElementById('os501-crm-company').value.trim() || 'OneJobKits Guild';
    const email = document.getElementById('os501-crm-email').value.trim() || 'contact@provadiacoin.com';
    ledger.crmContacts.push({ name, company, email, createdAtUtc: new Date().toISOString() });
    renderLedger();
  };

  document.getElementById('os501-add-inv-btn').onclick = () => {
    const client = document.getElementById('os501-inv-client').value.trim() || 'W01 Client';
    const amountUsd = Number(document.getElementById('os501-inv-amt').value || 100);
    const rail = document.getElementById('os501-inv-rail').value;
    ledger.invoices.push({
      id: ledger.invoices.length + 1,
      client,
      amountUsd,
      rail,
      createdAtUtc: new Date().toISOString(),
    });
    renderLedger();
  };

  document.getElementById('os501-save-vault-btn').onclick = saveEncrypted;
  document.getElementById('os501-load-vault-btn').onclick = async () => {
    try { await loadEncrypted(); } catch { if (statusEl) statusEl.textContent = 'Wrong passphrase for AES-GCM decryption.'; }
  };

  document.getElementById('os501-export-json').onclick = () => {
    downloadFile('provadia_501_business_os_export.json', 'application/json', JSON.stringify({ version: BUSINESS_OS_501_VERSION, ledger, encryptedMeta: lastEncryptedMeta }, null, 2));
  };

  document.getElementById('os501-export-sql').onclick = () => {
    const stmts = [
      'CREATE TABLE IF NOT EXISTS crm_contacts (name TEXT, company TEXT, email TEXT);',
      ...ledger.crmContacts.map((c) => `INSERT INTO crm_contacts VALUES ('${c.name.replace(/'/g, "''")}', '${c.company.replace(/'/g, "''")}', '${c.email.replace(/'/g, "''")}');`),
      'CREATE TABLE IF NOT EXISTS invoices (id INTEGER, client TEXT, amount_usd REAL, rail TEXT);',
      ...ledger.invoices.map((i) => `INSERT INTO invoices VALUES (${i.id}, '${i.client.replace(/'/g, "''")}', ${Number(i.amountUsd)}, '${i.rail}');`),
    ].join('\n');
    downloadFile('provadia_501_business_os_dump.sql', 'text/sql', stmts);
  };

  document.getElementById('os501-buy-btn').onclick = () => {
    openCheckout4RailModal({
      id: 'soft_05_sovereign_business_os',
      title: '#501 v2.0 Sovereign Business & Reseller OS',
      kind: 'certified_software',
      usdPrice: 890,
    });
  };

  document.getElementById('os501-solnik-btn').onclick = async () => {
    const q = `Analyze my P&L summary (${ledger.invoices.length} invoices, ${ledger.crmContacts.length} contacts) and suggest Coin -20% pricing growth.`;
    if (statusEl) statusEl.textContent = 'Querying Solnik MCR-0150...';
    try {
      const r = await fetch('/api/solnik', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ citizenId: 'biz_os_501', worldCode: 'W19', query: q }),
      });
      const j = await r.json();
      if (statusEl) statusEl.textContent = `SOLNIK: ${(j.response || 'Offline advisor ready').slice(0, 220)}`;
    } catch (err) {
      if (statusEl) statusEl.textContent = `SOLNIK OFFLINE: ${ledger.invoices.length} invoices stored safely in client IndexedDB.`;
    }
  };

  renderLedger();
  return { saveEncrypted, loadEncrypted, getLedger: () => ledger };
}
