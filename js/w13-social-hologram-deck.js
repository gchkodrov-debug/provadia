/**
 * PROVADIA v50.1.0-LIVE — W13 AURELIA 10-CHANNEL HOLOGRAM SOCIAL RELAY DECK
 * ============================================================================
 * Preserves 100% of W13 Operation Infinity & Eye of Eternity (Product #501)
 * while adding the 10 Official Channels (#1 YouTube Cinema/Shorts/Playlists at
 * center -> #10 Email Dispatch) + 2:3 Pinterest Pin validator & Outbox preview.
 */

import { loadOfficialSocialChannelsV50 } from '/js/provadia_follow_10channels_v50.mjs';

async function mountW13SocialHologramDeckV50() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('w13-v50-10channel-relay-deck')) return;

  const cfg = await loadOfficialSocialChannelsV50();
  const stage = document.getElementById('holo-stage') || document.body;

  const deck = document.createElement('section');
  deck.id = 'w13-v50-10channel-relay-deck';
  deck.setAttribute('data-primary-pillar', 'youtube');
  deck.style.cssText = 'position:relative;z-index:25;max-width:1280px;margin:14px auto;padding:14px;border-radius:16px;background:linear-gradient(155deg,rgba(7,12,24,0.95),rgba(13,25,44,0.93));border:1.5px solid #f5c85b;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;';

  deck.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:1px solid rgba(0,229,255,0.28);padding-bottom:8px;">
      <div>
        <div style="font-size:10px;font-weight:900;letter-spacing:0.14em;color:#00e5ff;">W13 AURELIA v50.1.0 // 10-CHANNEL GLOBAL RELAY &amp; #1 YOUTUBE FLAGSHIP</div>
        <div style="font-size:16px;font-weight:900;color:#f5c85b;">Official Broadcast Grid (YouTube #1 Center · Official Developer APIs Only)</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="/suites/" style="padding:6px 12px;border-radius:8px;border:1px solid #ff3b4e;background:rgba(255,59,78,0.18);color:#ffd6da;font-size:11px;font-weight:800;text-decoration:none;">▶ Open YouTube Theater &amp; 60 Blades ↗</a>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;">
      ${(cfg.channels || []).map((ch) => {
        const isYt = ch.id === 'youtube';
        const isPending = ch.status === 'PENDING_OAUTH_BINDING';
        return `
          <div data-w13-channel="${ch.id}" style="padding:10px;border-radius:10px;background:${isYt ? 'rgba(255,59,78,0.14)' : '#091426'};border:1px solid ${isYt ? '#ff3b4e' : (ch.colorAccent || 'rgba(0,229,255,0.3)')};display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:10px;font-weight:900;color:${isYt ? '#ff6b7a' : '#f5c85b'};">RANK #${ch.rank} · ${(ch.aspectRatios || ['16:9']).join('/')}</span>
              <span style="font-size:9px;font-weight:800;color:${isPending ? '#ffd27e' : '#5ceab8'};">${isPending ? 'LAUNCHING / NOTIFY' : 'LIVE API'}</span>
            </div>
            <div style="font-size:13px;font-weight:900;color:#ffffff;">${ch.iconSvg || ''} ${ch.name}</div>
            <div style="font-size:10.5px;color:#9ed4ff;">${ch.handle} · ${ch.officialApi}</div>
            <div style="font-size:10.5px;color:#cfe7ff;">${isPending ? (ch.pendingBadgeText || 'Official Channel Launching — Join Notify List') : ch.description}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  stage.parentNode.insertBefore(deck, stage);
  window.PROVADIA_W13_10CHANNEL_DECK = deck;
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountW13SocialHologramDeckV50);
  else mountW13SocialHologramDeckV50();
}
