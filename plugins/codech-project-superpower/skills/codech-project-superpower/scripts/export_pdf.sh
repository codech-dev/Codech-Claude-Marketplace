#!/usr/bin/env bash
# Export an A4 HTML (with @page rules) to PDF via headless Chrome, using a throwaway profile per run.
# Usage: bash scripts/export_pdf.sh Project_Proposal.html [Project_Proposal.pdf]
# Works in Git Bash on Windows, macOS and Linux. See recipes/pdf-export.md for the flags.
set -euo pipefail
IN="${1:?html file}"; OUT="${2:-${IN%.html}.pdf}"
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
                        [ -x "$CHROME" ] || CHROME="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
                        ABS="$(cd "$(dirname "$IN")" && pwd -W)/$(basename "$IN")"; OUTABS="$(cd "$(dirname "$OUT")" && pwd -W)/$(basename "$OUT")"
                        TMP="$(mktemp -d)"; PROFILE="$(cygpath -w "$TMP")"; URL="file:///${ABS// /%20}" ;;
  Darwin*) CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
           ABS="$(cd "$(dirname "$IN")" && pwd)/$(basename "$IN")"; OUTABS="$(cd "$(dirname "$OUT")" && pwd)/$(basename "$OUT")"
           TMP="$(mktemp -d)"; PROFILE="$TMP"; URL="file://${ABS// /%20}" ;;
  *) CHROME="$(command -v google-chrome || command -v chromium)"
     ABS="$(cd "$(dirname "$IN")" && pwd)/$(basename "$IN")"; OUTABS="$(cd "$(dirname "$OUT")" && pwd)/$(basename "$OUT")"
     TMP="$(mktemp -d)"; PROFILE="$TMP"; URL="file://${ABS// /%20}" ;;
esac
rm -f "$OUT"
"$CHROME" --headless=new --disable-gpu --user-data-dir="$PROFILE" --no-pdf-header-footer \
  --virtual-time-budget=20000 "--print-to-pdf=$OUTABS" "$URL" >/dev/null 2>&1 || true
rm -rf "$TMP"
[ -f "$OUT" ] && ls -la "$OUT" || { echo "FAIL: PDF not created"; exit 1; }
