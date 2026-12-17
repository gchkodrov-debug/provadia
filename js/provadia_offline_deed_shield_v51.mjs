/**
 * PROVADIA v51.0.0-LIVE — PILLAR 7: ED25519 3-DEVICE OFFLINE SOVEREIGN DEED & BLOOM SHIELD
 */

function spkiPemToBuf(pem) {
  const b64 = String(pem || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

function b64ToBytes(b64) {
  const bin = atob(String(b64 || ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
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

export async function verifyDeedOfflineBrowserWebCrypto(deed, deviceFingerprint) {
  try {
    const canonical = JSON.stringify({
      deedId: deed.deedId,
      holderEmailHash: deed.holderEmailHash,
      skuId: deed.skuId,
      maxDevices: deed.maxDevices,
      authorizedDeviceFingerprints: deed.authorizedDeviceFingerprints,
      issuedAtUtc: deed.issuedAtUtc,
    });
    const key = await crypto.subtle.importKey('spki', spkiPemToBuf(deed.ed25519PublicKeyPem), { name: 'Ed25519' }, false, ['verify']);
    const sigOk = await crypto.subtle.verify('Ed25519', key, b64ToBytes(deed.ed25519SignatureBase64), new TextEncoder().encode(canonical));
    if (!sigOk) return { ok: false, valid: false, code: 'ERR_OFFLINE_DEED_SIGNATURE_INVALID' };
    const authList = deed.authorizedDeviceFingerprints || [];
    if (!authList.includes(deviceFingerprint)) {
      return { ok: false, valid: false, code: 'ERR_DEVICE_NOT_IN_3_SLOTS', devicesUsed: authList.length, maxDevices: deed.maxDevices || 3 };
    }
    return { ok: true, valid: true, offlineAirplaneModeApproved: true, devicesUsed: authList.length, maxDevices: deed.maxDevices || 3 };
  } catch (err) {
    return { ok: false, valid: false, code: 'ERR_DEED_VERIFY', reason: String(err?.message || err) };
  }
}

export async function openDeedAndTaxModal(skuSpec = { id: 'sovereign_empire_20in1', title: 'Sovereign Empire 20-in-1', usdPrice: 499 }) {
  if (typeof document === 'undefined') return null;
  let modal = document.getElementById('provadia-deed-tax-modal-v51');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'provadia-deed-tax-modal-v51';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99967;display:flex;align-items:center;justify-content:center;background:rgba(2,6,14,0.88);backdrop-filter:blur(10px);padding:16px;';
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
  modal.innerHTML = `
    <div style="max-width:620px;width:100%;padding:18px;border-radius:16px;background:linear-gradient(155deg,#070b14,#0b1c34);border:1.5px solid #5ceab8;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:10px;font-weight:900;letter-spacing:0.12em;color:#5ceab8;">PILLAR 7 · GLOBAL TAX AUTO-COMPLIANCE &amp; 3-DEVICE ED25519 OFFLINE DEED</div>
          <div style="font-size:15px;font-weight:900;color:#f5c85b;">${skuSpec.title || skuSpec.id} · Perpetual License Shield</div>
        </div>
        <button type="button" id="deed-modal-close" style="padding:4px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:#081224;color:#fff;cursor:pointer;font-weight:800;">✕</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" id="deed-tax-preview-btn" style="padding:7px 12px;border-radius:8px;border:1px solid #00e5ff;background:rgba(0,229,255,0.16);color:#aef7ff;font-size:11px;font-weight:800;cursor:pointer;">Stripe automatic_tax Preview (FVR-19 Gated)</button>
        <button type="button" id="deed-issue-btn" style="padding:7px 12px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.18);color:#ffe7a3;font-size:11px;font-weight:800;cursor:pointer;">Issue 3-Device .provadia-deed.json</button>
        <button type="button" id="deed-bloom-check-btn" style="padding:7px 12px;border-radius:8px;border:1px solid #5ceab8;background:rgba(92,234,184,0.16);color:#b8ffe5;font-size:11px;font-weight:800;cursor:pointer;">Check revoked_deeds.bloom (&lt;16KB)</button>
      </div>
      <pre id="deed-modal-out" style="margin:0;padding:10px;border-radius:10px;background:#030712;border:1px solid rgba(92,234,184,0.3);color:#b8ffe5;font-size:10.5px;max-height:260px;overflow:auto;white-space:pre-wrap;">Ready for Stripe VAT/GST automatic_tax check, offline 3-device Ed25519 deed verification, or Bloom shield check...</pre>
    </div>
  `;
  modal.querySelector('#deed-modal-close').onclick = () => { modal.style.display = 'none'; };
  const outEl = modal.querySelector('#deed-modal-out');
  const base = resolveApiBase();
  let lastDeed = null;

  modal.querySelector('#deed-tax-preview-btn').onclick = async () => {
    const r = await fetch(`${base}/api/checkout/stripe-tax-preview`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skuId: skuSpec.id, usdAmount: skuSpec.usdPrice || 499, countryCode: 'DE' }),
    }).then((x) => x.json());
    outEl.textContent = JSON.stringify(r, null, 2);
  };

  modal.querySelector('#deed-issue-btn').onclick = async () => {
    const r = await fetch(`${base}/api/deeds/issue`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerEmail: 'citizen@provadiacoin.com', skuId: skuSpec.id, deviceFingerprint: 'PC-SLOT-01' }),
    }).then((x) => x.json());
    lastDeed = r.deed;
    const offOk = await verifyDeedOfflineBrowserWebCrypto(lastDeed, 'PC-SLOT-01');
    outEl.textContent = JSON.stringify({ issuedDeed: lastDeed, offlineAirplaneVerification: offOk }, null, 2);
  };

  modal.querySelector('#deed-bloom-check-btn').onclick = async () => {
    const r = await fetch(`${base}/api/deeds/revoked_deeds.bloom`).then((x) => x.json());
    outEl.textContent = JSON.stringify({ ok: r.ok, totalJsonBytes: r.totalJsonBytes, under16KbLimit: r.totalJsonBytes < 16384, revokedCount: r.revokedCount }, null, 2);
  };
  return modal;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_OFFLINE_DEED_SHIELD_V51 = { verifyDeedOfflineBrowserWebCrypto, openDeedAndTaxModal };
}
