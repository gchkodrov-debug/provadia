/**
 * PROVADIA v18.0 (File 237 — Organization Law Unified Screen Navigation Bar)
 * ONE clean, unmistakable top screen switcher shared across EVERY File 237 / v18 screen
 * so visitors always know which screen they are on, what it holds, and how to step cleanly
 * to the next — without ever adding clutter to index.html's at-rest cylinder arrival!
 *
 * Exports:
 *   - PROVADIA_SCREENS_V18
 *   - detectCurrentScreen()
 *   - mountScreensNavV18(opts)
 *
 * Also exposes window.PROVADIA_SCREENS_NAV_V18 and auto-mounts if <div id="provadia-screens-nav-root">
 * is present or data-auto-mount="1" is set on the script tag.
 */

import { initCitizenArrangementV18 } from './provadia_citizen_arrangement_v18.mjs';

export const PROVADIA_SCREENS_V18 = Object.freeze([
  {
    id: 'w13',
    shortLabel: 'W13 Social Universe',
    title: 'World 13 · Social Media Universe',
    holds: 'Clockwork Aurelia Observatory · 6-Strata Eye · 7 Jarvis Social Hologram Cards',
    href: '/w13_social_universe.html',
    group: 'OBSERVATORY',
  },
  {
    id: 'eye',
    shortLabel: 'Eye #501',
    title: 'The Eye of Eternity (Product #501)',
    holds: 'Standalone Living Instrument · Real Earth · 29 Worlds · Solnik Inside',
    href: '/eye_of_eternity.html',
    group: 'OBSERVATORY',
  },
  {
    id: 'globe_film',
    shortLabel: 'Globe Film',
    title: 'Globe Film Screen · Ancient to Now',
    holds: 'Founder\'s Continuous Globe Film Loop · Film Agent · Solnik Reactions',
    href: '/globe_film.html',
    group: 'OBSERVATORY',
  },
  {
    id: 'blockchain',
    shortLabel: 'Blockchain Hub',
    title: 'PROVADIA Blockchain Screen',
    holds: 'Chain 777111 (22 Contracts) · Solana Coin Live · Blockchain News & Media',
    href: '/blockchain.html',
    group: 'CHAIN',
  },
  {
    id: 'contracts22',
    shortLabel: '22 Contracts & Buy',
    title: 'Chain 777111 · All 22 Contracts + Live DEX Buy',
    holds: 'All 22 Sovereign Contracts Whole · Inline MetaMask Connect · PRV ↔ PMUSD',
    href: '/contracts_22.html',
    group: 'CHAIN',
  },
  {
    id: 'coin',
    shortLabel: 'Coin & Buy',
    title: 'PROVADIA Solana Coin Screen',
    holds: 'Live Mint & Pool · Non-Custodial Phantom Connect · Direct Pool Swap',
    href: '/coin.html',
    group: 'CHAIN',
  },
  {
    id: 'wallet',
    shortLabel: 'Wallet',
    title: 'PROVADIA Non-Custodial Wallet',
    holds: 'Chain 777111 EVM + Solana Phantom Balances · Zero Custody · Zero Keys Held',
    href: '/wallet.html',
    group: 'CHAIN',
  },
  {
    id: 'nervous_system',
    shortLabel: 'Nervous System',
    title: 'PROVADIA Nervous System · Live Mesh & Model Registry',
    holds: '5 Platform Agents · 6 Runners · Film Agent · 200–300+ Living Model Registry',
    href: '/nervous_system.html',
    group: 'INTELLIGENCE',
  },
  {
    id: 'living_map',
    shortLabel: 'Living Map',
    title: 'Part C2 · The Living Map & Pinned Route Recipes',
    holds: '4 Concentric Rings · Live Real-Message Noodles · RED/AMBER Fallback · Receipt Inspector',
    href: '/living_map.html',
    group: 'INTELLIGENCE',
  },
  {
    id: 'house_panels',
    shortLabel: 'House Panels',
    title: 'House Panels · Telegram, Support & 4 Small Panels Row',
    holds: 'Telegram (@OneJobKitsBot) · Support (5-Min Watch) · Discord · Reddit · Trustpilot · Judge.me',
    href: '/house_panels.html',
    group: 'COMMUNITY',
  },
  {
    id: 'telegram',
    shortLabel: 'Telegram',
    title: 'Telegram Panel · @OneJobKitsBot Live House Door',
    holds: 'Live Send/Receive Console · Direct t.me/OneJobKitsBot Door · Mesh Agent Health',
    href: '/telegram_panel.html',
    group: 'COMMUNITY',
  },
  {
    id: 'support',
    shortLabel: 'Support',
    title: 'Customer Support Panel · 5-Minute Living Watch',
    holds: 'onejobkits@gmail.com Watch Discipline · Live Ticket Thread · Living-Seat Reply',
    href: '/support_panel.html',
    group: 'COMMUNITY',
  },
  {
    id: 'my_home',
    shortLabel: 'MY PROVADIA Home',
    title: 'MY PROVADIA · Citizen\'s Home (WA13)',
    holds: 'Private Sky-Sanctuary · Open Balcony · 4 Living Instruments · Solnik Consent',
    href: '/my_home.html',
    group: 'CITY',
  },
  {
    id: 'w15_agents',
    shortLabel: 'W15 Agents',
    title: 'W15 Agents\' City · 238 Living Bodies',
    holds: 'Solnik MCR-0150 · 6 Captains · 12 Pilot Specialists · Live Exchanges',
    href: '/w15_agents.html',
    group: 'CITY',
  },
  {
    id: 'city',
    shortLabel: 'Main City',
    title: 'PROVADIA Main Entrance & One Land',
    holds: 'Polished Door Cylinder · 29 Walk-In Worlds · Atlantis, Aurelia & Solnitsata',
    href: '/',
    group: 'CITY',
  },
]);

let navStylesInjected = false;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHrefWithApi(baseHref) {
  if (typeof window === 'undefined') return baseHref;
  try {
    const apiQ = new URLSearchParams(window.location.search).get('api');
    if (!apiQ) return baseHref;
    const sep = baseHref.includes('?') ? '&' : '?';
    return `${baseHref}${sep}api=${encodeURIComponent(apiQ)}`;
  } catch (_) {
    return baseHref;
  }
}

export function detectCurrentScreen(pathname = null) {
  const path = String(pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/')).toLowerCase();
  const find = (id) => PROVADIA_SCREENS_V18.find((s) => s.id === id) || PROVADIA_SCREENS_V18[PROVADIA_SCREENS_V18.length - 1];
  if (path.includes('w13_social_universe')) return find('w13');
  if (path.includes('eye_of_eternity')) return find('eye');
  if (path.includes('globe_film')) return find('globe_film');
  if (path.includes('blockchain')) return find('blockchain');
  if (path.includes('contracts_22')) return find('contracts22');
  if (path.includes('/coin.html') || path.endsWith('coin.html')) return find('coin');
  if (path.includes('wallet')) return find('wallet');
  if (path.includes('nervous_system')) return find('nervous_system');
  if (path.includes('living_map')) return find('living_map');
  if (path.includes('house_panels')) return find('house_panels');
  if (path.includes('telegram_panel')) return find('telegram');
  if (path.includes('support_panel')) return find('support');
  if (path.includes('my_home')) return find('my_home');
  if (path.includes('w15_agents')) return find('w15_agents');
  return find('city');
}

function injectNavStyles() {
  if (navStylesInjected || typeof document === 'undefined') return;
  navStylesInjected = true;
  const style = document.createElement('style');
  style.id = 'provadia-screens-nav-v18-styles';
  style.textContent = `
    .pnav18-bar {
      position: sticky;
      top: 0;
      left: 0;
      right: 0;
      z-index: 9900;
      display: flex;
      flex-direction: column;
      gap: 7px;
      padding: 10px 18px;
      background: linear-gradient(180deg, rgba(4, 8, 16, 0.96), rgba(6, 12, 24, 0.90));
      border-bottom: 1px solid rgba(236, 196, 106, 0.34);
      box-shadow: 0 10px 32px rgba(0, 0, 0, 0.56);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #eef6ff;
    }
    .pnav18-bar.is-fixed {
      position: fixed;
    }
    body.cinema-mode .pnav18-bar {
      display: none !important;
    }
    .pnav18-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .pnav18-brand {
      display: flex;
      align-items: center;
      gap: 11px;
      min-width: 0;
      text-decoration: none;
      color: inherit;
    }
    .pnav18-coin {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1.5px solid rgba(236, 196, 106, 0.72);
      box-shadow: 0 0 18px rgba(236, 196, 106, 0.34);
      object-fit: cover;
      flex-shrink: 0;
    }
    .pnav18-title-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .pnav18-wordmark {
      font-size: 12.5px;
      font-weight: 900;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #ecc46a;
    }
    .pnav18-here-pill {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 2px 9px;
      border-radius: 999px;
      border: 1px solid rgba(84, 232, 255, 0.52);
      background: rgba(84, 232, 255, 0.14);
      color: #7ef2ff;
    }
    .pnav18-holds {
      font-size: 11px;
      color: #9cb6d4;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: min(760px, 78vw);
    }
    .pnav18-next-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .pnav18-next-link {
      text-decoration: none;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid rgba(236, 196, 106, 0.56);
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.22), rgba(16, 28, 50, 0.90));
      color: #fff4d6;
      white-space: nowrap;
      transition: all 150ms ease;
    }
    .pnav18-next-link:hover {
      border-color: #ffe39b;
      box-shadow: 0 0 18px rgba(236, 196, 106, 0.34);
    }
    .pnav18-links {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .pnav18-link {
      text-decoration: none;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 5px 10px;
      border-radius: 9px;
      border: 1px solid rgba(84, 232, 255, 0.24);
      background: rgba(11, 20, 38, 0.84);
      color: #dcedff;
      white-space: nowrap;
      transition: all 140ms ease;
    }
    .pnav18-link:hover {
      border-color: #54e8ff;
      background: rgba(20, 42, 72, 0.92);
      color: #ffffff;
    }
    .pnav18-link.is-active {
      border-color: #ecc46a;
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.30), rgba(20, 74, 134, 0.48));
      color: #ffffff;
      box-shadow: 0 0 14px rgba(236, 196, 106, 0.24);
    }
    @media (min-width: 2400px) {
      .pnav18-bar { padding: 15px 30px; gap: 11px; }
      .pnav18-coin { width: 48px; height: 48px; }
      .pnav18-wordmark { font-size: 18px; }
      .pnav18-here-pill { font-size: 14px; padding: 4px 13px; }
      .pnav18-holds { font-size: 16px; }
      .pnav18-link, .pnav18-next-link { font-size: 15.5px; padding: 8px 16px; border-radius: 12px; }
    }
  `;
  document.head.appendChild(style);
}

export function mountScreensNavV18(opts = {}) {
  if (typeof document === 'undefined') return null;
  // Hard fence: NEVER mount over index.html's at-rest cylinder arrival!
  if (document.body.classList.contains('on-landing') && !opts.allowOnLanding) {
    return null;
  }
  injectNavStyles();

  const existing = document.getElementById('provadia-screens-nav-v18');
  if (existing) existing.remove();

  const current = (opts.activeId && PROVADIA_SCREENS_V18.find((s) => s.id === opts.activeId))
    || detectCurrentScreen();
  const curIdx = PROVADIA_SCREENS_V18.findIndex((s) => s.id === current.id);
  const nextScreen = PROVADIA_SCREENS_V18[(curIdx + 1) % PROVADIA_SCREENS_V18.length];

  const nav = document.createElement('nav');
  nav.id = 'provadia-screens-nav-v18';
  nav.className = `pnav18-bar${opts.fixed ? ' is-fixed' : ''}`;
  nav.setAttribute('aria-label', 'PROVADIA Organization Law Screen Switcher');

  nav.innerHTML = `
    <div class="pnav18-top">
      <a class="pnav18-brand" href="${esc(buildHrefWithApi('/'))}">
        <img class="pnav18-coin" src="/icons/provadia-coin-512.png" alt="PROVADIA Coin Logo" />
        <div style="min-width:0;">
          <div class="pnav18-title-row">
            <span class="pnav18-wordmark">PROVADIA</span>
            <span class="pnav18-here-pill">${esc(current.title)}</span>
          </div>
          <div class="pnav18-holds">${esc(current.holds)}</div>
        </div>
      </a>
      <div class="pnav18-next-wrap">
        <a class="pnav18-next-link" href="${esc(buildHrefWithApi(nextScreen.href))}">Next: ${esc(nextScreen.shortLabel)} →</a>
      </div>
    </div>
    <div class="pnav18-links">
      ${PROVADIA_SCREENS_V18.map((s) => `
        <a class="pnav18-link${s.id === current.id ? ' is-active' : ''}"
           href="${esc(buildHrefWithApi(s.href))}"
           data-screen-id="${esc(s.id)}"
           title="${esc(s.title)} — ${esc(s.holds)}">${esc(s.shortLabel)}</a>
      `).join('')}
    </div>
  `;

  const targetContainer = opts.container || document.getElementById('provadia-screens-nav-root');
  if (targetContainer) {
    targetContainer.innerHTML = '';
    targetContainer.appendChild(nav);
  } else {
    document.body.insertBefore(nav, document.body.firstChild);
  }

  // Auto-initialize Citizen Arrangement Law across every organized Part B screen (never on landing)
  if (!opts.disableArrangement) {
    try {
      initCitizenArrangementV18({ screenId: current.id });
    } catch (_) {}
  }

  return { element: nav, current, next: nextScreen };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_SCREENS_NAV_V18 = {
    PROVADIA_SCREENS_V18,
    detectCurrentScreen,
    mountScreensNavV18,
  };
  const autoMount = () => {
    if (document.getElementById('provadia-screens-nav-root') && !document.getElementById('provadia-screens-nav-v18')) {
      mountScreensNavV18();
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  } else {
    autoMount();
  }
}
