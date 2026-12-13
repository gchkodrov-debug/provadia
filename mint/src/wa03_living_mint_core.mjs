/**
 * PROVADIA — WA03 THE LIVING MINT (v2.1.0-rc1 · FILE 270 / FILE 267)
 * ----------------------------------------------------------------------------
 * DeepSeek 7-Station Standing Screw-Press State Machine (Stages I–VIII),
 * Pull-Zoom / Push-Back Physics (0% -> 100%), and Cross-Session Half-Worked
 * Die Persistence (localStorage + /api/mint/draft).
 *
 * Non-Negotiable Founder Fences Honored:
 *   - Price on Face: $245 USD · $196 IN PROVADIA — Charged at completion only.
 *     0% creator supply/fee cut ever. Unsuccessful Launch = $0.00 charged.
 *   - Stage II Contract Safety Gate refuses hidden mints, honeypots, transfer
 *     taxes, sell restrictions, and owner-drain functions + 12/min rate-limiter.
 *   - Stage III 720-degree 3-pass rotary screw rehearsal (0° -> 240° -> 480° -> 720°).
 *   - Stage V mandatory P / PROVADIA mark + Server Mark Moderation Rule call
 *     (/api/mint/moderate-mark with offline deterministic fallback).
 *   - Stage VI HARD LOCKED (`data-purchase-enabled="false"` + HTTP 423 LOCKED)
 *     pending (1) House Rehearsal, (2) Dated Public Notice, (3) Founder's Word.
 *     ZERO live transactions, ZERO Stripe/PayPal/card/redirect.
 *   - Stage VII Honest Empty Echo Gallery (0 pre-stocked fake coins).
 *   - Stage VIII CONCEPT Coin ("CONCEPT — NOT LIVE MINTED") + Birth Record
 *     Document Handover + Home Hub Sanctuary Pedestal & City Bus trigger.
 *
 * Pure ES Module (Browser + Node.js, ZERO external deps, ZERO secrets).
 */

export const WA03_CORE_VERSION = '2.1.0-rc1';

export const WA03_PRICE_CANON = Object.freeze({
  usd: 245,
  provadiaUsdEquivalent: 196,
  provadiaDiscountPct: 20,
  creatorSupplyCutPct: 0,
  creatorFeeCutPct: 0,
  chargedAt: 'COMPLETION_ONLY',
  unsuccessfulLaunchChargeUsd: 0,
  displayLine: '$245 USD · $196 IN PROVADIA — Charged at completion only. 0% creator supply/fee cut ever.',
});

export const WA03_HARD_LOCK_GATES = Object.freeze([
  { id: 'GATE_1_HOUSE_REHEARSAL', label: '1. House Rehearsal', status: 'LOCKED_PENDING' },
  { id: 'GATE_2_DATED_PUBLIC_NOTICE', label: '2. Dated Public Notice', status: 'LOCKED_PENDING' },
  { id: 'GATE_3_FOUNDERS_WORD', label: '3. Founder\'s Word', status: 'LOCKED_PENDING' },
]);

export const WA03_MODERATION_RULE_PARAGRAPH =
  'PROVADIA Living Mint Server Mark Moderation Rule: Every custom coin mark, title, and symbol submitted at Stage V must include the canonical P / PROVADIA provenance mark and is screened server-side before die engraving. Marks containing hate speech, incitement to violence, illegal content, sexually explicit material, deceptive impersonation of governments, central banks, or PROVADIA House Treasury, or scam/phishing lures are refused automatically; honest creative, civic, commemorative, and community marks pass cleanly with a timestamped moderation receipt.';

export const WA03_STAGES = Object.freeze([
  { index: 1, roman: 'I', id: 'STAGE_1_ARRIVAL_TOS', station: 'Base Plate & Threshold', title: 'Arrival & ToS / IP Covenant Gate' },
  { index: 2, roman: 'II', id: 'STAGE_2_CONTRACT_SAFETY', station: 'Left Upright Assay', title: 'Contract Safety Gate & 12/min Limiter' },
  { index: 3, roman: 'III', id: 'STAGE_3_SCREW_REHEARSAL', station: 'Knurled Leadscrew & Balance Spheres', title: '720° 3-Pass Rotary Screw Rehearsal' },
  { index: 4, roman: 'IV', id: 'STAGE_4_COVENANT_CAP', station: 'Top Cross-Beam Covenant', title: 'Covenant $245 Scope Cap & Unsuccessful Launch Rule' },
  { index: 5, roman: 'V', id: 'STAGE_5_MARK_MODERATION', station: 'Upper Die Engraving', title: 'Mark Engraving, Mandatory P/PROVADIA & Moderation' },
  { index: 6, roman: 'VI', id: 'STAGE_6_HARD_LOCKED_LAUNCH', station: 'Lower Die Hinged Brass Purchase Cage', title: 'Unlocked Launch ($245 · $196 PRV · 3/3 Gates)' },
  { index: 7, roman: 'VII', id: 'STAGE_7_HONEST_ECHO_GALLERY', station: 'Vault River Echo Grate', title: 'Honest Empty Echo Gallery (0 Fake Coins)' },
  { index: 8, roman: 'VIII', id: 'STAGE_8_COIN_HANDOVER', station: 'Struck Coin Sanctuary Pedestal', title: 'CONCEPT Coin + Birth Record Document Handover' },
]);

export const SCREW_PASSES = Object.freeze([
  { pass: 1, startDeg: 0, endDeg: 240, label: 'Pass 1 (0°–240°) · Blank Seating & Alignment' },
  { pass: 2, startDeg: 240, endDeg: 480, label: 'Pass 2 (240°–480°) · High-Torque Relief Compression' },
  { pass: 3, startDeg: 480, endDeg: 720, label: 'Pass 3 (480°–720°) · Sovereign Seal & Die Release' },
]);

const LS_DRAFT_KEY = 'provadia.wa03.halfWorkedDie.v2_1';
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_PER_MIN = 12;

const BLOCKED_MARK_PATTERNS = [
  /\b(nazi|swastika|slur|hate\s*speech|terroris[mt]|csam|cp\b)\b/i,
  /\b(free\s*airdrop\s*claim|seed\s*phrase|connect\s*wallet\s*to\s*claim|guaranteed\s*1000x|rug\s*pull)\b/i,
  /\b(federal\s*reserve\s*official|us\s*treasury\s*official|provadia\s*house\s*treasury\s*official)\b/i,
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function resolveApiBase(explicitBase) {
  if (explicitBase) return String(explicitBase).replace(/\/+$/, '');
  if (typeof window !== 'undefined') {
    try {
      const q = new URLSearchParams(window.location.search).get('api');
      if (q && (q.startsWith('https://') || q.startsWith('http://127.0.0.1') || q.startsWith('http://localhost'))) {
        return q.replace(/\/+$/, '');
      }
    } catch (_) {}
    if (window.PROVADIA_CONNECTION?.apiBase) return String(window.PROVADIA_CONNECTION.apiBase).replace(/\/+$/, '');
    const h = window.location.hostname;
    if (h === 'provadiacoin.com' || h === 'www.provadiacoin.com') return 'https://api.provadiacoin.com';
  }
  return '';
}

function getCitizenId() {
  if (typeof window === 'undefined') return 'citizen_wa03_local';
  try {
    const raw = window.localStorage.getItem('provadia.authSession.v12');
    if (raw) {
      const parsed = JSON.parse(raw);
      const id = parsed?.playerId || parsed?.citizenId || parsed?.userId;
      if (id) return String(id).trim();
    }
  } catch (_) {}
  return 'citizen_elena';
}

export function evaluateContractSafety(spec = {}) {
  const reasons = [];
  const name = String(spec.name || '').trim();
  const symbol = String(spec.symbol || '').trim().toUpperCase();
  const totalSupply = Number(spec.totalSupply || 0);
  const decimals = spec.decimals === undefined ? 18 : Number(spec.decimals);
  const transferTaxBps = Number(spec.transferTaxBps || 0);

  if (!name || name.length < 2 || name.length > 48) {
    reasons.push('Coin name must be 2–48 characters.');
  }
  if (!/^[A-Z0-9]{2,10}$/.test(symbol)) {
    reasons.push('Symbol must be 2–10 uppercase alphanumeric characters.');
  }
  if (!Number.isFinite(totalSupply) || totalSupply < 1 || totalSupply > 1e15) {
    reasons.push('Total supply must be a finite fixed integer between 1 and 1,000,000,000,000,000.');
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    reasons.push('Decimals must be an integer between 0 and 18.');
  }

  // Hard Safety Refusals (File 270 / DeepSeek Stage II)
  if (spec.hasHiddenMint || spec.hiddenMint || spec.mintableAfterLaunch) {
    reasons.push('REFUSED: Hidden mint or post-launch arbitrary minting is forbidden in the Living Mint.');
  }
  if (spec.isHoneypot || spec.honeypot || spec.sellRestriction || spec.freezeTransfers) {
    reasons.push('REFUSED: Honeypot or sell-restriction mechanics are strictly forbidden.');
  }
  if (transferTaxBps > 0 || Number(spec.buyTaxBps || 0) > 0 || Number(spec.sellTaxBps || 0) > 0) {
    reasons.push('REFUSED: Transfer, buy, or sell taxes (> 0 bps) are forbidden. Zero hidden taxes.');
  }
  if (spec.blacklistEnabled || spec.ownerDrainFunction || spec.arbitraryPause) {
    reasons.push('REFUSED: Owner-drain, blacklist, or arbitrary lock functions are forbidden.');
  }

  return {
    ok: reasons.length === 0,
    passed: reasons.length === 0,
    reasons,
    normalizedSpec: {
      name,
      symbol,
      totalSupply: Math.floor(totalSupply || 0),
      decimals,
      transferTaxBps: 0,
      hasHiddenMint: false,
      isHoneypot: false,
      creatorSupplyCutPct: 0,
      creatorFeeCutPct: 0,
    },
    auditedAtUtc: new Date().toISOString(),
  };
}

export function moderateMarkLocally(markSpec = {}) {
  const title = String(markSpec.title || markSpec.name || '').trim();
  const inscription = String(markSpec.inscription || '').trim();
  const combined = `${title} ${inscription} ${String(markSpec.symbol || '')}`.trim();
  const hasProvadiaMark = Boolean(markSpec.includeProvadiaMark !== false);

  if (!hasProvadiaMark) {
    return {
      ok: false,
      approved: false,
      code: 'MANDATORY_PROVADIA_MARK_REQUIRED',
      reason: 'Every coin struck in the Living Mint must carry the canonical P / PROVADIA provenance mark.',
      ruleParagraph: WA03_MODERATION_RULE_PARAGRAPH,
      moderatedBy: 'LOCAL_DETERMINISTIC_FALLBACK',
      moderatedAtUtc: new Date().toISOString(),
    };
  }
  if (combined.length < 2) {
    return {
      ok: false,
      approved: false,
      code: 'EMPTY_MARK',
      reason: 'Provide a coin title or mark inscription before submitting for moderation.',
      ruleParagraph: WA03_MODERATION_RULE_PARAGRAPH,
      moderatedBy: 'LOCAL_DETERMINISTIC_FALLBACK',
      moderatedAtUtc: new Date().toISOString(),
    };
  }
  for (const rx of BLOCKED_MARK_PATTERNS) {
    if (rx.test(combined)) {
      return {
        ok: false,
        approved: false,
        code: 'MODERATION_POLICY_REFUSED',
        reason: 'Submitted mark violates the PROVADIA Server Mark Moderation Rule (prohibited hate, impersonation, or scam language).',
        ruleParagraph: WA03_MODERATION_RULE_PARAGRAPH,
        moderatedBy: 'LOCAL_DETERMINISTIC_FALLBACK',
        moderatedAtUtc: new Date().toISOString(),
      };
    }
  }
  return {
    ok: true,
    approved: true,
    code: 'MARK_APPROVED',
    reason: 'Mark passed the PROVADIA Server Mark Moderation Rule with canonical P / PROVADIA provenance mark confirmed.',
    ruleParagraph: WA03_MODERATION_RULE_PARAGRAPH,
    moderatedBy: 'LOCAL_DETERMINISTIC_FALLBACK',
    moderatedAtUtc: new Date().toISOString(),
  };
}

export function createWa03LivingMintCore(options = {}) {
  const apiBase = resolveApiBase(options.apiBase);
  const citizenId = String(options.citizenId || getCitizenId());
  const onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;
  const onEvent = typeof options.onEvent === 'function' ? options.onEvent : null;

  const rateLimitTimestamps = [];

  const state = {
    version: WA03_CORE_VERSION,
    citizenId,
    draftId: `DIE-${Date.now().toString(36).toUpperCase()}`,
    stageIndex: 1, // 1..8
    maxUnlockedStage: 1,

    // Pull-Zoom / Push-Back continuous physics (0.0 threshold door -> 1.0 full press)
    pullProgress: 0.0,
    pullTarget: 0.0,
    atDoor: true,

    // Stage I: ToS / IP Covenant
    tosAccepted: false,
    ipOwnershipConfirmed: false,

    // Stage II: Contract Safety Gate
    contractSpec: {
      name: '',
      symbol: '',
      totalSupply: 1000000,
      decimals: 18,
      transferTaxBps: 0,
      hasHiddenMint: false,
      isHoneypot: false,
      sellRestriction: false,
      blacklistEnabled: false,
      ownerDrainFunction: false,
    },
    contractAudit: null,

    // Stage III: 720-degree 3-pass rotary screw rehearsal
    screwAngleDeg: 0,
    passesCompleted: 0,
    rehearsalComplete: false,

    // Stage IV: Covenant $245 Scope Cap + Unsuccessful Launch rule
    covenantAccepted: false,
    unsuccessfulLaunchRuleAccepted: false,

    // Stage V: Mark Engraving + Mandatory P / PROVADIA + Moderation
    markSpec: {
      title: '',
      inscription: '',
      includeProvadiaMark: true,
      alloyFinish: 'ANTIQUE_GOLD_OBSIDIAN',
    },
    moderationReceipt: null,

    // Stage VI: Hard-Locked Launch (File 267 Part 0 HARD LOCK)
    purchaseEnabled: false, // STRICTLY FALSE — NEVER MUTABLE IN v2.1.0-rc1
    hardLockGates: WA03_HARD_LOCK_GATES,
    lastLockAttempt: null,

    // Stage VII: Honest Empty Echo Gallery (0 pre-stocked fake coins!)
    preStockedFakeCoins: 0,
    echoGallery: [],

    // Stage VIII: Concept Coin + Birth Record Document Handover
    struckConceptCoin: null,
    handoverCompleted: false,

    // Persistence metadata
    restoredFromHalfWorkedDie: false,
    lastSavedUtc: null,
    persistenceMode: 'LOCAL_STORAGE_AND_VPS_DRAFT',
  };

  function emit(eventName, payload = {}) {
    if (onEvent) {
      try {
        onEvent(eventName, payload, getState());
      } catch (_) {}
    }
    if (onStateChange) {
      try {
        onStateChange(getState());
      } catch (_) {}
    }
  }

  function checkRateLimit() {
    const now = Date.now();
    while (rateLimitTimestamps.length && now - rateLimitTimestamps[0] > RATE_LIMIT_WINDOW_MS) {
      rateLimitTimestamps.shift();
    }
    if (rateLimitTimestamps.length >= RATE_LIMIT_MAX_PER_MIN) {
      return {
        allowed: false,
        remaining: 0,
        limitPerMin: RATE_LIMIT_MAX_PER_MIN,
        retryAfterMs: RATE_LIMIT_WINDOW_MS - (now - rateLimitTimestamps[0]),
      };
    }
    rateLimitTimestamps.push(now);
    return {
      allowed: true,
      remaining: RATE_LIMIT_MAX_PER_MIN - rateLimitTimestamps.length,
      limitPerMin: RATE_LIMIT_MAX_PER_MIN,
    };
  }

  function buildDraftSnapshot() {
    return {
      version: state.version,
      citizenId: state.citizenId,
      draftId: state.draftId,
      stageIndex: state.stageIndex,
      maxUnlockedStage: state.maxUnlockedStage,
      pullProgress: state.pullProgress,
      tosAccepted: state.tosAccepted,
      ipOwnershipConfirmed: state.ipOwnershipConfirmed,
      contractSpec: { ...state.contractSpec },
      contractAudit: state.contractAudit,
      screwAngleDeg: state.screwAngleDeg,
      passesCompleted: state.passesCompleted,
      rehearsalComplete: state.rehearsalComplete,
      covenantAccepted: state.covenantAccepted,
      unsuccessfulLaunchRuleAccepted: state.unsuccessfulLaunchRuleAccepted,
      markSpec: { ...state.markSpec },
      moderationReceipt: state.moderationReceipt,
      struckConceptCoin: state.struckConceptCoin,
      handoverCompleted: state.handoverCompleted,
      updatedAtUtc: new Date().toISOString(),
    };
  }

  async function saveHalfWorkedDie(patch = null) {
    if (patch && typeof patch === 'object') {
      if (patch.stage !== undefined || patch.stageIndex !== undefined) {
        const stNum = Number(patch.stage ?? patch.stageIndex);
        if (Number.isFinite(stNum) && stNum >= 1 && stNum <= 8) {
          state.stageIndex = Math.round(stNum);
          state.maxUnlockedStage = Math.max(state.maxUnlockedStage, state.stageIndex);
        }
      }
      if (patch.coinName || patch.name) state.contractSpec.name = String(patch.coinName || patch.name).trim();
      if (patch.symbol) state.contractSpec.symbol = String(patch.symbol).trim().toUpperCase();
      if (patch.purpose) state.contractSpec.purpose = String(patch.purpose).trim();
      if (patch.rotationsDeg !== undefined || patch.screwAngleDeg !== undefined) {
        const deg = Number(patch.rotationsDeg ?? patch.screwAngleDeg);
        if (Number.isFinite(deg)) {
          state.screwAngleDeg = Math.max(0, Math.min(720, deg));
          state.passesCompleted = Math.min(3, Math.floor(state.screwAngleDeg / 240));
          state.rehearsalComplete = state.passesCompleted >= 3;
        }
      }
      if (patch.markText || patch.inscription) {
        state.markSpec.inscription = String(patch.markText || patch.inscription).trim();
      }
    }
    const snap = buildDraftSnapshot();
    state.lastSavedUtc = snap.updatedAtUtc;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LS_DRAFT_KEY, JSON.stringify(snap));
      } catch (_) {}
    }
    if (typeof fetch === 'function' && options.disableNetwork !== true) {
      try {
        await fetch(`${apiBase}/api/mint/draft`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Provadia-Player-Id': state.citizenId },
          body: JSON.stringify(snap),
        });
      } catch (_) {
        // Offline / localStorage fallback remains authoritative
      }
    }
    return snap;
  }

  async function restoreHalfWorkedDie() {
    let loaded = null;
    // Prefer localStorage immediately so reload persistence is instant & deterministic even offline
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(LS_DRAFT_KEY);
        if (raw) loaded = JSON.parse(raw);
      } catch (_) {}
    }
    if (!loaded && typeof fetch === 'function' && options.disableNetwork !== true) {
      try {
        const res = await fetch(`${apiBase}/api/mint/draft?citizenId=${encodeURIComponent(state.citizenId)}`, {
          cache: 'no-cache',
        });
        if (res && res.ok) {
          const j = await res.json();
          if (j && (j.draft || j.draftId)) loaded = j.draft || j;
        }
      } catch (_) {}
    }
    if (loaded && typeof loaded === 'object' && (loaded.draftId || loaded.contractSpec || loaded.coinName)) {
      state.draftId = loaded.draftId;
      state.stageIndex = clamp(loaded.stageIndex || 1, 1, 8);
      state.maxUnlockedStage = clamp(loaded.maxUnlockedStage || state.stageIndex, 1, 8);
      state.pullProgress = clamp(loaded.pullProgress ?? 0, 0, 1);
      state.pullTarget = state.pullProgress;
      state.atDoor = state.pullProgress <= 0.05;
      state.tosAccepted = Boolean(loaded.tosAccepted);
      state.ipOwnershipConfirmed = Boolean(loaded.ipOwnershipConfirmed);
      if (loaded.contractSpec) state.contractSpec = { ...state.contractSpec, ...loaded.contractSpec };
      if (loaded.contractAudit) state.contractAudit = loaded.contractAudit;
      state.screwAngleDeg = clamp(loaded.screwAngleDeg || 0, 0, 720);
      state.passesCompleted = Math.min(3, Math.floor(state.screwAngleDeg / 240));
      state.rehearsalComplete = state.screwAngleDeg >= 720;
      state.covenantAccepted = Boolean(loaded.covenantAccepted);
      state.unsuccessfulLaunchRuleAccepted = Boolean(loaded.unsuccessfulLaunchRuleAccepted);
      if (loaded.markSpec) state.markSpec = { ...state.markSpec, ...loaded.markSpec };
      if (loaded.moderationReceipt) state.moderationReceipt = loaded.moderationReceipt;
      if (loaded.struckConceptCoin) state.struckConceptCoin = loaded.struckConceptCoin;
      state.handoverCompleted = Boolean(loaded.handoverCompleted);
      state.restoredFromHalfWorkedDie = true;
      state.lastSavedUtc = loaded.updatedAtUtc || null;
      emit('HALF_WORKED_DIE_RESTORED', { draftId: state.draftId, stageIndex: state.stageIndex });
    }
    return getState();
  }

  function resetHalfWorkedDie() {
    state.draftId = `DIE-${Date.now().toString(36).toUpperCase()}`;
    state.stageIndex = 1;
    state.maxUnlockedStage = 1;
    state.tosAccepted = false;
    state.ipOwnershipConfirmed = false;
    state.contractAudit = null;
    state.screwAngleDeg = 0;
    state.passesCompleted = 0;
    state.rehearsalComplete = false;
    state.covenantAccepted = false;
    state.unsuccessfulLaunchRuleAccepted = false;
    state.moderationReceipt = null;
    state.struckConceptCoin = null;
    state.handoverCompleted = false;
    state.restoredFromHalfWorkedDie = false;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(LS_DRAFT_KEY);
      } catch (_) {}
    }
    emit('HALF_WORKED_DIE_RESET', {});
    return getState();
  }

  // ---- Pull-Zoom / Push-Back Physics (0% -> 100%) ----
  function setPullZoom(progress01) {
    const p = clamp(progress01, 0, 1);
    const wasAtDoor = state.atDoor;
    state.pullProgress = p;
    state.pullTarget = p;
    state.atDoor = p <= 0.05;
    emit('PULL_ZOOM_CHANGED', { pullProgress: p, pullPct: Math.round(p * 100), atDoor: state.atDoor });
    if (!wasAtDoor && state.atDoor) {
      emit('PUSH_BACK_TO_DOOR', { pullProgress: p });
    }
    return { pullProgress: p, pullPct: Math.round(p * 100), atDoor: state.atDoor };
  }

  function stepPullZoom(delta01) {
    return setPullZoom(state.pullProgress + Number(delta01 || 0));
  }

  function pushBackToDoor() {
    return setPullZoom(0);
  }

  function goToStage(stageNum, { allowPreviewJump = true } = {}) {
    const target = clamp(Math.floor(Number(stageNum) || 1), 1, 8);
    if (!allowPreviewJump && target > state.maxUnlockedStage) {
      return { ok: false, reason: 'STAGE_LOCKED', maxUnlockedStage: state.maxUnlockedStage };
    }
    state.stageIndex = target;
    if (state.pullProgress < 0.25 && target > 1) {
      state.pullProgress = 1.0;
      state.pullTarget = 1.0;
      state.atDoor = false;
    }
    emit('STAGE_CHANGED', { stageIndex: target });
    saveHalfWorkedDie();
    return { ok: true, stageIndex: target };
  }

  // ---- Stage I: Arrival & ToS / IP Covenant Gate ----
  async function acceptStage1Covenant({ tosAccepted = true, ipOwnershipConfirmed = true } = {}) {
    state.tosAccepted = Boolean(tosAccepted);
    state.ipOwnershipConfirmed = Boolean(ipOwnershipConfirmed);
    if (!state.tosAccepted || !state.ipOwnershipConfirmed) {
      return { ok: false, reason: 'TOS_AND_IP_COVENANT_REQUIRED' };
    }
    state.maxUnlockedStage = Math.max(state.maxUnlockedStage, 2);
    state.stageIndex = 2;
    if (state.pullProgress < 0.5) setPullZoom(1.0);
    await saveHalfWorkedDie();
    emit('STAGE_1_PASSED', { stageIndex: 2 });
    return { ok: true, stageIndex: 2 };
  }

  // ---- Stage II: Contract Safety Gate + 12/min Rate-Limiter ----
  async function submitStage2ContractSafety(spec = {}) {
    const rl = checkRateLimit();
    if (!rl.allowed) {
      emit('STAGE_2_RATE_LIMITED', rl);
      return {
        ok: false,
        rateLimited: true,
        httpStatus: 429,
        code: 'RATE_LIMIT_12_PER_MIN',
        retryAfterMs: rl.retryAfterMs,
        reasons: ['Rate limit exceeded (max 12 Contract Safety checks per minute). Pause briefly and retry.'],
      };
    }
    state.contractSpec = { ...state.contractSpec, ...spec };
    const audit = evaluateContractSafety(state.contractSpec);
    state.contractAudit = audit;
    if (!audit.ok) {
      emit('STAGE_2_REFUSED', audit);
      await saveHalfWorkedDie();
      return { ok: false, ...audit, rateLimitRemaining: rl.remaining };
    }
    state.contractSpec = { ...state.contractSpec, ...audit.normalizedSpec };
    state.maxUnlockedStage = Math.max(state.maxUnlockedStage, 3);
    state.stageIndex = 3;
    await saveHalfWorkedDie();
    emit('STAGE_2_PASSED', audit);
    return { ok: true, ...audit, stageIndex: 3, rateLimitRemaining: rl.remaining };
  }

  // ---- Stage III: 720-Degree 3-Pass Rotary Screw Rehearsal ----
  async function turnLeadscrew(deltaDeg = 240) {
    const nextAngle = clamp(state.screwAngleDeg + Number(deltaDeg || 0), 0, 720);
    state.screwAngleDeg = nextAngle;
    state.passesCompleted = Math.min(3, Math.floor(nextAngle / 240));
    state.rehearsalComplete = nextAngle >= 720;
    const currentPass = SCREW_PASSES[Math.min(2, Math.floor(Math.max(0, nextAngle - 1) / 240))];

    if (state.rehearsalComplete) {
      state.maxUnlockedStage = Math.max(state.maxUnlockedStage, 4);
      state.stageIndex = Math.max(state.stageIndex, 4);
    }
    await saveHalfWorkedDie();
    emit('STAGE_3_SCREW_TURNED', {
      screwAngleDeg: state.screwAngleDeg,
      passesCompleted: state.passesCompleted,
      rehearsalComplete: state.rehearsalComplete,
      currentPass,
    });
    return {
      ok: true,
      screwAngleDeg: state.screwAngleDeg,
      passesCompleted: state.passesCompleted,
      rehearsalComplete: state.rehearsalComplete,
      currentPass,
      stageIndex: state.stageIndex,
    };
  }

  // ---- Stage IV: Covenant $245 Scope Cap & Unsuccessful Launch Rule ----
  async function acceptStage4Covenant({ covenantAccepted = true, unsuccessfulLaunchRuleAccepted = true } = {}) {
    state.covenantAccepted = Boolean(covenantAccepted);
    state.unsuccessfulLaunchRuleAccepted = Boolean(unsuccessfulLaunchRuleAccepted);
    if (!state.covenantAccepted || !state.unsuccessfulLaunchRuleAccepted) {
      return { ok: false, reason: 'COVENANT_AND_UNSUCCESSFUL_LAUNCH_RULE_REQUIRED' };
    }
    state.maxUnlockedStage = Math.max(state.maxUnlockedStage, 5);
    state.stageIndex = 5;
    await saveHalfWorkedDie();
    emit('STAGE_4_PASSED', { priceCanon: WA03_PRICE_CANON });
    return { ok: true, stageIndex: 5, priceCanon: WA03_PRICE_CANON };
  }

  // ---- Stage V: Mark Engraving + Mandatory P / PROVADIA + Server Moderation ----
  async function submitStage5Mark(markInput = {}) {
    state.markSpec = {
      ...state.markSpec,
      ...markInput,
      title: String(markInput.title ?? state.markSpec.title ?? state.contractSpec.name ?? '').trim(),
      inscription: String(markInput.inscription ?? state.markSpec.inscription ?? '').trim(),
      includeProvadiaMark: markInput.includeProvadiaMark !== false,
    };

    let receipt = null;
    if (typeof fetch === 'function' && options.disableNetwork !== true) {
      try {
        const res = await fetch(`${apiBase}/api/mint/moderate-mark`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Provadia-Player-Id': state.citizenId },
          body: JSON.stringify({
            citizenId: state.citizenId,
            title: state.markSpec.title,
            symbol: state.contractSpec.symbol,
            inscription: state.markSpec.inscription,
            includeProvadiaMark: state.markSpec.includeProvadiaMark,
          }),
        });
        if (res && res.ok) {
          receipt = await res.json();
        }
      } catch (_) {}
    }

    if (!receipt) {
      receipt = moderateMarkLocally({
        ...state.markSpec,
        symbol: state.contractSpec.symbol,
      });
    }

    state.moderationReceipt = receipt;
    if (!receipt.approved) {
      emit('STAGE_5_MODERATION_REFUSED', receipt);
      await saveHalfWorkedDie();
      return { ok: false, ...receipt };
    }

    state.maxUnlockedStage = Math.max(state.maxUnlockedStage, 6);
    state.stageIndex = 6;
    await saveHalfWorkedDie();
    emit('STAGE_5_PASSED', receipt);
    return { ok: true, ...receipt, stageIndex: 6 };
  }

  // ---- Stage VI: Hard-Locked Launch (File 267 Part 0 HARD LOCK — NEVER fires live tx!) ----
  async function attemptLiveLaunch() {
    let serverStatus = 423;
    if (typeof fetch === 'function' && options.disableNetwork !== true) {
      try {
        const res = await fetch(`${apiBase}/api/mint/purchase`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ citizenId: state.citizenId, draftId: state.draftId }),
        });
        if (res) serverStatus = res.status;
      } catch (_) {}
    }
    const result = {
      ok: false,
      locked: true,
      purchaseEnabled: false,
      httpStatus: serverStatus === 423 ? 423 : 423,
      code: 'PURCHASE_HARD_LOCKED_FILE_267',
      message: 'LIVE PURCHASE IS PHYSICALLY LOCKED (HTTP 423 LOCKED). Pending: (1) House Rehearsal, (2) Dated Public Notice, (3) Founder\'s Word. Zero live transactions can fire in v2.1.0-rc1.',
      gates: WA03_HARD_LOCK_GATES,
      attemptedAtUtc: new Date().toISOString(),
    };
    state.lastLockAttempt = result;
    emit('STAGE_6_HARD_LOCK_BLOCKED', result);
    return result;
  }

  async function proceedConceptRehearsalToGallery() {
    state.maxUnlockedStage = Math.max(state.maxUnlockedStage, 8);
    state.stageIndex = 7;
    await saveHalfWorkedDie();
    emit('STAGE_7_GALLERY_OPENED', { echoGalleryCount: state.echoGallery.length, preStockedFakeCoins: 0 });
    return { ok: true, stageIndex: 7, echoGallery: state.echoGallery, preStockedFakeCoins: 0 };
  }

  // ---- Stage VIII: Strike CONCEPT Coin + Birth Record Document Handover ----
  async function strikeConceptCoinAndHandover() {
    const coinId = `CONCEPT-${(state.contractSpec.symbol || 'PRV').toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
    const struckAtUtc = new Date().toISOString();
    const conceptCoin = {
      coinId,
      draftId: state.draftId,
      citizenId: state.citizenId,
      name: state.contractSpec.name || state.markSpec.title || 'Sovereign Concept Coin',
      symbol: (state.contractSpec.symbol || 'CONCEPT').toUpperCase(),
      totalSupply: state.contractSpec.totalSupply || 1000000,
      decimals: state.contractSpec.decimals ?? 18,
      inscription: state.markSpec.inscription || 'Struck in WA03 The Living Mint',
      provadiaMarkIncluded: true,
      watermark: 'CONCEPT — NOT LIVE MINTED',
      liveMinted: false,
      priceCanon: WA03_PRICE_CANON,
      screwPassesCompleted: state.passesCompleted,
      screwAngleDeg: state.screwAngleDeg,
      moderationApproved: Boolean(state.moderationReceipt?.approved),
      struckAtUtc,
    };

    state.struckConceptCoin = conceptCoin;
    state.handoverCompleted = true;
    state.stageIndex = 8;
    state.maxUnlockedStage = 8;
    state.echoGallery = [conceptCoin, ...state.echoGallery].slice(0, 24);
    await saveHalfWorkedDie();
    emit('STAGE_8_CONCEPT_COIN_STRUCK', conceptCoin);
    return { ok: true, conceptCoin, stageIndex: 8 };
  }

  function getState() {
    return {
      version: state.version,
      citizenId: state.citizenId,
      draftId: state.draftId,
      stageIndex: state.stageIndex,
      stage: WA03_STAGES[state.stageIndex - 1] || WA03_STAGES[0],
      maxUnlockedStage: state.maxUnlockedStage,
      pullProgress: state.pullProgress,
      pullPct: Math.round(state.pullProgress * 100),
      atDoor: state.atDoor,
      tosAccepted: state.tosAccepted,
      ipOwnershipConfirmed: state.ipOwnershipConfirmed,
      contractSpec: { ...state.contractSpec },
      contractAudit: state.contractAudit,
      screwAngleDeg: state.screwAngleDeg,
      passesCompleted: state.passesCompleted,
      rehearsalComplete: state.rehearsalComplete,
      covenantAccepted: state.covenantAccepted,
      unsuccessfulLaunchRuleAccepted: state.unsuccessfulLaunchRuleAccepted,
      markSpec: { ...state.markSpec },
      moderationReceipt: state.moderationReceipt,
      purchaseEnabled: false,
      hardLockGates: WA03_HARD_LOCK_GATES,
      lastLockAttempt: state.lastLockAttempt,
      preStockedFakeCoins: 0,
      echoGallery: [...state.echoGallery],
      struckConceptCoin: state.struckConceptCoin,
      handoverCompleted: state.handoverCompleted,
      restoredFromHalfWorkedDie: state.restoredFromHalfWorkedDie,
      lastSavedUtc: state.lastSavedUtc,
      priceCanon: WA03_PRICE_CANON,
    };
  }

  const api = {
    WA03_STAGES,
    WA03_PRICE_CANON,
    WA03_HARD_LOCK_GATES,
    WA03_MODERATION_RULE_PARAGRAPH,
    SCREW_PASSES,
    setPullZoom,
    stepPullZoom,
    pushBackToDoor,
    goToStage,
    acceptStage1Covenant,
    submitStage2ContractSafety,
    turnLeadscrew,
    acceptStage4Covenant,
    submitStage5Mark,
    attemptLiveLaunch,
    proceedConceptRehearsalToGallery,
    strikeConceptCoinAndHandover,
    saveHalfWorkedDie,
    restoreHalfWorkedDie,
    resetHalfWorkedDie,
    getState,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_WA03_LIVING_MINT_CORE = api;
  }
  return api;
}

export default createWa03LivingMintCore;
