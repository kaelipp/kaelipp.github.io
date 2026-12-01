#!/usr/bin/env bash
# Builds the site, serves it locally, runs site-health-checker on every page, and fails on any high-priority finding.
# Usage: bash scripts/selfcheck.sh [path-to-site-health-checker]   (default: ../site-health-checker)
set -euo pipefail
cd "$(dirname "$0")/.."
CHECKER="${1:-../site-health-checker}"
PORT=8765

npx nuxt generate > /tmp/selfcheck-build.log 2>&1 || { echo "build failed; see /tmp/selfcheck-build.log"; exit 1; }
(cd .output/public && python3 -m http.server "$PORT" >/dev/null 2>&1) &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
sleep 1

PYTHONPATH="$CHECKER" python3 -m shc.cli "http://127.0.0.1:$PORT/" "http://127.0.0.1:$PORT/about/" "http://127.0.0.1:$PORT/projects/iot-pentester/" "http://127.0.0.1:$PORT/projects/server-room-internship/" "http://127.0.0.1:$PORT/projects/site-health-checker/" "http://127.0.0.1:$PORT/projects/wordpress-maintenance/" \
  --min-interval 0 --max-pages 8 --out selfcheck.md
cat selfcheck.md

if grep -q "^## High priority" selfcheck.md; then
  echo "selfcheck: FAIL (high-priority findings)"; exit 1
fi
echo "selfcheck: PASS (no high-priority findings)"
