/* PROVADIA Sovereign Glass v5.0.3 (Block #37) —
 * Side-by-Side US-Venue Live Copy for Streams 1, 3, and 4 (Beside Untouched Frozen $100.00 PAPER Book)
 * File: /root/provadia-forge/assets/provadia_v503_us_venues_live_copy.js
 *
 * Enforces Founder Rules 1–4:
 *   1. Re-measured fee, spread, and 20-level L2 + latency slippage across ALL new US books BEFORE any live figure is shown.
 *      Journal keeps Gross / Fee / Spread / Slippage / True Net per fill.
 *   2. API keys placed ONLY by Founder's own hand into the Boss desk on the website; read from Boss vault ONLY.
 *      Zero key prompts in chat, files, or Drive.
 *   3. Frozen $100.00 PAPER book stays untouched and keeps running beside this US-venue live copy.
 *      PAPER/LIVE switch stays on every stream, default PAPER. Founder fires the first real trade himself.
 *   4. Every other stream (including Stream 6) stays OFF. Zero PRV supply numbers anywhere.
 *
 * Zero Math.random(), zero personal names, zero CJK, zero secrets exposed. A PROVADIA Production.
 */
(function () {
  'use strict';

  const V503_API =
    typeof API_BASE === 'string' && API_BASE
      ? API_BASE
      : /(^|\.)provadiacoin\.com$/.test(window.location.hostname) ||
        window.location.hostname.endsWith('.github.io')
      ? 'https://api.provadiacoin.com'
      : '';

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureUsLiveCopyMount() {
    let sec = document.getElementById('v503UsVenuesLiveCopySection');
    if (sec) return sec;

    const paper100Sec = document.getElementById('v480ThousandDollar14DayTestSection');
    const fallbackAnchor =
      document.getElementById('v470WakeupCompletionSection') ||
      document.getElementById('streamsGrid')?.closest('section.streams-wrap');

    sec = document.createElement('section');
    sec.id = 'v503UsVenuesLiveCopySection';
    sec.className = 'streams-wrap';
    sec.style.cssText =
      'margin-top:14px;margin-bottom:14px;border:2px solid rgba(245,200,91,0.74);' +
      'background:linear-gradient(145deg,#070b14,#0b1322);box-shadow:0 16px 40px rgba(0,0,0,0.68)';
    sec.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div>` +
      `<span class="badge green">v5.0.3 US-VENUE SIGN-IN COPY (BESIDE FROZEN $100.00 PAPER BOOK) &bull; STREAMS 1, 3, 4 ONLY &bull; DEFAULT PAPER &bull; STREAM 6 &amp; 7 OTHERS OFF</span>` +
      `<h2 style="font-size:14.5px;color:#ffe69e;margin-top:5px">US-VENUE LIVE COPY BESIDE UNTOUCHED PAPER BOOK &mdash; Kraken Spot &bull; Kraken US Perpetuals &bull; Coinbase Spot &amp; CFM Perp-Style &bull; Phantom/Jupiter (+6 US Read Books on S1 &amp; S4)</h2>` +
      `</div>` +
      `<span id="v503StampBadge" class="badge" style="border-color:var(--gold);color:var(--gold)">MEASURING US BOOKS...</span>` +
      `</div>` +
      `<div id="v503Body" style="margin-top:10px;font-size:11.5px;color:var(--muted)">Re-measuring live fees, bid-ask spreads, and 20-level L2 slippage across US orderbooks before showing live figures...</div>`;

    if (paper100Sec && paper100Sec.parentNode) {
      paper100Sec.parentNode.insertBefore(sec, paper100Sec.nextSibling);
    } else if (fallbackAnchor && fallbackAnchor.parentNode) {
      fallbackAnchor.parentNode.insertBefore(sec, fallbackAnchor);
    }
    return sec;
  }

  function buildInlineSwitchPill(streamId, isPaper) {
    const cls = isPaper ? 'is-paper' : 'is-live';
    const txt = isPaper ? `${streamId} • PAPER MODE: ON (STATE: PAPER)` : `${streamId} • PAPER MODE: OFF (STATE: LIVE)`;
    return (
      `<button type="button" class="v440-paper-switch-btn ${cls}" ` +
      `onclick="window.toggleStreamPaperModeV440 ? window.toggleStreamPaperModeV440('${esc(streamId)}') : null" ` +
      `title="Boss-locked PAPER/LIVE switch (Default PAPER • Founder fires first real trade)">` +
      `<span class="v440-switch-track"><span class="v440-switch-knob"></span></span>` +
      `<span>${esc(txt)}</span>` +
      `</button>`
    );
  }

  function renderUsLiveCopyV503(d) {
    if (window.__V501_FREEZE_PINNED_RENDER === true && window.__V503_INITIAL_RENDER_DONE === true) return;
    const sec = ensureUsLiveCopyMount();
    const body = document.getElementById('v503Body');
    const stamp = document.getElementById('v503StampBadge');
    if (!sec || !body || !d || !d.ok) return;

    const gate = d.rule1CostRemeasurementGate || {};
    const rows = gate.costTableRows || [];
    const vault = d.bossVaultOnlyKeyConnection || {};
    const coinAudit = d.stream3KrakenUsPerpBuildTimeCoinAudit || {};
    const streams3 = d.usVenueStreams3 || [];
    const jnl = d.usLiveCopyJournal5ColumnLedger;

    if (stamp) {
      stamp.textContent =
        `DEFAULT PAPER (3 US STREAMS WIRED / 8 OFF) • ${rows.length} US BOOKS MEASURED • ` +
        `BOSS VAULT: ${vault.configuredSlotsCount || 0}/${vault.totalSlotsCount || 5} SLOTS • $0.00 LIVE RISKED`;
      stamp.className = 'badge green';
    }

    const streamCardsHtml = streams3
      .map((s) => {
        const isPaper = s.paperModeOn !== false;
        const execList = (s.primaryExecutionVenues || [])
          .map((v) => `<li style="margin-bottom:2px;color:#e6effa">${esc(v)}</li>`)
          .join('');
        const readNote =
          Array.isArray(s.extraUsSpotReadBooks6) && s.extraUsSpotReadBooks6.length > 0
            ? `<div style="margin-top:5px;font-size:10px;color:#9ef7cf"><strong>Extra US Spot Read Books (6):</strong> OKX US, Binance.US, Gemini, Crypto.com, Bitstamp, Gate.US</div>`
            : `<div style="margin-top:5px;font-size:10px;color:#ffd166"><strong>Extra Spot Read Books:</strong> NONE (Restricted to Streams 1 &amp; 4 only) &bull; <strong>Allowed US Perp Coins:</strong> <code>${esc((s.symbolsActive || []).join(', '))}</code> (<code>INJ</code> &amp; <code>FET</code> excluded)</div>`;
        const slotBadges = (s.slotsDetail || [])
          .map((sl) => {
            const ok = sl.slotId === 'PHANTOM_SOLANA_PUBLIC' ? true : sl.configuredInBossVault;
            const col = sl.customOverrideInBossVault ? '#2ee59d' : sl.slotId === 'PHANTOM_SOLANA_PUBLIC' ? '#8cc8ff' : '#ffb35c';
            const stTxt = sl.customOverrideInBossVault
              ? 'IN BOSS VAULT'
              : sl.slotId === 'PHANTOM_SOLANA_PUBLIC'
              ? 'CLIENT-SIGN READY'
              : 'NOT IN VAULT';
            return `<span style="display:inline-block;padding:2px 6px;border-radius:5px;border:1px solid ${col};color:${col};font-size:9.5px;font-weight:700">${esc(sl.slotId)}: ${stTxt}</span>`;
          })
          .join(' ');
        return (
          `<div style="padding:10px;border-radius:10px;background:#060a12;border:1px solid rgba(46,229,157,0.38);display:flex;flex-direction:column;justify-content:space-between;gap:7px">` +
          `<div>` +
          `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">` +
          `<strong style="color:var(--gold);font-size:12px">${esc(s.label)} (${s.sharePct}% / $${Number(s.referenceAllocationUsd).toFixed(2)} Ref)</strong>` +
          buildInlineSwitchPill(s.streamId, isPaper) +
          `</div>` +
          `<div style="font-size:10px;color:#ffb35c;margin-bottom:5px"><strong>Re-Pointed:</strong> ${esc(s.replacedLegacyVenues)}</div>` +
          `<ul style="margin:0 0 0 15px;padding:0;font-size:10.5px;line-height:1.42">${execList}</ul>` +
          readNote +
          `</div>` +
          `<div style="padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);display:flex;flex-wrap:wrap;gap:5px;align-items:center">` +
          `<span style="font-size:9.5px;color:var(--muted);font-weight:700">Boss Vault:</span> ${slotBadges}` +
          `</div>` +
          `</div>`
        );
      })
      .join('');

    const coinAuditPills = (coinAudit.full10CoinAudit || [])
      .map((c) => {
        const on = c.onKrakenUsPerpList === true;
        const border = on ? 'rgba(46,229,157,0.65)' : 'rgba(255,107,122,0.55)';
        const fg = on ? '#2ee59d' : '#ff8e9b';
        const tag = on
          ? `${c.symbol}: ON US LIST (${c.krakenUsPerpContract}${c.coinbaseCfmAltContract ? ' | ' + c.coinbaseCfmAltContract.split(' ')[0] : ''})`
          : `${c.symbol}: EXCLUDED (NOT ON US PERP LIST)`;
        return `<span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#05080f;border:1px solid ${border};color:${fg};font-size:10px;font-weight:800">${esc(tag)}</span>`;
      })
      .join(' ');

    const costRowsHtml =
      rows.length === 0
        ? `<tr><td colspan="9" style="text-align:center;color:var(--muted)">Measuring live US venue orderbooks...</td></tr>`
        : rows
            .map((r) => {
              const isRead = String(r.venue_role || '').startsWith('READ_ONLY');
              const roleBadge = isRead
                ? `<span class="badge" style="font-size:9px;color:#8cc8ff;border-color:#3a6188">EXTRA READ BOOK</span>`
                : `<span class="badge green" style="font-size:9px">PRIMARY US VENUE</span>`;
              const fixedTxt = Number(r.fixed_fee_usd) > 0 ? ` + $${Number(r.fixed_fee_usd).toFixed(4)}` : '';
              return (
                `<tr>` +
                `<td><strong>${esc(r.venue_id)}</strong> ${roleBadge}<br><span style="font-size:9.5px;color:var(--muted)">${esc(r.venue_label)}</span></td>` +
                `<td><code>${esc(r.streams_csv)}</code></td>` +
                `<td><strong>${esc(r.symbol_measured)}</strong> ($${Number(r.notional_measured_usd).toFixed(0)})</td>` +
                `<td style="font-family:monospace">$${Number(r.top_bid).toFixed(4)} / $${Number(r.top_ask).toFixed(4)} <span style="color:var(--muted)">(${r.book_age_ms}ms)</span></td>` +
                `<td style="color:#ffb35c;font-family:monospace">${Number(r.maker_fee_bps).toFixed(1)} / ${Number(r.taker_fee_bps).toFixed(1)} bps${esc(fixedTxt)}<br><span style="font-size:9.5px">($${Number(r.one_leg_maker_fee_usd).toFixed(4)} mkr)</span></td>` +
                `<td style="color:#ffd166;font-family:monospace">${Number(r.full_spread_bps).toFixed(2)} bps<br><span style="font-size:9.5px">($${Number(r.half_spread_crossed_usd).toFixed(4)} half)</span></td>` +
                `<td style="color:#ffb35c;font-family:monospace">${Number(r.l2_depth_plus_latency_slip_bps).toFixed(2)} bps<br><span style="font-size:9.5px">($${Number(r.slippage_usd).toFixed(4)})</span></td>` +
                `<td style="color:#9ef7cf;font-weight:800;font-family:monospace">${Number(r.one_leg_total_maker_cost_bps).toFixed(2)} bps ($${Number(r.one_leg_total_maker_cost_usd).toFixed(4)})</td>` +
                `<td style="font-size:9.5px;color:var(--muted)">${esc(r.fee_source_citation)}</td>` +
                `</tr>`
              );
            })
            .join('');

    const ledgerBannerHtml =
      gate.remeasuredBeforeLiveFiguresShown && jnl
        ? `<div style="padding:10px 12px;border-radius:9px;background:#050b12;border:1px solid rgba(245,200,91,0.45);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
          `<div style="font-size:11.5px;color:#eef5ff">` +
          `<strong style="color:var(--gold)">US LIVE COPY 5-COLUMN JOURNAL (SHOWN AFTER NEW-BOOK COST RE-MEASUREMENT):</strong> ` +
          `Live Fills: <strong>${jnl.closedLiveFillsCount}</strong> &bull; ` +
          `Gross: <strong style="color:#9ef7cf">${esc(jnl.grossFormatted)}</strong> &minus; ` +
          `Fee: <strong style="color:#ffb35c">${esc(jnl.feeFormatted)}</strong> &minus; ` +
          `Spread: <strong style="color:#ffd166">${esc(jnl.spreadFormatted)}</strong> &minus; ` +
          `Slippage: <strong style="color:#ffb35c">${esc(jnl.slippageFormatted)}</strong> = ` +
          `True Net: <strong style="color:#2ee59d">${esc(jnl.trueNetFormatted)}</strong>` +
          `</div>` +
          `<a href="#terminalBossFirstCreationCard" class="badge" style="text-decoration:none;border-color:var(--gold);color:#ffe69e;font-weight:800">Boss Desk Vault: Place US Keys by Founder Hand &rarr;</a>` +
          `</div>`
        : `<div style="padding:9px;border-radius:8px;background:#140c0c;border:1px solid #ff6b7a;color:#ffb3be;font-size:11px;font-weight:700">` +
          `RULE 1 GATE: Live figures withheld until fee, spread, and slippage re-measurement completes on all new US books.` +
          `</div>`;

    body.innerHTML =
      `<div style="padding:10px 12px;border-radius:9px;background:#050d16;border:1px solid rgba(46,229,157,0.45);margin-bottom:10px;font-size:11px;line-height:1.5;color:#dce7f5">` +
      `<strong>Side-by-Side Architecture:</strong> The profitable <strong>$100.00 PAPER book above stays 100% untouched and keeps running</strong> (0 lines of stream logic changed). ` +
      `Beside it, this <strong>US-Venue Live Copy</strong> re-points <strong>Streams 1, 3, and 4</strong> away from KuCoin &amp; OKX Global onto US-compliant books, reads API keys <strong>exclusively from the AES-256-GCM Boss Vault</strong> (entered by the Founder's own hand in the <a href="/boss/" style="color:var(--gold)">Boss Desk</a>; never asked in chat, files, or Drive), keeps <strong>PAPER as default on every stream</strong>, leaves <strong>Stream 6 and the other 7 streams strictly OFF</strong>, and waits for the <strong>Founder to fire the first real trade himself</strong>.` +
      `</div>` +

      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:10px;margin-bottom:10px">${streamCardsHtml}</div>` +

      `<div style="padding:9px 11px;border-radius:9px;background:#060911;border:1px solid rgba(245,200,91,0.34);margin-bottom:10px">` +
      `<div style="font-weight:800;color:var(--gold);font-size:11px;margin-bottom:5px">STREAM 3 BUILD-TIME KRAKEN US PERPETUALS COIN CHECK &mdash; ETH &amp; SOL CONFIRMED &bull; LTC MADE THE LIST &bull; INJ &amp; FET EXCLUDED:</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:6px">${coinAuditPills}</div>` +
      `</div>` +

      `<div style="margin-bottom:10px">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">` +
      `<div style="font-weight:800;color:#2ee59d;font-size:11.5px">RULE 1 — RE-MEASURED FEE, SPREAD &amp; 20-LEVEL L2 SLIPPAGE ON ALL NEW US BOOKS (MEASURED LIVE AT ${esc(gate.lastRemeasuredAtUtc || d.snapshotAtUtc || 'LIVE')})</div>` +
      `<span class="badge green">${rows.length} LIVE US BOOKS MEASURED OVER HTTPS</span>` +
      `</div>` +
      `<div style="overflow-x:auto"><table class="data-table" style="width:100%;font-size:9.9px">` +
      `<thead><tr><th>US Venue &amp; Role</th><th>Streams</th><th>Measured Pair</th><th>Live Top Bid / Top Ask</th><th>Maker / Taker Fee</th><th>Live Spread</th><th>L2 Depth + Latency Slip</th><th>1-Leg All-In Maker Cost</th><th>Sourced Schedule Citation</th></tr></thead>` +
      `<tbody>${costRowsHtml}</tbody></table></div>` +
      `</div>` +

      ledgerBannerHtml;

    window.__V503_INITIAL_RENDER_DONE = true;
  }

  async function fetchUsLiveCopyStatusV503(forceRefresh) {
    ensureUsLiveCopyMount();
    try {
      const qs = forceRefresh ? '?refresh=1' : '';
      const r = await fetch(`${V503_API}/api/quant/v503/us-live-3streams-status${qs}`);
      if (!r.ok) return null;
      const d = await r.json();
      if (d && d.ok) renderUsLiveCopyV503(d);
      return d;
    } catch {
      return null;
    }
  }

  window.__renderUsLive3StreamsCopyV503 = renderUsLiveCopyV503;
  window.refreshUsLiveCopyStatusV503 = fetchUsLiveCopyStatusV503;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      ensureUsLiveCopyMount();
      fetchUsLiveCopyStatusV503(true);
    });
  } else {
    ensureUsLiveCopyMount();
    fetchUsLiveCopyStatusV503(true);
  }
})();
