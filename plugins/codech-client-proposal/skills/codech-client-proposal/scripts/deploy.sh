#!/bin/bash
# Deploy a proposal to Cloudflare Pages.
#
# Usage:
#   ./deploy.sh PROPOSAL_FILE PROJECT_NAME [--create]
#
# Example:
#   ./deploy.sh "Client Name Proposal.html" client-proposal
#   ./deploy.sh "Client Name Proposal.html" client-proposal --create   # first deploy
#
# Assumes:
#   - wrangler is installed and authenticated
#   - codech-logo.png exists in the same folder as PROPOSAL_FILE
#   - og-image.jpg and favicon.png exist (REQUIRED; scripts/render-share-image.mjs)
#   - screenshots/ folder (if any) exists in the same folder
#
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "usage: $0 PROPOSAL_FILE PROJECT_NAME [--create]"
  exit 1
fi

PROPOSAL_FILE="$1"
PROJECT_NAME="$2"
CREATE_FLAG="${3:-}"

if [[ ! -f "$PROPOSAL_FILE" ]]; then
  echo "error: proposal file not found: $PROPOSAL_FILE"
  exit 1
fi

# Create deploy folder
mkdir -p _deploy/screenshots

# Copy proposal as index.html
cp "$PROPOSAL_FILE" _deploy/index.html

# Copy Codech logo
if [[ -f "codech-logo.png" ]]; then
  cp codech-logo.png _deploy/
else
  echo "warning: codech-logo.png not found in current directory — closing section will 404"
fi

# REQUIRED: share image + favicon (references/share-image.md)
for f in og-image.jpg favicon.png; do
  if [[ -f "$f" ]]; then
    cp "$f" _deploy/
  else
    echo "error: $f not found. Render it first: node scripts/render-share-image.mjs og --out=."
    exit 1
  fi
done
OG_BYTES=$(wc -c < og-image.jpg)
if (( OG_BYTES >= 307200 )); then
  echo "warning: og-image.jpg is $((OG_BYTES / 1024)) KB; WhatsApp may drop previews over 300 KB"
fi
if ! grep -q 'property="og:image" content="https://' _deploy/index.html; then
  echo "error: index.html has no absolute og:image meta tag. Add the REQUIRED share block from assets/proposal-skeleton.html."
  exit 1
fi

# Copy screenshots if folder exists
if [[ -d "screenshots" ]]; then
  cp screenshots/*.png _deploy/screenshots/ 2>/dev/null || echo "  (no screenshots to copy)"
fi

# Create project on first deploy
if [[ "$CREATE_FLAG" == "--create" ]]; then
  echo "→ creating Cloudflare Pages project: $PROJECT_NAME"
  wrangler pages project create "$PROJECT_NAME" --production-branch=main
fi

# Deploy
echo "→ deploying _deploy/ to $PROJECT_NAME"
wrangler pages deploy _deploy \
  --project-name="$PROJECT_NAME" \
  --branch=main \
  --commit-dirty=true

echo ""
echo "✨ Production URL: https://$PROJECT_NAME.pages.dev"
echo "   Link previews are cached per URL. If an older preview was already shared, send https://$PROJECT_NAME.pages.dev/?v=2"
