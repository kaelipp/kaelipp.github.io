#!/usr/bin/env bash
# Builds the site, serves it locally, runs site-health-checker on every page, and fails on any high-priority finding.
# Usage: bash scripts/selfcheck.sh [path-to-site-health-checker]   (default: ../site-health-checker)
# Python: the checker's own virtual environment (<checker>/.venv) is used when it exists, otherwise python3.
#         To use another Python, set PYTHON, for example: PYTHON=/usr/bin/python3 bash scripts/selfcheck.sh
set -euo pipefail
cd "$(dirname "$0")/.."
CHECKER="${1:-../site-health-checker}"
PORT=8765

# Pick the Python that has the checker's packages. Windows keeps a venv's Python in Scripts/, Linux and macOS in bin/.
if [ -n "${PYTHON:-}" ]; then
  PY="$PYTHON"
elif [ -x "$CHECKER/.venv/Scripts/python.exe" ]; then
  PY="$CHECKER/.venv/Scripts/python.exe"
elif [ -x "$CHECKER/.venv/bin/python" ]; then
  PY="$CHECKER/.venv/bin/python"
else
  PY=python3
fi
echo "selfcheck: using $PY"

npx nuxt generate > /tmp/selfcheck-build.log 2>&1 || { echo "build failed; see /tmp/selfcheck-build.log"; exit 1; }

# The server is started directly, not inside a subshell, so $! is the server's own process ID and the cleanup stops it.
# --directory serves the built site without a cd; --bind 127.0.0.1 keeps it reachable from this computer only.
"$PY" -m http.server "$PORT" --bind 127.0.0.1 --directory .output/public >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
sleep 1

PYTHONPATH="$CHECKER" "$PY" -m shc.cli "http://127.0.0.1:$PORT/" "http://127.0.0.1:$PORT/about/" "http://127.0.0.1:$PORT/projects/iot-pentester/" "http://127.0.0.1:$PORT/projects/server-room-internship/" "http://127.0.0.1:$PORT/projects/site-health-checker/" "http://127.0.0.1:$PORT/projects/wordpress-maintenance/" \
  --min-interval 0 --max-pages 8 --out selfcheck.md
cat selfcheck.md

if grep -q "^## High priority" selfcheck.md; then
  echo "selfcheck: FAIL (high-priority findings)"; exit 1
fi
echo "selfcheck: PASS (no high-priority findings)"
