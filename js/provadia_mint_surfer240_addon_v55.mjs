// PROVADIA v55.0.0 — WA03 Living Mint 240-Frame Seamless Coin & NFT Showcase Addon
import { mountNftSurferShowcaseV55 } from './provadia_nft_surfer_showcase_v55.mjs';

function boot() {
  const btn = document.getElementById('wa03-surfer240-btn');
  if (!btn) return;
  let modal = null;
  let ctrl = null;
  const open = () => {
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'v55-mint-surfer-modal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:99930;background:#050505;overflow-y:auto;';
      modal.innerHTML = `
        <div style="padding:10px 18px;display:flex;justify-content:space-between;align-items:center;background:#050505;border-bottom:1px solid rgba(245,200,76,0.34);">
          <strong style="color:#f5c85b;font-size:13px;">WA03 THE LIVING MINT — 240-FRAME SEAMLESS COIN SHOWCASE ($245 USD / $196 COIN)</strong>
          <button type="button" id="v55-mint-close" style="height:36px;padding:0 14px;border-radius:8px;border:1px solid #f5c85b;background:#070b14;color:#ffe184;font-weight:800;cursor:pointer;">RETURN TO BALANCIER PRESS ✕</button>
        </div>
        <div id="v55-mint-surfer-host"></div>
      `;
      document.body.appendChild(modal);
      modal.querySelector('#v55-mint-close').onclick = () => { modal.style.display = 'none'; };
      ctrl = mountNftSurferShowcaseV55(modal.querySelector('#v55-mint-surfer-host'), {
        title: 'WA03 THE LIVING MINT & 1/1 LIVING COIN NFT',
      });
    }
    modal.style.display = 'block';
    const f = parseInt(new URLSearchParams(window.location.search).get('frame') || '1', 10) || 1;
    if (ctrl && f > 1) ctrl.seekToFrame(f, { immediate: true, openDrawer: f === 140 });
  };
  btn.addEventListener('click', open);
  if (new URLSearchParams(window.location.search).get('surfer') === '1') open();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
