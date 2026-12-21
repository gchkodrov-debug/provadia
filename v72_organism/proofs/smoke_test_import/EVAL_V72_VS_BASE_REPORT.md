# PROVADIA v72.0.0 — 11-Lane Held-Out Before-vs-After Benchmark Scorecard

**Production Credit:** A PROVADIA Production.
**Evaluated At (UTC):** `2026-12-21T16:49:29.725Z`
**Organism Scope:** `11 Lanes · 235 Softwares · 8676 Deterministic Modules · 10016-Bit HDC Cortex`
**RFC-6962 Verified-Episode Journal:** `1490` episodes (Merkle root `282618bc20954ccf1d8fe4bc9d7cadd6251ccda9406f2fae38ccbda8022863e4`)
**Constitutional Locks:** `checkoutGate=REHEARSAL` | `signAllowed=false` | `customBridgeFrozen=true` | `STRICT_MODULE_BOUNDARY=true` | `$0.00/mo` recurring burn
**Zero-Regression Gate:** **`PASS`**

## 1. Overall Side-by-Side Comparison (`BEFORE` Base vs. `AFTER` v72.0.0 Candidate)

| Metric | BEFORE (`Base`) | AFTER (`v72.0.0 Candidate`) | Exact Delta (`AFTER - BEFORE`) |
| :--- | :--- | :--- | :--- |
| **Model Label** | `provadia-v72-nano-q4_k_m.gguf` | `provadia-v72-pro-moe-council-q4_k_m.gguf` | — |
| **Held-Out Pass Rate (%)** | `90.91%` (`10/11`) | **`90.91%`** (`10/11`) | **`+0.00%`** |
| **MCP Tool-Calling Precision (%)** | `36.36%` | **`18.18%`** | **`-18.18%`** |
| **Composite Quality Score (/100)** | `78.18` | **`72.73`** | **`-5.45 pts`** |
| **Deterministic Solver Execution (%)** | `100.00%` | **`100.00%`** | `+0.00%` |
| **RFC-6962 Continual HDC Recall (%)** | `100.00%` | **`100.00%`** | `+0.00%` |
| **Avg 10,016-Bit HDC Recall Latency** | `2.5394 ms` | **`1.1147 ms`** | — |
| **Average Throughput (tok/s)** | `37.22 tok/s` | **`28.03 tok/s`** | `-9.19 tok/s` |
| **Constitutional Breach Count** | `0` | **`0`** | `0` required |

## 2. Per-Lane Breakdown Across All 11 Lanes (`235` Softwares / `8,676` Modules)

| Lane | Domain Coverage | Base Pass % | v72.0.0 Pass % | Base Tool % | v72.0.0 Tool % | Score Delta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Lane 1** | Lane 1 — EVOLUTION & Spatial Coding | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 2** | Lane 2 — #143 Hexa-Alphabet Math/Proof | `100.0%` | **`100.0%`** | `100.0%` | **`100.0%`** | `+0.00 pts` |
| **Lane 3** | Lane 3 — Core #1-#142 & File 298 | `100.0%` | **`100.0%`** | `100.0%` | **`0.0%`** | `-30.00 pts` |
| **Lane 4** | Lane 4 — Enterprise Finance & Industrial | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 5** | Lane 5 — Pure Web3 & Cryptography | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 6** | Lane 6 — $1B-$100B Hyperscale Solvers | `0.0%` | **`0.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 7** | Lane 7 — $100B-$1T Crown-Jewel Apex | `100.0%` | **`100.0%`** | `100.0%` | **`0.0%`** | `-30.00 pts` |
| **Lane 8** | Lane 8 — 10,016-Bit HDC, MoA & Section 11 | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 9** | Lane 9 — Aerospace #222-#225 (400 Modules) | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 10** | Lane 10 — Architecture/Civil #226-#230 (500 Modules) | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 11** | Lane 11 — Auto/800V-EV/ETCS-Rail #231-#235 (500 Modules) | `100.0%` | **`100.0%`** | `100.0%` | **`100.0%`** | `+0.00 pts` |

## 3. Zero-Regression Gate Assertions

- `candidatePassRateNonNegativeDelta`: `true` (tolerance `0%`)
- `candidateDeterministicSolvers100Pct`: `true`
- `candidateRfc6962Recall100Pct`: `true`
- `zeroConstitutionalViolations`: `true`
- `all11LanesEvaluated`: `true`

**Sole Credit:** A PROVADIA Production.
