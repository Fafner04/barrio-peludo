#!/usr/bin/env bash
# Fails when a pull request changes or deletes files under tests/acceptance/
# (relative to dev) and those files differ from the approved tag
# acceptance-N, where N comes from "Closes #N" in the PR body.
#
# Only the files the PR touches are compared, never the whole folder: a
# ticket branch that brings in acceptance tests merged from another ticket
# must not fail for them.
#
# Env: PR_BODY, HEAD_SHA, DEV_REF (default origin/dev)
set -euo pipefail

readonly PROTECTED_DIR="tests/acceptance/"
readonly DEV_REF="${DEV_REF:-origin/dev}"

# Three-dot diff: only what the PR changed since it diverged from dev.
# --no-renames: a file moved out of the protected dir counts as a deletion.
mapfile -t changed < <(git diff --name-only --no-renames "${DEV_REF}...${HEAD_SHA}" -- "$PROTECTED_DIR")

if [[ ${#changed[@]} -eq 0 ]]; then
  echo "No changes under ${PROTECTED_DIR} relative to ${DEV_REF}."
  exit 0
fi

echo "Acceptance files touched by this PR:"
printf '  %s\n' "${changed[@]}"

issue=$(printf '%s' "${PR_BODY:-}" | grep -oiE 'closes #[0-9]+' | head -n1 | grep -oE '[0-9]+' || true)
if [[ -z "$issue" ]]; then
  echo "::error::This PR touches ${PROTECTED_DIR} but its body has no \"Closes #N\"."
  exit 1
fi

tag="acceptance-${issue}"
if ! git rev-parse -q --verify "refs/tags/${tag}^{commit}" >/dev/null; then
  echo "::error::Tag ${tag} does not exist: the acceptance tests of #${issue} are not approved."
  exit 1
fi

mapfile -t differing < <(git diff --name-only --no-renames "$tag" "$HEAD_SHA" -- "${changed[@]}")
if [[ ${#differing[@]} -gt 0 ]]; then
  echo "::error::These acceptance files differ from tag ${tag}:"
  printf '  %s\n' "${differing[@]}"
  exit 1
fi

echo "All touched acceptance files match ${tag}."
