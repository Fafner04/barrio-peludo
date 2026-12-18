#!/usr/bin/env bash
# Full quality gate: install, lint, typecheck, unit and e2e tests.
# Exits non-zero on the first failing step.
set -euo pipefail

cd "$(dirname "$0")/.."

step() {
  echo
  echo "==> $1"
}

step "Installing dependencies"
pnpm install --frozen-lockfile

step "Installing Playwright Chromium"
if [[ "${CI:-}" == "true" && "$(uname -s)" == "Linux" ]]; then
  pnpm exec playwright install --with-deps chromium
else
  pnpm exec playwright install chromium
fi

step "Lint"
pnpm run lint

step "Typecheck"
pnpm run typecheck

step "Unit tests"
pnpm test

step "E2E tests"
pnpm run test:e2e

echo
echo "All checks passed in ${SECONDS}s"
