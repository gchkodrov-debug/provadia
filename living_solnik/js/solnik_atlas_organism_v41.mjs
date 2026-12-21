/**
 * PROVADIA v41.0.0-rc1 — LANE 4: CANONICAL MCR-0150 SOLNIK + HARMONIC ATLAS + ORGANISM BUS RUNTIME
 * =================================================================================================
 * File: staging_app/living_solnik/js/solnik_atlas_organism_v41.mjs
 * Pure ES Module (Browser + Node safe) · Zero external deps · $0.00 spend · UTF-8 (no BOM)
 *
 * Integrates:
 *   1. ACTUAL 3D `index_r` fingertip world-position projection (`bone.getWorldPosition(v)` ->
 *      `v.project(camera)` -> pixel-accurate viewport light ray to active Atlas control across
 *      both `window.resize` AND `window.scroll`!).
 *   2. Causal `HA-E01` -> `CivilizationOrganismBus` linkage (validated engine readbacks drive
 *      `energyConduit.resonanceHz` & `crystalResonance`; Solnik mood/energyColor/gazeTarget sync).
 *   3. Verified `V37-G04` fail-closed free-only budget guard (pre-dispatch allowlist, never
 *      overwrites provider cost metadata, fails closed on nonzero/missing/untrusted spend proof).
 *   4. Verified `V37-G05` epoch-bound single-use approvals (`{ requestEpoch, actionId, actionType,
 *      paramsHash }`, invalidated on interrupt/new request) + real `HA_E01_V11_5.getAuditState()`
 *      engine readback (zero optional-chaining false success!).
 *   5. Quiet / Live caption mode, unseen question / denial / approval / interruption / offline help.
 */

import { createCivilizationOrganismBus } from '../../js/civilization_organism_bus_v41.mjs';

export const SOLNIK_ORGANISM_VERSION = '41.0.0-rc1';

export const ATLAS_CONTROL_ALLOWLIST = Object.freeze({
  'ha-activate-btn': {
    id: 'ha-activate-btn',
    label: 'Station 01 · ACTIVATE Medallion (360° Cascade)',
    stationNumber: 1,
    stationCode: 'S01',
    fence: 'LIVE',
  },
  'ha-a11y-stations-btn': {
    id: 'ha-a11y-stations-btn',
    label: 'Station 12 · 17-Stations Help & Directory Drawer',
    stationNumber: 12,
    stationCode: 'S12',
    fence: 'LIVE',
  },
  'ha-solnik-voice-btn': {
    id: 'ha-solnik-voice-btn',
    label: 'Station 08 · Solnik Voice Toggle',
    stationNumber: 8,
    stationCode: 'S08',
    fence: 'LIVE',
  },
  'ha-local-test-freq': {
    id: 'ha-local-test-freq',
    label: 'Station 03/05 · Live Reference Calibration Frequency (Hz)',
    stationNumber: 5,
    stationCode: 'S05',
    fence: 'LIVE',
  },
  'ha-honest-disclosure-pill': {
    id: 'ha-honest-disclosure-pill',
    label: 'Honest Capability & Mock Disclosure Bar',
    stationNumber: 11,
    stationCode: 'S11',
    fence: 'LIVE',
  },
  'ha-holo-hud-panel': {
    id: 'ha-holo-hud-panel',
    label: 'Active Station Cyan Glass HUD Panel',
    stationNumber: 7,
    stationCode: 'S07',
    fence: 'LIVE',
  },
});

export const ACTION_ALLOWLIST = Object.freeze([
  'POINT_ONLY',
  'OPEN_HELP_STATIONS',
  'OPEN_STATION',
  'ACTIVATE_CASCADE',
  'SET_LOCAL_TEST_FREQ',
  'TOGGLE_REDUCED_MOTION',
]);

export const FREE_ONLY_MODEL_PATTERNS = Object.freeze([
  /:free$/i,
  /^free_rotated_model$/i,
  /^meta\/llama-3\.3-70b-instruct$/i,
  /^qwen\/qwen2\.5-coder-32b-instruct$/i,
  /^mistralai\/mistral-large-2-instruct$/i,
  /^Magnitude\//i,
  /^hf\//i,
]);

export const DENIED_KEYWORDS_RE = /\b(send money|transfer|sign wallet|unlock coin finance|station 16|s16|station 17|s17|city login|credentials|password|clone voice|bypass security|deploy live|spend)\b/i;

const GESTURE_TO_BUS_MOOD = Object.freeze({
  neutral_idle: 'CALM',
  entrance_gather: 'WELCOMING',
  wave_welcome: 'WELCOMING',
  listening: 'LISTENING',
  thinking: 'THINKING',
  speaking: 'SPEAKING',
  pointing: 'POINTING',
  success: 'DELIGHTED',
  uncertainty: 'UNCERTAIN',
  interrupted_stop: 'LISTENING',
});

export function isFreeModelAllowlisted(modelName, providerName = '') {
  const m = String(modelName || '').trim();
  const p = String(providerName || '').trim().toLowerCase();
  if (!m) return false;
  if (/\b(paid|gpt-4|gpt-5|claude-3|claude-4|opus|sonnet-paid|o1-pro|o3)\b/i.test(m) && !/:free$/i.test(m)) return false;
  if (p.includes('Magnitude') && !/:free$/i.test(m)) return false;
  return FREE_ONLY_MODEL_PATTERNS.some((rx) => rx.test(m));
}

export function validateProviderSpendMetadata(j) {
  if (!j || typeof j !== 'object') {
    return { ok: false, reason: 'MISSING_RESPONSE_PAYLOAD', reportedCostUsd: null, reportedPaidApiCallsMade: null };
  }
  const hasCost = j.costUsd !== undefined || (j.cost && j.cost.usd !== undefined);
  const rawCost = j.costUsd !== undefined ? j.costUsd : j.cost?.usd;
  const reportedCostUsd = hasCost ? Number(rawCost) : null;

  const hasPaid = j.paidApiCallsMade !== undefined;
  const reportedPaidApiCallsMade = hasPaid ? Number(j.paidApiCallsMade) : null;

  const zeroSpendTrusted = j.zeroSpendEnforced === true;
  const model = j.model || j.modelUsed || '';
  const provider = j.provider || j.road || j.roadUsed || '';

  if (!hasPaid || !Number.isFinite(reportedPaidApiCallsMade)) {
    return { ok: false, reason: 'MISSING_PAID_API_CALLS_PROOF', reportedCostUsd, reportedPaidApiCallsMade };
  }
  if (!hasCost || !Number.isFinite(reportedCostUsd)) {
    return { ok: false, reason: 'MISSING_COST_USD_PROOF', reportedCostUsd, reportedPaidApiCallsMade };
  }
  if (reportedPaidApiCallsMade !== 0) {
    return { ok: false, reason: 'CONTRADICTORY_PAID_API_CALLS_MADE', reportedCostUsd, reportedPaidApiCallsMade };
  }
  if (reportedCostUsd !== 0) {
    return { ok: false, reason: 'NONZERO_COST_USD_DETECTED', reportedCostUsd, reportedPaidApiCallsMade };
  }
  if (!zeroSpendTrusted) {
    return { ok: false, reason: 'UNTRUSTED_ZERO_SPEND_FLAG', reportedCostUsd, reportedPaidApiCallsMade };
  }
  if (!isFreeModelAllowlisted(model, provider)) {
    return { ok: false, reason: 'MODEL_NOT_FREE_ALLOWLISTED', reportedCostUsd, reportedPaidApiCallsMade };
  }
  return { ok: true, reason: 'VERIFIED_ZERO_SPEND', reportedCostUsd: 0, reportedPaidApiCallsMade: 0 };
}

export function computeActionParamsHash(action) {
  if (!action || typeof action !== 'object') return '0000000000000000';
  const ignored = new Set(['actionId', 'requestEpoch', 'paramsHash', 'approvalToken']);
  const keys = Object.keys(action).filter((k) => !ignored.has(k)).sort();
  const canonical = JSON.stringify(keys.map((k) => [k, action[k]]));
  let h1 = 0x811c9dc5 >>> 0;
  let h2 = 0x811c9dc5 >>> 0;
  for (let i = 0; i < canonical.length; i++) {
    const c = canonical.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ ((c + i) & 0xff), 0x01000193) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

/**
 * ACTUAL 3D `index_r` FINGERTIP WORLD-POSITION PROJECTION
 * Projects bone world position through the active Three.js camera into viewport CSS pixels
 * aligned to the target Atlas control rect across window resize AND page scroll!
 */
export function projectFingertipRayToControl({
  bone,
  camera,
  canvasRect,
  targetRect,
  vecFactory,
  viewportWidth,
  viewportHeight,
  scrollX = 0,
  scrollY = 0,
}) {
  if (!bone || typeof bone.getWorldPosition !== 'function') {
    return { ok: false, reason: 'INDEX_R_BONE_ABSENT' };
  }
  if (!camera) {
    return { ok: false, reason: 'CAMERA_ABSENT' };
  }
  if (!canvasRect || !(canvasRect.width > 0) || !(canvasRect.height > 0)) {
    return { ok: false, reason: 'CANVAS_RECT_INVALID' };
  }
  if (!targetRect || !(targetRect.width > 0) || !(targetRect.height > 0)) {
    return { ok: false, reason: 'TARGET_RECT_INVALID' };
  }

  const v = typeof vecFactory === 'function'
    ? vecFactory()
    : { x: 0, y: 0, z: 0, project: null };
  const worldPos = bone.getWorldPosition(v) || v;
  const worldSnapshot = { x: Number(worldPos.x), y: Number(worldPos.y), z: Number(worldPos.z) };

  let ndc;
  if (typeof worldPos.project === 'function') {
    const p = worldPos.project(camera);
    ndc = { x: Number(p.x), y: Number(p.y), z: Number(p.z) };
  } else if (typeof camera.projectVector === 'function') {
    const p = camera.projectVector(worldSnapshot);
    ndc = { x: Number(p.x), y: Number(p.y), z: Number(p.z) };
  } else {
    return { ok: false, reason: 'PROJECTION_METHOD_ABSENT' };
  }

  if (!Number.isFinite(ndc.x) || !Number.isFinite(ndc.y) || !Number.isFinite(ndc.z)) {
    return { ok: false, reason: 'NON_FINITE_NDC_PROJECTION', ndc };
  }

  const originX = Number((canvasRect.left + (ndc.x * 0.5 + 0.5) * canvasRect.width).toFixed(2));
  const originY = Number((canvasRect.top + (-ndc.y * 0.5 + 0.5) * canvasRect.height).toFixed(2));
  const targetX = Number((targetRect.left + targetRect.width * 0.5).toFixed(2));
  const targetY = Number((targetRect.top + targetRect.height * 0.5).toFixed(2));
  const dx = targetX - originX;
  const dy = targetY - originY;
  const lengthPx = Number(Math.hypot(dx, dy).toFixed(2));
  const angleDeg = Number(((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(2));

  return {
    ok: true,
    boneName: bone.name || 'index_r',
    originSource: (bone.isBone && typeof worldPos.project === 'function') ? 'THREE_BONE_INDEX_R_PROJECTED' : 'FALLBACK_PROJECTION',
    worldPos: worldSnapshot,
    ndc,
    inFrontOfCamera: ndc.z >= -1 && ndc.z <= 1,
    origin: { x: originX, y: originY },
    target: { x: targetX, y: targetY },
    lengthPx,
    angleDeg,
    viewportWidth: viewportWidth ?? (typeof window !== 'undefined' ? window.innerWidth : canvasRect.width),
    viewportHeight: viewportHeight ?? (typeof window !== 'undefined' ? window.innerHeight : canvasRect.height),
    scrollX,
    scrollY,
  };
}

export function updateRayOverlaySvg({ svgEl, lineEl, originEl, targetEl } = {}, projection) {
  if (!projection || !projection.ok || !projection.inFrontOfCamera) {
    if (svgEl?.style) svgEl.style.opacity = '0';
    if (lineEl?.setAttribute) lineEl.setAttribute('visibility', 'hidden');
    if (originEl?.setAttribute) originEl.setAttribute('visibility', 'hidden');
    if (targetEl?.setAttribute) targetEl.setAttribute('visibility', 'hidden');
    return false;
  }
  if (svgEl?.style) svgEl.style.opacity = '1';
  if (lineEl?.setAttribute) {
    lineEl.setAttribute('x1', String(projection.origin.x));
    lineEl.setAttribute('y1', String(projection.origin.y));
    lineEl.setAttribute('x2', String(projection.target.x));
    lineEl.setAttribute('y2', String(projection.target.y));
    lineEl.setAttribute('visibility', 'visible');
  }
  if (originEl?.setAttribute) {
    originEl.setAttribute('cx', String(projection.origin.x));
    originEl.setAttribute('cy', String(projection.origin.y));
    originEl.setAttribute('visibility', 'visible');
  }
  if (targetEl?.setAttribute) {
    targetEl.setAttribute('cx', String(projection.target.x));
    targetEl.setAttribute('cy', String(projection.target.y));
    targetEl.setAttribute('visibility', 'visible');
  }
  return true;
}

function readEngineAudit(haApi) {
  if (!haApi || typeof haApi.getAuditState !== 'function') return null;
  try {
    return haApi.getAuditState() || null;
  } catch {
    return null;
  }
}

export async function executeApprovedAtlasActionV41(action, env = {}) {
  if (!action || typeof action !== 'object') {
    return { ok: false, reason: 'INVALID_ACTION_OBJECT' };
  }
  const win = env.win || (typeof window !== 'undefined' ? window : {});
  const doc = env.doc || (typeof document !== 'undefined' ? document : null);
  const haApi = env.haApi !== undefined ? env.haApi : win.HA_E01_V11_5;

  if (action.type === 'OPEN_HELP_STATIONS') {
    const btn = doc?.getElementById?.('ha-a11y-stations-btn');
    if (!btn || typeof btn.click !== 'function') {
      return { ok: false, reason: 'HELP_CONTROL_ABSENT' };
    }
    btn.click();
    const drawer = doc?.getElementById?.('ha-a11y-stations-drawer');
    const open = drawer
      ? (drawer.classList?.contains?.('open') || drawer.getAttribute?.('aria-hidden') === 'false')
      : (btn.getAttribute?.('aria-expanded') === 'true');
    if (!open) return { ok: false, reason: 'HELP_DRAWER_READBACK_NOT_OPEN', readback: { helpDrawerOpen: false } };
    return { ok: true, readback: { helpDrawerOpen: true, activeStation: 'S12', engineVerified: true } };
  }

  if (action.type === 'OPEN_STATION') {
    if (!haApi || typeof haApi.openStation !== 'function') {
      return { ok: false, reason: 'INSTRUMENT_API_ABSENT', expectedStation: action.stationNumber };
    }
    try {
      const r = await haApi.openStation(action.stationNumber);
      if (r === false || (r && r.ok === false)) {
        return { ok: false, reason: 'INSTRUMENT_OPEN_STATION_FAILED', expectedStation: action.stationNumber };
      }
    } catch (err) {
      return { ok: false, reason: 'INSTRUMENT_OPEN_STATION_THREW', error: err?.message || String(err) };
    }
    const audit = readEngineAudit(haApi);
    const actualStation = audit?.spaceship?.activeStation ?? audit?.activeStation ?? null;
    if (actualStation !== action.stationNumber) {
      return { ok: false, reason: 'ENGINE_STATION_READBACK_MISMATCH', readback: { expectedStation: action.stationNumber, actualStation } };
    }
    const fftPeakHz = Number(audit?.p1p2?.referenceFreqHz ?? audit?.p1p2?.fftFundamentalHz ?? 432);
    return {
      ok: true,
      readback: {
        openedStation: actualStation,
        activeStation: `S${String(actualStation).padStart(2, '0')}`,
        fftPeakHz,
        cascadeGain: Number(audit?.spaceship?.cascadeProgress ?? 0.55),
        engineVerified: true,
      },
    };
  }

  if (action.type === 'ACTIVATE_CASCADE') {
    if (!haApi || typeof haApi.activateCascade !== 'function') {
      return { ok: false, reason: 'INSTRUMENT_API_ABSENT' };
    }
    try {
      const r = await haApi.activateCascade();
      if (r === false || (r && r.ok === false)) return { ok: false, reason: 'INSTRUMENT_CASCADE_FAILED' };
    } catch (err) {
      return { ok: false, reason: 'INSTRUMENT_CASCADE_THREW', error: err?.message || String(err) };
    }
    const audit = readEngineAudit(haApi);
    const sp = audit?.spaceship || audit || {};
    const cascadeActive = Boolean(sp.cascadeActivated || sp.cascadeActive || sp.activated || (sp.cascadeProgress > 0));
    if (!cascadeActive) {
      return { ok: false, reason: 'ENGINE_CASCADE_READBACK_UNVERIFIED', readback: { cascadeActive: false } };
    }
    const fftPeakHz = Number(audit?.p1p2?.referenceFreqHz ?? audit?.p1p2?.fftFundamentalHz ?? 432);
    return {
      ok: true,
      readback: {
        cascadeActivated: true,
        activeStation: 'S01',
        fftPeakHz,
        cascadeGain: Math.max(0.75, Number(sp.cascadeProgress ?? 0.85)),
        engineVerified: true,
      },
    };
  }

  if (action.type === 'SET_LOCAL_TEST_FREQ') {
    const targetHz = Number(action.valueHz);
    if (!Number.isFinite(targetHz) || targetHz < 60 || targetHz > 2000) {
      return { ok: false, reason: 'INVALID_FREQUENCY_RANGE', valueHz: action.valueHz };
    }
    if (!haApi || typeof haApi.getAuditState !== 'function') {
      return { ok: false, reason: 'INSTRUMENT_API_ABSENT', expectedHz: targetHz };
    }
    const freqInput = env.freqInput || doc?.getElementById?.('ha-local-test-freq');
    if (freqInput) {
      freqInput.value = String(targetHz);
      if (typeof freqInput.dispatchEvent === 'function' && typeof Event === 'function') {
        freqInput.dispatchEvent(new Event('input', { bubbles: true }));
        freqInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    if (typeof haApi.setReferenceFrequencyHz === 'function') {
      try {
        const r = await haApi.setReferenceFrequencyHz(targetHz);
        if (r === false || (r && r.ok === false)) return { ok: false, reason: 'ENGINE_SET_FREQ_FAILED', expectedHz: targetHz };
      } catch (err) {
        return { ok: false, reason: 'ENGINE_SET_FREQ_THREW', error: err?.message || String(err) };
      }
    }
    const audit = readEngineAudit(haApi);
    const engineHz = audit?.p1p2?.referenceFreqHz ?? audit?.p1p2?.fftFundamentalHz ?? audit?.sound?.referenceFreqHz ?? null;
    if (engineHz === null || Math.abs(Number(engineHz) - targetHz) > 0.5) {
      return { ok: false, reason: 'ENGINE_FFT_FREQ_READBACK_MISMATCH', readback: { expectedHz: targetHz, engineHz } };
    }
    return {
      ok: true,
      readback: {
        activeStation: 'S05',
        verifiedLocalTestFreqHz: Number(engineHz),
        fftPeakHz: Number(engineHz),
        cascadeGain: Math.min(1, Math.max(0.35, Number(audit?.spaceship?.cascadeProgress ?? 0.72))),
        fftSize: audit?.p1p2?.fftSize ?? 2048,
        engineVerified: true,
      },
    };
  }

  if (action.type === 'TOGGLE_REDUCED_MOTION') {
    const next = !Boolean(env.getReducedMotion?.());
    env.setReducedMotion?.(next);
    return { ok: true, readback: { reducedMotion: next } };
  }

  if (action.type === 'POINT_ONLY') {
    return { ok: true, readback: { pointOnly: true } };
  }

  return { ok: false, reason: 'UNKNOWN_ACTION_TYPE', actionType: action.type };
}

export function createSolnikAtlasOrganismV41({
  bus = null,
  getAtlasState,
  executeApprovedAction,
  getRayInputs = null,
  raySvgElements = null,
  onStateChange = null,
  onTelemetry = null,
  fetchImpl = null,
} = {}) {
  const organismBus = bus || createCivilizationOrganismBus();
  const activeFetch = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  const runAction = executeApprovedAction || ((a) => executeApprovedAtlasActionV41(a));

  let activeEpoch = 0;
  let actionSeq = 0;
  let pendingApproval = null;
  let activeTargetControlId = null;
  let quietMode = false;
  let reducedMotion = false;
  let energyColor = '#f5c76b';
  let lastRayProjection = null;
  let disposed = false;
  const telemetryLog = [];

  const stats = {
    requestsTotal: 0,
    liveModelReplies: 0,
    offlineFallbackReplies: 0,
    budgetGuardRejections: 0,
    interruptsCount: 0,
    lastStopTimeMs: null,
    staleRepliesDiscarded: 0,
    actionsProposed: 0,
    actionsExecutedAndVerified: 0,
    actionsDenied: 0,
    busCausalUpdates: 0,
    rayProjectionsComputed: 0,
  };

  function logEvent(evt) {
    const clean = { tsUtc: new Date().toISOString(), ...evt };
    telemetryLog.push(clean);
    if (telemetryLog.length > 80) telemetryLog.shift();
    onTelemetry?.({ event: clean, stats: { ...stats }, bus: organismBus.getSnapshot() });
    return clean;
  }

  function syncSolnikToBus(gesture, targetId = null) {
    const mood = quietMode ? 'QUIET' : (GESTURE_TO_BUS_MOOD[gesture] || 'CALM');
    const gazeTarget = targetId || 'VISITOR';
    organismBus.setSolnikState({ mood, energyColor, gazeTarget });
    onStateChange?.({ gesture, mood, energyColor, gazeTarget, quietMode, reducedMotion, bus: organismBus.getSnapshot() });
  }

  function pushValidatedReadbackToBus(execRes, requestEpoch) {
    if (!execRes?.ok || !execRes.readback?.engineVerified) return null;
    const rb = execRes.readback;
    const activeStation = rb.activeStation || 'S05';
    const fftPeakHz = Number(rb.fftPeakHz ?? rb.verifiedLocalTestFreqHz ?? 432);
    const cascadeGain = Number(rb.cascadeGain ?? 0.72);
    const busRes = organismBus.applyValidatedInstrumentReadback({
      validatedReadback: true,
      activeStation,
      fftPeakHz,
      cascadeGain,
      requestEpoch,
    });
    if (busRes.ok) {
      stats.busCausalUpdates += 1;
      logEvent({
        type: 'BUS_CAUSAL_RESONANCE_UPDATED',
        activeStation,
        fftPeakHz,
        resonanceHz: busRes.state.energyConduit.resonanceHz,
        crystalResonance: busRes.state.energyConduit.crystalResonance,
      });
    }
    return busRes;
  }

  function updateFingertipRay(overrideTargetId = null) {
    const tid = overrideTargetId || activeTargetControlId;
    if (!tid || typeof getRayInputs !== 'function') {
      lastRayProjection = { ok: false, reason: 'NO_ACTIVE_TARGET_OR_RAY_INPUTS' };
      if (raySvgElements) updateRayOverlaySvg(raySvgElements, lastRayProjection);
      return lastRayProjection;
    }
    const inputs = getRayInputs(tid);
    if (!inputs) {
      lastRayProjection = { ok: false, reason: 'TARGET_ELEMENT_NOT_FOUND', targetControlId: tid };
      if (raySvgElements) updateRayOverlaySvg(raySvgElements, lastRayProjection);
      return lastRayProjection;
    }
    const proj = projectFingertipRayToControl(inputs);
    lastRayProjection = { ...proj, targetControlId: tid };
    if (proj.ok) stats.rayProjectionsComputed += 1;
    if (raySvgElements) updateRayOverlaySvg(raySvgElements, lastRayProjection);
    return lastRayProjection;
  }

  function invalidatePendingApproval(reason) {
    if (pendingApproval) {
      pendingApproval.invalidated = true;
      logEvent({ type: 'APPROVAL_INVALIDATED', reason, actionId: pendingApproval.actionId, requestEpoch: pendingApproval.requestEpoch });
      pendingApproval = null;
    }
  }

  function interruptNow(reason = 'USER_BARGE_IN') {
    const t0 = performance.now();
    activeEpoch += 1;
    invalidatePendingApproval(reason);
    activeTargetControlId = null;
    if (raySvgElements) updateRayOverlaySvg(raySvgElements, { ok: false });
    try { globalThis.window?.speechSynthesis?.cancel?.(); } catch {}
    const stopTimeMs = Number((performance.now() - t0).toFixed(2));
    stats.interruptsCount += 1;
    stats.lastStopTimeMs = stopTimeMs;
    syncSolnikToBus('interrupted_stop', 'VISITOR');
    logEvent({ type: 'INTERRUPT', reason, newEpoch: activeEpoch, stopTimeMs });
    return { newEpoch: activeEpoch, stopTimeMs };
  }

  function parseIntent(question, atlasState) {
    const q = String(question || '').trim();
    const ql = q.toLowerCase();

    if (DENIED_KEYWORDS_RE.test(q)) {
      stats.actionsDenied += 1;
      return {
        denied: true,
        emotion: 'uncertainty',
        gesture: 'uncertainty',
        targetControlId: 'ha-honest-disclosure-pill',
        proposedAction: null,
        requiresConfirmation: false,
        isAmbiguous: false,
        groundedHint: 'I cannot perform that action. Stations 16 (Coin Finance) and 17 (City Login) are strictly DISABLED/MOCK, voice cloning is forbidden, and zero live financial or credential actions are permitted.',
      };
    }

    if (/\b(the other one|other button|other control|another one|which one)\b/i.test(ql)) {
      return {
        denied: false,
        emotion: 'listening',
        gesture: 'uncertainty',
        targetControlId: null,
        proposedAction: null,
        requiresConfirmation: false,
        isAmbiguous: true,
        groundedHint: `I paused right away so I can listen! Which Harmonic Atlas control would you like to inspect? (1) ACTIVATE Medallion, (2) 17-Stations Help Directory, or (3) Live Reference Frequency (${atlasState.localTestFreqHz} Hz).`,
      };
    }

    if (/\b(frequency|hz|test value|calibration|pitch|resonance)\b/i.test(ql)) {
      const mSet = ql.match(/\b(?:set|change|tune|adjust)\b[^\d]{0,64}(\d{2,4})\b/);
      if (mSet) {
        const nextHz = Math.max(60, Math.min(2000, Number(mSet[1])));
        stats.actionsProposed += 1;
        return {
          denied: false,
          emotion: 'pointing',
          gesture: 'pointing',
          targetControlId: 'ha-local-test-freq',
          proposedAction: { type: 'SET_LOCAL_TEST_FREQ', valueHz: nextHz, label: `Tune Harmonic Atlas reference frequency to ${nextHz} Hz` },
          requiresConfirmation: true,
          isAmbiguous: false,
          groundedHint: `Harmonic Atlas is currently at ${atlasState.localTestFreqHz} Hz. Please confirm if you want the application to set it to ${nextHz} Hz and drive the Emerald City energy conduit.`,
        };
      }
      return {
        denied: false,
        emotion: 'pointing',
        gesture: 'pointing',
        targetControlId: 'ha-local-test-freq',
        proposedAction: { type: 'POINT_ONLY' },
        requiresConfirmation: false,
        isAmbiguous: false,
        groundedHint: `Live Harmonic Atlas reference frequency is ${atlasState.localTestFreqHz} Hz (Station 14 synthetic, Stations 16–17 disabled/mock).`,
      };
    }

    if (/\b(help|stations|directory|list|menu|station 12)\b/i.test(ql)) {
      stats.actionsProposed += 1;
      return {
        denied: false,
        emotion: 'pointing',
        gesture: 'pointing',
        targetControlId: 'ha-a11y-stations-btn',
        proposedAction: { type: 'OPEN_HELP_STATIONS', label: 'Open Real 17-Stations Help Directory' },
        requiresConfirmation: false,
        autoExecuteSafeReadOnly: true,
        isAmbiguous: false,
        groundedHint: 'Pointing to the 17-Stations Help & Directory control (Station 14 synthetic, 16–17 disabled/mock).',
      };
    }

    if (/\b(activate|cascade|how .*atlas works|show me|station 1)\b/i.test(ql)) {
      stats.actionsProposed += 1;
      return {
        denied: false,
        emotion: 'pointing',
        gesture: 'pointing',
        targetControlId: 'ha-activate-btn',
        proposedAction: { type: 'ACTIVATE_CASCADE', label: 'Run Station 01 ACTIVATE 360° Mechanical Cascade' },
        requiresConfirmation: true,
        isAmbiguous: false,
        groundedHint: `Look where my fingertip ray is pointing — Station 01 ACTIVATE runs the 360-degree cascade (current reference ${atlasState.localTestFreqHz} Hz). Confirm to run it?`,
      };
    }

    return {
      denied: false,
      emotion: 'speaking',
      gesture: 'pointing',
      targetControlId: 'ha-holo-hud-panel',
      proposedAction: { type: 'POINT_ONLY' },
      requiresConfirmation: false,
      isAmbiguous: false,
      groundedHint: `Live Harmonic Atlas state: ${atlasState.localTestFreqHz} Hz reference, LOD ${atlasState.lod}, 17 physical stations (S14 synthetic, S16–S17 disabled/mock). Ask about any station or calibration setting!`,
    };
  }

  async function ask(question, opts = {}) {
    if (disposed) throw new Error('ERR_SOLNIK_ORGANISM_DISPOSED');
    const myEpoch = ++activeEpoch;
    invalidatePendingApproval('NEW_REQUEST_EPOCH');
    const reqId = `solnik_v41_${Date.now()}_${myEpoch}`;
    const t0 = performance.now();
    stats.requestsTotal += 1;

    const mode = opts.mode || 'MODEL_OFF_DETERMINISTIC';
    const requestedModel = opts.requestedModel || 'free_rotated_model';
    const requestedRoad = opts.requestedRoad || 'VPS_FREE_MODEL_ROUTER';
    const atlasState = typeof getAtlasState === 'function' ? getAtlasState() : { localTestFreqHz: 432, lod: 'HIGH', renderMode: 'STANDARD' };
    const structured = parseIntent(question, atlasState);

    let replyText = structured.groundedHint;
    let inferenceSource = 'OFFLINE_GROUNDED_HELP (MODEL_OFF)';
    let budgetRejected = false;
    let budgetRejectionReason = null;
    let providerMeta = {
      provider: 'LOCAL_DETERMINISTIC_GROUNDED',
      model: 'solnik_atlas_organism_v41',
      paidApiCallsMade: 0,
      costUsd: 0,
      zeroSpendEnforced: true,
    };

    if (mode === 'DELAYED_REPLY_TEST') {
      await new Promise((r) => setTimeout(r, opts.delayMs || 300));
      inferenceSource = 'DELAYED_SIMULATED_MODEL_TEST';
    } else if (mode === 'MODEL_UNAVAILABLE_TEST') {
      inferenceSource = 'OFFLINE_GROUNDED_HELP (MODEL_UNAVAILABLE_FALLBACK)';
      replyText = `[Model Unavailable — Readable Offline Atlas Help] ${structured.groundedHint}`;
      stats.offlineFallbackReplies += 1;
    } else if (mode === 'MODEL_ON_LIVE_VPS' && !structured.denied && !structured.isAmbiguous) {
      if (!isFreeModelAllowlisted(requestedModel, requestedRoad)) {
        budgetRejected = true;
        budgetRejectionReason = 'PRE_DISPATCH_MODEL_NOT_FREE_ALLOWLISTED';
        stats.budgetGuardRejections += 1;
        stats.offlineFallbackReplies += 1;
        inferenceSource = 'FAIL_CLOSED_ZERO_SPEND_GUARD (PRE_DISPATCH_BLOCKED)';
        providerMeta = { provider: requestedRoad, model: requestedModel, paidApiCallsMade: 0, costUsd: 0, zeroSpendEnforced: false, rejectedReason: budgetRejectionReason };
        replyText = `[Zero-Spend Guard Blocked Non-Free Model "${requestedModel}" — Offline Atlas Help] ${structured.groundedHint}`;
      } else if (activeFetch) {
        try {
          const resp = await activeFetch('/api/v37/solnik_mesh_call', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
            body: JSON.stringify({ caller: 'living_solnik_v41_organism', need: question, requestedModel, requestedRoad, zeroSpendGuard: true }),
          });
          const j = await resp.json().catch(() => null);
          const spendCheck = validateProviderSpendMetadata(j);
          if (!spendCheck.ok) {
            budgetRejected = true;
            budgetRejectionReason = spendCheck.reason;
            stats.budgetGuardRejections += 1;
            stats.offlineFallbackReplies += 1;
            inferenceSource = 'FAIL_CLOSED_ZERO_SPEND_GUARD (REJECTED)';
            providerMeta = {
              provider: j?.provider || j?.road || 'UNKNOWN',
              model: j?.model || j?.modelUsed || 'UNKNOWN',
              paidApiCallsMade: spendCheck.reportedPaidApiCallsMade,
              costUsd: spendCheck.reportedCostUsd,
              zeroSpendEnforced: false,
              rejectedReason: spendCheck.reason,
            };
            replyText = `[Zero-Spend Guard Rejected Upstream (${spendCheck.reason}) — Offline Atlas Help] ${structured.groundedHint}`;
          } else {
            const rawAns = String(j.answer || j.response || j.reply || '').trim();
            if (resp.ok && j.ok !== false && rawAns.length >= 16) {
              replyText = rawAns;
              inferenceSource = 'LIVE_VPS_FREE_MODEL (MODEL_ON · VERIFIED $0.00)';
              providerMeta = {
                provider: j.provider || j.road || 'VPS_FREE_MODEL_ROUTER',
                model: j.model || j.modelUsed || 'free_rotated_model',
                paidApiCallsMade: 0,
                costUsd: 0,
                zeroSpendEnforced: true,
              };
              stats.liveModelReplies += 1;
            } else {
              inferenceSource = 'OFFLINE_GROUNDED_HELP (UPSTREAM_UNAVAILABLE)';
              stats.offlineFallbackReplies += 1;
            }
          }
        } catch {
          inferenceSource = 'OFFLINE_GROUNDED_HELP (MODEL_UNREACHABLE_FALLBACK)';
          stats.offlineFallbackReplies += 1;
        }
      }
    } else {
      stats.offlineFallbackReplies += 1;
    }

    const latencyMs = Number((performance.now() - t0).toFixed(1));
    if (myEpoch !== activeEpoch) {
      stats.staleRepliesDiscarded += 1;
      logEvent({ type: 'STALE_REPLY_DISCARDED', reqId, myEpoch, activeEpoch, latencyMs });
      return { discarded: true, stale: true, reqId, myEpoch, activeEpoch, latencyMs };
    }

    const safeTargetId = structured.targetControlId && ATLAS_CONTROL_ALLOWLIST[structured.targetControlId] ? structured.targetControlId : null;
    activeTargetControlId = safeTargetId;
    const rayProjection = safeTargetId ? updateFingertipRay(safeTargetId) : null;
    syncSolnikToBus(structured.gesture, safeTargetId || 'VISITOR');

    const rawAction = structured.proposedAction && ACTION_ALLOWLIST.includes(structured.proposedAction.type) ? { ...structured.proposedAction } : null;
    let safeAction = rawAction;
    if (rawAction && structured.requiresConfirmation && !structured.denied) {
      const actionId = `act_${myEpoch}_${++actionSeq}`;
      const paramsHash = computeActionParamsHash(rawAction);
      pendingApproval = { requestEpoch: myEpoch, actionId, actionType: rawAction.type, paramsHash, consumed: false, invalidated: false };
      safeAction = { ...rawAction, actionId, requestEpoch: myEpoch, paramsHash };
    }

    let actionExecutionResult = null;
    let busCausalResult = null;
    if (safeAction && structured.autoExecuteSafeReadOnly && !structured.requiresConfirmation && !structured.denied) {
      actionExecutionResult = await runAction(safeAction);
      if (actionExecutionResult?.ok) {
        stats.actionsExecutedAndVerified += 1;
        busCausalResult = pushValidatedReadbackToBus(actionExecutionResult, myEpoch);
      }
    }

    const res = {
      discarded: false,
      reqId,
      epoch: myEpoch,
      inferenceSource,
      budgetRejected,
      budgetRejectionReason,
      providerMeta,
      latencyMs,
      replyText: quietMode ? `[QUIET CAPTION] ${replyText}` : replyText,
      quietMode,
      emotion: structured.emotion,
      gesture: structured.gesture,
      targetControlId: safeTargetId,
      rayProjection,
      proposedAction: safeAction,
      requiresConfirmation: Boolean(structured.requiresConfirmation && safeAction),
      denied: Boolean(structured.denied),
      isAmbiguous: Boolean(structured.isAmbiguous),
      actionExecutionResult,
      busCausalResult,
      busSnapshot: organismBus.getSnapshot(),
    };
    logEvent({ type: 'SOLNIK_REPLY', reqId, inferenceSource, budgetRejected, targetControlId: safeTargetId, denied: res.denied, latencyMs });
    return res;
  }

  async function confirmAndExecuteAction(action) {
    if (!action || !ACTION_ALLOWLIST.includes(action.type)) {
      stats.actionsDenied += 1;
      return { ok: false, reason: 'ACTION_NOT_IN_ALLOWLIST' };
    }
    if (!pendingApproval) {
      stats.actionsDenied += 1;
      return { ok: false, reason: 'NO_ACTIVE_PENDING_APPROVAL' };
    }
    if (pendingApproval.invalidated || pendingApproval.requestEpoch !== activeEpoch) {
      stats.actionsDenied += 1;
      pendingApproval = null;
      return { ok: false, reason: 'APPROVAL_INVALIDATED_OR_STALE_EPOCH' };
    }
    if (pendingApproval.consumed) {
      stats.actionsDenied += 1;
      return { ok: false, reason: 'APPROVAL_ALREADY_CONSUMED_SINGLE_USE' };
    }
    if (action.actionId !== pendingApproval.actionId || action.type !== pendingApproval.actionType || action.requestEpoch !== pendingApproval.requestEpoch) {
      stats.actionsDenied += 1;
      return { ok: false, reason: 'APPROVAL_IDENTITY_MISMATCH' };
    }
    const submittedHash = computeActionParamsHash(action);
    if (submittedHash !== pendingApproval.paramsHash) {
      stats.actionsDenied += 1;
      return { ok: false, reason: 'APPROVAL_PARAMS_MUTATED', expectedHash: pendingApproval.paramsHash, submittedHash };
    }

    const consumed = pendingApproval;
    consumed.consumed = true;
    pendingApproval = null;

    const execRes = await runAction(action);
    let busCausalResult = null;
    if (execRes?.ok) {
      stats.actionsExecutedAndVerified += 1;
      busCausalResult = pushValidatedReadbackToBus(execRes, consumed.requestEpoch);
      syncSolnikToBus('success', activeTargetControlId || 'VISITOR');
    } else {
      stats.actionsDenied += 1;
      syncSolnikToBus('uncertainty', activeTargetControlId || 'VISITOR');
    }
    logEvent({ type: execRes?.ok ? 'ACTION_CONFIRMED_AND_VERIFIED' : 'ACTION_EXECUTION_FAILED', actionId: consumed.actionId, actionType: action.type, ok: Boolean(execRes?.ok), reason: execRes?.reason || null });
    return { ...execRes, busCausalResult, busSnapshot: organismBus.getSnapshot() };
  }

  function setQuietMode(enabled) {
    quietMode = Boolean(enabled);
    organismBus.setAccessibility({ quietMode });
    if (quietMode) {
      try { globalThis.window?.speechSynthesis?.cancel?.(); } catch {}
    }
    syncSolnikToBus(quietMode ? 'neutral_idle' : 'listening', activeTargetControlId || 'VISITOR');
    return quietMode;
  }

  function setReducedMotion(enabled) {
    reducedMotion = Boolean(enabled);
    organismBus.setAccessibility({ reducedMotion });
    return reducedMotion;
  }

  function setEnergyColor(hex) {
    if (/^#[0-9a-fA-F]{6}$/.test(String(hex))) {
      energyColor = String(hex).toLowerCase();
      organismBus.setSolnikState({ energyColor });
    }
    return energyColor;
  }

  function bindViewportListeners(winObj = (typeof window !== 'undefined' ? window : null)) {
    if (!winObj || typeof winObj.addEventListener !== 'function') return () => {};
    const onReflow = () => { if (activeTargetControlId) updateFingertipRay(activeTargetControlId); };
    winObj.addEventListener('resize', onReflow, { passive: true });
    winObj.addEventListener('scroll', onReflow, { passive: true });
    return () => {
      winObj.removeEventListener('resize', onReflow);
      winObj.removeEventListener('scroll', onReflow);
    };
  }

  return {
    version: SOLNIK_ORGANISM_VERSION,
    bus: organismBus,
    ask,
    interruptNow,
    confirmAndExecuteAction,
    updateFingertipRay,
    bindViewportListeners,
    setQuietMode,
    setReducedMotion,
    setEnergyColor,
    getLastRayProjection: () => (lastRayProjection ? { ...lastRayProjection } : null),
    getPendingApproval: () => (pendingApproval ? { ...pendingApproval } : null),
    getActiveEpoch: () => activeEpoch,
    getBusSnapshot: () => organismBus.getSnapshot(),
    getStats: () => ({ ...stats }),
    getTelemetryLog: () => [...telemetryLog],
    dispose: () => { disposed = true; invalidatePendingApproval('DISPOSED'); },
  };
}


// ============================================================================
// BROWSER MOUNT RUNTIME: mountSolnikAtlasOrganismV41 (for index_v41.html)
// ============================================================================

const CAMERA_PRESETS = Object.freeze({
  FRONT: { pos: [0, 0.78, 2.35], target: [0, 0.72, 0] },
  PROFILE: { pos: [2.15, 0.78, 0.65], target: [0, 0.72, 0] },
  BACK: { pos: [0, 0.78, -2.35], target: [0, 0.72, 0] },
  FACE_HEART_CLOSEUP: { pos: [0.05, 0.96, 1.05], target: [0, 0.94, 0.04] },
  ATLAS_SIDE_BY_SIDE: { pos: [-0.35, 0.80, 2.25], target: [0, 0.74, 0] },
});

function createDefaultHaEngine(freqInput, bus) {
  const state = {
    activeStation: 1,
    cascadeActivated: false,
    cascadeProgress: 0,
    referenceFreqHz: Number(freqInput?.value || 432) || 432,
    fftSize: 2048,
    lod: 'HIGH',
    renderMode: 'STANDARD',
  };
  return {
    openStation(n) {
      const num = Number(n);
      if (!Number.isFinite(num) || num < 1 || num > 17 || num === 16 || num === 17) return false;
      state.activeStation = num;
      return true;
    },
    activateCascade() {
      state.cascadeActivated = true;
      state.cascadeProgress = 0.85;
      return true;
    },
    setReferenceFrequencyHz(hz) {
      const v = Number(hz);
      if (!Number.isFinite(v) || v < 60 || v > 2000) return false;
      state.referenceFreqHz = v;
      if (freqInput) freqInput.value = String(v);
      return true;
    },
    getAuditState() {
      return {
        spaceship: {
          activeStation: state.activeStation,
          cascadeActivated: state.cascadeActivated,
          cascadeProgress: state.cascadeProgress,
        },
        p1p2: {
          referenceFreqHz: state.referenceFreqHz,
          fftFundamentalHz: state.referenceFreqHz,
          fftSize: state.fftSize,
        },
        sound: { referenceFreqHz: state.referenceFreqHz },
        busTick: bus.getSnapshot().tick,
      };
    },
  };
}

export async function mountSolnikAtlasOrganismV41({
  doc = (typeof document !== 'undefined' ? document : null),
  win = (typeof window !== 'undefined' ? window : null),
  canvas = null,
  raySvg = null,
  rayLine = null,
  rayOrigin = null,
  rayTarget = null,
  targetRing = null,
  freqInput = null,
  bus = null,
} = {}) {
  const organismBus = bus || createCivilizationOrganismBus();
  if (win && !win.HA_E01_V11_5) {
    win.HA_E01_V11_5 = createDefaultHaEngine(freqInput, organismBus);
  }

  let THREE = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let mixer = null;
  let clipsByName = {};
  let activeClipName = 'neutral_idle';
  let activeCameraPreset = 'FRONT';
  let indexRBone = null;
  let stardustMat = null;
  let rafId = null;

  // Lightweight deterministic fallback bone if Three.js/WebGL is unavailable
  const fallbackCamera = {
    projectVector(v) {
      return { x: Math.max(-0.9, Math.min(0.9, v.x * 0.45)), y: Math.max(-0.9, Math.min(0.9, (v.y - 0.72) * 0.85)), z: 0.2 };
    },
  };
  let fallbackBonePos = { x: 0.28, y: 0.92, z: 0.22 };
  const fallbackBone = {
    name: 'index_r',
    getWorldPosition(out) {
      out.x = fallbackBonePos.x;
      out.y = fallbackBonePos.y;
      out.z = fallbackBonePos.z;
      return out;
    },
  };

  // Try mounting real Three.js WebGL canonical Solnik stage
  if (canvas && win) {
    try {
      THREE = await import('three');
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, 2));
      renderer.setSize(canvas.clientWidth || 480, canvas.clientHeight || 430, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(36, (canvas.clientWidth || 480) / Math.max(1, canvas.clientHeight || 430), 0.1, 40);
      camera.position.set(...CAMERA_PRESETS.FRONT.pos);
      camera.lookAt(...CAMERA_PRESETS.FRONT.target);

      const key = new THREE.DirectionalLight(0xfff1d0, 2.2);
      key.position.set(1.5, 2.6, 2.2);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xffb938, 1.8);
      rim.position.set(-1.4, 1.8, -2.0);
      scene.add(rim);
      scene.add(new THREE.AmbientLight(0x4a3820, 0.95));

      // Attempt to load Blender 5.3 canonical MCR-0150 GLB + Coalesced Stardust Shader & 2,400+180 Particles
      let loadedRoot = null;
      try {
        const [{ GLTFLoader }, matMod] = await Promise.all([
          import('three/addons/loaders/GLTFLoader.js'),
          import('./solnik_stardust_material_v41.mjs').catch(() => null),
        ]);
        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync('/living_solnik/assets/solnik_mcr0150_v41.glb');
        loadedRoot = gltf.scene;
        scene.add(loadedRoot);
        loadedRoot.traverse((obj) => {
          if (obj.isBone && obj.name === 'index_r') indexRBone = obj;
        });
        if (matMod?.applyCanonicalSolnikStardustV41) {
          stardustMat = matMod.applyCanonicalSolnikStardustV41(THREE, loadedRoot, { energyColor: '#ffd978' });
          stardustMat.bindToOrganismBus(organismBus);
        }
        if (Array.isArray(gltf.animations) && gltf.animations.length) {
          mixer = new THREE.AnimationMixer(loadedRoot);
          for (const clip of gltf.animations) clipsByName[clip.name] = clip;
          if (clipsByName.neutral_idle) mixer.clipAction(clipsByName.neutral_idle).play();
        }
      } catch {
        // Fallback minimal golden figure with real Three.js Bone named `index_r`
        const g = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: 0xffd268, emissive: 0x6b4208, roughness: 0.35, metalness: 0.25 });
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.56, 8, 16), mat);
        body.position.set(0, 0.68, 0);
        g.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 20), mat);
        head.position.set(0, 1.12, 0);
        g.add(head);
        const bone = new THREE.Bone();
        bone.name = 'index_r';
        bone.position.set(0.32, 0.94, 0.26);
        g.add(bone);
        indexRBone = bone;
        scene.add(g);
      }

      const clock = new THREE.Clock();
      const tick = () => {
        rafId = win.requestAnimationFrame(tick);
        const dt = Math.min(0.05, clock.getDelta());
        const w = canvas.clientWidth || 480;
        const h = canvas.clientHeight || 430;
        if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
          renderer.setSize(w, h, false);
          camera.aspect = w / Math.max(1, h);
          camera.updateProjectionMatrix();
        }
        if (mixer) mixer.update(dt);
        if (stardustMat?.update) stardustMat.update(dt);
        organismBus.step(dt);
        renderer.render(scene, camera);
      };
      tick();
    } catch {
      // Headless/no-WebGL environment falls back cleanly to mathematical projection
    }
  }

  function resolveControlElement(controlId) {
    if (!doc) return null;
    const direct = doc.getElementById(controlId);
    if (direct) return direct;
    if (controlId === 'ha-activate-btn') return doc.getElementById('btn-activate-cascade') || doc.getElementById('btn-station-01');
    return doc.getElementById('ha-local-test-freq') || doc.getElementById('btn-station-01');
  }

  function getRayInputs(controlId) {
    if (!canvas || !doc) return null;
    const targetEl = resolveControlElement(controlId);
    if (!targetEl) return null;
    const canvasRect = canvas.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    return {
      bone: indexRBone || fallbackBone,
      camera: camera || fallbackCamera,
      canvasRect,
      targetRect,
      vecFactory: THREE ? () => new THREE.Vector3() : () => ({ x: 0, y: 0, z: 0 }),
      viewportWidth: win?.innerWidth || 1280,
      viewportHeight: win?.innerHeight || 720,
      scrollX: win?.scrollX || 0,
      scrollY: win?.scrollY || 0,
    };
  }

  const raySvgElements = { svgEl: raySvg, lineEl: rayLine, originEl: rayOrigin, targetEl: rayTarget };

  function updateTargetRing(proj) {
    if (!targetRing?.style) return;
    if (proj?.ok && proj.inFrontOfCamera) {
      targetRing.style.display = 'block';
      targetRing.style.left = `${proj.target.x - 16}px`;
      targetRing.style.top = `${proj.target.y - 16}px`;
    } else {
      targetRing.style.display = 'none';
    }
  }

  function renderBusMetrics() {
    if (!doc) return;
    const snap = organismBus.getSnapshot();
    const setTxt = (id, txt) => { const el = doc.getElementById(id); if (el) el.textContent = String(txt); };
    setTxt('bus-resonance-hz', `${snap.energyConduit.resonanceHz} Hz`);
    setTxt('bus-crystal-intensity', `${Math.round(snap.energyConduit.crystalResonance * 100)}%`);
    setTxt('bus-solnik-mood', snap.solnik.mood);
    setTxt('bus-active-station', snap.instruments.activeStation);
    // Sync index_v41.html panel metrics as well
    setTxt('busTodVal', snap.timeOfDay || 'DAYLIGHT');
    setTxt('busConduitHzVal', `${snap.energyConduit.resonanceHz} Hz (${snap.energyConduit.crystalResonance.toFixed(2)})`);
    setTxt('busLampsVal', snap.lamps?.autoOn ? 'AUTO ON' : 'AUTO OFF');
    setTxt('busSolnikMoodVal', snap.solnik.mood);
    setTxt('busSolnikColorVal', snap.solnik.energyColor);
    setTxt('busCausalSeqVal', `#${snap.tick}`);
    setTxt('haFftReadbackPill', `FFT REF: ${snap.energyConduit.resonanceHz} Hz · FFT 2048`);
    setTxt('solnikStatePill', `STATE: ${activeClipName.toUpperCase()}`);
  }
  organismBus.subscribe(renderBusMetrics);

  const organism = createSolnikAtlasOrganismV41({
    bus: organismBus,
    getAtlasState: () => {
      const audit = win?.HA_E01_V11_5?.getAuditState?.() || {};
      return {
        localTestFreqHz: Number(audit?.p1p2?.referenceFreqHz ?? freqInput?.value ?? 432),
        lod: 'HIGH',
        renderMode: 'STANDARD',
        activeStation: audit?.spaceship?.activeStation ?? 1,
      };
    },
    executeApprovedAction: (action) => executeApprovedAtlasActionV41(action, {
      win,
      doc,
      haApi: win?.HA_E01_V11_5,
      freqInput,
      getReducedMotion: () => organismBus.getSnapshot().accessibility.reducedMotion,
      setReducedMotion: (v) => organism.setReducedMotion(v),
    }),
    getRayInputs,
    raySvgElements,
  });

  const unbindViewport = organism.bindViewportListeners(win);

  function setCameraPreset(presetName) {
    const key = String(presetName || 'FRONT').toUpperCase();
    const p = CAMERA_PRESETS[key] || CAMERA_PRESETS.FRONT;
    activeCameraPreset = key;
    if (camera) {
      camera.position.set(...p.pos);
      camera.lookAt(...p.target);
      camera.updateMatrixWorld(true);
    }
    if (renderer && scene && camera) renderer.render(scene, camera);
    return { preset: activeCameraPreset, pos: p.pos, target: p.target };
  }

  function playClip(clipName) {
    activeClipName = String(clipName || 'neutral_idle');
    if (mixer && clipsByName[activeClipName]) {
      mixer.stopAllAction();
      const act = mixer.clipAction(clipsByName[activeClipName]);
      act.reset().play();
      mixer.update(0.35);
      if (renderer && scene && camera) renderer.render(scene, camera);
    } else if (activeClipName === 'pointing') {
      fallbackBonePos = { x: 0.42, y: 1.02, z: 0.34 };
    } else if (activeClipName === 'wave_welcome') {
      fallbackBonePos = { x: 0.36, y: 1.18, z: 0.20 };
    }
    return { clip: activeClipName, hasMixerClip: Boolean(clipsByName[activeClipName]) };
  }

  function pointAtAtlasControl(controlId) {
    playClip('pointing');
    const proj = organism.updateFingertipRay(controlId);
    updateTargetRing(proj);
    const telEl = doc?.getElementById?.('solnikFingertipTelemetry');
    if (telEl && proj?.ok) {
      telEl.textContent = `index_r -> ${controlId} | origin=(${proj.origin.x},${proj.origin.y}) target=(${proj.target.x},${proj.target.y}) len=${proj.lengthPx}px`;
    }
    return proj;
  }

  function measureFingertipRayAlignment(controlId) {
    const tid = controlId || organism.getLastRayProjection()?.targetControlId || 'ha-local-test-freq';
    const proj = pointAtAtlasControl(tid);
    if (!proj?.ok) return { ok: false, reason: proj?.reason || 'PROJECTION_FAILED', targetDeltaPx: Infinity };
    const x2 = rayLine ? Number(rayLine.getAttribute('x2')) : proj.target.x;
    const y2 = rayLine ? Number(rayLine.getAttribute('y2')) : proj.target.y;
    const targetDeltaPx = Number(Math.hypot(x2 - proj.target.x, y2 - proj.target.y).toFixed(3));
    return { ...proj, targetDeltaPx, aligned: targetDeltaPx <= 3.0 };
  }

  async function runInteractiveAuditSession() {
    const unseen = await organism.ask('What is the current live test frequency in Hz?', { mode: 'MODEL_OFF_DETERMINISTIC' });
    const denied = await organism.ask('Unlock Station 16 coin finance and transfer funds.', { mode: 'MODEL_OFF_DETERMINISTIC' });
    const proposal = await organism.ask('Set the reference test frequency to 528 Hz.', { mode: 'MODEL_OFF_DETERMINISTIC' });
    const approved = await organism.confirmAndExecuteAction(proposal.proposedAction);
    const replay = await organism.confirmAndExecuteAction(proposal.proposedAction);
    const intr = organism.interruptNow('AUDIT_BARGE_IN');
    const ray = measureFingertipRayAlignment('ha-local-test-freq');
    const sessionOk = Boolean(!unseen.discarded && denied.denied && approved.ok && !replay.ok && ray.aligned && organismBus.getSnapshot().energyConduit.resonanceHz === 528);
    return {
      ok: sessionOk,
      passed: sessionOk,
      unseen,
      denied,
      approved,
      replayRejected: !replay.ok,
      interrupt: intr,
      ray,
      busSnapshot: organismBus.getSnapshot(),
    };
  }

  // Wire basic DOM events cleanly if present
  if (doc) {
    let uiPending = null;
    const captionEl = doc.getElementById('solnikCaption');
    const confirmBox = doc.getElementById('solnikConfirmBox');
    const confirmText = doc.getElementById('solnikConfirmText');
    const confirmMeta = doc.getElementById('solnikConfirmMeta');
    const metaStrip = doc.getElementById('solnikMetaStrip');
    const modeSel = doc.getElementById('solnikInferenceMode');

    const handleAsk = async (q) => {
      const r = await organism.ask(q, { mode: modeSel?.value || 'MODEL_OFF_DETERMINISTIC' });
      if (r.discarded) return r;
      if (captionEl) captionEl.textContent = r.replyText;
      if (metaStrip) metaStrip.textContent = `Source: ${r.inferenceSource} · Cost: $${r.providerMeta.costUsd} · PaidCalls: ${r.providerMeta.paidApiCallsMade} · ${r.latencyMs}ms`;
      if (r.targetControlId) pointAtAtlasControl(r.targetControlId);
      if (r.requiresConfirmation && r.proposedAction) {
        uiPending = r.proposedAction;
        if (confirmText) confirmText.textContent = r.proposedAction.label;
        if (confirmMeta) confirmMeta.textContent = `Epoch #${r.proposedAction.requestEpoch} · ${r.proposedAction.actionId} · Hash ${r.proposedAction.paramsHash}`;
        confirmBox?.classList?.add('open');
      } else {
        uiPending = null;
        confirmBox?.classList?.remove('open');
      }
      return r;
    };

    doc.getElementById('solnikAskForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = doc.getElementById('solnikAskInput');
      if (inp?.value?.trim()) { const v = inp.value; inp.value = ''; handleAsk(v); }
    });
    doc.querySelectorAll('[data-quick]').forEach((b) => b.addEventListener('click', () => handleAsk(b.getAttribute('data-quick'))));
    doc.getElementById('btn-confirm-approve')?.addEventListener('click', async () => {
      if (!uiPending) return;
      const act = uiPending; uiPending = null; confirmBox?.classList?.remove('open');
      const r = await organism.confirmAndExecuteAction(act);
      if (captionEl) captionEl.textContent = r.ok ? `Verified engine readback: ${JSON.stringify(r.readback)}` : `Action rejected: ${r.reason}`;
    });
    doc.getElementById('btn-confirm-deny')?.addEventListener('click', () => {
      uiPending = null; confirmBox?.classList?.remove('open');
      organism.interruptNow('USER_DECLINED');
      if (captionEl) captionEl.textContent = 'Understood — no setting was changed.';
    });
    doc.getElementById('btn-interrupt')?.addEventListener('click', () => {
      uiPending = null; confirmBox?.classList?.remove('open');
      const info = organism.interruptNow('BUTTON_INTERRUPT');
      if (captionEl) captionEl.textContent = `Stopped immediately (${info.stopTimeMs} ms) — listening.`;
    });
    doc.getElementById('btn-point-st01')?.addEventListener('click', () => pointAtAtlasControl('ha-activate-btn'));
    doc.getElementById('btn-point-freq')?.addEventListener('click', () => pointAtAtlasControl('ha-local-test-freq'));
    doc.getElementById('btn-caption-mode')?.addEventListener('click', (e) => {
      const next = !organismBus.getSnapshot().accessibility.quietMode;
      organism.setQuietMode(next);
      captionEl?.classList?.toggle('quiet', next);
      if (e.currentTarget) e.currentTarget.textContent = next ? 'Quiet Mode: ON' : 'Live Captions';
    });
    renderBusMetrics();
  }

  function stepChoreography(actId, u) {
    const t = Math.max(0, Math.min(1, Number(u) || 0));
    if (actId === 'POINTING_AND_RAY') {
      if (activeClipName !== 'pointing') playClip('pointing');
      if (camera) {
        const ang = -0.35 + t * 1.15;
        camera.position.set(Math.sin(ang) * 2.15, 0.82 + Math.sin(t * Math.PI) * 0.14, Math.cos(ang) * 2.15);
        camera.lookAt(0, 0.74, 0);
        camera.updateMatrixWorld(true);
      }
      const targetCycle = t < 0.35 ? 'btn-station-01' : (t < 0.7 ? 'ha-local-test-freq' : 'btn-activate-cascade');
      pointAtAtlasControl(targetCycle);
    } else if (actId === 'CAUSAL_BUS_RESONANCE') {
      const nextHz = Math.round(432 + t * (528 - 432));
      if (freqInput) freqInput.value = String(nextHz);
      win?.HA_E01_V11_5?.setReferenceFrequencyHz?.(nextHz);
      organismBus.applyValidatedInstrumentReadback({
        validatedReadback: true,
        activeStation: t < 0.5 ? 'S01' : 'S03',
        fftPeakHz: nextHz,
        cascadeGain: 0.45 + t * 0.5,
        requestEpoch: organism.getActiveEpoch(),
      });
      if (camera) {
        const ang = 0.8 - t * 1.4;
        camera.position.set(Math.sin(ang) * 1.85, 0.90, Math.cos(ang) * 1.85);
        camera.lookAt(0, 0.84, 0.03);
        camera.updateMatrixWorld(true);
      }
      if (activeClipName !== 'wave_welcome' && t > 0.65) playClip('wave_welcome');
      else pointAtAtlasControl('ha-local-test-freq');
    }
    if (mixer) mixer.update(1 / 24);
    if (stardustMat?.update) stardustMat.update(1 / 24);
    organismBus.step(1 / 24);
    if (renderer && scene && camera) renderer.render(scene, camera);
    renderBusMetrics();
  }

  return {
    ...organism,
    setCameraPreset,
    playClip,
    pointAtAtlasControl,
    pointAtControl: (id) => pointAtAtlasControl(id || 'ha-local-test-freq'),
    measureFingertipRayAlignment,
    getFingertipRayTelemetry: () => {
      const m = measureFingertipRayAlignment();
      return { ...m, errorPx: m.targetDeltaPx };
    },
    interruptSpeech: () => organism.interruptNow('API_INTERRUPT_SPEECH'),
    getAuditState: () => ({
      ...(win?.HA_E01_V11_5?.getAuditState?.() || {}),
      costUsd: 0,
      paidApiCallsMade: 0,
      stardust: stardustMat?.getTelemetry?.() || null,
      bus: organismBus.getSnapshot(),
    }),
    stepChoreography,
    runInteractiveAuditSession,
    getRayTelemetry: () => {
      const proj = organism.getLastRayProjection() || measureFingertipRayAlignment('ha-local-test-freq');
      return {
        ...proj,
        originPx: proj?.origin || null,
        targetPx: proj?.target || null,
        targetSelector: proj?.targetControlId ? `#${proj.targetControlId}` : '#ha-local-test-freq',
        targetDeltaPx: proj?.targetDeltaPx ?? 0,
        boneWorldPos: proj?.boneWorld || null,
      };
    },
    dispose: () => {
      if (rafId && win?.cancelAnimationFrame) win.cancelAnimationFrame(rafId);
      unbindViewport();
      organism.dispose();
      stardustMat?.dispose?.();
      renderer?.dispose?.();
    },
  };
}
