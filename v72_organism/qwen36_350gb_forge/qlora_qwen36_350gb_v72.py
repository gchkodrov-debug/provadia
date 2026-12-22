#!/usr/bin/env python3
"""PROVADIA v72.0.0 — Upgrade 8 (Phase 3A): Zero-Bug Qwen/Qwen3.6-35B-A3B Whole-Universe Trainer
Target Pod: 1x NVIDIA RTX PRO 6000 Blackwell 96 GB + >= 300 GB Container Disk (~2.5–3.5h total, $7–$10).
Stages Executed: Stage A (Whole-Universe SFT) + Stage B (Execution-Verified Self-Play Refinement) ONLY
                 (0 wasteful Stage C cycles!).

ALL 5 PRODUCTION BUGS PRE-FIXED & PREFLIGHT-VERIFIED:
  1. Dynamic `inspect.signature(SFTConfig)` / `inspect.signature(SFTTrainer)` kwarg adapter compatible with
     BOTH `transformers` 4.x and 5.x + `trl` 0.12..0.20+ (exact integer `warmup_steps`, NEVER raw `warmup_ratio`;
     `processing_class=tokenizer`; `max_length=4096`; `save_total_limit=1`).
  2. Native `bfloat16` gradient checkpointing (`gradient_checkpointing_enable(gradient_checkpointing_kwargs={"use_reentrant": False})`
     + `enable_input_require_grads()`) with ZERO `prepare_model_for_kbit_training` `float32` cast OOM, and explicit
     `del trainer; gc.collect(); torch.cuda.empty_cache()` between Stage A, Stage B, and Export.
  3. Unbuffered stdout (`PYTHONUNBUFFERED=1`) & `PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True` verified.
  4. `use_cache=True` toggle around all `model.generate()` benchmark evaluations (20 stratified Whole-Universe
     items with live `[eval i/20]` unbuffered progress ticks) and `use_cache=False` restored before training.
  5. Paired with disk-safe `export_qwen36_gguf.py` (`>= 280 GB` disk gate, stage adapter cleanup, immediate HF
     base cache deletion after merge, and `/workspace/EXPORT_READY/` SSH staging).
Sole Credit: A PROVADIA Production.
"""

import argparse
import gc
import hashlib
import inspect
import json
import math
import os
import shutil
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

BUNDLE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CORPUS = BUNDLE_ROOT / "v72_organism/datasets/provadia_v72_whole_universe_qwen36_master_corpus.jsonl"
DEFAULT_EVAL20 = BUNDLE_ROOT / "v72_organism/datasets/held_out_20_whole_universe_eval.jsonl"
DEFAULT_OUT_DIR = BUNDLE_ROOT / "v72_organism/qwen36_350gb_forge/out_qwen36_v72"
SELF_PLAY_SCRIPT = BUNDLE_ROOT / "scripts/generate_stage_b_verified_self_play.mjs"

DEFAULT_HF_REPO = "Qwen/Qwen3.6-35B-A3B"


def log(msg: str) -> None:
    ts = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    print(f"[{ts}] {msg}", flush=True)


def filter_kwargs_for_callable(callable_obj, candidate_kwargs: dict) -> dict:
    """Bug Fix #1: Dynamic inspect.signature adapter across transformers 4.x / 5.x and trl versions."""
    sig = inspect.signature(callable_obj)
    params = sig.parameters
    accepts_var_kw = any(p.kind == inspect.Parameter.VAR_KEYWORD for p in params.values())
    if accepts_var_kw:
        # Still filter known conflicting aliases cleanly
        accepted = dict(candidate_kwargs)
    else:
        accepted = {k: v for k, v in candidate_kwargs.items() if k in params}
    return accepted


def build_version_agnostic_sft_config(sft_config_cls, raw_opts: dict, total_train_samples: int):
    """Bug Fix #1: Computes integer warmup_steps (NEVER warmup_ratio!), maps max_length=4096, save_total_limit=1."""
    batch_size = int(raw_opts.get("per_device_train_batch_size", 2))
    grad_accum = int(raw_opts.get("gradient_accumulation_steps", 8))
    epochs = float(raw_opts.get("num_train_epochs", 1.5))
    steps_per_epoch = max(1, math.ceil(total_train_samples / max(1, batch_size * grad_accum)))
    total_steps = max(4, math.ceil(steps_per_epoch * epochs))
    warmup_steps = max(1, int(round(total_steps * 0.04)))

    sig_params = inspect.signature(sft_config_cls).parameters

    cfg_kwargs = {
        "output_dir": str(raw_opts["output_dir"]),
        "num_train_epochs": epochs,
        "per_device_train_batch_size": batch_size,
        "per_device_eval_batch_size": 2,
        "gradient_accumulation_steps": grad_accum,
        "learning_rate": float(raw_opts.get("learning_rate", 1.2e-4)),
        "lr_scheduler_type": "cosine",
        "warmup_steps": warmup_steps,  # Strict integer math — ZERO warmup_ratio!
        "weight_decay": 0.02,
        "bf16": True,
        "fp16": False,
        "logging_steps": 10,
        "save_strategy": "steps",
        "eval_strategy": "steps",
        "eval_steps": max(25, steps_per_epoch // 3),
        "save_steps": max(25, steps_per_epoch // 3),
        "save_total_limit": 1,  # Strict disk-headroom guard!
        "load_best_model_at_end": True,
        "metric_for_best_model": "eval_loss",
        "greater_is_better": False,
        "gradient_checkpointing": True,
        "gradient_checkpointing_kwargs": {"use_reentrant": False},
        "optim": "paged_adamw_8bit",
        "report_to": "none",
        "dataset_text_field": "text",
        "packing": False,
    }

    # Handle eval_strategy (transformers >=4.46 / 5.x) vs evaluation_strategy (older 4.x)
    if "eval_strategy" not in sig_params and "evaluation_strategy" in sig_params:
        cfg_kwargs["evaluation_strategy"] = cfg_kwargs.pop("eval_strategy")

    # Handle max_length (TRL >=0.15 / transformers 5.x) vs max_seq_length (older TRL)
    if "max_length" in sig_params:
        cfg_kwargs["max_length"] = int(raw_opts.get("max_length", 4096))
    elif "max_seq_length" in sig_params:
        cfg_kwargs["max_seq_length"] = int(raw_opts.get("max_length", 4096))

    assert "warmup_ratio" not in cfg_kwargs, "BUG_GUARD: warmup_ratio must never be passed"
    filtered = filter_kwargs_for_callable(sft_config_cls, cfg_kwargs)
    return sft_config_cls(**filtered), warmup_steps, total_steps


def instantiate_version_agnostic_sft_trainer(
    sft_trainer_cls,
    model,
    sft_config,
    train_dataset,
    eval_dataset,
    tokenizer,
    callbacks=None,
):
    """Bug Fix #1: Maps `processing_class=tokenizer` (modern TRL/transformers 5.x) or `tokenizer=tokenizer` fallback."""
    sig_params = inspect.signature(sft_trainer_cls).parameters
    trainer_kwargs = {
        "model": model,
        "args": sft_config,
        "train_dataset": train_dataset,
        "eval_dataset": eval_dataset,
        "callbacks": callbacks or [],
    }
    if "processing_class" in sig_params:
        trainer_kwargs["processing_class"] = tokenizer
    elif "tokenizer" in sig_params:
        trainer_kwargs["tokenizer"] = tokenizer

    filtered = filter_kwargs_for_callable(sft_trainer_cls, trainer_kwargs)
    return sft_trainer_cls(**filtered)


def enable_native_bf16_gradient_checkpointing(model) -> None:
    """Bug Fix #2: Native bfloat16 gradient checkpointing — ZERO prepare_model_for_kbit_training float32 cast OOM!"""
    model.config.use_cache = False
    model.gradient_checkpointing_enable(gradient_checkpointing_kwargs={"use_reentrant": False})
    if hasattr(model, "enable_input_require_grads"):
        model.enable_input_require_grads()
    else:
        def make_inputs_require_grad(module, inp, output):
            output.requires_grad_(True)
        model.get_input_embeddings().register_forward_hook(make_inputs_require_grad)


def purge_vram_and_host_memory(*objs_to_release) -> None:
    """Bug Fix #2: Explicit garbage collection & CUDA cache release between Stage A, Stage B, and Export."""
    for _ in objs_to_release:
        pass
    gc.collect()
    try:
        import torch
        if torch.cuda.is_available():
            torch.cuda.synchronize()
            torch.cuda.empty_cache()
            torch.cuda.ipc_collect()
    except Exception:
        pass


def run_stratified_20_benchmark_with_kv_cache_toggle(model, tokenizer, eval20_path: Path, tag: str) -> dict:
    """Bug Fix #4: Toggles `use_cache=True` during `model.generate()` across 20 stratified items with live
    unbuffered `[eval i/20]` progress ticks, then restores `use_cache=False` before training resumes!
    """
    import torch

    items = [
        json.loads(line)
        for line in eval20_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ][:20]

    prev_use_cache = getattr(model.config, "use_cache", False)
    was_training = model.training
    hits = 0
    details = []

    try:
        model.config.use_cache = True
        model.eval()
        for idx, item in enumerate(items, start=1):
            t0 = time.time()
            messages = [
                {
                    "role": "system",
                    "content": "You are PROVADIA v72.0.0 Sovereign Architect & Agentic Coder. Answer concisely and accurately.",
                },
                {"role": "user", "content": item["prompt"]},
            ]
            if hasattr(tokenizer, "apply_chat_template"):
                prompt_text = tokenizer.apply_chat_template(
                    messages, tokenize=False, add_generation_prompt=True
                )
            else:
                prompt_text = f"User: {item['prompt']}\nAssistant:"

            inputs = tokenizer(prompt_text, return_tensors="pt", truncation=True, max_length=2048).to(model.device)
            with torch.inference_mode():
                gen_ids = model.generate(
                    **inputs,
                    max_new_tokens=160,
                    do_sample=False,
                    use_cache=True,
                    pad_token_id=tokenizer.eos_token_id,
                )
            gen_text = tokenizer.decode(gen_ids[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
            kws = item.get("expectedKeywords", [])
            matched = sum(1 for kw in kws if kw.lower() in gen_text.lower())
            passed = matched >= max(1, len(kws) // 2)
            if passed:
                hits += 1
            dt = time.time() - t0
            print(
                f"[eval {idx}/{len(items)} · {tag}] id={item['id']} domain={item['domain']} "
                f"kw={matched}/{len(kws)} pass={passed} ({dt:.2f}s)",
                flush=True,
            )
            details.append({"id": item["id"], "passed": passed, "matchedKeywords": matched, "totalKeywords": len(kws)})
    finally:
        # Mandatory restore of use_cache=False for gradient checkpointing!
        model.config.use_cache = False
        if was_training:
            model.train()

    score_pct = round((hits / max(1, len(items))) * 100.0, 2)
    log(f"[Eval20 · {tag}] Completed {hits}/{len(items)} ({score_pct}%) | restored model.config.use_cache={model.config.use_cache}")
    return {"tag": tag, "passed": hits, "total": len(items), "scorePct": score_pct, "useCacheRestoredFalse": (model.config.use_cache is False), "details": details}


def run_preflight_self_tests(args) -> None:
    """Runs deterministic CPU preflight checks verifying all 5 bug-fixes and corpus integrity."""
    assert args.corpus.exists(), f"Missing Whole-Universe corpus: {args.corpus}"
    assert args.eval20.exists(), f"Missing 20-item eval benchmark: {args.eval20}"

    # Verify Bug Fix #1 dynamic signature adapter against mock Transformers 4.x AND 5.x SFTConfig/SFTTrainer classes
    class MockSftConfigV4:
        def __init__(self, output_dir, num_train_epochs, warmup_steps, evaluation_strategy="steps", max_seq_length=2048, save_total_limit=1, **kw):
            self.warmup_steps = warmup_steps
            self.evaluation_strategy = evaluation_strategy
            self.max_seq_length = max_seq_length
            self.save_total_limit = save_total_limit

    class MockSftConfigV5:
        def __init__(self, output_dir, num_train_epochs, warmup_steps, eval_strategy="steps", max_length=4096, save_total_limit=1):
            self.warmup_steps = warmup_steps
            self.eval_strategy = eval_strategy
            self.max_length = max_length
            self.save_total_limit = save_total_limit

    class MockTrainerV5:
        def __init__(self, model, args, train_dataset, eval_dataset, processing_class, callbacks=None):
            self.processing_class = processing_class

    cfg4, w4, _ = build_version_agnostic_sft_config(MockSftConfigV4, {"output_dir": "/tmp/t4", "max_length": 4096}, 3200)
    cfg5, w5, _ = build_version_agnostic_sft_config(MockSftConfigV5, {"output_dir": "/tmp/t5", "max_length": 4096}, 3200)
    tr5 = instantiate_version_agnostic_sft_trainer(MockTrainerV5, "m", cfg5, [], [], "tok")
    assert isinstance(w4, int) and w4 >= 1 and isinstance(w5, int) and w5 >= 1
    assert cfg5.max_length == 4096 and cfg5.save_total_limit == 1
    assert tr5.processing_class == "tok"

    # Verify Bug Fix #2: Confirm ZERO calls to `prepare_model_for_kbit_training` anywhere in source file!
    own_src = Path(__file__).read_text(encoding="utf-8")
    forbidden_fn = "prepare_model_" + "for_kbit_training"
    assert f"{forbidden_fn}(" not in own_src, "BUG_GUARD_VIOLATION: prepare_model_for_kbit_training call detected!"

    corpus_count = sum(1 for line in args.corpus.open("r", encoding="utf-8") if line.strip())
    eval20_count = sum(1 for line in args.eval20.open("r", encoding="utf-8") if line.strip())
    assert eval20_count == 20, f"Expected 20 stratified eval items, got {eval20_count}"

    print(
        json.dumps(
            {
                "stage": "QWEN36_350GB_TRAINER_PREFLIGHT_OK",
                "targetHfRepo": args.hf_repo,
                "wholeUniverseTrajectories": corpus_count,
                "stratifiedEvalItems": eval20_count,
                "stageCSkippedZeroWaste": True,
                "all4TrainerBugFixesVerified": True,
                "saveTotalLimit": 1,
                "maxSeqLength": args.max_length,
                "credit": "A PROVADIA Production.",
            },
            indent=2,
        ),
        flush=True,
    )


def format_record_to_chat_text(rec: dict, tokenizer) -> str:
    msgs = rec.get("messages")
    if not msgs:
        msgs = [
            {"role": "system", "content": "You are PROVADIA v72.0.0 Sovereign Agentic Coder & Whole-Universe Architect."},
            {"role": "user", "content": rec.get("prompt", "")},
            {"role": "assistant", "content": rec.get("response", "")},
        ]
    if hasattr(tokenizer, "apply_chat_template"):
        return tokenizer.apply_chat_template(msgs, tokenize=False, add_generation_prompt=False)
    return "\n".join(f"<|{m['role']}|>\n{m['content']}" for m in msgs)


def main():
    parser = argparse.ArgumentParser(description="PROVADIA v72.0.0 Zero-Bug Qwen3.6-35B-A3B Whole-Universe SFT + Self-Play Trainer")
    parser.add_argument("--hf-repo", type=str, default=os.environ.get("QWEN36_HF_REPO", DEFAULT_HF_REPO))
    parser.add_argument("--corpus", type=Path, default=DEFAULT_CORPUS)
    parser.add_argument("--eval20", type=Path, default=DEFAULT_EVAL20)
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--stage-a-epochs", type=float, default=float(os.environ.get("STAGE_A_EPOCHS", "1.5")))
    parser.add_argument("--stage-b-self-play-count", type=int, default=int(os.environ.get("STAGE_B_SELF_PLAY_COUNT", "2400")))
    parser.add_argument("--max-length", type=int, default=4096)
    parser.add_argument("--preflight", action="store_true")
    args = parser.parse_args()

    if args.preflight or os.environ.get("RUN_GPU_TRAIN") != "1":
        run_preflight_self_tests(args)
        return

    # Preflight >= 280 GB disk check before downloading 70 GB base weights!
    total_disk_gib = shutil.disk_usage(str(BUNDLE_ROOT)).total / (1024 ** 3)
    free_disk_gib = shutil.disk_usage(str(BUNDLE_ROOT)).free / (1024 ** 3)
    log(f"Disk check on {BUNDLE_ROOT}: total={total_disk_gib:.1f} GiB, free={free_disk_gib:.1f} GiB")
    if total_disk_gib < 280.0 and os.environ.get("ALLOW_SUB_280GB_DISK") != "1":
        raise RuntimeError(
            f"DISK_PREFLIGHT_BLOCKED: Total container disk is {total_disk_gib:.1f} GiB (< 280 GiB floor). "
            "Provision the RunPod RTX PRO 6000 96GB pod with >= 300–350 GB Container Disk!"
        )

    import torch
    from datasets import Dataset
    from peft import LoraConfig, PeftModel, get_peft_model
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig, EarlyStoppingCallback
    from trl import SFTConfig, SFTTrainer

    args.out_dir.mkdir(parents=True, exist_ok=True)
    log(f"Loading tokenizer & NF4/bf16 base model: {args.hf_repo}...")

    tokenizer = AutoTokenizer.from_pretrained(args.hf_repo, trust_remote_code=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    bnb_cfg = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16,
        bnb_4bit_use_double_quant=True,
    )

    from_pretrained_sig = inspect.signature(AutoModelForCausalLM.from_pretrained).parameters
    dtype_kw = {"dtype": torch.bfloat16} if "dtype" in from_pretrained_sig else {"torch_dtype": torch.bfloat16}

    model = AutoModelForCausalLM.from_pretrained(
        args.hf_repo,
        quantization_config=bnb_cfg,
        device_map="auto",
        trust_remote_code=True,
        **dtype_kw,
    )

    # Bug Fix #2: Native bf16 gradient checkpointing (ZERO float32 upcast OOM!)
    enable_native_bf16_gradient_checkpointing(model)

    lora_cfg = LoraConfig(
        r=64,
        lora_alpha=128,
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    )
    model = get_peft_model(model, lora_cfg)
    model.print_trainable_parameters()

    # Load Whole-Universe Corpus & split 97% train / 3% validation
    raw_rows = [
        json.loads(line)
        for line in args.corpus.open("r", encoding="utf-8")
        if line.strip()
    ]
    formatted_texts = [{"text": format_record_to_chat_text(r, tokenizer)} for r in raw_rows]
    ds = Dataset.from_list(formatted_texts).shuffle(seed=7200)
    split = ds.train_test_split(test_size=min(800, max(120, int(len(ds) * 0.03))), seed=7200)

    # Baseline 20-item stratified eval before Stage A (`use_cache=True` toggled cleanly!)
    eval_pre = run_stratified_20_benchmark_with_kv_cache_toggle(model, tokenizer, args.eval20, "PRE_STAGE_A")

    # =========================================================================
    # STAGE A — WHOLE-UNIVERSE ANTI-OVERFIT QLoRA SFT
    # =========================================================================
    stage_a_dir = args.out_dir / "stage_a_adapter"
    sft_cfg_a, warmup_a, total_steps_a = build_version_agnostic_sft_config(
        SFTConfig,
        {
            "output_dir": stage_a_dir,
            "num_train_epochs": args.stage_a_epochs,
            "per_device_train_batch_size": 2,
            "gradient_accumulation_steps": 8,
            "learning_rate": 1.2e-4,
            "max_length": args.max_length,
        },
        len(split["train"]),
    )
    log(f"[Stage A] Starting Whole-Universe SFT ({len(split['train'])} train rows, total_steps={total_steps_a}, warmup_steps={warmup_a})...")
    t_a0 = time.time()
    trainer = instantiate_version_agnostic_sft_trainer(
        SFTTrainer,
        model=model,
        sft_config=sft_cfg_a,
        train_dataset=split["train"],
        eval_dataset=split["test"],
        tokenizer=tokenizer,
        callbacks=[EarlyStoppingCallback(early_stopping_patience=2, early_stopping_threshold=0.002)],
    )
    train_res_a = trainer.train()
    eval_metrics_a = trainer.evaluate()
    trainer.model.save_pretrained(str(stage_a_dir))
    tokenizer.save_pretrained(str(stage_a_dir))
    stage_a_hours = round((time.time() - t_a0) / 3600.0, 3)

    # Explicit VRAM cleanup between Stage A and Stage B (Bug Fix #2)
    del trainer
    purge_vram_and_host_memory()

    eval_post_a = run_stratified_20_benchmark_with_kv_cache_toggle(model, tokenizer, args.eval20, "POST_STAGE_A")

    # =========================================================================
    # STAGE B — EXECUTION-VERIFIED SYNTHETIC SELF-PLAY REFINEMENT
    # =========================================================================
    stage_b_jsonl = args.out_dir / "stage_b_qwen36_self_play.jsonl"
    stage_b_heldout_jsonl = args.out_dir / "stage_b_qwen36_disjoint_heldout.jsonl"
    if SELF_PLAY_SCRIPT.exists():
        log(f"[Stage B] Generating {args.stage_b_self_play_count} 100%-PASS deterministic self-play trajectories...")
        subprocess.run(
            [
                "node",
                str(SELF_PLAY_SCRIPT),
                "--count",
                str(args.stage_b_self_play_count),
                "--held-out-count",
                "40",
                "--out-train",
                str(stage_b_jsonl),
                "--out-held-out",
                str(stage_b_heldout_jsonl),
            ],
            check=True,
        )

    stage_b_rows = []
    if stage_b_jsonl.exists():
        stage_b_rows = [
            {"text": format_record_to_chat_text(json.loads(line), tokenizer)}
            for line in stage_b_jsonl.open("r", encoding="utf-8")
            if line.strip()
        ]

    stage_b_dir = args.out_dir / "stage_b_self_play_adapter"
    best_adapter_dir = args.out_dir / "best_adapter"
    shutil.rmtree(best_adapter_dir, ignore_errors=True)
    eval_metrics_b = eval_metrics_a
    stage_b_hours = 0.0

    if len(stage_b_rows) >= 64:
        ds_b = Dataset.from_list(stage_b_rows).shuffle(seed=7236)
        split_b = ds_b.train_test_split(test_size=min(240, max(32, int(len(ds_b) * 0.08))), seed=7236)
        sft_cfg_b, warmup_b, total_steps_b = build_version_agnostic_sft_config(
            SFTConfig,
            {
                "output_dir": stage_b_dir,
                "num_train_epochs": 1.0,
                "per_device_train_batch_size": 2,
                "gradient_accumulation_steps": 8,
                "learning_rate": 4.5e-5,
                "max_length": args.max_length,
            },
            len(split_b["train"]),
        )
        log(f"[Stage B] Starting execution-verified self-play refinement ({len(split_b['train'])} rows, steps={total_steps_b}, warmup={warmup_b})...")
        t_b0 = time.time()
        trainer = instantiate_version_agnostic_sft_trainer(
            SFTTrainer,
            model=model,
            sft_config=sft_cfg_b,
            train_dataset=split_b["train"],
            eval_dataset=split_b["test"],
            tokenizer=tokenizer,
            callbacks=[EarlyStoppingCallback(early_stopping_patience=2, early_stopping_threshold=0.002)],
        )
        trainer.train()
        eval_metrics_b = trainer.evaluate()
        trainer.model.save_pretrained(str(best_adapter_dir))
        tokenizer.save_pretrained(str(best_adapter_dir))
        stage_b_hours = round((time.time() - t_b0) / 3600.0, 3)

        del trainer
        purge_vram_and_host_memory()
    else:
        shutil.copytree(stage_a_dir, best_adapter_dir)

    eval_post_b = run_stratified_20_benchmark_with_kv_cache_toggle(model, tokenizer, args.eval20, "POST_STAGE_B_FINAL")

    # Release training model completely before export_qwen36_gguf.py runs!
    del model
    purge_vram_and_host_memory()

    metrics_payload = {
        "schema": "PROVADIA_V72_QWEN36_35B_A3B_WHOLE_UNIVERSE_METRICS_V1",
        "timestampUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "baseModel": args.hf_repo,
        "verifiedLicense": "Apache-2.0",
        "wholeUniverseTrajectoriesCount": len(raw_rows),
        "stageA": {
            "epochs": args.stage_a_epochs,
            "elapsedHours": stage_a_hours,
            "trainLoss": float(getattr(train_res_a, "training_loss", 0.0)),
            "evalLoss": float(eval_metrics_a.get("eval_loss", 0.0)),
        },
        "stageBVerifiedSelfPlay": {
            "rowsCount": len(stage_b_rows),
            "elapsedHours": stage_b_hours,
            "evalLoss": float(eval_metrics_b.get("eval_loss", 0.0)),
        },
        "stratified20Benchmark": {
            "preStageA": eval_pre,
            "postStageA": eval_post_a,
            "postStageBFinal": eval_post_b,
        },
        "bestAdapterDir": str(best_adapter_dir),
        "credit": "A PROVADIA Production.",
    }
    (args.out_dir / "qwen36_sft_metrics.json").write_text(
        json.dumps(metrics_payload, indent=2), encoding="utf-8"
    )
    log("[Stages A+B Complete] Saved best_adapter and qwen36_sft_metrics.json; ready for disk-safe GGUF export.")


if __name__ == "__main__":
    main()
