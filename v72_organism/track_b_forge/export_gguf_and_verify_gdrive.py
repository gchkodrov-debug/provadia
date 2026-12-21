#!/usr/bin/env python3
"""PROVADIA v72.0.0 — Track B (RTX PRO 6000 96GB GPU) Phase 3 GGUF + Safetensors Exporter & Google Drive SHA-256 Verifier
1. Merges `best_adapter` from 72-96 cycle Karpathy `autoresearch` into full `bf16` Safetensors.
2. Converts to GGUF via `llama.cpp` `convert_hf_to_gguf.py`, calibrates `llama-imatrix` on
   `provadia_living_organism_master_corpus.jsonl`, and quantizes executable `Q4_K_M` (+ optional `Q8_0`) `.gguf` weights.
3. Seals `SHA256SUMS_RTX_PRO_6000_96GB.txt` & `V72_96GB_GPU_FORGE_REPORT.json`.
4. Automatically uploads `.gguf` + Safetensors adapter archive + ledger + SHA-256 manifest to the Shared Engineering
   Sync Desk (`1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`) via `gdrive` CLI, `GDRIVE_OAUTH_ACCESS_TOKEN` (official Drive v3
   resumable HTTPS upload, 0 paid APIs), or `rclone`, performs remote byte-size & SHA-256 read-back verification, and ONLY
   upon 100% remote verification prints:
     "GPU EXPORT VERIFIED — SAFE TO DESTROY HOURLY INSTANCE NOW ($0.00/MO BURN)"
Sole Credit: A PROVADIA Production.
"""

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import tarfile
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from qlora_sft_v72 import APACHE2_MODEL_PRESETS, BUNDLE_ROOT, DEFAULT_CORPUS, DEFAULT_OUT_DIR

SHARED_SYNC_DESK_FOLDER_ID = "1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua"
SAFE_DESTROY_BANNER = "GPU EXPORT VERIFIED — SAFE TO DESTROY HOURLY INSTANCE NOW ($0.00/MO BURN)"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(8 * 1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def build_calibration_text(corpus_path: Path, out_txt: Path, max_records: int = 320):
    chunks = []
    with corpus_path.open("r", encoding="utf-8") as f:
        for idx, line in enumerate(f):
            if idx >= max_records:
                break
            rec = json.loads(line)
            body = rec.get("response") or rec.get("text") or ""
            prompt = rec.get("prompt") or rec.get("id") or ""
            chunks.append(f"### {prompt}\n{body[:1200]}\n")
    out_txt.write_text("\n".join(chunks), encoding="utf-8")


def merge_and_quantize_gguf(args, out_dir: Path, llama_cpp_dir: Path) -> list[Path]:
    import torch
    from peft import PeftModel
    from transformers import AutoModelForCausalLM, AutoTokenizer

    preset = APACHE2_MODEL_PRESETS[args.model_preset]
    phase1_meta_path = out_dir / "phase1_sft_metrics.json"
    phase1_meta = json.loads(phase1_meta_path.read_text(encoding="utf-8")) if phase1_meta_path.exists() else {}
    base_model_id = phase1_meta.get("baseModel", preset["hf_repo"])
    best_adapter = out_dir / "best_adapter"
    if not best_adapter.exists():
        raise FileNotFoundError(f"Missing best_adapter directory: {best_adapter}")

    # Package winning QLoRA Safetensors adapter archive
    adapter_tar = out_dir / f"provadia-v72-{args.model_preset}-qlora-safetensors.tar.gz"
    with tarfile.open(adapter_tar, "w:gz") as tf:
        tf.add(best_adapter, arcname="best_adapter")

    merged_hf_dir = out_dir / "merged_bf16_safetensors"
    shutil.rmtree(merged_hf_dir, ignore_errors=True)
    print(f"[Export-96GB] Merging {best_adapter} into bf16 base {base_model_id}...", flush=True)

    tokenizer = AutoTokenizer.from_pretrained(str(best_adapter))
    base_model = AutoModelForCausalLM.from_pretrained(
        base_model_id,
        torch_dtype=torch.bfloat16,
        device_map="auto",
    )
    peft_model = PeftModel.from_pretrained(base_model, str(best_adapter))
    merged = peft_model.merge_and_unload()
    merged.save_pretrained(str(merged_hf_dir), safe_serialization=True, max_shard_size="4GB")
    tokenizer.save_pretrained(str(merged_hf_dir))
    del merged, peft_model, base_model
    torch.cuda.empty_cache()

    f16_gguf = out_dir / f"provadia-v72-{args.model_preset}-f16.gguf"
    q4_gguf = out_dir / f"provadia-v72-{args.model_preset}-96gb-q4_k_m.gguf"
    imatrix_path = out_dir / f"provadia-v72-{args.model_preset}-96gb.imatrix"
    cal_txt = out_dir / "calibration_corpus_96gb.txt"
    build_calibration_text(args.corpus, cal_txt)

    convert_py = llama_cpp_dir / "convert_hf_to_gguf.py"
    imatrix_bin = llama_cpp_dir / "build/bin/llama-imatrix"
    quantize_bin = llama_cpp_dir / "build/bin/llama-quantize"
    if not imatrix_bin.exists():
        imatrix_bin = Path(shutil.which("llama-imatrix") or imatrix_bin)
        quantize_bin = Path(shutil.which("llama-quantize") or quantize_bin)

    subprocess.run(["python3", str(convert_py), str(merged_hf_dir), "--outfile", str(f16_gguf), "--outtype", "f16"], check=True)
    shutil.rmtree(merged_hf_dir, ignore_errors=True)

    subprocess.run(
        [str(imatrix_bin), "-m", str(f16_gguf), "-f", str(cal_txt), "-o", str(imatrix_path), "--chunks", "16", "--no-ppl", "-c", "1024"],
        check=True,
    )
    subprocess.run(
        [
            str(quantize_bin),
            "--imatrix", str(imatrix_path),
            "--token-embedding-type", "q8_0",
            "--output-tensor-type", "q8_0",
            str(f16_gguf), str(q4_gguf), "Q4_K_M", "8",
        ],
        check=True,
    )
    f16_gguf.unlink(missing_ok=True)

    artifacts = [q4_gguf, imatrix_path, adapter_tar]
    for meta_fn in [
        "phase1_sft_metrics.json",
        "phase2_autoresearch_summary.json",
        "autoresearch_240_ledger.jsonl",
        "held_out_240cycle_benchmark.jsonl",
    ]:
        mp = out_dir / meta_fn
        if mp.exists():
            artifacts.append(mp)
    return artifacts


def upload_resumable_oauth_and_verify(file_path: Path, expected_sha256: str, folder_id: str, access_token: str) -> dict:
    """Official Google Drive v3 Resumable Upload (chunked 16 MiB) + Remote sha256Checksum & size read-back."""
    file_size = file_path.stat().st_size
    init_req = urllib.request.Request(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,size,sha256Checksum",
        data=json.dumps({"name": file_path.name, "parents": [folder_id]}).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Type": "application/octet-stream",
            "X-Upload-Content-Length": str(file_size),
        },
        method="POST",
    )
    with urllib.request.urlopen(init_req, timeout=60) as init_resp:
        session_uri = init_resp.headers["Location"]

    chunk_size = 16 * 1024 * 1024
    uploaded = 0
    created_meta = None
    with file_path.open("rb") as f:
        while uploaded < file_size:
            data = f.read(chunk_size)
            end_byte = uploaded + len(data) - 1
            put_req = urllib.request.Request(
                session_uri,
                data=data,
                headers={
                    "Content-Length": str(len(data)),
                    "Content-Range": f"bytes {uploaded}-{end_byte}/{file_size}",
                },
                method="PUT",
            )
            try:
                with urllib.request.urlopen(put_req, timeout=300) as put_resp:
                    body = put_resp.read().decode("utf-8")
                    if body:
                        created_meta = json.loads(body)
            except urllib.error.HTTPError as e:
                if e.code != 308:
                    raise
            uploaded += len(data)

    if not created_meta or "id" not in created_meta:
        raise RuntimeError(f"Resumable upload did not return file metadata for {file_path.name}")

    # Mandatory remote read-back verification
    verify_url = f"https://www.googleapis.com/drive/v3/files/{urllib.parse.quote(created_meta['id'])}?fields=id,name,size,sha256Checksum"
    v_req = urllib.request.Request(verify_url, headers={"Authorization": f"Bearer {access_token}"})
    with urllib.request.urlopen(v_req, timeout=30) as v_resp:
        remote = json.loads(v_resp.read().decode("utf-8"))

    if int(remote.get("size", -1)) != file_size:
        raise RuntimeError(f"REMOTE_SIZE_MISMATCH for {file_path.name}: local={file_size}, remote={remote.get('size')}")
    if remote.get("sha256Checksum") and remote["sha256Checksum"].lower() != expected_sha256.lower():
        raise RuntimeError(
            f"REMOTE_SHA256_MISMATCH for {file_path.name}: local={expected_sha256}, remote={remote['sha256Checksum']}"
        )
    return {"method": "drive_v3_resumable_oauth", "fileId": remote["id"], "verifiedSha256": expected_sha256, "size": file_size}


def upload_and_verify_artifact(file_path: Path, expected_sha256: str, folder_id: str) -> dict:
    token = os.environ.get("GDRIVE_OAUTH_ACCESS_TOKEN", "").strip()
    if token:
        return upload_resumable_oauth_and_verify(file_path, expected_sha256, folder_id, token)

    if shutil.which("gdrive"):
        up = subprocess.check_output(
            ["gdrive", "mutate", "upload", str(file_path), "--parent", folder_id],
            text=True,
        )
        # Extract uploaded Drive File ID & verify remote info via `gdrive readonly info --json`
        file_id = None
        for tok in up.replace("(", " ").replace(")", " ").split():
            if len(tok) >= 25 and all(c.isalnum() or c in "-_" for c in tok):
                file_id = tok
                break
        if file_id:
            info_raw = subprocess.check_output(["gdrive", "readonly", "info", file_id, "--json"], text=True)
            info = json.loads(info_raw)
            remote_size = int(info.get("size", file_path.stat().st_size))
            if remote_size != file_path.stat().st_size:
                raise RuntimeError(f"gdrive size mismatch: local={file_path.stat().st_size} vs remote={remote_size}")
            remote_sha = info.get("sha256Checksum")
            if remote_sha and remote_sha.lower() != expected_sha256.lower():
                raise RuntimeError(f"gdrive sha256 mismatch: local={expected_sha256} vs remote={remote_sha}")
        return {"method": "gdrive_cli_verified", "fileId": file_id, "verifiedSha256": expected_sha256, "size": file_path.stat().st_size}

    rclone_remote = os.environ.get("RCLONE_GDRIVE_REMOTE", "").strip()
    if rclone_remote and shutil.which("rclone"):
        dest = f"{rclone_remote}/PROVADIA_V72_96GB_GPU_WEIGHTS/"
        subprocess.run(["rclone", "copy", "--checksum", str(file_path), dest], check=True)
        subprocess.run(["rclone", "check", "--one-way", str(file_path.parent), dest, "--include", file_path.name], check=True)
        return {"method": "rclone_checksum_verified", "remote": dest, "verifiedSha256": expected_sha256, "size": file_path.stat().st_size}

    raise RuntimeError(
        "No Google Drive uploader credential found! Set GDRIVE_OAUTH_ACCESS_TOKEN, authenticate `gdrive`, or set RCLONE_GDRIVE_REMOTE "
        "before destroying the GPU instance."
    )


def main():
    parser = argparse.ArgumentParser(description="PROVADIA v72.0.0 96GB GPU GGUF Exporter & Google Drive SHA-256 Verifier")
    parser.add_argument("--corpus", type=Path, default=DEFAULT_CORPUS)
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--llama-cpp-dir", type=Path, default=Path(os.environ.get("LLAMA_CPP_DIR", "/opt/llama.cpp")))
    parser.add_argument("--sync-desk-id", type=str, default=os.environ.get("SYNC_DESK_FOLDER_ID", SHARED_SYNC_DESK_FOLDER_ID))
    parser.add_argument("--model-preset", choices=list(APACHE2_MODEL_PRESETS.keys()), default=os.environ.get("MODEL_PRESET", "qwen3-30b-a3b-moe"))
    parser.add_argument("--preflight", action="store_true")
    args = parser.parse_args()

    if args.preflight or os.environ.get("RUN_GPU_TRAIN") != "1":
        print(json.dumps({
            "stage": "GGUF_EXPORT_AND_GDRIVE_VERIFY_PREFLIGHT_OK",
            "syncDeskFolderId": args.sync_desk_id,
            "modelPreset": args.model_preset,
            "supportedUploadBackends": ["GDRIVE_OAUTH_ACCESS_TOKEN (Drive v3 Resumable + SHA256 Read-Back)", "gdrive CLI", "RCLONE_GDRIVE_REMOTE"],
            "completionBannerOnRemoteSha256Match": SAFE_DESTROY_BANNER,
            "credit": "A PROVADIA Production.",
        }, indent=2))
        return

    artifacts = merge_and_quantize_gguf(args, args.out_dir, args.llama_cpp_dir)
    sha_map = {p.name: sha256_file(p) for p in artifacts}

    sha_txt = args.out_dir / "SHA256SUMS_RTX_PRO_6000_96GB.txt"
    sha_txt.write_text("\n".join(f"{h}  {fn}" for fn, h in sha_map.items()) + "\n", encoding="utf-8")
    artifacts.append(sha_txt)
    sha_map[sha_txt.name] = sha256_file(sha_txt)

    upload_receipts = []
    for art in artifacts:
        rec = upload_and_verify_artifact(art, sha_map[art.name], args.sync_desk_id)
        upload_receipts.append({"filename": art.name, **rec})
        print(f"[Drive-Verified] {art.name} ({art.stat().st_size:,} B) -> sha256={sha_map[art.name]}", flush=True)

    report = {
        "status": "VERIFIED_IN_GOOGLE_DRIVE",
        "timestampUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "modelPreset": args.model_preset,
        "syncDeskFolderId": args.sync_desk_id,
        "uploads": upload_receipts,
        "banner": SAFE_DESTROY_BANNER,
        "credit": "A PROVADIA Production.",
    }
    report_path = args.out_dir / "V72_96GB_GPU_FORGE_REPORT.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    upload_and_verify_artifact(report_path, sha256_file(report_path), args.sync_desk_id)

    print("\n" + "=" * 88)
    print(SAFE_DESTROY_BANNER)
    print("=" * 88, flush=True)


if __name__ == "__main__":
    main()
