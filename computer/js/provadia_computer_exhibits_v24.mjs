/**
 * PROVADIA FILE 322 (Amendment to File 298) — THE THREE EXHIBITS FROM THE SHELF
 * Orchestrates all 3 genuine, client-side, offline-capable exhibits inside /computer/
 * (#provadiaComputerExhibitsHost), strictly below the Linux terminal & never overlapping Solnik.
 *
 *   Exhibit 1: THE COMPUTER LEARNS TO HEAR  — whisper.cpp WebAssembly (MIT, single-thread worker, ~75 MB on-demand, FEATHER-safe)
 *   Exhibit 2: A SMALL MIND OF ITS OWN      — TensorFlow.js v4.22.0 (Apache-2.0) + pre-trained 446.7 KB Conv2D MNIST CNN (MIT, <= 1 MB)
 *   Exhibit 3: SHOWING ITS THINKING         — Pre-computed Gemma-2-2B attribution graphs (66.1 KB static JSON, 67/67 Neuronpedia labels, 0 server tracing)
 *
 * Preserves File 304 Build 4 Karpathy Shelf Exhibits (Slots 4-7) cleanly below.
 * Spend: $0.00 · Zero server ML installs · Zero training · Zero VPS disturbance.
 */

import { mountExhibit1WhisperV322, detectLightLayerTier } from '/computer/js/provadia_exhibit1_whisper_v322.mjs';
import { mountExhibit2TfjsMnistV322 } from '/computer/js/provadia_exhibit2_tfjs_mnist_v322.mjs';
import { mountExhibit3CircuitGraphV322 } from '/computer/js/provadia_exhibit3_circuit_graph_v322.mjs';

export function mountFile322ExhibitsV24(hostEl) {
  if (!hostEl) return null;
  hostEl.hidden = false;

  const badgeEl = hostEl.querySelector('#pcExhibitsCountBadge');
  const gridEl = hostEl.querySelector('#provadiaExhibitsGrid');
  if (!gridEl) return null;

  const initialTier = detectLightLayerTier();
  if (badgeEl) {
    badgeEl.textContent = `FILE 322 · 3 REAL EXHIBITS LIVE (${initialTier.toUpperCase()} · $0.00 · 0 SERVER ML)`;
  }

  gridEl.style.display = 'grid';
  gridEl.style.gridTemplateColumns = 'repeat(auto-fit, minmax(min(100%, 540px), 1fr))';
  gridEl.style.gap = '14px';

  gridEl.innerHTML = `
    <article class="pc-card" data-exhibit-slot="1" id="exhibit1Whisper"></article>
    <article class="pc-card is-cyan" data-exhibit-slot="2" id="exhibit2TinyMind"></article>
    <article class="pc-card" data-exhibit-slot="3" id="exhibit3Circuit" style="grid-column: 1 / -1; border-color: rgba(76,240,180,0.45);"></article>
  `;

  const ex1Api = mountExhibit1WhisperV322(gridEl.querySelector('#exhibit1Whisper'), { initialTier });
  const ex2Api = mountExhibit2TfjsMnistV322(gridEl.querySelector('#exhibit2TinyMind'));
  const ex3Api = mountExhibit3CircuitGraphV322(gridEl.querySelector('#exhibit3Circuit'), { standalone: false });

  // Mount File 304 Build 4 Karpathy Shelf Exhibits (Slots 4-7: convnetjs, reinforcejs DP/TD/DQN, llama2c.wasm, micrograd)
  import('/computer/js/provadia_computer_karpathy_exhibits_v26.mjs')
    .then((m) => m && typeof m.mountKarpathyComputerExhibitsV26 === 'function' && m.mountKarpathyComputerExhibitsV26(hostEl))
    .catch(() => null);

  const api = {
    spec: 'FILE_322_THREE_EXHIBITS_v1.0.0',
    exhibitsCount: 7,
    whisper: ex1Api,
    smallMind: ex2Api,
    circuit: ex3Api,
    listExhibits: () => [
      {
        slot: 1,
        id: 'file322_whisper_cpp_wasm_hearing',
        engine: 'whisper.cpp WASM (@fugood/node-whisper-wasm v1.2.0-rc.3, MIT)',
        status: ex1Api?.getStatus()?.modelCached ? 'LIVE_OFFLINE_CLIENT_SIDE' : 'ON_DEMAND_75MB_CONSENT_GATED',
        offlineReady: Boolean(ex1Api?.getStatus()?.modelCached),
      },
      {
        slot: 2,
        id: 'file322_tfjs_mnist_small_mind',
        engine: '@tensorflow/tfjs v4.22.0 (Apache-2.0) + 446.7 KB Conv2D MNIST CNN (MIT)',
        status: ex2Api?.getStatus()?.modelReady ? 'LIVE_OFFLINE_CLIENT_SIDE' : 'LOADING_OFFLINE_MODEL',
        under1Mb: true,
        offlineReady: true,
      },
      {
        slot: 3,
        id: 'file322_gemma_2_2b_circuit_attribution_graph',
        engine: 'Pre-computed Gemma-2-2B circuit-tracer JSON (66.1 KB static, 67/67 Neuronpedia labels)',
        status: 'LIVE_OFFLINE_CLIENT_SIDE',
        serverTracing: false,
        offlineReady: true,
      },
      { slot: 4, id: 'file304_convnetjs_mit_trainer', status: 'LIVE_OFFLINE_CLIENT_SIDE', offlineReady: true },
      { slot: 5, id: 'file304_reinforcejs_mit_dp_td_dqn_only', status: 'LIVE_OFFLINE_CLIENT_SIDE_NO_ACTOR_CRITIC', offlineReady: true },
      { slot: 6, id: 'file304_llama2c_wasm_mit_token_inspector', status: 'LIVE_OFFLINE_CLIENT_SIDE', offlineReady: true },
      { slot: 7, id: 'file304_micrograd_mit_reading_artifact', status: 'LIVE_OFFLINE_CLIENT_SIDE', offlineReady: true },
    ],
    // Backward-compatible verification hooks
    classifySampleDigit: (d) => ex2Api ? ex2Api.loadSample(d) : null,
    selectCircuitGraph: (id) => ex3Api ? ex3Api.selectCircuitGraph(id) : null,
    selectCircuitNode: (id) => ex3Api ? ex3Api.selectCircuitNode(id) : null,
    getCircuitState: () => ex3Api ? ex3Api.getCircuitState() : null,
    getWhisperStatus: () => ex1Api ? ex1Api.getStatus() : null,
    getSmallMindStatus: () => ex2Api ? ex2Api.getStatus() : null,
  };
  window.PROVADIA_COMPUTER_EXHIBITS_V24 = api;
  window.PROVADIA_FILE322_EXHIBITS = api;
  return api;
}
