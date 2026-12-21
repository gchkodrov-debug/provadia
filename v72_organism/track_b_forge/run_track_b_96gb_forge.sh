#!/usr/bin/env bash
# Track B (Hostinger RTX PRO 6000 96GB GPU) Forge Pipeline -> .gguf emission into Magnitude Apache-2.0
# Do NOT execute GPU training on CPU-only Track A KVM 8; use --dry-run to validate syntax/inputs.
set -euo pipefail

CORPUS="/root/provadia-forge/v72_organism/training/provadia_v72_corpus.jsonl"
MERGE_CFG="/root/provadia-forge/v72_organism/track_b_forge/mergekit_moe_v72.yaml"
OUT_GGUF="/root/provadia-forge/v72_organism/track_b_forge/provadia-v72-moe-q4_k_m.gguf"

if [[ "${1:-}" == "--dry-run" ]]; then
  test -f "$CORPUS" && test -f "$MERGE_CFG"
  python3 /root/provadia-forge/v72_organism/track_b_forge/qlora_sft_v72.py
  echo "DRY_RUN_OK: Ready for RTX PRO 6000 96GB Track B forge -> $OUT_GGUF"
  exit 0
fi

echo "Run on Track B RTX PRO 6000 96GB GPU node:"
echo "  1) mergekit-moe $MERGE_CFG ./merged_v72_bf16"
echo "  2) RUN_GPU_TRAIN=1 python3 v72_organism/track_b_forge/qlora_sft_v72.py"
echo "  3) llama-quantize ./merged_v72_bf16.gguf $OUT_GGUF Q4_K_M"
echo "  4) /root/.magnitude/bin/magnitude models register $OUT_GGUF"
