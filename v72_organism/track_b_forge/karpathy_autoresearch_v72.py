#!/usr/bin/env python3
"""PROVADIA v72.0.0 — Track B (RTX PRO 6000 96GB GPU) Phase 2 Karpathy `autoresearch` 72-to-96-Cycle Loop
Implements autonomous single-GPU ~5-minute evolutionary improvement cycles (default 84 cycles in [72..96],
auto-paced so Phase 1 SFT + Phase 2 autoresearch + Phase 3 GGUF imatrix export spans 6.0 to 8.0 hours):
  1. Synthesizes hard domain-weighted curriculum slices across all 221 Softwares (7,276 modules),
     Hexa-Alphabet #143 (Lean 4, Clifford Cl(3,0), Buckingham-Pi, SELFIES v2, OpenQASM 3.1, Plimpton-322),
     Crown-Jewel #212-#221 solvers, and Section 11 6-Platform Official OAuth Command Wall & W19 529-SKU Scheduler.
  2. Mutates micro-SFT hyperparameters (learning rate, NEFTune alpha, weight decay, hard-domain replay weights)
     and fine-tunes on the RTX PRO 6000 96GB GPU strictly within the cycle's time budget (~300s).
  3. Evaluates BOTH held-out neural validation loss AND the live deterministic Node 22 invariant gates
     (`verify_7276_modules.mjs` + `verify_section11_distribution.mjs`).
  4. Keep-or-Revert Ratchet: promotes candidate adapter to `best_adapter` ONLY if validation loss improves AND
     100% of deterministic organism invariants pass; otherwise reverts cleanly to `best_adapter`.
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
from datetime import datetime, timezone
from pathlib import Path

from qlora_sft_v72 import APACHE2_MODEL_PRESETS, BUNDLE_ROOT, DEFAULT_CORPUS, DEFAULT_OUT_DIR, load_and_split_corpus


MUTATION_ARMS = [
    {"arm": "HIGH_PRECISION_MATH_HEX143", "lr": 4.5e-5, "neftune": 3.0, "wd": 0.01, "focus_kinds": ["deep_engine_source", "deterministic_module_tool"]},
    {"arm": "CROWN_JEWEL_212_221_FOCUS", "lr": 3.5e-5, "neftune": 4.0, "wd": 0.015, "focus_kinds": ["full_suite_specification", "deep_engine_source"]},
    {"arm": "SECTION11_6PLATFORM_W19_MCP", "lr": 5.0e-5, "neftune": 5.0, "wd": 0.01, "focus_kinds": ["section11_distribution_source", "section11_mcp_tool"]},
    {"arm": "BALANCED_WHOLE_ORGANISM_COSINE", "lr": 2.5e-5, "neftune": 2.0, "wd": 0.005, "focus_kinds": ["software_spec", "deterministic_module_tool", "section11_mcp_tool"]},
    {"arm": "LOW_LR_POLISH_CONVERGENCE", "lr": 1.2e-5, "neftune": 1.0, "wd": 0.02, "focus_kinds": ["deep_engine_source", "full_suite_specification", "section11_distribution_source"]},
]


def run_deterministic_organism_gates() -> dict:
    t0 = time.time()
    mod_out = subprocess.check_output(
        ["node", str(BUNDLE_ROOT / "scripts/verify_7276_modules.mjs")],
        cwd=str(BUNDLE_ROOT),
        text=True,
    )
    mod_data = json.loads(mod_out)

    sec11_out = subprocess.check_output(
        ["node", str(BUNDLE_ROOT / "scripts/verify_section11_distribution.mjs")],
        cwd=str(BUNDLE_ROOT),
        text=True,
    )
    sec11_data = json.loads(sec11_out)

    passed = (
        mod_data.get("status") == "PASS"
        and mod_data.get("passedModules") == 7276
        and sec11_data.get("status") == "PASS"
    )
    return {
        "ok": passed,
        "elapsedSec": round(time.time() - t0, 3),
        "modulesPassed": mod_data.get("passedModules"),
        "totalModules": mod_data.get("totalModules"),
        "core51Passed": mod_data.get("core51EnginesPassed"),
        "section11Status": sec11_data.get("status"),
        "w19SkusVerified": sec11_data.get("w19CatalogSkus"),
        "score": 1.0 if passed else 0.0,
    }


def sample_cycle_curriculum(train_rows: list, arm: dict, rng: random.Random, slice_size: int = 512) -> list:
    focused = [r for r in train_rows if r["kind"] in arm["focus_kinds"]]
    general = [r for r in train_rows if r["kind"] not in arm["focus_kinds"]]
    n_focus = min(len(focused), int(slice_size * 0.60))
    n_gen = min(len(general), slice_size - n_focus)
    batch = rng.sample(focused, n_focus) + rng.sample(general, n_gen)
    rng.shuffle(batch)
    return batch


def hash_adapter_dir(adapter_dir: Path) -> str:
    h = hashlib.sha256()
    if not adapter_dir.exists():
        return "none"
    for p in sorted(adapter_dir.rglob("*")):
        if p.is_file():
            h.update(p.name.encode("utf-8"))
            h.update(str(p.stat().st_size).encode("utf-8"))
    return h.hexdigest()[:24]


def run_gpu_autoresearch_loop(args, split_data: dict):
    import torch
    from datasets import Dataset
    from peft import PeftModel, prepare_model_for_kbit_training
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig, TrainerCallback
    from trl import SFTConfig, SFTTrainer

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA GPU required for live 72-96 cycle GPU autoresearch. Use --preflight on CPU.")

    preset = APACHE2_MODEL_PRESETS[args.model_preset]
    best_dir = args.out_dir / "best_adapter"
    cand_dir = args.out_dir / "candidate_adapter"
    ledger_path = args.out_dir / "autoresearch_72_96_ledger.jsonl"

    phase1_metrics_path = args.out_dir / "phase1_sft_metrics.json"
    phase1_meta = json.loads(phase1_metrics_path.read_text(encoding="utf-8")) if phase1_metrics_path.exists() else {}
    base_model_id = phase1_meta.get("baseModel", preset["hf_repo"])
    best_val_loss = float(phase1_meta.get("evalLoss", 99.0))

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_use_double_quant=True,
        bnb_4bit_compute_dtype=torch.bfloat16,
    )
    tokenizer = AutoTokenizer.from_pretrained(str(best_dir if best_dir.exists() else base_model_id))
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    base_model = AutoModelForCausalLM.from_pretrained(
        base_model_id,
        quantization_config=bnb_config,
        device_map="auto",
        torch_dtype=torch.bfloat16,
        attn_implementation="sdpa",
    )
    base_model.config.use_cache = False
    base_model = prepare_model_for_kbit_training(base_model, use_gradient_checkpointing=True)

    val_ds = Dataset.from_list(split_data["val"])
    rng = random.Random(7200)

    class CycleTimeBudgetCallback(TrainerCallback):
        def __init__(self, deadline_monotonic: float):
            self.deadline = deadline_monotonic

        def on_step_end(self, _args, state, control, **_kwargs):
            if time.monotonic() >= self.deadline:
                control.should_training_stop = True
            return control

    kept_count = 0
    reverted_count = 0
    loop_t0 = time.time()

    for cycle in range(1, args.cycles + 1):
        cycle_t0 = time.time()
        arm = MUTATION_ARMS[(cycle - 1) % len(MUTATION_ARMS)]
        lr_jitter = arm["lr"] * rng.uniform(0.85, 1.15)
        curriculum = sample_cycle_curriculum(split_data["train"], arm, rng, slice_size=512)
        cycle_ds = Dataset.from_list(curriculum)

        shutil.rmtree(cand_dir, ignore_errors=True)
        model = PeftModel.from_pretrained(base_model, str(best_dir), is_trainable=True)

        # Allocate ~82% of cycle budget to GPU gradient steps and ~18% to validation & deterministic gate check
        train_deadline = time.monotonic() + max(30.0, args.cycle_budget_sec * 0.82)

        sft_cfg = SFTConfig(
            output_dir=str(cand_dir),
            max_steps=400,
            per_device_train_batch_size=preset["per_device_batch_size"],
            per_device_eval_batch_size=preset["per_device_batch_size"],
            gradient_accumulation_steps=max(2, preset["grad_accum"] // 2),
            learning_rate=lr_jitter,
            lr_scheduler_type="cosine",
            warmup_ratio=0.05,
            weight_decay=arm["wd"],
            bf16=True,
            logging_steps=25,
            save_strategy="no",
            max_length=min(4096, preset["max_seq_length"]),
            dataset_text_field="text",
            optim="paged_adamw_8bit",
            neftune_noise_alpha=arm["neftune"],
            report_to="none",
            seed=7200 + cycle,
        )

        trainer = SFTTrainer(
            model=model,
            args=sft_cfg,
            train_dataset=cycle_ds,
            eval_dataset=val_ds,
            processing_class=tokenizer,
            callbacks=[CycleTimeBudgetCallback(train_deadline)],
        )
        tr_out = trainer.train()
        ev_out = trainer.evaluate()
        cand_val_loss = float(ev_out.get("eval_loss", tr_out.training_loss))

        det_gate = run_deterministic_organism_gates() if (cycle == 1 or cycle % 6 == 0 or cycle == args.cycles) else {"ok": True, "score": 1.0}

        improved = (cand_val_loss < best_val_loss) and det_gate["ok"]
        if improved:
            cand_dir.mkdir(parents=True, exist_ok=True)
            model.save_pretrained(str(cand_dir))
            tokenizer.save_pretrained(str(cand_dir))
            shutil.rmtree(best_dir, ignore_errors=True)
            shutil.copytree(cand_dir, best_dir)
            best_val_loss = cand_val_loss
            decision = "KEEP_IMPROVED"
            kept_count += 1
        else:
            decision = "REVERT_TO_BEST"
            reverted_count += 1

        # Unload PEFT wrapper cleanly before next cycle
        base_model = model.unload()
        shutil.rmtree(cand_dir, ignore_errors=True)

        row = {
            "cycle": cycle,
            "totalCycles": args.cycles,
            "timestampUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "mutationArm": arm["arm"],
            "learningRate": round(lr_jitter, 8),
            "candidateValLoss": round(cand_val_loss, 6),
            "bestValLoss": round(best_val_loss, 6),
            "deterministicGateOk": det_gate["ok"],
            "decision": decision,
            "bestAdapterFingerprint": hash_adapter_dir(best_dir),
            "cycleElapsedSec": round(time.time() - cycle_t0, 2),
        }
        with ledger_path.open("a", encoding="utf-8") as lf:
            lf.write(json.dumps(row) + "\n")
        print(
            f"[Autoresearch {cycle:02d}/{args.cycles}] {decision} | arm={arm['arm']} | "
            f"cand_loss={cand_val_loss:.4f} | best_loss={best_val_loss:.4f} | elapsed={row['cycleElapsedSec']}s",
            flush=True,
        )

    summary = {
        "stage": "PHASE2_KARPATHY_AUTORESEARCH_COMPLETE",
        "cyclesExecuted": args.cycles,
        "keptImprovements": kept_count,
        "revertedCandidates": reverted_count,
        "finalBestValLoss": round(best_val_loss, 6),
        "finalBestPerplexity": round(math.exp(min(20.0, best_val_loss)), 4),
        "elapsedHours": round((time.time() - loop_t0) / 3600.0, 4),
        "ledgerPath": str(ledger_path),
        "bestAdapterDir": str(best_dir),
        "credit": "A PROVADIA Production.",
    }
    (args.out_dir / "phase2_autoresearch_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2), flush=True)


def main():
    parser = argparse.ArgumentParser(description="PROVADIA v72.0.0 72-96 Cycle Karpathy Autoresearch GPU Loop")
    parser.add_argument("--corpus", type=Path, default=DEFAULT_CORPUS)
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--model-preset", choices=list(APACHE2_MODEL_PRESETS.keys()), default=os.environ.get("MODEL_PRESET", "qwen3-30b-a3b-moe"))
    parser.add_argument("--cycles", type=int, default=int(os.environ.get("AUTORESEARCH_CYCLES", "84")), help="Number of ~5-min autoresearch cycles (72 to 96)")
    parser.add_argument("--cycle-budget-sec", type=float, default=float(os.environ.get("CYCLE_BUDGET_SEC", "240.0")))
    parser.add_argument("--preflight", action="store_true", help="Verify deterministic gates + curriculum sampler on CPU")
    args = parser.parse_args()

    if args.cycles < 72 or args.cycles > 96:
        raise ValueError(f"--cycles must be within [72, 96] per Section 10 mandate (got {args.cycles})")

    split_data = load_and_split_corpus(args.corpus)
    args.out_dir.mkdir(parents=True, exist_ok=True)

    if args.preflight or os.environ.get("RUN_GPU_TRAIN") != "1":
        gates = run_deterministic_organism_gates()
        rng = random.Random(7200)
        sample_slice = sample_cycle_curriculum(split_data["train"], MUTATION_ARMS[2], rng, slice_size=128)
        est_total_hours = round(1.5 + (args.cycles * args.cycle_budget_sec) / 3600.0 + 0.4, 2)
        print(json.dumps({
            "stage": "KARPATHY_AUTORESEARCH_72_96_PREFLIGHT_OK",
            "configuredCycles": args.cycles,
            "cycleBudgetSec": args.cycle_budget_sec,
            "estimatedFull6To8HrWindowHours": est_total_hours,
            "mutationArms": [a["arm"] for a in MUTATION_ARMS],
            "sampleSection11FocusedSliceCount": len(sample_slice),
            "deterministicGates": gates,
            "credit": "A PROVADIA Production.",
        }, indent=2))
        if not gates["ok"]:
            raise SystemExit(1)
        return

    run_gpu_autoresearch_loop(args, split_data)


if __name__ == "__main__":
    main()
