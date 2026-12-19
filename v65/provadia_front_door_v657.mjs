// PROVADIA Front Door v65.7 + v68 REV2 keel flip (GATE-00 floor kept whole) — obsidian #050505 + 24k gold #D4AF37.
// The front door IS the root: no bypass parameters, no legacy page beneath it
// in view. Citizen Passport only. FVR-19: rehearsal lock, signAllowed:false —
// no wallet signature is ever requested here. $0: no external fonts or calls,
// only this site's own plates and registry. A PROVADIA Production.
//
// Layering: the live auto-sync engine's real widgets (Ctrl+K omni search,
// gold bell, wardrobe pill, share link) sit at z-index 2147482998–2147483000.
// This door (2147482000) and gate (2147482500) stay BELOW them on purpose,
// so the real widgets remain visible and usable; nothing is duplicated.

import { PROVADIA_PRESENCE } from './provadia_presence_bus_v657.mjs';

// a) The old clay city is retired. Any stay=city arrival goes to the living
//    civilization instead — immediately, before anything is painted by us.
try {
  if (new URLSearchParams(location.search).get('stay') === 'city') {
    location.replace('/nervous-system/');
  }
} catch { /* guarded */ }

const PLATES = [
  '/cities-v65/CITY_PLATE_01_ATLANTIS_BIOLUMINESCENT_GOLDEN_HARBOR_2K.jpg',
  '/cities-v65/CITY_PLATE_06_COSMOS_AND_SOVEREIGN_CAPITAL_ROTUNDA_CROWN_2K.jpg',
  '/treasury-v65/VAULT_PLATE_01_WA03_31LAYER_LIVING_MINT_2K.jpg',
];
const COIN = '/icons/provadia-coin-512.png';
// Verified against the live registry on 2026-12-18; used only if the fetch fails.
const FALLBACK = { softwares: 139, islands: 154, interiors: 319, films: 1086 };

export function isEntered() {
  try { return Boolean(sessionStorage.getItem('pv_passport')); } catch { return false; }
}

const CSS = `
.pv657-door,.pv657-gate-wrap{--pv-gold:#D4AF37;--pv-gold-hi:#F3D98B;--pv-gold-dim:#9A7B2D;--pv-ink:#F5EBD2;--pv-mut:#C9B892;
 font-family:Georgia,'Times New Roman','Liberation Serif',serif;color:var(--pv-ink);-webkit-font-smoothing:antialiased}
.pv657-door *,.pv657-gate-wrap *{box-sizing:border-box}
.pv657-door{position:fixed;inset:0;z-index:2147482000;background:#050505;overflow-y:auto;overflow-x:hidden}
.pv657-plate{position:fixed;inset:-4%;background-size:cover;background-position:center 42%;opacity:0;pointer-events:none;
 filter:brightness(.70) saturate(.90) sepia(.28) contrast(1.06);will-change:transform,opacity;
 animation:pv657-plate 36s ease-in-out infinite}
.pv657-plate-1{animation-delay:0s}.pv657-plate-2{animation-delay:12s}.pv657-plate-3{animation-delay:24s}
@keyframes pv657-plate{0%{opacity:0;transform:scale(1.02) translateY(0)}3%{opacity:1}
 30%{opacity:1}36%{opacity:0;transform:scale(1.1) translateY(-1.4%)}100%{opacity:0;transform:scale(1.1)}}
.pv657-shade{position:fixed;inset:0;pointer-events:none;background:
 radial-gradient(ellipse 62% 52% at 50% 40%,rgba(5,5,5,.18) 0%,rgba(5,5,5,.50) 68%,rgba(5,5,5,.96) 100%),
 linear-gradient(180deg,rgba(5,5,5,.88) 0%,rgba(5,5,5,.12) 26%,rgba(5,5,5,.30) 58%,rgba(5,5,5,.97) 100%)}
.pv657-frame{position:fixed;inset:16px;border:1px solid rgba(212,175,55,.34);pointer-events:none}
.pv657-frame:before{content:"";position:absolute;inset:5px;border:1px solid rgba(212,175,55,.13)}
.pv657-inner{position:relative;min-height:100%;display:flex;flex-direction:column;align-items:center;
 justify-content:center;text-align:center;padding:44px 28px 34px}
.pv657-topline{display:flex;align-items:center;gap:16px;font-size:11px;letter-spacing:.52em;text-indent:.52em;
 color:var(--pv-gold-hi);text-transform:uppercase}
.pv657-topline:before,.pv657-topline:after{content:"";width:72px;height:1px;
 background:linear-gradient(90deg,transparent,var(--pv-gold))}
.pv657-topline:after{background:linear-gradient(90deg,var(--pv-gold),transparent)}
.pv657-coin-stage{perspective:900px;margin:18px 0 2px;position:relative}
.pv657-coin-stage:before{content:"";position:absolute;inset:-34px;border-radius:50%;
 background:radial-gradient(circle,rgba(212,175,55,.34) 0%,rgba(212,175,55,.07) 55%,transparent 72%)}
.pv657-coin{width:clamp(96px,15vh,148px);height:clamp(96px,15vh,148px);border-radius:50%;object-fit:cover;display:block;
 position:relative;border:1px solid rgba(243,217,139,.75);
 box-shadow:0 0 0 6px rgba(5,5,5,.55),0 0 0 7px rgba(212,175,55,.4),0 22px 60px rgba(0,0,0,.8);
 animation:pv657-coin 9s ease-in-out infinite;will-change:transform}
@keyframes pv657-coin{0%,100%{transform:rotateY(-19deg) translateY(0)}50%{transform:rotateY(19deg) translateY(-7px)}}
.pv657-word{margin:6px 0 0;font-weight:400;font-size:clamp(52px,9.2vw,128px);line-height:1.02;letter-spacing:.13em;text-indent:.13em;
 background:linear-gradient(180deg,#FFF3C4 0%,#F3D98B 30%,#D4AF37 52%,#8A6D1F 74%,#E9CD7E 100%);
 -webkit-background-clip:text;background-clip:text;color:transparent;
 filter:drop-shadow(0 3px 22px rgba(0,0,0,.85))}
.pv657-sub{margin:10px 0 0;font-size:clamp(12px,1.35vw,16px);letter-spacing:.42em;text-indent:.42em;
 text-transform:uppercase;color:var(--pv-ink);text-shadow:0 2px 14px #000}
.pv657-line{margin:14px auto 0;max-width:680px;font-style:italic;font-size:clamp(15px,1.6vw,19px);
 line-height:1.5;color:#E7D9B4;text-shadow:0 2px 16px #000}
.pv657-counts{display:flex;flex-wrap:wrap;justify-content:center;margin:26px 0 0;
 border-top:1px solid rgba(212,175,55,.38);border-bottom:1px solid rgba(212,175,55,.38);
 background:linear-gradient(180deg,rgba(5,5,5,.52),rgba(5,5,5,.72));backdrop-filter:blur(3px)}
.pv657-count{padding:14px 34px 12px;min-width:168px}
.pv657-count+.pv657-count{border-left:1px solid rgba(212,175,55,.22)}
.pv657-count b{display:block;font-weight:400;font-size:36px;line-height:1;color:var(--pv-gold-hi);letter-spacing:.04em}
.pv657-count span{display:block;margin-top:7px;font-size:10px;letter-spacing:.3em;text-indent:.3em;
 text-transform:uppercase;color:var(--pv-mut)}
.pv657-live{margin:20px 0 0;display:inline-flex;align-items:center;gap:11px;padding:9px 20px;border-radius:999px;
 border:1px solid rgba(212,175,55,.5);background:rgba(5,5,5,.72);font-size:11px;letter-spacing:.32em;
 text-transform:uppercase;color:var(--pv-ink)}
.pv657-dot{width:8px;height:8px;border-radius:50%;background:var(--pv-gold-hi);
 box-shadow:0 0 12px var(--pv-gold);animation:pv657-pulse 2.2s ease-in-out infinite}
@keyframes pv657-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.62);opacity:.55}}
.pv657-live b{color:var(--pv-gold-hi);font-size:15px;letter-spacing:.1em}
.pv657-actions{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;margin:26px 0 0}
.pv657-btn{cursor:pointer;font-family:inherit;text-transform:uppercase;transition:transform .25s ease,box-shadow .25s ease,background .25s ease}
.pv657-btn:hover{transform:translateY(-2px)}
.pv657-btn:focus-visible,.pv657-door-card:focus-visible,.pv657-medal:focus-visible{outline:2px solid var(--pv-gold-hi);outline-offset:3px}
.pv657-enter{position:relative;overflow:hidden;border:1px solid #F3D98B;padding:19px 46px 18px;
 font-size:15px;letter-spacing:.3em;text-indent:.3em;color:#171104;font-weight:700;
 background:linear-gradient(180deg,#F7E3A1 0%,#D4AF37 46%,#A9821F 100%);
 box-shadow:0 14px 44px rgba(212,175,55,.34),inset 0 1px 0 rgba(255,250,220,.9)}
.pv657-enter:after{content:"";position:absolute;top:0;bottom:0;width:46%;left:-60%;transform:skewX(-22deg);
 background:linear-gradient(90deg,transparent,rgba(255,248,214,.42),transparent);animation:pv657-gleam 3.6s ease-in-out infinite}
@keyframes pv657-gleam{0%,55%{left:-60%}85%,100%{left:125%}}
.pv657-crown{border:1px solid rgba(212,175,55,.8);padding:19px 38px 18px;font-size:14px;letter-spacing:.3em;text-indent:.3em;
 color:var(--pv-gold-hi);background:rgba(5,5,5,.78);box-shadow:inset 0 0 0 1px rgba(5,5,5,.9),inset 0 0 24px rgba(212,175,55,.10)}
.pv657-crown:hover{background:rgba(34,26,8,.92)}
.pv657-doors{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:30px 0 0}
.pv657-door-card{cursor:pointer;font-family:inherit;min-width:188px;padding:15px 20px 13px;text-align:center;
 border:1px solid rgba(212,175,55,.34);background:linear-gradient(180deg,rgba(14,12,7,.82),rgba(5,5,5,.9));
 color:var(--pv-ink);transition:transform .25s ease,border-color .25s ease}
.pv657-door-card:hover{transform:translateY(-3px);border-color:var(--pv-gold)}
.pv657-door-card i{display:block;font-style:normal;color:var(--pv-gold);font-size:15px;margin-bottom:6px}
.pv657-door-card b{display:block;font-weight:400;font-size:13px;letter-spacing:.22em;text-indent:.22em;text-transform:uppercase}
.pv657-door-card span{display:block;margin-top:5px;font-size:10.5px;letter-spacing:.14em;color:var(--pv-mut);text-transform:uppercase}

.pv68-flip{display:inline-flex;align-items:center;gap:14px;margin:18px 0 0;padding:7px 22px 7px 7px;cursor:pointer;
 font-family:inherit;border:1px solid rgba(212,175,55,.55);border-radius:999px;color:var(--pv-gold-hi);
 background:linear-gradient(180deg,rgba(18,14,5,.88),rgba(5,5,5,.94));
 box-shadow:inset 0 1px 0 rgba(243,217,139,.22),0 10px 34px rgba(0,0,0,.65);
 transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease}
.pv68-flip:hover{transform:translateY(-2px);border-color:var(--pv-gold-hi);box-shadow:0 12px 40px rgba(212,175,55,.18)}
.pv68-flip:focus-visible{outline:2px solid var(--pv-gold-hi);outline-offset:3px}
.pv68-flip img{width:74px;height:42px;object-fit:cover;border-radius:999px;display:block;
 border:1px solid rgba(212,175,55,.7);filter:brightness(1.08) saturate(1.05)}
.pv68-flip b{font-weight:400;font-size:11.5px;letter-spacing:.26em;text-transform:uppercase;text-align:left;line-height:1.7}
.pv68-flip b span{display:block;font-size:9.5px;letter-spacing:.2em;color:var(--pv-mut)}
.pv68-flip i{font-style:normal;font-size:17px;color:var(--pv-gold)}
@media (max-width:760px){.pv68-flip{padding-right:16px}.pv68-flip b{letter-spacing:.14em;font-size:10.5px}}
.pv657-credit{margin:20px 0 0;font-size:11px;letter-spacing:.34em;text-indent:.34em;text-transform:uppercase;color:#A9956B}
.pv657-rise{animation:pv657-rise 1.1s cubic-bezier(.2,.7,.2,1) both}
@keyframes pv657-rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
/* ---- Sign-in gate ---- */
.pv657-gate-wrap{position:fixed;inset:0;z-index:2147482500;display:flex;align-items:center;justify-content:center;
 padding:22px;background:radial-gradient(ellipse at 50% 42%,rgba(20,15,4,.46),rgba(0,0,0,.84) 80%);
 backdrop-filter:blur(5px);overflow-y:auto}
.pv657-gate{position:relative;width:min(1020px,100%);margin:auto;padding:38px 44px 30px;overflow:hidden;
 background:linear-gradient(180deg,#100D06 0%,#050505 34%,#0A0805 100%);
 border:1px solid rgba(212,175,55,.72);
 box-shadow:0 0 0 6px #050505,0 0 0 7px rgba(212,175,55,.3),0 40px 120px rgba(0,0,0,.9),0 0 90px rgba(212,175,55,.13);
 animation:pv657-pop .55s cubic-bezier(.16,1.2,.3,1) both}
@keyframes pv657-pop{from{opacity:0;transform:scale(.92) translateY(26px)}to{opacity:1;transform:none}}
.pv657-gate-coin{width:82px;height:82px;border-radius:50%;object-fit:cover;display:block;margin:0 auto;
 border:1px solid rgba(243,217,139,.8);box-shadow:0 0 34px rgba(212,175,55,.35)}
.pv657-gate h2{margin:16px 0 0;text-align:center;font-weight:400;font-size:clamp(26px,3.4vw,40px);
 letter-spacing:.16em;text-indent:.16em;text-transform:uppercase;
 background:linear-gradient(180deg,#FFF3C4,#D4AF37 58%,#9A7B2D);-webkit-background-clip:text;background-clip:text;color:transparent}
.pv657-gate-sub{margin:10px 0 0;text-align:center;font-style:italic;font-size:15.5px;color:#D8C69A}
.pv657-rule{height:1px;margin:22px auto 0;max-width:560px;
 background:linear-gradient(90deg,transparent,var(--pv-gold),transparent)}
.pv657-x{position:absolute;top:12px;right:14px;width:40px;height:40px;border-radius:50%;cursor:pointer;
 border:1px solid rgba(212,175,55,.55);background:rgba(5,5,5,.8);color:var(--pv-gold-hi);font-size:18px;line-height:1;font-family:inherit}
.pv657-x:hover{background:rgba(42,32,9,.95)}
.pv657-medals{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:26px}
.pv657-medal{display:flex;gap:18px;align-items:center;text-align:left;cursor:pointer;font-family:inherit;width:100%;
 padding:18px 20px;color:var(--pv-ink);border:1px solid rgba(212,175,55,.36);
 background:linear-gradient(160deg,rgba(30,24,10,.85),rgba(5,5,5,.95) 65%);
 transition:transform .22s ease,border-color .22s ease}
.pv657-medal:hover{transform:translateY(-2px);border-color:var(--pv-gold)}
.pv657-seal{flex:0 0 auto;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;
 font-size:19px;letter-spacing:.06em;color:#1B1303;font-weight:700;
 background:radial-gradient(circle at 34% 28%,#FBEFC0 0%,#D4AF37 52%,#7E6115 100%);
 border:1px solid #F3D98B;box-shadow:inset 0 0 0 4px rgba(5,5,5,.22),0 8px 24px rgba(0,0,0,.7)}
.pv657-medal b{display:block;font-weight:400;font-size:16px;letter-spacing:.13em;text-transform:uppercase;line-height:1.35}
.pv657-medal small{display:block;margin-top:5px;font-size:13px;line-height:1.45;color:var(--pv-mut)}
.pv657-guest{grid-column:1/-1;padding:22px 26px;border-color:#F3D98B;
 background:linear-gradient(160deg,rgba(74,58,15,.95),rgba(12,9,3,.98) 62%);
 box-shadow:0 16px 50px rgba(212,175,55,.18),inset 0 1px 0 rgba(243,217,139,.5)}
.pv657-guest .pv657-seal{width:82px;height:82px;font-size:26px}
.pv657-guest b{font-size:clamp(18px,2.3vw,24px);color:#F7E3A1}
.pv657-guest small{font-size:14px;color:#E0CFA0}
.pv657-note{display:none;margin-top:9px;padding:9px 12px;font-size:12.5px;line-height:1.5;color:#F0DFA8;
 border-left:2px solid var(--pv-gold);background:rgba(212,175,55,.09)}
.pv657-note.pv657-show{display:block}
.pv657-gate-foot{margin:24px 0 0;text-align:center;font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;color:#97855E;line-height:2}
.pv657-wave{position:absolute;inset:0;pointer-events:none;opacity:0;
 background:radial-gradient(circle at 50% 50%,rgba(255,240,190,.98) 0%,rgba(212,175,55,.85) 34%,rgba(90,68,12,.4) 62%,transparent 76%)}
.pv657-wave.pv657-go{animation:pv657-wave .68s ease-out both}
@keyframes pv657-wave{0%{opacity:0;transform:scale(.12)}35%{opacity:1}100%{opacity:1;transform:scale(1.9)}}
@media (max-width:760px){
 .pv657-inner{padding:34px 16px 200px}.pv657-frame{inset:8px}
 .pv657-count{min-width:42%;padding:12px 10px}.pv657-count b{font-size:28px}
 .pv657-enter,.pv657-crown{width:100%;padding-left:14px;padding-right:14px}
 .pv657-door-card{min-width:44%}.pv657-medals{grid-template-columns:1fr}
 .pv657-gate{padding:30px 18px 24px}.pv657-topline{letter-spacing:.3em}
 .pv657-topline:before,.pv657-topline:after{width:30px}
}
@media (prefers-reduced-motion:reduce){
 .pv657-plate,.pv657-coin,.pv657-enter:after,.pv657-dot{animation:none}
 .pv657-plate-1{opacity:1}
}`;

function injectCSS() {
  if (document.getElementById('pv657-style')) return;
  const s = document.createElement('style');
  s.id = 'pv657-style';
  s.textContent = CSS;
  document.head.appendChild(s);
}

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- Sign-in gate ---------------- */

let gateEl = null;

function closeGate() {
  try { gateEl?.remove(); } catch { /* ignore */ }
  gateEl = null;
  document.removeEventListener('keydown', onGateKey, true);
}
function onGateKey(e) { if (e.key === 'Escape') closeGate(); }

function citizenId() {
  try {
    const bytes = crypto.getRandomValues(new Uint8Array(4));
    return 'PV-' + [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase().slice(0, 6);
  } catch { return 'PV-' + Date.now().toString(36).toUpperCase().slice(-6); }
}

function enter(kind, dest, extra = {}) {
  try {
    sessionStorage.setItem('pv_passport', JSON.stringify({ kind, ...extra, enteredAt: new Date().toISOString() }));
  } catch { /* private mode: still let the citizen in */ }
  try { PROVADIA_PRESENCE.pulse(kind, dest, kind === 'guest' ? 'Guest Passport' : 'Citizen Passport'); } catch { /* ignore */ }
  const wave = gateEl?.querySelector('.pv657-wave');
  if (wave) wave.classList.add('pv657-go');
  setTimeout(() => { try { location.assign(dest); } catch { location.href = dest; } }, 650);
}

const LOCK = 'Rehearsal lock — wallet signing is off. No signature will be requested.';

export function openSignInGate(dest = '/nervous-system/') {
  try {
    injectCSS();
    closeGate();
    const target = typeof dest === 'string' && dest.startsWith('/') ? dest : '/nervous-system/';
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('pv_citizen_passport') || 'null'); } catch { saved = null; }
    const wrap = document.createElement('div');
    wrap.className = 'pv657-gate-wrap';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Citizen Passport Access Gate');
    wrap.innerHTML = `
    <div class="pv657-gate">
      <button class="pv657-x" type="button" aria-label="Close">&times;</button>
      <img class="pv657-gate-coin" src="${COIN}" alt="The PROVADIA coin">
      <h2>Citizen Passport<br>Access Gate</h2>
      <p class="pv657-gate-sub">One passport. Every world. No name, no email, no password asked.</p>
      <div class="pv657-rule"></div>
      <div class="pv657-medals">
        <button class="pv657-medal pv657-guest" type="button" data-pv657="guest">
          <span class="pv657-seal">&#10022;</span>
          <span><b>Enter Free &middot; $0.00 Citizen Tour</b>
          <small>Guest Passport — walk the living civilization now. Nothing to install, nothing to pay, nothing to sign.</small></span>
        </button>
        <button class="pv657-medal" type="button" data-pv657="passport">
          <span class="pv657-seal">I</span>
          <span><b>Citizen Passport</b>
          <small>${saved?.id ? 'This device already holds passport ' + esc(saved.id) + '. Enter as its citizen.' : 'Mint a passport on this device — a citizen number only, kept in your own browser.'}</small></span>
        </button>
        <button class="pv657-medal" type="button" data-pv657="lock">
          <span class="pv657-seal">II</span>
          <span><b>Solana &middot; Phantom Wallet</b>
          <small>The coin's own door, held under the FVR-19 rehearsal lock.</small>
          <span class="pv657-note">${LOCK}</span></span>
        </button>
        <button class="pv657-medal" type="button" data-pv657="lock">
          <span class="pv657-seal">III</span>
          <span><b>Sovereign Chain 777111 &middot; MetaMask</b>
          <small>PROVADIA's own chain, held under the same rehearsal lock.</small>
          <span class="pv657-note">${LOCK}</span></span>
        </button>
        <button class="pv657-medal" type="button" data-pv657="lock">
          <span class="pv657-seal">IV</span>
          <span><b>3-Device Offline Hardware Deed</b>
          <small>A deed you can hold in your hand, working with no network at all.</small>
          <span class="pv657-note">In manufacture — this door opens when the deed itself exists. The free Citizen Tour is open today.</span></span>
        </button>
      </div>
      <p class="pv657-gate-foot">FVR-19 rehearsal lock &middot; signAllowed: false &middot; no signature is ever requested here<br>A PROVADIA Production.</p>
      <div class="pv657-wave"></div>
    </div>`;
    document.body.appendChild(wrap);
    gateEl = wrap;
    document.addEventListener('keydown', onGateKey, true);
    wrap.querySelector('.pv657-x').addEventListener('click', closeGate);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) closeGate(); });
    wrap.querySelector('[data-pv657="guest"]').addEventListener('click', () => enter('guest', target));
    wrap.querySelector('[data-pv657="passport"]').addEventListener('click', () => {
      let passport = saved;
      if (!passport?.id) {
        passport = { id: citizenId(), kind: 'passport', createdAt: new Date().toISOString() };
        try { localStorage.setItem('pv_citizen_passport', JSON.stringify(passport)); } catch { /* in-memory only */ }
      }
      enter('passport', target, { id: passport.id });
    });
    wrap.querySelectorAll('[data-pv657="lock"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        wrap.querySelectorAll('.pv657-note').forEach((n) => n.classList.remove('pv657-show'));
        btn.querySelector('.pv657-note')?.classList.add('pv657-show');
      });
    });
    wrap.querySelector('[data-pv657="guest"]')?.focus({ preventScroll: true });
    return wrap;
  } catch { return null; }
}

try { window.PROVADIA_OPEN_SIGNIN = openSignInGate; } catch { /* ignore */ }

/* ---------------- Front door ---------------- */

const DOORS = [
  ['&#10022;', 'Softwares', '139 living instruments', '/softwares/'],
  ['&#10087;', 'Living Book', '101 chronicles', '/living_book.html'],
  ['&#9819;', 'Treasury', 'The five vaults', '/treasury-v65/'],
  ['&#9789;', 'Avatars Free', '$0.00 forever', '/avatars-v65/'],
];

function go(dest) {
  if (isEntered()) { try { location.assign(dest); } catch { location.href = dest; } }
  else openSignInGate(dest);
}

function countOf(section) {
  try {
    if (Array.isArray(section?.items) && section.items.length) return section.items.length;
    const sum = (section?.categories || []).reduce((a, c) => a + (Number(c.count) || 0), 0);
    return sum || null;
  } catch { return null; }
}

async function fillCounts(root) {
  const values = { ...FALLBACK };
  try {
    const r = await fetch('/config/provadia_live_universe_registry.json', { credentials: 'same-origin' });
    if (r.ok) {
      const d = await r.json();
      values.softwares = countOf(d.softwares) || values.softwares;
      values.islands = Number(d.counts?.islands) || values.islands;
      values.interiors = countOf(d.walkInInteriors) || values.interiors;
      values.films = countOf(d.vaultVideos) || values.films;
    }
  } catch { /* verified fallback stands */ }
  try {
    for (const [key, n] of Object.entries(values)) {
      const el = root.querySelector(`[data-pv657-count="${key}"]`);
      if (el) el.textContent = Number(n).toLocaleString('en-US');
    }
  } catch { /* ignore */ }
}

function showFrontDoor() {
  if (document.querySelector('.pv657-door')) return;
  injectCSS();
  const door = document.createElement('div');
  door.className = 'pv657-door';
  door.setAttribute('aria-label', 'PROVADIA front door');
  door.innerHTML = `
    ${PLATES.map((p, i) => `<div class="pv657-plate pv657-plate-${i + 1}" style="background-image:url('${p}')"></div>`).join('')}
    <div class="pv657-shade"></div><div class="pv657-frame"></div>
    <main class="pv657-inner">
      <div class="pv657-topline pv657-rise">The Sovereign Civilization</div>
      <div class="pv657-coin-stage pv657-rise"><img class="pv657-coin" src="${COIN}" alt="The PROVADIA coin"></div>
      <h1 class="pv657-word pv657-rise">PROVADIA</h1>
      <p class="pv657-sub pv657-rise">A Movie With A Civilization Inside</p>
      <p class="pv657-line pv657-rise">Walk the golden harbor, own the instruments, live in the worlds — one Citizen Passport opens every door.</p>
      <div class="pv657-counts pv657-rise">
        <div class="pv657-count"><b data-pv657-count="softwares">${FALLBACK.softwares}</b><span>Softwares</span></div>
        <div class="pv657-count"><b data-pv657-count="islands">${FALLBACK.islands}</b><span>Islands</span></div>
        <div class="pv657-count"><b data-pv657-count="interiors">${FALLBACK.interiors}</b><span>Interiors</span></div>
        <div class="pv657-count"><b data-pv657-count="films">1,086</b><span>Films</span></div>
      </div>
      <div class="pv657-live pv657-rise"><span class="pv657-dot"></span>Live in civilization now <b data-pv-presence-total>1</b></div>
      <div class="pv657-actions pv657-rise">
        <button class="pv657-btn pv657-enter" type="button" data-pv657-enter>Enter 3D Civilization</button>
        <button class="pv657-btn pv657-crown" type="button" data-pv657-crown>&#9819;&ensp;Nervous System</button>
      </div>
      <nav class="pv657-doors pv657-rise" aria-label="Civilization doors">
        ${DOORS.map(([g, name, note, dest]) => `
        <button class="pv657-door-card" type="button" data-pv657-dest="${dest}">
          <i>${g}</i><b>${name}</b><span>${note}</span>
        </button>`).join('')}
      </nav>
      <button class="pv68-flip pv657-rise" type="button" data-pv68-keel aria-label="Flip 180 degrees to the bottom matrix engine keel">
        <img src="/v68/plates/keel-engine.jpg" alt="">
        <b>Flip 180&deg; &middot; Bottom Matrix Engine Keel<span>Turn the civilization over &middot; see the clockwork</span></b>
        <i>&#8635;</i>
      </button>
      <p class="pv657-credit">A PROVADIA Production.</p>
    </main>`;
  document.body.appendChild(door);
  try { document.documentElement.style.background = '#050505'; } catch { /* ignore */ }
  door.querySelector('[data-pv657-enter]').addEventListener('click', () => openSignInGate('/nervous-system/'));
  door.querySelector('[data-pv657-crown]').addEventListener('click', () => openSignInGate('/nervous-system/'));
  door.querySelectorAll('[data-pv657-dest]').forEach((b) =>
    b.addEventListener('click', () => go(b.getAttribute('data-pv657-dest'))));
  // v68: the keel is behind the same Passport as everything else — go()
  // opens the pop-out gate first when the citizen has not entered.
  door.querySelector('[data-pv68-keel]')?.addEventListener('click', () => go('/nervous-system/?keel=1'));
  fillCounts(door);
}

/* ---- Retire every legacy enter=1 door on the underlying page ---- */

function sweepLegacyDoors() {
  try {
    document.querySelectorAll('a[href*="enter=1"],[onclick*="enter=1"],[data-href*="enter=1"]').forEach((el) => {
      if (el.closest('.pv657-door,.pv657-gate-wrap') || el.dataset.pv657Swept) return;
      el.dataset.pv657Swept = '1';
      if (el.tagName === 'A') el.removeAttribute('href');
      el.removeAttribute('onclick');
      el.removeAttribute('data-href');
      el.style.cursor = 'pointer';
      el.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openSignInGate('/nervous-system/'); }, true);
    });
  } catch { /* guarded */ }
}

function watchLegacyDoors() {
  sweepLegacyDoors();
  let passes = 0;
  const timer = setInterval(() => { sweepLegacyDoors(); if (++passes >= 8) clearInterval(timer); }, 1200);
  try {
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      setTimeout(() => { queued = false; sweepLegacyDoors(); }, 400);
    }).observe(document.body, { childList: true, subtree: true });
  } catch { /* interval passes already ran */ }
}

/* ---------------- Auto-behavior ---------------- */

function boot() {
  try {
    if (new URLSearchParams(location.search).get('stay') === 'city') return; // already replacing
    if (location.pathname === '/' || location.pathname === '/index.html') showFrontDoor();
    watchLegacyDoors();
    if (location.hash === '#signin') openSignInGate('/nervous-system/');
    window.addEventListener('hashchange', () => { if (location.hash === '#signin') openSignInGate('/nervous-system/'); });
  } catch { /* the door never breaks the page beneath it */ }
}

try {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
} catch { /* guarded */ }

export default { openSignInGate, isEntered };
