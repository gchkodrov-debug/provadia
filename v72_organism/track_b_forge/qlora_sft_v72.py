#!/usr/bin/env python3
"""PROVADIA v72.0.0 — Track B (RTX PRO 6000 96GB GPU) Phase 1 QLoRA Supervised Fine-Tuning Engine
- Supports higher-capacity 100% Apache-2.0 Qwen3 / Sparse-MoE model presets sized for 96 GB VRAM:
    * qwen3-30b-a3b-moe (DEFAULT: Qwen/Qwen3-30B-A3B, Apache-2.0, 30.5B 128-Expert MoE, 3.3B active)
    * qwen3-32b         (Qwen/Qwen3-32B, Apache-2.0, 32.8B dense flagship)
    * mergekit-qwen3-4x14b-moe (4-Expert Qwen3-14B Apache-2.0 Sparse-MoE fused via mergekit_moe_v72.yaml)
    * qwen3-4b-nano     (Qwen/Qwen3-4B, Apache-2.0, fast 5-Door edge companion brain)
- Trains on provadia_living_organism_master_corpus.jsonl (Genesis File #001 to Software #221, 7,276 modules,
  8 deep algorithmic lanes, 51 core systems, and Section 11 6-Platform Official OAuth Command Wall & W19 Scheduler).
- Enforces Apache-2.0 / MIT license check via Hugging Face API before downloading weights.
- Supports `--preflight` for deterministic CPU verification of corpus, ChatML formatting, and 96GB VRAM budget.
Sole Credit: A PROVADIA Production.
"""

import argparse
import hashlib
import json
import math
import os
import random
import subprocess
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BUNDLE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CORPUS = BUNDLE_ROOT / "v72_organism/training/provadia_living_organism_master_corpus.jsonl"
DEFAULT_OUT_DIR = BUNDLE_ROOT / "v72_organism/track_b_forge/out_qlora_v72"
MERGE_YAML = BUNDLE_ROOT / "v72_organism/track_b_forge/mergekit_moe_v72.yaml"

APACHE2_MODEL_PRESETS = {
    "qwen3-30b-a3b-moe": {
        "hf_repo": "Qwen/Qwen3-30B-A3B",
        "license": "apache-2.0",
        "architecture": "Qwen3MoeForCausalLM (128 experts, top-8 active, 30.5B total / 3.3B active)",
        "estimated_vram_gb_4bit_qlora": 38.5,
        "max_seq_length": 8192,
        "lora_r": 64,
        "lora_alpha": 128,
        "per_device_batch_size": 2,
        "grad_accum": 8,
    },
    "qwen3-32b": {
        "hf_repo": "Qwen/Qwen3-32B",
        "license": "apache-2.0",
        "architecture": "Qwen3ForCausalLM (32.8B dense high-capacity flagship)",
        "estimated_vram_gb_4bit_qlora": 44.0,
        "max_seq_length": 8192,
        "lora_r": 64,
        "lora_alpha": 128,
        "per_device_batch_size": 2,
        "grad_accum": 8,
    },
    "mergekit-qwen3-4x14b-moe": {
        "hf_repo": "Qwen/Qwen3-14B",
        "base_companion_repo": "Qwen/Qwen3-14B-Base",
        "license": "apache-2.0",
        "architecture": "Arcee MergeKit 4-Expert Qwen3-14B Sparse-MoE (~42B total, top-2 active)",
        "estimated_vram_gb_4bit_qlora": 54.0,
        "max_seq_length": 6144,
        "lora_r": 48,
        "lora_alpha": 96,
        "per_device_batch_size": 2,
        "grad_accum": 8,
    },
    "qwen3-4b-nano": {
        "hf_repo": "Qwen/Qwen3-4B",
        "license": "apache-2.0",
        "architecture": "Qwen3ForCausalLM (4.0B 5-Door edge & Always-On Observer companion)",
        "estimated_vram_gb_4bit_qlora": 14.0,
        "max_seq_length": 8192,
        "lora_r": 64,
        "lora_alpha": 128,
        "per_device_batch_size": 4,
        "grad_accum": 4,
    },
}

SYSTEM_PROMPT = (
    "You are the PROVADIA v72.0.0 Sovereign Neuro-Symbolic Model. Execute all quantitative, financial, "
    "cryptographic, engineering, and social-scheduling steps via verified deterministic MCP modules across "
    "all 221 Built Softwares (7,276 modules), 51 Core Systems, and the Section 11 6-Platform Official OAuth "
    "Command Wall (FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL, FOUNDER_LIVE_PUBLISHING_GATE = REHEARSAL, "
    "signAllowed = false, customBridgeFrozen = true, Citizen Passport anonymous UI, 'A PROVADIA Production.')."
)


def verify_hf_permissive_license(repo_id: str) -> str:
    req = urllib.request.Request(
        f"https://huggingface.co/api/models/{repo_id}",
        headers={"User-Agent": "provadia-v72-96gb-forge"},
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    lic = str(data.get("cardData", {}).get("license", "")).lower()
    tags = [str(t).lower() for t in data.get("tags", [])]
    if lic in ("apache-2.0", "mit") or "license:apache-2.0" in tags or "license:mit" in tags:
        return lic or "apache-2.0"
    raise RuntimeError(f"LICENSE_FIREWALL_BLOCKED: {repo_id} returned license={lic!r}, tags={tags[:8]}")


def format_record_to_chatml(rec: dict) -> str:
    kind = rec.get("kind", "specification")
    rid = rec.get("id", "UNKNOWN")
    if "prompt" in rec and "response" in rec:
        user_msg = str(rec["prompt"]).strip()
        assistant_msg = str(rec["response"]).strip()
    else:
        txt = str(rec.get("text", "")).strip()
        first_line = txt.splitlines()[0] if txt else rid
        user_msg = f"Provide the complete verified PROVADIA v72.0.0 deterministic specification for {rid} ({first_line[:140]})."
        assistant_msg = txt

    return (
        f"<|im_start|>system\n{SYSTEM_PROMPT}<|im_end|>\n"
        f"<|im_start|>user\n{user_msg}<|im_end|>\n"
        f"<|im_start|>assistant\n<think>\n</think>\n\n{assistant_msg}<|im_end|>"
    )


def load_and_split_corpus(corpus_path: Path, val_ratio: float = 0.05, seed: int = 7200):
    if not corpus_path.exists():
        raise FileNotFoundError(f"Missing master corpus: {corpus_path}")

    by_kind = {}
    total_chars = 0
    with corpus_path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            rec = json.loads(line)
            chatml = format_record_to_chatml(rec)
            total_chars += len(chatml)
            k = rec.get("kind", "unknown")
            by_kind.setdefault(k, []).append({
                "id": rec.get("id"),
                "kind": k,
                "text": chatml,
            })

    rng = random.Random(seed)
    train_rows = []
    val_rows = []
    kind_counts = {}
    for k, items in sorted(by_kind.items()):
        kind_counts[k] = len(items)
        shuffled = list(items)
        rng.shuffle(shuffled)
        n_val = max(1, int(round(len(shuffled) * val_ratio))) if len(shuffled) >= 4 else 0
        val_rows.extend(shuffled[:n_val])
        train_rows.extend(shuffled[n_val:])

    rng.shuffle(train_rows)
    return {
        "train": train_rows,
        "val": val_rows,
        "stats": {
            "totalRecords": len(train_rows) + len(val_rows),
            "trainRecords": len(train_rows),
            "valRecords": len(val_rows),
            "approxTokens": total_chars // 4,
            "kinds": kind_counts,
        },
    }


def build_mergekit_4x14b_if_selected(work_dir: Path) -> str:
    """Fuses 4 specialized Qwen3-14B Apache-2.0 experts via mergekit-yaml + mergekit-moe on the 96GB node."""
    verify_hf_permissive_license("Qwen/Qwen3-14B")
    verify_hf_permissive_license("Qwen/Qwen3-14B-Base")
    moe_out = work_dir / "merged_qwen3_4x14b_moe_hf"
    if (moe_out / "config.json").exists():
        return str(moe_out)

    exp_dir = work_dir / "work_96gb"
    exp_dir.mkdir(parents=True, exist_ok=True)
    math_cfg = exp_dir / "expert_math_slerp.yaml"
    math_cfg.write_text(
        "merge_method: slerp\nbase_model: Qwen/Qwen3-14B\ndtype: bfloat16\n"
        "parameters:\n  t:\n    - filter: mlp\n      value: [0.05, 0.20, 0.30, 0.20, 0.05]\n    - value: 0.12\n"
        "slices:\n  - sources:\n      - model: Qwen/Qwen3-14B\n        layer_range: [0, 40]\n"
        "      - model: Qwen/Qwen3-14B-Base\n        layer_range: [0, 40]\n",
        encoding="utf-8",
    )
    web3_cfg = exp_dir / "expert_web3_dareties.yaml"
    web3_cfg.write_text(
        "merge_method: dare_ties\nbase_model: Qwen/Qwen3-14B\ndtype: bfloat16\n"
        "parameters:\n  int8_mask: true\n  normalize: true\n"
        "models:\n  - model: Qwen/Qwen3-14B\n    parameters:\n      density: 0.85\n      weight: 0.80\n"
        "  - model: Qwen/Qwen3-14B-Base\n    parameters:\n      density: 0.55\n      weight: 0.20\n",
        encoding="utf-8",
    )
    subprocess.run(["mergekit-yaml", str(math_cfg), str(exp_dir / "expert_math_formal_14b"), "--lazy-unpickle", "--low-cpu-memory"], check=True)
    subprocess.run(["mergekit-yaml", str(web3_cfg), str(exp_dir / "expert_web3_crypto_14b"), "--lazy-unpickle", "--low-cpu-memory"], check=True)

    resolved_moe_yaml = exp_dir / "resolved_mergekit_moe_v72.yaml"
    resolved_moe_yaml.write_text(
        MERGE_YAML.read_text(encoding="utf-8").replace("work_96gb/", f"{exp_dir.as_posix()}/"),
        encoding="utf-8",
    )
    subprocess.run(["mergekit-moe", str(resolved_moe_yaml), str(moe_out), "--lazy-unpickle", "--low-cpu-memory"], check=True)
    return str(moe_out)


def run_gpu_qlora_sft(args, preset: dict, split_data: dict, out_dir: Path):
    import torch
    from datasets import Dataset
    from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
    from transformers import (
        AutoModelForCausalLM,
        AutoTokenizer,
        BitsAndBytesConfig,
        TrainingArguments,
    )
    from trl import SFTConfig, SFTTrainer

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA GPU not detected! Use --preflight on CPU or run on the RTX PRO 6000 96GB GPU node.")

    vram_gb = torch.cuda.get_device_properties(0).total_memory / (1024 ** 3)
    gpu_name = torch.cuda.get_device_name(0)
    print(f"[QLoRA-96GB] Detected GPU: {gpu_name} ({vram_gb:.1f} GiB VRAM)", flush=True)

    lic = verify_hf_permissive_license(preset["hf_repo"])
    print(f"[QLoRA-96GB] Verified permissive license={lic} for {preset['hf_repo']}", flush=True)

    model_id_or_path = (
        build_mergekit_4x14b_if_selected(out_dir)
        if args.model_preset == "mergekit-qwen3-4x14b-moe"
        else preset["hf_repo"]
    )

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_use_double_quant=True,
        bnb_4bit_compute_dtype=torch.bfloat16,
    )

    tokenizer = AutoTokenizer.from_pretrained(model_id_or_path, trust_remote_code=False)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    model = AutoModelForCausalLM.from_pretrained(
        model_id_or_path,
        quantization_config=bnb_config,
        device_map="auto",
        torch_dtype=torch.bfloat16,
        attn_implementation="sdpa",
    )
    model.config.use_cache = False
    model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)

    lora_config = LoraConfig(
        r=preset["lora_r"],
        lora_alpha=preset["lora_alpha"],
        lora_dropout=0.03,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    )
    model = get_peft_model(model, lora_config)
    model.print_trainable_parameters()

    train_ds = Dataset.from_list(split_data["train"])
    val_ds = Dataset.from_list(split_data["val"])

    phase1_dir = out_dir / "phase1_adapter"
    best_dir = out_dir / "best_adapter"
    phase1_dir.mkdir(parents=True, exist_ok=True)

    t0 = time.time()
    max_time_sec = float(args.phase1_hours) * 3600.0

    sft_cfg = SFTConfig(
        output_dir=str(phase1_dir),
        num_train_epochs=args.epochs,
        per_device_train_batch_size=preset["per_device_batch_size"],
        per_device_eval_batch_size=preset["per_device_batch_size"],
        gradient_accumulation_steps=preset["grad_accum"],
        learning_rate=args.lr,
        lr_scheduler_type="cosine",
        warmup_ratio=0.05,
        weight_decay=0.01,
        bf16=True,
        logging_steps=15,
        eval_strategy="steps",
        eval_steps=120,
        save_strategy="steps",
        save_steps=120,
        save_total_limit=2,
        max_length=preset["max_seq_length"],
        dataset_text_field="text",
        optim="paged_adamw_8bit",
        neftune_noise_alpha=5.0,
        report_to="none",
        seed=7200,
    )

    trainer = SFTTrainer(
        model=model,
        args=sft_cfg,
        train_dataset=train_ds,
        eval_dataset=val_ds,
        processing_class=tokenizer,
    )
    train_res = trainer.train()
    eval_res = trainer.evaluate()

    trainer.save_model(str(phase1_dir))
    tokenizer.save_pretrained(str(phase1_dir))

    # Seed best_adapter for Phase 2 (72-96 cycle Karpathy autoresearch)
    import shutil
    shutil.rmtree(best_dir, ignore_errors=True)
    shutil.copytree(phase1_dir, best_dir)

    metrics = {
        "stage": "PHASE1_QLORA_SFT_COMPLETE",
        "timestampUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "gpuName": gpu_name,
        "vramGiB": round(vram_gb, 2),
        "modelPreset": args.model_preset,
        "baseModel": model_id_or_path,
        "verifiedLicense": lic,
        "elapsedHours": round((time.time() - t0) / 3600.0, 4),
        "targetPhase1Hours": args.phase1_hours,
        "trainLoss": float(train_res.training_loss),
        "evalLoss": float(eval_res.get("eval_loss", train_res.training_loss)),
        "evalPerplexity": round(math.exp(min(20.0, float(eval_res.get("eval_loss", 1.5)))), 4),
        "bestAdapterDir": str(best_dir),
        "credit": "A PROVADIA Production.",
    }
    (out_dir / "phase1_sft_metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(json.dumps(metrics, indent=2), flush=True)


def main():
    parser = argparse.ArgumentParser(description="PROVADIA v72.0.0 RTX PRO 6000 96GB QLoRA SFT Engine")
    parser.add_argument("--corpus", type=Path, default=DEFAULT_CORPUS)
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument(
        "--model-preset",
        choices=list(APACHE2_MODEL_PRESETS.keys()),
        default=os.environ.get("MODEL_PRESET", "qwen3-30b-a3b-moe"),
    )
    parser.add_argument("--epochs", type=float, default=2.0)
    parser.add_argument("--lr", type=float, default=1.5e-4)
    parser.add_argument("--phase1-hours", type=float, default=1.5)
    parser.add_argument("--preflight", action="store_true", help="Validate corpus, ChatML formatting & 96GB VRAM plan on CPU")
    args = parser.parse_args()

    preset = APACHE2_MODEL_PRESETS[args.model_preset]
    split_data = load_and_split_corpus(args.corpus)
    args.out_dir.mkdir(parents=True, exist_ok=True)

    corpus_sha = hashlib.sha256(args.corpus.read_bytes()).hexdigest()
    preflight_report = {
        "stage": "QLORA_SFT_V72_96GB_PREFLIGHT_OK",
        "modelPreset": args.model_preset,
        "presetConfig": preset,
        "allPresetsAvailableApache2": list(APACHE2_MODEL_PRESETS.keys()),
        "corpusPath": str(args.corpus),
        "corpusSha256": corpus_sha,
        "splitStats": split_data["stats"],
        "vramHeadroomOn96GbGiB": round(96.0 - preset["estimated_vram_gb_4bit_qlora"], 1),
        "sampleChatMlHeader": split_data["train"][0]["text"][:220],
        "credit": "A PROVADIA Production.",
    }

    if args.preflight or os.environ.get("RUN_GPU_TRAIN") != "1":
        print(json.dumps(preflight_report, indent=2))
        return

    run_gpu_qlora_sft(args, preset, split_data, args.out_dir)


if __name__ == "__main__":
    main()
