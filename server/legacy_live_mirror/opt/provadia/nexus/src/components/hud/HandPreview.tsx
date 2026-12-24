'use client';

/**
 * Skeletal tracking preview.
 *
 * Draws the live 21-point hand rig — never the camera image. Showing the video
 * feed would be a privacy liability and, more importantly, it would look like a
 * webcam app. Showing only the derived skeleton looks like an instrument, and
 * communicates exactly what the system actually perceives.
 *
 * Rendered on a raw canvas in its own rAF loop: at 30–60Hz this must never
 * touch React.
 */

import { memo, useEffect, useRef } from 'react';

import { HAND_CONNECTIONS, LM } from '@/core/gesture/landmarks';
import { live } from '@/stores/liveState';
import { useSystemStore } from '@/stores/useSystemStore';

const W = 132;
const H = 100;

export const HandPreview = memo(function HandPreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    let raf = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      /* ---- Frame reticle ---- */
      ctx.strokeStyle = 'rgba(90, 169, 255, 0.16)';
      ctx.lineWidth = 1;
      const inset = 4;
      const corner = 9;
      // Four corner brackets rather than a full box — lighter, more technical.
      const corners: [number, number, number, number][] = [
        [inset, inset, 1, 1],
        [W - inset, inset, -1, 1],
        [inset, H - inset, 1, -1],
        [W - inset, H - inset, -1, -1],
      ];
      for (const [cx, cy, sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + corner * sx, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + corner * sy);
        ctx.stroke();
      }

      const hand = live.primaryHand;
      const tracking = live.cursor.source === 'hand' && !!hand && hand.age > 0;

      if (!tracking || !hand) {
        /* "NO SIGNAL" used to cover two completely different situations: the
           camera pipeline not running at all, and the pipeline running fine but
           seeing no hands. Those need very different actions from the user, so
           they now read differently. */
        const status = useSystemStore.getState().trackerStatus;
        const [text, tone] =
          status === 'running'
            ? ['SHOW HANDS', 'rgba(120, 190, 255, 0.75)']
            : status === 'loading-model'
              ? ['LOADING MODEL', 'rgba(120, 190, 255, 0.75)']
              : status === 'requesting-camera'
                ? ['REQUESTING CAM', 'rgba(120, 190, 255, 0.75)']
                : status === 'denied'
                  ? ['CAMERA DENIED', 'rgba(255, 139, 61, 0.85)']
                  : status === 'error'
                    ? ['TRACKING FAULT', 'rgba(255, 139, 61, 0.85)']
                    : status === 'unsupported'
                      ? ['UNSUPPORTED', 'rgba(255, 139, 61, 0.85)']
                      : ['TRACKING OFF', 'rgba(91, 104, 125, 0.65)'];

        ctx.fillStyle = tone;
        ctx.font = "400 8px 'JetBrains Mono', ui-monospace, monospace";
        ctx.letterSpacing = '1.6px';
        const tw = ctx.measureText(text).width;
        ctx.fillText(text, (W - tw) / 2, H / 2 + 3);

        // Idle sweep so the panel never looks frozen.
        const t = performance.now() / 1000;
        const y = inset + ((Math.sin(t * 0.9) * 0.5 + 0.5) * (H - inset * 2));
        ctx.strokeStyle = 'rgba(90, 169, 255, 0.14)';
        ctx.beginPath();
        ctx.moveTo(inset, y);
        ctx.lineTo(W - inset, y);
        ctx.stroke();

        raf = requestAnimationFrame(draw);
        return;
      }

      // Landmarks are normalised image space; mirror x for a selfie view and
      // pad so fingertips never clip the frame edge.
      const px = (n: number) => (1 - n) * (W - 22) + 11;
      const py = (n: number) => n * (H - 22) + 11;

      const lms = hand.landmarks;
      const pinching = hand.isPinching;

      /* ---- Bones ---- */
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.strokeStyle = pinching ? 'rgba(184, 244, 255, 0.85)' : 'rgba(90, 169, 255, 0.55)';
      ctx.beginPath();
      for (const [a, b] of HAND_CONNECTIONS) {
        ctx.moveTo(px(lms[a].x), py(lms[a].y));
        ctx.lineTo(px(lms[b].x), py(lms[b].y));
      }
      ctx.stroke();

      /* ---- Joints ---- */
      for (let i = 0; i < lms.length; i++) {
        const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
        ctx.fillStyle = isTip ? 'rgba(234, 244, 255, 0.95)' : 'rgba(90, 169, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(px(lms[i].x), py(lms[i].y), isTip ? 1.9 : 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ---- Pinch indicator ---- */
      // A line between thumb and index that ignites on contact.
      const tx = px(lms[LM.THUMB_TIP].x);
      const ty = py(lms[LM.THUMB_TIP].y);
      const ix = px(lms[LM.INDEX_TIP].x);
      const iy = py(lms[LM.INDEX_TIP].y);

      ctx.strokeStyle = pinching ? 'rgba(255, 255, 255, 0.95)' : 'rgba(79, 214, 232, 0.3)';
      ctx.lineWidth = pinching ? 1.8 : 0.8;
      ctx.setLineDash(pinching ? [] : [2, 3]);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(ix, iy);
      ctx.stroke();
      ctx.setLineDash([]);

      if (pinching) {
        ctx.fillStyle = 'rgba(234, 244, 255, 0.9)';
        ctx.beginPath();
        ctx.arc((tx + ix) / 2, (ty + iy) / 2, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ---- Handedness tag ---- */
      ctx.fillStyle = 'rgba(90, 169, 255, 0.7)';
      ctx.font = "400 7px 'JetBrains Mono', ui-monospace, monospace";
      ctx.letterSpacing = '1.4px';
      ctx.fillText(hand.handedness.toUpperCase(), inset + 3, H - inset - 3);

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: W, height: H }}
      className="rounded-[2px] bg-void-abyss/50"
      aria-hidden
    />
  );
});
