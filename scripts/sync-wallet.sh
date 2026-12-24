#!/usr/bin/env bash
# Build the wallet from a checkout of the main repo and copy it into public/app, where the
# site serves it. The wallet's relay calls go to this site's /api/relay, and on load it asks
# /api/heal whether testnet was reset (see lib/heal.ts).
#
#   scripts/sync-wallet.sh [path-to-qustody-checkout]   (default: ../qustody)
set -euo pipefail
cd "$(dirname "$0")/.."
src="${1:-../qustody}/wallet"
[ -f "$src/package.json" ] || { echo "no wallet at $src" >&2; exit 1; }

(cd "$src" && pnpm install --frozen-lockfile >/dev/null && VITE_RELAY_PATH=/api/relay VITE_HEAL_PATH=/api/heal pnpm exec vite build --base /app/ --outDir dist-site --emptyOutDir >/dev/null)
rm -rf public/app
cp -R "$src/dist-site" public/app
rm -rf "$src/dist-site"
# Vercel Web Analytics for the hosted copy only. It is added here rather than in the wallet
# itself, so the wallet that ./demo.sh serves on localhost does not ask for a script it lacks.
sed -i.bak 's#</head>#  <script defer src="/_vercel/insights/script.js"></script>\n  </head>#' public/app/index.html && rm public/app/index.html.bak
echo "wallet synced from $(cd "$src/.." && git rev-parse --short HEAD)"
