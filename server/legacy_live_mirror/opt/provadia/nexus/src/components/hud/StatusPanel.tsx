'use client';

/**
 * TOP LEFT — System Status · FPS · Tracking · GPU
 *
 * The diagnostic corner. Values here are read straight from the system store,
 * which is updated at 4Hz by the frame monitor — deliberately slow enough to be
 * readable, fast enough to be honest.
 */

import { memo } from 'react';
import { motion } from 'framer-motion';

import { QUALITY_PROFILES } from '@/config/quality';
import { live } from '@/stores/liveState';
import { useAssistantStore } from '@/stores/useAssistantStore';
import { useSystemStore } from '@/stores/useSystemStore';
import { Divider, Label, Meter, Panel, Row, StatusDot, type Tone } from './primitives';
import { panelEntrance } from '@/config/motion';

const trackingLabel: Record<string, { text: string; tone: Tone }> = {
  idle: { text: 'STANDBY', tone: 'muted' },
  'requesting-camera': { text: 'REQUESTING', tone: 'active' },
  'loading-model': { text: 'LOADING', tone: 'active' },
  running: { text: 'LOCKED', tone: 'active' },
  denied: { text: 'DENIED', tone: 'warn' },
  error: { text: 'FAULT', tone: 'warn' },
  unsupported: { text: 'N/A', tone: 'warn' },
};

export const StatusPanel = memo(function StatusPanel() {
  const fps = useSystemStore((s) => s.fps);
  const frameTime = useSystemStore((s) => s.frameTime);
  const tier = useSystemStore((s) => s.tier);
  const capabilities = useSystemStore((s) => s.capabilities);
  const trackerStatus = useSystemStore((s) => s.trackerStatus);
  const handsVisible = useSystemStore((s) => s.handsVisible);
  const inferenceMs = useSystemStore((s) => s.inferenceMs);
  const drawCalls = useSystemStore((s) => s.drawCalls);
  const inputMode = useSystemStore((s) => s.inputMode);
  const assistantStatus = useAssistantStore((s) => s.status);
  const assistantAwake = useAssistantStore((s) => s.awake);

  const track = trackingLabel[trackerStatus] ?? trackingLabel.idle;

  // 60fps is the target; the meter is scaled to it rather than to some
  // theoretical maximum, so "full" genuinely means "on budget".
  const fpsRatio = Math.min(1, fps / 60);
  /* Judged against what the frame governor is asking for: a settled room
     paced to 30 fps on purpose is healthy, not struggling. (Read at render —
     the panel re-renders whenever the measured rate changes.) */
  const target = live.render.targetFps || 60;
  const fpsTone: Tone =
    fps >= target * 0.92 ? (target >= 55 ? 'active' : 'default') : fps >= target * 0.63 ? 'default' : 'warn';

  return (
    <motion.div
      {...panelEntrance('status', 'left')}
      className="pointer-events-none w-[224px]"
    >
      <Panel corner="tl">
        {/* Identity */}
        <div className="mb-2.5 flex items-center gap-2">
          <StatusDot tone={fpsTone} pulse />
          <span className="value-mono text-tiny font-medium tracking-[0.22em] text-chrome-white">
            NEXUS
          </span>
          <span className="ml-auto label-micro text-holo/70">v1.0</span>
        </div>

        <Divider className="mb-2.5" />

        {/* Render */}
        <div className="space-y-1.5">
          <Row label="STATUS" value="OPERATIONAL" tone="active" />
          <Row label="FRAME" value={fps} suffix="FPS" tone={fpsTone} />
          <div className="pt-0.5">
            <Meter value={fpsRatio} tone={fpsTone} segments={18} />
          </div>
          <Row label="LATENCY" value={frameTime.toFixed(1)} suffix="MS" tone="muted" />
          <Row label="QUALITY" value={QUALITY_PROFILES[tier].label} tone="default" />
          <Row label="DRAWS" value={drawCalls} tone="muted" />
        </div>

        <Divider className="my-2.5" />

        {/* Tracking */}
        <div className="space-y-1.5">
          <Row label="TRACKING" value={track.text} tone={track.tone} />
          <Row
            label="HANDS"
            value={`${handsVisible}/2`}
            tone={handsVisible > 0 ? 'active' : 'muted'}
          />
          <Row
            label="INFER"
            value={inferenceMs > 0 ? inferenceMs.toFixed(1) : '—'}
            suffix={inferenceMs > 0 ? 'MS' : undefined}
            tone="muted"
          />
          <Row
            label="INPUT"
            value={inputMode === 'gesture' ? 'SPATIAL' : 'POINTER'}
            tone={inputMode === 'gesture' ? 'active' : 'warn'}
          />
        </div>

        <Divider className="my-2.5" />

        {/* Cognition */}
        <div className="space-y-1.5">
          <Row
            label="COGNITION"
            value={assistantStatus.toUpperCase()}
            tone={
              assistantStatus === 'interrupted'
                ? 'warn'
                : assistantAwake
                  ? 'active'
                  : 'muted'
            }
          />
        </div>

        <Divider className="my-2.5" />

        {/* GPU */}
        <div className="space-y-1">
          <Label>GPU</Label>
          <div className="value-mono text-nano leading-tight text-chrome-2">
            {capabilities?.gpu ?? 'PROBING…'}
          </div>
          <div className="flex items-center gap-1.5 pt-0.5">
            <StatusDot tone={capabilities?.webgl2 ? 'active' : 'warn'} />
            <span className="label-micro">
              {capabilities?.webgl2 ? 'WEBGL 2' : capabilities?.webgl ? 'WEBGL 1' : 'NO CONTEXT'}
            </span>
            <span className="ml-auto label-micro">
              {capabilities?.cores ?? '—'}C · {capabilities?.memory ?? '—'}GB
            </span>
          </div>
        </div>
      </Panel>
    </motion.div>
  );
});
