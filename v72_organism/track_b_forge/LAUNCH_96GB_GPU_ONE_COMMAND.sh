#!/usr/bin/env bash
# ==============================================================================
# PROVADIA v72.0.0 — ONE-COMMAND 6-TO-8-HOUR RTX PRO 6000 96GB GPU FORGE LAUNCHER
# Executes end-to-end without manual prompts:
#   0. Environment & Apache-2.0 Toolchain Bootstrap (PyTorch CUDA, PEFT/TRL/bnb, MergeKit, Node 22, llama.cpp CUDA)
#   1. Pre-Train Deterministic Organism Verification (7,276 Modules + 51 Core Systems + Section 11 Command Wall & W19)
#   2. Phase 1 (~1.5h): High-Capacity Apache-2.0 Qwen3-30B-A3B MoE / Qwen3-32B QLoRA SFT (8,432-record master corpus)
#   3. Phase 2 (~5.0h-6.0h): 72-to-96-Cycle Karpathy `autoresearch` Single-GPU Keep-or-Revert Evolutionary Loop
#   4. Phase 3 (~0.5h): bf16 Safetensors Merge + llama-imatrix Q4_K_M .GGUF Quantize + Google Drive SHA-256 Upload & Read-Back
# Usage:
#   Preflight check (CPU safe):  bash LAUNCH_96GB_GPU_ONE_COMMAND.sh --preflight
#   Full 96GB GPU 6-8h Burst:    GDRIVE_OAUTH_ACCESS_TOKEN="<token>" bash LAUNCH_96GB_GPU_ONE_COMMAND.sh
# Sole Credit: A PROVADIA Production.
# ==============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUNDLE_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

export MODEL_PRESET="${MODEL_PRESET:-qwen3-30b-a3b-moe}"
export AUTORESEARCH_CYCLES="${AUTORESEARCH_CYCLES:-84}"
export CYCLE_BUDGET_SEC="${CYCLE_BUDGET_SEC:-240}"
export PHASE1_HOURS="${PHASE1_HOURS:-1.5}"
export SYNC_DESK_FOLDER_ID="${SYNC_DESK_FOLDER_ID:-1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua}"
export LLAMA_CPP_DIR="${LLAMA_CPP_DIR:-${BUNDLE_ROOT}/.gpu_build/llama.cpp}"
export HF_HUB_DISABLE_XET=1

if [[ "${1:-}" == "--preflight" || "${1:-}" == "--dry-run" ]]; then
  echo "[PREFLIGHT] Verifying 7,276 deterministic modules, 51 core engines & Section 11 Command Wall / W19..."
  node "${BUNDLE_ROOT}/scripts/verify_7276_modules.mjs"
  node "${BUNDLE_ROOT}/scripts/verify_section11_distribution.mjs"
  python3 "${SCRIPT_DIR}/qlora_sft_v72.py" --preflight --model-preset "${MODEL_PRESET}"
  python3 "${SCRIPT_DIR}/karpathy_autoresearch_v72.py" --preflight --model-preset "${MODEL_PRESET}" --cycles "${AUTORESEARCH_CYCLES}" --cycle-budget-sec "${CYCLE_BUDGET_SEC}"
  python3 "${SCRIPT_DIR}/export_gguf_and_verify_gdrive.py" --preflight --model-preset "${MODEL_PRESET}" --sync-desk-id "${SYNC_DESK_FOLDER_ID}"
  echo "[PREFLIGHT_PASS] Self-contained 6-to-8-hour RTX PRO 6000 96GB GPU bundle verified 100% READY!"
  exit 0
fi

echo "======================================================================================"
echo " PROVADIA v72.0.0 — LAUNCHING 6-TO-8-HOUR RTX PRO 6000 96GB GPU FORGE"
echo " Preset: ${MODEL_PRESET} (Apache-2.0) | Autoresearch Cycles: ${AUTORESEARCH_CYCLES}"
echo " Target Drive Sync Desk: ${SYNC_DESK_FOLDER_ID}"
echo "======================================================================================"

if ! command -v nvidia-smi >/dev/null 2>&1; then
  echo "ERROR: nvidia-smi not found. Launch this script on the RTX PRO 6000 96GB GPU instance (or pass --preflight)." >&2
  exit 1
fi
nvidia-smi

# Fail fast BEFORE burning 6-8 hours of GPU compute if no Google Drive upload credential is configured
if [[ -z "${GDRIVE_OAUTH_ACCESS_TOKEN:-}" ]] && ! command -v gdrive >/dev/null 2>&1 && [[ -z "${RCLONE_GDRIVE_REMOTE:-}" ]]; then
  echo "ERROR: Configure GDRIVE_OAUTH_ACCESS_TOKEN, authenticated gdrive CLI, or RCLONE_GDRIVE_REMOTE before starting the 6-8h GPU run so automatic Google Drive SHA-256 export succeeds unattended!" >&2
  exit 1
fi

# 1. Bootstrap Node.js 22 if missing
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs cmake build-essential git curl
fi

# 2. Bootstrap Python venv & CUDA ML stack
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

# 3. Bootstrap CUDA-accelerated llama.cpp for imatrix & GGUF quantization
if [[ ! -x "${LLAMA_CPP_DIR}/build/bin/llama-quantize" ]]; then
  rm -rf "${LLAMA_CPP_DIR}"
  git clone --depth 1 https://github.com/ggml-org/llama.cpp.git "${LLAMA_CPP_DIR}"
  cmake -S "${LLAMA_CPP_DIR}" -B "${LLAMA_CPP_DIR}/build" -DGGML_CUDA=ON -DCMAKE_BUILD_TYPE=Release
  cmake --build "${LLAMA_CPP_DIR}/build" --config Release -j "$(nproc)" --target llama-quantize llama-imatrix llama-server
fi

# 4. Pre-Train Deterministic Organism Verification
node "${BUNDLE_ROOT}/scripts/verify_7276_modules.mjs"
node "${BUNDLE_ROOT}/scripts/verify_section11_distribution.mjs"

# 5. Execute Phase 1 QLoRA SFT + Phase 2 72-96 Cycle Karpathy Autoresearch + Phase 3 GGUF & Drive SHA-256 Export
export RUN_GPU_TRAIN=1
"${VENV_DIR}/bin/python" "${SCRIPT_DIR}/qlora_sft_v72.py" \
  --model-preset "${MODEL_PRESET}" \
  --phase1-hours "${PHASE1_HOURS}"

"${VENV_DIR}/bin/python" "${SCRIPT_DIR}/karpathy_autoresearch_v72.py" \
  --model-preset "${MODEL_PRESET}" \
  --cycles "${AUTORESEARCH_CYCLES}" \
  --cycle-budget-sec "${CYCLE_BUDGET_SEC}"

"${VENV_DIR}/bin/python" "${SCRIPT_DIR}/export_gguf_and_verify_gdrive.py" \
  --model-preset "${MODEL_PRESET}" \
  --llama-cpp-dir "${LLAMA_CPP_DIR}" \
  --sync-desk-id "${SYNC_DESK_FOLDER_ID}"
