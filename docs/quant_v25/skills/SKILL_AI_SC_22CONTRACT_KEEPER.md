# SKILL_AI_SC_22CONTRACT_KEEPER — Role-Scoped Dual-Qwen (`:4681` + `:4682`) Oracle Co-Signer & Pause-Only Keeper SOP (v2.6.0)

> **A PROVADIA Production.**
> **Gates Enforced:** `G30_AI_COIN_AND_22SC_4_HOOKS_ATTESTED` & `G31_KEEPER_PAUSE_ONLY_ZERO_WITHDRAW_FIREWALL`
> **Constitutional Boundaries:** `0` contract redeployments | `0` duplicate/splinter coins | `customBridgeFrozen: true` | `0%` AI treasury withdrawal authority | `0%` AI unpause authority | `0%` AI waterfall-override authority.

---

## 1. Purpose & Non-Custodial Principle

Connects Sovereign Model #1 (`:4681` `Qwen3-30B-A3B` Risk & Honeypot Auditor) and Model #2 (`:4682` `provadia-v72-qwen3.6-35b-a3b-agentic-coder` Route & BigInt Tactician) as an **additive, strictly role-scoped `2-of-2` `EIP-712` / `Ed25519` Oracle Co-Signer & Pause-Only Keeper** across:
- **Realm 1 (Solana Mainnet File 195):** Single official `PROVADIA` Token-2022 Mint `9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump` (`6` decimals), Official Pool `2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY`, and `1/1` Living Coin NFT `7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV`.
- **Realm 2 (Sovereign EVM Chain `777111` / `0xbdb97`, `https://rpc.provadiacoin.com`):** All `22/22` already-deployed smart contracts (keeping existing deployed bytecode 100% untouched).

---

## 2. The 4 Role-Scoped AI-Contract Hooks (`AI-SC-01` .. `AI-SC-04`)

### `AI-SC-01` — Quorum Price, Audit & Reserve Attestation (`#18`, `#21`, `#22`)
- **Target Contracts:**
  - `#18 PriceOracleQuorum` (`ProvadiaOracleHub` `0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9` — `publishFeed(bytes32,uint8,int256,bytes32)`)
  - `#21 AuditProofRegistry` (`ProvadiaProvenanceAndNotary` `0x8A791620dd6260079BF849Dc5567aDC3F2FdC318` — `anchorRecord(uint8,string,string,bytes32,string,string)`)
  - `#22 ReserveAttestationHub` (`ProvadiaScamAndAuditRegistry` `0x59b670e9fA9D0A427751Af201D676719a970857b` — `publishProofOfReserves(bytes32,uint256,uint256)`)
- **Execution Equation:**
  1. Compute canonical `EIP-712` domain separator for `chainId = 777111` (`0xbdb97`):
     $$\text{DomainSeparator}_{712} = \text{keccak256}(\text{EIP712Domain}(\text{"PROVADIA\_SOVEREIGN\_KEEPER\_V26"}, \text{"2.6.0"}, 777111, \text{verifyingContract}))$$
  2. Stamp `2-of-2` Dual-Qwen consensus digest (`M1_4681_PASS` + `M2_4682_PASS` + `Ed25519` keeper signature) over verified `spreadBps`, `activeCapMicro`, `highWaterMarkMicro`, and `mode`.
  3. **Paper Mode (`PAPER_REAL_CHAIN`):** Executes real `eth_call` + `eth_estimateGas` against `#18`, `#21`, and `#22` on `https://rpc.provadiacoin.com` (`$0.00` spent) and stores the signed receipt in `founder_arb_memory.sqlite`.
  4. **Live Mode (`LIVE_REAL_BROADCAST`):** Produces the signed Keeper attestation envelope for on-chain transaction receipt verification.

### `AI-SC-02` — `<1.5s` Autonomous Pause-Only Circuit-Breaker (`#16`, `#20`, `#11`)
- **Target Contracts:** `#16 EmergencyCircuitBreaker` (`ProvadiaScamAndAuditRegistry` `raiseAnomalyAlert`), `#20 AssetCustodyGuard`, `#11 LiquidityLockController`.
- **Reflex Trigger (`< 1,500 ms` SLA):** Fires automatically inside the `250 ms` daemon whenever Model #1 (`:4681`), Model #2 (`:4682`), or the `60s` Sentinel detects a `-30%` flash crash, CEX deposit/withdrawal halt, RPC lag `> 450 ms`, or oracle divergence `> 80 bps`.
- **Asymmetric One-Way Valve:** The AI Keeper can **PAUSE** execution (`circuitBreakerPaused = true`) in `< 1.5s`, but is **hard-blocked (`HTTP 403 ERR_KEEPER_ZERO_UNPAUSE_AUTHORITY`)** from unpausing. Only the Boss Master Wallet / verified Boss Override session can unpause `#16`.

### `AI-SC-03` — AI-Timed Low-Slippage Coin Flywheel (`20%` Solana Pool + `5%` 22-Contracts)
- **Target Realms (Strictly Air-Gapped, `customBridgeFrozen: true`, `0` Splinter Coins):**
  - **Realm 1 (`20%` Realized Net-Profit Slice):** Schedules low-slippage TWAP sub-tickets (`<= $350` per Gate G27, `< 12 bps` pool impact, real `/api/coin/solana/quote` + Solana Mainnet `simulateTransaction`) into Official File 195 `PROVADIA` Pool `2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY` (`9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump`).
  - **Realm 2 (`5%` Realized Net-Profit Slice):** Stamps independent reserve-backing attestations across `#02 DEX` (`0x0B306BF915C4d645ff596e518fAf3F9669b97016`), `#06 SovereignTreasuryVault` (`0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1`), and `#10 NoLossBuybackReserve` without any cross-chain mint/burn bridge (`canMintDuplicateCoin: false`).

### `AI-SC-04` — `2-of-2` AI Risk-Cleared `EIP-712` Permit & Deed Co-Signer (`#05`, `#07`, `#12`)
- **Target Contracts:** `#05 DeedTransferGate`, `#07 CitizenPassportRegistry` (`0x3Aa5ebB10DC797CAC828524e59A333d0A371443c`), `#12 GovernanceRatifier` (`0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`).
- **Dual-Signature Requirement:** Invited non-custodial club permits and deed transfers require **both** (1) the member's own non-custodial wallet signature and (2) a `2-of-2` risk-cleared `EIP-712` / `Ed25519` co-signature confirming `scamRegistry.flagged == false` (`eth_call` `inspectTransactionSafety` on `#16`) and `revoked_deeds.bloom` negative membership.

---

## 3. Hard Security Boundary — Gate `G31` Permission Matrix

| Action | AI Keeper (`DUAL_QWEN_KEEPER_SCOPED`) | Standard Member Seat | Supreme Boss (`PBKDF2-210k` + Master Wallet) |
|---|---|---|---|
| `ATTEST_QUORUM_18_21_22` (`AI-SC-01`) | **ALLOWED** | Blocked (`403`) | **ALLOWED** |
| `PAUSE_SC16_BREAKER` (`AI-SC-02`, `<1.5s`) | **ALLOWED (Pause-Only)** | Blocked (`403`) | **ALLOWED** |
| `TIME_LOW_SLIP_POOL_20PCT` (`AI-SC-03`) | **ALLOWED (Schedule/Sim)** | Blocked (`403`) | **ALLOWED** |
| `COSIGN_EIP712_PERMIT` (`AI-SC-04`) | **ALLOWED (Co-Sign Only)** | Own Wallet Co-Sign | **ALLOWED** |
| `WITHDRAW_TREASURY` | **HARD-BLOCKED (`0%` / `403`)** | **HARD-BLOCKED (`403`)** | **SOLE AUTHORITY** |
| `UNPAUSE_SC16_BREAKER` | **HARD-BLOCKED (`0%` / `403`)** | **HARD-BLOCKED (`403`)** | **SOLE AUTHORITY** |
| `OVERRIDE_WATERFALL` / `SEED_POOLS` / `PAPER<->LIVE` | **HARD-BLOCKED (`0%` / `403`)** | **HARD-BLOCKED (`403`)** | **SOLE AUTHORITY** |
| `MINT_DUPLICATE_SPLINTER_COIN` | **PERMANENTLY FORBIDDEN (`false`)** | **PERMANENTLY FORBIDDEN** | **PERMANENTLY FORBIDDEN** |
