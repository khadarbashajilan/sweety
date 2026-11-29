#!/usr/bin/env bash
# Lint and type check each app that exists.
set -euo pipefail
cd "$(dirname "$0")/.."

for app in server client; do
  [ -f "$app/package.json" ] || continue
  if [ ! -d "$app/node_modules" ]; then
    echo "check: run 'npm install' in $app/ first" >&2
    exit 1
  fi
  echo "check: $app"
  (cd "$app" && npm run --silent lint && npm run --silent typecheck)
done
