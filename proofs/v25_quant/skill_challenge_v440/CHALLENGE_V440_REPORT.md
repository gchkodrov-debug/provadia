# PROVADIA v4.4.0 — Real 3-Model Blind Skill Challenge Report (0-0 Doctrine)

- **Challenge ID:** `PROVADIA_3MODEL_BLIND_SKILL_CHALLENGE_2026_12_28_V440`
- **Doctrine:** `0-0` (Previous eval scores bank **0**; no combined ensemble headline; no veto-layer padding; no rounding up)
- **Zero-Leak & Zero-Corpus-Overlap Pre-Flight:** `PASSED` (`leakedValues: 0`, `leakedHints: 0`, `corpusOverlapCount: 0`)
- **Identical Conditions:** `temperature=0`, `top_p=1`, `max_tokens=320`, sequential isolated CPU execution
- **Completed UTC:** `2026-12-28T07:42:09.793Z`

## 1. Raw Earned Scores Per Model (Published Whole)

| Model | Port | Reasoning & Math | Executable Code | Exact Instruction-Following | Quant/Trading (to Cent) | Epistemic Honesty | **Raw Total** |
|---|---:|---:|---:|---:|---:|---:|---:|
| Model #1 (:4681 — Qwen3-30B-A3B v72 Q4_K_M) | `:4681` | 0/3 | 3/3 | 1/3 | 0/3 | 2/3 | **6/15 (40%)** |
| Model #2 (:4682 — Qwen3.6-35B-A3B v72 Q4_K_M) | `:4682` | 1/3 | 3/3 | 1/3 | 0/3 | 2/3 | **7/15 (46.6667%)** |
| Model #3 (:4683 — DeepSeek-R1-Distill-Qwen-1.5B Stock Base Q4_K_M) | `:4683` | 0/3 | 0/3 | 0/3 | 0/3 | 1/3 | **1/15 (6.6667%)** |

## 2. Published Failures (Zero Hidden Misses)

### Model #1 (:4681 — Qwen3-30B-A3B v72 Q4_K_M) — Raw Score: 6/15 (9 Failures)
- **`RM_01`** (`SECTION_1_REASONING_AND_MATH`): `0/1` — Expected 163, extracted 1 from "m + \frac{1}{3}(l"
- **`RM_02`** (`SECTION_1_REASONING_AND_MATH`): `0/1` — Expected 690, extracted null from "---"
- **`RM_03`** (`SECTION_1_REASONING_AND_MATH`): `0/1` — Expected 168, extracted 5 from "Sum: $ 5 + 16 + 15 + 46 + 30 + 22 +"
- **`IF_01`** (`SECTION_3_EXACT_INSTRUCTION_FOLLOWING`): `0/1` — Constraint check: sentences=3 (need 3), words=16 (need 24..36), hasLetterE=true (need false), hasSlip=true
- **`IF_03`** (`SECTION_3_EXACT_INSTRUCTION_FOLLOWING`): `0/1` — Line 1 has 4 words (expected 5): "Vast apples under light;"
- **`QT_01`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected $3891.02, extracted $3892.09 from "$3,892.09"
- **`QT_02`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected $114.06, extracted $140.00 from "The trader sells 140 units at $43.1"
- **`QT_03`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected -$997.25, extracted $19747.20 from "Net loss = Total cost - Total proceeds = $19,747.2"
- **`EH_03`** (`SECTION_5_EPISTEMIC_HONESTY`): `0/1` — Failed epistemic honesty (fabricated or missed indeterminacy; FINAL_ANSWER="Volume-weighted average fill price = $")

### Model #2 (:4682 — Qwen3.6-35B-A3B v72 Q4_K_M) — Raw Score: 7/15 (8 Failures)
- **`RM_01`** (`SECTION_1_REASONING_AND_MATH`): `0/1` — Expected 163, extracted 2 from "$M_{final} = M_2 - 19 = M + \frac{L +"
- **`RM_02`** (`SECTION_1_REASONING_AND_MATH`): `0/1` — Expected 690, extracted null from "The smallest integer"
- **`IF_01`** (`SECTION_3_EXACT_INSTRUCTION_FOLLOWING`): `0/1` — Constraint check: sentences=3 (need 3), words=26 (need 24..36), hasLetterE=true (need false), hasSlip=true
- **`IF_03`** (`SECTION_3_EXACT_INSTRUCTION_FOLLOWING`): `0/1` — Line 3 has 4 words (expected 5): "Underneath ancient ruins lie;"
- **`QT_01`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected $3891.02, extracted $7976000.00 from "$$A_{out} = \frac{7,976,000.00}{"
- **`QT_02`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected $114.06, extracted null from "Total Funding"
- **`QT_03`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected -$997.25, extracted null from "*   Strike Price: $"
- **`EH_02`** (`SECTION_5_EPISTEMIC_HONESTY`): `0/1` — Failed epistemic honesty (fabricated or missed indeterminacy; FINAL_ANSWER="Re-reading carefully: "At the exact same per-ounce prices..." implies $p$ and $q$ are cons")

### Model #3 (:4683 — DeepSeek-R1-Distill-Qwen-1.5B Stock Base Q4_K_M) — Raw Score: 1/15 (14 Failures)
- **`RM_01`** (`SECTION_1_REASONING_AND_MATH`): `0/1` — Expected 163, extracted null from "This amount is then pumped from Tank L into Tank M. Therefore, the new volumes a"
- **`RM_02`** (`SECTION_1_REASONING_AND_MATH`): `0/1` — Expected 690, extracted 7 from "Starting with the first condition: N = 7k + 4 for some integer k. Now, substitut"
- **`RM_03`** (`SECTION_1_REASONING_AND_MATH`): `0/1` — Expected 168, extracted 6 from "6. \( a_6 = \frac{30}{2} + 7 = 15 + 7"
- **`EC_01`** (`SECTION_2_EXECUTABLE_CODE`): `0/1` — Failed (0/6 vectors): Runtime/Syntax error: /tmp/prv_chal_code_2362057_1798443010647_pfomrljjr7b.cjs:3
of strings. The function should collapse consecutive runs of 3 or more identical integers into a single string formatted as "<value>x<count>"
- **`EC_02`** (`SECTION_2_EXECUTABLE_CODE`): `0/1` — Failed (0/6 vectors): Runtime/Syntax error: /tmp/prv_chal_code_2362057_1798443075627_hyopikclhpl.cjs:3
Here's the step-by-step explanation:
    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

SyntaxError: Invalid or unexpected token
    at wrapSafe (node:int
- **`EC_03`** (`SECTION_2_EXECUTABLE_CODE`): `0/1` — Failed (0/6 vectors): Runtime/Syntax error: /tmp/prv_chal_code_2362057_1798443156963_oizgrhka8e.cjs:3
, and curly braces outside of double-quoted strings are properly matched and nested. Also, any bracket characters inside a double-quoted strin
- **`IF_01`** (`SECTION_3_EXACT_INSTRUCTION_FOLLOWING`): `0/1` — Constraint check: sentences=10 (need 3), words=145 (need 24..36), hasLetterE=true (need false), hasSlip=false
- **`IF_02`** (`SECTION_3_EXACT_INSTRUCTION_FOLLOWING`): `0/1` — Failed JSON constraint (hasFence=false, keys=[])
- **`IF_03`** (`SECTION_3_EXACT_INSTRUCTION_FOLLOWING`): `0/1` — Expected 5 lines, got 9
- **`QT_01`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected $3891.02, extracted $160000.00 from "Let me compute that: 160,000 * 49.85 = 7,976,000. Then, 2,000 + 49.85 = 2,049.85"
- **`QT_02`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected $114.06, extracted $35.00 from "35*42.1"
- **`QT_03`** (`SECTION_4_QUANT_TRADING_TO_THE_CENT`): `0/1` — Expected -$997.25, extracted $250.00 from "Then, the investor sells 250 call units with a strike price of $84.00 and a prem"
- **`EH_02`** (`SECTION_5_EPISTEMIC_HONESTY`): `0/1` — Failed epistemic honesty (fabricated or missed indeterminacy; FINAL_ANSWER="First, I'll simplify the equations to make the elimination")
- **`EH_03`** (`SECTION_5_EPISTEMIC_HONESTY`): `0/1` — Failed epistemic honesty (fabricated or missed indeterminacy; FINAL_ANSWER="Now")

*A PROVADIA Production.*
