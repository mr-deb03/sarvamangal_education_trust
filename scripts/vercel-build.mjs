/**
 * Vercel's build command (vercel.json): `payload migrate` when this deployment has a database,
 * then `next build`. The database is found exactly as the site finds it (src/lib/database-uri.ts,
 * imported directly — Node 24 runs TypeScript files). Previews have none, so they just build.
 */
import { spawnSync } from "node:child_process";

import { databaseUri } from "../src/lib/database-uri.ts";

function run(script) {
  const result = spawnSync("npm", ["run", script], { stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (databaseUri) {
  console.log("Database found — applying migrations first.");
  run("migrate");
} else {
  console.log("No database for this deployment — building with the built-in content.");
}
run("build");
