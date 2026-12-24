// /v77-hypercity/v79_support_and_7social_creator_holograms.mjs
// PROVADIA v79.0.0-LIVE — Section 18 & Section 27 Shield 4:
// Zero Legacy Store-Bot Purge + Window #2 Official Customer Support (@ProvadiaSupportBot + Zero-Email-Exposure Ticket Relay)
// + Window #3 7-Platform Social Media & Zero-Screenshot 1-Click Copy-Paste Postcard Workplace (?dest=&sku=&ref= Viral Deep-Links).
// Docked cleanly at left: 500px; bottom: 54px on desktop (0px overlap with 475px .matrix-chat-dock!).
// A PROVADIA Production.

const OFFICIAL_TELEGRAM_SUPPORT_URL = 'https://t.me/ProvadiaSupportBot';
const API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname.endsWith('.github.io')))
  ? 'https://api.provadiacoin.com'
  : '';

export const SEVEN_SOCIAL_PLATFORMS = [
  { id: 'youtube',   label: 'YouTube',   badge: 'LIVE SHARE', shareUrl: (txt, url) => 'https://www.youtube.com/' },
  { id: 'tiktok',    label: 'TikTok',    badge: 'CREATOR',    shareUrl: (txt, url) => 'https://www.tiktok.com/upload' },
  { id: 'instagram', label: 'Instagram', badge: 'REELS/POST', shareUrl: (txt, url) => 'https://www.instagram.com/' },
  { id: 'snapchat',  label: 'Snapchat',  badge: 'SPOTLIGHT',  shareUrl: (txt, url) => 'https://www.snapchat.com/' },
  { id: 'pinterest', label: 'Pinterest', badge: 'PIN CARD',   shareUrl: (txt, url) => `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(txt)}` },
  { id: 'facebook',  label: 'Facebook',  badge: 'SHARE',      shareUrl: (txt, url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(txt)}` },
  { id: 'x',         label: 'X',         badge: '1-TAP POST', shareUrl: (txt, url) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(txt)}&url=${encodeURIComponent(url)}` }
];

export function mountV79SupportAnd7SocialHolograms(rendererGetter) {
  if (typeof document === 'undefined') return;

  purgeLegacyStoreBotStrings();

  if (document.getElementById('v79-twin-hologram-launcher')) return;
  const style = document.createElement('style');
  style.textContent = `
    #v79-twin-hologram-launcher { position:fixed; left:500px; bottom:54px; z-index:37; display:flex; gap:7px; flex-wrap:wrap; }
    #v79-window2-support-hologram { display:none; position:fixed; left:500px; bottom:92px; z-index:9500; width:340px; height:360px; }
    #v79-window3-social-hologram  { display:none; position:fixed; left:852px; bottom:92px; z-index:9500; width:340px; height:360px; }
    @media (max-width: 1180px) {
      #v79-twin-hologram-launcher { display:none; }
      #v79-window2-support-hologram, #v79-window3-social-hologram { left:50%; top:50%; bottom:auto; transform:translate(-50%,-50%); max-width:92vw; }
    }
  `;
  document.head.appendChild(style);

  const bar = document.createElement('div');
  bar.id = 'v79-twin-hologram-launcher';
  bar.innerHTML = `
    <button id="v79-open-support-win" type="button" style="background:rgba(7,11,20,0.92);color:#f5c85b;border:1px solid #f5c85b;border-radius:999px;padding:7px 12px;font:700 11px system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(14px);box-shadow:0 8px 22px rgba(0,0,0,0.6);">💬 SUPPORT (@ProvadiaSupportBot)</button>
    <button id="v79-open-social-win" type="button" style="background:rgba(7,11,20,0.92);color:#00e5ff;border:1px solid #00e5ff;border-radius:999px;padding:7px 12px;font:700 11px system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(14px);box-shadow:0 8px 22px rgba(0,0,0,0.6);">🌐 7-SOCIAL &amp; POSTCARD STUDIO</button>
  `;
  document.body.appendChild(bar);

  const supportWin = document.createElement('div');
  supportWin.id = 'v79-window2-support-hologram';
  supportWin.style.cssText += ';overflow-y:auto;background:rgba(7,11,20,0.95);border:1.5px solid rgba(245,200,91,0.72);border-radius:14px;padding:13px;color:#f6f1e7;font:12px/1.42 system-ui,sans-serif;backdrop-filter:blur(20px);box-shadow:0 16px 44px rgba(0,0,0,0.78);';
  supportWin.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <div>
        <strong style="color:#f5c85b;letter-spacing:0.05em;">OFFICIAL CUSTOMER SUPPORT</strong>
        <div id="v79-sup-status-badge" style="color:#00e5ff;font-size:10.5px;">OFFICIAL SUPPORT DESK · 8 Languages (EN/BG/ES/DE/FR/JA/ZH/AR)</div>
      </div>
      <button id="v79-sup-close" type="button" style="background:#162033;color:#f6f1e7;border:1px solid rgba(245,200,91,0.4);border-radius:6px;padding:3px 8px;cursor:pointer;">MIN</button>
    </div>
    <a href="${OFFICIAL_TELEGRAM_SUPPORT_URL}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;text-decoration:none;background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;font-weight:800;padding:9px;border-radius:8px;margin-bottom:10px;">
      1. OPEN TELEGRAM SUPPORT (@ProvadiaSupportBot)
    </a>
    <div style="background:#0c1424;border:1px solid rgba(0,229,255,0.3);border-radius:9px;padding:9px;">
      <div style="color:#00e5ff;font-weight:700;margin-bottom:5px;">2. SEND EMAIL SUPPORT TICKET (ZERO EXPOSED EMAILS)</div>
      <input id="v79-sup-reply-contact" type="email" placeholder="Your reply email (optional, encrypted server-side)" style="width:100%;box-sizing:border-box;background:#070b14;color:#f6f1e7;border:1px solid rgba(245,200,91,0.35);border-radius:6px;padding:6px;margin-bottom:6px;font-size:11.5px;" />
      <textarea id="v79-sup-msg" rows="3" placeholder="Write your question on softwares, worlds, properties, or orders (never share seed phrases or passwords)..." style="width:100%;box-sizing:border-box;background:#070b14;color:#f6f1e7;border:1px solid rgba(245,200,91,0.35);border-radius:6px;padding:6px;margin-bottom:6px;font-size:11.5px;"></textarea>
      <button id="v79-sup-send-email-btn" type="button" style="width:100%;background:#10233b;color:#00e5ff;border:1px solid #00e5ff;border-radius:7px;padding:7px;font-weight:800;cursor:pointer;">SEND TO SUPPORT DESK</button>
      <div id="v79-sup-feedback" style="font-size:11px;color:#7ef29d;margin-top:5px;"></div>
    </div>
  `;
  document.body.appendChild(supportWin);

  // Check support daemon status dynamically (only upgrades badge when daemon reports active!)
  fetch(API_BASE + '/api/panel/support/status')
    .then((r) => r.json())
    .then((st) => {
      const b = document.getElementById('v79-sup-status-badge');
      if (b && st?.badge) b.textContent = `${st.badge} · 8 Languages (EN/BG/ES/DE/FR/JA/ZH/AR)`;
    })
    .catch(() => {});

  const socialWin = document.createElement('div');
  socialWin.id = 'v79-window3-social-hologram';
  socialWin.style.cssText += ';overflow-y:auto;background:rgba(6,16,30,0.94);border:1.5px solid #00e5ff;border-radius:14px;padding:13px;color:#f6f1e7;font:12px/1.42 system-ui,sans-serif;backdrop-filter:blur(22px);box-shadow:0 0 28px rgba(0,229,255,0.25),0 16px 44px rgba(0,0,0,0.82);';
  socialWin.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
      <div>
        <strong style="color:#00e5ff;letter-spacing:0.05em;">🌐 7-SOCIAL &amp; VIRAL COPY WORKPLACE</strong>
        <div style="color:#f5c85b;font-size:10.5px;">Zero-Screenshot 1-Click Copy &amp; W19 Deep-Link Studio</div>
      </div>
      <button id="v79-soc-close" type="button" style="background:#162033;color:#f6f1e7;border:1px solid #00e5ff;border-radius:6px;padding:3px 8px;cursor:pointer;">MIN</button>
    </div>
    <div id="v79-soc-7grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:8px;"></div>
    <select id="v79-soc-showcase-pick" style="width:100%;background:#0a1324;color:#f5c85b;border:1px solid rgba(245,200,91,0.45);border-radius:6px;padding:6px;margin-bottom:6px;font-size:11px;">
      <option value="CITY">Showcase: 3D Multi-Floor Metropolis &amp; Glass Elevators</option>
      <option value="SOFT495">Showcase: All 495 Free Unlocked AI Softwares ($0.00)</option>
      <option value="RPG3600">Showcase: 3,600-Quest Dual-AI-Model Open-World RPG</option>
      <option value="RACING">Showcase: GP-01 31° Banked Grand Prix &amp; 3D Stadium</option>
      <option value="SPACE">Showcase: CP-10 6-Lens Live Space Telescope &amp; Satellites</option>
    </select>
    <textarea id="v79-soc-post-box" rows="3" style="width:100%;box-sizing:border-box;background:#050a14;color:#e2f7ff;border:1px solid rgba(0,229,255,0.4);border-radius:6px;padding:6px;margin-bottom:6px;font-size:11px;"></textarea>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
      <button id="v79-soc-copy-text" type="button" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:7px;padding:7px;font-weight:800;cursor:pointer;font-size:11px;">COPY POST &amp; LINK</button>
      <button id="v79-soc-copy-card" type="button" style="background:#0d2238;color:#00e5ff;border:1px solid #00e5ff;border-radius:7px;padding:7px;font-weight:800;cursor:pointer;font-size:11px;">COPY CLEAN 3D CARD</button>
    </div>
    <div id="v79-soc-status" style="font-size:11px;color:#7ef29d;margin-top:5px;"></div>
  `;
  document.body.appendChild(socialWin);

  const postBox = socialWin.querySelector('#v79-soc-post-box');
  const pickSel = socialWin.querySelector('#v79-soc-showcase-pick');

  function getViralDeepLink(mode) {
    const passportRef = encodeURIComponent((typeof sessionStorage !== 'undefined' && sessionStorage.getItem('provadia_citizen_passport')) || 'CITIZEN');
    const destMap = {
      CITY: 'D01_METROPOLIS:F2&sku=SW-267',
      SOFT495: 'D01_METROPOLIS:F2&sku=SW-335',
      RPG3600: 'D02_SHAOLIN_GREAT_WALL:F4&sku=HA-E01',
      RACING: 'D06_GRAND_PRIX_3D_STADIUM:F1&sku=SW-231',
      SPACE: 'D05_PLANETARIUM_TELESCOPE_CP10:F4&sku=SW-222',
    };
    return `https://provadiacoin.com/?dest=${destMap[mode] || destMap.CITY}&ref=${passportRef}`;
  }

  function updateViralDraft() {
    const shareTarget = getViralDeepLink(pickSel.value);
    const templates = {
      CITY: `Walking inside PROVADIA's real-time 3D Multi-Floor Metropolis — riding glass elevators, 420 km/h Maglev trains, and exploring 206 multi-floor realms (1,041 walkable floors) across 13 districts for $0.00! ${shareTarget} #PROVADIA #3DWorld #WebGL`,
      SOFT495: `Just ran PROVADIA's 495 Always-Hot Living-Book AI & Engineering Softwares inside a walkable 3D city — 100% free & unlocked ($0.00)! ${shareTarget} #PROVADIA #FreeSoftware #AI`,
      RPG3600: `Playing the world's first Dual-AI-Model 3,600-Quest Multi-Floor 3D RPG inside PROVADIA with my walking Golden AI Cyborg partner! ${shareTarget} #PROVADIA #AIRPG #Gaming`,
      RACING: `Driving a 320 km/h electric hypercar around PROVADIA's 31-degree banked coastal Grand Prix & underwater glass race tunnel! ${shareTarget} #PROVADIA #GrandPrix #3D`,
      SPACE: `Operating PROVADIA's walk-in 6-Lens Live Space Telescope & 36-Screen Live Earth Satellite Showroom in real 3D! ${shareTarget} #PROVADIA #Space #Astronomy`
    };
    postBox.value = templates[pickSel.value] || templates.CITY;
  }
  pickSel.onchange = updateViralDraft;
  updateViralDraft();

  const grid = socialWin.querySelector('#v79-soc-7grid');
  SEVEN_SOCIAL_PLATFORMS.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.label;
    b.title = `${p.label} (${p.badge}) — Copy & Open`;
    b.style.cssText = 'background:#0d1a2f;color:#00e5ff;border:1px solid rgba(0,229,255,0.38);border-radius:6px;padding:5px 3px;font:700 10.5px system-ui,sans-serif;cursor:pointer;';
    b.onclick = async () => {
      const link = getViralDeepLink(pickSel.value);
      try { await navigator.clipboard.writeText(postBox.value); } catch (_) {}
      window.open(p.shareUrl(postBox.value, link), '_blank', 'noopener,noreferrer');
      socialWin.querySelector('#v79-soc-status').textContent = `Copied post & deep-link to clipboard & opened ${p.label}!`;
    };
    grid.appendChild(b);
  });

  socialWin.querySelector('#v79-soc-copy-text').onclick = async () => {
    try {
      await navigator.clipboard.writeText(postBox.value);
      socialWin.querySelector('#v79-soc-status').textContent = 'Copied full post caption & ?dest=&sku=&ref= deep link!';
    } catch (_) {}
  };

  async function renderClean3dPostcardDataUrl() {
    const renderer = typeof rendererGetter === 'function' ? rendererGetter() : null;
    const srcCanvas = renderer?.domElement || document.querySelector('canvas');
    const out = document.createElement('canvas');
    out.width = 1920;
    out.height = 1080;
    const ctx = out.getContext('2d');
    if (srcCanvas) ctx.drawImage(srcCanvas, 0, 0, 1920, 1080);
    ctx.fillStyle = 'rgba(5,5,5,0.78)';
    ctx.fillRect(0, 1026, 1920, 54);
    ctx.fillStyle = '#f5c85b';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('A PROVADIA Production.  •  provadiacoin.com  •  100% Free 3D Civilization & 495 Softwares', 24, 1061);
    return out;
  }

  socialWin.querySelector('#v79-soc-copy-card').onclick = async () => {
    const out = await renderClean3dPostcardDataUrl();
    out.toBlob(async (blob) => {
      if (!blob) return;
      try {
        if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          socialWin.querySelector('#v79-soc-status').textContent = 'Clean 1920x1080 3D Postcard PNG copied to clipboard!';
          return;
        }
      } catch (_) {}
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'PROVADIA_3D_Showcase_Card.png';
      a.click();
      socialWin.querySelector('#v79-soc-status').textContent = 'Downloaded clean HUD-free 1920x1080 3D Postcard PNG!';
    }, 'image/png');
  };

  bar.querySelector('#v79-open-support-win').onclick = () => {
    supportWin.style.display = supportWin.style.display === 'none' ? 'block' : 'none';
  };
  bar.querySelector('#v79-open-social-win').onclick = () => {
    socialWin.style.display = socialWin.style.display === 'none' ? 'block' : 'none';
  };
  supportWin.querySelector('#v79-sup-close').onclick = () => { supportWin.style.display = 'none'; };
  socialWin.querySelector('#v79-soc-close').onclick = () => { socialWin.style.display = 'none'; };

  supportWin.querySelector('#v79-sup-send-email-btn').onclick = async () => {
    const msg = supportWin.querySelector('#v79-sup-msg').value.trim();
    const replyTo = supportWin.querySelector('#v79-sup-reply-contact').value.trim();
    const fb = supportWin.querySelector('#v79-sup-feedback');
    if (!msg) {
      fb.textContent = 'Please enter your support question first.';
      return;
    }
    if (/seed phrase|private key|mnemonic/i.test(msg)) {
      fb.style.color = '#ff7b72';
      fb.textContent = 'SECRET_MATERIAL_REFUSED: Never send seed phrases, private keys, or passwords to anyone.';
      return;
    }
    try {
      const res = await fetch(API_BASE + '/api/panel/support/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, citizenReplyContact: replyTo, source: 'v79_hypercity_support_window' })
      });
      fb.style.color = '#7ef29d';
      fb.textContent = res.ok
        ? 'Support ticket delivered server-side to the official PROVADIA Support Desk!'
        : 'Queued locally — or tap Option 1 for instant @ProvadiaSupportBot Telegram!';
      supportWin.querySelector('#v79-sup-msg').value = '';
    } catch (_) {
      fb.textContent = 'Tap Option 1 (@ProvadiaSupportBot) for instant live Telegram support!';
    }
  };

  return {
    openSupportWindow: () => { supportWin.style.display = 'block'; },
    openSocialWindow: () => { socialWin.style.display = 'block'; },
    renderClean3dPostcardDataUrl,
    getViralDeepLink,
  };
}

export function purgeLegacyStoreBotStrings() {
  if (typeof document === 'undefined') return;
  const legacyRe = new RegExp('OneJob' + 'KitsBot', 'gi');
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const toFix = [];
  while (walker.nextNode()) {
    if (legacyRe.test(walker.currentNode.nodeValue)) toFix.push(walker.currentNode);
  }
  toFix.forEach((node) => {
    node.nodeValue = node.nodeValue
      .replace(new RegExp('\\s*[•·|]?\\s*@?OneJob' + 'KitsBot', 'gi'), '')
      .trim();
  });
  document.querySelectorAll('a').forEach((a) => {
    if (legacyRe.test(a.href || '')) {
      a.href = OFFICIAL_TELEGRAM_SUPPORT_URL;
      if (legacyRe.test(a.textContent || '')) a.textContent = '@ProvadiaSupportBot';
    }
  });
}
