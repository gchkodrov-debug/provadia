// PROVADIA v55.0.0 — Surface 5 Living NFT & Coin 240-Frame Seamless Horological Showcase
import { mountProvadiaSurferCanvas240 } from './provadia_surfer_canvas_240_v55.mjs';

export function mountNftSurferShowcaseV55(hostSelector, opts = {}) {
  const host = typeof hostSelector === 'string' ? document.querySelector(hostSelector) : hostSelector;
  if (!host) return null;

  const packId = opts.packId || 'living_coin_240';
  const spots = [
    {
      id: 'nft_1of1',
      code: '1/1 NFT',
      label: 'Living Coin 1/1 Mint (7vDN...uFVV)',
      anchorX: 50, anchorY: 42, pillX: 22, pillY: 26,
    },
    {
      id: 'solana_195',
      code: 'FILE 195',
      label: 'Token-2022 Mint (9UE6...pump)',
      anchorX: 62, anchorY: 48, pillX: 80, pillY: 28,
    },
    {
      id: 'wa03_mint',
      code: 'WA03 MINT',
      label: 'In-City Living Mint ($245 | $196 Coin)',
      anchorX: 38, anchorY: 60, pillX: 20, pillY: 70,
    },
    {
      id: 'chain_777111',
      code: 'CHAIN 777111',
      label: '22 Smart Contracts (Strict Realm Isolation)',
      anchorX: 60, anchorY: 64, pillX: 80, pillY: 70,
    },
  ];

  return mountProvadiaSurferCanvas240(host, {
    packId,
    title: opts.title || 'PROVADIA — THE LIVING COIN (1/1 NFT & TOKEN-2022)',
    subtitle: '240-Frame #050505 Seamless Showcase • Permanent Irys/Arweave Provenance • A PROVADIA Production.',
    compact: true,
    hotspots: spots,
    renderDrawerContent: (hs, bodyEl) => {
      if (hs.id === 'nft_1of1') {
        bodyEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;color:#dceeff;">
          <div><strong style="color:#f5c85b;">Official 1/1 Living Coin NFT:</strong> <code>7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV</code></div>
          <div>Status: READ-ONLY Permanent Provenance Exhibition (Irys / Arweave Immutable).</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
            <a class="v4-btn v4-btn-primary" href="https://magiceden.us/item-details/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV" target="_blank" rel="noopener">Magic Eden ↗</a>
            <a class="v4-btn" href="https://solscan.io/token/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV" target="_blank" rel="noopener">Solscan ↗</a>
            <a class="v4-btn" href="/w22_eternal_gallery_nfts_world.html">W22 Gallery →</a>
          </div>
        </div>`;
      } else if (hs.id === 'solana_195') {
        bodyEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;color:#dceeff;">
          <div><strong style="color:#00e5ff;">Solana Token-2022 Mint (File 195):</strong> <code>9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump</code></div>
          <div><strong>Verified Pool:</strong> <code>2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY</code> (6 decimals PRV vs 9 decimals SOL, strict BigInt math).</div>
        </div>`;
      } else if (hs.id === 'wa03_mint') {
        bodyEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;color:#dceeff;">
          <div><strong style="color:#f5c85b;">WA03 The Living Mint:</strong> $245.00 USD / $196.00 PROVADIA Coin (-20% In-City Coin/Contract Rate).</div>
          <a class="v4-btn v4-btn-primary" href="/mint/">OPEN LIVING MINT WORKBENCH →</a>
        </div>`;
      } else {
        bodyEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;color:#dceeff;">
          <div><strong style="color:#5ceab8;">Sovereign EVM Chain 777111 (0xbdb97):</strong> 22 Contracts C01–C22. Strictly isolated from Solana Mainnet File 195. Ghost PMUSD permanently blocked.</div>
          <a class="v4-btn" href="/contracts_22.html">VIEW 22 SMART CONTRACTS →</a>
        </div>`;
      }
      return bodyEl.firstElementChild;
    },
  });
}

export default mountNftSurferShowcaseV55;
