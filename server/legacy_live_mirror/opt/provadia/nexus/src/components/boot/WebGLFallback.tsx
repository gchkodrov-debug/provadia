'use client';

/**
 * Graceful degradation when WebGL is unavailable.
 *
 * Rather than an error page, NEXUS renders a static schematic of the interface
 * it *would* have shown: the ring, the slots, the module list. The design
 * language survives even when the renderer does not — which is the whole point
 * of a fallback.
 */

import { motion } from 'framer-motion';

import { MODULES } from '@/config/modules';
import type { Capabilities } from '@/core/rendering/capabilities';

interface WebGLFallbackProps {
  capabilities: Capabilities | null;
}

export function WebGLFallback({ capabilities }: WebGLFallbackProps) {
  const radius = 168;

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-void-abyss px-6">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 45%, rgba(26,76,156,0.14), transparent 70%)',
        }}
      />

      {/* Static schematic of the carousel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative mb-10 size-[400px] max-w-[80vw]"
      >
        <div className="absolute inset-0 rounded-full border border-holo/10" />
        <div className="absolute inset-[12%] rounded-full border border-dashed border-holo/[0.08]" />

        {MODULES.map((m, i) => {
          const angle = (i / MODULES.length) * Math.PI * 2 - Math.PI / 2;
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.06, duration: 0.5 }}
              className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
              style={{
                transform: `translate(calc(-50% + ${Math.cos(angle) * radius}px), calc(-50% + ${
                  Math.sin(angle) * radius
                }px))`,
              }}
            >
              <span
                className="block size-8 rounded-[3px] border"
                style={{ borderColor: `${m.accent}55`, background: `${m.accent}0d` }}
              />
              <span className="value-mono text-nano tracking-[0.14em] text-chrome-4">
                {m.label}
              </span>
            </motion.div>
          );
        })}

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-[34px] font-light tracking-[0.24em] text-chrome-2">NEXUS</div>
          <div className="value-mono text-nano tracking-[0.3em] text-chrome-4">SCHEMATIC</div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.7 }}
        className="relative max-w-[440px] text-center"
      >
        <h1 className="mb-3 text-[15px] font-medium tracking-[0.14em] text-chrome-white">
          SPATIAL RENDERER UNAVAILABLE
        </h1>
        <p className="text-tiny leading-relaxed text-chrome-3">
          NEXUS requires WebGL to render its environment. Your browser reported{' '}
          <span className="text-alert">
            {capabilities?.webgl === false ? 'no WebGL context' : 'a limited context'}
          </span>
          . Enable hardware acceleration, update your graphics drivers, or open NEXUS in a
          Chromium-based browser.
        </p>

        <div className="mt-6 flex items-center justify-center gap-4">
          <span className="value-mono text-nano tracking-[0.16em] text-chrome-4">
            GPU · {capabilities?.gpu ?? 'UNKNOWN'}
          </span>
          <span className="h-2.5 w-px bg-chrome-5" />
          <span className="value-mono text-nano tracking-[0.16em] text-chrome-4">
            {capabilities?.cores ?? '—'} CORES
          </span>
        </div>
      </motion.div>
    </div>
  );
}
