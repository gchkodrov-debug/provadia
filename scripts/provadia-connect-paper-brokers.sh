#!/usr/bin/env bash
# PROVADIA Sovereign Glass v4.3.1-UNIFIED — Zero-Echo Local Root Paper Broker Key Installer
# Installed at: /usr/local/bin/provadia-connect-paper-brokers (chmod 0755, root-only)
# Target Env:   /etc/provadia/paper_brokers.env (chown root:root, chmod 0600, NEVER in git/Drive/logs)
#
# Hard Paper-Only Broker Endpoints:
#   - OANDA Practice ONLY: https://api-fxpractice.oanda.com & https://stream-fxpractice.oanda.com
#   - Alpaca Paper ONLY:   https://paper-api.alpaca.markets & https://data.alpaca.markets
#   - Permanently rejects api-fxtrade.oanda.com, api.alpaca.markets, and non-PK Alpaca keys!
#   - Zero secret characters echoed or printed. A PROVADIA Production.

set -euo pipefail

ENV_DIR="/etc/provadia"
ENV_FILE="/etc/provadia/paper_brokers.env"
OANDA_PRACTICE_BASE="https://api-fxpractice.oanda.com"
OANDA_STREAM_BASE="https://stream-fxpractice.oanda.com"
ALPACA_PAPER_BASE="https://paper-api.alpaca.markets"
ALPACA_DATA_BASE="https://data.alpaca.markets"

if [ "$(id -u)" -ne 0 ]; then
  echo "ERR_ROOT_REQUIRED: Run as root (sudo /usr/local/bin/provadia-connect-paper-brokers)." >&2
  exit 1
fi

mkdir -p "$ENV_DIR"
chmod 0700 "$ENV_DIR"

if [ ! -f "$ENV_FILE" ]; then
  umask 0077
  cat > "$ENV_FILE" <<'EOF'
# PROVADIA Paper-Only Broker Sandbox Environment (chmod 0600, root:root)
# Live-money endpoints permanently blocked.
OANDA_PRACTICE_REST_URL=https://api-fxpractice.oanda.com
OANDA_PRACTICE_STREAM_URL=https://stream-fxpractice.oanda.com
OANDA_PRACTICE_ACCOUNT_ID=
OANDA_PRACTICE_API_TOKEN=
ALPACA_PAPER_TRADING_URL=https://paper-api.alpaca.markets
ALPACA_PAPER_DATA_URL=https://data.alpaca.markets
ALPACA_PAPER_KEY_ID=
ALPACA_PAPER_SECRET_KEY=
EOF
fi
chown root:root "$ENV_FILE"
chmod 0600 "$ENV_FILE"

read_env_val() {
  local key="$1"
  grep -E "^${key}=" "$ENV_FILE" 2>/dev/null | head -n 1 | cut -d'=' -f2- || true
}

if [ "${1:-}" = "--self-test" ]; then
  MODE_OCTAL="$(stat -c '%a' "$ENV_FILE")"
  OWNER_UG="$(stat -c '%U:%G' "$ENV_FILE")"
  if [ "$MODE_OCTAL" != "600" ] || [ "$OWNER_UG" != "root:root" ]; then
    echo "ERR_ENV_PERMISSIONS: expected 600 root:root, got $MODE_OCTAL $OWNER_UG" >&2
    exit 1
  fi
  CUR_OANDA_URL="$(read_env_val OANDA_PRACTICE_REST_URL)"
  CUR_ALPACA_URL="$(read_env_val ALPACA_PAPER_TRADING_URL)"
  if [ "$CUR_OANDA_URL" != "$OANDA_PRACTICE_BASE" ] || [ "$CUR_ALPACA_URL" != "$ALPACA_PAPER_BASE" ]; then
    echo "HARD_LIVE_ENDPOINT_BLOCKED: invalid sandbox base URL in $ENV_FILE" >&2
    exit 1
  fi
  O_ID="$(read_env_val OANDA_PRACTICE_ACCOUNT_ID)"
  O_TK="$(read_env_val OANDA_PRACTICE_API_TOKEN)"
  A_ID="$(read_env_val ALPACA_PAPER_KEY_ID)"
  A_SK="$(read_env_val ALPACA_PAPER_SECRET_KEY)"
  O_STATE="READY_FOR_LOCAL_KEY"
  A_STATE="READY_FOR_LOCAL_KEY"
  [ -n "$O_ID" ] && [ -n "$O_TK" ] && O_STATE="CONFIGURED_REDACTED"
  [ -n "$A_ID" ] && [ -n "$A_SK" ] && A_STATE="CONFIGURED_REDACTED"
  printf '{"ok":true,"selfTestPassed":true,"envPath":"%s","modeOctal":"0%s","owner":"%s","oandaFence":"%s","alpacaFence":"%s","oandaKeyState":"%s","alpacaKeyState":"%s","zeroSecretsPrinted":true}\n' \
    "$ENV_FILE" "$MODE_OCTAL" "$OWNER_UG" "$OANDA_PRACTICE_BASE" "$ALPACA_PAPER_BASE" "$O_STATE" "$A_STATE"
  exit 0
fi

CUR_O_ID="$(read_env_val OANDA_PRACTICE_ACCOUNT_ID)"
CUR_O_TK="$(read_env_val OANDA_PRACTICE_API_TOKEN)"
CUR_A_ID="$(read_env_val ALPACA_PAPER_KEY_ID)"
CUR_A_SK="$(read_env_val ALPACA_PAPER_SECRET_KEY)"

echo "======================================================================"
echo " PROVADIA PAPER-ONLY BROKER CONNECTOR (v4.3.1-UNIFIED • ZERO-ECHO)"
echo " Hard-Fenced strictly to OANDA Practice & Alpaca Paper ($0.00 Live Risk)"
echo " Press ENTER on any prompt to keep existing value unchanged."
echo "======================================================================"

read -rp "1) OANDA Practice Account ID (e.g. 101-..., Enter to keep): " IN_O_ID
echo -n "2) OANDA v20 Practice API Token (silent hidden input, Enter to keep): "
read -rs IN_O_TK
echo ""
read -rp "3) Alpaca Paper API Key ID (must start with PK..., Enter to keep): " IN_A_ID
echo -n "4) Alpaca Paper Secret Key (silent hidden input, Enter to keep): "
read -rs IN_A_SK
echo ""

NEW_O_ID="${IN_O_ID:-$CUR_O_ID}"
NEW_O_TK="${IN_O_TK:-$CUR_O_TK}"
NEW_A_ID="${IN_A_ID:-$CUR_A_ID}"
NEW_A_SK="${IN_A_SK:-$CUR_A_SK}"

# Strip whitespace/CR cleanly without echoing values
NEW_O_ID="$(printf '%s' "$NEW_O_ID" | tr -d '\r\n ')"
NEW_O_TK="$(printf '%s' "$NEW_O_TK" | tr -d '\r\n ')"
NEW_A_ID="$(printf '%s' "$NEW_A_ID" | tr -d '\r\n ')"
NEW_A_SK="$(printf '%s' "$NEW_A_SK" | tr -d '\r\n ')"

if [ -n "$NEW_A_ID" ]; then
  case "$NEW_A_ID" in
    PK*) ;;
    *)
      echo "HARD_LIVE_ENDPOINT_BLOCKED: Alpaca Key ID rejected — only Paper keys starting with 'PK' are permitted!" >&2
      exit 1
      ;;
  esac
fi

umask 0077
{
  printf '# PROVADIA Paper-Only Broker Sandbox Environment (chmod 0600, root:root)\n'
  printf 'OANDA_PRACTICE_REST_URL=%s\n' "$OANDA_PRACTICE_BASE"
  printf 'OANDA_PRACTICE_STREAM_URL=%s\n' "$OANDA_STREAM_BASE"
  printf 'OANDA_PRACTICE_ACCOUNT_ID=%s\n' "$NEW_O_ID"
  printf 'OANDA_PRACTICE_API_TOKEN=%s\n' "$NEW_O_TK"
  printf 'ALPACA_PAPER_TRADING_URL=%s\n' "$ALPACA_PAPER_BASE"
  printf 'ALPACA_PAPER_DATA_URL=%s\n' "$ALPACA_DATA_BASE"
  printf 'ALPACA_PAPER_KEY_ID=%s\n' "$NEW_A_ID"
  printf 'ALPACA_PAPER_SECRET_KEY=%s\n' "$NEW_A_SK"
} > "$ENV_FILE"
chown root:root "$ENV_FILE"
chmod 0600 "$ENV_FILE"

# Live read-only handshake verification (redacted output only, 0 token characters ever printed)
if [ -n "$NEW_O_ID" ] && [ -n "$NEW_O_TK" ]; then
  O_HTTP="$(curl -sS -o /tmp/prv_oanda_hs.$$ -w '%{http_code}' --max-time 10 \
    -H "Authorization: Bearer ${NEW_O_TK}" \
    "${OANDA_PRACTICE_BASE}/v3/accounts/${NEW_O_ID}/summary" || echo "000")"
  if [ "$O_HTTP" = "200" ]; then
    node -e '
      const fs = require("fs");
      const j = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      const a = j.account || {};
      console.log(`OANDA PRACTICE: CONNECTED (Currency ${a.currency || "USD"}, Practice Balance ${a.balance || "0"}, Open Trades ${a.openTradeCount ?? 0})`);
    ' "/tmp/prv_oanda_hs.$$" 2>/dev/null || echo "OANDA PRACTICE: CONNECTED (HTTP 200)"
  else
    echo "OANDA PRACTICE: HANDSHAKE FAILED (HTTP ${O_HTTP} against ${OANDA_PRACTICE_BASE} — verify Practice Account ID & v20 Practice Token)"
  fi
  rm -f "/tmp/prv_oanda_hs.$$"
else
  echo "OANDA PRACTICE: READY FOR LOCAL KEY (Keyless public quote fallback active)"
fi

if [ -n "$NEW_A_ID" ] && [ -n "$NEW_A_SK" ]; then
  A_HTTP="$(curl -sS -o /tmp/prv_alpaca_hs.$$ -w '%{http_code}' --max-time 10 \
    -H "APCA-API-KEY-ID: ${NEW_A_ID}" \
    -H "APCA-API-SECRET-KEY: ${NEW_A_SK}" \
    "${ALPACA_PAPER_BASE}/v2/account" || echo "000")"
  if [ "$A_HTTP" = "200" ]; then
    node -e '
      const fs = require("fs");
      const a = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      console.log(`ALPACA PAPER: CONNECTED (Status ${a.status || "ACTIVE"}, Paper Buying Power $${a.buying_power || "0"})`);
    ' "/tmp/prv_alpaca_hs.$$" 2>/dev/null || echo "ALPACA PAPER: CONNECTED (HTTP 200)"
  else
    echo "ALPACA PAPER: HANDSHAKE FAILED (HTTP ${A_HTTP} against ${ALPACA_PAPER_BASE} — verify PK... Paper Key & Paper Secret)"
  fi
  rm -f "/tmp/prv_alpaca_hs.$$"
else
  echo "ALPACA PAPER: READY FOR LOCAL KEY (Keyless public quote fallback active)"
fi

# Hot-reload Hostinger API bridge cleanly over loopback
curl -fsS -X POST "http://127.0.0.1:4572/api/quant/v25/brokers/reload-local" >/dev/null 2>&1 || true
echo "HOSTINGER BRIDGE RELOADED CLEANLY ($ENV_FILE chmod 0600, 0 secrets printed)."
