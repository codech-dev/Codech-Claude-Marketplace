#!/usr/bin/env bash
# Turn the optional password gate on (or off) for a protected share (codech-project-superpower ·
# recipes/protected-share-build.md). Adapted from codech-client-proposal scripts/add-password.sh, but it
# only sets Pages secrets: the gate already lives in the tracking middleware, so no second _middleware.js.
#
#   bash set-password.sh <pages-project> [username=client]   # you type the password (never invented by the agent)
#   bash set-password.sh <pages-project> --off               # remove the password (link-only protection)
#
# Secrets apply on the next deployment: re-run the share build with --deploy afterwards.
set -euo pipefail
PROJECT="${1:?usage: set-password.sh <pages-project> [username|--off]}"
if [[ "${2:-}" == "--off" ]]; then
  wrangler pages secret delete PROPOSAL_PASSWORD --project-name "$PROJECT"
  wrangler pages secret delete PROPOSAL_USERNAME --project-name "$PROJECT" || true
  echo "Password removed. Redeploy to apply."; exit 0
fi
USER_NAME="${2:-client}"
printf '%s' "$USER_NAME" | wrangler pages secret put PROPOSAL_USERNAME --project-name "$PROJECT"
echo "Type the password for '$USER_NAME' (input is hidden):"
wrangler pages secret put PROPOSAL_PASSWORD --project-name "$PROJECT"
echo "Password set. Redeploy (node share/tools/build.mjs --deploy), then send the client the link AND the password separately."
