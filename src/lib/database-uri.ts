/**
 * The database this deployment uses; "" = none, and the site runs on its built-in seed content.
 *
 * - DATABASE_URI wherever it's set (local dev: .env.local).
 *     postgres://…     → Postgres
 *     file:./local.db  → SQLite, for local dev without Postgres
 * - On Vercel's production deployment, the Neon integration's DATABASE_URL (pooled) when
 *   DATABASE_URI isn't set. Only there: a preview deployment never touches that database.
 *
 * Read by payload.config.ts, the content source and the enquiry forms — keep them on this.
 */
export const databaseUri =
  process.env.DATABASE_URI || (process.env.VERCEL_ENV === "production" ? process.env.DATABASE_URL : "") || "";
