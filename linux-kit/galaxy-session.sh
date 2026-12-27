#!/usr/bin/env bash
# Запускает Galaxy OS 26.12 в полноэкранном киоске: локальный сервер + Chromium.
# Переменные окружения:
#   GALAXY_ROOT    — папка с index.html (по умолчанию /opt/galaxy-os)
#   GALAXY_PORT    — порт локального сервера (по умолчанию 8787)
#   GALAXY_BROWSER — браузер вручную (по умолчанию ищется chromium/chrome)
set -euo pipefail

ROOT="${GALAXY_ROOT:-/opt/galaxy-os}"
PORT="${GALAXY_PORT:-8787}"
BROWSER="${GALAXY_BROWSER:-}"

if [ -z "$BROWSER" ]; then
  for c in chromium chromium-browser google-chrome google-chrome-stable; do
    if command -v "$c" >/dev/null 2>&1; then BROWSER="$c"; break; fi
  done
fi
[ -d "$ROOT" ] && [ -f "$ROOT/index.html" ] || { echo "galaxy-session: нет $ROOT/index.html" >&2; exit 1; }
[ -n "$BROWSER" ] || { echo "galaxy-session: не найден Chromium/Chrome (sudo apt install chromium)" >&2; exit 1; }

python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$ROOT" >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT

for _ in $(seq 1 50); do
  if (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null; then exec 3>&-; break; fi
  sleep 0.1
done

"$BROWSER" \
  --kiosk \
  --app="http://127.0.0.1:$PORT/" \
  --user-data-dir="$HOME/.config/galaxy-os/browser" \
  --no-first-run \
  --no-default-browser-check \
  --disable-features=Translate \
  --password-store=basic \
  --autoplay-policy=no-user-gesture-required \
  --overscroll-history-navigation=0 \
  || true
