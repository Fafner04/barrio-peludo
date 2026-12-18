#!/usr/bin/env bash
# Fails when a pull request touches tests/acceptance/ and its title
# does not start with "Aceptación #". Any other event passes.
#
# Env: EVENT_NAME, PR_TITLE, BASE_SHA, HEAD_SHA
set -euo pipefail

readonly PROTECTED_DIR="tests/acceptance/"
readonly REQUIRED_PREFIX="Aceptación #"

if [[ "${EVENT_NAME:-}" != "pull_request" ]]; then
  echo "Not a pull request (${EVENT_NAME:-unknown}); nothing to guard."
  exit 0
fi

# --no-renames: a file moved out of the protected dir must count as a change.
changed=$(git diff --name-only --no-renames "${BASE_SHA}...${HEAD_SHA}" -- "$PROTECTED_DIR")

if [[ -z "$changed" ]]; then
  echo "No changes under ${PROTECTED_DIR}."
  exit 0
fi

if [[ "${PR_TITLE:-}" == "${REQUIRED_PREFIX}"* ]]; then
  echo "Acceptance tests changed in an \"${REQUIRED_PREFIX}N\" PR; allowed."
  exit 0
fi

echo "::error::This PR modifies ${PROTECTED_DIR} but its title does not start with \"${REQUIRED_PREFIX}\"."
echo "Changed files:"
echo "$changed"
exit 1
