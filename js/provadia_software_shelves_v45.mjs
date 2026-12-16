/**
 * PROVADIA v45.0.0 — Software & Asset Shelves Engine (`provadia_software_shelves_v45.mjs`)
 * Populates & wires interactive shelves across:
 *   - w01_eternal_archive_world.html (W01)
 *   - w06_software_factory_world.html (W06)
 *   - w19_global_merchant_alliance_world.html (W19)
 *   - w22_eternal_gallery_nfts_world.html (W22)
 *   - computer/index.html (COMPUTER Top-3 Shelf Exhibits)
 *
 * Non-Negotiable Fences:
 *   - $0.00 spend · Zero secrets · Zero UTF-8 BOM · Zero Stripe/PayPal/card checkout.
 *   - Zero live wallet signing / tx broadcast from shelf previews (`signAllowed: false`).
 *   - Strict brand & settlement separation: `PROVADIA_SOVEREIGN` vs `ONEJOBKITS_STANDALONE`.
 *   - File 284 zero-public-email discipline (routes inquiries to `/support_panel.html`).
 */

import {
  CERTIFIED_LIVING_SOFTWARES_25,
  ONEJOBKITS_10_LIVING_PDFS,
  isRetiredCommodityId,
} from '/js/provadia_v48_living_catalog.mjs';
import { openCheckout4RailModal } from '/js/provadia_checkout_4rail_v48.mjs';

export const PROVADIA_SHELVES_VERSION = '48.0.0';

export const SHELF_CATALOG_V45 = Object.freeze({
  W01: Object.freeze([
    {
      id: 'PRV-ARCH-01',
      title: 'PROVADIA SHA-256 Provenance Notary Kit',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · SOVEREIGN',
      status: 'OPERATIONAL_LOCAL',
      priceLabel: '$0.00 · Public Civic Tool (Chain 777111 Anchor)',
      contractRef: 'Chain 777111 · ProvadiaProvenanceAndNotary (0x8A791620dd6260079BF849Dc5567aDC3F2FdC318)',
      summary: 'Offline WebCrypto SHA-256 manifest verifier bound to the Chain 777111 Provenance Registry. Zero network calls required for local hashing.',
      demoMode: 'INLINE_SHA256',
      checkoutMode: 'CONTRACT_INSPECT',
      checkoutUrl: '/contracts_22.html',
    },
    {
      id: 'PRV-ARCH-02',
      title: 'File 254 Offline Cartridge Pack (PRV-CART-01..05)',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · SOVEREIGN',
      status: 'VERIFIED_OFFLINE',
      priceLabel: '$0.00 · Open Citizen Archive (150,217 UTF-8 B)',
      contractRef: 'Chain 777111 · File 254 Verified 5-Cartridge Bundle',
      summary: 'Five self-contained offline .prv.html cartridges verified at 150,217 UTF-8 bytes with additive integrity records.',
      demoMode: 'LINK',
      demoUrl: '/computer/',
      checkoutMode: 'CONTRACT_INSPECT',
      checkoutUrl: '/wallet.html',
    },
    {
      id: 'PRV-ARCH-03',
      title: 'Solnitsata ~5600 BCE & Varna Evidence Ledger',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · EVIDENCE',
      status: 'OPERATIONAL_READ_ONLY',
      priceLabel: 'Public Civic Record · Read-Only',
      contractRef: 'W01 Epistemic Registry (Strict EVIDENCE vs LEGEND_FICTION)',
      summary: 'Primary historical evidence ledger separating archaeological provenance from fictional lore.',
      demoMode: 'INLINE_NOTE',
      demoNote: '[EVIDENCE] Provadia-Solnitsata (~5600 BCE) & Varna I (~4600-4350 BCE) verified primary provenance records.',
      checkoutMode: 'SUPPORT_INQUIRY',
      checkoutUrl: '/support_panel.html',
    },
  ]),

  W06: Object.freeze([
    {
      id: 'PRV-SW-01',
      title: 'Harmonic Atlas (HA-E01 v11.5)',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · SOVEREIGN',
      status: 'PREVIEW_LIVE',
      priceLabel: 'Founder-Controlled Preview · Zero Live Charge',
      contractRef: 'Chain 777111 · ProvadiaMerchantCommerce (0xA51c1fc2f0D1a1b2494Ed1FE31517f5cf0691C0)',
      summary: '17-station acoustic & spectral instrument environment with honest simulation/mock labels and offline Solnik.',
      demoMode: 'LINK',
      demoUrl: '/ha_e01/',
      checkoutMode: 'CONTRACT_PREVIEW',
      checkoutUrl: '/contracts_22.html',
    },
    {
      id: 'PRV-SW-02',
      title: 'Product #501 — Eye of Eternity Observatory',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · SOVEREIGN',
      status: 'OPERATIONAL_LIVE',
      priceLabel: '$0.00 · Citizen Observatory',
      contractRef: 'Chain 777111 & Solana Read-Only Telemetry Observatory',
      summary: '6-strata articulated golden dome & rotating Earth with 16 free public data categories and strict LIVE/CACHED/HISTORICAL tags.',
      demoMode: 'LINK',
      demoUrl: '/eye_of_eternity.html',
      checkoutMode: 'CONTRACT_INSPECT',
      checkoutUrl: '/coin.html',
    },
    {
      id: 'OJK-SW-01',
      title: 'OneJobKits — 10 Sovereign Trade Micro-Tools',
      ecosystem: 'ONEJOBKITS_STANDALONE',
      ecosystemBadge: 'ONEJOBKITS · SEPARATED BRAND',
      status: 'OPERATIONAL_FREE',
      priceLabel: '$0.00 · Standalone OneJobKits Utility Suite',
      contractRef: 'Strictly Separated from PROVADIA On-Chain Treasury (Zero Mixed Settlement)',
      summary: 'Ten 100% client-side offline trade calculators (invoice, contractor bid, roof, concrete, paint, etc.) with Solnik offline math.',
      demoMode: 'LINK',
      demoUrl: '/tools/index.html',
      checkoutMode: 'ONEJOBKITS_SEPARATED',
      checkoutUrl: '/tools/index.html',
    },
  ]),

  W19: Object.freeze([
    {
      id: 'PRV-MERCH-01',
      title: 'WA03 The Living Mint Commission',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · LIVE SERVICE',
      status: 'UNLOCKED_FILE_285',
      priceLabel: '$245 USD · $196 IN PROVADIA (Completion Only · 0% Cut)',
      contractRef: 'Non-Custodial PROVADIA Rail (Chain 777111 PRV or Solana PROVADIA · Zero Stripe/PayPal/Card)',
      summary: '7-station balancier screw-press commission with Dynamic Capacity Queue, $0 unsuccessful launch guarantee, and 30-day support (24–48h response).',
      demoMode: 'LINK',
      demoUrl: '/mint/',
      checkoutMode: 'MINT_RAIL',
      checkoutUrl: '/mint/',
    },
    {
      id: 'PRV-MERCH-02',
      title: '80/20 Sovereign Merchant Storefront Slot',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · SOVEREIGN',
      status: 'SIMULATION_PREVIEW',
      priceLabel: '$0 Registration · 80% Merchant / 20% House On-Chain Split',
      contractRef: 'Chain 777111 · ProvadiaMerchantCommerce (0xA51c1fc2f0D1a1b2494Ed1FE31517f5cf0691C0)',
      summary: 'Single-level anti-pyramid merchant registration (eBay constitutionally blocked; zero coins/NFTs required to register).',
      demoMode: 'INLINE_SPLIT8020',
      checkoutMode: 'CONTRACT_PREVIEW',
      checkoutUrl: '/contracts_22.html',
    },
    {
      id: 'OJK-MERCH-01',
      title: 'OneJobKits External Trade Embassy',
      ecosystem: 'ONEJOBKITS_STANDALONE',
      ecosystemBadge: 'ONEJOBKITS · SEPARATED BRAND',
      status: 'SEPARATED_HOLD',
      priceLabel: 'Independent OneJobKits Catalog (Strictly Separated from PROVADIA)',
      contractRef: 'Zero Cross-Brand Treasury Blending · Standalone Trade Tools',
      summary: 'Dedicated OneJobKits desk keeping independent trade software strictly separate from PROVADIA sovereign token rails.',
      demoMode: 'LINK',
      demoUrl: '/tools/index.html',
      checkoutMode: 'ONEJOBKITS_SEPARATED',
      checkoutUrl: '/support_panel.html',
    },
  ]),

  W22: Object.freeze([
    {
      id: 'PRV-NFT-01',
      title: 'PROVADIA — The Living Coin (1-of-1 Solana NFT)',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · 1-OF-1 READ-ONLY',
      status: 'UNLISTED_FOUNDER_VAULT',
      priceLabel: 'UNLISTED BY FOUNDER · READ-ONLY EXHIBITION',
      contractRef: 'Solana Mainnet Mint: 7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
      summary: 'Original 1-of-1 Living Coin NFT minted 2026-12-08, held in Founder custody and deliberately unlisted (zero buy button).',
      demoMode: 'LINK',
      demoUrl: '/coin.html',
      checkoutMode: 'READ_ONLY_EXHIBITION',
      checkoutUrl: '/coin.html',
    },
    {
      id: 'PRV-NFT-02',
      title: 'Four Lives Sovereign Rights & Deed Inspector',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · SOVEREIGN',
      status: 'OPERATIONAL_LOCAL',
      priceLabel: '$0.00 · Rights & Provenance Reference',
      contractRef: 'Chain 777111 · Four Lives Separation (Software / Collectible / Deed / Identity)',
      summary: 'Interactive comparator proving software access licenses remain strictly separated from collectible deeds and civic identity.',
      demoMode: 'INLINE_NOTE',
      demoNote: 'Four Lives Law: (1) Standalone Software License != (2) Collectible Provenance != (3) Virtual Property Deed != (4) Soulbound Civic Identity.',
      checkoutMode: 'CONTRACT_INSPECT',
      checkoutUrl: '/contracts_22.html',
    },
    {
      id: 'PRV-NFT-03',
      title: 'Imperial Archipelago Charter Preview (IA-21..30)',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · SIMULATION ONLY',
      status: 'PENDING_FOUNDER_SCHEDULE',
      priceLabel: 'Price TBD — Founder Controlled (Zero Live Charge)',
      contractRef: 'Dual-Network Isolated Preview (Chain 777111 PRV | Solana PROVADIA)',
      summary: 'Preview property charters for the Imperial Archipelago islands with zero hardcoded final prices and reviewable Customer Support inquiry.',
      demoMode: 'INLINE_NOTE',
      demoNote: 'Imperial Archipelago v33/v41 Charter: IA-21..30 pilot references verified; IA-01..20 awaiting original Founder artwork. Zero live checkout.',
      checkoutMode: 'SUPPORT_INQUIRY',
      checkoutUrl: '/support_panel.html',
    },
  ]),

  COMPUTER: Object.freeze([
    {
      id: 'COMP-EX-01',
      title: 'Top-3 Exhibit 1: Whisper WASM Offline Voice-to-Terminal',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · OFFLINE WASM',
      status: 'CONSENT_GATED_LOCAL',
      priceLabel: '$0.00 · Consent-Gated (~75 MB IndexedDB · FEATHER Safe)',
      contractRef: 'Local Browser WASM (Zero Server Audio Upload · provadia_whisper_models_v322)',
      summary: 'Single-threaded non-pthread whisper.cpp WASM speech transcription piped safely to an editable terminal command preview.',
      demoMode: 'FOCUS_EXHIBIT',
      focusSelector: '#provadiaComputerExhibitsHost',
      checkoutMode: 'FREE_CIVIC',
      checkoutUrl: '/computer/',
    },
    {
      id: 'COMP-EX-02',
      title: 'Top-3 Exhibit 2: TensorFlow.js Local MNIST Classifier',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · OFFLINE ML',
      status: 'OPERATIONAL_OFFLINE',
      priceLabel: '$0.00 · Self-Hosted (< 1 MB CNN · Airplane-Mode Proven)',
      contractRef: 'Local In-Browser TensorFlow.js (Apache-2.0 · Zero Cloud Inference)',
      summary: 'Draw a digit on desktop or phone touch canvas for instant offline CNN classification with zero tensor leaks.',
      demoMode: 'FOCUS_EXHIBIT',
      focusSelector: '#provadiaComputerExhibitsHost',
      checkoutMode: 'FREE_CIVIC',
      checkoutUrl: '/computer/',
    },
    {
      id: 'COMP-EX-03',
      title: 'Top-3 Exhibit 3: Gemma-2-2B Attribution Circuit Graph',
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'PROVADIA · CIRCUIT EXHIBIT',
      status: 'OPERATIONAL_OFFLINE',
      priceLabel: '$0.00 · Pre-Computed Static Graph (67/67 Real Labels)',
      contractRef: 'Offline Mechanistic Interpretability Exhibit (/computer/circuit_exhibit.html)',
      summary: 'Interactive pre-computed attribution graph viewer with 67 verified Neuronpedia feature labels and zero live server tracing.',
      demoMode: 'LINK',
      demoUrl: '/computer/circuit_exhibit.html',
      checkoutMode: 'FREE_CIVIC',
      checkoutUrl: '/computer/circuit_exhibit.html',
    },
  ]),
});

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function computeSha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text));
  if (globalThis.crypto && globalThis.crypto.subtle) {
    const hashBuf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return 'WEBCRYPTO_UNAVAILABLE_IN_CONTEXT';
}

export function detectShelfSurface(pathname = (typeof location !== 'undefined' ? location.pathname : '')) {
  const p = String(pathname || '').toLowerCase();
  if (p.includes('w01_eternal_archive')) return 'W01';
  if (p.includes('w06_software_factory')) return 'W06';
  if (p.includes('w19_global_merchant_alliance')) return 'W19';
  if (p.includes('w21_blockchain_world')) return 'W21';
  if (p.includes('w22_eternal_gallery_nfts')) return 'W22';
  if (p.includes('/computer')) return 'COMPUTER';
  return null;
}

function injectShelfStylesOnce() {
  if (typeof document === 'undefined' || document.getElementById('provadia-shelves-v45-style')) return;
  const style = document.createElement('style');
  style.id = 'provadia-shelves-v45-style';
  style.textContent = `
    .prv-shelf-wrap { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
    .prv-shelf-hdr { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #f4cc70; display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap; }
    .prv-shelf-card { background: rgba(10, 18, 30, 0.88); border: 1px solid rgba(236, 196, 106, 0.34); border-radius: 10px; padding: 10px; color: #e8f1fb; font-size: 12px; }
    .prv-shelf-card[data-ecosystem="ONEJOBKITS_STANDALONE"] { border-color: rgba(84, 236, 255, 0.45); }
    .prv-shelf-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; flex-wrap: wrap; }
    .prv-shelf-title { font-weight: 700; color: #fff5d6; font-size: 13px; }
    .prv-shelf-pill { font-size: 10px; padding: 2px 7px; border-radius: 999px; border: 1px solid rgba(244, 204, 112, 0.5); color: #f4cc70; background: rgba(244, 204, 112, 0.1); white-space: nowrap; }
    .prv-shelf-pill.ojk { border-color: rgba(84, 236, 255, 0.6); color: #54ecff; background: rgba(84, 236, 255, 0.12); }
    .prv-shelf-meta { font-size: 11px; color: #a7c2dc; margin: 5px 0 8px; line-height: 1.4; }
    .prv-shelf-actions { display: flex; flex-wrap: wrap; gap: 6px; }
    .prv-shelf-btn { cursor: pointer; font-size: 11px; font-weight: 600; padding: 6px 10px; border-radius: 7px; border: 1px solid rgba(236, 196, 106, 0.45); background: rgba(24, 34, 48, 0.92); color: #f7e7be; min-height: 32px; }
    .prv-shelf-btn:hover { background: rgba(236, 196, 106, 0.22); }
    .prv-shelf-btn.cyan { border-color: rgba(84, 236, 255, 0.55); color: #9ff6ff; }
    .prv-shelf-btn.gold { background: linear-gradient(135deg, #d8a74a, #9e6e1d); color: #110b04; border-color: #f6cf73; }
    .prv-shelf-modal-bg { position: fixed; inset: 0; z-index: 9999; background: rgba(4, 8, 16, 0.78); display: flex; align-items: center; justify-content: center; padding: 14px; backdrop-filter: blur(4px); }
    .prv-shelf-modal { width: min(540px, 100%); max-height: 88vh; overflow-y: auto; background: #0c1422; border: 1px solid rgba(244, 204, 112, 0.55); border-radius: 12px; padding: 16px; color: #ebf3fc; box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65); }
    .prv-shelf-modal h3 { margin: 0 0 8px; color: #f8dea0; font-size: 16px; }
    .prv-shelf-kv { font-size: 12px; margin: 5px 0; color: #c7daee; line-height: 1.45; overflow-wrap: anywhere; }
    .prv-shelf-box { margin-top: 10px; padding: 10px; border-radius: 8px; background: rgba(8, 14, 24, 0.9); border: 1px solid rgba(84, 236, 255, 0.28); font-family: ui-monospace, Consolas, monospace; font-size: 11px; color: #52f0b5; overflow-wrap: anywhere; }
  `;
  document.head.appendChild(style);
}

function openShelfModal(title, bodyHtml, onMount) {
  const existing = document.getElementById('provadia-shelf-modal-v45');
  if (existing) existing.remove();

  const bg = document.createElement('div');
  bg.id = 'provadia-shelf-modal-v45';
  bg.className = 'prv-shelf-modal-bg';
  bg.setAttribute('role', 'dialog');
  bg.setAttribute('aria-modal', 'true');
  bg.innerHTML = `
    <div class="prv-shelf-modal">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="prv-shelf-btn" id="prvShelfModalClose" aria-label="Close">Close ✕</button>
      </div>
      ${bodyHtml}
    </div>
  `;
  const close = () => {
    document.removeEventListener('keydown', onKey);
    bg.remove();
  };
  const onKey = (ev) => {
    if (ev.key === 'Escape') close();
  };
  bg.addEventListener('click', (ev) => {
    if (ev.target === bg) close();
  });
  bg.querySelector('#prvShelfModalClose')?.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(bg);
  if (typeof onMount === 'function') onMount(bg, close);
}

function handleInspect(item) {
  const sepNotice =
    item.ecosystem === 'ONEJOBKITS_STANDALONE'
      ? 'STRICT BRAND SEPARATION: OneJobKits is an independent standalone trade-tool brand and is NEVER blended with PROVADIA on-chain treasury or token rails.'
      : 'PROVADIA SOVEREIGN ECOSYSTEM: 100% non-custodial, zero Stripe/PayPal/card capture, zero house key custody.';

  openShelfModal(
    `Inspect · ${item.title}`,
    `
      <div class="prv-shelf-kv"><strong>Asset ID:</strong> <code>${escapeHtml(item.id)}</code> · <strong>Status:</strong> ${escapeHtml(item.status)}</div>
      <div class="prv-shelf-kv"><strong>Brand Fence:</strong> ${escapeHtml(item.ecosystemBadge)}</div>
      <div class="prv-shelf-kv"><strong>Pricing / Terms:</strong> ${escapeHtml(item.priceLabel)}</div>
      <div class="prv-shelf-kv"><strong>Contract / Provenance:</strong> <code>${escapeHtml(item.contractRef)}</code></div>
      <div class="prv-shelf-kv">${escapeHtml(item.summary)}</div>
      <div class="prv-shelf-kv" style="color:#ffbe5c;">${escapeHtml(sepNotice)}</div>
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="prv-shelf-btn cyan" id="prvVerifyRecordSha">Verify Record SHA-256 Locally</button>
        <a class="prv-shelf-btn" href="/support_panel.html" style="text-decoration:none;">Customer Support (Zero-Email Desk)</a>
      </div>
      <div class="prv-shelf-box" id="prvVerifyRecordOut">Click to compute local WebCrypto SHA-256 over this canonical shelf record (0 network calls).</div>
    `,
    (bg) => {
      bg.querySelector('#prvVerifyRecordSha')?.addEventListener('click', async () => {
        const out = bg.querySelector('#prvVerifyRecordOut');
        const canonical = JSON.stringify({ id: item.id, title: item.title, ecosystem: item.ecosystem, contractRef: item.contractRef });
        const hex = await computeSha256Hex(canonical);
        if (out) out.textContent = `SHA-256 (Local WebCrypto): ${hex}`;
      });
    }
  );
}

function handleTryDemo(item) {
  if (item.demoMode === 'LINK' && item.demoUrl) {
    window.location.href = item.demoUrl;
    return;
  }
  if (item.demoMode === 'FOCUS_EXHIBIT' && item.focusSelector) {
    const el = document.querySelector(item.focusSelector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
  }
  if (item.demoMode === 'INLINE_SHA256') {
    openShelfModal(
      `Live Offline Demo · ${item.title}`,
      `
        <div class="prv-shelf-kv">Enter any text to compute a genuine local WebCrypto SHA-256 provenance digest ($0.00, 0 network calls):</div>
        <input id="prvDemoHashIn" type="text" value="PROVADIA_V45_SHELF_RECORD" style="width:100%;padding:8px;border-radius:7px;border:1px solid #355070;background:#070d18;color:#fff;margin-top:6px;" />
        <button type="button" class="prv-shelf-btn gold" id="prvDemoHashRun" style="margin-top:8px;">Compute SHA-256</button>
        <div class="prv-shelf-box" id="prvDemoHashOut">Ready.</div>
      `,
      (bg) => {
        const run = async () => {
          const val = bg.querySelector('#prvDemoHashIn')?.value || '';
          const hex = await computeSha256Hex(val);
          const out = bg.querySelector('#prvDemoHashOut');
          if (out) out.textContent = `SHA-256: ${hex}`;
        };
        bg.querySelector('#prvDemoHashRun')?.addEventListener('click', run);
        run();
      }
    );
    return;
  }
  if (item.demoMode === 'INLINE_SPLIT8020') {
    openShelfModal(
      `Live Demo · ${item.title}`,
      `
        <div class="prv-shelf-kv">Deterministic 80/20 on-chain merchant split simulator (ProvadiaMerchantCommerce · Chain 777111):</div>
        <input id="prvSplitIn" type="number" min="1" value="1000" style="width:100%;padding:8px;border-radius:7px;border:1px solid #355070;background:#070d18;color:#fff;margin-top:6px;" />
        <button type="button" class="prv-shelf-btn gold" id="prvSplitRun" style="margin-top:8px;">Calculate 80/20 Split</button>
        <div class="prv-shelf-box" id="prvSplitOut">1,000.00 PRV -> Merchant: 800.00 PRV (80%) | House Treasury: 200.00 PRV (20%) · signAllowed: false</div>
      `,
      (bg) => {
        const run = () => {
          const v = Number(bg.querySelector('#prvSplitIn')?.value);
          const out = bg.querySelector('#prvSplitOut');
          if (!Number.isFinite(v) || v <= 0) {
            if (out) out.textContent = 'Enter a valid positive PRV amount.';
            return;
          }
          if (out) out.textContent = `${v.toFixed(2)} PRV -> Merchant: ${(v * 0.8).toFixed(2)} PRV (80%) | House Treasury: ${(v * 0.2).toFixed(2)} PRV (20%) · Preview Only (signAllowed: false)`;
        };
        bg.querySelector('#prvSplitRun')?.addEventListener('click', run);
      }
    );
    return;
  }
  openShelfModal(
    `Interactive Preview · ${item.title}`,
    `<div class="prv-shelf-box">${escapeHtml(item.demoNote || item.summary)}</div>`
  );
}

function handlePayOrContract(item) {
  const isOjk = item.ecosystem === 'ONEJOBKITS_STANDALONE';
  const isReadOnly = item.checkoutMode === 'READ_ONLY_EXHIBITION';
  const actionLabel = isReadOnly
    ? 'Open Read-Only Solscan / Coin View'
    : item.checkoutMode === 'MINT_RAIL'
      ? 'Open WA03 Living Mint Non-Custodial Rail →'
      : isOjk
        ? 'Open Standalone OneJobKits Desk →'
        : 'Open Non-Custodial Contract / Wallet Door →';

  openShelfModal(
    `Pay with PROVADIA / Contract · ${item.title}`,
    `
      <div class="prv-shelf-kv"><strong>Settlement Fence:</strong> ${escapeHtml(isOjk ? 'ONEJOBKITS STANDALONE (Strictly Separated from PROVADIA)' : 'PROVADIA NON-CUSTODIAL CONTRACT RAIL')}</div>
      <div class="prv-shelf-kv"><strong>Terms:</strong> ${escapeHtml(item.priceLabel)}</div>
      <div class="prv-shelf-kv"><strong>Target Contract / Surface:</strong> <code>${escapeHtml(item.contractRef)}</code></div>
      <div class="prv-shelf-box">NON-CUSTODIAL GUARD ACTIVE: signAllowed=false inside shelf preview · Zero Stripe/PayPal/card · Zero seed phrases · Zero automated transaction broadcast.</div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
        <a class="prv-shelf-btn gold" href="${escapeHtml(item.checkoutUrl || '/wallet.html')}" style="text-decoration:none;">${escapeHtml(actionLabel)}</a>
        <a class="prv-shelf-btn" href="/support_panel.html" style="text-decoration:none;">Contact Customer Support</a>
      </div>
    `
  );
}

export function mountSoftwareShelvesV45(hostEl, explicitSurface = null) {
  if (typeof document === 'undefined') return { mounted: false, count: 0 };
  const surface = explicitSurface || detectShelfSurface();
  let items = surface ? (SHELF_CATALOG_V45[surface] || []) : [];

  if (surface === 'W21') {
    const prod940 = CERTIFIED_LIVING_SOFTWARES_25.find((s) => s.legacyTag === '#940') || CERTIFIED_LIVING_SOFTWARES_25[19];
    items = [{
      id: prod940.id,
      title: `${prod940.legacyTag} ${prod940.title}`,
      ecosystem: 'PROVADIA_SOVEREIGN',
      ecosystemBadge: 'W21 CHAIN-IN-A-BOX + 23 SKINS',
      status: 'CERTIFIED_LIVING_SOFTWARE',
      priceLabel: `$${prod940.usdPrice} USD · Coin/Contracts -20%: $${(prod940.usdPrice * 0.8).toFixed(2)}`,
      contractRef: 'Chain 777111 · 22 Sealed Contracts + PROVADIA Coin in 23 Living Skins',
      summary: `${prod940.category} · Complete Sovereign Blockchain & 23 Living Skins Workbench.`,
      demoMode: 'LINK',
      demoUrl: '/contracts_22.html',
      usdPrice: prod940.usdPrice,
      kind: 'certified_software',
    }];
  } else if (surface === 'W06') {
    const certCards = CERTIFIED_LIVING_SOFTWARES_25
      .filter((s) => !isRetiredCommodityId(s.id) && !isRetiredCommodityId(s.legacyTag))
      .map((s) => ({
        id: s.id,
        title: `${s.legacyTag ? s.legacyTag + ' ' : ''}${s.title}`,
        ecosystem: 'PROVADIA_SOVEREIGN',
        ecosystemBadge: `25 CERTIFIED · ${s.category}`,
        status: 'CERTIFIED_LIVING_SOFTWARE',
        priceLabel: `$${s.usdPrice} USD · Coin/Contracts -20%: $${(s.usdPrice * 0.8).toFixed(2)}`,
        contractRef: '4-Rail Verified Settlement (Stripe / PayPal / Coin -20% / 22 Contracts -20%)',
        summary: `World ${s.world} Living Instrument Software · Zero retired #503–#650 commodities.`,
        demoMode: 'LINK',
        demoUrl: s.launchPath || '/ha_e01/',
        usdPrice: s.usdPrice,
        kind: 'certified_software',
      }));
    items = [...items, ...certCards];
  }
  if (!items || !items.length) return { mounted: false, surface, count: 0 };

  injectShelfStylesOnce();
  const target =
    hostEl ||
    document.getElementById('provadiaSoftwareShelfHost') ||
    document.getElementById('drawerWorld') ||
    document.getElementById('provadia-23-living-skins-host') ||
    document.getElementById('provadiaComputerExhibitsHost') ||
    document.body;
  if (!target) return { mounted: false, surface, count: 0 };

  const existing = target.querySelector('[data-provadia-shelves-v45="true"]');
  if (existing) existing.remove();

  const wrap = document.createElement('section');
  wrap.className = 'prv-shelf-wrap';
  wrap.setAttribute('data-provadia-shelves-v45', 'true');
  wrap.setAttribute('data-shelf-surface', surface);
  wrap.setAttribute('aria-label', `PROVADIA ${surface} Interactive Software & Asset Shelves`);

  wrap.innerHTML = `
    <div class="prv-shelf-hdr">
      <span>INTERACTIVE ${escapeHtml(surface)} SHELVES (v45)</span>
      <span style="font-size:10px;color:#54ecff;">PROVADIA ≠ ONEJOBKITS · ZERO CUSTODY</span>
    </div>
  `;

  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'prv-shelf-card';
    card.setAttribute('data-shelf-item-id', item.id);
    card.setAttribute('data-ecosystem', item.ecosystem);
    const pillClass = item.ecosystem === 'ONEJOBKITS_STANDALONE' ? 'prv-shelf-pill ojk' : 'prv-shelf-pill';
    card.innerHTML = `
      <div class="prv-shelf-top">
        <div class="prv-shelf-title">${escapeHtml(item.title)}</div>
        <span class="${pillClass}">${escapeHtml(item.ecosystemBadge)}</span>
      </div>
      <div class="prv-shelf-meta">
        <div>${escapeHtml(item.summary)}</div>
        <div style="margin-top:4px;color:#f4cc70;"><strong>${escapeHtml(item.priceLabel)}</strong></div>
      </div>
      <div class="prv-shelf-actions">
        <button type="button" class="prv-shelf-btn" data-shelf-action="inspect">Inspect</button>
        <button type="button" class="prv-shelf-btn cyan" data-shelf-action="demo">Try Demo</button>
        <button type="button" class="prv-shelf-btn gold" data-shelf-action="checkout">Pay with PROVADIA / Contract</button>
      </div>
    `;
    card.querySelector('[data-shelf-action="inspect"]')?.addEventListener('click', () => handleInspect(item));
    card.querySelector('[data-shelf-action="demo"]')?.addEventListener('click', () => handleTryDemo(item));
    card.querySelector('[data-shelf-action="checkout"]')?.addEventListener('click', () => {
      if (item.kind === 'certified_software' && Number(item.usdPrice || 0) > 0) {
        openCheckout4RailModal({
          id: item.id,
          title: item.title,
          kind: 'certified_software',
          usdPrice: Number(item.usdPrice),
        });
      } else {
        handlePayOrContract(item);
      }
    });
    wrap.appendChild(card);
  }

  target.appendChild(wrap);
  return { mounted: true, surface, count: items.length };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_SOFTWARE_SHELVES_V45 = {
    version: PROVADIA_SHELVES_VERSION,
    catalog: SHELF_CATALOG_V45,
    detectShelfSurface,
    mountSoftwareShelvesV45,
  };
  const autoBoot = () => {
    const surface = detectShelfSurface();
    if (surface) mountSoftwareShelvesV45(null, surface);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoBoot, { once: true });
  } else {
    autoBoot();
  }
}
