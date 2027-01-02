/* PROVADIA Sovereign Glass v5.0.5 (Block #39 — Founder Same-Night Add-Ons 1, 2 & 3)
 * File: /root/provadia-forge/assets/provadia_v505_platform_mirrors_and_book_docs.js
 *
 * 1. Renders a dedicated Website Mirror Panel for EVERY platform wired to the system (11 platforms total,
 *    including SOLANA / JUPITER on the Phantom side + all 10 US exchange venues):
 *      - How much money sits on that platform (`$`), read directly from the platform / Solana chain + Jupiter itself.
 *      - How much we are up or down on that platform's money — in DOLLARS (`+$X.XX` / `-$X.XX`) AND in PERCENT (`+X.XX%` / `-X.XX%`).
 *      - Kept current automatically every 25s (strictly READ and SHOW only — 0 orders placed, frozen $100 PAPER book & Streams 1/3/4 untouched).
 * 2. Renders the Drive Vault Proof-Block Documentation & Live Book Google Sheet bar:
 *      - Shows total sealed SHA-256 Proof Blocks across every connection panel, key placement, verification result, and every fill in the book.
 *      - Direct button to open the Live Book Google Sheet (every fill in order, kept current as trades happen).
 *
 * Zero Math.random(), zero secrets exposed, zero PRV supply numbers. A PROVADIA Production.
 */
(function () {
  'use strict';

  const V505_API =
    typeof API_BASE === 'string' && API_BASE
      ? API_BASE
      : /(^|\.)provadiacoin\.com$/.test(window.location.hostname) ||
        window.location.hostname.endsWith('.github.io')
      ? 'https://api.provadiacoin.com'
      : '';

  const MIRROR_UI_STATE = {
    latestDoc: null,
    refreshing: false,
  };
  window.__V505_PLATFORM_MIRRORS_UI_STATE = MIRROR_UI_STATE;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureTerminalMirrorsSection() {
    const isBossStandalone = /\/boss(\/|$)/.test(window.location.pathname);
    if (isBossStandalone) return null;

    let sec = document.getElementById('v505LivePlatformMirrorsSection');
    if (sec) return sec;

    const usCopySec = document.getElementById('v503UsVenuesLiveCopySection');
    const paper100Sec = document.getElementById('v480ThousandDollar14DayTestSection');
    const fallbackAnchor = document.getElementById('streamsGrid')?.closest('section.streams-wrap');

    sec = document.createElement('section');
    sec.id = 'v505LivePlatformMirrorsSection';
    sec.className = 'streams-wrap';
    sec.style.cssText =
      'margin-top:14px;margin-bottom:14px;padding:14px;border-radius:14px;border:2px solid rgba(46,229,157,0.72);' +
      'background:linear-gradient(145deg,#050b13,#091423);box-shadow:0 16px 40px rgba(0,0,0,0.72)';
    sec.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div>` +
      `<span class="badge green" id="v505MirrorsTopBadge">LIVE PLATFORM MIRROR PANELS &bull; ALL 11 PLATFORMS INCL. SOLANA / JUPITER (PHANTOM) &bull; READ &amp; SHOW ONLY</span>` +
      `<h2 style="font-size:14.5px;color:#ffe69e;margin-top:5px">MIRRORED PLATFORM BALANCES &amp; P&amp;L ($ AND %) + DRIVE VAULT PROOF BLOCKS &amp; LIVE BOOK GOOGLE SHEET</h2>` +
      `</div>` +
      `<button type="button" onclick="window.refreshPlatformMirrorsAndBookDocsV505(true, true)" style="padding:5px 12px;border-radius:8px;border:1px solid rgba(46,229,157,0.65);background:rgba(46,229,157,0.14);color:#9ef7cf;font-size:11px;font-weight:800;cursor:pointer">Refresh Live Platform Reads</button>` +
      `</div>` +
      `<div id="v505MirrorsBody" style="margin-top:10px;font-size:11.5px;color:#9aa7bc">Reading live balances directly from Solana/Jupiter and connected US platforms...</div>`;

    if (usCopySec && usCopySec.parentNode) {
      usCopySec.parentNode.insertBefore(sec, usCopySec);
    } else if (paper100Sec && paper100Sec.parentNode) {
      paper100Sec.parentNode.insertBefore(sec, paper100Sec.nextSibling);
    } else if (fallbackAnchor && fallbackAnchor.parentNode) {
      fallbackAnchor.parentNode.insertBefore(sec, fallbackAnchor);
    }
    return sec;
  }

  function ensureUnlockedBossMirrorsMount() {
    const bossState = window.__V500_BOSS_CREATION_STATE;
    const existing = document.getElementById('v505BossUnlockedMirrorsHost');
    if (!bossState || !bossState.sessionAuthenticatedAsBoss) {
      if (existing) existing.remove();
      return null;
    }
    const bossDesk = document.querySelector('#bossDedicatedCreationCard [data-v503-boss-us-vault-desk]');
    if (!bossDesk) return null;
    if (existing) return existing;

    const host = document.createElement('div');
    host.id = 'v505BossUnlockedMirrorsHost';
    host.setAttribute('data-v505-boss-mirrors-host', 'true');
    host.style.cssText =
      'margin-top:12px;padding:12px;border-radius:12px;background:#040912;border:1.5px solid rgba(46,229,157,0.58)';
    bossDesk.appendChild(host);
    return host;
  }

  function buildSinglePlatformMirrorCardHtml(p) {
    const isSolJup = p.platformId === 'SOLANA_JUPITER_PHANTOM';
    const liveOk = p.liveReadOk === true;
    const borderCol = liveOk
      ? 'rgba(46,229,157,0.78)'
      : p.keyPlaced
      ? 'rgba(255,107,122,0.62)'
      : 'rgba(245,200,91,0.34)';
    const pillBorder = liveOk ? 'rgba(46,229,157,0.78)' : p.keyPlaced ? 'rgba(255,107,122,0.75)' : 'rgba(255,255,255,0.2)';
    const pillBg = liveOk ? 'rgba(46,229,157,0.16)' : p.keyPlaced ? 'rgba(255,107,122,0.15)' : 'rgba(255,255,255,0.06)';
    const pillFg = liveOk ? '#9ef7cf' : p.keyPlaced ? '#ffb3be' : '#b2bfd2';

    const upDownVal = Number(p.upDownUsd || 0);
    const pnlCol = !liveOk ? '#8e9cb2' : upDownVal > 0 ? '#2ee59d' : upDownVal < 0 ? '#ff6b7a' : '#ffe69e';
    const pnlBg = !liveOk
      ? 'rgba(255,255,255,0.04)'
      : upDownVal > 0
      ? 'rgba(46,229,157,0.14)'
      : upDownVal < 0
      ? 'rgba(255,107,122,0.14)'
      : 'rgba(245,200,91,0.1)';

    return (
      `<div data-v505-platform-mirror-card="${esc(p.platformId)}" data-live-read="${liveOk ? 'true' : 'false'}" ` +
      `style="padding:11px 12px;border-radius:11px;background:#050811;border:1.5px solid ${borderCol};display:flex;flex-direction:column;justify-content:space-between;gap:7px">` +
      `<div>` +
      `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;flex-wrap:wrap;margin-bottom:5px">` +
      `<div>` +
      `<strong style="font-size:12.5px;letter-spacing:0.05em;color:${isSolJup ? '#8ce2ff' : '#ffe69e'}">${esc(p.platformLabel)}</strong>` +
      `<div style="font-size:9.3px;color:#8e9cb2">Streams: ${esc((p.streamsServed || []).join(', '))}</div>` +
      `</div>` +
      `<span style="padding:2px 8px;border-radius:999px;border:1px solid ${pillBorder};background:${pillBg};color:${pillFg};font-size:9.3px;font-weight:800;white-space:nowrap">${esc(p.readStatusLabel)}</span>` +
      `</div>` +
      `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;padding:7px 9px;border-radius:8px;background:#03060c;border:1px solid rgba(255,255,255,0.07);margin-bottom:6px">` +
      `<div>` +
      `<div style="font-size:9px;color:#8e9cb2;font-weight:700;letter-spacing:0.04em">MONEY ON PLATFORM</div>` +
      `<div data-v505-mirror-money="${esc(p.platformId)}" style="font-size:17px;font-weight:900;font-family:monospace;color:${liveOk ? '#f5f8ff' : '#8e9cb2'}">${esc(p.moneyOnPlatformFormatted)}</div>` +
      `</div>` +
      `<div style="text-align:right">` +
      `<div style="font-size:9px;color:#8e9cb2;font-weight:700;letter-spacing:0.04em">UP / DOWN ($ &amp; %)</div>` +
      `<div data-v505-mirror-updown="${esc(p.platformId)}" style="display:inline-block;margin-top:1px;padding:2px 7px;border-radius:6px;background:${pnlBg};color:${pnlCol};font-size:12px;font-weight:900;font-family:monospace">${esc(p.upDownDollarsFormatted)} (${esc(p.upDownPercentFormatted)})</div>` +
      `</div>` +
      `</div>` +
      `<div style="font-size:9.7px;color:#c9d6e8;line-height:1.36;word-break:break-word">${esc(p.holdingsSummary || '—')}</div>` +
      `</div>` +
      `<div style="padding-top:5px;border-top:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;font-size:9px;color:#8896ab">` +
      `<span>Baseline: <strong>${esc(p.baselineFormatted || '—')}</strong></span>` +
      `<span>${p.lastReadAtUtc ? 'Read ' + esc(String(p.lastReadAtUtc).slice(11, 19)) + ' UTC' : esc(p.readSourceLabel)}</span>` +
      `</div>` +
      `</div>`
    );
  }

  function buildMirrorsAndDocsInnerMarkup(d) {
    const agg = d.aggregateMirroredPlatforms || {};
    const docs = d.documentationAndLiveBookSheet || {};
    const cats = docs.proofBlocksByCategory || {};
    const platforms = Array.isArray(d.platforms11) ? d.platforms11 : [];
    const sheetUrl = docs.liveBookGoogleSheetUrl || '';
    const allFillsCsvUrl =
      docs.liveCloudAutoFeedCsvUrls?.allFillsInOrderCsv ||
      V505_API + '/api/quant/v505/book/all-fills-in-order.csv';

    const sheetButtonsHtml =
      (sheetUrl
        ? `<a data-v505-live-book-sheet-link="true" href="${esc(sheetUrl)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:8px;background:linear-gradient(135deg,#2ee59d,#f5c85b);color:#101408;font-weight:900;font-size:11px;text-decoration:none;letter-spacing:0.03em">OPEN LIVE BOOK GOOGLE SHEET (EVERY FILL IN ORDER) &rarr;</a>`
        : '') +
      `<a href="${esc(allFillsCsvUrl)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:8px;border:1px solid rgba(245,200,91,0.55);background:rgba(245,200,91,0.12);color:#ffe69e;font-weight:800;font-size:10.5px;text-decoration:none">All Fills CSV (${Number(cats.bookTradeFills || 0).toLocaleString()} Fills) &darr;</a>`;

    const tipShort = docs.tipProofBlockSha256
      ? `${docs.tipProofBlockSha256.slice(0, 14)}...${docs.tipProofBlockSha256.slice(-8)}`
      : 'SEALED';

    const zl = d.zeroLockStandingOrder || {
      behindTheZero: true,
      greenConnectionsCount: 0,
      totalLivePlatformsCount: 10,
      allTimeOrdersPlacedCount: 0,
      liveDollarsMovedFormatted: '$0.00',
    };
    const zeroLockBannerHtml =
      `<div data-v505-zero-lock-banner="true" style="margin-bottom:10px;padding:9px 12px;border-radius:10px;background:#12080b;border:1.5px solid rgba(255,92,108,0.72);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:11.2px">` +
      `<div style="color:#ffd6dc"><strong style="color:#ff8e9b;letter-spacing:0.04em">STANDING ORDER — THE ZERO LOCK (${zl.behindTheZero ? 'EXCHANGE KEY SLOTS LOCKED BEHIND ZERO' : 'FOUNDER DEPLOYED'}):</strong> Solana / Jupiter is CONNECTED (live quote, Phantom sign only); exchange API-key slots stay behind zero until Founder deploys.</div>` +
      `<div style="font-family:monospace;font-weight:900;color:#ffe69e;font-size:11.5px">` +
      `SOLANA / JUPITER: <span style="color:#2ee59d">CONNECTED (LIVE QUOTE)</span> &bull; ` +
      `EXCHANGE KEY SLOTS GREEN: <span style="color:${zl.greenConnectionsCount === 0 ? '#ff6b7a' : '#2ee59d'}">${zl.greenConnectionsCount} / ${zl.totalLivePlatformsCount || 10}</span> &bull; ` +
      `ALL-TIME ORDERS: <span style="color:#ffe69e">${zl.allTimeOrdersPlacedCount}</span> &bull; ` +
      `LIVE DOLLARS MOVED: <span style="color:#ffe69e">${esc(zl.liveDollarsMovedFormatted || '$0.00')}</span>` +
      `</div>` +
      `</div>`;

    return (
      zeroLockBannerHtml +
      `<div data-v505-docs-and-sheet-bar="true" style="margin-bottom:10px;padding:10px 12px;border-radius:10px;background:#040811;border:1.5px solid rgba(245,200,91,0.55);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div style="font-size:10.8px;color:#e7effb;line-height:1.45">` +
      `<strong style="color:#ffe69e">DRIVE VAULT PROOF BLOCKS &amp; LIVE BOOK GOOGLE SHEET:</strong> ` +
      `Sealed Proof Blocks: <strong style="color:#2ee59d">${Number(docs.totalProofBlocksSealed || 0).toLocaleString()}</strong> ` +
      `(<span style="color:#9ef7cf">${cats.connectionPanels || 11} Platform Panels</span> &bull; ` +
      `<span style="color:#ffe69e">${cats.keyPlacements || 0} Key Placements</span> &bull; ` +
      `<span style="color:#9ef7cf">${cats.verificationResults || 0} Verifications</span> &bull; ` +
      `<span style="color:#5ad4ff">${Number(cats.bookTradeFills || 0).toLocaleString()} Ordered Book Fills</span>) ` +
      `&bull; Chain Tip SHA-256: <code style="color:#ffe69e">${esc(tipShort)}</code>` +
      `</div>` +
      `<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">${sheetButtonsHtml}</div>` +
      `</div>` +

      `<div data-v505-aggregate-mirror-strip="true" style="margin-bottom:10px;padding:8px 12px;border-radius:9px;background:#060d18;border:1px solid rgba(46,229,157,0.42);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:11px">` +
      `<div><strong style="color:#9ef7cf">ALL 11 MIRRORED PLATFORMS (INCL. SOLANA / JUPITER PHANTOM):</strong> Live-Reading Now: <strong>${agg.liveReadingPlatformsCount || 0} / ${agg.totalPlatformsMirroredCount || 11}</strong> &bull; Awaiting Key / Auth: <strong>${agg.awaitingKeyOrAuthPlatformsCount || 0}</strong></div>` +
      `<div style="font-family:monospace;font-size:12px">TOTAL LIVE MIRRORED MONEY: <strong style="color:#ffffff">${esc(agg.totalMoneyAcrossLiveReadPlatformsFormatted || '$0.00')}</strong> &bull; TOTAL UP / DOWN: <strong style="color:${Number(agg.totalUpDownDollarsUsd || 0) >= 0 ? '#2ee59d' : '#ff6b7a'}">${esc(agg.totalUpDownDollarsFormatted || '+$0.00')} (${esc(agg.totalUpDownPercentFormatted || '+0.00%')})</strong></div>` +
      `</div>` +

      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:9px">` +
      platforms.map(buildSinglePlatformMirrorCardHtml).join('') +
      `</div>`
    );
  }

  function syncTerminalHeaderSolanaLiveReadoutV505(d) {
    if (!d || !Array.isArray(d.platforms11)) return;
    const solPanel = d.platforms11.find((p) => p.platformId === 'SOLANA_JUPITER_PHANTOM');
    if (!solPanel) return;
    const badgeEl = document.getElementById('phantomBadge');
    const totalEl = document.getElementById('walletTotalReadout');
    const breakEl = document.getElementById('walletBreakdownReadout');
    const hasCustomBrowserPhantom = Boolean(window.STATE && window.STATE.connectedPhantomPubkey);
    if (solPanel.liveReadOk) {
      if (badgeEl && !hasCustomBrowserPhantom) {
        badgeEl.textContent = 'SOLANA LIVE QUOTE CONNECTED';
        badgeEl.className = 'badge green';
      }
      const totStr = solPanel.moneyOnPlatformFormatted || '$0.00';
      const prefix = String(solPanel.holdingsSummary || '').split(' • ')[0];
      const brkStr = solPanel.headerBreakdownText || (prefix ? `(${prefix})` : '');
      window.__LATEST_LIVE_PHANTOM_TOTAL_TEXT = totStr;
      window.__LATEST_LIVE_PHANTOM_BREAKDOWN_TEXT = brkStr;
      if (totalEl) totalEl.textContent = totStr;
      if (breakEl && brkStr) breakEl.textContent = brkStr;
    } else {
      if (badgeEl && !hasCustomBrowserPhantom) {
        badgeEl.textContent = 'SOLANA LIVE QUOTE RETRYING';
      }
      if (totalEl) totalEl.textContent = '$0.00';
      if (breakEl) breakEl.textContent = '(Live Solana RPC read temporarily unavailable — 0 fabricated numbers)';
    }
  }

  function renderPlatformMirrorsAndBookDocsV505(d, bypassFreeze) {
    if (!d || !d.ok) return;
    if (!bypassFreeze && window.__V501_FREEZE_PINNED_RENDER === true && window.__V505_MIRRORS_INITIAL_RENDER_DONE === true) {
      return;
    }
    MIRROR_UI_STATE.latestDoc = d;
    syncTerminalHeaderSolanaLiveReadoutV505(d);
    const html = buildMirrorsAndDocsInnerMarkup(d);

    const termSec = ensureTerminalMirrorsSection();
    if (termSec) {
      const bodyEl = document.getElementById('v505MirrorsBody');
      if (bodyEl) bodyEl.innerHTML = html;
    }

    const bossHost = ensureUnlockedBossMirrorsMount();
    if (bossHost) {
      bossHost.innerHTML =
        `<div style="font-weight:800;color:#2ee59d;font-size:12px;margin-bottom:8px;letter-spacing:0.04em">LIVE PLATFORM MIRROR PANELS (ALL 11 PLATFORMS INCL. SOLANA / JUPITER &bull; MONEY ON PLATFORM + UP/DOWN IN $ AND %)</div>` +
        html;
    }

    window.__V505_MIRRORS_INITIAL_RENDER_DONE = true;
  }

  async function fetchPlatformMirrorsAndBookDocsV505(forceRefresh, bypassFreeze) {
    ensureTerminalMirrorsSection();
    try {
      const qs = forceRefresh ? '?refresh=1' : '';
      const r = await fetch(`${V505_API}/api/quant/v505/platforms/mirrors-and-book-docs${qs}`);
      if (!r.ok) return null;
      const d = await r.json();
      if (d && d.ok) renderPlatformMirrorsAndBookDocsV505(d, bypassFreeze);
      return d;
    } catch {
      return null;
    }
  }

  window.refreshPlatformMirrorsAndBookDocsV505 = fetchPlatformMirrorsAndBookDocsV505;
  window.__renderBossUnlockedMirrorsV505 = function () {
    if (MIRROR_UI_STATE.latestDoc) {
      renderPlatformMirrorsAndBookDocsV505(MIRROR_UI_STATE.latestDoc, true);
    } else {
      fetchPlatformMirrorsAndBookDocsV505(false, true);
    }
  };

  function bootMirrorsV505() {
    ensureTerminalMirrorsSection();
    fetchPlatformMirrorsAndBookDocsV505(false, false);
    setInterval(function () {
      if (!document.hidden && !window.__V501_PAUSE_CLIENT_POLL) {
        fetchPlatformMirrorsAndBookDocsV505(false, false);
      }
    }, 25_000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootMirrorsV505);
  } else {
    bootMirrorsV505();
  }
})();
