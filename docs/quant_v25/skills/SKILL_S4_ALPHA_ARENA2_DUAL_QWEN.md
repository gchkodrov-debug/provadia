# SKILL S4 — AlphaArena 2.0 Dual-Qwen Local CPU Champion Arena SOP

> **Skill ID:** `SKILL_S4_ALPHA_ARENA2_DUAL_QWEN`
> **Stream Status:** `ACTIVE` (`$0.00` Local CPU Shadow Arena -> Regime & Risk Parameterization Feed)
> **Corpus Lineage:** `FMZ Quant` (`UCXwp9XvBIl5AoAWgOIQu2fg`: `digest-topic/10777` *AlphaArena 1.0*, `digest-topic/10795` *AlphaArena 2.0: Optimization Journey from Ideal to Reality*, `bbs-topic/10812` *AI Trading Arena Multi-Model Competition*, `strategy/512801`, `strategy/516425`, `strategy/516727`, `video_id = AYkT2Gw-ENM`, `HWCcale32DE`, `sDRxI48K9xg`, `s47v1lpBMOE`) + Paperclip SQLite Heartbeats (`UCPjNBjflYl0-HQtUvOx0Ibw`: `video_id = C3-4llQYT8o`).

---

## 1. Mission & `$0.00`-Spend Local CPU Topology

Replicate and harden FMZ Quant's **AlphaArena 2.0** and **Virtual-to-Live Multi-Model Champion Arena** using **100% local sovereign GGUF models (`$0.00` external API spend)**:

| Role | Host Port & Unit | Model Weights (Constitutional Law 3 — Read-Only) | Trigger Cadence |
|---|---|---|---|
| **Fast Guard & Clerk** | `:4680` (`provadia-clerk-4680`) + deterministic JS/Python loop | `models/provadia-v72-nano-q4_k_m.gguf` | **`1,000 ms`** deterministic TP/SL/cooldown loop; `GET /health` liveness |
| **Arena Contender A** | `:4681` (`provadia-model1-llama`) | `provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf` | **`15 min`** cycle — **Slot 1 (Sequential)** |
| **Arena Contender B** | `:4682` (`provadia-model2-llama`) | `model2_qwen36_v72/...agentic-coder-q4_k_m.gguf` | **`15 min`** cycle — **Slot 2 (After `:4681` completes)** |

### 1.1 Mandatory Non-Interleaved CPU Execution Law (AGENTS.md §8)
On the 8-vCPU / 31 GiB RAM CPU-only host:
1. **Never interleave inference calls to `:4681` and `:4682`.** Always finish `:4681` (`stream: true`, top-level `maxTokens: 384`) completely before opening the HTTP stream to `:4682`.
2. **Health checks use `GET /health` (`timeout >= 6,000 ms`, `2` consecutive failures required before alarming)** — never use a chat completion as a health probe.
3. **Never touch GGUF weight files** and never auto-restart `:4681`/`:4682` casually.

---

## 2. AlphaArena 2.0 Four Structural Fixes (Exact Equations)

FMZ Quant's live post-mortem (`digest-topic/10795`) proved that vanilla single-loop LLM trading (AlphaArena 1.0, which retraced from `$22,000` peak back to cost basis during a sharp drawdown) suffers from four fatal flaws. Stream S4 enforces all four deterministic remedies:

### 2.1 Fix 1 — Decoupling "Thinking" (Slow Strategy) from "Reaction" (Fast Risk Control)
- **Slow Strategy Loop (`T_think = 900 s`):** Multi-timeframe (`5m`, `1h`, `1d`) perception tensor (`EMA20`, `MACD(12,26,9)`, `RSI(7,14)`, `ATR(14)`, funding rate, perp-spot basis, L2 book imbalance) fed sequentially to `:4681` then `:4682` to output regime probabilities and candidate target thresholds.
- **Fast Deterministic Risk Loop (`T_react = 1.0 s`, ZERO LLM latency):** Pure `BigInt` state machine checks every `1,000 ms`:
  $$\text{CloseLong} \iff P_{\text{bid,uUSD}} \le P_{\text{SL,uUSD}} \;\lor\; P_{\text{bid,uUSD}} \ge P_{\text{TP,uUSD}} \;\lor\; P_{\text{bid,uUSD}} \le P_{\text{peak,uUSD}} - k_{\text{trail}} \cdot \text{ATR}_{14,\text{uUSD}}$$
  choosing the **stricter** of the model-proposed stop-loss and the hard institutional volatility cap $\text{SL}_{\text{hard}} = \min(\text{SL}_{\text{AI}}, 1.5 \cdot \text{ATR}_{14}, 180\text{ bps})$.

### 2.2 Fix 2 — Paired-Order Historical Memory (`analyzePerformance`) & Fractional Kelly Sizing
Eliminates "goldfish 7-second memory" by pairing closed virtual/live entry-exit fills per asset $c$ and direction $d \in \{\text{LONG}, \text{SHORT}\}$ over rolling $N = 30$ trades:
$$w_{c,d} = \frac{N_{\text{wins},c,d}}{N_{\text{trades},c,d}}, \qquad R_{c,d} = \frac{\overline{\Pi}_{\text{win},c,d,\text{uUSD}}}{\max(1,\; \overline{L}_{\text{loss},c,d,\text{uUSD}})}$$
Quarter-Kelly capital fraction (`FMZ video_id = a2JjV3jHwNk` *Fractional Kelly x Capital Budget*):
$$f^*_{c,d} = \text{clip}\left(0.25 \cdot \left(w_{c,d} - \frac{1 - w_{c,d}}{R_{c,d}}\right),\; 0.00,\; 0.20\right)$$
$$\text{SliceNotional}_{\text{uUSD}} = \min\left(\texttt{350\_000\_000n},\; \left\lfloor C_{\text{budget,uUSD}} \cdot f^*_{c,d} \right\rfloor\right)$$
If empirical expectancy $w_{c,d} \cdot R_{c,d} - (1 - w_{c,d}) \le 0$ over $\ge 10$ closed trades, $f^*_{c,d} = 0$ (automatic direction mute until virtual arena recovery).

### 2.3 Fix 3 — Mandatory Bidirectional Long-Short Balance Gate
Models pre-trained heavily on equity bull data exhibit chronic long bias during crypto cascades. Every arena prompt and post-parser enforces:
1. Required dual JSON fields: `long_ev_bps` AND `short_ev_bps` plus explicit `bear_invalidation_price_uusd` and `bull_invalidation_price_uusd`. Any JSON missing either side fails schema validation.
2. **3-Consecutive Same-Side Bias Breaker:** Let $m_{\text{same}}$ be the count of consecutive virtual entries in the same direction on symbol $c$. When $m_{\text{same}} \ge 3$, required net EV hurdle for a 4th same-direction entry scales up by $\times 1.50$, while opposite-direction hedge/carry evaluation (`SKILL_S3`) receives priority inspection.

### 2.4 Fix 4 — 4-Hour 2-Consecutive-Loss Smart Cooldown
From `digest-topic/10795` (`calculateRecentConsecutiveLosses`), inspect closed trades within rolling window $W_{4\text{h}} = [t_{\text{now}} - 14{,}400\text{ s},\; t_{\text{now}}]$ ordered latest-first:
$$L_{\text{consec},4\text{h}}(c) = \max\left\{k \ge 0 \;\middle|\; \forall j \in \{1,\dots,k\},\; \Pi_{\text{net},n-j+1}(c) \le 0\right\}$$
$$\text{If } L_{\text{consec},4\text{h}}(c) \ge 2 \implies \text{LOCK}(c, \texttt{COOLDOWN\_UNTIL} = t_{\text{last\_loss}} + 14{,}400\text{ s})$$

---

## 3. Virtual-to-Live Champion Promotion & Sync State Machine (`strategy/516727`)

Adapting FMZ's `Best Trade` node (`strategy/516727` & `bbs-topic/10812`):
1. **Parallel Shadow Accounts:** Contender A (`Qwen3-30B-A3B`) and Contender B (`Qwen3.6-35B-A3B`) plus a Deterministic Baseline Contender C (`EMA-ATR-Carry Rule`) run simultaneous paper accounts deducted by realistic taker fees + L2 VWAP slippage.
2. **Champion Selection Gate:** A contender $m$ qualifies as `activeChampion` ONLY when all three hold:
   - `closed_virtual_trades(m) >= 20`
   - `realized_pnl_uusd(m) > max(highest_threshold_uusd, 15_000_000n)` (`> +$15.00` normalized per `$1,000` virtual equity, i.e., `> +150 bps` net post-fee profit)
   - `rolling_max_drawdown_bps(m) <= 300` (`<= 3.0%`) and `sharpe_annualized(m) >= 1.8`
3. **Two-Step Position Synchronization (`Never Flip Net Exposure in One Unverified Market Blast`):**
   When changing `activeChampion` or syncing armed regime allocation (`FVR-19` gated):
   - If real/active state holds opposite exposure to champion state, Step 1 emits **`CLOSE_OPPOSITE`** only.
   - Step 2 (`OPEN_TARGET`, G27-sliced `<= $350.00`) may execute only on the next confirmed heartbeat after flat settlement and fresh `/challenge` pre-flight pass.

*A PROVADIA Production.*
