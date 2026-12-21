#!/bin/bash
input=$(cat)

if echo "$input" | grep -q '"stop_hook_active": *true'; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR" || exit 2

if out=$( { pnpm run lint && pnpm run typecheck && pnpm exec vitest run; } 2>&1 ); then
  exit 0
fi

echo "$out" | tail -n 30 >&2
exit 2