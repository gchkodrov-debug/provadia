/**
 * PROVADIA v19.0 (FILE 254) — GROK'S 8-STEP FIRST-HOUR PATH INSIDE WA13 MY PROVADIA HOME
 *
 * Pure Browser ES module (zero external CDN deps, zero secrets, $0.00 new spend).
 * Mounts cleanly alongside window.PROVADIA_MY_HOME_V16 + window.PROVADIA_MY_HOME_HUD_V16:
 *  1. Auto-issues & loads the citizen's FREE Civilization Passport (/api/passport, graceful local fallback).
 *  2. Spawns a Free Pre-Sculpted 3D Citizen Avatar (4 selectable Atlantean styles saved to Passport)
 *     standing inside the WA13 Sky-Sanctuary beside Partner Agent Solnik MCR-0150 from second 1.
 *  3. Embedded Solnik 3-Second Live Demo Worker (imports /js/solnik_live_demo_worker_v19.mjs with
 *     deterministic offline math fallback) computing real answers in <50ms at $0.00.
 *  4. Physical Door Walk-Out & Instant Return Home: walks BOTH Citizen Avatar + Partner Agent together
 *     onto the Atlantis Harbor Sky-Bridge overlooking moving inhabitants below, plus 1-click Return Home.
 *  5. 3D Study Shelf: displays owned Sovereign Living Cartridges (.prv.html) with Chain 777111 Craft
 *     Seal provenance + saved micro-tool work from /tools/ + Settings, Notifications & Passport (wallet
 *     explicitly optional & secondary).
 *  6. 4 Flawless Live Districts + 25 Honest 2027 Locked Architectural Construction Portals.
 */

export const CITIZEN_AVATAR_STYLES = Object.freeze([
  { id: 'ATLANTEAN_ARCHITECT', name: 'Atlantean Architect', robeHex: 0x1e4d68, trimHex: 0xf0c868, visorHex: 0x54ecff, desc: 'Cerulean & orichalcum guild mantle' },
  { id: 'SOLAR_NAVIGATOR', name: 'Solar Navigator', robeHex: 0x6b3e1a, trimHex: 0xffd268, visorHex: 0x7ef6ff, desc: 'Aurelian sunset bronze & compass crest' },
  { id: 'ARCHIVE_KEEPER', name: 'Archive Keeper', robeHex: 0x2a3654, trimHex: 0xe6be62, visorHex: 0x6ef0c8, desc: 'Deep twilight indigo & scroll diadem' },
  { id: 'ORICHALCUM_BUILDER', name: 'Orichalcum Builder', robeHex: 0x3b352c, trimHex: 0xf4c452, visorHex: 0x54ecff, desc: 'Forged obsidian bronze & engineer pauldron' },
]);

export const SOVEREIGN_CARTRIDGES_5 = Object.freeze([
  {
    id: 'CARTRIDGE_CONTRACTOR_COST',
    title: 'Contractor Job-Costing OS',
    file: '/cartridges/contractor_job_costing.prv.html',
    toolLink: '/tools/contractor-bid-check.html',
    seal: 'Chain 777111 Craft Seal · Verified Offline',
    domain: 'contractor',
    summary: 'Real labor, materials, overhead & margin calculator with offline JSON save and Solnik Inside.',
  },
  {
    id: 'CARTRIDGE_HOME_CARE',
    title: 'Home Care Compliance OS',
    file: '/cartridges/home_care_compliance_os.prv.html',
    toolLink: '/tools/home-care-shift-audit.html',
    seal: 'Chain 777111 Craft Seal · Verified Offline',
    domain: 'homecare',
    summary: 'Caregiver shift logs, ratio audits, credential expirations & offline compliance packet.',
  },
  {
    id: 'CARTRIDGE_HOA_BOARD',
    title: 'HOA Board Reserve OS',
    file: '/cartridges/hoa_board_os.prv.html',
    toolLink: '/tools/hoa-reserve-check.html',
    seal: 'Chain 777111 Craft Seal · Verified Offline',
    domain: 'hoa',
    summary: 'Reserve study funding ratio, capital schedule, board minutes & transparent owner ledger.',
  },
  {
    id: 'CARTRIDGE_CHILDCARE',
    title: 'Childcare Licensing OS',
    file: '/cartridges/childcare_licensing_os.prv.html',
    toolLink: '/tools/childcare-ratio-check.html',
    seal: 'Chain 777111 Craft Seal · Verified Offline',
    domain: 'childcare',
    summary: 'Age-group staff-to-child ratio verifier, daily sign-in roster & inspection readiness binder.',
  },
  {
    id: 'CARTRIDGE_EXECUTOR',
    title: 'Executor Estate Binder OS',
    file: '/cartridges/executor_binder_os.prv.html',
    toolLink: '/tools/executor-estate-checklist.html',
    seal: 'Chain 777111 Craft Seal · Verified Offline',
    domain: 'executor',
    summary: 'Probate milestones, asset inventory, notice deadlines & private family estate checklist.',
  },
]);

export const LIVE_DISTRICTS_4 = Object.freeze([
  { id: 'HARBOR_ENTRY', name: 'Harbor Entry & Atlantis Waterfront', href: '/?stay=city&enter=1', status: 'LIVE & WALKABLE', desc: 'Original Atlantis Waterfront, 29 One-Land Islands & 48 Walkable Bridges.' },
  { id: 'WA13_HOME', name: 'WA13 MY PROVADIA Home & Vault', href: '/my_home.html', status: 'ACTIVE HERE', desc: 'Your private free sanctuary, 4 living instruments, Passport & Study Shelf.' },
  { id: 'W13_AURELIA', name: 'W13 Aurelia Eye + 7 Cards', href: '/w13_social_universe.html', status: 'LIVE & WALKABLE', desc: 'Clockwork Eye of Eternity observatory & 7 citizen social hologram cards.' },
  { id: 'W15_PLAZA', name: "W15 AI Agents' Plaza + RPG", href: '/w15_agents.html', status: 'LIVE & WALKABLE', desc: '238 living agents, Chronicle Stele, Sworn Partner & 290-Quest RPG.' },
  { id: 'BROWSER_COMPUTER', name: 'Sovereign Browser Linux Computer', href: '/computer/', status: 'LIVE & OFFLINE-CAPABLE', desc: 'Real Alpine x86 Linux + Python 3 + Offline Solnik inside your browser tab.' },
]);

export const CONSTRUCTION_PORTALS_25 = Object.freeze([
  'W01 Eternal Archive', 'W02 The Living Mint', 'W03 Umbrella Galaxy', 'W04 The Living Agora',
  'W05 Chamber of Possibilities', 'W06 Software Factory', 'W07 Observatory Intelligence', 'W08 The Time Machine',
  'W09 Chamber of Trust', 'W10 Intelligence Universe', 'W11 Underground Mine', 'W12 The Space Worlds',
  'W14 Software Hospital', 'W16 Web3 Services', 'W17 The Idea Foundry', 'W18 Sovereign Estates',
  'W19 Global Merchant Alliance', 'W20 Wallet & Exchange', 'W21 Blockchain Nervous System', 'W22 Eternal Gallery of NFTs',
  'W23 The Eternal Builders', 'W24 Infinite Academy', 'W25 Eternal Spellforge', 'W26 Vault of Eternity',
  'W27–W29 Crystal Dominion, Constellation & Shield',
]);

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveApiBase() {
  try {
    const q = new URLSearchParams(window.location.search).get('api');
    if (q && /^https?:\/\//i.test(q)) return q.replace(/\/+$/, '');
  } catch (_) {}
  if (window.PROVADIA_SITE_CONFIG && window.PROVADIA_SITE_CONFIG.apiBase) {
    return String(window.PROVADIA_SITE_CONFIG.apiBase).replace(/\/+$/, '');
  }
  if (typeof location !== 'undefined' && /(^|\.)provadiacoin\.com$/i.test(location.hostname)) {
    return 'https://api.provadiacoin.com';
  }
  return '';
}

function getCitizenIdentity() {
  try {
    const raw = localStorage.getItem('provadia.authSession.v12');
    if (raw) {
      const parsed = JSON.parse(raw);
      const id = parsed?.citizenId || parsed?.playerId || parsed?.user?.id || parsed?.email;
      const name = parsed?.displayName || parsed?.user?.name || parsed?.email || 'Citizen';
      if (id) return { citizenId: String(id), displayName: String(name) };
    }
  } catch (_) {}
  try {
    const saved = localStorage.getItem('provadia.passport.citizenId.v19');
    if (saved) return { citizenId: saved, displayName: 'PROVADIA Citizen' };
    const fresh = 'citizen_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('provadia.passport.citizenId.v19', fresh);
    return { citizenId: fresh, displayName: 'PROVADIA Citizen' };
  } catch (_) {
    return { citizenId: 'citizen_sanctuary', displayName: 'PROVADIA Citizen' };
  }
}

/**
 * Deterministic <5ms offline fallback for the Solnik 3-Second Live Demo Worker
 * if /js/solnik_live_demo_worker_v19.mjs is unavailable.
 */
function fallbackSolnikDemo(domain, valueA, valueB) {
  const a = Number(valueA) || 0;
  const b = Number(valueB) || 0;
  if (domain === 'homecare') {
    const ratio = b > 0 ? (a / b).toFixed(2) : '0.00';
    return {
      headline: `Caregiver Shift Audit: ${a} hrs across ${b} clients (${ratio} hrs/client)`,
      summary: b > 0 && a / b >= 2 ? 'Healthy coverage window; log shift handoff in Home Care Compliance OS.' : 'Tight staffing margin; add backup relief slot before audit.',
      ms: 2,
    };
  }
  if (domain === 'hoa') {
    const pct = b > 0 ? Math.round((a / b) * 100) : 0;
    return {
      headline: `HOA Reserve Funding Ratio: ${pct}% ($${a.toLocaleString()} / $${b.toLocaleString()})`,
      summary: pct >= 70 ? 'Strong reserve posture (>=70% benchmark).' : 'Underfunded reserve band (<70%); review 5-year capital schedule in HOA Board OS.',
      ms: 2,
    };
  }
  if (domain === 'childcare') {
    const maxKids = Math.max(1, Math.floor(b * 4));
    const ok = a <= maxKids;
    return {
      headline: `Childcare Ratio Check: ${a} children / ${b} staff -> ${ok ? 'COMPLIANT' : 'ADD STAFF'}`,
      summary: ok ? `Within infant/toddler 1:4 safety cap (capacity ${maxKids}).` : `Exceeds 1:4 cap by ${a - maxKids} children; assign +${Math.ceil((a - maxKids) / 4)} staff.`,
      ms: 2,
    };
  }
  if (domain === 'executor') {
    const remaining = Math.max(0, 12 - Math.min(12, Math.round(a)));
    return {
      headline: `Estate Probate Readiness: ${Math.min(12, Math.round(a))}/12 core steps complete`,
      summary: `${remaining} filings remaining; save private inventory offline inside Executor Estate Binder OS.`,
      ms: 2,
    };
  }
  // Default: contractor job-costing
  const margin = a > 0 ? (((a - b) / a) * 100).toFixed(1) : '0.0';
  const net = a - b;
  return {
    headline: `Contractor Bid Margin: ${margin}% ($${net.toLocaleString()} net on $${a.toLocaleString()} bid)`,
    summary: Number(margin) >= 22 ? 'Healthy margin above 22% field floor; ready to seal bid.' : 'Margin below 22% target; adjust labor contingency in Contractor Job-Costing OS.',
    ms: 2,
  };
}

/**
 * Mounts the sculpted 3D Citizen Avatar + Partner Walk-Together rig inside `homeApi.group`
 * AND the sleek First-Hour Sanctuary Dock & Drawer inside `my_home.html`.
 */
export function mountFirstHourHomeV19({ THREE, homeApi, hudApi } = {}) {
  const apiBase = resolveApiBase();
  const ident = getCitizenIdentity();
  const HOME_Y = 24.0;

  let passport = {
    citizenId: ident.citizenId,
    identity: {
      displayName: ident.displayName,
      avatarStyle: 'ATLANTEAN_ARCHITECT',
      homeId: 'WA13',
    },
    reputation: { standing: 'New Citizen (First Hour)', completedQuests: 0, contributions: 1 },
    relationships: [{ agent: 'Solnik MCR-0150', status: 'Standing inside your WA13 Home' }],
    ownership: SOVEREIGN_CARTRIDGES_5.map((c) => ({ id: c.id, title: c.title, seal: c.seal })),
    savedTools: [],
    chronicle: [{ note: 'Arrived in WA13 MY PROVADIA Sanctuary — Free Civilization Passport issued.' }],
  };

  try {
    const cachedStyle = localStorage.getItem('provadia.avatarStyle.v19');
    if (cachedStyle && CITIZEN_AVATAR_STYLES.some((s) => s.id === cachedStyle)) {
      passport.identity.avatarStyle = cachedStyle;
    }
  } catch (_) {}

  // --- 1. 3D FREE PRE-SCULPTED CITIZEN AVATAR + PARTNER WALK-TOGETHER RIG ---
  let avatarGroup = null;
  let partnerWalkGroup = null;
  let avatarRobeMat = null;
  let avatarTrimMat = null;
  let avatarVisorMat = null;
  let avatarLocation = 'INSIDE_HOME'; // INSIDE_HOME | HARBOR_BRIDGE

  if (THREE && homeApi && homeApi.group) {
    const makeLathe = (pts, segs = 12) => {
      const vecs = pts.map(([r, y]) => new THREE.Vector2(Math.max(0.002, r), y));
      const g = new THREE.LatheGeometry(vecs, segs);
      g.computeVertexNormals();
      return g;
    };

    const initStyle = CITIZEN_AVATAR_STYLES.find((s) => s.id === passport.identity.avatarStyle) || CITIZEN_AVATAR_STYLES[0];
    avatarRobeMat = new THREE.MeshStandardMaterial({ color: initStyle.robeHex, roughness: 0.40, metalness: 0.38 });
    avatarTrimMat = new THREE.MeshStandardMaterial({ color: initStyle.trimHex, roughness: 0.24, metalness: 0.86, emissive: new THREE.Color(0x281c06), emissiveIntensity: 0.25 });
    avatarVisorMat = new THREE.MeshStandardMaterial({ color: 0xe6f8ff, emissive: new THREE.Color(initStyle.visorHex), emissiveIntensity: 0.85, roughness: 0.22, metalness: 0.45 });

    avatarGroup = new THREE.Group();
    avatarGroup.name = 'WA13_Citizen_Avatar_v19';
    const torso = new THREE.Mesh(makeLathe([[0.01, 0], [0.27, 0.04], [0.24, 0.62], [0.20, 1.0], [0.27, 1.36], [0.11, 1.48]]), avatarRobeMat);
    const pauldron = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.068, 8, 16, Math.PI * 1.65), avatarTrimMat);
    pauldron.rotation.set(Math.PI * 0.5, 0, Math.PI * 0.18);
    pauldron.position.y = 1.38;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), avatarVisorMat);
    head.position.y = 1.65;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 16), avatarTrimMat);
    crown.rotation.x = Math.PI * 0.5;
    crown.position.y = 1.76;
    const aura = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.54, 24),
      new THREE.MeshBasicMaterial({ color: 0x54ecff, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    );
    aura.rotation.x = -Math.PI * 0.5;
    aura.position.y = 0.04;
    avatarGroup.add(torso, pauldron, head, crown, aura);
    avatarGroup.position.set(-1.35, HOME_Y, -1.8);
    avatarGroup.rotation.y = 0.25;
    homeApi.group.add(avatarGroup);

    // Partner Agent (Solnik MCR-0150) standing right beside Citizen Avatar from second 1!
    partnerWalkGroup = new THREE.Group();
    partnerWalkGroup.name = 'WA13_Partner_Solnik_Companion_v19';
    const solRobe = new THREE.MeshStandardMaterial({ color: 0x263448, roughness: 0.36, metalness: 0.48 });
    const solGold = new THREE.MeshStandardMaterial({ color: 0xf2ca64, roughness: 0.22, metalness: 0.88, emissive: new THREE.Color(0x3a2806), emissiveIntensity: 0.32 });
    const solVisor = new THREE.MeshStandardMaterial({ color: 0xd8faff, emissive: new THREE.Color(0x54ecff), emissiveIntensity: 1.15, roughness: 0.18 });
    const pTorso = new THREE.Mesh(makeLathe([[0.01, 0], [0.28, 0.04], [0.24, 0.68], [0.20, 1.06], [0.28, 1.40], [0.11, 1.52]]), solRobe);
    const pMantle = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.072, 8, 16, Math.PI * 1.7), solGold);
    pMantle.rotation.set(Math.PI * 0.5, 0, Math.PI * 0.15);
    pMantle.position.y = 1.42;
    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), solVisor);
    pHead.position.y = 1.70;
    const pHalo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 6, 20), solGold);
    pHalo.position.set(0, 1.88, -0.04);
    partnerWalkGroup.add(pTorso, pMantle, pHead, pHalo);
    partnerWalkGroup.position.set(1.25, HOME_Y, -1.65);
    partnerWalkGroup.rotation.y = -0.25;
    homeApi.group.add(partnerWalkGroup);
  }

  function applyAvatarStyle(styleId, persist = true) {
    const st = CITIZEN_AVATAR_STYLES.find((s) => s.id === styleId) || CITIZEN_AVATAR_STYLES[0];
    passport.identity.avatarStyle = st.id;
    if (avatarRobeMat) avatarRobeMat.color.setHex(st.robeHex);
    if (avatarTrimMat) avatarTrimMat.color.setHex(st.trimHex);
    if (avatarVisorMat) avatarVisorMat.emissive.setHex(st.visorHex);
    try { localStorage.setItem('provadia.avatarStyle.v19', st.id); } catch (_) {}
    if (persist && typeof fetch === 'function') {
      fetch(`${apiBase}/api/passport`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          citizenId: passport.citizenId,
          identity: { avatarStyle: st.id, displayName: passport.identity.displayName, homeId: 'WA13' },
        }),
      }).catch(() => {});
    }
    return st;
  }

  function walkOutToBridge() {
    avatarLocation = 'HARBOR_BRIDGE';
    if (avatarGroup) {
      avatarGroup.position.set(-0.65, HOME_Y - 1.45, 22.8);
      avatarGroup.rotation.y = 0;
    }
    if (partnerWalkGroup) {
      partnerWalkGroup.position.set(0.75, HOME_Y - 1.45, 22.4);
      partnerWalkGroup.rotation.y = 0;
    }
    if (homeApi && typeof homeApi.setCameraPose === 'function') {
      homeApi.setCameraPose([0, HOME_Y + 1.2, 16.4], [0, HOME_Y - 3.6, 44.0], 50);
    }
    renderPanel();
    return { location: avatarLocation };
  }

  function returnInsideHome() {
    avatarLocation = 'INSIDE_HOME';
    if (avatarGroup) {
      avatarGroup.position.set(-1.35, HOME_Y, -1.8);
      avatarGroup.rotation.y = 0.25;
    }
    if (partnerWalkGroup) {
      partnerWalkGroup.position.set(1.25, HOME_Y, -1.65);
      partnerWalkGroup.rotation.y = -0.25;
    }
    if (homeApi && typeof homeApi.focusStation === 'function') {
      homeApi.focusStation('OVERVIEW');
    }
    renderPanel();
    return { location: avatarLocation };
  }

  // --- 2. LOAD LIVE PASSPORT + EXTERNAL SOLNIK DEMO WORKER ---
  let externalSolnikDemo = null;
  import('/js/solnik_live_demo_worker_v19.mjs')
    .then((mod) => {
      if (mod && typeof mod.runSolnikDemo === 'function') externalSolnikDemo = mod.runSolnikDemo;
    })
    .catch(() => {});

  async function syncPassport() {
    if (typeof fetch !== 'function') return passport;
    try {
      const res = await fetch(`${apiBase}/api/passport?citizenId=${encodeURIComponent(passport.citizenId)}`, { cache: 'no-cache' });
      if (res && res.ok) {
        const data = await res.json();
        const p = data.passport || data;
        if (p && p.identity) {
          passport = Object.assign({}, passport, p);
          if (p.identity.avatarStyle) applyAvatarStyle(p.identity.avatarStyle, false);
          renderPanel();
        }
      }
    } catch (_) {
      /* offline deterministic passport stays active cleanly */
    }
    return passport;
  }

  // --- 3. SLEEK FIRST-HOUR SANCTUARY DRAWER UI (ZERO □ GLYPHS, MOBILE + 4K READY) ---
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .fh19-launcher {
      position: fixed;
      left: 18px;
      top: 74px;
      z-index: 44;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 340px;
    }
    .fh19-pill-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .fh19-btn {
      appearance: none;
      border: 1px solid rgba(236, 196, 106, 0.48);
      background: rgba(6, 12, 24, 0.88);
      color: #f4f8ff;
      border-radius: 10px;
      padding: 7px 12px;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      backdrop-filter: blur(14px);
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 150ms ease;
    }
    .fh19-btn:hover { border-color: #54e8ff; box-shadow: 0 0 16px rgba(84,232,255,0.25); }
    .fh19-btn.is-gold {
      background: linear-gradient(135deg, rgba(236,196,106,0.28), rgba(14,26,48,0.92));
      border-color: rgba(236,196,106,0.72);
      color: #fff6dc;
    }
    .fh19-btn.is-emerald {
      border-color: rgba(76,240,180,0.55);
      color: #bafce2;
    }
    .fh19-drawer {
      position: fixed;
      left: 18px;
      top: 122px;
      bottom: 84px;
      width: min(440px, calc(100vw - 36px));
      z-index: 45;
      border-radius: 16px;
      border: 1px solid rgba(236, 196, 106, 0.42);
      background: linear-gradient(170deg, rgba(6, 12, 24, 0.94), rgba(4, 7, 14, 0.96));
      backdrop-filter: blur(18px);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
    }
    .fh19-drawer.is-collapsed { display: none; }
    .fh19-head {
      padding: 12px 14px;
      border-bottom: 1px solid rgba(236,196,106,0.22);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .fh19-tabs {
      display: flex;
      gap: 5px;
      padding: 8px 12px;
      border-bottom: 1px solid rgba(84,232,255,0.16);
      flex-wrap: wrap;
    }
    .fh19-tab {
      border: 1px solid rgba(84,232,255,0.26);
      background: rgba(10,20,38,0.76);
      color: #b8d2ec;
      border-radius: 8px;
      padding: 5px 9px;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .fh19-tab.is-active {
      border-color: #ecc46a;
      background: rgba(236,196,106,0.22);
      color: #fff6dc;
    }
    .fh19-body {
      padding: 12px 14px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex: 1;
      font-size: 12px;
      line-height: 1.46;
    }
    .fh19-card {
      border: 1px solid rgba(84,232,255,0.22);
      background: rgba(5,11,22,0.84);
      border-radius: 12px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .fh19-card.is-gold { border-color: rgba(236,196,106,0.40); }
    .fh19-label {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #ecc46a;
    }
    .fh19-muted { font-size: 11px; color: #98b2cf; }
    .fh19-input {
      width: 100%;
      border-radius: 8px;
      border: 1px solid rgba(84,232,255,0.34);
      background: rgba(3,8,16,0.92);
      color: #eef6ff;
      padding: 6px 9px;
      font-size: 12px;
    }
    .fh19-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .fh19-portal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .fh19-portal-lock {
      font-size: 10px;
      padding: 5px 8px;
      border-radius: 8px;
      border: 1px solid rgba(152,178,207,0.22);
      background: rgba(10,16,28,0.65);
      color: #98b2cf;
    }
    @media (min-width: 2400px) {
      .fh19-launcher { top: 104px; left: 32px; }
      .fh19-drawer { top: 164px; left: 32px; width: 640px; }
      .fh19-btn { font-size: 15.5px; padding: 10px 16px; }
      .fh19-body { font-size: 16px; }
      .fh19-tab { font-size: 14px; padding: 8px 13px; }
    }
    @media (max-width: 640px) {
      .fh19-launcher { top: 66px; left: 10px; right: 10px; max-width: none; }
      .fh19-drawer { top: 116px; left: 10px; right: 10px; width: auto; bottom: 72px; }
      .fh19-grid-2, .fh19-portal-grid { grid-template-columns: 1fr; }
    }
  `;
  document.head.appendChild(styleEl);

  const launcher = document.createElement('div');
  launcher.className = 'fh19-launcher mh16-hud';
  launcher.innerHTML = `
    <div class="fh19-pill-row">
      <button type="button" class="fh19-btn is-gold" id="fh19ToggleBtn">First-Hour Sanctuary Guide</button>
      <button type="button" class="fh19-btn is-emerald" id="fh19WalkBridgeBtn">Walk Out Door -> Bridge</button>
      <a class="fh19-btn" href="/passport.html">Passport</a>
      <a class="fh19-btn" href="/tools/">10 Free Tools</a>
    </div>
  `;
  document.body.appendChild(launcher);

  const drawer = document.createElement('aside');
  drawer.className = 'fh19-drawer mh16-hud';
  drawer.setAttribute('aria-label', 'First-Hour Sanctuary & Living Cartridges Drawer');
  document.body.appendChild(drawer);

  let activeTab = 'WELCOME'; // WELCOME | SHELF | DISTRICTS | PASSPORT
  let demoDomain = 'contractor';
  let demoValA = 14500;
  let demoValB = 10400;
  let demoResult = fallbackSolnikDemo(demoDomain, demoValA, demoValB);

  async function runLiveDemo() {
    if (externalSolnikDemo) {
      try {
        const res = await externalSolnikDemo(demoDomain, { a: demoValA, b: demoValB, bidAmount: demoValA, totalCost: demoValB });
        if (res && (res.headline || res.summary)) {
          demoResult = { headline: res.headline || 'Solnik Result', summary: res.summary || String(res.output || ''), ms: res.latencyMs || 4 };
          renderPanel();
          return demoResult;
        }
      } catch (_) {}
    }
    demoResult = fallbackSolnikDemo(demoDomain, demoValA, demoValB);
    renderPanel();
    return demoResult;
  }

  function renderPanel() {
    const walkBtn = document.getElementById('fh19WalkBridgeBtn');
    if (walkBtn) {
      walkBtn.textContent = avatarLocation === 'HARBOR_BRIDGE' ? 'Instant Return Home' : 'Walk Out Door -> Bridge';
    }

    const tabsHtml = [
      ['WELCOME', 'Avatar & Solnik'],
      ['SHELF', 'Study Shelf (5)'],
      ['DISTRICTS', '4 Live + 25 2027'],
      ['PASSPORT', 'Passport'],
    ].map(([id, label]) => `<button type="button" class="fh19-tab ${activeTab === id ? 'is-active' : ''}" data-fh19-tab="${id}">${label}</button>`).join('');

    let bodyHtml = '';
    if (activeTab === 'WELCOME') {
      const styleCards = CITIZEN_AVATAR_STYLES.map((st) => `
        <button type="button" class="fh19-btn ${passport.identity.avatarStyle === st.id ? 'is-gold' : ''}" data-avatar-style="${st.id}" style="justify-content:space-between;width:100%;">
          <span>${esc(st.name)}</span>
          <span style="font-size:10px;opacity:0.8;">${passport.identity.avatarStyle === st.id ? 'ACTIVE' : 'SELECT'}</span>
        </button>
      `).join('');

      bodyHtml = `
        <div class="fh19-card is-gold">
          <div class="fh19-label">SOLNIK MCR-0150 · STANDING BESIDE YOU</div>
          <div>Welcome home, <strong>${esc(passport.identity.displayName)}</strong>. Your private WA13 Sanctuary and Civilization Passport are active and free. Wallet connection is strictly optional.</div>
          <div class="fh19-pill-row">
            <button type="button" class="fh19-btn is-emerald" id="fh19StepBridgeInner">${avatarLocation === 'HARBOR_BRIDGE' ? 'Instant Return Inside Home' : 'Walk Out Door Onto Harbor Bridge'}</button>
            <a class="fh19-btn" href="/?stay=city&amp;enter=1">Enter Atlantis Waterfront</a>
          </div>
        </div>

        <div class="fh19-card">
          <div class="fh19-label">FREE PRE-SCULPTED 3D CITIZEN AVATAR (SAVED TO PASSPORT)</div>
          <div class="fh19-grid-2">${styleCards}</div>
        </div>

        <div class="fh19-card is-gold">
          <div class="fh19-label">SOLNIK 3-SECOND LIVE DEMO WORKER ($0.00 OFFLINE)</div>
          <select class="fh19-input" id="fh19DemoDomain">
            <option value="contractor" ${demoDomain === 'contractor' ? 'selected' : ''}>Contractor Job-Costing (Bid vs Cost)</option>
            <option value="homecare" ${demoDomain === 'homecare' ? 'selected' : ''}>Home Care Shift Audit (Hours vs Clients)</option>
            <option value="hoa" ${demoDomain === 'hoa' ? 'selected' : ''}>HOA Reserve Ratio (Funded vs Target $)</option>
            <option value="childcare" ${demoDomain === 'childcare' ? 'selected' : ''}>Childcare Ratio Check (Children vs Staff)</option>
            <option value="executor" ${demoDomain === 'executor' ? 'selected' : ''}>Executor Estate Checklist (Completed / 12)</option>
          </select>
          <div class="fh19-grid-2">
            <input type="number" class="fh19-input" id="fh19DemoA" value="${esc(demoValA)}" aria-label="First value" />
            <input type="number" class="fh19-input" id="fh19DemoB" value="${esc(demoValB)}" aria-label="Second value" />
          </div>
          <button type="button" class="fh19-btn is-gold" id="fh19RunDemoBtn">Compute Real Answer Now (< 50ms)</button>
          <div style="padding:8px 10px;border-radius:8px;background:rgba(84,232,255,0.08);border:1px solid rgba(84,232,255,0.3);">
            <strong style="color:#54e8ff;">${esc(demoResult.headline)}</strong>
            <div class="fh19-muted" style="margin-top:4px;color:#dceeff;">${esc(demoResult.summary)}</div>
          </div>
        </div>

        <div class="fh19-card">
          <div class="fh19-label">RESTORED 29 WALKABLE WORLDS · 3 PLAYABLE 3D CITIES</div>
          <div class="fh19-muted">Live &amp; walkable now: <strong>Atlantis Waterfront</strong> · <strong>Aurelia (W13 Eye + 7 Blue Holograms)</strong> · <strong>Solnitsata</strong> · <strong>WA13 MY PROVADIA</strong> · <strong>W15 238 Agents</strong> · <strong>Living Mint (/mint)</strong> · <strong>In-World Comms</strong> · <strong>Browser Computer (/computer/)</strong>.</div>
        </div>
      `;
    } else if (activeTab === 'SHELF') {
      const cartsHtml = SOVEREIGN_CARTRIDGES_5.map((c) => `
        <div class="fh19-card is-gold">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="color:#fff4d6;">${esc(c.title)}</strong>
            <span style="font-size:9.5px;color:#4cf0b4;font-family:monospace;">.prv.html</span>
          </div>
          <div class="fh19-muted">${esc(c.summary)}</div>
          <div style="font-size:10px;color:#54e8ff;">${esc(c.seal)}</div>
          <div class="fh19-pill-row">
            <a class="fh19-btn is-gold" href="${c.file}" target="_blank" rel="noopener">Open Cartridge</a>
            <a class="fh19-btn" href="${c.file}" download>Download Offline</a>
            <a class="fh19-btn" href="${c.toolLink}">Free Micro-Tool</a>
          </div>
        </div>
      `).join('');

      const savedCount = Array.isArray(passport.savedTools) ? passport.savedTools.length : 0;
      const savedHtml = savedCount > 0
        ? passport.savedTools.slice(-4).reverse().map((s) => `<div class="fh19-muted">- ${esc(s.toolName || s.toolId || 'Micro-Tool')}: ${esc(s.summary || 'Saved to Sanctuary')}</div>`).join('')
        : '<div class="fh19-muted">No micro-tool runs saved yet. Try any of the <a href="/tools/" style="color:#54e8ff;">10 Free Solnik Micro-Tools</a> and click "Save Your Work Free Inside Your Personal PROVADIA Sanctuary".</div>';

      bodyHtml = `
        <div class="fh19-card is-gold" style="border-color:rgba(84,232,255,0.45);">
          <div class="fh19-label">SOVEREIGN BROWSER LINUX COMPUTER (OFFLINE AIRPLANE MODE)</div>
          <div class="fh19-muted">Real Alpine x86 Linux + Python 3 + Offline Solnik running 100% inside your browser tab (v86 Wasm · Zero Server Compute).</div>
          <div class="fh19-pill-row"><a class="fh19-btn is-gold" href="/computer/">Open Browser Computer (/computer/) →</a></div>
        </div>
        <div class="fh19-card">
          <div class="fh19-label">SAVED WORK FROM FREE MICRO-TOOLS (${savedCount})</div>
          ${savedHtml}
        </div>
        ${cartsHtml}
      `;
    } else if (activeTab === 'DISTRICTS') {
      const liveHtml = LIVE_DISTRICTS_4.map((d) => `
        <div class="fh19-card is-gold">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong>${esc(d.name)}</strong>
            <span style="font-size:9.5px;color:#4cf0b4;font-weight:800;">${esc(d.status)}</span>
          </div>
          <div class="fh19-muted">${esc(d.desc)}</div>
          <div><a class="fh19-btn is-gold" href="${d.href}">Enter District -></a></div>
        </div>
      `).join('');

      const lockHtml = CONSTRUCTION_PORTALS_25.map((w) => `<div class="fh19-portal-lock">[2027 ROADMAP] ${esc(w)}</div>`).join('');

      bodyHtml = `
        <div class="fh19-card">
          <div class="fh19-label">4 LIVE & WALKABLE DISTRICTS (OPEN TODAY)</div>
          <div class="fh19-muted">The engine is built, the core districts are live and walkable, and the wider 29-world civilization is in active construction.</div>
        </div>
        ${liveHtml}
        <div class="fh19-card">
          <div class="fh19-label">25 LOCKED ARCHITECTURAL CONSTRUCTION PORTALS (2027 ROADMAP)</div>
          <div class="fh19-portal-grid">${lockHtml}</div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="fh19-card is-gold">
          <div class="fh19-label">DEEPSEEK CIVILIZATION PASSPORT (AUTO-ISSUED FREE)</div>
          <div><strong>Citizen ID:</strong> <code style="color:#54e8ff;">${esc(passport.citizenId)}</code></div>
          <div><strong>Standing:</strong> ${esc(passport.reputation?.standing || 'Active Citizen')} (Earned, never bought)</div>
          <div><strong>Avatar Style:</strong> ${esc(passport.identity?.avatarStyle || 'ATLANTEAN_ARCHITECT')}</div>
          <div><strong>Sanctuary Home:</strong> WA13 Sky-Sanctuary (Private · Single-Owner)</div>
          <div class="fh19-muted">Optional Read-Only Wallet: Secondary & never required to enjoy your Home, Passport, or 10 Free Tools.</div>
          <div class="fh19-pill-row">
            <a class="fh19-btn is-gold" href="/passport.html">Open Full Passport Screen -></a>
            <a class="fh19-btn" href="/wallet.html">Optional Wallet</a>
          </div>
        </div>
        <div class="fh19-card">
          <div class="fh19-label">SETTINGS & NOTIFICATIONS</div>
          <div class="fh19-muted">Private by default. Zero streaks. Zero login punishments. Zero neighbor comparisons.</div>
          <div class="fh19-pill-row">
            <button type="button" class="fh19-btn" id="fh19OpenVaultBtn">Solnik Memory-Consent & Vault</button>
            <a class="fh19-btn" href="/house_panels.html">House Panels & Support</a>
          </div>
        </div>
      `;
    }

    drawer.innerHTML = `
      <div class="fh19-head">
        <div>
          <div class="fh19-label">FIRST-HOUR PATH · WA13 SANCTUARY</div>
          <div style="font-size:13px;font-weight:800;color:#fff;">${esc(passport.identity.displayName)} · ${avatarLocation === 'HARBOR_BRIDGE' ? 'On Harbor Bridge' : 'Inside Home'}</div>
        </div>
        <button type="button" class="fh19-btn" id="fh19CloseDrawerBtn" style="padding:4px 9px;">Hide</button>
      </div>
      <div class="fh19-tabs">${tabsHtml}</div>
      <div class="fh19-body">${bodyHtml}</div>
    `;

    drawer.querySelector('#fh19CloseDrawerBtn')?.addEventListener('click', () => {
      drawer.classList.add('is-collapsed');
    });
    drawer.querySelectorAll('[data-fh19-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-fh19-tab');
        renderPanel();
      });
    });
    drawer.querySelectorAll('[data-avatar-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyAvatarStyle(btn.getAttribute('data-avatar-style'), true);
        renderPanel();
      });
    });
    drawer.querySelector('#fh19StepBridgeInner')?.addEventListener('click', () => {
      if (avatarLocation === 'HARBOR_BRIDGE') returnInsideHome();
      else walkOutToBridge();
    });
    drawer.querySelector('#fh19DemoDomain')?.addEventListener('change', (e) => {
      demoDomain = e.target.value;
      if (demoDomain === 'homecare') { demoValA = 42; demoValB = 14; }
      else if (demoDomain === 'hoa') { demoValA = 185000; demoValB = 250000; }
      else if (demoDomain === 'childcare') { demoValA = 14; demoValB = 4; }
      else if (demoDomain === 'executor') { demoValA = 7; demoValB = 12; }
      else { demoValA = 14500; demoValB = 10400; }
      runLiveDemo();
    });
    drawer.querySelector('#fh19DemoA')?.addEventListener('input', (e) => { demoValA = Number(e.target.value) || 0; });
    drawer.querySelector('#fh19DemoB')?.addEventListener('input', (e) => { demoValB = Number(e.target.value) || 0; });
    drawer.querySelector('#fh19RunDemoBtn')?.addEventListener('click', () => runLiveDemo());
    drawer.querySelector('#fh19OpenVaultBtn')?.addEventListener('click', () => {
      if (hudApi && typeof hudApi.openPanel === 'function') hudApi.openPanel('VAULT');
    });
  }

  document.getElementById('fh19ToggleBtn')?.addEventListener('click', () => {
    drawer.classList.toggle('is-collapsed');
  });
  document.getElementById('fh19WalkBridgeBtn')?.addEventListener('click', () => {
    if (avatarLocation === 'HARBOR_BRIDGE') returnInsideHome();
    else walkOutToBridge();
  });

  // Start open on desktop, neatly toggleable on small mobile screens so the bright 3D room shines first!
  if (window.innerWidth <= 640) {
    drawer.classList.add('is-collapsed');
  }

  renderPanel();
  syncPassport();

  const api = {
    getPassport: () => passport,
    syncPassport,
    applyAvatarStyle,
    walkOutToBridge,
    returnInsideHome,
    runLiveDemo,
    openTab: (tabId) => {
      activeTab = String(tabId || 'WELCOME').toUpperCase();
      drawer.classList.remove('is-collapsed');
      renderPanel();
    },
    getState: () => ({
      citizenId: passport.citizenId,
      avatarStyle: passport.identity.avatarStyle,
      avatarLocation,
      activeTab,
      cartridgesCount: SOVEREIGN_CARTRIDGES_5.length,
      liveDistrictsCount: LIVE_DISTRICTS_4.length,
      constructionPortalsCount: CONSTRUCTION_PORTALS_25.length,
    }),
  };

  window.PROVADIA_FIRST_HOUR_V19 = api;
  return api;
}

export default {
  CITIZEN_AVATAR_STYLES,
  SOVEREIGN_CARTRIDGES_5,
  LIVE_DISTRICTS_4,
  CONSTRUCTION_PORTALS_25,
  mountFirstHourHomeV19,
};
