#!/usr/bin/env bash
# Gera os PNGs 1080x1080 de cada post em criativos/png/.
# Uso: bash criativos/exportar.sh            (todos os nichos)
#      bash criativos/exportar.sh academia   (só um nicho)
set -e
cd "$(dirname "$0")"
PASTA="$(pwd -W 2>/dev/null || pwd)"
mkdir -p png

NAV="/c/Program Files/Google/Chrome/Application/chrome.exe"
[ -x "$NAV" ] || NAV="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"

NICHOS="${@:-academia salao barbearia fastfood restaurante dentistas}"
for nicho in $NICHOS; do
  for p in p1 p2 p3; do
    saida="$PASTA/png/$nicho-${p#p}.png"
    "$NAV" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
      --window-size=1080,1080 --virtual-time-budget=4000 \
      --screenshot="$saida" "file:///$PASTA/$nicho.html#$p" >/dev/null 2>&1
    echo "ok: png/$nicho-${p#p}.png"
  done
done
