#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
port=${ARENA_PORT:-8083}
export ARENA_URL="http://127.0.0.1:$port"
export CI=1 EXPO_NO_TELEMETRY=1
export EXPO_PUBLIC_SUPABASE_URL=https://workout-fixture.invalid EXPO_PUBLIC_SUPABASE_ANON_KEY=local-fixture-key
log=$(mktemp)
node ./node_modules/expo/bin/cli start --web --offline --port "$port" >"$log" 2>&1 &
metro=$!
trap 'kill "$metro" 2>/dev/null || true; if [[ ${KEEP_METRO_LOG:-0} == 1 ]]; then echo "Metro log: $log"; else rm -f "$log"; fi' EXIT
for ((i=0;i<60;i++)); do
    if curl -fsS "$ARENA_URL/status" >/dev/null 2>&1; then break; fi
    if ! kill -0 "$metro" 2>/dev/null; then cat "$log"; exit 1; fi
    sleep 1
done
if ! node tests/e2e/workout.cjs; then tail -80 "$log"; exit 1; fi
