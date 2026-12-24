'use client';

/**
 * NEXUS — HUD Root
 *
 * Four corners, one centre strip, and a full-bleed atmospheric overlay.
 *
 * The whole layer is `pointer-events-none` by default. The scene is the
 * interface; the HUD is instrumentation laid over it, and it must never
 * intercept a gesture. Individual controls opt back in explicitly.
 */

import { memo } from 'react';
import { motion } from 'framer-motion';
import { useSnapshot } from 'valtio';

import { AssistantConsole } from './AssistantConsole';
import { AssistantRail } from './AssistantRail';
import { ChronoPanel } from './ChronoPanel';
import { EmbodimentOverlay } from './EmbodimentOverlay';
import { EmbodimentPanels } from './EmbodimentPanels';
import { FocusStrip } from './FocusStrip';
import { GesturePanel } from './GesturePanel';
import { LogPanel } from './LogPanel';
import { ScriptedShowcase } from './ScriptedShowcase';
import { StatusPanel } from './StatusPanel';
import { SystemOverlay } from './SystemOverlay';
import { AudioToggle } from './AudioToggle';
import { MotionToggle } from './MotionToggle';
import { SetupButton } from './SetupButton';
import { ModeButton } from './ModeButton';
import { WorldSwitcher } from './WorldSwitcher';
import { preferences } from '@/stores/preferences';
import { useAssistantStore } from '@/stores/useAssistantStore';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';
import { useShowcaseStore } from '@/stores/useShowcaseStore';
import { panelEntrance } from '@/config/motion';

interface HudRootProps {
  onWake: () => void;
  onInterrupt: () => void;
  onSubmit: (text: string) => void;
}

export const HudRoot = memo(function HudRoot({ onWake, onInterrupt, onSubmit }: HudRootProps) {
  // While the assistant is engaged the focus strip is noise — the module it
  // names is already the subject of the conversation.
  const awake = useAssistantStore((s) => s.awake);
  /* While the interface is a body, the instrumentation steps back: the
     corners dim rather than vanish, so the room still reads as a system. */
  const embodied = useEmbodimentStore((s) => s.active);
  /* A scripted stage is given the same room. */
  const staged = useShowcaseStore((s) => s.spec !== null);
  useSnapshot(preferences);

  const cornerClass =
    embodied || staged
      ? 'opacity-25 transition-opacity duration-1000'
      : 'transition-opacity duration-700';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      <SystemOverlay />
      <EmbodimentOverlay />

      {/* Top left — diagnostics */}
      <div className={`absolute left-5 top-5 ${cornerClass}`}>
        <StatusPanel />
      </div>

      {/* Top right — chrono */}
      <div className={`absolute right-5 top-5 flex flex-col items-end gap-2 ${cornerClass}`}>
        <ChronoPanel />
        <div className="flex items-center gap-2">
          <ModeButton />
          <SetupButton />
          <MotionToggle />
          <AudioToggle />
        </div>
        <WorldSwitcher />
      </div>

      {/* Bottom left — log */}
      <div className={`absolute bottom-5 left-5 ${cornerClass}`}>
        <LogPanel />
      </div>

      {/* Bottom right — gesture engine */}
      <div className={`absolute bottom-5 right-5 ${cornerClass}`}>
        <GesturePanel />
      </div>

      {/* Right — what the figure is presenting */}
      {embodied && <EmbodimentPanels />}

      {/* What a scripted moment has staged: names, a line, panels */}
      <ScriptedShowcase />

      {/* Bottom centre — the conversational column.
          Assistant rail sits above the focus strip so the two never overlap,
          and the console slots between them when opened. */}
      <motion.div
        {...panelEntrance('assistant', 'down')}
        className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
      >
        <AssistantRail onWake={onWake} onInterrupt={onInterrupt} />
        <AssistantConsole onSubmit={onSubmit} onWake={onWake} />
        <div
          className={
            awake || embodied
              ? 'pointer-events-none opacity-0 transition-opacity duration-500'
              : 'transition-opacity duration-500'
          }
        >
          <FocusStrip />
        </div>
      </motion.div>
    </div>
  );
});
