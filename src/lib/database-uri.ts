/**
 * The database this deployment uses; "" = none, and the site runs on its built-in seed content.
 *
 * - DATABASE_URI wherever it's set (local dev: .env.local).
 *     postgres://…     → Postgres
 *     file:./local.db  → SQLite, for local dev without Postgres
 * - On Vercel's production deployment, when DATABASE_URI isn't set: the Neon integration's
 *   pooled address — DATABASE_URL, or <prefix>DATABASE_URL when the database was connected with a
 *   custom prefix (e.g. DATABASE_URL_DATABASE_URL, seen Nov 2026). Only there: a preview
 *   deployment never touches that database.
 *
 * Read by payload.config.ts, the content source, the enquiry forms and scripts/vercel-build.mjs
 * (which runs migrations) — keep them all on this. Plain JS syntax: Node imports it directly.
 */
function neonPooledUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  // Exactly one match, or none — never guess between two databases.
  const [only, ...others] = Object.keys(process.env).filter((name) => name.endsWith("_DATABASE_URL"));
  return only && others.length === 0 ? (process.env[only] ?? "") : "";
}

export const databaseUri =
  process.env.DATABASE_URI || (process.env.VERCEL_ENV === "production" ? neonPooledUrl() : "") || "";
