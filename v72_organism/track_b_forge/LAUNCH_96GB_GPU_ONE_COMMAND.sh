#!/usr/bin/env bash
# ==============================================================================
# PROVADIA v72.0.0 — ONE-COMMAND 24-HOUR HEAVYWEIGHT QWEN3-30B-A3B RTX PRO 6000 96GB GPU LAUNCHER
# Default Model: MODEL_PRESET="qwen3-30b-a3b-moe" (Qwen/Qwen3-30B-A3B, Apache-2.0, 30.5B 128-Expert MoE)
# Executes the complete 3-Stage ~20-24 Hour Anti-Overfit GPU Curriculum unattended:
#   0. Environment & CUDA Toolchain Bootstrap (PyTorch CUDA, PEFT/TRL/bnb, MergeKit, Node 22, llama.cpp CUDA)
#   1. Pre-Train Deterministic Organism & 10,016-Bit Continual HDC Verification
#      (7,276 Modules + 51 Core Systems + Section 11 Command Wall/W19 + 10,016-Bit Continual HDC Cortex)
#   2. STAGE A (~2.5-3.0h): Clean 3-Epoch NF4/bf16 QLoRA SFT with Validation Early-Stopping Guard
#   3. STAGE B (~3.5-4.0h): Execution-Verified Synthetic Self-Play (3,600+ fresh 100% PASS trajectories across
#      #143 Plimpton-322 Quadrance, Antikythera Anthyphairesis, Clifford Cl(3,0), Lean 4 proofs & 221 Softwares)
#   4. STAGE C (~15.5-16.0h): 240-Cycle Karpathy `autoresearch` Loop (saves checkpoint ONLY when disjoint
#      200-task Held-Out Benchmark accuracy strictly improves + hourly intermediate checkpoint backups to Drive)
#   5. FINAL EXPORT (~0.5-0.8h): bf16 Safetensors Merge + llama-imatrix Q4_K_M .GGUF Quantization +
#      SHA-256 Google Drive Shared Sync Desk Upload & Remote Read-Back Verification
# Usage:
#   CPU Preflight Check:       bash LAUNCH_96GB_GPU_ONE_COMMAND.sh --preflight
#   24-Hour RunPod 96GB Launch: GDRIVE_OAUTH_ACCESS_TOKEN="<TOKEN>" bash LAUNCH_96GB_GPU_ONE_COMMAND.sh
# Sole Credit: A PROVADIA Production.
# ==============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUNDLE_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

export MODEL_PRESET="${MODEL_PRESET:-qwen3-30b-a3b-moe}"
export STAGE_A_EPOCHS="${STAGE_A_EPOCHS:-3.0}"
export STAGE_B_SELF_PLAY_COUNT="${STAGE_B_SELF_PLAY_COUNT:-3600}"
export HELD_OUT_BENCHMARK_COUNT="${HELD_OUT_BENCHMARK_COUNT:-200}"
export AUTORESEARCH_CYCLES="${AUTORESEARCH_CYCLES:-240}"
export CYCLE_BUDGET_SEC="${CYCLE_BUDGET_SEC:-240}"
export HOURLY_BACKUP_SEC="${HOURLY_BACKUP_SEC:-3600}"
export SYNC_DESK_FOLDER_ID="${SYNC_DESK_FOLDER_ID:-1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua}"
export LLAMA_CPP_DIR="${LLAMA_CPP_DIR:-${BUNDLE_ROOT}/.gpu_build/llama.cpp}"
export HF_HUB_DISABLE_XET=1

if [[ "${1:-}" == "--preflight" || "${1:-}" == "--dry-run" ]]; then
  echo "[PREFLIGHT] Verifying 8,676 modules (7,276 + 1,400 Aero/Arch/Auto-Rail), 51 core systems, Section 11 & 10,016-bit Continual HDC..."
  node "${BUNDLE_ROOT}/scripts/verify_7276_modules.mjs"
  node "${BUNDLE_ROOT}/scripts/verify_section11_distribution.mjs"
  node "${BUNDLE_ROOT}/scripts/verify_hdc_continual_learning_10016.mjs"
  node "${BUNDLE_ROOT}/scripts/verify_sections12_14_1400_modules_and_brain.mjs"
  python3 "${SCRIPT_DIR}/qlora_sft_v72.py" \
    --preflight \
    --model-preset "${MODEL_PRESET}" \
    --epochs "${STAGE_A_EPOCHS}" \
    --self-play-count "${STAGE_B_SELF_PLAY_COUNT}" \
    --held-out-count "${HELD_OUT_BENCHMARK_COUNT}"
  python3 "${SCRIPT_DIR}/karpathy_autoresearch_v72.py" \
    --preflight \
    --model-preset "${MODEL_PRESET}" \
    --cycles "${AUTORESEARCH_CYCLES}" \
    --cycle-budget-sec "${CYCLE_BUDGET_SEC}" \
    --hourly-backup-sec "${HOURLY_BACKUP_SEC}"
  python3 "${SCRIPT_DIR}/export_gguf_and_verify_gdrive.py" \
    --preflight \
    --model-preset "${MODEL_PRESET}" \
    --sync-desk-id "${SYNC_DESK_FOLDER_ID}"
  echo "[PREFLIGHT_PASS] 24-Hour 3-Stage Anti-Overfit (240-Cycle) RTX PRO 6000 96GB GPU Bundle verified 100% READY!"
  exit 0
fi

echo "======================================================================================"
echo " PROVADIA v72.0.0 — LAUNCHING 24-HOUR HEAVYWEIGHT 3-STAGE RTX PRO 6000 96GB GPU FORGE"
echo " Preset: ${MODEL_PRESET} (Apache-2.0) | Stage A: ${STAGE_A_EPOCHS} ep (Early-Stopped)"
echo " Stage B: ${STAGE_B_SELF_PLAY_COUNT} 100%-PASS Verified Self-Play Trajectories"
echo " Stage C: ${AUTORESEARCH_CYCLES} Karpathy Autoresearch Cycles + Hourly Drive Backups"
echo " Target Drive Sync Desk: ${SYNC_DESK_FOLDER_ID}"
echo "======================================================================================"

if ! command -v nvidia-smi >/dev/null 2>&1; then
  echo "ERROR: nvidia-smi not found. Launch this script on the RunPod RTX PRO 6000 96GB GPU pod (or pass --preflight)." >&2
  exit 1
fi
nvidia-smi

if [[ -z "${GDRIVE_OAUTH_ACCESS_TOKEN:-}" ]] && ! command -v gdrive >/dev/null 2>&1 && [[ -z "${RCLONE_GDRIVE_REMOTE:-}" ]]; then
  echo "ERROR: Configure GDRIVE_OAUTH_ACCESS_TOKEN, authenticated gdrive CLI, or RCLONE_GDRIVE_REMOTE before starting the 24h GPU run so hourly backups and final SHA-256 export succeed unattended!" >&2
  exit 1
fi

# 1. Bootstrap Node.js 22 if missing on fresh RunPod container
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs cmake build-essential git curl
fi

# 2. Bootstrap Python 3.12 venv & CUDA ML stack
VENV_DIR="${BUNDLE_ROOT}/.gpu_build/venv"
if [[ ! -x "${VENV_DIR}/bin/python" ]]; then
  mkdir -p "${BUNDLE_ROOT}/.gpu_build"
  if ! command -v uv >/dev/null 2>&1; then
    curl -LsSf https://astral.sh/uv/install.sh | sh
    export PATH="${HOME}/.local/bin:${PATH}"
  fi
  uv venv --python 3.12 "${VENV_DIR}"
  uv pip install --python "${VENV_DIR}/bin/python" --index-strategy unsafe-best-match \
    torch torchvision torchaudio \
    "transformers>=4.51.0" "peft>=0.15.0" "trl>=0.16.0" "bitsandbytes>=0.45.3" \
    "accelerate>=1.5.0" "datasets>=3.3.0" "safetensors>=0.5.3" "huggingface-hub>=0.30.0" \
    "gguf>=0.14.0" "git+https://github.com/arcee-ai/mergekit.git"
fi

# 3. Bootstrap CUDA-accelerated llama.cpp for imatrix & Q4_K_M GGUF quantization
if [[ ! -x "${LLAMA_CPP_DIR}/build/bin/llama-quantize" ]]; then
  rm -rf "${LLAMA_CPP_DIR}"
  git clone --depth 1 https://github.com/ggml-org/llama.cpp.git "${LLAMA_CPP_DIR}"
  cmake -S "${LLAMA_CPP_DIR}" -B "${LLAMA_CPP_DIR}/build" -DGGML_CUDA=ON -DCMAKE_BUILD_TYPE=Release
  cmake --build "${LLAMA_CPP_DIR}/build" --config Release -j "$(nproc)" --target llama-quantize llama-imatrix llama-server
fi

# 4. Pre-Train Deterministic Organism, Sections 12-14 (1,400 Modules) & 10,016-Bit Continual HDC Verification
node "${BUNDLE_ROOT}/scripts/verify_7276_modules.mjs"
node "${BUNDLE_ROOT}/scripts/verify_section11_distribution.mjs"
node "${BUNDLE_ROOT}/scripts/verify_hdc_continual_learning_10016.mjs"
node "${BUNDLE_ROOT}/scripts/verify_sections12_14_1400_modules_and_brain.mjs"

# 5. Execute Stage A (3-Epoch Early-Stopped SFT) + Stage B (Execution-Verified Self-Play) + Stage C (240-Cycle Autoresearch) + Final GGUF Export
export RUN_GPU_TRAIN=1
"${VENV_DIR}/bin/python" "${SCRIPT_DIR}/qlora_sft_v72.py" \
  --model-preset "${MODEL_PRESET}" \
  --epochs "${STAGE_A_EPOCHS}" \
  --self-play-count "${STAGE_B_SELF_PLAY_COUNT}" \
  --held-out-count "${HELD_OUT_BENCHMARK_COUNT}"

"${VENV_DIR}/bin/python" "${SCRIPT_DIR}/karpathy_autoresearch_v72.py" \
  --model-preset "${MODEL_PRESET}" \
  --cycles "${AUTORESEARCH_CYCLES}" \
  --cycle-budget-sec "${CYCLE_BUDGET_SEC}" \
  --hourly-backup-sec "${HOURLY_BACKUP_SEC}" \
  --sync-desk-id "${SYNC_DESK_FOLDER_ID}"

"${VENV_DIR}/bin/python" "${SCRIPT_DIR}/export_gguf_and_verify_gdrive.py" \
  --model-preset "${MODEL_PRESET}" \
  --llama-cpp-dir "${LLAMA_CPP_DIR}" \
  --sync-desk-id "${SYNC_DESK_FOLDER_ID}"
