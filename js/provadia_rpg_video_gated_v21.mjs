/* ============================================================================
 * PROVADIA — FILE 275 (v21.0.0-rc1) — JOB D: HARD FLAG-GATED VIDEO READINESS
 * SLICE-RPG-COMM-03 · CAMEO PORTRAIT MEDALLION SCAFFOLD (LOCKED OFF)
 * ----------------------------------------------------------------------------
 * STANDING FENCES:
 *  - HARD FLAG-GATED OFF (`data-video-enabled="false"` + server `videoEnabled: false`)
 *    pending Founder George's explicit rulings on:
 *      (1) Minimum-Age Policy (18+ gate & compliance boundary)
 *      (2) 4-Way Egress / Relay / LiveKit Capacity Policy
 *  - NEVER calls `navigator.mediaDevices.getUserMedia({ video: ... })` in v21.0.0-rc1.
 *  - Cameo Portrait Medallion Spec (when future-authorized):
 *      320x240 @ 15fps · Camera OFF by default · < 28 FPS auto-fallback to Voice
 *      18+ & Mutual Friends / WA13 Private Home ONLY · ZERO public plaza cameras
 *      ZERO server recording · ZERO facial recognition / biometrics.
 *  - Zero external CDN dependencies · Zero secrets · $0.00 spend.
 * ============================================================================ */

export const RPG_VIDEO_GATED_VERSION = '21.0.0-rc1';

export const VIDEO_PENDING_FOUNDER_CALLS = Object.freeze([
  Object.freeze({
    id: 'FOUNDER_CALL_1_AGE_POLICY',
    title: 'Call 1 · Minimum-Age Policy (18+)',
    status: 'PENDING_FOUNDER_RULING',
    summary: 'Confirm 18+ age-gate attestation & regional safety compliance before any camera stream unlocks.',
  }),
  Object.freeze({
    id: 'FOUNDER_CALL_2_EGRESS_POLICY',
    title: 'Call 2 · 4-Way Egress & Relay Policy',
    status: 'PENDING_FOUNDER_RULING',
    summary: 'Approve P2P vs coturn TURN relay cap vs self-hosted LiveKit SFU egress budget ceiling.',
  }),
  Object.freeze({
    id: 'FOUNDER_CALL_3_MODERATION_BOUNDARY',
    title: 'Call 3 · Moderation & Privacy Boundary',
    status: 'PENDING_FOUNDER_RULING',
    summary: 'Ratify zero server recording, zero facial recognition, and block carry-over from Text/Voice.',
  }),
]);

export const CAMEO_MEDALLION_SPEC = Object.freeze({
  version: RPG_VIDEO_GATED_VERSION,
  sliceId: 'SLICE-RPG-COMM-03',
  videoEnabled: false,
  hardLocked: true,
  lockLaw: 'FILE_275_JOB_D_HARD_FLAG_GATED_OFF',
  resolution: Object.freeze({ width: 320, height: 240, label: '320x240' }),
  maxFps: 15,
  targetBitrateKbps: Object.freeze({ min: 150, nominal: 200, max: 250 }),
  cameraDefault: 'OFF',
  fpsFallbackThreshold: 28,
  fpsFallbackAction: 'AUTO_DEGRADE_TO_VOICE_ONLY',
  maxParticipants: 4,
  allowedScopes: Object.freeze(['MUTUAL_FRIENDS_PARTY', 'WA13_PRIVATE_HOME_ONLY']),
  forbiddenScopes: Object.freeze(['PUBLIC_PLAZA', 'OPEN_ISLAND', 'UNVERIFIED_UNDER_18']),
  zeroServerRecording: true,
  zeroFacialRecognition: true,
  zeroBiometrics: true,
  zeroPublicPlazaCams: true,
  blockCarryOverFromTextAndVoice: true,
});

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveApiBase() {
  if (typeof window !== 'undefined') {
    const qs = new URLSearchParams(window.location.search);
    const override = qs.get('api');
    if (override) return override.replace(/\/$/, '');
    const cfg = window.__PROVADIA_SITE_CONFIG__;
    if (cfg && cfg.defaultApiBase) return String(cfg.defaultApiBase).replace(/\/$/, '');
    const h = window.location.hostname || '';
    if (h === 'provadiacoin.com' || h.endsWith('.provadiacoin.com')) {
      return 'https://api.provadiacoin.com';
    }
  }
  return '';
}

export function createRpgVideoGatedController(options = {}) {
  const apiBase = options.apiBase !== undefined ? String(options.apiBase).replace(/\/$/, '') : resolveApiBase();

  const state = {
    videoEnabled: false,
    hardLocked: true,
    cameraActive: false,
    lastMeasuredFps: null,
    fpsGuardTriggered: false,
    blockedEnableAttempts: 0,
    lastBlockedAtUtc: null,
    serverStatus: null,
    listeners: new Set(),
  };

  function emit() {
    const snap = getSnapshot();
    for (const fn of state.listeners) {
      try { fn(snap); } catch (_) {}
    }
  }

  function subscribe(fn) {
    if (typeof fn === 'function') state.listeners.add(fn);
    return () => state.listeners.delete(fn);
  }

  function getSnapshot() {
    return Object.freeze({
      version: RPG_VIDEO_GATED_VERSION,
      videoEnabled: false, // Hard invariant: NEVER true in v21.0.0-rc1
      hardLocked: true,
      cameraActive: false,
      spec: CAMEO_MEDALLION_SPEC,
      pendingFounderCalls: VIDEO_PENDING_FOUNDER_CALLS,
      lastMeasuredFps: state.lastMeasuredFps,
      fpsGuardTriggered: state.fpsGuardTriggered,
      blockedEnableAttempts: state.blockedEnableAttempts,
      lastBlockedAtUtc: state.lastBlockedAtUtc,
      serverStatus: state.serverStatus,
    });
  }

  // Evaluates the < 28 FPS auto-fallback guard cleanly (read-only simulation/telemetry)
  function evaluateFpsGuard(measuredFps) {
    const fps = Number(measuredFps);
    if (!Number.isFinite(fps) || fps < 0) {
      return { ok: false, reason: 'INVALID_FPS' };
    }
    state.lastMeasuredFps = fps;
    const belowFloor = fps < CAMEO_MEDALLION_SPEC.fpsFallbackThreshold;
    state.fpsGuardTriggered = belowFloor;
    emit();
    return Object.freeze({
      ok: true,
      measuredFps: fps,
      thresholdFps: CAMEO_MEDALLION_SPEC.fpsFallbackThreshold,
      degradeToVoiceOnly: belowFloor,
      action: belowFloor ? CAMEO_MEDALLION_SPEC.fpsFallbackAction : 'WITHIN_BUDGET_STILL_FLAG_LOCKED',
    });
  }

  // Fetches honest server flag status (/api/rpg/video/status -> { videoEnabled: false })
  async function fetchServerStatus() {
    const candidates = apiBase
      ? [`${apiBase}/api/rpg/video/status`, '/api/rpg/video/status']
      : ['/api/rpg/video/status', 'https://api.provadiacoin.com/api/rpg/video/status'];
    for (const url of candidates) {
      try {
        const r = await fetch(url, { cache: 'no-cache' });
        if (r.ok) {
          const j = await r.json();
          state.serverStatus = { ...j, videoEnabled: false }; // Client also enforces hard lock
          emit();
          return { ok: true, status: state.serverStatus };
        }
      } catch (_) {}
    }
    state.serverStatus = {
      ok: true,
      videoEnabled: false,
      hardLocked: true,
      source: 'LOCAL_HARD_LOCK_FALLBACK',
    };
    emit();
    return { ok: true, status: state.serverStatus };
  }

  // HARD GATE: Programmatic camera/video activation is STRICTLY IMPOSSIBLE in v21.0.0-rc1.
  // Never calls navigator.mediaDevices.getUserMedia({ video: true }).
  async function attemptEnableVideo(context = {}) {
    state.blockedEnableAttempts += 1;
    state.lastBlockedAtUtc = new Date().toISOString();
    emit();
    return Object.freeze({
      ok: false,
      status: 423,
      code: 'VIDEO_HARD_GATED_PENDING_FOUNDER_CALLS',
      videoEnabled: false,
      hardLocked: true,
      cameraStarted: false,
      requestedScope: context.scope || 'UNKNOWN',
      pendingFounderCalls: VIDEO_PENDING_FOUNDER_CALLS.map((c) => c.id),
      message: 'VIDEO HARD FLAG-GATED OFF (data-video-enabled="false"): Cameo Portrait Medallion (320x240 @ 15fps) is locked pending Founder George rulings on Minimum-Age Policy (18+) and 4-Way Egress Policy. Zero camera access permitted in v21.0.0-rc1.',
    });
  }

  const requestCameraStream = attemptEnableVideo;
  const startCameoMedallion = attemptEnableVideo;

  return Object.freeze({
    version: RPG_VIDEO_GATED_VERSION,
    spec: CAMEO_MEDALLION_SPEC,
    pendingFounderCalls: VIDEO_PENDING_FOUNDER_CALLS,
    getSnapshot,
    subscribe,
    evaluateFpsGuard,
    fetchServerStatus,
    attemptEnableVideo,
    requestCameraStream,
    startCameoMedallion,
  });
}

// ── Cameo Portrait Medallion Hard-Locked Readiness UI ────────────────────────
const VIDEO_STYLE_ID = 'provadia-rpg-video-gated-css';

function injectVideoGatedStyles() {
  if (typeof document === 'undefined' || document.getElementById(VIDEO_STYLE_ID)) return;
  const s = document.createElement('style');
  s.id = VIDEO_STYLE_ID;
  s.textContent = `
    .prv-vid-gate {
      background: linear-gradient(155deg, rgba(12, 22, 34, 0.96), rgba(6, 12, 20, 0.98));
      border: 1px solid rgba(226, 188, 107, 0.42);
      border-radius: 12px;
      padding: 14px 16px;
      color: #edf6ff;
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
    }
    .prv-vid-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding-bottom: 10px;
      margin-bottom: 10px;
      border-bottom: 1px solid rgba(226, 188, 107, 0.22);
    }
    .prv-vid-title {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 13.5px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #f8dea0;
      margin: 0;
    }
    .prv-vid-lock-badge {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid #ffbe5c;
      color: #ffbe5c;
      background: rgba(255, 190, 92, 0.12);
    }
    .prv-vid-body {
      display: grid;
      grid-template-columns: 120px 1fr;
      gap: 14px;
      align-items: center;
    }
    @media (max-width: 480px) {
      .prv-vid-body { grid-template-columns: 1fr; }
    }
    .prv-vid-medallion {
      width: 112px;
      height: 112px;
      border-radius: 50%;
      border: 2px dashed rgba(226, 188, 107, 0.65);
      background: radial-gradient(circle at 35% 30%, rgba(84, 236, 255, 0.12), rgba(5, 10, 18, 0.96));
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      font-size: 10px;
      color: #9bc0d9;
      margin: 0 auto;
    }
    .prv-vid-medallion strong {
      color: #f8dea0;
      font-size: 11px;
      letter-spacing: 0.06em;
    }
    .prv-vid-spec-list {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 6px 0 10px;
    }
    .prv-vid-pill {
      font-size: 10px;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid rgba(84, 236, 255, 0.34);
      color: #a9e9f5;
      background: rgba(84, 236, 255, 0.07);
    }
    .prv-vid-btn-locked {
      background: rgba(20, 16, 12, 0.9);
      border: 1px dashed #ffbe5c;
      color: #c9a777;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: not-allowed;
      opacity: 0.8;
    }
    .prv-vid-calls {
      margin-top: 10px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 7px;
    }
    .prv-vid-call-card {
      background: rgba(4, 10, 18, 0.9);
      border: 1px solid rgba(226, 188, 107, 0.24);
      border-radius: 6px;
      padding: 7px 9px;
      font-size: 11px;
      color: #a9c4da;
    }
    .prv-vid-call-card strong {
      display: block;
      color: #f8dea0;
      font-size: 10.5px;
      margin-bottom: 2px;
    }
  `;
  document.head.appendChild(s);
}

export function mountRpgVideoGatedV21(container, options = {}) {
  const host = typeof container === 'string' ? document.querySelector(container) : container;
  const ctrl = options.controller || createRpgVideoGatedController(options);
  if (!host) return ctrl;

  injectVideoGatedStyles();
  host.setAttribute('data-video-enabled', 'false');
  host.setAttribute('data-slice-id', CAMEO_MEDALLION_SPEC.sliceId);

  function render() {
    host.setAttribute('data-video-enabled', 'false');
    host.innerHTML = `
      <div class="prv-vid-gate" data-video-enabled="false" data-hard-lock="FILE_275_JOB_D">
        <div class="prv-vid-head">
          <h3 class="prv-vid-title">Job D · Cameo Portrait Medallion Video (Readiness Scaffold)</h3>
          <span class="prv-vid-lock-badge">HARD FLAG-GATED OFF · PENDING FOUNDER CALLS</span>
        </div>
        <div class="prv-vid-body">
          <div class="prv-vid-medallion" aria-label="Camera Off Medallion Placeholder">
            <strong>CAMERA OFF</strong>
            <span>320×240 · 15 fps</span>
            <span>LOCKED OFF</span>
          </div>
          <div>
            <div style="font-size:12px;color:#dcebf7;line-height:1.45;">
              Video is strictly disabled (<code>data-video-enabled="false"</code>) pending Founder George's rulings on <strong>Minimum-Age Policy (18+)</strong> and <strong>4-Way Egress Policy</strong>.
            </div>
            <div class="prv-vid-spec-list">
              <span class="prv-vid-pill">320×240 @ 15fps Medallion</span>
              <span class="prv-vid-pill">Camera OFF Default</span>
              <span class="prv-vid-pill">&lt; 28 FPS → Voice Fallback</span>
              <span class="prv-vid-pill">18+ &amp; WA13 Home / Mutual Friends Only</span>
              <span class="prv-vid-pill">Zero Server Recording</span>
              <span class="prv-vid-pill">Zero Facial Recognition</span>
              <span class="prv-vid-pill">Zero Public Plaza Cams</span>
            </div>
            <button type="button" class="prv-vid-btn-locked" data-video-enabled="false" aria-disabled="true" disabled>
              Enable Cameo Camera — Locked Pending Founder Calls
            </button>
          </div>
        </div>
        <div class="prv-vid-calls">
          ${VIDEO_PENDING_FOUNDER_CALLS.map((c) => `
            <div class="prv-vid-call-card">
              <strong>${escapeHtml(c.title)}</strong>
              <span>${escapeHtml(c.summary)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  render();
  ctrl.fetchServerStatus();
  return ctrl;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_RPG_VIDEO_GATED_V21 = Object.freeze({
    version: RPG_VIDEO_GATED_VERSION,
    spec: CAMEO_MEDALLION_SPEC,
    pendingFounderCalls: VIDEO_PENDING_FOUNDER_CALLS,
    createRpgVideoGatedController,
    mountRpgVideoGatedV21,
  });
}
