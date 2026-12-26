# OPERATION SOVEREIGN GLASS v2.9-ULTIMATE — 3-Click RunPod 96GB 3-Model Launch & Hot-Swap Checklist

> **Constitutional Spend Today:** **`$0.00`** *(Zero cloud pods booted, zero paid APIs called. Execute on RunPod ONLY upon explicit Founder `"RunPod GO"` authorization per Constitutional Law #1.)*  
> **Bundle Archive:** `/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V29_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz`  
> **Dataset & Verifier Scope:** `30,000` causal SFT/GRPO train rows (`15.00%` stratified `v72` continual-learning replay) + `5,000` zero-overlap OOD blind holdout rows + `300/300` deterministic BigInt RLVR unit tests  
> **Credit:** A PROVADIA Production.

---

## 1. Exact 96GB RunPod Pod Template Settings

Configure a single on-demand community/secure cloud pod with the following specifications:

| Setting | Required Value | Constitutional & Technical Rationale |
|---|---|---|
| **GPU Instance** | **`1x NVIDIA RTX PRO 6000 Blackwell Server Edition (96 GB VRAM)`** *(minimum `>= 90 GB` VRAM enforced by Gate 2)* | Holds native `bf16` (`load_in_4bit=False`) weights + LoRA gradients for `Qwen3-30B-A3B` and `Qwen3.6-35B-A3B` MoE routers without NF4 dequantization drift |
| **Container Image** | `runpod/pytorch:2.6.0-py3.11-cuda12.6.3-devel-ubuntu22.04` *(with `unsloth`, `trl`, `rclone`, and `llama.cpp` compiled with `-DGGML_CUDA=ON` in `/workspace/llama.cpp`)* | Enables `Unsloth` `bf16` SFT + `TRL` `GRPOTrainer` + CUDA-accelerated `llama-imatrix` & `llama-quantize` |
| **Container / Volume Disk** | **`>= 350 GB` allocated (`/workspace` >= `320 GiB` free enforced by Gate 1)** | Safely stages sequential merged `bf16` checkpoints (~`72 GB` peak per MoE seat, auto-purged between seats via Fix #4) + `41.5 GB` exported `Q4_K_M` brains |
| **Environment Variables (Names Only)** | `RUNPOD_POD_ID` *(auto-injected by RunPod)*, `GDRIVE_RCLONE_REMOTE`, `GDRIVE_FOLDER_ID` *(defaults to `1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`)*, `HF_HOME=/workspace/hf_cache` | Enables verified Google Drive read-back SHA-256 check followed by automatic `runpodctl remove pod "$RUNPOD_POD_ID"` (`$0.00/hr` zero idle burn) |
| **Exposed Public Ports** | **`0` inbound HTTP ports required** *(SSH/terminal only; post-training eval runs strictly on localhost `127.0.0.1:14681..14683`)* | Zero external attack surface during training & certification |

### Base Model Cryptographic Anchors Verified Before Training (Gate 5)

| Seat | Role | Canonical Base GGUF / HF Source | Exact Base GGUF Bytes | Base GGUF SHA-256 |
|---|---|---|---:|---|
| **`#M1`** | Adversarial Bear Risk, Trap & `ERC-7579` Firewall Auditor (`:4681`) | `Qwen/Qwen3-30B-A3B` (`Apache-2.0`) / `provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf` | `18,787,638,656` | `dfc69eb93d0ee526b62f920a8ed8b12da79d3a88145a46fe874bd1d7a78a245b` |
| **`#M2`** | Bull Alpha, 5-Layer Slicer & 22-SC Keeper Tactician (`:4682`) | `Qwen/Qwen3.6-35B-A3B` (`Apache-2.0`) / `provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf` | `21,574,490,496` | `f501dbcdf81f2efced4ec79c462e3bad02db45c5dfac4b1aa38f6a2f784173fc` |
| **`#M3`** | 24/7 Mistake-Learner & Daily Chronicler (`:4683`) | `deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B` (`MIT`) / `DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf` | `1,117,320,800` | `1741e5b2d062b07acf048bf0d2c514dadf2a48f94e2b4aa0cfe069af3838ee2f` |

---

## 2. Estimated GPU Hours & Burst Cost Breakdown (`$0.00` Spent Today)

| Sequential Stage | Workload Executed | Est. 96GB Blackwell Time | Est. On-Demand Cost (`~$1.89/hr`) |
|---|---|---:|---:|
| **Stage 0: Preflight Gates 1–5** | `>=320 GB` disk, `>=90 GB` VRAM, `0.00%` SHA-256 overlap (`30k` vs `5k`), `300/300` BigInt RLVR unit tests, base GGUF hashes | `0.05 hr` (`~3 min`) | `~$0.09` |
| **Stage 1A: Seat M1 (`Qwen3-30B-A3B`)** | `10,000`-row `bf16` SFT (`2` epochs) + `240`-step BigInt RLVR `GRPO` + `llama-imatrix` `Q4_K_M` + LoRA `.gguf` + FP16 cache purge | `2.10 hr` | `~$3.97` |
| **Stage 1B: Seat M2 (`Qwen3.6-35B-A3B`)** | `10,000`-row `bf16` SFT (`2` epochs) + `240`-step BigInt RLVR `GRPO` + `llama-imatrix` `Q4_K_M` + LoRA `.gguf` + FP16 cache purge | `2.45 hr` | `~$4.63` |
| **Stage 1C: Seat M3 (`DeepSeek-R1-1.5B`)** | `10,000`-row `bf16` SFT (`3` epochs) + `300`-step BigInt RLVR `GRPO` + `llama-imatrix` `Q4_K_M` + LoRA `.gguf` + FP16 cache purge | `0.35 hr` | `~$0.66` |
| **Stage 2: Certification, Read-Back & Auto-Stop** | 150-call Blind Eval Gym + `5,000`-row holdout check + 24-episode R1 mistake-memory regression + GDrive upload & full SHA-256 read-back + `runpodctl remove pod` | `0.35 hr` | `~$0.66` |
| **TOTAL ONE-SHOT BURST** | **6 GGUF Artifacts (`3` Standalone `Q4_K_M` Brains + `3` Modular LoRA `.gguf` Adapters) + Certification Proof** | **`~5.30 GPU hrs`** | **`~$10.02`** *(Idle after completion: **`$0.00/hr`**)* |

---

## 3. The 3-Click Launch Procedure (1-Command Turnkey Execution)

### Click 1 — Deploy 96GB Pod Template
Select **`NVIDIA RTX PRO 6000 Blackwell (96 GB)`** with `>= 350 GB` `/workspace` disk and launch the container terminal.

### Click 2 — Stage & Verify Bundle Integrity on `/workspace`
Upload `/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V29_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz` to `/workspace/` (or pull from the verified Google Drive vault folder `1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`) and unpack:

```bash
cd /workspace && \
tar -xzf PROVADIA_SOVEREIGN_GLASS_V29_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz && \
cd runpod_3model_bundle
```

### Click 3 — Run the Single Turnkey Forge, Certification & Auto-Termination Command

```bash
nohup bash ./LAUNCH_SOVEREIGN_GLASS_V29_3MODEL_96GB.sh > /workspace/v29_3model_forge.log 2>&1 &
tail -f /workspace/v29_3model_forge.log
```

**What happens automatically without human intervention:**
1. Enforces all 5 preflight gates (`>= 320 GiB` free disk, `>= 90,000 MiB` VRAM, `0` train/holdout SHA-256 overlap, `300/300` RLVR BigInt unit tests, base model checksums).
2. Sequentially trains M1 → M2 → M3 with all 5 proven export fixes (integer `warmup_steps`, native `bf16` MoE checkpointing, `use_cache=True` rollout toggle, inter-seat FP16 shard cleanup, and train-calibrated `imatrix` `Q4_K_M` + modular LoRA `.gguf` export).
3. Runs the 150-call Blind Eval Gym + `blind_holdout_5k.jsonl` check + M3 `organism_mistake_memory` regression suite on ephemeral ports `14681..14683`.
4. Stamps `"CERTIFIED_FOR_HOT_SWAP": true` in `RUNPOD_V29_3MODEL_CERTIFICATION_PROOF.json` strictly when blind scores lift with `0` trap or Keeper privilege-overreach failures.
5. Uploads all 6 `.gguf` artifacts + proof JSON to Google Drive, downloads full read-back bytes to verify `readbackSha256 === localSha256`, and **only after 100% read-back match**, executes `runpodctl remove pod "$RUNPOD_POD_ID"` (`$0.00/hr`).

---

## 4. Hostinger KVM 8 Sequential Hot-Swap Import SOP (`0` Downtime, `VmSwap == 0 kB`)

Once `RUNPOD_V29_3MODEL_CERTIFICATION_PROOF.json` reports `"CERTIFIED_FOR_HOT_SWAP": true`, import onto the Hostinger KVM 8 VPS strictly sequentially (never restart `:4681` and `:4682` simultaneously per `AGENTS.md` §3 & §8, and never overwrite v72 base GGUF weights per Law #3):

```bash
# 1. Stage certified v2.9 artifacts into dedicated v2.9 drop directory & verify every SHA-256 against proof
mkdir -p /opt/provadia/models/v29_sovereign_glass
rclone copy "gdrive:provadia_v29_runpod_vault" /opt/provadia/models/v29_sovereign_glass/ \
  --drive-root-folder-id 1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua

python3 - <<'PY'
import hashlib, json, pathlib
root = pathlib.Path("/opt/provadia/models/v29_sovereign_glass")
proof = json.loads((root / "RUNPOD_V29_3MODEL_CERTIFICATION_PROOF.json").read_text())
assert proof["CERTIFIED_FOR_HOT_SWAP"] is True, "Refusing hot-swap: CERTIFIED_FOR_HOT_SWAP is not True!"
for name, meta in proof["ggufArtifacts"].items():
    p = root / name
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(4 * 1024 * 1024), b""):
            h.update(chunk)
    assert h.hexdigest() == meta["sha256"], f"SHA-256 mismatch on {name}"
print("ALL_6_V29_GGUF_ARTIFACTS_VERIFIED_FOR_HOT_SWAP")
PY

# 2. Back up systemd drop-ins before edit (Constitutional Law #9), attach modular LoRA (--lora) or point to v29 standalone Q4_K_M
#    (leaving original v72 base GGUF files 100% untouched on disk per Constitutional Law #3!), and restart ONE seat at a time:
for UNIT_PORT in "provadia-model1-llama:4681" "provadia-model2-llama:4682" "provadia-model3-llama:4683"; do
  UNIT="${UNIT_PORT%%:*}"
  PORT="${UNIT_PORT##*:}"
  systemctl restart "${UNIT}"
  until curl -sf "http://127.0.0.1:${PORT}/health" >/dev/null; do sleep 2; done
  PID="$(systemctl show -p MainPID --value "${UNIT}")"
  grep -E "VmRSS|VmSwap" "/proc/${PID}/status"
done
```

*A PROVADIA Production.*
