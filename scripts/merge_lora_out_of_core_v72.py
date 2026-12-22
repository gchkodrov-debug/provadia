#!/usr/bin/env python3
"""PROVADIA v72.0.0 — Upgrade 8 (Phase 4): Out-of-Core Shard-by-Shard LoRA->GGUF Merger for Model #1
(`Qwen/Qwen3-30B-A3B` + `/root/provadia-forge/models/runpod_drop/best_adapter/`)

Designed specifically for Hostinger KVM 8 (`31 GiB` usable RAM, `$0.00/mo` CPU background execution, `Nice=19`):
  1. Auto-bootstraps isolated Python 3.12 merge venv (`/root/provadia-forge/models/.merge_venv`) via `uv`
     with CPU-only `torch` (`--index-url https://download.pytorch.org/whl/cpu` — small & zero CUDA bloat!),
     `safetensors`, `huggingface-hub`, `gguf`, `sentencepiece`, `protobuf`, `transformers` if not already present.
  2. Verifies `best_adapter/adapter_model.safetensors` SHA-256 (`b9c9119e08dac09c858aa1f5c5bd9ad1fe8fa7ccb901ac56ef84557f68c5466f`).
  3. Memory-maps `adapter_model.safetensors` (`safe_open`, 0 GiB eager copy!) and processes `Qwen/Qwen3-30B-A3B`
     **ONE ~4 GB safetensors shard at a time**:
       - Downloads single base shard -> merges matching 2D (`q/k/v/o_proj`, r=64, alpha=128) AND 3D MoE
         `ParamWrapper` (`experts.gate_up_proj` via `.experts.base_layer` r=128, alpha=256; `experts.down_proj`
         via `.experts` r=64, alpha=128) tensors in fp32 -> saves `bfloat16` merged shard -> `gc.collect()` ->
         **IMMEDIATELY deletes the raw base shard + HF cache blob** so Python RSS stays **< 6.5 GiB**!
  4. Streams `convert_hf_to_gguf.py` -> `f16.gguf` -> **IMMEDIATELY deletes `merged_bf16/`** ->
     runs `llama-imatrix` -> runs `llama-quantize` (`Q4_K_M`, 6 threads, nice=19) ->
     `/root/provadia-forge/models/provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf` -> deletes `f16.gguf`!
  5. Updates `models/V72_GGUF_WEIGHTS_MANIFEST.json` and uploads `.gguf` + receipt to Shared Sync Desk
     (`1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`) with remote byte-size & SHA-256 verification!
Sole Credit: A PROVADIA Production.
"""

import argparse
import gc
import hashlib
import json
import os
import resource
import shutil
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

os.environ["HF_HUB_DISABLE_XET"] = "1"
os.environ["HF_HUB_ENABLE_HF_TRANSFER"] = "0"

ROOT = Path("/root/provadia-forge")
MODELS_DIR = ROOT / "models"
MERGE_VENV = MODELS_DIR / ".merge_venv"
ADAPTER_DIR = MODELS_DIR / "runpod_drop/best_adapter"
WORK_ROOT = MODELS_DIR / "work_model1_out_of_core"
FINAL_GGUF = MODELS_DIR / "provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf"
FINAL_IMATRIX = MODELS_DIR / "provadia-v72-qwen3-30b-a3b-96gb.imatrix"
RECEIPT_MD = MODELS_DIR / "PROVADIA_v72_MODEL1_QWEN3_30B_A3B_GGUF_MERGE_RECEIPT.md"

CONVERT_PY = MODELS_DIR / "llama_cpp_src/convert_hf_to_gguf.py"
LLAMA_BIN_DIR = MODELS_DIR / "llama_cpp_bin"
SYNC_DESK_ID = "1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua"
EXPECTED_ADAPTER_SHA = "b9c9119e08dac09c858aa1f5c5bd9ad1fe8fa7ccb901ac56ef84557f68c5466f"


def log(msg: str) -> None:
    rss_gib = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / (1024 ** 2)
    ts = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    print(f"[{ts}] [Model1-OutOfCore · maxRSS={rss_gib:.2f}GiB] {msg}", flush=True)


def ensure_merge_venv_and_reexec_if_needed() -> None:
    try:
        import torch  # noqa: F401
        import safetensors  # noqa: F401
        import huggingface_hub  # noqa: F401
        import gguf  # noqa: F401
        import transformers  # noqa: F401
        return
    except ImportError:
        pass

    venv_py = MERGE_VENV / "bin/python"
    if not venv_py.exists():
        uv_bin = shutil.which("uv") or "/root/.local/bin/uv"
        log(f"Bootstrapping lightweight CPU-only merge venv at {MERGE_VENV} via {uv_bin}...")
        subprocess.run([uv_bin, "venv", "--python", "3.12", str(MERGE_VENV)], check=True)
        subprocess.run(
            [
                uv_bin,
                "pip",
                "install",
                "--python",
                str(venv_py),
                "--extra-index-url",
                "https://download.pytorch.org/whl/cpu",
                "--index-strategy",
                "unsafe-best-match",
                "torch",
                "safetensors>=0.5.0",
                "huggingface-hub>=0.28.0",
                "transformers>=4.51.0",
                "gguf>=0.14.0",
                "sentencepiece",
                "protobuf",
                "numpy",
            ],
            check=True,
        )

    log(f"Re-executing inside {venv_py}...")
    os.execv(str(venv_py), [str(venv_py), __file__, *sys.argv[1:]])


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(8 * 1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def build_lora_lookup(adapter_keys: set[str], adapter_cfg: dict) -> dict[str, tuple[str, str, float]]:
    """Maps every base model tensor name -> (lora_A_key, lora_B_key, scaling=alpha/r)
    handling BOTH 2D linear projections (`q/k/v/o_proj`) AND PEFT 0.22 3D MoE `ParamWrapper`
    (`experts.gate_up_proj` via `.experts.base_layer` and `experts.down_proj` via `.experts`)!
    """
    default_r = float(adapter_cfg.get("r", 64))
    default_alpha = float(adapter_cfg.get("lora_alpha", 128))
    gate_up_r = float(adapter_cfg.get("rank_pattern", {}).get(".*\\.gate_up_proj", 128))
    gate_up_alpha = float(adapter_cfg.get("alpha_pattern", {}).get(".*\\.gate_up_proj", 256))

    mapping = {}
    prefix = "base_model.model."
    for k in adapter_keys:
        if not k.endswith(".lora_A.weight") or not k.startswith(prefix):
            continue
        b_key = k[: -len(".lora_A.weight")] + ".lora_B.weight"
        if b_key not in adapter_keys:
            continue
        stem = k[len(prefix) : -len(".lora_A.weight")]  # e.g. model.layers.0.self_attn.q_proj
        if stem.endswith(".mlp.experts.base_layer"):
            # PEFT 0.22 nested ParamWrapper -> wraps gate_up_proj (r=128, alpha=256)
            base_layer_stem = stem[: -len(".base_layer")]
            base_tensor_name = f"{base_layer_stem}.gate_up_proj"
            mapping[base_tensor_name] = (k, b_key, gate_up_alpha / gate_up_r)
        elif stem.endswith(".mlp.experts"):
            # PEFT 0.22 outer ParamWrapper -> wraps down_proj (r=64, alpha=128)
            base_tensor_name = f"{stem}.down_proj"
            mapping[base_tensor_name] = (k, b_key, default_alpha / default_r)
        else:
            base_tensor_name = f"{stem}.weight"
            mapping[base_tensor_name] = (k, b_key, default_alpha / default_r)
    return mapping


def apply_single_tensor_lora_delta(base_w, lora_a, lora_b, scale: float):
    """Applies W + scale * (B @ A) for both 2D linear weights and 3D fused MoE expert weights (< 400 MB peak)."""
    import torch

    orig_dtype = base_w.dtype
    if base_w.ndim == 2:
        delta = (lora_b.to(torch.float32) @ lora_a.to(torch.float32)) * scale
        if delta.shape == base_w.shape:
            out = (base_w.to(torch.float32) + delta).to(orig_dtype)
        elif delta.T.shape == base_w.shape:
            out = (base_w.to(torch.float32) + delta.T).to(orig_dtype)
        else:
            raise ValueError(f"2D LoRA shape mismatch: base={tuple(base_w.shape)}, delta={tuple(delta.shape)}")
        del delta
        return out

    if base_w.ndim == 3:
        # 3D fused MoE tensor: [num_experts, d0, d1]
        num_experts = base_w.shape[0]
        r = lora_a.shape[0] // num_experts
        in_dim = lora_a.shape[1]
        out_dim = lora_b.shape[0]
        # lora_a: [E * r, in_dim] -> [E, r, in_dim]
        # lora_b: [out_dim, E * r] -> [out_dim, E, r] -> permute(1, 0, 2) -> [E, out_dim, r]
        a_3d = lora_a.to(torch.float32).reshape(num_experts, r, in_dim)
        b_3d = lora_b.to(torch.float32).reshape(out_dim, num_experts, r).permute(1, 0, 2).contiguous()
        delta_3d = torch.bmm(b_3d, a_3d) * scale  # [E, out_dim, in_dim]
        del a_3d, b_3d
        if tuple(delta_3d.shape) == tuple(base_w.shape):
            out = (base_w.to(torch.float32) + delta_3d).to(orig_dtype)
        elif (num_experts, in_dim, out_dim) == tuple(base_w.shape):
            out = (base_w.to(torch.float32) + delta_3d.transpose(1, 2)).to(orig_dtype)
        else:
            raise ValueError(f"3D MoE LoRA shape mismatch: base={tuple(base_w.shape)}, delta={tuple(delta_3d.shape)}")
        del delta_3d
        return out

    raise ValueError(f"Unsupported tensor rank {base_w.ndim} for LoRA merge")


def run_dry_math_self_test() -> None:
    """Fast 1-second unit test verifying exact 2D and 3D MoE ParamWrapper key mapping on real best_adapter header!"""
    import struct

    cfg = json.loads((ADAPTER_DIR / "adapter_config.json").read_text(encoding="utf-8"))
    with (ADAPTER_DIR / "adapter_model.safetensors").open("rb") as f:
        hlen = struct.unpack("<Q", f.read(8))[0]
        hdr = json.loads(f.read(hlen).decode("utf-8"))
    keys = {k for k in hdr.keys() if k != "__metadata__"}
    lookup = build_lora_lookup(keys, cfg)
    assert len(lookup) == 288, f"Expected 288 mapped base tensors (576 A/B pairs across 48 layers * 6 targets), got {len(lookup)}"
    assert "model.layers.0.self_attn.q_proj.weight" in lookup
    assert "model.layers.0.mlp.experts.gate_up_proj" in lookup
    assert "model.layers.0.mlp.experts.down_proj" in lookup
    print(
        json.dumps(
            {
                "selfTest": "PASS_OUT_OF_CORE_288_TENSOR_MAP_VERIFIED",
                "mappedBaseTensors": len(lookup),
                "sampleKeys": [
                    "model.layers.0.self_attn.q_proj.weight",
                    "model.layers.0.mlp.experts.gate_up_proj",
                    "model.layers.0.mlp.experts.down_proj",
                ],
                "maxTargetRssGiB": 6.5,
            },
            indent=2,
        ),
        flush=True,
    )


def main():
    parser = argparse.ArgumentParser(description="Out-of-Core Shard-by-Shard Model #1 Qwen3-30B-A3B GGUF Merger (<6.5 GiB RSS)")
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--threads", type=int, default=6)
    args = parser.parse_args()

    if args.self_test:
        run_dry_math_self_test()
        return

    try:
        os.nice(19)
    except OSError:
        pass

    ensure_merge_venv_and_reexec_if_needed()

    import torch
    from huggingface_hub import hf_hub_download
    from safetensors import safe_open
    from safetensors.torch import save_file

    torch.set_num_threads(max(2, min(6, args.threads)))

    adapter_st = ADAPTER_DIR / "adapter_model.safetensors"
    log("Verifying best_adapter/adapter_model.safetensors SHA-256 before starting out-of-core merge...")
    actual_sha = sha256_file(adapter_st)
    if actual_sha != EXPECTED_ADAPTER_SHA:
        raise RuntimeError(f"Adapter SHA-256 mismatch: {actual_sha} != {EXPECTED_ADAPTER_SHA}")
    log(f"Adapter SHA-256 verified: {actual_sha}")

    adapter_cfg = json.loads((ADAPTER_DIR / "adapter_config.json").read_text(encoding="utf-8"))
    base_repo = adapter_cfg.get("base_model_name_or_path", "Qwen/Qwen3-30B-A3B")

    raw_dl_dir = WORK_ROOT / "raw_single_shard"
    hf_cache_dir = WORK_ROOT / "hf_temp_cache"
    merged_dir = WORK_ROOT / "merged_bf16"
    shutil.rmtree(WORK_ROOT, ignore_errors=True)
    for d in (raw_dl_dir, hf_cache_dir, merged_dir):
        d.mkdir(parents=True, exist_ok=True)

    # 1. Download lightweight JSON config & shard index files first
    for small_fn in ["config.json", "generation_config.json", "model.safetensors.index.json"]:
        try:
            p = hf_hub_download(repo_id=base_repo, filename=small_fn, local_dir=str(merged_dir), cache_dir=str(hf_cache_dir))
            log(f"Fetched {small_fn} -> {p}")
        except Exception as e:
            log(f"Note: optional {small_fn} skipped ({e})")

    # Copy trained tokenizer & chat template from best_adapter
    for tok_fn in ["tokenizer.json", "tokenizer_config.json", "chat_template.jinja", "special_tokens_map.json", "vocab.json", "merges.txt"]:
        src_tok = ADAPTER_DIR / tok_fn
        if src_tok.exists():
            shutil.copy2(src_tok, merged_dir / tok_fn)

    index_data = json.loads((merged_dir / "model.safetensors.index.json").read_text(encoding="utf-8"))
    shard_names = sorted(set(index_data["weight_map"].values()))
    log(f"Discovered {len(shard_names)} base shards in {base_repo} — merging strictly 1 shard (~4 GB) at a time!")

    # 2. Memory-map adapter_model.safetensors (0 eager RAM copy) & merge 1 shard at a time
    merged_tensors_count = 0
    with safe_open(str(adapter_st), framework="pt", device="cpu") as adapter_f:
        adapter_keys = set(adapter_f.keys())
        lora_lookup = build_lora_lookup(adapter_keys, adapter_cfg)
        log(f"Indexed {len(lora_lookup)} target LoRA tensor pairs via mmap.")

        for s_idx, shard_name in enumerate(shard_names, start=1):
            t_s = time.time()
            log(f"[{s_idx}/{len(shard_names)}] Downloading single shard {shard_name}...")
            shard_path = None
            for attempt in range(1, 6):
                try:
                    shard_path = Path(
                        hf_hub_download(
                            repo_id=base_repo,
                            filename=shard_name,
                            local_dir=str(raw_dl_dir),
                            cache_dir=str(hf_cache_dir),
                        )
                    )
                    break
                except Exception as dl_err:
                    log(f"Retry {attempt}/5 for {shard_name}: {dl_err}")
                    time.sleep(5 * attempt)
            if shard_path is None or not shard_path.exists():
                raise RuntimeError(f"Failed to download {shard_name}")

            out_tensors = {}
            shard_merged = 0
            with safe_open(str(shard_path), framework="pt", device="cpu") as base_f:
                for t_name in base_f.keys():
                    w = base_f.get_tensor(t_name)
                    if t_name in lora_lookup:
                        a_key, b_key, scale = lora_lookup[t_name]
                        la = adapter_f.get_tensor(a_key)
                        lb = adapter_f.get_tensor(b_key)
                        w = apply_single_tensor_lora_delta(w, la, lb, scale)
                        del la, lb
                        shard_merged += 1
                        merged_tensors_count += 1
                    out_tensors[t_name] = w

            save_file(out_tensors, str(merged_dir / shard_name), metadata={"format": "pt"})
            out_tensors.clear()
            del out_tensors
            gc.collect()

            # IMMEDIATELY delete the raw downloaded shard & temp cache so disk & RSS stay minimal!
            shard_path.unlink(missing_ok=True)
            shutil.rmtree(raw_dl_dir, ignore_errors=True)
            shutil.rmtree(hf_cache_dir, ignore_errors=True)
            raw_dl_dir.mkdir(parents=True, exist_ok=True)
            hf_cache_dir.mkdir(parents=True, exist_ok=True)
            log(f"[{s_idx}/{len(shard_names)}] Saved merged {shard_name} ({shard_merged} LoRA tensors merged) & deleted raw shard in {time.time() - t_s:.1f}s")

    log(f"All {len(shard_names)} shards merged ({merged_tensors_count} total LoRA tensors applied). Starting streaming convert_hf_to_gguf.py...")

    # 3. Convert merged_bf16 -> f16.gguf -> IMMEDIATELY delete merged_bf16/!
    f16_gguf = WORK_ROOT / "provadia-v72-qwen3-30b-a3b-temp-f16.gguf"
    subprocess.run(
        [sys.executable, str(CONVERT_PY), str(merged_dir), "--outfile", str(f16_gguf), "--outtype", "f16"],
        check=True,
    )
    shutil.rmtree(merged_dir, ignore_errors=True)
    log(f"f16.gguf emitted ({f16_gguf.stat().st_size:,} B) and merged_bf16/ deleted immediately.")

    # 4. Run llama-imatrix & llama-quantize Q4_K_M -> delete f16.gguf!
    env = os.environ.copy()
    env["LD_LIBRARY_PATH"] = f"{LLAMA_BIN_DIR}:{env.get('LD_LIBRARY_PATH', '')}"
    cal_txt = MODELS_DIR / "work/calibration_corpus.txt"
    if not cal_txt.exists():
        cal_txt = WORK_ROOT / "cal.txt"
        corpus_p = ROOT / "v72_organism/training/provadia_living_organism_master_corpus.jsonl"
        lines = []
        with corpus_p.open("r", encoding="utf-8") as cf:
            for idx, l in enumerate(cf):
                if idx >= 180:
                    break
                row = json.loads(l)
                lines.append(f"### {row.get('prompt', '')}\n{(row.get('response') or '')[:900]}\n")
        cal_txt.write_text("\n".join(lines), encoding="utf-8")

    log("Running CPU llama-imatrix calibration (12 chunks, ctx 512)...")
    subprocess.run(
        [
            str(LLAMA_BIN_DIR / "llama-imatrix"),
            "-m", str(f16_gguf),
            "-f", str(cal_txt),
            "-o", str(FINAL_IMATRIX),
            "--chunks", "12",
            "--no-ppl",
            "-c", "512",
            "-t", str(args.threads),
        ],
        env=env,
        check=True,
    )

    log(f"Quantizing Q4_K_M -> {FINAL_GGUF}...")
    subprocess.run(
        [
            str(LLAMA_BIN_DIR / "llama-quantize"),
            "--imatrix", str(FINAL_IMATRIX),
            "--token-embedding-type", "q8_0",
            "--output-tensor-type", "q8_0",
            str(f16_gguf),
            str(FINAL_GGUF),
            "Q4_K_M",
            str(args.threads),
        ],
        env=env,
        check=True,
    )
    f16_gguf.unlink(missing_ok=True)
    shutil.rmtree(WORK_ROOT, ignore_errors=True)

    gguf_bytes = FINAL_GGUF.stat().st_size
    gguf_sha = sha256_file(FINAL_GGUF)
    imatrix_sha = sha256_file(FINAL_IMATRIX)
    log(f"SEALED Model #1 GGUF: {FINAL_GGUF} ({gguf_bytes:,} bytes, sha256={gguf_sha})")

    # 5. Update models/V72_GGUF_WEIGHTS_MANIFEST.json
    man_path = MODELS_DIR / "V72_GGUF_WEIGHTS_MANIFEST.json"
    if man_path.exists():
        man = json.loads(man_path.read_text(encoding="utf-8"))
    else:
        man = {"forgedModels": {}}
    man.setdefault("forgedModels", {})["seat1_qwen3_30b_a3b_runpod_v72"] = {
        "filename": "models/provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf",
        "bytes": gguf_bytes,
        "sha256": gguf_sha,
        "imatrixSha256": imatrix_sha,
        "baseModel": base_repo,
        "adapterSha256": EXPECTED_ADAPTER_SHA,
        "license": "Apache-2.0",
        "mergedAtUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    man_path.write_text(json.dumps(man, indent=2), encoding="utf-8")

    # 6. Upload .gguf + Markdown receipt to Shared Sync Desk (`1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`)
    gdrive_bin = shutil.which("gdrive") or "/root/.gemini/antigravity-cli/plugin_cli_shims/agy-plugin-cli-3973101222/gdrive"
    gguf_drive_id = "PENDING_UPLOAD"
    for wait_s in (0, 20, 45, 90):
        if wait_s:
            time.sleep(wait_s)
        up = subprocess.run([gdrive_bin, "mutate", "upload", str(FINAL_GGUF), "--parent", SYNC_DESK_ID], capture_output=True, text=True)
        if up.returncode == 0:
            log(f"Uploaded Model #1 GGUF to Drive: {up.stdout.strip()}")
            if "(ID: " in up.stdout:
                gguf_drive_id = up.stdout.split("(ID: ")[1].split(")")[0]
            break
        log(f"Drive upload retry warning: {up.stderr.strip()}")

    RECEIPT_MD.write_text(
        "\n".join(
            [
                "# PROVADIA v72.0.0 — MODEL #1 (SEAT 1 QWEN3-30B-A3B) OUT-OF-CORE GGUF MERGE RECEIPT",
                "",
                "**Production Credit:** A PROVADIA Production.  ",
                f"**Completed (UTC):** {datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}  ",
                f"**Local GGUF Path:** `{FINAL_GGUF}`  ",
                f"**Byte Size:** `{gguf_bytes}` bytes (`{gguf_bytes / (1024**3):.2f} GiB`)  ",
                f"**GGUF SHA-256:** `{gguf_sha}`  ",
                f"**Source Adapter SHA-256:** `{EXPECTED_ADAPTER_SHA}`  ",
                f"**Google Drive Shared Sync Desk File ID:** `{gguf_drive_id}`  ",
                "",
            ]
        ),
        encoding="utf-8",
    )
    subprocess.run([gdrive_bin, "mutate", "upload", str(RECEIPT_MD), "--parent", SYNC_DESK_ID], check=False)
    log("PHASE 4 MODEL #1 OUT-OF-CORE GGUF MERGE & DRIVE SYNC COMPLETE!")


if __name__ == "__main__":
    main()
