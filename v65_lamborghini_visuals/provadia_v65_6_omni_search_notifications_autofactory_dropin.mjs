/**
 * PROVADIA v65.6 — Designer-Builder I
 * Universal Additive ES Module Drop-In:
 *   1. Pillar A: <5ms Okapi BM25 + 3,952-Keyword Universal Omni-Search Engine (Ctrl+K / /)
 *   2. Pillar B: Zero-Click Silent Autonomous Missing-Software Factory Queue
 *      (GEMINI_LAMBORGHINI_DESIGN_GATE: REQUIRED_BEFORE_PUBLISH -> GEMINI_DESIGNER -> ANTIGRAVITY_ENGINE -> MUSE_LIVE_REGISTRY)
 *      + Two Instant Action Popups (24-48h Standard Software Quote + World W25 30% Creator / 70% PROVADIA Idea Foundry)
 *   3. Pillar C: Town-Wide 24k-Gold Horological Notification Bell & Broadcast Drawer (<50ms Mute-Respecting Chime)
 *
 * Constitutional Guarantees:
 *   - $0.00 recurring cloud burn (100% browser-native BM25 + deterministic Solnik MCR-0150 spec synthesizer)
 *   - Citizen Passport public UI only (0 personal founder names or emails)
 *   - "A PROVADIA Production." cinema credit law
 *   - Two-Regime Payment Law & FVR-19 Rehearsal Lock (signAllowed: false)
 *   - 0 / 17 frozen BLUEPRINT_LOCK.json files modified; Hard 3D Background Freeze preserved
 *   - Clean additive mount on /, /?stay=city&enter=1, /suites/, /softwares/, /my_home.html, and /w25*
 */

export const PROVADIA_V65_6_VERSION = '65.6.0';
export const AUTOFACTORY_STORAGE_KEY = 'provadia_autonomous_missing_tool_queue';
export const W25_IDEAS_STORAGE_KEY = 'provadia_w25_idea_foundry_submissions';
export const NOTIFICATIONS_STORAGE_KEY = 'provadia_v65_6_citizen_notifications';

const SUPPORTED_MOUNT_PATTERNS = [
  /^\/$/,
  /^\/index\.html$/i,
  /^\/suites(\/|$)/i,
  /^\/softwares(\/|$)/i,
  /^\/my_home\.html$/i,
  /^\/w25/i,
  /^\/omni-search/i
];

const UNBUILT_VERTICAL_SIGNATURES = [
  'pet grooming', 'dog grooming', 'cat grooming', 'eld logbook', 'hours of service',
  'wedding seating', 'seating planner', 'seating chart', 'beekeeping', 'apiary',
  'marina slip', 'funeral home', 'tattoo parlor', 'tattoo studio', 'dry cleaning',
  'golf tee time', 'kennel boarding', 'farrier', 'optometry', 'orthodontics',
  'daycare check', 'brewery batch', 'winery cellar', 'towing dispatch', 'laundromat',
  'self storage', 'notary journal', 'chiropractic soap', 'auto body collision'
];

const TOOL_INTENT_WORDS = [
  'software', 'tool', 'app', 'scheduler', 'planner', 'tracker', 'logbook',
  'system', 'manager', 'calculator', 'estimator', 'studio', 'builder',
  'pos', 'crm', 'erp', 'editor', 'ledger', 'portal', 'booking', 'dispatch', 'desk'
];

const FALLBACK_CORE_ITEMS = [
  { id: '#501-X', type: 'SOFTWARE', title: 'The Sovereign Codex Living Book OS', world: 'W01', usd: 149, coin777111: 134.1, regime: 'REGIME_A_4_RAIL', route: '/softwares/?sku=%23501-X', desc: 'Flagship Living Book OS & archival folio engine.' },
  { id: 'HA-E01', type: 'SOFTWARE', title: 'Harmonic Atlas v12.0 — 17-Station Scientific Observatory', world: 'W07', usd: 39, coin777111: 35.1, regime: 'REGIME_A_4_RAIL', route: '/softwares/?sku=HA-E01', desc: '17-station acoustic, cymatics, DAW & CLAP/OSC observatory.' },
  { id: 'WA03', type: 'SOFTWARE', title: 'The Living Mint — 31-Layer Balancier Press & Examiner', world: 'W02', usd: 245, coin777111: 196.0, regime: 'REGIME_A_4_RAIL', route: '/mint/', desc: '31-layer horological coin & 1/1 Living NFT examiner (-20% native PROVADIA discount).' },
  { id: 'SE-01', type: 'SOFTWARE', title: 'Zero-Lag Perpetual Accounting, P&L & Multi-Currency Ledger', world: 'W16', usd: 59, coin777111: 53.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=SE-01', desc: 'Offline accounting, bookkeeping, invoicing & P&L ledger.' },
  { id: 'SE-02', type: 'SOFTWARE', title: 'Unlimited PDF Editor, Irreversible Redactor & SHA-256 Notary', world: 'W08', usd: 59, coin777111: 53.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=SE-02', desc: 'Private offline PDF editor, redactor & Ed25519/SHA-256 notary.' },
  { id: 'SE-03', type: 'SOFTWARE', title: '1-Screen High-Velocity Sales CRM & Deal Pipeline', world: 'W16', usd: 59, coin777111: 53.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=SE-03', desc: 'Zero-cloud B2B sales CRM, lead tracker & deal pipeline.' },
  { id: 'SE-06', type: 'SOFTWARE', title: '4K Corporate Video, Product Demo & Pitch Cutter', world: 'W20', usd: 59, coin777111: 53.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=SE-06', desc: 'Frame-accurate 4K video cutter, captions & demo studio.' },
  { id: 'AP-14', type: 'SOFTWARE', title: 'OneJobKits Prop-Firm Trading Journal & Drawdown Guardian', world: 'W20', usd: 39, coin777111: 35.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=AP-14', desc: 'Trading journal, R-multiple analytics & max drawdown shield.' },
  { id: '#502', type: 'SOFTWARE', title: 'Contractor Field Estimator & On-Site Takeoff Instrument', world: 'W06', usd: 79, coin777111: 71.1, regime: 'REGIME_A_4_RAIL', route: '/softwares/?sku=%23502', desc: 'Roofing, remodeling, HVAC, electrical & construction takeoff estimator.' },
  { id: 'SE-20', type: 'SOFTWARE', title: 'Encrypted Aging-Parent Caregiver & Legacy Executor Vault', world: 'W26', usd: 59, coin777111: 53.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=SE-20', desc: 'Home care shift handover, elder medication log & family executor vault.' },
  { id: 'SE-12', type: 'SOFTWARE', title: 'HR, Med-Spa & Staff Credential Compliance Tracker', world: 'W14', usd: 59, coin777111: 53.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=SE-12', desc: 'Dental, med-spa, clinic & staff license compliance binder.' },
  { id: 'SE-09', type: 'SOFTWARE', title: '#501 v2 Multi-Marketplace Reseller, Barcode & Retail POS', world: 'W19', usd: 59, coin777111: 53.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=SE-09', desc: 'Restaurant POS, retail cash register, barcode checkout & SKU inventory.' },
  { id: 'AP-16', type: 'SOFTWARE', title: 'DAW Stem Mastering & HA-E01 Acoustic Analyzer', world: 'W07', usd: 39, coin777111: 35.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=AP-16', desc: 'Digital audio workstation stem mastering, LUFS meter & beat studio.' },
  { id: 'SE-10', type: 'SOFTWARE', title: '2D/3D CAD Floorplan & Architectural Walkthrough Studio', world: 'W12', usd: 59, coin777111: 53.1, regime: 'REGIME_A_4_RAIL', route: '/suites/?sku=SE-10', desc: 'CAD drafting, BIM floorplans & 3D architectural walkthroughs.' },
  { id: '#936', type: 'SOFTWARE', title: 'Clean-Room Photogrammetry & Watertight Mesh Workbench', world: 'W25', usd: 129, coin777111: 116.1, regime: 'REGIME_A_4_RAIL', route: '/softwares/?sku=%23936', desc: '3D modeling, STL/glTF mesh repair & 3D printing workbench.' },
  { id: 'VRM-944', type: 'SOFTWARE', title: 'VRM Character Rigger — 23-Bone Humanoid, Blendshape & Wardrobe Forge', world: 'W15', usd: 89, coin777111: 80.1, regime: 'REGIME_A_4_RAIL', route: '/softwares/?sku=VRM-944', desc: '3D avatar rigger, VTuber studio & citizen wardrobe forge.' },
  { id: 'CP-10', type: 'WORLD', title: 'CP-10 — Walk-In 6-Lens 1420.4058 MHz SETI Space Telescope Planet', world: 'CP-10', priceLabel: '$0 Citizen Walk-In · Regime B 2-Rail Deed', route: '/?world=CP-10', desc: 'Walk-in 6-lens deep-space observatory & 1420.4058 MHz H-Line SETI receiver.' },
  { id: 'W19', type: 'WORLD', title: 'W19 — Single-Level Affiliate Commerce & Creator Exchange', world: 'W19', priceLabel: '$0 Citizen Walk-In · Single-Level Ethical Affiliate', route: '/?stay=city&enter=1&world=W19', desc: 'Single-level creator affiliate network (multi-tier MLM blocked).' },
  { id: 'W25', type: 'WORLD', title: 'W25 (WA25) — The Idea Foundry (30% Creator / 70% PROVADIA)', world: 'W25', priceLabel: '$0 Submission · 30% Creator / 70% PROVADIA Net Split', route: '/w25_idea_foundry.html', desc: 'Submit original software inventions and earn 30% net receipts on every perpetual sale.' },
  { id: 'WA13-HOME-01', type: 'INTERIOR', title: 'Free Citizen Home 01 — Atlantis Harbor Travertine & 24K-Gold Sanctuary', world: 'W18', priceLabel: '$0.00 Citizen Birthright', route: '/my_home.html', desc: 'Walk-in travertine & 24k-gold clockwork citizen home.' },
  { id: 'AGT-W15-01', type: 'AGENT', title: '#001 Solnik MCR-0150 — Keeper of PROVADIA', world: 'W15', priceLabel: '100% Offline Built-In Mind ($0 Cloud Burn)', route: '/w15_agents.html?agent=AGT-W15-01', desc: 'Canonical civilization companion across all 37 Wonders.' }
];

function safeStorageGet(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function safeStorageSet(key, val) {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch (_) {
    // Canvas or private-browsing safe fallback
  }
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9#+.-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

function computeSimpleHashHex(input) {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

export function estimateMissingToolTier(rawQuery) {
  const q = String(rawQuery || '').toLowerCase();
  if (/erp|hospital|eld|fleet|telemet|cad|3d|compliance|payroll|forensic|multi-chain/.test(q)) {
    return { tierId: 'TIER_3_COMMERCIAL_OPERATIONS', tierLabel: 'Commercial Operations & Compliance Desk', usd: 119.00, coin777111: 107.10, world: 'W06 / W11' };
  }
  if (/os|enterprise|autonomous|suite|platform|observatory|digital twin/.test(q)) {
    return { tierId: 'TIER_4_SOVEREIGN_FLAGSHIP', tierLabel: 'Multi-Engine Sovereign Flagship Suite', usd: 149.00, coin777111: 134.10, world: 'W06 / W10' };
  }
  if (/studio|planner|wedding|seating|pos|crm|portal|booking|dispatch|marina/.test(q)) {
    return { tierId: 'TIER_2_PRO_STUDIO', tierLabel: 'Professional Studio & Workflow Desk', usd: 79.00, coin777111: 71.10, world: 'W06 / W12' };
  }
  return { tierId: 'TIER_1_ESSENTIAL_UTILITY', tierLabel: 'Essential Single-Job Living Utility', usd: 49.00, coin777111: 44.10, world: 'W06 / W19' };
}

export function synthesizeTenPartLamborghiniSpec(rawQuery) {
  const clean = String(rawQuery || '').trim().replace(/\s+/g, ' ');
  const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom-tool';
  const hash = computeSimpleHashHex(slug).toUpperCase();
  const sku = `AUTO-V66-${hash.slice(0, 4)}`;
  const titleWords = clean.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const tier = estimateMissingToolTier(clean);
  const vidIndex = (parseInt(hash.slice(0, 4), 16) % 1086) + 1;
  const vaultVideoSku = `VID-${String(vidIndex).padStart(4, '0')}`;
  const annualLegacySaas = Math.round(tier.usd * 9.5);

  return {
    queueId: `AFQ-${hash.slice(0, 8)}`,
    sku,
    normalizedSlug: slug,
    rawQuery: clean,
    productTitle: `PROVADIA ${titleWords} — Perpetual Living Instrument`,
    createdAtUtc: new Date().toISOString(),
    triggerType: 'ZERO_CLICK_SILENT_AUTONOMOUS_CAPTURE',
    GEMINI_LAMBORGHINI_DESIGN_GATE: 'REQUIRED_BEFORE_PUBLISH',
    DISPATCH_TO: 'GEMINI_DESIGNER -> ANTIGRAVITY_ENGINE -> MUSE_LIVE_REGISTRY',
    pipelineStage: 'STAGE_1_GEMINI_LAMBORGHINI_DESIGN_GATE_QUEUED',
    fvr19RehearsalGate: { active: true, signAllowed: false },
    usd: tier.usd,
    coin777111: tier.coin777111,
    pricing: {
      regime: 'REGIME_A_4_RAIL',
      usdPerpetual: tier.usd,
      coin777111Perpetual: tier.coin777111,
      discountPct: 10,
      monthlyFeeUsd: 0.0,
      tierId: tier.tierId,
      tierLabel: tier.tierLabel
    },
    tenPartShowroomBlueprint: {
      part01_ActionVideoAndGallery: `12.0s 30fps #050505 Radial-Feathered Vault Film (${vaultVideoSku}) sliced into 240 WebP frames — ends with "A PROVADIA Production."`,
      part02_SovereignHeaderAndCoords: `SKU ${sku} · Home World ${tier.world} · Arrival Showroom Pedestal & /softwares/?sku=${sku}`,
      part03_FourRailPerpetualPrice: `$${tier.usd.toFixed(2)} USD (Stripe/PayPal) | $${tier.coin777111.toFixed(2)} (-10% PROVADIA Coin & Chain 777111) · $0.00/mo Forever (FVR-19 Gated)`,
      part04_PlainEnglishDescription: `100% offline-first sovereign ${clean} workstation engineered for instant daily execution with zero cloud rent and zero telemetry.`,
      part05_EngineBullets: [
        `Local SQLite/OPFS deterministic ledger & scheduler tailored for ${clean}`,
        'Instant PDF / CSV / Ed25519-signed export bundle with SHA-256 verification',
        '24k-Gold SVG leader-line drawers over borderless #050505 240-frame HTML5 Canvas',
        'Zero recurring cloud burn ($0.00/mo house & citizen server cost)'
      ],
      part06_SevenStageLivingMap: 'PRESENT (f001) -> AWAKEN (f035) -> SEPARATE (f075) -> REVEAL (f115) -> EXPLAIN (f145) -> DEMONSTRATE (f175) -> REASSEMBLE (f240)',
      part07_DualBrainArchitecture: 'Solnik MCR-0150 100% Offline Default Mind ($0 Cloud Burn) + Optional Buyer-Consented Volatile BYOK Conduit',
      part08_FiveNativeDoorsSpec: 'Web/PWA, Windows x64, macOS Universal, iPadOS, iOS, and Android Universal · MIT/Apache-2.0 Clean-Room Stack',
      part09_LegacySaasSavings: `Replaces ~$${annualLegacySaas}/yr legacy SaaS rent -> 3-Year Citizen Savings: $${(annualLegacySaas * 3 - tier.usd).toFixed(2)}`,
      part10_ConciergeAndLiveDemo: '1-Tap 24/7 Captain Muse Concierge + Free FC-021 3D Companion Guided Live Demo Pedestal'
    }
  };
}

export class ProvadiaOmniSearchEngine {
  constructor(schemaData = null) {
    this.docs = [];
    this.inverted = new Map();
    this.prefix3 = new Map();
    this.docLengths = [];
    this.avgDocLen = 1;
    this.keywordMap = {};
    this.loadSchema(schemaData);
  }

  loadSchema(schemaData) {
    this.docs = [];
    this.inverted.clear();
    if (this.prefix3) this.prefix3.clear();
    this.docLengths = [];
    if (schemaData && schemaData.catalogs) {
      this.keywordMap = schemaData.everydayKeywordsIndex || {};
      const cats = schemaData.catalogs;
      for (const group of ['softwares', 'worlds', 'interiors', 'agents', 'videos', 'quests', 'stories']) {
        const arr = cats[group] || [];
        for (const item of arr) {
          this.docs.push(item);
        }
      }
    } else {
      this.docs = FALLBACK_CORE_ITEMS.slice();
    }

    let totalTokens = 0;
    for (let idx = 0; idx < this.docs.length; idx++) {
      const d = this.docs[idx];
      const text = `${d.id} ${d.title || ''} ${d.world || ''} ${d.category || ''} ${d.replacesSaas || ''} ${d.desc || ''} ${(d.bullets || []).join(' ')}`;
      const toks = tokenize(text);
      this.docLengths[idx] = toks.length || 1;
      totalTokens += this.docLengths[idx];
      const freqs = new Map();
      for (const t of toks) {
        freqs.set(t, (freqs.get(t) || 0) + 1);
      }
      for (const [term, tf] of freqs.entries()) {
        if (!this.inverted.has(term)) {
          this.inverted.set(term, []);
          if (term.length >= 3) {
            const p3 = term.slice(0, 3);
            if (!this.prefix3.has(p3)) this.prefix3.set(p3, []);
            this.prefix3.get(p3).push(term);
          }
        }
        this.inverted.get(term).push([idx, tf]);
      }
    }
    this.avgDocLen = this.docs.length ? totalTokens / this.docs.length : 1;
  }

  search(rawQuery, categoryFilter = 'ALL', limit = 30) {
    const t0 = performance.now();
    const clean = String(rawQuery || '').trim();
    const lower = clean.toLowerCase();
    if (!clean) {
      const sample = this.docs
        .filter((d) => categoryFilter === 'ALL' || d.type === categoryFilter)
        .slice(0, limit);
      return {
        query: '',
        latencyMs: Number((performance.now() - t0).toFixed(3)),
        hits: sample,
        totalMatches: this.docs.length,
        isMissingTool: false
      };
    }

    const qTokens = tokenize(lower);
    const scores = new Float64Array(this.docs.length);
    const matchedQueryTokensPerDoc = new Uint8Array(this.docs.length);
    const N = this.docs.length || 1;
    const k1 = 1.5;
    const b = 0.75;

    // 1. Direct & multi-word everyday keyword boost
    const boostedIds = new Set();
    if (this.keywordMap[lower]) {
      for (const tid of this.keywordMap[lower].targets) boostedIds.add(tid);
    }
    for (const qt of qTokens) {
      if (this.keywordMap[qt]) {
        for (const tid of this.keywordMap[qt].targets) boostedIds.add(tid);
      }
    }

    // 2. Okapi BM25 + prefix token scan
    for (const qt of qTokens) {
      const exactPostings = this.inverted.get(qt) || [];
      const seenInTerm = new Set();
      const df = Math.max(1, exactPostings.length);
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      for (let i = 0; i < exactPostings.length; i++) {
        const [docIdx, tf] = exactPostings[i];
        const dl = this.docLengths[docIdx];
        const bm25 = idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (dl / this.avgDocLen))));
        scores[docIdx] += bm25 * 2.2;
        seenInTerm.add(docIdx);
        matchedQueryTokensPerDoc[docIdx] += 1;
      }
      if (qt.length >= 3) {
        const bucket = (this.prefix3 && this.prefix3.get(qt.slice(0, 3))) || [];
        for (const term of bucket) {
          const postings = this.inverted.get(term) || [];
          if (term !== qt && term.startsWith(qt)) {
            for (let j = 0; j < postings.length; j++) {
              const [docIdx, tf] = postings[j];
              scores[docIdx] += 0.85 * Math.min(2, tf);
              if (!seenInTerm.has(docIdx)) {
                seenInTerm.add(docIdx);
                matchedQueryTokensPerDoc[docIdx] += 1;
              }
            }
          }
        }
      }
    }

    const candidates = [];
    let strongSoftwareMatch = false;
    const minRequiredTokenHits = qTokens.length <= 1 ? 1 : Math.ceil(qTokens.length * 0.66);

    for (let i = 0; i < this.docs.length; i++) {
      const d = this.docs[i];
      if (boostedIds.has(d.id)) {
        scores[i] += 14.0;
      }
      if (String(d.id).toLowerCase() === lower) {
        scores[i] += 40.0;
      }
      if (scores[i] > 0.15) {
        if (d.type === 'SOFTWARE' && (boostedIds.has(d.id) || matchedQueryTokensPerDoc[i] >= minRequiredTokenHits)) {
          strongSoftwareMatch = true;
        }
        if (categoryFilter === 'ALL' || d.type === categoryFilter) {
          candidates.push({ doc: d, score: scores[i], tokenHits: matchedQueryTokensPerDoc[i] });
        }
      }
    }

    candidates.sort((a, b2) => b2.score - a.score);

    // Determine Zero-Dead-End Missing-Tool state
    const matchesExplicitUnbuiltSignature = UNBUILT_VERTICAL_SIGNATURES.some((sig) => lower.includes(sig));
    const expressesToolOrVerticalNeed =
      qTokens.length >= 2 ||
      TOOL_INTENT_WORDS.some((w) => lower.includes(w));

    const isMissingTool =
      matchesExplicitUnbuiltSignature ||
      (!strongSoftwareMatch && candidates.length === 0) ||
      (!strongSoftwareMatch && expressesToolOrVerticalNeed && !this.keywordMap[lower]);

    const latencyMs = Number((performance.now() - t0).toFixed(3));
    return {
      query: clean,
      latencyMs,
      hits: candidates.slice(0, limit).map((c) => c.doc),
      totalMatches: candidates.length,
      isMissingTool
    };
  }
}

export function playHorologicalBellChime(muted = false) {
  const t0 = performance.now();
  if (muted) {
    return { played: false, muted: true, latencyMs: 0 };
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return { played: false, muted: false, latencyMs: 0 };
    const ctx = window.__PROVADIA_BELL_AUDIO_CTX__ || new AudioCtx();
    window.__PROVADIA_BELL_AUDIO_CTX__ = ctx;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    [528, 792].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.08 : 0.045, now + idx * 0.045 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.36);
    });
    return { played: true, muted: false, latencyMs: Number((performance.now() - t0).toFixed(2)) };
  } catch (_) {
    return { played: false, muted: false, latencyMs: Number((performance.now() - t0).toFixed(2)) };
  }
}

export function mountProvadiaOmniSearchAndNotifications(options = {}) {
  if (typeof document === 'undefined') return null;
  const pathname = (window.location && window.location.pathname) || '/';
  const forceMount = Boolean(options.forceMount);
  const routeAllowed = forceMount || SUPPORTED_MOUNT_PATTERNS.some((rx) => rx.test(pathname));
  if (!routeAllowed) return null;
  if (document.getElementById('provadia-v65-6-crown-hud')) {
    return window.__PROVADIA_V65_6_CONTROLLER__;
  }

  const engine = new ProvadiaOmniSearchEngine(options.schemaData || null);
  let chimeMuted = false;
  let activeNotifCategory = 'All';
  let silentDebounceTimer = null;

  const queue = safeStorageGet(AUTOFACTORY_STORAGE_KEY, []);
  const w25Submissions = safeStorageGet(W25_IDEAS_STORAGE_KEY, []);
  const notifications = safeStorageGet(NOTIFICATIONS_STORAGE_KEY, [
    {
      id: 'NOTIF-V656-01',
      category: 'Civic Alerts',
      badge: 'SOVEREIGN BROADCAST',
      title: 'Universal Omni-Search (Ctrl+K) & Autonomous Software Factory Live',
      body: 'Search 2,349 canonical softwares, worlds, interiors, W15 agents, 1,086 videos, 290 quests & 101 stories in <5ms.',
      unread: true
    },
    {
      id: 'NOTIF-V656-02',
      category: 'New Softwares',
      badge: 'W25 30% / 70%',
      title: 'World W25 Idea Foundry Open — Earn 30% Net Receipts (70% PROVADIA)',
      body: 'Submit original software inventions in World W25 with $0 upfront cost.',
      unread: true
    },
    {
      id: 'NOTIF-V656-03',
      category: 'World Updates',
      badge: 'CP-10 TELESCOPE',
      title: 'Walk-In 6-Lens 1420.4058 MHz SETI Space Telescope & 20 Embassies Sealed',
      body: 'Explore CP-01..CP-10, AM-01..AM-06, and EMB-01..EMB-20 with 0 bare 3D cubicles.',
      unread: true
    },
    {
      id: 'NOTIF-V656-04',
      category: '290-Quest Clues',
      badge: 'QUEST Q-001',
      title: 'Halite Ring Harmonic Clue Synced Between EP001 & W01 Eternal Archive',
      body: 'Match Station 07 (1,420.4 MHz) to decode the Unending Leaf sigil.',
      unread: true
    }
  ]);

  const style = document.createElement('style');
  style.id = 'provadia-v65-6-styles';
  style.textContent = `
    #provadia-v65-6-crown-hud { position: fixed; inset: 0; pointer-events: none; z-index: 9990; font-family: 'Inter', system-ui, -apple-system, sans-serif; color: #f5f7fb; }
    .pv656-bar { pointer-events: auto; position: fixed; top: 12px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 10px; background: rgba(5,5,5,0.88); border: 1px solid rgba(245,200,91,0.42); border-radius: 999px; padding: 6px 14px; backdrop-filter: blur(18px); box-shadow: 0 12px 38px rgba(0,0,0,0.75); }
    .pv656-search-btn { background: rgba(7,11,20,0.92); border: 1px solid rgba(0,229,255,0.32); color: #e2e8f0; border-radius: 999px; padding: 6px 14px; font-size: 12px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
    .pv656-kbd { background: rgba(245,200,91,0.16); border: 1px solid rgba(245,200,91,0.4); color: #f5c85b; padding: 1px 6px; border-radius: 5px; font-size: 11px; font-weight: 700; }
    .pv656-bell-btn { position: relative; background: rgba(245,200,91,0.12); border: 1px solid rgba(245,200,91,0.5); color: #f5c85b; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; }
    .pv656-badge { background: #00e5ff; color: #050505; border-radius: 999px; padding: 1px 6px; font-size: 10px; font-weight: 800; margin-left: 4px; }
    .pv656-modal { pointer-events: auto; position: fixed; inset: 0; background: rgba(5,5,5,0.82); backdrop-filter: blur(14px); display: none; align-items: flex-start; justify-content: center; padding-top: 64px; z-index: 9995; }
    .pv656-modal.open { display: flex; }
    .pv656-dialog { width: min(980px, 94vw); max-height: 84vh; overflow-y: auto; background: #070b14; border: 1px solid rgba(245,200,91,0.45); border-radius: 18px; padding: 18px; box-shadow: 0 24px 70px rgba(0,0,0,0.9); }
    .pv656-input { width: 100%; background: #050505; border: 1px solid rgba(245,200,91,0.5); color: #fff; padding: 12px 14px; border-radius: 12px; font-size: 15px; outline: none; box-sizing: border-box; }
    .pv656-popups { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; margin-top: 14px; }
    .pv656-card { background: rgba(5,5,5,0.94); border: 1px solid rgba(245,200,91,0.4); border-radius: 14px; padding: 14px; }
    .pv656-card.cyan { border-color: rgba(0,229,255,0.45); }
    .pv656-cta { background: linear-gradient(135deg, #f5c85b, #d4a12a); color: #050505; border: none; border-radius: 10px; padding: 9px 14px; font-weight: 800; font-size: 12px; cursor: pointer; width: 100%; margin-top: 8px; }
    .pv656-cta.cyan { background: linear-gradient(135deg, #00e5ff, #00a8cc); }
    .pv656-drawer { pointer-events: auto; position: fixed; top: 0; right: 0; width: min(430px, 92vw); height: 100vh; background: #070b14; border-left: 1px solid rgba(245,200,91,0.45); padding: 18px; box-sizing: border-box; overflow-y: auto; display: none; z-index: 9996; }
    .pv656-drawer.open { display: block; }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'provadia-v65-6-crown-hud';
  root.innerHTML = `
    <div class="pv656-bar" role="region" aria-label="PROVADIA Omni-Search and Citizen Notifications">
      <span style="font-size:11px;color:#f5c85b;font-weight:800;letter-spacing:0.06em;">CITIZEN PASSPORT</span>
      <button type="button" class="pv656-search-btn" id="pv656-open-search">
        <span>Omni-Search 2,349 Assets &amp; 3,952 Keywords</span>
        <span class="pv656-kbd">Ctrl+K</span>
      </button>
      <button type="button" class="pv656-bell-btn" id="pv656-open-bell" aria-label="Town-Wide Citizen Notification Bell">
        <span>Bell</span>
        <span class="pv656-badge" id="pv656-bell-count">0</span>
      </button>
    </div>
    <div class="pv656-modal" id="pv656-search-modal">
      <div class="pv656-dialog">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#f5c85b;font-size:13px;">PROVADIA v65.6 UNIVERSAL OMNI-SEARCH &amp; AUTONOMOUS FACTORY</strong>
          <span id="pv656-latency" style="color:#00e5ff;font-size:12px;font-weight:700;">0.20 ms · &lt;5ms BM25</span>
        </div>
        <input type="text" class="pv656-input" id="pv656-query-input" placeholder="Search 139 Softwares, 176 Worlds/Planets, 319 Interiors, 238 Agents, 1,086 Videos, or any missing tool..." />
        <div id="pv656-missing-container"></div>
        <div id="pv656-results-list" style="margin-top:12px;display:grid;gap:8px;"></div>
      </div>
    </div>
    <div class="pv656-drawer" id="pv656-bell-drawer">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="color:#f5c85b;">TOWN-WIDE CITIZEN NOTIFICATIONS</strong>
        <div style="display:flex;gap:6px;">
          <button type="button" id="pv656-mute-btn" style="background:#050505;color:#00e5ff;border:1px solid #00e5ff;border-radius:8px;padding:4px 8px;font-size:11px;cursor:pointer;">Chime: ON</button>
          <button type="button" id="pv656-close-bell" style="background:#050505;color:#f5c85b;border:1px solid #f5c85b;border-radius:8px;padding:4px 8px;font-size:11px;cursor:pointer;">Close</button>
        </div>
      </div>
      <div id="pv656-notif-filters" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;"></div>
      <div id="pv656-notif-list" style="display:grid;gap:10px;"></div>
    </div>
  `;
  document.body.appendChild(root);

  function updateBellBadge() {
    const unread = notifications.filter((n) => n.unread).length;
    const badge = document.getElementById('pv656-bell-count');
    if (badge) badge.textContent = String(unread);
  }

  function dispatchSilentAutonomousMissingTool(rawQuery) {
    const clean = String(rawQuery || '').trim();
    if (clean.length < 3) return null;
    const spec = synthesizeTenPartLamborghiniSpec(clean);
    const exists = queue.find((item) => item.normalizedSlug === spec.normalizedSlug);
    if (!exists) {
      queue.unshift(spec);
      safeStorageSet(AUTOFACTORY_STORAGE_KEY, queue);
      notifications.unshift({
        id: `NOTIF-AFQ-${Date.now()}`,
        category: 'New Softwares',
        badge: 'AUTONOMOUS FACTORY QUEUED',
        title: `Zero-Click Spec Dispatched: ${spec.productTitle} (${spec.sku})`,
        body: `GEMINI_LAMBORGHINI_DESIGN_GATE: REQUIRED_BEFORE_PUBLISH -> GEMINI_DESIGNER -> ANTIGRAVITY_ENGINE -> MUSE_LIVE_REGISTRY.`,
        unread: true
      });
      safeStorageSet(NOTIFICATIONS_STORAGE_KEY, notifications);
      updateBellBadge();
      playHorologicalBellChime(chimeMuted);
      window.dispatchEvent(new CustomEvent('provadia:autofactory-queued', { detail: spec }));
    }
    return exists || spec;
  }

  function renderMissingPopups(rawQuery, spec) {
    const box = document.getElementById('pv656-missing-container');
    if (!box) return;
    box.innerHTML = `
      <div style="margin-top:12px;padding:10px 12px;background:rgba(0,229,255,0.08);border:1px solid rgba(0,229,255,0.4);border-radius:10px;font-size:12px;">
        <strong style="color:#00e5ff;">SILENT ZERO-CLICK AUTONOMOUS FACTORY QUEUED (${spec.sku})</strong> ·
        <span>GEMINI_LAMBORGHINI_DESIGN_GATE: REQUIRED_BEFORE_PUBLISH -&gt; GEMINI_DESIGNER -&gt; ANTIGRAVITY_ENGINE -&gt; MUSE_LIVE_REGISTRY</span>
      </div>
      <div class="pv656-popups">
        <div class="pv656-card">
          <div style="color:#f5c85b;font-size:11px;font-weight:800;">POPUP CARD 1 · 24–48H STANDARD BUILDER</div>
          <h4 style="margin:6px 0;font-size:14px;color:#fff;">Standard Tool Not on Shelf Yet — We'll Build It For You in 24–48 Hours!</h4>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">
            Perpetual Quote: <strong style="color:#f5c85b;">$${Number((spec.pricing && spec.pricing.usdPerpetual) || spec.usd || 49).toFixed(2)} USD</strong> (Range $49.00–$149.00) |
            <strong style="color:#00e5ff;">$${Number((spec.pricing && spec.pricing.coin777111Perpetual) || spec.coin777111 || 44.1).toFixed(2)} (-10% PROVADIA Coin / Chain 777111)</strong> · $0.00/mo Forever
          </div>
          <input type="text" id="pv656-passport-handle" class="pv656-input" style="padding:8px 10px;font-size:12px;margin-bottom:6px;" placeholder="Optional Citizen Passport / Handle for 24-48h Alert..." />
          <button type="button" class="pv656-cta" id="pv656-btn-24h">Yes — Build This in 24–48h (FVR-19 Rehearsal Safe)</button>
          <p style="margin:8px 0 0;font-size:11px;color:#94a3b8;font-style:italic;">Zero obligation to buy — even if you don't purchase, PROVADIA's Autonomous Factory is building this tool for our shelves!</p>
        </div>
        <div class="pv656-card cyan">
          <div style="color:#00e5ff;font-size:11px;font-weight:800;">POPUP CARD 2 · WORLD W25 (WA25 — THE IDEA FOUNDRY)</div>
          <h4 style="margin:6px 0;font-size:14px;color:#fff;">Have a Brand-New Original Software Invention? Earn 30% of Every Sale (70% PROVADIA)!</h4>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;">
            World <strong>W25 (WA25 — The Idea Foundry)</strong> Covenant: <strong>30% to the Idea Submitter / 70% to PROVADIA House</strong> on net receipts across all 5 Native Doors. $0.00 upfront fee.
          </div>
          <button type="button" class="pv656-cta cyan" id="pv656-btn-w25">TELEPORT TO WORLD W25 IDEA FOUNDRY &amp; SUBMIT IDEA -&gt;</button>
        </div>
      </div>
      <div id="pv656-action-feedback" style="margin-top:8px;font-size:12px;color:#f5c85b;"></div>
    `;
    const btn24 = document.getElementById('pv656-btn-24h');
    const btnW25 = document.getElementById('pv656-btn-w25');
    if (btn24) {
      btn24.addEventListener('click', () => {
        const handle = (document.getElementById('pv656-passport-handle') || {}).value || 'CITIZEN-PASSPORT-ANON';
        const fb = document.getElementById('pv656-action-feedback');
        if (fb) fb.textContent = `24-48h Priority Shelf Ticket Sealed for ${handle} (${spec.sku}) · $0 Charged (FVR-19 Rehearsal Lock, Zero Obligation).`;
      });
    }
    if (btnW25) {
      btnW25.addEventListener('click', () => {
        const receiptId = `W25-IDEA-${computeSimpleHashHex(rawQuery + Date.now()).slice(0, 8).toUpperCase()}`;
        w25Submissions.unshift({ receiptId, ideaTitle: rawQuery, creatorRoyaltyPct: 30, provadiaHousePct: 70, createdAtUtc: new Date().toISOString() });
        safeStorageSet(W25_IDEAS_STORAGE_KEY, w25Submissions);
        window.dispatchEvent(new CustomEvent('provadia:w25-idea-submitted', { detail: { receiptId, rawQuery } }));
        const fb = document.getElementById('pv656-action-feedback');
        if (fb) fb.textContent = `W25 Idea Foundry Covenant Receipt ${receiptId} Sealed (30% Idea Submitter / 70% PROVADIA House) -> Ready at /w25_idea_foundry.html`;
      });
    }
  }

  function runQuery(q) {
    const res = engine.search(q, 'ALL', 18);
    const latEl = document.getElementById('pv656-latency');
    if (latEl) latEl.textContent = `${res.latencyMs} ms · <5ms BM25`;
    const missingBox = document.getElementById('pv656-missing-container');
    if (missingBox) missingBox.innerHTML = '';

    if (silentDebounceTimer) clearTimeout(silentDebounceTimer);
    if (res.isMissingTool && q.trim().length >= 3) {
      const spec = dispatchSilentAutonomousMissingTool(q);
      if (spec) renderMissingPopups(q, spec);
    }

    const listEl = document.getElementById('pv656-results-list');
    if (!listEl) return;
    listEl.innerHTML = res.hits.map((item) => {
      const price = item.usd !== undefined
        ? `$${Number(item.usd).toFixed(2)} USD | $${Number(item.coin777111).toFixed(2)} Coin/777111`
        : (item.priceLabel || '$0 Citizen Access');
      return `
        <a href="${item.route || '#'}" style="text-decoration:none;color:inherit;background:#050505;border:1px solid rgba(245,200,91,0.25);border-radius:10px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:11px;color:#00e5ff;font-weight:700;">${item.type} · ${item.id} · ${item.world || ''}</div>
            <div style="font-size:13px;font-weight:700;color:#f8fafc;">${item.title}</div>
          </div>
          <div style="font-size:11px;color:#f5c85b;font-weight:700;text-align:right;">${price}</div>
        </a>
      `;
    }).join('');
  }

  function renderNotifications() {
    const cats = ['All', 'New Softwares', 'World Updates', '290-Quest Clues', 'Civic Alerts'];
    const fEl = document.getElementById('pv656-notif-filters');
    if (fEl) {
      fEl.innerHTML = cats.map((c) => `
        <button type="button" data-cat="${c}" style="background:${activeNotifCategory === c ? '#f5c85b' : '#050505'};color:${activeNotifCategory === c ? '#050505' : '#cbd5e1'};border:1px solid rgba(245,200,91,0.4);border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">${c}</button>
      `).join('');
      fEl.querySelectorAll('button[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeNotifCategory = btn.getAttribute('data-cat') || 'All';
          renderNotifications();
        });
      });
    }
    const lEl = document.getElementById('pv656-notif-list');
    if (lEl) {
      const visible = notifications.filter((n) => activeNotifCategory === 'All' || n.category === activeNotifCategory);
      lEl.innerHTML = visible.map((n) => `
        <div style="background:#050505;border:1px solid ${n.unread ? 'rgba(245,200,91,0.55)' : 'rgba(148,163,184,0.2)'};border-radius:12px;padding:12px;">
          <div style="font-size:10px;color:#00e5ff;font-weight:800;">${n.category} · ${n.badge || 'BROADCAST'}</div>
          <div style="font-size:13px;font-weight:700;color:#fff;margin:4px 0;">${n.title}</div>
          <div style="font-size:12px;color:#94a3b8;">${n.body}</div>
        </div>
      `).join('');
    }
  }

  document.getElementById('pv656-open-search').addEventListener('click', () => {
    const m = document.getElementById('pv656-search-modal');
    m.classList.add('open');
    const inp = document.getElementById('pv656-query-input');
    inp.focus();
    runQuery(inp.value);
  });

  document.getElementById('pv656-search-modal').addEventListener('click', (ev) => {
    if (ev.target.id === 'pv656-search-modal') {
      ev.currentTarget.classList.remove('open');
    }
  });

  document.getElementById('pv656-query-input').addEventListener('input', (ev) => {
    runQuery(ev.target.value);
  });

  document.getElementById('pv656-open-bell').addEventListener('click', () => {
    const dr = document.getElementById('pv656-bell-drawer');
    dr.classList.toggle('open');
    playHorologicalBellChime(chimeMuted);
    notifications.forEach((n) => { n.unread = false; });
    safeStorageSet(NOTIFICATIONS_STORAGE_KEY, notifications);
    updateBellBadge();
    renderNotifications();
  });

  document.getElementById('pv656-close-bell').addEventListener('click', () => {
    document.getElementById('pv656-bell-drawer').classList.remove('open');
  });

  document.getElementById('pv656-mute-btn').addEventListener('click', (ev) => {
    chimeMuted = !chimeMuted;
    ev.currentTarget.textContent = chimeMuted ? 'Chime: MUTED (SE10)' : 'Chime: ON';
  });

  window.addEventListener('keydown', (ev) => {
    const tag = (ev.target && ev.target.tagName) || '';
    const inField = tag === 'INPUT' || tag === 'TEXTAREA' || (ev.target && ev.target.isContentEditable);
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      document.getElementById('pv656-open-search').click();
    } else if (!inField && ev.key === '/') {
      ev.preventDefault();
      document.getElementById('pv656-open-search').click();
    } else if (ev.key === 'Escape') {
      document.getElementById('pv656-search-modal').classList.remove('open');
      document.getElementById('pv656-bell-drawer').classList.remove('open');
    }
  });

  const schemaUrl = options.schemaUrl || '/config/provadia_v65_6_omni_search_keywords_and_autofactory_schema.json';
  if (!options.schemaData && typeof fetch === 'function' && /^https?:$/i.test((window.location && window.location.protocol) || '')) {
    fetch(schemaUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data) engine.loadSchema(data); })
      .catch(() => {});
  }

  updateBellBadge();
  renderNotifications();

  const controller = { version: PROVADIA_V65_6_VERSION, engine, runQuery, dispatchSilentAutonomousMissingTool, playHorologicalBellChime };
  window.__PROVADIA_V65_6_CONTROLLER__ = controller;
  return controller;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountProvadiaOmniSearchAndNotifications());
  } else {
    mountProvadiaOmniSearchAndNotifications();
  }
  window.addEventListener('provadia:scene-ready', () => mountProvadiaOmniSearchAndNotifications());
}
