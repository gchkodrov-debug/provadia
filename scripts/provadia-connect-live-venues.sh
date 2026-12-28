#!/usr/bin/env bash
# PROVADIA Sovereign Glass v4.4.0 — Zero-Echo Local Root Live-Venues Key & Wallet Connector
# Installed at: /usr/local/bin/provadia-connect-live-venues (chmod 0755, root-only)
# Target Env:   /etc/provadia/live_venues.env (chown root:root, chmod 0600, NEVER in git/Drive/logs)
#
# Powers the LIVE side when Founder George flips any Stream's PAPER MODE switch from ON (PAPER) -> OFF (LIVE):
#   - Streams 1, 3, 4, 7: OKX v5 Live REST + KuCoin v2 Live REST
#   - Streams 1, 2, 5, 7: Non-Custodial Solana Public Wallet Address (Jupiter V6 + Jito Client-Signed)
#   - Stream 6 / Tab #6:  OANDA v20 Live (api-fxtrade.oanda.com) & Alpaca Live (api.alpaca.markets)
#   - Chain 777111:       Non-Custodial EVM Public Wallet Address (MetaMask Client-Signed)
# Zero private keys stored for on-chain wallets (walletSigningAllowedForAi=false). Zero secret chars echoed.
# A PROVADIA Production.

set -euo pipefail

ENV_DIR="/etc/provadia"
ENV_FILE="/etc/provadia/live_venues.env"

if [ "$(id -u)" -ne 0 ]; then
  echo "ERR_ROOT_REQUIRED: Run as root (sudo /usr/local/bin/provadia-connect-live-venues)." >&2
  exit 1
fi

mkdir -p "$ENV_DIR"
chmod 0700 "$ENV_DIR"

if [ ! -f "$ENV_FILE" ]; then
  umask 0077
  cat > "$ENV_FILE" <<'EOF'
# PROVADIA Live-Venues Credentials & Public Non-Custodial Wallet Binding (chmod 0600, root:root)
# Active ONLY on streams where Founder explicitly flips PAPER MODE = OFF (LIVE).
SOLANA_PUBLIC_WALLET_ADDRESS=
EVM_777111_PUBLIC_WALLET_ADDRESS=
OKX_LIVE_API_KEY=
OKX_LIVE_API_SECRET=
OKX_LIVE_PASSPHRASE=
KUCOIN_LIVE_API_KEY=
KUCOIN_LIVE_API_SECRET=
KUCOIN_LIVE_PASSPHRASE=
OANDA_LIVE_ACCOUNT_ID=
OANDA_LIVE_API_TOKEN=
ALPACA_LIVE_KEY_ID=
ALPACA_LIVE_SECRET_KEY=
EOF
fi
chown root:root "$ENV_FILE"
chmod 0600 "$ENV_FILE"

read_val() {
  grep -E "^${1}=" "$ENV_FILE" 2>/dev/null | head -n 1 | cut -d'=' -f2- || true
}

if [ "${1:-}" = "--self-test" ]; then
  MODE_OCTAL="$(stat -c '%a' "$ENV_FILE")"
  OWNER_UG="$(stat -c '%U:%G' "$ENV_FILE")"
  if [ "$MODE_OCTAL" != "600" ] || [ "$OWNER_UG" != "root:root" ]; then
    echo "ERR_ENV_PERMISSIONS: expected 600 root:root, got $MODE_OCTAL $OWNER_UG" >&2
    exit 1
  fi
  OKX_SET="false"; [ -n "$(read_val OKX_LIVE_API_KEY)" ] && OKX_SET="true"
  KUC_SET="false"; [ -n "$(read_val KUCOIN_LIVE_API_KEY)" ] && KUC_SET="true"
  OAN_SET="false"; [ -n "$(read_val OANDA_LIVE_API_TOKEN)" ] && OAN_SET="true"
  ALP_SET="false"; [ -n "$(read_val ALPACA_LIVE_KEY_ID)" ] && ALP_SET="true"
  SOL_SET="false"; [ -n "$(read_val SOLANA_PUBLIC_WALLET_ADDRESS)" ] && SOL_SET="true"
  printf '{"ok":true,"selfTestPassed":true,"envPath":"%s","modeOctal":"0%s","owner":"%s","okxConfigured":%s,"kucoinConfigured":%s,"oandaLiveConfigured":%s,"alpacaLiveConfigured":%s,"solanaPubkeyBound":%s,"zeroSecretsPrinted":true}\n' \
    "$ENV_FILE" "$MODE_OCTAL" "$OWNER_UG" "$OKX_SET" "$KUC_SET" "$OAN_SET" "$ALP_SET" "$SOL_SET"
  exit 0
fi

echo "======================================================================"
echo " PROVADIA LIVE-VENUES CONNECTOR (v4.4.0 • ZERO-ECHO ROOT VAULT)"
echo " Press ENTER on any field to keep its current value."
echo " On-chain Solana & Chain 777111 use PUBLIC addresses only (client-signed)."
echo "======================================================================"

read -rp "1) Solana Public Wallet Address (Phantom/Solflare pubkey, Enter to keep): " IN_SOL
read -rp "2) Chain 777111 EVM Public Address (0x..., Enter to keep): " IN_EVM
read -rp "3) OKX Live API Key (Enter to keep): " IN_OKX_K
echo -n "4) OKX Live API Secret (silent, Enter to keep): "; read -rs IN_OKX_S; echo ""
echo -n "5) OKX Live Passphrase (silent, Enter to keep): "; read -rs IN_OKX_P; echo ""
read -rp "6) KuCoin Live API Key (Enter to keep): " IN_KUC_K
echo -n "7) KuCoin Live API Secret (silent, Enter to keep): "; read -rs IN_KUC_S; echo ""
echo -n "8) KuCoin Live Passphrase (silent, Enter to keep): "; read -rs IN_KUC_P; echo ""
read -rp "9) OANDA Live Account ID (api-fxtrade.oanda.com, Enter to keep): " IN_OAN_ID
echo -n "10) OANDA Live API Token (silent, Enter to keep): "; read -rs IN_OAN_TK; echo ""
read -rp "11) Alpaca Live Key ID (api.alpaca.markets, Enter to keep): " IN_ALP_K
echo -n "12) Alpaca Live Secret Key (silent, Enter to keep): "; read -rs IN_ALP_S; echo ""

strip_ws() { printf '%s' "$1" | tr -d '\r\n '; }

V_SOL="$(strip_ws "${IN_SOL:-$(read_val SOLANA_PUBLIC_WALLET_ADDRESS)}")"
V_EVM="$(strip_ws "${IN_EVM:-$(read_val EVM_777111_PUBLIC_WALLET_ADDRESS)}")"
V_OKX_K="$(strip_ws "${IN_OKX_K:-$(read_val OKX_LIVE_API_KEY)}")"
V_OKX_S="$(strip_ws "${IN_OKX_S:-$(read_val OKX_LIVE_API_SECRET)}")"
V_OKX_P="$(strip_ws "${IN_OKX_P:-$(read_val OKX_LIVE_PASSPHRASE)}")"
V_KUC_K="$(strip_ws "${IN_KUC_K:-$(read_val KUCOIN_LIVE_API_KEY)}")"
V_KUC_S="$(strip_ws "${IN_KUC_S:-$(read_val KUCOIN_LIVE_API_SECRET)}")"
V_KUC_P="$(strip_ws "${IN_KUC_P:-$(read_val KUCOIN_LIVE_PASSPHRASE)}")"
V_OAN_ID="$(strip_ws "${IN_OAN_ID:-$(read_val OANDA_LIVE_ACCOUNT_ID)}")"
V_OAN_TK="$(strip_ws "${IN_OAN_TK:-$(read_val OANDA_LIVE_API_TOKEN)}")"
V_ALP_K="$(strip_ws "${IN_ALP_K:-$(read_val ALPACA_LIVE_KEY_ID)}")"
V_ALP_S="$(strip_ws "${IN_ALP_S:-$(read_val ALPACA_LIVE_SECRET_KEY)}")"

umask 0077
{
  printf '# PROVADIA Live-Venues Credentials & Public Non-Custodial Wallet Binding (chmod 0600, root:root)\n'
  printf 'SOLANA_PUBLIC_WALLET_ADDRESS=%s\n' "$V_SOL"
  printf 'EVM_777111_PUBLIC_WALLET_ADDRESS=%s\n' "$V_EVM"
  printf 'OKX_LIVE_API_KEY=%s\n' "$V_OKX_K"
  printf 'OKX_LIVE_API_SECRET=%s\n' "$V_OKX_S"
  printf 'OKX_LIVE_PASSPHRASE=%s\n' "$V_OKX_P"
  printf 'KUCOIN_LIVE_API_KEY=%s\n' "$V_KUC_K"
  printf 'KUCOIN_LIVE_API_SECRET=%s\n' "$V_KUC_S"
  printf 'KUCOIN_LIVE_PASSPHRASE=%s\n' "$V_KUC_P"
  printf 'OANDA_LIVE_ACCOUNT_ID=%s\n' "$V_OAN_ID"
  printf 'OANDA_LIVE_API_TOKEN=%s\n' "$V_OAN_TK"
  printf 'ALPACA_LIVE_KEY_ID=%s\n' "$V_ALP_K"
  printf 'ALPACA_LIVE_SECRET_KEY=%s\n' "$V_ALP_S"
} > "$ENV_FILE"
chown root:root "$ENV_FILE"
chmod 0600 "$ENV_FILE"

curl -fsS -X POST "http://127.0.0.1:4572/api/quant/v25/streams/reload-live-venues-local" >/dev/null 2>&1 || true
echo "LIVE-VENUES VAULT UPDATED ($ENV_FILE chmod 0600, 0 secrets printed). All streams remain in PAPER until flipped in UI."
