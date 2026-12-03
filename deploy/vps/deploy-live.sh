#!/usr/bin/env bash
# Deploys the LIVE website on the VPS — run it from anywhere inside the live project folder
# (/var/www/sarvamangal-live):
#
#   bash deploy/vps/deploy-live.sh
#
# Pulls the latest code, installs packages, applies database migrations, builds, and
# (re)starts the pm2 process "sarvamangal-live" (deploy/vps/ecosystem.live.config.cjs).
# Deploy staging first and check it there: this updates the real site.
# First-time setup (database, .env.local, Apache, HTTPS, DNS): deploy/vps/LIVE.md.
set -euo pipefail
cd "$(dirname "$0")/../.."

# Node 24 through nvm (it doesn't change the Node the donation API uses).
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "$HOME/.nvm/nvm.sh"
  nvm use 24 >/dev/null 2>&1 || nvm install 24
fi
node -e '
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 20 || (major === 20 && minor < 18)) {
    console.error(`Node ${process.version} is too old for this site: it needs 20.18 or newer (24 recommended). See LIVE.md.`);
    process.exit(1);
  }'

# The Node 24 pm2 that staging set up (own home folder, boot service "pm2-staging"). Never the
# donation API's pm2: that one runs another Node, and a `pm2 update` or `pm2 startup` from here
# could restart the live API on Node 24.
export PM2_HOME="$HOME/.pm2-staging"
command -v pm2 >/dev/null || npm install -g pm2

if [ ! -f .env.local ]; then
  echo "Missing .env.local — copy deploy/vps/env.live.example to .env.local and fill it in (LIVE.md)." >&2
  exit 1
fi
if ! grep -q '^NEXT_PUBLIC_SITE_URL=https://sarvamangaleducationtrust.org$' .env.local; then
  echo "This doesn't look like the live folder: .env.local must say NEXT_PUBLIC_SITE_URL=https://sarvamangaleducationtrust.org" >&2
  exit 1
fi

echo "▸ Pulling the latest code"
git pull --ff-only

echo "▸ Installing packages"
npm ci

echo "▸ Applying database migrations"
NODE_ENV=production npm run migrate

echo "▸ Building"
npm run build

echo "▸ Starting / reloading the site"
LIVE_NODE="$(command -v node)" pm2 startOrReload deploy/vps/ecosystem.live.config.cjs --update-env
pm2 save >/dev/null

echo "✓ Live website deployed — https://sarvamangaleducationtrust.org"
echo "  Logs: PM2_HOME=~/.pm2-staging pm2 logs sarvamangal-live"
