# SKILL TRAPS & ADVERSARIAL VETO — Token-2022 Honeypot Shield & 4 Hard-Locked `OFF` Traps SOP

> **Skill ID:** `SKILL_TRAPS_AND_ADVERSARIAL_VETO`
> **Enforcement Authority:** **MANDATORY PRE-FLIGHT VETO OVER ALL STREAMS (`S1`–`S5`)**
> **Corpus Lineage:** `FMZ Quant` (`UCXwp9XvBIl5AoAWgOIQu2fg`: `digest-topic/11044` *Three Tokens, Two Could Not Be Sold*, `digest-topic/11074` *50 Competitors Sharing On-Chain Spread*, `digest-topic/11115`, `video_id = sN2tOZTrnEs` *Does a 58% Quote Really Mean a 58% Edge?*, `a2JjV3jHwNk`) + Obsidian `/trace` `/drift` `/challenge` & 50-Scenario Eval Gym (`UCPjNBjflYl0-HQtUvOx0Ibw`: `video_id = yJK5GueSHmU`, `83fWzQSWB10`) + Solana Token-2022, Polymarket CLOB Fee Schedule & EU MiCA Title VI Primary Specifications.

---

## 1. Constitutional Role of the Adversarial Veto Layer

No candidate order, quote route, LP deposit, or Arena recommendation from `S1`–`S5` may reach simulation or `FVR-19` execution signing without passing this veto gate with **`0` flags**. Every rule below is deterministic, closed-form, and non-overridable by any LLM prompt.

---

## 2. Solana Token-2022 & CEX Frozen-Wallet Honeypot Detection Gate

FMZ Quant's empirical field test (`digest-topic/11044`, *"1. Three Tokens, Two Could Not Be Sold"*) demonstrated that naive spread and APR scanners repeatedly buy malicious or fee-skimming tokens whose apparent `5%–30%` spread is an extraction trap.

On Solana, standard SPL Token (`TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA`) and **Token-2022** (`TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb`) accounts MUST pass all **6 binary hygiene checks**:

| Check ID | Account / Extension Field | Malicious Honeypot Mechanism | Hard Veto Predicate (`REJECT` if True) |
|---|---|---|---|
| **`HYG_01`** | Token-2022 `TransferFeeConfig` (`ExtensionType = 1`) | Skims `transfer_fee_basis_points` in flight, breaking CEX deposit credits & arb output math; active `transfer_fee_config_authority` can hike fee to **`10,000 bps` (`100%`)** after you buy! | `older_fee_bps > 0 \|\| newer_fee_bps > 0 \|\| transfer_fee_config_authority !== null` |
| **`HYG_02`** | Token-2022 `PermanentDelegate` (`ExtensionType = 12`) | Grants `delegate` pubkey unilateral authority to **transfer or burn tokens from ANY holder's wallet** without owner signature. | `permanent_delegate !== null` |
| **`HYG_03`** | Base Mint `freeze_authority` (bytes `46..82`) | Issuer freezes trader ATA or DEX vault mid-inventory so sells revert permanently. | `freeze_authority !== null && !TIER1_FIAT_STABLE_ALLOWLIST.has(mint)` *(only native Circle USDC / Tether USDT exempt)* |
| **`HYG_04`** | Token-2022 `DefaultAccountState` (`ExtensionType = 6`) | Initializes every newly created token account in `AccountState::Frozen` (`state === 2`) requiring issuer ACL thaw. | `default_account_state === 'frozen'` |
| **`HYG_05`** | Token-2022 `TransferHook` (`ExtensionType = 14`) & `ConfidentialTransfer` | Executes arbitrary external `program_id` CPI on every transfer, selectively reverting retail/bot sells on Raydium/Orca/Meteora while allowing deployer sells. | `transfer_hook_program_id !== null` |
| **`HYG_06`** | CEX Currency Network & Hot-Wallet ATA Health | CEX halts Solana SPL deposits/withdrawals during congestion or holds a frozen ATA, stranding S1 inventory on one leg. | `!ccxtCurrency.networks.SOL.deposit \|\| !ccxtCurrency.networks.SOL.withdraw \|\| cexHotAta.state === 'frozen'` |

```javascript
export function verifySolanaMintHygiene(parsedMintInfo, ccxtNetworkStatus = null) {
  const TIER1_STABLES = new Set([
    'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // Circle Native USDC
    'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // Tether Native USDT
  ]);
  const mint = parsedMintInfo.address;
  const info = parsedMintInfo.parsed?.info ?? {};
  const exts = new Map((info.extensions ?? []).map((e) => [e.extension, e.state]));

  if (info.freezeAuthority && !TIER1_STABLES.has(mint)) {
    return { pass: false, veto: 'VETO_HYG_03_ACTIVE_FREEZE_AUTHORITY' };
  }
  const tf = exts.get('transferFeeConfig');
  if (
    tf &&
    (Number(tf.newerTransferFee?.transferFeeBasisPoints ?? 0) > 0 ||
      Number(tf.olderTransferFee?.transferFeeBasisPoints ?? 0) > 0 ||
      tf.transferFeeConfigAuthority !== null)
  ) {
    return { pass: false, veto: 'VETO_HYG_01_TOKEN2022_TRANSFER_FEE' };
  }
  const pd = exts.get('permanentDelegate');
  if (pd && pd.delegate) {
    return { pass: false, veto: 'VETO_HYG_02_TOKEN2022_PERMANENT_DELEGATE' };
  }
  const das = exts.get('defaultAccountState');
  if (das && das.state === 'frozen') {
    return { pass: false, veto: 'VETO_HYG_04_TOKEN2022_DEFAULT_FROZEN' };
  }
  const th = exts.get('transferHook');
  if (th && th.programId && th.programId !== '11111111111111111111111111111111') {
    return { pass: false, veto: 'VETO_HYG_05_TOKEN2022_TRANSFER_HOOK' };
  }
  if (ccxtNetworkStatus && (!ccxtNetworkStatus.deposit || !ccxtNetworkStatus.withdraw)) {
    return { pass: false, veto: 'VETO_HYG_06_CEX_WALLET_RAIL_DISABLED' };
  }
  return { pass: true, veto: null };
}
```

---

## 3. Mathematical Proofs for All 4 Hard-Locked `OFF` Negative-EV Traps

Every configuration file MUST enforce:
```json
{
  "TRAP_T1_PUBLIC_RPC_LIQUIDATIONS": false,
  "TRAP_T2_PREDATORY_RETAIL_SANDWICHING": false,
  "TRAP_T3_POLYMARKET_KALSHI_TAKER_ARB": false,
  "TRAP_T4_UNHEDGED_HIGH_LEVERAGE_AND_LOCKED_FARMS": false
}
```

### 3.1 Proof 1 — `TRAP_T1`: Public-RPC Kamino / MarginFi Liquidation Races (`HARD_OFF`)
- **Latency & Structural Asymmetry:** When a Pyth or Switchboard oracle update pushes a Kamino (`KLend`) or MarginFi account below `Health < 1.0`, validators running co-located **Yellowstone gRPC Geyser plugins** receive the raw account buffer mutation in $t_{\text{geyser}} \in [2\text{ ms}, 18\text{ ms}]$, evaluate in-memory health in `< 1 ms`, and land a pre-warmed ALT + Jito bundle inside **`< 65 ms`**.
- **Public / Standard RPC Deficit:** Polling or WebSocket subscriptions over non-co-located public/VPS RPCs incur $t_{\text{rpc}} \in [180\text{ ms}, 420\text{ ms}]$, arriving $115\text{–}355\text{ ms}$ **after** the underwater debt has already been seized.
- **Closed-Form Negative-EV Equation:**
  Let liquidation bonus on a `$200.00` micro-liquidation be $B_{\text{liq}} = 5\% \times \$200 = \$10.00$. Competitive Jito auction clearing tips bid away $\alpha_{\text{auction}} \approx 92\%$ of the bonus ($T_{\text{clear}} = \$9.20$, net winner margin $\$0.80$). From a non-Geyser RPC:
  - Win probability on contested liquidations: $p_{\text{win}} \le 0.010$ (`<= 1.0%`)
  - On-chain late-arrival revert burn probability (priority CU fee charged even when `LiquidateObligation` instruction fails `ObligationHealthy` on non-bundle or post-slot landing): $p_{\text{rev}} \approx 0.55$ (`55%`) at surge priority fee $F_{\text{prio,burn}} = \$0.08$/tx:
    $$\mathbb{E}[\Pi_{\text{T1}}] = p_{\text{win}} \cdot (B_{\text{liq}} - T_{\text{clear}}) - p_{\text{rev}} \cdot F_{\text{prio,burn}} = 0.010(\$0.80) - 0.55(\$0.08) = +\$0.008 - \$0.044 = \mathbf{-\$0.036/\text{attempt} < 0}$$
  **Verdict:** Strictly negative expected value (`-450%` cost-to-win ratio) without dedicated `$500+/mo` Geyser co-location (which also violates Constitutional Law 1 `$0.00` spend). **Permanently `OFF`.**

### 3.2 Proof 2 — `TRAP_T2`: Predatory Retail Mempool Sandwiching (`HARD_OFF`)
- **Legal & Regulatory Prohibition (EU MiCA Title VI, Articles 86–92 + ESMA Guidelines):**
  Under MiCA Article 92 and ESMA Supervisory Guidelines on Market Abuse, predatory transaction reordering (front-running a pending retail order to inflate execution price and immediately back-running to extract wealth) constitutes market manipulation subject to Suspicious Transaction and Order Reports (STORs) and enforcement sanctions.
- **Infrastructure Reality on Solana:**
  1. Jito Labs permanently **deprecated the public Jito mempool stream** to eliminate predatory sandwiching.
  2. Major validators, RPC gateways, and stake pools actively blacklist sandwiching searcher keys and fee-payers.
  3. Retail DEX aggregators (Jupiter Metis) attach `dontFront` Jito protection and tight dynamic slippage tolerances; blind front-run attempts fail to capture the victim back-run and leave the attacker holding unhedged volatile meme inventory with $\mathbb{E}[\Pi_{\text{T2}}] < 0$.
  **Verdict:** Zero-tolerance ethical, regulatory, and negative-EV veto. **Permanently `OFF`.**

### 3.3 Proof 3 — `TRAP_T3`: Polymarket / Kalshi Mid-Price `YES + NO < $1.00` Taker Chasing (`HARD_OFF`)
Social-media threads frequently claim "risk-free prediction-market arbitrage" whenever visual mid/ask quotes satisfy $p_{\text{YES}} + p_{\text{NO}} < \$1.00$ (e.g., `$0.48 + $0.48 = $0.96`, an apparent **`4c` (`4.17%`) spread**).

- **Exact Parabolic Taker Fee Dome (`feeRate = 0.07`):**
  Both Polymarket (crypto / short-duration markets) and Kalshi levy a **parabolic taker fee curve** peaking symmetrically at $p = 0.50$:
  $$f_{\text{cents/share}}(p) = \left\lceil 0.07 \cdot p \cdot (1 - p) \cdot 100 \right\rceil$$
  Evaluate across visual two-leg quotes $(p_{\text{YES}}, p_{\text{NO}})$ for 1 share (`100c` terminal payout):
  - At $p = 0.50$: $0.07 \times 0.50 \times 0.50 \times 100 = 1.75\text{c} \xrightarrow{\lceil \cdot \rceil} \mathbf{2\text{c/share}}$ per leg!
  - At $p_{\text{YES}} = 0.48,\; p_{\text{NO}} = 0.48$ (`96c` visual sum, **`4c` visual spread**):
    - Leg 1 (`YES` taker fee): $\lceil 0.07 \times 0.48 \times 0.52 \times 100 \rceil = \lceil 1.7472 \rceil = \mathbf{2\text{c}}$
    - Leg 2 (`NO` taker fee): $\lceil 0.07 \times 0.48 \times 0.52 \times 100 \rceil = \lceil 1.7472 \rceil = \mathbf{2\text{c}}$
    - **Post-Fee Acquisition Cost:** $48\text{c} + 48\text{c} + 2\text{c} + 2\text{c} = \mathbf{100\text{c} = \$1.00}$ (`0.00c` gross margin — **100% of the 4c visual spread is erased by the two 2c parabolic fee domes!**).
  - At $p_{\text{YES}} = 0.49,\; p_{\text{NO}} = 0.48$ (`97c` visual sum, **`3c` visual spread**):
    - Post-Fee Acquisition Cost: $49\text{c} + 48\text{c} + 2\text{c} + 2\text{c} = \mathbf{101\text{c} = \$1.01} \implies \mathbf{-1.00\text{c}}\text{ instant guaranteed loss!}$
- **Non-Atomic Legging & Capital Lock Penalty:**
  Unlike `SKILL_S2` Jito atomic bundles, sweeping two separate CLOB orderbooks (`YES` book and `NO` book) is **non-atomic**: when HFT market makers cancel the second leg within `5 ms` after the first fill ($p_{\text{leg\_miss}} \approx 0.18$, adverse scratch cost $\Delta_{\text{scratch}} \approx 3.0\text{c}$), expected net payoff on a `96c` visual quote is:
  $$\mathbb{E}[\Pi_{\text{T3}}(0.48, 0.48)] = 0.00\text{c} - 0.18(3.0\text{c}) - c_{\text{gas}} \le \mathbf{-0.55\text{c/share} < 0}$$
  **Verdict:** Mathematical mirage (`FMZ video_id = sN2tOZTrnEs`). **Permanently `OFF`.**

### 3.4 Proof 4 — `TRAP_T4`: `10x–40x` Unhedged Perp Leverage & Multi-Day Locked `1,000% APY` Farm Tokens (`HARD_OFF`)
- **Part A — Quadratic Variance Drag & First-Passage Ruin on `10x–40x` Leverage:**
  For an asset with daily expected return $\mu_d = +0.15\%$ (`0.0015`) and daily volatility $\sigma_d = 4.5\%$ (`0.045`, $\sigma_d^2 = 0.002025$), compounded geometric log-growth at unhedged leverage $L$ is:
  $$g(L) = L \mu_d - \frac{1}{2} L^2 \sigma_d^2 - L \cdot \bar{r}_{\text{fund},d}$$
  At $L = 20\text{x}$ (with `0.03%/day` long funding cost):
  $$g(20) = 20(0.0015) - \frac{1}{2}(400)(0.002025) - 20(0.0003) = +0.030 - 0.405 - 0.006 = \mathbf{-0.381/\text{day}}$$
  Median equity decays by **$1 - e^{-0.381} = -31.68\%$ per day** purely from volatility drag! Moreover, with maintenance margin $\text{MMR} = 0.5\%$, liquidation occurs on a single adverse move of $\Delta_{\text{liq}} = \frac{1}{20} - 0.005 = 4.5\% = 1.0\,\sigma_d$, yielding 30-day ruin probability via reflection principle:
  $$P\left(\min_{0 \le t \le 30} S_t \le S_0(1 - 0.045)\right) \approx 2\,\Phi\!\left(\frac{-0.045}{\sqrt{30}\cdot 0.045}\right) = 2\,\Phi(-0.1826) > \mathbf{85.5\%\text{ (and }>99.4\%\text{ with intraday jumps!)}}$$
- **Part B — Multi-Day Locked `1,000% APY` Emission Dilution Rug-Pulls:**
  A `1,000% APY` (`10x` annual) farm locked for $T_{\text{lock}} = 7$ days accrues nominal token multiplier $(11)^{7/365} = e^{\ln(11)\cdot 7/365} = 1.0470$ (`+4.70%` in token units), while unhedged inflationary emission supply expansion + insider LP dumps depreciate the reward/staking token at $\lambda \ge 8\%/\text{day}$:
  $$V_{\text{USD}}(7\text{d}) = C_0 \cdot 1.0470 \cdot e^{-0.08 \times 7} = C_0 \cdot 1.0470 \cdot 0.5712 = \mathbf{0.5980\,C_0 \;\; (-40.20\%\text{ real USD loss})}$$
  **Verdict:** Both high unhedged leverage (`> 1.0x`) and any multi-day locked emission farm (`lockup_sec > 0`) are **permanently `OFF`**.

---

## 4. Adversarial Self-Audit (`/trace`, `/drift`, `/challenge`) & 50-Scenario Eval Gym

Every pre-trade cycle runs `/challenge` automatically against candidate tickets:
1. Stress executable spread by **`p95` adverse L2 book thinning** (`2.0x` modeled slippage).
2. Stress Solana priority/Jito tip by **`2.0x` current slot `p75` tip floor**.
3. Verify G27 bound (`slice_uusd <= 350_000_000n`), Token-2022 hygiene (`HYG_01..HYG_06`), and Trap flags (`T1..T4 === false`).
4. Require **`50 / 50` PASS** in the deterministic Eval Gym before any `SKILL_*.md` threshold modification is accepted.

*A PROVADIA Production.*
