#!/usr/bin/env bash
# Instala el programa earshot en la versión revisada (commit fijo). Uso: instalar.sh [extras]   p. ej. instalar.sh listen,mcp
# Va en un entorno propio para no tocar los paquetes de Python del sistema.
set -euo pipefail
COMMIT=613c86743cc912c1dbbbf7a8c54ac472184b5b05
VENV="${EARSHOT_VENV:-$HOME/.local/share/earshot-venv}"
BIN="${EARSHOT_BIN:-$HOME/.local/bin}"
EXTRAS="${1:+[$1]}"
[ -x "$VENV/bin/python" ] || python3 -m venv "$VENV"
case ",${1:-}," in *,listen,*|*,all,*)
  "$VENV/bin/pip" install -q --disable-pip-version-check torch --index-url https://download.pytorch.org/whl/cpu ;;
esac
"$VENV/bin/pip" install -q --disable-pip-version-check "earshot$EXTRAS @ git+https://github.com/Leonxlnx/earshot@$COMMIT"
mkdir -p "$BIN"; ln -sf "$VENV/bin/earshot" "$BIN/earshot"
echo "listo: $BIN/earshot"
