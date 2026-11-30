/**
 * pm2 process for the staging website on the VPS (see deploy/vps/STAGING.md).
 * Started and reloaded by deploy/vps/deploy-staging.sh — not by hand. It runs in staging's own
 * pm2 (PM2_HOME=~/.pm2-staging), never the one the donation API uses.
 *
 * One process (fork mode), on purpose: the CMS's "use cache" entries live in this process's
 * memory, and saving in /admin clears them here. Several processes would each keep their own
 * copy, and a save would only refresh one of them.
 */
module.exports = {
  apps: [
    {
      name: "sarvamangal-staging",
      // The project folder: this file sits in <project>/deploy/vps.
      cwd: __dirname.replace(/[\\/]deploy[\\/]vps$/, ""),
      script: "node_modules/next/dist/bin/next",
      // Only Apache talks to it (127.0.0.1); the public reaches it as https://staging.…
      args: `start -p ${process.env.STAGING_PORT || 3200} -H 127.0.0.1`,
      // deploy-staging.sh passes the Node it built with (Node 24 via nvm when installed).
      interpreter: process.env.STAGING_NODE || "node",
      exec_mode: "fork",
      instances: 1,
      max_memory_restart: "1G",
      env: { NODE_ENV: "production" },
    },
  ],
};
