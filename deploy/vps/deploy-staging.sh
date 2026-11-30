#!/usr/bin/env bash
# Deploys the staging website on the VPS — run it from anywhere inside the project folder:
#
#   bash deploy/vps/deploy-staging.sh
#
# Pulls the latest code, installs packages, applies database migrations, builds, and
# (re)starts the pm2 process "sarvamangal-staging" (deploy/vps/ecosystem.config.cjs).
# First-time setup (database, .env.local, Apache, HTTPS): deploy/vps/STAGING.md.
set -euo pipefail
cd "$(dirname "$0")/../.."

# Node 24 if nvm is installed (it doesn't change the Node other apps on this server use).
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "$HOME/.nvm/nvm.sh"
  nvm use 24 >/dev/null 2>&1 || nvm install 24
fi
node -e '
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 20 || (major === 20 && minor < 18)) {
    console.error(`Node ${process.version} is too old for this site: it needs 20.18 or newer (24 recommended). See STAGING.md.`);
    process.exit(1);
  }'

# Staging has its own pm2 (own home folder, own boot service "pm2-staging"), installed under
# Node 24. It never touches the pm2 the donation API runs under: that one uses another Node,
# and a `pm2 update` or `pm2 startup` from here could otherwise restart the live API on Node 24.
export PM2_HOME="$HOME/.pm2-staging"
command -v pm2 >/dev/null || npm install -g pm2

if [ ! -f .env.local ]; then
  echo "Missing .env.local — copy deploy/vps/env.staging.example to .env.local and fill it in (STAGING.md)." >&2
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
STAGING_NODE="$(command -v node)" pm2 startOrReload deploy/vps/ecosystem.config.cjs --update-env
pm2 save >/dev/null

echo "✓ Staging website deployed — https://staging.sarvamangaleducationtrust.org"
echo "  Logs: PM2_HOME=~/.pm2-staging pm2 logs sarvamangal-staging"
