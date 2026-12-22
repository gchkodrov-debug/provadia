#!/usr/bin/env bash
# ==============================================================================
# PROVADIA v72.0.0 — ONE-COMMAND ZERO-BUG QWEN3.6-35B-A3B 350GB RUNPOD LAUNCHER
# Target Model #2 (Paperclip Seat 2): `Qwen/Qwen3.6-35B-A3B` (Apache-2.0, 35B Total / 3B Active MoE)
# Target Pod: 1x NVIDIA RTX PRO 6000 Blackwell 96 GB + >= 300-350 GB Container Disk
# Schedule: Stages A + B + Disk-Safe GPU Q4_K_M GGUF Export ONLY (~2.5–3.5 hours = ~$7–$10; 0 Stage C waste!)
#
# Usage:
#   Preflight Verification:  bash v72_organism/qwen36_350gb_forge/LAUNCH_QWEN36_350GB_ONE_COMMAND.sh --preflight
#   RunPod 96GB Launch:      bash v72_organism/qwen36_350gb_forge/LAUNCH_QWEN36_350GB_ONE_COMMAND.sh
# Sole Credit: A PROVADIA Production.
# ==============================================================================
set -euo pipefail

# Bug Fix #3: Baked-in unbuffered Python logs & CUDA expandable_segments fragmentation guard!
export PYTHONUNBUFFERED=1
export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True
export HF_HUB_DISABLE_XET=1

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUNDLE_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

export QWEN36_HF_REPO="${QWEN36_HF_REPO:-Qwen/Qwen3.6-35B-A3B}"
export STAGE_A_EPOCHS="${STAGE_A_EPOCHS:-1.5}"
export STAGE_B_SELF_PLAY_COUNT="${STAGE_B_SELF_PLAY_COUNT:-2400}"
export EXPORT_READY_DIR="${EXPORT_READY_DIR:-/workspace/EXPORT_READY}"
export LLAMA_CPP_DIR="${LLAMA_CPP_DIR:-${BUNDLE_ROOT}/.gpu_build/llama.cpp}"
export SYNC_DESK_FOLDER_ID="${SYNC_DESK_FOLDER_ID:-1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua}"

if [[ "${1:-}" == "--preflight" || "${1:-}" == "--dry-run" ]]; then
  echo "[PREFLIGHT] Verifying Whole-Universe Corpus, Paperclip 2-Seat Coordinator, and all 5 Bug Fixes..."
  python3 "${SCRIPT_DIR}/qlora_qwen36_350gb_v72.py" --preflight --hf-repo "${QWEN36_HF_REPO}"
  python3 "${SCRIPT_DIR}/export_qwen36_gguf.py" --preflight --hf-repo "${QWEN36_HF_REPO}" --export-ready-dir "${EXPORT_READY_DIR}"
  echo "[PREFLIGHT_PASS] Qwen/Qwen3.6-35B-A3B 350GB Whole-Universe RunPod Bundle verified 100% READY!"
  exit 0
fi

echo "======================================================================================"
echo " PROVADIA v72.0.0 — LAUNCHING ZERO-BUG QWEN3.6-35B-A3B WHOLE-UNIVERSE 350GB GPU FORGE"
echo " Model #2 (Paperclip Seat 2): ${QWEN36_HF_REPO} (Apache-2.0)"
echo " PYTHONUNBUFFERED=${PYTHONUNBUFFERED} | PYTORCH_CUDA_ALLOC_CONF=${PYTORCH_CUDA_ALLOC_CONF}"
echo " Schedule: Stage A (${STAGE_A_EPOCHS} ep) + Stage B (${STAGE_B_SELF_PLAY_COUNT} self-play) + Disk-Safe Q4_K_M Export"
echo " Export Staging: ${EXPORT_READY_DIR} (0 Stage C waste · No Drive token required on Pod)"
echo "======================================================================================"

if ! command -v nvidia-smi >/dev/null 2>&1; then
  echo "ERROR: nvidia-smi not found. Launch on the RunPod RTX PRO 6000 96GB pod (or pass --preflight)." >&2
  exit 1
fi
nvidia-smi

# Preflight >= 280 GB total disk check in shell before installing packages
TOTAL_DISK_GIB=$(df -BG "${BUNDLE_ROOT}" | awk 'NR==2 {gsub("G","",$2); print $2}')
echo "[DISK CHECK] Container total disk = ${TOTAL_DISK_GIB} GiB"
if [[ "${TOTAL_DISK_GIB}" -lt 280 && "${ALLOW_SUB_280GB_DISK:-0}" != "1" ]]; then
  echo "FATAL: Container disk is ${TOTAL_DISK_GIB} GiB (< 280 GiB minimum). Re-create pod with >= 300-350 GB Container Disk!" >&2
  exit 1
fi

# 1. Bootstrap Node 22 + zstd + cmake if missing
if ! command -v node >/dev/null 2>&1 || ! command -v zstd >/dev/null 2>&1; then
  apt-get update -y
  if ! command -v node >/dev/null 2>&1; then
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
    apt-get install -y nodejs
  fi
  apt-get install -y zstd cmake build-essential git curl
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
    "gguf>=0.14.0"
fi

# 3. Bootstrap CUDA-accelerated llama.cpp for imatrix & Q4_K_M quantization
if [[ ! -x "${LLAMA_CPP_DIR}/build/bin/llama-quantize" ]]; then
  rm -rf "${LLAMA_CPP_DIR}"
  git clone --depth 1 https://github.com/ggml-org/llama.cpp.git "${LLAMA_CPP_DIR}"
  cmake -S "${LLAMA_CPP_DIR}" -B "${LLAMA_CPP_DIR}/build" -DGGML_CUDA=ON -DCMAKE_BUILD_TYPE=Release
  cmake --build "${LLAMA_CPP_DIR}/build" --config Release -j "$(nproc)" --target llama-quantize llama-imatrix
fi

# 4. Run Stages A + B + Disk-Safe Q4_K_M GGUF Export into /workspace/EXPORT_READY/
export RUN_GPU_TRAIN=1
mkdir -p "${EXPORT_READY_DIR}"

"${VENV_DIR}/bin/python" "${SCRIPT_DIR}/qlora_qwen36_350gb_v72.py" \
  --hf-repo "${QWEN36_HF_REPO}" \
  --stage-a-epochs "${STAGE_A_EPOCHS}" \
  --stage-b-self-play-count "${STAGE_B_SELF_PLAY_COUNT}"

"${VENV_DIR}/bin/python" "${SCRIPT_DIR}/export_qwen36_gguf.py" \
  --hf-repo "${QWEN36_HF_REPO}" \
  --export-ready-dir "${EXPORT_READY_DIR}" \
  --llama-cpp-dir "${LLAMA_CPP_DIR}" \
  --sync-desk-id "${SYNC_DESK_FOLDER_ID}"
