#!/usr/bin/env bash
# PROVADIA v82.0.0 — RunPod Auto-Backup, Verify 515+ Stamp Manifest & Immediate Pod Self-Termination
# File: /opt/provadia/runpod_v79_universal_r1_entity_bundle/runpod_auto_backup_and_stop.sh
# Defaults to adapters_manifest_515.json & RUNPOD_515_VERIFIED_STAMPS_MANIFEST.json (falls back cleanly to 509/510).
# Ensures zero idle GPU hours are ever billed once training + GGUF export + Ed25519 stamping finish.
# A PROVADIA Production.
set -euo pipefail

OUT_ROOT="${1:-/workspace/provadia_v82_out}"
BUNDLE_DIR="${BUNDLE_DIR:-/opt/provadia/runpod_v79_universal_r1_entity_bundle}"
ADAPTERS_MANIFEST="${ADAPTERS_MANIFEST:-${BUNDLE_DIR}/adapters_manifest_515.json}"

if [ -s "${OUT_ROOT}/RUNPOD_515_VERIFIED_STAMPS_MANIFEST.json" ]; then
  STAMPS_FILE="RUNPOD_515_VERIFIED_STAMPS_MANIFEST.json"
  ARCHIVE="${OUT_ROOT}/provadia_v82_verified_515_gguf_weights_and_stamps.tar.zst"
elif [ -s "${OUT_ROOT}/RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json" ]; then
  STAMPS_FILE="RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json"
  ARCHIVE="${OUT_ROOT}/provadia_v79_verified_gguf_weights_and_stamps.tar.zst"
else
  echo "[auto-stop] ERROR: Missing ${OUT_ROOT}/RUNPOD_515_VERIFIED_STAMPS_MANIFEST.json — refusing to upload unverified weights." >&2
  exit 1
fi

MANIFEST="${OUT_ROOT}/${STAMPS_FILE}"

echo "[auto-stop] Verifying ${STAMPS_FILE} against ${ADAPTERS_MANIFEST}..."
python3 - <<'PY' "${MANIFEST}" "${ADAPTERS_MANIFEST}"
import json, pathlib, sys
doc = json.load(open(sys.argv[1], "r", encoding="utf-8"))
man_path = pathlib.Path(sys.argv[2])
expected_min = 515
if man_path.is_file():
    man = json.load(man_path.open("r", encoding="utf-8"))
    expected_min = len(man.get("adapters", []))
elif "509" in sys.argv[1]:
    expected_min = 509
assert doc["totalAdapters"] >= expected_min, f"Expected >={expected_min} adapters, got {doc['totalAdapters']}"
assert doc.get("certifiedForRunPod") is True and doc.get("quarantinedCount", 0) == 0, "Refusing archive: quarantined or uncertified adapters present"
print("MANIFEST_VERIFIED", doc["verifiedStampedCount"], "of", doc["totalAdapters"], "using", str(man_path))
PY

echo "[auto-stop] Packaging verified GGUF artifacts + stamps..."
tar --zstd -cf "${ARCHIVE}" \
  -C "${OUT_ROOT}" \
  "${STAMPS_FILE}" \
  $( [ "${STAMPS_FILE}" != "RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json" ] && [ -f "${OUT_ROOT}/RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json" ] && echo "RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json" ) \
  gguf_adapters \
  $( [ -f "${OUT_ROOT}/provadia-r1-1.5b-universal-entity-base-q4_k_m.gguf" ] && echo "provadia-r1-1.5b-universal-entity-base-q4_k_m.gguf" ) \
  $( [ -f "${OUT_ROOT}/entity_remodel_studio_v80_lora.gguf" ] && echo "entity_remodel_studio_v80_lora.gguf" ) \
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
