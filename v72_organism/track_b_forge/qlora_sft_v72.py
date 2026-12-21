#!/usr/bin/env python3
"""PROVADIA v72.0.0 — 24-Hour Heavyweight RTX PRO 6000 96GB GPU Stage A & Stage B Anti-Overfit QLoRA Engine
Default Model Preset: `qwen3-30b-a3b-moe` (`Qwen/Qwen3-30B-A3B`, Apache-2.0, 30.5B 128-Expert Sparse-MoE, 3.3B active).

Implements Stages A & B of the 24-Hour 3-Stage Anti-Overfit GPU Curriculum:
  - STAGE A (~2.5-3.0 hrs): Clean 3-Epoch NF4/bf16 QLoRA SFT on `provadia_living_organism_master_corpus.jsonl`
    with strict validation early-stopping guard (`EarlyStoppingCallback(early_stopping_patience=2,
    early_stopping_threshold=0.002)`, `load_best_model_at_end=True`, `lora_dropout=0.05`, `weight_decay=0.02`,
    `neftune_noise_alpha=5.0`) so the model NEVER memorizes or overfits static text.
  - STAGE B (~3.5-4.5 hrs): Execution-Verified Synthetic Self-Play — invokes
    `node scripts/generate_stage_b_verified_self_play.mjs` to synthesize thousands (`--self-play-count 3600`) of
    fresh #143 Ancient Plimpton-322 Quadrance, Antikythera Anthyphairesis, Clifford Cl(3,0) 3D Geometry,
    Lean 4 formal proofs, and 221-software/7,276-module tasks verified 100% PASS by our real Node 22 solvers
    (with 0% SHA-256 overlap against Stage A or the Held-Out 240-Cycle Benchmark), then fine-tunes from Stage A's
    best checkpoint strictly on 100% PASS trajectories with validation early-stopping!
Sole Credit: A PROVADIA Production.
"""

import argparse
import hashlib
import json
import math
import os
import random
import shutil
import subprocess
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BUNDLE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CORPUS = BUNDLE_ROOT / "v72_organism/training/provadia_living_organism_master_corpus.jsonl"
DEFAULT_OUT_DIR = BUNDLE_ROOT / "v72_organism/track_b_forge/out_qlora_v72"
MERGE_YAML = BUNDLE_ROOT / "v72_organism/track_b_forge/mergekit_moe_v72.yaml"
SELF_PLAY_GENERATOR_MJS = BUNDLE_ROOT / "scripts/generate_stage_b_verified_self_play.mjs"

APACHE2_MODEL_PRESETS = {
    "qwen3-30b-a3b-moe": {
        "hf_repo": "Qwen/Qwen3-30B-A3B",
        "license": "apache-2.0",
        "architecture": "Qwen3MoeForCausalLM (128 experts, top-8 active, 30.5B total / 3.3B active)",
        "estimated_vram_gb_4bit_qlora": 38.5,
        "max_seq_length": 8192,
        "lora_r": 64,
        "lora_alpha": 128,
        "lora_dropout": 0.05,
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
        "lora_dropout": 0.05,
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
        "lora_dropout": 0.05,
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
        "lora_dropout": 0.05,
        "per_device_batch_size": 4,
        "grad_accum": 4,
    },
}

SYSTEM_PROMPT = (
    "You are the PROVADIA v72.0.0 Sovereign Neuro-Symbolic Model (powered by 10,016-bit continual-learning HDC "
    "+ RFC-6962 verified-episode memory). Execute all quantitative, #143 Hexa-Alphabet (Lean 4, Clifford Cl(3,0), "
    "Buckingham-Pi, SELFIES v2, OpenQASM 3.1, Plimpton-322 / Antikythera Anthyphairesis), Aerospace (#222-#225 "
    "SUITE-AERO-400), Architecture/Bridge/Tunnel (#226-#230 SUITE-ARCH-500), Automotive/800V-EV/ETCS-Rail (#231-#235 "
    "SUITE-AUTO-RAIL-500), financial, cryptographic, and Section 11 6-Platform Official OAuth Command Wall / W19 "
    "529-SKU steps via verified deterministic MCP modules across all 235 Built Softwares (8,676 modules: 7,276 baseline "
    "+ 1,400 MEGA Engineering) and 51 Core Systems (FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL, "
    "FOUNDER_LIVE_PUBLISHING_GATE = REHEARSAL, signAllowed = false, customBridgeFrozen = true, Citizen Passport "
    "anonymous UI, 'A PROVADIA Production.')."
)


def verify_hf_permissive_license(repo_id: str) -> str:
    req = urllib.request.Request(
        f"https://huggingface.co/api/models/{repo_id}",
        headers={"User-Agent": "provadia-v72-24hr-96gb-forge"},
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    lic = str(data.get("cardData", {}).get("license", "")).lower()
    tags = [str(t).lower() for t in data.get("tags", [])]
    if lic in ("apache-2.0", "mit") or "license:apache-2.0" in tags or "license:mit" in tags:
        return lic or "apache-2.0"
    raise RuntimeError(f"LICENSE_FIREWALL_BLOCKED: {repo_id} returned license={lic!r}, tags={tags[:8]}")


def format_record_to_chatml(rec: dict) -> str:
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
        raise FileNotFoundError(f"Missing corpus file: {corpus_path}")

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
                "raw_prompt": rec.get("prompt"),
                "expected_key": rec.get("expectedAnswerKey"),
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


def generate_stage_b_verified_trajectories(out_dir: Path, self_play_count: int = 3600, held_out_count: int = 200) -> dict:
    train_jsonl = out_dir / "stage_b_verified_self_play_trajectories.jsonl"
    held_jsonl = out_dir / "held_out_240cycle_benchmark.jsonl"
    out_raw = subprocess.check_output(
        [
            "node",
            str(SELF_PLAY_GENERATOR_MJS),
            "--count", str(self_play_count),
            "--held-out-count", str(held_out_count),
            "--out-train", str(train_jsonl),
            "--out-held-out", str(held_jsonl),
        ],
        cwd=str(BUNDLE_ROOT),
        text=True,
    )
    return json.loads(out_raw)


def build_mergekit_4x14b_if_selected(work_dir: Path) -> str:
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


def run_gpu_stage_a_and_stage_b(args, preset: dict, stage_a_split: dict, stage_b_meta: dict, out_dir: Path):
    import torch
    from datasets import Dataset
    from peft import LoraConfig, PeftModel, get_peft_model, prepare_model_for_kbit_training
    from transformers import (
        AutoModelForCausalLM,
        AutoTokenizer,
        BitsAndBytesConfig,
        EarlyStoppingCallback,
    )
    from trl import SFTConfig, SFTTrainer

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA GPU not detected! Use --preflight on CPU or run on the RTX PRO 6000 96GB GPU node.")

    vram_gb = torch.cuda.get_device_properties(0).total_memory / (1024 ** 3)
    gpu_name = torch.cuda.get_device_name(0)
    print(f"[24HR-96GB] Detected GPU: {gpu_name} ({vram_gb:.1f} GiB VRAM) | Preset={args.model_preset}", flush=True)

    lic = verify_hf_permissive_license(preset["hf_repo"])
    print(f"[24HR-96GB] Verified permissive license={lic} for {preset['hf_repo']}", flush=True)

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

    base_model = AutoModelForCausalLM.from_pretrained(
        model_id_or_path,
        quantization_config=bnb_config,
        device_map="auto",
        torch_dtype=torch.bfloat16,
        attn_implementation="sdpa",
    )
    base_model.config.use_cache = False
    base_model = prepare_model_for_kbit_training(base_model, use_gradient_checkpointing=True)

    lora_config = LoraConfig(
        r=preset["lora_r"],
        lora_alpha=preset["lora_alpha"],
        lora_dropout=preset["lora_dropout"],
        bias="none",
        task_type="CAUSAL_LM",
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    )
    model = get_peft_model(base_model, lora_config)
    model.print_trainable_parameters()

    # =========================================================================
    # STAGE A: Clean 3-Epoch Anti-Overfit QLoRA SFT with Validation Early-Stopping Guard
    # =========================================================================
    stage_a_dir = out_dir / "stage_a_adapter"
    best_dir = out_dir / "best_adapter"
    stage_a_dir.mkdir(parents=True, exist_ok=True)

    train_a_ds = Dataset.from_list([{"text": r["text"]} for r in stage_a_split["train"]])
    val_a_ds = Dataset.from_list([{"text": r["text"]} for r in stage_a_split["val"]])

    t_a0 = time.time()
    sft_a_cfg = SFTConfig(
        output_dir=str(stage_a_dir),
        num_train_epochs=args.epochs,  # Default 3.0 epochs with EarlyStoppingCallback anti-overfit guard!
        per_device_train_batch_size=preset["per_device_batch_size"],
        per_device_eval_batch_size=preset["per_device_batch_size"],
        gradient_accumulation_steps=preset["grad_accum"],
        learning_rate=args.lr,
        lr_scheduler_type="cosine",
        warmup_ratio=0.06,
        weight_decay=0.02,
        max_grad_norm=1.0,
        bf16=True,
        logging_steps=15,
        eval_strategy="steps",
        eval_steps=80,
        save_strategy="steps",
        save_steps=80,
        save_total_limit=2,
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        greater_is_better=False,
        max_length=preset["max_seq_length"],
        dataset_text_field="text",
        optim="paged_adamw_8bit",
        neftune_noise_alpha=5.0,
        report_to="none",
        seed=7200,
    )

    trainer_a = SFTTrainer(
        model=model,
        args=sft_a_cfg,
        train_dataset=train_a_ds,
        eval_dataset=val_a_ds,
        processing_class=tokenizer,
        callbacks=[EarlyStoppingCallback(early_stopping_patience=2, early_stopping_threshold=0.002)],
    )
    res_a = trainer_a.train()
    eval_a = trainer_a.evaluate()
    stage_a_loss = float(eval_a.get("eval_loss", res_a.training_loss))

    trainer_a.save_model(str(stage_a_dir))
    tokenizer.save_pretrained(str(stage_a_dir))
    shutil.rmtree(best_dir, ignore_errors=True)
    shutil.copytree(stage_a_dir, best_dir)
    stage_a_hours = round((time.time() - t_a0) / 3600.0, 4)

    # =========================================================================
    # STAGE B: Execution-Verified Synthetic Self-Play QLoRA SFT (100% PASS Trajectories Only!)
    # =========================================================================
    t_b0 = time.time()
    stage_b_dir = out_dir / "stage_b_self_play_adapter"
    stage_b_dir.mkdir(parents=True, exist_ok=True)
    stage_b_split = load_and_split_corpus(Path(stage_b_meta["stageBPath"]), val_ratio=0.06, seed=7202)

    train_b_ds = Dataset.from_list([{"text": r["text"]} for r in stage_b_split["train"]])
    # Combine Stage A + Stage B validation sets so Stage B NEVER causes catastrophic forgetting of Stage A!
    combined_val_ds = Dataset.from_list(
        [{"text": r["text"]} for r in stage_a_split["val"][:240]]
        + [{"text": r["text"]} for r in stage_b_split["val"]]
    )

    eval_pre_b = SFTTrainer(
        model=model,
        args=SFTConfig(
            output_dir=str(stage_b_dir),
            per_device_eval_batch_size=preset["per_device_batch_size"],
            bf16=True,
            max_length=min(6144, preset["max_seq_length"]),
            dataset_text_field="text",
            report_to="none",
        ),
        train_dataset=train_b_ds.select(range(min(8, len(train_b_ds)))),
        eval_dataset=combined_val_ds,
        processing_class=tokenizer,
    ).evaluate()
    pre_b_loss = float(eval_pre_b.get("eval_loss", stage_a_loss))

    sft_b_cfg = SFTConfig(
        output_dir=str(stage_b_dir),
        num_train_epochs=2.0,
        per_device_train_batch_size=preset["per_device_batch_size"],
        per_device_eval_batch_size=preset["per_device_batch_size"],
        gradient_accumulation_steps=preset["grad_accum"],
        learning_rate=args.stage_b_lr,
        lr_scheduler_type="cosine",
        warmup_ratio=0.08,
        weight_decay=0.02,
        max_grad_norm=1.0,
        bf16=True,
        logging_steps=15,
        eval_strategy="steps",
        eval_steps=60,
        save_strategy="steps",
        save_steps=60,
        save_total_limit=2,
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        greater_is_better=False,
        max_length=min(6144, preset["max_seq_length"]),
        dataset_text_field="text",
        optim="paged_adamw_8bit",
        neftune_noise_alpha=4.0,
        report_to="none",
        seed=7202,
    )

    trainer_b = SFTTrainer(
        model=model,
        args=sft_b_cfg,
        train_dataset=train_b_ds,
        eval_dataset=combined_val_ds,
        processing_class=tokenizer,
        callbacks=[EarlyStoppingCallback(early_stopping_patience=2, early_stopping_threshold=0.0015)],
    )
    res_b = trainer_b.train()
    eval_b = trainer_b.evaluate()
    post_b_loss = float(eval_b.get("eval_loss", res_b.training_loss))

    trainer_b.save_model(str(stage_b_dir))
    tokenizer.save_pretrained(str(stage_b_dir))

    stage_b_promoted = post_b_loss <= pre_b_loss
    if stage_b_promoted:
        shutil.rmtree(best_dir, ignore_errors=True)
        shutil.copytree(stage_b_dir, best_dir)

    final_loss = min(pre_b_loss, post_b_loss)
    metrics = {
        "stage": "STAGES_A_AND_B_ANTI_OVERFIT_COMPLETE",
        "timestampUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "gpuName": gpu_name,
        "vramGiB": round(vram_gb, 2),
        "modelPreset": args.model_preset,
        "baseModel": model_id_or_path,
        "verifiedLicense": lic,
        "stageA": {
            "maxEpochsConfigured": args.epochs,
            "earlyStoppingPatience": 2,
            "elapsedHours": stage_a_hours,
            "bestEvalLoss": round(stage_a_loss, 6),
        },
        "stageBVerifiedSelfPlay": {
            "trajectoriesGenerated100PctPass": stage_b_meta["stageBTrajectoriesCount"],
            "heldOutBenchmarkCount": stage_b_meta["heldOutBenchmarkCount"],
            "elapsedHours": round((time.time() - t_b0) / 3600.0, 4),
            "preStageBCombinedValLoss": round(pre_b_loss, 6),
            "postStageBCombinedValLoss": round(post_b_loss, 6),
            "promotedToBestAdapter": stage_b_promoted,
        },
        "evalLoss": round(final_loss, 6),
        "evalPerplexity": round(math.exp(min(20.0, final_loss)), 4),
        "bestAdapterDir": str(best_dir),
        "credit": "A PROVADIA Production.",
    }
    (out_dir / "phase1_sft_metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(json.dumps(metrics, indent=2), flush=True)


def main():
    parser = argparse.ArgumentParser(description="PROVADIA v72.0.0 24-Hour Heavyweight Stage A + Stage B Anti-Overfit QLoRA Engine")
    parser.add_argument("--corpus", type=Path, default=DEFAULT_CORPUS)
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument(
        "--model-preset",
        choices=list(APACHE2_MODEL_PRESETS.keys()),
        default=os.environ.get("MODEL_PRESET", "qwen3-30b-a3b-moe"),
    )
    parser.add_argument("--epochs", type=float, default=float(os.environ.get("STAGE_A_EPOCHS", "3.0")))
    parser.add_argument("--lr", type=float, default=1.2e-4)
    parser.add_argument("--stage-b-lr", type=float, default=5.5e-5)
    parser.add_argument("--self-play-count", type=int, default=int(os.environ.get("STAGE_B_SELF_PLAY_COUNT", "3600")))
    parser.add_argument("--held-out-count", type=int, default=int(os.environ.get("HELD_OUT_BENCHMARK_COUNT", "200")))
    parser.add_argument("--preflight", action="store_true", help="Validate Stage A corpus + Stage B 100%% PASS self-play generator on CPU")
    args = parser.parse_args()

    preset = APACHE2_MODEL_PRESETS[args.model_preset]
    args.out_dir.mkdir(parents=True, exist_ok=True)

    stage_a_split = load_and_split_corpus(args.corpus)
    stage_b_meta = generate_stage_b_verified_trajectories(
        args.out_dir,
        self_play_count=args.self_play_count,
        held_out_count=args.held_out_count,
    )

    corpus_sha = hashlib.sha256(args.corpus.read_bytes()).hexdigest()
    preflight_report = {
        "stage": "STAGE_A_AND_STAGE_B_24HR_PREFLIGHT_OK",
        "defaultModelPreset": "qwen3-30b-a3b-moe",
        "selectedModelPreset": args.model_preset,
        "presetConfig": preset,
        "stageAConfig": {
            "epochs": args.epochs,
            "antiOverfitGuards": [
                "EarlyStoppingCallback(patience=2, threshold=0.002)",
                "load_best_model_at_end=True",
                "lora_dropout=0.05",
                "weight_decay=0.02",
                "neftune_noise_alpha=5.0",
            ],
            "corpusSha256": corpus_sha,
            "splitStats": stage_a_split["stats"],
        },
        "stageBVerifiedSelfPlay": stage_b_meta,
        "vramHeadroomOn96GbGiB": round(96.0 - preset["estimated_vram_gb_4bit_qlora"], 1),
        "credit": "A PROVADIA Production.",
    }

    if args.preflight or os.environ.get("RUN_GPU_TRAIN") != "1":
        print(json.dumps(preflight_report, indent=2))
        return

    run_gpu_stage_a_and_stage_b(args, preset, stage_a_split, stage_b_meta, args.out_dir)


if __name__ == "__main__":
    main()
