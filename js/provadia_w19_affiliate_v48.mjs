/**
 * PROVADIA v49.0.0-LIVE — W19 SINGLE-LEVEL GLOBAL AFFILIATE CONSOLE (10%-30% · ZERO MLM)
 * =======================================================================================
 * Covers all 3 Generational 20-in-1 Super-Suites ($99 / $249 / $499 / $749 Dynasty / $1499 Team),
 * 25 Standalone Living Softwares, and 10 OneJobKits Instrument PDFs.
 * Enforces single-level direct referral (depth === 1) with -10% Coin/Contract Sovereign pricing.
 */

export function calculateSingleLevelAffiliate({ saleUsd = 249, ratePct = 20, depth = 1 } = {}) {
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
    coinEquiv10OffUsd: Number((cleanSale * 0.90 * (cleanRate / 100)).toFixed(2)),
  };
}

export function mintW19ReferralUrl({ partnerCode = 'PARTNER01', targetSku = 'sovereign_empire_20in1' } = {}) {
  const cleanCode = String(partnerCode || 'PARTNER01').trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48) || 'PARTNER01';
  const cleanSku = encodeURIComponent(String(targetSku || 'sovereign_empire_20in1'));
  return `https://provadiacoin.com/?ref=${encodeURIComponent(cleanCode)}&suite=${cleanSku}`;
}

export function mountW19AffiliateConsole() {
  if (typeof document === 'undefined' || document.getElementById('w19-affiliate-console')) return null;

  const box = document.createElement('section');
  box.id = 'w19-affiliate-console';
  box.style.cssText = [
    'position:fixed;left:14px;bottom:14px;z-index:58;',
    'width:min(450px,calc(100vw - 28px));padding:12px;border-radius:14px;',
    'background:rgba(5,12,24,0.94);border:1px solid rgba(92,234,184,0.52);',
    'box-shadow:0 18px 48px rgba(0,0,0,0.82);font-family:Segoe UI,system-ui,sans-serif;color:#eef6ff;display:flex;flex-direction:column;gap:7px;',
  ].join('');

  box.innerHTML = [
    '<div style="font-size:11px;font-weight:800;letter-spacing:0.1em;color:#5ceab8;">W19 // GLOBAL PARTNER & AFFILIATE ENGINE (10%–30% · ZERO MLM)</div>',
    '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">',
    '  <label style="font-size:10px;">Product: <select id="w19-sku-sel" style="padding:4px 6px;border-radius:6px;border:1px solid #f5c85b;background:#030812;color:#ffe7a3;font-size:10.5px;">',
    '    <option value="hypernova_youth_20in1|99">Hypernova Youth 20-in-1 ($99 / $89.10 Coin)</option>',
    '    <option value="apex_creator_20in1|249">Apex Creator 20-in-1 ($249 / $224.10 Coin)</option>',
    '    <option value="sovereign_empire_20in1|499" selected>Sovereign Empire 20-in-1 ($499 / $449.10 Coin)</option>',
    '    <option value="all3_dynasty_pack|749">All-3 Dynasty Bundle ($749 / $674.10 Coin)</option>',
    '    <option value="sovereign_empire_team10|1499">Enterprise 10-Seat ($1,499 / $1,349.10 Coin)</option>',
    '    <option value="ha_e01|39">Standalone HA-E01 / Mint ($39–$245)</option>',
    '  </select></label>',
    '  <label style="font-size:10px;">Sale ($): <input id="w19-sale-usd" type="number" value="499" style="width:72px;padding:4px 6px;border-radius:6px;border:1px solid #54ecff;background:#030812;color:#fff;font-size:11px;"/></label>',
    '  <label style="font-size:10px;">Tier %: <input id="w19-rate-pct" type="number" min="10" max="30" value="20" style="width:54px;padding:4px 6px;border-radius:6px;border:1px solid #54ecff;background:#030812;color:#fff;font-size:11px;"/></label>',
    '</div>',
    '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">',
    '  <input id="w19-partner-code" type="text" value="W19PRO" placeholder="Partner Code" style="width:110px;padding:4px 6px;border-radius:6px;border:1px solid #00e5ff;background:#030812;color:#fff;font-size:10.5px;"/>',
    '  <button id="w19-mint-link-btn" type="button" style="min-height:30px;padding:3px 9px;border-radius:6px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe7a3;font-size:10px;font-weight:700;cursor:pointer;">Mint Referral Link</button>',
    '  <button id="w19-test-mlm-btn" type="button" style="min-height:30px;padding:3px 8px;border-radius:6px;border:1px solid #ff8b96;background:rgba(244,63,94,0.16);color:#fecdd3;font-size:10px;cursor:pointer;">Test MLM Block</button>',
    '</div>',
    '<div id="w19-link-out" style="font-size:10px;color:#54ecff;word-break:break-all;"></div>',
    '<div id="w19-aff-out" style="font-size:11px;color:#ffd27e;">Direct Depth=1 Commission: $99.80</div>',
  ].join('');
  document.body.appendChild(box);

  const outEl = document.getElementById('w19-aff-out');
  const linkEl = document.getElementById('w19-link-out');
  const skuSel = document.getElementById('w19-sku-sel');

  function updateLink() {
    const [sku] = String(skuSel.value || '').split('|');
    const url = mintW19ReferralUrl({ partnerCode: document.getElementById('w19-partner-code').value, targetSku: sku });
    linkEl.textContent = `Minted W19 Link: ${url}`;
  }

  function updateCalc() {
    const saleUsd = Number(document.getElementById('w19-sale-usd').value || 0);
    const ratePct = Number(document.getElementById('w19-rate-pct').value || 20);
    const res = calculateSingleLevelAffiliate({ saleUsd, ratePct, depth: 1 });
    outEl.style.color = '#5ceab8';
    outEl.textContent = `Direct Depth=1 Commission (${res.ratePct}%): $${res.commissionUsd.toFixed(2)} USD (Coin -10% net comm: $${res.coinEquiv10OffUsd.toFixed(2)})`;
  }

  skuSel.onchange = () => {
    const [, price] = String(skuSel.value || '').split('|');
    if (Number(price) > 0) document.getElementById('w19-sale-usd').value = price;
    updateCalc();
    updateLink();
  };
  document.getElementById('w19-sale-usd').oninput = updateCalc;
  document.getElementById('w19-rate-pct').oninput = updateCalc;
  document.getElementById('w19-mint-link-btn').onclick = updateLink;
  document.getElementById('w19-test-mlm-btn').onclick = () => {
    const blocked = calculateSingleLevelAffiliate({ saleUsd: 499, ratePct: 20, depth: 2 });
    outEl.style.color = '#ff8b96';
    outEl.textContent = `${blocked.errorCode}: ${blocked.message}`;
  };
  updateCalc();
  updateLink();
  window.W19_AFFILIATE = { calculateSingleLevelAffiliate, mintW19ReferralUrl };
  return window.W19_AFFILIATE;
}

if (typeof document !== 'undefined') {
  const pathLow = (window.location?.pathname || '').toLowerCase();
  if (pathLow.includes('w19_global_merchant_alliance_world')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountW19AffiliateConsole);
    else mountW19AffiliateConsole();
  }
}
