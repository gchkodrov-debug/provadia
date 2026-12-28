/**
 * PROVADIA 2026 Luxury Front Cover Engine (v4.1.0 — Block #20)
 * 60fps Golden Particle Earth Continents + 4K 24k-Gold PROVADIA Sovereign Coin Core,
 * 8-Door Direct Customer Portal Filter/Search/Ctrl+K Engine, 5-Device Modal & Live Status Sync.
 * Auto-pauses RAF when tab is hidden. A PROVADIA Production.
 */
(function() {
  const API_ORIGIN = (/(^|\.)provadiacoin\.com$/.test(window.location.hostname) || window.location.hostname.endsWith('.github.io'))
    ? 'https://api.provadiacoin.com'
    : '';

  // Access Law (v4.4.1): Never auto-mint or auto-seed any anonymous session/passport for public visitors.
  // Nobody enters or signs in without the Founder secret password; the sole public transaction is buying Official PROVADIA Coin directly.
  try {
    if (sessionStorage.getItem('provadia_citizen_passport') === 'CITIZEN-PASSPORT-PUBLIC-V410') {
      sessionStorage.removeItem('provadia_citizen_passport');
    }
  } catch (_) {}

  const PORTAL_DOORS_8 = [
    {
      id: 'door_1_terminal',
      featuredOrder: 1,
      telemetryPriority: 1,
      title: 'SOVEREIGN TERMINAL',
      description: 'Live 3-Model Command Center, Top PnL Bar & 6-Stream SSE Telemetry',
      tag: 'Live Telemetry',
      category: 'quant',
      platforms: ['web', 'desktop', 'mobile'],
      href: '/terminal/?tab=1'
    },
    {
      id: 'door_2_coin',
      featuredOrder: 2,
      telemetryPriority: 3,
      title: 'PROVADIA COIN DESK',
      description: 'Official Solana Mint (File 195) Non-Custodial Wallet Connect & Raydium/Jupiter Swap',
      tag: 'Web3 & Coin',
      category: 'web3',
      platforms: ['web', 'desktop', 'mobile'],
      href: '/terminal/?tab=7'
    },
    {
      id: 'door_3_wagon',
      featuredOrder: 3,
      telemetryPriority: 2,
      title: 'AETERNUM WAGON READ',
      description: 'Unified Real TradingView Chart, Multi-Asset Search & 12-Law Market DNA',
      tag: 'TradingView',
      category: 'quant',
      platforms: ['web', 'desktop', 'mobile'],
      href: '/terminal/?tab=6'
    },
    {
      id: 'door_4_warroom',
      featuredOrder: 4,
      telemetryPriority: 4,
      title: '3-MODEL WAR-ROOM',
      description: 'Adversarial Bear Auditor, Bull Tactician & Regime Judge Live Consensus',
      tag: 'AI Engines',
      category: 'quant',
      platforms: ['web', 'desktop', 'mobile'],
      href: '/terminal/?tab=3'
    },
    {
      id: 'door_5_streams',
      featuredOrder: 5,
      telemetryPriority: 2,
      title: '6-STREAM CAPITAL & BACKTESTER',
      description: 'Independent Stream Kill-Switches, Notarized Ticks & Walk-Forward Audits',
      tag: 'Quant Risk',
      category: 'quant',
      platforms: ['web', 'desktop', 'mobile'],
      href: '/terminal/?tab=4'
    },
    {
      id: 'door_6_contracts',
      featuredOrder: 6,
      telemetryPriority: 5,
      title: 'CHAIN 777111 & 22 CONTRACTS',
      description: 'Air-Gapped Sovereign EVM Registry, Bytecode Proofs & Hash-Chain Ledger',
      tag: 'Blockchain',
      category: 'web3',
      platforms: ['web', 'desktop'],
      href: '/terminal/?view=contracts'
    },
    {
      id: 'door_7_softwares',
      featuredOrder: 7,
      telemetryPriority: 6,
      title: '495+ SOFTWARE VAULT',
      description: 'Browser-Ready Living Software Suites, Custom Quote Studio & Super-Suites',
      tag: 'COMING SOON',
      category: 'software',
      platforms: ['web', 'desktop'],
      href: null,
      comingSoonLocked: true
    },
    {
      id: 'door_8_hypercity',
      featuredOrder: 8,
      telemetryPriority: 7,
      title: '3D HYPERCITY & 5-DEVICE DOORS',
      description: '173+ Connected Worlds Metropolis & Native Windows, Mac, iPad, iPhone, Android Installers',
      tag: 'COMING SOON',
      category: 'worlds',
      platforms: ['web', 'desktop', 'mobile'],
      href: null,
      comingSoonLocked: true
    }
  ];

  const DIR_STATE = {
    sideFilter: 'all',
    viewMode: 'grid',
    favorites: new Set()
  };

  try {
    const savedFavs = JSON.parse(localStorage.getItem('prv_v410_fav_doors') || '[]');
    if (Array.isArray(savedFavs)) savedFavs.forEach(k => DIR_STATE.favorites.add(k));
  } catch (_) {}

  window.openDownloadsModalV410 = function() {
    document.getElementById('downloadsModal')?.classList.add('open');
  };

  window.closeDownloadsModalV410 = function() {
    document.getElementById('downloadsModal')?.classList.remove('open');
  };

  window.toggleFavoriteDoorV410 = function(doorId, ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    if (DIR_STATE.favorites.has(doorId)) DIR_STATE.favorites.delete(doorId);
    else DIR_STATE.favorites.add(doorId);
    try { localStorage.setItem('prv_v410_fav_doors', JSON.stringify(Array.from(DIR_STATE.favorites))); } catch (_) {}
    window.applyDirectoryFiltersV410();
  };

  window.setSidebarFilterV410 = function(cat) {
    if (cat === 'software' || cat === 'worlds') {
      return false;
    }
    DIR_STATE.sideFilter = cat || 'all';
    document.querySelectorAll('#sidebarFilterGroup .prv-side-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-side-filter') === DIR_STATE.sideFilter);
    });
    const sel = document.getElementById('categoryFilterSelect');
    if (sel) sel.value = DIR_STATE.sideFilter;
    const labels = {
      all: 'ALL LIVE DESTINATIONS',
      quant: 'LIVE TRADING & AI TELEMETRY',
      web3: 'OFFICIAL PROVADIA COIN & CHAIN 777111',
      software: '495+ LIVING SOFTWARES & AI ENGINES',
      worlds: '3D HYPERCITY & 5-DEVICE INSTALLERS'
    };
    const bc = document.getElementById('directoryBreadcrumb');
    if (bc) bc.textContent = 'PORTAL DIRECTORY / ' + (labels[DIR_STATE.sideFilter] || 'ALL LIVE DESTINATIONS');
    window.applyDirectoryFiltersV410();
  };

  window.onCategoryDropdownChangeV410 = function(val) {
    window.setSidebarFilterV410(val || 'all');
  };

  window.setDirectoryViewModeV410 = function(mode) {
    DIR_STATE.viewMode = mode === 'list' ? 'list' : 'grid';
    document.getElementById('btnGridViewV410')?.classList.toggle('active', DIR_STATE.viewMode === 'grid');
    document.getElementById('btnListViewV410')?.classList.toggle('active', DIR_STATE.viewMode === 'list');
    document.getElementById('portalCardsGrid')?.classList.toggle('list-mode', DIR_STATE.viewMode === 'list');
  };

  window.clearPortalSearchV410 = function() {
    const inp = document.getElementById('portalSearchInput');
    if (inp) { inp.value = ''; inp.focus(); }
    window.applyDirectoryFiltersV410();
  };

  window.applyDirectoryFiltersV410 = function() {
    const q = (document.getElementById('portalSearchInput')?.value || '').trim().toLowerCase();
    const plat = document.getElementById('platformFilterSelect')?.value || 'all';
    const sortBy = document.getElementById('sortOrderSelect')?.value || 'featured';
    const kbd = document.getElementById('portalSearchKbdHint');
    const clr = document.getElementById('portalSearchClearBtn');
    if (kbd) kbd.style.display = q ? 'none' : '';
    if (clr) clr.style.display = q ? 'inline-block' : 'none';

    let list = PORTAL_DOORS_8.filter(item => {
      if (DIR_STATE.sideFilter !== 'all' && item.category !== DIR_STATE.sideFilter) return false;
      if (plat !== 'all' && !item.platforms.includes(plat)) return false;
      if (q) {
        const hay = (item.title + ' ' + item.description + ' ' + item.tag).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = list.slice().sort((a, b) => {
      const favDiff = (DIR_STATE.favorites.has(b.id) ? 1 : 0) - (DIR_STATE.favorites.has(a.id) ? 1 : 0);
      if (favDiff !== 0) return favDiff;
      if (sortBy === 'alpha') return a.title.localeCompare(b.title);
      if (sortBy === 'telemetry') return a.telemetryPriority - b.telemetryPriority;
      return a.featuredOrder - b.featuredOrder;
    });

    const grid = document.getElementById('portalCardsGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="prv-portal-card" style="grid-column:1/-1;text-align:center;color:var(--platinum)">No portals match your current filter. Click Clear to view all 8 live destinations.</div>';
      return;
    }

    grid.innerHTML = list.map(item => {
      const starred = DIR_STATE.favorites.has(item.id);
      if (item.comingSoonLocked) {
        return `<article class="prv-portal-card" data-door-id="${item.id}" data-door-category="${item.category}" data-coming-soon-locked="true" style="opacity:0.74">
        <div style="flex:1;min-width:240px">
          <div class="prv-card-top">
            <span class="prv-tag-pill">COMING SOON</span>
          </div>
          <h3 class="prv-card-title"><span style="color:var(--platinum);cursor:not-allowed">${item.title}</span></h3>
          <p class="prv-card-desc">${item.description}</p>
        </div>
        <div class="prv-card-actions">
          <button type="button" class="prv-btn" data-open-door="${item.id}" data-coming-soon-locked="true" disabled aria-disabled="true" onclick="return false" style="opacity:0.6;cursor:not-allowed">COMING SOON</button>
          <span style="font-size:10.5px;letter-spacing:0.14em;color:var(--platinum);text-transform:uppercase">LOCKED &bull; COMING SOON</span>
        </div>
      </article>`;
      }
      return `<article class="prv-portal-card" data-door-id="${item.id}" data-door-category="${item.category}">
        <div style="flex:1;min-width:240px">
          <div class="prv-card-top">
            <span class="prv-tag-pill">${item.tag}</span>
            <button type="button" class="prv-star-btn${starred ? ' starred' : ''}" aria-label="Favorite ${item.title}" onclick="toggleFavoriteDoorV410('${item.id}', event)">${starred ? '&#9733;' : '&#9734;'}</button>
          </div>
          <h3 class="prv-card-title"><a href="${item.href}">${item.title}</a></h3>
          <p class="prv-card-desc">${item.description}</p>
        </div>
        <div class="prv-card-actions">
          <a class="prv-btn prv-btn-gold" data-open-door="${item.id}" href="${item.href}">OPEN &rarr;</a>
          ${item.secondaryModal ? '<button type="button" class="prv-btn prv-btn-emerald" onclick="openDownloadsModalV410()">5-DEVICE INSTALLERS</button>' : '<span style="font-size:10.5px;letter-spacing:0.14em;color:var(--platinum);text-transform:uppercase">CITIZEN PASSPORT &bull; LIVE</span>'}
        </div>
      </article>`;
    }).join('');
  };

  ['click', 'touchend', 'pointerdown'].forEach(function(evtName) {
    document.addEventListener(evtName, function(ev) {
      const locked = ev.target && ev.target.closest && ev.target.closest('[data-coming-soon-locked="true"]');
      if (locked) {
        ev.preventDefault();
        ev.stopPropagation();
        return false;
      }
    }, true);
  });

  // Ctrl+K / Cmd+K shortcut for instant portal search
  document.addEventListener('keydown', function(ev) {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      const inp = document.getElementById('portalSearchInput');
      if (inp) {
        inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
        inp.focus();
      }
    } else if (ev.key === 'Escape') {
      window.closeDownloadsModalV410();
    }
  });

  window.applyDirectoryFiltersV410();

  // Live Status Pill from /api/quant/v25/status
  async function refreshCoverStatusPill() {
    try {
      const r = await fetch(API_ORIGIN + '/api/quant/v25/status');
      if (!r.ok) return;
      const d = await r.json();
      const txt = document.getElementById('liveCoverStatusText');
      if (txt && d && d.ok) {
        txt.textContent =
          'v' + (d.version || '4.1.0') +
          ' LIVE • BLOCK #' + (d.hashChainBlockNumber || 20) +
          ' • ' + (d.liveStreams6TickCount || 0) + ' NOTARIZED TICKS • PAPER MODE ($0.00 RISKED)';
      }
    } catch (_) {}
  }
  refreshCoverStatusPill();

  // 4K Golden Particle Earth Continents Sphere + Sculpted 24k-Gold PROVADIA Sovereign Coin Core + 3 Horological Rings
  const canvas = document.getElementById('provadiaGlobeCoinCanvas');
  const coinImg = document.getElementById('provadiaCoinMedallionImg');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const CX = W * 0.5;
    const CY = H * 0.48;
    const GLOBE_R = W * 0.345;

    // Stylized continental landmass bounding boxes [latMin, latMax, lonMin, lonMax] for golden continent particles
    const CONTINENTS = [
      [15, 70, -165, -55],  // North America
      [-55, 13, -82, -34],  // South America
      [35, 71, -10, 45],    // Europe
      [-35, 36, -18, 52],   // Africa
      [8, 74, 45, 148],     // Asia
      [-42, -10, 112, 154], // Australia
    ];

    function isContinent(latDeg, lonDeg) {
      for (let i = 0; i < CONTINENTS.length; i++) {
        const b = CONTINENTS[i];
        if (latDeg >= b[0] && latDeg <= b[1] && lonDeg >= b[2] && lonDeg <= b[3]) return true;
      }
      return false;
    }

    const particles = [];
    const totalPts = 1350;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < totalPts; i++) {
      const y = 1 - (i / (totalPts - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const latDeg = Math.asin(y) * (180 / Math.PI);
      const lonDeg = ((theta * 180 / Math.PI) % 360 + 540) % 360 - 180;
      const land = isContinent(latDeg, lonDeg);
      if (land || (i % 4 === 0)) {
        particles.push({
          y,
          rad,
          theta,
          land,
          size: land ? (2.3 + (i % 3) * 0.55) : 1.15
        });
      }
    }

    let rot = 0.45;
    let rafId = null;

    function drawProceduralCoinFallback(rCoin) {
      const g = ctx.createRadialGradient(CX - rCoin * 0.25, CY - rCoin * 0.25, rCoin * 0.1, CX, CY, rCoin);
      g.addColorStop(0, '#FFF5C8');
      g.addColorStop(0.45, '#E6C675');
      g.addColorStop(0.82, '#C9A24B');
      g.addColorStop(1, '#5A3F0B');
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, rCoin, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFF0B3';
      ctx.stroke();
      ctx.fillStyle = '#140D02';
      ctx.font = '700 ' + Math.round(rCoin * 1.1) + 'px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('P', CX, CY + 4);
      ctx.restore();
    }

    function renderFrame() {
      ctx.clearRect(0, 0, W, H);

      // Volumetric warm 24k-gold core aura & light rays
      const aura = ctx.createRadialGradient(CX, CY, GLOBE_R * 0.12, CX, CY, GLOBE_R * 1.35);
      aura.addColorStop(0, 'rgba(245, 215, 127, 0.30)');
      aura.addColorStop(0.42, 'rgba(212, 175, 55, 0.11)');
      aura.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(CX, CY);
      for (let ray = 0; ray < 12; ray++) {
        ctx.save();
        ctx.rotate(rot * 0.18 + (ray * Math.PI) / 6);
        const rg = ctx.createLinearGradient(0, 0, GLOBE_R * 1.25, 0);
        rg.addColorStop(0, 'rgba(245, 215, 127, 0.11)');
        rg.addColorStop(1, 'rgba(212, 175, 55, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(GLOBE_R * 1.24, -28);
        ctx.lineTo(GLOBE_R * 1.24, 28);
        ctx.lineTo(0, 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 3 Concentric Horological Golden Orbital Pedestal Rings below & around the Globe
      const pedestalY = CY + GLOBE_R * 0.86;
      [1.08, 0.84, 0.60].forEach((scale, idx) => {
        ctx.save();
        ctx.translate(CX, pedestalY + idx * 14);
        ctx.scale(1, 0.23);
        ctx.beginPath();
        ctx.arc(0, 0, GLOBE_R * scale, 0, Math.PI * 2);
        ctx.lineWidth = idx === 0 ? 3.5 : 2.2;
        ctx.strokeStyle = idx === 0 ? 'rgba(245, 215, 127, 0.56)' : 'rgba(212, 175, 55, 0.34)';
        ctx.stroke();
        ctx.restore();
      });

      // Back-hemisphere golden Earth particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const ang = p.theta + rot;
        const z = Math.sin(ang) * p.rad;
        if (z >= 0) continue;
        const x = CX + Math.cos(ang) * p.rad * GLOBE_R;
        const y = CY - p.y * GLOBE_R;
        const alpha = (p.land ? 0.26 : 0.10) * (1 + z * 0.55);
        ctx.fillStyle = 'rgba(212, 175, 55, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x, y, p.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer horological gimbal ring
      ctx.save();
      ctx.translate(CX, CY);
      ctx.rotate(-0.24);
      ctx.scale(1.13, 0.38);
      ctx.beginPath();
      ctx.arc(0, 0, GLOBE_R, 0, Math.PI * 2);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = 'rgba(245, 215, 127, 0.42)';
      ctx.stroke();
      ctx.restore();

      // Sculpted 4K 24k-Gold PROVADIA Sovereign Coin glowing inside the Globe's Core
      const rCoin = GLOBE_R * 0.56;
      ctx.save();
      ctx.shadowColor = 'rgba(245, 215, 127, 0.52)';
      ctx.shadowBlur = 38;
      if (coinImg && coinImg.complete && coinImg.naturalWidth > 0) {
        ctx.drawImage(coinImg, CX - rCoin, CY - rCoin, rCoin * 2, rCoin * 2);
      } else {
        drawProceduralCoinFallback(rCoin);
      }
      ctx.restore();

      // Front-hemisphere golden Earth continent particles orbiting across the coin core
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const ang = p.theta + rot;
        const z = Math.sin(ang) * p.rad;
        if (z < 0) continue;
        const x = CX + Math.cos(ang) * p.rad * GLOBE_R;
        const y = CY - p.y * GLOBE_R;
        const alpha = p.land ? (0.48 + z * 0.50) : (0.14 + z * 0.16);
        ctx.fillStyle = p.land
          ? 'rgba(245, 215, 127, ' + Math.min(0.98, alpha).toFixed(3) + ')'
          : 'rgba(201, 162, 75, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x, y, p.size * (0.85 + z * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp golden sphere meridian rim
      ctx.beginPath();
      ctx.arc(CX, CY, GLOBE_R, 0, Math.PI * 2);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(245, 215, 127, 0.28)';
      ctx.stroke();

      rot += 0.0038;
      if (!document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    }

    renderFrame();
    document.addEventListener('visibilitychange', function() {
      if (!document.hidden && rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    });
    if (coinImg) {
      coinImg.addEventListener('load', function() {
        if (document.hidden) renderFrame();
      });
    }
  }
})();
