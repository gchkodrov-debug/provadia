# PROVADIA — CONNECTIONS STATEMENT (2027-01-01 / Sealed 2027-01-02 UTC)

**For:** George (Founder), via Muse  
**Server:** `provadiacoin.com` / `api.provadiacoin.com` (`179.66.156.223`)  
**Vault Record Inspected:** `/etc/provadia/sovereign_auth_vault.json` (`chmod 0600`, `AES-256-GCM-HKDF-SHA256`, last modified `2026-12-30T04:31:55.908Z`)  
**Server Logs Inspected:** `/var/log/nginx/api.access.log*` (2026-12-28 through 2027-01-02 UTC) & live SQLite truth tables (`v504_kraken_truth_lamps`, `v503_us_live_copy_state`, `v503_us_live_closed_fills`, `v505_platform_mirror_snapshots`)  
**Security Guarantee:** **Zero secret values and zero key material appear anywhere in this document.**  
**Companion 4K Screenshot:** `PROVADIA_CURRENT_API_KEY_LOG_2027_01_01_4K.png` (captured directly from the current live server `API KEY LOG`)

---

## EXECUTIVE SUMMARY AT A GLANCE

- **Exchange API Keys `PLACED` in Boss Vault:** **2 of 10** (`KRAKEN — SPOT` and `KRAKEN — FUTURES`). The other **8** US exchange slots are **`NOT PLACED`** (empty).
- **Exchange Connections `CONNECTED` (`LAMP: GREEN`):** **0 of 10** (`0 GREEN / 10 RED`). Not a single exchange API key has passed full live fail-closed verification yet.
- **Non-Custodial Chain Leg (`SOLANA / JUPITER — PHANTOM`):** **0 private keys on server** (by design). Custom Boss Vault override slot (`PHANTOM_SOLANA_PUBLIC`) is **`NOT PLACED`**; the website mirror reads the Founder's public Phantom address (`32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt`) live from Solana Mainnet RPC + Jupiter V6 quotes (**`LIVE READ: $29.80–$29.83`**, non-custodial client-sign only).
- **Orders Placed Through Any of These Connections (All Time):** **`0` (ZERO orders, all time — `$0.00` live orders ever transmitted or executed).**

---

## 1. EVERY PLATFORM / PANEL — VAULT RECORD, SERVER LOG EVIDENCE & LAMP STATE

| # | Platform / Panel | Vault Slot ID | Key Placed or Not | Date / Time Placed (UTC) | What Action Placed It (Vault & Nginx Server Log) | Truth Lamp State | Exact Reason for Current Lamp State |
|---|---|---|---|---|---|---|---|
| 1 | **Kraken Spot** (`KRAKEN — SPOT`) | `KRAKEN_SPOT` | **`PLACED`** | **`2026-12-30T04:31:55.908Z`** *(initial paste `03:52:27Z` / `03:57:21Z`; last updated `04:31:55.908Z`)* | Founder signed in as Boss on Windows 10 Edge (`Edg/159.0.0.0`) and pressed **`CONNECT`** on the `KRAKEN — SPOT` panel (`POST /api/quant/v504/boss-vault/kraken-connect` -> HTTP `200` at `30/Dec/2026:04:31:58 +0000`). | **`RED`** *(NOT CONNECTED)* | Key authenticates and 5 REST permissions read `ON` (`Balance` reads `$0.00` live), **but** (a) both withdraw probes returned missing-ID/key lookup errors instead of permission-denied (`WITHDRAW = UNPROVEN`, fail-closed), **and** (b) `GetWebSocketsToken` returned `["EGeneral:Permission denied"]` (`WS: OFF`). |
| 2 | **Kraken Futures** (`KRAKEN — FUTURES`) | `KRAKEN_US_PERP` | **`PLACED`** | **`2026-12-30T03:58:50.183Z`** | Founder signed in as Boss on Windows 10 Edge (`Edg/159.0.0.0`) and pressed **`CONNECT`** on the `KRAKEN — FUTURES` panel (`POST /api/quant/v504/boss-vault/kraken-connect` -> HTTP `200` at `30/Dec/2026:03:58:51 +0000`). | **`RED`** *(NOT CONNECTED)* | Slot holds the **exact same Kraken Spot API key pair** as `KRAKEN_SPOT` (not a Kraken Futures API key). Kraken Derivatives (`futures.kraken.com`) rejects Spot keys with `authenticationError` (fail-closed). |
| 3 | **Coinbase Spot** (`COINBASE — SPOT`) | `COINBASE_SPOT` | **`NOT PLACED`** | `—` *(never placed)* | No key submission in vault or Nginx logs (`0` authenticated POSTs for `COINBASE_SPOT`). | **`RED`** *(NOT CONNECTED)* | `RED — NO KEY PLACED IN BOSS VAULT`. |
| 4 | **Coinbase CFM Futures** (`COINBASE — CFM FUTURES`) | `COINBASE_CFM_PERP` | **`NOT PLACED`** | `—` *(never placed)* | No key submission in vault or Nginx logs (and unified fallback slot `COINBASE_SPOT` is also `NOT PLACED`). | **`RED`** *(NOT CONNECTED)* | `RED — NO KEY PLACED IN BOSS VAULT`. |
| 5 | **Binance.US** (`BINANCE.US — SPOT`) | `BINANCE_US_SPOT` | **`NOT PLACED`** | `—` *(never placed)* | Panel wired 2027-01-02 (`v5.0.5`); no key pasted yet. | **`RED`** *(NOT CONNECTED)* | `RED — NO KEY PLACED IN BOSS VAULT`. |
| 6 | **OKX US** (`OKX US — SPOT`) | `OKX_US_SPOT` | **`NOT PLACED`** | `—` *(never placed)* | Panel wired 2027-01-02 (`v5.0.5`, 3 fields incl. Passphrase); no key pasted yet. | **`RED`** *(NOT CONNECTED)* | `RED — NO KEY PLACED IN BOSS VAULT`. |
| 7 | **Gemini** (`GEMINI — SPOT`) | `GEMINI_SPOT` | **`NOT PLACED`** | `—` *(never placed)* | Panel wired 2027-01-02 (`v5.0.5`); no key pasted yet. | **`RED`** *(NOT CONNECTED)* | `RED — NO KEY PLACED IN BOSS VAULT`. |
| 8 | **Crypto.com** (`CRYPTO.COM — SPOT`) | `CRYPTOCOM_US_SPOT` | **`NOT PLACED`** | `—` *(never placed)* | Panel wired 2027-01-02 (`v5.0.5`); no key pasted yet. | **`RED`** *(NOT CONNECTED)* | `RED — NO KEY PLACED IN BOSS VAULT`. |
| 9 | **Bitstamp** (`BITSTAMP — SPOT`) | `BITSTAMP_US_SPOT` | **`NOT PLACED`** | `—` *(never placed)* | Panel wired 2027-01-02 (`v5.0.5`); no key pasted yet. | **`RED`** *(NOT CONNECTED)* | `RED — NO KEY PLACED IN BOSS VAULT`. |
| 10 | **Gate.US** (`GATE.US — SPOT`) | `GATE_US_SPOT` | **`NOT PLACED`** | `—` *(never placed)* | Panel wired 2027-01-02 (`v5.0.5`); no key pasted yet. | **`RED`** *(NOT CONNECTED)* | `RED — NO KEY PLACED IN BOSS VAULT`. |
| 11 | **Solana / Jupiter** (`SOLANA / JUPITER — PHANTOM`) | `PHANTOM_SOLANA_PUBLIC` *(public address only; 0 private keys)* | **`NOT PLACED`** *(in Boss override slot; uses default public address)* | `—` *(no custom override pasted; `0` private keys ever stored)* | Non-custodial architecture: server never holds a Solana private key. Website mirror reads default Founder public Phantom wallet (`32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt`) directly from Solana Mainnet RPC + Jupiter V6 quotes. | **Mirror Read: `GREEN`** *(Non-custodial public chain read; `0` server signing keys)* | Public wallet reads live on-chain (`0.513 SOL` ≈ `$29.80–$29.83` at live Jupiter quote). Any real swap requires Founder's own Phantom browser signature (`walletSigningAllowedForAi = false`). |

---

## 2. KRAKEN FUTURES SPECIFICALLY — WHAT THE SLOT HOLDS, WHEN IT WAS ENTERED & WHY AUTH FAILS

1. **When It Was Entered:**
   - Vault record timestamp (`bossUsVenueVaultV503.KRAKEN_US_PERP.updatedAtUtc`): **`2026-12-30T03:58:50.183Z`**.
   - Nginx reverse-proxy log (`/var/log/nginx/api.access.log.3.gz`):
     `[CLIENT_IP_REDACTED] - - [30/Dec/2026:03:58:51 +0000] "POST /api/quant/v504/boss-vault/kraken-connect HTTP/1.1" 200 1552 "https://provadiacoin.com/" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ... Edg/159.0.0.0"`
   - That request came **89 seconds** after the first Kraken Spot paste (`03:57:21Z`), from the same signed-in Boss browser session, via the **`CONNECT`** button on the **`KRAKEN — FUTURES`** panel.

2. **What Material That Slot Holds (Kind of Credential Only — Zero Values Printed):**
   - Structural classification in memory (without printing or logging a single character of key material) shows:
     - Stored fields: `["apiKey", "apiSecret"]` encrypted with `AES-256-GCM-HKDF-SHA256`.
     - `apiKey` shape: **56-character Base64-style Kraken Spot REST API Key** (no Futures prefix).
     - `apiSecret` shape: **88-character Base64 string** (decodes to **64 raw bytes** — standard Kraken Spot HMAC-SHA512 secret).
     - In-memory byte-equality check between `KRAKEN_US_PERP` and `KRAKEN_SPOT`: **`sameApiKey: true`, `sameApiSecret: true` (`exactSameKeyPairInBothSlots: true`)**.
   - **Plain-English finding:** The `KRAKEN — FUTURES` slot currently holds **the exact same Kraken SPOT API key pair** that is stored in the `KRAKEN — SPOT` slot.

3. **Why Its Authentication Fails:**
   - Kraken Spot (`https://api.kraken.com`) and Kraken Futures / Derivatives (`https://futures.kraken.com/derivatives/api/v3/...`) run on **two separate API key registries**. A Kraken Spot API key cannot authenticate against Kraken Futures endpoints.
   - When our server tests `GET https://futures.kraken.com/derivatives/api/v3/accounts` using the key in `KRAKEN_US_PERP`, Kraken Futures returns **`authenticationError`**. The verifier fails closed, marks `Withdraw-Proof Status = UNVERIFIED — AUTH FAILED (FAIL-CLOSED)`, and holds the lamp **`RED`**.
   - **How to make it `GREEN` when ready:** Create a dedicated Futures API key inside the Kraken Futures / Derivatives API settings (with withdrawal disabled) and paste that Futures pair into **`KRAKEN — FUTURES`**.

---

## 3. KRAKEN SPOT SPECIFICALLY — WHEN IT WAS PLACED & WHY IT IS `PLACED` BUT `NOT CONNECTED` (`RED`)

1. **When the Key Was Placed:**
   - First placed on **`2026-12-30`** (`03:52:27Z` and `03:57:21Z` via `POST /api/quant/v503/boss-vault/us-venue-slot`), and re-submitted / last written to the vault at **`2026-12-30T04:31:55.908Z`** when the Founder pressed **`CONNECT`** on **`KRAKEN — SPOT`** (`[30/Dec/2026:04:31:58 +0000] "POST /api/quant/v504/boss-vault/kraken-connect HTTP/1.1" 200 3985`).
   - Note from the vault file timestamp (`mtime: 2026-12-30T04:31:55.908Z`): **No newer replacement key has landed in `/etc/provadia/sovereign_auth_vault.json` since `2026-12-30T04:31:55.908Z`.**

2. **What Works on This Key Right Now:**
   - The key **does authenticate** against Kraken Spot (`https://api.kraken.com`) from our server IPv4 (`179.66.156.223`), and **5 REST permissions read back `ON`**:
     - `Funds Query` (`/0/private/Balance` & `/0/private/TradeVolume`): **`ON`** (`error: []`; live Kraken Spot mirror panel reads `$0.00` current balance).
     - `Query Open/Closed Orders & Trades` (`OpenOrders`, `ClosedOrders`, `TradesHistory`): **`ON`** (`error: []`).
     - `Create & Modify Orders` (`AddOrder` with `validate=true`, `0` orders created): **`ON`** (`error: []`).
     - `Cancel & Close Orders` (`CancelOrder` dummy order ID check): **`ON`** (`["EOrder:Invalid order"]`, confirming permission gate passed).
     - `Query Ledger Entries` (`Ledgers`): **`ON`** (`error: []`).

3. **Why It Is `PLACED` Yet `NOT CONNECTED` (`LAMP: RED`) — Two Exact Reasons in Plain Words:**
   - **Reason A — The Two-Probe Withdraw Check Is `UNPROVEN` (Ambiguous, Not Proven Off):**
     - **Probe A (`CancelWithdrawal` / `/0/private/WithdrawCancel` with a fake random reference ID):** Kraken answered **`["EFunding:Unknown reference id"]`**.
     - **Probe B (`WithdrawFunds` / `/0/private/Withdraw` naming a nonexistent address-book entry at dust `0.0001`):** Kraken answered **`["EFunding:Unknown withdraw key"]`**.
     - **In plain words:** On both probes, Kraken checked whether the fake reference ID or fake address-book name existed *before* reporting a permission rejection. Neither probe returned `"EGeneral:Permission denied"`. Under your Block 39 fail-closed rule (*at least one probe must return a permission-denied error; never assume Withdraw is OFF from a missing-reference error*), the server marks **`WITHDRAW = UNPROVEN (FAIL-CLOSED)`** and holds the lamp **`RED`**.
   - **Reason B — The WebSocket Token Check Returned `"Permission denied"` (`WS: OFF`):**
     - Calling `POST /0/private/GetWebSocketsToken` returned Kraken's exact words: **`["EGeneral:Permission denied"]`** (no WebSocket token issued).
     - **In plain words:** Kraken reports that the **"WebSocket interface"** permission is **OFF** on the key currently stored in the vault, whereas the required 6-permission profile requires **WebSocket = ON**.

---

## 4. PLAIN-WORDS DEFINITION: `PLACED` vs `CONNECTED` ON THIS DESK

So you can read the **`API KEY LOG`** at a glance without ever guessing:

- **`PLACED` (`KEY PLACED = PLACED`):**
  Means you pasted a key into that platform's Boss panel while signed in as Boss, and the server encrypted and saved it on disk inside `/etc/provadia/sovereign_auth_vault.json`.
  **`PLACED` only means encrypted bytes sit in the slot.** It does **not** mean the key authenticates, has the right permissions, or has Withdraw turned off. Pasting a key **never** turns a lamp green; every `PLACED` key starts **`RED`**.

- **`NOT PLACED` (`KEY PLACED = NOT PLACED`):**
  Means that platform's vault slot is completely empty (`0` bytes stored). Its lamp is always **`RED`**.

- **`CONNECTED` (`LAMP STATE = GREEN`):**
  Means a `PLACED` key **also passed a live read-only check from this server against the real exchange** proving **all three** requirements together:
  1. **Authentic:** The platform accepted our signed server request (`authenticated = true`);
  2. **Permissions Match:** The required read/trade permissions read back **`ON`**; **AND**
  3. **Withdraw Proven OFF / Absent:** The platform explicitly confirmed that **withdrawal / transfer permission is OFF** (`PROVEN OFF / ABSENT` — never enabled, and never ambiguous/unproven).

- **Fail-Closed Rule (`LAMP STATE = RED` even when `PLACED`):**
  If a key is `PLACED` but fails authentication (like **Kraken Futures** right now), or is missing a required permission / has an unproven or enabled withdraw check (like **Kraken Spot** right now), the log shows **`KEY PLACED = PLACED`** alongside **`LAMP STATE = RED`**. While a lamp is **`RED`**, that platform is **NOT CONNECTED** for live execution.

---

## 5. ALL-TIME ORDERS COUNT PLACED THROUGH ANY OF THESE CONNECTIONS

- **All-Time Orders Placed Through Any Connected / Wired Platform:** **`0` (ZERO orders, all time).**
- **Evidence from Server Database & Logs:**
  1. `v503_us_live_closed_fills` row count: **`0`**.
  2. `v503_us_live_copy_state.first_real_trade_fired_by_founder`: **`0` (`false`)**.
  3. Every US Live Copy stream (`S1`, `S3`, `S4`) and all 11 engine streams are in **`PAPER`** mode (`0` streams in `LIVE`).
  4. On `2026-12-30` at `03:53:09–03:53:11 UTC`, three browser clicks hit `POST /api/quant/v503/boss-vault/us-fire-live-trade` while the streams were in `PAPER`; all three were **hard-blocked by the server with HTTP `409`** before touching any exchange (`0` orders sent).
  5. Every server-side key verification check across all 10 exchange verifiers and the Solana/Jupiter mirror uses strictly read-only endpoints (and `validate=true` on Kraken `AddOrder`, which returns `addOrderValidateOnlyZeroTxid: true` and creates `0` orders).

---

*A PROVADIA Production.*
