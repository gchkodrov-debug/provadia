#!/usr/bin/env bash
# PROVADIA v79.0.0-LIVE — Convert Merged Universal Entity Base (Q4_K_M) + 510 LoRA Adapters + M1/M2 Master LoRAs to GGUF
# File: /opt/provadia/runpod_v79_universal_r1_entity_bundle/convert_495_loras_to_gguf.sh
# A PROVADIA Production.
set -euo pipefail

OUT_ROOT="${1:-/workspace/provadia_v79_out}"
LLAMA_CPP_DIR="${LLAMA_CPP_DIR:-/opt/llama.cpp}"
BASE_R1_HF="${BASE_R1_HF:-deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B}"
PEFT_DIR="${OUT_ROOT}/peft_adapters"
GGUF_DIR="${OUT_ROOT}/gguf_adapters"

mkdir -p "${GGUF_DIR}"

if [ ! -d "${LLAMA_CPP_DIR}" ]; then
  echo "[convert] llama.cpp directory not found at ${LLAMA_CPP_DIR}" >&2
  exit 1
fi

echo "[convert] Exporting Universal Entity Base model to Q4_K_M GGUF..."
if [ -d "${OUT_ROOT}/universal_entity_base_merged" ]; then
  python3 "${LLAMA_CPP_DIR}/convert_hf_to_gguf.py" \
    "${OUT_ROOT}/universal_entity_base_merged" \
    --outfile "${OUT_ROOT}/provadia-r1-1.5b-universal-entity-base-f16.gguf" \
    --outtype f16
  "${LLAMA_CPP_DIR}/build/bin/llama-quantize" \
    "${OUT_ROOT}/provadia-r1-1.5b-universal-entity-base-f16.gguf" \
    "${OUT_ROOT}/provadia-r1-1.5b-universal-entity-base-q4_k_m.gguf" \
    Q4_K_M
fi

echo "[convert] Converting all 510 PEFT LoRA adapters to GGUF..."
count=0
for adapter_dir in "${PEFT_DIR}"/*; do
  [ -d "${adapter_dir}" ] || continue
  adapter_id="$(basename "${adapter_dir}")"
  out_gguf="${GGUF_DIR}/${adapter_id}.gguf"
  python3 "${LLAMA_CPP_DIR}/convert_lora_to_gguf.py" \
    "${adapter_dir}" \
    --base "${BASE_R1_HF}" \
    --outfile "${out_gguf}" \
    --outtype f16
  count=$((count + 1))
done

echo "[convert] Converting M1 (:4681) and M2 (:4682) additive v79 Master LoRAs..."
if [ -d "${OUT_ROOT}/m1_v79_master_lora" ]; then
  python3 "${LLAMA_CPP_DIR}/convert_lora_to_gguf.py" \
    "${OUT_ROOT}/m1_v79_master_lora" \
    --outfile "${OUT_ROOT}/model1_qwen3_30b_v79_master_lora.gguf" \
    --outtype f16
fi
if [ -d "${OUT_ROOT}/m2_v79_master_lora" ]; then
  python3 "${LLAMA_CPP_DIR}/convert_lora_to_gguf.py" \
    "${OUT_ROOT}/m2_v79_master_lora" \
    --outfile "${OUT_ROOT}/model2_qwen36_35b_v79_master_lora.gguf" \
    --outtype f16
fi

echo "[convert] Completed GGUF export for ${count} adapters into ${GGUF_DIR}"
