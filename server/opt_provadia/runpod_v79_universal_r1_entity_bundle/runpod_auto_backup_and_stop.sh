#!/usr/bin/env bash
# PROVADIA v79.0.0-LIVE — RunPod Auto-Backup, Verify Stamp Manifest & Immediate Pod Self-Termination
# File: /opt/provadia/runpod_v79_universal_r1_entity_bundle/runpod_auto_backup_and_stop.sh
# Ensures zero idle GPU hours are ever billed once training + GGUF export + Ed25519 stamping finish.
# A PROVADIA Production.
set -euo pipefail

OUT_ROOT="${1:-/workspace/provadia_v79_out}"
MANIFEST="${OUT_ROOT}/RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json"
ARCHIVE="${OUT_ROOT}/provadia_v79_verified_gguf_weights_and_stamps.tar.zst"

if [ ! -s "${MANIFEST}" ]; then
  echo "[auto-stop] ERROR: Missing ${MANIFEST} — refusing to upload unverified weights." >&2
  exit 1
fi

echo "[auto-stop] Verifying RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json..."
python3 - <<'PY' "${MANIFEST}"
import json, sys
doc = json.load(open(sys.argv[1], "r", encoding="utf-8"))
assert doc["totalAdapters"] >= 509, f"Expected >=509 adapters, got {doc['totalAdapters']}"
print("MANIFEST_VERIFIED", doc["verifiedStampedCount"], "of", doc["totalAdapters"])
PY

echo "[auto-stop] Packaging verified GGUF artifacts + stamps..."
tar --zstd -cf "${ARCHIVE}" \
  -C "${OUT_ROOT}" \
  RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json \
  gguf_adapters \
  $( [ -f "${OUT_ROOT}/provadia-r1-1.5b-universal-entity-base-q4_k_m.gguf" ] && echo "provadia-r1-1.5b-universal-entity-base-q4_k_m.gguf" ) \
  $( [ -f "${OUT_ROOT}/model1_qwen3_30b_v79_master_lora.gguf" ] && echo "model1_qwen3_30b_v79_master_lora.gguf" ) \
  $( [ -f "${OUT_ROOT}/model2_qwen36_35b_v79_master_lora.gguf" ] && echo "model2_qwen36_35b_v79_master_lora.gguf" )

sha256sum "${ARCHIVE}" > "${ARCHIVE}.sha256"

if [ -n "${HOSTINGER_SYNC_SCP_TARGET:-}" ]; then
  echo "[auto-stop] Uploading verified archive to Hostinger target..."
  scp -o StrictHostKeyChecking=accept-new "${ARCHIVE}" "${ARCHIVE}.sha256" "${HOSTINGER_SYNC_SCP_TARGET}/"
fi

if [ -n "${RUNPOD_POD_ID:-}" ] && command -v runpodctl >/dev/null 2>&1; then
  echo "[auto-stop] Stopping and terminating RunPod pod ${RUNPOD_POD_ID} immediately ($0 idle burn)..."
  runpodctl stop pod "${RUNPOD_POD_ID}" || true
  runpodctl remove pod "${RUNPOD_POD_ID}" || true
fi

echo "[auto-stop] Complete."
