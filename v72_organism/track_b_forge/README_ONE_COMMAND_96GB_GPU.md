# PROVADIA v72.0.0 — 24-Hour Heavyweight `Qwen3-30B-A3B` (`RTX PRO 6000 96GB` GPU) One-Command Training Bundle

**Production Credit:** A PROVADIA Production.  
**Default Heavyweight Model Preset:** `MODEL_PRESET="qwen3-30b-a3b-moe"` (`Qwen/Qwen3-30B-A3B`, `Apache-2.0`, `30.5B` 128-Expert Sparse-MoE, `3.3B` active)  
**Target Shared Engineering Sync Desk Folder ID:** `1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`  
**Post-GPU Hostinger Continual Brain:** `10,016`-Bit Self-Growing HDC Cortex + RFC-6962 Verified-Episode Replay Journal (`$0.00/mo` CPU continual learning)

## 24-Hour 3-Stage Anti-Overfit GPU Schedule (~22–24 Hours Total)

1. **Stage A (~2.5–3.0 hrs) — Clean 3-Epoch NF4/bf16 QLoRA SFT with Validation Early-Stopping Guard:**
   - Trains rank-64 NF4/bf16 QLoRA adapters across `provadia_living_organism_master_corpus.jsonl` (`--epochs 3.0`) with `EarlyStoppingCallback(patience=2, threshold=0.002)`, `load_best_model_at_end=True`, `lora_dropout=0.05`, `weight_decay=0.02`, and `neftune_noise_alpha=5.0` so the model never memorizes or overfits static text.
2. **Stage B (~3.5–4.0 hrs) — Execution-Verified Synthetic Self-Play (`100% PASS` Trajectories Only):**
   - Runs `scripts/generate_stage_b_verified_self_play.mjs` to synthesize `3,600+` fresh, SHA-256-disjoint tasks across `#143` Ancient Babylonian Plimpton-322 Quadrance Geometry, Antikythera Anthyphairesis Continued Fractions, Clifford `Cl(3,0)` 3D Rotors & BSP CSG, Lean 4 formal proofs (`0` `sorry`), all `235` Built Softwares (`8,676` deterministic modules = `7,276` baseline + `1,400` Sections 12–14 Aerospace `#222-#225`, Architecture/Bridge/Tunnel `#226-#230`, and Auto/EV/Rail `#231-#235`), and Section 11 `W19` `529`-SKU splits — verified `100% PASS` by real Node 22 solvers before fine-tuning with early-stopping.
3. **Stage C (~15.5–16.0 hrs) — `240`-Cycle Karpathy `autoresearch` Loop + Hourly Intermediate Checkpoint Backups:**
   - Executes `240` autonomous single-GPU evolutionary cycles (`AUTORESEARCH_CYCLES=240`) evaluated against a strictly disjoint 200-task Held-Out Multi-Domain Benchmark (`held_out_240cycle_benchmark.jsonl`) + live Node 22 deterministic gates (`7,276` baseline modules + `1,400` Aero/Arch/Auto-Rail modules, Section 11, and `10,016`-bit HDC continual cortex with `1,424+` RFC-6962 verified episodes).
   - **Strict Accuracy Ratchet:** Promotes a checkpoint to `best_adapter` **ONLY when held-out benchmark accuracy strictly improves**, reverting otherwise.
   - **Hourly Intermediate Backups:** Snapshots `best_adapter` + `autoresearch_240_ledger.jsonl` every 60 minutes into `hourly_backups/` with SHA-256 verification and automatic Google Drive backup.
4. **Final Export (~0.5–0.8 hrs) — `bf16` Safetensors Merge + `llama-imatrix` `Q4_K_M` `.gguf` + SHA-256 Drive Read-Back:**
   - Emits `provadia-v72-qwen3-30b-a3b-moe-96gb-q4_k_m.gguf` (`q8_0` embeddings/head), `.imatrix`, QLoRA Safetensors archive, `autoresearch_240_ledger.jsonl`, and `SHA256SUMS_RTX_PRO_6000_96GB.txt` directly to Shared Sync Desk `1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`, verifies remote byte size and SHA-256 checksum, and prints:
     `GPU EXPORT VERIFIED — SAFE TO DESTROY HOURLY INSTANCE NOW ($0.00/MO BURN)`
