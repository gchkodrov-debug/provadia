'use client';

/**
 * NEXUS — Assistant Bridge
 *
 * The Phase 2 counterpart to InputBridge: one frame-synced pass that samples
 * the audio analyser and eases the wake signal, so every consumer in the scene
 * reads identical values within a frame.
 *
 * Kept separate from InputBridge deliberately — Phase 1's input conditioning
 * has no business knowing the assistant exists, and this can be unmounted
 * wholesale if the AI layer is disabled.
 */

import { useFrame } from '@react-three/fiber';

import { getAudioEngine } from '@/core/audio/AudioEngine';
import { articulation } from '@/core/voice/articulation';
import { live } from '@/stores/liveState';
import { damp } from '@/core/animation/Spring';

export function AssistantBridge() {
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const audio = getAudioEngine();

    /* ---- Speech envelope ----
       Sampled once here; the presence orb, the holographic text, the figure's
       mouth and the post-processing all read the same number this frame.
       The studio voice is measured; the local voice, which never enters the
       audio graph, is inferred from the words the synthesiser reports. */
    if (audio.isVoiceActive) {
      live.assistant.level = audio.voiceLevel();
    } else {
      const inferred = articulation.level();
      live.assistant.level =
        inferred > 0 || articulation.active ? inferred : damp(live.assistant.level, 0, 8, dt);
    }

    /* ---- Wake glow ----
       Rises fast (the room should snap awake) and falls slowly (going back to
       sleep should feel like a sigh, not a switch). */
    const target = live.assistant.status === 'offline' ? 0 : 1;
    const rate = target > live.assistant.wake ? 5.5 : 1.6;
    live.assistant.wake = damp(live.assistant.wake, target, rate, dt);
  });

  return null;
}
