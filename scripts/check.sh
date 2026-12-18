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
npm ci --no-audit --no-fund

step "Installing Playwright Chromium"
if [[ "${CI:-}" == "true" && "$(uname -s)" == "Linux" ]]; then
  npx playwright install --with-deps chromium
else
  npx playwright install chromium
fi

step "Lint"
npm run lint

step "Typecheck"
npm run typecheck

step "Unit tests"
npm test

step "E2E tests"
npm run test:e2e

echo
echo "All checks passed in ${SECONDS}s"
