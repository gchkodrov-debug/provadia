#!/usr/bin/env bash
# PROVADIA v82.0.0 — Convert Merged Universal Entity Base (Q4_K_M) + 516 Manifest LoRA Adapters + Remodel Studio v80 + M1/M2 Master LoRAs to GGUF
# File: /opt/provadia/runpod_v79_universal_r1_entity_bundle/convert_515_loras_to_gguf.sh
# Manifest: /opt/provadia/runpod_v79_universal_r1_entity_bundle/adapters_manifest_515.json
# A PROVADIA Production.
set -euo pipefail

OUT_ROOT="${1:-/workspace/provadia_v82_out}"
BUNDLE_DIR="${BUNDLE_DIR:-/opt/provadia/runpod_v79_universal_r1_entity_bundle}"
MANIFEST_PATH="${MANIFEST_PATH:-${BUNDLE_DIR}/adapters_manifest_515.json}"
LLAMA_CPP_DIR="${LLAMA_CPP_DIR:-/opt/llama.cpp}"
BASE_R1_HF="${BASE_R1_HF:-deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B}"
PEFT_DIR="${OUT_ROOT}/peft_adapters"
GGUF_DIR="${OUT_ROOT}/gguf_adapters"

mkdir -p "${GGUF_DIR}"

if [ ! -f "${MANIFEST_PATH}" ]; then
  echo "[convert-v82] adapters manifest not found at ${MANIFEST_PATH}" >&2
  exit 1
fi

if [ ! -d "${LLAMA_CPP_DIR}" ]; then
  echo "[convert-v82] llama.cpp directory not found at ${LLAMA_CPP_DIR}" >&2
  exit 1
fi

echo "[convert-v82] Exporting Universal Entity Base model to Q4_K_M GGUF..."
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

echo "[convert-v82] Converting all PEFT LoRA adapters (manifest: ${MANIFEST_PATH}) to GGUF..."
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

if [ -d "${OUT_ROOT}/entity_remodel_studio_v80_lora" ]; then
  echo "[convert-v82] Converting entity_remodel_studio_v80 extra LoRA to GGUF..."
  python3 "${LLAMA_CPP_DIR}/convert_lora_to_gguf.py" \
    "${OUT_ROOT}/entity_remodel_studio_v80_lora" \
    --base "${BASE_R1_HF}" \
    --outfile "${OUT_ROOT}/entity_remodel_studio_v80_lora.gguf" \
    --outtype f16
fi

echo "[convert-v82] Converting M1 (:4681) and M2 (:4682) additive v82/v79 Master LoRAs..."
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

echo "[convert-v82] Completed GGUF export for ${count} manifest adapters into ${GGUF_DIR}"
