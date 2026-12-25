// /js/provadia_my_home_hud_layout_v80.mjs
// PROVADIA v80 Phase F — zero-overlap HUD layout for /my_home.html.
// Desktop: the legacy fixed panels (fh19 drawer/launcher, wa03 coin pedestal, v47 agent dock, v58 balcony portals,
// pv656 drawer/pill, v654 toggle, inline comms toggle, muse orb) are stacked into non-overlapping zones with CSS only.
// Phones (<= 760 px): lower-priority panels are collected into a "More panels" sheet behind one toggle.
// No panel is removed; every control stays reachable. A PROVADIA Production.

const CSS = `
@media (min-width: 761px) {
  aside.fh19-drawer { top: 178px !important; bottom: 214px !important; height: auto !important; max-height: none !important; max-width: 430px !important; overflow-y: auto !important; }
  #pv-v656-share { left: 14px !important; bottom: 16px !important; top: auto !important; }
  #v47-personal-agent-dock { left: 14px !important; bottom: 56px !important; top: auto !important; }
  #wa03-home-coin-pedestal { left: 14px !important; bottom: 108px !important; top: auto !important; }
  #provadia-balcony-portals-v58 { bottom: 115px !important; top: auto !important; }
  #provadia-muse-support-orb { right: 16px !important; bottom: 16px !important; }
  #prv-inline-comms-toggle { right: 14px !important; bottom: 66px !important; top: auto !important; }
  #pv-v654-toggle { right: 14px !important; bottom: 102px !important; top: auto !important; }
  button.pv656-pill { right: 16px !important; bottom: 147px !important; top: auto !important; }
  div.pv656-drawer { bottom: 196px !important; height: auto !important; max-height: calc(100vh - 260px) !important; overflow-y: auto !important; }
}
@media (max-width: 760px) {
  div.fh19-launcher { top: calc(var(--v80-home-nav-h, 245px) + 8px) !important; }
  nav.mh16-dock { bottom: 68px !important; top: auto !important; max-height: 34vh !important; overflow-y: auto !important; }
  body.v80-more-open nav.mh16-dock { display: none !important; }
  div.pv656-drawer { top: calc(var(--v80-home-nav-h, 245px) + 8px) !important; bottom: 64px !important; max-height: none !important; z-index: 99958 !important; }
  #provadia-muse-support-orb { right: 8px !important; bottom: 12px !important; }
  #v80-home-more-btn { position: fixed; left: 8px; bottom: 12px; z-index: 99960; width: 98px; max-width: 98px; white-space: normal; box-sizing: border-box; padding: 8px 10px; border-radius: 12px;
    border: 1px solid #D4AF37; background: #050505; color: #F5F1E6; font: 700 11px/1.2 Inter, system-ui, sans-serif; cursor: pointer; }
  #v80-home-more-sheet { position: fixed; left: 8px; right: 8px; bottom: 64px; top: calc(var(--v80-home-nav-h, 245px) + 8px); z-index: 99955;
    display: none; overflow-y: auto; padding: 10px; border-radius: 14px; background: rgba(5,5,5,.97); border: 1px solid rgba(212,175,55,.6); }
  body.v80-more-open #v80-home-more-sheet { display: block; }
  #v80-home-more-sheet > * { position: static !important; transform: none !important; inset: auto !important; margin: 0 0 8px 0 !important;
    width: auto !important; max-width: none !important; left: auto !important; right: auto !important; top: auto !important; bottom: auto !important; display: block; }
}
#v80-home-more-btn, #v80-home-more-sheet { display: none; }
@media (max-width: 760px) { #v80-home-more-btn { display: block; } }
`;
const MOBILE_SHEET = ['#wa03-home-coin-pedestal', '#provadia-balcony-portals-v58', '#pv-v654-toggle', 'button.pv656-pill', '#v47-personal-agent-dock', '#prv-inline-comms-toggle', '#pv-v656-share'];

function mount() {
  if (document.getElementById('v80-home-hud-layout')) return;
  const st = document.createElement('style'); st.id = 'v80-home-hud-layout'; st.textContent = CSS; document.head.appendChild(st);
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'v80-home-more-btn'; btn.textContent = 'More panels ▴'; btn.setAttribute('aria-expanded', 'false');
  const sheet = document.createElement('div'); sheet.id = 'v80-home-more-sheet'; sheet.setAttribute('role', 'region'); sheet.setAttribute('aria-label', 'More home panels');
  document.body.appendChild(sheet); document.body.appendChild(btn);
  btn.addEventListener('click', () => { const o = document.body.classList.toggle('v80-more-open'); btn.setAttribute('aria-expanded', String(o)); btn.textContent = o ? 'Close panels ▾' : 'More panels ▴'; });
  const mq = window.matchMedia('(max-width: 760px)');
  const home = new Map(); // element -> original parent/next sibling (restored on desktop)
  function navH() { const n = document.querySelector('header.home-nav'); if (n) document.documentElement.style.setProperty('--v80-home-nav-h', Math.ceil(n.getBoundingClientRect().height) + 'px'); }
  // phones: the v65.6 wardrobe drawer auto-opens on the personal hub and covers the whole dashboard — start it closed
  // once (the WARDROBE pill in "More panels" still opens it). Desktop keeps the original auto-open.
  let wardrobeClosedOnce = false;
  function sync() {
    navH();
    if (mq.matches && !wardrobeClosedOnce) { const d = document.querySelector('div.pv656-drawer.open'); if (d) { d.classList.remove('open'); wardrobeClosedOnce = true; } }
    for (const sel of MOBILE_SHEET) {
      const el = document.querySelector(sel); if (!el) continue;
      if (mq.matches && el.parentElement !== sheet) { home.set(el, { p: el.parentElement, n: el.nextSibling }); sheet.appendChild(el); }
      else if (!mq.matches && el.parentElement === sheet) { const h = home.get(el); if (h && h.p) h.p.insertBefore(el, h.n && h.n.parentNode === h.p ? h.n : null); }
    }
    if (!mq.matches) { document.body.classList.remove('v80-more-open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'More panels ▴'; }
  }
  sync();
  let n = 0; const t = setInterval(() => { sync(); if (++n > 40) clearInterval(t); }, 500); // legacy panels mount asynchronously
  mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
  window.addEventListener('resize', navH);
  window.__v80HomeHudLayout = { sync, sheet, moved: () => [...sheet.children].map((e) => e.id || e.className), get wardrobeClosedOnMobile() { return wardrobeClosedOnce; } };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
export default mount;
