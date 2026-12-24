'use client';

/**
 * BOTTOM CENTRE — Assistant rail
 *
 * The conversational surface. Deliberately restrained: the *primary* display of
 * a response is the holographic text assembling in 3D space, and duplicating it
 * at full size in the DOM would fight it for attention.
 *
 * So this shows only what the 3D layer cannot:
 *   - the microphone, and whether it is hearing you
 *   - what NEXUS thinks you just said (live partial transcript)
 *   - what it is doing right now (status)
 *   - what it acted on (action chips) and where facts came from (sources)
 *
 * The response is captioned here, at the bottom, at a size that reads: the
 * particle text in the scene is a presence, not a page, and through the depth
 * of field and the bloom it was never reliably legible. This is where the
 * words are read; it doubles as the accessible transcript via aria-live.
 */

import { memo, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSnapshot } from 'valtio';

import type { AssistantStatus } from '@/core/ai/types';
import { live, observeLive } from '@/stores/liveState';
import { preferences, toggleVoiceMode } from '@/stores/preferences';
import { useAssistantStore } from '@/stores/useAssistantStore';
import { MicOrb } from './MicOrb';

/** How long the reply stays readable after the voice has finished. */
const CAPTION_LINGER_MS = 14_000;

const STATUS_LABEL: Record<AssistantStatus, string> = {
  offline: 'STANDBY',
  idle: 'READY',
  listening: 'LISTENING',
  thinking: 'THINKING',
  streaming: 'RESPONDING',
  speaking: 'SPEAKING',
  interrupted: 'INTERRUPTED',
};

const STATUS_COLOR: Record<AssistantStatus, string> = {
  offline: 'text-chrome-4',
  idle: 'text-chrome-2',
  listening: 'text-flux',
  thinking: 'text-holo',
  streaming: 'text-holo-bright',
  speaking: 'text-holo-bright',
  interrupted: 'text-alert',
};

interface AssistantRailProps {
  onWake: () => void;
  onInterrupt: () => void;
}

export const AssistantRail = memo(function AssistantRail({
  onWake,
  onInterrupt,
}: AssistantRailProps) {
  const awake = useAssistantStore((s) => s.awake);
  const status = useAssistantStore((s) => s.status);
  const partial = useAssistantStore((s) => s.partial);
  const actions = useAssistantStore((s) => s.lastActions);
  const sources = useAssistantStore((s) => s.sources);
  const error = useAssistantStore((s) => s.error);
  const micUnavailable = useAssistantStore((s) => s.micUnavailable);
  const degradedVoice = useAssistantStore((s) => s.degradedVoice);
  const groundingOffline = useAssistantStore((s) => s.groundingOffline);
  const { audio } = useSnapshot(preferences);

  /* Response text is sampled from liveState rather than subscribed per token —
     at 20Hz this reads as word-by-word without a render per delta. */
  const [caption, setCaption] = useState('');
  /** When the words last changed, so the caption can linger after the voice stops. */
  const [captionAt, setCaptionAt] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(
    () =>
      observeLive((l) => {
        setCaption((prev) => {
          if (prev !== l.assistant.text) setCaptionAt(performance.now());
          return l.assistant.text;
        });
      }, 20),
    [],
  );
  useEffect(() => {
    const t = window.setInterval(() => setNow(performance.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const busy = status === 'thinking' || status === 'streaming' || status === 'speaking';
  /* Shown while NEXUS is at work on a reply and for a while after it has
     finished, whether it was woken by voice or simply typed to. */
  const showCaption = !!caption && (busy || now - captionAt < CAPTION_LINGER_MS);

  return (
    <div className="pointer-events-none flex w-[min(820px,80vw)] flex-col items-center gap-2.5">
      {/* ---- Response caption ---- */}
      <AnimatePresence>
        {showCaption && (
          <motion.div
            initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-full"
          >
            <p
              className="line-clamp-3 rounded-lg bg-void-abyss/62 px-6 py-3 text-center text-[19px] font-normal leading-[1.45] tracking-[0.005em] text-chrome-white backdrop-blur-md"
              style={{
                textShadow: '0 1px 2px rgba(0,0,0,0.6), 0 0 18px rgba(90,169,255,0.18)',
                boxShadow: '0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.05)',
              }}
            >
              {caption}
              {status === 'streaming' && (
                <span className="ml-1 inline-block h-4 w-[2px] translate-y-[2px] animate-blink bg-holo align-middle" />
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Sources ---- */}
      <AnimatePresence>
        {awake && sources.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-[3px] bg-void-abyss/55 px-3 py-1 backdrop-blur-sm"
          >
            <span className="value-mono text-nano tracking-[0.18em] text-chrome-4">GROUNDED</span>
            {sources.slice(0, 3).map((s) => (
              <a
                key={s.uri}
                href={s.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring value-mono max-w-[190px] truncate text-nano tracking-[0.08em] text-holo/70 underline-offset-2 transition-colors hover:text-holo-bright hover:underline"
              >
                {s.title}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Action chips ---- */}
      <AnimatePresence>
        {actions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="flex flex-wrap items-center justify-center gap-1.5"
          >
            {actions.map((action, i) => (
              <motion.span
                key={`${action}-${i}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-[2px] border border-holo/25 bg-holo/[0.07] px-2 py-1 value-mono text-nano tracking-[0.14em] text-holo-bright"
              >
                {action.toUpperCase()}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Main bar ----
          Backed rather than floating: this sits directly over expanded card
          content, and unbacked micro-type on a lit holographic surface is
          unreadable. */}
      <div className="hud-panel pointer-events-auto flex items-center gap-3 rounded-[3px] px-3 py-2">
        <MicOrb
          status={status}
          awake={awake}
          disabled={micUnavailable}
          onClick={() => (busy ? onInterrupt() : onWake())}
        />

        <div className="flex min-w-[190px] flex-col justify-center">
          <div className="flex items-center gap-2">
            <span
              className={`value-mono text-nano tracking-[0.26em] ${STATUS_COLOR[status]} ${
                busy ? 'animate-breathe' : ''
              }`}
            >
              {STATUS_LABEL[status]}
            </span>
            {/* Fidelity vs latency. Measured: studio ≈ 3.4s to first word,
                instant ≈ 0.15s. Neither is right for every situation, so it is
                one click away rather than buried. */}
            <button
              type="button"
              onClick={toggleVoiceMode}
              title={
                audio.voiceMode === 'studio'
                  ? 'Gemini voice — better quality, ~3.4s before it starts speaking. Click for instant.'
                  : 'Local voice — starts instantly, lower fidelity. Click for studio quality.'
              }
              className={`focus-ring value-mono rounded-[2px] border px-1.5 py-px text-nano tracking-[0.14em] transition-colors ${
                audio.voiceMode === 'studio'
                  ? 'border-holo/30 text-holo/80 hover:border-holo/60'
                  : 'border-chrome-5 text-chrome-3 hover:text-chrome-2'
              }`}
            >
              {audio.voiceMode === 'studio' ? 'STUDIO' : 'INSTANT'}
            </button>

            {degradedVoice && audio.voiceMode === 'studio' && (
              <span
                className="value-mono text-nano tracking-[0.14em] text-alert/70"
                title="Gemini TTS unavailable — using the local synthesiser"
              >
                TTS OFFLINE
              </span>
            )}
            {groundingOffline && (
              <span
                className="value-mono text-nano tracking-[0.14em] text-alert/70"
                title="Live web search is out of quota; answers come from model knowledge only"
              >
                NO GROUNDING
              </span>
            )}
          </div>

          {/* Live transcript / hint */}
          <div className="mt-0.5 h-[15px] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={
                  error
                    ? 'error'
                    : partial
                      ? 'partial'
                      : awake
                        ? 'awake'
                        : micUnavailable
                          ? 'nomic'
                          : 'asleep'
                }
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.7 }}
                className={`block truncate text-tiny ${
                  error ? 'text-alert' : partial ? 'text-chrome-white' : 'text-chrome-4'
                }`}
              >
                {error
                  ? error
                  : partial
                    ? partial
                    : awake
                      ? 'Speak, or say a command'
                      : micUnavailable
                        ? 'Microphone unavailable — click to type'
                        : 'Say “Nexus” · draw a circle · or click'}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Accessible transcript. The visual channel is particles in 3D space,
          which is entirely invisible to assistive technology. */}
      <p aria-live="polite" aria-atomic="false" className="sr-only">
        {status === 'listening' && partial ? `You said: ${partial}. ` : ''}
        {caption}
      </p>
    </div>
  );
});
