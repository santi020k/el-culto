#!/usr/bin/env bash
set -euo pipefail

# Later documentation changes are safe. A new website build must supersede a queued run or retry.
git fetch --no-tags --depth=1 origin refs/heads/main
if ! git diff --exit-code --name-only "${GITHUB_SHA:?Missing workflow revision}" FETCH_HEAD -- \
  apps/web packages package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json .node-version \
  .github/workflows/deploy-web.yml quality.yml .quality-version; then
  echo "Cannot verify the same website inputs on main. Deploy the latest website revision." >&2
  exit 1
fi
