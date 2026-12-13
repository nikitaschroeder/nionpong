#!/usr/bin/env bash
# Starts the built app and checks that it answers. Usage: build/smoke.sh <binary>
set -euo pipefail

app=${1:?usage: build/smoke.sh <binary>}
"$app" &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT

for path in / /api/game-modes; do
  curl --fail --silent --show-error --output /dev/null \
    --retry 30 --retry-delay 1 --retry-connrefused "http://localhost:5280$path"
done
# Fails if something else answered and the app itself did not stay up.
kill -0 "$pid"
