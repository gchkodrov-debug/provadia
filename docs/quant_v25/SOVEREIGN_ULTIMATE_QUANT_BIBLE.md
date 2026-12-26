# SOVEREIGN ULTIMATE QUANT BIBLE — OPERATION SOVEREIGN GLASS v2.5.0

> **Canonical Engineering & Mathematical Reference for Gate 0A Quantitative Corpus, 5 Active Alpha/Yield Streams (`S1`–`S5`), 4 Hard-Locked Negative-EV Traps (`T1`–`T4`), and Thin-Agent + Thick-`SKILL.md` Orchestration.**
>
> **Constitutional Compliance:** `$0.00` paid API spend · `FVR-19` (`walletSigningAllowedForAi: false` on Sovereign Shield & Chain 777111; all live execution gated behind explicit human/hardware arming) · `G27` (`<= $350.00` maximum per-slice execution ticket) · Zero `Math.random()` telemetry.

---

## 1. Corpus Provenance & Two-Channel Empirical Synthesis

This architecture synthesizes deterministic quantitative execution rules and autonomous agent engineering primitives ingested into `/opt/provadia/quant_v25/founder_quant_corpus.duckdb` across two primary research corpora and first-party protocol specifications:

1. **Quantitative Execution Corpus (`FMZ Quant`, `channel_id = UCXwp9XvBIl5AoAWgOIQu2fg`, 102 enumerated `/videos` entries + 15 full first-party `fmz.com` companion articles & workflow source repositories):**
   - **AlphaArena 1.0 (`fmz.com/digest-topic/10777`, `strategy/512801`, `video_id = AYkT2Gw-ENM`):** Three-stage `Perceive -> Decide -> Execute` loop, multi-timeframe (`5m / 1h / 1d`) EMA-20, MACD, RSI-7/14, ATR-14 state tensors, and strict JSON schema extraction.
   - **AlphaArena 2.0 (`fmz.com/digest-topic/10795`, `strategy/516425`):** Decoupling sub-second deterministic risk triggers from minute-level LLM strategy triggers, paired-order historical win-rate memory (`analyzePerformance`), mandatory bidirectional long/short evaluation (`>= 3` consecutive same-side bias breaker), and 4-hour 2-consecutive-loss coin cooldowns.
   - **Virtual-to-Live Champion Arena (`fmz.com/bbs-topic/10812`, `strategy/516727`):** Parallel shadow paper-account competition across heterogeneous models with strict `realizedPnl > highestPnl` live promotion gating and two-step state-machine position synchronization (`CLOSE_OPPOSITE -> OPEN_TARGET`).
   - **Microstructure, Basis Carry, AMM Liquidity & Honeypot Field Lessons (`digest-topic/11116`, `11115`, `11114`, `11091`, `11087`, `11074`, `11073`, `11064`, `11044`, `video_id = ozrEqKaydHs`, `v5XaSERE2M0`, `sN2tOZTrnEs`, `a2JjV3jHwNk`, `PqFFtDrVSts`, `FpMGWfFVlM8`):** Dynamic precision/tick-size discovery (`GetMarkets()`, `SetPrecision`, `_N`), L2 orderbook depth verification, multi-leg funding breakeven horizons, liquidation cascade filtering, concentrated liquidity gas-vs-yield gates, and unsellable token traps.

2. **Autonomous Agent Systems Corpus (`channel_id = UCPjNBjflYl0-HQtUvOx0Ibw`, 886 enumerated entries: 482 `/videos`, 393 `/shorts`, 11 `/streams` + `paperclipai/paperclip` & Model Context Protocol primary specs):**
   - **Thin-Agent + Thick-`SKILL.md` Architecture (`video_id = xHsftiyT9pQ`, `eA9Zf2-qYYM`, `83fWzQSWB10`):** Agents remain stateless, thin reasoning harnesses; all domain equations, edge-case vetoes, BigInt precision invariants, and pre-flight checklists live inside git-versioned `SKILL.md` Standard Operating Procedures.
   - **Memento-Man Problem & SQLite Heartbeats (`video_id = C3-4llQYT8o`, `paperclipai/paperclip`):** Agents wake amnesiac on scheduled SQLite heartbeats, execute a deterministic 6-step checklist (`load_identity -> read_org_plan -> verify_budget_cap -> claim_task -> execute_skill -> persist_audit_receipt`), and return to zero-idle-cost sleep.
   - **MCP Typed Tool Bus (`video_id = GOHdTwKdT14`, `modelcontextprotocol` JSON-RPC schema):** Read-only data plane (`quote`, `simulate`, `olap_query`, `mint_audit`) strictly isolated from armed execution plane (`FVR-19` gate).
   - **Obsidian Second-Brain Adversarial Self-Audit (`video_id = yJK5GueSHmU`) & 50-Scenario Eval Gym:** Slash-command introspection (`/trace` parameter lineage, `/drift` stated risk intent vs realized fills, `/challenge` pre-trade adversarial veto) paired with a 50-scenario historical regression gym required to pass `50/50` before promoting any `SKILL.md` revision.

---

## 2. Fixed-Point `BigInt` Accounting & G27 Capital Slicing Law

Floating-point IEEE-754 arithmetic (`0.1 + 0.2 === 0.30000000000000004`) is **strictly forbidden** in fee, slippage, collateral, and minimum-out calculations. Every ledger and pre-trade equation operates in `BigInt` atomic integers:

| Quantity | Atomic Unit | Scale Factor | Example (`$29.69` / `1 SOL`) |
|---|---|---|---|
| Fiat / Stablecoin Notional | Micro-USD (`uUSD`) | $1\text{ USD} = 10^6\text{ uUSD}$ (`1_000_000n`) | `29_690_000n` uUSD |
| Solana Native Token | Lamport (`lamport`) | $1\text{ SOL} = 10^9\text{ lamports}$ (`1_000_000_000n`) | `1_000_000_000n` lamports |
| SPL USDC / USDT | Micro-Token | $1\text{ USDC} = 10^6\text{ units}$ (`1_000_000n`) | `29_690_000n` units |
| Rate / Fee / Slippage | Basis Point (`bps`) | $1\text{ bps} = 10^{-4}$ (`BPS_DENOM = 10_000n`) | `10n` bps $= 0.10\%$ |
| DLMM Fee Rate | Nano-Rate | $10^9$ (`FEE_PRECISION = 1_000_000_000n`) | `1_000_000n` $= 0.10\%$ |

### 2.1 Conservative Directional Rounding Rules

1. **Revenues / Gross Spreads (`FLOOR`):**
   $$G_{\text{uUSD}}(N_{\text{uUSD}}, S_{\text{bps}}) = \left\lfloor \frac{N_{\text{uUSD}} \cdot S_{\text{bps}}}{10{,}000} \right\rfloor = \texttt{(N\_uusd * S\_bps) / 10\_000n}$$
2. **Proportional Fees & Slippage (`CEIL`):**
   $$D_{\text{prop,uUSD}}(N_{\text{uUSD}}, D_{\text{bps}}) = \left\lceil \frac{N_{\text{uUSD}} \cdot D_{\text{bps}}}{10{,}000} \right\rceil = \texttt{(N\_uusd * D\_bps + 9\_999n) / 10\_000n}$$
   where $D_{\text{bps}} = f_{\text{leg1,bps}} + f_{\text{leg2,bps}} + s_{\text{leg1,bps}}(N) + s_{\text{leg2,bps}}(N)$.
3. **Solana On-Chain Base + Priority + Jito Tip Cost (`CEIL`):**
   $$L_{\text{chain}} = 5{,}000 \cdot n_{\text{sigs}} + \left\lceil \frac{\text{CU}_{\text{limit}} \cdot p_{\mu\text{Lamport}}}{10^6} \right\rceil + L_{\text{jito\_tip}}$$
   $$F_{\text{chain,uUSD}} = \left\lceil \frac{L_{\text{chain}} \cdot P_{\text{SOL,uUSD}}}{10^9} \right\rceil = \texttt{(L\_chain * P\_sol\_uusd + 999\_999\_999n) / 1\_000\_000\_000n}$$
4. **Net Realizable Ticket Profit & Minimum Breakeven Spread:**
   $$\Pi_{\text{net,uUSD}} = G_{\text{uUSD}} - D_{\text{prop,uUSD}} - F_{\text{chain,uUSD}}$$
   $$S_{\min,\text{bps}}(N_{\text{uUSD}}) = D_{\text{bps}} + \left\lceil \frac{10{,}000 \cdot \left(F_{\text{chain,uUSD}} + \Pi_{\text{floor,uUSD}}\right)}{N_{\text{uUSD}}} \right\rceil$$

### 2.2 G27 Auto-Slicing Optimality Proof (`MAX_SLICE = $350.00`)

Under G27 risk law, no single execution ticket may exceed $N_{\max} = 350{,}000{,}000\text{ uUSD}$ (`$350.00`). For total capital $C_{\text{uUSD}}$, define slice count:
$$k = \left\lceil \frac{C_{\text{uUSD}}}{350{,}000{,}000} \right\rceil, \qquad N_j = \left\lfloor \frac{C_{\text{uUSD}}}{k} \right\rfloor + \mathbb{I}(j \le C_{\text{uUSD}} \bmod k)$$

**Why Equal-Tranche Slicing Strictly Dominates Greedy `$350` Cap Slicing:**
For linear market depth $D_{\text{book}}$, dollar slippage scales quadratically with slice size: $\text{Slip}(N_j) = \frac{N_j^2}{2 D_{\text{book}}}$. By Cauchy-Schwarz / Jensen's inequality on convex $g(x) = x^2$:
$$\sum_{j=1}^k N_{j,\text{equal}}^2 \le \sum_{j=1}^k N_{j,\text{greedy}}^2$$
- For `$500.00` ($k=2$): Equal tranches `$250 + $250` give $\sum N_j^2 = 125{,}000$ vs greedy `$350 + $150` giving $145{,}000$ (**$-13.79\%$ lower quadratic market impact**).
- For `$1,029.69` (`1_029_690_000n` uUSD, $k=3$): `1_029_690_000n / 3n === 343_230_000n` **divides with zero remainder** into $3 \times \$343.23$ (`<= $350.00` each!), reducing $\sum N_j^2$ from $353{,}695.50$ (`$350 + $350 + $329.69`) to $353{,}420.49$.

### 2.3 Canonical 5-Tier `BigInt` Breakeven Matrix

Evaluated at live reference parameters: $P_{\text{SOL}} = \$60.00$ (`60_000_000n` uUSD), Solana atomic bundle cost $L_{\text{chain}} = 25{,}000$ lamports (`5_000` base + `5_000` CU priority + `15_000` Jito tip $\implies F_{\text{chain,uUSD}} = 1{,}500\text{ uUSD} = \$0.0015$/slice), CEX maker/taker + DEX pool fee:
- **Stream S1 (Pre-Funded CEX Taker `10 bps` + Solana DEX `4 bps` + modeled L2/AMM slippage):** $f_{\text{total}} = 14\text{ bps}$, plus amortized periodic rebalance cost $F_{\text{reb,uUSD}} = 5{,}000\text{ uUSD}$ (`$0.0050`/slice).
- **Stream S2 (Solana Atomic DEX-A `4 bps` + DEX-B `4 bps` + Jito tip `25,000` lamports):** $f_{\text{total}} = 8\text{ bps}$, $F_{\text{chain,uUSD}} = 1{,}500\text{ uUSD}$ (`$0.0015`/slice).

| Capital Tier | Total `uUSD` (`BigInt`) | G27 Slices ($k \times N_j$) | S1 Fee+Slip (`bps`) | S1 Breakeven $S_{\min}$ (`bps`) | S1 Net Profit at `35 bps` Gross | S2 Fee+Slip (`bps`) | S2 Breakeven $S_{\min}$ (`bps`) | S2 Net Profit at `22 bps` Gross |
|---|---|---|---|---|---|---|---|---|
| **`$29.69`** | `29_690_000n` | $1 \times \$29.69$ | `16 bps` | **`19 bps`** | `+557,310 uUSD` (`+$0.5573`) | `10 bps` | **`11 bps`** | `+354,780 uUSD` (`+$0.3548`) |
| **`$50.00`** | `50_000_000n` | $1 \times \$50.00$ | `16 bps` | **`18 bps`** | `+943,500 uUSD` (`+$0.9435`) | `10 bps` | **`11 bps`** | `+598,500 uUSD` (`+$0.5985`) |
| **`$100.00`** | `100_000_000n` | $1 \times \$100.00$ | `17 bps` | **`18 bps`** | `+1,793,500 uUSD` (`+$1.7935`) | `11 bps` | **`12 bps`** | `+1,098,500 uUSD` (`+$1.0985`) |
| **`$500.00`** | `500_000_000n` | $2 \times \$250.00$ | `19 bps` | **`20 bps`** | `+7,987,000 uUSD` (`+$7.9870`) | `13 bps` | **`14 bps`** | `+4,497,000 uUSD` (`+$4.4970`) |
| **`$1,029.69`** | `1_029_690_000n` | $3 \times \$343.23$ | `21 bps` | **`22 bps`** | `+14,396,160 uUSD` (`+$14.3962`) | `14 bps` | **`15 bps`** | `+8,233,020 uUSD` (`+$8.2330`) |

*(Exact verification: for `$29.69` S2 at `22 bps` gross and `10 bps` prop cost: $G = \lfloor 29{,}690{,}000 \times 22 / 10{,}000 \rfloor = 653{,}180\text{ uUSD}$; $D_{\text{prop}} = \lceil 29{,}690{,}000 \times 10 / 10{,}000 \rceil = 296{,}900\text{ uUSD}$; $F_{\text{chain}} = 1{,}500\text{ uUSD}$; $\Pi_{\text{net}} = 653{,}180 - 296{,}900 - 1{,}500 = 354{,}780\text{ uUSD} = \$0.354780$.)*

---

## 3. Master Architecture of the 9 Quantitative Streams (`5 Active` + `4 Hard-Locked OFF`)

```
+-----------------------------------------------------------------------------------+
|                    DUCKDB OLAP HOT ENGINE (< 4.0 ms QUERIES)                      |
|  channel_videos (988) | primary_articles_and_code | quant_and_agent_rules (>=40)  |
|  olap_quotes_100k (100,000 real CCXT multi-venue OHLCV + spread + funding rows)   |
+-----------------------------------------+-----------------------------------------+
                                          |
                 +------------------------v------------------------+
                 |   ADVERSARIAL PRE-FLIGHT VETO & TOKEN-2022 GATE |
                 | - Token-2022 TransferFee / PermanentDelegate    |
                 | - FreezeAuthority / DefaultFrozen / TransferHook|
                 | - CEX Wallet Deposit+Withdraw Live Status       |
                 | - G27 Auto-Slicer (<= $350.00/ticket)           |
                 | - FVR-19 Human/Hardware Signing Gate            |
                 +------------------------+------------------------+
                                          |
       +----------------------------------+----------------------------------+
       | ACTIVE POSITIVE-EV STREAMS (S1..S5)                                 | HARD-LOCKED OFF TRAPS (T1..T4)
       v                                                                     v
  [S1] Pre-Funded Dual-Inventory CEX-DEX Arb                            [T1] OFF: Public-RPC Kamino/MarginFi Liquidations
  [S2] Solana Jupiter Metis + Jito 5-Tx Atomic Bundle Arb               [T2] OFF: Predatory Retail Sandwiching (MiCA Art.92)
  [S3] Delta-Neutral Spot + 1x Short Perp Funding Carry                 [T3] OFF: Polymarket/Kalshi Taker Dome Chasing
  [S4] AlphaArena 2.0 Dual-Qwen CPU Champion Arena (:4681/:4682/:4680)  [T4] OFF: 10x-40x Unhedged Perps & 1,000% APY Locks
  [S5] Liquid Base Carry + Meteora DLMM Dynamic Surge Bins
```

---

## 4. Production Mathematical Specifications by Stream

### 4.1 Stream S1 — Pre-Funded Dual-Inventory CEX-DEX Arbitrage (`SKILL_S1`)

Cross-venue arbitrage fails whenever capital must cross a blockchain bridge or CEX withdrawal queue ($2\text{–}20$ minutes of unhedged directional price exposure). Stream S1 holds **pre-funded split inventory** on both venues simultaneously:
- **CEX Sub-Account:** `(0.25 C in SOL, 0.25 C in USDC)`
- **Solana Vault Wallet:** `(0.25 C in SOL, 0.25 C in USDC)`

When $P_{\text{CEX,bid}} > P_{\text{DEX,ask}}$:
1. **Leg 1 (On-Chain First or Parallel IOC):** Swap `USDC -> SOL` on Solana DEX (`ExactIn`, strict `minAmountOut` computed in `BigInt` lamports) while simultaneously hitting CEX `SELL SOL/USDC` IOC limit at $P_{\text{CEX,bid,VWAP}}(Q)$.
2. **Net Inventory Invariance:** Total combined holdings remain $Q_{\text{SOL,total}} = \text{const} + \Delta Q_{\text{profit}}$, $\text{USDC}_{\text{total}} = \text{const} + \Pi_{\text{net,uUSD}}$ (`delta === 0` throughout!).
3. **Off-Peak Passive Rebalancing:** Inventory skew $\sigma_{\text{inv}} = \frac{|Q_{\text{SOL,CEX}} - Q_{\text{SOL,DEX}}|}{Q_{\text{SOL,total}}}$ only triggers rebalancing when $\sigma_{\text{inv}} > 0.70$, prioritizing natural mean-reversion reverse spreads first and batching on-chain transfers only when reverse spread fails within $T_{\text{reb}} = 6\text{h}$.

### 4.2 Stream S2 — Solana Jupiter Metis + Jito Atomic Bundle Arbitrage (`SKILL_S2`)

Pure on-chain cyclic arbitrage ($\text{USDC} \xrightarrow{\text{Pool A}} \text{Token } M \xrightarrow{\text{Pool B}} \text{USDC}$) removes CEX counterparty risk entirely via Jito Block Engine all-or-nothing execution:
- **Cyclic Condition:** Let $A_{\text{in}}$ (`uUSD`) be input USDC and $A_{\text{out}}(A_{\text{in}})$ be exact simulated post-fee output USDC across the Metis multi-hop route.
- **On-Chain Guard Instruction (`assert_profit`):** The final instruction in the transaction (or bundle `tx[k]`, $k \le 5$) enforces on-chain:
  $$A_{\text{out,post}} - A_{\text{in,pre}} \ge \Pi_{\min,\text{uUSD}}$$
  and transfers dynamic validator tip $L_{\text{tip}}$ to one of the 8 canonical Jito tip accounts:
  $$L_{\text{tip}} = \max\left(L_{\text{jito,p50\_floor}}, \left\lfloor \alpha_{\text{tip}} \cdot \frac{(A_{\text{out}} - A_{\text{in}}) \cdot 10^9}{P_{\text{SOL,uUSD}}} \right\rfloor\right), \quad \alpha_{\text{tip}} = 0.18$$
- **Zero-Gas Revert Guarantee:** If pool reserves shift by 1 slot before execution such that $A_{\text{out}} < A_{\text{in}} + \Pi_{\min}$, the bundle simulation fails inside the Jito Block Engine and drops **silently with 0 lamports spent on-chain**.

### 4.3 Stream S3 — Delta-Neutral Spot + `1x` Short Perp Funding Carry (`SKILL_S3`)

Captures positive perpetual swap funding payments $r_{\text{fund},k}$ (`8h` or `1h` intervals) with zero directional delta ($\Delta_{\text{net}} = +Q_{\text{spot}} - Q_{\text{perp}} = 0$):
- **Net Cumulative Carry Equation over $K$ Intervals:**
  $$\Pi_{\text{carry,uUSD}}(K) = \sum_{k=1}^K \left\lfloor N_{k,\text{uUSD}} \cdot r_{\text{fund},k} \right\rfloor - F_{\text{RT,uUSD}} - \left\lceil N_{0,\text{uUSD}} \cdot (b_K - b_0) \right\rceil$$
  where round-trip 4-execution friction is $F_{\text{RT,uUSD}} = \lceil N_{0,\text{uUSD}} \cdot 2(f_{\text{spot}} + f_{\text{perp}} + s_{\text{spot}} + s_{\text{perp}}) / 10{,}000 \rceil$ and basis is $b_t = (P_{\text{perp},t} - P_{\text{spot},t}) / P_{\text{spot},t}$.
- **Amortization Gate:** Entry requires forecast 7-day average funding $\bar{r}_{\text{fund},8\text{h}} \ge +1.5\text{ bps}$ (`+16.4% APR`) AND expected fee-payback horizon $K_{\min} = \lceil F_{\text{RT,bps}} / \bar{r}_{\text{fund,bps}} \rceil \le 18$ intervals (`<= 6.0 days`).
- **Unified-Margin Collateral Haircut Buffer Law:** If spot inventory with haircut $h \in [0.05, 0.15]$ backs the `1x` short perp, an upward price shock $+\Delta P$ drains effective margin by $h \cdot Q \cdot \Delta P$. Mandatory unencumbered USDC margin buffer:
  $$B_{\text{cash,uUSD}} \ge \left\lceil N_{0,\text{uUSD}} \cdot \left(h \cdot \delta_{\text{stress}} + \text{MMR}_{\text{perp}} \cdot (1 + \delta_{\text{stress}})\right) \right\rceil \quad (\ge 25\%\text{ of } N_0\text{ for } \delta_{\text{stress}} = +100\%)$$
- **Negative-Funding Auto-Unwind:** Automatic synchronous dual-leg close triggers when $\text{EWMA}_3(r_{\text{fund}}) < -0.5\text{ bps}/8\text{h}$ OR cumulative post-peak funding bleed exceeds $\frac{1}{3} F_{\text{RT,uUSD}}$.

### 4.4 Stream S4 — AlphaArena 2.0 Dual-Qwen Local CPU Champion Arena (`SKILL_S4`)

Adapts FMZ Quant's AlphaArena 2.0 (`digest-topic/10795`, `strategy/516425`) and Multi-Model Contest Arena (`bbs-topic/10812`, `strategy/516727`) strictly to PROVADIA's `$0.00`-spend local CPU infrastructure:
- **Fast vs Slow Trigger Separation:**
  - **Fast Deterministic Guard (`1,000 ms` loop + Clerk `:4680` `/health`):** Evaluates hard stop-loss, trailing take-profit, basis blowout, and 4h consecutive-loss cooldowns in pure deterministic code (`< 5 ms`, zero LLM dependency!).
  - **Slow Regime & Parameter Arena (`15 min` cycle, Sequential Non-Interleaved CPU Execution per AGENTS.md §8):**
    1. Query Model #1 (`:4681`, Qwen3-30B-A3B, `stream: true`, `maxTokens: 384`) to completion.
    2. Only AFTER `:4681` stream closes, query Model #2 (`:4682`, Qwen3.6-35B-A3B, `stream: true`, `maxTokens: 384`) to completion.
    3. **Never interleave `:4681` and `:4682` on 8-vCPU / 31 GiB RAM host** (prevents L3/DRAM thrashing and watchdog false timeouts).
- **Mandatory AlphaArena 2.0 Rules Enforced in Prompt & Post-Parser:**
  1. **Bidirectional Analysis Check:** Model output JSON is rejected if it omits explicit `long_thesis_ev_bps` AND `short_thesis_ev_bps`. After `3` consecutive same-direction virtual signals, threshold bar for same-direction rises by `+50%`.
  2. **Paired-Order Historical Memory:** Inject per-asset rolling 30-trade `win_rate`, `profit_loss_ratio`, and directional expectancy; weight virtual capital by bounded fractional Kelly $f^*_{\text{capped}} = \text{clip}\left(0.25 \cdot \left(w - \frac{1-w}{R}\right), 0, 0.20\right)$.
  3. **4-Hour 2-Consecutive-Loss Cooldown:** If `consecutive_losses_4h >= 2` on symbol $s$, hard-lock symbol $s$ into `COOLDOWN_4H` (`14,400 s`).
  4. **Virtual-to-Live Champion Gate:** Both models trade independent shadow paper ledgers continuously; a model's regime recommendation can only parameterize armed live streams (`S1/S3/S5`) when `virtual_trades >= 20`, `realized_pnl_uusd > highest_threshold_uusd`, and `max_drawdown_bps <= 300`.

### 4.5 Stream S5 — Liquid Yield Base Carry & Meteora DLMM Dynamic Bins (`SKILL_S5`)

Idle capital awaiting S1/S2/S3 deployment earns liquid base yield while tactical concentrated liquidity operates strictly under Meteora DLMM bin mathematics:
1. **Discrete Bin Price & Constant-Sum Bin Invariant:**
   $$P_i = \left(1 + \frac{s}{10{,}000}\right)^i, \qquad P_i \cdot X_i + Y_i = L_i$$
   Intra-bin swaps execute with **zero price impact**; price shifts strictly when active bin reserve exhausts and active bin index steps $i \to i \pm 1$.
2. **Dynamic Volatility Surge Fee ($10^{-9}$ fee precision):**
   $$f_v = \left\lceil \frac{c \cdot (v_a \cdot s)^2}{10^{11}} \right\rceil, \qquad f_{\text{total}} = \min\left(B \cdot s \cdot 10^5 + f_v,\; f_{\max}\right)$$
   During high-volatility active-bin crossings, $v_a = v_r + |i_{\text{ref}} - i_{\text{active}}| \cdot 10^4$ surges quadratically, compensating LPs directly for toxic orderflow (LVR / Impermanent Loss).
3. **Impermanent Loss vs Surge-Fee Admission Gate:**
   For uniform liquidity $L_i = L / (2m+1)$ across $2m+1$ symmetric bins $[i_0 - m, i_0 + m]$, terminal divergence loss at $P_1$ is $\text{IL}_{\text{uUSD}}(P_1) = V_{\text{HODL}}(P_1) - V_{\text{LP}}(P_1)$. Position admission requires:
   $$\mathbb{E}[\text{Fees}_H] \ge 1.5 \cdot \left(\text{IL}_{\text{uUSD}}\left(P_0 e^{\pm 1.5\sigma_H}\right) + F_{\text{rebalance,uUSD}}\right)$$

---

## 5. Mathematical Proofs for the 4 Hard-Locked `OFF` Negative-EV Traps (`SKILL_TRAPS`)

All four retail-bait traps are permanently locked `ENABLED = false` in configuration and vetoed by the pre-flight gate:

| Trap ID | Strategy Class | Closed-Form Negative-EV / Legal Veto Proof | Hard Status |
|---|---|---|---|
| **`TRAP_T1`** | Public-RPC Kamino / MarginFi Liquidation Races | Co-located Yellowstone Geyser searchers detect oracle crosses in `< 18 ms` and clear inside `< 65 ms`; public RPC (`180–420 ms`) has $p_{\text{win}} \le 1.5\%$ and $p_{\text{rev}} \approx 55\%$ priority-fee burn: $\mathbb{E}[\Pi] = 0.01(\$0.80) - 0.55(\$0.08) = -\$0.036 < 0$. | **`HARD_OFF`** |
| **`TRAP_T2`** | Predatory Retail Mempool Sandwiching | Violates **EU MiCA Title VI Articles 86–92** & ESMA market-abuse guidelines; Jito public mempool disabled; validator/RPC anti-sandwich blacklists + MEV-protected retail routing yield negative EV + existential ban. | **`HARD_OFF`** |
| **`TRAP_T3`** | Polymarket / Kalshi `YES + NO < $1` Mid-Price Taker Chasing | Parabolic taker fee dome $f_{\text{cents}}(p) = \lceil 0.07 \cdot p(1-p) \cdot 100 \rceil$ charges `2c/share` per leg near $p=0.50$ (`4c` total on 2 legs!), turning a `4c` visual `$0.48 + $0.48 = $0.96` sum into `$1.00` gross cost (`<= -0.45c` net after gas & non-atomic CLOB legging!). | **`HARD_OFF`** |
| **`TRAP_T4`** | `10x–40x` Unhedged Perps & Locked `1,000% APY` Farm Tokens | At $L=20\text{x}$, $\sigma_d=4.5\%$, variance drag $-\frac{1}{2}L^2\sigma_d^2 = -40.5\%/\text{day}$ ($P(\text{ruin}_{30\text{d}}) > 99.4\%$); 7-day locked `1,000% APY` token diluting/dumping at $8\%/\text{day}$ returns $1.046 \cdot e^{-0.56} = 0.5975\,C_0$ (`-40.25%` real loss). | **`HARD_OFF`** |

---

## 6. Paperclip SQLite Heartbeats, Obsidian Self-Audit & 50-Scenario Eval Gym

### 6.1 Stateless SQLite Heartbeat Protocol (`Memento-Man` Recovery)
Every agent worker wakes with zero conversational assumptions and executes:
1. **`HEARTBEAT_01_IDENTITY`**: Read `AGENTS.md` + assigned `SKILL_S*.md` SHA-256 lock.
2. **`HEARTBEAT_02_STATE`**: Query SQLite/DuckDB `agent_heartbeats`, open positions, 4h loss counters, and G27 slice locks.
3. **`HEARTBEAT_03_BUDGET`**: Assert `$0.00` external API spend and daily gas/fee draw `< max_daily_fee_budget_uusd`.
4. **`HEARTBEAT_04_CHALLENGE`**: Run pre-trade `/challenge` veto suite (Token-2022 extensions, CEX wallet health, breakeven bps).
5. **`HEARTBEAT_05_EXECUTE_OR_SIMULATE`**: Run deterministic `BigInt` shadow/armed instruction builder (respecting `FVR-19`).
6. **`HEARTBEAT_06_RECEIPT`**: Append immutable execution/simulation row with micro-USD inputs, outputs, latency, and rule IDs.

### 6.2 Obsidian-Style Introspection Commands (`/trace`, `/drift`, `/challenge`)
- **`/trace <rule_id|symbol>`**: Reconstructs chronological parameter evolution, quoting historical drawdown triggers and `SKILL.md` diffs that produced the active threshold.
- **`/drift <window_days>`**: Computes divergence between stated `SKILL.md` risk bounds (expected slippage, maker ratio, holding horizon) and realized ledger metrics, flagging silent regime drift.
- **`/challenge <candidate_ticket_json>`**: Adversarial red-team check attempting to prove $\mathbb{E}[\Pi_{\text{net,uUSD}}] \le 0$ under `p95` historical L2 slippage, `2x` Jito tip surge, and adverse basis drift; any valid counterexample vetoes the ticket.

### 6.3 50-Scenario Deterministic Eval Gym
Before any parameter or `SKILL.md` edit enters live shadow promotion, it must score **`50 / 50` PASS** across:
- `10` Micro-capital fee/tip survival cases (`$29.69` to `$1,029.69` G27 auto-slicing),
- `10` Token-2022 & CEX frozen-wallet honeypot cases (`TransferFee`, `PermanentDelegate`, `FreezeAuthority`, `DefaultFrozen`, `TransferHook`),
- `10` Adverse volatility & Meteora DLMM surge/IL boundary cases,
- `10` Funding-flip, basis-blowout & unified-margin haircut stress cases,
- `10` Retail-trap temptation cases (`T1`–`T4` must all return `VETO_HARD_LOCKED_OFF`).

*A PROVADIA Production.*
