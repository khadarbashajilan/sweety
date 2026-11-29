#!/usr/bin/env bash
# Refuse to commit .env files. Only .env.example is allowed.
set -euo pipefail

blocked=$(git diff --cached --name-only --diff-filter=ACMR |
  grep -E '(^|/)\.env(\..+)?$' | grep -vE '(^|/)\.env\.example$' || true)

if [ -n "$blocked" ]; then
  echo "Refusing to commit environment files:" >&2
  echo "$blocked" >&2
  exit 1
fi
