/**
 * Puts this computer's website content on Vercel, in one go:   npm run copy-to-vercel
 *
 * It asks for three things from the Vercel dashboard (DEPLOY.md):
 *   1. DATABASE_URL_UNPOOLED   } the website project → Settings → Environment Variables
 *   2. BLOB_READ_WRITE_TOKEN   }   (added when the Neon database and the Blob store were connected)
 *   3. the donation app's address, e.g. https://donation-sarvamangal.vercel.app
 *
 * Then it:
 *   - copies the local database (DATABASE_URI in .env.local) into Neon (pg_dump → pg_restore)
 *     and checks the copy has the same numbers of photos, camps and users;
 *   - points the copy's Donate buttons at the donation app;
 *   - uploads the photos in media/ to the Blob store (src/payload/scripts/upload-media.ts);
 *   - prints the PAYLOAD_SECRET to add in Vercel.
 *
 * Safe to run again. It never copies over a database that already has other content (so it
 * can't wipe edits made on Vercel); when the copy is already there it just finishes the photos.
 * The dump file is deleted straight after use — it contains the admin accounts.
 */
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import dns from "node:dns/promises";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";

const isWindows = process.platform === "win32";

function stop(message) {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}
const step = (message) => console.log(`\n▸ ${message}`);

// ── This computer's database ────────────────────────────────────────────────
try {
  process.loadEnvFile(".env.local");
} catch {
  stop("No .env.local here — run this from the Sarvamangal folder.");
}
const localUrl = process.env.DATABASE_URI ?? "";
if (!/^postgres(ql)?:\/\//.test(localUrl)) {
  stop("DATABASE_URI in .env.local must be your local Postgres database (postgres://…).");
}

// ── Postgres's command-line tools (pg_dump, pg_restore, psql) ───────────────
function findPgBin() {
  const found = spawnSync(isWindows ? "where" : "which", ["pg_dump"], { encoding: "utf8" });
  if (found.status === 0 && found.stdout.trim()) return path.dirname(found.stdout.split(/\r?\n/)[0].trim());
  const root = "C:\\Program Files\\PostgreSQL";
  const versions = fs.existsSync(root)
    ? fs
        .readdirSync(root)
        .filter((v) => fs.existsSync(path.join(root, v, "bin", "pg_dump.exe")))
        .sort((a, b) => Number(b) - Number(a))
    : [];
  if (versions.length) return path.join(root, versions[0], "bin");
  return stop("Can't find pg_dump. Install PostgreSQL's command-line tools, or add their folder to PATH.");
}
const pgBin = findPgBin();
const tool = (name) => path.join(pgBin, isWindows ? `${name}.exe` : name);

/** One value from a query. */
function query(url, sql) {
  const r = spawnSync(tool("psql"), ["-X", "-q", "-t", "-A", "-v", "ON_ERROR_STOP=1", "-d", url, "-c", sql], {
    encoding: "utf8",
  });
  if (r.status !== 0) stop(`A database query failed:\n${(r.stderr || r.stdout).trim()}`);
  return r.stdout.trim();
}

const databaseKey = (url) => {
  try {
    const u = new URL(url);
    return `${u.hostname}:${u.port || "5432"}${u.pathname}`;
  } catch {
    return url;
  }
};

/** Accepts a bare value or a pasted line like KEY="value". */
const pasted = (answer) =>
  answer
    .trim()
    .replace(/^[A-Z_]+\s*=\s*/, "")
    .replace(/^["']|["']$/g, "")
    .trim();

// ── The three answers ───────────────────────────────────────────────────────
console.log(`
Copies this computer's website — content, admin accounts and photos — to Vercel.
First create the Vercel project and connect a Neon database and a Blob store to it (DEPLOY.md).`);

// Answers are read from a queue of lines, so pasting several at once loses none.
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: false });
const lines = rl[Symbol.asyncIterator]();
async function ask(prompt) {
  process.stdout.write(prompt);
  const { value, done } = await lines.next();
  return done ? "" : pasted(value);
}
const targetUrl = await ask(
  "\n1. Neon database: DATABASE_URL_UNPOOLED (with a prefix, it ends in …DATABASE_URL_UNPOOLED)\n   (Vercel → the website project → Settings → Environment Variables → reveal → copy)\n> ",
);
const token = await ask(
  "\n2. Blob store: BLOB_READ_WRITE_TOKEN\n   (same page → BLOB_READ_WRITE_TOKEN → reveal → copy). Press Enter to skip the photos for now.\n> ",
);
const donateAnswer = await ask(
  "\n3. Donation app address on Vercel, e.g. https://donation-sarvamangal.vercel.app\n   Press Enter to leave the Donate buttons as they are.\n> ",
);
rl.close();

if (!/^postgres(ql)?:\/\//.test(targetUrl)) stop("That isn't a database address — it starts with postgres://.");
if (/-pooler\./.test(targetUrl)) stop("That's the pooled address. Paste DATABASE_URL_UNPOOLED (the one without “-pooler”).");
if (databaseKey(targetUrl) === databaseKey(localUrl)) stop("That's this computer's database. Paste the Neon one.");
if (token && !/^vercel_blob_rw_[a-z\d]+_[a-z\d]+$/i.test(token)) stop("That isn't a Blob token — it starts with vercel_blob_rw_.");
let donateUrl = "";
if (donateAnswer) {
  try {
    const u = new URL(donateAnswer);
    if (u.protocol !== "https:") throw new Error("not https");
    donateUrl = `${u.origin}/`;
  } catch {
    stop("The donation app address must be a full https:// address.");
  }
}

// ── Can this computer find Neon? ────────────────────────────────────────────
// Some home routers / internet providers refuse to look up *.neon.tech names ("DNS operation
// refused", seen on a 192.168.29.1 router, Nov 2026). Then ask Google / Cloudflare DNS instead and
// connect to that address directly: libpq's `hostaddr` sets where to connect, while `host` still
// names the server for TLS — Neon needs that name (SNI) to find the database.
async function reachable(url) {
  const u = new URL(url);
  try {
    await dns.lookup(u.hostname);
    return url;
  } catch {
    const resolver = new dns.Resolver();
    resolver.setServers(["8.8.8.8", "1.1.1.1"]);
    let ip;
    try {
      [ip] = await resolver.resolve4(u.hostname);
    } catch {
      return stop(`Can't find ${u.hostname} — check the address you pasted, and your internet connection.`);
    }
    console.log(`\n  This computer's DNS won't look up ${u.hostname};\n  using the address from Google/Cloudflare DNS instead (${ip}).`);
    u.searchParams.set("hostaddr", ip);
    return u.toString();
  }
}
const target = await reachable(targetUrl);

// ── 1. The database ─────────────────────────────────────────────────────────
const COUNTS = "SELECT concat_ws(' / ', (SELECT count(*) FROM media), (SELECT count(*) FROM events), (SELECT count(*) FROM users))";
step("Checking the Neon database");
const localCounts = query(localUrl, COUNTS);
const alreadyHasSite = query(target, "SELECT to_regclass('public.media') IS NOT NULL") === "t";

let copyNeeded = !alreadyHasSite;
if (alreadyHasSite) {
  const there = query(target, COUNTS);
  if (there === localCounts) {
    console.log(`  Already copied (photos / camps / users: ${there}) — going straight to the photos.`);
  } else if (there === "0 / 0 / 0") {
    // A deploy ran the migrations before this copy: the tables exist but hold nothing — no photo,
    // no camp, and no admin account, so nobody has signed in or edited anything. Safe to clear.
    console.log("  It has the website's tables but nothing in them (a deploy ran first) — clearing them for the copy.");
    query(target, "DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    copyNeeded = true;
  } else {
    stop(
      `That database already has other content (photos / camps / users: ${there} there, ${localCounts} here).\n` +
        "  It may hold edits made on Vercel, so nothing was copied. To start over, empty it first —\n" +
        "  Neon's SQL editor: DROP SCHEMA public CASCADE; CREATE SCHEMA public;",
    );
  }
}

if (copyNeeded) {
  // Deleted on every path below (process.exit skips `finally`): it contains the admin accounts.
  const dumpFile = path.join(os.tmpdir(), `sarvamangal-${Date.now()}.dump`);
  const removeDump = () => fs.rmSync(dumpFile, { force: true });

  step("Copying the database — reading this computer's");
  const dump = spawnSync(
    tool("pg_dump"),
    // payload_migrations stays behind: the baseline migration records itself on the first deploy.
    ["--format=custom", "--no-owner", "--no-privileges", "--exclude-table-data=payload_migrations", "--file", dumpFile, "--dbname", localUrl],
    { stdio: "inherit" },
  );
  if (dump.status !== 0) {
    removeDump();
    stop("pg_dump failed (see above).");
  }

  step("Copying the database — writing it to Neon (a note that schema \"public\" already exists is normal)");
  spawnSync(tool("pg_restore"), ["--no-owner", "--no-privileges", "--dbname", target, dumpFile], { stdio: "inherit" });
  removeDump();

  const copied = query(target, COUNTS);
  if (copied !== localCounts) {
    stop(
      `The copy isn't complete (photos / camps / users: ${copied} in Neon, ${localCounts} here) — see the messages above.\n` +
        "  Empty the Neon database (SQL editor: DROP SCHEMA public CASCADE; CREATE SCHEMA public;) and run this again.",
    );
  }
  console.log(`  ✓ Copied — photos / camps / users: ${copied}`);
}

if (donateUrl) {
  query(target, `UPDATE site_settings SET donate_url = '${donateUrl.replace(/'/g, "''")}'`);
  console.log(`  ✓ Donate buttons now go to ${donateUrl}`);
}

// ── 2. The photos ───────────────────────────────────────────────────────────
if (token) {
  step("Uploading the photos to the Blob store");
  const upload = spawnSync(process.execPath, [path.join("node_modules", "payload", "bin.js"), "run", "src/payload/scripts/upload-media.ts"], {
    stdio: "inherit",
    // Only this upload sees the token — never put it in .env.local.
    env: { ...process.env, BLOB_READ_WRITE_TOKEN: token },
  });
  if (upload.status !== 0) stop("Some photos didn't upload (see above). Run `npm run copy-to-vercel` again — it carries on where it stopped.");
} else {
  console.log("\n  Photos skipped — run this again with the Blob token to upload them.");
}

// ── 3. What's left in Vercel ────────────────────────────────────────────────
console.log(`
✓ Done. Last step, in Vercel → the website project → Settings → Environment Variables:

    PAYLOAD_SECRET = ${crypto.randomBytes(32).toString("hex")}

  Add it for Production (keep the one you have if you added it before), then
  Deployments → … → Redeploy.
`);
process.exit(0);
