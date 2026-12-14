/**
 * PROVADIA OPERATION INFINITY (v34.0.0-rc1)
 * §2 ALL 22 HOLOGRAM CONTROLS · §3 ALL 8 WORKSPACE LAYOUTS · §9 RESIDENT PRIVACY · §10 SUSPENDED MINIMIZED RENDERING
 *
 * Manages floating futuristic holographic social monitors directly inside Aurelia around the Infinity Eye:
 *   - Global Orbit: Pause all, Resume all, Rotation speed (0.0x-3.0x), Reverse direction (CW/CCW), Reduced Motion
 *   - Per-Screen 22 Controls: Stop individual, Select, Pull closer, Push farther, Move X/Y (mouse/touch/keyboard),
 *     Rotate & Tilt, Resize freely, Independent content zoom (50%-200%), Pin, Lock, Minimize (suspends render!),
 *     Maximize, Fullscreen, Close, Reopen (+ add up to all 15 platforms!), Return to orbit, Reset, Save per resident!
 *   - Automatic Stop & Interaction Lock: Interacting with a screen immediately stops its orbit, freezes avatar/camera,
 *     and turns the selected screen squarely toward the resident for effortless reading!
 *   - 8 Selectable Workspace Layouts: SINGLE_FOCUS, TWO_COMPARISON, FOUR_GRID, SIX_GRID, SEVEN_ORIGINAL,
 *     CURVED_PANORAMIC, FREE_ARRANGEMENT, PERSONAL_SAVED.
 *   - Simultaneous Multi-App Playback with Independent Mute (muted by default), Volume, Play/Pause & Privacy Mask.
 */

import { INFINITY_PLATFORMS_15, getPlatformSpec, HONEST_CONNECTION_STATES } from './infinity_15_platforms_registry_v34.mjs';

export const WORKSPACE_LAYOUTS_8 = Object.freeze([
  { id: 'SINGLE_FOCUS',      label: '1 · Single-Screen Focus' },
  { id: 'TWO_COMPARISON',    label: '2 · Two-Screen Comparison' },
  { id: 'FOUR_GRID',         label: '3 · Four-Screen Grid' },
  { id: 'SIX_GRID',          label: '4 · Six-Screen Grid' },
  { id: 'SEVEN_ORIGINAL',    label: '5 · Seven-Screen Original Orbit' },
  { id: 'CURVED_PANORAMIC',  label: '6 · Curved Panoramic Command Center' },
  { id: 'FREE_ARRANGEMENT',  label: '7 · Free Spatial Arrangement' },
  { id: 'PERSONAL_SAVED',    label: '8 · Personal Saved Workspace' },
]);

const DEFAULT_OPEN_7 = ['youtube', 'tiktok', 'instagram', 'facebook', 'x', 'pinterest', 'snapchat'];

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export class InfinityHologramWorkspaceV34 {
  constructor({ authManager, scene3d, onChange = () => {} }) {
    this.authManager = authManager;
    this.scene3d = scene3d;
    this._externalOnChange = onChange;
    this.onChange = (evt) => {
      if (!['LAYOUT_SAVED', 'LAYOUT_SAVE_FAILED', 'RESIDENT_RESTORED', 'RESIDENT_CLEARED', 'RESIDENT_DEFAULT_LOADED'].includes(evt)) {
        this.hasUnsavedChanges = true;
      }
      this._externalOnChange(evt);
    };

    this.orbitPaused = false;
    this.orbitSpeed = 1.0; // 0.0 to 3.0
    this.orbitDirection = 1; // +1 CW, -1 CCW
    this.orbitPhase = 0;
    this.reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.activeLayout = 'SEVEN_ORIGINAL';
    this.selectedId = null;
    this.fullscreenId = null;
    this.globalPrivacyMask = false;
    this.activeUnmutedAudioId = null; // §10 Prevents uncontrolled simultaneous video playback!

    // Honest Local-Only Persistence State (v34.1.0-rc1 — NEVER false save confirmation!)
    this.persistenceScope = 'LOCAL_BROWSER_ONLY';
    this.hasUnsavedChanges = false;
    this.lastSaveStatus = 'IDLE'; // IDLE | SAVED_LOCAL_ONLY | SAVE_FAILED | SIGN_IN_REQUIRED
    this.lastSavedAtUtc = null;
    this.lastSaveError = null;

    this.screens = new Map(); // platformId -> ScreenState
    this._initDefaultScreens();
  }

  _storageKey(residentId) {
    return `provadia.infinity.v34.resident.${String(residentId || 'anon').replace(/[^a-zA-Z0-9._-]/g, '_')}.workspace`;
  }

  _makeScreenState(platformId, idx, total = 7) {
    const spec = getPlatformSpec(platformId);
    const angle = (idx / Math.max(1, total)) * Math.PI * 2;
    return {
      platformId,
      name: spec.name,
      open: DEFAULT_OPEN_7.includes(platformId),
      inOrbit: true,
      orbitStopped: false,
      orbitAngleOffset: angle,
      // Spatial coordinates (% of viewport center offset + depth Z)
      x: Math.round(Math.cos(angle) * 340),
      y: Math.round(Math.sin(angle) * 70 - 10),
      z: Math.round(Math.sin(angle) * 140), // positive = closer, negative = farther
      rotateY: 0, // deg
      tiltX: 0,   // deg
      width: 340,
      height: 295,
      contentZoom: 1.0, // 0.5 to 2.0 independent zoom
      pinned: false,
      locked: false,
      minimized: false, // When true -> suspends iframe/feed rendering (§10)!
      maximized: false,
      muted: true,      // Muted by default (§3, §10)
      volume: 65,
      playing: true,
      privacyMasked: false,
      activeVideoId: spec.sampleVideos?.[0]?.id || null,
      publicQuery: platformId === 'bluesky' ? 'bsky.app' : (platformId === 'reddit' ? 'technology' : 'technology'),
      liveFeedData: null,
      zIndex: 10 + idx,
    };
  }

  _initDefaultScreens() {
    this.screens.clear();
    INFINITY_PLATFORMS_15.forEach((p, idx) => {
      this.screens.set(p.id, this._makeScreenState(p.id, idx, 7));
    });
    this.orbitPaused = false;
    this.orbitSpeed = 1.0;
    this.orbitDirection = 1;
    this.activeLayout = 'SEVEN_ORIGINAL';
    this.selectedId = null;
    this.fullscreenId = null;
    this.globalPrivacyMask = false;
  }

  // === §9 STRICT PER-RESIDENT WORKSPACE LOADING & ISOLATION ===
  loadForActiveResident() {
    const snap = this.authManager.getSnapshot();
    this._initDefaultScreens(); // Always start from clean blank default so zero data leaks from previous resident!
    this.hasUnsavedChanges = false;
    this.lastSaveStatus = 'IDLE';
    this.lastSaveError = null;
    if (!snap.provadiaSignedIn || !snap.residentId) {
      this.lastSavedAtUtc = null;
      this.onChange('RESIDENT_CLEARED');
      return { restored: false, reason: 'SIGNED_OUT', persistenceScope: this.persistenceScope };
    }
    try {
      const saved = JSON.parse(localStorage.getItem(this._storageKey(snap.residentId)) || 'null');
      if (saved && saved.residentId === snap.residentId && Array.isArray(saved.screens)) {
        this.orbitPaused = Boolean(saved.orbitPaused);
        this.orbitSpeed = clamp(Number(saved.orbitSpeed ?? 1.0), 0, 3);
        this.orbitDirection = saved.orbitDirection === -1 ? -1 : 1;
        this.activeLayout = saved.activeLayout || 'PERSONAL_SAVED';
        this.selectedId = saved.selectedId || null;
        for (const s of saved.screens) {
          if (this.screens.has(s.platformId)) {
            this.screens.set(s.platformId, { ...this.screens.get(s.platformId), ...s, liveFeedData: null });
          }
        }
        this.hasUnsavedChanges = false;
        this.lastSaveStatus = 'SAVED_LOCAL_ONLY';
        this.lastSavedAtUtc = saved.savedAtUtc || null;
        this.lastSaveError = null;
        this.onChange('RESIDENT_RESTORED');
        return { restored: true, residentId: snap.residentId, layout: this.activeLayout, savedAtUtc: this.lastSavedAtUtc, persistenceScope: this.persistenceScope };
      }
    } catch (err) {
      this.lastSaveStatus = 'LOAD_READ_FAILED';
      this.lastSaveError = `${err?.name || 'StorageError'}: ${err?.message || String(err)}`;
    }
    this.lastSavedAtUtc = null;
    this.onChange('RESIDENT_DEFAULT_LOADED');
    return { restored: false, residentId: snap.residentId, reason: 'NO_SAVED_LAYOUT_YET', persistenceScope: this.persistenceScope };
  }

  savePersonalArrangement() {
    const snap = this.authManager.getSnapshot();
    if (!snap.provadiaSignedIn || !snap.residentId) {
      this.lastSaveStatus = 'SIGN_IN_REQUIRED';
      this.lastSaveError = 'Sign into PROVADIA before saving a resident workspace.';
      this.onChange('LAYOUT_SAVE_FAILED');
      return {
        ok: false,
        error: 'SIGN_IN_TO_PROVADIA_REQUIRED_TO_SAVE',
        errorCode: 'SIGN_IN_REQUIRED',
        persistenceScope: this.persistenceScope,
        unsavedEditsRetained: true,
        retryable: false,
      };
    }
    const serialized = {
      schemaVersion: '1.1.0',
      persistenceScope: this.persistenceScope,
      residentId: snap.residentId,
      savedAtUtc: new Date().toISOString(),
      activeLayout: this.activeLayout,
      orbitPaused: this.orbitPaused,
      orbitSpeed: this.orbitSpeed,
      orbitDirection: this.orbitDirection,
      selectedId: this.selectedId,
      screens: [...this.screens.values()].map(({ liveFeedData, ...rest }) => rest),
    };
    const storageKey = this._storageKey(snap.residentId);
    const payloadStr = JSON.stringify(serialized);
    try {
      localStorage.setItem(storageKey, payloadStr);
      // Mandatory read-back verification before confirming success!
      const verified = localStorage.getItem(storageKey);
      if (verified !== payloadStr) {
        throw new Error('LOCAL_STORAGE_READBACK_MISMATCH');
      }
    } catch (err) {
      // NEVER swallow write failures or emit false success! Retain all in-memory edits cleanly for Retry.
      const errorName = err?.name || 'StorageError';
      const errorMessage = err?.message || String(err);
      this.hasUnsavedChanges = true;
      this.lastSaveStatus = 'SAVE_FAILED';
      this.lastSaveError = `${errorName}: ${errorMessage}`;
      this.onChange('LAYOUT_SAVE_FAILED');
      return {
        ok: false,
        error: 'STORAGE_WRITE_FAILED',
        errorCode: 'STORAGE_WRITE_FAILED',
        errorName,
        errorMessage,
        residentId: snap.residentId,
        persistenceScope: this.persistenceScope,
        unsavedEditsRetained: true,
        retryable: true,
      };
    }
    this.hasUnsavedChanges = false;
    this.lastSaveStatus = 'SAVED_LOCAL_ONLY';
    this.lastSavedAtUtc = serialized.savedAtUtc;
    this.lastSaveError = null;
    this.onChange('LAYOUT_SAVED');
    return {
      ok: true,
      residentId: snap.residentId,
      screenCount: this.getOpenScreens().length,
      savedAtUtc: serialized.savedAtUtc,
      persistenceScope: this.persistenceScope,
      verifiedReadback: true,
      unsavedEditsRetained: false,
    };
  }

  // === §2 ALL 22 HOLOGRAM CONTROLS ===
  pauseOrbit() { this.orbitPaused = true; this.onChange('ORBIT_PAUSED'); return true; }
  resumeOrbit() { this.orbitPaused = false; this.onChange('ORBIT_RESUMED'); return true; }
  setOrbitSpeed(spd) { this.orbitSpeed = clamp(Number(spd), 0, 3); this.onChange('ORBIT_SPEED'); return this.orbitSpeed; }
  reverseOrbit() { this.orbitDirection *= -1; this.onChange('ORBIT_REVERSED'); return this.orbitDirection; }
  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.reducedMotion) this.orbitPaused = true;
    if (this.scene3d) this.scene3d.reducedMotion = this.reducedMotion;
    this.onChange('REDUCED_MOTION');
    return this.reducedMotion;
  }

  beginManipulation(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    // §2 Mandatory behavior: interacting stops individual screen's automatic orbit, locks avatar/camera, and faces resident!
    s.orbitStopped = true;
    s.inOrbit = false;
    s.rotateY = 0;
    s.tiltX = 0;
    this.selectedId = platformId;
    this._bumpZIndex(s);
    if (this.scene3d) this.scene3d.setInteractionLocked(true);
    this.onChange('MANIPULATION_START');
    return s;
  }

  endManipulation() {
    if (this.scene3d) this.scene3d.setInteractionLocked(false);
    this.onChange('MANIPULATION_END');
  }

  _bumpZIndex(screen) {
    let maxZ = 20;
    for (const o of this.screens.values()) if (o.zIndex > maxZ) maxZ = o.zIndex;
    screen.zIndex = maxZ + 1;
  }

  selectScreen(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    if (!s.open) s.open = true;
    if (s.minimized) s.minimized = false;
    s.orbitStopped = true; // Stop automatic movement upon selection (§2)!
    s.rotateY = 0;         // Keep selected screen facing resident & readable!
    s.tiltX = 0;
    this.selectedId = platformId;
    this._bumpZIndex(s);
    this.onChange('SELECT');
    return s;
  }

  stopIndividualScreen(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return false;
    s.orbitStopped = true;
    s.inOrbit = false;
    this.onChange('STOP_INDIVIDUAL');
    return true;
  }

  bringScreenCloser(platformId, deltaZ = 160) {
    const s = this.selectScreen(platformId);
    if (!s) return { ok: false };
    if (s.locked) return { ok: false, error: 'SCREEN_LOCKED' };
    s.inOrbit = false;
    s.orbitStopped = true;
    s.x = 0;
    s.y = -10;
    s.z = clamp(s.z + deltaZ, -180, 260);
    s.rotateY = 0;
    s.tiltX = 0;
    s.pinned = true;
    this.onChange('PULL_CLOSER');
    return { ok: true, screen: s };
  }

  pushScreenFarther(platformId, deltaZ = 120) {
    const s = this.screens.get(platformId);
    if (!s || s.locked) return { ok: false };
    s.inOrbit = false;
    s.z = clamp(s.z - deltaZ, -220, 260);
    this.onChange('PUSH_FARTHER');
    return { ok: true, screen: s };
  }

  moveScreen(platformId, dx, dy) {
    const s = this.screens.get(platformId);
    if (!s || s.locked) return { ok: false, error: s?.locked ? 'SCREEN_LOCKED' : 'NOT_FOUND' };
    s.inOrbit = false;
    s.orbitStopped = true;
    s.x = clamp(Math.round(s.x + dx), -780, 780);
    s.y = clamp(Math.round(s.y + dy), -340, 320);
    this.onChange('MOVE');
    return { ok: true, x: s.x, y: s.y };
  }

  rotateAndTiltScreen(platformId, deltaYawDeg, deltaPitchDeg) {
    const s = this.screens.get(platformId);
    if (!s || s.locked) return { ok: false };
    s.inOrbit = false;
    s.rotateY = clamp(s.rotateY + deltaYawDeg, -45, 45);
    s.tiltX = clamp(s.tiltX + deltaPitchDeg, -25, 25);
    this.onChange('ROTATE_TILT');
    return { ok: true, rotateY: s.rotateY, tiltX: s.tiltX };
  }

  resizeScreen(platformId, dw, dh) {
    const s = this.screens.get(platformId);
    if (!s || s.locked) return { ok: false };
    s.inOrbit = false;
    s.width = clamp(Math.round(s.width + dw), 260, 820);
    s.height = clamp(Math.round(s.height + dh), 220, 620);
    this.onChange('RESIZE');
    return { ok: true, width: s.width, height: s.height };
  }

  zoomScreenContent(platformId, deltaZoom) {
    const s = this.screens.get(platformId);
    if (!s) return { ok: false };
    s.contentZoom = Number(clamp(s.contentZoom + deltaZoom, 0.5, 2.0).toFixed(2));
    this.onChange('CONTENT_ZOOM');
    return { ok: true, contentZoom: s.contentZoom };
  }

  togglePin(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    s.pinned = !s.pinned;
    if (s.pinned) { s.inOrbit = false; s.orbitStopped = true; }
    this.onChange('PIN');
    return s.pinned;
  }

  toggleLock(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    s.locked = !s.locked;
    if (s.locked) { s.pinned = true; s.inOrbit = false; s.orbitStopped = true; }
    this.onChange('LOCK');
    return s.locked;
  }

  minimizeScreen(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    s.minimized = true;
    s.maximized = false;
    s.playing = false; // §10 Suspend active media playback & rendering!
    s.muted = true;
    if (this.fullscreenId === platformId) this.fullscreenId = null;
    this.onChange('MINIMIZE');
    return true;
  }

  maximizeScreen(platformId) {
    const s = this.selectScreen(platformId);
    if (!s) return null;
    s.minimized = false;
    s.maximized = !s.maximized;
    s.inOrbit = false;
    s.orbitStopped = true;
    if (s.maximized) { s.x = 0; s.y = 0; s.width = 760; s.height = 520; s.rotateY = 0; s.tiltX = 0; }
    else { s.width = 360; s.height = 310; }
    this.onChange('MAXIMIZE');
    return s.maximized;
  }

  toggleFullscreen(platformId) {
    const s = this.selectScreen(platformId);
    if (!s) return null;
    this.fullscreenId = this.fullscreenId === platformId ? null : platformId;
    this.onChange('FULLSCREEN');
    return this.fullscreenId === platformId;
  }

  closeScreen(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    s.open = false;
    s.playing = false;
    s.muted = true;
    if (this.selectedId === platformId) this.selectedId = null;
    if (this.fullscreenId === platformId) this.fullscreenId = null;
    this.onChange('CLOSE');
    return true;
  }

  reopenScreen(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    s.open = true;
    s.minimized = false;
    s.playing = true;
    this.selectScreen(platformId);
    this.onChange('REOPEN');
    return s;
  }

  returnToOrbit(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    s.locked = false;
    s.pinned = false;
    s.maximized = false;
    s.minimized = false;
    s.inOrbit = true;
    s.orbitStopped = false;
    s.width = 340;
    s.height = 295;
    s.contentZoom = 1.0;
    if (this.fullscreenId === platformId) this.fullscreenId = null;
    this.onChange('RETURN_TO_ORBIT');
    return true;
  }

  // §3 & §10 Independent Playback, Mute & Single-Active-Audio Protection
  toggleMute(platformId) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    const willUnmute = s.muted;
    if (willUnmute) {
      // Prevent uncontrolled simultaneous audio across multiple videos (§10)
      for (const other of this.screens.values()) {
        if (other.platformId !== platformId) other.muted = true;
      }
      s.muted = false;
      this.activeUnmutedAudioId = platformId;
    } else {
      s.muted = true;
      if (this.activeUnmutedAudioId === platformId) this.activeUnmutedAudioId = null;
    }
    this.onChange('MUTE');
    return s.muted;
  }

  setVolume(platformId, vol) {
    const s = this.screens.get(platformId);
    if (!s) return null;
    s.volume = clamp(Number(vol), 0, 100);
    this.onChange('VOLUME');
    return s.volume;
  }

  togglePrivacyMask(platformId = null) {
    if (platformId) {
      const s = this.screens.get(platformId);
      if (s) s.privacyMasked = !s.privacyMasked;
    } else {
      this.globalPrivacyMask = !this.globalPrivacyMask;
    }
    this.onChange('PRIVACY_MASK');
    return this.globalPrivacyMask;
  }

  // === §3 ALL 8 SELECTABLE WORKSPACE LAYOUTS ===
  applyLayout(layoutId) {
    if (layoutId === 'PERSONAL_SAVED') {
      const r = this.loadForActiveResident();
      if (r.restored) return { ok: true, layout: 'PERSONAL_SAVED', restored: true };
    }
    this.activeLayout = layoutId;
    this.fullscreenId = null;
    const open = this.getOpenScreens();
    // Ensure at least YouTube + Bluesky + Reddit + Telegram open if fewer than needed
    const ensureOpen = (ids) => {
      for (const id of ids) {
        const s = this.screens.get(id);
        if (s) { s.open = true; s.minimized = false; s.maximized = false; }
      }
    };

    if (layoutId === 'SINGLE_FOCUS') {
      const focusId = this.selectedId || 'youtube';
      ensureOpen([focusId]);
      this.orbitPaused = true;
      for (const s of this.screens.values()) {
        if (s.platformId === focusId) {
          s.open = true; s.minimized = false; s.inOrbit = false; s.orbitStopped = true;
          s.x = 0; s.y = -8; s.z = 160; s.width = 680; s.height = 460; s.rotateY = 0; s.tiltX = 0;
        } else if (s.open) {
          s.minimized = true;
        }
      }
    } else if (layoutId === 'TWO_COMPARISON') {
      const pair = [this.selectedId || 'youtube', this.selectedId === 'bluesky' ? 'mastodon' : 'bluesky'];
      ensureOpen(pair);
      this.orbitPaused = true;
      for (const s of this.screens.values()) {
        const idx = pair.indexOf(s.platformId);
        if (idx >= 0) {
          s.open = true; s.minimized = false; s.inOrbit = false; s.orbitStopped = true;
          s.x = idx === 0 ? -310 : 310; s.y = -12; s.z = 20; s.width = 540; s.height = 425; s.rotateY = idx === 0 ? 5 : -5; s.tiltX = 0;
        } else if (s.open) {
          s.minimized = true;
        }
      }
    } else if (layoutId === 'FOUR_GRID') {
      const quad = ['youtube', 'bluesky', 'mastodon', 'telegram'];
      ensureOpen(quad);
      this.orbitPaused = true;
      const coords = [[-265, -148], [265, -148], [-265, 148], [265, 148]];
      for (const s of this.screens.values()) {
        const idx = quad.indexOf(s.platformId);
        if (idx >= 0) {
          s.open = true; s.minimized = false; s.inOrbit = false; s.orbitStopped = true;
          s.x = coords[idx][0]; s.y = coords[idx][1]; s.z = 15; s.width = 480; s.height = 272; s.rotateY = 0; s.tiltX = 0;
        } else if (s.open) {
          s.minimized = true;
        }
      }
    } else if (layoutId === 'SIX_GRID') {
      const six = ['youtube', 'bluesky', 'mastodon', 'telegram', 'x', 'reddit'];
      ensureOpen(six);
      this.orbitPaused = true;
      const coords = [[-380, -148], [0, -148], [380, -148], [-380, 148], [0, 148], [380, 148]];
      for (const s of this.screens.values()) {
        const idx = six.indexOf(s.platformId);
        if (idx >= 0) {
          s.open = true; s.minimized = false; s.inOrbit = false; s.orbitStopped = true;
          s.x = coords[idx][0]; s.y = coords[idx][1]; s.z = 10; s.width = 350; s.height = 270; s.rotateY = 0; s.tiltX = 0;
        } else if (s.open) {
          s.minimized = true;
        }
      }
    } else if (layoutId === 'CURVED_PANORAMIC') {
      const five = ['bluesky', 'youtube', 'mastodon', 'telegram', 'x'];
      ensureOpen(five);
      this.orbitPaused = true;
      const arc = [
        { x: -640, y: 8,   z: 20, rotY: 16 },
        { x: -320, y: -12, z: 0,  rotY: 8  },
        { x: 0,    y: -18, z: -15, rotY: 0 },
        { x: 320,  y: -12, z: 0,  rotY: -8 },
        { x: 640,  y: 8,   z: 20, rotY: -16 },
      ];
      for (const s of this.screens.values()) {
        const idx = five.indexOf(s.platformId);
        if (idx >= 0) {
          s.open = true; s.minimized = false; s.inOrbit = false; s.orbitStopped = true;
          s.x = arc[idx].x; s.y = arc[idx].y; s.z = arc[idx].z; s.rotateY = arc[idx].rotY; s.tiltX = 0;
          s.width = 296; s.height = 330;
        } else if (s.open) {
          s.minimized = true;
        }
      }
    } else if (layoutId === 'SEVEN_ORIGINAL') {
      this.orbitPaused = this.reducedMotion;
      DEFAULT_OPEN_7.forEach((id, i) => {
        const s = this.screens.get(id);
        s.open = true; s.minimized = false; s.maximized = false; s.pinned = false; s.locked = false;
        s.inOrbit = true; s.orbitStopped = false; s.orbitAngleOffset = (i / 7) * Math.PI * 2;
        s.width = 286; s.height = 248; s.rotateY = 0; s.tiltX = 0; s.contentZoom = 1.0;
      });
      for (const s of this.screens.values()) {
        if (!DEFAULT_OPEN_7.includes(s.platformId)) s.open = false;
      }
    } else if (layoutId === 'FREE_ARRANGEMENT') {
      this.orbitPaused = true;
      for (const s of open) { s.inOrbit = false; s.orbitStopped = true; }
    }

    this.onChange('LAYOUT_CHANGED');
    return { ok: true, layout: this.activeLayout, visibleCount: this.getVisibleScreens().length };
  }

  resetLayout() {
    this._initDefaultScreens();
    this.applyLayout('SEVEN_ORIGINAL');
    this.onChange('RESET_LAYOUT');
    return true;
  }

  getOpenScreens() { return [...this.screens.values()].filter((s) => s.open); }
  getVisibleScreens() { return [...this.screens.values()].filter((s) => s.open && !s.minimized); }

  tickOrbit(dt) {
    if (this.orbitPaused || this.reducedMotion) return;
    this.orbitPhase += dt * 0.24 * this.orbitSpeed * this.orbitDirection;
    for (const s of this.screens.values()) {
      if (!s.open || s.minimized || !s.inOrbit || s.orbitStopped || s.pinned || s.locked) continue;
      const a = this.orbitPhase + s.orbitAngleOffset;
      // Wide grand orbital halo framing the Product #501 Golden Infinity Eye proudly in the center!
      s.x = Math.round(Math.cos(a) * 610);
      s.y = Math.round(Math.sin(a) * 195 - 12);
      s.z = Math.round(Math.sin(a) * 110);
      s.rotateY = Math.round(-Math.cos(a) * 16);
      s.tiltX = 0;
    }
  }

  getStateSummary() {
    return {
      activeLayout: this.activeLayout,
      orbitPaused: this.orbitPaused,
      orbitSpeed: this.orbitSpeed,
      orbitDirection: this.orbitDirection,
      reducedMotion: this.reducedMotion,
      selectedId: this.selectedId,
      fullscreenId: this.fullscreenId,
      globalPrivacyMask: this.globalPrivacyMask,
      persistenceScope: this.persistenceScope,
      hasUnsavedChanges: this.hasUnsavedChanges,
      lastSaveStatus: this.lastSaveStatus,
      lastSavedAtUtc: this.lastSavedAtUtc,
      lastSaveError: this.lastSaveError,
      openCount: this.getOpenScreens().length,
      visibleCount: this.getVisibleScreens().length,
      minimizedSuspendedCount: [...this.screens.values()].filter((s) => s.open && s.minimized).length,
      screens: [...this.screens.values()].map((s) => ({
        platformId: s.platformId, open: s.open, inOrbit: s.inOrbit, orbitStopped: s.orbitStopped,
        x: s.x, y: s.y, z: s.z, rotateY: s.rotateY, tiltX: s.tiltX,
        width: s.width, height: s.height, contentZoom: s.contentZoom,
        pinned: s.pinned, locked: s.locked, minimized: s.minimized, maximized: s.maximized,
        muted: s.muted, volume: s.volume, playing: s.playing, privacyMasked: s.privacyMasked,
      })),
    };
  }
}
