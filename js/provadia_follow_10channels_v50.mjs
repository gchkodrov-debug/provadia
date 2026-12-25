/**
 * PROVADIA v50.1.0-LIVE — "FOLLOW PROVADIA EVERYWHERE" 10-CHANNEL GLOBAL BAR
 * =========================================================================
 * Ordered #1 YouTube -> #10 Email Newsletter from /config/official_social_channels.json.
 * - Channels with `PENDING_OAUTH_BINDING` render honestly as "Official Channel Launching — Join Notify List".
 * - On W19 Affiliate World, automatically stamps ?ref=<affiliateId>&utm_source=<ch> share links.
 */

let cachedChannels = null;

export async function loadOfficialSocialChannelsV50() {
  if (cachedChannels) return cachedChannels;
  try {
    const r = await fetch('/config/official_social_channels.json', { cache: 'no-cache' });
    if (r.ok) {
      cachedChannels = await r.json();
      return cachedChannels;
    }
  } catch {}
  cachedChannels = {
    primaryVideoFlagshipId: 'youtube',
    channels: [
      { rank: 1, id: 'youtube', name: 'YouTube (#1 Flagship)', iconSvg: '▶', status: 'LIVE_OFFICIAL_API', followUrl: 'https://www.youtube.com/@PROVADIA?sub_confirmation=1', colorAccent: '#ff3b4e', utmSource: 'youtube', utmMedium: 'video_flagship' },
      { rank: 2, id: 'tiktok', name: 'TikTok', iconSvg: '♪', status: 'PENDING_OAUTH_BINDING', pendingBadgeText: 'Official Channel Launching — Join Notify List', followUrl: 'https://www.tiktok.com/@provadiacoin', colorAccent: '#25f4ee', utmSource: 'tiktok', utmMedium: 'short' },
      { rank: 3, id: 'instagram', name: 'Instagram', iconSvg: '◎', status: 'PENDING_OAUTH_BINDING', pendingBadgeText: 'Official Channel Launching — Join Notify List', followUrl: 'https://www.instagram.com/provadiacoin/', colorAccent: '#e1306c', utmSource: 'instagram', utmMedium: 'reels' },
      { rank: 4, id: 'x', name: 'X', iconSvg: '𝕏', status: 'LIVE_OFFICIAL_API', followUrl: 'https://x.com/provadiacoin', colorAccent: '#eef6ff', utmSource: 'x', utmMedium: 'dispatch' },
      { rank: 5, id: 'telegram', name: 'Telegram', iconSvg: '✈', status: 'LIVE_OFFICIAL_API', followUrl: 'https://t.me/ProvadiaSupportBot', colorAccent: '#38bdf8', utmSource: 'telegram', utmMedium: 'messenger' },
      { rank: 6, id: 'discord', name: 'Discord', iconSvg: '◈', status: 'LIVE_OFFICIAL_API', followUrl: 'https://provadiacoin.com/support_panel.html?channel=discord', colorAccent: '#818cf8', utmSource: 'discord', utmMedium: 'guild' },
      { rank: 7, id: 'snapchat', name: 'Snapchat', iconSvg: '👻', status: 'PENDING_OAUTH_BINDING', pendingBadgeText: 'Official Channel Launching — Join Notify List', followUrl: 'https://www.snapchat.com/add/provadiacoin', colorAccent: '#fde047', utmSource: 'snapchat', utmMedium: 'spotlight' },
      { rank: 8, id: 'pinterest', name: 'Pinterest', iconSvg: '📌', status: 'PENDING_OAUTH_BINDING', pendingBadgeText: 'Official Channel Launching — Join Notify List', followUrl: 'https://www.pinterest.com/provadiacoin/', colorAccent: '#f43f5e', utmSource: 'pinterest', utmMedium: 'pin_2x3' },
      { rank: 9, id: 'facebook', name: 'Facebook', iconSvg: 'f', status: 'PENDING_OAUTH_BINDING', pendingBadgeText: 'Official Channel Launching — Join Notify List', followUrl: 'https://www.facebook.com/provadiacoin/', colorAccent: '#60a5fa', utmSource: 'facebook', utmMedium: 'page' },
      { rank: 10, id: 'email_newsletter', name: 'Newsletter', iconSvg: '✉', status: 'LIVE_OFFICIAL_API', followUrl: 'https://provadiacoin.com/support_panel.html', colorAccent: '#f5c85b', utmSource: 'email_newsletter', utmMedium: 'dispatch' },
    ],
  };
  return cachedChannels;
}

function showNotifyModal(ch, affiliateRef = '') {
  if (typeof document === 'undefined') return;
  let m = document.getElementById('provadia-channel-notify-modal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'provadia-channel-notify-modal';
    m.style.cssText = 'position:fixed;inset:0;z-index:99968;display:flex;align-items:center;justify-content:center;background:rgba(2,6,14,0.86);padding:16px;';
    document.body.appendChild(m);
  }
  const shareUrl = `https://provadiacoin.com/suites/?utm_source=${encodeURIComponent(ch.utmSource)}&utm_medium=${encodeURIComponent(ch.utmMedium || 'official')}${affiliateRef ? `&ref=${encodeURIComponent(affiliateRef)}` : ''}`;
  m.style.display = 'flex';
  m.innerHTML = `
    <div style="max-width:440px;width:100%;padding:18px;border-radius:14px;background:#081224;border:1.5px solid #f5c85b;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;">
      <div style="font-size:10px;font-weight:900;color:#f5c85b;">OFFICIAL CHANNEL #${ch.rank} // ZERO-FAKE-STATUS LAW</div>
      <div style="font-size:15px;font-weight:900;color:#fff;">${ch.name}</div>
      <div style="font-size:12px;color:#8ad8ff;">Status: <b>${ch.pendingBadgeText || 'Official Channel Launching — Join Notify List'}</b> (${ch.officialApi || 'Official API'})</div>
      <div style="font-size:11px;color:#cfe7ff;word-break:break-all;background:#040812;padding:8px;border-radius:8px;border:1px solid rgba(0,229,255,0.28);">Tracked Campaign Link: ${shareUrl}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
        <a href="/support_panel.html" style="padding:7px 12px;border-radius:8px;border:1px solid #5ceab8;background:rgba(92,234,184,0.16);color:#b8ffe5;font-size:11px;font-weight:800;text-decoration:none;">Join Notify List ↗</a>
        <button type="button" id="ch-notify-close" style="padding:7px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:#091426;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Close</button>
      </div>
    </div>
  `;
  m.querySelector('#ch-notify-close').onclick = () => { m.style.display = 'none'; };
}

export async function mountFollow10ChannelsBar(containerEl, { affiliateRef = '' } = {}) {
  if (!containerEl) return null;
  const cfg = await loadOfficialSocialChannelsV50();
  const isW19 = typeof window !== 'undefined' && /w19_global_merchant_alliance/i.test(window.location.pathname || '');
  const detectedRef = affiliateRef || (isW19 ? 'W19_FOUNDER_PARTNER' : '');

  const bar = document.createElement('section');
  bar.id = containerEl.id ? `${containerEl.id}-bar` : 'provadia-follow-10channels-bar';
  bar.setAttribute('data-channel-count', String((cfg.channels || []).length));
  bar.style.cssText = 'padding:12px 14px;border-radius:14px;background:rgba(7,12,24,0.94);border:1px solid rgba(0,229,255,0.38);color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:8px;';
  bar.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
      <span style="font-size:11px;font-weight:900;letter-spacing:0.12em;color:#f5c85b;">FOLLOW PROVADIA EVERYWHERE · 10 OFFICIAL CHANNELS (YOUTUBE #1)</span>
      <span style="font-size:10px;color:#5ceab8;">${isW19 ? `W19 Affiliate UTM Active (?ref=${detectedRef})` : 'Official Developer APIs Only · Zero Scraping'}</span>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;">
      ${(cfg.channels || []).map((ch) => {
        const pending = ch.status === 'PENDING_OAUTH_BINDING';
        const isYt = ch.id === 'youtube';
        return `
          <a href="${ch.followUrl}" data-social-channel="${ch.id}" data-social-status="${ch.status}" target="_blank" rel="noopener"
            style="display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:999px;border:1px solid ${isYt ? '#ff3b4e' : (ch.colorAccent || 'rgba(0,229,255,0.4)')};background:${isYt ? 'rgba(255,59,78,0.2)' : 'rgba(9,20,38,0.92)'};color:#ffffff;font-size:11px;font-weight:${isYt ? '900' : '700'};text-decoration:none;">
            <span>#${ch.rank} ${ch.iconSvg || ''}</span>
            <span>${ch.id === 'youtube' ? 'YouTube Flagship' : ch.name.split(' ')[0]}</span>
            ${pending ? '<span style="font-size:9px;color:#ffd27e;">(Notify)</span>' : '<span style="font-size:9px;color:#5ceab8;">(Live)</span>'}
          </a>
        `;
      }).join('')}
    </div>
  `;

  bar.querySelectorAll('a[data-social-channel]').forEach((a) => {
    const id = a.getAttribute('data-social-channel');
    const ch = (cfg.channels || []).find((x) => x.id === id);
    if (ch && ch.status === 'PENDING_OAUTH_BINDING') {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        showNotifyModal(ch, detectedRef);
      });
    }
  });

  containerEl.innerHTML = '';
  containerEl.appendChild(bar);
  return bar;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_FOLLOW_10_CHANNELS_V50 = { loadOfficialSocialChannelsV50, mountFollow10ChannelsBar };
  const autoMount = () => {
    if (document.getElementById('provadia-global-10channel-footer-host')) return;
    const p = (window.location.pathname || '').toLowerCase();
    // Auto-mount as sleek bottom strip above body end on front website, W19 affiliate world, or suites
    if (p === '/' || p.endsWith('/index.html') || /w19_global_merchant_alliance|w06_software_factory|w15_cinema/i.test(p)) {
      const host = document.createElement('div');
      host.id = 'provadia-global-10channel-footer-host';
      host.style.cssText = 'position:relative;z-index:35;max-width:1240px;margin:12px auto 72px auto;padding:0 12px;';
      document.body.appendChild(host);
      mountFollow10ChannelsBar(host);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
  else autoMount();
}
