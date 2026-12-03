/**
 * pm2 process for the LIVE website on the VPS (see deploy/vps/LIVE.md).
 * Started and reloaded by deploy/vps/deploy-live.sh — not by hand. It runs in the Node 24 pm2
 * that staging set up (PM2_HOME=~/.pm2-staging, boot service "pm2-staging"), never the one the
 * donation API uses.
 *
 * One process (fork mode), on purpose: the CMS's "use cache" entries live in this process's
 * memory, and saving in /admin clears them here. Several processes would each keep their own
 * copy, and a save would only refresh one of them.
 */
module.exports = {
  apps: [
    {
      name: "sarvamangal-live",
      // The project folder: this file sits in <project>/deploy/vps.
      cwd: __dirname.replace(/[\\/]deploy[\\/]vps$/, ""),
      script: "node_modules/next/dist/bin/next",
      // Only Apache talks to it (127.0.0.1); the public reaches it as https://sarvamangaleducationtrust.org
      args: `start -p ${process.env.LIVE_PORT || 3300} -H 127.0.0.1`,
      // deploy-live.sh passes the Node it built with (Node 24 via nvm).
      interpreter: process.env.LIVE_NODE || "node",
      exec_mode: "fork",
      instances: 1,
      max_memory_restart: "1G",
      env: { NODE_ENV: "production" },
    },
  ],
};
