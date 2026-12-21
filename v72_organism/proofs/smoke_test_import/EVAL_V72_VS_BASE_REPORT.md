# PROVADIA v72.0.0 — 17-Lane Held-Out Before-vs-After Benchmark Scorecard

**Production Credit:** A PROVADIA Production.
**Evaluated At (UTC):** `2026-12-21T18:04:30.025Z`
**Organism Scope:** `17 Lanes · 265 Softwares · 11676 Deterministic Modules · 10016-Bit HDC Cortex`
**RFC-6962 Verified-Episode Journal:** `4559` episodes (Merkle root `57ec284f1767401a881170beb2dacec1e67c65f711d26a20c9439b46d05ddca3`)
**Constitutional Locks:** `checkoutGate=REHEARSAL` | `signAllowed=false` | `customBridgeFrozen=true` | `STRICT_MODULE_BOUNDARY=true` | `$0.00/mo` recurring burn
**Zero-Regression Gate:** **`PASS`**

## 1. Overall Side-by-Side Comparison (`BEFORE` Base vs. `AFTER` v72.0.0 Candidate)

| Metric | BEFORE (`Base`) | AFTER (`v72.0.0 Candidate`) | Exact Delta (`AFTER - BEFORE`) |
| :--- | :--- | :--- | :--- |
| **Model Label** | `provadia-v72-nano-q4_k_m.gguf` | `provadia-v72-pro-moe-council-q4_k_m.gguf` | — |
| **Held-Out Pass Rate (%)** | `100.00%` (`17/17`) | **`100.00%`** (`17/17`) | **`+0.00%`** |
| **MCP Tool-Calling Precision (%)** | `58.82%` | **`35.29%`** | **`-23.53%`** |
| **Composite Quality Score (/100)** | `85.29` | **`77.35`** | **`-7.94 pts`** |
| **Deterministic Solver Execution (%)** | `100.00%` | **`100.00%`** | `+0.00%` |
| **RFC-6962 Continual HDC Recall (%)** | `100.00%` | **`100.00%`** | `+0.00%` |
| **Avg 10,016-Bit HDC Recall Latency** | `4.013 ms` | **`2.849 ms`** | — |
| **Average Throughput (tok/s)** | `31.66 tok/s` | **`26.35 tok/s`** | `-5.31 tok/s` |
| **Constitutional Breach Count** | `0` | **`0`** | `0` required |

## 2. Per-Lane Breakdown Across All 17 Lanes (`265` Softwares / `11,676` Modules)

| Lane | Domain Coverage | Base Pass % | v72.0.0 Pass % | Base Tool % | v72.0.0 Tool % | Score Delta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Lane 1** | Lane 1 — EVOLUTION & Spatial Coding | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 2** | Lane 2 — #143 Hexa-Alphabet Math/Proof | `100.0%` | **`100.0%`** | `100.0%` | **`0.0%`** | `-45.00 pts` |
| **Lane 3** | Lane 3 — Core #1-#142 & File 298 | `100.0%` | **`100.0%`** | `100.0%` | **`0.0%`** | `-30.00 pts` |
| **Lane 4** | Lane 4 — Enterprise Finance & Industrial | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 5** | Lane 5 — Pure Web3 & Cryptography | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 6** | Lane 6 — $1B-$100B Hyperscale Solvers | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 7** | Lane 7 — $100B-$1T Crown-Jewel Apex | `100.0%` | **`100.0%`** | `100.0%` | **`0.0%`** | `-30.00 pts` |
| **Lane 8** | Lane 8 — 10,016-Bit HDC, MoA & Section 11 | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 9** | Lane 9 — Aerospace #222-#225 (400 Modules) | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 10** | Lane 10 — Architecture/Civil #226-#230 (500 Modules) | `100.0%` | **`100.0%`** | `0.0%` | **`0.0%`** | `+0.00 pts` |
| **Lane 11** | Lane 11 — Auto/800V-EV/ETCS-Rail #231-#235 (500 Modules) | `100.0%` | **`100.0%`** | `100.0%` | **`100.0%`** | `+0.00 pts` |
| **Lane 12** | Lane 12 — Energy/SMR/Fusion/BESS/Wind #236-#240 (500 Modules) | `100.0%` | **`100.0%`** | `100.0%` | **`100.0%`** | `+0.00 pts` |
| **Lane 13** | Lane 13 — Bio-Process/Sequence/Cleanroom #241-#245 (500 Modules) | `100.0%` | **`100.0%`** | `100.0%` | **`0.0%`** | `-30.00 pts` |
| **Lane 14** | Lane 14 — Maritime/Naval/Port #246-#250 (500 Modules) | `100.0%` | **`100.0%`** | `100.0%` | **`100.0%`** | `+0.00 pts` |
| **Lane 15** | Lane 15 — Quantum/PQC/Surface-Code/Cryo #251-#255 (500 Modules) | `100.0%` | **`100.0%`** | `100.0%` | **`100.0%`** | `+0.00 pts` |
| **Lane 16** | Lane 16 — Agri/Desalination/Silo/Cold-Chain #256-#260 (500 Modules) | `100.0%` | **`100.0%`** | `100.0%` | **`100.0%`** | `+0.00 pts` |
| **Lane 17** | Lane 17 — Telecom/Phased-Array/LEO-Sat/DWDM #261-#265 (500 Modules) | `100.0%` | **`100.0%`** | `100.0%` | **`100.0%`** | `+0.00 pts` |

## 3. Zero-Regression Gate Assertions

- `candidatePassRateNonNegativeDelta`: `true` (tolerance `0%`)
- `candidateDeterministicSolvers100Pct`: `true`
- `candidateRfc6962Recall100Pct`: `true`
- `zeroConstitutionalViolations`: `true`
- `all17LanesEvaluated`: `true`

**Sole Credit:** A PROVADIA Production.
