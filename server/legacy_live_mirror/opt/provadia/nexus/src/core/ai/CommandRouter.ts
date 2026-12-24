/**
 * NEXUS — Command Router
 *
 * Executes Gemini tool calls against the Phase 1 stores.
 *
 * This is the only file where the AI layer touches the interaction layer, and
 * it does so exclusively through the public store API — the same surface the
 * gesture bindings use. A voice command and a hand gesture therefore travel
 * identical paths and cannot produce divergent state.
 *
 * Every command returns a structured result which is fed back to Gemini as a
 * functionResponse, so the model can confirm what actually happened rather than
 * assuming its call succeeded.
 */

import {
  resolvePersonalSite,
  resolveSite,
  type ControlResult,
  type IdentityContext,
} from '@/config/desktop';
import { githubUser } from '@/stores/useSettingsStore';
import type { InstagramData } from '@/core/data/types';
import { MODULES, getModule, type ModuleId } from '@/config/modules';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { beginEmbodiment } from '@/core/embodiment/timeline';
import { beginCinematic } from '@/core/scene/cinematic';
import { deriveFace } from '@/core/data/derive';
import { live } from '@/stores/liveState';
import { preferences } from '@/stores/preferences';
import { useDataStore } from '@/stores/useDataStore';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';
import { useEnvironmentStore } from '@/stores/useEnvironmentStore';
import { ENVIRONMENTS, ENVIRONMENT_LIST, type EnvironmentId } from '@/config/environments';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { useSystemStore } from '@/stores/useSystemStore';
import type { QualityTier } from '@/config/quality';
import type { CommandResult } from './types';
import { executeAssistantCommand } from './AssistantCommands';

const isModuleId = (v: unknown): v is ModuleId =>
  typeof v === 'string' && MODULES.some((m) => m.id === v);

/**
 * Shrink a payload before it goes to the model.
 *
 * Full payloads carry long price series, 60 calendar events and 24 articles.
 * That is thousands of tokens of mostly-redundant numbers, and it pushes the
 * genuinely useful fields out of the model's attention. Arrays are capped and
 * long series dropped — the headline stats already summarise them.
 */
const trimForModel = (value: unknown, depth = 0): unknown => {
  if (Array.isArray(value)) {
    // A long run of plain numbers is a chart series; the model does not need it.
    if (value.length > 12 && value.every((v) => typeof v === 'number')) {
      return `[${value.length} data points]`;
    }
    return value.slice(0, 8).map((v) => trimForModel(v, depth + 1));
  }

  if (value && typeof value === 'object') {
    if (depth > 3) return '…';
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === 'series' || k === 'activity' || k === 'spectrum') continue;
      out[k] = trimForModel(v, depth + 1);
    }
    return out;
  }

  if (typeof value === 'number') return Math.round(value * 100) / 100;
  return value;
};

/**
 * Who the user is, according to the live feeds.
 *
 * Deliberately derived rather than configured: the Instagram handle is whatever
 * the current access token actually resolves to. If the token is regenerated
 * for a different account, every "my …" destination follows it automatically
 * instead of silently pointing at the old profile.
 */
const identity = (): IdentityContext => {
  const envelope = useDataStore.getState().get('instagram');
  const data = envelope.status === 'ready' ? (envelope.data as InstagramData | null) : null;
  return { instagram: data?.username, github: githubUser() };
};

/**
 * Call the local desktop bridge.
 *
 * Never throws: the assistant is mid-sentence when these run, and an
 * unhandled rejection would kill the response stream. Every failure —
 * bridge disabled, app missing, AppleScript refused — comes back as a
 * structured result the model can read out and act on.
 */
const desktop = async (
  endpoint: string,
  body: Record<string, unknown>,
): Promise<ControlResult> => {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = (await res.json().catch(() => null)) as ControlResult | null;
    if (json && typeof json.ok === 'boolean') return json;
    return { ok: false, summary: `Desktop bridge returned ${res.status}` };
  } catch (err) {
    return { ok: false, summary: (err as Error).message || 'Desktop bridge unreachable' };
  }
};

const fail = (summary: string): CommandResult => ({
  summary,
  data: { ok: false, error: summary },
  ok: false,
});

/**
 * Resolve a module reference from the model.
 *
 * Gemini occasionally passes a label ("Markets") or a colloquial name
 * ("instagram" for SOCIAL) rather than the canonical id. Rather than failing
 * the call and burning a round trip, we resolve loosely — the enum in the tool
 * schema handles the common case, this handles the rest.
 */
const resolveModule = (raw: unknown): ModuleId | null => {
  if (isModuleId(raw)) return raw;
  if (typeof raw !== 'string') return null;

  const needle = raw.trim().toLowerCase();
  const byLabel = MODULES.find(
    (m) => m.label.toLowerCase() === needle || m.id.toLowerCase() === needle,
  );
  if (byLabel) return byLabel.id;

  const partial = MODULES.find(
    (m) => m.label.toLowerCase().includes(needle) || needle.includes(m.id),
  );
  return partial?.id ?? null;
};

const indexOfModule = (id: ModuleId) => MODULES.findIndex((m) => m.id === id);

/** The module the user means when they say "this". */
export const contextualModule = (): ModuleId => {
  const store = useInteractionStore.getState();
  return store.expandedId ?? MODULES[store.focusIndex]?.id ?? MODULES[0].id;
};

/**
 * While NEXUS is a figure there is no ring. Opening or reading a module
 * presents it as a panel beside the figure instead — the request is honoured,
 * just in the form the room currently has. Only rotation has no equivalent.
 */
/* With no ring on screen — human form, or Assistant mode — modules are
   presented as panels instead of opened in place. */
const embodied = () => live.embodiment.active || preferences.app.mode === 'assistant';

const presentBeside = (id: ModuleId): CommandResult => {
  const module = getModule(id);
  useEmbodimentStore.getState().showPanel(id);
  void useDataStore.getState().refresh(id);
  getAudioEngine().play('select');
  live.pulse.strength = 0.5;
  useSystemStore.getState().pushLog('COGNITION', `PRESENT · ${module.label}`, 'gesture');

  const envelope = useDataStore.getState().get(id);
  const face = deriveFace(id, envelope);
  return {
    summary: `Presented ${module.label}`,
    ok: true,
    data: {
      ok: true,
      module: id,
      label: module.label,
      presentedAs: 'panel beside the figure',
      state: envelope.status,
      headline: face?.headline,
      summaryStats: face?.stats,
      note: 'Presented as a panel beside you. Confirm in a few words; quote figures only if asked.',
    },
  };
};

export const executeCommand = async (
  name: string,
  args: Record<string, unknown>,
): Promise<CommandResult> => {
  const interaction = useInteractionStore.getState();
  const system = useSystemStore.getState();
  const audio = getAudioEngine();

  switch (name) {
    /* ---------------- Open (focus + expand) ---------------- */
    case 'open_module': {
      const id = resolveModule(args.module);
      if (!id) return fail(`Unknown module: ${String(args.module)}`);
      if (embodied()) return presentBeside(id);

      const module = getModule(id);
      const targetIndex = indexOfModule(id);

      /* Turn the ring immediately, but defer the expand.
         `beginCinematic` opens the card at the end of its TARGETING phase, so
         the user sees the room choose the module before it commits — the whole
         point of the sequence. If the cinematic is cancelled or interrupted it
         still fires the commit, so the request can never be silently dropped. */
      interaction.snapTo(targetIndex);
      beginCinematic(targetIndex, () => {
        useInteractionStore.getState().expand(id);
        getAudioEngine().play('expand');
        live.pulse.strength = 0.85;
      });

      audio.play('select');
      system.pushLog('COGNITION', `PRESENTING · ${module.label}`, 'gesture');

      const envelope = useDataStore.getState().get(id);
      const face = deriveFace(id, envelope);

      return {
        summary: `Opened ${module.label}`,
        ok: true,
        data: {
          ok: true,
          module: id,
          label: module.label,
          descriptor: module.descriptor,
          dataSource: envelope.source || 'local',
          state: envelope.status,
          headline: face?.headline,
          summaryStats: face?.stats,
          setup: envelope.setupHint,
          note:
            envelope.status === 'ready'
              ? `Live data from ${envelope.source}. Confirm the action in a few words; only quote figures if asked.`
              : envelope.status === 'unconfigured'
                ? 'Opened, but this integration is not connected. Mention that briefly.'
                : 'Opened; its feed is still loading.',
        },
      };
    }

    /* ---------------- Focus only ---------------- */
    case 'focus_module': {
      const id = resolveModule(args.module);
      if (!id) return fail(`Unknown module: ${String(args.module)}`);
      if (embodied()) return presentBeside(id);

      const module = getModule(id);
      interaction.collapse();
      interaction.snapTo(indexOfModule(id));
      audio.play('rotate');
      live.pulse.strength = 0.5;

      system.pushLog('COGNITION', `FOCUS · ${module.label}`, 'gesture');
      return {
        summary: `Focused ${module.label}`,
        ok: true,
        data: { ok: true, module: id, label: module.label, stats: module.stats },
      };
    }

    /* ---------------- Collapse ---------------- */
    case 'collapse_module': {
      if (embodied()) {
        const had = useEmbodimentStore.getState().panels.length;
        useEmbodimentStore.getState().clearPanels();
        if (had) audio.play('collapse');
        return {
          summary: had ? 'Dismissed the panel' : 'Nothing was open',
          ok: true,
          data: { ok: true, wasOpen: had > 0 },
        };
      }

      const open = interaction.expandedId;
      if (!open) {
        return { summary: 'Nothing was open', ok: true, data: { ok: true, wasOpen: false } };
      }
      interaction.collapse();
      audio.play('collapse');
      live.pulse.strength = 0.45;
      system.pushLog('COGNITION', `COLLAPSE · ${open.toUpperCase()}`, 'gesture');
      return { summary: `Collapsed ${open}`, ok: true, data: { ok: true, wasOpen: true } };
    }

    /* ---------------- Rotate ---------------- */
    case 'rotate_carousel': {
      if (embodied()) {
        return fail(
          'NEXUS is in human form; there is no ring to rotate. Ask for a module by name and it will be presented beside the figure.',
        );
      }

      const direction = args.direction === 'right' ? -1 : 1;
      const requested = Number(args.steps ?? 1);
      // Guard against a hallucinated "rotate 400 times".
      const steps = Math.max(1, Math.min(MODULES.length, Math.round(requested) || 1));

      for (let i = 0; i < steps; i++) interaction.rotate(direction as 1 | -1);
      audio.play('rotate');
      live.pulse.strength = 0.55;

      const nowFocused = MODULES[useInteractionStore.getState().focusIndex];
      system.pushLog('COGNITION', `ROTATE ${args.direction} ×${steps}`, 'gesture');
      return {
        summary: `Rotated ${args.direction} ${steps}×`,
        ok: true,
        data: { ok: true, steps, focusedModule: nowFocused.id, focusedLabel: nowFocused.label },
      };
    }

    /* ---------------- Read telemetry ----------------
       Phase 3: this returns the module's ACTUAL feed payload, not a summary of
       a static table. The model gets the same numbers the user is looking at,
       with provenance and age attached so it can qualify them honestly. */
    case 'read_module': {
      // "this" / "that" resolve to whatever is in front of the user.
      const id = resolveModule(args.module) ?? contextualModule();
      const module = getModule(id);
      const state = useInteractionStore.getState();
      const envelope = useDataStore.getState().get(id);

      system.pushLog('COGNITION', `READ · ${module.label}`, 'info');

      /* Asked about while embodied: the card pops up beside the figure so the
         user can read what the answer is drawn from. */
      if (embodied()) presentBeside(id);

      const base = {
        module: module.id,
        label: module.label,
        descriptor: module.descriptor,
        isExpanded: state.expandedId === module.id,
        isFocused: MODULES[state.focusIndex]?.id === module.id,
        dataSource: envelope.source || 'local',
        dataAgeSeconds: envelope.fetchedAt
          ? Math.round((Date.now() - envelope.fetchedAt) / 1000)
          : null,
      };

      if (envelope.status === 'unconfigured') {
        return {
          summary: `${module.label} not connected`,
          ok: true,
          data: {
            ...base,
            ok: false,
            state: 'not_connected',
            setup: envelope.setupHint,
            note:
              'This integration needs credentials the user has not supplied. Tell them plainly that it is not connected and what it needs. Do NOT invent figures for it.',
          },
        };
      }

      if (envelope.status === 'error') {
        return {
          summary: `${module.label} feed error`,
          ok: true,
          data: {
            ...base,
            ok: false,
            state: 'error',
            error: envelope.error,
            note: 'The live feed failed. Say so briefly. Do NOT invent figures.',
          },
        };
      }

      if (envelope.status !== 'ready' || !envelope.data) {
        return {
          summary: `${module.label} still loading`,
          ok: true,
          data: { ...base, ok: false, state: 'loading', note: 'Data is still arriving.' },
        };
      }

      const face = deriveFace(id, envelope);

      return {
        summary: `Read ${module.label}`,
        ok: true,
        data: {
          ...base,
          ok: true,
          state: 'live',
          headline: face?.headline,
          summaryStats: face?.stats,
          // The full payload. Gemini is good at reading structured data, and
          // truncating it here is what forces vague answers.
          payload: trimForModel(envelope.data),
          note: `These are real values from ${envelope.source}, ${base.dataAgeSeconds}s old. Quote them precisely.`,
        },
      };
    }

    /* ---------------- Freeze ---------------- */
    case 'freeze_motion': {
      const enabled = args.enabled !== false;
      live.frozen = enabled;
      interaction.setFrozen(enabled);
      audio.play(enabled ? 'freeze' : 'resume');
      system.pushLog('COGNITION', enabled ? 'MOTION HOLD' : 'MOTION RESUMED', enabled ? 'warn' : 'ok');
      return {
        summary: enabled ? 'Motion frozen' : 'Motion resumed',
        ok: true,
        data: { ok: true, frozen: enabled },
      };
    }

    /* ---------------- Module index ---------------- */
    case 'open_module_index': {
      const open = args.open !== false;
      preferences.hud.indexOpen = open;
      audio.play('select');
      system.pushLog('COGNITION', open ? 'INDEX OPEN' : 'INDEX CLOSED', 'info');
      return {
        summary: open ? 'Opened module index' : 'Closed module index',
        ok: true,
        data: {
          ok: true,
          open,
          modules: MODULES.map((m) => ({ id: m.id, label: m.label, status: m.status })),
        },
      };
    }

    /* ---------------- Embodiment (Phase 7) ----------------
       The whole interface becomes a human figure, or returns from one. The
       controller owns the sequence; this only asks for a form and tells the
       model exactly what to say, because the confirmation line is part of the
       choreography rather than something to improvise. */
    case 'transform_form': {
      const form = args.form === 'human' ? 'human' : args.form === 'spatial' ? 'spatial' : null;
      if (!form) return fail('form must be "human" or "spatial"');

      const result = beginEmbodiment(form);

      if (!result.started) {
        const already = form === 'human' ? 'Already in human form' : 'Already in spatial mode';
        return {
          summary: already,
          ok: true,
          data: { ok: true, form, changed: false, note: `${already}. Say so in a few words.` },
        };
      }

      system.pushLog('COGNITION', form === 'human' ? 'FORM · HUMAN' : 'FORM · SPATIAL', 'gesture');

      return {
        summary: form === 'human' ? 'Transforming into human form' : 'Returning to spatial mode',
        ok: true,
        data: {
          ok: true,
          form,
          changed: true,
          note:
            form === 'human'
              ? 'Reply with exactly: "Understood. Give me a moment." and nothing else. The transformation takes about eleven seconds; you will speak again when it completes.'
              : 'Reply with exactly: "Returning to spatial mode." and nothing else.',
        },
      };
    }

    /* ---------------- External ---------------- */
    /* ---------------- Desktop bridge ----------------
       These three reach past the browser onto the actual machine. They go
       through the local API rather than `window.open` because only the server
       can talk to macOS — and because the server is where the allowlist,
       loopback check and shell-free execution live. */
    case 'open_website': {
      const target = String(args.target ?? '').trim();
      if (!target) return fail('No target supplied');

      /* Personal destinations first. The Instagram handle is read from the live
         feed rather than configuration, so "my reels" follows whichever account
         the current token authorises. */
      const url = resolvePersonalSite(target, identity()) ?? resolveSite(target);

      /* Prefer the real browser: "open YouTube" should put YouTube on the
         user's screen, not in a tab behind the NEXUS window. If the bridge is
         off, fall back to `window.open` so the command still does something
         useful rather than erroring. */
      /* Send the resolved URL, not the raw phrase. Only the client knows the
         live Instagram handle, so asking the server to resolve "my reels" would
         fall through to a web search for the literal words. */
      const bridged = await desktop('/api/system/launch', {
        kind: 'site',
        target: url,
        newWindow: preferences.browser.newWindow,
        // The model forwards the user's own words ("the big screen"); the
        // server parses them. Falls back to the standing preference.
        screen: typeof args.screen === 'string' ? args.screen : preferences.browser.screen,
      });

      if (!bridged.ok) {
        window.open(url, '_blank', 'noopener,noreferrer');
        audio.play('select');
        system.pushLog('COGNITION', `WEB · ${url}`, 'info');
        return { summary: `Opened ${url} in a new tab`, ok: true, data: { ok: true, url } };
      }

      audio.play('select');
      live.pulse.strength = 0.5;
      system.pushLog('DESKTOP', `WEB · ${url}`, 'ok');
      return { summary: bridged.summary, ok: true, data: { ok: true, url } };
    }

    case 'launch_application': {
      const application = String(args.application ?? '').trim();
      if (!application) return fail('No application supplied');

      const result = await desktop('/api/system/launch', { kind: 'app', target: application });

      if (!result.ok) {
        system.pushLog('DESKTOP', `LAUNCH FAILED · ${application}`, 'warn');
        return fail(result.summary);
      }

      audio.play('expand');
      live.pulse.strength = 0.75;
      system.pushLog('DESKTOP', `LAUNCH · ${result.value ?? application}`, 'ok');
      return { summary: result.summary, ok: true, data: { ok: true, app: result.value } };
    }

    case 'control_system': {
      const action = String(args.action ?? '').trim();
      if (!action) return fail('No action supplied');

      const result = await desktop('/api/system/control', {
        action,
        level: typeof args.level === 'number' ? args.level : undefined,
        app: typeof args.app === 'string' ? args.app : undefined,
        text: typeof args.text === 'string' ? args.text : undefined,
        title: typeof args.title === 'string' ? args.title : undefined,
        due: typeof args.due === 'string' ? args.due : undefined,
        enabled: typeof args.enabled === 'boolean' ? args.enabled : undefined,
      });

      if (!result.ok) {
        system.pushLog('DESKTOP', `${action.toUpperCase()} · ${result.summary}`, 'warn');
        return fail(result.summary);
      }

      audio.play(action.startsWith('volume') || action.startsWith('media') ? 'rotate' : 'select');
      live.pulse.strength = 0.5;
      system.pushLog('DESKTOP', `${action.toUpperCase()} · ${result.summary}`, 'ok');

      /* `value` carries the payload the model needs to answer with — clipboard
         contents, the now-playing track, the capture path. Without it the model
         can only say "done", which is a worse answer than the truth. */
      return {
        summary: result.summary,
        ok: true,
        data: { ok: true, result: result.summary, value: result.value },
      };
    }

    case 'set_environment': {
      const raw = String(args.environment ?? '').toLowerCase();
      const match =
        ENVIRONMENT_LIST.find((e) => e.id === raw) ??
        ENVIRONMENT_LIST.find((e) => e.label.toLowerCase().includes(raw)) ??
        ENVIRONMENT_LIST.find((e) => raw.includes(e.id));

      if (!match) return fail(`Unknown environment: ${raw}`);

      useEnvironmentStore.getState().setWorld(match.id as EnvironmentId, 'assistant');
      system.pushLog('WORLD', `${match.label} — requested`, 'gesture');

      return {
        summary: `World → ${match.label}`,
        ok: true,
        data: {
          ok: true,
          environment: match.id,
          label: match.label,
          descriptor: match.descriptor,
          note: 'The room is morphing now. Confirm in a few words; do not describe the transition.',
        },
      };
    }

    /* ---------------- Quality ---------------- */
    case 'set_quality': {
      const tier = String(args.tier ?? 'auto');
      if (tier === 'auto') {
        system.setAutoQuality(true);
        system.pushLog('COGNITION', 'QUALITY · ADAPTIVE', 'ok');
        return { summary: 'Quality set to adaptive', ok: true, data: { ok: true, tier: 'auto' } };
      }

      const valid: QualityTier[] = ['ultra', 'high', 'balanced', 'efficient'];
      if (!valid.includes(tier as QualityTier)) return fail(`Unknown quality tier: ${tier}`);

      system.setAutoQuality(false);
      system.setTier(tier as QualityTier);
      system.pushLog('COGNITION', `QUALITY · ${tier.toUpperCase()}`, 'ok');
      return { summary: `Quality set to ${tier}`, ok: true, data: { ok: true, tier } };
    }

    default:
      // Personal-assistant tools: memory, reminders, briefing, messaging, music, routines.
      return (await executeAssistantCommand(name, args)) ?? fail(`Unknown command: ${name}`);
  }
};
