'use client';

/**
 * NEXUS — Assistant Orchestrator
 *
 * The turn loop. Everything else in the AI layer is a component this composes:
 *
 *   wake  ->  listen  ->  stream  ->  [tools]  ->  speak
 *                ^                                    |
 *                +------------- barge-in -------------+
 *
 * Three things here are worth reading closely:
 *
 *  1. TOOL ROUNDS. Gemini may answer, or call tools, or both. When it calls
 *     tools without speaking, we execute them and run a second pass so it can
 *     narrate the result. Bounded to two rounds — an unbounded loop with a
 *     model that keeps calling tools is an infinite spend.
 *
 *  2. INTERRUPTION. Barge-in must kill the network request AND the audio AND
 *     annotate history, in that order, within one frame. Anything less and the
 *     assistant talks over the user.
 *
 *  3. STREAMING TEXT lands in `liveState` (per-frame, for the 3D compositor)
 *     and in the store on a throttle (for the DOM). Never per-token into React.
 *
 * And one thing that deliberately bypasses the model: the two EMBODIMENT
 * commands. "Transform into a human shape" has a fixed reply and a fixed
 * effect, and the beat between saying it and the room beginning to dim has to
 * be a breath rather than a network round-trip. They are matched locally,
 * acted on immediately, and recorded into the model's history so the
 * conversation stays coherent.
 *
 * SCRIPTED MOMENTS bypass it the same way. A line that has to land verbatim
 * on a beat — for a recording, a demo — is matched locally, staged, and
 * spoken from here (see `core/ai/scripted.ts`). Nothing is scripted unless a
 * local, git-ignored script file says so.
 */

import { setTurnUtterance } from '@/core/ai/turn';
import { matchLaunchCommand, matchQuickCommand } from '@/core/assistant/quick';
import { useCallback, useEffect, useRef } from 'react';

import { MODULES, getModule } from '@/config/modules';
import { ConversationMemory } from '@/core/ai/ConversationMemory';
import { contextualModule, executeCommand } from '@/core/ai/CommandRouter';
import { assistantContext, executeAssistantCommand, executePending } from '@/core/ai/AssistantCommands';
import { knowledgeBlock, loadKnowledge, noteUtterance, stageFor } from '@/core/ai/knowledge';
import { loadScriptedMoments, matchScripted, type ScriptedMoment } from '@/core/ai/scripted';
import { appInventory, appInventoryOverflow, useDesktopStore } from '@/stores/useDesktopStore';
import { describeError, streamChat } from '@/core/ai/GeminiStream';
import type { AssistantContext, GeminiContent } from '@/core/ai/types';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { matchEmbodimentIntent } from '@/core/embodiment/intent';
import { beginEmbodiment } from '@/core/embodiment/timeline';
import type { EmbodimentForm } from '@/core/embodiment/types';
import { SpeechRecognizer } from '@/core/voice/SpeechRecognizer';
import { SentenceStream } from '@/core/voice/sentences';
import { VoiceOutput } from '@/core/voice/VoiceOutput';
import { deriveFace } from '@/core/data/derive';
import { live, resetAssistantTurn } from '@/stores/liveState';
import { useDataStore } from '@/stores/useDataStore';
import { useAssistantStore } from '@/stores/useAssistantStore';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';
import { useShowcaseStore } from '@/stores/useShowcaseStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { usePendingStore } from '@/stores/usePendingStore';
import { useAssistantDataStore } from '@/stores/useAssistantDataStore';
import { preferences } from '@/stores/preferences';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { useSystemStore } from '@/stores/useSystemStore';

/**
 * Max tool → narrate rounds per user turn — a guard against loops, not a
 * budget. A routine is "run it", its steps, then the confirmation; Gemini
 * issues the steps together, but local models tend to take one per round.
 */
const MAX_TOOL_ROUNDS = 5;
/** HUD text update interval. The 3D layer reads liveState uncapped. */
const TEXT_THROTTLE_MS = 60;
/** Auto-sleep after this long with no interaction. */
const IDLE_SLEEP_MS = 45_000;

/** The fixed lines of the transformation. Part of the choreography. */
const LINES = {
  toHuman: 'Understood. Give me a moment.',
  toSpatial: 'Returning to spatial mode.',
  alreadyHuman: 'I am already in human form.',
  alreadySpatial: 'I am already in spatial mode.',
  arrived: "I'm here.",
  offer: 'How can I help?',
  restored: 'Spatial mode restored.',
} as const;

/** "2026-10-23T16:05:00+05:30" — local wall-clock time with its UTC offset. */
const localIsoWithOffset = (d = new Date()) => {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  const local = new Date(d.getTime() + off * 60_000).toISOString().slice(0, 19);
  return `${local}${sign}${pad(off / 60)}:${pad(off % 60)}`;
};

/** The words of the latest user turn — drives which memories are relevant. */
let lastUtterance = '';

/**
 * Have the server load the local model now (see /api/chat/warm), at most once
 * a minute: on arming, and on "Nexus", so it loads while the user is still
 * speaking rather than after.
 */
let lastWarm = 0;
const warmBrain = () => {
  const { engine } = useSettingsStore.getState().settings.brain;
  if ((engine !== 'local' && engine !== 'auto') || Date.now() - lastWarm < 60_000) return;
  lastWarm = Date.now();
  void fetch('/api/chat/warm', { method: 'POST' }).catch(() => {});
};

const buildContext = (): AssistantContext => {
  const desktop = useDesktopStore.getState();
  const interaction = useInteractionStore.getState();
  const system = useSystemStore.getState();
  const embodiment = useEmbodimentStore.getState();

  const focusedId = MODULES[interaction.focusIndex]?.id ?? MODULES[0].id;
  const focused = getModule(focusedId);
  const now = new Date();

  // The subject of "this" is the expanded module if there is one.
  const subjectId = interaction.expandedId ?? focusedId;
  const data = useDataStore.getState();
  const envelope = data.get(subjectId);
  const face = deriveFace(subjectId, envelope);

  const unconfigured = MODULES.filter(
    (m) => data.get(m.id).status === 'unconfigured',
  ).map((m) => m.label);

  return {
    focusedModule: focusedId,
    focusedLabel: focused.label,
    expandedModule: interaction.expandedId,
    selectedModule: interaction.selectedId,
    frozen: interaction.frozen,
    inputMode: system.inputMode,
    qualityTier: system.tier,
    fps: system.fps,
    // Real values from the live feed, falling back to the card's static shape
    // only before the first fetch resolves.
    focusedStats: (face?.stats ?? getModule(subjectId).stats).map((s) => ({
      label: s.label,
      value: s.value,
      warn: s.warn,
    })),
    focusedHeadline: face?.headline,
    focusedSource: envelope.status === 'ready' ? envelope.source : undefined,
    focusedAgeSeconds:
      envelope.fetchedAt && envelope.status === 'ready'
        ? Math.round((Date.now() - envelope.fetchedAt) / 1000)
        : null,
    unconfiguredModules: unconfigured,
    localTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    localDate: now.toDateString(),
    installedApps: desktop.status === 'ready' ? appInventory(desktop.apps) : undefined,
    installedAppsMore: desktop.status === 'ready' ? appInventoryOverflow(desktop.apps) : undefined,
    desktopUnavailable: desktop.status === 'ready' ? undefined : (desktop.reason ?? undefined),
    form: embodiment.form,
    formPhase: embodiment.phase,
    knowledge: knowledgeBlock(),
    userName: useSettingsStore.getState().settings.profile.name || undefined,
    localIso: localIsoWithOffset(now),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    appMode: preferences.app.mode,
    personal: assistantContext(lastUtterance),
    desktopPlatform: desktop.status === 'ready' ? (desktop.platform ?? undefined) : undefined,
  };
};

export function useAssistant() {
  const memory = useRef<ConversationMemory>(null as unknown as ConversationMemory);
  const recognizer = useRef<SpeechRecognizer | null>(null);
  const voice = useRef<VoiceOutput | null>(null);
  const sentences = useRef(new SentenceStream());
  const abort = useRef<AbortController | null>(null);

  const busy = useRef(false);
  const modelTurnId = useRef<string | null>(null);
  const lastTextFlush = useRef(0);
  const idleTimer = useRef(0);
  /** A scripted line waiting for its beat. */
  const scriptTimer = useRef(0);
  /** Late-bound handles, for callbacks that must call ones declared after them. */
  const changeFormRef = useRef<((form: EmbodimentForm, utterance?: string) => void) | null>(null);
  const answerLocallyRef = useRef<((utterance: string, reply: string) => void) | null>(null);

  if (!memory.current) memory.current = new ConversationMemory();

  /* ---------------------------------------------------------------- */
  /* Wake / sleep                                                      */
  /* ---------------------------------------------------------------- */

  const scheduleSleep = useCallback(() => {
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      const store = useAssistantStore.getState();
      if (!store.awake) return;
      if (store.status === 'thinking' || store.status === 'streaming' || store.status === 'speaking') {
        scheduleSleep();
        return;
      }
      sleep();
    }, IDLE_SLEEP_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sleep = useCallback(() => {
    const store = useAssistantStore.getState();
    if (!store.awake) return;

    window.clearTimeout(idleTimer.current);
    abort.current?.abort();
    voice.current?.stop();

    store.setAwake(false);
    store.setStatus('offline');
    store.setPartial('');
    recognizer.current?.setMode('wake');

    useSystemStore.getState().pushLog('COGNITION', 'Assistant standby', 'info');
  }, []);

  const wake = useCallback(
    (source: 'voice' | 'gesture' | 'manual', immediateCommand?: string) => {
      const store = useAssistantStore.getState();

      if (!store.awake) {
        warmBrain();
        store.setAwake(true, source);
        store.setStatus('listening');
        getAudioEngine().play('acquire');
        live.pulse.strength = 1;
        useSystemStore.getState().pushLog(
          'COGNITION',
          `WAKE · ${source.toUpperCase()}`,
          'gesture',
        );
      }

      recognizer.current?.setMode('command');
      scheduleSleep();

      // "Nexus, open stocks" — the command arrived in the same breath.
      if (immediateCommand && immediateCommand.trim().length > 2) {
        void submit(immediateCommand.trim());
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [scheduleSleep],
  );

  /* ---------------------------------------------------------------- */
  /* Speaking outside a model turn                                     */
  /* ---------------------------------------------------------------- */

  /**
   * Say something NEXUS decided to say itself — "I'm here" when the form
   * completes. Goes through the same voice pipeline and the same holographic
   * text as a model reply, so it looks and sounds like NEXUS rather than a
   * system notification.
   *
   * Appends to the sentence list rather than resetting it: the 3D compositor
   * consumes by index and only re-syncs when the list is empty, so a reset
   * followed immediately by a push would leave the line unrendered.
   */
  const say = useCallback((text: string) => {
    live.assistant.text = text;
    live.assistant.sentences = [...live.assistant.sentences, text];
    voice.current?.speak(text);
  }, []);

  /* ---------------------------------------------------------------- */
  /* Interruption                                                      */
  /* ---------------------------------------------------------------- */

  const interrupt = useCallback(() => {
    const store = useAssistantStore.getState();
    const wasSpeaking = voice.current?.speaking;
    const inFlight = busy.current;

    if (!wasSpeaking && !inFlight) return;

    // Order matters: kill audio first so the room goes quiet immediately,
    // then the network so no further tokens arrive.
    voice.current?.stop();
    abort.current?.abort();
    abort.current = null;
    window.clearTimeout(scriptTimer.current);

    // Tell the model it was cut off, so follow-ups make sense.
    memory.current.markInterrupted(voice.current?.spoken ?? '');

    if (modelTurnId.current) {
      store.finishModelTurn(modelTurnId.current, { interrupted: true });
      modelTurnId.current = null;
    }

    busy.current = false;
    store.setStatus('interrupted');
    getAudioEngine().play('collapse');
    useSystemStore.getState().pushLog('COGNITION', 'INTERRUPTED', 'warn');

    // Drop straight back to listening — the user is mid-sentence.
    window.setTimeout(() => {
      const s = useAssistantStore.getState();
      if (s.awake && s.status === 'interrupted') s.setStatus('listening');
    }, 380);
  }, []);

  /* ---------------------------------------------------------------- */
  /* Embodiment                                                        */
  /* ---------------------------------------------------------------- */

  /**
   * Change form without a model round-trip.
   *
   * Records both sides of the exchange into the transcript and the model's
   * history, so a later "why did you do that" has something to refer to.
   */
  const changeForm = useCallback(
    (form: EmbodimentForm, utterance?: string) => {
      const store = useAssistantStore.getState();

      /* The human form lives in the 3-D environment. From Assistant mode,
         bring the environment up first and transform once it has mounted. */
      if (preferences.app.mode === 'assistant') {
        if (form === 'spatial') {
          answerLocallyRef.current?.(utterance ?? 'Return to spatial mode', 'I am in Assistant mode — there is no figure to dissolve.');
          return;
        }
        preferences.app.mode = 'immersive';
        window.setTimeout(() => changeFormRef.current?.(form, utterance), 2600);
        return;
      }

      if (busy.current || voice.current?.speaking) {
        voice.current?.stop();
        abort.current?.abort();
        abort.current = null;
        busy.current = false;
        if (modelTurnId.current) {
          store.finishModelTurn(modelTurnId.current, { interrupted: true });
          modelTurnId.current = null;
        }
      }
      window.clearTimeout(scriptTimer.current);
      // Whatever a script staged belongs to the interface that is dissolving.
      useShowcaseStore.getState().dismiss();

      if (utterance) {
        store.beginUserTurn(utterance);
        memory.current.addUser(utterance);
      }

      const result = beginEmbodiment(form);
      const line =
        form === 'human'
          ? result.started
            ? LINES.toHuman
            : LINES.alreadyHuman
          : result.started
            ? LINES.toSpatial
            : LINES.alreadySpatial;

      sentences.current.reset();
      voice.current?.beginTurn();

      const id = store.beginModelTurn();
      store.updateModelTurn(id, line);
      store.finishModelTurn(id);
      memory.current.addModelTurn({ role: 'model', parts: [{ text: line }] });
      if (result.started) store.pushAction(form === 'human' ? 'Human form' : 'Spatial mode');

      say(line);
      scheduleSleep();
    },
    [say, scheduleSleep],
  );

  changeFormRef.current = changeForm;

  /** Keyboard / UI toggle between the two forms. */
  const toggleForm = useCallback(() => {
    const form = useEmbodimentStore.getState().form;
    changeForm(form === 'human' ? 'spatial' : 'human');
  }, [changeForm]);

  /* The lines NEXUS speaks on its own when the transformation lands. */
  useEffect(
    () =>
      useEmbodimentStore.subscribe(
        (s) => s.phase,
        (phase, previous) => {
          if (phase === 'NEXUS_HUMANOID_ACTIVE') {
            window.setTimeout(() => {
              if (useEmbodimentStore.getState().phase !== 'NEXUS_HUMANOID_ACTIVE') return;
              say(LINES.arrived);
            }, 400);
            window.setTimeout(() => {
              if (useEmbodimentStore.getState().phase !== 'NEXUS_HUMANOID_ACTIVE') return;
              say(LINES.offer);
            }, 2400);
          } else if (phase === 'NEXUS_NORMAL' && previous === 'NEXUS_RETURNING') {
            say(LINES.restored);
          }
        },
      ),
    [say],
  );

  /* ---------------------------------------------------------------- */
  /* Turn execution                                                    */
  /* ---------------------------------------------------------------- */

  const runStream = useCallback(
    async (round: number): Promise<void> => {
      const store = useAssistantStore.getState();
      const controller = new AbortController();
      abort.current = controller;

      let text = '';
      let sawText = false;
      const toolResponses: { name: string; response: Record<string, unknown>; id?: string }[] = [];

      /* Desktop commands hit AppleScript and can take seconds. Awaiting them
         inside the stream dispatcher would stall token delivery, so they run
         concurrently and are joined once the stream closes — before anything
         reads `toolResponses`. */
      const pendingTools: Promise<void>[] = [];

      if (!modelTurnId.current) modelTurnId.current = store.beginModelTurn();
      const turnId = modelTurnId.current;

      await streamChat(
        {
          contents: memory.current.history,
          context: buildContext(),
          // Grounding only on the first pass — the follow-up narrates tool
          // results and re-running search there wastes a second lookup.
          enableSearch: round === 0,
          signal: controller.signal,
        },
        {
          onText: (delta) => {
            sawText = true;
            text += delta;

            // Per-frame consumers (3D particle text) read this directly.
            live.assistant.text = text;

            if (useAssistantStore.getState().status === 'thinking') {
              useAssistantStore.getState().setStatus('streaming');
            }

            // Speak as soon as a sentence closes — this is what makes speech
            // begin before generation finishes.
            for (const sentence of sentences.current.push(delta)) {
              live.assistant.sentences = [...live.assistant.sentences, sentence];
              voice.current?.speak(sentence);
            }

            // Throttled into React for the DOM caption.
            const now = performance.now();
            if (now - lastTextFlush.current > TEXT_THROTTLE_MS) {
              lastTextFlush.current = now;
              useAssistantStore.getState().updateModelTurn(turnId, text);
            }
          },

          onTool: (name, args) => {
            pendingTools.push(
              executeCommand(name, args).then((result) => {
                toolResponses.push({ name, response: result.data });
                useAssistantStore.getState().pushAction(result.summary);
                scheduleSleep();
              }),
            );
          },

          onSources: (sources) => useAssistantStore.getState().setSources(sources),

          onNotice: (kind, message) => {
            if (kind === 'grounding-unavailable') {
              useAssistantStore.getState().setGroundingOffline(true);
              useSystemStore.getState().pushLog('COGNITION', 'Grounding offline', 'warn');
            } else {
              useSystemStore.getState().pushLog('COGNITION', message.slice(0, 60), 'warn');
            }
          },

          // Append the model turn verbatim so thoughtSignatures round-trip.
          onTurn: (content: GeminiContent) => memory.current.addModelTurn(content),

          onError: (message, code) => {
            const spoken = describeError(message, code);
            useAssistantStore.getState().setError(spoken);
            useSystemStore.getState().pushLog('COGNITION', message.slice(0, 60), 'warn');
            if (!sawText) {
              live.assistant.text = spoken;
              voice.current?.speak(spoken);
            }
          },
        },
      );

      // Join any in-flight desktop commands before their results are read.
      if (pendingTools.length) await Promise.allSettled(pendingTools);

      if (controller.signal.aborted) return;

      // Flush the tail of the sentence buffer.
      const tail = sentences.current.flush();
      if (tail) {
        live.assistant.sentences = [...live.assistant.sentences, tail];
        voice.current?.speak(tail);
      }

      useAssistantStore.getState().updateModelTurn(turnId, text);

      /* ---- Tool round ----
         If the model acted but did not speak, feed the results back so it can
         narrate what happened. If it already spoke, its confirmation stands. */
      if (toolResponses.length && !sawText && round < MAX_TOOL_ROUNDS) {
        memory.current.addToolResponses(toolResponses);
        await runStream(round + 1);
        return;
      }

      if (toolResponses.length && sawText) {
        // Keep history coherent: the model turn contained calls, so their
        // responses must follow even though we are not asking for more output.
        memory.current.addToolResponses(toolResponses);
      }
    },
    [scheduleSleep],
  );

  /* ---------------------------------------------------------------- */
  /* Scripted moments                                                  */
  /* ---------------------------------------------------------------- */

  /**
   * Say a scripted line — verbatim, on its beat, with its stage.
   *
   * Runs the same bookkeeping as a model turn (transcript, history, sentence
   * split, voice) without the model, so from the outside it is
   * indistinguishable from a reply that happened to be exactly right.
   */
  const runScripted = useCallback(
    (moment: ScriptedMoment, utterance: string) => {
      const store = useAssistantStore.getState();

      if (busy.current || voice.current?.speaking) {
        voice.current?.stop();
        abort.current?.abort();
        abort.current = null;
        if (modelTurnId.current) {
          store.finishModelTurn(modelTurnId.current, { interrupted: true });
          modelTurnId.current = null;
        }
      }
      window.clearTimeout(scriptTimer.current);

      store.beginUserTurn(utterance);
      store.clearActions();
      store.setStatus('thinking');
      store.setPartial('');
      memory.current.addUser(utterance);

      resetAssistantTurn();
      sentences.current.reset();
      voice.current?.beginTurn();

      getAudioEngine().play('select');
      useSystemStore.getState().pushLog('COGNITION', `QUERY · ${utterance.slice(0, 40)}`, 'gesture');

      /* The stage goes up first; the line lands on it. A moment with no stage
         of its own leaves the current one in place. */
      if (moment.show) {
        if (moment.show.panels) useEmbodimentStore.getState().clearPanels();
        useShowcaseStore.getState().present(moment.show);
      }

      if (moment.open) {
        useShowcaseStore.getState().flare();
        void executeCommand('open_website', { target: moment.open }).then((result) => {
          useAssistantStore.getState().pushAction(result.summary);
        });
      }

      const turnId = store.beginModelTurn();
      modelTurnId.current = turnId;
      // Busy until the line is spoken, so an interruption during the wait
      // cancels it exactly as it would cancel a request in flight.
      busy.current = true;

      const speak = () => {
        busy.current = false;
        scriptTimer.current = 0;
        const s = useAssistantStore.getState();

        s.updateModelTurn(turnId, moment.say);
        s.finishModelTurn(turnId);
        modelTurnId.current = null;
        memory.current.addModelTurn({ role: 'model', parts: [{ text: moment.say }] });

        // Sentence by sentence, as a streamed reply would be: the holographic
        // text assembles per sentence and the voice pipelines them.
        const parts = sentences.current.push(`${moment.say} `);
        const tail = sentences.current.flush();
        if (tail) parts.push(tail);
        live.assistant.text = moment.say;
        for (const part of parts) {
          live.assistant.sentences = [...live.assistant.sentences, part];
          voice.current?.speak(part);
        }

        if (s.awake && s.status !== 'interrupted') {
          s.setStatus(voice.current?.speaking ? 'speaking' : 'listening');
        }
        scheduleSleep();
      };

      if (moment.sayAfter) scriptTimer.current = window.setTimeout(speak, moment.sayAfter);
      else speak();
    },
    [scheduleSleep],
  );

  /** Speak a line NEXUS decided itself, recorded as a full exchange. */
  const answerLocally = useCallback(
    (utterance: string, reply: string) => {
      const store = useAssistantStore.getState();
      store.beginUserTurn(utterance);
      memory.current.addUser(utterance);
      resetAssistantTurn();
      sentences.current.reset();
      voice.current?.beginTurn();
      const id = store.beginModelTurn();
      store.updateModelTurn(id, reply);
      store.finishModelTurn(id);
      memory.current.addModelTurn({ role: 'model', parts: [{ text: reply }] });
      say(reply);
      scheduleSleep();
    },
    [say, scheduleSleep],
  );

  answerLocallyRef.current = answerLocally;

  const submit = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean) return;

      lastUtterance = clean;

      setTurnUtterance(clean);
      usePendingStore.getState().noteUserTurn();

      /* ---- A staged action waiting on a yes ----
         Answered here, not by the model: "yes" sends exactly what is on
         screen, "no" drops it. Anything else is a new request and the staged
         action simply waits (or expires). */
      const staged = usePendingStore.getState().live();
      if (staged) {
        if (/^(yes|yeah|yep|yup|sure|ok(ay)?|send( it)?|confirm(ed)?|go ahead|do it|please do)\b[\s.!,]*(send( it)?|please)?[\s.!]*$/i.test(clean)) {
          const r = await executePending(staged);
          answerLocally(clean, r.ok ? `${r.summary}.` : `I couldn't send it: ${r.summary}`);
          return;
        }
        if (/^(no|nope|cancel|don'?t( send)?|stop|never ?mind|forget it)\b/i.test(clean)) {
          usePendingStore.getState().clear();
          answerLocally(clean, "Okay, I won't send it.");
          return;
        }
      }

      /* ---- Explicit personal commands ----
         "Remember that …", "remind me in N minutes to …": unambiguous, so
         they don't wait on — or depend on — the model. See core/assistant/quick.ts. */
      const quick = matchQuickCommand(clean);
      if (quick) {
        const r =
          quick.kind === 'remember'
            ? await executeAssistantCommand('remember', { fact: quick.text })
            : await executeAssistantCommand('set_reminder', { text: quick.text, in_minutes: quick.inMinutes });
        if (r) {
          answerLocally(clean, r.ok ? (quick.kind === 'remember' ? "Got it — I'll remember that." : `${r.summary}.`) : r.summary);
          return;
        }
      }

      /* ---- "Open <installed app>" ----
         Launched directly when the words name an installed app outright; a
         small local model too often says it opened the app without doing so.
         See matchLaunchCommand. */
      const desktop = useDesktopStore.getState();
      if (desktop.status === 'ready') {
        const reserved = new Set([
          ...MODULES.flatMap((m) => [m.id, m.label.toLowerCase()]),
          ...useSettingsStore.getState().settings.routines.map((r) => r.name.toLowerCase()),
        ]);
        const app = matchLaunchCommand(clean, desktop.apps, desktop.platform === 'win32', reserved);
        if (app) {
          useSystemStore.getState().pushLog('COGNITION', `QUERY · ${clean.slice(0, 40)}`, 'gesture');
          const r = await executeCommand('launch_application', { application: app });
          answerLocally(clean, r.ok ? `Opening ${app}.` : r.summary);
          return;
        }
      }

      /* ---- Embodiment fast path ----
         Deterministic, immediate, and spoken from here. See the header. */
      const intent = matchEmbodimentIntent(clean);
      if (intent) {
        useSystemStore.getState().pushLog('COGNITION', `QUERY · ${clean.slice(0, 40)}`, 'gesture');
        changeForm(intent, clean);
        return;
      }

      /* ---- Scripted fast path ---- */
      const scripted = matchScripted(clean);
      if (scripted) {
        runScripted(scripted, clean);
        return;
      }

      // A new utterance always supersedes whatever is in flight.
      if (busy.current || voice.current?.speaking) {
        voice.current?.stop();
        abort.current?.abort();
      }
      window.clearTimeout(scriptTimer.current);
      // A real question takes the stage back from whatever a script left up.
      useShowcaseStore.getState().dismiss();

      /* ---- Local knowledge ----
         A subject the operator supplied material for: it is attached to this
         turn's context (and the next few), and its stage — a logo at the top,
         images beside the scene — goes up while NEXUS speaks about it. */
      for (const topic of noteUtterance(clean)) {
        const stage = stageFor(topic);
        if (stage) useShowcaseStore.getState().present(stage);
      }

      busy.current = true;
      const store = useAssistantStore.getState();

      store.beginUserTurn(clean);
      store.clearActions();
      store.setStatus('thinking');
      store.setPartial('');

      resetAssistantTurn();
      sentences.current.reset();
      voice.current?.beginTurn();
      memory.current.addUser(clean);
      modelTurnId.current = null;

      getAudioEngine().play('select');
      useSystemStore.getState().pushLog('COGNITION', `QUERY · ${clean.slice(0, 40)}`, 'gesture');

      try {
        await runStream(0);
      } finally {
        busy.current = false;
        abort.current = null;

        if (modelTurnId.current) {
          useAssistantStore.getState().finishModelTurn(modelTurnId.current);
          modelTurnId.current = null;
        }

        const s = useAssistantStore.getState();
        if (s.awake && s.status !== 'interrupted') {
          s.setStatus(voice.current?.speaking ? 'speaking' : 'listening');
        }
        scheduleSleep();
      }
    },
    [changeForm, runScripted, runStream, scheduleSleep, answerLocally],
  );

  /* ---------------------------------------------------------------- */
  /* Wiring                                                            */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const store = useAssistantStore.getState();

    /* ---- Local script and reference material, if there are any ---- */
    void loadScriptedMoments();
    void loadKnowledge();
    /* ---- What NEXUS remembers, contacts and reminders ---- */
    void useAssistantDataStore.getState().load();

    /* ---- Voice output ---- */
    voice.current = new VoiceOutput({
      onSpeakingChange: (speaking) => {
        recognizer.current?.setSelfSpeaking(speaking);
        const s = useAssistantStore.getState();
        if (!s.awake) return;
        if (speaking) s.setStatus('speaking');
        else if (s.status === 'speaking') s.setStatus('listening');
      },
      onDegraded: () => {
        useAssistantStore.getState().setDegradedVoice(true);
        useSystemStore.getState().pushLog('AUDIO', 'TTS degraded — using local voice', 'warn');
      },
    });

    /* ---- Speech recognition ---- */
    if (!SpeechRecognizer.isSupported()) {
      store.setMicUnavailable(true);
      useSystemStore.getState().pushLog('COGNITION', 'Speech recognition unsupported', 'warn');
    } else {
      recognizer.current = new SpeechRecognizer({
        onWake: (rest) => wake('voice', rest),
        onPartial: (text) => {
          const s = useAssistantStore.getState();
          s.setPartial(text);
          if (s.status === 'listening' || s.status === 'interrupted') scheduleSleep();
        },
        onFinal: (text) => void submit(text),
        onBargeIn: interrupt,
        isEcho: (text) => voice.current?.isEcho(text) ?? false,
        onError: (error, fatal) => {
          if (fatal) {
            useAssistantStore.getState().setMicUnavailable(true);
            useSystemStore.getState().pushLog('COGNITION', `Mic denied (${error})`, 'warn');
          } else if (error === 'busy') {
            useSystemStore.getState().pushLog('COGNITION', 'Mic busy — speech recognition in use elsewhere (another tab?)', 'warn');
          } else if (error === 'network' || error === 'audio-capture') {
            useSystemStore.getState().pushLog('COGNITION', `Mic error (${error})`, 'warn');
          }
        },
        onClaim: (owned) => {
          useSystemStore
            .getState()
            .pushLog('COGNITION', owned ? 'Listening for "Nexus" in this tab' : 'Listening moved to another NEXUS tab', owned ? 'ok' : 'info');
        },
      });
    }

    return () => {
      window.clearTimeout(idleTimer.current);
      window.clearTimeout(scriptTimer.current);
      abort.current?.abort();
      voice.current?.dispose();
      recognizer.current?.dispose();
      voice.current = null;
      recognizer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Begin passive wake-word listening. Requires a user gesture upstream. */
  const arm = useCallback(() => {
    warmBrain();
    if (!recognizer.current) return false;
    recognizer.current.setMode('wake');
    useSystemStore.getState().pushLog('COGNITION', 'Listening for "Nexus"', 'ok');
    return true;
  }, []);

  const disarm = useCallback(() => {
    recognizer.current?.setMode('off');
    sleep();
  }, [sleep]);

  return { wake, sleep, submit, interrupt, arm, disarm, say, toggleForm, answerLocally };
}
