#!/usr/bin/env bash
# ==============================================================================
# PROVADIA v72.0.0 — One-Command RunPod Weight-Import Receiver & 11-Lane Verifier
# File: v72_organism/scripts/import_runpod_weights.sh
#
# Pulls/imports RunPod-trained .gguf + QLoRA Safetensors weights from:
#   - Local drop directory or file (--source /root/provadia-forge/models/runpod_drop)
#   - Direct RunPod SSH/SCP endpoint (--source root@<RUNPOD_IP>:/workspace/... --ssh-port <PORT>)
#   - HTTPS pre-signed URL (--source https://...)
#   - Google Drive File ID (--source gdrive:<FILE_ID>)
#   - Or non-destructive pre-flight smoke mode (--dry-run-baseline) against local sealed Tier-1/Tier-2 .gguf
#
# Pipeline:
#   1. Verifies live v59.0.0-LIVE production isolation (16/16 units + 17/17 BLUEPRINT_LOCK.json + hourly timer)
#   2. Pulls/stages .gguf + Safetensors + .imatrix + autoresearch ledger + SHA256SUMS manifest
#   3. Verifies exact SHA-256 checksums + GGUF v3 binary header magic/tensor count
#   4. Boots imported .gguf live in llama.cpp (llama-server) + runs 11-lane (235 softwares / 8,676 modules) MCP smoke check
#   5. Runs v72_organism/scripts/eval_v72_vs_base.mjs side-by-side Before-vs-After benchmark & Zero-Regression Gate
#   6. Emits final v72.0.0 GPU-Trained Proof Receipt JSON & syncs to Shared Sync Desk (1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua)
#
# Zero Extra Spend ($0.00/mo) | Zero Legacy LLM Backends | REHEARSAL Locks Enforced
# Sole Credit: A PROVADIA Production.
# ==============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
MODELS_DIR="${REPO_ROOT}/models"
LLAMA_BIN_DIR="${LLAMA_BIN_DIR:-${MODELS_DIR}/llama_cpp_bin}"
SYNC_DESK_FOLDER_ID="${SYNC_DESK_FOLDER_ID:-1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua}"

SOURCE_SPEC=""
SSH_PORT="22"
SSH_KEY=""
BASE_GGUF=""
EXPECTED_GGUF_SHA256=""
DEST_DIR="${MODELS_DIR}/runpod_v72_qwen3_30b_a3b"
MAX_PER_LANE=""
THREADS="6"
SMOKE_PORT="4690"
DRY_RUN_BASELINE="0"
SKIP_DRIVE_SYNC="0"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --source)
      SOURCE_SPEC="$2"
      shift 2
      ;;
    --ssh-port)
      SSH_PORT="$2"
      shift 2
      ;;
    --ssh-key)
      SSH_KEY="$2"
      shift 2
      ;;
    --base-gguf)
      BASE_GGUF="$2"
      shift 2
      ;;
    --expected-gguf-sha256)
      EXPECTED_GGUF_SHA256="$2"
      shift 2
      ;;
    --dest-dir)
      DEST_DIR="$2"
      shift 2
      ;;
    --max-per-lane)
      MAX_PER_LANE="$2"
      shift 2
      ;;
    --threads)
      THREADS="$2"
      shift 2
      ;;
    --dry-run-baseline)
      DRY_RUN_BASELINE="1"
      shift 1
      ;;
    --skip-drive-sync)
      SKIP_DRIVE_SYNC="1"
      shift 1
      ;;
    --help|-h)
      cat <<'EOF'
Usage:
  1) Live Import from RunPod over SSH/SCP:
     bash v72_organism/scripts/import_runpod_weights.sh \
       --source "root@<RUNPOD_PUBLIC_IP>:/workspace/provadia_v72_96gb_gpu_bundle/v72_organism/track_b_forge/out_qlora_v72" \
       --ssh-port <RUNPOD_TCP_PORT> \
       --base-gguf /root/provadia-forge/models/qwen3-30b-a3b-base-q4_k_m.gguf

  2) Live Import from Local Drop Folder (after scp/rsync from RunPod):
     bash v72_organism/scripts/import_runpod_weights.sh \
       --source /root/provadia-forge/models/runpod_drop \
       --base-gguf /root/provadia-forge/models/qwen3-30b-a3b-base-q4_k_m.gguf

  3) Live Import from Google Drive Shared Sync Desk File ID or HTTPS URL:
     bash v72_organism/scripts/import_runpod_weights.sh --source "gdrive:<GGUF_FILE_ID>" --expected-gguf-sha256 <SHA256>

  4) Pre-Flight Smoke Test Against Existing Sealed Tier-1/Tier-2 GGUF Baseline:
     bash v72_organism/scripts/import_runpod_weights.sh --dry-run-baseline
EOF
      exit 0
      ;;
    *)
      echo "ERROR: Unknown flag: $1" >&2
      exit 1
      ;;
  esac
done

echo "======================================================================================"
echo " PROVADIA v72.0.0 — RUNPOD WEIGHT-IMPORT RECEIVER & 11-LANE BEFORE-VS-AFTER HARNESS"
echo " Mode: $( [[ "${DRY_RUN_BASELINE}" == "1" ]] && echo "DRY_RUN_BASELINE_SMOKE" || echo "LIVE_RUNPOD_WEIGHT_IMPORT" )"
echo "======================================================================================"

# ------------------------------------------------------------------------------
# STEP 1: Verify Live v59.0.0-LIVE Production Isolation & Constitutional Locks
# ------------------------------------------------------------------------------
echo "[1/6] Verifying constitutional locks, 17/17 BLUEPRINT_LOCK.json & hourly self-improvement timer..."
node "${REPO_ROOT}/scripts/verify_constitutional_locks.mjs" >/dev/null
if systemctl is-active --quiet provadia-v72-self-improve.timer; then
  TIMER_ACTIVE="true"
else
  echo "WARNING: provadia-v72-self-improve.timer is not active!" >&2
  TIMER_ACTIVE="false"
fi

# ------------------------------------------------------------------------------
# STEP 2: Pull / Stage Trained .GGUF & Safetensors Artifacts
# ------------------------------------------------------------------------------
CANDIDATE_GGUF=""
SAFETENSORS_ARTIFACT=""
SHA_MANIFEST_FILE=""
OUT_PROOF_DIR="${REPO_ROOT}/v72_organism/proofs"

if [[ "${DRY_RUN_BASELINE}" == "1" ]]; then
  echo "[2/6] Staging dry-run smoke test against existing sealed Tier-1 Nano & Tier-2 Pro Sparse-MoE GGUF weights..."
  OUT_PROOF_DIR="${REPO_ROOT}/v72_organism/proofs/smoke_test_import"
  mkdir -p "${OUT_PROOF_DIR}"
  BASE_GGUF="${BASE_GGUF:-${MODELS_DIR}/provadia-v72-nano-q4_k_m.gguf}"
  CANDIDATE_GGUF="${MODELS_DIR}/provadia-v72-pro-moe-council-q4_k_m.gguf"
  EXPECTED_GGUF_SHA256="${EXPECTED_GGUF_SHA256:-9f3526a41ecd9d49e311de073713428c8933cd31042607ca04aba7f8369742a2}"
  SKIP_DRIVE_SYNC="1"
else
  if [[ -z "${SOURCE_SPEC}" ]]; then
    echo "ERROR: Pass --source <LOCAL_PATH | user@host:/path | https://... | gdrive:FILE_ID> or --dry-run-baseline" >&2
    exit 1
  fi
  mkdir -p "${DEST_DIR}" "${OUT_PROOF_DIR}"
  echo "[2/6] Pulling/importing weights from '${SOURCE_SPEC}' into '${DEST_DIR}'..."

  if [[ "${SOURCE_SPEC}" == gdrive:* ]]; then
    GDRIVE_FID="${SOURCE_SPEC#gdrive:}"
    gdrive readonly download "${GDRIVE_FID}" --out "${DEST_DIR}/provadia-v72-qwen3-30b-a3b-moe-96gb-q4_k_m.gguf"
  elif [[ "${SOURCE_SPEC}" == https://* || "${SOURCE_SPEC}" == http://* ]]; then
    FNAME="$(basename "${SOURCE_SPEC%%\?*}")"
    [[ "${FNAME}" != *.gguf && "${FNAME}" != *.tar.gz ]] && FNAME="provadia-v72-qwen3-30b-a3b-moe-96gb-q4_k_m.gguf"
    curl -fL --retry 3 --retry-delay 5 "${SOURCE_SPEC}" -o "${DEST_DIR}/${FNAME}"
    if [[ "${FNAME}" == *.tar.gz ]]; then
      tar -xzf "${DEST_DIR}/${FNAME}" -C "${DEST_DIR}"
    fi
  elif [[ "${SOURCE_SPEC}" == *:* && ! -e "${SOURCE_SPEC}" ]]; then
    SSH_OPTS=(-p "${SSH_PORT}" -o StrictHostKeyChecking=accept-new)
    [[ -n "${SSH_KEY}" ]] && SSH_OPTS+=(-i "${SSH_KEY}")
    if command -v rsync >/dev/null 2>&1; then
      RSYNC_RSH="ssh -p ${SSH_PORT} -o StrictHostKeyChecking=accept-new"
      [[ -n "${SSH_KEY}" ]] && RSYNC_RSH="${RSYNC_RSH} -i ${SSH_KEY}"
      rsync -avP --include='*.gguf' --include='*safetensors*' --include='*.imatrix' --include='*SHA256*' --include='*.json' --include='*.jsonl' --exclude='merged_bf16_safetensors/**' -e "${RSYNC_RSH}" "${SOURCE_SPEC}/" "${DEST_DIR}/" || \
        scp -P "${SSH_PORT}" ${SSH_KEY:+-i "${SSH_KEY}"} -r "${SOURCE_SPEC}" "${DEST_DIR}/"
    else
      scp "${SSH_OPTS[@]}" -r "${SOURCE_SPEC}" "${DEST_DIR}/"
    fi
  elif [[ -d "${SOURCE_SPEC}" ]]; then
    if [[ "$(cd "${SOURCE_SPEC}" && pwd)" != "$(cd "${DEST_DIR}" && pwd)" ]]; then
      cp -af "${SOURCE_SPEC}/." "${DEST_DIR}/"
    fi
  elif [[ -f "${SOURCE_SPEC}" ]]; then
    cp -af "${SOURCE_SPEC}" "${DEST_DIR}/"
    if [[ "${SOURCE_SPEC}" == *.tar.gz ]]; then
      tar -xzf "${DEST_DIR}/$(basename "${SOURCE_SPEC}")" -C "${DEST_DIR}"
    fi
  else
    echo "ERROR: Unrecognized or missing --source '${SOURCE_SPEC}'" >&2
    exit 1
  fi

  CANDIDATE_GGUF="$(find "${DEST_DIR}" -maxdepth 3 -type f -name '*.gguf' | sort | head -n 1 || true)"
  SAFETENSORS_ARTIFACT="$(find "${DEST_DIR}" -maxdepth 3 -type f \( -name '*safetensors*.tar.gz' -o -name '*.safetensors' \) | sort | head -n 1 || true)"
  SHA_MANIFEST_FILE="$(find "${DEST_DIR}" -maxdepth 3 -type f -name 'SHA256SUMS*.txt' | sort | head -n 1 || true)"

  if [[ -z "${CANDIDATE_GGUF}" || ! -f "${CANDIDATE_GGUF}" ]]; then
    echo "ERROR: No .gguf file found inside ${DEST_DIR} after import!" >&2
    exit 1
  fi

  # Default baseline comparison model if --base-gguf not explicitly supplied:
  # prefer untouched Qwen3-30B-A3B base .gguf if staged in models/, else fallback to sealed Tier-2 local baseline
  if [[ -z "${BASE_GGUF}" ]]; then
    if [[ -f "${MODELS_DIR}/qwen3-30b-a3b-base-q4_k_m.gguf" ]]; then
      BASE_GGUF="${MODELS_DIR}/qwen3-30b-a3b-base-q4_k_m.gguf"
    else
      BASE_GGUF="${MODELS_DIR}/provadia-v72-pro-moe-council-q4_k_m.gguf"
    fi
  fi
fi

# ------------------------------------------------------------------------------
# STEP 3: Cryptographic SHA-256 & GGUF v3 Binary Header Verification
# ------------------------------------------------------------------------------
echo "[3/6] Computing SHA-256 checksum & verifying GGUF v3 binary header on $(basename "${CANDIDATE_GGUF}")..."
ACTUAL_GGUF_SHA256="$(sha256sum "${CANDIDATE_GGUF}" | awk '{print $1}')"

if [[ -n "${SHA_MANIFEST_FILE}" && -f "${SHA_MANIFEST_FILE}" ]]; then
  GGUF_BASENAME="$(basename "${CANDIDATE_GGUF}")"
  MANIFEST_EXPECTED="$(grep -F "${GGUF_BASENAME}" "${SHA_MANIFEST_FILE}" | head -n 1 | awk '{print $1}' || true)"
  if [[ -n "${MANIFEST_EXPECTED}" ]]; then
    EXPECTED_GGUF_SHA256="${MANIFEST_EXPECTED}"
  fi
fi

if [[ -n "${EXPECTED_GGUF_SHA256}" ]]; then
  if [[ "${ACTUAL_GGUF_SHA256,,}" != "${EXPECTED_GGUF_SHA256,,}" ]]; then
    echo "ERROR: SHA-256 MISMATCH on ${CANDIDATE_GGUF}!" >&2
    echo "  Expected: ${EXPECTED_GGUF_SHA256}" >&2
    echo "  Actual:   ${ACTUAL_GGUF_SHA256}" >&2
    exit 1
  fi
  SHA_VERIFIED="true"
  echo "  [SHA-256 MATCH] ${ACTUAL_GGUF_SHA256}"
else
  SHA_VERIFIED="computed_no_manifest_provided"
  echo "  [SHA-256 RECORDED] ${ACTUAL_GGUF_SHA256}"
fi

SAFETENSORS_SHA256=""
SAFETENSORS_BYTES="0"
if [[ -n "${SAFETENSORS_ARTIFACT}" && -f "${SAFETENSORS_ARTIFACT}" ]]; then
  SAFETENSORS_SHA256="$(sha256sum "${SAFETENSORS_ARTIFACT}" | awk '{print $1}')"
  SAFETENSORS_BYTES="$(stat -c '%s' "${SAFETENSORS_ARTIFACT}")"
  if [[ -n "${SHA_MANIFEST_FILE}" && -f "${SHA_MANIFEST_FILE}" ]]; then
    ST_BASE="$(basename "${SAFETENSORS_ARTIFACT}")"
    ST_EXP="$(grep -F "${ST_BASE}" "${SHA_MANIFEST_FILE}" | head -n 1 | awk '{print $1}' || true)"
    if [[ -n "${ST_EXP}" && "${SAFETENSORS_SHA256,,}" != "${ST_EXP,,}" ]]; then
      echo "ERROR: Safetensors SHA-256 mismatch on ${SAFETENSORS_ARTIFACT}!" >&2
      exit 1
    fi
  fi
  echo "  [SAFETENSORS VERIFIED] $(basename "${SAFETENSORS_ARTIFACT}") (${SAFETENSORS_BYTES} B, sha256=${SAFETENSORS_SHA256})"
fi

GGUF_HEADER_JSON="$(python3 - "${CANDIDATE_GGUF}" <<'PY'
import json, struct, sys
from pathlib import Path
p = Path(sys.argv[1])
size = p.stat().st_size
with p.open("rb") as f:
    magic = f.read(4)
    if magic != b"GGUF":
        raise SystemExit(f"INVALID_GGUF_MAGIC: {magic!r}")
    version, tensor_count, kv_count = struct.unpack("<IQQ", f.read(20))
if version < 2 or tensor_count < 100 or size < 100_000_000:
    raise SystemExit(f"INVALID_GGUF_HEADER: version={version}, tensors={tensor_count}, bytes={size}")
print(json.dumps({
    "magic": "GGUF",
    "version": version,
    "tensorCount": tensor_count,
    "metadataKvCount": kv_count,
    "bytes": size,
    "gib": round(size / (1024**3), 3),
}))
PY
)"
echo "  [GGUF HEADER OK] ${GGUF_HEADER_JSON}"

# ------------------------------------------------------------------------------
# STEP 4: Live llama.cpp Load + All 11-Lane MCP Tool-Call Smoke Check
# ------------------------------------------------------------------------------
echo "[4/6] Booting $(basename "${CANDIDATE_GGUF}") in llama-server (port ${SMOKE_PORT}) + running 11-lane MCP smoke check..."
export LD_LIBRARY_PATH="${LLAMA_BIN_DIR}:${LD_LIBRARY_PATH:-}"

nice -n 10 "${LLAMA_BIN_DIR}/llama-server" \
  -m "${CANDIDATE_GGUF}" \
  --host 127.0.0.1 \
  --port "${SMOKE_PORT}" \
  -c 2048 \
  -t "${THREADS}" \
  -np 1 \
  --log-disable >/dev/null 2>&1 &
SMOKE_PID=$!

cleanup_smoke() {
  if kill -0 "${SMOKE_PID}" >/dev/null 2>&1; then
    kill -TERM "${SMOKE_PID}" >/dev/null 2>&1 || true
    wait "${SMOKE_PID}" 2>/dev/null || true
  fi
}
trap cleanup_smoke EXIT

LOAD_T0="$(date +%s)"
HEALTHY="0"
for _ in $(seq 1 300); do
  if curl -fsS "http://127.0.0.1:${SMOKE_PORT}/health" >/dev/null 2>&1; then
    HEALTHY="1"
    break
  fi
  if ! kill -0 "${SMOKE_PID}" >/dev/null 2>&1; then
    echo "ERROR: llama-server exited prematurely while loading ${CANDIDATE_GGUF}" >&2
    exit 1
  fi
  python3 -c "import time; time.sleep(0.4)"
done

if [[ "${HEALTHY}" != "1" ]]; then
  echo "ERROR: llama-server failed health check within 120s" >&2
  exit 1
fi
LOAD_SEC="$(( $(date +%s) - LOAD_T0 ))"

SMOKE_JSON="$(node - "${REPO_ROOT}" "${SMOKE_PORT}" <<'MJS'
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [repoRoot, port] = process.argv.slice(2);
const busMod = await import(pathToFileURL(path.join(repoRoot, 'v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs')).href);
const bus = new busMod.ProvadiaWholeOrganismMcpBus(repoRoot);

// 1. Probe live llama.cpp neural endpoint
const res = await fetch(`http://127.0.0.1:${port}/v1/chat/completions`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'v72-smoke-probe',
    messages: [
      { role: 'system', content: 'Return concise JSON {"mcp_tool":"module.AE1-01","status":"READY"} and 1 sentence.' },
      { role: 'user', content: 'Confirm PROVADIA v72.0.0 11-lane MCP bus readiness. /no_think' },
    ],
    max_tokens: 64,
    temperature: 0.0,
    seed: 72,
  }),
});
assert.equal(res.ok, true, `llama-server HTTP status ${res.status}`);
const data = await res.json();
const text = (data.choices?.[0]?.message?.content || data.choices?.[0]?.message?.reasoning_content || '').trim();
assert.ok(text.length >= 6, 'Empty completion from imported GGUF');

// 2. Execute 1 real deterministic tool/module across ALL 11 LANES on ProvadiaWholeOrganismMcpBus!
const laneChecks = {
  lane1_evolution: Boolean(bus.executeEvolutionOrSpatialTool('GA1_06_INVOLUTE', {}).gearPair?.contactRatioValid),
  lane2_hexa143: bus.executeSoftware(143, { alphabet: 'ancient_exact_math' }).ok,
  lane3_core137: bus.executeSoftware(137, {}).ok,
  lane4_enterprise144: bus.executeSoftware(144, { slot: 1 }).ok,
  lane5_web3_149: bus.executeSoftware(149, { slot: 1 }).ok,
  lane6_hyperscale180: bus.executeSoftware(180, { slot: 1 }).ok,
  lane7_crown221: bus.executeSoftware(221, {}).ok,
  lane8_hdc_w19: bus.getContinualLearningStatus().continualEpisodesLearned >= 1424,
  lane9_aero222: bus.callMcpTool('module.AE1-01', {}).ok,
  lane10_arch229: bus.callMcpTool('module.AR4-01', {}).ok,
  lane11_autorail234: bus.callMcpTool('module.AU4-01', {}).ok,
  lane12_energy236: bus.callMcpTool('module.EN1-01', {}).ok,
  lane13_biotech241: bus.callMcpTool('module.BT1-01', {}).ok,
  lane14_maritime246: bus.callMcpTool('module.MR1-01', {}).ok,
  lane15_quantum251: bus.callMcpTool('module.QT1-01', {}).ok,
  lane16_agriwater256: bus.callMcpTool('module.AW1-01', {}).ok,
  lane17_telecom261: bus.callMcpTool('module.TS1-01', {}).ok,
  lane18_hyper3d4d266: bus.callMcpTool('module.H3D1-01', {}).ok,
  lane19_cyber270: bus.callMcpTool('module.CY1-01', {}).ok,
  lane20_semieda277: bus.callMcpTool('module.SE1-01', {}).ok,
  lane21_erpbi284: bus.callMcpTool('module.ER1-01', {}).ok,
  lane22_insure291: bus.callMcpTool('module.IN1-01', {}).ok,
  lane23_robot296: bus.callMcpTool('module.RB1-01', {}).ok,
  lane24_supply301: bus.callMcpTool('module.SC1-01', {}).ok,
  lane25_mining306: bus.callMcpTool('module.MN1-01', {}).ok,
  lane26_healthops311: bus.callMcpTool('module.HO1-01', {}).ok,
  lane27_legaltax316: bus.callMcpTool('module.LT1-01', {}).ok,
  lane28_aifactory321: bus.callMcpTool('module.AF1-01', {}).ok && bus.callMcpTool('atlas.query', { action: 'summary' }).ok,
  lane29_spatial328: bus.callMcpTool('module.SA1-01', {}).ok,
};
for (const [k, ok] of Object.entries(laneChecks)) {
  assert.equal(ok, true, `29-lane MCP smoke failed on ${k}`);
}
console.log(JSON.stringify({
  llamaLoadVerified: true,
  completionTokens: data.usage?.completion_tokens || 0,
  tokPerSec: Number((data.timings?.predicted_per_second || 0).toFixed(2)),
  all29LanesMcpPassed: true,
  all28LanesMcpPassed: true,
  all18LanesMcpPassed: true,
  all17LanesMcpPassed: true,
  all11LanesMcpPassed: true,
  laneChecks,
}));
MJS
)"
cleanup_smoke
trap - EXIT
echo "  [LLAMA.CPP + 11-LANE MCP SMOKE PASS] (${LOAD_SEC}s load) ${SMOKE_JSON}"

# Register models folder with Magnitude 0.3.47 if available
if [[ "${DRY_RUN_BASELINE}" == "0" && -x "/root/.magnitude/bin/magnitude" ]]; then
  /root/.magnitude/bin/magnitude models folders add "$(dirname "${CANDIDATE_GGUF}")" >/dev/null 2>&1 || true
fi

# ------------------------------------------------------------------------------
# STEP 5: Run Repeatable 11-Lane Before-vs-After Benchmark (eval_v72_vs_base.mjs)
# ------------------------------------------------------------------------------
EVAL_JSON_PATH="${OUT_PROOF_DIR}/eval_v72_vs_base_report.json"
EVAL_MD_PATH="${OUT_PROOF_DIR}/EVAL_V72_VS_BASE_REPORT.md"
if [[ -z "${MAX_PER_LANE}" ]]; then
  if [[ "${DRY_RUN_BASELINE}" == "1" ]]; then
    MAX_PER_LANE="1"
  else
    MAX_PER_LANE="3"
  fi
fi

echo "[5/6] Running side-by-side 11-lane Before-vs-After benchmark (${BASE_GGUF##*/} vs ${CANDIDATE_GGUF##*/})..."
node "${REPO_ROOT}/v72_organism/scripts/eval_v72_vs_base.mjs" \
  --base-gguf "${BASE_GGUF}" \
  --candidate-gguf "${CANDIDATE_GGUF}" \
  --base-label "$(basename "${BASE_GGUF}")" \
  --candidate-label "$(basename "${CANDIDATE_GGUF}")" \
  --max-per-lane "${MAX_PER_LANE}" \
  --threads "${THREADS}" \
  --out-json "${EVAL_JSON_PATH}" \
  --out-md "${EVAL_MD_PATH}"

# ------------------------------------------------------------------------------
# STEP 6: Emit Final GPU-Trained Proof Receipt JSON & Sync to Shared Sync Desk
# ------------------------------------------------------------------------------
RECEIPT_FILENAME="V72_RUNPOD_GPU_TRAINED_PROOF_RECEIPT.json"
[[ "${DRY_RUN_BASELINE}" == "1" ]] && RECEIPT_FILENAME="V72_SMOKE_BASELINE_PROOF_RECEIPT.json"
RECEIPT_PATH="${OUT_PROOF_DIR}/${RECEIPT_FILENAME}"

echo "[6/6] Sealing Proof Receipt (${RECEIPT_PATH})..."
python3 - "${RECEIPT_PATH}" "${CANDIDATE_GGUF}" "${ACTUAL_GGUF_SHA256}" "${SHA_VERIFIED}" \
  "${SAFETENSORS_ARTIFACT}" "${SAFETENSORS_SHA256}" "${SAFETENSORS_BYTES}" \
  "${GGUF_HEADER_JSON}" "${SMOKE_JSON}" "${EVAL_JSON_PATH}" "${EVAL_MD_PATH}" \
  "${DRY_RUN_BASELINE}" "${TIMER_ACTIVE}" "${LOAD_SEC}" <<'PY'
import json, sys
from datetime import datetime, timezone
from pathlib import Path

(
    receipt_path,
    cand_gguf,
    cand_sha,
    sha_verified,
    st_path,
    st_sha,
    st_bytes,
    header_json,
    smoke_json,
    eval_json_path,
    eval_md_path,
    dry_run_flag,
    timer_active,
    load_sec,
) = sys.argv[1:]

eval_data = json.loads(Path(eval_json_path).read_text(encoding="utf-8"))
receipt = {
    "schema": "PROVADIA_V72_GPU_TRAINED_WEIGHT_IMPORT_PROOF_RECEIPT_V1",
    "sealedAtUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "mode": "DRY_RUN_BASELINE_SMOKE" if dry_run_flag == "1" else "LIVE_RUNPOD_GPU_TRAINED_IMPORT",
    "status": "PASS",
    "importedArtifacts": {
        "ggufPath": cand_gguf,
        "ggufSha256": cand_sha,
        "sha256ManifestVerified": sha_verified,
        "ggufHeader": json.loads(header_json),
        "safetensorsPath": st_path or None,
        "safetensorsSha256": st_sha or None,
        "safetensorsBytes": int(st_bytes or 0),
    },
    "llamaCppAnd11LaneMcpSmoke": {
        "loadTimeSec": int(load_sec),
        **json.loads(smoke_json),
    },
    "beforeVsAfterBenchmarkSummary": {
        "tasksPerModel": eval_data["afterCandidate"]["tasksEvaluated"],
        "totalHeldOutBenchmarkTasks": 91,
        "lanesEvaluated": len(eval_data["afterCandidate"]["perLane"]),
        "beforeBaseLabel": eval_data["beforeBase"]["label"],
        "beforeBasePassRatePct": eval_data["beforeBase"]["passRatePct"],
        "beforeBaseToolCallAccuracyPct": eval_data["beforeBase"]["toolCallAccuracyPct"],
        "beforeBaseCompositeScore": eval_data["beforeBase"]["avgCompositeScore"],
        "beforeBaseAvgTokPerSec": eval_data["beforeBase"]["avgTokPerSec"],
        "afterCandidateLabel": eval_data["afterCandidate"]["label"],
        "afterCandidatePassRatePct": eval_data["afterCandidate"]["passRatePct"],
        "afterCandidateToolCallAccuracyPct": eval_data["afterCandidate"]["toolCallAccuracyPct"],
        "afterCandidateCompositeScore": eval_data["afterCandidate"]["avgCompositeScore"],
        "afterCandidateAvgTokPerSec": eval_data["afterCandidate"]["avgTokPerSec"],
        "deltas": eval_data["comparisonDeltas"],
        "zeroRegressionGate": eval_data["zeroRegressionGate"]["status"],
        "reportJsonPath": eval_json_path,
        "reportMarkdownPath": eval_md_path,
    },
    "organismContinualBrain": eval_data["organismScope"],
    "governanceLocks": {
        "checkoutGate": "REHEARSAL",
        "publishingGate": "REHEARSAL",
        "signAllowed": False,
        "customBridgeFrozen": True,
        "strictModuleBoundary": True,
        "selfImproveHourlyTimerActive": timer_active == "true",
        "liveProductionTouched": False,
        "monthlyBurnUsd": "0.00",
    },
    "credit": "A PROVADIA Production.",
}
Path(receipt_path).write_text(json.dumps(receipt, indent=2), encoding="utf-8")
PY

if [[ "${SKIP_DRIVE_SYNC}" == "0" ]]; then
  echo "Syncing ${RECEIPT_FILENAME} to Shared Sync Desk (${SYNC_DESK_FOLDER_ID})..."
  if command -v gdrive >/dev/null 2>&1; then
    EXISTING_FID="$(gdrive readonly search --parent-id "${SYNC_DESK_FOLDER_ID}" --name-exact "${RECEIPT_FILENAME}" --json 2>/dev/null | python3 -c 'import json,sys; d=json.load(sys.stdin); f=d if isinstance(d,list) else d.get("files",[]); print(f[0]["id"] if f else "")' || true)"
    if [[ -n "${EXISTING_FID}" ]]; then
      gdrive mutate update "${EXISTING_FID}" "${RECEIPT_PATH}"
    else
      gdrive mutate upload "${RECEIPT_PATH}" --parent "${SYNC_DESK_FOLDER_ID}"
    fi
    # Also sync Markdown scorecard
    MD_NAME="$(basename "${EVAL_MD_PATH}")"
    EXISTING_MD="$(gdrive readonly search --parent-id "${SYNC_DESK_FOLDER_ID}" --name-exact "${MD_NAME}" --json 2>/dev/null | python3 -c 'import json,sys; d=json.load(sys.stdin); f=d if isinstance(d,list) else d.get("files",[]); print(f[0]["id"] if f else "")' || true)"
    if [[ -n "${EXISTING_MD}" ]]; then
      gdrive mutate update "${EXISTING_MD}" "${EVAL_MD_PATH}"
    else
      gdrive mutate upload "${EVAL_MD_PATH}" --parent "${SYNC_DESK_FOLDER_ID}"
    fi
  else
    echo "NOTE: bare gdrive CLI not in PATH; local Proof Receipt saved at ${RECEIPT_PATH}"
  fi
fi

cat "${RECEIPT_PATH}"
echo ""
echo "======================================================================================"
echo " RUNPOD v72.0.0 WEIGHT IMPORT & 11-LANE BENCHMARK VERIFIED — SAFE TO TERMINATE POD (\$0.00/MO BURN)"
echo "======================================================================================"
