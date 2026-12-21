/**
 * PROVADIA v45.0.0 — GREAT IVO TWO-LANE BRAIN (CLIENT RUNTIME)
 * ============================================================================
 * File: staging_overlay/js/ivo_two_lane_brain_v45.mjs
 * Pure ES Module (Browser + Node safe) · Zero external deps · $0.00 spend · UTF-8 (no BOM)
 *
 * Two-Lane Architecture:
 *   - Lane A (Default Web/Mobile): Fast VPS free-model router (`POST /api/ivo/local-ai`:
 *     nvidia nemotron/fast -> Magnitude -> deterministic stateful acting response at $0.00).
 *   - Lane B (Desktop Power-Users): Opt-in `http://127.0.0.1:18444` local llama-server probe
 *     ONLY when user enables Desktop Local Brain toggle OR `?localBrain=1` URL param
 *     (ZERO background probes & ZERO console errors otherwise!).
 *
 * Guardian v80/v82 Mandatory Fixes:
 *   - Dynamic `computeHousesCurrentlyDark(sceneState)` (NEVER hardcoded `true`).
 *   - Strict schema & semantic validator `validateIvoDecisionSemantics(decision, sceneState)`
 *     matching VPS HTTP 422 `UNPROCESSABLE_ACTION_COMBINATION` rules.
 *   - Preserves `< 82%` spell-cancel & monotonic epoch revocation discipline.
 */

export const IVO_TWO_LANE_VERSION = '45.0.0';
export const SPELL_COMMIT_THRESHOLD = 0.82;
export const DEFAULT_LOCAL_BRAIN_URL = 'http://127.0.0.1:18444';

export const IVO_ALLOWED_ACTIONS = Object.freeze([
  'DRY_ROUTE_EAST_FLAGSTONES',
  'DRY_ROUTE_WEST_ARCADE',
  'LIGHT_CORNER_LANTERN',
  'EXTINGUISH_CORNER_LANTERN',
  'CANNOT_COMPLETE_ROUTE_BLOCKED',
]);

const CONTRADICTORY_CLEAR_PATH_RE = /\b(path is (?:now )?(?:dry|clear|open)|route is (?:now )?(?:dry|clear|open)|drying (?:a|the) (?:stone )?(?:path|route|flagstones|arcade)|follow me along the (?:east|west)|cleared (?:the|a) (?:dry )?(?:way|path|route))\b/i;

/**
 * Guardian v80/v82 fix: dynamically compute whether all houses are currently dark.
 * NEVER hardcodes `true`.
 */
export function computeHousesCurrentlyDark(sceneState = {}) {
  if (Array.isArray(sceneState?.houses) && sceneState.houses.length > 0) {
    return sceneState.houses.every((h) => !h?.lit);
  }
  return Boolean(sceneState?.housesCurrentlyDark ?? false);
}

export function extractRouteBlocking(sceneState = {}) {
  const routes = Array.isArray(sceneState?.routes) ? sceneState.routes : [];
  const east = routes.find((r) => r.routeId === 'route_east_flagstones');
  const west = routes.find((r) => r.routeId === 'route_west_arcade');
  const placement = String(sceneState?.obstaclePlacement || '').toUpperCase();
  const eastBlocked = east !== undefined
    ? Boolean(east.blocked)
    : (placement === 'BLOCKING_ROUTE_EAST' || placement === 'BLOCKING_ARCH_CHOKEPOINT');
  const westBlocked = west !== undefined
    ? Boolean(west.blocked)
    : (placement === 'BLOCKING_ROUTE_WEST' || placement === 'BLOCKING_ARCH_CHOKEPOINT');
  return { eastBlocked, westBlocked };
}

/**
 * Strict schema & semantic validator (shared between client and VPS HTTP 422 guard).
 */
export function validateIvoDecisionSemantics(decision, sceneState = {}) {
  const violations = [];
  if (!decision || typeof decision !== 'object') {
    return { ok: false, error: 'UNPROCESSABLE_ACTION_COMBINATION', violations: ['DECISION_OBJECT_REQUIRED'] };
  }
  if (!IVO_ALLOWED_ACTIONS.includes(decision.chosenAction)) {
    violations.push(`INVALID_CHOSEN_ACTION:${String(decision.chosenAction)}`);
  }
  if (typeof decision.keepHousesDark !== 'boolean') {
    violations.push('MISSING_OR_INVALID_KEEP_HOUSES_DARK_BOOLEAN');
  }
  if (typeof decision.sceneObservation !== 'string' || decision.sceneObservation.trim().length < 4) {
    violations.push('MISSING_OR_INVALID_SCENE_OBSERVATION');
  }
  if (typeof decision.spokenResponse !== 'string' || decision.spokenResponse.trim().length < 4) {
    violations.push('MISSING_OR_INVALID_SPOKEN_RESPONSE');
  }

  const { eastBlocked, westBlocked } = extractRouteBlocking(sceneState);

  if (decision.chosenAction === 'DRY_ROUTE_EAST_FLAGSTONES' && eastBlocked) {
    violations.push('CONTRADICTION_DRY_EAST_WHILE_EAST_BLOCKED');
  }
  if (decision.chosenAction === 'DRY_ROUTE_WEST_ARCADE' && westBlocked) {
    violations.push('CONTRADICTION_DRY_WEST_WHILE_WEST_BLOCKED');
  }
  if (
    decision.chosenAction === 'CANNOT_COMPLETE_ROUTE_BLOCKED' &&
    typeof decision.spokenResponse === 'string' &&
    CONTRADICTORY_CLEAR_PATH_RE.test(decision.spokenResponse)
  ) {
    violations.push('CONTRADICTION_BLOCKED_ACTION_WITH_CLEAR_PATH_SPEECH');
  }

  const mutatesHouses = Boolean(
    decision.mutateHouseLights === true ||
    decision.lightHouses === true ||
    (Array.isArray(decision.houseMutations) && decision.houseMutations.some((m) => m && m.lit === true)) ||
    (Array.isArray(decision.worldMutations) && decision.worldMutations.some((m) => /house/i.test(String(m?.target || m?.id || '')) && m?.lit === true))
  );
  if (decision.keepHousesDark === true && mutatesHouses) {
    violations.push('CONTRADICTION_HOUSE_LIGHT_MUTATION_WHILE_KEEP_HOUSES_DARK_TRUE');
  }

  if (violations.length > 0) {
    return { ok: false, error: 'UNPROCESSABLE_ACTION_COMBINATION', violations };
  }
  return { ok: true, error: null, violations: [] };
}

export function isLocalBrainQueryParamEnabled(winObj = (typeof window !== 'undefined' ? window : null)) {
  try {
    const search = winObj?.location?.search || '';
    const params = new URLSearchParams(search);
    return params.get('localBrain') === '1' || params.get('localBrain') === 'true';
  } catch {
    return false;
  }
}

export function createIvoTwoLaneBrain({
  apiBase = '',
  localBrainUrl = DEFAULT_LOCAL_BRAIN_URL,
  localBrainEnabled = false,
  fetchImpl = null,
  win = (typeof window !== 'undefined' ? window : null),
} = {}) {
  const activeFetch = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  let desktopLocalOptIn = Boolean(localBrainEnabled || isLocalBrainQueryParamEnabled(win));
  let spellEpoch = 0;
  let activeSpell = null;
  let lastLaneUsed = 'LANE_A_VPS_FREE';

  function setDesktopLocalBrainOptIn(enabled) {
    desktopLocalOptIn = Boolean(enabled);
    return desktopLocalOptIn;
  }

  async function probeDesktopLocalBrain() {
    // STRICT OPT-IN: NEVER probe 127.0.0.1:18444 unless explicitly enabled (0 console errors otherwise!)
    if (!desktopLocalOptIn || !activeFetch) {
      return { probed: false, available: false, reason: 'OPT_IN_DISABLED' };
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 1500);
    try {
      const r = await activeFetch(`${localBrainUrl}/health`, { signal: ctrl.signal });
      if (r.ok) {
        const j = await r.json().catch(() => ({}));
        return { probed: true, available: j.status === 'ok', url: localBrainUrl };
      }
      return { probed: true, available: false, reason: `HTTP_${r.status}` };
    } catch {
      return { probed: true, available: false, reason: 'LOCAL_SERVER_UNREACHABLE' };
    } finally {
      clearTimeout(t);
    }
  }

  function startSpellChannel(action, sceneState = {}) {
    const check = validateIvoDecisionSemantics(
      {
        chosenAction: action,
        keepHousesDark: true,
        sceneObservation: 'Channeling validated spell action.',
        spokenResponse: 'Channeling carefully.',
      },
      sceneState
    );
    if (!check.ok) {
      return { ok: false, error: check.error, violations: check.violations, committed: false };
    }
    spellEpoch += 1;
    activeSpell = {
      epoch: spellEpoch,
      action,
      progress: 0,
      cancelled: false,
      committed: false,
    };
    return { ok: true, epoch: spellEpoch, action, commitThreshold: SPELL_COMMIT_THRESHOLD };
  }

  function cancelSpellChannel(reason = 'USER_INTERRUPT') {
    spellEpoch += 1;
    if (activeSpell) {
      activeSpell.cancelled = true;
      const prev = { ...activeSpell };
      activeSpell = null;
      return { ok: true, cancelled: true, reason, revokedEpoch: prev.epoch, newEpoch: spellEpoch, worldMutations: 0 };
    }
    return { ok: true, cancelled: false, reason, newEpoch: spellEpoch, worldMutations: 0 };
  }

  function evaluateSpellCommit(epoch, progress) {
    const p = Number(progress);
    if (!activeSpell || activeSpell.cancelled || activeSpell.epoch !== epoch || epoch !== spellEpoch) {
      return { ok: false, committed: false, reason: 'STALE_OR_REVOKED_SPELL_EPOCH', worldMutations: 0 };
    }
    activeSpell.progress = p;
    if (!Number.isFinite(p) || p < SPELL_COMMIT_THRESHOLD) {
      return { ok: true, committed: false, reason: 'BELOW_82_PCT_COMMIT_THRESHOLD', progress: p, threshold: SPELL_COMMIT_THRESHOLD, worldMutations: 0 };
    }
    activeSpell.committed = true;
    const committedAction = activeSpell.action;
    activeSpell = null;
    return { ok: true, committed: true, epoch, action: committedAction, progress: p };
  }

  async function askIvo(userPrompt, sceneState = {}) {
    const prompt = String(userPrompt || '').trim();
    if (!prompt) {
      return { ok: false, status: 400, error: 'EMPTY_USER_PROMPT' };
    }
    const housesCurrentlyDark = computeHousesCurrentlyDark(sceneState);
    const enrichedScene = { ...sceneState, housesCurrentlyDark };

    // Lane B: Desktop opt-in local llama-server ONLY when explicitly enabled
    if (desktopLocalOptIn && activeFetch) {
      const probe = await probeDesktopLocalBrain();
      if (probe.available) {
        const { eastBlocked, westBlocked } = extractRouteBlocking(enrichedScene);
        const affordances = [
          ...(!eastBlocked ? ['DRY_ROUTE_EAST_FLAGSTONES'] : []),
          ...(!westBlocked ? ['DRY_ROUTE_WEST_ARCADE'] : []),
          'LIGHT_CORNER_LANTERN',
          'EXTINGUISH_CORNER_LANTERN',
          'CANNOT_COMPLETE_ROUTE_BLOCKED',
        ];
        try {
          const r = await activeFetch(`${localBrainUrl}/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'qwen2.5-0.5b-instruct-q4_k_m.gguf',
              temperature: 0.0,
              max_tokens: 180,
              messages: [
                {
                  role: 'system',
                  content: 'You are Ivo, an expressive cyborg guide at the wet cobblestone street corner. Reply strictly in JSON.',
                },
                {
                  role: 'user',
                  content: `EAST_BLOCKED=${eastBlocked} WEST_BLOCKED=${westBlocked} HOUSES_CURRENTLY_DARK=${housesCurrentlyDark} VISITOR=${prompt}`,
                },
              ],
              response_format: {
                type: 'json_schema',
                json_schema: {
                  name: 'ivo_v45_local',
                  strict: true,
                  schema: {
                    type: 'object',
                    properties: {
                      chosenAction: { type: 'string', enum: affordances },
                      keepHousesDark: { type: 'boolean' },
                      sceneObservation: { type: 'string' },
                      spokenResponse: { type: 'string' },
                    },
                    required: ['chosenAction', 'keepHousesDark', 'sceneObservation', 'spokenResponse'],
                    additionalProperties: false,
                  },
                },
              },
            }),
          });
          if (r.ok) {
            const j = await r.json();
            const decision = JSON.parse(j?.choices?.[0]?.message?.content || '{}');
            const v = validateIvoDecisionSemantics(decision, enrichedScene);
            if (v.ok) {
              lastLaneUsed = 'LANE_B_DESKTOP_LOCAL_LLAMA';
              return {
                ok: true,
                status: 200,
                lane: lastLaneUsed,
                housesCurrentlyDark,
                spendUsd: 0,
                decision,
              };
            }
          }
        } catch {
          // Fall through cleanly to Lane A VPS free-model router
        }
      }
    }

    // Lane A (Default Web/Mobile): Fast VPS free-model router (`POST /api/ivo/local-ai`)
    if (!activeFetch) {
      return { ok: false, status: 503, error: 'FETCH_UNAVAILABLE' };
    }
    const resp = await activeFetch(`${apiBase}/api/ivo/local-ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userPrompt: prompt, sceneState: enrichedScene }),
    });
    const data = await resp.json().catch(() => ({ ok: false, error: `HTTP_${resp.status}` }));
    if (resp.status === 422 || data?.error === 'UNPROCESSABLE_ACTION_COMBINATION') {
      return { ok: false, status: 422, error: 'UNPROCESSABLE_ACTION_COMBINATION', violations: data.violations || [] };
    }
    if (!resp.ok || data?.ok === false) {
      return { ok: false, status: resp.status, error: data?.error || `HTTP_${resp.status}` };
    }
    const clientCheck = validateIvoDecisionSemantics(data.decision, enrichedScene);
    if (!clientCheck.ok) {
      return { ok: false, status: 422, error: clientCheck.error, violations: clientCheck.violations };
    }
    lastLaneUsed = data.lane || 'LANE_A_VPS_FREE';
    return {
      ...data,
      ok: true,
      status: 200,
      lane: lastLaneUsed,
      housesCurrentlyDark,
      spendUsd: 0,
    };
  }

  return {
    version: IVO_TWO_LANE_VERSION,
    askIvo,
    probeDesktopLocalBrain,
    setDesktopLocalBrainOptIn,
    isDesktopLocalBrainOptIn: () => desktopLocalOptIn,
    getLastLaneUsed: () => lastLaneUsed,
    startSpellChannel,
    cancelSpellChannel,
    evaluateSpellCommit,
    getSpellEpoch: () => spellEpoch,
  };
}
