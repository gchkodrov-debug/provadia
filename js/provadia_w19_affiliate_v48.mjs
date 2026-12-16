/**
 * PROVADIA v48.0.0-LIVE — W19 SINGLE-LEVEL AFFILIATE CONSOLE (10%-30% · ZERO MLM)
 * =================================================================================
 * Strictly enforces depth === 1 direct referrals only. Multi-tier depth > 1 fails
 * closed with ERR_MLM_MULTI_TIER_FORBIDDEN.
 */

export function calculateSingleLevelAffiliate({ saleUsd = 100, ratePct = 20, depth = 1 } = {}) {
  if (Number(depth) > 1) {
    return {
      ok: false,
      errorCode: 'ERR_MLM_MULTI_TIER_FORBIDDEN',
      message: 'W19 strictly enforces single-level direct referral (depth === 1). Multi-tier MLM is permanently forbidden.',
    };
  }
  const cleanRate = Math.min(30, Math.max(10, Number(ratePct || 10)));
  const cleanSale = Math.max(0, Number(saleUsd || 0));
  return {
    ok: true,
    depth: 1,
    ratePct: cleanRate,
    commissionUsd: Number((cleanSale * (cleanRate / 100)).toFixed(2)),
    coinEquiv20OffUsd: Number((cleanSale * 0.8 * (cleanRate / 100)).toFixed(2)),
  };
}

export function mountW19AffiliateConsole() {
  if (typeof document === 'undefined' || document.getElementById('w19-affiliate-console')) return null;

  const box = document.createElement('section');
  box.id = 'w19-affiliate-console';
  box.style.cssText = [
    'position:fixed;left:14px;bottom:14px;z-index:58;',
    'width:min(410px,calc(100vw - 28px));padding:12px;border-radius:14px;',
    'background:rgba(5,12,24,0.93);border:1px solid rgba(92,234,184,0.48);',
    'box-shadow:0 18px 48px rgba(0,0,0,0.8);font-family:Segoe UI,system-ui,sans-serif;color:#eef6ff;display:flex;flex-direction:column;gap:7px;',
  ].join('');

  box.innerHTML = [
    '<div style="font-size:11px;font-weight:800;letter-spacing:0.1em;color:#5ceab8;">W19 // SINGLE-LEVEL AFFILIATE (10%–30% · ZERO MLM)</div>',
    '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">',
    '  <label style="font-size:10px;">Sale ($): <input id="w19-sale-usd" type="number" value="245" style="width:76px;padding:4px 6px;border-radius:6px;border:1px solid #54ecff;background:#030812;color:#fff;font-size:11px;"/></label>',
    '  <label style="font-size:10px;">Tier %: <input id="w19-rate-pct" type="number" min="10" max="30" value="20" style="width:58px;padding:4px 6px;border-radius:6px;border:1px solid #54ecff;background:#030812;color:#fff;font-size:11px;"/></label>',
    '  <button id="w19-test-mlm-btn" type="button" style="min-height:30px;padding:3px 8px;border-radius:6px;border:1px solid #ff8b96;background:rgba(244,63,94,0.16);color:#fecdd3;font-size:10px;cursor:pointer;">Test MLM Block</button>',
    '</div>',
    '<div id="w19-aff-out" style="font-size:11px;color:#ffd27e;">Direct Depth=1 Commission: $49.00</div>',
  ].join('');
  document.body.appendChild(box);

  const outEl = document.getElementById('w19-aff-out');
  function updateCalc() {
    const saleUsd = Number(document.getElementById('w19-sale-usd').value || 0);
    const ratePct = Number(document.getElementById('w19-rate-pct').value || 20);
    const res = calculateSingleLevelAffiliate({ saleUsd, ratePct, depth: 1 });
    outEl.style.color = '#5ceab8';
    outEl.textContent = `Direct Depth=1 Commission (${res.ratePct}%): $${res.commissionUsd.toFixed(2)} USD (Coin -20% net comm: $${res.coinEquiv20OffUsd.toFixed(2)})`;
  }
  document.getElementById('w19-sale-usd').oninput = updateCalc;
  document.getElementById('w19-rate-pct').oninput = updateCalc;
  document.getElementById('w19-test-mlm-btn').onclick = () => {
    const blocked = calculateSingleLevelAffiliate({ saleUsd: 245, ratePct: 20, depth: 2 });
    outEl.style.color = '#ff8b96';
    outEl.textContent = `${blocked.errorCode}: ${blocked.message}`;
  };
  updateCalc();
  window.W19_AFFILIATE = { calculateSingleLevelAffiliate };
  return window.W19_AFFILIATE;
}

if (typeof document !== 'undefined') {
  const pathLow = (window.location?.pathname || '').toLowerCase();
  if (pathLow.includes('w19_global_merchant_alliance_world')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountW19AffiliateConsole);
    else mountW19AffiliateConsole();
  }
}
