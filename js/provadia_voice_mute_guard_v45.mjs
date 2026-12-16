/**
 * PROVADIA v45.0.0 — SE10 GLOBAL VOICE & AUDIO MUTE GUARD (<50ms SLA)
 *
 * Guarantees that clicking ANY Mute / Silence / Stop Voice control on Solnik, Ivo,
 * or any PROVADIA world synchronously:
 *   1. Cancels Web Speech synthesis (`window.speechSynthesis.cancel()`)
 *   2. Zeroes all registered/auto-tracked WebAudio GainNodes (`cancelScheduledValues` + `setValueAtTime(0)` + `.value = 0`)
 *   3. Pauses & mutes all DOM <audio>/<video> elements and tracked detached Audio instances
 *   4. Invokes any registered TTS/stream abort callbacks
 *   5. Records high-resolution timing telemetry in `window.__PROVADIA_LAST_MUTE_MS` (<50ms)
 *
 * Zero external dependencies · Zero UTF-8 BOM · SSR/Node-safe for automated unit testing.
 */

export const SE10_MAX_MUTE_MS = 50;

const MUTE_SELECTOR = [
  '[data-voice-mute]',
  '[data-mute-voice]',
  '[data-mute]',
  '[data-solnik-mute]',
  '[data-ivo-mute]',
  '[aria-label*="mute" i]',
  '[aria-label*="silence" i]',
  '[title*="mute" i]',
  '[title*="silence" i]',
].join(',');

const MUTE_TEXT_RE = /^\s*(?:🔇\s*)?(?:mute|silence|stop\s*(?:voice|speech|audio|talking))\b/i;
const UNMUTE_TEXT_RE = /^\s*(?:🔊\s*)?(?:unmute|enable\s*(?:voice|speech|audio)|resume\s*(?:voice|audio))\b/i;

function nowMs(win) {
  if (win && win.performance && typeof win.performance.now === 'function') {
    return win.performance.now();
  }
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

export function createVoiceMuteGuardV45(win = (typeof window !== 'undefined' ? window : null)) {
  const trackedGains = new Set(); // { node, ctx, prevGain }
  const trackedAudio = new Set(); // HTMLMediaElement / Audio
  const cancelCallbacks = new Set(); // () => void

  const state = {
    version: '45.0.0',
    spec: 'SE10_VOICE_MUTE_GUARD_UNDER_50MS',
    installed: false,
    muted: false,
    muteCount: 0,
    unmuteCount: 0,
    lastMuteMs: null,
    maxObservedMuteMs: 0,
    lastReason: null,
    lastSpeechCancelCalled: false,
    lastGainsMutedCount: 0,
    lastMediaElementsMutedCount: 0,
    lastCallbacksInvokedCount: 0,
    slaUnder50Ms: true,
  };

  function registerGainNode(node, ctx = null) {
    if (!node || !node.gain) return node;
    const entry = {
      node,
      ctx: ctx || node.context || null,
      prevGain: typeof node.gain.value === 'number' ? node.gain.value : 1,
    };
    trackedGains.add(entry);
    if (state.muted) {
      silenceSingleGain(entry);
    }
    return node;
  }

  function registerAudioElement(el) {
    if (!el) return el;
    trackedAudio.add(el);
    if (state.muted) {
      silenceSingleMedia(el);
    }
    return el;
  }

  function registerCancelCallback(fn) {
    if (typeof fn === 'function') {
      cancelCallbacks.add(fn);
    }
    return () => cancelCallbacks.delete(fn);
  }

  function silenceSingleGain(entry) {
    try {
      const g = entry.node && entry.node.gain;
      if (!g) return false;
      if (typeof g.value === 'number' && g.value > 0) {
        entry.prevGain = g.value;
      }
      const t = entry.ctx && typeof entry.ctx.currentTime === 'number' ? entry.ctx.currentTime : 0;
      if (typeof g.cancelScheduledValues === 'function') {
        g.cancelScheduledValues(t);
      }
      if (typeof g.setValueAtTime === 'function') {
        g.setValueAtTime(0, t);
      }
      g.value = 0;
      return true;
    } catch (_) {
      return false;
    }
  }

  function silenceSingleMedia(el) {
    try {
      el.muted = true;
      if (typeof el.volume === 'number') el.volume = 0;
      if (typeof el.pause === 'function') el.pause();
      return true;
    } catch (_) {
      return false;
    }
  }

  function muteAll(reason = 'manual_mute') {
    const t0 = nowMs(win);
    state.muted = true;
    state.lastReason = String(reason || 'manual_mute');

    // 1. Synchronous Web Speech API cancellation
    let speechCancelled = false;
    try {
      const synth = win && win.speechSynthesis;
      if (synth && typeof synth.cancel === 'function') {
        if (typeof synth.pause === 'function') {
          try { synth.pause(); } catch (_) {}
        }
        synth.cancel();
        speechCancelled = true;
      }
    } catch (_) {}

    // 2. Zero all registered / hooked WebAudio GainNodes synchronously
    let gainsMuted = 0;
    for (const entry of trackedGains) {
      if (silenceSingleGain(entry)) gainsMuted += 1;
    }

    // 3. Pause & mute all DOM <audio>/<video> elements + detached Audio instances
    const mediaSet = new Set(trackedAudio);
    try {
      if (win && win.document && typeof win.document.querySelectorAll === 'function') {
        const domMedia = win.document.querySelectorAll('audio, video');
        for (const el of domMedia) mediaSet.add(el);
      }
    } catch (_) {}

    let mediaMuted = 0;
    for (const el of mediaSet) {
      if (silenceSingleMedia(el)) mediaMuted += 1;
    }

    // 4. Invoke any custom TTS/stream abort hooks
    let cbInvoked = 0;
    for (const fn of cancelCallbacks) {
      try {
        fn({ reason: state.lastReason, muted: true });
        cbInvoked += 1;
      } catch (_) {}
    }

    const elapsedMs = Number(Math.max(0, nowMs(win) - t0).toFixed(3));
    state.muteCount += 1;
    state.lastMuteMs = elapsedMs;
    if (elapsedMs > state.maxObservedMuteMs) state.maxObservedMuteMs = elapsedMs;
    state.lastSpeechCancelCalled = speechCancelled;
    state.lastGainsMutedCount = gainsMuted;
    state.lastMediaElementsMutedCount = mediaMuted;
    state.lastCallbacksInvokedCount = cbInvoked;
    state.slaUnder50Ms = elapsedMs < SE10_MAX_MUTE_MS;

    if (win) {
      win.__PROVADIA_LAST_MUTE_MS = elapsedMs;
      try {
        if (typeof win.CustomEvent === 'function' && typeof win.dispatchEvent === 'function') {
          win.dispatchEvent(new win.CustomEvent('provadia:voice-muted', {
            detail: {
              muted: true,
              elapsedMs,
              slaUnder50Ms: state.slaUnder50Ms,
              reason: state.lastReason,
              speechCancelled,
              gainsMuted,
              mediaMuted,
              callbacksInvoked: cbInvoked,
            },
          }));
        }
      } catch (_) {}
    }

    return {
      ok: true,
      muted: true,
      elapsedMs,
      slaUnder50Ms: state.slaUnder50Ms,
      speechCancelled,
      gainsMuted,
      mediaMuted,
      callbacksInvoked: cbInvoked,
      reason: state.lastReason,
    };
  }

  function unmuteAll(reason = 'manual_unmute') {
    state.muted = false;
    state.unmuteCount += 1;
    state.lastReason = String(reason || 'manual_unmute');

    for (const entry of trackedGains) {
      try {
        const g = entry.node && entry.node.gain;
        if (!g) continue;
        const restore = typeof entry.prevGain === 'number' && entry.prevGain > 0 ? entry.prevGain : 1;
        const t = entry.ctx && typeof entry.ctx.currentTime === 'number' ? entry.ctx.currentTime : 0;
        if (typeof g.setValueAtTime === 'function') g.setValueAtTime(restore, t);
        g.value = restore;
      } catch (_) {}
    }

    const mediaSet = new Set(trackedAudio);
    try {
      if (win && win.document && typeof win.document.querySelectorAll === 'function') {
        for (const el of win.document.querySelectorAll('audio, video')) mediaSet.add(el);
      }
    } catch (_) {}
    for (const el of mediaSet) {
      try {
        el.muted = false;
        if (typeof el.volume === 'number' && el.volume === 0) el.volume = 1;
      } catch (_) {}
    }

    if (win) {
      try {
        if (typeof win.CustomEvent === 'function' && typeof win.dispatchEvent === 'function') {
          win.dispatchEvent(new win.CustomEvent('provadia:voice-unmuted', {
            detail: { muted: false, reason: state.lastReason },
          }));
        }
      } catch (_) {}
    }
    return { ok: true, muted: false, reason: state.lastReason };
  }

  function classifyControlElement(target) {
    if (!target || typeof target.closest !== 'function') return null;
    const btn = target.closest('button, [role="button"], input[type="button"], a') || target;
    if (!btn) return null;

    const aria = String(btn.getAttribute ? (btn.getAttribute('aria-label') || '') : '');
    const title = String(btn.getAttribute ? (btn.getAttribute('title') || '') : '');
    const id = String(btn.id || '');
    const text = String(btn.textContent || '').trim();
    const combined = `${text} ${aria} ${title} ${id}`.trim();

    if (UNMUTE_TEXT_RE.test(text) || /\bunmute\b/i.test(aria)) {
      return { action: 'unmute', label: combined.slice(0, 80) };
    }

    const hasMuteAttr =
      (typeof btn.matches === 'function' && btn.matches(MUTE_SELECTOR)) ||
      /\b(mute|silence)\b/i.test(id) ||
      MUTE_TEXT_RE.test(text);

    if (hasMuteAttr) {
      const pressed = btn.getAttribute ? btn.getAttribute('aria-pressed') : null;
      const dataMuted = btn.getAttribute ? btn.getAttribute('data-muted') : null;
      // If toggle button is currently muted, clicking it unmutes; otherwise hard-mutes in <50ms
      if (pressed === 'true' || dataMuted === 'true') {
        return { action: 'unmute', label: combined.slice(0, 80) };
      }
      return { action: 'mute', label: combined.slice(0, 80) };
    }
    return null;
  }

  function install() {
    if (state.installed || !win) return api;
    state.installed = true;

    // Hook WebAudio createGain so any Solnik/Ivo/World audio graph is automatically tracked
    for (const ctorName of ['AudioContext', 'webkitAudioContext']) {
      try {
        const Ctor = win[ctorName];
        if (Ctor && Ctor.prototype && typeof Ctor.prototype.createGain === 'function' && !Ctor.prototype.createGain.__provadiaWrapped) {
          const origCreateGain = Ctor.prototype.createGain;
          const wrapped = function (...args) {
            const gainNode = origCreateGain.apply(this, args);
            registerGainNode(gainNode, this);
            return gainNode;
          };
          wrapped.__provadiaWrapped = true;
          Ctor.prototype.createGain = wrapped;
        }
      } catch (_) {}
    }

    // Hook detached new Audio() instances
    try {
      if (typeof win.Audio === 'function' && !win.Audio.__provadiaWrapped) {
        const OrigAudio = win.Audio;
        const WrappedAudio = function (...args) {
          const inst = new OrigAudio(...args);
          registerAudioElement(inst);
          return inst;
        };
        WrappedAudio.prototype = OrigAudio.prototype;
        WrappedAudio.__provadiaWrapped = true;
        win.Audio = WrappedAudio;
      }
    } catch (_) {}

    // Guard speechSynthesis.speak so muted state blocks queued utterances immediately
    try {
      const synth = win.speechSynthesis;
      if (synth && typeof synth.speak === 'function' && !synth.speak.__provadiaWrapped) {
        const origSpeak = synth.speak.bind(synth);
        const wrappedSpeak = function (utterance) {
          if (state.muted) {
            if (typeof synth.cancel === 'function') synth.cancel();
            return;
          }
          return origSpeak(utterance);
        };
        wrappedSpeak.__provadiaWrapped = true;
        synth.speak = wrappedSpeak;
      }
    } catch (_) {}

    // Delegated capture-phase click listener guarantees <50ms silence BEFORE any slow handler runs
    try {
      if (win.document && typeof win.document.addEventListener === 'function') {
        win.document.addEventListener('click', (ev) => {
          const hit = classifyControlElement(ev.target);
          if (!hit) return;
          if (hit.action === 'mute') {
            muteAll(`dom_click:${hit.label}`);
          } else if (hit.action === 'unmute') {
            unmuteAll(`dom_click:${hit.label}`);
          }
        }, true);
      }
    } catch (_) {}

    win.__PROVADIA_VOICE_MUTE_GUARD_V45 = api;
    win.PROVADIA_VOICE_MUTE_GUARD_V45 = api;
    if (typeof win.__PROVADIA_LAST_MUTE_MS === 'undefined') {
      win.__PROVADIA_LAST_MUTE_MS = null;
    }
    return api;
  }

  const api = {
    SE10_MAX_MUTE_MS,
    install,
    muteAll,
    unmuteAll,
    isMuted: () => state.muted,
    registerGainNode,
    registerAudioElement,
    registerCancelCallback,
    classifyControlElement,
    getTelemetry: () => ({
      ...state,
      trackedGainNodesCount: trackedGains.size,
      trackedAudioElementsCount: trackedAudio.size,
      registeredCallbacksCount: cancelCallbacks.size,
      lastMuteMsWindowGlobal: win ? win.__PROVADIA_LAST_MUTE_MS : state.lastMuteMs,
    }),
  };

  return api;
}

const defaultGuard = createVoiceMuteGuardV45();
if (typeof window !== 'undefined') {
  defaultGuard.install();
}

export const installVoiceMuteGuardV45 = () => defaultGuard.install();
export const muteAllVoices = (reason) => defaultGuard.muteAll(reason);
export const unmuteAllVoices = (reason) => defaultGuard.unmuteAll(reason);
export const isVoiceMuted = () => defaultGuard.isMuted();
export const registerGainNode = (node, ctx) => defaultGuard.registerGainNode(node, ctx);
export const registerAudioElement = (el) => defaultGuard.registerAudioElement(el);
export const registerCancelCallback = (fn) => defaultGuard.registerCancelCallback(fn);
export const getVoiceMuteTelemetry = () => defaultGuard.getTelemetry();

export default defaultGuard;
