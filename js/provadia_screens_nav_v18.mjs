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
  // --- CITIZEN DESTINATIONS (Citizens meet their home & tools first!) ---
  {
    id: 'my_home',
    shortLabel: 'MY PROVADIA Home',
    title: 'MY PROVADIA · Citizen\'s Home (WA13)',
    holds: 'Private Sky-Sanctuary · Open Balcony · 4 Living Instruments · Solnik Consent',
    href: '/my_home.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'passport',
    shortLabel: 'Passport',
    title: 'PROVADIA Civilization Passport (Free Forever)',
    holds: 'Private Citizen Identity · Earned Reputation · Owned .prv.html Cartridges · Agent Chronicle',
    href: '/passport.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'living_mint',
    shortLabel: 'Living Mint',
    title: 'WA03 · The Living Mint (7-Station Balancier Press)',
    holds: 'Center-Plaza Coin Minting · Offline Worker Solnik · $245 USD / $196 IN PROVADIA · 0% Cut · Non-Custodial',
    href: '/mint',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'rpg_comms',
    shortLabel: 'In-World RPG Comms',
    title: 'PROVADIA In-World RPG Communications (Text · Live Voice · Live 18+ Video)',
    holds: '25m Proximity Bubbles · Friend Whispers · 2-4 Party Live Voice & 18+ Video · Citizen Controls · Zero Recording',
    href: '/rpg_comms.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'computer',
    shortLabel: 'Computer',
    title: 'PROVADIA Browser Computer · Sovereign In-Tab Linux & Karpathy Offline Labs',
    holds: 'Real Alpine x86 Linux · Python 3 · ConvNetJS · ReinforceJS · llama2.c WASM · micrograd · Offline',
    href: '/computer/',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'crew_university',
    shortLabel: 'Crew University',
    title: 'PROVADIA Crew University · Zero-to-Hero, LLM101n Syllabus & Chain 777111 Academy',
    holds: 'Citizen AI Literacy ($0 Passport Seal) · Honest LLM101n Map · Clean-Room Crypto · reader3 · makemore · Archive TF-IDF',
    href: '/crew_university.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'tools',
    shortLabel: 'Free Solnik Tools',
    title: '10 Free Instant Solnik Micro-Tools & Sovereign Cartridges',
    holds: 'Zero Sign-In Wall · 3-Second Offline Domain Solvers · Downloadable .prv.html Cartridges',
    href: '/tools/index.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'eye',
    shortLabel: 'Eye of Eternity',
    title: 'The Eye of Eternity (Product #501)',
    holds: 'Standalone Living Instrument · Real Earth · 4600 BCE Solnitsata Ring · Solnik Inside',
    href: '/eye_of_eternity.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'ha_e01',
    shortLabel: 'Harmonic Atlas',
    title: 'Harmonic Atlas · HA-E01 v11.5.0-rc1 (17 Physical Control Stations)',
    holds: 'Living 3D Scientific Instrument · Offline Radix-2 FFT · Solnik Inside · Honest Mock/Unmeasured Labels',
    href: '/ha_e01/',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'w13',
    shortLabel: 'W13 Social',
    title: 'World 13 · Social Media Universe',
    holds: 'Clockwork Aurelia Observatory · 6-Strata Eye · 7 Jarvis Social Hologram Cards',
    href: '/w13_social_universe.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'w15_agents',
    shortLabel: 'W15 Plaza',
    title: 'W15 Agents\' City · 238 Living Bodies',
    holds: 'Solnik MCR-0150 · 6 Captains · 12 Pilot Specialists · Live Exchanges',
    href: '/w15_agents.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'w18_estates',
    shortLabel: 'W18 Estates 3D',
    title: 'W18 Sovereign Estates & Digital City (3D World)',
    holds: 'The Folded Acre · Constitution Hall · 11 Chambers · Free Homes Forever · Protected Commons · Solnik Inside',
    href: '/w18_sovereign_estates_world.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'w20_exchange',
    shortLabel: 'W20 Exchange 3D',
    title: 'W20 Wallet, Exchange & DeFi Universe (3D World)',
    holds: 'The Divided Tide · 8 Chambers · Chain 777111 vs Solana · Deterministic AMM · Payment Law · Solnik Inside',
    href: '/w20_wallet_exchange_world.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'w21_ledger',
    shortLabel: 'W21 Ledger 3D',
    title: 'W21 Blockchain Nervous System & Sovereign Ledger Hall (3D World)',
    holds: '22 Chain 777111 Contract Monoliths · Dual-World Astral Orrery · Non-Custodial · Proof-of-Craft · Solnik Inside',
    href: '/w21_blockchain_world.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'w29_shield',
    shortLabel: 'W29 Sovereign Shield',
    title: 'World 29 · The Sovereign Shield (Built Last · On Top of All 28 Worlds)',
    holds: 'Pre-Tx eth_call Security Chamber · Protected Civic Commons Lock (W23–W26, W29) · 8-Door Gate · Founder GOV-01',
    href: '/w29_sovereign_shield_world.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'globe_film',
    shortLabel: 'Globe Film',
    title: 'First-Hour Presentation · The Globe Film',
    holds: 'Ancient to Now 4K Master · Film Agent · Solnik Live Reactions',
    href: '/globe_film.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'house_panels',
    shortLabel: 'House Panels',
    title: 'House Panels · Telegram, Support & 4 Small Panels',
    holds: 'Telegram (@ProvadiaSupportBot) · Support (5-Min Watch) · Discord · Reddit · Trustpilot · Judge.me',
    href: '/house_panels.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'coin',
    shortLabel: 'PROVADIA Coin',
    title: 'PROVADIA Solana Coin & 15% Mint Discount',
    holds: 'Live Mint & Pool · Server-Side Quote · Non-Custodial Phantom Swap · Salt-Mint Vault',
    href: '/coin.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'wallet',
    shortLabel: 'Wallet',
    title: 'PROVADIA Non-Custodial Wallet',
    holds: 'Chain 777111 EVM + Solana Phantom Balances · Zero Custody · Zero Keys Held',
    href: '/wallet.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'city',
    shortLabel: 'Main City (Atlantis)',
    title: 'PROVADIA Main Entrance · Atlantis Waterfront & One Land',
    holds: 'Polished Door Cylinder · Original Atlantis Waterfront · 29 Walk-In Worlds · Aurelia & Solnitsata',
    href: '/?stay=city&enter=1',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'w02_living_die',
    shortLabel: 'W02 Living Die',
    title: 'World 02 · Living Mint & The Hollow Die',
    holds: '29/29 Complete World Route · #017 Tarek Vance · #025 Caelum Sovereign · Living Tool',
    href: '/w02_living_die_world.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'w15_cinema',
    shortLabel: 'W15 Cinema',
    title: 'World 15 · Grand Sky-Amphitheater & Premiere Atrium',
    holds: 'Premiere Screen · Playable Shorts · Episode 1 Countdown · Creator Hologram Slots · Chronicle Stele',
    href: '/w15_cinema_world.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'ep01_threshold_arch',
    shortLabel: 'EP01 The Arch',
    title: 'Episode 1 · The Threshold Arch & Ivo v44',
    holds: 'Playable Street Corner · Ivo v44 AI Cyborg · Dry-Way Magic · Tag 419 Chronicle Clue',
    href: '/the_arch/',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'ep02_animated_kingdom',
    shortLabel: 'EP02 Kingdom',
    title: 'Episode 2 · Enchanted Animated Fairy-Tale Kingdom',
    holds: 'Cel-Shaded Origami Castles · Luminous Ink-Scroll Bridges · Host #102 Lyra Inkweaver',
    href: '/ep02_animated_kingdom.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'ep03_cosmic_nebula',
    shortLabel: 'EP03 Nebula',
    title: 'Episode 3 · Cosmic Clockwork & Deep-Space Dimension',
    holds: 'Mirror-Mandala Portals · Brass Astrolabe Rings · Harmonic Star-Bridges · Host #044 Astraea Chronos',
    href: '/ep03_cosmic_nebula.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'ep04_ancient_origins',
    shortLabel: 'EP04 Origins',
    title: 'Episode 4 · 4600 BC Prehistoric Provadia-Solnitsata & Jade Dynasty',
    holds: 'Salt-Crystal Temple Mounds · Varna Gold Sun-Altars · Jade Seismoscope · #066 & #069',
    href: '/ep04_ancient_origins.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  {
    id: 'ep05_sky_megacity',
    shortLabel: 'EP05 Megacity',
    title: 'Episode 5 · Alien Mother-of-Pearl Sky-Island Megacity (Islands 30-59)',
    holds: 'Bioluminescent Sky Islands · Levitating Brine Waterfalls · Sky-Dock Beacons · #230 Aetherion',
    href: '/ep05_sky_megacity.html',
    tier: 'CITIZEN',
    group: 'CITIZEN',
  },
  // --- BUILDER / INFRASTRUCTURE (Clearly separated from Citizen Destinations) ---
  {
    id: 'living_map',
    shortLabel: 'Living Map',
    title: 'Part C2 · The Living Map & Pinned Route Recipes',
    holds: '4 Concentric Rings · Live Real-Message Noodles · RED/AMBER Fallback · Receipt Inspector',
    href: '/living_map.html',
    tier: 'BUILDER',
    group: 'BUILDER',
  },
  {
    id: 'nervous_system',
    shortLabel: 'Nervous System',
    title: 'PROVADIA Nervous System · Live Mesh, Watchman & Model Registry',
    holds: '5 Platform Agents · 6 Runners · Watchman 10-Min Patrol · 200-300+ Living Models',
    href: '/nervous_system.html',
    tier: 'BUILDER',
    group: 'BUILDER',
  },
  {
    id: 'karpathy_loop_proof',
    shortLabel: 'Karpathy Loop Proof',
    title: 'File 304 · PROVADIA Karpathy Loop v1.0 & Clean-Room Blind Council Proof',
    holds: '30 Git Experiments · 89.41→99.01 Offline Score · Kept Diffs · Wi-Fi-OFF Test Box · Blind Council · $0.00',
    href: '/karpathy_loop_proof.html',
    tier: 'BUILDER',
    group: 'BUILDER',
  },
  {
    id: 'contracts22',
    shortLabel: '22 Contracts',
    title: 'Chain 777111 · All 22 Contracts + Gasless Proof-of-Craft',
    holds: 'All 22 Sovereign Contracts Whole · Inline MetaMask Connect · PRV / PMUSD',
    href: '/contracts_22.html',
    tier: 'BUILDER',
    group: 'BUILDER',
  },
  {
    id: 'blockchain',
    shortLabel: 'Blockchain Hub',
    title: 'PROVADIA Blockchain Screen',
    holds: 'Chain 777111 (22 Contracts) · Solana Coin Live · Blockchain News & Media',
    href: '/blockchain.html',
    tier: 'BUILDER',
    group: 'BUILDER',
  },
  {
    id: 'telegram',
    shortLabel: 'Telegram',
    title: 'Telegram Panel · @ProvadiaSupportBot Live House Door',
    holds: 'Live Send/Receive Console · Direct t.me/ProvadiaSupportBot Door · Mesh Agent Health',
    href: '/telegram_panel.html',
    tier: 'BUILDER',
    group: 'BUILDER',
  },
  {
    id: 'crew_room',
    shortLabel: 'Crew War Room (Internal)',
    title: 'PROVADIA Crew War Room · Internal Builder Layer (#provadia-*)',
    holds: 'Gated Internal Crew Room · 7 Seats · Pinned Fences · Live v18.1 Mesh Log & Living Map Links',
    href: '/crew_room.html',
    tier: 'BUILDER',
    group: 'BUILDER',
  },
  {
    id: 'support',
    shortLabel: 'Customer Support',
    title: 'Customer Support · 5-Minute Living Watch',
    holds: 'Customer Support Desk · Live Ticket Thread · Living-Seat Reply',
    href: '/support_panel.html',
    tier: 'BUILDER',
    group: 'BUILDER',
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
  const hash = typeof window !== 'undefined' ? String(window.location.hash || '').toLowerCase() : '';
  const find = (id) => PROVADIA_SCREENS_V18.find((s) => s.id === id) || PROVADIA_SCREENS_V18[0];
  if (path.includes('/computer') || path.endsWith('computer.html')) return find('computer');
  if (path.includes('crew_university')) return find('crew_university');
  if (path.includes('karpathy_loop_proof')) return find('karpathy_loop_proof');
  if (path.includes('crew_room')) return find('crew_room');
  if (path.includes('rpg_comms')) return find('rpg_comms');
  if (path.includes('/mint')) return find('living_mint');
  if (path.includes('/tools')) return find('tools');
  if (path.includes('passport') || (path.includes('my_home') && hash.includes('passport'))) return find('passport');
  if (path.includes('my_home')) return find('my_home');
  if (path.includes('w13_social_universe')) return find('w13');
  if (path.includes('eye_of_eternity')) return find('eye');
  if (path.includes('/ha_e01') || path.includes('harmonic_atlas')) return find('ha_e01');
  if (path.includes('w02_living_die_world')) return find('w02_living_die');
  if (path.includes('w15_cinema_world')) return find('w15_cinema');
  if (path.includes('/the_arch') || path.includes('ep01_threshold_arch')) return find('ep01_threshold_arch');
  if (path.includes('ep02_animated_kingdom')) return find('ep02_animated_kingdom');
  if (path.includes('ep03_cosmic_nebula')) return find('ep03_cosmic_nebula');
  if (path.includes('ep04_ancient_origins')) return find('ep04_ancient_origins');
  if (path.includes('ep05_sky_megacity')) return find('ep05_sky_megacity');
  if (path.includes('globe_film')) return find('globe_film');
  if (path.includes('w29_sovereign_shield_world')) return find('w29_shield');
  if (path.includes('w21_blockchain_world')) return find('w21_ledger');
  if (path.includes('w20_wallet_exchange_world')) return find('w20_exchange');
  if (path.includes('w18_sovereign_estates_world')) return find('w18_estates');
  if (path.includes('blockchain')) return find('blockchain');
  if (path.includes('contracts_22')) return find('contracts22');
  if (path.includes('/coin.html') || path.endsWith('coin.html')) return find('coin');
  if (path.includes('wallet')) return find('wallet');
  if (path.includes('nervous_system')) return find('nervous_system');
  if (path.includes('living_map')) return find('living_map');
  if (path.includes('house_panels')) return find('house_panels');
  if (path.includes('telegram_panel')) return find('telegram');
  if (path.includes('support_panel')) return find('support');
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
    .pnav18-tier-group {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-wrap: wrap;
    }
    .pnav18-tier-label {
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      padding: 3px 8px;
      border-radius: 6px;
      border: 1px solid rgba(236, 196, 106, 0.36);
      background: rgba(42, 30, 12, 0.72);
      color: #f8dea0;
      white-space: nowrap;
    }
    .pnav18-tier-label.is-builder {
      border-color: rgba(84, 232, 255, 0.32);
      background: rgba(10, 32, 48, 0.72);
      color: #7ef2ff;
    }
    .pnav18-tier-divider {
      width: 1px;
      height: 18px;
      background: rgba(236, 196, 106, 0.34);
      margin: 0 4px;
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
    .pnav18-link.is-builder {
      border-color: rgba(126, 242, 255, 0.18);
      background: rgba(8, 16, 30, 0.74);
      color: #9cb6d4;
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
      <a class="pnav18-brand" href="${esc(buildHrefWithApi('/?stay=city&enter=1'))}">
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
      <div class="pnav18-tier-group" data-nav-tier="CITIZEN" aria-label="Citizen Destinations">
        <span class="pnav18-tier-label">Citizen</span>
        ${PROVADIA_SCREENS_V18.filter((s) => s.tier !== 'BUILDER').map((s) => `
          <a class="pnav18-link${s.id === current.id ? ' is-active' : ''}"
             href="${esc(buildHrefWithApi(s.href))}"
             data-screen-id="${esc(s.id)}"
             data-tier="CITIZEN"
             title="${esc(s.title)} — ${esc(s.holds)}">${esc(s.shortLabel)}</a>
        `).join('')}
      </div>
      <span class="pnav18-tier-divider" aria-hidden="true"></span>
      <div class="pnav18-tier-group" data-nav-tier="BUILDER" aria-label="Builder and Infrastructure">
        <span class="pnav18-tier-label is-builder">Builder / Infra</span>
        ${PROVADIA_SCREENS_V18.filter((s) => s.tier === 'BUILDER').map((s) => `
          <a class="pnav18-link is-builder${s.id === current.id ? ' is-active' : ''}"
             href="${esc(buildHrefWithApi(s.href))}"
             data-screen-id="${esc(s.id)}"
             data-tier="BUILDER"
             title="${esc(s.title)} — ${esc(s.holds)}">${esc(s.shortLabel)}</a>
        `).join('')}
      </div>
    </div>
  `;

  const targetContainer = opts.container || document.getElementById('provadia-screens-nav-root');
  if (targetContainer) {
    targetContainer.innerHTML = '';
    targetContainer.appendChild(nav);
  } else {
    document.body.insertBefore(nav, document.body.firstChild);
  }

  // Auto-initialize Citizen Arrangement Law across every organized Part B screen (skip on offline/sandboxed /computer room so Airplane Mode stays 100% zero-network)
  if (!opts.disableArrangement && current.id !== 'computer' && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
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
