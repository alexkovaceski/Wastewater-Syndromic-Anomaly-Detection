#!/usr/bin/env bash
#
# Sovereign Wastewater & Syndromic Surveillance Demo
# Start script for use directly or via systemd user service on alexs-g15.
#
# Usage:
#   ./scripts/start-demo.sh
#
# This script:
#   - Changes to the project root
#   - Ensures a production build exists
#   - Starts the Next.js production server (listens on 0.0.0.0:3003)
#
# For Tailscale access:
#   After the server is running, from the same machine run:
#     tailscale serve --bg 3003
#
# Then the site will be available at:
#   https://alexs-g15.<your-tailnet>.ts.net/
#
set -euo pipefail

# Figure out where the project root is (two levels up from this script)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "$PROJECT_ROOT"

echo "==> Sovereign Wastewater & Syndromic Demo"
echo "==> Host: $(hostname)"
echo "==> Project root: $PROJECT_ROOT"
echo "==> Started at: $(date -Iseconds)"

# Make sure we have a production build.
# Rebuild only if .next is missing or package.json is newer.
if [ ! -d ".next" ] || [ "package.json" -nt ".next/BUILD_ID" ] 2>/dev/null; then
  echo "==> Building production bundle..."
  npm ci --silent 2>/dev/null || npm install
  npm run build
else
  echo "==> Using existing production build"
fi

echo "==> Starting Next.js production server on port 3003..."
echo "==> Access via Tailscale: http://alexs-g15:3003"
echo "==> (After running 'tailscale serve --bg 3003' it will also be at the HTTPS MagicDNS URL)"

# Run in foreground. Systemd (or your terminal) will manage the process.
exec npm run start
