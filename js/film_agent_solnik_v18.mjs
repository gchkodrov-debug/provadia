/**
 * PROVADIA v18.0 (FILE 237 — PART B4 & B5)
 * FILM AGENT + SOLNIK (MCR-0150) REACTIONS & OWNER-APPROVED PUBLISH GATE
 * ----------------------------------------------------------------------------
 * Carries the Founder's exact Globe Film:
 *   GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4
 *   CDN: https://api.provadiacoin.com/media/GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4
 * to:
 *   (a) The Globe Film Screen (globe_film.html)
 *   (b) The Eye's Own Screen (eye_of_eternity.html)
 *   (c) All 7 W13 Social Hologram Cards (TikTok, YouTube, Instagram, Snapchat,
 *       Pinterest, Facebook, X)
 *
 * Strict Laws Honored:
 *   - NEVER recreate the Founder's film. Always stream the exact CDN MP4.
 *   - Muted inline endless loop, $0.00 playback credit cost.
 *   - ZERO auto-posting, ZERO scraping. Strict owner-approved publish gate.
 *   - Snapchat = ABSENT / SHARE-OUT ONLY (honest tier, no fake API).
 *   - X = $0.00 Web Intent unless owner supplies an ephemeral BYO key.
 *   - ZERO secrets persisted to disk or localStorage.
 */

export const FOUNDER_GLOBE_FILM_CANON = Object.freeze({
  filmId: 'FOUNDER-GLOBE-FILM-2026-12-12',
  title: 'The Eye of Eternity — Ancient to Now',
  filename: 'GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4',
  cdnUrl: 'https://api.provadiacoin.com/media/GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4',
  fallbackUrl: '/media/GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4',
  sha256: 'd5de77ddd17fc9b229ea7fcd23e4fd8113c0ccdeba7bd0b09c5602c3c6cfdcf7',
  bytes: 73603195,
  resolution: '3840x2160',
  fps: 24,
  frames: 360,
  durationSec: 15.019,
  playbackCostUsd: 0,
  recreateForbidden: true,
  loopPolicy: 'ENDLESS_MUTED_INLINE_LOOP',
  healthEndpoint: '/api/health',
  filmStatusEndpoint: '/api/film/status',
  filmDraftsEndpoint: '/api/film/drafts',
  publishGateEndpoint: '/api/film/publish',
  solnikReactEndpoint: '/api/film/solnik-reaction',
  shareLandingUrl: 'https://provadiacoin.com/globe_film.html',
});

export const W13_SOCIAL_PLATFORMS = Object.freeze([
  {
    id: 'tiktok',
    name: 'TikTok',
    accent: '#ff2d55',
    tier: 'OWNER_GATED_OFFICIAL',
    badge: 'OWNER GATE · MANUAL',
    publishMode: 'OWNER_APPROVED_STUDIO',
    studioUrl: 'https://www.tiktok.com/creator-center/upload',
    autoPostAllowed: false,
    scrapingAllowed: false,
    honestNote: 'Owner-approved caption & Founder film handoff to TikTok Studio. Zero auto-posting, zero scraping.',
    defaultSolnikDraft:
      'From ancient Solnitsata (~5600 BCE) to a living 29-world digital civilization. Watch the Founder\'s Eye of Eternity film looping live at provadiacoin.com/globe_film.html — crafted with Solnik Inside. #PROVADIA #EyeOfEternity',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    accent: '#ff3b30',
    tier: 'OWNER_GATED_OFFICIAL',
    badge: 'OWNER GATE · MANUAL',
    publishMode: 'OWNER_APPROVED_STUDIO',
    studioUrl: 'https://studio.youtube.com/',
    autoPostAllowed: false,
    scrapingAllowed: false,
    honestNote: 'Owner-approved description & Founder film handoff to YouTube Studio. Zero auto-posting, zero scraping.',
    defaultSolnikDraft:
      'The Eye of Eternity — Ancient to Now (Founder\'s Film). Six planetary strata, 29 canonical PROVADIA worlds, and Solnik (MCR-0150) living intelligence. Live observatory: https://provadiacoin.com/eye_of_eternity.html',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    accent: '#e1306c',
    tier: 'OWNER_GATED_OFFICIAL',
    badge: 'OWNER GATE · MANUAL',
    publishMode: 'OWNER_APPROVED_STUDIO',
    studioUrl: 'https://www.instagram.com/',
    autoPostAllowed: false,
    scrapingAllowed: false,
    honestNote: 'Owner-approved Reels caption & Founder film handoff. Zero auto-posting, zero scraping.',
    defaultSolnikDraft:
      'Ancient obsidian & bronze meet real-time planetary strata. The Eye of Eternity loops endlessly at provadiacoin.com/globe_film.html — Product #501 living observatory with Solnik Inside. #PROVADIA #SolnikInside',
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    accent: '#fffc00',
    tier: 'ABSENT',
    badge: 'ABSENT · SHARE-OUT ONLY',
    publishMode: 'SHARE_OUT_ONLY',
    studioUrl: 'https://www.snapchat.com/',
    autoPostAllowed: false,
    scrapingAllowed: false,
    honestNote: 'Snapchat API is ABSENT by design. Owner-approved manual share-out & caption copy only — zero fake API, zero scraping.',
    defaultSolnikDraft:
      'Eye of Eternity — Ancient to Now looping live at https://provadiacoin.com/globe_film.html (Solnik MCR-0150)',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    accent: '#e60023',
    tier: 'OWNER_GATED_OFFICIAL',
    badge: 'OWNER GATE · PIN INTENT',
    publishMode: 'WEB_INTENT_SHARE',
    studioUrl: 'https://www.pinterest.com/pin/create/button/',
    autoPostAllowed: false,
    scrapingAllowed: false,
    honestNote: 'Owner-approved Pinterest Pin share intent. Zero auto-posting, zero scraping.',
    defaultSolnikDraft:
      'PROVADIA — The Eye of Eternity (Ancient to Now) · Product #501 Observatory & 6 Planetary Strata with Solnik Inside.',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    accent: '#1877f2',
    tier: 'OWNER_GATED_OFFICIAL',
    badge: 'OWNER GATE · SHARE INTENT',
    publishMode: 'WEB_INTENT_SHARE',
    studioUrl: 'https://www.facebook.com/sharer/sharer.php',
    autoPostAllowed: false,
    scrapingAllowed: false,
    honestNote: 'Owner-approved Facebook Share dialog handoff. Zero auto-posting, zero scraping.',
    defaultSolnikDraft:
      'Step inside the Eye of Eternity — Ancient to Now. Watch the Founder\'s film looping live at https://provadiacoin.com/globe_film.html and explore all 6 planetary strata.',
  },
  {
    id: 'x',
    name: 'X',
    accent: '#54e8ff',
    tier: 'INTENT_FREE',
    badge: '$0 WEB INTENT (BYO KEY OPT.)',
    publishMode: 'X_WEB_INTENT_ZERO_DOLLAR',
    studioUrl: 'https://twitter.com/intent/tweet',
    autoPostAllowed: false,
    scrapingAllowed: false,
    honestNote: 'X uses $0.00 official Web Intent by default. Paid X API is NEVER called unless the owner explicitly enters an ephemeral BYO key.',
    defaultSolnikDraft:
      'The Eye of Eternity — Ancient to Now loops live at https://provadiacoin.com/globe_film.html — 6 planetary strata, 29 PROVADIA worlds, Product #501 with Solnik Inside. #PROVADIA',
  },
]);

export const PROVADIA_ORG_SCREENS_V18 = Object.freeze([
  { id: 'w13', label: 'W13 Social Universe', href: '/w13_social_universe.html', short: 'W13 Social' },
  { id: 'eye', label: 'Eye #501', href: '/eye_of_eternity.html', short: 'Eye #501' },
  { id: 'globe_film', label: 'Globe Film', href: '/globe_film.html', short: 'Globe Film' },
  { id: 'blockchain', label: 'Blockchain Hub', href: '/blockchain.html', short: 'Blockchain' },
  { id: 'contracts22', label: '22 Contracts & Buy', href: '/contracts_22.html', short: '22 Contracts' },
  { id: 'coin', label: 'Coin & Buy', href: '/coin.html', short: 'Coin' },
  { id: 'wallet', label: 'Wallet', href: '/wallet.html', short: 'Wallet' },
  { id: 'nervous_system', label: 'Nervous System', href: '/nervous_system.html', short: 'Mesh' },
  { id: 'my_home', label: 'MY PROVADIA Home', href: '/my_home.html', short: 'My Home' },
  { id: 'w15_agents', label: 'W15 Agents', href: '/w15_agents.html', short: 'W15 Agents' },
  { id: 'city', label: 'Main City', href: '/', short: 'City' },
]);

const SOLNIK_FILM_TIMELINE_REACTIONS = Object.freeze([
  {
    windowSec: [0, 4],
    epoch: 'ANCIENT EPOCH · SOLNITSATA (~5600 BCE)',
    reaction:
      'Solnik MCR-0150: Observe the earliest salt-and-stone geometry emerging from deep time. Every stratum in the Eye honors real historical ground before a single modern wire is laid.',
  },
  {
    windowSec: [4, 8],
    epoch: 'CLASSICAL CLOCKWORK & BRONZE ASTROLABE',
    reaction:
      'Solnik MCR-0150: Notice the bronze meridian rings locking into planetary azimuth — the same mechanical lineage carried into Product #501 and our 6 separable observatory strata.',
  },
  {
    windowSec: [8, 12],
    epoch: 'PLANETARY AWAKENING · REAL EARTH TO 29 WORLDS',
    reaction:
      'Solnik MCR-0150: The globe transitions from ancient cartography into live telemetry — uniting 177 nations on Real Earth with the 29 canonical worlds of PROVADIA.',
  },
  {
    windowSec: [12, 9999],
    epoch: 'THE LIVING PRESENT · ETERNAL 4K LOOP (15.019s)',
    reaction:
      'Solnik MCR-0150: Endless, zero-credit, zero-recreation playback from the sovereign CDN (3840x2160 @ 24fps). The Founder\'s exact film remains whole across the Globe Screen, the Eye, and all 7 social cards.',
  },
]);

function escHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getApiQuerySuffix() {
  if (typeof window === 'undefined') return '';
  try {
    const api = new URLSearchParams(window.location.search).get('api');
    return api ? `?api=${encodeURIComponent(api)}` : '';
  } catch (_) {
    return '';
  }
}

export function getPlatformById(platformId) {
  const key = String(platformId || '').trim().toLowerCase();
  return W13_SOCIAL_PLATFORMS.find((p) => p.id === key) || W13_SOCIAL_PLATFORMS[0];
}

export function getSolnikFilmReactionForTime(seconds = 0, context = {}) {
  const t = Math.max(0, Number(seconds) || 0);
  const slot =
    SOLNIK_FILM_TIMELINE_REACTIONS.find((s) => t >= s.windowSec[0] && t < s.windowSec[1]) ||
    SOLNIK_FILM_TIMELINE_REACTIONS[SOLNIK_FILM_TIMELINE_REACTIONS.length - 1];
  const worldNote = context.worldName ? ` Active observatory focus: ${context.worldName}.` : '';
  const platformNote = context.platformName
    ? ` Tailored for ${context.platformName} under strict owner-approved publish gate.`
    : '';
  return {
    persona: 'SOLNIK (MCR-0150)',
    mode: 'OFFLINE_DETERMINISTIC',
    costUsd: 0,
    epoch: slot.epoch,
    text: `${slot.reaction}${worldNote}${platformNote}`,
    timestampSec: Math.round(t * 10) / 10,
    generatedAtUtc: new Date().toISOString(),
  };
}

export function buildOfficialShareUrl(platformId, draftText, targetUrl = FOUNDER_GLOBE_FILM_CANON.shareLandingUrl) {
  const p = getPlatformById(platformId);
  const text = String(draftText || p.defaultSolnikDraft).trim();
  const url = String(targetUrl || FOUNDER_GLOBE_FILM_CANON.shareLandingUrl).trim();
  if (p.id === 'x') {
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  }
  if (p.id === 'facebook') {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
  }
  if (p.id === 'pinterest') {
    return `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(text)}`;
  }
  // TikTok, YouTube, Instagram, Snapchat (ABSENT/share-out) -> official creator studio or share-out target
  return p.studioUrl;
}

export function createFilmAgentSolnikV18(options = {}) {
  function resolveApiBase() {
    if (options && typeof options.apiBase === 'string' && options.apiBase.trim()) {
      return options.apiBase.trim().replace(/\/+$/, '');
    }
    if (typeof window !== 'undefined') {
      try {
        const q = new URLSearchParams(window.location.search).get('api');
        if (q && /^https?:\/\//i.test(q.trim())) return q.trim().replace(/\/+$/, '');
      } catch (_) {}
      const cfg = window.PROVADIA_SITE_CONFIG || window.__PROVADIA_API_BASE__;
      if (typeof cfg === 'string' && /^https?:\/\//i.test(cfg)) return cfg.replace(/\/+$/, '');
      if (cfg && typeof cfg.apiBase === 'string' && /^https?:\/\//i.test(cfg.apiBase)) {
        return cfg.apiBase.replace(/\/+$/, '');
      }
      const host = String(window.location?.hostname || '').toLowerCase();
      if (host === 'provadiacoin.com' || host.endsWith('.provadiacoin.com')) {
        return 'https://api.provadiacoin.com';
      }
    }
    return '';
  }

  function apiUrl(endpoint) {
    if (/^https?:\/\//i.test(endpoint)) return endpoint;
    const base = resolveApiBase();
    return base ? `${base}${endpoint}` : endpoint;
  }

  const state = {
    agentId: 'FILM_AGENT_V18',
    solnikId: 'MCR-0150',
    film: FOUNDER_GLOBE_FILM_CANON,
    solnikMode: 'OFFLINE_DETERMINISTIC', // OFFLINE_DETERMINISTIC | FREE_VPS_WAKE | BYO_KEY
    byoKey: '', // Ephemeral in-memory only — NEVER persisted
    byoXKey: '', // Optional ephemeral BYO X API key — NEVER persisted
    health: {
      vpsReachable: false,
      status: 'PROBING',
      filmAgentReported: false,
      filmCdnUrl: FOUNDER_GLOBE_FILM_CANON.cdnUrl,
      filmBytes: null,
      lastCheckedUtc: null,
      playbackLoops: 0,
      playbackErrors: 0,
      zeroCreditCost: true,
    },
    approvals: [],
    listeners: new Set(),
  };

  function emit() {
    const snap = getState();
    state.listeners.forEach((fn) => {
      try {
        fn(snap);
      } catch (_) {}
    });
  }

  function subscribe(fn) {
    if (typeof fn === 'function') state.listeners.add(fn);
    return () => state.listeners.delete(fn);
  }

  async function pollHealth() {
    const nowIso = new Date().toISOString();
    let healthOk = false;
    let healthJson = null;
    let filmJson = null;

    if (typeof fetch === 'function') {
      try {
        const res = await fetch(apiUrl(FOUNDER_GLOBE_FILM_CANON.healthEndpoint), { cache: 'no-cache' });
        if (res && res.ok) {
          healthJson = await res.json();
          healthOk = Boolean(healthJson && (healthJson.ok || healthJson.status === 'OK'));
        }
      } catch (_) {}

      try {
        const fres = await fetch(apiUrl(FOUNDER_GLOBE_FILM_CANON.filmStatusEndpoint), { cache: 'no-cache' });
        if (fres && fres.ok) {
          filmJson = await fres.json();
        }
      } catch (_) {}
    }

    const filmAgentNode =
      (healthJson && (healthJson.filmAgent || healthJson.agents?.filmAgent)) ||
      (filmJson && (filmJson.filmAgent || filmJson)) ||
      null;

    state.health = {
      ...state.health,
      vpsReachable: healthOk,
      status: healthOk ? 'LIVE_VPS_HEALTHY' : 'OFFLINE_STATIC_READY',
      filmAgentReported: Boolean(filmAgentNode && (filmAgentNode.ok !== false || filmAgentNode.status)),
      filmCdnUrl: (filmAgentNode && filmAgentNode.cdnUrl) || FOUNDER_GLOBE_FILM_CANON.cdnUrl,
      filmBytes: (filmAgentNode && (filmAgentNode.bytes || filmAgentNode.fileBytes)) || state.health.filmBytes,
      lastCheckedUtc: nowIso,
      serverSummary: healthJson
        ? `VPS ${healthJson.status || 'OK'} · Film Agent ${filmAgentNode ? 'REPORTING LIVE' : 'STANDBY'}`
        : 'Static CDN Mode · Zero-Credit Local Loop Active',
    };
    emit();
    return state.health;
  }

  function recordLoopTick() {
    state.health.playbackLoops += 1;
    emit();
    return state.health.playbackLoops;
  }

  function recordPlaybackError(reason) {
    state.health.playbackErrors += 1;
    state.health.lastPlaybackError = String(reason || 'VIDEO_LOAD_RETRY');
    emit();
  }

  function setSolnikMode(mode) {
    const m = String(mode || 'OFFLINE_DETERMINISTIC').toUpperCase();
    if (m === 'OFFLINE_DETERMINISTIC' || m === 'FREE_VPS_WAKE' || m === 'BYO_KEY') {
      state.solnikMode = m;
      emit();
    }
    return state.solnikMode;
  }

  function setEphemeralByoKey(key) {
    state.byoKey = String(key || '').trim();
    return Boolean(state.byoKey);
  }

  function setEphemeralByoXKey(key) {
    state.byoXKey = String(key || '').trim();
    return Boolean(state.byoXKey);
  }

  async function generateSolnikReaction({ platformId = null, seconds = 0, prompt = '', worldName = '' } = {}) {
    const platform = platformId ? getPlatformById(platformId) : null;
    const offline = getSolnikFilmReactionForTime(seconds, {
      worldName,
      platformName: platform ? platform.name : '',
    });

    if (platform) {
      offline.draftCaption = platform.defaultSolnikDraft;
    }

    if (state.solnikMode === 'OFFLINE_DETERMINISTIC') {
      return offline;
    }

    if (state.solnikMode === 'FREE_VPS_WAKE' && typeof fetch === 'function') {
      try {
        const res = await fetch(apiUrl(FOUNDER_GLOBE_FILM_CANON.solnikReactEndpoint), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            solnikId: 'MCR-0150',
            mode: 'FREE_VPS_WAKE',
            filmId: FOUNDER_GLOBE_FILM_CANON.filmId,
            platform: platform ? platform.id : 'globe_film',
            filmTimestampSec: seconds,
            worldName,
            prompt: String(prompt || '').slice(0, 400),
          }),
        });
        if (res && res.ok) {
          const data = await res.json();
          if (data && (data.reaction || data.solnikInsight || data.text)) {
            return {
              persona: 'SOLNIK (MCR-0150)',
              mode: 'FREE_VPS_WAKE',
              costUsd: 0,
              epoch: data.epoch || offline.epoch,
              text: data.reaction || data.solnikInsight || data.text,
              draftCaption: data.draftCaption || offline.draftCaption || '',
              timestampSec: Math.round((Number(seconds) || 0) * 10) / 10,
              generatedAtUtc: new Date().toISOString(),
            };
          }
        }
      } catch (_) {
        // Fall through cleanly to offline deterministic mind
      }
      return {
        ...offline,
        mode: 'FREE_VPS_WAKE_FALLBACK_OFFLINE',
        text: `${offline.text} (Free VPS road standby — answered deterministically at $0.00.)`,
      };
    }

    if (state.solnikMode === 'BYO_KEY') {
      if (!state.byoKey) {
        return {
          ...offline,
          mode: 'BYO_KEY_AWAITING_KEY',
          text: `Solnik MCR-0150: Enter your ephemeral personal API key in local session memory to wake BYO mode, or switch to Offline Mind / Free VPS Wake. Meanwhile: ${offline.text}`,
        };
      }
      return {
        ...offline,
        mode: 'BYO_KEY_READY',
        text: `Solnik MCR-0150 (BYO Session Key active in memory only, zero persistence): ${offline.text}`,
      };
    }

    return offline;
  }

  async function approvePublishGate({ platformId, draftText, ownerConfirmed, useByoXKey = false } = {}) {
    const platform = getPlatformById(platformId);
    const cleanText = String(draftText || platform.defaultSolnikDraft).trim();
    if (!ownerConfirmed) {
      return {
        ok: false,
        blocked: true,
        reason: 'OWNER_APPROVAL_REQUIRED',
        message: `Publish gate locked for ${platform.name}: explicit owner confirmation is required (zero auto-posting).`,
      };
    }
    if (!cleanText) {
      return {
        ok: false,
        blocked: true,
        reason: 'EMPTY_DRAFT',
        message: 'Provide a caption or Solnik reaction draft before approving handoff.',
      };
    }

    const shareUrl = buildOfficialShareUrl(platform.id, cleanText);
    const receipt = {
      approvalId: `GATE-${platform.id.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
      platformId: platform.id,
      platformName: platform.name,
      tier: platform.tier,
      publishMode:
        platform.id === 'x' && useByoXKey && state.byoXKey
          ? 'X_BYO_KEY_OWNER_APPROVED'
          : platform.publishMode,
      filmFilename: FOUNDER_GLOBE_FILM_CANON.filename,
      filmCdnUrl: FOUNDER_GLOBE_FILM_CANON.cdnUrl,
      draftText: cleanText,
      shareUrl,
      autoPosted: false,
      costUsd: 0,
      approvedAtUtc: new Date().toISOString(),
    };

    state.approvals.unshift(receipt);
    if (state.approvals.length > 30) state.approvals.length = 30;

    // Non-blocking audit log to VPS publish-gate endpoint if live
    if (typeof fetch === 'function') {
      fetch(apiUrl(FOUNDER_GLOBE_FILM_CANON.publishGateEndpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draftId: receipt.approvalId,
          platform: receipt.platformId,
          tier: receipt.tier,
          publishMode: receipt.publishMode,
          ownerApproved: true,
          approvalSignature: `OWNER-MANUAL-${receipt.approvalId}`,
          autoPosted: false,
          filmId: FOUNDER_GLOBE_FILM_CANON.filmId,
          draftLength: cleanText.length,
        }),
      }).catch(() => {});
    }

    emit();
    return { ok: true, receipt };
  }

  function mountSocialCardReactionPanel(containerEl, platformId, panelOpts = {}) {
    if (!containerEl || typeof document === 'undefined') return null;
    const platform = getPlatformById(platformId);
    const showVideoPreview = panelOpts.showVideoPreview !== false;
    let currentDraft = platform.defaultSolnikDraft;
    let ownerChecked = false;
    let lastStatus = platform.honestNote;

    const root = document.createElement('div');
    root.className = 'fas18-card-panel';
    root.setAttribute('data-platform-id', platform.id);
    root.style.cssText = [
      'display:flex',
      'flex-direction:column',
      'gap:8px',
      'padding:10px',
      'border-radius:12px',
      'background:rgba(5,11,22,0.92)',
      `border:1px solid ${platform.accent}55`,
      'color:#eef6ff',
      "font-family:'Inter',system-ui,sans-serif",
      'font-size:11.5px',
    ].join(';');

    function render() {
      const actionLabel =
        platform.id === 'snapchat'
          ? 'Copy Caption & Share-Out (ABSENT)'
          : platform.id === 'x'
            ? 'Approve & Open $0 X Intent'
            : `Approve & Open ${platform.name}`;

      root.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <strong style="color:${escHtml(platform.accent)};letter-spacing:0.06em;text-transform:uppercase;font-size:11px;">
            FILM AGENT + SOLNIK (MCR-0150) · ${escHtml(platform.name)}
          </strong>
          <span style="font-size:9.5px;padding:2px 7px;border-radius:999px;border:1px solid ${escHtml(platform.accent)}66;color:#fff;background:rgba(255,255,255,0.06);">
            ${escHtml(platform.badge)}
          </span>
        </div>
        ${
          showVideoPreview
            ? `<div style="position:relative;border-radius:8px;overflow:hidden;border:1px solid rgba(236,196,106,0.34);background:#020408;aspect-ratio:16/9;">
                 <video data-fas18-video src="${escHtml(FOUNDER_GLOBE_FILM_CANON.cdnUrl)}" autoplay muted loop playsinline preload="metadata" style="width:100%;height:100%;object-fit:cover;display:block;"></video>
                 <span style="position:absolute;bottom:5px;left:6px;font-size:9px;padding:2px 6px;border-radius:999px;background:rgba(4,8,16,0.82);color:#ecc46a;border:1px solid rgba(236,196,106,0.4);">
                   FOUNDER FILM · $0 LOOP
                 </span>
               </div>`
            : ''
        }
        <textarea data-fas18-draft rows="3" style="width:100%;resize:vertical;border-radius:8px;border:1px solid rgba(84,232,255,0.3);background:rgba(3,8,16,0.92);color:#eef6ff;padding:7px 8px;font-size:11px;line-height:1.4;">${escHtml(currentDraft)}</textarea>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <button type="button" data-fas18-solnik style="border:1px solid rgba(84,232,255,0.45);background:rgba(12,28,48,0.9);color:#54e8ff;border-radius:8px;padding:5px 9px;font-size:10.5px;font-weight:700;cursor:pointer;">
            ✦ Solnik MCR-0150 React
          </button>
          <button type="button" data-fas18-copy style="border:1px solid rgba(236,196,106,0.4);background:rgba(20,28,44,0.9);color:#ecc46a;border-radius:8px;padding:5px 9px;font-size:10.5px;font-weight:700;cursor:pointer;">
            Copy Caption
          </button>
        </div>
        <label style="display:flex;align-items:flex-start;gap:7px;font-size:10.5px;color:#cde0f5;cursor:pointer;">
          <input type="checkbox" data-fas18-confirm ${ownerChecked ? 'checked' : ''} style="margin-top:2px;accent-color:#4cf0b4;" />
          <span>Owner-Approved Publish Gate: I approve this manual handoff (zero auto-posting, zero scraping).</span>
        </label>
        <button type="button" data-fas18-publish style="border:1px solid ${ownerChecked ? '#4cf0b4' : 'rgba(255,255,255,0.2)'};background:${ownerChecked ? 'linear-gradient(135deg,rgba(76,240,180,0.22),rgba(14,34,54,0.92))' : 'rgba(18,24,36,0.75)'};color:${ownerChecked ? '#eafff6' : '#8aa2be'};border-radius:9px;padding:7px 10px;font-size:11px;font-weight:800;cursor:${ownerChecked ? 'pointer' : 'not-allowed'};">
          ${escHtml(actionLabel)}
        </button>
        <div data-fas18-status style="font-size:10px;color:#9cb8d6;line-height:1.35;">${escHtml(lastStatus)}</div>
      `;

      const draftEl = root.querySelector('[data-fas18-draft]');
      draftEl?.addEventListener('input', (e) => {
        currentDraft = e.target.value;
      });

      const videoEl = root.querySelector('[data-fas18-video]');
      videoEl?.addEventListener('error', () => {
        if (videoEl.getAttribute('src') !== FOUNDER_GLOBE_FILM_CANON.fallbackUrl) {
          videoEl.setAttribute('src', FOUNDER_GLOBE_FILM_CANON.fallbackUrl);
        }
      });

      root.querySelector('[data-fas18-confirm]')?.addEventListener('change', (e) => {
        ownerChecked = Boolean(e.target.checked);
        render();
      });

      root.querySelector('[data-fas18-solnik]')?.addEventListener('click', async () => {
        const rx = await generateSolnikReaction({ platformId: platform.id, seconds: videoEl?.currentTime || 14 });
        currentDraft = rx.draftCaption || rx.text;
        lastStatus = `${rx.persona} (${rx.mode}, $0): ${rx.text}`;
        render();
      });

      root.querySelector('[data-fas18-copy]')?.addEventListener('click', async () => {
        try {
          if (navigator.clipboard) await navigator.clipboard.writeText(currentDraft);
          lastStatus = `Copied ${platform.name} caption to clipboard.`;
        } catch (_) {
          lastStatus = 'Select and copy the caption text above.';
        }
        render();
      });

      root.querySelector('[data-fas18-publish]')?.addEventListener('click', async () => {
        const result = await approvePublishGate({
          platformId: platform.id,
          draftText: currentDraft,
          ownerConfirmed: ownerChecked,
        });
        if (!result.ok) {
          lastStatus = result.message;
          render();
          return;
        }
        if (platform.id === 'snapchat') {
          try {
            if (navigator.clipboard) await navigator.clipboard.writeText(currentDraft);
          } catch (_) {}
          lastStatus = `Owner Gate ${result.receipt.approvalId} recorded. Snapchat is ABSENT (share-out only) — caption copied for manual share.`;
          render();
          return;
        }
        lastStatus = `Owner Gate ${result.receipt.approvalId} approved (zero auto-post). Opening official ${platform.name} handoff.`;
        render();
        if (typeof window !== 'undefined' && result.receipt.shareUrl) {
          window.open(result.receipt.shareUrl, '_blank', 'noopener,noreferrer');
        }
      });
    }

    containerEl.innerHTML = '';
    containerEl.appendChild(root);
    render();
    return {
      platform,
      destroy: () => {
        if (root.parentNode) root.parentNode.removeChild(root);
      },
    };
  }

  function getState() {
    return {
      agentId: state.agentId,
      solnikId: state.solnikId,
      film: state.film,
      solnikMode: state.solnikMode,
      byoKeyLoaded: Boolean(state.byoKey),
      byoXKeyLoaded: Boolean(state.byoXKey),
      health: { ...state.health },
      platformsCount: W13_SOCIAL_PLATFORMS.length,
      approvalsCount: state.approvals.length,
      recentApprovals: state.approvals.slice(0, 5),
    };
  }

  if (options.autoPoll !== false) {
    pollHealth();
  }

  const api = {
    FOUNDER_GLOBE_FILM_CANON,
    W13_SOCIAL_PLATFORMS,
    pollHealth,
    recordLoopTick,
    recordPlaybackError,
    setSolnikMode,
    setEphemeralByoKey,
    setEphemeralByoXKey,
    generateSolnikReaction,
    approvePublishGate,
    mountSocialCardReactionPanel,
    subscribe,
    getState,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_FILM_AGENT_SOLNIK_V18 = api;
  }
  return api;
}

/**
 * Organization Law Screen Navigation Helper:
 * Auto-adopts @architect's provadia_screens_nav_v18.mjs when present,
 * otherwise mounts the clean canonical 8-screen Organization Law bar.
 */
export async function mountProvadiaOrgNavV18(containerEl, activeScreenId = 'eye') {
  if (!containerEl || typeof document === 'undefined') return null;

  // Prefer @architect's unified nav module if already loaded on window
  if (typeof window !== 'undefined' && window.PROVADIA_SCREENS_NAV_V18?.mountScreensNavV18) {
    return window.PROVADIA_SCREENS_NAV_V18.mountScreensNavV18({ container: containerEl, activeId: activeScreenId });
  }

  // Try dynamic import of @architect's unified nav if available on server
  try {
    const mod = await import('/js/provadia_screens_nav_v18.mjs');
    if (mod && typeof mod.mountScreensNavV18 === 'function') {
      return mod.mountScreensNavV18({ container: containerEl, activeId: activeScreenId });
    }
  } catch (_) {
    // Graceful built-in Organization Law bar fallback
  }

  const suffix = getApiQuerySuffix();
  const activeKey = String(activeScreenId || '').toLowerCase();
  const nav = document.createElement('nav');
  nav.className = 'org-nav-v18';
  nav.setAttribute('aria-label', 'PROVADIA Organization Law Screen Navigation');
  nav.style.cssText = [
    'display:flex',
    'align-items:center',
    'gap:6px',
    'flex-wrap:wrap',
    'justify-content:flex-end',
  ].join(';');

  nav.innerHTML = PROVADIA_ORG_SCREENS_V18.map((s) => {
    const isActive = s.id === activeKey;
    const href = s.href === '/' ? `/${suffix}` : `${s.href}${suffix}`;
    return `<a href="${escHtml(href)}" data-screen-id="${escHtml(s.id)}" ${isActive ? 'aria-current="page"' : ''} style="text-decoration:none;padding:6px 10px;border-radius:9px;font-size:11px;font-weight:700;letter-spacing:0.04em;white-space:nowrap;border:1px solid ${isActive ? '#ecc46a' : 'rgba(84,232,255,0.28)'};background:${isActive ? 'linear-gradient(135deg,rgba(236,196,106,0.28),rgba(20,42,72,0.92))' : 'rgba(10,20,36,0.82)'};color:${isActive ? '#fff7dc' : '#d8ecff'};box-shadow:${isActive ? '0 0 16px rgba(236,196,106,0.28)' : 'none'};">${escHtml(s.label)}</a>`;
  }).join('');

  containerEl.innerHTML = '';
  containerEl.appendChild(nav);
  return nav;
}
