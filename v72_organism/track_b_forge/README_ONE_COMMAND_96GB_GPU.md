# PROVADIA v72.0.0 — Self-Contained One-Command 6-to-8-Hour `RTX PRO 6000 96GB` GPU Training Bundle

**Production Credit:** A PROVADIA Production.  
**Target Shared Engineering Sync Desk Folder ID:** `1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`  
**Constitutional Locks:** `FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL` · `FOUNDER_LIVE_PUBLISHING_GATE = REHEARSAL` · `signAllowed: false` · `customBridgeFrozen: true` · `100% Apache-2.0 / MIT`

## One-Command Launch on Fresh Ubuntu `RTX PRO 6000 96GB` GPU Node

```bash
tar -xzf PROVADIA_v72_RTX_PRO_6000_96GB_ONE_COMMAND_BUNDLE.tar.gz && \
cd provadia_v72_96gb_gpu_bundle && \
GDRIVE_OAUTH_ACCESS_TOKEN="<YOUR_DRIVE_OAUTH_TOKEN>" bash v72_organism/track_b_forge/LAUNCH_96GB_GPU_ONE_COMMAND.sh
```

*(Alternatively, authenticate `gdrive` CLI or pass `RCLONE_GDRIVE_REMOTE="gdrive:"` instead of `GDRIVE_OAUTH_ACCESS_TOKEN`.)*

## Selectable Higher-Capacity `Apache-2.0` `Qwen3` / Sparse-MoE Presets (`MODEL_PRESET`)

| `MODEL_PRESET` | Checkpoint / Architecture | License | 4-Bit QLoRA VRAM | Role |
| :--- | :--- | :--- | :--- | :--- |
| `qwen3-30b-a3b-moe` *(Default)* | `Qwen/Qwen3-30B-A3B` (`30.5B` 128-Expert MoE, `3.3B` active) | `Apache-2.0` | `~38.5 GiB` / `96 GiB` | Primary high-throughput Sparse-MoE Council brain for `Magnitude` |
| `qwen3-32b` | `Qwen/Qwen3-32B` (`32.8B` dense flagship) | `Apache-2.0` | `~44.0 GiB` / `96 GiB` | Maximum dense mathematical & agentic coding capacity |
| `mergekit-qwen3-4x14b-moe` | Arcee `MergeKit` 4-Expert `Qwen3-14B` Sparse-MoE (`~42B` total) | `Apache-2.0` | `~54.0 GiB` / `96 GiB` | Custom 4-specialist `SLERP` + `DARE-TIES` Sparse-MoE |
| `qwen3-4b-nano` | `Qwen/Qwen3-4B` (`4.0B` compact edge brain) | `Apache-2.0` | `~14.0 GiB` / `96 GiB` | 5-Door native desktop/mobile & Always-On Coco Observer |

## What Runs Automatically Over 6.0 to 8.0 Hours

1. **Deterministic Organism Pre-Flight (`0` Stubs):** Runs `scripts/verify_7276_modules.mjs` (`221` Softwares, `7,276` deep modules, `51` Core Engines) and `scripts/verify_section11_distribution.mjs` (`6`-Platform Official OAuth Command Wall, Watchdog 3-Strike / Proactive Coco Retention Loop, and World `W19` `529`-SKU Citizen Scheduler).
2. **Phase 1 — QLoRA Supervised Fine-Tuning (`~1.5h`):** Trains rank-64 NF4/bf16 QLoRA adapters across all `8,432` deduplicated records in `v72_organism/training/provadia_living_organism_master_corpus.jsonl`.
3. **Phase 2 — `72` to `96` Cycle Karpathy `autoresearch` Loop (`~5.0h-5.8h`, default `84` cycles):** Executes ~5-minute single-GPU evolutionary curriculum + hyperparameter mutation cycles with strict **Keep-or-Revert** ratcheting against held-out validation loss and `7,276`-module + Section-11 deterministic gates, logging every cycle to `autoresearch_72_96_ledger.jsonl`.
4. **Phase 3 — `bf16` Safetensors Merge, `llama-imatrix` `Q4_K_M` `.gguf` Quantization & Remote Google Drive SHA-256 Read-Back (`~0.5h`):** Uploads `.gguf`, `.imatrix`, QLoRA Safetensors archive, `autoresearch_72_96_ledger.jsonl`, and `SHA256SUMS_RTX_PRO_6000_96GB.txt` directly to Shared Sync Desk `1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`, verifies exact remote byte size and SHA-256 checksum, and prints:
   `GPU EXPORT VERIFIED — SAFE TO DESTROY HOURLY INSTANCE NOW ($0.00/MO BURN)`
