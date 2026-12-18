#!/usr/bin/env bash
# Fast gate on every Claude Code stop: lint, typecheck and unit tests.
# Full install + e2e stay in scripts/check.sh, which CI runs.
set -uo pipefail
cd "$CLAUDE_PROJECT_DIR" || exit 2

# Claude Code sets stop_hook_active when this hook already blocked once;
# letting the agent stop here prevents an endless fix-and-retry loop.
if grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

log=$(mktemp)
trap 'rm -f "$log"' EXIT

if pnpm run lint >"$log" 2>&1 && pnpm run typecheck >>"$log" 2>&1 && pnpm test >>"$log" 2>&1; then
  exit 0
fi

echo "Fast checks failed (lint, typecheck, unit). Last 30 lines:" >&2
tail -n 30 "$log" >&2
exit 2
