# AUTONOMOUS PORTFOLIO SYSTEMS ENGINEERING ARCHITECTURE (v2.5.0)

> **A PROVADIA Production.**
> **Scope:** Strictly Private Invite-Key Club (`isForSale: false` | `customBridgeFrozen: true` | 14-Day Real-Chain Paper Mode Default `$0.00` Risked)
> **Sovereign Compute:** Model #1 (`:4681` `Qwen3-30B-A3B` Risk & Honeypot Auditor) + Model #2 (`:4682` `provadia-v72-qwen3.6-35b-a3b-agentic-coder` Tactician) + Private Sovereign Computer (`/computer/` `:4596` + Zero-Port PC Tunnel `homeIpExposed: false`).

---

## 1. Executive Systems-Engineering Thesis

Most retail and LLM trading bots bleed principal to four structural failure modes observed in real-money live benchmarks (including the $10,000 Hyperliquid AlphaArena Season 1 transcripts):
1. **Unhedged 5x–40x Leverage & Tail-Correlation Collapse:** Correlated crypto legs implode simultaneously during -30% 1-hour liquidation cascades.
2. **Minute-Level LLM Latency in the Execution Path:** Waiting 60–180 seconds for an LLM cycle to evaluate stop-losses or market microstructure turns small reversals into deep drawdowns.
3. **Fee-Churn & Microstructure Slippage:** Naive equal-weight or mean-variance rebalancers churn capital across venues when expected regime improvement is smaller than round-trip fees, tips, and price impact.
4. **Stateless "Memento-Man" Amnesia & Honeypot Blindness:** Agents without persistent SQLite loss cooldowns, CEX wallet-halt sentinels, and Token-2022 transfer-tax pre-flight simulation repeatedly step into frozen-withdrawal gaps and thin-pool traps.

**PROVADIA Sovereign Glass v2.5.0** eliminates all four failure modes through a **5-Layer Institutional Autonomous Portfolio Architecture** implemented in [`src/quant_v25/portfolio/five_layer_portfolio_engine.py`](file:///root/provadia-forge/src/quant_v25/portfolio/five_layer_portfolio_engine.py), keeping neural reasoning strictly **asynchronous** while every penny of execution passes through deterministic fixed-point `BigInt` guards and real on-chain pre-flight simulations (`simulateTransaction` on Solana Mainnet RPC and `eth_call` / `eth_estimateGas` across all 22 real deployed smart contracts on Chain `777111`).

---

## 2. The 5-Layer Autonomous Portfolio Architecture

### Layer 1 — Hierarchical Risk Parity (`HRP` / `HERC`), `CVaR` / `CDaR` Tail-Risk & `0.25x` Quarter-Kelly Cap
- **Clustering & Quasi-Diagonalization:** Computes Ledoit-Wolf shrunk correlation distances $d_{ij} = \sqrt{\frac{1}{2}(1 - \rho_{ij})}$ across the 5 active strategy streams (`S1..S5`), clusters via Ward linkage, and allocates recursively inversely proportional to composite cluster tail risk:
  $$\mathcal{R}_{\text{cluster}} = 0.40\,\sigma_{\text{IVP}} + 0.35\,\text{CVaR}_{95\%} + 0.25\,\text{CDaR}_{95\%}$$
- **Logarithmic `0.25x` Quarter-Kelly Ceiling:** Blends HRP/CVaR weights with $0.25\,\Sigma_{LW}^{-1}\mu_{BL}^{+}$ projected onto the box-constrained simplex:
  - Maximum single-stream weight: **`45%`** (`w_i <= 0.45`)
  - Minimum active-stream floor: **`5%`** (`w_i >= 0.05` when enabled; `0%` when paused via independent kill-switch)
  - Hard leverage ceiling: **`1.0x`** on spot/carry legs (`S1, S2, S3, S5`) and **`<= 2.0x`** hard ceiling on `S4` AlphaArena 2.0
  - Untouched gas cushion: **`>= $3.00` (`~0.05 SOL` = `3,000,000` micro-USD)** permanently excluded from swap sizing.

### Layer 2 — Bayesian Black-Litterman Regime Fusion & 60s Private `SearXNG` Sentinel
- **Shrinkage Prior:** Computes equilibrium implied returns $\Pi = \delta \Sigma_{LW} w_{\text{HRP}}$ using `sklearn.covariance.LedoitWolf`.
- **Dual-Qwen View Matrix:** Combines Model #1 (`:4681` Risk/Honeypot Auditor uncertainty $\Omega_1$) and Model #2 (`:4682` Route/BigInt Tactician regime view $Q_2$):
  $$\mu_{BL} = \left[(\tau \Sigma_{LW})^{-1} + P^T \Omega^{-1} P\right]^{-1}\left[(\tau \Sigma_{LW})^{-1}\Pi + P^T \Omega^{-1} Q\right]$$
- **4 Operational Regimes:**
  1. `BALANCED_HRP_CVAR` (default all-weather baseline: `30% / 20% / 20% / 15% / 15%`)
  2. `VOLATILITY_ARB` (tilts toward `S1` CEX-DEX & `S2` Atomic Jito multi-DEX dislocations during clean high-dispersion tape)
  3. `FUNDING_CARRY` (tilts toward `S3` Long Spot + `1x` Short Perp when 8h annualized funding sustainably clears `2x` round-trip fee hurdle)
  4. `DEFENSIVE_YIELD` (automatically engaged when the 60s Private `SearXNG` + headless `/browser` sentinel detects CEX withdrawal halts, bridge alerts, or extreme basis widening — parking capital into `S5` instant-recall `jitoSOL`/Kamino & dynamic-fee DLMM bins).

### Layer 3 — Convex Transaction-Cost Optimizer (`cvxpy`) & Gate G29 `2x` Fee-Hurdle Turnover Guard
- **Hard Gate G29 Churn Block:** Before solving for new weights, enforces:
  $$\mathbb{E}[\Delta r_{\text{regime,bps}}] \ge 2 \times \text{Cost}_{\text{round-trip,bps}}$$
  Whenever expected net improvement is below `2x` rebalance cost (and no emergency `SearXNG` CEX alert is active), the optimizer returns `HOLD_TURNOVER_GUARD_BELOW_2X_COST` with **`0.00%` turnover**.
- **Convex L1 Cost Penalty:** When the `2x` hurdle clears, `cvxpy` maximizes $\mu_{BL}^T w - \frac{\lambda}{2} w^T \Sigma_{LW} w - \eta \|w - w_{\text{QK}}\|_2^2 - c_{\text{turn}} \|w - w_{\text{prev}}\|_1$ subject to $\mathbf{1}^T w = 1$ and $0.05 \le w_i \le 0.45$.

### Layer 4 — Exact Fixed-Point `BigInt` Money Laws, Meteora DLMM Surge Math, Gates G26/G27 & 4 Hard-Locked Traps
- **Exact Integer Penny/Lamport Inequality (Zero Neural Arithmetic):**
  $$\text{EndingBalance}_{\text{int}} \ge \text{StartingBalance}_{\text{int}} + \text{DEXFees}_{\text{int}} + \text{Slippage}_{\text{int}} + \text{Token2022Tax}_{\text{int}} + \text{JitoTip}_{\text{int}} + \text{MinProfitFloor}_{\text{int}}$$
  On the verified `$29.69` (`29,690,000` micro-USD) active swap leg at `45 bps` gross spread, `14 bps` combined DEX fees, `3 bps` price impact, and `$0.003` (`3,000` micro-USD) Jito revert-protected tip, `netProfitMicro = 80,132` (`+8.0c/swap`, `PASS`). At `12 bps` gross spread, `netProfitMicro < 1,000` -> atomic revert (`$0.00` loss) -> capital remains earning `6.50%` instant-recall liquid yield.
- **Meteora DLMM Constant-Sum & Surge Fee Invariant (`S5`):**
  - Bin price: $P_i = (1 + s / 10{,}000)^i$, intra-bin constant-sum invariant $P_i X + Y = L$ (zero intra-bin slippage).
  - Volatility-accumulator surge fee: $f_v = \lceil c \cdot (v_a \cdot s)^2 / 10^{11} \rceil$, compensating LPs during turbulent bin crossings.
- **Gate G26 (Zero-Skim Deposit High-Water Mark):** External Phantom deposits (`+$40`, `+$100`, `+$1,000`, custom up to `$25,000`) increment `protectedPrincipalHighWaterMark` `1:1` with **`0%` waterfall deduction**. The `75% / 20% / 5%` waterfall applies exclusively to positive realized net profit above principal HWM.
- **Gate G27 (Pool-Depth Order Slicer):** Active swap capital $> \$350$ (e.g. `$1,029.69` after a `+$1,000` top-up) automatically slices into $\lceil C / 350 \rceil$ parallel `<= $350` Metis/Jupiter V6 + Jito sub-tickets, keeping per-ticket pool impact `< 0.12%` (`< 12 bps`).
- **4 Negative-EV / Predatory Traps Hard-Locked `OFF`:**
  1. `TRAP_1_OFF`: Public-RPC Kamino/MarginFi liquidation racing (`<65 ms` validator Geyser co-location required; ~55% public-RPC revert burn).
  2. `TRAP_2_OFF`: Predatory retail sandwiching (ESMA market-abuse classification + validator blacklists).
  3. `TRAP_3_OFF`: Polymarket/Kalshi mid-price `YES + NO < $1` taker chasing (parabolic taker fee dome $\lceil 0.07 p(1-p) \cdot 100 \rceil = 2\text{c/leg}$ at $p=0.50$, turning 4c visual gaps net-negative after 2-leg fees + non-atomic legging).
  4. `TRAP_4_OFF`: `10x–40x` unhedged perp leverage & multi-day locked `1,000% APY` farm tokens.

### Layer 5 — Decoupled Sub-ms Execution, `250 ms` Stop-Loss Daemon, 9 Sovereign Engines & 6 Security Shields
- **Asynchronous LLM Boundary:** Model #1 (`:4681`) and Model #2 (`:4682`) run regime classification, honeypot auditing, and Bradley-Terry Virtual-to-Live Champion competition (`File 318` + `llama.cpp` GBNF JSON schema lock at `temperature: 0.05`) asynchronously without ever sitting in the `250 ms` stop-loss / WebSocket circuit-breaker path.
- **Dual-Mode Real-Chain Identity (`PAPER_REAL_CHAIN` vs `LIVE_REAL_BROADCAST`):**
  - Both modes connect to the **identical** real Phantom wallet (`window.solana`), real Solana Mainnet RPC, real File 195 `PROVADIA` Token-2022 Mint (`9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump`, `6` decimals), real Pool (`2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY`), real 1/1 Living Coin NFT (`7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV`), real MetaMask (`window.ethereum`), and all **22 real deployed smart contracts** on Sovereign EVM Chain `777111` (`0xbdb97`, `https://rpc.provadiacoin.com`).
  - `PAPER MODE` (14-day default) executes real `simulateTransaction` and real `eth_call` / `eth_estimateGas` pre-flight simulations halting before broadcast (`$0.00` spent); `LIVE MODE` (gated strictly by salted `PBKDF2-SHA256` `210,000`-iteration Boss Override) flips only the final signed broadcast gate.
